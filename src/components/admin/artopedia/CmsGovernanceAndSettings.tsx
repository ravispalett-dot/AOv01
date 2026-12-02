import React, { useState } from 'react';
import {
  CMS_ROLE_META,
  CMS_ROLE_PERMISSIONS,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsPublishingPolicies,
  type CmsRole,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedVolumeRecord } from './cmsMergeHelpers';
import { Plus, Shield } from 'lucide-react';

interface Props {
  mode: 'contributors' | 'settings';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

const ALL_ROLES: CmsRole[] = [
  'super_admin',
  'editor_in_chief',
  'volume_editor',
  'researcher',
  'academic_reviewer',
  'cultural_consultant',
];

export const CmsGovernanceAndSettings: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageContributors = roleHasPermission(actor.role, 'manage_contributors');
  const canAssignVolumeEditors = roleHasPermission(actor.role, 'manage_all_volumes');
  const canManageSettings = roleHasPermission(actor.role, 'manage_settings');

  const [busy, setBusy] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    role: 'researcher' as CmsRole,
    password: '',
    assignedVolumeIds: [] as string[],
    specialization: '',
    affiliation: '',
  });

  const [policyForm, setPolicyForm] = useState<CmsPublishingPolicies>(cmsState.policies);

  // =========================================================================
  // MODULE 13: CONTRIBUTORS & ROLE-BASED ACCESS CONTROL
  // =========================================================================
  const handleCreateContributor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await artopediaCmsApi.createContributor(userForm);
      setShowAddUser(false);
      setUserForm({
        name: '',
        email: '',
        role: 'researcher',
        password: '',
        assignedVolumeIds: [],
        specialization: '',
        affiliation: '',
      });
      await onMutated(`Added contributor account for ${userForm.name} (${CMS_ROLE_META[userForm.role].label}).`);
    } catch (err: any) {
      onError(err?.message || 'Failed to create contributor.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'contributors') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Contributors & Role-Based Permissions</h2>
            <p className="text-sm text-slate-600 mt-1">
              Manage editorial board members, Volume Editors, Researchers, Academic Reviewers, and Cultural Consultants. Every permission is enforced server-side.
            </p>
          </div>
          {canManageContributors && (
            <button
              type="button"
              onClick={() => setShowAddUser((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Contributor</span>
            </button>
          )}
        </div>

        {showAddUser && canManageContributors && (
          <form onSubmit={handleCreateContributor} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Provision Authorised Editorial Account</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">CMS Role *</label>
                <select
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value as CmsRole })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {CMS_ROLE_META[r].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={userForm.password}
                  onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Academic Specialization</label>
                <input
                  type="text"
                  value={userForm.specialization}
                  onChange={(e) => setUserForm({ ...userForm, specialization: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Institution / Cultural Affiliation</label>
                <input
                  type="text"
                  value={userForm.affiliation}
                  onChange={(e) => setUserForm({ ...userForm, affiliation: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            {userForm.role === 'volume_editor' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Assigned Volumes (Volume Editor Scope)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {volumes.map((v) => {
                    const selected = userForm.assignedVolumeIds.includes(v.id);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() =>
                          setUserForm({
                            ...userForm,
                            assignedVolumeIds: selected
                              ? userForm.assignedVolumeIds.filter((x) => x !== v.id)
                              : [...userForm.assignedVolumeIds, v.id],
                          })
                        }
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                          selected
                            ? 'border-[#0B1E38] bg-[#0B1E38] text-white'
                            : 'border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        Vol. {v.romanNumeral}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </form>
        )}

        {/* Active Contributors Table */}
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Contributor</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Assigned Volumes</th>
                  <th className="py-2.5 px-4">Publish Rights</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Governance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {cmsState.contributors.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 text-sm">{c.name}</div>
                      <div className="text-slate-500">{c.email}</div>
                      {c.affiliation && <div className="text-slate-400">{c.affiliation}</div>}
                    </td>
                    <td className="py-3 px-4">
                      {canManageContributors && c.id !== actor.id ? (
                        <select
                          value={c.role}
                          onChange={async (e) => {
                            try {
                              await artopediaCmsApi.updateContributor(c.id, {
                                role: e.target.value as CmsRole,
                              });
                              await onMutated(`Updated role for ${c.name}.`);
                            } catch (err: any) {
                              onError(err?.message);
                            }
                          }}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {CMS_ROLE_META[r].label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-semibold text-slate-800">{CMS_ROLE_META[c.role].label}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      {c.role === 'super_admin' || c.role === 'editor_in_chief'
                        ? 'All Volumes'
                        : c.assignedVolumeIds.length > 0
                        ? c.assignedVolumeIds
                            .map((vid) => {
                              const v = volumes.find((x) => x.id === vid);
                              return v ? `Vol. ${v.romanNumeral}` : vid;
                            })
                            .join(', ')
                        : 'None'}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {c.canPublish ? 'Authorised' : 'Review / Draft Only'}
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      <span className={c.status === 'active' ? 'text-emerald-700' : 'text-red-700'}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {canManageContributors && c.id !== actor.id && (
                        <div className="inline-flex items-center gap-1.5">
                          {(c.role === 'super_admin' || c.role === 'editor_in_chief') && (
                            <button
                              type="button"
                              onClick={async () => {
                                await artopediaCmsApi.updateContributor(c.id, {
                                  canPublish: !c.canPublish,
                                });
                                await onMutated(
                                  `${c.canPublish ? 'Revoked' : 'Granted'} publication permission for ${c.name}.`
                                );
                              }}
                              className="rounded border border-slate-300 bg-white px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                            >
                              {c.canPublish ? 'Revoke Publish' : 'Grant Publish'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              await artopediaCmsApi.updateContributor(c.id, {
                                status: c.status === 'active' ? 'suspended' : 'active',
                              });
                              await onMutated(
                                `${c.status === 'active' ? 'Suspended' : 'Reactivated'} ${c.name}.`
                              );
                            }}
                            className="rounded border border-slate-300 bg-white px-2 py-1 font-semibold text-slate-700 cursor-pointer"
                          >
                            {c.status === 'active' ? 'Suspend' : 'Restore'}
                          </button>
                        </div>
                      )}
                      {!canManageContributors && canAssignVolumeEditors && (
                        <span className="text-slate-400">Volume assignment via Volumes</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Backend RBAC Matrix Reference */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Shield className="h-4 w-4 text-slate-600" />
            <span>Backend-Enforced Role Permission Matrix</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ALL_ROLES.map((r) => (
              <div key={r} className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-slate-900">{CMS_ROLE_META[r].label}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{CMS_ROLE_META[r].summary}</p>
                <div className="text-xs font-mono text-slate-500 pt-1">
                  {CMS_ROLE_PERMISSIONS[r].length} backend capabilities ·{' '}
                  {CMS_ROLE_META[r].canPublishIndependently ? 'May publish' : 'Cannot self-publish'}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // MODULE 15: SYSTEM SETTINGS & PUBLISHING POLICIES
  // =========================================================================
  const handleSavePolicies = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBusy(true);
      await artopediaCmsApi.saveSettings(policyForm);
      await onMutated('Updated Artopedia editorial & publishing policies.');
    } catch (err: any) {
      onError(err?.message || 'Failed to save policies.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">System Settings & Publishing Policies</h2>
        <p className="text-sm text-slate-600 mt-1">
          Configure mandatory peer-review, cultural sensitivity, citation verification, and copyright clearance gates enforced by the backend before publication.
        </p>
      </div>

      <form onSubmit={handleSavePolicies} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5 max-w-3xl">
        <h3 className="text-sm font-bold text-slate-900">Editorial Publication Gates</h3>
        <div className="space-y-3 text-xs">
          {(
            [
              {
                key: 'requireAcademicReviewBeforePublish',
                title: 'Require Approved Academic Review before Publication',
                desc: 'Blocks moving any article to Published unless an Academic Reviewer approval is recorded.',
              },
              {
                key: 'requireCulturalReviewWhenFlagged',
                title: 'Require Cultural Consultant Approval for Flagged Content',
                desc: 'Enforces community and indigenous representation sign-off when Cultural Review is flagged.',
              },
              {
                key: 'requireEditorInChiefApproval',
                title: 'Require Super Admin or Editor-in-Chief Publication Authority',
                desc: 'Prevents Researchers, Volume Editors, and Reviewers from publishing independently.',
              },
              {
                key: 'blockPublishWithUnverifiedCitations',
                title: 'Block Publication with Unverified Bibliography Citations',
                desc: 'Requires every cited reference in the article to carry Verified status in the Reference Library.',
              },
              {
                key: 'blockPublishWithUnclearedMedia',
                title: 'Block Publication with Uncleared Copyright Media',
                desc: 'Prevents public release of any article containing media still pending rights clearance.',
              },
              {
                key: 'autoReindexOnPublish',
                title: 'Automatically Re-index Public Search on Publish / Archive',
                desc: 'Updates the public Artopedia search diagnostics and counts immediately when publication status changes.',
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5 cursor-pointer"
            >
              <input
                type="checkbox"
                disabled={!canManageSettings}
                checked={policyForm[item.key]}
                onChange={(e) => setPolicyForm({ ...policyForm, [item.key]: e.target.checked })}
                className="mt-0.5"
              />
              <div>
                <div className="font-semibold text-slate-900">{item.title}</div>
                <div className="text-slate-600 mt-0.5">{item.desc}</div>
              </div>
            </label>
          ))}
        </div>

        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Periodic Scholarly Review Cycle (Months)
          </label>
          <input
            type="number"
            min={3}
            max={60}
            disabled={!canManageSettings}
            value={policyForm.periodicReviewCycleMonths}
            onChange={(e) =>
              setPolicyForm({
                ...policyForm,
                periodicReviewCycleMonths: Number(e.target.value) || 24,
              })
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-500">
            Last updated: {formatAdminDateTime(cmsState.policies.updatedAt)} by {cmsState.policies.updatedBy}
          </span>
          {canManageSettings && (
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save Publishing Policies'}
            </button>
          )}
        </div>
      </form>

      {/* Transparent Backend Persistence & Infrastructure Dependency Disclosure */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-2 max-w-3xl text-xs">
        <h3 className="text-sm font-bold text-slate-900">Backend Storage & Infrastructure Architecture</h3>
        <div className="text-slate-700">
          <strong>Persistence Engine:</strong> {cmsState.storageInfo.engine}
        </div>
        <div className="text-slate-600 font-mono">
          Store: {cmsState.storageInfo.storePath} · Media: {cmsState.storageInfo.mediaDir}
        </div>
        <p className="text-slate-600 leading-relaxed pt-1">{cmsState.storageInfo.note}</p>
      </section>
    </div>
  );
};
