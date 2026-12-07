import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_ARTICLE_DEPTH_TARGETS,
  CMS_ROLE_PERMISSIONS,
  computeResearchQualityScore,
  roleHasPermission,
  type CmsAiAssistMode,
  type CmsApprovalRecord,
  type CmsArticleComment,
  type CmsArticlePlan,
  type CmsArticlePlanOutlineItem,
  type CmsArticleRecord,
  type CmsArticleSection,
  type CmsArticleType,
  type CmsArticleVersionSnapshot,
  type CmsAssignmentStatus,
  type CmsAuditLogEntry,
  type CmsAuthorshipDisputeRecord,
  type CmsBootstrapPayload,
  type CmsCitationStyle,
  type CmsClassificationLevel,
  type CmsClassificationStatus,
  type CmsContributionSubmission,
  type CmsContributor,
  type CmsContributorCategory,
  type CmsContributorNotification,
  type CmsContributorProfile,
  type CmsContributorRecognitionRecord,
  type CmsContributorVerificationRequest,
  type CmsCountryArtAssociation,
  type CmsCountryDossierApprovalStatus,
  type CmsCountryMetadataOverride,
  type CmsCountryResearchDossier,
  type CmsCountryResearchProgramStatus,
  type CmsCountryTraditionEntry,
  type CmsDisciplineOverride,
  type CmsInstitutionRecord,
  type CmsInventoryCategory,
  type CmsInventoryGapSuggestion,
  type CmsKnowledgeRelationship,
  type CmsMediaAsset,
  type CmsMediaCategory,
  type CmsMediaPermissionStatus,
  type CmsPeerReviewRecord,
  type CmsPermission,
  type CmsPlannedSourceCategory,
  type CmsPrivateVerificationDocument,
  type CmsPublishingPolicies,
  type CmsReferenceRecord,
  type CmsReferenceSourceType,
  type CmsResearchAssignment,
  type CmsResearchBatchJob,
  type CmsResearchCulturalEthics,
  type CmsResearchPriority,
  type CmsResearchRecord,
  type CmsResearchStatus,
  type CmsResearchVolumeProgramState,
  type CmsRole,
  type CmsSearchIndexConfig,
  type CmsSearchSynonym,
  type CmsSeoIndexingStatus,
  type CmsSeoOverride,
  type CmsSeoPageType,
  type CmsSourceCategory,
  type CmsSourceDiscoveryStatus,
  type CmsSourceReliability,
  type CmsVolumeOverride,
  type CmsWorkflowStage,
  type CountryArtAssociationType,
  type ArtopediaArtFormRecord,
  type ArtopediaCopyrightComplaint,
  type ArtopediaJsonImportBatch,
  normalizeResearchStatus,
} from '../src/types/artopediaCmsTypes.ts';
import {
  attachArtopediaArtFormsRoutes,
  ensureStarterArtFormsSeeded,
} from './artopediaArtFormsService.ts';
import { ARTOPEDIA_COUNTRIES } from '../src/data/artopediaCountries.ts';
import { ALL_DISCIPLINE_RECORDS } from '../src/data/artopediaClassification.ts';
import { auditArticleCitationsAndQuality } from '../src/data/artopediaCitationEngine.ts';
import {
  computeHonestPlanReadiness,
  createBlankDossier,
  createBlankQualityAssessment,
  createBlankVerification,
  detectInventoryGaps,
  ensureResearchProgrammeSeeded,
  ensureVolume01ArticlePilotSeeded,
  hasQualityCriticalFailure,
  processSingleBatchRecord,
} from './artopediaResearchPilot.ts';
import {
  attachArtopediaSeoPublicRoutes,
  computeSeoAuditReport,
  injectSeoIntoHtml,
  resolveRequestOrigin,
} from './artopediaSeoService.ts';
import {
  attachArtopediaContributorRoutes,
  isCommunityKnowledgeBlockedFromPublic,
} from './artopediaContributorService.ts';
import {
  computeVolume01ProgrammeStatus,
  ensureVolume01HierarchyAndBatches,
  executeVolume01BatchA,
} from './artopediaVolume01Programme.ts';
import {
  buildPublicCountryOverlay,
  computeCountryProgrammeStatus,
  createCountryDossierScaffold,
  executeCountryBatchAction,
  prepareSingleCountryResearchStep,
  syncCountryDossierLinksFromStore,
} from './artopediaCountryProgramme.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface StoredContributor extends CmsContributor {
  passwordHash: string;
}

interface PersistedArtopediaCmsStore {
  contributors: Record<string, StoredContributor>;
  contributorProfiles: Record<string, CmsContributorProfile>;
  verificationRequests: Record<string, CmsContributorVerificationRequest>;
  verificationDocs: Record<string, CmsPrivateVerificationDocument>;
  contributionSubmissions: Record<string, CmsContributionSubmission>;
  peerReviews: Record<string, CmsPeerReviewRecord>;
  institutions: Record<string, CmsInstitutionRecord>;
  recognitions: Record<string, CmsContributorRecognitionRecord>;
  authorshipDisputes: Record<string, CmsAuthorshipDisputeRecord>;
  notifications: Record<string, CmsContributorNotification>;
  volumes: Record<string, CmsVolumeOverride>;
  disciplines: Record<string, CmsDisciplineOverride>;
  countryOverrides: Record<string, CmsCountryMetadataOverride>;
  countryDossiers: Record<string, CmsCountryResearchDossier>;
  articles: Record<string, CmsArticleRecord>;
  references: Record<string, CmsReferenceRecord>;
  assignments: Record<string, CmsResearchAssignment>;
  relationships: Record<string, CmsKnowledgeRelationship>;
  media: Record<string, CmsMediaAsset>;
  searchIndex: CmsSearchIndexConfig;
  policies: CmsPublishingPolicies;
  auditLogs: CmsAuditLogEntry[];
  researchProgramVolumes: Record<string, CmsResearchVolumeProgramState>;
  researchRecords: Record<string, CmsResearchRecord>;
  researchBatches: Record<string, CmsResearchBatchJob>;
  articlePlans: Record<string, CmsArticlePlan>;
  gapSuggestions: Record<string, CmsInventoryGapSuggestion>;
  seoOverrides: Record<string, CmsSeoOverride>;
  artFormsCatalog: Record<string, ArtopediaArtFormRecord>;
  artFormsImportHistory: ArtopediaJsonImportBatch[];
  artFormsCopyrightComplaints: ArtopediaCopyrightComplaint[];
  starterCatalogSeededAt?: string;
  volume01BatchAInitializedAt?: string;
  countryBatchAInitializedAt?: string;
}

interface CmsAuthedRequest extends Request {
  cmsAuth?: {
    contributor: StoredContributor;
    tokenId: string;
  };
}

const DATA_BASE_DIR = process.env.AO_CMS_DATA_DIR
  ? path.resolve(process.env.AO_CMS_DATA_DIR)
  : path.resolve(__dirname, '..', '.ao-runtime-data');
const CMS_STORE_PATH = path.resolve(DATA_BASE_DIR, 'artopedia-cms-store.json');
const CMS_MEDIA_DIR = path.resolve(DATA_BASE_DIR, 'artopedia-media');

const SESSION_SECRET =
  process.env.ARTOPEDIA_CMS_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const revokedTokenIds = new Set<string>();
const aiAssistRateLimits = new Map<string, { count: number; windowStart: number }>();

const VALID_ROLES: CmsRole[] = [
  'super_admin',
  'editor_in_chief',
  'volume_editor',
  'researcher',
  'academic_reviewer',
  'cultural_consultant',
  'contributor',
];

const VALID_STAGES: CmsWorkflowStage[] = [
  'research_planned',
  'research_in_progress',
  'draft_completed',
  'academic_review',
  'cultural_review',
  'editorial_review',
  'approved',
  'published',
  'periodic_review',
  'requires_revision',
  'rejected',
  'restricted',
  'archived',
];

const VALID_ARTICLE_TYPES: CmsArticleType[] = [
  'major-discipline',
  'sub-discipline',
  'individual-art-form',
  'artistic-style',
  'historical-movement',
  'technique-methodology',
  'cultural-tradition',
  'materials-instruments',
  'historical-period',
  'artist-biography',
  'country-art-survey',
  'institution-profile',
  'glossary-entry',
  'comparative-study',
];

const VALID_REF_TYPES: CmsReferenceSourceType[] = [
  'book',
  'academic_journal',
  'research_paper',
  'thesis_dissertation',
  'historical_manuscript',
  'museum_catalogue',
  'government_publication',
  'unesco_record',
  'institutional_website',
  'interview_oral_history',
  'primary_archival_material',
];

const VALID_MEDIA_CATEGORIES: CmsMediaCategory[] = [
  'artwork_image',
  'historical_photograph',
  'artist_portrait',
  'cultural_performance',
  'instrument',
  'materials_tools',
  'historical_document',
  'illustration',
  'diagram',
];

const VALID_MEDIA_PERMISSIONS: CmsMediaPermissionStatus[] = [
  'cleared_public_domain',
  'cleared_cc_licence',
  'cleared_written_permission',
  'pending_clearance',
  'restricted_internal_only',
];

const VALID_COUNTRY_ASSOC_TYPES: CountryArtAssociationType[] = [
  'country_of_origin',
  'historically_associated',
  'traditionally_practised',
  'historical_practice',
  'current_practice',
  'adapted_in',
  'influenced_by',
  'shared_across',
  'diaspora_practice',
  'multinational_tradition',
];

function ensureSafePath(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Blocked unsafe filesystem path outside runtime directory');
  }
  return resolvedTarget;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signCmsToken(contributorId: string, role: CmsRole): { token: string; tokenId: string } {
  const tokenId = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({
      sub: contributorId,
      role,
      jti: tokenId,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, tokenId };
}

function verifyCmsToken(token: string): { contributorId: string; role: CmsRole; tokenId: string } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      !parsed ||
      typeof parsed.sub !== 'string' ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Date.now()
    ) {
      return null;
    }
    if (revokedTokenIds.has(parsed.jti)) return null;
    return { contributorId: parsed.sub, role: parsed.role, tokenId: parsed.jti };
  } catch {
    return null;
  }
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 50, maxLen = 140): string[] {
  if (!Array.isArray(value)) return [];
  const unique = new Set<string>();
  for (const item of value) {
    if (typeof item === 'string') {
      const cleaned = item.trim().slice(0, maxLen);
      if (cleaned) unique.add(cleaned);
    }
    if (unique.size >= maxItems) break;
  }
  return Array.from(unique);
}

function sanitizeHttpUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2000) return undefined;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      u.protocol = 'https:';
      return u.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function sanitizeId(value: unknown, maxLen = 120): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().slice(0, maxLen);
  return /^[a-zA-Z0-9._:/-]+$/.test(trimmed) ? trimmed : '';
}

function toSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripPassword(contributor: StoredContributor): CmsContributor {
  const { passwordHash: _omit, ...publicFields } = contributor;
  return publicFields;
}

function createInitialStore(): PersistedArtopediaCmsStore {
  const now = new Date().toISOString();
  return {
    contributors: {},
    contributorProfiles: {},
    verificationRequests: {},
    verificationDocs: {},
    contributionSubmissions: {},
    peerReviews: {},
    institutions: {},
    recognitions: {},
    authorshipDisputes: {},
    notifications: {},
    volumes: {},
    disciplines: {},
    countryOverrides: {},
    countryDossiers: {},
    articles: {},
    references: {},
    assignments: {},
    relationships: {},
    media: {},
    searchIndex: {
      lastRebuiltAt: now,
      lastRebuiltBy: 'System Initialization',
      excludedRecordIds: [],
      synonyms: [],
      indexedPublicArticleCount: 0,
      indexedVolumeCount: 15,
      indexedDisciplineCount: 224,
      indexedCountryCount: 195,
      diagnostics: [],
    },
    policies: {
      requireAcademicReviewBeforePublish: true,
      requireCulturalReviewWhenFlagged: true,
      requireEditorInChiefApproval: true,
      blockPublishWithUnverifiedCitations: true,
      blockPublishWithUnclearedMedia: true,
      periodicReviewCycleMonths: 24,
      autoReindexOnPublish: true,
      updatedAt: now,
      updatedBy: 'System Default Policy',
    },
    auditLogs: [],
    researchProgramVolumes: {},
    researchRecords: {},
    researchBatches: {},
    articlePlans: {},
    gapSuggestions: {},
    seoOverrides: {},
    artFormsCatalog: {},
    artFormsImportHistory: [],
    artFormsCopyrightComplaints: [],
  };
}

function loadStore(): PersistedArtopediaCmsStore {
  try {
    const safeStorePath = ensureSafePath(DATA_BASE_DIR, CMS_STORE_PATH);
    if (fs.existsSync(safeStorePath)) {
      const raw = fs.readFileSync(safeStorePath, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedArtopediaCmsStore>;
      const base = createInitialStore();
      const loaded: PersistedArtopediaCmsStore = {
        contributors: parsed.contributors ?? base.contributors,
        contributorProfiles: parsed.contributorProfiles ?? base.contributorProfiles,
        verificationRequests: parsed.verificationRequests ?? base.verificationRequests,
        verificationDocs: parsed.verificationDocs ?? base.verificationDocs,
        contributionSubmissions: parsed.contributionSubmissions ?? base.contributionSubmissions,
        peerReviews: parsed.peerReviews ?? base.peerReviews,
        institutions: parsed.institutions ?? base.institutions,
        recognitions: parsed.recognitions ?? base.recognitions,
        authorshipDisputes: parsed.authorshipDisputes ?? base.authorshipDisputes,
        notifications: parsed.notifications ?? base.notifications,
        volumes: parsed.volumes ?? base.volumes,
        disciplines: parsed.disciplines ?? base.disciplines,
        countryOverrides: parsed.countryOverrides ?? base.countryOverrides,
        countryDossiers: parsed.countryDossiers ?? base.countryDossiers,
        articles: parsed.articles ?? base.articles,
        references: parsed.references ?? base.references,
        assignments: parsed.assignments ?? base.assignments,
        relationships: parsed.relationships ?? base.relationships,
        media: parsed.media ?? base.media,
        searchIndex: parsed.searchIndex ?? base.searchIndex,
        policies: parsed.policies ?? base.policies,
        auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
        researchProgramVolumes: parsed.researchProgramVolumes ?? base.researchProgramVolumes,
        researchRecords: parsed.researchRecords ?? base.researchRecords,
        researchBatches: parsed.researchBatches ?? base.researchBatches,
        articlePlans: parsed.articlePlans ?? base.articlePlans,
        gapSuggestions: parsed.gapSuggestions ?? base.gapSuggestions,
        seoOverrides: parsed.seoOverrides ?? base.seoOverrides,
        artFormsCatalog: parsed.artFormsCatalog ?? base.artFormsCatalog,
        artFormsImportHistory: Array.isArray(parsed.artFormsImportHistory)
          ? parsed.artFormsImportHistory
          : [],
        artFormsCopyrightComplaints: Array.isArray(parsed.artFormsCopyrightComplaints)
          ? parsed.artFormsCopyrightComplaints
          : [],
        starterCatalogSeededAt: parsed.starterCatalogSeededAt,
        volume01BatchAInitializedAt: parsed.volume01BatchAInitializedAt,
        countryBatchAInitializedAt: parsed.countryBatchAInitializedAt,
      };
      const prevPlanCount = Object.keys(loaded.articlePlans).length;
      const hadBatchAInit = Boolean(parsed.volume01BatchAInitializedAt);
      const hadCountryBatchAInit = Boolean(parsed.countryBatchAInitializedAt);
      const seeded = ensureResearchProgrammeSeeded(loaded);
      const seededArtForms = ensureStarterArtFormsSeeded(loaded);
      const nextPlanCount = Object.keys(loaded.articlePlans).length;
      if (
        seeded.volumesSeeded > 0 ||
        seeded.pilotRecordsSeeded > 0 ||
        seeded.globalDisciplinesSeeded > 0 ||
        seeded.batchesSeeded > 0 ||
        seeded.volume01ExpandedAdded > 0 ||
        seeded.countryDossiersSeeded > 0 ||
        seededArtForms ||
        !hadBatchAInit ||
        !hadCountryBatchAInit ||
        nextPlanCount !== prevPlanCount
      ) {
        saveStore(loaded);
      }
      return loaded;
    }
  } catch (err) {
    console.error('Failed to read Artopedia CMS store; initializing fresh store:', err);
  }
  const fresh = createInitialStore();
  ensureResearchProgrammeSeeded(fresh);
  ensureStarterArtFormsSeeded(fresh);
  return fresh;
}

function saveStore(store: PersistedArtopediaCmsStore): void {
  const safeBase = ensureSafePath(DATA_BASE_DIR, DATA_BASE_DIR);
  if (!fs.existsSync(safeBase)) {
    fs.mkdirSync(safeBase, { recursive: true });
  }
  const safeStorePath = ensureSafePath(DATA_BASE_DIR, CMS_STORE_PATH);
  const tmpPath = ensureSafePath(DATA_BASE_DIR, `${CMS_STORE_PATH}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, safeStorePath);
}

function appendAudit(
  store: PersistedArtopediaCmsStore,
  actor: Pick<StoredContributor, 'id' | 'name' | 'email' | 'role'>,
  action: string,
  entityType: CmsAuditLogEntry['entityType'],
  entityId: string,
  summary: string
): void {
  const entry: CmsAuditLogEntry = {
    id: `AUD-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.name,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entityType,
    entityId,
    summary,
  };
  store.auditLogs.unshift(entry);
  if (store.auditLogs.length > 2000) {
    store.auditLogs = store.auditLogs.slice(0, 2000);
  }
}

function bumpVersion(current: string, major: boolean): string {
  const match = /^(\d+)\.(\d+)$/.exec(current || '0.1');
  if (!match) return major ? '1.0' : '0.1';
  const maj = parseInt(match[1], 10);
  const min = parseInt(match[2], 10);
  return major ? `${maj + 1}.0` : `${maj}.${min + 1}`;
}

function isMediaClearedForPublic(status: CmsMediaPermissionStatus): boolean {
  return (
    status === 'cleared_public_domain' ||
    status === 'cleared_cc_licence' ||
    status === 'cleared_written_permission'
  );
}

function recomputeSearchDiagnostics(store: PersistedArtopediaCmsStore, actorName: string): void {
  const diagnostics: CmsSearchIndexConfig['diagnostics'] = [];
  const articles = Object.values(store.articles);
  const publishedArticles = articles.filter(
    (a) => a.workflowStage === 'published' && !store.searchIndex.excludedRecordIds.includes(a.id)
  );

  // Detect duplicate article titles among published entries
  const seenTitles = new Map<string, string>();
  for (const art of publishedArticles) {
    const key = art.title.trim().toLowerCase();
    if (seenTitles.has(key)) {
      diagnostics.push({
        severity: 'error',
        code: 'DUPLICATE_ARTICLE_TITLE',
        recordId: art.id,
        message: `Published article "${art.title}" duplicates title of ${seenTitles.get(key)}.`,
      });
    } else {
      seenTitles.set(key, art.id);
    }
    const abstractSec = art.sections.find((s) => s.key === 'abstract');
    if (!abstractSec || abstractSec.body.trim().length < 20) {
      diagnostics.push({
        severity: 'warning',
        code: 'MISSING_ABSTRACT_SNIPPET',
        recordId: art.id,
        message: `Published article "${art.title}" has a short or empty Abstract section for search excerpts.`,
      });
    }
  }

  // Detect broken relationship targets within CMS-managed records
  for (const rel of Object.values(store.relationships)) {
    if (rel.sourceId === rel.targetId) {
      diagnostics.push({
        severity: 'error',
        code: 'SELF_REFERENTIAL_RELATIONSHIP',
        recordId: rel.id,
        message: `Relationship ${rel.id} references itself (${rel.sourceId}).`,
      });
    }
  }

  // Detect uncleared media attached to published articles
  for (const art of publishedArticles) {
    for (const mId of art.mediaIds) {
      const m = store.media[mId];
      if (m && !isMediaClearedForPublic(m.permissionStatus)) {
        diagnostics.push({
          severity: 'error',
          code: 'UNCLEARED_MEDIA_IN_PUBLISHED_ARTICLE',
          recordId: art.id,
          message: `Published article "${art.title}" references uncleared media asset ${m.id} (${m.fileName}).`,
        });
      }
    }
  }

  const customPublicVolumes = Object.values(store.volumes).filter(
    (v) => v.isCustom && !v.archived && v.visibility === 'public'
  ).length;
  const archivedBaseVolumes = Object.values(store.volumes).filter(
    (v) => !v.isCustom && (v.archived || v.visibility !== 'public')
  ).length;
  const customActiveDisciplines = Object.values(store.disciplines).filter(
    (d) => d.isCustom && d.status === 'active'
  ).length;
  const inactiveBaseDisciplines = Object.values(store.disciplines).filter(
    (d) => !d.isCustom && d.status !== 'active'
  ).length;

  store.searchIndex.lastRebuiltAt = new Date().toISOString();
  store.searchIndex.lastRebuiltBy = actorName;
  store.searchIndex.indexedPublicArticleCount = publishedArticles.length;
  store.searchIndex.indexedVolumeCount = Math.max(0, 15 + customPublicVolumes - archivedBaseVolumes);
  store.searchIndex.indexedDisciplineCount = Math.max(
    0,
    224 + customActiveDisciplines - inactiveBaseDisciplines
  );
  store.searchIndex.indexedCountryCount = 195;
  store.searchIndex.diagnostics = diagnostics;
}

function validateRasterMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

function buildDefaultSections(): CmsArticleSection[] {
  return CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
    key: tpl.key,
    sectionNumber: tpl.sectionNumber,
    title: tpl.title,
    enabled: !tpl.optional || idx < 6,
    order: idx + 1,
    body: '',
    tables: [],
    mediaIds: [],
    citationIds: [],
    footnotes: [],
  }));
}

function sanitizeArticleSections(raw: unknown): CmsArticleSection[] {
  if (!Array.isArray(raw) || raw.length === 0) return buildDefaultSections();
  return raw.slice(0, 28).map((sec: any, idx: number) => ({
    key: sanitizeId(sec?.key, 80) || `section-${idx + 1}`,
    sectionNumber: sanitizeText(sec?.sectionNumber, 12) || String(idx + 1).padStart(2, '0'),
    title: sanitizeText(sec?.title, 160) || `Section ${idx + 1}`,
    enabled: Boolean(sec?.enabled),
    isCustom: Boolean(sec?.isCustom),
    isNotApplicable: Boolean(sec?.isNotApplicable),
    notApplicableReason: sanitizeText(sec?.notApplicableReason, 400) || undefined,
    order: typeof sec?.order === 'number' && Number.isFinite(sec.order) ? sec.order : idx + 1,
    body: sanitizeText(sec?.body, 40000),
    evidenceNotes: sanitizeText(sec?.evidenceNotes, 2000) || undefined,
    tables: Array.isArray(sec?.tables)
      ? sec.tables.slice(0, 10).map((t: any, tIdx: number) => ({
          id: sanitizeId(t?.id, 60) || `tbl-${idx}-${tIdx}`,
          caption: sanitizeText(t?.caption, 200),
          headers: sanitizeStringArray(t?.headers, 12, 80),
          rows: Array.isArray(t?.rows)
            ? t.rows
                .slice(0, 50)
                .map((row: unknown) =>
                  Array.isArray(row) ? row.slice(0, 12).map((cell) => sanitizeText(cell, 240)) : []
                )
            : [],
        }))
      : [],
    mediaIds: sanitizeStringArray(sec?.mediaIds, 12, 80),
    citationIds: sanitizeStringArray(sec?.citationIds, 40, 80),
    footnotes: Array.isArray(sec?.footnotes)
      ? sec.footnotes.slice(0, 30).map((fn: any, fIdx: number) => ({
          id: sanitizeId(fn?.id, 40) || `fn-${idx}-${fIdx + 1}`,
          text: sanitizeText(fn?.text, 1000),
        }))
      : [],
  }));
}

