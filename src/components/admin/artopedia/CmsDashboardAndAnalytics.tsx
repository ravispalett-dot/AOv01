import React, { useMemo, useState } from 'react';
import { ARTOPEDIA_COUNTRIES, UN_GEO_REGIONS } from '../../../data/artopediaCountries';
import {
  CMS_ROLE_META,
  CMS_WORKFLOW_STAGES,
  type CmsBootstrapPayload,
  type CmsModuleId,
} from '../../../types/artopediaCmsTypes';
import { downloadCsv, downloadJson, formatAdminDateTime } from '../adminTypes';
import {
  computeRealDatabaseStats,
  type UnifiedDisciplineRecord,
  type UnifiedVolumeRecord,
} from './cmsMergeHelpers';
import { ArrowRight, Download, RefreshCw } from 'lucide-react';

interface Props {
  mode: 'dashboard' | 'reports';
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onNavigateModule: (mod: CmsModuleId) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const CmsDashboardAndAnalytics: React.FC<Props> = ({
  mode,
  cmsState,
  volumes,
  disciplines,
  onNavigateModule,
  onRefresh,
  isRefreshing,
}) => {
  const [auditFilterType, setAuditFilterType] = useState<string>('all');
  const stats = useMemo(
    () => computeRealDatabaseStats(cmsState, volumes, disciplines),
    [cmsState, volumes, disciplines]
  );

  // Volume publication progress (real counts only)
  const volumeProgress = useMemo(() => {
    return volumes.map((vol) => {
      const discCount = disciplines.filter(
        (d) => d.status === 'active' && d.primaryVolumeId === vol.id
      ).length;
      const volArticles = cmsState.articles.filter((a) => a.volumeId === vol.id);
      const publishedCount = volArticles.filter((a) => a.workflowStage === 'published').length;
      const inReviewCount = volArticles.filter(
        (a) =>
          a.workflowStage === 'academic_review' ||
          a.workflowStage === 'cultural_review' ||
          a.workflowStage === 'editorial_review'
      ).length;
      const editors = cmsState.contributors
        .filter((c) => vol.assignedEditorIds.includes(c.id))
        .map((c) => c.name);
      return {
        volume: vol,
        discCount,
        totalArticles: volArticles.length,
        publishedCount,
        inReviewCount,
        editors,
      };
    });
  }, [volumes, disciplines, cmsState.articles, cmsState.contributors]);

  // Article status distribution (real counts only)
  const statusDistribution = useMemo(() => {
    return CMS_WORKFLOW_STAGES.map((st) => ({
      ...st,
      count: cmsState.articles.filter((a) => a.workflowStage === st.stage).length,
    }));
  }, [cmsState.articles]);

  // Research progress by UN region across all 195 countries
  const countryRegionProgress = useMemo(() => {
    return UN_GEO_REGIONS.map((region) => {
      const regionCountries = ARTOPEDIA_COUNTRIES.filter((c) => c.unRegion === region);
      let verified = 0;
      let inProgress = 0;
      let totalAssociations = 0;
      for (const c of regionCountries) {
        const ov = cmsState.countryOverrides[c.id];
        if (ov) {
          if (ov.researchStatus === 'verified') verified++;
          else if (ov.researchStatus !== 'pending' || ov.associations.length > 0) inProgress++;
          totalAssociations += ov.associations.length;
        }
      }
      return {
        region,
        totalStates: regionCountries.length,
        verified,
        inProgress,
        pending: regionCountries.length - verified - inProgress,
        totalAssociations,
      };
    });
  }, [cmsState.countryOverrides]);

  // Editorial workload per contributor
  const editorialWorkload = useMemo(() => {
    return cmsState.contributors.map((c) => {
      const assignedResearch = cmsState.assignments.filter(
        (a) => a.assignedResearcherId === c.id && a.status !== 'completed'
      ).length;
      const reviewingArticles = cmsState.articles.filter(
        (a) =>
          (a.assignedReviewerIds.includes(c.id) ||
            a.assignedCulturalConsultantIds.includes(c.id)) &&
          a.workflowStage !== 'published' &&
          a.workflowStage !== 'archived'
      ).length;
      const authoredArticles = cmsState.articles.filter((a) => a.authorIds.includes(c.id)).length;
      return {
        contributor: c,
        assignedResearch,
        reviewingArticles,
        authoredArticles,
        totalActive: assignedResearch + reviewingArticles,
      };
    });
  }, [cmsState.contributors, cmsState.assignments, cmsState.articles]);

  const recentlyUpdatedArticles = useMemo(
    () =>
      [...cmsState.articles]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 8),
    [cmsState.articles]
  );

