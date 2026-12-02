/**
 * Shared pure-TypeScript types, role-based access control matrix,
 * and workflow constants for ArtistOcean's Artopedia CMS.
 *
 * IMPORTANT: Must NOT import browser globals or image assets (.jpg/.png),
 * as this file is imported by both the Express backend (server/) and React frontend (src/).
 */

export type CmsRole =
  | 'super_admin'
  | 'editor_in_chief'
  | 'volume_editor'
  | 'cultural_consultant'
  | 'academic_reviewer'
  | 'researcher'
  | 'contributor';

export const CMS_ROLE_META: Record<
  CmsRole,
  {
    label: string;
    shortLabel: string;
    summary: string;
    canPublishIndependently: boolean;
  }
> = {
  super_admin: {
    label: 'Super Administrator',
    shortLabel: 'Super Admin',
    summary:
      'Complete access to all Artopedia CMS modules, contributor permissions, publishing policies, and publication approvals.',
    canPublishIndependently: true,
  },
  editor_in_chief: {
    label: 'Editor-in-Chief',
    shortLabel: 'Editor-in-Chief',
    summary:
      'Manages all 15+ encyclopedia volumes, assigns volume editors, reviews & approves academic articles, and authorizes publication.',
    canPublishIndependently: true,
  },
  volume_editor: {
    label: 'Volume Editor',
    shortLabel: 'Volume Editor',
    summary:
      'Manages assigned encyclopedia volumes, creates/edits disciplines, assigns researchers, and approves drafts for final editorial review.',
    canPublishIndependently: false,
  },
  researcher: {
    label: 'Researcher',
    shortLabel: 'Researcher',
    summary:
      'Creates research records, drafts & edits assigned articles, uploads research media, manages citations, and submits drafts for review.',
    canPublishIndependently: false,
  },
  academic_reviewer: {
    label: 'Academic Reviewer',
    shortLabel: 'Academic Reviewer',
    summary:
      'Reviews scholarly accuracy, verifies citations, adds corrections/comments, and recommends approval or revision.',
    canPublishIndependently: false,
  },
  cultural_consultant: {
    label: 'Cultural Consultant',
    shortLabel: 'Cultural Consultant',
    summary:
      'Reviews cultural and indigenous records, validates community terminology, adds cultural review notes, and flags sensitive knowledge.',
    canPublishIndependently: false,
  },
  contributor: {
    label: 'Contributor',
    shortLabel: 'Contributor',
    summary:
      'Submits research proposals, source bibliographies, community knowledge records, and collaborative article drafts for editorial review.',
    canPublishIndependently: false,
  },
};

export type CmsPermission =
  | 'view_dashboard'
  | 'manage_all_volumes'
  | 'manage_assigned_volumes'
  | 'manage_classification'
  | 'manage_countries'
  | 'draft_articles'
  | 'review_academic'
  | 'review_cultural'
  | 'review_editorial'
  | 'approve_for_editorial'
  | 'publish_articles'
  | 'archive_articles'
  | 'manage_references'
  | 'verify_references'
  | 'manage_assignments'
  | 'manage_relationships'
  | 'approve_relationships'
  | 'manage_search_index'
  | 'manage_seo'
  | 'upload_media'
  | 'approve_media_rights'
  | 'manage_contributors'
  | 'manage_verifications'
  | 'manage_institutions'
  | 'manage_community_permissions'
  | 'manage_recognition'
  | 'manage_settings'
  | 'view_audit_logs';

export const CMS_ROLE_PERMISSIONS: Record<CmsRole, CmsPermission[]> = {
  super_admin: [
    'view_dashboard',
    'manage_all_volumes',
    'manage_assigned_volumes',
    'manage_classification',
    'manage_countries',
    'draft_articles',
    'review_academic',
    'review_cultural',
    'review_editorial',
    'approve_for_editorial',
    'publish_articles',
    'archive_articles',
    'manage_references',
    'verify_references',
    'manage_assignments',
    'manage_relationships',
    'approve_relationships',
    'manage_search_index',
    'manage_seo',
    'upload_media',
    'approve_media_rights',
    'manage_contributors',
    'manage_verifications',
    'manage_institutions',
    'manage_community_permissions',
    'manage_recognition',
    'manage_settings',
    'view_audit_logs',
  ],
  editor_in_chief: [
    'view_dashboard',
    'manage_all_volumes',
    'manage_assigned_volumes',
    'manage_classification',
    'manage_countries',
    'draft_articles',
    'review_academic',
    'review_cultural',
    'review_editorial',
    'approve_for_editorial',
    'publish_articles',
    'archive_articles',
    'manage_references',
    'verify_references',
    'manage_assignments',
    'manage_relationships',
    'approve_relationships',
    'manage_search_index',
    'manage_seo',
    'upload_media',
    'approve_media_rights',
    'manage_contributors',
    'manage_verifications',
    'manage_institutions',
    'manage_community_permissions',
    'manage_recognition',
    'view_audit_logs',
  ],
  volume_editor: [
    'view_dashboard',
    'manage_assigned_volumes',
    'manage_classification',
    'manage_countries',
    'draft_articles',
    'review_editorial',
    'approve_for_editorial',
    'manage_references',
    'verify_references',
    'manage_assignments',
    'manage_relationships',
    'approve_relationships',
    'manage_seo',
    'manage_institutions',
    'manage_community_permissions',
    'upload_media',
    'view_audit_logs',
  ],
  researcher: [
    'view_dashboard',
    'draft_articles',
    'manage_references',
    'manage_relationships',
    'upload_media',
  ],
  academic_reviewer: [
    'view_dashboard',
    'review_academic',
    'verify_references',
    'view_audit_logs',
  ],
  cultural_consultant: [
    'view_dashboard',
    'review_cultural',
    'manage_countries',
    'manage_community_permissions',
    'view_audit_logs',
  ],
  contributor: ['view_dashboard', 'draft_articles', 'upload_media'],
};