export function attachArtopediaCmsServer(app: Express): void {
  const store = loadStore();

  const hasClaimedSuperAdmin = (): boolean =>
    Object.values(store.contributors).some((c) => c.role === 'super_admin' && Boolean(c.passwordHash));

  const getDefaultPanelAdminContributor = (): StoredContributor => {
    const existingSuperAdmin = Object.values(store.contributors).find(
      (c) => c.role === 'super_admin' && c.status === 'active'
    );
    if (existingSuperAdmin) return existingSuperAdmin;
    const now = new Date().toISOString();
    return {
      id: 'CMS-PANEL-ADMIN',
      name: 'ArtistOcean Admin',
      email: 'admin@artistocean.com',
      role: 'super_admin',
      assignedVolumeIds: [],
      specialization: 'Encyclopedia Governance & Art Forms Management',
      affiliation: 'ArtistOcean Admin Panel',
      status: 'active',
      canPublish: true,
      passwordHash: '',
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };
  };

  // Middleware: resolves signed CMS Bearer token if provided, or uses the Admin Panel context directly
  const requireCmsAuth = (req: CmsAuthedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (token) {
      const verified = verifyCmsToken(token);
      if (!verified) {
        return res.status(401).json({ error: 'Invalid or expired editorial session token.' });
      }
      const contributor = store.contributors[verified.contributorId];
      if (!contributor || contributor.status !== 'active') {
        return res.status(403).json({ error: 'Account is inactive or has been revoked.' });
      }
      req.cmsAuth = { contributor, tokenId: verified.tokenId };
      return next();
    }

    req.cmsAuth = {
      contributor: getDefaultPanelAdminContributor(),
      tokenId: 'admin-panel-direct',
    };
    next();
  };

  const requirePermission = (permission: CmsPermission) => {
    return (req: CmsAuthedRequest, res: Response, next: NextFunction) => {
      const actor = req.cmsAuth?.contributor;
      if (!actor) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      if (!roleHasPermission(actor.role, permission)) {
        return res.status(403).json({
          error: `Insufficient permissions: role "${actor.role}" lacks "${permission}".`,
        });
      }
      next();
    };
  };

  const checkVolumeScope = (actor: StoredContributor, volumeId: string): boolean => {
    if (actor.role === 'super_admin' || actor.role === 'editor_in_chief') return true;
    if (actor.role === 'volume_editor') {
      return actor.assignedVolumeIds.includes(volumeId);
    }
    return true;
  };

  // =========================================================================
  // PUBLIC READ-ONLY ROUTES (Only published & rights-cleared data)
  // =========================================================================

  // Serve safely stored raster media assets
  app.get('/api/artopedia/media/:filename', (req: Request, res: Response) => {
    const filename = req.params.filename || '';
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid media filename.' });
    }
    try {
      const filePath = ensureSafePath(CMS_MEDIA_DIR, path.join(CMS_MEDIA_DIR, filename));
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ error: 'Media asset not found.' });
      }
      const ext = path.extname(filename).toLowerCase();
      const contentType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
      res.setHeader('Content-Type', contentType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.sendFile(filePath);
    } catch {
      return res.status(403).json({ error: 'Access denied.' });
    }
  });

  // Public overlay for live Artopedia encyclopedia pages (strictly published/approved records)
  app.get('/api/artopedia/public-overlay', (_req: Request, res: Response) => {
    const excluded = new Set(store.searchIndex.excludedRecordIds);
    const publicVolumes = Object.values(store.volumes).filter(
      (v) => !v.archived && v.visibility === 'public' && !excluded.has(v.id)
    );
    const publicDisciplines = Object.values(store.disciplines).filter(
      (d) => d.status === 'active' && !excluded.has(d.id)
    );
    const publicArticles = Object.values(store.articles).filter(
      (a) =>
        a.workflowStage === 'published' &&
        !excluded.has(a.id) &&
        !isCommunityKnowledgeBlockedFromPublic(a.communityKnowledge).blocked
    );
    const publicRelationships = Object.values(store.relationships).filter(
      (r) => r.editorialApprovalStatus === 'approved' && r.verificationStatus === 'verified'
    );
    const publicMedia = Object.values(store.media).filter((m) =>
      isMediaClearedForPublic(m.permissionStatus)
    );
    const publicReferences = Object.values(store.references).filter(
      (ref) => ref.verificationStatus === 'verified'
    );
    const publicCountryAssociations: Record<string, CmsCountryArtAssociation[]> = {};
    for (const [countryId, override] of Object.entries(store.countryOverrides)) {
      const verified = override.associations.filter((a) => a.verificationStatus === 'verified');
      if (verified.length > 0) {
        publicCountryAssociations[countryId] = verified;
      }
    }

    // Only expose SEO overrides belonging to publicly eligible pages (never draft/unpublished article SEO)
    const publishedArticleKeys = new Set(publicArticles.map((a) => `article:${a.id}`));
    const publicSeoOverrides = Object.values(store.seoOverrides).filter((ov) => {
      if (ov.entityKey.startsWith('article:')) {
        return publishedArticleKeys.has(ov.entityKey);
      }
      return true;
    });
    const publicContributors: Record<string, string> = {};
    for (const c of Object.values(store.contributors)) {
      publicContributors[c.id] = c.name;
    }
    for (const p of Object.values(store.contributorProfiles)) {
      publicContributors[p.id] = p.fullName;
    }

    const publicCountryDossiers = buildPublicCountryOverlay(store);
    const publicArtForms = Object.values(store.artFormsCatalog || {})
      .filter((item) => item.publicationStatus === 'published')
      .sort((a, b) => a.name.localeCompare(b.name));

    return res.json({
      volumes: publicVolumes,
      disciplines: publicDisciplines,
      articles: publicArticles,
      relationships: publicRelationships,
      media: publicMedia,
      references: publicReferences,
      countryAssociations: publicCountryAssociations,
      countryDossiers: publicCountryDossiers,
      synonyms: store.searchIndex.synonyms,
      excludedRecordIds: store.searchIndex.excludedRecordIds,
      seoOverrides: publicSeoOverrides,
      contributorNames: publicContributors,
      artForms: publicArtForms,
    });
  });

  // Mount public robots.txt, modular XML sitemaps, and public SEO resolution routes
  attachArtopediaSeoPublicRoutes(app, () => store);

  // Mount simplified Prompt 23 Art Forms Discovery & Management routes
  attachArtopediaArtFormsRoutes({
    app,
    getStore: () => store,
    saveStore: (nextStore) => saveStore(nextStore as PersistedArtopediaCmsStore),
    appendAudit,
    requireCmsAuth,
    ensureSafePath,
    dataBaseDir: DATA_BASE_DIR,
    mediaDir: CMS_MEDIA_DIR,
    maxUploadBytes: MAX_UPLOAD_BYTES,
    validateRasterMagicBytes,
    sanitizeText,
    sanitizeStringArray,
    sanitizeHttpUrl,
    sanitizeId,
    toSlug,
  });

  // Mount ArtistOcean Contributor, Peer Review, Collaboration, Verification & Community Knowledge routes
  attachArtopediaContributorRoutes({
    app,
    getStore: () => store,
    saveStore: (nextStore) => saveStore(nextStore as PersistedArtopediaCmsStore),
    appendAudit,
    ensureSafePath,
    dataBaseDir: DATA_BASE_DIR,
    sessionSecret: SESSION_SECRET,
    sessionTtlMs: SESSION_TTL_MS,
    maxUploadBytes: MAX_UPLOAD_BYTES,
    revokedTokenIds,
    verifyCmsToken,
    requireCmsAuth,
    requirePermission,
    sanitizeText,
    sanitizeStringArray,
    sanitizeHttpUrl,
    sanitizeId,
    toSlug,
    bumpVersion,
    sanitizeArticleSections,
    recomputeSearchDiagnostics,
  });

  // =========================================================================
  // AUTHENTICATION & FIRST-RUN SUPER ADMIN CLAIM
  // =========================================================================

  app.get('/api/admin/artopedia/auth/status', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = verifyCmsToken(token);
    const tokenContributor = verified ? store.contributors[verified.contributorId] : undefined;
    const activeActor =
      tokenContributor && tokenContributor.status === 'active'
        ? tokenContributor
        : getDefaultPanelAdminContributor();

    return res.json({
      needsBootstrap: false,
      authenticated: true,
      currentUser: stripPassword(activeActor),
      permissions: CMS_ROLE_PERMISSIONS[activeActor.role],
    });
  });

  app.post('/api/admin/artopedia/auth/bootstrap', (req: Request, res: Response) => {
    if (hasClaimedSuperAdmin()) {
      return res.status(409).json({
        error: 'Super Administrator has already been claimed. Please sign in with your credentials.',
      });
    }

    const name = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Administrator full name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid administrator email address is required.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const now = new Date().toISOString();
    const admin: StoredContributor = {
      id: 'CMS-ADMIN-001',
      name,
      email,
      role: 'super_admin',
      assignedVolumeIds: [],
      specialization: 'Encyclopedia Governance & Editorial Architecture',
      affiliation: 'ArtistOcean Artopedia Editorial Board',
      status: 'active',
      canPublish: true,
      passwordHash: hashPassword(password),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    };

    store.contributors[admin.id] = admin;
    appendAudit(
      store,
      admin,
      'BOOTSTRAP_SUPER_ADMIN',
      'auth',
      admin.id,
      `Initial Super Administrator claimed by ${admin.email}`
    );
    saveStore(store);

    const { token } = signCmsToken(admin.id, admin.role);
    return res.status(201).json({
      token,
      currentUser: stripPassword(admin),
      permissions: CMS_ROLE_PERMISSIONS[admin.role],
    });
  });

  app.post('/api/admin/artopedia/auth/login', (req: Request, res: Response) => {
    const email = sanitizeText(req.body?.email, 160).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    let matched: StoredContributor | undefined;

    // Verify against stored scrypt contributor credentials
    const candidate = Object.values(store.contributors).find(
      (c) => c.email.toLowerCase() === email
    );
    if (candidate && candidate.passwordHash && verifyPassword(password, candidate.passwordHash)) {
      matched = candidate;
    }

    if (!matched) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (matched.status !== 'active') {
      return res.status(403).json({ error: 'This contributor account has been suspended.' });
    }

    matched.lastLoginAt = new Date().toISOString();
    appendAudit(store, matched, 'CMS_LOGIN', 'auth', matched.id, `${matched.email} signed in (${matched.role})`);
    saveStore(store);

    const { token } = signCmsToken(matched.id, matched.role);
    return res.json({
      token,
      currentUser: stripPassword(matched),
      permissions: CMS_ROLE_PERMISSIONS[matched.role],
    });
  });

  app.post('/api/admin/artopedia/auth/logout', requireCmsAuth, (req: CmsAuthedRequest, res: Response) => {
    if (req.cmsAuth) {
      revokedTokenIds.add(req.cmsAuth.tokenId);
      appendAudit(
        store,
        req.cmsAuth.contributor,
        'CMS_LOGOUT',
        'auth',
        req.cmsAuth.contributor.id,
        `${req.cmsAuth.contributor.email} signed out`
      );
      saveStore(store);
    }
    return res.json({ ok: true });
  });

  // =========================================================================
  // BOOTSTRAP FULL CMS STATE (Protected)
  // =========================================================================

  app.get('/api/admin/artopedia/state', requireCmsAuth, (req: CmsAuthedRequest, res: Response) => {
    const actor = req.cmsAuth!.contributor;
    const canViewAudit = roleHasPermission(actor.role, 'view_audit_logs');
    const payload: CmsBootstrapPayload = {
      currentUser: stripPassword(actor),
      permissions: CMS_ROLE_PERMISSIONS[actor.role],
      volumes: Object.values(store.volumes),
      disciplines: Object.values(store.disciplines),
      countryOverrides: store.countryOverrides,
      countryDossiers: store.countryDossiers,
      countryProgrammeStatus: computeCountryProgrammeStatus(store),
      articles: Object.values(store.articles),
      references: Object.values(store.references),
      assignments: Object.values(store.assignments),
      relationships: Object.values(store.relationships),
      media: Object.values(store.media),
      searchIndex: store.searchIndex,
      contributors: Object.values(store.contributors).map(stripPassword),
      contributorProfiles: Object.values(store.contributorProfiles),
      verificationRequests: Object.values(store.verificationRequests).sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ),
      verificationDocs: Object.values(store.verificationDocs).map(
        ({ storedFileName: _hidden, ...pub }) => pub
      ),
      contributionSubmissions: Object.values(store.contributionSubmissions).sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      ),
      peerReviews: Object.values(store.peerReviews).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      institutions: Object.values(store.institutions).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
      recognitions: Object.values(store.recognitions).sort(
        (a, b) => new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime()
      ),
      authorshipDisputes: Object.values(store.authorshipDisputes).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
      policies: store.policies,
      auditLogs: canViewAudit ? store.auditLogs.slice(0, 400) : [],
      researchProgramVolumes: Object.values(store.researchProgramVolumes).sort((a, b) => a.order - b.order),
      researchRecords: Object.values(store.researchRecords),
      researchBatches: Object.values(store.researchBatches).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
      articlePlans: Object.values(store.articlePlans),
      gapSuggestions: Object.values(store.gapSuggestions),
      volume01Status: computeVolume01ProgrammeStatus(store),
      seoOverrides: Object.values(store.seoOverrides),
      artFormsCatalog: Object.values(store.artFormsCatalog || {}),
      importHistory: Array.isArray(store.artFormsImportHistory) ? store.artFormsImportHistory : [],
      externalResearchStatus: {
        geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
        externalCataloguesNote:
          'Optional Gemini AI outline & writing assistance uses server-side GEMINI_API_KEY, stays grounded in collected references/dossiers, and is strictly marked unverified.',
      },
      storageInfo: {
        engine: 'Server-Authoritative JSON Runtime Persistence (.ao-runtime-data)',
        storePath: '.ao-runtime-data/artopedia-cms-store.json',
        mediaDir: '.ao-runtime-data/artopedia-media/',
        note: 'All CMS operations and role checks execute on the Express backend with atomic disk persistence. For multi-region production clusters, connect a managed PostgreSQL/Cloud SQL database and external object storage.',
      },
    };
    return res.json(payload);
  });

  // =========================================================================
  // 4. VOLUME MANAGEMENT (No hard-delete when referenced)
  // =========================================================================

  app.post('/api/admin/artopedia/volumes', requireCmsAuth, (req: CmsAuthedRequest, res: Response) => {
    const actor = req.cmsAuth!.contributor;
    const id = sanitizeId(req.body?.id, 80);
    const isCreate = !id || !store.volumes[id];

    if (isCreate && !roleHasPermission(actor.role, 'manage_all_volumes')) {
      return res.status(403).json({ error: 'Only Super Administrators or Editors-in-Chief can create new volumes.' });
    }
    if (!isCreate) {
      const canManageAll = roleHasPermission(actor.role, 'manage_all_volumes');
      const canManageAssigned =
        roleHasPermission(actor.role, 'manage_assigned_volumes') && checkVolumeScope(actor, id);
      if (!canManageAll && !canManageAssigned) {
        return res.status(403).json({ error: 'You are not assigned to edit this encyclopedia volume.' });
      }
    }

    const title = sanitizeText(req.body?.title, 140);
    if (!title) return res.status(400).json({ error: 'Volume title is required.' });

    const order = Number(req.body?.order) || Object.keys(store.volumes).length + 16;
    const romanNumeral = sanitizeText(req.body?.romanNumeral, 16) || String(order);
    const slug = sanitizeId(req.body?.slug, 100) || toSlug(title);
    const finalId = id || `artopedia-vol-${String(order).padStart(2, '0')}-${crypto.randomBytes(2).toString('hex')}`;
    const familyRaw = req.body?.family;
    const family: CmsVolumeOverride['family'] =
      familyRaw === 'visual-spatial' ||
      familyRaw === 'performing-literary' ||
      familyRaw === 'craft-culture' ||
      familyRaw === 'media-emerging'
        ? familyRaw
        : 'visual-spatial';
    const visibilityRaw = req.body?.visibility;
    const visibility: CmsVolumeOverride['visibility'] =
      visibilityRaw === 'public' || visibilityRaw === 'editorial_only' || visibilityRaw === 'hidden'
        ? visibilityRaw
        : 'public';

    // Only Super Admin or Editor-in-Chief can reassign volume editors
    const existing = store.volumes[finalId];
    const assignedEditorIds = roleHasPermission(actor.role, 'manage_all_volumes')
      ? sanitizeStringArray(req.body?.assignedEditorIds, 20, 80)
      : existing?.assignedEditorIds ?? [];

    const now = new Date().toISOString();
    const record: CmsVolumeOverride = {
      id: finalId,
      order,
      romanNumeral,
      title,
      slug,
      family,
      description: sanitizeText(req.body?.description, 1000),
      academicIntroduction: sanitizeText(req.body?.academicIntroduction, 4000),
      scopeNote: sanitizeText(req.body?.scopeNote, 1500),
      coverImageUrl:
        typeof req.body?.coverImageUrl === 'string' &&
        (req.body.coverImageUrl.startsWith('/api/artopedia/media/') ||
          req.body.coverImageUrl.startsWith('/src/') ||
          Boolean(sanitizeHttpUrl(req.body.coverImageUrl)))
          ? req.body.coverImageUrl.trim().slice(0, 2000)
          : existing?.coverImageUrl,
      coverMediaId: sanitizeId(req.body?.coverMediaId, 80) || existing?.coverMediaId,
      assignedEditorIds,
      visibility,
      archived: Boolean(req.body?.archived ?? existing?.archived ?? false),
      isCustom: existing ? existing.isCustom : Boolean(req.body?.isCustom),
      updatedAt: now,
      updatedBy: actor.name,
    };

    store.volumes[finalId] = record;
    recomputeSearchDiagnostics(store, actor.name);
    appendAudit(
      store,
      actor,
      existing ? 'UPDATE_VOLUME' : 'CREATE_VOLUME',
      'volume',
      finalId,
      `${existing ? 'Updated' : 'Created'} Volume ${record.romanNumeral}: ${record.title} (${record.visibility})`
    );
    saveStore(store);
    return res.json({ volume: record });
  });

  app.post(
    '/api/admin/artopedia/volumes/:id/archive',
    requireCmsAuth,
    requirePermission('manage_all_volumes'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const volumeId = sanitizeId(req.params.id, 80);
      if (!volumeId) return res.status(400).json({ error: 'Invalid volume ID.' });

      const archiveFlag = Boolean(req.body?.archived);
      const publishedInVol = Object.values(store.articles).filter(
        (a) => a.volumeId === volumeId && a.workflowStage === 'published'
      );
      if (archiveFlag && publishedInVol.length > 0) {
        return res.status(409).json({
          error: `Cannot archive volume while ${publishedInVol.length} published article(s) remain active inside it. Archive or reassign those articles first.`,
        });
      }

      const existing = store.volumes[volumeId];
      const now = new Date().toISOString();
      const updated: CmsVolumeOverride = existing
        ? { ...existing, archived: archiveFlag, visibility: archiveFlag ? 'hidden' : 'public', updatedAt: now, updatedBy: actor.name }
        : {
            id: volumeId,
            order: Number(req.body?.order) || 1,
            romanNumeral: sanitizeText(req.body?.romanNumeral, 12) || 'I',
            title: sanitizeText(req.body?.title, 140) || volumeId,
            slug: sanitizeId(req.body?.slug, 100) || toSlug(volumeId),
            family: 'visual-spatial',
            description: sanitizeText(req.body?.description, 1000),
            academicIntroduction: '',
            scopeNote: '',
            assignedEditorIds: [],
            visibility: archiveFlag ? 'hidden' : 'public',
            archived: archiveFlag,
            updatedAt: now,
            updatedBy: actor.name,
          };

      store.volumes[volumeId] = updated;
      recomputeSearchDiagnostics(store, actor.name);
      appendAudit(
        store,
        actor,
        archiveFlag ? 'ARCHIVE_VOLUME' : 'RESTORE_VOLUME',
        'volume',
        volumeId,
        `${archiveFlag ? 'Archived' : 'Restored'} volume ${updated.title}`
      );
      saveStore(store);
      return res.json({ volume: updated });
    }
  );

  app.delete(
    '/api/admin/artopedia/volumes/:id',
    requireCmsAuth,
    requirePermission('manage_all_volumes'),
    (_req: CmsAuthedRequest, res: Response) => {
      return res.status(409).json({
        error:
          'Hard-deletion of encyclopedia volumes is permanently disabled by Artopedia integrity policy. Use Archive / Restore instead.',
      });
    }
  );

  // =========================================================================
  // 5. DISCIPLINE, SUB-DISCIPLINE & ART FORM CLASSIFICATION MANAGEMENT
  // =========================================================================

  app.post(
    '/api/admin/artopedia/disciplines',
    requireCmsAuth,
    requirePermission('manage_classification'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const primaryVolumeId = sanitizeId(req.body?.primaryVolumeId, 80);
      if (!primaryVolumeId) {
        return res.status(400).json({ error: 'Primary encyclopedia volume is required.' });
      }
      if (!checkVolumeScope(actor, primaryVolumeId)) {
        return res.status(403).json({
          error: 'Volume Editors may only create or edit classifications inside their assigned volumes.',
        });
      }

      const title = sanitizeText(req.body?.title, 160);
      if (!title) return res.status(400).json({ error: 'Classification title is required.' });

      const levelRaw = req.body?.level;
      const level: CmsDisciplineOverride['level'] =
        levelRaw === 'L2' || levelRaw === 'L3' || levelRaw === 'L4' || levelRaw === 'L5' || levelRaw === 'L6'
          ? levelRaw
          : 'L2';

      const kindRaw = req.body?.entityKind;
      const entityKind: CmsDisciplineOverride['entityKind'] =
        kindRaw === 'discipline' ||
        kindRaw === 'art-form' ||
        kindRaw === 'style-tradition' ||
        kindRaw === 'movement' ||
        kindRaw === 'technique' ||
        kindRaw === 'professional-role'
          ? kindRaw
          : 'discipline';

      const providedId = sanitizeId(req.body?.id, 100);
      const existing = providedId ? store.disciplines[providedId] : undefined;
      const permanentId =
        providedId ||
        `AO-CLS-${level}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const parentId = req.body?.parentId ? sanitizeId(req.body.parentId, 100) : null;
      if (parentId && parentId === permanentId) {
        return res.status(400).json({ error: 'A discipline cannot be its own parent.' });
      }

      const statusRaw = req.body?.status as CmsClassificationStatus;
      const status: CmsClassificationStatus =
        statusRaw === 'active' ||
        statusRaw === 'obsolete' ||
        statusRaw === 'disputed' ||
        statusRaw === 'merged'
          ? statusRaw
          : existing?.status ?? 'active';

      const altNames = Array.isArray(req.body?.alternativeNames)
        ? req.body.alternativeNames
            .slice(0, 20)
            .filter((a: any) => a && typeof a.term === 'string' && a.term.trim())
            .map((a: any) => ({
              term: sanitizeText(a.term, 120),
              kind:
                a.kind === 'translation' || a.kind === 'historical-term'
                  ? a.kind
                  : ('alternative-name' as const),
              language: sanitizeText(a.language, 60) || undefined,
            }))
        : existing?.alternativeNames ?? [];

      const now = new Date().toISOString();
      const record: CmsDisciplineOverride = {
        id: permanentId,
        code: sanitizeText(req.body?.code, 40) || existing?.code || permanentId,
        slug: sanitizeId(req.body?.slug, 120) || existing?.slug || toSlug(title),
        title,
        level,
        entityKind,
        parentId,
        primaryVolumeId,
        relatedVolumeIds: sanitizeStringArray(req.body?.relatedVolumeIds, 15, 80).filter(
          (v) => v !== primaryVolumeId
        ),
        introduction: sanitizeText(req.body?.introduction, 2000),
        scopeDefinition: sanitizeText(req.body?.scopeDefinition, 2000),
        alternativeNames: altNames,
        traditions: sanitizeStringArray(req.body?.traditions, 10, 40),
        status,
        mergedIntoId: existing?.mergedIntoId,
        disputeOrObsoleteNote: sanitizeText(req.body?.disputeOrObsoleteNote, 1000) || undefined,
        researchStatus:
          req.body?.researchStatus === 'Published Reference' ||
          req.body?.researchStatus === 'In Editorial Review'
            ? req.body.researchStatus
            : 'Taxonomy Indexed — Academic Research Pending',
        isCustom: existing ? existing.isCustom : Boolean(req.body?.isCustom ?? !providedId),
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.disciplines[permanentId] = record;
      recomputeSearchDiagnostics(store, actor.name);
      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_DISCIPLINE' : 'CREATE_DISCIPLINE',
        'discipline',
        permanentId,
        `${existing ? 'Updated' : 'Created'} ${record.level} (${record.entityKind}) "${record.title}" [${permanentId}]`
      );
      saveStore(store);
      return res.json({ discipline: record });
    }
  );

  app.post(
    '/api/admin/artopedia/disciplines/merge',
    requireCmsAuth,
    requirePermission('manage_classification'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const sourceId = sanitizeId(req.body?.sourceId, 100);
      const targetId = sanitizeId(req.body?.targetId, 100);
      const sourceTitle = sanitizeText(req.body?.sourceTitle, 160) || sourceId;
      const targetTitle = sanitizeText(req.body?.targetTitle, 160) || targetId;
      const reason = sanitizeText(req.body?.reason, 500) || 'Duplicate classification merged into canonical record.';

      if (!sourceId || !targetId || sourceId === targetId) {
        return res.status(400).json({ error: 'Select two distinct discipline records to merge.' });
      }

      const now = new Date().toISOString();
      const existingSource = store.disciplines[sourceId];
      store.disciplines[sourceId] = {
        id: sourceId,
        code: existingSource?.code || sourceId,
        slug: existingSource?.slug || toSlug(sourceTitle),
        title: existingSource?.title || sourceTitle,
        level: existingSource?.level || 'L3',
        entityKind: existingSource?.entityKind || 'discipline',
        parentId: existingSource?.parentId ?? null,
        primaryVolumeId: existingSource?.primaryVolumeId || sanitizeId(req.body?.primaryVolumeId, 80) || 'artopedia-vol-01',
        relatedVolumeIds: existingSource?.relatedVolumeIds || [],
        introduction: existingSource?.introduction || '',
        scopeDefinition: existingSource?.scopeDefinition || '',
        alternativeNames: existingSource?.alternativeNames || [],
        traditions: existingSource?.traditions || [],
        status: 'merged',
        mergedIntoId: targetId,
        disputeOrObsoleteNote: reason,
        researchStatus: existingSource?.researchStatus || 'Taxonomy Indexed — Academic Research Pending',
        isCustom: existingSource?.isCustom,
        updatedAt: now,
        updatedBy: actor.name,
      };

      // Remap child disciplines, articles, and relationships referencing sourceId -> targetId
      let remappedCount = 0;
      for (const d of Object.values(store.disciplines)) {
        if (d.parentId === sourceId && d.id !== targetId) {
          d.parentId = targetId;
          remappedCount++;
        }
      }
      for (const art of Object.values(store.articles)) {
        let changed = false;
        if (art.parentDisciplineId === sourceId) {
          art.parentDisciplineId = targetId;
          changed = true;
        }
        if (art.subDisciplineId === sourceId) {
          art.subDisciplineId = targetId;
          changed = true;
        }
        if (art.associatedArtFormIds.includes(sourceId)) {
          art.associatedArtFormIds = Array.from(
            new Set(art.associatedArtFormIds.map((x) => (x === sourceId ? targetId : x)))
          );
          changed = true;
        }
        if (changed) remappedCount++;
      }

      recomputeSearchDiagnostics(store, actor.name);
      appendAudit(
        store,
        actor,
        'MERGE_DISCIPLINE',
        'discipline',
        sourceId,
        `Merged duplicate record "${sourceTitle}" (${sourceId}) into "${targetTitle}" (${targetId}); remapped ${remappedCount} references.`
      );
      saveStore(store);
      return res.json({ mergedSource: store.disciplines[sourceId], remappedCount });
    }
  );

  // =========================================================================
  // 6. COUNTRY & CULTURAL HERITAGE MANAGEMENT
  // =========================================================================

  app.put(
    '/api/admin/artopedia/countries/:countryId',
    requireCmsAuth,
    requirePermission('manage_countries'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      if (!countryId) return res.status(400).json({ error: 'Invalid country ID.' });

      const existing = store.countryOverrides[countryId];
      const statusRaw = req.body?.researchStatus;
      const researchStatus: CmsCountryMetadataOverride['researchStatus'] =
        statusRaw === 'in_progress' || statusRaw === 'under_review' || statusRaw === 'verified'
          ? statusRaw
          : 'pending';

      const now = new Date().toISOString();
      const updated: CmsCountryMetadataOverride = {
        countryId,
        geographicDescription: sanitizeText(req.body?.geographicDescription, 1500) || existing?.geographicDescription,
        capital: sanitizeText(req.body?.capital, 120) || existing?.capital,
        languages: Array.isArray(req.body?.languages)
          ? sanitizeStringArray(req.body.languages, 25, 80)
          : existing?.languages,
        culturalRegions: sanitizeStringArray(req.body?.culturalRegions, 25, 120),
        culturalCommunities: sanitizeStringArray(req.body?.culturalCommunities, 40, 120),
        heritageRecognitions: sanitizeStringArray(req.body?.heritageRecognitions, 30, 180),
        researchStatus,
        editorialNote: sanitizeText(req.body?.editorialNote, 1500) || undefined,
        associations: existing?.associations ?? [],
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.countryOverrides[countryId] = updated;
      appendAudit(
        store,
        actor,
        'UPDATE_COUNTRY_HERITAGE',
        'country',
        countryId,
        `Updated country metadata & heritage register for ${countryId} (${researchStatus})`
      );
      saveStore(store);
      return res.json({ countryOverride: updated });
    }
  );

  app.post(
    '/api/admin/artopedia/countries/:countryId/associations',
    requireCmsAuth,
    requirePermission('manage_countries'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      const disciplineOrArtFormId = sanitizeId(req.body?.disciplineOrArtFormId, 100);
      const disciplineOrArtFormTitle = sanitizeText(req.body?.disciplineOrArtFormTitle, 160);
      const associationType = req.body?.associationType as CountryArtAssociationType;

      if (!countryId || !disciplineOrArtFormId || !disciplineOrArtFormTitle) {
        return res.status(400).json({ error: 'Country and discipline/art form are required.' });
      }
      if (!VALID_COUNTRY_ASSOC_TYPES.includes(associationType)) {
        return res.status(400).json({ error: 'Valid geographic association classification is required.' });
      }

      const now = new Date().toISOString();
      const existing = store.countryOverrides[countryId] || {
        countryId,
        culturalRegions: [],
        culturalCommunities: [],
        heritageRecognitions: [],
        researchStatus: 'in_progress' as const,
        associations: [],
        updatedAt: now,
        updatedBy: actor.name,
      };

      const verificationRaw = req.body?.verificationStatus;
      const verificationStatus: CmsCountryArtAssociation['verificationStatus'] =
        (actor.role === 'super_admin' ||
          actor.role === 'editor_in_chief' ||
          actor.role === 'cultural_consultant') &&
        (verificationRaw === 'verified' || verificationRaw === 'disputed')
          ? verificationRaw
          : 'pending';

      const assoc: CmsCountryArtAssociation = {
        id: `CAA-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        countryId,
        disciplineOrArtFormId,
        disciplineOrArtFormTitle,
        associationType,
        culturalCommunity: sanitizeText(req.body?.culturalCommunity, 160),
        regionalVariation: sanitizeText(req.body?.regionalVariation, 400),
        historicalBoundaryNote: sanitizeText(req.body?.historicalBoundaryNote, 600),
        heritageRecognition: sanitizeText(req.body?.heritageRecognition, 200) || undefined,
        officialReferenceUrl: sanitizeHttpUrl(req.body?.officialReferenceUrl),
        referenceId: sanitizeId(req.body?.referenceId, 80) || undefined,
        verificationStatus,
        updatedAt: now,
        updatedBy: actor.name,
      };

      existing.associations.unshift(assoc);
      existing.updatedAt = now;
      existing.updatedBy = actor.name;
      store.countryOverrides[countryId] = existing;

      appendAudit(
        store,
        actor,
        'ADD_COUNTRY_ASSOCIATION',
        'country',
        countryId,
        `Linked "${disciplineOrArtFormTitle}" to ${countryId} as ${associationType} (${verificationStatus})`
      );
      saveStore(store);
      return res.status(201).json({ countryOverride: existing, association: assoc });
    }
  );

  app.delete(
    '/api/admin/artopedia/countries/:countryId/associations/:assocId',
    requireCmsAuth,
    requirePermission('manage_countries'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      const assocId = sanitizeId(req.params.assocId, 80);
      const existing = store.countryOverrides[countryId];
      if (!existing) return res.status(404).json({ error: 'Country heritage record not found.' });

      existing.associations = existing.associations.filter((a) => a.id !== assocId);
      existing.updatedAt = new Date().toISOString();
      existing.updatedBy = actor.name;
      appendAudit(
        store,
        actor,
        'REMOVE_COUNTRY_ASSOCIATION',
        'country',
        countryId,
        `Removed country art association ${assocId} from ${countryId}`
      );
      saveStore(store);
      return res.json({ countryOverride: existing });
    }
  );

  // =========================================================================
  // 7, 9 & 14. ACADEMIC ARTICLES, EDITORIAL WORKFLOW & IMMUTABLE VERSIONING
  // =========================================================================

  app.post(
    '/api/admin/artopedia/articles',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const title = sanitizeText(req.body?.title, 200);
      const volumeId = sanitizeId(req.body?.volumeId, 80);
      const parentDisciplineId = sanitizeId(req.body?.parentDisciplineId, 100);
      const articleType = req.body?.articleType as CmsArticleType;

      if (!title) return res.status(400).json({ error: 'Article title is required.' });
      if (!volumeId) return res.status(400).json({ error: 'Associated encyclopedia volume is required.' });
      if (!VALID_ARTICLE_TYPES.includes(articleType)) {
        return res.status(400).json({ error: 'A valid academic article type is required.' });
      }
      if (!checkVolumeScope(actor, volumeId)) {
        return res.status(403).json({ error: 'Volume Editors can only create articles inside assigned volumes.' });
      }

      const now = new Date().toISOString();
      const id = `AO-ART-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const sections = sanitizeArticleSections(req.body?.sections);
      const abstractSec = sections.find((s) => s.key === 'abstract');
      const referenceIds = sanitizeStringArray(req.body?.referenceIds, 100, 80);

      const initialSnapshot: CmsArticleVersionSnapshot = {
        versionNumber: '0.1',
        savedAt: now,
        savedById: actor.id,
        savedByName: actor.name,
        savedByRole: actor.role,
        stageAtSave: 'research_in_progress',
        changeSummary: 'Initial academic article manuscript created.',
        title,
        subtitle: sanitizeText(req.body?.subtitle, 280),
        abstractText: abstractSec?.body || '',
        sections,
        referenceIds,
      };

      const article: CmsArticleRecord = {
        id,
        slug: toSlug(title) + '-' + id.slice(-4).toLowerCase(),
        title,
        subtitle: sanitizeText(req.body?.subtitle, 280),
        alternativeNames: sanitizeStringArray(req.body?.alternativeNames, 20, 120),
        articleType,
        volumeId,
        parentDisciplineId: parentDisciplineId || '',
        subDisciplineId: sanitizeId(req.body?.subDisciplineId, 100) || undefined,
        associatedArtFormIds: sanitizeStringArray(req.body?.associatedArtFormIds, 30, 100),
        countryIds: sanitizeStringArray(req.body?.countryIds, 40, 80),
        culturalTraditions: sanitizeStringArray(req.body?.culturalTraditions, 30, 120),
        keywords: sanitizeStringArray(req.body?.keywords, 30, 80),
        requiresCulturalReview: Boolean(req.body?.requiresCulturalReview),
        culturalSensitivityFlag: sanitizeText(req.body?.culturalSensitivityFlag, 400) || undefined,
        workflowStage: 'research_in_progress',
        authorIds: [actor.id],
        assignedReviewerIds: sanitizeStringArray(req.body?.assignedReviewerIds, 10, 80),
        assignedCulturalConsultantIds: sanitizeStringArray(req.body?.assignedCulturalConsultantIds, 10, 80),
        reviewDeadline: sanitizeText(req.body?.reviewDeadline, 30) || undefined,
        sections,
        referenceIds,
        mediaIds: sanitizeStringArray(req.body?.mediaIds, 40, 80),
        comments: [],
        approvals: [],
        versionNumber: '0.1',
        versionHistory: [initialSnapshot],
        createdAt: now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.articles[id] = article;
      // Sync back-references on references & media
      for (const rId of referenceIds) {
        if (store.references[rId] && !store.references[rId].articleIds.includes(id)) {
          store.references[rId].articleIds.push(id);
        }
      }
      for (const mId of article.mediaIds) {
        if (store.media[mId] && !store.media[mId].associatedArticleIds.includes(id)) {
          store.media[mId].associatedArticleIds.push(id);
        }
      }

      appendAudit(store, actor, 'CREATE_ARTICLE', 'article', id, `Created academic article "${title}" (${id})`);
      saveStore(store);
      return res.status(201).json({ article });
    }
  );

  app.put(
    '/api/admin/artopedia/articles/:id',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const articleId = sanitizeId(req.params.id, 80);
      const existing = store.articles[articleId];
      if (!existing) return res.status(404).json({ error: 'Article not found.' });

      if (!checkVolumeScope(actor, existing.volumeId)) {
        return res.status(403).json({ error: 'Article belongs to a volume outside your editorial scope.' });
      }
      if (
        actor.role === 'researcher' &&
        !existing.authorIds.includes(actor.id) &&
        existing.workflowStage === 'published'
      ) {
        return res.status(403).json({ error: 'Researchers cannot directly edit published articles authored by others.' });
      }

      const expectedVersionNumber = sanitizeText(req.body?.expectedVersionNumber, 20);
      if (
        expectedVersionNumber &&
        !req.body?.forceOverwrite &&
        expectedVersionNumber !== existing.versionNumber
      ) {
        return res.status(409).json({
          error: `Editing conflict detected: server holds revision v${existing.versionNumber} (updated by ${existing.updatedBy}), while your draft was based on v${expectedVersionNumber}. Reload latest version or explicitly confirm overwrite.`,
          currentVersion: existing.versionNumber,
        });
      }

      const title = sanitizeText(req.body?.title, 200) || existing.title;
      const subtitle = sanitizeText(req.body?.subtitle, 280);
      const sections = sanitizeArticleSections(req.body?.sections ?? existing.sections);
      const referenceIds = sanitizeStringArray(req.body?.referenceIds ?? existing.referenceIds, 100, 80);
      const mediaIds = sanitizeStringArray(req.body?.mediaIds ?? existing.mediaIds, 40, 80);
      const isAutosave = Boolean(req.body?.isAutosave);
      const changeSummary =
        sanitizeText(req.body?.changeSummary, 240) ||
        (isAutosave ? 'Autosaved manuscript draft' : 'Saved editorial manuscript revision');

      const now = new Date().toISOString();
      const nextVersion = isAutosave ? existing.versionNumber : bumpVersion(existing.versionNumber, false);

      // Never overwrite history of published articles: record snapshot on every manual save
      const versionHistory = [...existing.versionHistory];
      if (!isAutosave) {
        const abstractSec = sections.find((s) => s.key === 'abstract');
        versionHistory.unshift({
          versionNumber: nextVersion,
          savedAt: now,
          savedById: actor.id,
          savedByName: actor.name,
          savedByRole: actor.role,
          stageAtSave: existing.workflowStage,
          changeSummary,
          title,
          subtitle,
          abstractText: abstractSec?.body || '',
          sections,
          referenceIds,
        });
      }

      const citationStyleRaw = req.body?.citationStyle;
      const citationStyle: CmsCitationStyle =
        citationStyleRaw === 'chicago' || citationStyleRaw === 'apa7'
          ? citationStyleRaw
          : existing.citationStyle || 'apa7';

      const updated: CmsArticleRecord = {
        ...existing,
        title,
        subtitle,
        alternativeNames: sanitizeStringArray(req.body?.alternativeNames ?? existing.alternativeNames, 20, 120),
        articleType: VALID_ARTICLE_TYPES.includes(req.body?.articleType)
          ? req.body.articleType
          : existing.articleType,
        volumeId: sanitizeId(req.body?.volumeId, 80) || existing.volumeId,
        parentDisciplineId:
          req.body?.parentDisciplineId !== undefined
            ? sanitizeId(req.body.parentDisciplineId, 100)
            : existing.parentDisciplineId,
        subDisciplineId:
          req.body?.subDisciplineId !== undefined
            ? sanitizeId(req.body.subDisciplineId, 100) || undefined
            : existing.subDisciplineId,
        associatedArtFormIds: sanitizeStringArray(
          req.body?.associatedArtFormIds ?? existing.associatedArtFormIds,
          30,
          100
        ),
        countryIds: sanitizeStringArray(req.body?.countryIds ?? existing.countryIds, 40, 80),
        culturalTraditions: sanitizeStringArray(
          req.body?.culturalTraditions ?? existing.culturalTraditions,
          30,
          120
        ),
        keywords: sanitizeStringArray(req.body?.keywords ?? existing.keywords, 30, 80),
        requiresCulturalReview:
          req.body?.requiresCulturalReview !== undefined
            ? Boolean(req.body.requiresCulturalReview)
            : existing.requiresCulturalReview,
        culturalSensitivityFlag:
          req.body?.culturalSensitivityFlag !== undefined
            ? sanitizeText(req.body.culturalSensitivityFlag, 400) || undefined
            : existing.culturalSensitivityFlag,
        assignedReviewerIds:
          roleHasPermission(actor.role, 'manage_assignments') && req.body?.assignedReviewerIds !== undefined
            ? sanitizeStringArray(req.body.assignedReviewerIds, 10, 80)
            : existing.assignedReviewerIds,
        assignedCulturalConsultantIds:
          roleHasPermission(actor.role, 'manage_assignments') &&
          req.body?.assignedCulturalConsultantIds !== undefined
            ? sanitizeStringArray(req.body.assignedCulturalConsultantIds, 10, 80)
            : existing.assignedCulturalConsultantIds,
        reviewDeadline:
          req.body?.reviewDeadline !== undefined
            ? sanitizeText(req.body.reviewDeadline, 30) || undefined
            : existing.reviewDeadline,
        sections,
        referenceIds,
        mediaIds,
        linkedResearchRecordIds:
          req.body?.linkedResearchRecordIds !== undefined
            ? sanitizeStringArray(req.body.linkedResearchRecordIds, 20, 80)
            : existing.linkedResearchRecordIds,
        articlePlanId: sanitizeId(req.body?.articlePlanId, 80) || existing.articlePlanId,
        citationStyle,
        expectedWordRange:
          sanitizeText(req.body?.expectedWordRange, 60) || existing.expectedWordRange,
        versionNumber: nextVersion,
        versionHistory: versionHistory.slice(0, 60),
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.articles[articleId] = updated;
      // Sync reference & media links
      for (const ref of Object.values(store.references)) {
        const shouldLink = referenceIds.includes(ref.id);
        const hasLink = ref.articleIds.includes(articleId);
        if (shouldLink && !hasLink) ref.articleIds.push(articleId);
        if (!shouldLink && hasLink) ref.articleIds = ref.articleIds.filter((x) => x !== articleId);
      }
      for (const m of Object.values(store.media)) {
        const shouldLink = mediaIds.includes(m.id);
        const hasLink = m.associatedArticleIds.includes(articleId);
        if (shouldLink && !hasLink) m.associatedArticleIds.push(articleId);
        if (!shouldLink && hasLink) {
          m.associatedArticleIds = m.associatedArticleIds.filter((x) => x !== articleId);
        }
      }

      if (!isAutosave) {
        appendAudit(
          store,
          actor,
          'UPDATE_ARTICLE',
          'article',
          articleId,
          `Saved revision v${nextVersion} of "${title}": ${changeSummary}`
        );
      }
      if (updated.workflowStage === 'published' && store.policies.autoReindexOnPublish) {
        recomputeSearchDiagnostics(store, actor.name);
      }
      saveStore(store);
      return res.json({ article: updated, autosaved: isAutosave });
    }
  );

  // Editorial Workflow Transition (Strict Backend RBAC & Policy Gates)
  app.post(
    '/api/admin/artopedia/articles/:id/transition',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const articleId = sanitizeId(req.params.id, 80);
      const article = store.articles[articleId];
      if (!article) return res.status(404).json({ error: 'Article not found.' });

      const targetStage = req.body?.targetStage as CmsWorkflowStage;
      const decisionNote = sanitizeText(req.body?.note, 1000);
      if (!VALID_STAGES.includes(targetStage)) {
        return res.status(400).json({ error: 'Invalid workflow stage.' });
      }
      if (!checkVolumeScope(actor, article.volumeId)) {
        return res.status(403).json({ error: 'Article is outside your assigned volumes.' });
      }

      const now = new Date().toISOString();

      // Strict role-by-stage backend enforcement
      if (targetStage === 'published') {
        if (article.workflowStage === 'restricted' || article.workflowStage === 'rejected') {
          return res.status(409).json({
            error: `Cannot publish an article currently marked "${article.workflowStage}". Clear restrictions or revise before submission.`,
          });
        }
        if (!roleHasPermission(actor.role, 'publish_articles') || !actor.canPublish) {
          return res.status(403).json({
            error:
              'Unauthorised publication blocked: only Super Administrators or Editors-in-Chief with active publication permission may publish articles.',
          });
        }
        if (store.policies.requireAcademicReviewBeforePublish) {
          const hasAcademicApproval = article.approvals.some(
            (a) => a.stage === 'academic_review' && a.decision === 'approved'
          );
          if (!hasAcademicApproval) {
            return res.status(409).json({
              error:
                'Publishing policy requires an approved Academic Review record before publication.',
            });
          }
        }
        if (store.policies.requireCulturalReviewWhenFlagged && article.requiresCulturalReview) {
          const hasCulturalApproval = article.approvals.some(
            (a) => a.stage === 'cultural_review' && a.decision === 'approved'
          );
          if (!hasCulturalApproval) {
            return res.status(409).json({
              error:
                'This article is flagged for Cultural Review. A Cultural Consultant approval is required before publication.',
            });
          }
        }
        const citationAudit = auditArticleCitationsAndQuality(article, Object.values(store.references));
        if (
          citationAudit.missingFromLibraryIds.length > 0 ||
          citationAudit.flaggedRefIds.length > 0 ||
          citationAudit.unavailableRefIds.length > 0 ||
          citationAudit.blockers.length > 0
        ) {
          return res.status(409).json({
            error: `Publishing blocked by citation integrity checks: ${citationAudit.blockers.join(' ')}`,
          });
        }
        const hasPendingCitationMarker = article.sections.some(
          (s) => s.enabled && !s.isNotApplicable && /\[CITATION NEEDED/i.test(s.body || '')
        );
        if (hasPendingCitationMarker) {
          return res.status(409).json({
            error:
              'Publishing blocked: manuscript still contains [CITATION NEEDED] markers awaiting verified references.',
          });
        }
        if (store.policies.blockPublishWithUnverifiedCitations) {
          const linkedRefs = article.referenceIds
            .map((rid) => store.references[rid])
            .filter(Boolean);
          const verifiedRefs = linkedRefs.filter((r) => r.verificationStatus === 'verified');
          const unverifiedRefs = linkedRefs.filter((r) => r.verificationStatus !== 'verified');
          if (verifiedRefs.length === 0) {
            return res.status(409).json({
              error:
                'Publishing blocked: at least one verified scholarly reference must be attached and cited.',
            });
          }
          if (unverifiedRefs.length > 0) {
            return res.status(409).json({
              error: `Publishing blocked: ${unverifiedRefs.length} linked bibliography reference(s) are not yet verified.`,
            });
          }
        }
        const communityGate = isCommunityKnowledgeBlockedFromPublic(article.communityKnowledge);
        if (communityGate.blocked) {
          return res.status(409).json({
            error: communityGate.reason || 'Publishing blocked by community knowledge access permissions.',
          });
        }
        if (store.policies.blockPublishWithUnclearedMedia) {
          const unclearedMedia = article.mediaIds
            .map((mid) => store.media[mid])
            .filter((m) => m && !isMediaClearedForPublic(m.permissionStatus));
          if (unclearedMedia.length > 0) {
            return res.status(409).json({
              error: `Publishing blocked: ${unclearedMedia.length} attached media asset(s) lack public copyright clearance.`,
            });
          }
        }
      } else if (targetStage === 'archived' || targetStage === 'restricted') {
        if (
          !roleHasPermission(actor.role, 'archive_articles') &&
          !roleHasPermission(actor.role, 'review_cultural') &&
          !roleHasPermission(actor.role, 'publish_articles')
        ) {
          return res.status(403).json({ error: 'Insufficient permissions to restrict or archive articles.' });
        }
      } else if (targetStage === 'rejected') {
        if (!roleHasPermission(actor.role, 'review_editorial') && !roleHasPermission(actor.role, 'publish_articles')) {
          return res.status(403).json({ error: 'Only Editors-in-Chief, Volume Editors, or Super Administrators may reject articles.' });
        }
      } else if (targetStage === 'approved') {
        if (!roleHasPermission(actor.role, 'review_editorial') && !roleHasPermission(actor.role, 'publish_articles')) {
          return res.status(403).json({ error: 'Only Editors-in-Chief, Volume Editors, or Super Administrators may approve drafts.' });
        }
        if (store.policies.blockPublishWithUnverifiedCitations) {
          const linkedRefs = article.referenceIds
            .map((rid) => store.references[rid])
            .filter(Boolean);
          const hasVerifiedRef = linkedRefs.some((r) => r.verificationStatus === 'verified');
          const hasPendingMarker = article.sections.some(
            (s) => s.enabled && !s.isNotApplicable && /\[CITATION NEEDED/i.test(s.body || '')
          );
          if (!hasVerifiedRef || hasPendingMarker) {
            return res.status(409).json({
              error:
                'Editorial Approval blocked: attach verified bibliography references and resolve [CITATION NEEDED] markers first.',
            });
          }
        }
      } else if (targetStage === 'editorial_review') {
        const allowed =
          roleHasPermission(actor.role, 'review_academic') ||
          roleHasPermission(actor.role, 'review_cultural') ||
          roleHasPermission(actor.role, 'approve_for_editorial');
        if (!allowed) {
          return res.status(403).json({ error: 'Insufficient permissions to advance article to Editorial Review.' });
        }
      } else if (targetStage === 'requires_revision') {
        const allowed =
          roleHasPermission(actor.role, 'review_academic') ||
          roleHasPermission(actor.role, 'review_cultural') ||
          roleHasPermission(actor.role, 'review_editorial');
        if (!allowed) {
          return res.status(403).json({ error: 'Only reviewers or editors can request revisions.' });
        }
      } else if (
        targetStage === 'academic_review' ||
        targetStage === 'cultural_review' ||
        targetStage === 'draft_completed' ||
        targetStage === 'research_in_progress' ||
        targetStage === 'research_planned'
      ) {
        if (
          !roleHasPermission(actor.role, 'draft_articles') &&
          !roleHasPermission(actor.role, 'review_academic') &&
          !roleHasPermission(actor.role, 'review_cultural') &&
          !roleHasPermission(actor.role, 'review_editorial')
        ) {
          return res.status(403).json({ error: 'Insufficient permissions to update this workflow stage.' });
        }
      }

      // Record explicit approval/review decision where applicable
      let approvalStage: CmsApprovalRecord['stage'] | null = null;
      let approvalDecision: CmsApprovalRecord['decision'] = 'approved';

      if (article.workflowStage === 'academic_review' && (targetStage === 'cultural_review' || targetStage === 'editorial_review' || targetStage === 'approved')) {
        approvalStage = 'academic_review';
      } else if (article.workflowStage === 'cultural_review' && (targetStage === 'editorial_review' || targetStage === 'approved')) {
        approvalStage = 'cultural_review';
      } else if (targetStage === 'approved') {
        approvalStage = 'editorial_review';
      } else if (targetStage === 'published') {
        approvalStage = 'publication';
      } else if (targetStage === 'rejected') {
        approvalStage = 'editorial_review';
        approvalDecision = 'rejected';
      } else if (targetStage === 'requires_revision') {
        approvalStage =
          actor.role === 'cultural_consultant'
            ? 'cultural_review'
            : actor.role === 'academic_reviewer'
            ? 'academic_review'
            : 'editorial_review';
        approvalDecision = 'revision_requested';
      }

      if (approvalStage) {
        article.approvals.unshift({
          id: `APR-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          stage: approvalStage,
          decision: approvalDecision,
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          notes: decisionNote || `Transitioned from ${article.workflowStage} to ${targetStage}`,
          timestamp: now,
        });
      }

      const previousStage = article.workflowStage;
      article.workflowStage = targetStage;
      article.updatedAt = now;
      article.updatedBy = actor.name;

      if (targetStage === 'published') {
        article.versionNumber = bumpVersion(article.versionNumber, true);
        article.originalPublishedAt = article.originalPublishedAt || now;
        article.lastReviewedAt = now;
        const nextReview = new Date();
        nextReview.setMonth(nextReview.getMonth() + (store.policies.periodicReviewCycleMonths || 24));
        article.nextPeriodicReviewAt = nextReview.toISOString();

        const abstractSec = article.sections.find((s) => s.key === 'abstract');
        article.versionHistory.unshift({
          versionNumber: article.versionNumber,
          savedAt: now,
          savedById: actor.id,
          savedByName: actor.name,
          savedByRole: actor.role,
          stageAtSave: 'published',
          changeSummary: decisionNote || `Published v${article.versionNumber} to Artopedia.`,
          title: article.title,
          subtitle: article.subtitle,
          abstractText: abstractSec?.body || '',
          sections: JSON.parse(JSON.stringify(article.sections)),
          referenceIds: [...article.referenceIds],
        });
      } else if (targetStage === 'archived') {
        article.archivedAt = now;
      }

      if (store.policies.autoReindexOnPublish && (targetStage === 'published' || previousStage === 'published')) {
        recomputeSearchDiagnostics(store, actor.name);
      }

      appendAudit(
        store,
        actor,
        'TRANSITION_ARTICLE_STAGE',
        'article',
        article.id,
        `Moved "${article.title}" from ${previousStage} → ${targetStage}${decisionNote ? ` (${decisionNote})` : ''}`
      );
      saveStore(store);
      return res.json({ article });
    }
  );

  app.post(
    '/api/admin/artopedia/articles/:id/comments',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const articleId = sanitizeId(req.params.id, 80);
      const article = store.articles[articleId];
      if (!article) return res.status(404).json({ error: 'Article not found.' });

      const message = sanitizeText(req.body?.message, 2000);
      if (!message) return res.status(400).json({ error: 'Review comment text is required.' });

      const catRaw = req.body?.category;
      const category: CmsArticleComment['category'] =
        catRaw === 'academic' ||
        catRaw === 'cultural' ||
        catRaw === 'editorial' ||
        catRaw === 'correction_request' ||
        catRaw === 'sensitive_knowledge_flag'
          ? catRaw
          : actor.role === 'cultural_consultant'
          ? 'cultural'
          : actor.role === 'academic_reviewer'
          ? 'academic'
          : 'editorial';

      const comment: CmsArticleComment = {
        id: `CMT-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        authorId: actor.id,
        authorName: actor.name,
        authorRole: actor.role,
        category,
        sectionKey: sanitizeId(req.body?.sectionKey, 60) || undefined,
        message,
        resolved: false,
        createdAt: new Date().toISOString(),
      };

      article.comments.unshift(comment);
      if (category === 'sensitive_knowledge_flag') {
        article.requiresCulturalReview = true;
        article.culturalSensitivityFlag = message.slice(0, 360);
      }
      article.updatedAt = comment.createdAt;

      appendAudit(
        store,
        actor,
        'ADD_REVIEW_COMMENT',
        'article',
        article.id,
        `Added ${category} comment on "${article.title}"`
      );
      saveStore(store);
      return res.status(201).json({ article, comment });
    }
  );

  app.post(
    '/api/admin/artopedia/articles/:id/restore-version',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      if (
        !roleHasPermission(actor.role, 'review_editorial') &&
        !roleHasPermission(actor.role, 'publish_articles')
      ) {
        return res.status(403).json({
          error: 'Only authorised editors (Volume Editor, Editor-in-Chief, Super Admin) can restore previous versions.',
        });
      }

      const articleId = sanitizeId(req.params.id, 80);
      const versionNumber = sanitizeText(req.body?.versionNumber, 20);
      const article = store.articles[articleId];
      if (!article) return res.status(404).json({ error: 'Article not found.' });

      const targetSnap = article.versionHistory.find((v) => v.versionNumber === versionNumber);
      if (!targetSnap) return res.status(404).json({ error: 'Requested version snapshot not found.' });

      const now = new Date().toISOString();
      const restoredVersion = bumpVersion(article.versionNumber, false);

      article.title = targetSnap.title;
      article.subtitle = targetSnap.subtitle;
      article.sections = JSON.parse(JSON.stringify(targetSnap.sections));
      article.referenceIds = [...targetSnap.referenceIds];
      article.versionNumber = restoredVersion;
      article.updatedAt = now;
      article.updatedBy = actor.name;

      // Preserve history immutably by adding a new restored revision entry
      article.versionHistory.unshift({
        versionNumber: restoredVersion,
        savedAt: now,
        savedById: actor.id,
        savedByName: actor.name,
        savedByRole: actor.role,
        stageAtSave: article.workflowStage,
        changeSummary: `Restored content from historical snapshot v${targetSnap.versionNumber}`,
        title: article.title,
        subtitle: article.subtitle,
        abstractText: targetSnap.abstractText,
        sections: JSON.parse(JSON.stringify(article.sections)),
        referenceIds: [...article.referenceIds],
      });

      appendAudit(
        store,
        actor,
        'RESTORE_ARTICLE_VERSION',
        'article',
        article.id,
        `Restored "${article.title}" from v${targetSnap.versionNumber} into new revision v${restoredVersion}`
      );
      saveStore(store);
      return res.json({ article });
    }
  );

  // =========================================================================
  // 8. RESEARCH REFERENCE LIBRARY (Deduplicated, Verified, Reusable)
  // =========================================================================

  app.post(
    '/api/admin/artopedia/references',
    requireCmsAuth,
    requirePermission('manage_references'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const authorOrOrganization = sanitizeText(req.body?.authorOrOrganization, 200);
      const publicationTitle = sanitizeText(req.body?.publicationTitle, 280);
      const sourceType = req.body?.sourceType as CmsReferenceSourceType;
      const identifier = sanitizeText(req.body?.identifier, 120);

      if (!authorOrOrganization || !publicationTitle) {
        return res.status(400).json({ error: 'Author/organisation and publication title are required.' });
      }
      if (!VALID_REF_TYPES.includes(sourceType)) {
        return res.status(400).json({ error: 'Valid reference source type is required.' });
      }

      const providedId = sanitizeId(req.body?.id, 80);
      const existing = providedId ? store.references[providedId] : undefined;

      // Duplicate detection (by ISBN/DOI/archival identifier or exact title + author)
      const normalizedTitle = publicationTitle.toLowerCase();
      const normalizedAuthor = authorOrOrganization.toLowerCase();
      const normalizedId = identifier.toLowerCase();
      const duplicate = Object.values(store.references).find((r) => {
        if (existing && r.id === existing.id) return false;
        if (normalizedId && r.identifier.toLowerCase() === normalizedId) return true;
        return (
          r.publicationTitle.toLowerCase() === normalizedTitle &&
          r.authorOrOrganization.toLowerCase() === normalizedAuthor
        );
      });
      if (duplicate) {
        return res.status(409).json({
          error: `Duplicate reference detected: already registered as ${duplicate.id} ("${duplicate.publicationTitle}"). Reuse the existing reference ID instead.`,
        });
      }

      const now = new Date().toISOString();
      const id =
        existing?.id || `AO-REF-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const canVerify = roleHasPermission(actor.role, 'verify_references');
      const reqVerif = req.body?.verificationStatus;
      const verificationStatus: CmsReferenceRecord['verificationStatus'] =
        canVerify &&
        (reqVerif === 'verified' ||
          reqVerif === 'flagged' ||
          reqVerif === 'unavailable' ||
          reqVerif === 'unverified')
          ? reqVerif
          : existing?.verificationStatus ?? 'unverified';

      const validSourceCats: CmsSourceCategory[] = [
        'international_organisation',
        'academic_source',
        'national_regional_source',
        'primary_source',
      ];
      const validReliability: CmsSourceReliability[] = [
        'primary_authoritative',
        'peer_reviewed_scholarly',
        'institutional_official',
        'secondary_contextual',
        'requires_corroboration',
      ];
      const reqCat = req.body?.sourceCategory as CmsSourceCategory;
      const sourceCategory: CmsSourceCategory | undefined = validSourceCats.includes(reqCat)
        ? reqCat
        : existing?.sourceCategory;
      const reqRel = req.body?.reliabilityAssessment as CmsSourceReliability;
      const reliabilityAssessment: CmsSourceReliability | undefined = validReliability.includes(reqRel)
        ? reqRel
        : existing?.reliabilityAssessment;
      const researchRecordIds = sanitizeStringArray(
        req.body?.researchRecordIds ?? existing?.researchRecordIds ?? [],
        40,
        80
      );

      const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
      const cleanUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : undefined;
      if (rawUrl && !cleanUrl) {
        return res.status(400).json({ error: 'Invalid reference URL: only http:// or https:// links are accepted.' });
      }

      const tierRaw = Number(req.body?.sourceTierRank ?? existing?.sourceTierRank);
      const sourceTierRank =
        Number.isFinite(tierRaw) && tierRaw >= 1 && tierRaw <= 12 ? tierRaw : existing?.sourceTierRank;

      const record: CmsReferenceRecord = {
        id,
        authorOrOrganization,
        publicationTitle,
        sourceType,
        sourceCategory,
        sourceSubCategory: sanitizeText(req.body?.sourceSubCategory ?? existing?.sourceSubCategory, 120) || undefined,
        sourceTierRank,
        publisherOrJournal: sanitizeText(req.body?.publisherOrJournal, 200),
        publicationYear: sanitizeText(req.body?.publicationYear, 20),
        identifier,
        countryOrRegion: sanitizeText(req.body?.countryOrRegion ?? existing?.countryOrRegion, 160) || undefined,
        url: cleanUrl,
        accessDate: sanitizeText(req.body?.accessDate, 30) || undefined,
        relevantPagesOrSections:
          sanitizeText(req.body?.relevantPagesOrSections ?? existing?.relevantPagesOrSections, 200) || undefined,
        researchNotes: sanitizeText(req.body?.researchNotes ?? existing?.researchNotes, 2000) || undefined,
        articleIds: existing?.articleIds ?? sanitizeStringArray(req.body?.articleIds, 40, 80),
        researchRecordIds,
        reliabilityAssessment,
        claimNotes: sanitizeText(req.body?.claimNotes ?? existing?.claimNotes, 1000) || undefined,
        verificationStatus,
        verifiedBy: verificationStatus === 'verified' ? actor.name : existing?.verifiedBy,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      store.references[id] = record;
      for (const recId of researchRecordIds) {
        const resRec = store.researchRecords[recId];
        if (resRec) {
          if (!resRec.referenceIds.includes(id)) resRec.referenceIds.push(id);
          if (!resRec.dossier.supportingReferenceIds.includes(id)) {
            resRec.dossier.supportingReferenceIds.push(id);
          }
          resRec.verification.source.sourcesCollected = true;
          if (sourceCategory === 'primary_source') {
            resRec.verification.source.primarySourcesIdentified = true;
          }
          if (sourceCategory === 'academic_source') {
            resRec.verification.source.academicSourcesChecked = true;
          }
          resRec.updatedAt = now;
        }
      }
      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_REFERENCE' : 'CREATE_REFERENCE',
        'reference',
        id,
        `${existing ? 'Updated' : 'Added'} reference "${publicationTitle}" (${verificationStatus})`
      );
      saveStore(store);
      return res.status(existing ? 200 : 201).json({ reference: record });
    }
  );

  app.post(
    '/api/admin/artopedia/references/:id/verify',
    requireCmsAuth,
    requirePermission('verify_references'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const refId = sanitizeId(req.params.id, 80);
      const ref = store.references[refId];
      if (!ref) return res.status(404).json({ error: 'Reference not found.' });

      const status = req.body?.verificationStatus;
      if (
        status !== 'verified' &&
        status !== 'unverified' &&
        status !== 'unavailable' &&
        status !== 'flagged'
      ) {
        return res.status(400).json({ error: 'Invalid verification status.' });
      }
      ref.verificationStatus = status;
      ref.verifiedBy = status === 'verified' ? actor.name : undefined;
      ref.updatedAt = new Date().toISOString();

      appendAudit(
        store,
        actor,
        'VERIFY_REFERENCE',
        'reference',
        refId,
        `Marked reference ${refId} as ${status}`
      );
      saveStore(store);
      return res.json({ reference: ref });
    }
  );

  app.delete(
    '/api/admin/artopedia/references/:id',
    requireCmsAuth,
    requirePermission('manage_references'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const refId = sanitizeId(req.params.id, 80);
      const ref = store.references[refId];
      if (!ref) return res.status(404).json({ error: 'Reference not found.' });
      if (ref.articleIds.length > 0) {
        return res.status(409).json({
          error: `Cannot delete reference ${refId}: currently cited by ${ref.articleIds.length} article(s).`,
        });
      }
      delete store.references[refId];
      appendAudit(store, actor, 'DELETE_REFERENCE', 'reference', refId, `Deleted unreferenced bibliography item ${refId}`);
      saveStore(store);
      return res.json({ ok: true });
    }
  );

  // =========================================================================
  // 10. RESEARCH ASSIGNMENTS
  // =========================================================================

  app.post(
    '/api/admin/artopedia/assignments',
    requireCmsAuth,
    requirePermission('manage_assignments'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const title = sanitizeText(req.body?.title, 200);
      const isOpenOpportunity = Boolean(req.body?.isOpenOpportunity);
      const assignedResearcherId = sanitizeId(req.body?.assignedResearcherId, 80);
      const targetDate = sanitizeText(req.body?.targetDate, 30);

      if (!title || !targetDate || (!isOpenOpportunity && !assignedResearcherId)) {
        return res.status(400).json({
          error:
            'Assignment title, target date, and either an assigned contributor or Open Opportunity mode are required.',
        });
      }

      const providedId = sanitizeId(req.body?.id, 80);
      const existing = providedId ? store.assignments[providedId] : undefined;
      const id = existing?.id || `AO-RES-${Date.now().toString(36).toUpperCase()}`;
      const now = new Date().toISOString();

      const validStatuses: CmsAssignmentStatus[] = [
        'available',
        'invited',
        'accepted',
        'in_progress',
        'submitted',
        'under_review',
        'revision_required',
        'approved',
        'published',
        'closed',
        'planned',
        'in_review',
        'completed',
        'reassigned',
      ];
      const statusRaw = req.body?.status as CmsAssignmentStatus;
      const status: CmsResearchAssignment['status'] = validStatuses.includes(statusRaw)
        ? statusRaw
        : isOpenOpportunity
        ? 'available'
        : existing?.status ?? 'invited';

      const priorityRaw = req.body?.priority;
      const priority: CmsResearchAssignment['priority'] =
        priorityRaw === 'high' || priorityRaw === 'medium' || priorityRaw === 'low'
          ? priorityRaw
          : existing?.priority ?? 'medium';
      const artTypeRaw = req.body?.articleTypeTarget as CmsArticleType;

      const record: CmsResearchAssignment = {
        id,
        title,
        scopeDescription: sanitizeText(req.body?.scopeDescription, 2000),
        volumeId: sanitizeId(req.body?.volumeId, 80) || undefined,
        disciplineId: sanitizeId(req.body?.disciplineId, 100) || undefined,
        countryId: sanitizeId(req.body?.countryId, 80) || undefined,
        regionScope: sanitizeText(req.body?.regionScope, 120) || undefined,
        researchRecordId: sanitizeId(req.body?.researchRecordId, 80) || undefined,
        articleId: sanitizeId(req.body?.articleId, 80) || undefined,
        articleTypeTarget: VALID_ARTICLE_TYPES.includes(artTypeRaw) ? artTypeRaw : existing?.articleTypeTarget,
        priority,
        assignedResearcherId: assignedResearcherId || '',
        assignedReviewerId: sanitizeId(req.body?.assignedReviewerId, 80) || undefined,
        assignedByEditorId: existing?.assignedByEditorId || actor.id,
        isOpenOpportunity,
        eligibleCategories: sanitizeStringArray(req.body?.eligibleCategories, 16, 60) as CmsContributorCategory[],
        invitedContributorIds: sanitizeStringArray(req.body?.invitedContributorIds, 20, 80),
        linkedSubmissionId: sanitizeId(req.body?.linkedSubmissionId, 80) || existing?.linkedSubmissionId,
        deliverables: sanitizeStringArray(req.body?.deliverables, 20, 200),
        referenceIds: sanitizeStringArray(req.body?.referenceIds ?? existing?.referenceIds ?? [], 40, 80),
        guidelines: sanitizeText(req.body?.guidelines, 3000),
        targetDate,
        status,
        progressNotes: sanitizeText(req.body?.progressNotes, 2000),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
      };

      store.assignments[id] = record;
      // Notify assigned or invited contributors if they have contributor profiles
      const notifyIds = Array.from(
        new Set([record.assignedResearcherId, ...(record.invitedContributorIds || [])].filter(Boolean))
      );
      for (const targetConId of notifyIds) {
        const prof =
          store.contributorProfiles[targetConId] ||
          Object.values(store.contributorProfiles).find((p) => p.cmsContributorId === targetConId);
        if (prof) {
          const ntfId = `AO-NTF-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
          store.notifications[ntfId] = {
            id: ntfId,
            recipientAoUserId: prof.aoUserId,
            recipientContributorId: prof.id,
            eventType: 'research_invitation',
            title: `Research Assignment: ${record.title}`,
            message: `You have been invited/assigned to "${record.title}" (Target: ${record.targetDate}).`,
            targetPath: '/artopedia/contributor/dashboard',
            isRead: false,
            createdAt: now,
          };
        }
      }

      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_ASSIGNMENT' : 'CREATE_ASSIGNMENT',
        'assignment',
        id,
        `${existing ? 'Updated' : 'Created'} research assignment "${title}" (${status})`
      );
      saveStore(store);
      return res.status(existing ? 200 : 201).json({ assignment: record });
    }
  );

  app.patch(
    '/api/admin/artopedia/assignments/:id/progress',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const id = sanitizeId(req.params.id, 80);
      const existing = store.assignments[id];
      if (!existing) return res.status(404).json({ error: 'Assignment not found.' });

      if (
        existing.assignedResearcherId !== actor.id &&
        !roleHasPermission(actor.role, 'manage_assignments')
      ) {
        return res.status(403).json({ error: 'Only the assigned researcher or an editor may update progress.' });
      }

      const validStatuses: CmsAssignmentStatus[] = [
        'available',
        'invited',
        'accepted',
        'in_progress',
        'submitted',
        'under_review',
        'revision_required',
        'approved',
        'published',
        'closed',
        'planned',
        'in_review',
        'completed',
        'reassigned',
      ];
      const statusRaw = req.body?.status as CmsAssignmentStatus;
      if (validStatuses.includes(statusRaw)) {
        if (
          ['approved', 'published', 'completed', 'closed'].includes(statusRaw) &&
          !roleHasPermission(actor.role, 'manage_assignments')
        ) {
          return res.status(403).json({ error: 'Only editors can approve, publish, or complete research assignments.' });
        }
        existing.status = statusRaw;
      }
      if (req.body?.progressNotes !== undefined) {
        existing.progressNotes = sanitizeText(req.body.progressNotes, 2000);
      }
      existing.updatedAt = new Date().toISOString();

      appendAudit(
        store,
        actor,
        'UPDATE_ASSIGNMENT_PROGRESS',
        'assignment',
        id,
        `Updated assignment "${existing.title}" → ${existing.status}`
      );
      saveStore(store);
      return res.json({ assignment: existing });
    }
  );

  // =========================================================================
  // 11. KNOWLEDGE RELATIONSHIPS
  // =========================================================================

  app.post(
    '/api/admin/artopedia/relationships',
    requireCmsAuth,
    requirePermission('manage_relationships'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const sourceId = sanitizeId(req.body?.sourceId, 100);
      const sourceType = sanitizeId(req.body?.sourceType, 60);
      const targetId = sanitizeId(req.body?.targetId, 100);
      const targetType = sanitizeId(req.body?.targetType, 60);
      const relationshipType = sanitizeId(req.body?.relationshipType, 60);

      if (!sourceId || !targetId || !relationshipType) {
        return res.status(400).json({ error: 'Source record, target record, and relationship type are required.' });
      }
      if (sourceId === targetId) {
        return res.status(400).json({ error: 'Self-referential relationships are not permitted.' });
      }

      const providedId = sanitizeId(req.body?.id, 80);
      const existing = providedId ? store.relationships[providedId] : undefined;

      const duplicate = Object.values(store.relationships).find((r) => {
        if (existing && r.id === existing.id) return false;
        return (
          r.sourceId === sourceId &&
          r.targetId === targetId &&
          r.relationshipType === relationshipType
        );
      });
      if (duplicate) {
        return res.status(409).json({ error: `Duplicate relationship already exists (${duplicate.id}).` });
      }

      const canApprove = roleHasPermission(actor.role, 'approve_relationships');
      const reqApproval = req.body?.editorialApprovalStatus;
      const editorialApprovalStatus: CmsKnowledgeRelationship['editorialApprovalStatus'] =
        canApprove && (reqApproval === 'approved' || reqApproval === 'rejected')
          ? reqApproval
          : 'pending-review';
      const verificationStatus: CmsKnowledgeRelationship['verificationStatus'] =
        canApprove && req.body?.verificationStatus === 'verified'
          ? 'verified'
          : 'pending-verification';

      const now = new Date().toISOString();
      const id = existing?.id || `AO-REL-${Date.now().toString(36).toUpperCase()}`;

      const record: CmsKnowledgeRelationship = {
        id,
        sourceId,
        sourceType: sourceType || 'article',
        targetId,
        targetType: targetType || 'discipline',
        relationshipType,
        directional: Boolean(req.body?.directional ?? true),
        description: sanitizeText(req.body?.description, 800),
        sourceReferenceId: sanitizeId(req.body?.sourceReferenceId, 80) || undefined,
        sourceReferenceNote: sanitizeText(req.body?.sourceReferenceNote, 400) || undefined,
        verificationStatus,
        editorialApprovalStatus,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.relationships[id] = record;
      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_RELATIONSHIP' : 'CREATE_RELATIONSHIP',
        'relationship',
        id,
        `${sourceId} —[${relationshipType}]→ ${targetId} (${editorialApprovalStatus})`
      );
      saveStore(store);
      return res.status(existing ? 200 : 201).json({ relationship: record });
    }
  );

  app.post(
    '/api/admin/artopedia/relationships/:id/decision',
    requireCmsAuth,
    requirePermission('approve_relationships'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const relId = sanitizeId(req.params.id, 80);
      const rel = store.relationships[relId];
      if (!rel) return res.status(404).json({ error: 'Relationship not found.' });

      const decision = req.body?.decision;
      if (decision !== 'approved' && decision !== 'rejected' && decision !== 'pending-review') {
        return res.status(400).json({ error: 'Invalid approval decision.' });
      }
      rel.editorialApprovalStatus = decision;
      rel.verificationStatus = decision === 'approved' ? 'verified' : 'pending-verification';
      rel.updatedAt = new Date().toISOString();
      rel.updatedBy = actor.name;

      appendAudit(
        store,
        actor,
        'DECIDE_RELATIONSHIP',
        'relationship',
        relId,
        `Marked relationship ${relId} (${rel.sourceId} → ${rel.targetId}) as ${decision}`
      );
      saveStore(store);
      return res.json({ relationship: rel });
    }
  );

  app.delete(
    '/api/admin/artopedia/relationships/:id',
    requireCmsAuth,
    requirePermission('approve_relationships'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const relId = sanitizeId(req.params.id, 80);
      if (!store.relationships[relId]) return res.status(404).json({ error: 'Relationship not found.' });
      delete store.relationships[relId];
      appendAudit(store, actor, 'DELETE_RELATIONSHIP', 'relationship', relId, `Removed relationship ${relId}`);
      saveStore(store);
      return res.json({ ok: true });
    }
  );

  // =========================================================================
  // 12. SEARCH INDEX MANAGEMENT
  // =========================================================================

  app.post(
    '/api/admin/artopedia/search-index/rebuild',
    requireCmsAuth,
    requirePermission('manage_search_index'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      recomputeSearchDiagnostics(store, actor.name);
      appendAudit(
        store,
        actor,
        'REBUILD_SEARCH_INDEX',
        'search_index',
        'global-index',
        `Rebuilt Artopedia public search index (${store.searchIndex.indexedPublicArticleCount} published articles, ${store.searchIndex.diagnostics.length} diagnostics)`
      );
      saveStore(store);
      return res.json({ searchIndex: store.searchIndex });
    }
  );

  app.post(
    '/api/admin/artopedia/search-index/synonyms',
    requireCmsAuth,
    requirePermission('manage_search_index'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const canonicalTerm = sanitizeText(req.body?.canonicalTerm, 120);
      const synonyms = sanitizeStringArray(req.body?.synonyms, 25, 100);
      if (!canonicalTerm || synonyms.length === 0) {
        return res.status(400).json({ error: 'Canonical term and at least one alternative title/synonym are required.' });
      }
      const syn: CmsSearchSynonym = {
        id: `SYN-${Date.now().toString(36).toUpperCase()}`,
        canonicalTerm,
        synonyms,
        targetRecordId: sanitizeId(req.body?.targetRecordId, 100) || undefined,
        updatedAt: new Date().toISOString(),
        updatedBy: actor.name,
      };
      store.searchIndex.synonyms.unshift(syn);
      appendAudit(
        store,
        actor,
        'ADD_SEARCH_SYNONYM',
        'search_index',
        syn.id,
        `Added search synonyms for "${canonicalTerm}": ${synonyms.join(', ')}`
      );
      saveStore(store);
      return res.status(201).json({ searchIndex: store.searchIndex, synonym: syn });
    }
  );

  app.delete(
    '/api/admin/artopedia/search-index/synonyms/:id',
    requireCmsAuth,
    requirePermission('manage_search_index'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const id = sanitizeId(req.params.id, 80);
      store.searchIndex.synonyms = store.searchIndex.synonyms.filter((s) => s.id !== id);
      appendAudit(store, actor, 'DELETE_SEARCH_SYNONYM', 'search_index', id, `Removed search synonym ${id}`);
      saveStore(store);
      return res.json({ searchIndex: store.searchIndex });
    }
  );

  app.post(
    '/api/admin/artopedia/search-index/exclude',
    requireCmsAuth,
    requirePermission('manage_search_index'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const recordId = sanitizeId(req.body?.recordId, 100);
      const exclude = Boolean(req.body?.exclude);
      if (!recordId) return res.status(400).json({ error: 'Record ID is required.' });

      if (exclude) {
        if (!store.searchIndex.excludedRecordIds.includes(recordId)) {
          store.searchIndex.excludedRecordIds.push(recordId);
        }
      } else {
        store.searchIndex.excludedRecordIds = store.searchIndex.excludedRecordIds.filter(
          (id) => id !== recordId
        );
      }
      recomputeSearchDiagnostics(store, actor.name);
      appendAudit(
        store,
        actor,
        exclude ? 'EXCLUDE_FROM_SEARCH' : 'RESTORE_TO_SEARCH',
        'search_index',
        recordId,
        `${exclude ? 'Excluded' : 'Re-included'} ${recordId} in public search index`
      );
      saveStore(store);
      return res.json({ searchIndex: store.searchIndex });
    }
  );

  // =========================================================================
  // 13. MEDIA & IMAGE LIBRARY (Validated Raster Upload + Rights Enforcement)
  // =========================================================================

  app.post(
    '/api/admin/artopedia/media/upload',
    express.json({ limit: '8mb' }),
    requireCmsAuth,
    requirePermission('upload_media'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
      const fileName = sanitizeText(req.body?.fileName, 160);
      const caption = sanitizeText(req.body?.caption, 600);
      const altText = sanitizeText(req.body?.altText, 300);
      const creatorOrPhotographer = sanitizeText(req.body?.creatorOrPhotographer, 160);
      const copyrightOwner = sanitizeText(req.body?.copyrightOwner, 160);
      const licenceType = sanitizeText(req.body?.licenceType, 160);
      const category = req.body?.category as CmsMediaCategory;
      const requestedPermission = req.body?.permissionStatus as CmsMediaPermissionStatus;

      if (!fileName || !caption || !altText || !copyrightOwner || !licenceType) {
        return res.status(400).json({
          error: 'Filename, caption, alt text, copyright owner, and licence type are required.',
        });
      }
      if (!VALID_MEDIA_CATEGORIES.includes(category)) {
        return res.status(400).json({ error: 'Valid media category is required.' });
      }

      const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        return res.status(400).json({
          error: 'Only JPEG, PNG, and WebP raster images are permitted for secure Artopedia media uploads.',
        });
      }

      const mimeType = match[1];
      const base64Body = match[2];
      const buffer = Buffer.from(base64Body, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        return res.status(413).json({ error: 'Image size must be between 1 byte and 5 MB.' });
      }
      if (!validateRasterMagicBytes(buffer, mimeType)) {
        return res.status(400).json({
          error: 'Uploaded file signature does not match the declared image format.',
        });
      }

      const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
      const id = `AO-MED-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const storedFileName = `${id.toLowerCase()}.${ext}`;

      const safeMediaDir = ensureSafePath(DATA_BASE_DIR, CMS_MEDIA_DIR);
      if (!fs.existsSync(safeMediaDir)) {
        fs.mkdirSync(safeMediaDir, { recursive: true });
      }
      const targetFile = ensureSafePath(safeMediaDir, path.join(safeMediaDir, storedFileName));
      fs.writeFileSync(targetFile, buffer);

      const canApproveRights = roleHasPermission(actor.role, 'approve_media_rights');
      const permissionStatus: CmsMediaPermissionStatus =
        canApproveRights && VALID_MEDIA_PERMISSIONS.includes(requestedPermission)
          ? requestedPermission
          : 'pending_clearance';

      const now = new Date().toISOString();
      const validMediaKinds = ['artwork', 'diagram', 'map', 'timeline', 'technique_process', 'archival_scan'];
      const mediaKind = validMediaKinds.includes(req.body?.mediaKind) ? req.body.mediaKind : undefined;
      const asset: CmsMediaAsset = {
        id,
        title: sanitizeText(req.body?.title, 200) || undefined,
        description: sanitizeText(req.body?.description, 1000) || undefined,
        attributionText: sanitizeText(req.body?.attributionText, 300) || undefined,
        mediaKind,
        isAiGeneratedVisual: Boolean(req.body?.isAiGeneratedVisual),
        fileName,
        storedFileName,
        mimeType,
        fileSizeBytes: buffer.length,
        url: `/api/artopedia/media/${storedFileName}`,
        category,
        caption,
        creatorOrPhotographer: creatorOrPhotographer || 'Unattributed / Archival',
        copyrightOwner,
        licenceType,
        sourceUrl: sanitizeHttpUrl(req.body?.sourceUrl),
        permissionStatus,
        associatedArticleIds: sanitizeStringArray(req.body?.associatedArticleIds, 30, 80),
        altText,
        uploadedBy: actor.name,
        createdAt: now,
        updatedAt: now,
      };

      store.media[id] = asset;
      appendAudit(
        store,
        actor,
        'UPLOAD_MEDIA',
        'media',
        id,
        `Uploaded ${category} "${fileName}" (${permissionStatus})`
      );
      saveStore(store);
      return res.status(201).json({ asset });
    }
  );

  app.put(
    '/api/admin/artopedia/media/:id',
    requireCmsAuth,
    requirePermission('upload_media'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const mediaId = sanitizeId(req.params.id, 80);
      const asset = store.media[mediaId];
      if (!asset) return res.status(404).json({ error: 'Media asset not found.' });

      const canApproveRights = roleHasPermission(actor.role, 'approve_media_rights');
      if (req.body?.permissionStatus && VALID_MEDIA_PERMISSIONS.includes(req.body.permissionStatus)) {
        if (!canApproveRights && isMediaClearedForPublic(req.body.permissionStatus)) {
          return res.status(403).json({
            error: 'Only Super Administrators or Editors-in-Chief may grant public copyright clearance.',
          });
        }
        asset.permissionStatus = req.body.permissionStatus;
      }

      if (req.body?.caption !== undefined) asset.caption = sanitizeText(req.body.caption, 600) || asset.caption;
      if (req.body?.altText !== undefined) asset.altText = sanitizeText(req.body.altText, 300) || asset.altText;
      if (req.body?.title !== undefined) asset.title = sanitizeText(req.body.title, 200) || undefined;
      if (req.body?.description !== undefined) asset.description = sanitizeText(req.body.description, 1000) || undefined;
      if (req.body?.attributionText !== undefined) asset.attributionText = sanitizeText(req.body.attributionText, 300) || undefined;
      const validMediaKinds = ['artwork', 'diagram', 'map', 'timeline', 'technique_process', 'archival_scan'];
      if (req.body?.mediaKind && validMediaKinds.includes(req.body.mediaKind)) asset.mediaKind = req.body.mediaKind;
      if (req.body?.isAiGeneratedVisual !== undefined) asset.isAiGeneratedVisual = Boolean(req.body.isAiGeneratedVisual);
      if (req.body?.creatorOrPhotographer !== undefined) {
        asset.creatorOrPhotographer = sanitizeText(req.body.creatorOrPhotographer, 160);
      }
      if (req.body?.copyrightOwner !== undefined) {
        asset.copyrightOwner = sanitizeText(req.body.copyrightOwner, 160) || asset.copyrightOwner;
      }
      if (req.body?.licenceType !== undefined) {
        asset.licenceType = sanitizeText(req.body.licenceType, 160) || asset.licenceType;
      }
      if (req.body?.sourceUrl !== undefined) {
        asset.sourceUrl = sanitizeHttpUrl(req.body.sourceUrl);
      }
      asset.updatedAt = new Date().toISOString();

      appendAudit(
        store,
        actor,
        'UPDATE_MEDIA_METADATA',
        'media',
        mediaId,
        `Updated media ${mediaId} (${asset.permissionStatus})`
      );
      saveStore(store);
      return res.json({ asset });
    }
  );

  app.delete(
    '/api/admin/artopedia/media/:id',
    requireCmsAuth,
    requirePermission('approve_media_rights'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const mediaId = sanitizeId(req.params.id, 80);
      const asset = store.media[mediaId];
      if (!asset) return res.status(404).json({ error: 'Media asset not found.' });

      const usedInArticles = Object.values(store.articles).filter((a) => a.mediaIds.includes(mediaId));
      const usedInVolumes = Object.values(store.volumes).filter((v) => v.coverMediaId === mediaId);
      if (usedInArticles.length > 0 || usedInVolumes.length > 0) {
        return res.status(409).json({
          error: `Cannot delete media ${mediaId}: referenced by ${usedInArticles.length} article(s) and ${usedInVolumes.length} volume(s).`,
        });
      }

      try {
        const filePath = ensureSafePath(CMS_MEDIA_DIR, path.join(CMS_MEDIA_DIR, asset.storedFileName));
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch {
        // Ignore if file already missing
      }
      delete store.media[mediaId];
      appendAudit(store, actor, 'DELETE_MEDIA', 'media', mediaId, `Deleted unreferenced media asset ${mediaId}`);
      saveStore(store);
      return res.json({ ok: true });
    }
  );

  // =========================================================================
  // 15. CONTRIBUTORS, RBAC PERMISSIONS & SYSTEM POLICIES
  // =========================================================================

  app.post(
    '/api/admin/artopedia/contributors',
    requireCmsAuth,
    requirePermission('manage_contributors'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const name = sanitizeText(req.body?.name, 100);
      const email = sanitizeText(req.body?.email, 160).toLowerCase();
      const role = req.body?.role as CmsRole;
      const password = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Valid contributor name and email are required.' });
      }
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({ error: 'Valid Artopedia CMS role is required.' });
      }
      if (password.length < 8 || password.length > 128) {
        return res.status(400).json({ error: 'Initial password must be 8–128 characters.' });
      }
      const duplicate = Object.values(store.contributors).find(
        (c) => c.email.toLowerCase() === email
      );
      if (duplicate) {
        return res.status(409).json({ error: `A contributor with email ${email} already exists.` });
      }

      const now = new Date().toISOString();
      const id = `CMS-USR-${Date.now().toString(36).toUpperCase()}`;
      const record: StoredContributor = {
        id,
        name,
        email,
        role,
        assignedVolumeIds: sanitizeStringArray(req.body?.assignedVolumeIds, 20, 80),
        specialization: sanitizeText(req.body?.specialization, 180),
        affiliation: sanitizeText(req.body?.affiliation, 180),
        status: 'active',
        canPublish: role === 'super_admin' || role === 'editor_in_chief',
        passwordHash: hashPassword(password),
        createdAt: now,
        updatedAt: now,
      };

      store.contributors[id] = record;
      appendAudit(
        store,
        actor,
        'CREATE_CONTRIBUTOR',
        'contributor',
        id,
        `Created ${role} account for ${name} (${email})`
      );
      saveStore(store);
      return res.status(201).json({ contributor: stripPassword(record) });
    }
  );

  app.put(
    '/api/admin/artopedia/contributors/:id',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const canManageUsers = roleHasPermission(actor.role, 'manage_contributors');
      const canAssignVolumeEditors = roleHasPermission(actor.role, 'manage_all_volumes');

      if (!canManageUsers && !canAssignVolumeEditors) {
        return res.status(403).json({ error: 'Insufficient permissions to update contributor accounts.' });
      }

      const id = sanitizeId(req.params.id, 80);
      const target = store.contributors[id];
      if (!target) return res.status(404).json({ error: 'Contributor not found.' });

      if (req.body?.assignedVolumeIds !== undefined) {
        target.assignedVolumeIds = sanitizeStringArray(req.body.assignedVolumeIds, 20, 80);
      }

      if (canManageUsers) {
        if (req.body?.role && VALID_ROLES.includes(req.body.role)) {
          if (target.id === actor.id && req.body.role !== 'super_admin') {
            return res.status(400).json({ error: 'You cannot demote your own Super Administrator account.' });
          }
          target.role = req.body.role;
        }
        if (req.body?.status === 'active' || req.body?.status === 'suspended') {
          if (target.id === actor.id && req.body.status === 'suspended') {
            return res.status(400).json({ error: 'You cannot suspend your own account.' });
          }
          target.status = req.body.status;
        }
        if (typeof req.body?.canPublish === 'boolean') {
          target.canPublish =
            req.body.canPublish &&
            (target.role === 'super_admin' || target.role === 'editor_in_chief');
        }
        if (req.body?.specialization !== undefined) {
          target.specialization = sanitizeText(req.body.specialization, 180);
        }
        if (req.body?.affiliation !== undefined) {
          target.affiliation = sanitizeText(req.body.affiliation, 180);
        }
      }

      target.updatedAt = new Date().toISOString();
      appendAudit(
        store,
        actor,
        'UPDATE_CONTRIBUTOR',
        'contributor',
        id,
        `Updated contributor ${target.email} (role=${target.role}, status=${target.status}, canPublish=${target.canPublish})`
      );
      saveStore(store);
      return res.json({ contributor: stripPassword(target) });
    }
  );

  app.put(
    '/api/admin/artopedia/settings',
    requireCmsAuth,
    requirePermission('manage_settings'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const p = store.policies;
      store.policies = {
        requireAcademicReviewBeforePublish: Boolean(
          req.body?.requireAcademicReviewBeforePublish ?? p.requireAcademicReviewBeforePublish
        ),
        requireCulturalReviewWhenFlagged: Boolean(
          req.body?.requireCulturalReviewWhenFlagged ?? p.requireCulturalReviewWhenFlagged
        ),
        requireEditorInChiefApproval: Boolean(
          req.body?.requireEditorInChiefApproval ?? p.requireEditorInChiefApproval
        ),
        blockPublishWithUnverifiedCitations: Boolean(
          req.body?.blockPublishWithUnverifiedCitations ?? p.blockPublishWithUnverifiedCitations
        ),
        blockPublishWithUnclearedMedia: Boolean(
          req.body?.blockPublishWithUnclearedMedia ?? p.blockPublishWithUnclearedMedia
        ),
        periodicReviewCycleMonths: Math.min(
          60,
          Math.max(3, Number(req.body?.periodicReviewCycleMonths) || p.periodicReviewCycleMonths)
        ),
        autoReindexOnPublish: Boolean(req.body?.autoReindexOnPublish ?? p.autoReindexOnPublish),
        updatedAt: new Date().toISOString(),
        updatedBy: actor.name,
      };

      appendAudit(
        store,
        actor,
        'UPDATE_PUBLISHING_POLICIES',
        'settings',
        'publishing-policies',
        'Updated Artopedia publishing and editorial approval policies'
      );
      saveStore(store);
      return res.json({ policies: store.policies });
    }
  );

  // =========================================================================
  // 16. GLOBAL ACADEMIC RESEARCH & CONTENT POPULATION SYSTEM
  // =========================================================================

  const VALID_INVENTORY_CATEGORIES: CmsInventoryCategory[] = [
    'major_discipline',
    'sub_discipline',
    'individual_art_form',
    'style_movement',
    'technique_methodology',
    'material_instrument_tool',
    'historical_period',
    'country_tradition',
    'regional_indigenous_practice',
    'practitioner',
    'professional_specialisation',
    'related_academic_subject',
  ];

  const VALID_RESEARCH_STATUSES: CmsResearchStatus[] = [
    'identified',
    'pending_research',
    'source_discovery',
    'research_in_progress',
    'dossier_completed',
    'article_draft_required',
    'article_drafted',
    'academic_review',
    'cultural_review_required',
    'editorial_approval',
    'published',
    'needs_revision',
    'restricted',
    'archived',
  ];

  const VALID_CLASSIFICATION_LEVELS: CmsClassificationLevel[] = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
  const VALID_SOURCE_DISCOVERY: CmsSourceDiscoveryStatus[] = [
    'not_started',
    'planned',
    'in_progress',
    'initial_sources_mapped',
    'verified',
  ];
  const VALID_PLANNED_SOURCES: CmsPlannedSourceCategory[] = [
    'academic_book',
    'peer_reviewed_journal',
    'university_publication',
    'museum_collection',
    'national_archive',
    'government_cultural_institution',
    'unesco_documentation',
    'thesis_dissertation',
    'historical_manuscript',
    'primary_source',
    'community_oral_history',
    'cultural_institution_documentation',
  ];

  app.post(
    '/api/admin/artopedia/research/pilot-init',
    requireCmsAuth,
    requirePermission('manage_classification'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const seeded = ensureResearchProgrammeSeeded(store);
      appendAudit(
        store,
        actor,
        'INIT_VOLUME01_RESEARCH_PILOT',
        'research_programme',
        'artopedia-vol-01',
        `Synchronised 15-volume programme (+${seeded.volumesSeeded} volumes, +${seeded.globalDisciplinesSeeded} L2 records) and Volume 01 pilot (+${seeded.pilotRecordsSeeded} records, +${seeded.batchesSeeded} batches)`
      );
      saveStore(store);
      return res.json({
        ...seeded,
        researchProgramVolumes: Object.values(store.researchProgramVolumes).sort((a, b) => a.order - b.order),
        researchRecords: Object.values(store.researchRecords),
        researchBatches: Object.values(store.researchBatches),
        gapSuggestions: Object.values(store.gapSuggestions),
      });
    }
  );

  app.put(
    '/api/admin/artopedia/research/volumes/:volumeId',
    requireCmsAuth,
    requirePermission('manage_all_volumes'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const volumeId = sanitizeId(req.params.volumeId, 80);
      const volState = store.researchProgramVolumes[volumeId];
      if (!volState) {
        return res.status(404).json({ error: 'Sequential research programme volume not found.' });
      }

      const nextStatus = req.body?.programStatus;
      if (nextStatus === 'active' || nextStatus === 'queued' || nextStatus === 'completed') {
        const now = new Date().toISOString();
        volState.programStatus = nextStatus;
        if (nextStatus === 'active' && !volState.activatedAt) volState.activatedAt = now;
        if (nextStatus === 'completed') volState.completedAt = now;
      }
      if (req.body?.leadEditorId !== undefined) {
        volState.leadEditorId = sanitizeId(req.body.leadEditorId, 80) || undefined;
      }
      if (req.body?.notes !== undefined) {
        volState.notes = sanitizeText(req.body.notes, 1000);
      }

      appendAudit(
        store,
        actor,
        'UPDATE_RESEARCH_VOLUME_STATE',
        'research_programme',
        volumeId,
        `Updated Volume ${volState.romanNumeral} programme status to "${volState.programStatus}"`
      );
      saveStore(store);
      return res.json({ volumeState: volState });
    }
  );

  app.post(
    '/api/admin/artopedia/research/records',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      if (
        !roleHasPermission(actor.role, 'draft_articles') &&
        !roleHasPermission(actor.role, 'manage_classification')
      ) {
        return res.status(403).json({ error: 'Insufficient permissions to manage research inventory records.' });
      }

      const providedId = sanitizeId(req.body?.id, 80);
      const existing = providedId ? store.researchRecords[providedId] : undefined;
      const title = sanitizeText(req.body?.title, 200);
      if (!title) return res.status(400).json({ error: 'Research topic title is required.' });

      const categoryRaw = req.body?.category as CmsInventoryCategory;
      const category = VALID_INVENTORY_CATEGORIES.includes(categoryRaw)
        ? categoryRaw
        : existing?.category || 'individual_art_form';

      const primaryVolumeId = sanitizeId(req.body?.primaryVolumeId, 80) || existing?.primaryVolumeId || 'artopedia-vol-01';
      if (!checkVolumeScope(actor, primaryVolumeId)) {
        return res.status(403).json({ error: 'You are not assigned to this encyclopedia volume.' });
      }

      const slug = sanitizeId(req.body?.slug, 140) || existing?.slug || toSlug(title);
      const linkedDisciplineId = sanitizeId(req.body?.linkedDisciplineId, 100) || existing?.linkedDisciplineId;

      // Cross-volume duplicate detection (enforce canonical record with multiple volume associations)
      const duplicate = Object.values(store.researchRecords).find((r) => {
        if (existing && r.id === existing.id) return false;
        if (linkedDisciplineId && r.linkedDisciplineId && r.linkedDisciplineId === linkedDisciplineId) return true;
        return r.slug === slug || r.title.trim().toLowerCase() === title.trim().toLowerCase();
      });
      if (duplicate) {
        return res.status(409).json({
          error: `Duplicate research topic blocked: "${duplicate.title}" already exists under canonical ID ${duplicate.id}. Associate additional volumes with the existing record rather than duplicating.`,
        });
      }

      const now = new Date().toISOString();
      const id =
        existing?.id ||
        `AO-RES-${primaryVolumeId.replace('artopedia-vol-', 'V')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const rawVolumeIds = sanitizeStringArray(req.body?.volumeIds ?? existing?.volumeIds ?? [primaryVolumeId], 15, 80);
      const volumeIds = Array.from(new Set([primaryVolumeId, ...rawVolumeIds]));

      const artTypeRaw = req.body?.articleTypeTarget as CmsArticleType;
      const articleTypeTarget: CmsArticleType = VALID_ARTICLE_TYPES.includes(artTypeRaw)
        ? artTypeRaw
        : existing?.articleTypeTarget || 'individual-art-form';

      const branchesRaw = req.body?.inventoryBranches || {};
      const inventoryBranches: CmsResearchRecord['inventoryBranches'] = {
        subDisciplines: sanitizeStringArray(branchesRaw.subDisciplines ?? existing?.inventoryBranches.subDisciplines ?? [], 40, 140),
        individualArtForms: sanitizeStringArray(branchesRaw.individualArtForms ?? existing?.inventoryBranches.individualArtForms ?? [], 60, 140),
        stylesAndMovements: sanitizeStringArray(branchesRaw.stylesAndMovements ?? existing?.inventoryBranches.stylesAndMovements ?? [], 60, 140),
        techniquesAndMethods: sanitizeStringArray(branchesRaw.techniquesAndMethods ?? existing?.inventoryBranches.techniquesAndMethods ?? [], 60, 160),
        materialsAndTools: sanitizeStringArray(branchesRaw.materialsAndTools ?? existing?.inventoryBranches.materialsAndTools ?? [], 60, 160),
        historicalPeriods: sanitizeStringArray(branchesRaw.historicalPeriods ?? existing?.inventoryBranches.historicalPeriods ?? [], 40, 160),
        regionalIndigenousPractices: sanitizeStringArray(branchesRaw.regionalIndigenousPractices ?? existing?.inventoryBranches.regionalIndigenousPractices ?? [], 60, 180),
        notablePractitioners: sanitizeStringArray(branchesRaw.notablePractitioners ?? existing?.inventoryBranches.notablePractitioners ?? [], 60, 160),
        professionalSpecialisations: sanitizeStringArray(branchesRaw.professionalSpecialisations ?? existing?.inventoryBranches.professionalSpecialisations ?? [], 40, 140),
        relatedAcademicSubjects: sanitizeStringArray(branchesRaw.relatedAcademicSubjects ?? existing?.inventoryBranches.relatedAcademicSubjects ?? [], 40, 140),
      };

      const validAssocTypes: CountryArtAssociationType[] = [
        'country_of_origin',
        'historical_practice',
        'current_practice',
        'diaspora_practice',
        'multinational_tradition',
      ];
      const countryLinks: CmsResearchRecord['countryLinks'] = Array.isArray(req.body?.countryLinks)
        ? req.body.countryLinks.slice(0, 195).map((cl: any) => ({
            id: sanitizeId(cl?.id, 60) || `CL-${crypto.randomBytes(3).toString('hex')}`,
            countryId: sanitizeId(cl?.countryId, 80),
            associationType: validAssocTypes.includes(cl?.associationType)
              ? cl.associationType
              : 'current_practice',
            culturalCommunity: sanitizeText(cl?.culturalCommunity, 160),
            traditionNote: sanitizeText(cl?.traditionNote, 600),
            verified: Boolean(cl?.verified),
          })).filter((cl: any) => Boolean(cl.countryId))
        : existing?.countryLinks || [];

      const rawClassLevel = req.body?.classificationLevel as CmsClassificationLevel;
      const classificationLevel: CmsClassificationLevel = VALID_CLASSIFICATION_LEVELS.includes(rawClassLevel)
        ? rawClassLevel
        : existing?.classificationLevel || 'L4';

      const rawPriority = Number(req.body?.priority ?? existing?.priority ?? 2);
      const priority: CmsResearchPriority =
        rawPriority >= 1 && rawPriority <= 5 ? (rawPriority as CmsResearchPriority) : 2;

      const rawSrcDisc = req.body?.sourceDiscoveryStatus as CmsSourceDiscoveryStatus;
      const sourceDiscoveryStatus: CmsSourceDiscoveryStatus = VALID_SOURCE_DISCOVERY.includes(rawSrcDisc)
        ? rawSrcDisc
        : existing?.sourceDiscoveryStatus || 'not_started';

      const plannedSourceCategories = sanitizeStringArray(
        req.body?.plannedSourceCategories ?? existing?.plannedSourceCategories ?? [],
        12,
        60
      ).filter((s): s is CmsPlannedSourceCategory =>
        VALID_PLANNED_SOURCES.includes(s as CmsPlannedSourceCategory)
      );

      const ethicsRaw = req.body?.culturalEthics || {};
      const reqConsult = Boolean(
        ethicsRaw.consultationRequired ??
          req.body?.requiresCulturalValidation ??
          existing?.requiresCulturalValidation ??
          false
      );
      const reqRestricted = Boolean(
        ethicsRaw.isRestrictedSacred ??
          req.body?.restrictedSacredKnowledge ??
          existing?.restrictedSacredKnowledge ??
          false
      );
      const validPermStatuses = [
        'open',
        'conditional_attribution',
        'consultation_pending',
        'restricted_no_publish',
      ] as const;
      const permStatus = validPermStatuses.includes(ethicsRaw.publicationPermissionStatus)
        ? ethicsRaw.publicationPermissionStatus
        : existing?.culturalEthics?.publicationPermissionStatus ||
          (reqRestricted ? 'restricted_no_publish' : reqConsult ? 'consultation_pending' : 'open');

      const culturalEthics: CmsResearchCulturalEthics = {
        communityAttribution: sanitizeText(
          ethicsRaw.communityAttribution ?? existing?.culturalEthics?.communityAttribution,
          400
        ),
        traditionalTerminology: sanitizeText(
          ethicsRaw.traditionalTerminology ?? existing?.culturalEthics?.traditionalTerminology,
          400
        ),
        provenanceNote: sanitizeText(
          ethicsRaw.provenanceNote ?? existing?.culturalEthics?.provenanceNote,
          800
        ),
        consultationRequired: reqConsult,
        publicationPermissionStatus: permStatus,
        isRestrictedSacred: reqRestricted,
        communityReviewApproved: Boolean(
          ethicsRaw.communityReviewApproved ?? existing?.culturalEthics?.communityReviewApproved ?? false
        ),
      };

      const record: CmsResearchRecord = {
        id,
        slug,
        title,
        alternativeNames: sanitizeStringArray(req.body?.alternativeNames ?? existing?.alternativeNames ?? [], 30, 140),
        regionalNames: sanitizeStringArray(req.body?.regionalNames ?? existing?.regionalNames ?? [], 30, 160),
        transliterations: sanitizeStringArray(req.body?.transliterations ?? existing?.transliterations ?? [], 30, 140),
        category,
        classificationLevel,
        primaryVolumeId,
        volumeIds,
        parentRecordId:
          req.body?.parentRecordId !== undefined
            ? sanitizeId(req.body.parentRecordId, 80) || undefined
            : existing?.parentRecordId,
        relatedRecordIds: sanitizeStringArray(
          req.body?.relatedRecordIds ?? existing?.relatedRecordIds ?? [],
          30,
          80
        ),
        linkedDisciplineId,
        linkedArticleId: sanitizeId(req.body?.linkedArticleId, 80) || existing?.linkedArticleId,
        articleTypeTarget,
        status: existing ? normalizeResearchStatus(existing.status) : 'identified',
        priority,
        priorityRationale: sanitizeText(req.body?.priorityRationale ?? existing?.priorityRationale, 500),
        sourceDiscoveryStatus,
        plannedSourceCategories,
        documentedGaps: sanitizeStringArray(req.body?.documentedGaps ?? existing?.documentedGaps ?? [], 20, 300),
        researchDescription: sanitizeText(
          req.body?.researchDescription ?? req.body?.scopeNote ?? existing?.researchDescription,
          2000
        ),
        researchQuestions: sanitizeText(req.body?.researchQuestions ?? existing?.researchQuestions, 2000),
        keywords: sanitizeStringArray(req.body?.keywords ?? existing?.keywords ?? [], 30, 80),
        regionalAssociations: sanitizeStringArray(
          req.body?.regionalAssociations ?? existing?.regionalAssociations ?? [],
          25,
          160
        ),
        culturalTraditionSummary: sanitizeText(
          req.body?.culturalTraditionSummary ?? existing?.culturalTraditionSummary,
          600
        ),
        historicalPeriodSummary: sanitizeText(
          req.body?.historicalPeriodSummary ?? existing?.historicalPeriodSummary,
          600
        ),
        isPilotTopic: existing?.isPilotTopic ?? Boolean(req.body?.isPilotTopic),
        requiresCulturalValidation: reqConsult,
        restrictedSacredKnowledge: reqRestricted,
        culturalEthics,
        aiAssistedOutlineUsed: existing?.aiAssistedOutlineUsed ?? false,
        assignedResearcherId:
          req.body?.assignedResearcherId !== undefined
            ? sanitizeId(req.body.assignedResearcherId, 80) || undefined
            : existing?.assignedResearcherId,
        assignedReviewerId:
          req.body?.assignedReviewerId !== undefined
            ? sanitizeId(req.body.assignedReviewerId, 80) || undefined
            : existing?.assignedReviewerId,
        assignedCulturalConsultantId:
          req.body?.assignedCulturalConsultantId !== undefined
            ? sanitizeId(req.body.assignedCulturalConsultantId, 80) || undefined
            : existing?.assignedCulturalConsultantId,
        inventoryBranches,
        countryLinks,
        referenceIds: sanitizeStringArray(req.body?.referenceIds ?? existing?.referenceIds ?? [], 60, 80),
        dossier:
          existing?.dossier ||
          createBlankDossier(
            sanitizeText(req.body?.scopeNote ?? req.body?.researchDescription, 2000),
            sanitizeText(req.body?.researchQuestions, 2000)
          ),
        verification: existing?.verification || createBlankVerification(),
        qualityAssessment: existing?.qualityAssessment || createBlankQualityAssessment(),
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.researchRecords[id] = record;
      detectInventoryGaps(store);
      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_RESEARCH_RECORD' : 'CREATE_RESEARCH_RECORD',
        'research_record',
        id,
        `${existing ? 'Updated' : 'Created'} research inventory record "${title}" (${category}, L=${classificationLevel}, P${priority})`
      );
      saveStore(store);
      return res.status(existing ? 200 : 201).json({ record });
    }
  );

  app.put(
    '/api/admin/artopedia/research/records/:id/dossier',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const id = sanitizeId(req.params.id, 80);
      const record = store.researchRecords[id];
      if (!record) return res.status(404).json({ error: 'Research record not found.' });
      if (!checkVolumeScope(actor, record.primaryVolumeId)) {
        return res.status(403).json({ error: 'Research record is outside your assigned volumes.' });
      }

      const raw = req.body?.dossier || req.body || {};
      const d = record.dossier;
      const claimEvidence = Array.isArray(raw.claimEvidence)
        ? raw.claimEvidence.slice(0, 80).map((ce: any) => ({
            id: sanitizeId(ce?.id, 60) || `CLM-${crypto.randomBytes(3).toString('hex')}`,
            dossierSection: sanitizeText(ce?.dossierSection, 120) || 'Historical background',
            claimSummary: sanitizeText(ce?.claimSummary, 1000),
            supportingReferenceIds: sanitizeStringArray(ce?.supportingReferenceIds ?? [], 20, 80),
            scholarlyConsensus:
              ce?.scholarlyConsensus === 'competing_interpretations' ||
              ce?.scholarlyConsensus === 'requires_validation'
                ? ce.scholarlyConsensus
                : 'established',
            competingInterpretationsNote: sanitizeText(ce?.competingInterpretationsNote, 1000),
          }))
        : d.claimEvidence;

      const supportingReferenceIds = sanitizeStringArray(
        raw.supportingReferenceIds ?? d.supportingReferenceIds ?? [],
        80,
        80
      );

      record.dossier = {
        subjectAndScope: sanitizeText(raw.subjectAndScope ?? d.subjectAndScope, 8000),
        executiveSummary: sanitizeText(raw.executiveSummary ?? d.executiveSummary, 8000) || undefined,
        workingDefinition: sanitizeText(raw.workingDefinition ?? d.workingDefinition, 8000),
        historicalBackground: sanitizeText(raw.historicalBackground ?? d.historicalBackground, 15000),
        geographicCulturalContext: sanitizeText(raw.geographicCulturalContext ?? d.geographicCulturalContext, 12000),
        historicalTimeline: sanitizeText(raw.historicalTimeline ?? d.historicalTimeline, 12000),
        classificationAndVariations: sanitizeText(raw.classificationAndVariations ?? d.classificationAndVariations, 12000),
        importantTerminology: sanitizeText(raw.importantTerminology ?? d.importantTerminology, 12000),
        techniquesAndMethodologies: sanitizeText(raw.techniquesAndMethodologies ?? d.techniquesAndMethodologies, 12000),
        materialsAndInstruments: sanitizeText(raw.materialsAndInstruments ?? d.materialsAndInstruments, 12000),
        importantPractitioners: sanitizeText(raw.importantPractitioners ?? d.importantPractitioners, 12000),
        institutionsAndTraditions: sanitizeText(raw.institutionsAndTraditions ?? d.institutionsAndTraditions, 10000) || undefined,
        professionalApplications: sanitizeText(raw.professionalApplications ?? d.professionalApplications, 10000),
        contemporaryDevelopments: sanitizeText(raw.contemporaryDevelopments ?? d.contemporaryDevelopments, 10000),
        relatedArtFormsSummary: sanitizeText(raw.relatedArtFormsSummary ?? d.relatedArtFormsSummary, 8000) || undefined,
        conflictingInterpretations: sanitizeText(raw.conflictingInterpretations ?? d.conflictingInterpretations, 10000) || undefined,
        researchLimitations: sanitizeText(raw.researchLimitations ?? d.researchLimitations, 8000) || undefined,
        unresolvedResearchQuestions: sanitizeText(raw.unresolvedResearchQuestions ?? d.unresolvedResearchQuestions, 12000),
        supportingReferenceIds,
        expertCulturalValidationAreas: sanitizeText(
          raw.expertCulturalValidationAreas ?? d.expertCulturalValidationAreas,
          6000
        ),
        claimEvidence,
        completedAt: req.body?.markDossierCompleted ? new Date().toISOString() : d.completedAt,
        completedBy: req.body?.markDossierCompleted ? actor.name : d.completedBy,
      };

      record.referenceIds = Array.from(new Set([...record.referenceIds, ...supportingReferenceIds]));
      const curSt = normalizeResearchStatus(record.status);
      if (req.body?.markDossierCompleted) {
        if (record.dossier.supportingReferenceIds.length === 0 && record.referenceIds.length === 0) {
          return res.status(409).json({
            error: 'Cannot mark Research Dossier Completed without at least one supporting source reference.',
          });
        }
        record.status = 'dossier_completed';
      } else if (curSt === 'identified' || curSt === 'pending_research' || curSt === 'source_discovery') {
        record.status = 'research_in_progress';
      }

      record.updatedAt = new Date().toISOString();
      record.updatedBy = actor.name;

      appendAudit(
        store,
        actor,
        req.body?.markDossierCompleted ? 'COMPLETE_RESEARCH_DOSSIER' : 'UPDATE_RESEARCH_DOSSIER',
        'research_record',
        id,
        `Updated 15-section academic research dossier for "${record.title}"`
      );
      saveStore(store);
      return res.json({ record });
    }
  );

  app.put(
    '/api/admin/artopedia/research/records/:id/verification',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const id = sanitizeId(req.params.id, 80);
      const record = store.researchRecords[id];
      if (!record) return res.status(404).json({ error: 'Research record not found.' });
      if (!checkVolumeScope(actor, record.primaryVolumeId)) {
        return res.status(403).json({ error: 'Research record is outside your assigned volumes.' });
      }

      const vRaw = req.body?.verification || {};
      const prevV = record.verification;
      record.verification = {
        source: {
          sourcesCollected: Boolean(vRaw?.source?.sourcesCollected ?? prevV.source.sourcesCollected),
          primarySourcesIdentified: Boolean(vRaw?.source?.primarySourcesIdentified ?? prevV.source.primarySourcesIdentified),
          academicSourcesChecked: Boolean(vRaw?.source?.academicSourcesChecked ?? prevV.source.academicSourcesChecked),
          referencesVerified: Boolean(vRaw?.source?.referencesVerified ?? prevV.source.referencesVerified),
        },
        historical: {
          originClaimsVerified: Boolean(vRaw?.historical?.originClaimsVerified ?? prevV.historical.originClaimsVerified),
          datesChecked: Boolean(vRaw?.historical?.datesChecked ?? prevV.historical.datesChecked),
          attributionsReviewed: Boolean(vRaw?.historical?.attributionsReviewed ?? prevV.historical.attributionsReviewed),
          conflictingInterpretationsDocumented: Boolean(
            vRaw?.historical?.conflictingInterpretationsDocumented ?? prevV.historical.conflictingInterpretationsDocumented
          ),
        },
        cultural: {
          communityTerminologyChecked: Boolean(
            vRaw?.cultural?.communityTerminologyChecked ?? prevV.cultural.communityTerminologyChecked
          ),
          culturalContextReviewed: Boolean(
            vRaw?.cultural?.culturalContextReviewed ?? prevV.cultural.culturalContextReviewed
          ),
          sensitiveKnowledgeIdentified: Boolean(
            vRaw?.cultural?.sensitiveKnowledgeIdentified ?? prevV.cultural.sensitiveKnowledgeIdentified
          ),
          communityValidationCompleted: Boolean(
            vRaw?.cultural?.communityValidationCompleted ?? prevV.cultural.communityValidationCompleted
          ),
        },
        editorial: {
          articleStructureChecked: Boolean(
            vRaw?.editorial?.articleStructureChecked ?? prevV.editorial.articleStructureChecked
          ),
          technicalAccuracyReviewed: Boolean(
            vRaw?.editorial?.technicalAccuracyReviewed ?? prevV.editorial.technicalAccuracyReviewed
          ),
          citationsCompleted: Boolean(vRaw?.editorial?.citationsCompleted ?? prevV.editorial.citationsCompleted),
          languageReviewed: Boolean(vRaw?.editorial?.languageReviewed ?? prevV.editorial.languageReviewed),
        },
      };

      const qaRaw = req.body?.qualityAssessment || {};
      const prevQ = record.qualityAssessment;
      const numericDims = {
        historicalAccuracy: Number(qaRaw.historicalAccuracy ?? prevQ.historicalAccuracy) || 0,
        academicSourceQuality: Number(qaRaw.academicSourceQuality ?? prevQ.academicSourceQuality) || 0,
        technicalCompleteness: Number(qaRaw.technicalCompleteness ?? prevQ.technicalCompleteness) || 0,
        geographicCulturalCoverage:
          Number(qaRaw.geographicCulturalCoverage ?? prevQ.geographicCulturalCoverage) || 0,
        culturalSensitivity: Number(qaRaw.culturalSensitivity ?? prevQ.culturalSensitivity) || 0,
        classificationAccuracy: Number(qaRaw.classificationAccuracy ?? prevQ.classificationAccuracy) || 0,
        editorialQuality: Number(qaRaw.editorialQuality ?? prevQ.editorialQuality) || 0,
      };
      const weightedScore = computeResearchQualityScore(numericDims);
      const cfRaw = qaRaw.criticalFailures || prevQ.criticalFailures;
      const nextQa = {
        ...numericDims,
        weightedScore,
        criticalFailures: {
          sourceIntegrityFailure: Boolean(cfRaw?.sourceIntegrityFailure),
          historicalAccuracyFailure: Boolean(cfRaw?.historicalAccuracyFailure),
          attributionFailure: Boolean(cfRaw?.attributionFailure),
          culturalPermissionFailure: Boolean(cfRaw?.culturalPermissionFailure),
        },
        reviewerNotes: sanitizeText(qaRaw.reviewerNotes ?? prevQ.reviewerNotes, 2000),
        assessedAt: new Date().toISOString(),
        assessedBy: actor.name,
      };

      const rawStatus = req.body?.status as string | undefined;
      const requestedStatus = rawStatus ? normalizeResearchStatus(rawStatus) : undefined;
      if (rawStatus && !VALID_RESEARCH_STATUSES.includes(requestedStatus!)) {
        return res.status(400).json({ error: 'Invalid research workflow status.' });
      }
      if (requestedStatus) {
        const scholarlyDoneStages: CmsResearchStatus[] = [
          'dossier_completed',
          'article_draft_required',
          'article_drafted',
          'academic_review',
          'editorial_approval',
          'published',
        ];
        if (scholarlyDoneStages.includes(requestedStatus)) {
          if (record.referenceIds.length === 0) {
            return res.status(400).json({
              error: `Cannot transition to "${requestedStatus}" without collected source references. Title and description alone do not qualify as researched.`,
            });
          }
          if (!record.dossier.subjectAndScope.trim()) {
            return res.status(400).json({
              error: `Cannot transition to "${requestedStatus}" while research dossier scope is empty.`,
            });
          }
        }

        if (requestedStatus === 'published') {
          if (!roleHasPermission(actor.role, 'publish_articles') || !actor.canPublish) {
            return res.status(403).json({
              error: 'Publication blocked: formal Editorial Approval and Super Admin / Editor-in-Chief publication rights are required.',
            });
          }
          if (normalizeResearchStatus(record.status) === 'restricted' || record.culturalEthics?.publicationPermissionStatus === 'restricted_no_publish') {
            return res.status(400).json({
              error: 'Publication blocked: record carries Restricted / Sacred cultural protection status.',
            });
          }
          if (hasQualityCriticalFailure(nextQa)) {
            return res.status(409).json({
              error: 'Publication blocked: Critical failure flagged in source integrity, historical accuracy, attribution, or cultural permissions.',
            });
          }
          if (weightedScore < 85) {
            return res.status(409).json({
              error: `Publication blocked: Quality score (${weightedScore}/100) is below the 85/100 target threshold.`,
            });
          }
          if (
            (record.restrictedSacredKnowledge || record.culturalEthics?.consultationRequired) &&
            !record.verification.cultural.communityValidationCompleted &&
            !record.culturalEthics?.communityReviewApproved
          ) {
            return res.status(400).json({
              error: 'Publication blocked: cultural consultation or restricted knowledge requires completed community approval.',
            });
          }
        } else if (requestedStatus === 'editorial_approval') {
          if (!roleHasPermission(actor.role, 'review_editorial') && !roleHasPermission(actor.role, 'publish_articles')) {
            return res.status(403).json({ error: 'Only Senior Editors may grant Editorial Approval.' });
          }
          if (hasQualityCriticalFailure(nextQa)) {
            return res.status(409).json({ error: 'Cannot grant Editorial Approval while critical quality failures remain active.' });
          }
        }
        record.status = requestedStatus;
      }

      record.qualityAssessment = nextQa;
      record.updatedAt = new Date().toISOString();
      record.updatedBy = actor.name;
      detectInventoryGaps(store);

      appendAudit(
        store,
        actor,
        'VERIFY_RESEARCH_RECORD',
        'research_record',
        id,
        `Updated verification & quality score (${weightedScore}/100, status=${record.status}) for "${record.title}"`
      );
      saveStore(store);
      return res.json({ record });
    }
  );

  app.post(
    '/api/admin/artopedia/research/records/:id/promote-article',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const id = sanitizeId(req.params.id, 80);
      const record = store.researchRecords[id];
      if (!record) return res.status(404).json({ error: 'Research record not found.' });
      if (!checkVolumeScope(actor, record.primaryVolumeId)) {
        return res.status(403).json({ error: 'Research record is outside your assigned volumes.' });
      }
      if (record.linkedArticleId && store.articles[record.linkedArticleId]) {
        return res.json({ article: store.articles[record.linkedArticleId], record, alreadyLinked: true });
      }

      const now = new Date().toISOString();
      const articleId = `AO-ART-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const d = record.dossier;

      // Map 15-section academic dossier into the standard 16-section article template
      const dossierMap: Record<string, string> = {
        abstract: d.subjectAndScope,
        introduction: d.workingDefinition,
        'origins-history': d.historicalBackground,
        'evolution-development': d.historicalTimeline,
        'types-classification': d.classificationAndVariations,
        'techniques-methodologies': d.techniquesAndMethodologies,
        'materials-tools-instruments': d.materialsAndInstruments,
        'regional-traditions': d.geographicCulturalContext,
        'masters-practitioners': d.importantPractitioners,
        'professional-practice': d.professionalApplications,
        'contemporary-developments': d.contemporaryDevelopments,
        glossary: d.importantTerminology,
        'references-bibliography': d.unresolvedResearchQuestions
          ? `Open verification questions:\n${d.unresolvedResearchQuestions}`
          : '',
      };

      const sections: CmsArticleSection[] = CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
        key: tpl.key,
        sectionNumber: tpl.sectionNumber,
        title: tpl.title,
        enabled: !tpl.optional || Boolean(dossierMap[tpl.key]?.trim()) || idx < 8,
        order: idx + 1,
        body: sanitizeText(dossierMap[tpl.key] || '', 40000),
        tables: [],
        mediaIds: [],
        citationIds: tpl.key === 'references-bibliography' ? [...record.referenceIds] : [],
        footnotes: [],
      }));

      const article: CmsArticleRecord = {
        id: articleId,
        slug: record.slug,
        title: record.title,
        subtitle: `Academic Encyclopaedic Entry (${record.id})`,
        alternativeNames: [],
        articleType: record.articleTypeTarget,
        volumeId: record.primaryVolumeId,
        parentDisciplineId: record.linkedDisciplineId || record.id,
        associatedArtFormIds: [],
        countryIds: Array.from(new Set(record.countryLinks.map((c) => c.countryId))),
        culturalTraditions: [...record.inventoryBranches.regionalIndigenousPractices].slice(0, 20),
        keywords: [
          ...record.inventoryBranches.subDisciplines,
          ...record.inventoryBranches.stylesAndMovements,
          ...record.inventoryBranches.relatedAcademicSubjects,
        ].slice(0, 20),
        requiresCulturalReview: record.requiresCulturalValidation || record.restrictedSacredKnowledge,
        culturalSensitivityFlag: record.restrictedSacredKnowledge
          ? 'Flagged for sacred/restricted cultural knowledge verification.'
          : undefined,
        workflowStage: 'research_in_progress',
        authorIds: [actor.id],
        assignedReviewerIds: record.assignedReviewerId ? [record.assignedReviewerId] : [],
        assignedCulturalConsultantIds: record.assignedCulturalConsultantId
          ? [record.assignedCulturalConsultantId]
          : [],
        sections,
        referenceIds: [...record.referenceIds],
        mediaIds: [],
        comments: [],
        approvals: [],
        versionNumber: '0.1',
        versionHistory: [
          {
            versionNumber: '0.1',
            savedAt: now,
            savedById: actor.id,
            savedByName: actor.name,
            savedByRole: actor.role,
            stageAtSave: 'research_in_progress',
            changeSummary: `Promoted from research dossier ${record.id}`,
            title: record.title,
            subtitle: `Academic Encyclopaedic Entry (${record.id})`,
            abstractText: d.subjectAndScope,
            sections: JSON.parse(JSON.stringify(sections)),
            referenceIds: [...record.referenceIds],
          },
        ],
        createdAt: now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.articles[articleId] = article;
      record.linkedArticleId = articleId;
      record.status = 'article_draft_required';
      record.updatedAt = now;
      record.updatedBy = actor.name;

      for (const refId of record.referenceIds) {
        const ref = store.references[refId];
        if (ref && !ref.articleIds.includes(articleId)) {
          ref.articleIds.push(articleId);
        }
      }

      appendAudit(
        store,
        actor,
        'PROMOTE_DOSSIER_TO_ARTICLE',
        'article',
        articleId,
        `Created 16-section draft article ${articleId} from research dossier ${record.id}`
      );
      saveStore(store);
      return res.status(201).json({ article, record, alreadyLinked: false });
    }
  );

  app.post(
    '/api/admin/artopedia/research/batches',
    requireCmsAuth,
    requirePermission('manage_assignments'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const name = sanitizeText(req.body?.name, 160);
      const volumeId = sanitizeId(req.body?.volumeId, 80) || 'artopedia-vol-01';
      const mode: CmsResearchBatchJob['mode'] =
        req.body?.mode === 'ai_assisted_outline' ? 'ai_assisted_outline' : 'structured_scaffold';
      const requestedIds = sanitizeStringArray(req.body?.recordIds ?? [], 20, 80);

      if (!name || requestedIds.length === 0) {
        return res.status(400).json({
          error: 'Batch name and 1–20 research record IDs are required (controlled batch cap enforced).',
        });
      }

      // Deduplicate and verify records exist
      const validIds = Array.from(new Set(requestedIds)).filter((rid) => Boolean(store.researchRecords[rid]));
      if (validIds.length === 0) {
        return res.status(400).json({ error: 'No valid research records selected for this batch.' });
      }

      const requiredSourceCategories = sanitizeStringArray(
        req.body?.requiredSourceCategories ?? [],
        12,
        60
      ).filter((s): s is CmsPlannedSourceCategory =>
        VALID_PLANNED_SOURCES.includes(s as CmsPlannedSourceCategory)
      );

      const now = new Date().toISOString();
      const id = `BATCH-${volumeId.replace('artopedia-vol-', 'V')}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
      const initialStatus: CmsResearchBatchJob['status'] =
        req.body?.status === 'planned' ? 'planned' : 'queued';
      const job: CmsResearchBatchJob = {
        id,
        name,
        volumeId,
        mode,
        status: initialStatus,
        recordIds: validIds,
        countryIds: sanitizeStringArray(req.body?.countryIds ?? [], 50, 80),
        regionScope: sanitizeText(req.body?.regionScope, 300) || undefined,
        requiredSourceCategories,
        dependencies: sanitizeText(req.body?.dependencies, 500) || undefined,
        expectedDeliverables: sanitizeText(req.body?.expectedDeliverables, 500) || undefined,
        assignedResearcherId: sanitizeId(req.body?.assignedResearcherId, 80) || undefined,
        reviewRequirements: sanitizeText(req.body?.reviewRequirements, 500) || undefined,
        currentIndex: 0,
        results: validIds.map((rid) => ({
          recordId: rid,
          title: store.researchRecords[rid]?.title || rid,
          status: 'queued',
          mode,
          message: 'Queued for single-item controlled processing.',
        })),
        createdBy: actor.name,
        createdAt: now,
        updatedAt: now,
      };

      store.researchBatches[id] = job;
      appendAudit(
        store,
        actor,
        'CREATE_RESEARCH_BATCH',
        'research_batch',
        id,
        `Created controlled research batch "${name}" (${validIds.length} records, mode=${mode})`
      );
      saveStore(store);
      return res.status(201).json({ batch: job });
    }
  );

  // Revise or expand an existing research batch cleanly (preserving processed results)
  app.put(
    '/api/admin/artopedia/research/batches/:id',
    requireCmsAuth,
    requirePermission('manage_assignments'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const batchId = sanitizeId(req.params.id, 80);
      const batch = store.researchBatches[batchId];
      if (!batch) return res.status(404).json({ error: 'Research batch job not found.' });

      if (req.body?.name) {
        batch.name = sanitizeText(req.body.name, 160);
      }
      if (req.body?.regionScope !== undefined) {
        batch.regionScope = sanitizeText(req.body.regionScope, 300) || undefined;
      }
      if (req.body?.dependencies !== undefined) {
        batch.dependencies = sanitizeText(req.body.dependencies, 500) || undefined;
      }
      if (req.body?.expectedDeliverables !== undefined) {
        batch.expectedDeliverables = sanitizeText(req.body.expectedDeliverables, 500) || undefined;
      }
      if (req.body?.reviewRequirements !== undefined) {
        batch.reviewRequirements = sanitizeText(req.body.reviewRequirements, 500) || undefined;
      }
      if (req.body?.assignedResearcherId !== undefined) {
        batch.assignedResearcherId = sanitizeId(req.body.assignedResearcherId, 80) || undefined;
      }
      if (Array.isArray(req.body?.countryIds)) {
        batch.countryIds = sanitizeStringArray(req.body.countryIds, 50, 80);
      }
      if (Array.isArray(req.body?.requiredSourceCategories)) {
        batch.requiredSourceCategories = sanitizeStringArray(
          req.body.requiredSourceCategories,
          12,
          60
        ).filter((s): s is CmsPlannedSourceCategory =>
          VALID_PLANNED_SOURCES.includes(s as CmsPlannedSourceCategory)
        );
      }

      // Append additional research topics when expanding batch
      if (Array.isArray(req.body?.addRecordIds)) {
        const additions = sanitizeStringArray(req.body.addRecordIds, 20, 80).filter(
          (rid) => Boolean(store.researchRecords[rid]) && !batch.recordIds.includes(rid)
        );
        for (const rid of additions) {
          if (batch.recordIds.length >= 25) break;
          batch.recordIds.push(rid);
          batch.results.push({
            recordId: rid,
            title: store.researchRecords[rid]?.title || rid,
            status: 'queued',
            mode: batch.mode,
            message: 'Appended during batch expansion.',
          });
        }
        if (batch.status === 'completed' && additions.length > 0) {
          batch.status = 'queued';
        }
      }

      batch.updatedAt = new Date().toISOString();
      appendAudit(
        store,
        actor,
        'REVISE_RESEARCH_BATCH',
        'research_batch',
        batch.id,
        `Revised/expanded batch "${batch.name}" (${batch.recordIds.length} total topics)`
      );
      saveStore(store);
      return res.json({ batch });
    }
  );

  app.post(
    '/api/admin/artopedia/research/batches/:id/process-next',
    requireCmsAuth,
    requirePermission('draft_articles'),
    async (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const batchId = sanitizeId(req.params.id, 80);
      const batch = store.researchBatches[batchId];
      if (!batch) return res.status(404).json({ error: 'Research batch job not found.' });
      if (batch.lockedUntilBatchAComplete && batch.batchGroup && batch.batchGroup !== 'A') {
        return res.status(409).json({
          error: `Batch ${batch.batchGroup} ("${batch.name}") is queued and locked until Volume 01 Batch A progress and quality verification are reviewed and saved.`,
        });
      }
      if (batch.status === 'paused' || batch.status === 'planned') {
        batch.status = 'in_progress';
      }

      const idx = batch.results.findIndex((r) => r.status === 'queued');
      if (idx === -1) {
        batch.status = 'completed';
        batch.updatedAt = new Date().toISOString();
        saveStore(store);
        return res.json({ batch, processed: null });
      }

      const item = batch.results[idx];
      const rec = store.researchRecords[item.recordId];
      if (!rec) {
        batch.results[idx] = {
          ...item,
          status: 'error',
          message: 'Research record missing from database.',
          processedAt: new Date().toISOString(),
        };
      } else {
        batch.status = 'in_progress';
        const result = await processSingleBatchRecord(rec, batch.mode, actor.name);
        batch.results[idx] = result;
      }

      batch.currentIndex = batch.results.filter((r) => r.status !== 'queued').length;
      const remaining = batch.results.some((r) => r.status === 'queued');
      if (!remaining) {
        batch.status = batch.results.every((r) => r.status === 'error') ? 'failed' : 'completed';
      }
      batch.updatedAt = new Date().toISOString();
      detectInventoryGaps(store);

      appendAudit(
        store,
        actor,
        'STEP_RESEARCH_BATCH',
        'research_batch',
        batch.id,
        `Processed item ${batch.currentIndex}/${batch.recordIds.length} ("${item.title}") -> ${batch.results[idx].status}`
      );
      saveStore(store);
      return res.json({
        batch,
        processed: batch.results[idx],
        updatedRecord: rec || null,
      });
    }
  );

  app.patch(
    '/api/admin/artopedia/research/batches/:id/status',
    requireCmsAuth,
    requirePermission('manage_assignments'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const batchId = sanitizeId(req.params.id, 80);
      const batch = store.researchBatches[batchId];
      if (!batch) return res.status(404).json({ error: 'Research batch job not found.' });

      const nextStatus = req.body?.status;
      if (
        nextStatus === 'planned' ||
        nextStatus === 'paused' ||
        nextStatus === 'queued' ||
        nextStatus === 'in_progress'
      ) {
        batch.status = nextStatus;
        batch.updatedAt = new Date().toISOString();
        appendAudit(
          store,
          actor,
          'UPDATE_RESEARCH_BATCH_STATUS',
          'research_batch',
          batch.id,
          `Set batch "${batch.name}" status to ${nextStatus}`
        );
        saveStore(store);
      }
      return res.json({ batch });
    }
  );

  // =========================================================================
  // INVENTORY COMPLETENESS & GAP DETECTION (Human-Reviewed Suggestions Only)
  // =========================================================================

  app.post(
    '/api/admin/artopedia/research/gaps/scan',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const suggestions = detectInventoryGaps(store);
      appendAudit(
        store,
        actor,
        'RUN_INVENTORY_GAP_SCAN',
        'gap_suggestion',
        'global-inventory',
        `Ran inventory completeness & gap scan (${suggestions.filter((s) => s.status === 'open').length} open findings)`
      );
      saveStore(store);
      return res.json({ suggestions });
    }
  );

  app.post(
    '/api/admin/artopedia/research/gaps/:id/review',
    requireCmsAuth,
    requirePermission('manage_classification'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const gapId = sanitizeId(req.params.id, 120);
      const gap = store.gapSuggestions[gapId];
      if (!gap) return res.status(404).json({ error: 'Gap suggestion not found.' });

      const decision = req.body?.decision;
      if (decision !== 'accept' && decision !== 'dismiss' && decision !== 'reopen') {
        return res.status(400).json({ error: 'Valid decision (accept, dismiss, reopen) is required.' });
      }

      const now = new Date().toISOString();
      let createdSkeletonRecord: CmsResearchRecord | null = null;

      if (decision === 'accept') {
        gap.status = 'accepted';
        // Safe remediation ONLY for missing_discipline: registers an honest `identified` skeleton record (never an article)
        if (gap.gapType === 'missing_discipline' && gap.targetDisciplineId) {
          const disc = ALL_DISCIPLINE_RECORDS.find((d) => d.id === gap.targetDisciplineId);
          if (disc) {
            const existing = Object.values(store.researchRecords).find(
              (r) => r.linkedDisciplineId === disc.id || r.slug === disc.slug
            );
            if (!existing) {
              const recId = `AO-RES-${disc.primaryVolumeId.replace('artopedia-vol-', 'V')}-${disc.slug
                .toUpperCase()
                .replace(/[^A-Z0-9]+/g, '-')
                .slice(0, 28)}`;
              createdSkeletonRecord = {
                id: recId,
                slug: disc.slug,
                title: disc.title,
                alternativeNames: disc.alternativeNames.map((a) => a.term),
                regionalNames: [],
                transliterations: [],
                category: 'major_discipline',
                classificationLevel: 'L2',
                primaryVolumeId: disc.primaryVolumeId,
                volumeIds: Array.from(new Set([disc.primaryVolumeId, ...disc.relatedVolumeIds])),
                relatedRecordIds: [],
                linkedDisciplineId: disc.id,
                articleTypeTarget: 'major-discipline',
                status: 'identified',
                priority: 1,
                priorityRationale: 'Accepted from Gap Detection Scan (skeleton record only).',
                sourceDiscoveryStatus: 'not_started',
                plannedSourceCategories: ['academic_book', 'peer_reviewed_journal'],
                documentedGaps: ['Source discovery and country links pending'],
                researchDescription: disc.introduction,
                researchQuestions: `Identify primary & peer-reviewed sources for ${disc.title}.`,
                keywords: [disc.slug],
                regionalAssociations: [],
                isPilotTopic: false,
                requiresCulturalValidation: false,
                restrictedSacredKnowledge: false,
                aiAssistedOutlineUsed: false,
                inventoryBranches: {
                  subDisciplines: [],
                  individualArtForms: [],
                  stylesAndMovements: [],
                  techniquesAndMethods: [],
                  materialsAndTools: [],
                  historicalPeriods: [],
                  regionalIndigenousPractices: [],
                  notablePractitioners: [],
                  professionalSpecialisations: [],
                  relatedAcademicSubjects: [...disc.relatedEncyclopediaSubjects],
                },
                countryLinks: [],
                referenceIds: [],
                dossier: createBlankDossier(disc.introduction, ''),
                verification: createBlankVerification(),
                qualityAssessment: createBlankQualityAssessment(),
                createdAt: now,
                updatedAt: now,
                updatedBy: actor.name,
              };
              store.researchRecords[recId] = createdSkeletonRecord;
            }
          }
        }
      } else if (decision === 'dismiss') {
        gap.status = 'dismissed';
      } else {
        gap.status = 'open';
      }

      gap.reviewerNote = sanitizeText(req.body?.reviewerNote, 500) || undefined;
      gap.reviewedBy = decision === 'reopen' ? undefined : actor.name;
      gap.reviewedAt = decision === 'reopen' ? undefined : now;

      appendAudit(
        store,
        actor,
        'REVIEW_GAP_SUGGESTION',
        'gap_suggestion',
        gapId,
        `${decision.toUpperCase()} gap suggestion "${gap.title}"${createdSkeletonRecord ? ` (registered skeleton ${createdSkeletonRecord.id})` : ''}`
      );
      saveStore(store);
      return res.json({ gap, createdSkeletonRecord });
    }
  );

  // =========================================================================
  // ARTOPEDIA SEO & GLOBAL DISCOVERABILITY MANAGEMENT
  // =========================================================================

  app.get('/api/admin/artopedia/seo/audit', requireCmsAuth, (req: CmsAuthedRequest, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const report = computeSeoAuditReport(origin, store);
    return res.json({ report });
  });

  app.put(
    '/api/admin/artopedia/seo/override',
    requireCmsAuth,
    requirePermission('manage_seo'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const entityKey = sanitizeText(req.body?.entityKey, 140);
      if (!entityKey || !/^[a-z0-9:_-]+$/i.test(entityKey)) {
        return res.status(400).json({ error: 'Valid entityKey is required for SEO override.' });
      }

      const VALID_PAGE_TYPES: CmsSeoPageType[] = [
        'homepage',
        'volume',
        'discipline',
        'sub_discipline',
        'art_form',
        'style_tradition',
        'academic_article',
        'country_profile',
        'cultural_tradition',
        'artist_master_profile',
        'institution_art_school',
        'glossary',
      ];
      const contentType: CmsSeoPageType = VALID_PAGE_TYPES.includes(req.body?.contentType)
        ? req.body.contentType
        : 'academic_article';

      if (req.body?.clear === true) {
        delete store.seoOverrides[entityKey];
        if (entityKey.startsWith('article:')) {
          const artId = entityKey.slice('article:'.length);
          if (store.articles[artId]) {
            delete store.articles[artId].seoOverride;
          }
        }
        appendAudit(
          store,
          actor,
          'RESET_SEO_OVERRIDE',
          'seo',
          entityKey,
          `Reset SEO metadata override for ${entityKey} to automatic generation`
        );
        saveStore(store);
        return res.json({ cleared: true, entityKey });
      }

      const indexingStatusOverride: 'auto' | CmsSeoIndexingStatus =
        req.body?.indexingStatusOverride === 'index' ||
        req.body?.indexingStatusOverride === 'noindex'
          ? req.body.indexingStatusOverride
          : 'auto';

      const canonicalRaw = sanitizeText(req.body?.canonicalUrl, 240);
      const featuredRaw = sanitizeText(req.body?.featuredImage, 500);
      if (featuredRaw && !featuredRaw.startsWith('/') && !sanitizeHttpUrl(featuredRaw)) {
        return res
          .status(400)
          .json({ error: 'Featured image must be a relative media path or valid http(s) URL.' });
      }

      const now = new Date().toISOString();
      const override: CmsSeoOverride = {
        entityKey,
        contentType,
        seoTitle: sanitizeText(req.body?.seoTitle, 100) || undefined,
        metaDescription: sanitizeText(req.body?.metaDescription, 220) || undefined,
        canonicalUrl: canonicalRaw || undefined,
        primaryKeyword: sanitizeText(req.body?.primaryKeyword, 120) || undefined,
        secondaryKeywords: Array.isArray(req.body?.secondaryKeywords)
          ? sanitizeStringArray(req.body.secondaryKeywords, 20, 80)
          : undefined,
        authorOrResearcher: sanitizeText(req.body?.authorOrResearcher, 140) || undefined,
        featuredImage: featuredRaw || undefined,
        imageAltText: sanitizeText(req.body?.imageAltText, 240) || undefined,
        indexingStatusOverride,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.seoOverrides[entityKey] = override;
      if (entityKey.startsWith('article:')) {
        const artId = entityKey.slice('article:'.length);
        if (store.articles[artId]) {
          store.articles[artId].seoOverride = override;
        }
      }

      appendAudit(
        store,
        actor,
        'UPDATE_SEO_OVERRIDE',
        'seo',
        entityKey,
        `Updated SEO metadata override for ${entityKey} (${contentType})`
      );
      saveStore(store);
      return res.json({ override });
    }
  );

  // =========================================================================
  // PROMPT 17 — ACADEMIC ARTICLE PRODUCTION & RESEARCH ENGINE ROUTES
  // =========================================================================

  // 1. Save / Update Research Scope & Article Plan (blocks duplicate canonical coverage)
  app.post(
    '/api/admin/artopedia/article-plans',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const providedId = sanitizeId(req.body?.id, 80);
      const existing = providedId ? store.articlePlans[providedId] : undefined;

      const primaryResearchRecordId =
        sanitizeId(req.body?.primaryResearchRecordId, 80) || existing?.primaryResearchRecordId;
      const primaryRec = primaryResearchRecordId
        ? store.researchRecords[primaryResearchRecordId]
        : undefined;
      if (!primaryRec) {
        return res.status(400).json({ error: 'Valid primary Research Inventory record is required.' });
      }
      if (!checkVolumeScope(actor, primaryRec.primaryVolumeId)) {
        return res.status(403).json({ error: 'Primary research subject belongs to a volume outside your scope.' });
      }

      const duplicatePlan = Object.values(store.articlePlans).find(
        (p) =>
          p.id !== existing?.id &&
          (p.primaryResearchRecordId === primaryResearchRecordId ||
            (primaryRec.slug && toSlug(p.title) === primaryRec.slug))
      );
      if (duplicatePlan) {
        return res.status(409).json({
          error: `Duplicate article plan blocked: canonical production plan "${duplicatePlan.id}" already covers "${primaryRec.title}". Open or update the existing plan instead.`,
          existingPlanId: duplicatePlan.id,
        });
      }

      const articleTypeRaw = req.body?.articleType as CmsArticleType;
      const articleType: CmsArticleType = VALID_ARTICLE_TYPES.includes(articleTypeRaw)
        ? articleTypeRaw
        : existing?.articleType || primaryRec.articleTypeTarget || 'major-discipline';

      const resolvedPrimaryId = primaryRec.id;
      const researchRecordIds: string[] = Array.from(
        new Set([
          resolvedPrimaryId,
          ...sanitizeStringArray(req.body?.researchRecordIds ?? existing?.researchRecordIds ?? [], 20, 80).filter(
            (rid) => Boolean(store.researchRecords[rid])
          ),
        ])
      );

      const title = sanitizeText(req.body?.title, 200) || existing?.title || primaryRec.title;
      const now = new Date().toISOString();
      const id =
        existing?.id ||
        `AO-PLAN-${primaryRec.primaryVolumeId.replace('artopedia-vol-', 'V')}-${crypto
          .randomBytes(3)
          .toString('hex')
          .toUpperCase()}`;

      const linkedArticleId = sanitizeId(req.body?.linkedArticleId, 80) || existing?.linkedArticleId || primaryRec.linkedArticleId;
      const linkedArticle = linkedArticleId ? store.articles[linkedArticleId] : undefined;

      const outlineSections = Array.isArray(req.body?.outlineSections)
        ? req.body.outlineSections.slice(0, 28).map((item: any, idx: number) => ({
            sectionKey: sanitizeId(item?.sectionKey, 80) || `sec-${idx + 1}`,
            sectionNumber: sanitizeText(item?.sectionNumber, 12) || String(idx + 1).padStart(2, '0'),
            title: sanitizeText(item?.title, 160) || `Section ${idx + 1}`,
            include: item?.include !== false,
            notApplicableReason: sanitizeText(item?.notApplicableReason, 300) || undefined,
            plannedNotes: sanitizeText(item?.plannedNotes, 1500),
            targetWordCount: Math.max(0, Math.min(5000, Number(item?.targetWordCount) || 250)),
          }))
        : existing?.outlineSections ||
          CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
            sectionKey: tpl.key,
            sectionNumber: tpl.sectionNumber,
            title: tpl.title,
            include: true,
            plannedNotes: tpl.guidance,
            targetWordCount: tpl.key === 'abstract' ? 180 : idx < 8 ? 350 : 220,
          }));

      const citationStyle: CmsCitationStyle =
        req.body?.citationStyle === 'chicago' ? 'chicago' : existing?.citationStyle || 'apa7';

      const plan: CmsArticlePlan = {
        id,
        title,
        articleType,
        primaryVolumeId: sanitizeId(req.body?.primaryVolumeId, 80) || primaryRec.primaryVolumeId,
        primaryResearchRecordId: resolvedPrimaryId,
        researchRecordIds,
        linkedArticleId,
        readinessStage: computeHonestPlanReadiness(primaryRec, linkedArticle),
        researchObjective: sanitizeText(
          req.body?.researchObjective ?? existing?.researchObjective ?? primaryRec.researchDescription,
          2500
        ),
        scopeBoundaries: sanitizeText(req.body?.scopeBoundaries ?? existing?.scopeBoundaries, 2000),
        keyResearchQuestions: Array.isArray(req.body?.keyResearchQuestions)
          ? sanitizeStringArray(req.body.keyResearchQuestions, 16, 400)
          : existing?.keyResearchQuestions || [],
        workingDefinitions: sanitizeText(req.body?.workingDefinitions ?? existing?.workingDefinitions, 2500),
        historicalPeriodCoverage: sanitizeText(
          req.body?.historicalPeriodCoverage ?? existing?.historicalPeriodCoverage,
          1000
        ),
        geographicCoverage: sanitizeText(req.body?.geographicCoverage ?? existing?.geographicCoverage, 1000),
        culturalCommunities: sanitizeText(req.body?.culturalCommunities ?? existing?.culturalCommunities, 1000),
        classificationNotes: sanitizeText(req.body?.classificationNotes ?? existing?.classificationNotes, 1000),
        relatedDisciplines: sanitizeStringArray(
          req.body?.relatedDisciplines ?? existing?.relatedDisciplines ?? [],
          25,
          120
        ),
        expectedDepth:
          sanitizeText(req.body?.expectedDepth, 80) ||
          existing?.expectedDepth ||
          CMS_ARTICLE_DEPTH_TARGETS[articleType]?.wordRange ||
          '1,500–3,000 words',
        requiredSourceCategories: sanitizeStringArray(
          req.body?.requiredSourceCategories ?? existing?.requiredSourceCategories ?? [],
          12,
          60
        ) as CmsPlannedSourceCategory[],
        citationStyle,
        limitations: sanitizeText(req.body?.limitations ?? existing?.limitations, 1500),
        specialistReviewRequirements: sanitizeText(
          req.body?.specialistReviewRequirements ?? existing?.specialistReviewRequirements,
          1000
        ),
        assignedAuthorId: sanitizeId(req.body?.assignedAuthorId, 80) || existing?.assignedAuthorId || actor.id,
        outlineSections,
        createdAt: existing?.createdAt || now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.articlePlans[id] = plan;
      appendAudit(
        store,
        actor,
        existing ? 'UPDATE_ARTICLE_PLAN' : 'CREATE_ARTICLE_PLAN',
        'article_plan',
        id,
        `${existing ? 'Updated' : 'Created'} article production plan "${title}" (${articleType}, ${researchRecordIds.length} research records)`
      );
      saveStore(store);
      return res.status(existing ? 200 : 201).json({ plan });
    }
  );

  // 2. Convert / Open Canonical 16-Section Article from Article Plan + Linked Research Records
  app.post(
    '/api/admin/artopedia/article-plans/:id/create-article',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const planId = sanitizeId(req.params.id, 80);
      const plan = store.articlePlans[planId];
      if (!plan) return res.status(404).json({ error: 'Article production plan not found.' });
      if (!checkVolumeScope(actor, plan.primaryVolumeId)) {
        return res.status(403).json({ error: 'Plan belongs to a volume outside your editorial scope.' });
      }

      // Duplicate canonical article protection
      const existingLinked = plan.linkedArticleId ? store.articles[plan.linkedArticleId] : undefined;
      const existingSameTopic = Object.values(store.articles).find(
        (a) =>
          a.workflowStage !== 'archived' &&
          (a.id === plan.linkedArticleId ||
            a.articlePlanId === plan.id ||
            a.linkedResearchRecordIds?.includes(plan.primaryResearchRecordId) ||
            (plan.primaryResearchRecordId &&
              store.researchRecords[plan.primaryResearchRecordId]?.linkedArticleId === a.id) ||
            toSlug(a.title) === toSlug(plan.title))
      );
      if (existingLinked || existingSameTopic) {
        const targetArt = existingLinked || existingSameTopic!;
        if (req.body?.returnExisting === true) {
          return res.json({ article: targetArt, plan, alreadyExisted: true });
        }
        return res.status(409).json({
          error: `Duplicate canonical article blocked: "${targetArt.title}" (${targetArt.id}) already covers this research subject. Open the existing manuscript instead.`,
          existingArticleId: targetArt.id,
        });
      }

      const linkedRecords = plan.researchRecordIds
        .map((rid) => store.researchRecords[rid])
        .filter(Boolean) as CmsResearchRecord[];
      const primaryRec = store.researchRecords[plan.primaryResearchRecordId] || linkedRecords[0];

      const mergedRefIds = Array.from(
        new Set(
          linkedRecords.flatMap((r) => [
            ...(r.referenceIds || []),
            ...(r.dossier?.supportingReferenceIds || []),
          ])
        )
      );
      const mergedCountryIds = Array.from(
        new Set(linkedRecords.flatMap((r) => (r.countryLinks || []).map((c) => c.countryId)))
      );
      const mergedCulturalTraditions = Array.from(
        new Set(linkedRecords.flatMap((r) => r.inventoryBranches?.regionalIndigenousPractices || []))
      ).slice(0, 24);
      const mergedKeywords = Array.from(
        new Set([
          ...(primaryRec?.keywords || []),
          ...linkedRecords.flatMap((r) => r.inventoryBranches?.subDisciplines || []),
          ...plan.relatedDisciplines,
        ])
      ).slice(0, 28);

      const d = primaryRec?.dossier;
      const dossierBodyMap: Record<string, string> = d
        ? {
            abstract: [d.executiveSummary, d.subjectAndScope].filter(Boolean).join('\n\n'),
            introduction: [plan.workingDefinitions, d.workingDefinition].filter(Boolean).join('\n\n'),
            'origins-history': d.historicalBackground || '',
            'evolution-development': d.historicalTimeline || '',
            'types-classification': d.classificationAndVariations || '',
            'techniques-methodologies': d.techniquesAndMethodologies || '',
            'materials-tools-instruments': d.materialsAndInstruments || '',
            'regional-traditions': d.geographicCulturalContext || '',
            'masters-practitioners': [d.importantPractitioners, d.institutionsAndTraditions]
              .filter(Boolean)
              .join('\n\n'),
            'professional-practice': d.professionalApplications || '',
            'contemporary-developments': [d.contemporaryDevelopments, d.conflictingInterpretations]
              .filter(Boolean)
              .join('\n\n'),
            glossary: d.importantTerminology || '',
            'related-articles': d.relatedArtFormsSummary || '',
            'references-bibliography': [d.researchLimitations, d.unresolvedResearchQuestions]
              .filter(Boolean)
              .join('\n\n'),
          }
        : {};

      const outlineSource: CmsArticlePlanOutlineItem[] =
        plan.outlineSections.length > 0
          ? plan.outlineSections
          : CMS_16_SECTION_TEMPLATES.map((t) => ({
              sectionKey: t.key,
              sectionNumber: t.sectionNumber,
              title: t.title,
              include: true,
              notApplicableReason: undefined,
              plannedNotes: t.guidance,
              targetWordCount: 300,
            }));

      const sections: CmsArticleSection[] = outlineSource.map((ol, idx) => ({
        key: ol.sectionKey,
        sectionNumber: ol.sectionNumber,
        title: ol.title,
        enabled: ol.include !== false,
        isNotApplicable: Boolean(ol.notApplicableReason),
        notApplicableReason: ol.notApplicableReason,
        order: idx + 1,
        body: sanitizeText(dossierBodyMap[ol.sectionKey] || '', 40000),
        evidenceNotes: ol.plannedNotes,
        tables: [],
        mediaIds: [],
        citationIds: ol.sectionKey === 'references-bibliography' ? [...mergedRefIds] : [],
        footnotes: [],
      }));

      const now = new Date().toISOString();
      const articleId = `AO-ART-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
      const requiresCultural = linkedRecords.some(
        (r) => r.requiresCulturalValidation || r.restrictedSacredKnowledge
      );
      const anyRestricted = linkedRecords.some((r) => r.restrictedSacredKnowledge);

      const article: CmsArticleRecord = {
        id: articleId,
        slug: primaryRec?.slug || toSlug(plan.title) || articleId.toLowerCase(),
        title: plan.title,
        subtitle: `Scholarly Encyclopaedic Entry · ${plan.expectedDepth}`,
        alternativeNames: primaryRec?.alternativeNames || [],
        articleType: plan.articleType,
        volumeId: plan.primaryVolumeId,
        parentDisciplineId: primaryRec?.linkedDisciplineId || plan.primaryResearchRecordId,
        associatedArtFormIds: [],
        countryIds: mergedCountryIds,
        culturalTraditions: mergedCulturalTraditions,
        keywords: mergedKeywords,
        requiresCulturalReview: requiresCultural,
        culturalSensitivityFlag: anyRestricted
          ? 'Linked research carries sacred/restricted cultural protection.'
          : undefined,
        workflowStage: anyRestricted ? 'restricted' : 'research_in_progress',
        authorIds: [actor.id],
        assignedReviewerIds: primaryRec?.assignedReviewerId ? [primaryRec.assignedReviewerId] : [],
        assignedCulturalConsultantIds: primaryRec?.assignedCulturalConsultantId
          ? [primaryRec.assignedCulturalConsultantId]
          : [],
        sections,
        referenceIds: mergedRefIds,
        mediaIds: [],
        comments: [],
        approvals: [],
        linkedResearchRecordIds: plan.researchRecordIds,
        articlePlanId: plan.id,
        citationStyle: plan.citationStyle,
        expectedWordRange: plan.expectedDepth,
        versionNumber: '0.1',
        versionHistory: [
          {
            versionNumber: '0.1',
            savedAt: now,
            savedById: actor.id,
            savedByName: actor.name,
            savedByRole: actor.role,
            stageAtSave: anyRestricted ? 'restricted' : 'research_in_progress',
            changeSummary: `Initialized 16-section article manuscript from Article Plan ${plan.id}`,
            title: plan.title,
            subtitle: `Scholarly Encyclopaedic Entry · ${plan.expectedDepth}`,
            abstractText: sections.find((s) => s.key === 'abstract')?.body || '',
            sections: JSON.parse(JSON.stringify(sections)),
            referenceIds: mergedRefIds,
          },
        ],
        createdAt: now,
        updatedAt: now,
        updatedBy: actor.name,
      };

      store.articles[articleId] = article;
      plan.linkedArticleId = articleId;
      plan.readinessStage = 'draft_in_progress';
      plan.updatedAt = now;
      plan.updatedBy = actor.name;

      for (const rec of linkedRecords) {
        if (!rec.linkedArticleId) rec.linkedArticleId = articleId;
        const st = normalizeResearchStatus(rec.status);
        if (st === 'dossier_completed' || st === 'article_draft_required' || st === 'research_in_progress') {
          rec.status = 'article_draft_required';
        }
        rec.updatedAt = now;
      }

      for (const refId of mergedRefIds) {
        const ref = store.references[refId];
        if (ref && !ref.articleIds.includes(articleId)) {
          ref.articleIds.push(articleId);
        }
      }

      appendAudit(
        store,
        actor,
        'CREATE_ARTICLE_FROM_PLAN',
        'article_production',
        articleId,
        `Created canonical article "${article.title}" (${articleId}) from plan ${plan.id} linking ${plan.researchRecordIds.length} research topic(s)`
      );
      saveStore(store);
      return res.status(201).json({ article, plan, alreadyExisted: false });
    }
  );

  // 3. Deterministic Citation, Bibliography & Manuscript Completeness Audit
  app.get(
    '/api/admin/artopedia/articles/:id/citation-audit',
    requireCmsAuth,
    (req: CmsAuthedRequest, res: Response) => {
      const articleId = sanitizeId(req.params.id, 80);
      const article = store.articles[articleId];
      if (!article) return res.status(404).json({ error: 'Article not found.' });
      const plan = article.articlePlanId ? store.articlePlans[article.articlePlanId] : undefined;
      const report = auditArticleCitationsAndQuality(article, Object.values(store.references), plan);
      return res.json({ report });
    }
  );

  // 4. Batch Reference Import (strict URL check, deduplication, always defaults to unverified)
  app.post(
    '/api/admin/artopedia/references/import',
    requireCmsAuth,
    requirePermission('manage_references'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 50) : [];
      if (items.length === 0) {
        return res.status(400).json({ error: 'Provide an array of reference items to import (1–50).' });
      }

      const defaultResearchIds = sanitizeStringArray(req.body?.researchRecordIds ?? [], 20, 80);
      const defaultArticleIds = sanitizeStringArray(req.body?.articleIds ?? [], 20, 80);
      const now = new Date().toISOString();

      const created: CmsReferenceRecord[] = [];
      const skipped: Array<{ index: number; reason: string }> = [];

      items.forEach((raw: any, index: number) => {
        const author = sanitizeText(raw?.authorOrOrganization, 200);
        const title = sanitizeText(raw?.publicationTitle, 280);
        if (!author || !title) {
          skipped.push({ index, reason: 'Missing authorOrOrganization or publicationTitle' });
          return;
        }
        const rawUrl = typeof raw?.url === 'string' ? raw.url.trim() : '';
        const cleanUrl = rawUrl ? sanitizeHttpUrl(rawUrl) : undefined;
        if (rawUrl && !cleanUrl) {
          skipped.push({ index, reason: `Rejected unsafe/invalid URL "${rawUrl}"` });
          return;
        }
        const identifier = sanitizeText(raw?.identifier, 120);
        const dup = Object.values(store.references).find((r) => {
          if (identifier && r.identifier.toLowerCase() === identifier.toLowerCase()) return true;
          return (
            r.publicationTitle.toLowerCase() === title.toLowerCase() &&
            r.authorOrOrganization.toLowerCase() === author.toLowerCase()
          );
        });
        if (dup) {
          skipped.push({ index, reason: `Duplicate of existing ${dup.id}` });
          return;
        }

        const sourceType = VALID_REF_TYPES.includes(raw?.sourceType)
          ? (raw.sourceType as CmsReferenceSourceType)
          : 'book';
        const id = `AO-REF-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
        const rec: CmsReferenceRecord = {
          id,
          authorOrOrganization: author,
          publicationTitle: title,
          sourceType,
          publisherOrJournal: sanitizeText(raw?.publisherOrJournal, 200),
          publicationYear: sanitizeText(raw?.publicationYear, 20),
          identifier,
          countryOrRegion: sanitizeText(raw?.countryOrRegion, 160) || undefined,
          url: cleanUrl,
          accessDate: sanitizeText(raw?.accessDate, 30) || now.slice(0, 10),
          relevantPagesOrSections: sanitizeText(raw?.relevantPagesOrSections, 200) || undefined,
          researchNotes: sanitizeText(raw?.researchNotes, 2000) || undefined,
          articleIds: [...defaultArticleIds],
          researchRecordIds: [...defaultResearchIds],
          verificationStatus: 'unverified', // Always unverified on import until verified by reviewer/editor
          createdAt: now,
          updatedAt: now,
        };
        store.references[id] = rec;
        for (const rId of defaultResearchIds) {
          const rRec = store.researchRecords[rId];
          if (rRec && !rRec.referenceIds.includes(id)) rRec.referenceIds.push(id);
        }
        for (const aId of defaultArticleIds) {
          const art = store.articles[aId];
          if (art && !art.referenceIds.includes(id)) art.referenceIds.push(id);
        }
        created.push(rec);
      });

      appendAudit(
        store,
        actor,
        'IMPORT_REFERENCES',
        'reference',
        'batch-import',
        `Imported ${created.length} source record(s) (all defaulted to unverified); skipped ${skipped.length}`
      );
      saveStore(store);
      return res.status(201).json({ created, skipped });
    }
  );

  // 5. Controlled Article Production Batch Decisions (Approve, Reject, Reassign, Retry Failed)
  app.post(
    '/api/admin/artopedia/article-production/batches/:id/decision',
    requireCmsAuth,
    requirePermission('manage_assignments'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const batchId = sanitizeId(req.params.id, 80);
      const batch = store.researchBatches[batchId];
      if (!batch) return res.status(404).json({ error: 'Production batch not found.' });

      const action = req.body?.action as
        | 'approve_batch'
        | 'reject_batch'
        | 'reassign'
        | 'retry_failed'
        | 'pause'
        | 'resume';
      const note = sanitizeText(req.body?.note, 800);
      const now = new Date().toISOString();

      if (action === 'approve_batch' || action === 'reject_batch') {
        if (!roleHasPermission(actor.role, 'review_editorial') && !roleHasPermission(actor.role, 'publish_articles')) {
          return res.status(403).json({ error: 'Only Editors-in-Chief, Volume Editors, or Super Admins may approve or reject production batches.' });
        }
        batch.editorialApprovalDecision = action === 'approve_batch' ? 'approved' : 'rejected';
        batch.editorialApprovalNote = note || undefined;
        batch.editorialReviewedBy = actor.name;
        batch.editorialReviewedAt = now;
      } else if (action === 'reassign') {
        const assigneeId = sanitizeId(req.body?.assignedResearcherId, 80);
        if (!assigneeId) return res.status(400).json({ error: 'Target researcher/editor ID is required for reassignment.' });
        batch.reassignedToResearcherId = assigneeId;
        batch.assignedResearcherId = assigneeId;
      } else if (action === 'retry_failed') {
        // Only reset errored items back to queued — never discard completed items
        batch.results = batch.results.map((r) =>
          r.status === 'error'
            ? { ...r, status: 'queued', message: 'Re-queued for retry (completed items preserved).' }
            : r
        );
        if (batch.results.some((r) => r.status === 'queued')) {
          batch.status = 'queued';
        }
      } else if (action === 'pause') {
        batch.status = 'paused';
        batch.pausedAt = now;
      } else if (action === 'resume') {
        batch.status = batch.results.some((r) => r.status === 'queued') ? 'queued' : 'completed';
      } else {
        return res.status(400).json({ error: 'Unsupported batch decision action.' });
      }

      batch.updatedAt = now;
      appendAudit(
        store,
        actor,
        `BATCH_${action.toUpperCase()}`,
        'research_batch',
        batch.id,
        `Executed "${action}" on batch "${batch.name}"${note ? `: ${note}` : ''}`
      );
      saveStore(store);
      return res.json({ batch });
    }
  );

  // 6. Grounded AI-Assisted Academic Writing (Strict @google/genai gemini-4-hydrogen, ZERO fake outputs)
  app.post(
    '/api/admin/artopedia/article-production/ai-assist',
    requireCmsAuth,
    requirePermission('draft_articles'),
    async (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const nowMs = Date.now();
      const rate = aiAssistRateLimits.get(actor.id) || { count: 0, windowStart: nowMs };
      if (nowMs - rate.windowStart > 60_000) {
        rate.count = 0;
        rate.windowStart = nowMs;
      }
      if (rate.count >= 15) {
        return res.status(429).json({
          error: 'AI academic assistance rate limit reached (max 15 requests/minute). Please wait briefly before running another query.',
        });
      }
      rate.count += 1;
      aiAssistRateLimits.set(actor.id, rate);

      const VALID_MODES: CmsAiAssistMode[] = [
        'outline_structure',
        'summarise_notes',
        'draft_section',
        'improve_clarity',
        'identify_repetition',
        'suggest_missing_topics',
        'suggest_source_categories',
        'compare_interpretations',
        'glossary_suggestions',
        'identify_missing_citations',
        'recommend_related_records',
      ];
      const mode = req.body?.mode as CmsAiAssistMode;
      if (!VALID_MODES.includes(mode)) {
        return res.status(400).json({ error: 'Valid AI academic assistance mode is required.' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured in Settings -> Secrets. Grounded AI writing assistance requires a valid server-side Gemini API key and does not generate simulated prose.',
          code: 'GEMINI_NOT_CONFIGURED',
        });
      }

      const articleId = sanitizeId(req.body?.articleId, 80);
      const planId = sanitizeId(req.body?.planId, 80);
      const researchRecordId = sanitizeId(req.body?.researchRecordId, 80);
      const sectionKey = sanitizeId(req.body?.sectionKey, 80);
      const sectionDraftText = sanitizeText(req.body?.sectionDraftText, 12000);
      const userGuidance = sanitizeText(req.body?.userGuidance, 1500);

      const article = articleId ? store.articles[articleId] : undefined;
      const plan = planId
        ? store.articlePlans[planId]
        : article?.articlePlanId
        ? store.articlePlans[article.articlePlanId]
        : undefined;
      const primaryRec = researchRecordId
        ? store.researchRecords[researchRecordId]
        : plan?.primaryResearchRecordId
        ? store.researchRecords[plan.primaryResearchRecordId]
        : undefined;

      const refIds = Array.from(
        new Set([
          ...(article?.referenceIds || []),
          ...(primaryRec?.referenceIds || []),
          ...(primaryRec?.dossier?.supportingReferenceIds || []),
        ])
      );
      const linkedRefs = refIds
        .map((rid) => store.references[rid])
        .filter(Boolean) as CmsReferenceRecord[];

      const contextTitle = article?.title || plan?.title || primaryRec?.title || 'Untitled Research Subject';
      const groundingRefsText =
        linkedRefs.length > 0
          ? linkedRefs
              .map(
                (r) =>
                  `- [${r.id}] (${r.verificationStatus}) ${r.authorOrOrganization} (${r.publicationYear}). ${r.publicationTitle}. ${r.publisherOrJournal}. Pages: ${r.relevantPagesOrSections || 'unspecified'}. Notes: ${r.researchNotes || r.claimNotes || 'none'}`
              )
              .join('\n')
          : 'NONE — NO VERIFIED OR UNVERIFIED REFERENCES COLLECTED YET.';

      const dossierNotes = primaryRec?.dossier
        ? [
            `Scope: ${primaryRec.dossier.subjectAndScope}`,
            `Working Definition: ${primaryRec.dossier.workingDefinition}`,
            `Historical Background: ${primaryRec.dossier.historicalBackground}`,
            `Geographic/Cultural Context: ${primaryRec.dossier.geographicCulturalContext}`,
            `Timeline: ${primaryRec.dossier.historicalTimeline}`,
            `Techniques: ${primaryRec.dossier.techniquesAndMethodologies}`,
            `Materials: ${primaryRec.dossier.materialsAndInstruments}`,
            `Conflicting Interpretations: ${primaryRec.dossier.conflictingInterpretations || ''}`,
            `Limitations: ${primaryRec.dossier.researchLimitations || ''}`,
          ]
            .filter((line) => !line.endsWith(': '))
            .join('\n')
        : 'No structured research dossier text yet.';

      const modeInstructions: Record<CmsAiAssistMode, string> = {
        outline_structure: 'Propose an academic 16-section outline tailored strictly to the scope boundaries and dossier notes.',
        summarise_notes: 'Synthesise the provided Research Dossier notes and cite ONLY the provided [AO-REF-...] IDs where supported.',
        draft_section: `Draft scholarly encyclopaedic prose for section "${sectionKey || 'selected section'}" grounded ONLY in the dossier notes and linked references below. Insert exact [AO-REF-...] tags where supported, and mark unsupported claims with [CITATION NEEDED].`,
        improve_clarity: 'Improve academic precision, neutral tone, and clarity of the provided section draft without introducing any unverified facts.',
        identify_repetition: 'Compare sections and flag repetitive statements or structural redundancy across the manuscript.',
        suggest_missing_topics: 'Identify missing sub-topics, regional lineages, or historical gaps that researchers should investigate before review.',
        suggest_source_categories: 'Recommend priority source institutions, archive types, and search strategies without fabricating publication titles.',
        compare_interpretations: 'Compare scholarly debates or conflicting historical interpretations documented in the dossier/references.',
        glossary_suggestions: 'Extract key specialist or vernacular terms from the provided draft/dossier for Glossary definition review.',
        identify_missing_citations: 'Inspect the draft section and list specific factual/historical/chronological claims that lack an inline [AO-REF-...] citation.',
        recommend_related_records: 'Suggest cross-volume and cross-disciplinary links within ArtistOcean Artopedia based on the classification context.',
      };

      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const prompt = [
          `You are the Artopedia Academic Editorial Assistant helping a human scholar produce encyclopaedic content for ArtistOcean.`,
          `SUBJECT: ${contextTitle}`,
          `TASK (${mode}): ${modeInstructions[mode]}`,
          `STRICT SCHOLARLY INTEGRITY RULES (MANDATORY):`,
          `1. NEVER invent or fabricate citations, book titles, authors, ISBNs, DOIs, URLs, historical dates, or quotations.`,
          `2. ONLY cite references listed under LINKED REFERENCE LIBRARY below using their exact bracketed ID e.g. [AO-REF-...].`,
          `3. If evidence is missing in the dossier/references, explicitly write [CITATION NEEDED — HUMAN VERIFICATION REQUIRED] instead of guessing.`,
          `4. Respond with clean JSON matching: { "outputText": string, "evidenceGaps": string[], "referencedIdsUsed": string[], "suggestedNextSteps": string[] }.`,
          ``,
          `PLAN OBJECTIVE & BOUNDARIES:`,
          plan ? `${plan.researchObjective}\nBoundaries: ${plan.scopeBoundaries}\nQuestions: ${plan.keyResearchQuestions.join(' | ')}` : 'None supplied.',
          ``,
          `RESEARCH DOSSIER NOTES:`,
          dossierNotes.slice(0, 8000),
          ``,
          `LINKED REFERENCE LIBRARY:`,
          groundingRefsText,
          ``,
          sectionDraftText ? `CURRENT SECTION DRAFT:\n${sectionDraftText}` : '',
          userGuidance ? `EDITOR GUIDANCE:\n${userGuidance}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const resp = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });

        const rawText = resp.text?.trim() || '{}';
        let parsed: {
          outputText?: string;
          evidenceGaps?: string[];
          referencedIdsUsed?: string[];
          suggestedNextSteps?: string[];
        } = {};
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = { outputText: rawText };
        }

        const now = new Date().toISOString();
        if (article) {
          if (!article.aiAssistanceLog) article.aiAssistanceLog = [];
          article.aiAssistanceLog.unshift({
            id: `AI-${Date.now().toString(36).toUpperCase()}`,
            mode,
            sectionKey: sectionKey || undefined,
            actorName: actor.name,
            timestamp: now,
            note: `Ran grounded AI mode "${mode}" (${linkedRefs.length} refs in context) — marked unverified pending human review.`,
          });
          article.aiAssistanceLog = article.aiAssistanceLog.slice(0, 40);
          saveStore(store);
        }

        appendAudit(
          store,
          actor,
          'AI_ASSIST_WRITING',
          'article_production',
          articleId || planId || researchRecordId || 'workbench',
          `Invoked grounded Gemini (${mode}) for "${contextTitle}" with ${linkedRefs.length} reference(s)`
        );
        saveStore(store);

        return res.json({
          mode,
          aiUnverifiedWarning:
            'AI-assisted output is strictly marked UNVERIFIED. Human editors must validate every factual claim, cultural nuance, and citation tag before review or publication.',
          outputText: String(parsed.outputText || ''),
          evidenceGaps: Array.isArray(parsed.evidenceGaps) ? parsed.evidenceGaps.map(String) : [],
          referencedIdsUsed: Array.isArray(parsed.referencedIdsUsed)
            ? parsed.referencedIdsUsed.map(String)
            : [],
          suggestedNextSteps: Array.isArray(parsed.suggestedNextSteps)
            ? parsed.suggestedNextSteps.map(String)
            : [],
          linkedReferencesCount: linkedRefs.length,
        });
      } catch (err: any) {
        return res.status(502).json({
          error: `Gemini API call failed: ${err?.message || 'Upstream model error'}`,
          code: 'GEMINI_UPSTREAM_ERROR',
        });
      }
    }
  );

  // =========================================================================
  // PROMPT 18 – VOLUME 01 (VISUAL & FINE ARTS) ACADEMIC POPULATION PROGRAMME
  // =========================================================================

  app.get(
    '/api/admin/artopedia/volume-01/status',
    requireCmsAuth,
    (_req: CmsAuthedRequest, res: Response) => {
      return res.json(computeVolume01ProgrammeStatus(store));
    }
  );

  app.post(
    '/api/admin/artopedia/volume-01/sync',
    requireCmsAuth,
    requirePermission('manage_classification'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const syncResult = ensureVolume01HierarchyAndBatches(store);
      detectInventoryGaps(store);
      appendAudit(
        store,
        actor,
        'SYNC_VOLUME_01_HIERARCHY',
        'research_record',
        'artopedia-vol-01',
        `Synchronized Volume 01 hierarchy (+${syncResult.expandedRecordsAdded} nodes, +${syncResult.relationshipsAdded} links, ${syncResult.plansSynced} plans)`
      );
      saveStore(store);
      return res.json({
        syncResult,
        status: computeVolume01ProgrammeStatus(store),
      });
    }
  );

  app.post(
    '/api/admin/artopedia/volume-01/execute-batch-a',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const mode = req.body?.mode === 'step' ? 'step' : 'complete_batch_a';
      const limit = mode === 'step' ? 1 : undefined;

      const result = executeVolume01BatchA(store, actor.name, actor.id, { limit });
      store.volume01BatchAInitializedAt = store.volume01BatchAInitializedAt || new Date().toISOString();
      detectInventoryGaps(store);

      appendAudit(
        store,
        actor,
        'EXECUTE_VOLUME_01_BATCH_A',
        'research_batch',
        'BATCH-V01-01',
        `Executed Volume 01 Batch A (${mode}): processed ${result.processedRecords.length} record(s), ${result.remainingQueued} remaining queued`
      );
      saveStore(store);
      return res.json({
        result,
        status: computeVolume01ProgrammeStatus(store),
      });
    }
  );

  // =========================================================================
  // PROMPT 19 – GLOBAL 195-COUNTRY ARTS & CULTURAL HERITAGE DOCUMENTATION
  // =========================================================================

  app.get(
    '/api/admin/artopedia/countries/programme-status',
    requireCmsAuth,
    (_req: CmsAuthedRequest, res: Response) => {
      return res.json(computeCountryProgrammeStatus(store));
    }
  );

  app.put(
    '/api/admin/artopedia/countries/:countryId/dossier',
    requireCmsAuth,
    requirePermission('manage_countries'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      const canonicalCountry = ARTOPEDIA_COUNTRIES.find((c) => c.id === countryId);
      if (!canonicalCountry) {
        return res.status(404).json({
          error:
            'Country dossier updates must reference a canonical 195-state record (AO-CTY-*). Dependent territories remain separate.',
        });
      }

      const now = new Date().toISOString();
      const current =
        store.countryDossiers[countryId] ||
        createCountryDossierScaffold(canonicalCountry, store.countryOverrides[countryId], actor.name);

      const validProgStatuses: CmsCountryResearchProgramStatus[] = [
        'not_started',
        'identified',
        'research_in_progress',
        'dossier_completed',
        'article_drafting',
        'published_content_available',
        'further_research_required',
      ];
      const requestedStatus = req.body?.researchStatus as CmsCountryResearchProgramStatus;
      if (validProgStatuses.includes(requestedStatus)) {
        // Never allow marking published_content_available manually if no published article exists
        const hasPubArt = Object.values(store.articles).some(
          (a) => a.workflowStage === 'published' && (a.countryIds || []).includes(countryId)
        );
        current.researchStatus =
          requestedStatus === 'published_content_available' && !hasPubArt
            ? 'dossier_completed'
            : requestedStatus;
      } else if (current.researchStatus === 'not_started') {
        current.researchStatus = 'research_in_progress';
      }

      if (typeof req.body?.requiresCulturalConsultation === 'boolean') {
        current.requiresCulturalConsultation = req.body.requiresCulturalConsultation;
      }
      const cStatus = req.body?.culturalConsultationStatus;
      if (
        cStatus === 'not_required' ||
        cStatus === 'pending' ||
        cStatus === 'completed' ||
        cStatus === 'restricted_hold'
      ) {
        current.culturalConsultationStatus = cStatus;
      }
      if (typeof req.body?.culturalConsultationNotes === 'string') {
        current.culturalConsultationNotes = sanitizeText(req.body.culturalConsultationNotes, 3000);
      }

      // Section A: Country Overview
      if (req.body?.sectionAOverview && typeof req.body.sectionAOverview === 'object') {
        const sA = req.body.sectionAOverview;
        current.sectionAOverview = {
          historicalSummary: sanitizeText(sA.historicalSummary ?? current.sectionAOverview.historicalSummary, 6000),
          geographicCulturalContext: sanitizeText(
            sA.geographicCulturalContext ?? current.sectionAOverview.geographicCulturalContext,
            4000
          ),
          majorLanguagesNote: sanitizeText(sA.majorLanguagesNote ?? current.sectionAOverview.majorLanguagesNote, 2000),
          culturalRegions: Array.isArray(sA.culturalRegions)
            ? sanitizeStringArray(sA.culturalRegions, 40, 120)
            : current.sectionAOverview.culturalRegions,
          ethnolinguisticCommunities: Array.isArray(sA.ethnolinguisticCommunities)
            ? sanitizeStringArray(sA.ethnolinguisticCommunities, 60, 140)
            : current.sectionAOverview.ethnolinguisticCommunities,
          diasporaAndTransnationalLinks: sanitizeText(
            sA.diasporaAndTransnationalLinks ?? current.sectionAOverview.diasporaAndTransnationalLinks,
            3000
          ),
        };
      }

      // Section B: Artistic Heritage (including explicitly dated contemporary creative ecosystem)
      if (req.body?.sectionBArtisticHeritage && typeof req.body.sectionBArtisticHeritage === 'object') {
        const sB = req.body.sectionBArtisticHeritage;
        current.sectionBArtisticHeritage = {
          classicalAndCourt: sanitizeText(sB.classicalAndCourt ?? current.sectionBArtisticHeritage.classicalAndCourt, 5000),
          traditionalAndFolk: sanitizeText(sB.traditionalAndFolk ?? current.sectionBArtisticHeritage.traditionalAndFolk, 5000),
          indigenousAndCommunity: sanitizeText(
            sB.indigenousAndCommunity ?? current.sectionBArtisticHeritage.indigenousAndCommunity,
            5000
          ),
          religiousAndCeremonial: sanitizeText(
            sB.religiousAndCeremonial ?? current.sectionBArtisticHeritage.religiousAndCeremonial,
            5000
          ),
          regionalProvincialVariations: sanitizeText(
            sB.regionalProvincialVariations ?? current.sectionBArtisticHeritage.regionalProvincialVariations,
            5000
          ),
          contemporaryArtsEcosystem: sanitizeText(
            sB.contemporaryArtsEcosystem ?? current.sectionBArtisticHeritage.contemporaryArtsEcosystem,
            5000
          ),
          contemporaryResearchedDate: sanitizeText(
            sB.contemporaryResearchedDate ?? current.sectionBArtisticHeritage.contemporaryResearchedDate,
            60
          ),
        };
      }

      // Section C: Historical Development
      if (req.body?.sectionCHistoricalDevelopment && typeof req.body.sectionCHistoricalDevelopment === 'object') {
        const sC = req.body.sectionCHistoricalDevelopment;
        current.sectionCHistoricalDevelopment = {
          earliestEvidenceAndAntiquity: sanitizeText(
            sC.earliestEvidenceAndAntiquity ?? current.sectionCHistoricalDevelopment.earliestEvidenceAndAntiquity,
            4000
          ),
          classicalAndMedievalEras: sanitizeText(
            sC.classicalAndMedievalEras ?? current.sectionCHistoricalDevelopment.classicalAndMedievalEras,
            4000
          ),
          colonialModernTransitions: sanitizeText(
            sC.colonialModernTransitions ?? current.sectionCHistoricalDevelopment.colonialModernTransitions,
            4000
          ),
          postIndependenceContemporary: sanitizeText(
            sC.postIndependenceContemporary ?? current.sectionCHistoricalDevelopment.postIndependenceContemporary,
            4000
          ),
          chronologicalEvidenceNote: sanitizeText(
            sC.chronologicalEvidenceNote ?? current.sectionCHistoricalDevelopment.chronologicalEvidenceNote,
            2500
          ),
        };
      }

      // Section D: Disciplines across Volumes 1-15
      if (req.body?.sectionDDisciplines && typeof req.body.sectionDDisciplines === 'object') {
        for (const [vid, item] of Object.entries(req.body.sectionDDisciplines as Record<string, any>)) {
          if (!current.sectionDDisciplines[vid] || !item || typeof item !== 'object') continue;
          const rel =
            item.relevance === 'documented' ||
            item.relevance === 'not_applicable' ||
            item.relevance === 'research_needed'
              ? item.relevance
              : current.sectionDDisciplines[vid].relevance;
          current.sectionDDisciplines[vid] = {
            ...current.sectionDDisciplines[vid],
            relevance: rel,
            identifiedTopics: Array.isArray(item.identifiedTopics)
              ? sanitizeStringArray(item.identifiedTopics, 40, 140)
              : current.sectionDDisciplines[vid].identifiedTopics,
            dossierCoverageNote:
              typeof item.dossierCoverageNote === 'string'
                ? sanitizeText(item.dossierCoverageNote, 2000)
                : current.sectionDDisciplines[vid].dossierCoverageNote,
          };
        }
      }

      // Section E: Practitioners & Institutions
      if (req.body?.sectionEPractitionersAndInstitutions && typeof req.body.sectionEPractitionersAndInstitutions === 'object') {
        const sE = req.body.sectionEPractitionersAndInstitutions;
        current.sectionEPractitionersAndInstitutions = {
          historicalPractitioners: Array.isArray(sE.historicalPractitioners)
            ? sanitizeStringArray(sE.historicalPractitioners, 60, 180)
            : current.sectionEPractitionersAndInstitutions.historicalPractitioners,
          traditionalCommunityPractitioners: Array.isArray(sE.traditionalCommunityPractitioners)
            ? sanitizeStringArray(sE.traditionalCommunityPractitioners, 60, 180)
            : current.sectionEPractitionersAndInstitutions.traditionalCommunityPractitioners,
          contemporaryPractitioners: Array.isArray(sE.contemporaryPractitioners)
            ? sanitizeStringArray(sE.contemporaryPractitioners, 60, 180)
            : current.sectionEPractitionersAndInstitutions.contemporaryPractitioners,
          museumsAndGalleries: Array.isArray(sE.museumsAndGalleries)
            ? sanitizeStringArray(sE.museumsAndGalleries, 60, 200)
            : current.sectionEPractitionersAndInstitutions.museumsAndGalleries,
          academiesAndSchools: Array.isArray(sE.academiesAndSchools)
            ? sanitizeStringArray(sE.academiesAndSchools, 60, 200)
            : current.sectionEPractitionersAndInstitutions.academiesAndSchools,
          researchInstitutesAndArchives: Array.isArray(sE.researchInstitutesAndArchives)
            ? sanitizeStringArray(sE.researchInstitutesAndArchives, 60, 200)
            : current.sectionEPractitionersAndInstitutions.researchInstitutesAndArchives,
        };
      }

      // Section F: References
      if (req.body?.sectionFReferences && typeof req.body.sectionFReferences === 'object') {
        const sF = req.body.sectionFReferences;
        const nextRefIds = Array.isArray(sF.supportingReferenceIds)
          ? sanitizeStringArray(sF.supportingReferenceIds, 60, 100).filter((id) => Boolean(store.references[id]))
          : current.sectionFReferences.supportingReferenceIds;
        current.sectionFReferences = {
          supportingReferenceIds: nextRefIds,
          preferredSourceCategories: Array.isArray(sF.preferredSourceCategories)
            ? (sanitizeStringArray(sF.preferredSourceCategories, 12, 80) as CmsPlannedSourceCategory[])
            : current.sectionFReferences.preferredSourceCategories,
          citationAuditNote: sanitizeText(
            sF.citationAuditNote ?? current.sectionFReferences.citationAuditNote,
            2500
          ),
        };
      }

      // Structured Tradition Entries (under-documented folk/indigenous/community practices)
      if (Array.isArray(req.body?.traditionEntries)) {
        const canVerifyTradition =
          actor.role === 'super_admin' ||
          actor.role === 'editor_in_chief' ||
          actor.role === 'cultural_consultant' ||
          actor.role === 'academic_reviewer';

        const cleanedTraditions: CmsCountryTraditionEntry[] = [];
        for (const rawT of req.body.traditionEntries.slice(0, 60)) {
          if (!rawT || typeof rawT !== 'object') continue;
          const title = sanitizeText(rawT.title, 200);
          if (!title) continue;
          const assocNature = VALID_COUNTRY_ASSOC_TYPES.includes(rawT.associationNature)
            ? (rawT.associationNature as CountryArtAssociationType)
            : 'traditionally_practised';
          const verStat =
            canVerifyTradition &&
            (rawT.verificationStatus === 'verified' || rawT.verificationStatus === 'disputed')
              ? rawT.verificationStatus
              : 'pending';
          const permStat =
            rawT.communityPermissionStatus === 'open' ||
            rawT.communityPermissionStatus === 'conditional_attribution' ||
            rawT.communityPermissionStatus === 'consultation_pending' ||
            rawT.communityPermissionStatus === 'restricted_no_publish'
              ? rawT.communityPermissionStatus
              : 'consultation_pending';
          const reqConsult = Boolean(rawT.requiresCulturalConsultation);
          const restrictedSacred = Boolean(rawT.restrictedSacredKnowledge);
          if (reqConsult) {
            current.requiresCulturalConsultation = true;
            if (current.culturalConsultationStatus === 'not_required') {
              current.culturalConsultationStatus = 'pending';
            }
          }
          if (restrictedSacred || permStat === 'restricted_no_publish') {
            current.requiresCulturalConsultation = true;
          }

          cleanedTraditions.push({
            id: sanitizeId(rawT.id, 80) || `TRD-${canonicalCountry.iso3}-${crypto.randomBytes(2).toString('hex')}`,
            title,
            localName: sanitizeText(rawT.localName, 160),
            alternativeNames: sanitizeStringArray(rawT.alternativeNames, 20, 120),
            communityAssociation: sanitizeText(rawT.communityAssociation, 220),
            regionalZone: sanitizeText(rawT.regionalZone, 200),
            primaryVolumeId: sanitizeId(rawT.primaryVolumeId, 80) || 'artopedia-vol-14',
            associationNature: assocNature,
            historicalContext: sanitizeText(rawT.historicalContext, 2500),
            materialsAndTechniques: sanitizeText(rawT.materialsAndTechniques, 2000),
            culturalSignificance: sanitizeText(rawT.culturalSignificance, 2500),
            currentPractice: sanitizeText(rawT.currentPractice, 2000),
            transmissionAndEducation: sanitizeText(rawT.transmissionAndEducation, 2000),
            documentedPractitioners: sanitizeStringArray(rawT.documentedPractitioners, 25, 160),
            requiresCulturalConsultation: reqConsult,
            restrictedSacredKnowledge: restrictedSacred,
            communityPermissionStatus: permStat,
            culturalEthicsNote: sanitizeText(rawT.culturalEthicsNote, 1500),
            referenceIds: Array.isArray(rawT.referenceIds)
              ? sanitizeStringArray(rawT.referenceIds, 20, 80).filter((rid) => Boolean(store.references[rid]))
              : [],
            verificationStatus: verStat,
            updatedAt: now,
            updatedBy: actor.name,
          });
        }
        current.traditionEntries = cleanedTraditions;
      }

      if (Array.isArray(req.body?.missingResearchAreas)) {
        current.missingResearchAreas = sanitizeStringArray(req.body.missingResearchAreas, 40, 240);
      }
      if (Array.isArray(req.body?.evidenceGaps)) {
        current.evidenceGaps = sanitizeStringArray(req.body.evidenceGaps, 40, 240);
      }

      current.lastResearchUpdate = now;
      current.updatedBy = actor.name;
      syncCountryDossierLinksFromStore(current, store);
      store.countryDossiers[countryId] = current;

      appendAudit(
        store,
        actor,
        'UPDATE_COUNTRY_DOSSIER',
        'country_dossier',
        countryId,
        `Updated structured Country Research Dossier for ${canonicalCountry.commonName} (${current.researchStatus}, ${current.traditionEntries.length} traditions)`
      );
      saveStore(store);
      return res.json({
        dossier: current,
        programmeStatus: computeCountryProgrammeStatus(store),
      });
    }
  );

  app.post(
    '/api/admin/artopedia/countries/:countryId/dossier/transition',
    requireCmsAuth,
    requirePermission('manage_countries'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      const dossier = store.countryDossiers[countryId];
      if (!dossier) return res.status(404).json({ error: 'Country research dossier not found.' });

      const targetApproval = req.body?.targetApprovalStatus as CmsCountryDossierApprovalStatus;
      const validApprovals: CmsCountryDossierApprovalStatus[] = [
        'draft',
        'academic_review',
        'cultural_review',
        'editorial_review',
        'approved',
        'requires_revision',
      ];
      if (!validApprovals.includes(targetApproval)) {
        return res.status(400).json({ error: 'Invalid country dossier workflow state.' });
      }

      const now = new Date().toISOString();

      if (targetApproval === 'approved') {
        if (
          actor.role !== 'super_admin' &&
          actor.role !== 'editor_in_chief' &&
          actor.role !== 'volume_editor'
        ) {
          return res.status(403).json({
            error: 'Only Senior Editors or Volume Editors may grant final approval for public exposure.',
          });
        }
        if (dossier.culturalConsultationStatus === 'restricted_hold') {
          return res.status(400).json({
            error: 'Dossier is on Restricted Cultural Hold and cannot be approved for public exposure.',
          });
        }
        if (
          dossier.requiresCulturalConsultation &&
          dossier.culturalConsultationStatus !== 'completed'
        ) {
          return res.status(400).json({
            error: 'Cultural Consultation must be marked completed before final dossier approval.',
          });
        }
        const verifiedRefs = (dossier.sectionFReferences?.supportingReferenceIds || []).filter(
          (rid) => store.references[rid]?.verificationStatus === 'verified'
        );
        if (verifiedRefs.length === 0) {
          return res.status(400).json({
            error:
              'Academic Integrity Gate: At least 1 verified Reference Library source must be linked in Section F before approval.',
          });
        }
        dossier.approvedAt = now;
        if (dossier.researchStatus === 'not_started' || dossier.researchStatus === 'identified' || dossier.researchStatus === 'research_in_progress') {
          dossier.researchStatus = 'dossier_completed';
        }
      }

      if (targetApproval === 'academic_review' && (actor.role === 'academic_reviewer' || actor.role === 'editor_in_chief' || actor.role === 'super_admin')) {
        dossier.reviewedByAcademic = actor.name;
      }
      if (targetApproval === 'cultural_review' && (actor.role === 'cultural_consultant' || actor.role === 'super_admin')) {
        dossier.reviewedByCultural = actor.name;
        if (req.body?.completeCulturalConsultation === true) {
          dossier.culturalConsultationStatus = 'completed';
        }
      }

      dossier.approvalStatus = targetApproval;
      dossier.lastResearchUpdate = now;
      dossier.updatedBy = actor.name;
      syncCountryDossierLinksFromStore(dossier, store);

      appendAudit(
        store,
        actor,
        'TRANSITION_COUNTRY_DOSSIER',
        'country_dossier',
        countryId,
        `Transitioned ${dossier.commonName} dossier approval status to ${targetApproval}`
      );
      saveStore(store);
      return res.json({
        dossier,
        programmeStatus: computeCountryProgrammeStatus(store),
      });
    }
  );

  app.post(
    '/api/admin/artopedia/countries/batches/:batchId/execute',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const batchId = sanitizeId(req.params.batchId, 80);
      const actionRaw = req.body?.action;
      const action: 'step' | 'complete_batch' | 'pause' | 'resume' | 'prepare' =
        actionRaw === 'complete_batch' ||
        actionRaw === 'pause' ||
        actionRaw === 'resume' ||
        actionRaw === 'prepare'
          ? actionRaw
          : 'step';

      try {
        const result = executeCountryBatchAction(store, batchId, action, actor.name);
        detectInventoryGaps(store);
        appendAudit(
          store,
          actor,
          'EXECUTE_COUNTRY_BATCH',
          'country_batch',
          batchId,
          `Country batch ${batchId} action="${action}": processed ${result.processedCountries.length} country record(s), ${result.remainingQueued} remaining queued (status=${result.batch.status})`
        );
        saveStore(store);
        return res.json({
          result,
          programmeStatus: computeCountryProgrammeStatus(store),
        });
      } catch (err: any) {
        return res.status(400).json({ error: err?.message || 'Country batch action failed.' });
      }
    }
  );

  app.post(
    '/api/admin/artopedia/countries/:countryId/create-article-plan',
    requireCmsAuth,
    requirePermission('draft_articles'),
    (req: CmsAuthedRequest, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const countryId = sanitizeId(req.params.countryId, 80);
      const country = ARTOPEDIA_COUNTRIES.find((c) => c.id === countryId);
      if (!country) return res.status(404).json({ error: 'Canonical country not found.' });

      const stepRes = prepareSingleCountryResearchStep(store, country, actor.name);
      appendAudit(
        store,
        actor,
        'CREATE_COUNTRY_SURVEY_PLAN',
        'article_plan',
        stepRes.articlePlan.id,
        `Prepared/linked Country Art Survey plan for ${country.commonName} (${stepRes.articlePlan.id})`
      );
      saveStore(store);
      return res.json({
        dossier: stepRes.dossier,
        articlePlan: stepRes.articlePlan,
        researchRecord: stepRes.researchRecord,
        createdNewPlan: stepRes.createdNewPlan,
        programmeStatus: computeCountryProgrammeStatus(store),
      });
    }
  );

  // Register store accessor for server HTML crawler meta injection
  activeSeoStoreAccessor = () => store;
}

let activeSeoStoreAccessor: (() => PersistedArtopediaCmsStore) | null = null;

export function applyArtopediaHtmlSeoForRequest(
  html: string,
  req: Request,
  res: Response
): string {
  if (!activeSeoStoreAccessor) return html;
  const origin = resolveRequestOrigin(req);
  const searchPart = req.originalUrl.includes('?')
    ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
    : '';
  const { html: injected, robotsHeader } = injectSeoIntoHtml(
    html,
    req.path,
    searchPart,
    origin,
    activeSeoStoreAccessor()
  );
  if (robotsHeader) {
    res.setHeader('X-Robots-Tag', robotsHeader);
  }
  return injected;
}

