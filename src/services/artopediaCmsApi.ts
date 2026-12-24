import type { ArtopediaAssociatedArtistSummary } from '../data/artopediaArtistDirectory';
import { getActivePlatformBearerToken } from './aoAuthApi';
import type {
  CmsAiAssistMode,
  CmsArticleCollaborator,
  CmsArticlePlan,
  CmsArticleRecord,
  CmsAuthorshipDisputeRecord,
  CmsBootstrapPayload,
  CmsCitationAuditReport,
  CmsCitationStyle,
  CmsCommunityKnowledgeMetadata,
  CmsContributionSubmission,
  CmsContributionType,
  CmsContributor,
  CmsContributorProfile,
  CmsContributorRecognitionRecord,
  CmsContributorVerificationCategory,
  CmsContributorVerificationRequest,
  CmsCountryArtAssociation,
  CmsCountryDossierApprovalStatus,
  CmsCountryMetadataOverride,
  CmsCountryProgrammeStatusPayload,
  CmsCountryResearchDossier,
  CmsDisciplineOverride,
  CmsInstitutionRecord,
  CmsInstitutionType,
  CmsInventoryGapSuggestion,
  CmsKnowledgeRelationship,
  CmsMediaAsset,
  CmsPeerReviewCriterionKey,
  CmsPeerReviewOutcome,
  CmsPeerReviewRecord,
  CmsPermission,
  CmsPlannedSourceCategory,
  CmsPublishingPolicies,
  CmsRecognitionCategory,
  CmsReferenceRecord,
  CmsResearchAssignment,
  CmsResearchBatchItemResult,
  CmsResearchBatchJob,
  CmsResearchDossier,
  CmsResearchQualityAssessment,
  CmsResearchRecord,
  CmsResearchStatus,
  CmsResearchVerification,
  CmsResearchVolumeProgramState,
  CmsRole,
  CmsSearchIndexConfig,
  CmsSearchSynonym,
  CmsSeoAuditReport,
  CmsSeoOverride,
  CmsSeoPageType,
  CmsVolumeOverride,
  CmsWorkflowStage,
  ContributorDashboardPayload,
  PublicContributorSummary,
  PublicCountryDossierSummary,
  Volume01ProgrammeStatusPayload,
  ArtopediaArtFormRecord,
  ArtopediaArtFormStatus,
  ArtopediaContentType,
  ArtopediaCopyrightComplaint,
  ArtopediaCopyrightComplaintStatus,
  ArtopediaCoverImageAttribution,
  ArtopediaImageSearchCandidate,
  ArtopediaImageUsageStatus,
  ArtopediaJsonImportBatch,
  ArtopediaJsonImportDuplicateAction,
  ArtopediaJsonImportPreviewReport,
  ArtopediaRecordImageStatus,
} from '../types/artopediaCmsTypes';

export interface PublicArtopediaOverlayPayload {
  volumes: CmsVolumeOverride[];
  disciplines: CmsDisciplineOverride[];
  articles: CmsArticleRecord[];
  relationships: CmsKnowledgeRelationship[];
  media: CmsMediaAsset[];
  references: CmsReferenceRecord[];
  countryAssociations: Record<string, CmsCountryArtAssociation[]>;
  countryDossiers?: Record<string, PublicCountryDossierSummary>;
  synonyms: CmsSearchSynonym[];
  excludedRecordIds: string[];
  seoOverrides: CmsSeoOverride[];
  contributorNames: Record<string, string>;
  artForms?: ArtopediaArtFormRecord[];
}

// Security: CMS & Contributor session Bearer tokens are held strictly in JS memory (never localStorage/sessionStorage)
let inMemoryCmsToken: string | null = null;
let inMemoryContributorToken: string | null = null;

export function getCmsSessionToken(): string | null {
  return inMemoryCmsToken;
}

export function setCmsSessionToken(token: string | null): void {
  inMemoryCmsToken = token;
}

export function getContributorSessionToken(): string | null {
  return inMemoryContributorToken;
}

export function setContributorSessionToken(token: string | null): void {
  inMemoryContributorToken = token;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  tokenKind: 'cms' | 'contributor' = 'cms'
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  const token =
    tokenKind === 'contributor'
      ? inMemoryContributorToken || inMemoryCmsToken
      : inMemoryCmsToken;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      if (tokenKind === 'contributor') inMemoryContributorToken = null;
      else inMemoryCmsToken = null;
    }
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

const cmsRequest = <T,>(path: string, options: RequestInit = {}) =>
  apiRequest<T>(path, options, 'cms');

const contributorRequest = <T,>(path: string, options: RequestInit = {}) =>
  apiRequest<T>(path, options, 'contributor');

export interface CmsAuthStatus {
  needsBootstrap: boolean;
  authenticated: boolean;
  currentUser: CmsContributor | null;
  permissions: CmsPermission[];
}