export function roleHasPermission(role: CmsRole, permission: CmsPermission): boolean {
  return CMS_ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export type CmsModuleId =
  | 'dashboard'
  | 'research-dashboard'
  | 'research-inventory'
  | 'research-batches'
  | 'volumes'
  | 'disciplines'
  | 'art-forms'
  | 'countries'
  | 'articles'
  | 'references'
  | 'assignments'
  | 'reviews'
  | 'submissions-queue'
  | 'peer-reviews'
  | 'relationships'
  | 'search-index'
  | 'seo-discoverability'
  | 'media'
  | 'contributors'
  | 'contributor-verifications'
  | 'institutions-community'
  | 'reports'
  | 'settings';

export type CmsWorkflowStage =
  | 'research_planned'
  | 'research_in_progress'
  | 'draft_completed'
  | 'academic_review'
  | 'cultural_review'
  | 'editorial_review'
  | 'approved'
  | 'published'
  | 'periodic_review'
  | 'requires_revision'
  | 'archived';

export const CMS_WORKFLOW_STAGES: Array<{
  stage: CmsWorkflowStage;
  label: string;
  shortLabel: string;
  order: number;
  description: string;
}> = [
  { stage: 'research_planned', label: 'Research Planned', shortLabel: 'Planned', order: 1, description: 'Scope defined and queued for researcher assignment.' },
  { stage: 'research_in_progress', label: 'Research in Progress', shortLabel: 'Researching', order: 2, description: 'Primary and secondary source compilation underway.' },
  { stage: 'draft_completed', label: 'Draft Completed', shortLabel: 'Draft Ready', order: 3, description: 'Structured manuscript drafted and ready for peer review.' },
  { stage: 'academic_review', label: 'Academic Review', shortLabel: 'Academic Review', order: 4, description: 'Under scholarly accuracy and citation verification.' },
  { stage: 'cultural_review', label: 'Cultural Review', shortLabel: 'Cultural Review', order: 5, description: 'Community terminology and cultural sensitivity evaluation.' },
  { stage: 'editorial_review', label: 'Editorial Review', shortLabel: 'Editorial Review', order: 6, description: 'Final style, structure, and encyclopedic verification.' },
  { stage: 'approved', label: 'Approved', shortLabel: 'Approved', order: 7, description: 'Passed all required approvals; cleared for publication.' },
  { stage: 'published', label: 'Published', shortLabel: 'Published', order: 8, description: 'Live in Artopedia public encyclopedia and search index.' },
  { stage: 'periodic_review', label: 'Periodic Review', shortLabel: 'Periodic Review', order: 9, description: 'Scheduled scholarly refresh of a published article.' },
  { stage: 'requires_revision', label: 'Requires Revision', shortLabel: 'Revision Needed', order: 10, description: 'Returned to author with reviewer correction notes.' },
  { stage: 'archived', label: 'Archived', shortLabel: 'Archived', order: 11, description: 'Withdrawn from public view; full version history preserved.' },
];

export type CmsArticleType =
  | 'major-discipline'
  | 'sub-discipline'
  | 'individual-art-form'
  | 'artistic-style'
  | 'historical-movement'
  | 'technique-methodology'
  | 'cultural-tradition'
  | 'materials-instruments'
  | 'historical-period'
  | 'artist-biography';

export const CMS_ARTICLE_TYPE_LABELS: Record<CmsArticleType, string> = {
  'major-discipline': 'Major Discipline',
  'sub-discipline': 'Sub-discipline',
  'individual-art-form': 'Individual Art Form',
  'artistic-style': 'Artistic Style',
  'historical-movement': 'Historical Movement',
  'technique-methodology': 'Technique & Methodology',
  'cultural-tradition': 'Cultural Tradition',
  'materials-instruments': 'Materials & Instruments',
  'historical-period': 'Historical Period',
  'artist-biography': 'Artist Biography',
};

export interface CmsStandardSectionTemplate {
  key: string;
  sectionNumber: string;
  title: string;
  optional: boolean;
  guidance: string;
}

export const CMS_16_SECTION_TEMPLATES: CmsStandardSectionTemplate[] = [
  { key: 'abstract', sectionNumber: '01', title: 'Abstract', optional: false, guidance: 'Concise academic summary, scope, and central research findings.' },
  { key: 'introduction', sectionNumber: '02', title: 'Introduction', optional: false, guidance: 'Definition, disciplinary boundaries, artistic significance, and cross-disciplinary context.' },
  { key: 'origins-history', sectionNumber: '03', title: 'Origins and Historical Background', optional: false, guidance: 'Documented historical origins, earliest evidence, and geographic roots.' },
  { key: 'evolution-development', sectionNumber: '04', title: 'Evolution and Historical Development', optional: false, guidance: 'Key chronological phases, patronage shifts, and stylistic transformations.' },
  { key: 'types-classification', sectionNumber: '05', title: 'Types, Sub-forms and Classification', optional: true, guidance: 'Sub-disciplines, schools, gharanas, or regional stylistic branches.' },
  { key: 'techniques-methodologies', sectionNumber: '06', title: 'Techniques and Methodologies', optional: true, guidance: 'Technical processes, compositional principles, and execution methods.' },
  { key: 'materials-tools-instruments', sectionNumber: '07', title: 'Materials, Tools and Instruments', optional: true, guidance: 'Pigments, substrates, musical instruments, kilns, looms, or digital media.' },
  { key: 'regional-traditions', sectionNumber: '08', title: 'Regional and Cultural Traditions', optional: true, guidance: 'Geographic variations, cultural communities, and historical practice zones.' },
  { key: 'masters-practitioners', sectionNumber: '09', title: 'Notable Masters and Practitioners', optional: true, guidance: 'Historically documented pioneers, lineages, and verified practitioners.' },
  { key: 'cultural-social-significance', sectionNumber: '10', title: 'Cultural, Ritual and Social Significance', optional: true, guidance: 'Community roles, ceremonial context, patronage, and cultural heritage value.' },
  { key: 'professional-practice', sectionNumber: '11', title: 'Professional Practice and Economy', optional: true, guidance: 'Guilds, studios, exhibition structures, conservation, and contemporary livelihoods.' },
  { key: 'education-learning', sectionNumber: '12', title: 'Education, Pedagogy and Transmission', optional: true, guidance: 'Apprenticeships, academies, conservatories, and oral transmission lineages.' },
  { key: 'contemporary-developments', sectionNumber: '13', title: 'Contemporary Developments', optional: true, guidance: 'Modern adaptations, interdisciplinary intersections, and preservation efforts.' },
  { key: 'glossary', sectionNumber: '14', title: 'Glossary and Terminology', optional: true, guidance: 'Authoritative definitions of domain-specific and indigenous terms.' },
  { key: 'related-articles', sectionNumber: '15', title: 'Related Knowledge and Cross-References', optional: true, guidance: 'Curated links to related disciplines, art forms, periods, and countries.' },
  { key: 'references-bibliography', sectionNumber: '16', title: 'References and Bibliography', optional: false, guidance: 'Verified primary sources, scholarly books, journals, and archival records.' },
];

export interface CmsContributor {
  id: string;
  name: string;
  email: string;
  role: CmsRole;
  assignedVolumeIds: string[];
  specialization: string;
  affiliation: string;
  status: 'active' | 'suspended';
  canPublish: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

export interface CmsVolumeOverride {
  id: string;
  order: number;
  romanNumeral: string;
  title: string;
  slug: string;
  family: 'visual-spatial' | 'performing-literary' | 'craft-culture' | 'media-emerging';
  description: string;
  academicIntroduction: string;
  scopeNote: string;
  coverImageUrl?: string;
  coverMediaId?: string;
  assignedEditorIds: string[];
  visibility: 'public' | 'editorial_only' | 'hidden';
  archived: boolean;
  isCustom?: boolean;
  updatedAt: string;
  updatedBy: string;
}

export type CmsClassificationStatus = 'active' | 'obsolete' | 'disputed' | 'merged';

export interface CmsDisciplineOverride {
  id: string;
  code: string;
  slug: string;
  title: string;
  level: 'L2' | 'L3' | 'L4' | 'L5' | 'L6';
  entityKind: 'discipline' | 'art-form' | 'style-tradition' | 'movement' | 'technique' | 'professional-role';
  parentId: string | null;
  primaryVolumeId: string;
  relatedVolumeIds: string[];
  introduction: string;
  scopeDefinition: string;
  alternativeNames: Array<{ term: string; kind: 'alternative-name' | 'translation' | 'historical-term'; language?: string }>;
  traditions: string[];
  status: CmsClassificationStatus;
  mergedIntoId?: string;
  disputeOrObsoleteNote?: string;
  researchStatus: 'Taxonomy Indexed — Academic Research Pending' | 'In Editorial Review' | 'Published Reference';
  isCustom?: boolean;
  updatedAt: string;
  updatedBy: string;
}

export type CountryArtAssociationType =
  | 'country_of_origin'
  | 'historical_practice'
  | 'current_practice'
  | 'diaspora_practice'
  | 'multinational_tradition';

export const COUNTRY_ASSOCIATION_TYPE_LABELS: Record<CountryArtAssociationType, string> = {
  country_of_origin: 'Country of Origin',
  historical_practice: 'Country of Historical Practice',
  current_practice: 'Country of Current Practice',
  diaspora_practice: 'Diaspora Practice',
  multinational_tradition: 'Multinational Cultural Tradition',
};

export interface CmsCountryArtAssociation {
  id: string;
  countryId: string;
  disciplineOrArtFormId: string;
  disciplineOrArtFormTitle: string;
  associationType: CountryArtAssociationType;
  culturalCommunity: string;
  regionalVariation: string;
  historicalBoundaryNote: string;
  heritageRecognition?: string;
  officialReferenceUrl?: string;
  referenceId?: string;
  verificationStatus: 'pending' | 'verified' | 'disputed';
  updatedAt: string;
  updatedBy: string;
}

export interface CmsCountryMetadataOverride {
  countryId: string;
  geographicDescription?: string;
  capital?: string;
  languages?: string[];
  culturalRegions: string[];
  culturalCommunities: string[];
  heritageRecognitions: string[];
  researchStatus: 'pending' | 'in_progress' | 'under_review' | 'verified';
  editorialNote?: string;
  associations: CmsCountryArtAssociation[];
  updatedAt: string;
  updatedBy: string;
}

export interface CmsArticleTable {
  id: string;
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface CmsArticleSection {
  key: string;
  sectionNumber: string;
  title: string;
  enabled: boolean;
  order: number;
  body: string;
  tables: CmsArticleTable[];
  mediaIds: string[];
  citationIds: string[];
  footnotes: Array<{ id: string; text: string }>;
  lastEditedById?: string;
  lastEditedByName?: string;
  contributorCredits?: string[];
}

export interface CmsArticleComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: CmsRole;
  category: 'academic' | 'cultural' | 'editorial' | 'correction_request' | 'sensitive_knowledge_flag';
  sectionKey?: string;
  message: string;
  resolved: boolean;
  createdAt: string;
}

export interface CmsApprovalRecord {
  id: string;
  stage: 'academic_review' | 'cultural_review' | 'editorial_review' | 'publication';
  decision: 'approved' | 'revision_requested' | 'rejected';
  actorId: string;
  actorName: string;
  actorRole: CmsRole;
  notes: string;
  timestamp: string;
}

export interface CmsArticleVersionSnapshot {
  versionNumber: string;
  savedAt: string;
  savedById: string;
  savedByName: string;
  savedByRole: CmsRole;
  stageAtSave: CmsWorkflowStage;
  changeSummary: string;
  title: string;
  subtitle: string;
  abstractText: string;
  sections: CmsArticleSection[];
  referenceIds: string[];
  authorAttributions?: string[];
}

export interface CmsArticleCollaborator {
  contributorId: string;
  aoUserId?: string;
  name: string;
  role: 'lead_author' | 'co_author' | 'research_collaborator' | 'section_contributor';
  assignedSectionKeys: string[];
  status: 'invited' | 'accepted' | 'declined';
  acknowledged: boolean;
  acknowledgedAt?: string;
  invitedAt: string;
  invitedByName: string;
  respondedAt?: string;
}

export interface CmsArticleRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  alternativeNames: string[];
  articleType: CmsArticleType;
  volumeId: string;
  parentDisciplineId: string;
  subDisciplineId?: string;
  associatedArtFormIds: string[];
  countryIds: string[];
  culturalTraditions: string[];
  keywords: string[];
  requiresCulturalReview: boolean;
  culturalSensitivityFlag?: string;
  workflowStage: CmsWorkflowStage;
  authorIds: string[];
  collaborators?: CmsArticleCollaborator[];
  assignedReviewerIds: string[];
  assignedCulturalConsultantIds: string[];
  reviewDeadline?: string;
  sections: CmsArticleSection[];
  referenceIds: string[];
  mediaIds: string[];
  comments: CmsArticleComment[];
  approvals: CmsApprovalRecord[];
  versionNumber: string;
  versionHistory: CmsArticleVersionSnapshot[];
  originalPublishedAt?: string;
  lastReviewedAt?: string;
  nextPeriodicReviewAt?: string;
  archivedAt?: string;
  communityKnowledge?: CmsCommunityKnowledgeMetadata;
  seoOverride?: Partial<CmsSeoOverride>;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export type CmsReferenceSourceType =
  | 'book'
  | 'academic_journal'
  | 'research_paper'
  | 'thesis_dissertation'
  | 'historical_manuscript'
  | 'museum_catalogue'
  | 'government_publication'
  | 'unesco_record'
  | 'institutional_website'
  | 'interview_oral_history'
  | 'primary_archival_material';

export const CMS_REFERENCE_TYPE_LABELS: Record<CmsReferenceSourceType, string> = {
  book: 'Book',
  academic_journal: 'Academic Journal',
  research_paper: 'Research Paper',
  thesis_dissertation: 'Thesis / Dissertation',
  historical_manuscript: 'Historical Manuscript',
  museum_catalogue: 'Museum Catalogue',
  government_publication: 'Government Publication',
  unesco_record: 'UNESCO Record',
  institutional_website: 'Institutional Website',
  interview_oral_history: 'Interview / Oral History',
  primary_archival_material: 'Primary Archival Material',
};

export type CmsSourceCategory =
  | 'international_organisation'
  | 'academic_source'
  | 'national_regional_source'
  | 'primary_source';

export const CMS_SOURCE_CATEGORY_LABELS: Record<CmsSourceCategory, string> = {
  international_organisation: 'International Organisation (UNESCO, ICOM, ICCROM, WIPO)',
  academic_source: 'Academic Source (Peer-Reviewed, University, Dissertation)',
  national_regional_source: 'National & Regional Institution (Ministry, Museum, Archive)',
  primary_source: 'Primary Source (Manuscript, Interview, Oral History, Catalogue)',
};

export type CmsSourceReliability =
  | 'primary_authoritative'
  | 'peer_reviewed_scholarly'
  | 'institutional_official'
  | 'secondary_contextual'
  | 'requires_corroboration';

export const CMS_SOURCE_RELIABILITY_LABELS: Record<CmsSourceReliability, string> = {
  primary_authoritative: 'Primary Authoritative Record',
  peer_reviewed_scholarly: 'Peer-Reviewed Scholarly Source',
  institutional_official: 'Official Institutional / Heritage Registry',
  secondary_contextual: 'Secondary Contextual Reference',
  requires_corroboration: 'Requires Further Corroboration',
};

export interface CmsReferenceRecord {
  id: string;
  authorOrOrganization: string;
  publicationTitle: string;
  sourceType: CmsReferenceSourceType;
  sourceCategory?: CmsSourceCategory;
  sourceSubCategory?: string;
  publisherOrJournal: string;
  publicationYear: string;
  identifier: string; // ISBN, DOI, or archival ID
  url?: string;
  accessDate?: string;
  articleIds: string[];
  researchRecordIds?: string[];
  reliabilityAssessment?: CmsSourceReliability;
  claimNotes?: string;
  verificationStatus: 'unverified' | 'verified' | 'flagged';
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export type CmsAssignmentStatus =
  | 'available'
  | 'invited'
  | 'accepted'
  | 'in_progress'
  | 'submitted'
  | 'under_review'
  | 'revision_required'
  | 'approved'
  | 'published'
  | 'closed'
  | 'planned'
  | 'in_review'
  | 'completed'
  | 'reassigned';

export const CMS_ASSIGNMENT_STATUS_LABELS: Record<CmsAssignmentStatus, string> = {
  available: 'Available (Open Opportunity)',
  invited: 'Invited',
  accepted: 'Accepted',
  in_progress: 'In Progress',
  submitted: 'Submitted',
  under_review: 'Under Review',
  revision_required: 'Revision Required',
  approved: 'Approved',
  published: 'Published',
  closed: 'Closed',
  planned: 'Planned',
  in_review: 'In Review',
  completed: 'Completed',
  reassigned: 'Reassigned',
};

export interface CmsResearchAssignment {
  id: string;
  title: string;
  scopeDescription: string;
  volumeId?: string;
  disciplineId?: string;
  countryId?: string;
  regionScope?: string;
  researchRecordId?: string;
  articleId?: string;
  articleTypeTarget?: CmsArticleType;
  priority?: 'high' | 'medium' | 'low';
  assignedResearcherId: string;
  assignedReviewerId?: string;
  assignedByEditorId: string;
  isOpenOpportunity?: boolean;
  eligibleCategories?: CmsContributorCategory[];
  invitedContributorIds?: string[];
  linkedSubmissionId?: string;
  deliverables: string[];
  referenceIds?: string[];
  guidelines: string;
  targetDate: string;
  status: CmsAssignmentStatus;
  progressNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CmsKnowledgeRelationship {
  id: string;
  sourceId: string;
  sourceType: string;
  targetId: string;
  targetType: string;
  relationshipType: string;
  directional: boolean;
  description: string;
  sourceReferenceId?: string;
  sourceReferenceNote?: string;
  verificationStatus: 'verified' | 'pending-verification' | 'suggested';
  editorialApprovalStatus: 'approved' | 'pending-review' | 'rejected';
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export type CmsMediaCategory =
  | 'artwork_image'
  | 'historical_photograph'
  | 'artist_portrait'
  | 'cultural_performance'
  | 'instrument'
  | 'materials_tools'
  | 'historical_document'
  | 'illustration'
  | 'diagram';

export const CMS_MEDIA_CATEGORY_LABELS: Record<CmsMediaCategory, string> = {
  artwork_image: 'Artwork Image',
  historical_photograph: 'Historical Photograph',
  artist_portrait: 'Artist Portrait',
  cultural_performance: 'Cultural Performance',
  instrument: 'Instrument',
  materials_tools: 'Materials & Tools',
  historical_document: 'Historical Document',
  illustration: 'Illustration',
  diagram: 'Diagram',
};

export type CmsMediaPermissionStatus =
  | 'cleared_public_domain'
  | 'cleared_cc_licence'
  | 'cleared_written_permission'
  | 'pending_clearance'
  | 'restricted_internal_only';

export const CMS_MEDIA_PERMISSION_LABELS: Record<CmsMediaPermissionStatus, string> = {
  cleared_public_domain: 'Cleared — Public Domain',
  cleared_cc_licence: 'Cleared — Creative Commons',
  cleared_written_permission: 'Cleared — Written Permission',
  pending_clearance: 'Pending Rights Clearance (Non-Public)',
  restricted_internal_only: 'Restricted — Editorial Use Only',
};

export interface CmsMediaAsset {
  id: string;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  url: string;
  category: CmsMediaCategory;
  caption: string;
  creatorOrPhotographer: string;
  copyrightOwner: string;
  licenceType: string;
  sourceUrl?: string;
  permissionStatus: CmsMediaPermissionStatus;
  associatedArticleIds: string[];
  altText: string;
  uploadedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CmsSearchSynonym {
  id: string;
  canonicalTerm: string;
  synonyms: string[];
  targetRecordId?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface CmsSearchIndexConfig {
  lastRebuiltAt: string;
  lastRebuiltBy: string;
  excludedRecordIds: string[];
  synonyms: CmsSearchSynonym[];
  indexedPublicArticleCount: number;
  indexedVolumeCount: number;
  indexedDisciplineCount: number;
  indexedCountryCount: number;
  diagnostics: Array<{
    severity: 'warning' | 'error';
    code: string;
    recordId: string;
    message: string;
  }>;
}

export interface CmsPublishingPolicies {
  requireAcademicReviewBeforePublish: boolean;
  requireCulturalReviewWhenFlagged: boolean;
  requireEditorInChiefApproval: boolean;
  blockPublishWithUnverifiedCitations: boolean;
  blockPublishWithUnclearedMedia: boolean;
  periodicReviewCycleMonths: number;
  autoReindexOnPublish: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface CmsAuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: CmsRole;
  action: string;
  entityType:
    | 'auth'
    | 'volume'
    | 'discipline'
    | 'country'
    | 'article'
    | 'reference'
    | 'assignment'
    | 'relationship'
    | 'search_index'
    | 'media'
    | 'contributor'
    | 'contributor_profile'
    | 'verification'
    | 'submission'
    | 'peer_review'
    | 'institution'
    | 'community_permission'
    | 'recognition'
    | 'authorship_dispute'
    | 'settings'
    | 'research_record'
    | 'research_batch'
    | 'research_programme'
    | 'seo';
  entityId: string;
  summary: string;
}

// =========================================================================
// GLOBAL ACADEMIC RESEARCH & CONTENT POPULATION SYSTEM TYPES
// =========================================================================

export type CmsInventoryCategory =
  | 'major_discipline'
  | 'sub_discipline'
  | 'individual_art_form'
  | 'style_movement'
  | 'technique_methodology'
  | 'material_instrument_tool'
  | 'historical_period'
  | 'country_tradition'
  | 'regional_indigenous_practice'
  | 'practitioner'
  | 'professional_specialisation'
  | 'related_academic_subject';

export const CMS_INVENTORY_CATEGORY_LABELS: Record<CmsInventoryCategory, { code: string; label: string }> = {
  major_discipline: { code: 'A', label: 'Major Disciplines' },
  sub_discipline: { code: 'B', label: 'Sub-disciplines' },
  individual_art_form: { code: 'C', label: 'Individual Art Forms' },
  style_movement: { code: 'D', label: 'Styles & Movements' },
  technique_methodology: { code: 'E', label: 'Techniques & Methodologies' },
  material_instrument_tool: { code: 'F', label: 'Materials, Instruments & Tools' },
  historical_period: { code: 'G', label: 'Historical Periods & Developments' },
  country_tradition: { code: 'H', label: 'Country-Specific Traditions' },
  regional_indigenous_practice: { code: 'I', label: 'Regional & Indigenous Practices' },
  practitioner: { code: 'J', label: 'Historical & Contemporary Practitioners' },
  professional_specialisation: { code: 'K', label: 'Professional Specialisations' },
  related_academic_subject: { code: 'L', label: 'Related Academic Subjects' },
};

export type CmsResearchStatus =
  | 'not_started'
  | 'research_planned'
  | 'sources_collection'
  | 'research_in_progress'
  | 'dossier_completed'
  | 'article_drafting'
  | 'academic_review'
  | 'cultural_review'
  | 'editorial_review'
  | 'approved'
  | 'published'
  | 'periodic_review_required';

export const CMS_RESEARCH_STATUS_META: Array<{
  status: CmsResearchStatus;
  order: number;
  label: string;
  shortLabel: string;
}> = [
  { status: 'not_started', order: 1, label: 'Not Started', shortLabel: 'Not Started' },
  { status: 'research_planned', order: 2, label: 'Research Planned', shortLabel: 'Planned' },
  { status: 'sources_collection', order: 3, label: 'Sources Collection', shortLabel: 'Sources' },
  { status: 'research_in_progress', order: 4, label: 'Research in Progress', shortLabel: 'Researching' },
  { status: 'dossier_completed', order: 5, label: 'Research Dossier Completed', shortLabel: 'Dossier Ready' },
  { status: 'article_drafting', order: 6, label: 'Article Drafting', shortLabel: 'Drafting' },
  { status: 'academic_review', order: 7, label: 'Academic Review', shortLabel: 'Academic Review' },
  { status: 'cultural_review', order: 8, label: 'Cultural Review', shortLabel: 'Cultural Review' },
  { status: 'editorial_review', order: 9, label: 'Editorial Review', shortLabel: 'Editorial Review' },
  { status: 'approved', order: 10, label: 'Approved', shortLabel: 'Approved' },
  { status: 'published', order: 11, label: 'Published', shortLabel: 'Published' },
  { status: 'periodic_review_required', order: 12, label: 'Periodic Review Required', shortLabel: 'Periodic Review' },
];

export const CMS_ARTICLE_DEPTH_TARGETS: Record<string, { label: string; wordRange: string }> = {
  'major-discipline': { label: 'Major Disciplines', wordRange: '3,000–5,000 words' },
  'individual-art-form': { label: 'Individual Art Forms', wordRange: '1,500–3,000 words' },
  'sub-discipline': { label: 'Sub-disciplines', wordRange: '1,000–2,000 words' },
  'technique-methodology': { label: 'Techniques', wordRange: '800–1,500 words' },
  'historical-movement': { label: 'Historical Movements', wordRange: '1,500–3,000 words' },
  'artist-biography': { label: 'Artist Biographies', wordRange: '1,000–2,000 words' },
  'country-survey': { label: 'Country Art Surveys', wordRange: '3,000–6,000 words' },
};

export interface CmsResearchCountryLink {
  id: string;
  countryId: string;
  associationType: CountryArtAssociationType;
  culturalCommunity: string;
  traditionNote: string;
  verified: boolean;
}

export interface CmsResearchClaimEvidence {
  id: string;
  dossierSection: string;
  claimSummary: string;
  supportingReferenceIds: string[];
  scholarlyConsensus: 'established' | 'competing_interpretations' | 'requires_validation';
  competingInterpretationsNote: string;
}

export interface CmsResearchDossier {
  subjectAndScope: string;
  workingDefinition: string;
  historicalBackground: string;
  geographicCulturalContext: string;
  historicalTimeline: string;
  classificationAndVariations: string;
  importantTerminology: string;
  techniquesAndMethodologies: string;
  materialsAndInstruments: string;
  importantPractitioners: string;
  professionalApplications: string;
  contemporaryDevelopments: string;
  unresolvedResearchQuestions: string;
  supportingReferenceIds: string[];
  expertCulturalValidationAreas: string;
  claimEvidence: CmsResearchClaimEvidence[];
  completedAt?: string;
  completedBy?: string;
}

export interface CmsResearchVerification {
  source: {
    sourcesCollected: boolean;
    primarySourcesIdentified: boolean;
    academicSourcesChecked: boolean;
    referencesVerified: boolean;
  };
  historical: {
    originClaimsVerified: boolean;
    datesChecked: boolean;
    attributionsReviewed: boolean;
    conflictingInterpretationsDocumented: boolean;
  };
  cultural: {
    communityTerminologyChecked: boolean;
    culturalContextReviewed: boolean;
    sensitiveKnowledgeIdentified: boolean;
    communityValidationCompleted: boolean;
  };
  editorial: {
    articleStructureChecked: boolean;
    technicalAccuracyReviewed: boolean;
    citationsCompleted: boolean;
    languageReviewed: boolean;
  };
}

export interface CmsResearchQualityAssessment {
  historicalAccuracy: number; // 0-100 (weight 20%)
  academicSourceQuality: number; // 0-100 (weight 20%)
  technicalCompleteness: number; // 0-100 (weight 15%)
  geographicCulturalCoverage: number; // 0-100 (weight 15%)
  culturalSensitivity: number; // 0-100 (weight 10%)
  classificationAccuracy: number; // 0-100 (weight 10%)
  editorialQuality: number; // 0-100 (weight 10%)
  weightedScore: number; // 0-100
  criticalFailures: {
    sourceIntegrityFailure: boolean;
    historicalAccuracyFailure: boolean;
    attributionFailure: boolean;
    culturalPermissionFailure: boolean;
  };
  reviewerNotes: string;
  assessedAt?: string;
  assessedBy?: string;
}

export function computeResearchQualityScore(
  q: Pick<
    CmsResearchQualityAssessment,
    | 'historicalAccuracy'
    | 'academicSourceQuality'
    | 'technicalCompleteness'
    | 'geographicCulturalCoverage'
    | 'culturalSensitivity'
    | 'classificationAccuracy'
    | 'editorialQuality'
  >
): number {
  const clamp = (n: number) => Math.max(0, Math.min(100, Number.isFinite(n) ? n : 0));
  const raw =
    clamp(q.historicalAccuracy) * 0.2 +
    clamp(q.academicSourceQuality) * 0.2 +
    clamp(q.technicalCompleteness) * 0.15 +
    clamp(q.geographicCulturalCoverage) * 0.15 +
    clamp(q.culturalSensitivity) * 0.1 +
    clamp(q.classificationAccuracy) * 0.1 +
    clamp(q.editorialQuality) * 0.1;
  return Math.round(raw * 10) / 10;
}

export interface CmsResearchRecord {
  id: string;
  slug: string;
  title: string;
  category: CmsInventoryCategory;
  primaryVolumeId: string;
  volumeIds: string[];
  linkedDisciplineId?: string;
  linkedArticleId?: string;
  articleTypeTarget: CmsArticleType;
  status: CmsResearchStatus;
  isPilotTopic: boolean;
  requiresCulturalValidation: boolean;
  restrictedSacredKnowledge: boolean;
  aiAssistedOutlineUsed: boolean;
  assignedResearcherId?: string;
  assignedReviewerId?: string;
  assignedCulturalConsultantId?: string;
  inventoryBranches: {
    subDisciplines: string[];
    individualArtForms: string[];
    stylesAndMovements: string[];
    techniquesAndMethods: string[];
    materialsAndTools: string[];
    historicalPeriods: string[];
    regionalIndigenousPractices: string[];
    notablePractitioners: string[];
    professionalSpecialisations: string[];
    relatedAcademicSubjects: string[];
  };
  countryLinks: CmsResearchCountryLink[];
  referenceIds: string[];
  dossier: CmsResearchDossier;
  verification: CmsResearchVerification;
  qualityAssessment: CmsResearchQualityAssessment;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}

export interface CmsResearchVolumeProgramState {
  volumeId: string;
  order: number;
  romanNumeral: string;
  title: string;
  programStatus: 'active' | 'queued' | 'completed';
  leadEditorId?: string;
  activatedAt?: string;
  completedAt?: string;
  notes: string;
}

export interface CmsResearchBatchItemResult {
  recordId: string;
  title: string;
  status: 'queued' | 'completed' | 'skipped_duplicate' | 'error';
  mode: 'structured_scaffold' | 'ai_assisted_outline';
  message: string;
  processedAt?: string;
}

export interface CmsResearchBatchJob {
  id: string;
  name: string;
  volumeId: string;
  mode: 'structured_scaffold' | 'ai_assisted_outline';
  status: 'queued' | 'in_progress' | 'paused' | 'completed' | 'failed';
  recordIds: string[];
  currentIndex: number;
  results: CmsResearchBatchItemResult[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type CmsSeoPageType =
  | 'homepage'
  | 'volume'
  | 'discipline'
  | 'sub_discipline'
  | 'art_form'
  | 'style_tradition'
  | 'academic_article'
  | 'country_profile'
  | 'cultural_tradition'
  | 'artist_master_profile'
  | 'institution_art_school'
  | 'glossary';

export const CMS_SEO_PAGE_TYPE_LABELS: Record<CmsSeoPageType, string> = {
  homepage: 'Artopedia Homepage',
  volume: 'Volume Page',
  discipline: 'Discipline Page',
  sub_discipline: 'Sub-discipline Page',
  art_form: 'Art Form Page',
  style_tradition: 'Style & Tradition Page',
  academic_article: 'Academic Article Page',
  country_profile: 'Country Profile Page',
  cultural_tradition: 'Cultural Tradition Page',
  artist_master_profile: 'Artist & Master Profile',
  institution_art_school: 'Institution & Art School Page',
  glossary: 'Glossary Page',
};

export type CmsSeoIndexingStatus = 'index' | 'noindex';

export interface CmsSeoMetadataRecord {
  entityKey: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  contentType: CmsSeoPageType;
  authorOrResearcher: string;
  lastUpdatedDate: string;
  publicationDate: string;
  featuredImage: string;
  imageAltText: string;
  indexingStatus: CmsSeoIndexingStatus;
  robotsDirective: string;
  indexingReason: string;
  isOverridden: boolean;
}

export interface CmsSeoOverride {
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
  indexingStatusOverride?: 'auto' | CmsSeoIndexingStatus;
  updatedAt: string;
  updatedBy: string;
}

export interface CmsSeoAuditReport {
  generatedAt: string;
  indexableCounts: {
    corePages: number;
    volumes: number;
    disciplines: number;
    articles: number;
    countries: number;
    totalIndexable: number;
  };
  protectedNoindexCounts: {
    draftAndInReviewArticles: number;
    privateResearchRecords: number;
    editorialOnlyOrArchivedVolumes: number;
    obsoleteOrExcludedRecords: number;
    adminAndUtilityRoutes: number;
  };
  diagnostics: Array<{
    severity: 'warning' | 'error';
    code: string;
    entityKey: string;
    message: string;
  }>;
  sitemaps: Array<{
    path: string;
    label: string;
    urlCount: number;
  }>;
}

// =========================================================================
// PROMPT 13 – GLOBAL CONTRIBUTORS, RESEARCHERS & ACADEMIC COLLABORATION
// =========================================================================

export type CmsContributorCategory =
  | 'art_researcher'
  | 'art_historian'
  | 'academic_scholar'
  | 'university_faculty'
  | 'practising_artist'
  | 'traditional_folk_practitioner'
  | 'indigenous_community_contributor'
  | 'musicologist'
  | 'dance_theatre_scholar'
  | 'art_critic_writer'
  | 'museum_gallery_professional'
  | 'curator_archivist'
  | 'art_school_representative'
  | 'academic_editor'
  | 'cultural_consultant'
  | 'subject_matter_expert';

export const CMS_CONTRIBUTOR_CATEGORY_LABELS: Record<CmsContributorCategory, string> = {
  art_researcher: 'Art Researcher',
  art_historian: 'Art Historian',
  academic_scholar: 'Academic Scholar',
  university_faculty: 'University Professor / Lecturer',
  practising_artist: 'Practising Artist',
  traditional_folk_practitioner: 'Traditional & Folk Art Practitioner',
  indigenous_community_contributor: 'Indigenous & Community Knowledge Contributor',
  musicologist: 'Musicologist',
  dance_theatre_scholar: 'Dance & Theatre Scholar',
  art_critic_writer: 'Art Critic & Writer',
  museum_gallery_professional: 'Museum & Gallery Professional',
  curator_archivist: 'Curator & Archivist',
  art_school_representative: 'Art School Representative',
  academic_editor: 'Academic Editor',
  cultural_consultant: 'Cultural Consultant',
  subject_matter_expert: 'Subject Matter Expert',
};

export type CmsContributorVerificationCategory =
  | 'identity_verified'
  | 'affiliation_verified'
  | 'academic_verified'
  | 'expertise_reviewed'
  | 'community_contributor'
  | 'institutional_representative';

export const CMS_VERIFICATION_CATEGORY_LABELS: Record<
  CmsContributorVerificationCategory,
  { label: string; description: string }
> = {
  identity_verified: {
    label: 'Identity Verified',
    description: 'Contributor identity verified against official identification or ArtistOcean record.',
  },
  affiliation_verified: {
    label: 'Professional Affiliation Verified',
    description: 'Verified professional role at a museum, conservatory, studio, or cultural organisation.',
  },
  academic_verified: {
    label: 'Academic Qualification Verified',
    description: 'Submitted university degree or academic faculty credentials independently verified.',
  },
  expertise_reviewed: {
    label: 'Subject Expertise Reviewed',
    description: 'Scholarly track record, research portfolio, or mastery reviewed by Artopedia editorial board.',
  },
  community_contributor: {
    label: 'Community Knowledge Contributor',
    description: 'Recognised tradition-bearer or community knowledge contributor validated without requiring formal degrees.',
  },
  institutional_representative: {
    label: 'Institutional Representative',
    description: 'Authorised liaison for a verified university, art school, museum, or heritage archive.',
  },
};

export type CmsContributionType =
  | 'new_discipline'
  | 'new_sub_discipline'
  | 'new_art_form'
  | 'historical_research'
  | 'country_research'
  | 'regional_tradition'
  | 'artist_biography'
  | 'technique_methodology'
  | 'materials_instruments'
  | 'glossary_entry'
  | 'academic_article'
  | 'bibliography_source'
  | 'content_correction'
  | 'article_addition';

export const CMS_CONTRIBUTION_TYPE_LABELS: Record<CmsContributionType, string> = {
  new_discipline: 'New Discipline Proposal',
  new_sub_discipline: 'New Sub-discipline Proposal',
  new_art_form: 'New Art Form Proposal',
  historical_research: 'Historical Research',
  country_research: 'Country-Specific Art Research',
  regional_tradition: 'Regional Cultural Tradition Research',
  artist_biography: 'Artist or Master Biography',
  technique_methodology: 'Technique or Methodology Research',
  materials_instruments: 'Materials & Instruments Research',
  glossary_entry: 'Glossary Entry',
  academic_article: 'Academic Article',
  bibliography_source: 'Bibliography or Source Submission',
  content_correction: 'Correction to Existing Content',
  article_addition: 'Additional Information for Existing Article',
};

export type CmsCommunityAccessLevel =
  | 'public'
  | 'public_with_attribution'
  | 'restricted'
  | 'community_consultation_required'
  | 'not_suitable_for_publication';

export const CMS_COMMUNITY_ACCESS_LABELS: Record<CmsCommunityAccessLevel, string> = {
  public: 'Public',
  public_with_attribution: 'Public with Community Attribution',
  restricted: 'Restricted Access (Non-Public)',
  community_consultation_required: 'Community Consultation Required Prior to Publication',
  not_suitable_for_publication: 'Not Suitable for Public Publication (Sacred / Restricted)',
};

export interface CmsCommunityKnowledgeMetadata {
  isCommunityKnowledge: boolean;
  communityAttribution: string;
  traditionalKnowledgeOwnership: string;
  oralHistoryOrInterviewNotes: string;
  communityApprovedTerminology: string[];
  regionalLanguageNames: string[];
  culturalContextAndProvenance: string;
  permissionAndConsentRecord: string;
  accessRestriction: CmsCommunityAccessLevel;
  communityReviewStatus: 'pending' | 'approved' | 'restricted';
  reviewedByConsultantId?: string;
  reviewedByConsultantName?: string;
  reviewedAt?: string;
}

export interface CmsContributorProfile {
  id: string; // canonical contributor ID e.g. AO-CON-...
  slug: string;
  aoUserId: string; // strictly unique 1:1 link with ArtistOcean UserAccount.id
  aoProfileId?: string;
  cmsContributorId?: string;
  fullName: string;
  profilePhoto: string;
  professionalDesignation: string;
  biography: string;
  country: string;
  region: string;
  categories: CmsContributorCategory[];
  expertiseAreas: string[];
  disciplineIds: string[];
  academicQualifications: string; // self-declared unless academic_verified is approved
  professionalExperience: string;
  institutionOrOrganisation: string;
  institutionId?: string;
  researchInterests: string;
  publicationsAndResearch: string[];
  portfolioOrWebsite: string;
  orcidId: string;
  preferredLanguages: string[];
  privateEmail?: string; // NEVER exposed in public endpoints
  roles: CmsRole[]; // strictly server-assigned by Super Admin / Editor-in-Chief
  assignedVolumeIds: string[];
  approvedVerifications: CmsContributorVerificationCategory[];
  accountStatus: 'active' | 'pending_review' | 'suspended';
  suspensionReason?: string;
  publicVisibility: 'public' | 'private';
  showContributionHistoryPublicly: boolean;
  createdAt: string;
  updatedAt: string;
  lastActiveAt: string;
}

export interface CmsPrivateVerificationDocument {
  id: string;
  ownerContributorId: string;
  ownerAoUserId: string;
  fileName: string;
  storedFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  uploadedAt: string;
}

export interface CmsContributorVerificationRequest {
  id: string;
  contributorId: string;
  aoUserId: string;
  contributorName: string;
  category: CmsContributorVerificationCategory;
  credentialSummary: string;
  institutionOrCommunityRef: string;
  supportingUrl?: string;
  communityEndorsementNote?: string;
  documentIds: string[]; // stored privately; only visible to owner and authorised admins
  status: 'pending' | 'approved' | 'rejected';
  reviewerNote?: string;
  reviewedByName?: string;
  submittedAt: string;
  reviewedAt?: string;
}

export interface CmsContributionSubmission {
  id: string;
  title: string;
  contributionType: CmsContributionType;
  volumeId: string;
  disciplineId?: string;
  linkedCanonicalId?: string; // links to existing discipline, article, or research record to avoid duplication
  linkedCanonicalLabel?: string;
  countryIds: string[];
  regionScope: string;
  description: string;
  researchScope: string;
  supportingReferencesText: string;
  sourceLinks: string[];
  supportingDocIds: string[];
  contributorId: string;
  contributorAoUserId: string;
  contributorName: string;
  communityKnowledge?: CmsCommunityKnowledgeMetadata;
  editorialStatus:
    | 'submitted'
    | 'under_review'
    | 'revision_required'
    | 'approved'
    | 'published'
    | 'rejected';
  editorialNote?: string;
  linkedArticleId?: string;
  linkedResearchRecordId?: string;
  reviewedByName?: string;
  submittedAt: string;
  updatedAt: string;
}

export type CmsPeerReviewCriterionKey =
  | 'historicalAccuracy'
  | 'researchDepth'
  | 'sourceCredibility'
  | 'technicalAccuracy'
  | 'classificationAccuracy'
  | 'geographicCulturalRepresentation'
  | 'terminology'
  | 'culturalSensitivity'
  | 'writingQuality'
  | 'completenessOfReferences';

export const CMS_PEER_REVIEW_CRITERIA: Array<{
  key: CmsPeerReviewCriterionKey;
  label: string;
}> = [
  { key: 'historicalAccuracy', label: '1. Historical Accuracy' },
  { key: 'researchDepth', label: '2. Research Depth' },
  { key: 'sourceCredibility', label: '3. Source Credibility' },
  { key: 'technicalAccuracy', label: '4. Technical Accuracy' },
  { key: 'classificationAccuracy', label: '5. Classification Accuracy' },
  { key: 'geographicCulturalRepresentation', label: '6. Geographic & Cultural Representation' },
  { key: 'terminology', label: '7. Terminology' },
  { key: 'culturalSensitivity', label: '8. Cultural Sensitivity' },
  { key: 'writingQuality', label: '9. Writing Quality' },
  { key: 'completenessOfReferences', label: '10. Completeness of References' },
];

export type CmsPeerReviewOutcome =
  | 'accept'
  | 'accept_minor_revisions'
  | 'major_revisions_required'
  | 'reject'
  | 'refer_to_cultural_consultant';

export const CMS_PEER_REVIEW_OUTCOME_LABELS: Record<CmsPeerReviewOutcome, string> = {
  accept: 'Accept',
  accept_minor_revisions: 'Accept with Minor Revisions',
  major_revisions_required: 'Major Revisions Required',
  reject: 'Reject with Explanation',
  refer_to_cultural_consultant: 'Refer to Specialist or Cultural Consultant',
};

export interface CmsPeerReviewRecord {
  id: string;
  targetType: 'article' | 'submission' | 'research_record';
  targetId: string;
  targetTitle: string;
  authorAoUserIds: string[];
  reviewerContributorId: string;
  reviewerAoUserId: string;
  reviewerName: string;
  isAnonymousPeerReview: boolean;
  scores: Record<CmsPeerReviewCriterionKey, number>; // 1-5 scale
  outcome: CmsPeerReviewOutcome;
  confidentialReviewerComments: string; // strictly stripped from authors and public routes
  publicEditorialNotes: string; // shared with authors & editorial history
  createdAt: string;
}

export type CmsInstitutionType =
  | 'university'
  | 'art_school'
  | 'museum'
  | 'gallery'
  | 'research_centre'
  | 'cultural_organisation'
  | 'archive';

export interface CmsInstitutionPartnershipProposal {
  id: string;
  title: string;
  scope: string;
  relevantVolumeIds: string[];
  proposedByContributorId: string;
  proposedByName: string;
  status: 'proposed' | 'under_review' | 'active' | 'declined';
  createdAt: string;
}

export interface CmsInstitutionRecord {
  id: string;
  name: string;
  institutionType: CmsInstitutionType;
  country: string;
  cityRegion: string;
  website: string;
  description: string;
  researchAreas: string[];
  relevantVolumeIds: string[];
  representativeContributorIds: string[];
  representativeName: string;
  submittedByAoUserId: string;
  verificationStatus: 'pending' | 'verified' | 'rejected' | 'suspended';
  verificationNote?: string;
  verifiedByName?: string;
  partnershipProposals: CmsInstitutionPartnershipProposal[];
  createdAt: string;
  updatedAt: string;
}

export type CmsRecognitionCategory =
  | 'research_contributor'
  | 'published_author'
  | 'academic_reviewer'
  | 'volume_contributor'
  | 'cultural_knowledge_contributor'
  | 'institutional_research_partner'
  | 'editorial_contributor';

export const CMS_RECOGNITION_LABELS: Record<CmsRecognitionCategory, string> = {
  research_contributor: 'Research Contributor',
  published_author: 'Published Author',
  academic_reviewer: 'Academic Reviewer',
  volume_contributor: 'Volume Contributor',
  cultural_knowledge_contributor: 'Cultural Knowledge Contributor',
  institutional_research_partner: 'Institutional Research Partner',
  editorial_contributor: 'Editorial Contributor',
};

export interface CmsContributorRecognitionRecord {
  id: string;
  contributorId: string;
  contributorName: string;
  category: CmsRecognitionCategory;
  citationTitle: string;
  linkedRecordId?: string;
  verifiedByEditorName: string;
  awardedAt: string;
  isPublic: boolean;
}

export interface CmsContributorNotification {
  id: string;
  recipientAoUserId: string;
  recipientContributorId?: string;
  eventType:
    | 'research_invitation'
    | 'assignment_accepted'
    | 'submission_received'
    | 'review_initiated'
    | 'reviewer_feedback'
    | 'revision_requested'
    | 'article_approved'
    | 'article_published'
    | 'collaboration_invitation'
    | 'collaboration_response'
    | 'verification_update'
    | 'institution_update'
    | 'recognition_awarded';
  title: string;
  message: string;
  targetPath?: string;
  isRead: boolean;
  createdAt: string;
}

export interface CmsAuthorshipDisputeRecord {
  id: string;
  articleId: string;
  articleTitle: string;
  raisedByContributorId: string;
  raisedByName: string;
  summary: string;
  status: 'open' | 'investigating' | 'resolved';
  resolutionNote?: string;
  resolvedByName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicContributorSummary {
  id: string;
  slug: string;
  fullName: string;
  profilePhoto: string;
  professionalDesignation: string;
  biography: string;
  country: string;
  region: string;
  categories: CmsContributorCategory[];
  expertiseAreas: string[];
  disciplineIds: string[];
  academicQualifications: string;
  professionalExperience: string;
  institutionOrOrganisation: string;
  verifiedInstitution?: {
    id: string;
    name: string;
    institutionType: CmsInstitutionType;
    website: string;
  };
  researchInterests: string;
  publicationsAndResearch: string[];
  portfolioOrWebsite: string;
  orcidId: string;
  preferredLanguages: string[];
  approvedVerifications: CmsContributorVerificationCategory[];
  showContributionHistoryPublicly: boolean;
  publishedArticles: Array<{
    id: string;
    slug: string;
    title: string;
    volumeId: string;
    articleType: CmsArticleType;
    publishedAt: string;
    roleLabel: string;
  }>;
  recognitions: CmsContributorRecognitionRecord[];
  approvedSubmissionsCount: number;
}

export interface ContributorDashboardPayload {
  profile: CmsContributorProfile | null;
  needsActivation: boolean;
  counts: {
    totalContributions: number;
    publishedArticles: number;
    articlesUnderReview: number;
    researchAssignments: number;
    pendingRevisions: number;
    reviewRequests: number;
  };
  assignments: CmsResearchAssignment[];
  openOpportunities: CmsResearchAssignment[];
  researchRecords: CmsResearchRecord[];
  submissions: CmsContributionSubmission[];
  myArticles: CmsArticleRecord[];
  collaborationInvitations: Array<{
    articleId: string;
    articleTitle: string;
    articleSlug: string;
    volumeId: string;
    collaboration: CmsArticleCollaborator;
  }>;
  peerReviewsReceived: Array<
    Omit<CmsPeerReviewRecord, 'confidentialReviewerComments'> & {
      reviewerName: string;
    }
  >;
  peerReviewsAuthored: CmsPeerReviewRecord[];
  reviewQueue: Array<{
    targetType: 'article' | 'submission';
    id: string;
    title: string;
    volumeId: string;
    status: string;
    updatedAt: string;
    authorAoUserIds: string[];
  }>;
  verifications: CmsContributorVerificationRequest[];
  verificationDocs: Array<Omit<CmsPrivateVerificationDocument, 'storedFileName'>>;
  institutions: CmsInstitutionRecord[];
  recognitions: CmsContributorRecognitionRecord[];
  notifications: CmsContributorNotification[];
  auditActivity: CmsAuditLogEntry[];
}

export interface CmsBootstrapPayload {
  currentUser: CmsContributor;
  permissions: CmsPermission[];
  volumes: CmsVolumeOverride[];
  disciplines: CmsDisciplineOverride[];
  countryOverrides: Record<string, CmsCountryMetadataOverride>;
  articles: CmsArticleRecord[];
  references: CmsReferenceRecord[];
  assignments: CmsResearchAssignment[];
  relationships: CmsKnowledgeRelationship[];
  media: CmsMediaAsset[];
  searchIndex: CmsSearchIndexConfig;
  contributors: CmsContributor[];
  contributorProfiles: CmsContributorProfile[];
  verificationRequests: CmsContributorVerificationRequest[];
  verificationDocs: Array<Omit<CmsPrivateVerificationDocument, 'storedFileName'>>;
  contributionSubmissions: CmsContributionSubmission[];
  peerReviews: CmsPeerReviewRecord[];
  institutions: CmsInstitutionRecord[];
  recognitions: CmsContributorRecognitionRecord[];
  authorshipDisputes: CmsAuthorshipDisputeRecord[];
  policies: CmsPublishingPolicies;
  auditLogs: CmsAuditLogEntry[];
  researchProgramVolumes: CmsResearchVolumeProgramState[];
  researchRecords: CmsResearchRecord[];
  researchBatches: CmsResearchBatchJob[];
  seoOverrides: CmsSeoOverride[];
  externalResearchStatus: {
    geminiConfigured: boolean;
    externalCataloguesNote: string;
  };
  storageInfo: {
    engine: string;
    storePath: string;
    mediaDir: string;
    note: string;
  };
}
