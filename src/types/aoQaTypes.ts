export type QaSeverity = 'Critical' | 'High' | 'Medium' | 'Low';

export type QaResolutionStatus =
  | 'Open'
  | 'In Progress'
  | 'Fixed'
  | 'Ready for Retest'
  | 'Verified'
  | 'Closed'
  | 'Blocked';

export type QaPassFailStatus =
  | 'Passed'
  | 'Partial'
  | 'Failed'
  | 'Blocked'
  | 'Not Implemented';

export type QaImplementationStatus =
  | 'Implemented (Persistent)'
  | 'Implemented (Client-Local)'
  | 'Partial / Simulated'
  | 'Missing Backend';

export interface QaModuleInventoryItem {
  id: string;
  order: number;
  moduleName: string;
  mainRoutes: string[];
  availableFeatures: string[];
  supportedUserTypes: string[];
  backendDependencies: string[];
  implementationStatus: QaImplementationStatus;
  identifiedIssues: string[];
}

export interface QaRouteTestResult {
  id: string;
  route: string;
  category: 'Public' | 'Authenticated' | 'Admin' | 'API / SEO' | 'Edge Case';
  expectedBehavior: string;
  actualBehavior: string;
  httpStatus: number | string;
  status: 'Passed' | 'Failed' | 'Partial';
  notes: string;
}

export interface QaJourneyTestResult {
  id: string;
  persona: string;
  journeyTitle: string;
  stepsTested: string[];
  expectedOutcome: string;
  actualOutcome: string;
  status: 'Passed' | 'Partial' | 'Failed';
  blockingGaps: string[];
}