export const artopediaCmsApi = {
  // Auth
  getAuthStatus: () => cmsRequest<CmsAuthStatus>('/api/admin/artopedia/auth/status'),

  bootstrapSuperAdmin: async (payload: { name: string; email: string; password: string }) => {
    const res = await cmsRequest<{
      token: string;
      currentUser: CmsContributor;
      permissions: CmsPermission[];
    }>('/api/admin/artopedia/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    inMemoryCmsToken = res.token;
    return res;
  },

  login: async (payload: { email: string; password: string }) => {
    const res = await cmsRequest<{
      token: string;
      currentUser: CmsContributor;
      permissions: CmsPermission[];
    }>('/api/admin/artopedia/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    inMemoryCmsToken = res.token;
    return res;
  },

  logout: async () => {
    try {
      await cmsRequest<{ ok: boolean }>('/api/admin/artopedia/auth/logout', { method: 'POST' });
    } finally {
      inMemoryCmsToken = null;
    }
  },

  // Full state
  getState: () => cmsRequest<CmsBootstrapPayload>('/api/admin/artopedia/state'),

  // Volumes
  saveVolume: (payload: Partial<CmsVolumeOverride> & { title: string }) =>
    cmsRequest<{ volume: CmsVolumeOverride }>('/api/admin/artopedia/volumes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  archiveVolume: (
    volumeId: string,
    payload: { archived: boolean; title?: string; order?: number; romanNumeral?: string; slug?: string; description?: string }
  ) =>
    cmsRequest<{ volume: CmsVolumeOverride }>(`/api/admin/artopedia/volumes/${encodeURIComponent(volumeId)}/archive`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Disciplines & Art Forms
  saveDiscipline: (payload: Partial<CmsDisciplineOverride> & { title: string; primaryVolumeId: string }) =>
    cmsRequest<{ discipline: CmsDisciplineOverride }>('/api/admin/artopedia/disciplines', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  mergeDiscipline: (payload: {
    sourceId: string;
    targetId: string;
    sourceTitle: string;
    targetTitle: string;
    primaryVolumeId: string;
    reason: string;
  }) =>
    cmsRequest<{ mergedSource: CmsDisciplineOverride; remappedCount: number }>(
      '/api/admin/artopedia/disciplines/merge',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  // Countries & Heritage
  saveCountryMetadata: (countryId: string, payload: Partial<CmsCountryMetadataOverride>) =>
    cmsRequest<{ countryOverride: CmsCountryMetadataOverride }>(
      `/api/admin/artopedia/countries/${encodeURIComponent(countryId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  addCountryAssociation: (
    countryId: string,
    payload: Omit<CmsCountryArtAssociation, 'id' | 'countryId' | 'updatedAt' | 'updatedBy'>
  ) =>
    cmsRequest<{ countryOverride: CmsCountryMetadataOverride; association: CmsCountryArtAssociation }>(
      `/api/admin/artopedia/countries/${encodeURIComponent(countryId)}/associations`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  removeCountryAssociation: (countryId: string, assocId: string) =>
    cmsRequest<{ countryOverride: CmsCountryMetadataOverride }>(
      `/api/admin/artopedia/countries/${encodeURIComponent(countryId)}/associations/${encodeURIComponent(assocId)}`,
      { method: 'DELETE' }
    ),

  // Academic Articles
  createArticle: (payload: Partial<CmsArticleRecord> & { title: string; volumeId: string }) =>
    cmsRequest<{ article: CmsArticleRecord }>('/api/admin/artopedia/articles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateArticle: (
    articleId: string,
    payload: Partial<CmsArticleRecord> & {
      isAutosave?: boolean;
      changeSummary?: string;
      expectedVersionNumber?: string;
      forceOverwrite?: boolean;
    }
  ) =>
    cmsRequest<{ article: CmsArticleRecord; autosaved: boolean }>(
      `/api/admin/artopedia/articles/${encodeURIComponent(articleId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  transitionArticle: (articleId: string, payload: { targetStage: CmsWorkflowStage; note?: string }) =>
    cmsRequest<{ article: CmsArticleRecord }>(
      `/api/admin/artopedia/articles/${encodeURIComponent(articleId)}/transition`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  addArticleComment: (
    articleId: string,
    payload: { message: string; category: string; sectionKey?: string }
  ) =>
    cmsRequest<{ article: CmsArticleRecord }>(
      `/api/admin/artopedia/articles/${encodeURIComponent(articleId)}/comments`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  restoreArticleVersion: (articleId: string, versionNumber: string) =>
    cmsRequest<{ article: CmsArticleRecord }>(
      `/api/admin/artopedia/articles/${encodeURIComponent(articleId)}/restore-version`,
      { method: 'POST', body: JSON.stringify({ versionNumber }) }
    ),

  // References
  saveReference: (payload: Partial<CmsReferenceRecord>) =>
    cmsRequest<{ reference: CmsReferenceRecord }>('/api/admin/artopedia/references', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyReference: (refId: string, verificationStatus: CmsReferenceRecord['verificationStatus']) =>
    cmsRequest<{ reference: CmsReferenceRecord }>(
      `/api/admin/artopedia/references/${encodeURIComponent(refId)}/verify`,
      { method: 'POST', body: JSON.stringify({ verificationStatus }) }
    ),

  deleteReference: (refId: string) =>
    cmsRequest<{ ok: boolean }>(`/api/admin/artopedia/references/${encodeURIComponent(refId)}`, {
      method: 'DELETE',
    }),

  // Research Assignments
  saveAssignment: (payload: Partial<CmsResearchAssignment>) =>
    cmsRequest<{ assignment: CmsResearchAssignment }>('/api/admin/artopedia/assignments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAssignmentProgress: (
    assignmentId: string,
    payload: { status?: CmsResearchAssignment['status']; progressNotes?: string }
  ) =>
    cmsRequest<{ assignment: CmsResearchAssignment }>(
      `/api/admin/artopedia/assignments/${encodeURIComponent(assignmentId)}/progress`,
      { method: 'PATCH', body: JSON.stringify(payload) }
    ),

  // Knowledge Relationships
  saveRelationship: (payload: Partial<CmsKnowledgeRelationship>) =>
    cmsRequest<{ relationship: CmsKnowledgeRelationship }>('/api/admin/artopedia/relationships', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  decideRelationship: (
    relId: string,
    decision: CmsKnowledgeRelationship['editorialApprovalStatus']
  ) =>
    cmsRequest<{ relationship: CmsKnowledgeRelationship }>(
      `/api/admin/artopedia/relationships/${encodeURIComponent(relId)}/decision`,
      { method: 'POST', body: JSON.stringify({ decision }) }
    ),

  deleteRelationship: (relId: string) =>
    cmsRequest<{ ok: boolean }>(`/api/admin/artopedia/relationships/${encodeURIComponent(relId)}`, {
      method: 'DELETE',
    }),

  // Search Index
  rebuildSearchIndex: () =>
    cmsRequest<{ searchIndex: CmsSearchIndexConfig }>('/api/admin/artopedia/search-index/rebuild', {
      method: 'POST',
    }),

  addSearchSynonym: (payload: {
    canonicalTerm: string;
    synonyms: string[];
    targetRecordId?: string;
  }) =>
    cmsRequest<{ searchIndex: CmsSearchIndexConfig }>('/api/admin/artopedia/search-index/synonyms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteSearchSynonym: (synId: string) =>
    cmsRequest<{ searchIndex: CmsSearchIndexConfig }>(
      `/api/admin/artopedia/search-index/synonyms/${encodeURIComponent(synId)}`,
      { method: 'DELETE' }
    ),

  toggleSearchExclusion: (recordId: string, exclude: boolean) =>
    cmsRequest<{ searchIndex: CmsSearchIndexConfig }>('/api/admin/artopedia/search-index/exclude', {
      method: 'POST',
      body: JSON.stringify({ recordId, exclude }),
    }),

  // Media Library
  uploadMedia: (payload: {
    dataUrl: string;
    fileName: string;
    title?: string;
    description?: string;
    attributionText?: string;
    mediaKind?: CmsMediaAsset['mediaKind'];
    isAiGeneratedVisual?: boolean;
    category: CmsMediaAsset['category'];
    caption: string;
    creatorOrPhotographer?: string;
    copyrightOwner: string;
    licenceType: string;
    sourceUrl?: string;
    permissionStatus: CmsMediaAsset['permissionStatus'];
    altText: string;
    associatedArticleIds?: string[];
  }) =>
    cmsRequest<{ asset: CmsMediaAsset }>('/api/admin/artopedia/media/upload', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMedia: (mediaId: string, payload: Partial<CmsMediaAsset>) =>
    cmsRequest<{ asset: CmsMediaAsset }>(`/api/admin/artopedia/media/${encodeURIComponent(mediaId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteMedia: (mediaId: string) =>
    cmsRequest<{ ok: boolean }>(`/api/admin/artopedia/media/${encodeURIComponent(mediaId)}`, {
      method: 'DELETE',
    }),

  // Contributors & Permissions
  createContributor: (payload: {
    name: string;
    email: string;
    role: CmsContributor['role'];
    password: string;
    assignedVolumeIds: string[];
    specialization: string;
    affiliation: string;
  }) =>
    cmsRequest<{ contributor: CmsContributor }>('/api/admin/artopedia/contributors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateContributor: (
    contributorId: string,
    payload: Partial<Pick<CmsContributor, 'role' | 'status' | 'canPublish' | 'assignedVolumeIds' | 'specialization' | 'affiliation'>>
  ) =>
    cmsRequest<{ contributor: CmsContributor }>(
      `/api/admin/artopedia/contributors/${encodeURIComponent(contributorId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  // Settings / Policies
  saveSettings: (payload: Partial<CmsPublishingPolicies>) =>
    cmsRequest<{ policies: CmsPublishingPolicies }>('/api/admin/artopedia/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  // Global Academic Research & Content Population System
  initVolume01ResearchPilot: () =>
    cmsRequest<{
      volumesSeeded: number;
      pilotRecordsSeeded: number;
      researchProgramVolumes: CmsResearchVolumeProgramState[];
      researchRecords: CmsResearchRecord[];
    }>('/api/admin/artopedia/research/pilot-init', { method: 'POST' }),

  updateResearchVolumeProgram: (
    volumeId: string,
    payload: Partial<Pick<CmsResearchVolumeProgramState, 'programStatus' | 'leadEditorId' | 'notes'>>
  ) =>
    cmsRequest<{ volumeState: CmsResearchVolumeProgramState }>(
      `/api/admin/artopedia/research/volumes/${encodeURIComponent(volumeId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  saveResearchRecord: (payload: Partial<CmsResearchRecord> & { title: string; scopeNote?: string }) =>
    cmsRequest<{ record: CmsResearchRecord }>('/api/admin/artopedia/research/records', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveResearchDossier: (
    recordId: string,
    payload: { dossier: Partial<CmsResearchDossier>; markDossierCompleted?: boolean }
  ) =>
    cmsRequest<{ record: CmsResearchRecord }>(
      `/api/admin/artopedia/research/records/${encodeURIComponent(recordId)}/dossier`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  saveResearchVerification: (
    recordId: string,
    payload: {
      verification?: CmsResearchVerification;
      qualityAssessment?: Partial<CmsResearchQualityAssessment>;
      status?: CmsResearchStatus;
    }
  ) =>
    cmsRequest<{ record: CmsResearchRecord }>(
      `/api/admin/artopedia/research/records/${encodeURIComponent(recordId)}/verification`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  promoteDossierToArticle: (recordId: string) =>
    cmsRequest<{ article: CmsArticleRecord; record: CmsResearchRecord; alreadyLinked: boolean }>(
      `/api/admin/artopedia/research/records/${encodeURIComponent(recordId)}/promote-article`,
      { method: 'POST' }
    ),

  createResearchBatch: (payload: {
    name: string;
    volumeId: string;
    mode: CmsResearchBatchJob['mode'];
    recordIds: string[];
    status?: 'planned' | 'queued';
    countryIds?: string[];
    regionScope?: string;
    requiredSourceCategories?: CmsPlannedSourceCategory[];
    dependencies?: string;
    expectedDeliverables?: string;
    assignedResearcherId?: string;
    reviewRequirements?: string;
  }) =>
    cmsRequest<{ batch: CmsResearchBatchJob }>('/api/admin/artopedia/research/batches', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateResearchBatch: (
    batchId: string,
    payload: {
      name?: string;
      countryIds?: string[];
      regionScope?: string;
      requiredSourceCategories?: CmsPlannedSourceCategory[];
      dependencies?: string;
      expectedDeliverables?: string;
      assignedResearcherId?: string;
      reviewRequirements?: string;
      addRecordIds?: string[];
    }
  ) =>
    cmsRequest<{ batch: CmsResearchBatchJob }>(
      `/api/admin/artopedia/research/batches/${encodeURIComponent(batchId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  processNextBatchItem: (batchId: string) =>
    cmsRequest<{
      batch: CmsResearchBatchJob;
      processed: CmsResearchBatchItemResult | null;
      updatedRecord: CmsResearchRecord | null;
    }>(`/api/admin/artopedia/research/batches/${encodeURIComponent(batchId)}/process-next`, {
      method: 'POST',
    }),

  updateResearchBatchStatus: (
    batchId: string,
    status: 'planned' | 'paused' | 'queued' | 'in_progress'
  ) =>
    cmsRequest<{ batch: CmsResearchBatchJob }>(
      `/api/admin/artopedia/research/batches/${encodeURIComponent(batchId)}/status`,
      { method: 'PATCH', body: JSON.stringify({ status }) }
    ),

  runInventoryGapScan: () =>
    cmsRequest<{ suggestions: CmsInventoryGapSuggestion[] }>(
      '/api/admin/artopedia/research/gaps/scan',
      { method: 'POST' }
    ),

  reviewGapSuggestion: (
    gapId: string,
    payload: { decision: 'accept' | 'dismiss' | 'reopen'; reviewerNote?: string }
  ) =>
    cmsRequest<{ gap: CmsInventoryGapSuggestion; createdSkeletonRecord: CmsResearchRecord | null }>(
      `/api/admin/artopedia/research/gaps/${encodeURIComponent(gapId)}/review`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  // Public Catalog Overlay & SEO Management
  getPublicOverlay: () =>
    cmsRequest<PublicArtopediaOverlayPayload>('/api/artopedia/public-overlay'),

  getSeoAudit: () =>
    cmsRequest<{ report: CmsSeoAuditReport }>('/api/admin/artopedia/seo/audit'),

  saveSeoOverride: (payload: {
    entityKey: string;
    contentType: CmsSeoPageType;
    seoTitle?: string;
    metaDescription?: string;
    canonicalUrl?: string;
    primaryKeyword?: string;
    secondaryKeywords?: string[];
    authorOrResearcher?: string;
    featuredImage?: string;
    imageAltText?: string;
    indexingStatusOverride?: 'auto' | 'index' | 'noindex';
  }) =>
    cmsRequest<{ override: CmsSeoOverride }>('/api/admin/artopedia/seo/override', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  resetSeoOverride: (entityKey: string, contentType: CmsSeoPageType) =>
    cmsRequest<{ cleared: boolean; entityKey: string }>('/api/admin/artopedia/seo/override', {
      method: 'PUT',
      body: JSON.stringify({ entityKey, contentType, clear: true }),
    }),

  // =========================================================================
  // GLOBAL CONTRIBUTORS, VERIFICATION, COLLABORATION & PEER REVIEW
  // =========================================================================

  exchangeContributorSession: async (payload: {
    aoUserId: string;
    email?: string;
    name?: string;
  }) => {
    const platformToken = getActivePlatformBearerToken();
    const res = await contributorRequest<{
      token: string;
      needsActivation: boolean;
      profile: CmsContributorProfile | null;
    }>('/api/artopedia/contributor/session', {
      method: 'POST',
      headers: platformToken ? { Authorization: `Bearer ${platformToken}` } : undefined,
      body: JSON.stringify(payload),
    });
    inMemoryContributorToken = res.token;
    return res;
  },

  getPublicContributorsDirectory: () =>
    contributorRequest<{
      contributors: PublicContributorSummary[];
      verifiedInstitutions: CmsInstitutionRecord[];
    }>('/api/artopedia/contributors/public'),

  getPublicContributorProfile: (slug: string) =>
    contributorRequest<{ contributor: PublicContributorSummary }>(
      `/api/artopedia/contributors/public/${encodeURIComponent(slug)}`
    ),

  getContributorDashboard: () =>
    contributorRequest<ContributorDashboardPayload>('/api/artopedia/contributor/dashboard'),

  saveContributorProfile: (payload: Partial<CmsContributorProfile> & { fullName: string }) =>
    contributorRequest<{
      profile: CmsContributorProfile;
      dashboard: ContributorDashboardPayload;
    }>('/api/artopedia/contributor/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  submitVerificationRequest: (payload: {
    category: CmsContributorVerificationCategory;
    credentialSummary: string;
    institutionOrCommunityRef: string;
    supportingUrl?: string;
    communityEndorsementNote?: string;
    files?: Array<{ fileName: string; dataUrl: string }>;
  }) =>
    contributorRequest<{ verification: CmsContributorVerificationRequest }>(
      '/api/artopedia/contributor/verifications',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  fetchPrivateVerificationDocBlobUrl: async (docId: string, tokenSource: 'contributor' | 'cms' = 'cms') => {
    const token =
      tokenSource === 'cms' ? inMemoryCmsToken : inMemoryContributorToken || inMemoryCmsToken;
    const res = await fetch(
      `/api/artopedia/contributor/verification-docs/${encodeURIComponent(docId)}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data?.error || 'Unable to retrieve verification document.');
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  respondToAssignment: (
    assignmentId: string,
    payload: { action: 'claim_open' | 'accept' | 'decline' | 'start' | 'submit'; progressNotes?: string }
  ) =>
    contributorRequest<{ assignment: CmsResearchAssignment }>(
      `/api/artopedia/assignments/${encodeURIComponent(assignmentId)}/respond`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  createContributionSubmission: (payload: {
    title: string;
    contributionType: CmsContributionType;
    volumeId: string;
    disciplineId?: string;
    linkedCanonicalId?: string;
    linkedCanonicalLabel?: string;
    countryIds: string[];
    regionScope: string;
    description: string;
    researchScope: string;
    supportingReferencesText: string;
    sourceLinks: string[];
    communityKnowledge?: Partial<CmsCommunityKnowledgeMetadata>;
    files?: Array<{ fileName: string; dataUrl: string }>;
  }) =>
    contributorRequest<{ submission: CmsContributionSubmission }>(
      '/api/artopedia/contributor/submissions',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  createCollaborativeArticle: (payload: Partial<CmsArticleRecord> & { title: string; volumeId: string }) =>
    contributorRequest<{ article: CmsArticleRecord }>('/api/artopedia/articles/collaborative', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  saveCollaborativeArticle: (
    articleId: string,
    payload: Partial<CmsArticleRecord> & {
      expectedVersionNumber?: string;
      changeSummary?: string;
      submitForReview?: boolean;
      forceOverwrite?: boolean;
    }
  ) =>
    contributorRequest<{ article: CmsArticleRecord }>(
      `/api/artopedia/articles/collaborative/${encodeURIComponent(articleId)}`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  inviteArticleCollaborator: (
    articleId: string,
    payload: {
      contributorId: string;
      role: CmsArticleCollaborator['role'];
      assignedSectionKeys: string[];
    },
    tokenSource: 'contributor' | 'cms' = 'contributor'
  ) =>
    apiRequest<{ article: CmsArticleRecord; collaborator: CmsArticleCollaborator }>(
      `/api/artopedia/articles/${encodeURIComponent(articleId)}/collaborators/invite`,
      { method: 'POST', body: JSON.stringify(payload) },
      tokenSource
    ),

  respondCollaborationInvite: (articleId: string, decision: 'accept' | 'decline') =>
    contributorRequest<{ article: CmsArticleRecord }>(
      `/api/artopedia/articles/${encodeURIComponent(articleId)}/collaborators/respond`,
      { method: 'POST', body: JSON.stringify({ decision }) }
    ),

  acknowledgeAttribution: (articleId: string) =>
    contributorRequest<{ article: CmsArticleRecord }>(
      `/api/artopedia/articles/${encodeURIComponent(articleId)}/collaborators/acknowledge`,
      { method: 'POST' }
    ),

  raiseAuthorshipDispute: (articleId: string, summary: string) =>
    contributorRequest<{ dispute: CmsAuthorshipDisputeRecord }>(
      `/api/artopedia/articles/${encodeURIComponent(articleId)}/disputes`,
      { method: 'POST', body: JSON.stringify({ summary }) }
    ),

  submitPeerReview: (
    payload: {
      targetType: 'article' | 'submission' | 'research_record';
      targetId: string;
      scores: Record<CmsPeerReviewCriterionKey, number>;
      outcome: CmsPeerReviewOutcome;
      isAnonymousPeerReview: boolean;
      publicEditorialNotes: string;
      confidentialReviewerComments: string;
    },
    tokenSource: 'contributor' | 'cms' = 'contributor'
  ) =>
    apiRequest<{ peerReview: CmsPeerReviewRecord }>(
      '/api/artopedia/peer-reviews',
      { method: 'POST', body: JSON.stringify(payload) },
      tokenSource
    ),

  proposeInstitutionPartnership: (payload: {
    name: string;
    institutionType: CmsInstitutionType;
    country: string;
    cityRegion: string;
    website: string;
    description: string;
    researchAreas: string[];
    relevantVolumeIds: string[];
    initialProjectTitle?: string;
    initialProjectScope?: string;
  }) =>
    contributorRequest<{ institution: CmsInstitutionRecord }>('/api/artopedia/institutions/propose', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  proposeInstitutionProject: (
    institutionId: string,
    payload: { title: string; scope: string; relevantVolumeIds: string[] }
  ) =>
    contributorRequest<{ institution: CmsInstitutionRecord }>(
      `/api/artopedia/institutions/${encodeURIComponent(institutionId)}/projects`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  markContributorNotificationsRead: (notificationId?: string) =>
    contributorRequest<{ ok: boolean }>('/api/artopedia/contributor/notifications/read', {
      method: 'POST',
      body: JSON.stringify({ notificationId }),
    }),

  // Admin Governance Extensions
  adminUpdateContributorRolesStatus: (
    profileId: string,
    payload: {
      roles?: CmsRole[];
      assignedVolumeIds?: string[];
      accountStatus?: CmsContributorProfile['accountStatus'];
      suspensionReason?: string;
    }
  ) =>
    cmsRequest<{ contributorProfile: CmsContributorProfile }>(
      `/api/admin/artopedia/contributor-profiles/${encodeURIComponent(profileId)}/roles-status`,
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  adminDecideVerification: (
    verificationId: string,
    payload: { decision: 'approved' | 'rejected'; reviewerNote?: string }
  ) =>
    cmsRequest<{
      verification: CmsContributorVerificationRequest;
      contributorProfile: CmsContributorProfile | null;
    }>(`/api/admin/artopedia/contributor-verifications/${encodeURIComponent(verificationId)}/decide`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminReviewSubmission: (
    submissionId: string,
    payload: {
      action:
        | 'under_review'
        | 'revision_required'
        | 'approved'
        | 'rejected'
        | 'convert_to_article'
        | 'convert_to_research';
      editorialNote?: string;
    }
  ) =>
    cmsRequest<{
      submission: CmsContributionSubmission;
      createdArticle: CmsArticleRecord | null;
      createdResearch: CmsResearchRecord | null;
    }>(`/api/admin/artopedia/submissions/${encodeURIComponent(submissionId)}/review`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminVerifyInstitution: (
    institutionId: string,
    payload: {
      verificationStatus: CmsInstitutionRecord['verificationStatus'];
      verificationNote?: string;
      proposalId?: string;
      proposalStatus?: 'active' | 'under_review' | 'declined';
    }
  ) =>
    cmsRequest<{ institution: CmsInstitutionRecord }>(
      `/api/admin/artopedia/institutions/${encodeURIComponent(institutionId)}/verify`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  adminUpdateCommunityPermissions: (payload: {
    targetType: 'article' | 'submission';
    targetId: string;
    communityKnowledge: Partial<CmsCommunityKnowledgeMetadata>;
  }) =>
    cmsRequest<{ article?: CmsArticleRecord; submission?: CmsContributionSubmission }>(
      '/api/admin/artopedia/community-permissions/update',
      { method: 'PUT', body: JSON.stringify(payload) }
    ),

  adminAwardRecognition: (payload: {
    contributorId: string;
    category: CmsRecognitionCategory;
    citationTitle: string;
    linkedRecordId?: string;
    isPublic: boolean;
  }) =>
    cmsRequest<{ recognition: CmsContributorRecognitionRecord }>(
      '/api/admin/artopedia/recognitions',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  adminResolveAuthorshipDispute: (
    disputeId: string,
    payload: { status: 'investigating' | 'resolved'; resolutionNote: string }
  ) =>
    cmsRequest<{ dispute: CmsAuthorshipDisputeRecord }>(
      `/api/admin/artopedia/authorship-disputes/${encodeURIComponent(disputeId)}/resolve`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  // =========================================================================
  // PROMPT 17 – ACADEMIC ARTICLE RESEARCH & WRITING ENGINE
  // =========================================================================

  saveArticlePlan: (payload: Partial<CmsArticlePlan> & { title: string; primaryResearchRecordId: string }) =>
    cmsRequest<{ plan: CmsArticlePlan }>('/api/admin/artopedia/article-plans', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createArticleFromPlan: (planId: string, returnExisting = false) =>
    cmsRequest<{ article: CmsArticleRecord; plan: CmsArticlePlan; alreadyExisted: boolean }>(
      `/api/admin/artopedia/article-plans/${encodeURIComponent(planId)}/create-article`,
      { method: 'POST', body: JSON.stringify({ returnExisting }) }
    ),

  getArticleCitationAudit: (articleId: string) =>
    cmsRequest<{ report: CmsCitationAuditReport }>(
      `/api/admin/artopedia/articles/${encodeURIComponent(articleId)}/citation-audit`
    ),

  importReferences: (payload: {
    items: Array<Partial<CmsReferenceRecord>>;
    researchRecordIds?: string[];
    articleIds?: string[];
  }) =>
    cmsRequest<{
      created: CmsReferenceRecord[];
      skipped: Array<{ index: number; reason: string }>;
    }>('/api/admin/artopedia/references/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  decideArticleProductionBatch: (
    batchId: string,
    payload: {
      action: 'approve_batch' | 'reject_batch' | 'reassign' | 'retry_failed' | 'pause' | 'resume';
      note?: string;
      assignedResearcherId?: string;
    }
  ) =>
    cmsRequest<{ batch: CmsResearchBatchJob }>(
      `/api/admin/artopedia/article-production/batches/${encodeURIComponent(batchId)}/decision`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  runArticleAiAssist: (payload: {
    mode: CmsAiAssistMode;
    articleId?: string;
    planId?: string;
    researchRecordId?: string;
    sectionKey?: string;
    sectionDraftText?: string;
    userGuidance?: string;
  }) =>
    cmsRequest<{
      mode: CmsAiAssistMode;
      aiUnverifiedWarning: string;
      outputText: string;
      evidenceGaps: string[];
      referencedIdsUsed: string[];
      suggestedNextSteps: string[];
      linkedReferencesCount: number;
    }>('/api/admin/artopedia/article-production/ai-assist', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // =========================================================================
  // PROMPT 18 – VOLUME 01 (VISUAL & FINE ARTS) ACADEMIC POPULATION PROGRAMME
  // =========================================================================

  getVolume01Status: () =>
    cmsRequest<Volume01ProgrammeStatusPayload>('/api/admin/artopedia/volume-01/status'),

  syncVolume01Programme: () =>
    cmsRequest<{
      syncResult: {
        expandedRecordsAdded: number;
        relationshipsAdded: number;
        batchesAligned: number;
        plansSynced: number;
      };
      status: Volume01ProgrammeStatusPayload;
    }>('/api/admin/artopedia/volume-01/sync', { method: 'POST', body: JSON.stringify({}) }),

  executeVolume01BatchA: (mode: 'step' | 'complete_batch_a' = 'step') =>
    cmsRequest<{
      result: {
        processedRecords: Array<{
          recordId: string;
          title: string;
          dossierStatus: string;
          articleId?: string;
          articleStage?: string;
        }>;
        remainingQueued: number;
        batchResearch: CmsResearchBatchJob;
        batchArticles: CmsResearchBatchJob;
      };
      status: Volume01ProgrammeStatusPayload;
    }>('/api/admin/artopedia/volume-01/execute-batch-a', {
      method: 'POST',
      body: JSON.stringify({ mode }),
    }),

  // =========================================================================
  // PROMPT 19 – GLOBAL 195-COUNTRY ARTS & CULTURAL HERITAGE DOCUMENTATION
  // =========================================================================

  getCountryProgrammeStatus: () =>
    cmsRequest<CmsCountryProgrammeStatusPayload>('/api/admin/artopedia/countries/programme-status'),

  saveCountryDossier: (countryId: string, payload: Partial<CmsCountryResearchDossier>) =>
    cmsRequest<{
      dossier: CmsCountryResearchDossier;
      programmeStatus: CmsCountryProgrammeStatusPayload;
    }>(`/api/admin/artopedia/countries/${encodeURIComponent(countryId)}/dossier`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  transitionCountryDossier: (
    countryId: string,
    payload: {
      targetApprovalStatus: CmsCountryDossierApprovalStatus;
      completeCulturalConsultation?: boolean;
    }
  ) =>
    cmsRequest<{
      dossier: CmsCountryResearchDossier;
      programmeStatus: CmsCountryProgrammeStatusPayload;
    }>(`/api/admin/artopedia/countries/${encodeURIComponent(countryId)}/dossier/transition`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  executeCountryBatch: (
    batchId: string,
    action: 'step' | 'complete_batch' | 'pause' | 'resume' | 'prepare' = 'step'
  ) =>
    cmsRequest<{
      result: {
        batch: CmsResearchBatchJob;
        processedCountries: Array<{ countryId: string; commonName: string; status: string }>;
        remainingQueued: number;
      };
      programmeStatus: CmsCountryProgrammeStatusPayload;
    }>(`/api/admin/artopedia/countries/batches/${encodeURIComponent(batchId)}/execute`, {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  createCountrySurveyPlan: (countryId: string) =>
    cmsRequest<{
      dossier: CmsCountryResearchDossier;
      articlePlan: CmsArticlePlan;
      researchRecord: CmsResearchRecord;
      createdNewPlan: boolean;
      programmeStatus: CmsCountryProgrammeStatusPayload;
    }>(`/api/admin/artopedia/countries/${encodeURIComponent(countryId)}/create-article-plan`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  // =========================================================================
  // PROMPT 23 – SIMPLIFIED COUNTRY-BASED ART FORMS DISCOVERY & ADMIN CATALOG
  // =========================================================================

  getPublicArtForms: (params?: {
    countryId?: string;
    disciplineId?: string;
    contentType?: 'ALL' | ArtopediaContentType;
  }) => {
    const qs = new URLSearchParams();
    if (params?.countryId) qs.set('countryId', params.countryId);
    if (params?.disciplineId) qs.set('disciplineId', params.disciplineId);
    if (params?.contentType && params.contentType !== 'ALL') {
      qs.set('contentType', params.contentType);
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return cmsRequest<{ artForms: ArtopediaArtFormRecord[] }>(
      `/api/artopedia/art-forms${suffix}`
    );
  },

  getPublicArtFormDetail: (slugOrId: string) =>
    cmsRequest<{
      artForm: ArtopediaArtFormRecord;
      relatedArtForms: ArtopediaArtFormRecord[];
      associatedArtists?: ArtopediaAssociatedArtistSummary[];
    }>(`/api/artopedia/art-forms/${encodeURIComponent(slugOrId)}`),

  searchAdminEligibleArtists: (params?: { q?: string; type?: string }) => {
    const qs = new URLSearchParams();
    if (params?.q?.trim()) qs.set('q', params.q.trim());
    if (params?.type && params.type !== 'all') qs.set('type', params.type);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return cmsRequest<{ artists: ArtopediaAssociatedArtistSummary[] }>(
      `/api/admin/artopedia/artists/search${suffix}`
    );
  },

  getAdminArtForms: () =>
    cmsRequest<{
      artForms: ArtopediaArtFormRecord[];
      media: CmsMediaAsset[];
    }>('/api/admin/artopedia/art-forms'),

  saveAdminArtForm: (
    payload: Partial<ArtopediaArtFormRecord> & {
      id?: string;
      acknowledgeUnknownCopyright?: boolean;
    }
  ) => {
    if (payload.id) {
      return cmsRequest<{ artForm: ArtopediaArtFormRecord }>(
        `/api/admin/artopedia/art-forms/${encodeURIComponent(payload.id)}`,
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );
    }
    return cmsRequest<{ artForm: ArtopediaArtFormRecord }>('/api/admin/artopedia/art-forms', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  setAdminArtFormStatus: (id: string, publicationStatus: ArtopediaArtFormStatus) =>
    cmsRequest<{ artForm: ArtopediaArtFormRecord }>(
      `/api/admin/artopedia/art-forms/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ publicationStatus }),
      }
    ),

  updateAdminArtFormImages: (
    id: string,
    payload: {
      coverImage?: string;
      coverImageAlt?: string;
      coverImageAttribution?: Partial<ArtopediaCoverImageAttribution>;
      acknowledgeUnknownCopyright?: boolean;
      appendGalleryImages?: Array<{
        id?: string;
        url: string;
        caption?: string;
        altText?: string;
      }>;
      removeGalleryImageId?: string;
      imageStatus?: ArtopediaRecordImageStatus;
      imageUploadError?: string;
    }
  ) =>
    cmsRequest<{ artForm: ArtopediaArtFormRecord }>(
      `/api/admin/artopedia/art-forms/${encodeURIComponent(id)}/images`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  searchAdminArtFormImages: (payload: { query?: string; recordId?: string; limit?: number }) =>
    cmsRequest<{
      query: string;
      effectiveQuery: string;
      usedFallbackQuery: boolean;
      candidates: ArtopediaImageSearchCandidate[];
      warnings: string[];
    }>('/api/admin/artopedia/art-forms/images/search', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  assignAdminArtFormImageCandidate: (
    id: string,
    payload: {
      candidateId: string;
      altText?: string;
      target?: 'cover' | 'gallery';
      sourceUrl?: string;
      sourceWebsite?: string;
      creator?: string;
      usageStatus?: ArtopediaImageUsageStatus;
      licence?: string;
      attributionText?: string;
      acknowledgeUnknownCopyright?: boolean;
    }
  ) =>
    cmsRequest<{ artForm: ArtopediaArtFormRecord; asset: CmsMediaAsset }>(
      `/api/admin/artopedia/art-forms/${encodeURIComponent(id)}/images/assign-candidate`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  submitCopyrightComplaint: (payload: {
    recordId?: string;
    recordName: string;
    imageUrlOrPageLink: string;
    proofOfOwnership?: string;
    contactInfo: string;
    concernDescription: string;
  }) =>
    cmsRequest<{
      complaint: {
        id: string;
        recordName: string;
        status: ArtopediaCopyrightComplaintStatus;
        createdAt: string;
      };
    }>('/api/artopedia/copyright-complaints', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminCopyrightComplaints: () =>
    cmsRequest<{ complaints: ArtopediaCopyrightComplaint[] }>(
      '/api/admin/artopedia/copyright-complaints'
    ),

  updateAdminCopyrightComplaint: (
    id: string,
    payload: {
      status?: ArtopediaCopyrightComplaintStatus;
      resolutionNote?: string;
      action?: 'remove_image' | 'none';
      moveRecordToDraft?: boolean;
    }
  ) =>
    cmsRequest<{ complaint: ArtopediaCopyrightComplaint; artForm?: ArtopediaArtFormRecord }>(
      `/api/admin/artopedia/copyright-complaints/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    ),

  deleteAdminArtForm: (id: string) =>
    cmsRequest<{ ok: boolean; id: string }>(
      `/api/admin/artopedia/art-forms/${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    ),

  // =========================================================================
  // COUNTRY-WISE JSON DATA IMPORT & HISTORY
  // =========================================================================

  getCountryJsonImportHistory: () =>
    cmsRequest<{ history: ArtopediaJsonImportBatch[] }>(
      '/api/admin/artopedia/art-forms/import/history'
    ),

  validateCountryJsonImport: (payload: { rawJson?: string; payload?: unknown }) =>
    cmsRequest<{ report: ArtopediaJsonImportPreviewReport }>(
      '/api/admin/artopedia/art-forms/import/validate',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  executeCountryJsonImport: (payload: {
    rawJson?: string;
    payload?: unknown;
    fileName: string;
    duplicateActions?: Record<number, ArtopediaJsonImportDuplicateAction>;
    confirmOverwritePublished?: boolean;
    skipInvalidRecords?: boolean;
  }) =>
    cmsRequest<{
      batch: ArtopediaJsonImportBatch;
      artForms: ArtopediaArtFormRecord[];
      preview: ArtopediaJsonImportPreviewReport;
    }>('/api/admin/artopedia/art-forms/import/execute', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};


