import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Database,
  Download,
  FileText,
  Layers,
  ListChecks,
  Plus,
  Route as RouteIcon,
  Search,
  Server,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import {
  createQaDefect,
  downloadQaExport,
  fetchQaBatchReport,
  updateQaDefectStatus,
  updateQaLaunchChecklistItem,
} from '../../../services/aoQaApi';
import type {
  QaBatchReportPayload,
  QaLaunchChecklistItem,
  QaPassFailStatus,
  QaResolutionStatus,
  QaSeverity,
} from '../../../types/aoQaTypes';

type QaTabId =
  | 'batch3'
  | 'checklist'
  | 'overview'
  | 'batch2'
  | 'inventory'
  | 'routes-journeys'
  | 'defects';

const RESOLUTION_STATUS_OPTIONS: QaResolutionStatus[] = [
  'Open',
  'In Progress',
  'Fixed',
  'Ready for Retest',
  'Verified',
  'Closed',
  'Blocked',
];

const SEVERITY_ORDER: Record<QaSeverity, number> = {
  Critical: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

const severityColor = (sev: QaSeverity): string => {
  if (sev === 'Critical') return 'text-rose-700 border-rose-300 bg-rose-50';
  if (sev === 'High') return 'text-amber-800 border-amber-300 bg-amber-50';
  if (sev === 'Medium') return 'text-sky-800 border-sky-300 bg-sky-50';
  return 'text-slate-700 border-slate-300 bg-slate-50';
};

const statusColor = (status: QaResolutionStatus): string => {
  if (status === 'Verified' || status === 'Closed') {
    return 'text-emerald-800 border-emerald-300 bg-emerald-50';
  }
  if (status === 'Fixed' || status === 'Ready for Retest') {
    return 'text-sky-800 border-sky-300 bg-sky-50';
  }
  if (status === 'Blocked' || status === 'Open') {
    return 'text-rose-800 border-rose-300 bg-rose-50';
  }
  return 'text-amber-800 border-amber-300 bg-amber-50';
};

export const AoQaDashboard: React.FC = () => {
  const [report, setReport] = useState<QaBatchReportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<QaTabId>('batch3');

  // Defect register filters (module, severity, owner, status, search)
  const [defectSearch, setDefectSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | QaSeverity>('All');
  const [ownerFilter, setOwnerFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | QaResolutionStatus>('All');
  const [expandedDefectId, setExpandedDefectId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Module inventory filter
  const [inventoryStatusFilter, setInventoryStatusFilter] = useState<string>('All');

  // Checklist verification dialog
  const [verifyingChecklistItem, setVerifyingChecklistItem] = useState<QaLaunchChecklistItem | null>(null);
  const [verifierName, setVerifierName] = useState('');
  const [verifierNote, setVerifierNote] = useState('');
  const [checklistError, setChecklistError] = useState('');
  const [checklistSaving, setChecklistSaving] = useState(false);

  // New Defect Drawer / Modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newDefect, setNewDefect] = useState({
    module: '',
    feature: '',
    testScenario: '',
    expectedResult: '',
    actualResult: '',
    passFailStatus: 'Failed' as QaPassFailStatus,
    defectDescription: '',
    severity: 'High' as QaSeverity,
    evidenceOrErrorDetails: '',
    assignedOwner: 'Engineering Team',
    resolutionStatus: 'Open' as QaResolutionStatus,
  });
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchQaBatchReport()
      .then((data) => {
        if (active) {
          setReport(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load QA Audit Report');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const distinctModules = useMemo(() => {
    if (!report) return [];
    return Array.from(new Set(report.defects.map((d) => d.module))).sort();
  }, [report]);

  const distinctOwners = useMemo(() => {
    if (!report) return [];
    return Array.from(new Set(report.defects.map((d) => d.assignedOwner))).sort();
  }, [report]);

  const filteredModules = useMemo(() => {
    if (!report) return [];
    if (inventoryStatusFilter === 'All') return report.moduleInventory;
    return report.moduleInventory.filter((m) => m.implementationStatus === inventoryStatusFilter);
  }, [report, inventoryStatusFilter]);

  const filteredDefects = useMemo(() => {
    if (!report) return [];
    const q = defectSearch.trim().toLowerCase();
    return [...report.defects]
      .filter((d) => {
        if (moduleFilter !== 'All' && d.module !== moduleFilter) return false;
        if (ownerFilter !== 'All' && d.assignedOwner !== ownerFilter) return false;
        if (severityFilter !== 'All' && d.severity !== severityFilter) return false;
        if (statusFilter !== 'All' && d.resolutionStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          d.id.toLowerCase().includes(q) ||
          d.module.toLowerCase().includes(q) ||
          d.feature.toLowerCase().includes(q) ||
          d.defectDescription.toLowerCase().includes(q) ||
          d.assignedOwner.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  }, [report, defectSearch, moduleFilter, ownerFilter, severityFilter, statusFilter]);

  useEffect(() => {
    if (!isAddOpen && !verifyingChecklistItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (verifyingChecklistItem) setVerifyingChecklistItem(null);
        else if (isAddOpen) setIsAddOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAddOpen, verifyingChecklistItem]);

  const handleStatusChange = async (id: string, nextStatus: QaResolutionStatus) => {
    setUpdatingId(id);
    try {
      const updated = await updateQaDefectStatus(id, nextStatus);
      setReport(updated.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmChecklistVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyingChecklistItem) return;
    if (verifierName.trim().length < 2 || verifierNote.trim().length < 8) {
      setChecklistError('Enter verifier name (min 2 chars) and concrete verification evidence (min 8 chars).');
      return;
    }
    setChecklistSaving(true);
    setChecklistError('');
    try {
      const res = await updateQaLaunchChecklistItem(verifyingChecklistItem.id, {
        completed: true,
        verifiedBy: verifierName.trim(),
        verificationNote: verifierNote.trim(),
      });
      setReport(res.report);
      setVerifyingChecklistItem(null);
      setVerifierName('');
      setVerifierNote('');
    } catch (err) {
      setChecklistError(err instanceof Error ? err.message : 'Failed to update checklist item');
    } finally {
      setChecklistSaving(false);
    }
  };

  const handleUnmarkChecklistItem = async (id: string) => {
    setUpdatingId(id);
    try {
      const res = await updateQaLaunchChecklistItem(id, {
        completed: false,
        verifiedBy: '',
        verificationNote: '',
      });
      setReport(res.report);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reopen checklist item');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateDefect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDefect.module.trim() || !newDefect.feature.trim() || !newDefect.defectDescription.trim()) {
      setSubmitError('Module, feature, and defect description are required.');
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await createQaDefect(newDefect);
      setReport(res.report);
      setIsAddOpen(false);
      setNewDefect({
        module: '',
        feature: '',
        testScenario: '',
        expectedResult: '',
        actualResult: '',
        passFailStatus: 'Failed',
        defectDescription: '',
        severity: 'High',
        evidenceOrErrorDetails: '',
        assignedOwner: 'Engineering Team',
        resolutionStatus: 'Open',
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save QA defect.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Loading persistent Batch 1 QA Audit &amp; Issue Register...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'QA report unavailable.'}
      </div>
    );
  }

  const { executiveSummary } = report;
  const b3 = report.batch3Assessment;
  const checklist = report.launchChecklist || [];
  const blockerDepsCount = b3
    ? b3.productionDependencies.filter((dep) => dep.launchBlocker && dep.configuredStatus !== 'Configured').length
    : report.missingIntegrations.length;
  const verifiedDefectsCount = report.defects.filter((d) =>
    ['Fixed', 'Verified', 'Closed'].includes(d.resolutionStatus)
  ).length;
  const blockedDefectsCount = report.defects.filter((d) => d.resolutionStatus === 'Blocked').length;
  const criticalTotal = report.defects.filter((d) => d.severity === 'Critical').length;
  const highTotal = report.defects.filter((d) => d.severity === 'High').length;
  const mediumTotal = report.defects.filter((d) => d.severity === 'Medium').length;
  const lowTotal = report.defects.filter((d) => d.severity === 'Low').length;

  return (
    <div className="space-y-6">
      {/* Header & Exports */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#0A2566]">
            Quality Assurance &amp; Production Readiness Programme
          </div>
          <h1 className="fredericka-the-great-regular text-2xl sm:text-3xl text-slate-900">
            Final QA Dashboard &amp; Production Readiness Assessment
          </h1>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            Last QA execution: {new Date(report.lastUpdatedAt).toLocaleString('en-IN')} · Store: .ao-runtime-data/ao-qa-store.json
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void downloadQaExport('markdown')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            <span>Export Final Report (.md)</span>
          </button>
          <button
            type="button"
            onClick={() => void downloadQaExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            <span>Export Defects CSV</span>
          </button>
          <button
            type="button"
            onClick={() => void downloadQaExport('json')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Explicit Batch 3 Final Release Verdict Banner */}
      <div className="rounded-lg border border-rose-300 bg-rose-50/90 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-rose-800 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-bold uppercase tracking-wide text-rose-900">
              Final Release Verdict: {b3?.recommendation || 'NOT READY'} — Do Not Auto-Deploy
            </div>
            <p className="text-xs text-rose-900/90 leading-relaxed">
              {report.readinessStatement}
            </p>
          </div>
        </div>
        <div className="shrink-0 font-mono text-xs font-bold text-rose-950 tabular-nums border border-rose-300 bg-white px-3 py-1.5 rounded-md">
          {blockedDefectsCount} Blocked · {blockerDepsCount} Missing Infra
        </div>
      </div>

      {/* Complete Section 9 KPI Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Total Modules', value: executiveSummary.totalModulesAudited, tone: 'text-slate-900' },
          { label: 'Total Test Cases', value: b3?.totalTestCasesExecuted || executiveSummary.totalRoutesTested + executiveSummary.totalJourneysTested, tone: 'text-[#0A2566]' },
          { label: 'Passed Tests', value: b3?.passedTestsCount || 0, tone: 'text-emerald-700' },
          { label: 'Failed Tests', value: b3?.failedTestsCount || 0, tone: 'text-rose-700' },
          { label: 'Blocked Tests', value: b3?.blockedTestsCount || 0, tone: 'text-amber-800' },
          { label: 'Fixed & Verified', value: verifiedDefectsCount, tone: 'text-emerald-700' },
          { label: 'Outstanding / Blocked', value: executiveSummary.openDefectsCount, tone: 'text-rose-700' },
          { label: 'Prod Blockers (Deps)', value: blockerDepsCount, tone: 'text-rose-800' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-lg border border-slate-200 bg-white p-3.5">
            <div className={`font-mono text-xl font-bold tabular-nums ${kpi.tone}`}>
              {kpi.value}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-slate-600">{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Defect Severity Distribution Strip */}
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-bold text-slate-800">
          Master Defect Breakdown ({report.defects.length} Total):
        </span>
        <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums">
          <span className="text-rose-800 font-bold">Critical: {criticalTotal} ({executiveSummary.criticalOpenCount} blocked)</span>
          <span className="text-amber-800 font-bold">High: {highTotal} ({executiveSummary.highOpenCount} blocked)</span>
          <span className="text-sky-800 font-bold">Medium: {mediumTotal} ({executiveSummary.mediumOpenCount} open)</span>
          <span className="text-slate-700 font-bold">Low: {lowTotal} ({executiveSummary.lowOpenCount} open)</span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-1 overflow-x-auto">
        {(
          [
            { id: 'batch3', label: 'Final Assessment (A–J)', icon: ClipboardCheck },
            { id: 'checklist', label: `Prod Config & Checklist (${checklist.filter((c) => c.completed).length}/${checklist.length})`, icon: ListChecks },
            { id: 'defects', label: `Master Defect Register (${report.defects.length})`, icon: ShieldAlert },
            { id: 'overview', label: 'Batch 1 Summary & Fixes', icon: FileText },
            { id: 'batch2', label: 'Batch 2 Security & Perf', icon: Wrench },
            { id: 'inventory', label: `21-Module Inventory (${report.moduleInventory.length})`, icon: Layers },
            { id: 'routes-journeys', label: `Routes & Journeys (${report.routeTests.length + report.journeyTests.length})`, icon: RouteIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'border-[#0A2566] text-[#0A2566]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 0A: BATCH 3 FINAL ASSESSMENT (SECTIONS A-J) */}
      {activeTab === 'batch3' && b3 && (
        <div className="space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">{b3.reportTitle}</h2>
                <p className="text-xs text-slate-500">
                  Assessed {new Date(b3.assessedAt).toLocaleString('en-IN')} · Formal Pre-Launch Gate Sections A–J
                </p>
              </div>
              <span className="rounded border border-rose-300 bg-rose-50 px-3 py-1 font-mono text-xs font-bold text-rose-800">
                Verdict: {b3.recommendation}
              </span>
            </div>

            {/* A, F, G, H, E Summary Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50/60 p-4 space-y-1.5">
                <h3 className="font-bold text-[#0A2566] uppercase tracking-wide">Section A · Executive Summary</h3>
                <p className="text-slate-700 leading-relaxed">{b3.sections.sectionAExecutiveSummary}</p>
              </div>
              <div className="rounded border border-rose-200 bg-rose-50/40 p-4 space-y-1.5">
                <h3 className="font-bold text-rose-900 uppercase tracking-wide">Section J · Final Production Recommendation</h3>
                <p className="text-rose-950 font-medium leading-relaxed">{b3.sections.sectionJFinalRecommendation}</p>
              </div>
              <div className="rounded border border-slate-200 bg-white p-4 space-y-1.5">
                <h3 className="font-bold text-slate-900 uppercase tracking-wide">Section F · Security Readiness Summary</h3>
                <p className="text-slate-700 leading-relaxed">{b3.sections.sectionFSecurityReadinessSummary}</p>
              </div>
              <div className="rounded border border-slate-200 bg-white p-4 space-y-1.5">
                <h3 className="font-bold text-slate-900 uppercase tracking-wide">Section G · Performance Readiness Summary</h3>
                <p className="text-slate-700 leading-relaxed">{b3.sections.sectionGPerformanceReadinessSummary}</p>
              </div>
              <div className="rounded border border-slate-200 bg-white p-4 space-y-1.5">
                <h3 className="font-bold text-slate-900 uppercase tracking-wide">Section E · Production Config &amp; Missing Dependencies</h3>
                <p className="text-slate-700 leading-relaxed">{b3.sections.sectionEProductionConfigurationAndDependencies}</p>
              </div>
              <div className="rounded border border-slate-200 bg-white p-4 space-y-1.5">
                <h3 className="font-bold text-slate-900 uppercase tracking-wide">Section H · Database &amp; Infrastructure Readiness</h3>
                <p className="text-slate-700 leading-relaxed">{b3.sections.sectionHDatabaseAndInfrastructureReadiness}</p>
              </div>
            </div>

            {/* Honest 4-Way Classification Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
              <div className="rounded border border-emerald-200 bg-emerald-50/40 p-4 space-y-2">
                <h3 className="font-bold text-emerald-900">Verified &amp; Working Features</h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {b3.classificationBreakdown.verifiedAndWorking.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-amber-200 bg-amber-50/40 p-4 space-y-2">
                <h3 className="font-bold text-amber-900">Partially Working / Simulated</h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {b3.classificationBreakdown.partiallyWorkingOrSimulated.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-sky-200 bg-sky-50/40 p-4 space-y-2">
                <h3 className="font-bold text-sky-900">Awaiting External Service Credentials</h3>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {b3.classificationBreakdown.awaitingExternalCredentials.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded border border-rose-200 bg-rose-50/40 p-4 space-y-2">
                <h3 className="font-bold text-rose-900">Unresolved Launch Blockers (Section D &amp; I)</h3>
                <ul className="list-disc pl-4 space-y-1 text-rose-950">
                  {b3.classificationBreakdown.unresolvedBlockers.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Batch 3 Applied Safe Fixes */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-700" />
              <span>Section C · Batch 3 Completed Fixes &amp; Retests</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {b3.batch3CompletedFixes.map((fix) => (
                <div key={fix.defectId} className="rounded border border-slate-200 p-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0A2566]">
                      {fix.defectId} · {fix.module}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">{fix.retestStatus}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{fix.summary}</p>
                  <p className="font-mono text-[11px] text-slate-500">Files: {fix.filesModified.join(', ')}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Regression Matrix & Final Success/Failure Journey Retests */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Section B · Full Regression Suite ({b3.totalTestCasesExecuted} Test Cases Across All AO Modules)
            </h2>
            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-2.5 px-3">Module Group</th>
                    <th className="py-2.5 px-3">Regression Scope</th>
                    <th className="py-2.5 px-3">Cases</th>
                    <th className="py-2.5 px-3">Pass / Fail / Blocked</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {b3.regressionSuite.map((row) => (
                    <tr key={row.id} className="align-top">
                      <td className="py-2.5 px-3 font-bold text-slate-900 min-w-[200px]">{row.moduleGroup}</td>
                      <td className="py-2.5 px-3 text-slate-700 space-y-1">
                        <div>{row.scope}</div>
                        <div className="text-[11px] text-slate-500">{row.evidence}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums font-bold">{row.testCases}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums whitespace-nowrap">
                        <span className="text-emerald-700">{row.passed}P</span> ·{' '}
                        <span className="text-rose-700">{row.failed}F</span> ·{' '}
                        <span className="text-amber-800">{row.blocked}B</span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            row.status === 'Passed'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : row.status === 'Partial'
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-rose-300 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Final User Journey Retests (Success &amp; Failure Cases)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {b3.finalJourneysRetested.map((fj) => (
                <div key={fj.id} className="rounded border border-slate-200 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-slate-500 uppercase">
                      {fj.pathChecked}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        fj.result === 'Passed'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-rose-300 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {fj.result}
                    </span>
                  </div>
                  <div className="font-bold text-slate-900">{fj.journey}</div>
                  <div className="text-slate-600">{fj.evidence}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 0B: PRODUCTION CONFIG, INFRASTRUCTURE & 14-ITEM LAUNCH CHECKLIST */}
      {activeTab === 'checklist' && b3 && (
        <div className="space-y-6">
          {/* Interactive 14-Item Final Launch Checklist */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-[#0A2566]" />
                  <span>Final Pre-Launch Verification Checklist ({checklist.filter((c) => c.completed).length} / {checklist.length} Verified)</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Administrators may mark items complete only after supplying explicit verification evidence. Persisted on server.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {checklist.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-lg border p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs ${
                    item.completed ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-slate-500 tabular-nums">
                        {String(item.order).padStart(2, '0')}
                      </span>
                      <span className="font-bold text-slate-900">{item.title}</span>
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.category}
                      </span>
                      {item.completed ? (
                        <span className="rounded border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          Verified Complete
                        </span>
                      ) : item.blockedReason ? (
                        <span className="rounded border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                          Blocker Active
                        </span>
                      ) : (
                        <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          Pending Admin Sign-Off
                        </span>
                      )}
                    </div>
                    <p className="text-slate-700">{item.verificationRequirement}</p>
                    {item.completed && item.verifiedBy && (
                      <p className="font-mono text-[11px] text-emerald-800">
                        Verified by {item.verifiedBy} · {item.verificationNote}
                      </p>
                    )}
                    {!item.completed && item.blockedReason && (
                      <p className="text-[11px] text-rose-700 font-medium">
                        Current Blocker: {item.blockedReason}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {item.completed ? (
                      <button
                        type="button"
                        disabled={updatingId === item.id}
                        onClick={() => void handleUnmarkChecklistItem(item.id)}
                        className="rounded border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                      >
                        Reopen Gate
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyingChecklistItem(item);
                          setChecklistError('');
                          setVerifierNote('');
                        }}
                        className="rounded bg-[#0A2566] hover:bg-[#071A48] px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Verify &amp; Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Missing Production Dependencies Table */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Server className="h-4 w-4 text-[#0A2566]" />
              <span>Missing Production Dependencies &amp; Required Credentials</span>
            </h2>
            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-2.5 px-3">Service / Dependency</th>
                    <th className="py-2.5 px-3">Purpose &amp; Required Setup</th>
                    <th className="py-2.5 px-3">Exact Env Vars</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Blocker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {b3.productionDependencies.map((dep) => (
                    <tr key={dep.id} className="align-top">
                      <td className="py-2.5 px-3 min-w-[200px]">
                        <div className="font-bold text-slate-900">{dep.dependencyName}</div>
                        <div className="text-[11px] text-slate-500">{dep.category} · {dep.whereToObtain}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 space-y-1 min-w-[260px]">
                        <div>{dep.purpose}</div>
                        <div className="text-[11px] text-slate-500">
                          <strong>Setup:</strong> {dep.setupSteps.join(' ')}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-800 whitespace-nowrap">
                        {dep.environmentVariables.join(', ')}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            dep.configuredStatus === 'Configured'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : dep.configuredStatus === 'Optional / Partial'
                              ? 'border-sky-300 bg-sky-50 text-sky-800'
                              : 'border-rose-300 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {dep.configuredStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold whitespace-nowrap">
                        {dep.launchBlocker ? (
                          <span className="text-rose-700">YES (Blocker)</span>
                        ) : (
                          <span className="text-slate-500">No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Database & Monitoring Readiness */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Database className="h-4 w-4 text-[#0A2566]" />
                <span>Database &amp; Migration Readiness</span>
              </h3>
              <p className="text-slate-700">{b3.databaseReadiness.currentRuntimePersistence}</p>
              <div>
                <strong className="text-slate-900">Target Relational Tables:</strong>
                <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-600 font-mono text-[11px]">
                  {b3.databaseReadiness.targetRelationalSchema.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
              <p className="text-slate-700 border-t border-slate-100 pt-2">
                <strong>Backup &amp; Rollback Strategy:</strong> {b3.databaseReadiness.backupAndRollbackPlan}
              </p>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#0A2566]" />
                <span>Health Endpoint &amp; Critical Alerts</span>
              </h3>
              <p className="font-mono text-emerald-800 font-semibold">{b3.monitoringReadiness.healthEndpoint}</p>
              <div>
                <strong className="text-slate-900">Recommended Alerts:</strong>
                <ul className="mt-1 list-disc pl-4 space-y-1 text-slate-700">
                  {b3.monitoringReadiness.recommendedAlerts.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
              <p className="text-slate-600 border-t border-slate-100 pt-2">
                {b3.monitoringReadiness.loggingStatus}
              </p>
            </section>
          </div>
        </div>
      )}

      {/* TAB 1: EXECUTIVE OVERVIEW & SAFE FIXES */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Major Risk Areas */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              <span>Major Architectural &amp; Production Risk Areas</span>
            </h2>
            <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              {executiveSummary.majorRiskAreas.map((risk, i) => (
                <li key={i} className="flex gap-2.5 border-t border-slate-100 pt-2.5 first:border-t-0 first:pt-0">
                  <span className="font-mono font-bold text-rose-700 tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Completed Safe Functional Fixes in Batch 1 */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-700" />
              <span>Completed Batch 1 Safe Fixes</span>
            </h2>
            <div className="space-y-3">
              {report.completedFixes.map((fix) => (
                <div key={fix.defectId} className="border-t border-slate-100 pt-2.5 first:border-t-0 first:pt-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-800">
                      {fix.defectId} · {fix.module}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {fix.retestStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed">{fix.summary}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    Files: {fix.filesModified.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Pending Recommendations for Batches 2 & 3 */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Pending Recommendations for Batches 2 &amp; 3
            </h2>
            <div className="space-y-3">
              {report.pendingBatch2And3.map((rec, idx) => (
                <div key={idx} className="border-t border-slate-100 pt-2.5 first:border-t-0 first:pt-0 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <span className="font-mono text-[#0A2566]">[{rec.priority} · {rec.targetBatch}]</span>
                    <span>{rec.area}</span>
                  </div>
                  <p className="mt-1 text-slate-600 leading-relaxed">{rec.recommendation}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Missing Backend & External Integrations */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Missing Backend &amp; Third-Party Integrations
            </h2>
            <div className="space-y-3">
              {report.missingIntegrations.map((item, idx) => (
                <div key={idx} className="border-t border-slate-100 pt-2.5 first:border-t-0 first:pt-0 text-xs space-y-1">
                  <div className="font-bold text-slate-900">{item.area}</div>
                  <div className="text-slate-600">
                    <strong className="text-slate-700">Current:</strong> {item.currentBehavior}
                  </div>
                  <div className="text-slate-600">
                    <strong className="text-slate-700">Production Target:</strong> {item.requiredInProduction}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 1B: BATCH 2 TECHNICAL QA */}
      {activeTab === 'batch2' && report.batch2Audit && (
        <div className="space-y-6">
          {/* Performance & Bundle Measurements */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Measured Performance &amp; Build Benchmarks
                </h2>
                <p className="text-xs text-slate-500">
                  {report.batch2Audit.dependencyAuditSummary}
                </p>
              </div>
              <div className="font-mono text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                -{report.batch2Audit.performanceMetrics.bundleReductionPercent}% Initial JS
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                <div className="font-bold text-slate-900">Initial Entry Bundle (Before -&gt; After)</div>
                <div className="font-mono text-slate-600">
                  Before: {report.batch2Audit.performanceMetrics.bundleBeforeBytesLabel}
                </div>
                <div className="font-mono font-bold text-emerald-800">
                  After: {report.batch2Audit.performanceMetrics.bundleAfterBytesLabel}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-3.5 space-y-1">
                <div className="font-bold text-slate-900">Largest Lazy Route Chunks</div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-slate-700 tabular-nums">
                  {report.batch2Audit.performanceMetrics.largestLazyChunks.map((ch) => (
                    <div key={ch.name} className="truncate">
                      {ch.name}: {ch.rawSize}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto rounded border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-2.5 px-3">Endpoint</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">p50 Latency</th>
                    <th className="py-2.5 px-3">Max Latency</th>
                    <th className="py-2.5 px-3">Payload Bytes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                  {report.batch2Audit.performanceMetrics.apiLatencyBenchmarks.map((row) => (
                    <tr key={row.endpoint}>
                      <td className="py-2 px-3 font-semibold text-slate-900">{row.endpoint}</td>
                      <td className="py-2 px-3 text-emerald-700">{row.status}</td>
                      <td className="py-2 px-3 text-slate-700">{row.p50Ms} ms</td>
                      <td className="py-2 px-3 text-slate-700">{row.maxMs} ms</td>
                      <td className="py-2 px-3 text-slate-600">{row.bytes.toLocaleString()} B</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Batch 2 Completed Fixes */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wrench className="h-4 w-4 text-emerald-700" />
              <span>Batch 2 Applied Fixes &amp; Retests</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {report.batch2Audit.batch2CompletedFixes.map((fix) => (
                <div key={fix.defectId} className="rounded border border-slate-200 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0A2566]">
                      {fix.defectId} · {fix.module}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700">{fix.retestStatus}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{fix.summary}</p>
                  <p className="font-mono text-[11px] text-slate-500">
                    Files: {fix.filesModified.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 11 Technical QA Domains */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.batch2Audit.domainFindings.map((dom) => (
              <article key={dom.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h3 className="font-bold text-slate-900">{dom.domain}</h3>
                  <span
                    className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                      dom.status === 'Passed'
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                        : dom.status === 'Hardened (Partial)'
                        ? 'border-sky-300 bg-sky-50 text-sky-800'
                        : 'border-amber-300 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {dom.status}
                  </span>
                </div>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {dom.findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
                {dom.remediationsApplied.length > 0 && (
                  <div className="border-t border-slate-100 pt-2 text-emerald-800 space-y-1">
                    <strong>Remediations Applied:</strong>
                    <ul className="list-disc pl-4">
                      {dom.remediationsApplied.map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {dom.remainingRisks.length > 0 && (
                  <div className="border-t border-slate-100 pt-2 text-amber-900">
                    <strong>Remaining Batch 3 Scope:</strong> {dom.remainingRisks.join(' ')}
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Blocked Tests */}
          <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Blocked Checks &amp; Pending Batch 3 Dependencies
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {report.batch2Audit.blockedOrPendingTests.map((blk) => (
                <div key={blk.testName} className="rounded border border-amber-200 bg-amber-50/50 p-3 space-y-1">
                  <div className="font-bold text-amber-950">{blk.testName}</div>
                  <div className="text-slate-700">{blk.reasonBlocked}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: 21-MODULE INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Complete 21-module audit capturing implemented features, backend persistence status, and open issues.
            </p>
            <select
              value={inventoryStatusFilter}
              onChange={(e) => setInventoryStatusFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800"
            >
              <option value="All">All Implementation States</option>
              <option value="Implemented (Persistent)">Implemented (Persistent)</option>
              <option value="Implemented (Client-Local)">Implemented (Client-Local)</option>
              <option value="Partial / Simulated">Partial / Simulated</option>
              <option value="Missing Backend">Missing Backend</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                  <th className="py-3 px-3.5">#</th>
                  <th className="py-3 px-3.5">Module</th>
                  <th className="py-3 px-3.5">Main Routes</th>
                  <th className="py-3 px-3.5">Features &amp; User Types</th>
                  <th className="py-3 px-3.5">Backend Dependencies</th>
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5">Issues</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredModules.map((mod) => (
                  <tr key={mod.id} className="align-top hover:bg-slate-50/70">
                    <td className="py-3 px-3.5 font-mono font-bold tabular-nums text-slate-500">
                      {String(mod.order).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-3.5 font-bold text-slate-900 min-w-[170px]">
                      {mod.moduleName}
                    </td>
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-600 min-w-[150px]">
                      {mod.mainRoutes.join(', ')}
                    </td>
                    <td className="py-3 px-3.5 text-slate-700 min-w-[230px] space-y-1">
                      <div>{mod.availableFeatures.join(' · ')}</div>
                      <div className="text-[11px] text-slate-500">
                        Users: {mod.supportedUserTypes.join(', ')}
                      </div>
                    </td>
                    <td className="py-3 px-3.5 text-slate-600 min-w-[180px]">
                      {mod.backendDependencies.join(', ')}
                    </td>
                    <td className="py-3 px-3.5 whitespace-nowrap font-semibold">
                      <span
                        className={`inline-block rounded border px-2 py-0.5 text-[11px] ${
                          mod.implementationStatus === 'Implemented (Persistent)'
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : mod.implementationStatus === 'Implemented (Client-Local)'
                            ? 'border-sky-300 bg-sky-50 text-sky-800'
                            : mod.implementationStatus === 'Partial / Simulated'
                            ? 'border-amber-300 bg-amber-50 text-amber-800'
                            : 'border-rose-300 bg-rose-50 text-rose-800'
                        }`}
                      >
                        {mod.implementationStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                      {mod.identifiedIssues.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ROUTES & USER JOURNEYS */}
      {activeTab === 'routes-journeys' && (
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              Route, API &amp; Navigation Test Log
            </h2>
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-bold">
                    <th className="py-3 px-3.5">Route / Endpoint</th>
                    <th className="py-3 px-3.5">Category</th>
                    <th className="py-3 px-3.5">HTTP</th>
                    <th className="py-3 px-3.5">Expected vs Actual Behavior</th>
                    <th className="py-3 px-3.5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.routeTests.map((rt) => (
                    <tr key={rt.id} className="align-top">
                      <td className="py-3 px-3.5 font-mono font-semibold text-slate-900 min-w-[200px]">
                        {rt.route}
                      </td>
                      <td className="py-3 px-3.5 text-slate-600 whitespace-nowrap">{rt.category}</td>
                      <td className="py-3 px-3.5 font-mono tabular-nums text-slate-700">{rt.httpStatus}</td>
                      <td className="py-3 px-3.5 text-slate-700 space-y-1">
                        <div><strong>Expected:</strong> {rt.expectedBehavior}</div>
                        <div><strong>Actual:</strong> {rt.actualBehavior}</div>
                        <div className="text-[11px] text-slate-500">{rt.notes}</div>
                      </td>
                      <td className="py-3 px-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[11px] font-semibold ${
                            rt.status === 'Passed'
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : rt.status === 'Partial'
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-rose-300 bg-rose-50 text-rose-800'
                          }`}
                        >
                          {rt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-bold text-slate-900">
              End-to-End Persona User Journeys (9 User Types)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {report.journeyTests.map((j) => (
                <article key={j.id} className="rounded-lg border border-slate-200 bg-white p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <span className="font-bold text-[#0A2566]">{j.persona}</span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        j.status === 'Passed'
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : j.status === 'Partial'
                          ? 'border-amber-300 bg-amber-50 text-amber-800'
                          : 'border-rose-300 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {j.status}
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900">{j.journeyTitle}</div>
                  <div className="text-slate-600">{j.actualOutcome}</div>
                  {j.blockingGaps.length > 0 && (
                    <div className="border-t border-slate-100 pt-2 text-[11px] text-rose-700">
                      <strong>Gaps:</strong> {j.blockingGaps.join(' · ')}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PERSISTENT QA DEFECT REGISTER */}
      {activeTab === 'defects' && (
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={defectSearch}
                  onChange={(e) => setDefectSearch(e.target.value)}
                  placeholder="Search ID, module, feature, owner..."
                  className="w-full rounded-md border border-slate-300 bg-white pl-9 pr-3 py-1.5 text-xs text-slate-900"
                />
              </div>
              <select
                value={moduleFilter}
                onChange={(e) => setModuleFilter(e.target.value)}
                aria-label="Filter defects by module"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 max-w-[180px]"
              >
                <option value="All">All Modules</option>
                {distinctModules.map((mod) => (
                  <option key={mod} value={mod}>
                    {mod}
                  </option>
                ))}
              </select>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'All' | QaSeverity)}
                aria-label="Filter defects by severity"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="All">All Severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select
                value={ownerFilter}
                onChange={(e) => setOwnerFilter(e.target.value)}
                aria-label="Filter defects by owner"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 max-w-[180px]"
              >
                <option value="All">All Owners</option>
                {distinctOwners.map((own) => (
                  <option key={own} value={own}>
                    {own}
                  </option>
                ))}
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | QaResolutionStatus)}
                aria-label="Filter defects by status"
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
              >
                <option value="All">All Statuses</option>
                {RESOLUTION_STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0A2566] hover:bg-[#071A48] px-3.5 py-2 text-xs font-bold text-white cursor-pointer shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log New QA Defect</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {filteredDefects.map((defect) => {
              const isExpanded = expandedDefectId === defect.id;
              return (
                <article
                  key={defect.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => setExpandedDefectId(isExpanded ? null : defect.id)}
                      className="text-left flex-1 min-w-0 space-y-1 cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-900">
                          {defect.id}
                        </span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[11px] font-bold ${severityColor(
                            defect.severity
                          )}`}
                        >
                          {defect.severity}
                        </span>
                        <span className="text-xs font-bold text-slate-900">
                          {defect.module} — {defect.feature}
                        </span>
                        {defect.batchFixedIn && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            {defect.batchFixedIn}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{defect.defectDescription}</p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={defect.resolutionStatus}
                        disabled={updatingId === defect.id}
                        onChange={(e) =>
                          void handleStatusChange(
                            defect.id,
                            e.target.value as QaResolutionStatus
                          )
                        }
                        aria-label={`Resolution status for ${defect.id}`}
                        className={`rounded border px-2.5 py-1 text-xs font-bold cursor-pointer ${statusColor(
                          defect.resolutionStatus
                        )}`}
                      >
                        {RESOLUTION_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs text-slate-700">
                      <div>
                        <strong className="text-slate-900">Test Scenario:</strong> {defect.testScenario}
                      </div>
                      <div>
                        <strong className="text-slate-900">Assigned Owner:</strong> {defect.assignedOwner}
                      </div>
                      <div>
                        <strong className="text-slate-900">Expected Result:</strong> {defect.expectedResult}
                      </div>
                      <div>
                        <strong className="text-slate-900">Actual Result:</strong> {defect.actualResult}
                      </div>
                      <div className="md:col-span-2 bg-slate-50 border border-slate-200 rounded p-2.5 font-mono text-[11px] text-slate-700">
                        <strong>Evidence / Details:</strong> {defect.evidenceOrErrorDetails}
                        {defect.retestNotes ? ` | Retest: ${defect.retestNotes}` : ''}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Add QA Defect Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Log QA Defect"
            className="w-full max-w-xl rounded-lg border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">Log QA Defect</h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateDefect} className="p-5 space-y-3 text-xs">
              {submitError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                  {submitError}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Module *</label>
                  <input
                    type="text"
                    required
                    value={newDefect.module}
                    onChange={(e) => setNewDefect((p) => ({ ...p, module: e.target.value }))}
                    placeholder="e.g. AO Mart"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Feature *</label>
                  <input
                    type="text"
                    required
                    value={newDefect.feature}
                    onChange={(e) => setNewDefect((p) => ({ ...p, feature: e.target.value }))}
                    placeholder="e.g. Order Checkout"
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Severity</label>
                  <select
                    value={newDefect.severity}
                    onChange={(e) =>
                      setNewDefect((p) => ({ ...p, severity: e.target.value as QaSeverity }))
                    }
                    className="w-full rounded border border-slate-300 px-2 py-1.5"
                  >
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={newDefect.resolutionStatus}
                    onChange={(e) =>
                      setNewDefect((p) => ({
                        ...p,
                        resolutionStatus: e.target.value as QaResolutionStatus,
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-2 py-1.5"
                  >
                    {RESOLUTION_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Owner</label>
                  <input
                    type="text"
                    value={newDefect.assignedOwner}
                    onChange={(e) =>
                      setNewDefect((p) => ({ ...p, assignedOwner: e.target.value }))
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Defect Description *</label>
                <textarea
                  rows={2}
                  required
                  value={newDefect.defectDescription}
                  onChange={(e) =>
                    setNewDefect((p) => ({ ...p, defectDescription: e.target.value }))
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Expected Result</label>
                  <input
                    type="text"
                    value={newDefect.expectedResult}
                    onChange={(e) =>
                      setNewDefect((p) => ({ ...p, expectedResult: e.target.value }))
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Actual Result</label>
                  <input
                    type="text"
                    value={newDefect.actualResult}
                    onChange={(e) =>
                      setNewDefect((p) => ({ ...p, actualResult: e.target.value }))
                    }
                    className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Evidence / Error Details</label>
                <input
                  type="text"
                  value={newDefect.evidenceOrErrorDetails}
                  onChange={(e) =>
                    setNewDefect((p) => ({ ...p, evidenceOrErrorDetails: e.target.value }))
                  }
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded bg-[#0A2566] px-4 py-1.5 font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Defect'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verification Evidence Modal for Final Launch Checklist */}
      {verifyingChecklistItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVerifyingChecklistItem(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Verify Launch Gate: ${verifyingChecklistItem.title}`}
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-bold text-slate-900">
                Verify Checklist Gate #{verifyingChecklistItem.order}
              </h3>
              <button
                type="button"
                onClick={() => setVerifyingChecklistItem(null)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close checklist verification modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmChecklistVerification} className="p-5 space-y-3 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 p-3 space-y-1">
                <div className="font-bold text-slate-900">{verifyingChecklistItem.title}</div>
                <div className="text-slate-600">{verifyingChecklistItem.verificationRequirement}</div>
                {verifyingChecklistItem.blockedReason && (
                  <div className="text-rose-700 font-semibold pt-1">
                    Note: Previously flagged blocker — {verifyingChecklistItem.blockedReason}
                  </div>
                )}
              </div>

              {checklistError && (
                <div className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">
                  {checklistError}
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">Verified By (Admin / QA Lead) *</label>
                <input
                  type="text"
                  required
                  value={verifierName}
                  onChange={(e) => setVerifierName(e.target.value)}
                  placeholder="e.g. Release Lead / Security Admin"
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Verification Evidence / Staging Retest Reference *</label>
                <textarea
                  rows={3}
                  required
                  value={verifierNote}
                  onChange={(e) => setVerifierNote(e.target.value)}
                  placeholder="Describe test run, ticket ID, or staging verification proof..."
                  className="w-full rounded border border-slate-300 px-2.5 py-1.5"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setVerifyingChecklistItem(null)}
                  className="rounded border border-slate-300 px-3.5 py-1.5 font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={checklistSaving}
                  className="rounded bg-[#0A2566] px-4 py-1.5 font-bold text-white cursor-pointer disabled:opacity-50"
                >
                  {checklistSaving ? 'Recording...' : 'Confirm Verification'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