export interface QaDefectRecord {
  id: string;
  module: string;
  feature: string;
  testScenario: string;
  expectedResult: string;
  actualResult: string;
  passFailStatus: QaPassFailStatus;
  defectDescription: string;
  severity: QaSeverity;
  evidenceOrErrorDetails: string;
  assignedOwner: string;
  resolutionStatus: QaResolutionStatus;
  batchFixedIn?: string;
  retestNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface QaCompletedFixRecord {
  defectId: string;
  module: string;
  summary: string;
  filesModified: string[];
  retestStatus: string;
}

export interface QaPendingRecommendation {
  priority: 'P0 - Critical' | 'P1 - High' | 'P2 - Medium';
  targetBatch: 'Batch 2' | 'Batch 3';
  area: string;
  recommendation: string;
}

export interface QaMissingIntegration {
  area: string;
  currentBehavior: string;
  requiredInProduction: string;
}

export interface QaExecutiveSummary {
  totalModulesAudited: number;
  totalRoutesTested: number;
  totalJourneysTested: number;
  totalDefectsLogged: number;
  fixedInBatch1Count: number;
  openDefectsCount: number;
  criticalOpenCount: number;
  highOpenCount: number;
  mediumOpenCount: number;
  lowOpenCount: number;
  majorRiskAreas: string[];
}

export interface QaBatch2DomainFinding {
  id: string;
  domain:
    | 'API & Backend Security'
    | 'User Data & Privacy Security'
    | 'Payment & Financial Integrity'
    | 'Performance & Optimisation'
    | 'Responsive Design'
    | 'Accessibility (WCAG 2.2 AA)'
    | 'SEO & Public Discoverability'
    | 'Browser Compatibility'
    | 'Operational Reliability'
    | 'Backup & Recovery'
    | 'Dependency & Configuration Review';
  status: 'Passed' | 'Hardened (Partial)' | 'Action Required' | 'Blocked (Pending Infrastructure)';
  checkedAreas: string[];
  findings: string[];
  remediationsApplied: string[];
  remainingRisks: string[];
}

export interface QaBatch2PerformanceSnapshot {
  measuredAt: string;
  bundleBeforeBytesLabel: string;
  bundleAfterBytesLabel: string;
  bundleReductionPercent: number;
  largestLazyChunks: Array<{ name: string; rawSize: string; gzipSize: string }>;
  largestStaticImages: Array<{ asset: string; size: string }>;
  apiLatencyBenchmarks: Array<{ endpoint: string; status: number; p50Ms: number; maxMs: number; bytes: number }>;
}

export interface QaBatch2ReportSection {
  batchName: string;
  auditedAt: string;
  dependencyAuditSummary: string;
  batch1OpenRiskFollowUp: string[];
  domainFindings: QaBatch2DomainFinding[];
  performanceMetrics: QaBatch2PerformanceSnapshot;
  batch2CompletedFixes: QaCompletedFixRecord[];
  blockedOrPendingTests: Array<{
    testName: string;
    reasonBlocked: string;
    targetResolutionBatch: 'Batch 3';
  }>;
}

export interface QaProductionDependency {
  id: string;
  dependencyName: string;
  category:
    | 'Database'
    | 'Authentication & OTP'
    | 'Payments & Webhooks'
    | 'Transactional Email'
    | 'Object & Media Storage'
    | 'Monitoring & Error Tracking'
    | 'Backups & Scheduling'
    | 'AI Services';
  purpose: string;
  requiredConfiguration: string;
  environmentVariables: string[];
  whereToObtain: string;
  setupSteps: string[];
  configuredStatus: 'Configured' | 'Missing Required' | 'Optional / Partial';
  launchBlocker: boolean;
}

export interface QaLaunchChecklistItem {
  id: string;
  order: number;
  title: string;
  category: string;
  verificationRequirement: string;
  completed: boolean;
  verifiedBy?: string;
  verificationNote?: string;
  verifiedAt?: string;
  blockedReason?: string;
}

export interface QaRegressionGroupResult {
  id: string;
  moduleGroup: string;
  scope: string;
  testCases: number;
  passed: number;
  failed: number;
  blocked: number;
  status: 'Passed' | 'Partial' | 'Blocked';
  evidence: string;
}

export interface QaFinalJourneyRetest {
  id: string;
  journey: string;
  pathChecked: 'Success Case' | 'Failure Case';
  result: 'Passed' | 'Partial' | 'Blocked';
  evidence: string;
}

export interface QaDatabaseReadinessSummary {
  currentRuntimePersistence: string;
  targetRelationalSchema: string[];
  recommendedIndexes: string[];
  backupAndRollbackPlan: string;
  migrationVerificationNotes: string;
}

export interface QaMonitoringConfigSummary {
  healthEndpoint: string;
  uptimeChecks: string[];
  recommendedAlerts: string[];
  loggingStatus: string;
}

export interface QaBatch3FinalReport {
  reportTitle: 'ArtistOcean – Final Application Quality & Production Readiness Assessment';
  assessedAt: string;
  recommendation: 'READY' | 'READY WITH CONDITIONS' | 'NOT READY';
  totalTestCasesExecuted: number;
  passedTestsCount: number;
  failedTestsCount: number;
  blockedTestsCount: number;
  sections: {
    sectionAExecutiveSummary: string;
    sectionBModulesTested: string[];
    sectionCFixedDefectsSummary: string[];
    sectionDRemainingOpenAndBlocked: string[];
    sectionEProductionConfigurationAndDependencies: string;
    sectionFSecurityReadinessSummary: string;
    sectionGPerformanceReadinessSummary: string;
    sectionHDatabaseAndInfrastructureReadiness: string;
    sectionILaunchRisks: string[];
    sectionJFinalRecommendation: string;
  };
  classificationBreakdown: {
    verifiedAndWorking: string[];
    partiallyWorkingOrSimulated: string[];
    awaitingExternalCredentials: string[];
    unresolvedBlockers: string[];
    productionReadyVsDevReadyNote: string;
  };
  batch3CompletedFixes: QaCompletedFixRecord[];
  productionDependencies: QaProductionDependency[];
  databaseReadiness: QaDatabaseReadinessSummary;
  monitoringReadiness: QaMonitoringConfigSummary;
  regressionSuite: QaRegressionGroupResult[];
  finalJourneysRetested: QaFinalJourneyRetest[];
}

export interface QaBatchReportPayload {
  batchName: string;
  productionReady: boolean;
  readinessStatement: string;
  lastUpdatedAt: string;
  executiveSummary: QaExecutiveSummary;
  moduleInventory: QaModuleInventoryItem[];
  routeTests: QaRouteTestResult[];
  journeyTests: QaJourneyTestResult[];
  defects: QaDefectRecord[];
  completedFixes: QaCompletedFixRecord[];
  pendingBatch2And3: QaPendingRecommendation[];
  missingIntegrations: QaMissingIntegration[];
  batch2Audit?: QaBatch2ReportSection;
  batch3Assessment?: QaBatch3FinalReport;
  launchChecklist?: QaLaunchChecklistItem[];
}
