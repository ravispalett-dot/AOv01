import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Shield,
  UserPlus,
} from 'lucide-react';
import {
  ANALYTICS_ROLE_META,
  ANALYTICS_ROLE_PERMISSIONS,
  analyticsRoleHasPermission,
  REPORT_CATALOG,
  type AnalyticsAdminAccountPublic,
  type AnalyticsAdminRole,
  type AnalyticsFilterQuery,
  type AoAnalyticsDashboardPayload,
  type ReportCategoryId,
} from '../../../types/aoAnalyticsTypes';
import { aoAnalyticsApi } from '../../../services/aoAnalyticsApi';
import { formatAdminDateTime } from '../adminTypes';
import { MetricIntegrityText, SectionHeader } from './AnalyticsCharts';

export const ReportsExportCenterView: React.FC<{
  payload: AoAnalyticsDashboardPayload;
  filter: AnalyticsFilterQuery;
}> = ({ payload, filter }) => {
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<'reports' | 'glossary'>('reports');

  const allowedReports = REPORT_CATALOG.filter((rep) =>
    analyticsRoleHasPermission(payload.role, rep.requiredPermission)
  );

  const handleDownload = async (
    category: ReportCategoryId,
    format: 'csv' | 'xls' | 'pdf'
  ) => {
    const key = `${category}:${format}`;
    setBusyKey(key);
    setExportError(null);
    setExportSuccess(null);
    try {
      await aoAnalyticsApi.downloadReport(category, format, filter);
      setExportSuccess(
        `Exported ${category.replace(/_/g, ' ')} (${format.toUpperCase()}) for ${payload.filter.startDate.slice(
          0,
          10
        )} to ${payload.filter.endDate.slice(0, 10)}.`
      );
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to generate analytics export.'
      );
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reports & Export Center"
        subtitle="Download structured CSV, Excel (.xls), and PDF reports across all permitted platform modules using your active date, country, and member-type filters."
        integrity="aggregated"
        rightSlot={
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSubTab('reports')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                subTab === 'reports'
                  ? 'bg-[#0A2566] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Catalog ({allowedReports.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('glossary')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                subTab === 'glossary'
                  ? 'bg-[#0A2566] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>KPI Glossary ({payload.glossary.length})</span>
            </button>
          </div>
        }
      />

      {/* Active Export Scope Summary */}
      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="text-slate-600">
          <span className="font-bold text-slate-900">Active Export Window: </span>
          <span className="font-mono tabular-nums">
            {payload.filter.startDate.slice(0, 10)} → {payload.filter.endDate.slice(0, 10)}
          </span>
          <span className="text-slate-300 mx-2">·</span>
          <span>Country: {filter.country && filter.country !== 'all' ? filter.country : 'All'}</span>
          <span className="text-slate-300 mx-2">·</span>
          <span>User Type: {filter.userType && filter.userType !== 'all' ? filter.userType : 'All'}</span>
        </div>
        <div className="text-[11px] font-semibold text-slate-500">
          Role Scope: {ANALYTICS_ROLE_META[payload.role]?.label}
        </div>
      </div>

      {exportError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {exportError}
        </div>
      )}
      {exportSuccess && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {exportSuccess}
        </div>
      )}

      {subTab === 'reports' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allowedReports.map((rep) => (
            <div
              key={rep.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900">{rep.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{rep.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-mono text-slate-400">
                  perm: {rep.requiredPermission}
                </span>
                <div className="flex items-center gap-2">
                  {(
                    [
                      { fmt: 'csv', label: 'CSV', icon: FileText },
                      { fmt: 'xls', label: 'Excel', icon: FileSpreadsheet },
                      { fmt: 'pdf', label: 'PDF', icon: Download },
                    ] as const
                  ).map(({ fmt, label, icon: Icon }) => {
                    const key = `${rep.id}:${fmt}`;
                    const isBusy = busyKey === key;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        disabled={busyKey !== null}
                        onClick={() => void handleDownload(rep.id, fmt)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-[#0A2566] hover:text-white hover:border-[#0A2566] disabled:opacity-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 transition-colors cursor-pointer"
                      >
                        <Icon className="h-3 w-3" />
                        <span>{isBusy ? 'Exporting...' : label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">
              KPI Calculation Formulas & Data Integrity Glossary
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Every metric on ArtistOcean is computed from real stores and labeled by data source.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-4">Metric</th>
                  <th className="py-2.5 px-4">Formula / Definition</th>
                  <th className="py-2.5 px-4">Source Store</th>
                  <th className="py-2.5 px-4">Integrity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payload.glossary.map((item) => (
                  <tr key={item.metric}>
                    <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {item.metric}
                    </td>
                    <td className="py-3 px-4 text-slate-600 leading-relaxed">{item.formula}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {item.source}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <MetricIntegrityText status={item.integrity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminGovernanceView: React.FC<{
  currentAdminId: string;
}> = ({ currentAdminId }) => {
  const [admins, setAdmins] = useState<AnalyticsAdminAccountPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<AnalyticsAdminRole>('business_admin');
  const [submitting, setSubmitting] = useState(false);

  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');

  const fetchAdmins = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await aoAnalyticsApi.listAdmins();
      setAdmins(res.admins);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load analytics admins.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAdmins();
  }, []);

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await aoAnalyticsApi.createAdmin({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });
      setAdmins((prev) => [...prev, res.admin]);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNotice(`Created ${ANALYTICS_ROLE_META[res.admin.role].label} account for ${res.admin.email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create analytics admin.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRole = async (adminId: string, role: AnalyticsAdminRole) => {
    setError(null);
    setNotice(null);
    try {
      const res = await aoAnalyticsApi.updateAdmin(adminId, { role });
      setAdmins((prev) => prev.map((a) => (a.id === adminId ? res.admin : a)));
      setNotice(`Updated role for ${res.admin.email} to ${ANALYTICS_ROLE_META[role].label}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update role.');
    }
  };

  const handleToggleStatus = async (admin: AnalyticsAdminAccountPublic) => {
    const nextStatus = admin.status === 'active' ? 'suspended' : 'active';
    setError(null);
    setNotice(null);
    try {
      const res = await aoAnalyticsApi.updateAdmin(admin.id, { status: nextStatus });
      setAdmins((prev) => prev.map((a) => (a.id === admin.id ? res.admin : a)));
      setNotice(`Account ${res.admin.email} is now ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update admin status.');
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTargetId) return;
    setError(null);
    setNotice(null);
    try {
      const res = await aoAnalyticsApi.updateAdmin(resetTargetId, {
        resetPassword: resetPasswordValue,
      });
      setNotice(`Password rotated and active sessions revoked for ${res.admin.email}.`);
      setResetTargetId(null);
      setResetPasswordValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="RBAC Admin Governance & Permissions"
        subtitle="Manage role-scoped ArtistOcean Analytics administrator accounts. All permissions and report exports are enforced server-side on every request."
        integrity="real_time"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Provision New Admin */}
        <form
          onSubmit={handleCreateAdmin}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#0A2566]" />
            <h3 className="text-sm font-bold text-slate-900">Provision Analytics Admin</h3>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Priya Nair"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="bi-lead@artistocean.art"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Initial Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Assigned RBAC Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as AnalyticsAdminRole)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0A2566]"
              >
                {(Object.keys(ANALYTICS_ROLE_META) as AnalyticsAdminRole[]).map((roleKey) => (
                  <option key={roleKey} value={roleKey}>
                    {ANALYTICS_ROLE_META[roleKey].label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
                {ANALYTICS_ROLE_META[newRole].summary}
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-50 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            {submitting ? 'Provisioning...' : 'Create Scoped Admin'}
          </button>
        </form>

        {/* Active Admin Roster */}
        <div className="xl:col-span-2 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#0A2566]" />
              <h3 className="text-sm font-bold text-slate-900">
                Authorized Analytics Administrators ({admins.length})
              </h3>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold text-slate-500">
                  <th className="py-2.5 px-4">Administrator</th>
                  <th className="py-2.5 px-4">RBAC Role</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Last Login</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Loading administrator roster...
                    </td>
                  </tr>
                ) : (
                  admins.map((admin) => {
                    const isSelf = admin.id === currentAdminId;
                    return (
                      <tr key={admin.id} className="hover:bg-slate-50/60">
                        <td className="py-2.5 px-4">
                          <div className="font-bold text-slate-900">
                            {admin.name}
                            {isSelf && (
                              <span className="ml-1.5 text-[11px] font-semibold text-[#0A2566]">
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500">{admin.email}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          <select
                            value={admin.role}
                            disabled={isSelf}
                            onChange={(e) =>
                              void handleUpdateRole(admin.id, e.target.value as AnalyticsAdminRole)
                            }
                            className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 disabled:opacity-60"
                          >
                            {(Object.keys(ANALYTICS_ROLE_META) as AnalyticsAdminRole[]).map(
                              (roleKey) => (
                                <option key={roleKey} value={roleKey}>
                                  {ANALYTICS_ROLE_META[roleKey].label}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="py-2.5 px-4">
                          <span
                            className={
                              admin.status === 'active'
                                ? 'font-semibold text-emerald-700'
                                : 'font-semibold text-rose-700'
                            }
                          >
                            {admin.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-slate-500">
                          {admin.lastLoginAt ? formatAdminDateTime(admin.lastLoginAt) : 'Never'}
                        </td>
                        <td className="py-2.5 px-4 text-right space-x-2 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setResetTargetId(admin.id);
                              setResetPasswordValue('');
                            }}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                          >
                            <KeyRound className="h-3 w-3" />
                            <span>Reset Key</span>
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => void handleToggleStatus(admin)}
                              className={`rounded border px-2 py-1 text-[11px] font-semibold cursor-pointer ${
                                admin.status === 'active'
                                  ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              {admin.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {resetTargetId && (
            <form
              onSubmit={handlePasswordReset}
              className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800">New password for selected admin:</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={resetPasswordValue}
                  onChange={(e) => setResetPasswordValue(e.target.value)}
                  placeholder="Min 8 characters"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-900"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setResetTargetId(null)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0A2566] px-3 py-1.5 font-bold text-white cursor-pointer"
                >
                  Rotate Password
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Role Permission Reference */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="text-sm font-bold text-slate-900">6-Role Capability Matrix</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 divide-y md:divide-y-0 md:gap-px bg-slate-200">
          {(Object.keys(ANALYTICS_ROLE_META) as AnalyticsAdminRole[]).map((roleKey) => (
            <div key={roleKey} className="bg-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900">
                  {ANALYTICS_ROLE_META[roleKey].label}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  {ANALYTICS_ROLE_PERMISSIONS[roleKey].length} perms
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {ANALYTICS_ROLE_META[roleKey].summary}
              </p>
              <div className="font-mono text-[10px] text-slate-500 leading-relaxed">
                {ANALYTICS_ROLE_PERMISSIONS[roleKey].join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
