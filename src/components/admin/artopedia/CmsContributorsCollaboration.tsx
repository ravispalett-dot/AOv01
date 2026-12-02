import React, { useMemo, useState } from 'react';
import {
  CMS_COMMUNITY_ACCESS_LABELS,
  CMS_CONTRIBUTION_TYPE_LABELS,
  CMS_CONTRIBUTOR_CATEGORY_LABELS,
  CMS_PEER_REVIEW_CRITERIA,
  CMS_PEER_REVIEW_OUTCOME_LABELS,
  CMS_RECOGNITION_LABELS,
  CMS_ROLE_META,
  CMS_ROLE_PERMISSIONS,
  CMS_VERIFICATION_CATEGORY_LABELS,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsCommunityAccessLevel,
  type CmsContributorProfile,
  type CmsInstitutionRecord,
  type CmsPeerReviewCriterionKey,
  type CmsPeerReviewOutcome,
  type CmsRecognitionCategory,
  type CmsRole,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { formatAdminDateTime } from '../adminTypes';
import type { UnifiedVolumeRecord } from './cmsMergeHelpers';
import {
  Award,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FileCheck2,
  FileText,
  History,
  Lock,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

interface Props {
  mode:
    | 'contributors'
    | 'contributor-verifications'
    | 'submissions-queue'
    | 'peer-reviews'
    | 'institutions-community';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

const ALL_CMS_ROLES: CmsRole[] = [
  'super_admin',
  'editor_in_chief',
  'volume_editor',
  'researcher',
  'academic_reviewer',
  'cultural_consultant',
  'contributor',
];

const RECOGNITION_CATEGORIES: CmsRecognitionCategory[] = [
  'research_contributor',
  'published_author',
  'academic_reviewer',
  'volume_contributor',
  'cultural_knowledge_contributor',
  'institutional_research_partner',
  'editorial_contributor',
];

function createDefaultScores(): Record<CmsPeerReviewCriterionKey, number> {
  return {
    historicalAccuracy: 4,
    researchDepth: 4,
    sourceCredibility: 4,
    technicalAccuracy: 4,
    classificationAccuracy: 4,
    geographicCulturalRepresentation: 4,
    terminology: 4,
    culturalSensitivity: 4,
    writingQuality: 4,
    completenessOfReferences: 4,
  };
}

export const CmsContributorsCollaboration: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageContributors = roleHasPermission(actor.role, 'manage_contributors');
  const canManageVerifications = roleHasPermission(actor.role, 'manage_verifications');
  const canReviewEditorial = roleHasPermission(actor.role, 'review_editorial');
  const canSubmitPeerReview =
    roleHasPermission(actor.role, 'review_academic') ||
    roleHasPermission(actor.role, 'review_cultural') ||
    roleHasPermission(actor.role, 'review_editorial');
  const canManageInstitutions = roleHasPermission(actor.role, 'manage_institutions');
  const canManageCommunity = roleHasPermission(actor.role, 'manage_community_permissions');
  const canManageRecognition = roleHasPermission(actor.role, 'manage_recognition');

  const [busy, setBusy] = useState(false);

  // Private document inline viewer modal state (safe for iframe preview; no window.open)
  const [docPreview, setDocPreview] = useState<{
    title: string;
    mimeType: string;
    blobUrl: string;
  } | null>(null);

  const openPrivateDocPreview = async (docId: string) => {
    const docMeta = (cmsState.verificationDocs || []).find((d) => d.id === docId);
    try {
      setBusy(true);
      const blobUrl = await artopediaCmsApi.fetchPrivateVerificationDocBlobUrl(docId, 'cms');
      setDocPreview({
        title: docMeta?.fileName || docId,
        mimeType: docMeta?.mimeType || 'application/octet-stream',
        blobUrl,
      });
    } catch (err: any) {
      onError(err?.message || 'Unable to retrieve private verification document.');
    } finally {
      setBusy(false);
    }
  };

  const closePrivateDocPreview = () => {
    if (docPreview?.blobUrl) {
      URL.revokeObjectURL(docPreview.blobUrl);
    }
    setDocPreview(null);
  };

  // =========================================================================
  // STATES: CONTRIBUTORS & GOVERNANCE
  // =========================================================================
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
  const [editingProfileRolesId, setEditingProfileRolesId] = useState<string | null>(null);
  const [roleDraft, setRoleDraft] = useState<{
    roles: CmsRole[];
    assignedVolumeIds: string[];
    accountStatus: CmsContributorProfile['accountStatus'];
    suspensionReason: string;
  }>({
    roles: ['contributor'],
    assignedVolumeIds: [],
    accountStatus: 'active',
    suspensionReason: '',
  });
  const [recognitionForm, setRecognitionForm] = useState({
    contributorId: (cmsState.contributorProfiles || [])[0]?.id || '',
    category: 'research_contributor' as CmsRecognitionCategory,
    citationTitle: '',
    linkedRecordId: '',
    isPublic: true,
  });
  const [disputeNotes, setDisputeNotes] = useState<Record<string, string>>({});

  // =========================================================================
  // STATES: VERIFICATIONS
  // =========================================================================
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [verificationNotes, setVerificationNotes] = useState<Record<string, string>>({});

  // =========================================================================
  // STATES: SUBMISSIONS QUEUE
  // =========================================================================
  const [submissionStatusFilter, setSubmissionStatusFilter] = useState<string>('all');
  const [submissionNotes, setSubmissionNotes] = useState<Record<string, string>>({});

  // =========================================================================
  // STATES: PEER REVIEWS
  // =========================================================================
  const [showPeerReviewForm, setShowPeerReviewForm] = useState(false);
  const [peerReviewForm, setPeerReviewForm] = useState<{
    targetType: 'article' | 'submission' | 'research_record';
    targetId: string;
    scores: Record<CmsPeerReviewCriterionKey, number>;
    outcome: CmsPeerReviewOutcome;
    isAnonymousPeerReview: boolean;
    publicEditorialNotes: string;
    confidentialReviewerComments: string;
  }>({
    targetType: 'article',
    targetId: cmsState.articles[0]?.id || '',
    scores: createDefaultScores(),
    outcome: 'accept_minor_revisions',
    isAnonymousPeerReview: true,
    publicEditorialNotes: '',
    confidentialReviewerComments: '',
  });

  // =========================================================================
  // STATES: INSTITUTIONS & COMMUNITY PERMISSIONS
  // =========================================================================
  const [institutionNotes, setInstitutionNotes] = useState<Record<string, string>>({});
  const [communityTargetType, setCommunityTargetType] = useState<'article' | 'submission'>('article');
  const [communityTargetId, setCommunityTargetId] = useState<string>('');
  const [communityDraft, setCommunityDraft] = useState<{
    isCommunityKnowledge: boolean;
    communityAttribution: string;
    traditionalKnowledgeOwnership: string;
    permissionAndConsentRecord: string;
    accessRestriction: CmsCommunityAccessLevel;
    communityReviewStatus: 'pending' | 'approved' | 'restricted';
    approvedTerminologyText: string;
  }>({
    isCommunityKnowledge: true,
    communityAttribution: '',
    traditionalKnowledgeOwnership: '',
    permissionAndConsentRecord: '',
    accessRestriction: 'public_with_attribution',
    communityReviewStatus: 'pending',
    approvedTerminologyText: '',
  });

  const contributorAuditLogs = useMemo(() => {
    const types = new Set([
      'contributor',
      'contributor_profile',
      'verification',
      'submission',
      'peer_review',
      'institution',
      'community_permission',
      'recognition',
      'authorship_dispute',
    ]);
    return (cmsState.auditLogs || []).filter((l) => types.has(l.entityType)).slice(0, 40);
  }, [cmsState.auditLogs]);

  const docModal = docPreview && (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Private Verification Document Preview"
      className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-xl border border-slate-300 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2 min-w-0">
            <Lock className="h-4 w-4 text-amber-700 shrink-0" />
            <span className="text-xs font-bold text-slate-900 truncate">
              Confidential Credential Document: {docPreview.title}
            </span>
          </div>
          <button
            type="button"
            onClick={closePrivateDocPreview}
            className="p-1 rounded-md text-slate-500 hover:text-slate-900 cursor-pointer"
            aria-label="Close document preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 bg-slate-100 p-4 overflow-auto flex items-center justify-center min-h-[420px]">
          {docPreview.mimeType.startsWith('image/') ? (
            <img
              src={docPreview.blobUrl}
              alt={docPreview.title}
              className="max-w-full max-h-[75vh] object-contain border border-slate-300 bg-white"
            />
          ) : (
            <iframe
              src={docPreview.blobUrl}
              title={docPreview.title}
              className="w-full h-[70vh] border border-slate-300 bg-white rounded"
            />
          )}
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // MODE 1: CONTRIBUTORS, ROLES, DISPUTES, RECOGNITION & AUDIT
  // =========================================================================
  if (mode === 'contributors') {
    const profiles = cmsState.contributorProfiles || [];
    const disputes = cmsState.authorshipDisputes || [];
    const recognitions = cmsState.recognitions || [];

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
        await onMutated(`Added CMS board account (${CMS_ROLE_META[userForm.role].label}).`);
      } catch (err: any) {
        onError(err?.message || 'Failed to create contributor account.');
      } finally {
        setBusy(false);
      }
    };

    return (
      <div className="space-y-8">
        {docModal}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Global Contributors, Roles, Recognition & Disputes
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Govern ArtistOcean contributor profiles, assign editorial roles, manage authorship disputes, award verified academic recognitions, and provision CMS board accounts.
            </p>
          </div>
          {canManageContributors && (
            <button
              type="button"
              onClick={() => setShowAddUser((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add CMS Board Account</span>
            </button>
          )}
        </div>

        {/* ArtistOcean Integrated Contributor Profiles Table */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#0B1E38]" />
              <h3 className="text-sm font-bold text-slate-900">
                ArtistOcean Contributor Profiles ({profiles.length})
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              1:1 anchored to ArtistOcean accounts · Roles & verifications strictly server-assigned
            </span>
          </div>

          {profiles.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No ArtistOcean contributors have activated an Artopedia contributor profile yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {profiles.map((p) => {
                const isEditing = editingProfileRolesId === p.id;
                return (
                  <div key={p.id} className="p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">{p.fullName}</span>
                          <span className="font-mono text-xs text-slate-500">{p.id}</span>
                          <span
                            className={`text-xs font-semibold ${
                              p.accountStatus === 'active'
                                ? 'text-emerald-700'
                                : p.accountStatus === 'suspended'
                                ? 'text-red-700'
                                : 'text-amber-700'
                            }`}
                          >
                            [{p.accountStatus}]
                          </span>
                          <span className="text-xs text-slate-500">
                            Visibility: {p.publicVisibility}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600">
                          {p.professionalDesignation || 'Artopedia Contributor'} ·{' '}
                          {p.country || 'Country unspecified'}
                          {p.institutionOrOrganisation ? ` · ${p.institutionOrOrganisation}` : ''}
                          {p.orcidId ? ` · ORCID ${p.orcidId}` : ''}
                        </div>
                        <div className="text-xs text-slate-500">
                          Categories:{' '}
                          {p.categories.map((c) => CMS_CONTRIBUTOR_CATEGORY_LABELS[c]).join(', ') || 'None'}
                        </div>
                        <div className="text-xs text-slate-700">
                          Assigned Roles:{' '}
                          <span className="font-semibold">
                            {p.roles.map((r) => CMS_ROLE_META[r]?.label || r).join(', ')}
                          </span>
                          {p.approvedVerifications.length > 0 && (
                            <>
                              {' · '}Verifications:{' '}
                              <span className="text-emerald-700 font-semibold">
                                {p.approvedVerifications
                                  .map((v) => CMS_VERIFICATION_CATEGORY_LABELS[v].label)
                                  .join(', ')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {canManageContributors && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditing) {
                              setEditingProfileRolesId(null);
                            } else {
                              setEditingProfileRolesId(p.id);
                              setRoleDraft({
                                roles: [...p.roles],
                                assignedVolumeIds: [...p.assignedVolumeIds],
                                accountStatus: p.accountStatus,
                                suspensionReason: p.suspensionReason || '',
                              });
                            }
                          }}
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          {isEditing ? 'Close Editor' : 'Assign Roles & Status'}
                        </button>
                      )}
                    </div>

                    {isEditing && (
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Assigned Multi-Role Capabilities
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {ALL_CMS_ROLES.filter((r) => r !== 'super_admin').map((r) => {
                              const checked = roleDraft.roles.includes(r);
                              return (
                                <label
                                  key={r}
                                  className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs cursor-pointer"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) => {
                                      const next = e.target.checked
                                        ? Array.from(new Set([...roleDraft.roles, r]))
                                        : roleDraft.roles.filter((x) => x !== r);
                                      setRoleDraft({
                                        ...roleDraft,
                                        roles: next.length ? next : ['contributor'],
                                      });
                                    }}
                                  />
                                  <span>{CMS_ROLE_META[r].label}</span>
                                </label>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Account Status
                            </label>
                            <select
                              value={roleDraft.accountStatus}
                              onChange={(e) =>
                                setRoleDraft({
                                  ...roleDraft,
                                  accountStatus: e.target.value as CmsContributorProfile['accountStatus'],
                                })
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            >
                              <option value="active">Active</option>
                              <option value="pending_review">Pending Review</option>
                              <option value="suspended">Suspended</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Suspension / Status Note
                            </label>
                            <input
                              type="text"
                              value={roleDraft.suspensionReason}
                              onChange={(e) =>
                                setRoleDraft({ ...roleDraft, suspensionReason: e.target.value })
                              }
                              placeholder="Required if suspending contributor…"
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={async () => {
                              try {
                                setBusy(true);
                                await artopediaCmsApi.adminUpdateContributorRolesStatus(p.id, roleDraft);
                                setEditingProfileRolesId(null);
                                await onMutated(`Updated governance roles and status for ${p.fullName}.`);
                              } catch (err: any) {
                                onError(err?.message || 'Unable to update contributor roles.');
                              } finally {
                                setBusy(false);
                              }
                            }}
                            className="rounded-lg bg-[#0B1E38] px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                          >
                            Save Governance Assignment
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Authorship Disputes Resolution */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-700" />
            <h3 className="text-sm font-bold text-slate-900">
              Authorship & Attribution Disputes ({disputes.length})
            </h3>
          </div>
          {disputes.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No active authorship or attribution disputes recorded.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {disputes.map((d) => (
                <div key={d.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900">{d.articleTitle}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span className="font-mono text-slate-500">{d.articleId}</span>
                      <span className="mx-1.5 text-slate-400">·</span>
                      <span>Raised by {d.raisedByName}</span>
                    </div>
                    <span
                      className={`font-semibold uppercase tracking-wide ${
                        d.status === 'resolved'
                          ? 'text-emerald-700'
                          : d.status === 'investigating'
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {d.status}
                    </span>
                  </div>
                  <p className="text-slate-700 bg-slate-50 border border-slate-200 rounded p-2.5">
                    {d.summary}
                  </p>
                  {d.resolutionNote && (
                    <div className="text-emerald-900 bg-emerald-50 border border-emerald-200 rounded p-2.5">
                      <strong>Resolution ({d.resolvedByName || 'Editorial Board'}):</strong>{' '}
                      {d.resolutionNote}
                    </div>
                  )}
                  {canReviewEditorial && d.status !== 'resolved' && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={disputeNotes[d.id] || ''}
                        onChange={(e) =>
                          setDisputeNotes({ ...disputeNotes, [d.id]: e.target.value })
                        }
                        placeholder="Record attribution mediation / resolution note…"
                        className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          try {
                            setBusy(true);
                            await artopediaCmsApi.adminResolveAuthorshipDispute(d.id, {
                              status: 'investigating',
                              resolutionNote:
                                disputeNotes[d.id]?.trim() || 'Under editorial board investigation.',
                            });
                            await onMutated(`Marked dispute ${d.id} as investigating.`);
                          } catch (err: any) {
                            onError(err?.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        Mark Investigating
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          try {
                            setBusy(true);
                            await artopediaCmsApi.adminResolveAuthorshipDispute(d.id, {
                              status: 'resolved',
                              resolutionNote:
                                disputeNotes[d.id]?.trim() ||
                                'Resolved by Artopedia Editorial Board after attribution review.',
                            });
                            await onMutated(`Resolved authorship dispute ${d.id}.`);
                          } catch (err: any) {
                            onError(err?.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Resolve Dispute
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 7-Category Contributor Recognition Awards */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Award className="h-4 w-4 text-amber-700" />
            <h3 className="text-sm font-bold text-slate-900">
              Verified Contributor Recognition ({recognitions.length})
            </h3>
          </div>
          {canManageRecognition && profiles.length > 0 && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  setBusy(true);
                  await artopediaCmsApi.adminAwardRecognition({
                    contributorId: recognitionForm.contributorId || profiles[0].id,
                    category: recognitionForm.category,
                    citationTitle: recognitionForm.citationTitle.trim(),
                    linkedRecordId: recognitionForm.linkedRecordId.trim() || undefined,
                    isPublic: recognitionForm.isPublic,
                  });
                  setRecognitionForm({
                    ...recognitionForm,
                    citationTitle: '',
                    linkedRecordId: '',
                  });
                  await onMutated('Awarded verified contributor recognition.');
                } catch (err: any) {
                  onError(err?.message || 'Unable to award recognition.');
                } finally {
                  setBusy(false);
                }
              }}
              className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contributor *</label>
                <select
                  value={recognitionForm.contributorId || profiles[0]?.id || ''}
                  onChange={(e) =>
                    setRecognitionForm({ ...recognitionForm, contributorId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recognition Category *
                </label>
                <select
                  value={recognitionForm.category}
                  onChange={(e) =>
                    setRecognitionForm({
                      ...recognitionForm,
                      category: e.target.value as CmsRecognitionCategory,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  {RECOGNITION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CMS_RECOGNITION_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Citation Title *</label>
                <input
                  type="text"
                  required
                  value={recognitionForm.citationTitle}
                  onChange={(e) =>
                    setRecognitionForm({ ...recognitionForm, citationTitle: e.target.value })
                  }
                  placeholder="e.g. Primary Author — Volume I Monograph"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex flex-col justify-end gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recognitionForm.isPublic}
                    onChange={(e) =>
                      setRecognitionForm({ ...recognitionForm, isPublic: e.target.checked })
                    }
                  />
                  <span>Display on Public Profile</span>
                </label>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-[#0B1E38] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Award Recognition
                </button>
              </div>
            </form>
          )}
          {recognitions.length > 0 && (
            <div className="divide-y divide-slate-100 text-xs">
              {recognitions.map((r) => (
                <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900">{r.contributorName}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="font-semibold text-amber-800">
                      {CMS_RECOGNITION_LABELS[r.category]}
                    </span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span>{r.citationTitle}</span>
                  </div>
                  <div className="text-slate-500">
                    {r.isPublic ? 'Public' : 'Private'} · {formatAdminDateTime(r.awardedAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add CMS Board Account Form + Existing CMS Accounts Table */}
        {showAddUser && canManageContributors && (
          <form onSubmit={handleCreateContributor} className="rounded-xl border border-slate-300 bg-white p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Provision Authorised CMS Editorial Account</h3>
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
                  {ALL_CMS_ROLES.map((r) => (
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
                Create CMS Account
              </button>
            </div>
          </form>
        )}

        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 text-sm font-bold text-slate-900">
            CMS Board Accounts ({cmsState.contributors.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">Board Member</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4">Assigned Volumes</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {cmsState.contributors.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{c.name}</div>
                      <div className="text-slate-500">{c.email}</div>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {CMS_ROLE_META[c.role]?.label || c.role}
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
                        : 'Global'}
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      <span className={c.status === 'active' ? 'text-emerald-700' : 'text-red-700'}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {canManageContributors && c.id !== actor.id && (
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
                          className="rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 cursor-pointer"
                        >
                          {c.status === 'active' ? 'Suspend' : 'Restore'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Filtered Contributor Audit Log */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <History className="h-4 w-4 text-slate-600" />
            <span>Contributor & Governance Audit Log ({contributorAuditLogs.length})</span>
          </h3>
          {contributorAuditLogs.length === 0 ? (
            <div className="text-xs text-slate-500">No contributor governance actions logged yet.</div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto text-xs">
              {contributorAuditLogs.map((l) => (
                <div key={l.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-slate-900">{l.actorName}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="font-mono text-slate-500">{l.action}</span>
                    <span className="mx-1.5 text-slate-400">·</span>
                    <span className="text-slate-700">{l.summary}</span>
                  </div>
                  <span className="text-slate-400 tabular-nums">{formatAdminDateTime(l.timestamp)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* RBAC Matrix */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Shield className="h-4 w-4 text-slate-600" />
            <span>Backend-Enforced RBAC Capability Matrix</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ALL_CMS_ROLES.map((r) => (
              <div key={r} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1">
                <div className="text-xs font-bold text-slate-900">{CMS_ROLE_META[r].label}</div>
                <p className="text-xs text-slate-600">{CMS_ROLE_META[r].summary}</p>
                <div className="text-xs font-mono text-slate-500 pt-1 tabular-nums">
                  {CMS_ROLE_PERMISSIONS[r].length} backend capabilities
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // =========================================================================
  // MODE 2: VERIFICATION REQUESTS & PRIVATE CREDENTIAL DOCUMENTS
  // =========================================================================
  if (mode === 'contributor-verifications') {
    const requests = (cmsState.verificationRequests || []).filter((v) =>
      verificationFilter === 'all' ? true : v.status === verificationFilter
    );

    return (
      <div className="space-y-6">
        {docModal}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Contributor Verification & Credential Review
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Review all 6 verification categories including private supporting credential files (stored outside public media) and community knowledge endorsements.
            </p>
          </div>
          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value as any)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="all">All Requests ({(cmsState.verificationRequests || []).length})</option>
            <option value="pending">Pending Review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {requests.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No contributor verification requests matching this filter.
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => (
              <div key={req.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{req.contributorName}</span>
                      <span className="font-mono text-xs text-slate-500">{req.id}</span>
                      <span className="text-xs font-semibold text-[#0B1E38]">
                        {CMS_VERIFICATION_CATEGORY_LABELS[req.category].label}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Institution / Community Reference: {req.institutionOrCommunityRef || 'None'} ·
                      Submitted {formatAdminDateTime(req.submittedAt)}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold uppercase ${
                      req.status === 'approved'
                        ? 'text-emerald-700'
                        : req.status === 'rejected'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <p className="text-xs text-slate-800 leading-relaxed">{req.credentialSummary}</p>
                {req.communityEndorsementNote && (
                  <div className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded p-2.5">
                    <strong>Community Knowledge Endorsement:</strong> {req.communityEndorsementNote}
                  </div>
                )}
                {req.supportingUrl && (
                  <div className="text-xs text-slate-600">
                    Supporting URL:{' '}
                    <a
                      href={req.supportingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#0E7490] underline"
                    >
                      {req.supportingUrl}
                    </a>
                  </div>
                )}

                {req.documentIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                      <Lock className="h-3.5 w-3.5 text-amber-700" />
                      Confidential Documents ({req.documentIds.length}):
                    </span>
                    {req.documentIds.map((docId) => {
                      const meta = (cmsState.verificationDocs || []).find((d) => d.id === docId);
                      return (
                        <button
                          key={docId}
                          type="button"
                          onClick={() => openPrivateDocPreview(docId)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800 cursor-pointer"
                        >
                          <Eye className="h-3 w-3" />
                          <span>{meta?.fileName || docId}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {req.reviewerNote && (
                  <div className="text-xs text-slate-600 border-t border-slate-100 pt-2">
                    <strong>Editorial Decision Note ({req.reviewedByName}):</strong> {req.reviewerNote}
                  </div>
                )}

                {canManageVerifications && req.status === 'pending' && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      value={verificationNotes[req.id] || ''}
                      onChange={(e) =>
                        setVerificationNotes({ ...verificationNotes, [req.id]: e.target.value })
                      }
                      placeholder="Reviewer verification notes / decision rationale…"
                      className="flex-1 min-w-[240px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminDecideVerification(req.id, {
                            decision: 'approved',
                            reviewerNote:
                              verificationNotes[req.id]?.trim() ||
                              'Verified against submitted credentials.',
                          });
                          await onMutated(`Approved ${req.category} verification for ${req.contributorName}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      Approve Badge
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminDecideVerification(req.id, {
                            decision: 'rejected',
                            reviewerNote:
                              verificationNotes[req.id]?.trim() ||
                              'Credentials could not be verified.',
                          });
                          await onMutated(`Rejected verification request ${req.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg border border-red-300 bg-red-50 hover:bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-800 cursor-pointer whitespace-nowrap"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MODE 3: 14-TYPE RESEARCH SUBMISSIONS QUEUE
  // =========================================================================
  if (mode === 'submissions-queue') {
    const submissions = (cmsState.contributionSubmissions || []).filter((s) =>
      submissionStatusFilter === 'all' ? true : s.editorialStatus === submissionStatusFilter
    );

    return (
      <div className="space-y-6">
        {docModal}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Contributor Research Submissions Queue (14 Contribution Types)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Triage community and scholarly proposals, verify linked canonical taxonomy IDs, and convert approved submissions into Article Drafts or Research Records.
            </p>
          </div>
          <select
            value={submissionStatusFilter}
            onChange={(e) => setSubmissionStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
          >
            <option value="all">
              All Submissions ({(cmsState.contributionSubmissions || []).length})
            </option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="revision_required">Revision Required</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {submissions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No contributor submissions in this queue filter.
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((sub) => (
              <div key={sub.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{sub.title}</span>
                      <span className="font-mono text-xs text-slate-500">{sub.id}</span>
                      <span className="text-xs font-semibold text-[#0E7490]">
                        {CMS_CONTRIBUTION_TYPE_LABELS[sub.contributionType]}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Submitted by {sub.contributorName} · Volume:{' '}
                      {volumes.find((v) => v.id === sub.volumeId)?.title || sub.volumeId}
                      {sub.linkedCanonicalId && ` · Linked Canonical: ${sub.linkedCanonicalLabel || sub.linkedCanonicalId}`}
                      {sub.regionScope ? ` · Region: ${sub.regionScope}` : ''}
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase text-[#0B1E38]">
                    {sub.editorialStatus.replace(/_/g, ' ')}
                  </span>
                </div>

                <p className="text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                  {sub.description}
                </p>

                {sub.supportingReferencesText && (
                  <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded p-2.5">
                    <strong>References / Bibliography:</strong> {sub.supportingReferencesText}
                  </div>
                )}

                {sub.communityKnowledge?.isCommunityKnowledge && (
                  <div className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded p-2.5 space-y-1">
                    <div className="font-bold">
                      Community & Indigenous Knowledge Protocol · Status:{' '}
                      {sub.communityKnowledge.communityReviewStatus} · Access:{' '}
                      {CMS_COMMUNITY_ACCESS_LABELS[sub.communityKnowledge.accessRestriction]}
                    </div>
                    {sub.communityKnowledge.communityAttribution && (
                      <div>Attribution: {sub.communityKnowledge.communityAttribution}</div>
                    )}
                    {sub.communityKnowledge.permissionAndConsentRecord && (
                      <div>Consent Record: {sub.communityKnowledge.permissionAndConsentRecord}</div>
                    )}
                  </div>
                )}

                {sub.supportingDocIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-700">Attached Files:</span>
                    {sub.supportingDocIds.map((docId) => (
                      <button
                        key={docId}
                        type="button"
                        onClick={() => openPrivateDocPreview(docId)}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs cursor-pointer"
                      >
                        <FileText className="h-3 w-3" />
                        <span>{docId}</span>
                      </button>
                    ))}
                  </div>
                )}

                {(sub.linkedArticleId || sub.linkedResearchRecordId) && (
                  <div className="text-xs font-semibold text-emerald-700">
                    {sub.linkedArticleId && `Converted to Article Draft: ${sub.linkedArticleId}`}
                    {sub.linkedArticleId && sub.linkedResearchRecordId && ' · '}
                    {sub.linkedResearchRecordId && `Linked Research Record: ${sub.linkedResearchRecordId}`}
                  </div>
                )}

                {canReviewEditorial && (
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <input
                      type="text"
                      value={submissionNotes[sub.id] || ''}
                      onChange={(e) =>
                        setSubmissionNotes({ ...submissionNotes, [sub.id]: e.target.value })
                      }
                      placeholder="Editorial triage note / revision feedback…"
                      className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminReviewSubmission(sub.id, {
                            action: 'under_review',
                            editorialNote: submissionNotes[sub.id]?.trim(),
                          });
                          await onMutated(`Submission ${sub.id} moved to under review.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                    >
                      Under Review
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminReviewSubmission(sub.id, {
                            action: 'revision_required',
                            editorialNote:
                              submissionNotes[sub.id]?.trim() ||
                              'Editorial revision requested before approval.',
                          });
                          await onMutated(`Requested revision on submission ${sub.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer whitespace-nowrap"
                    >
                      Request Revision
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminReviewSubmission(sub.id, {
                            action: 'approved',
                            editorialNote: submissionNotes[sub.id]?.trim() || 'Approved by Editorial Board.',
                          });
                          await onMutated(`Approved submission ${sub.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg bg-[#0B1E38] px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                    >
                      Approve
                    </button>
                    {!sub.linkedArticleId && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          try {
                            setBusy(true);
                            const res = await artopediaCmsApi.adminReviewSubmission(sub.id, {
                              action: 'convert_to_article',
                              editorialNote: submissionNotes[sub.id]?.trim(),
                            });
                            await onMutated(
                              `Converted submission to Article Draft ${res.createdArticle?.id || ''}.`
                            );
                          } catch (err: any) {
                            onError(err?.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="rounded-lg bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                      >
                        Convert to Article Draft
                      </button>
                    )}
                    {!sub.linkedResearchRecordId && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          try {
                            setBusy(true);
                            const res = await artopediaCmsApi.adminReviewSubmission(sub.id, {
                              action: 'convert_to_research',
                              editorialNote: submissionNotes[sub.id]?.trim(),
                            });
                            await onMutated(
                              `Converted submission to Research Record ${res.createdResearch?.id || ''}.`
                            );
                          } catch (err: any) {
                            onError(err?.message);
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="rounded-lg border border-emerald-700 bg-white px-2.5 py-1.5 text-xs font-semibold text-emerald-800 cursor-pointer whitespace-nowrap"
                      >
                        Convert to Research Record
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await artopediaCmsApi.adminReviewSubmission(sub.id, {
                            action: 'rejected',
                            editorialNote:
                              submissionNotes[sub.id]?.trim() || 'Declined by Editorial Board.',
                          });
                          await onMutated(`Rejected submission ${sub.id}.`);
                        } catch (err: any) {
                          onError(err?.message);
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-800 cursor-pointer whitespace-nowrap"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MODE 4: 10-CRITERIA ACADEMIC & CULTURAL PEER REVIEWS CONSOLE
  // =========================================================================
  if (mode === 'peer-reviews') {
    const reviews = cmsState.peerReviews || [];
    const targetOptions =
      peerReviewForm.targetType === 'article'
        ? cmsState.articles.map((a) => ({ id: a.id, label: `${a.id} — ${a.title}` }))
        : peerReviewForm.targetType === 'submission'
        ? (cmsState.contributionSubmissions || []).map((s) => ({
            id: s.id,
            label: `${s.id} — ${s.title}`,
          }))
        : (cmsState.researchRecords || []).map((r) => ({ id: r.id, label: `${r.id} — ${r.title}` }));

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              10-Criteria Academic & Cultural Peer Review Log
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Structured scholarly evaluation records. Self-reviews are blocked server-side; confidential reviewer notes are visible strictly to authorised editors and admins.
            </p>
          </div>
          {canSubmitPeerReview && (
            <button
              type="button"
              onClick={() => setShowPeerReviewForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="h-3.5 w-3.5" />
              <span>{showPeerReviewForm ? 'Hide Review Form' : 'Submit 10-Criteria Review'}</span>
            </button>
          )}
        </div>

        {showPeerReviewForm && canSubmitPeerReview && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                await artopediaCmsApi.submitPeerReview(peerReviewForm, 'cms');
                setShowPeerReviewForm(false);
                setPeerReviewForm({
                  ...peerReviewForm,
                  publicEditorialNotes: '',
                  confidentialReviewerComments: '',
                });
                await onMutated('Recorded 10-criteria academic peer review.');
              } catch (err: any) {
                onError(err?.message || 'Unable to submit peer review.');
              } finally {
                setBusy(false);
              }
            }}
            className="rounded-xl border border-slate-300 bg-white p-5 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Type</label>
                <select
                  value={peerReviewForm.targetType}
                  onChange={(e) => {
                    const nextType = e.target.value as 'article' | 'submission' | 'research_record';
                    const firstId =
                      nextType === 'article'
                        ? cmsState.articles[0]?.id || ''
                        : nextType === 'submission'
                        ? (cmsState.contributionSubmissions || [])[0]?.id || ''
                        : (cmsState.researchRecords || [])[0]?.id || '';
                    setPeerReviewForm({
                      ...peerReviewForm,
                      targetType: nextType,
                      targetId: firstId,
                    });
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="article">Academic Article</option>
                  <option value="submission">Contributor Submission</option>
                  <option value="research_record">Research Dossier Record</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Record *</label>
                <select
                  required
                  value={peerReviewForm.targetId}
                  onChange={(e) =>
                    setPeerReviewForm({ ...peerReviewForm, targetId: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">Select record…</option>
                  {targetOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recommendation Outcome *
                </label>
                <select
                  value={peerReviewForm.outcome}
                  onChange={(e) =>
                    setPeerReviewForm({
                      ...peerReviewForm,
                      outcome: e.target.value as CmsPeerReviewOutcome,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {(Object.keys(CMS_PEER_REVIEW_OUTCOME_LABELS) as CmsPeerReviewOutcome[]).map((o) => (
                    <option key={o} value={o}>
                      {CMS_PEER_REVIEW_OUTCOME_LABELS[o]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {CMS_PEER_REVIEW_CRITERIA.map((c) => (
                <div key={c.key} className="rounded border border-slate-200 bg-slate-50 p-2.5">
                  <label className="block text-xs font-medium text-slate-800 mb-1">{c.label}</label>
                  <select
                    value={peerReviewForm.scores[c.key]}
                    onChange={(e) =>
                      setPeerReviewForm({
                        ...peerReviewForm,
                        scores: {
                          ...peerReviewForm.scores,
                          [c.key]: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono tabular-nums"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Editorial Notes (Visible to Authors) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={peerReviewForm.publicEditorialNotes}
                  onChange={(e) =>
                    setPeerReviewForm({ ...peerReviewForm, publicEditorialNotes: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confidential Board Notes (Strictly Hidden from Authors)
                </label>
                <textarea
                  rows={3}
                  value={peerReviewForm.confidentialReviewerComments}
                  onChange={(e) =>
                    setPeerReviewForm({
                      ...peerReviewForm,
                      confidentialReviewerComments: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={peerReviewForm.isAnonymousPeerReview}
                  onChange={(e) =>
                    setPeerReviewForm({
                      ...peerReviewForm,
                      isAnonymousPeerReview: e.target.checked,
                    })
                  }
                />
                <span>Anonymise Reviewer Identity to Author (Double-Blind Mode)</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Submit Peer Review
              </button>
            </div>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No structured 10-criteria peer reviews recorded yet.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => {
              const vals = Object.values(rev.scores);
              const avg = vals.length
                ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2)
                : '0.00';
              return (
                <div key={rev.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                    <div>
                      <div className="text-sm font-bold text-slate-900">{rev.targetTitle}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Reviewer: <strong className="text-slate-800">{rev.reviewerName}</strong>
                        {rev.isAnonymousPeerReview && ' (Anonymised to Author)'} ·{' '}
                        {rev.targetType} ({rev.targetId}) · {formatAdminDateTime(rev.createdAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-[#0B1E38]">
                        {CMS_PEER_REVIEW_OUTCOME_LABELS[rev.outcome]}
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-600">
                        Mean Score: {avg} / 5.00
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                    {CMS_PEER_REVIEW_CRITERIA.map((c) => (
                      <div
                        key={c.key}
                        className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <span className="truncate text-slate-600">{c.label.replace(/^\d+\.\s*/, '')}</span>
                        <span className="font-mono font-bold tabular-nums text-slate-900">
                          {rev.scores[c.key]}/5
                        </span>
                      </div>
                    ))}
                  </div>

                  {rev.publicEditorialNotes && (
                    <div className="text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded p-2.5">
                      <strong>Author-Visible Editorial Notes:</strong> {rev.publicEditorialNotes}
                    </div>
                  )}
                  {rev.confidentialReviewerComments && (
                    <div className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded p-2.5">
                      <strong>Confidential Editorial Board Notes:</strong>{' '}
                      {rev.confidentialReviewerComments}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // MODE 5: PARTNER INSTITUTIONS & COMMUNITY KNOWLEDGE PROTECTION
  // =========================================================================
  const institutions = cmsState.institutions || [];
  const selectableTargets =
    communityTargetType === 'article'
      ? cmsState.articles.map((a) => ({
          id: a.id,
          title: a.title,
          ck: a.communityKnowledge,
          requiresCulturalReview: a.requiresCulturalReview,
        }))
      : (cmsState.contributionSubmissions || []).map((s) => ({
          id: s.id,
          title: s.title,
          ck: s.communityKnowledge,
          requiresCulturalReview: Boolean(s.communityKnowledge?.isCommunityKnowledge),
        }));

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-xl font-bold text-slate-900">
          Institutional Partnerships & Community Knowledge Protection
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Verify universities, museums, archives, and art schools for joint scholarship, and enforce Cultural Consultant consent & access restrictions on indigenous/community heritage records.
        </p>
      </div>

      {/* Institutional Partnerships Governance */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
          <Building2 className="h-4 w-4 text-[#0B1E38]" />
          <h3 className="text-sm font-bold text-slate-900">
            Institutional Partnerships & Proposals ({institutions.length})
          </h3>
        </div>
        {institutions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No institutional partnerships submitted yet. Institutional representatives can submit proposals from the Contributor Workspace.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {institutions.map((inst) => (
              <div key={inst.id} className="p-5 space-y-3 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{inst.name}</div>
                    <div className="text-slate-500 mt-0.5">
                      {inst.institutionType.replace(/_/g, ' ')} · {inst.cityRegion}, {inst.country} ·
                      Representative: {inst.representativeName}
                    </div>
                  </div>
                  <span
                    className={`font-bold uppercase ${
                      inst.verificationStatus === 'verified'
                        ? 'text-emerald-700'
                        : inst.verificationStatus === 'rejected' || inst.verificationStatus === 'suspended'
                        ? 'text-red-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {inst.verificationStatus}
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed">{inst.description}</p>

                {inst.partnershipProposals.length > 0 && (
                  <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <div className="font-bold text-slate-800">
                      Joint Research Proposals ({inst.partnershipProposals.length})
                    </div>
                    {inst.partnershipProposals.map((prop) => (
                      <div
                        key={prop.id}
                        className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2"
                      >
                        <div>
                          <span className="font-semibold text-slate-900">{prop.title}</span>{' '}
                          <span className="text-slate-500">({prop.status})</span>
                          <div className="text-slate-600">{prop.scope}</div>
                        </div>
                        {canManageInstitutions && prop.status !== 'active' && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                await artopediaCmsApi.adminVerifyInstitution(inst.id, {
                                  verificationStatus: inst.verificationStatus,
                                  proposalId: prop.id,
                                  proposalStatus: 'active',
                                });
                                await onMutated(`Activated joint research project "${prop.title}".`);
                              }}
                              className="rounded bg-[#0B1E38] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                            >
                              Activate Project
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={async () => {
                                await artopediaCmsApi.adminVerifyInstitution(inst.id, {
                                  verificationStatus: inst.verificationStatus,
                                  proposalId: prop.id,
                                  proposalStatus: 'declined',
                                });
                                await onMutated(`Declined project "${prop.title}".`);
                              }}
                              className="rounded border border-red-300 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 cursor-pointer"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {canManageInstitutions && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={institutionNotes[inst.id] || ''}
                      onChange={(e) =>
                        setInstitutionNotes({ ...institutionNotes, [inst.id]: e.target.value })
                      }
                      placeholder="Verification notes or partnership conditions…"
                      className="flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    {(['verified', 'rejected', 'suspended'] as CmsInstitutionRecord['verificationStatus'][]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={busy || inst.verificationStatus === st}
                          onClick={async () => {
                            try {
                              setBusy(true);
                              await artopediaCmsApi.adminVerifyInstitution(inst.id, {
                                verificationStatus: st,
                                verificationNote: institutionNotes[inst.id]?.trim(),
                              });
                              await onMutated(`Updated institution status to ${st}.`);
                            } catch (err: any) {
                              onError(err?.message);
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer capitalize ${
                            st === 'verified'
                              ? 'bg-emerald-700 text-white disabled:opacity-40'
                              : 'border border-slate-300 bg-white text-slate-800 disabled:opacity-40'
                          }`}
                        >
                          {st === 'verified' ? 'Verify Institution' : st}
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Community & Indigenous Knowledge Permissions Manager */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-start gap-2.5 border-b border-slate-200 pb-3">
          <ShieldCheck className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Community & Indigenous Knowledge Access Permissions (Cultural Safeguard)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Records marked Restricted, Community Consultation Required, Not Suitable for Publication, or Pending Cultural Review are automatically blocked from public indexing and publishing transitions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Record Type</label>
            <select
              value={communityTargetType}
              onChange={(e) => {
                setCommunityTargetType(e.target.value as 'article' | 'submission');
                setCommunityTargetId('');
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="article">Academic Article</option>
              <option value="submission">Contributor Submission</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Record to Configure Permissions
            </label>
            <select
              value={communityTargetId}
              onChange={(e) => {
                const id = e.target.value;
                setCommunityTargetId(id);
                const match = selectableTargets.find((x) => x.id === id);
                if (match?.ck) {
                  setCommunityDraft({
                    isCommunityKnowledge: match.ck.isCommunityKnowledge,
                    communityAttribution: match.ck.communityAttribution,
                    traditionalKnowledgeOwnership: match.ck.traditionalKnowledgeOwnership,
                    permissionAndConsentRecord: match.ck.permissionAndConsentRecord,
                    accessRestriction: match.ck.accessRestriction,
                    communityReviewStatus: match.ck.communityReviewStatus,
                    approvedTerminologyText: (match.ck.communityApprovedTerminology || []).join(', '),
                  });
                }
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              <option value="">Select {communityTargetType}…</option>
              {selectableTargets.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id} — {item.title}
                  {item.ck?.isCommunityKnowledge ? ` [${item.ck.accessRestriction}]` : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {communityTargetId && canManageCommunity && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                setBusy(true);
                await artopediaCmsApi.adminUpdateCommunityPermissions({
                  targetType: communityTargetType,
                  targetId: communityTargetId,
                  communityKnowledge: {
                    isCommunityKnowledge: communityDraft.isCommunityKnowledge,
                    communityAttribution: communityDraft.communityAttribution,
                    traditionalKnowledgeOwnership: communityDraft.traditionalKnowledgeOwnership,
                    permissionAndConsentRecord: communityDraft.permissionAndConsentRecord,
                    accessRestriction: communityDraft.accessRestriction,
                    communityReviewStatus: communityDraft.communityReviewStatus,
                    communityApprovedTerminology: communityDraft.approvedTerminologyText
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                });
                await onMutated('Updated community knowledge access & consent permissions.');
              } catch (err: any) {
                onError(err?.message || 'Unable to update community knowledge permissions.');
              } finally {
                setBusy(false);
              }
            }}
            className="space-y-4 bg-slate-50 border border-slate-200 rounded-lg p-4"
          >
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 cursor-pointer">
              <input
                type="checkbox"
                checked={communityDraft.isCommunityKnowledge}
                onChange={(e) =>
                  setCommunityDraft({ ...communityDraft, isCommunityKnowledge: e.target.checked })
                }
              />
              <span>Classify as Indigenous / Community Cultural Knowledge Record</span>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Public Access Level
                </label>
                <select
                  value={communityDraft.accessRestriction}
                  onChange={(e) =>
                    setCommunityDraft({
                      ...communityDraft,
                      accessRestriction: e.target.value as CmsCommunityAccessLevel,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {(Object.keys(CMS_COMMUNITY_ACCESS_LABELS) as CmsCommunityAccessLevel[]).map((k) => (
                    <option key={k} value={k}>
                      {CMS_COMMUNITY_ACCESS_LABELS[k]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cultural Consultant Review Clearance
                </label>
                <select
                  value={communityDraft.communityReviewStatus}
                  onChange={(e) =>
                    setCommunityDraft({
                      ...communityDraft,
                      communityReviewStatus: e.target.value as 'pending' | 'approved' | 'restricted',
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="pending">Pending Cultural Review</option>
                  <option value="approved">Approved by Cultural Consultant</option>
                  <option value="restricted">Restricted (Withhold Public Publication)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Community Attribution Statement
                </label>
                <input
                  type="text"
                  value={communityDraft.communityAttribution}
                  onChange={(e) =>
                    setCommunityDraft({ ...communityDraft, communityAttribution: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Traditional Knowledge Stewardship / Ownership
                </label>
                <input
                  type="text"
                  value={communityDraft.traditionalKnowledgeOwnership}
                  onChange={(e) =>
                    setCommunityDraft({
                      ...communityDraft,
                      traditionalKnowledgeOwnership: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Permission & Consent Record
                </label>
                <input
                  type="text"
                  value={communityDraft.permissionAndConsentRecord}
                  onChange={(e) =>
                    setCommunityDraft({
                      ...communityDraft,
                      permissionAndConsentRecord: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Community-Approved Terminology (comma-separated)
                </label>
                <input
                  type="text"
                  value={communityDraft.approvedTerminologyText}
                  onChange={(e) =>
                    setCommunityDraft({
                      ...communityDraft,
                      approvedTerminologyText: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>Save Community Knowledge Safeguard</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
};