  const pendingApprovalArticles = useMemo(
    () =>
      cmsState.articles.filter(
        (a) =>
          a.workflowStage === 'academic_review' ||
          a.workflowStage === 'cultural_review' ||
          a.workflowStage === 'editorial_review' ||
          a.workflowStage === 'approved'
      ),
    [cmsState.articles]
  );

  const filteredAuditLogs = useMemo(() => {
    if (auditFilterType === 'all') return cmsState.auditLogs;
    return cmsState.auditLogs.filter((l) => l.entityType === auditFilterType);
  }, [cmsState.auditLogs, auditFilterType]);

  const handleExportAuditCsv = () => {
    downloadCsv(
      `artopedia-audit-log-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Timestamp', 'Actor', 'Email', 'Role', 'Action', 'Entity Type', 'Entity ID', 'Summary'],
      filteredAuditLogs.map((l) => [
        l.timestamp,
        l.actorName,
        l.actorEmail,
        l.actorRole,
        l.action,
        l.entityType,
        l.entityId,
        l.summary,
      ])
    );
  };

  const handleExportReportJson = () => {
    downloadJson(`artopedia-cms-report-${new Date().toISOString().slice(0, 10)}.json`, {
      generatedAt: new Date().toISOString(),
      realDatabaseCounts: stats,
      volumeProgress: volumeProgress.map((vp) => ({
        volumeId: vp.volume.id,
        title: vp.volume.title,
        disciplines: vp.discCount,
        totalArticles: vp.totalArticles,
        publishedArticles: vp.publishedCount,
      })),
      countryRegionProgress,
      statusDistribution: statusDistribution.map((s) => ({ stage: s.stage, count: s.count })),
    });
  };

  if (mode === 'reports') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Reports, Analytics & Editorial Audit Trail</h2>
            <p className="text-sm text-slate-600 mt-1">
              Live encyclopedia coverage metrics, contributor workload, and immutable administrative audit records.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportReportJson}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Coverage JSON</span>
            </button>
            <button
              type="button"
              onClick={handleExportAuditCsv}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Audit CSV</span>
            </button>
          </div>
        </div>

        {/* Regional Country Research Coverage Table */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Country Research Progress by UN Geographical Region</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Conventional 195-state register coverage derived directly from verified Country & Heritage records.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {stats.countriesWithProgress} / {stats.totalCountries} active
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-5">UN Region</th>
                  <th className="py-2.5 px-4 text-right">States</th>
                  <th className="py-2.5 px-4 text-right">Verified</th>
                  <th className="py-2.5 px-4 text-right">In Progress</th>
                  <th className="py-2.5 px-4 text-right">Pending</th>
                  <th className="py-2.5 px-5 text-right">Art Associations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {countryRegionProgress.map((r) => (
                  <tr key={r.region} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-medium text-slate-900">{r.region}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">{r.totalStates}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700">{r.verified}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-amber-700">{r.inProgress}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">{r.pending}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-900 font-semibold">
                      {r.totalAssociations}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Contributor Workload */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">Editorial & Research Workload</h3>
            <p className="text-xs text-slate-500 mt-0.5">Active manuscripts, review queues, and research projects per team member.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-5">Contributor</th>
                  <th className="py-2.5 px-4">Role</th>
                  <th className="py-2.5 px-4 text-right">Authored Articles</th>
                  <th className="py-2.5 px-4 text-right">Assigned Reviews</th>
                  <th className="py-2.5 px-5 text-right">Open Research Projects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {editorialWorkload.map((w) => (
                  <tr key={w.contributor.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900">{w.contributor.name}</div>
                      <div className="text-xs text-slate-500">{w.contributor.email}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {CMS_ROLE_META[w.contributor.role].label}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {w.authoredArticles}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {w.reviewingArticles}
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-900 font-semibold">
                      {w.assignedResearch}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Administrative Audit Trail */}
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Administrative & Editorial Audit Log</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Permanent server-recorded trail of authentication, editorial reviews, approvals, publications, and policy changes.
              </p>
            </div>
            <select
              value={auditFilterType}
              onChange={(e) => setAuditFilterType(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#0B1E38]"
              aria-label="Filter audit logs by entity"
            >
              <option value="all">All Entities ({cmsState.auditLogs.length})</option>
              <option value="article">Articles</option>
              <option value="volume">Volumes</option>
              <option value="discipline">Classifications</option>
              <option value="country">Countries & Heritage</option>
              <option value="reference">References</option>
              <option value="assignment">Research Assignments</option>
              <option value="relationship">Relationships</option>
              <option value="media">Media Library</option>
              <option value="search_index">Search Index</option>
              <option value="contributor">Contributors</option>
              <option value="settings">System Policies</option>
              <option value="auth">Authentication</option>
            </select>
          </div>
          {filteredAuditLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No audit log entries recorded for this filter yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-5">Timestamp</th>
                    <th className="py-2.5 px-4">Actor & Role</th>
                    <th className="py-2.5 px-4">Action</th>
                    <th className="py-2.5 px-5">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAuditLogs.slice(0, 100).map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-5 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {formatAdminDateTime(log.timestamp)}
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-900">{log.actorName}</span>
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="text-slate-600">{CMS_ROLE_META[log.actorRole]?.shortLabel || log.actorRole}</span>
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-700 whitespace-nowrap">{log.action}</td>
                      <td className="py-2.5 px-5 text-slate-700">{log.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  // =========================================================================
  // MODULE 1: ADMIN OVERVIEW DASHBOARD (Real Database Counts Only)
  // =========================================================================
  const kpiMetrics: Array<{ label: string; value: number; sub: string; module: CmsModuleId }> = [
    { label: 'Encyclopedia Volumes', value: stats.totalVolumes, sub: `${stats.archivedVolumes} archived`, module: 'volumes' },
    { label: 'Major Disciplines (L2)', value: stats.totalDisciplines, sub: 'Canonical registry', module: 'disciplines' },
    { label: 'Sub-disciplines (L3)', value: stats.totalSubDisciplines, sub: 'Active hierarchy', module: 'disciplines' },
    { label: 'Art-Form Records (L4–L6)', value: stats.totalArtForms, sub: 'Forms, styles & techniques', module: 'art-forms' },
    { label: 'Country Register', value: stats.totalCountries, sub: `${stats.countriesWithProgress} with research data`, module: 'countries' },
    { label: 'Total Academic Articles', value: stats.totalArticles, sub: `${stats.publishedArticles} published`, module: 'articles' },
    { label: 'Published Articles', value: stats.publishedArticles, sub: 'Live in public index', module: 'articles' },
    { label: 'Draft Articles', value: stats.draftArticles, sub: 'Planned / researching / draft', module: 'articles' },
    { label: 'Articles Under Review', value: stats.underReviewArticles, sub: 'Academic / Cultural / Editorial', module: 'reviews' },
    { label: 'Awaiting Approval', value: stats.awaitingApprovalArticles, sub: 'Ready for publication sign-off', module: 'reviews' },
    { label: 'Requiring Revision', value: stats.revisionArticles, sub: 'Returned with reviewer notes', module: 'reviews' },
    { label: 'Research Assignments', value: stats.totalAssignments, sub: `${stats.openAssignments} open deliverables`, module: 'assignments' },
    { label: 'Pending Editorial Tasks', value: stats.pendingEditorialTasks, sub: `${stats.pendingRelationships} links · ${stats.pendingMediaClearance} media`, module: 'reviews' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Artopedia CMS Overview</h2>
          <p className="text-sm text-slate-600 mt-1">
            Real-time database counts across all encyclopedia volumes, classification records, 195 countries, and editorial workflows.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Syncing…' : 'Sync Database'}</span>
        </button>
      </div>

      {/* Real Database KPI Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
        {kpiMetrics.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigateModule(m.module)}
            className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#0B1E38]/40 px-4 py-3.5 transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-slate-500">{m.label}</div>
            <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
              {m.value.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 mt-1 truncate">{m.sub}</div>
          </button>
        ))}
      </section>

      {/* Two-Column Visual Summaries: Publication Progress by Volume & Article Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Publication Progress by Volume */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Publication Progress by Volume</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Canonical taxonomy coverage vs. live CMS articles per encyclopedia volume.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('volumes')}
              className="text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Manage Volumes
            </button>
          </div>
          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
            {volumeProgress.map((vp) => {
              const pct =
                vp.totalArticles > 0 ? Math.round((vp.publishedCount / vp.totalArticles) * 100) : 0;
              return (
                <div key={vp.volume.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-xs text-slate-500 shrink-0">
                        Vol. {vp.volume.romanNumeral}
                      </span>
                      <span className="font-semibold text-slate-900 truncate">{vp.volume.title}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>{vp.discCount} indexed classifications</span>
                      <span className="mx-1.5">·</span>
                      <span>{vp.totalArticles} articles</span>
                      <span className="mx-1.5">·</span>
                      <span>{vp.publishedCount} published</span>
                    </div>
                  </div>
                  <div className="w-32 shrink-0">
                    <div className="flex justify-between text-xs font-mono tabular-nums text-slate-600 mb-1">
                      <span>{vp.publishedCount}/{vp.totalArticles}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0B1E38] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Article Status Distribution & Country Progress */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Article Workflow Distribution</h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {stats.totalArticles} total
              </span>
            </div>
            <div className="p-5 space-y-2.5">
              {statusDistribution.map((st) => {
                const widthPct =
                  stats.totalArticles > 0 ? Math.round((st.count / stats.totalArticles) * 100) : 0;
                return (
                  <div key={st.stage} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 font-medium">{st.label}</span>
                      <span className="font-mono tabular-nums text-slate-900 font-semibold">
                        {st.count}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-slate-700 transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Country Research Progress</h3>
              <button
                type="button"
                onClick={() => onNavigateModule('countries')}
                className="text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open 195-State Register
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {countryRegionProgress.map((r) => (
                <div key={r.region} className="px-5 py-2.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800">{r.region}</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {r.verified} verified · {r.inProgress} active · {r.totalStates} states
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Two Columns: Recently Updated Articles & Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recently Updated Articles</h3>
            <button
              type="button"
              onClick={() => onNavigateModule('articles')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Article Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {recentlyUpdatedArticles.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No CMS articles created yet. Open Article Management to draft the first verified scholarly article.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentlyUpdatedArticles.map((art) => (
                <div key={art.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{art.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>{art.id}</span>
                      <span className="mx-1.5">·</span>
                      <span>v{art.versionNumber}</span>
                      <span className="mx-1.5">·</span>
                      <span>Updated by {art.updatedBy}</span>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
                    {CMS_WORKFLOW_STAGES.find((s) => s.stage === art.workflowStage)?.shortLabel || art.workflowStage}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Pending Editorial Approvals</h3>
            <button
              type="button"
              onClick={() => onNavigateModule('reviews')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Review Queue</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {pendingApprovalArticles.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-500">
              No articles currently awaiting Academic, Cultural, or Editorial approval.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingApprovalArticles.slice(0, 8).map((art) => (
                <div key={art.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">{art.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      <span>Stage: {CMS_WORKFLOW_STAGES.find((s) => s.stage === art.workflowStage)?.label}</span>
                      {art.reviewDeadline && (
                        <>
                          <span className="mx-1.5">·</span>
                          <span>Due {art.reviewDeadline}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateModule('reviews')}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Inspect
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
