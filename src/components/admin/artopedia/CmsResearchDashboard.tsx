import React, { useMemo } from 'react';
import { ARTOPEDIA_COUNTRIES, UN_GEO_REGIONS } from '../../../data/artopediaCountries';
import {
  CMS_RESEARCH_STATUS_META,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsModuleId,
  type CmsResearchVolumeProgramState,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { computeRealDatabaseStats, type UnifiedDisciplineRecord, type UnifiedVolumeRecord } from './cmsMergeHelpers';
import { ArrowRight, RefreshCw } from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onNavigateModule: (mod: CmsModuleId) => void;
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const CmsResearchDashboard: React.FC<Props> = ({
  cmsState,
  volumes,
  disciplines,
  onNavigateModule,
  onMutated,
  onError,
  onRefresh,
  isRefreshing,
}) => {
  const actor = cmsState.currentUser;
  const canManageAllVolumes = roleHasPermission(actor.role, 'manage_all_volumes');
  const canInitPilot = roleHasPermission(actor.role, 'manage_classification');
  const stats = useMemo(
    () => computeRealDatabaseStats(cmsState, volumes, disciplines),
    [cmsState, volumes, disciplines]
  );

  const records = cmsState.researchRecords || [];
  const programVolumes = cmsState.researchProgramVolumes || [];
  const todayIso = new Date().toISOString().slice(0, 10);

  // Global Research Overview (100% live database values)
  const researchOverview = useMemo(() => {
    const recordsInProgress = records.filter(
      (r) =>
        r.status === 'research_planned' ||
        r.status === 'sources_collection' ||
        r.status === 'research_in_progress'
    ).length;
    const completedDossiers = records.filter(
      (r) =>
        r.status === 'dossier_completed' ||
        r.status === 'article_drafting' ||
        r.status === 'academic_review' ||
        r.status === 'cultural_review' ||
        r.status === 'editorial_review' ||
        r.status === 'approved' ||
        r.status === 'published' ||
        r.status === 'periodic_review_required'
    ).length;
    const articlesDrafting =
      cmsState.articles.filter(
        (a) =>
          a.workflowStage === 'research_planned' ||
          a.workflowStage === 'research_in_progress' ||
          a.workflowStage === 'draft_completed'
      ).length;
    const underAcademicReview = cmsState.articles.filter(
      (a) => a.workflowStage === 'academic_review'
    ).length;
    const awaitingCulturalReview = cmsState.articles.filter(
      (a) => a.workflowStage === 'cultural_review'
    ).length;
    const approvedArticles = cmsState.articles.filter(
      (a) => a.workflowStage === 'approved'
    ).length;
    const publishedArticles = cmsState.articles.filter(
      (a) => a.workflowStage === 'published'
    ).length;

    return {
      totalVolumes: stats.totalVolumes,
      totalDisciplines: stats.totalDisciplines,
      totalArtForms: stats.totalArtForms,
      totalResearchRecords: records.length,
      recordsInProgress,
      completedDossiers,
      articlesDrafting,
      underAcademicReview,
      awaitingCulturalReview,
      approvedArticles,
      publishedArticles,
    };
  }, [records, cmsState.articles, stats]);

  // Volume-wise sequential progress across all 15 volumes
  const volumeRows = useMemo(() => {
    return programVolumes.map((pv) => {
      const volRecords = records.filter(
        (r) => r.primaryVolumeId === pv.volumeId || r.volumeIds.includes(pv.volumeId)
      );
      const dossiersReady = volRecords.filter((r) => Boolean(r.dossier?.completedAt) || r.status === 'dossier_completed').length;
      const volArticles = cmsState.articles.filter((a) => a.volumeId === pv.volumeId);
      const published = volArticles.filter((a) => a.workflowStage === 'published').length;
      const inReview = volArticles.filter(
        (a) =>
          a.workflowStage === 'academic_review' ||
          a.workflowStage === 'cultural_review' ||
          a.workflowStage === 'editorial_review'
      ).length;
      const activeDiscCount = disciplines.filter(
        (d) => d.status === 'active' && (d.primaryVolumeId === pv.volumeId || d.relatedVolumeIds.includes(pv.volumeId))
      ).length;
      return {
        pv,
        activeDiscCount,
        recordCount: volRecords.length,
        dossiersReady,
        articleCount: volArticles.length,
        inReview,
        published,
      };
    });
  }, [programVolumes, records, cmsState.articles, disciplines]);

  // Country-wise progress across 195 countries
  const countryStats = useMemo(() => {
    const linkedCountryIdsFromRecords = new Set<string>();
    for (const rec of records) {
      for (const link of rec.countryLinks) {
        linkedCountryIdsFromRecords.add(link.countryId);
      }
    }

    let researchedVerified = 0;
    let underResearch = 0;
    let awaitingVerification = 0;
    const regionBreakdown = UN_GEO_REGIONS.map((region) => {
      const list = ARTOPEDIA_COUNTRIES.filter((c) => c.unRegion === region);
      let ver = 0;
      let act = 0;
      let awt = 0;
      for (const c of list) {
        const ov = cmsState.countryOverrides[c.id];
        if (ov?.researchStatus === 'verified') ver++;
        else if (ov?.researchStatus === 'under_review') awt++;
        else if (
          ov?.researchStatus === 'in_progress' ||
          (ov && ov.associations.length > 0) ||
          linkedCountryIdsFromRecords.has(c.id)
        ) {
          act++;
        }
      }
      researchedVerified += ver;
      underResearch += act;
      awaitingVerification += awt;
      return {
        region,
        total: list.length,
        verified: ver,
        active: act,
        awaitingVerification: awt,
      };
    });

    const publishedCountrySurveys = new Set<string>();
    for (const art of cmsState.articles) {
      if (art.workflowStage === 'published') {
        for (const cid of art.countryIds) {
          publishedCountrySurveys.add(cid);
        }
      }
    }

    return {
      registered: ARTOPEDIA_COUNTRIES.length,
      researchedVerified,
      underResearch,
      awaitingVerification,
      publishedSurveys: publishedCountrySurveys.size,
      regionBreakdown,
    };
  }, [cmsState.countryOverrides, cmsState.articles, records]);

  // Source quality counts
  const sourceStats = useMemo(() => {
    const refs = cmsState.references;
    const primaryCount = refs.filter(
      (r) =>
        r.sourceCategory === 'primary_source' ||
        r.sourceType === 'historical_manuscript' ||
        r.sourceType === 'interview_oral_history' ||
        r.sourceType === 'primary_archival_material'
    ).length;
    const academicCount = refs.filter(
      (r) =>
        r.sourceCategory === 'academic_source' ||
        r.sourceType === 'academic_journal' ||
        r.sourceType === 'research_paper' ||
        r.sourceType === 'thesis_dissertation' ||
        r.sourceType === 'book'
    ).length;
    const intlCount = refs.filter(
      (r) => r.sourceCategory === 'international_organisation' || r.sourceType === 'unesco_record'
    ).length;
    const verifiedCount = refs.filter((r) => r.verificationStatus === 'verified').length;
    const needingReview = refs.filter((r) => r.verificationStatus !== 'verified').length;

    return {
      total: refs.length,
      primaryCount,
      academicCount,
      intlCount,
      verifiedCount,
      needingReview,
    };
  }, [cmsState.references]);

  // Research workload counts
  const workloadStats = useMemo(() => {
    const assigns = cmsState.assignments;
    const pending = assigns.filter((a) => a.status !== 'completed');
    const overdue = pending.filter((a) => Boolean(a.targetDate) && a.targetDate < todayIso);
    const completed = assigns.filter((a) => a.status === 'completed');
    const activeResearcherIds = new Set<string>();
    for (const a of pending) {
      if (a.assignedResearcherId) activeResearcherIds.add(a.assignedResearcherId);
    }
    for (const r of records) {
      if (r.assignedResearcherId && r.status !== 'published') {
        activeResearcherIds.add(r.assignedResearcherId);
      }
    }
    return {
      assignedProjects: assigns.length,
      activeResearchers: activeResearcherIds.size,
      pendingAssignments: pending.length,
      overdueAssignments: overdue.length,
      completedProjects: completed.length,
    };
  }, [cmsState.assignments, records, todayIso]);

  const handleSetVolumeStatus = async (
    vol: CmsResearchVolumeProgramState,
    programStatus: CmsResearchVolumeProgramState['programStatus']
  ) => {
    try {
      await artopediaCmsApi.updateResearchVolumeProgram(vol.volumeId, { programStatus });
      await onMutated(`Set Volume ${vol.romanNumeral} (${vol.title}) programme status to "${programStatus}".`);
    } catch (err: any) {
      onError(err?.message || 'Unable to update volume programme status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Global Academic Research & Content Population Dashboard
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Live database metrics across all 15 encyclopedia volumes, 195 countries, reference verification, and editorial workload. Zero estimated or invented metrics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canInitPilot && (
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await artopediaCmsApi.initVolume01ResearchPilot();
                  await onMutated(
                    `Synchronised 15-volume programme (+${res.volumesSeeded} volumes) and Volume 01 13-discipline pilot (+${res.pilotRecordsSeeded} records).`
                  );
                } catch (err: any) {
                  onError(err?.message || 'Failed to sync Volume 01 pilot.');
                }
              }}
              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sync Volume 01 Pilot
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing…' : 'Sync Live Counts'}</span>
          </button>
        </div>
      </div>

      {/* 1. Global Research Overview (11 real counts) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Global Research Overview</h3>
          <button
            type="button"
            onClick={() => onNavigateModule('research-inventory')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap cursor-pointer"
          >
            <span>Open Research Inventory</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {[
            { label: 'Total Volumes', value: researchOverview.totalVolumes, target: 'volumes' as CmsModuleId },
            { label: 'Identified Disciplines', value: researchOverview.totalDisciplines, target: 'disciplines' as CmsModuleId },
            { label: 'Identified Art Forms', value: researchOverview.totalArtForms, target: 'art-forms' as CmsModuleId },
            { label: 'Total Research Records', value: researchOverview.totalResearchRecords, target: 'research-inventory' as CmsModuleId },
            { label: 'Records in Progress', value: researchOverview.recordsInProgress, target: 'research-inventory' as CmsModuleId },
            { label: 'Completed Dossiers', value: researchOverview.completedDossiers, target: 'research-inventory' as CmsModuleId },
            { label: 'Articles Being Drafted', value: researchOverview.articlesDrafting, target: 'articles' as CmsModuleId },
            { label: 'Under Academic Review', value: researchOverview.underAcademicReview, target: 'reviews' as CmsModuleId },
            { label: 'Awaiting Cultural Review', value: researchOverview.awaitingCulturalReview, target: 'reviews' as CmsModuleId },
            { label: 'Approved Articles', value: researchOverview.approvedArticles, target: 'reviews' as CmsModuleId },
            { label: 'Published Articles', value: researchOverview.publishedArticles, target: 'articles' as CmsModuleId },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigateModule(item.target)}
              className="text-left rounded-xl border border-slate-200 bg-white hover:border-[#0B1E38]/40 px-4 py-3 transition-colors cursor-pointer"
            >
              <div className="text-xs font-medium text-slate-500 truncate">{item.label}</div>
              <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                {item.value.toLocaleString()}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Source Quality & Research Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Source Discovery & Reference Quality</h3>
            <button
              type="button"
              onClick={() => onNavigateModule('references')}
              className="text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap cursor-pointer"
            >
              Manage Sources
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {[
              { label: 'Total References', value: sourceStats.total },
              { label: 'Primary Sources', value: sourceStats.primaryCount },
              { label: 'Academic Sources', value: sourceStats.academicCount },
              { label: 'International Orgs', value: sourceStats.intlCount },
              { label: 'Verified References', value: sourceStats.verifiedCount },
              { label: 'Requiring Review', value: sourceStats.needingReview },
            ].map((s) => (
              <div key={s.label} className="px-4 py-3.5 border-b border-slate-100">
                <div className="text-xs text-slate-500">{s.label}</div>
                <div className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-1">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Research Workload & Assignments</h3>
            <button
              type="button"
              onClick={() => onNavigateModule('assignments')}
              className="text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap cursor-pointer"
            >
              Open Assignments
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {[
              { label: 'Assigned Projects', value: workloadStats.assignedProjects },
              { label: 'Active Researchers', value: workloadStats.activeResearchers },
              { label: 'Pending Assignments', value: workloadStats.pendingAssignments },
              { label: 'Overdue Assignments', value: workloadStats.overdueAssignments },
              { label: 'Completed Projects', value: workloadStats.completedProjects },
              { label: 'Batch Queue Runs', value: (cmsState.researchBatches || []).length },
            ].map((w) => (
              <div key={w.label} className="px-4 py-3.5 border-b border-slate-100">
                <div className="text-xs text-slate-500">{w.label}</div>
                <div
                  className={`text-xl font-bold font-mono tabular-nums mt-1 ${
                    w.label === 'Overdue Assignments' && w.value > 0 ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {w.value}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Volume-wise Sequential Programme Progress (All 15 Volumes) */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Sequential 15-Volume Research Programme Progress
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Volume 01 – Visual & Fine Arts is the active initial pilot volume; subsequent volumes advance sequentially.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateModule('research-batches')}
            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
          >
            Open Batch Processing
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-2.5 px-4">Vol.</th>
                <th className="py-2.5 px-4">Encyclopedia Volume</th>
                <th className="py-2.5 px-4">Programme Status</th>
                <th className="py-2.5 px-4 text-right">Disciplines Indexed</th>
                <th className="py-2.5 px-4 text-right">Research Records</th>
                <th className="py-2.5 px-4 text-right">Dossiers Completed</th>
                <th className="py-2.5 px-4 text-right">Articles In Review</th>
                <th className="py-2.5 px-4 text-right">Published</th>
                {canManageAllVolumes && <th className="py-2.5 px-4 text-right">Sequence Control</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {volumeRows.map((row) => (
                <tr key={row.pv.volumeId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {String(row.pv.order).padStart(2, '0')} · {row.pv.romanNumeral}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">{row.pv.title}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap font-semibold">
                    <span
                      className={
                        row.pv.programStatus === 'active'
                          ? 'text-emerald-700'
                          : row.pv.programStatus === 'completed'
                          ? 'text-[#0B1E38]'
                          : 'text-slate-500'
                      }
                    >
                      {row.pv.programStatus === 'active'
                        ? 'Active Programme'
                        : row.pv.programStatus === 'completed'
                        ? 'Completed'
                        : 'Queued'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {row.activeDiscCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {row.recordCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {row.dossiersReady}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">
                    {row.inReview}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 font-semibold">
                    {row.published}
                  </td>
                  {canManageAllVolumes && (
                    <td className="py-2.5 px-4 text-right whitespace-nowrap">
                      <select
                        value={row.pv.programStatus}
                        onChange={(e) =>
                          handleSetVolumeStatus(
                            row.pv,
                            e.target.value as CmsResearchVolumeProgramState['programStatus']
                          )
                        }
                        aria-label={`Set status for Volume ${row.pv.order}`}
                        className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-800"
                      >
                        <option value="active">Active</option>
                        <option value="queued">Queued</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Country-wise Progress & Research Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Country-Wise Research Progress (195-Country Register)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {countryStats.registered} Registered · {countryStats.researchedVerified} Researched ·{' '}
                {countryStats.underResearch} Under Research · {countryStats.awaitingVerification} Awaiting Verification ·{' '}
                {countryStats.publishedSurveys} Published Country Surveys
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateModule('countries')}
              className="text-xs font-semibold text-[#0A2566] hover:underline whitespace-nowrap cursor-pointer"
            >
              Country Register
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-4">UN Region</th>
                  <th className="py-2.5 px-4 text-right">Registered</th>
                  <th className="py-2.5 px-4 text-right">Researched</th>
                  <th className="py-2.5 px-4 text-right">Under Research</th>
                  <th className="py-2.5 px-4 text-right">Awaiting Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {countryStats.regionBreakdown.map((r) => (
                  <tr key={r.region} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-medium text-slate-900">{r.region}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700">{r.total}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700">{r.verified}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-800">{r.active}</td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-amber-700">
                      {r.awaitingVerification}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200">
            <h3 className="text-sm font-bold text-slate-900">12-Stage Research Verification Pipeline</h3>
          </div>
          <div className="divide-y divide-slate-100">
            {CMS_RESEARCH_STATUS_META.map((st) => {
              const count = records.filter((r) => r.status === st.status).length;
              return (
                <div key={st.status} className="px-4 py-2 flex items-center justify-between text-xs">
                  <span className="text-slate-700">
                    {String(st.order).padStart(2, '0')}. {st.label}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">{count}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
