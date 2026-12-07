/**
 * Express REST service for ArtistOcean's simplified Country → Discipline → Art Form
 * Artopedia discovery catalog & Simple Admin manager.
 *
 * Uses canonical Country records (ARTOPEDIA_COUNTRIES) and ArtistOcean's exact
 * existing Art Disciplines (AO_ART_DISCIPLINES / CreativeCategory).
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, Request, Response } from 'express';
import { ARTOPEDIA_COUNTRIES } from '../src/data/artopediaCountries.ts';
import { getAoDisciplineRecord } from '../src/data/aoArtDisciplines.ts';
import { ARTOPEDIA_STARTER_ART_FORMS } from '../src/data/artopediaStarterCatalog.ts';
import {
  SEEDED_AO_ARTIST_PROFILES,
  toAssociatedArtistSummary,
  type ArtopediaAssociatedArtistSummary,
} from '../src/data/artopediaArtistDirectory.ts';
import {
  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS,
  roleHasPermission,
  type ArtopediaArtFormGalleryImage,
  type ArtopediaArtFormRecord,
  type ArtopediaArtFormReference,
  type ArtopediaArtFormStatus,
  type ArtopediaBodyContent,
  type ArtopediaContentType,
  type ArtopediaCopyrightComplaint,
  type ArtopediaCopyrightComplaintStatus,
  type ArtopediaCoverImageAttribution,
  type ArtopediaImageUsageStatus,
  type ArtopediaJsonImportBatch,
  type ArtopediaRecordImageStatus,
  type CmsAuditLogEntry,
  type CmsContributor,
  type CmsMediaAsset,
  type CmsMediaPermissionStatus,
} from '../src/types/artopediaCmsTypes.ts';
import type { CreativeCategory } from '../src/types.ts';
import {
  executeCountryJsonImport,
  validateAndPreviewCountryJsonImport,
} from './artopediaJsonImportService.ts';
import {
  downloadAndValidateCandidateImage,
  getCachedImageCandidate,
  searchRepresentativeImages,
} from './artopediaImageSearchService.ts';

export interface ArtFormsStoreLike {
  artFormsCatalog: Record<string, ArtopediaArtFormRecord>;
  artFormsImportHistory?: ArtopediaJsonImportBatch[];
  artFormsCopyrightComplaints?: ArtopediaCopyrightComplaint[];
  starterCatalogSeededAt?: string;
  media: Record<string, CmsMediaAsset>;
  auditLogs: CmsAuditLogEntry[];
}

export interface ArtFormsServiceDeps {
  app: Express;
  getStore: () => ArtFormsStoreLike;
  saveStore: (store: ArtFormsStoreLike) => void;
  appendAudit: (
    store: any,
    actor: Pick<CmsContributor, 'id' | 'name' | 'email' | 'role'>,
    action: string,
    entityType: CmsAuditLogEntry['entityType'],
    entityId: string,
    summary: string
  ) => void;
  requireCmsAuth: (req: any, res: Response, next: any) => void;
  ensureSafePath: (baseDir: string, targetPath: string) => string;
  dataBaseDir: string;
  mediaDir: string;
  maxUploadBytes: number;
  validateRasterMagicBytes: (buffer: Buffer, mimeType: string) => boolean;
  sanitizeText: (value: unknown, maxLen: number) => string;
  sanitizeStringArray: (value: unknown, maxItems?: number, maxItemLen?: number) => string[];
  sanitizeHttpUrl: (value: unknown) => string | undefined;
  sanitizeId: (value: unknown, maxLen?: number) => string;
  toSlug: (text: string) => string;
}

const CANONICAL_COUNTRY_IDS = new Set(ARTOPEDIA_COUNTRIES.map((c) => c.id));

/**
 * Loads the eligible ArtistOcean artist directory (Art Professionals, Celebrities,
 * Art Students) by combining canonical seeded profiles with live runtime snapshots.
 * Excludes suspended or deleted profiles and projects strictly public-safe fields.
 */
function loadEligibleArtistDirectory(
  dataBaseDir: string
): Map<string, ArtopediaAssociatedArtistSummary> {
  const map = new Map<string, ArtopediaAssociatedArtistSummary>();
  for (const seeded of SEEDED_AO_ARTIST_PROFILES) {
    map.set(seeded.id, { ...seeded });
  }

  try {
    const analyticsStorePath = path.resolve(dataBaseDir, 'ao-analytics-store.json');
    if (fs.existsSync(analyticsStorePath)) {
      const parsed = JSON.parse(fs.readFileSync(analyticsStorePath, 'utf8'));
      const deletedIds = new Set<string>(
        Array.isArray(parsed?.snapshot?.deletedProfiles)
          ? parsed.snapshot.deletedProfiles
              .map((d: any) => (typeof d?.id === 'string' ? d.id.trim() : ''))
              .filter(Boolean)
          : []
      );
      for (const delId of deletedIds) {
        map.delete(delId);
      }

      const liveCreators = Array.isArray(parsed?.snapshot?.creators)
        ? parsed.snapshot.creators
        : [];
      for (const rawCreator of liveCreators) {
        if (!rawCreator || typeof rawCreator.id !== 'string') continue;
        const cid = rawCreator.id.trim();
        if (!cid) continue;
        if (rawCreator.isSuspended || deletedIds.has(cid)) {
          map.delete(cid);
          continue;
        }
        const summary = toAssociatedArtistSummary(rawCreator);
        if (summary) {
          const existing = map.get(cid);
          map.set(cid, {
            ...existing,
            ...summary,
            artistName:
              typeof rawCreator.artistName === 'string' && rawCreator.artistName.trim()
                ? summary.artistName
                : existing?.artistName || summary.artistName,
            username: summary.username || existing?.username,
            avatar: summary.avatar || existing?.avatar,
            location: summary.location || existing?.location,
          });
        } else {
          // Profile is no longer an eligible artist type (e.g., Art Explorer / School / Org)
          map.delete(cid);
        }
      }
    }
  } catch {
    // Non-fatal: fall back cleanly to seeded ArtistOcean profiles
  }

  return map;
}

function resolveCanonicalCountryId(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (CANONICAL_COUNTRY_IDS.has(trimmed)) return trimmed;
  const lower = trimmed.toLowerCase();
  const match = ARTOPEDIA_COUNTRIES.find(
    (c) =>
      c.id.toLowerCase() === lower ||
      c.slug === lower ||
      c.commonName.toLowerCase() === lower ||
      c.iso2.toLowerCase() === lower ||
      c.iso3.toLowerCase() === lower
  );
  return match ? match.id : null;
}

function sanitizeArtFormImageSrc(value: unknown, sanitizeHttpUrl: (v: unknown) => string | undefined): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return '';
  if (/^\/api\/artopedia\/media\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(trimmed)) {
    return trimmed;
  }
  if (/^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(trimmed)) {
    return trimmed;
  }
  if (/^plate:[a-z0-9-]+$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  return sanitizeHttpUrl(trimmed) || '';
}

const VALID_IMAGE_USAGE_STATUSES: ArtopediaImageUsageStatus[] = [
  'licensed_permission_granted',
  'public_domain',
  'creative_commons',
  'attribution_required',
  'copyright_status_unknown',
  'permission_pending',
];

const VALID_COMPLAINT_STATUSES: ArtopediaCopyrightComplaintStatus[] = [
  'open',
  'under_review',
  'image_removed',
  'image_replaced',
  'dismissed',
];

function isValidUsageStatus(value: unknown): value is ArtopediaImageUsageStatus {
  return typeof value === 'string' && VALID_IMAGE_USAGE_STATUSES.includes(value as ArtopediaImageUsageStatus);
}

function mapUsageStatusToPermission(usageStatus: ArtopediaImageUsageStatus): {
  rightsStatus: 'verified' | 'unverified';
  permissionStatus: CmsMediaPermissionStatus;
} {
  switch (usageStatus) {
    case 'public_domain':
      return { rightsStatus: 'verified', permissionStatus: 'cleared_public_domain' };
    case 'creative_commons':
    case 'attribution_required':
      return { rightsStatus: 'verified', permissionStatus: 'cleared_cc_licence' };
    case 'licensed_permission_granted':
      return { rightsStatus: 'verified', permissionStatus: 'cleared_written_permission' };
    case 'permission_pending':
    case 'copyright_status_unknown':
    default:
      return { rightsStatus: 'unverified', permissionStatus: 'pending_clearance' };
  }
}

function deriveWebsiteFromUrl(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return undefined;
  }
}

function sanitizeIncomingAttribution(params: {
  raw: any;
  existing?: ArtopediaCoverImageAttribution;
  actorName: string;
  acknowledgeUnknownCopyright?: boolean;
  sanitizeText: (value: unknown, maxLen: number) => string;
  sanitizeHttpUrl: (value: unknown) => string | undefined;
}): ArtopediaCoverImageAttribution | undefined {
  const { raw, existing, actorName, acknowledgeUnknownCopyright, sanitizeText, sanitizeHttpUrl } = params;
  if (!raw || typeof raw !== 'object') return existing;

  const usageStatus: ArtopediaImageUsageStatus | undefined = isValidUsageStatus(raw.usageStatus)
    ? raw.usageStatus
    : existing?.usageStatus;
  const sourceUrl =
    Object.prototype.hasOwnProperty.call(raw, 'sourceUrl')
      ? sanitizeHttpUrl(raw.sourceUrl)
      : existing?.sourceUrl;
  const sourceWebsite =
    Object.prototype.hasOwnProperty.call(raw, 'sourceWebsite')
      ? sanitizeText(raw.sourceWebsite, 160) || deriveWebsiteFromUrl(sourceUrl)
      : existing?.sourceWebsite || deriveWebsiteFromUrl(sourceUrl);
  const creator =
    Object.prototype.hasOwnProperty.call(raw, 'creator')
      ? sanitizeText(raw.creator, 160) || undefined
      : existing?.creator;
  const licence =
    Object.prototype.hasOwnProperty.call(raw, 'licence')
      ? sanitizeText(raw.licence, 160) || undefined
      : existing?.licence;
  const licenceUrl =
    Object.prototype.hasOwnProperty.call(raw, 'licenceUrl')
      ? sanitizeHttpUrl(raw.licenceUrl)
      : existing?.licenceUrl;
  const attributionText =
    Object.prototype.hasOwnProperty.call(raw, 'attributionText')
      ? sanitizeText(raw.attributionText, 300) || undefined
      : existing?.attributionText;
  const rightsNote =
    Object.prototype.hasOwnProperty.call(raw, 'rightsNote')
      ? sanitizeText(raw.rightsNote, 300) || undefined
      : existing?.rightsNote;

  const hasAnyField = Boolean(
    usageStatus || sourceUrl || sourceWebsite || creator || licence || attributionText
  );
  if (!hasAnyField) return undefined;

  const resolvedUsage: ArtopediaImageUsageStatus = usageStatus || 'copyright_status_unknown';
  const mapped = mapUsageStatusToPermission(resolvedUsage);
  const now = new Date().toISOString();

  return {
    mediaAssetId: existing?.mediaAssetId,
    sourceUrl,
    sourceWebsite,
    creator,
    usageStatus: resolvedUsage,
    licence,
    licenceUrl,
    attributionText,
    rightsStatus: mapped.rightsStatus,
    rightsNote,
    sourceProvider: existing?.sourceProvider || 'manual_upload',
    unknownRightsAcknowledgedAt:
      resolvedUsage === 'copyright_status_unknown'
        ? acknowledgeUnknownCopyright
          ? now
          : existing?.unknownRightsAcknowledgedAt
        : undefined,
    unknownRightsAcknowledgedBy:
      resolvedUsage === 'copyright_status_unknown'
        ? acknowledgeUnknownCopyright
          ? actorName
          : existing?.unknownRightsAcknowledgedBy
        : undefined,
    assignedAt: existing?.assignedAt || now,
  };
}

function sanitizeComplaintLink(
  raw: unknown,
  sanitizeHttpUrl: (v: unknown) => string | undefined,
  sanitizeText: (v: unknown, maxLen: number) => string
): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 600) return '';
  const httpUrl = sanitizeHttpUrl(trimmed);
  if (httpUrl) return httpUrl;
  if (
    /^\/(art-encyclopedia|api\/artopedia\/media|src\/assets\/images)\/[a-zA-Z0-9._/-]+$/.test(
      trimmed
    )
  ) {
    return trimmed;
  }
  // Reject javascript: or data: pseudo-schemes explicitly
  if (/^\s*(javascript|data|vbscript):/i.test(trimmed)) return '';
  return sanitizeText(trimmed, 400);
}

const complaintRateLimiter = new Map<string, number[]>();
const COMPLAINT_RATE_WINDOW_MS = 15 * 60 * 1000;
const COMPLAINT_RATE_MAX = 10;

function checkComplaintRateLimit(ipKey: string): boolean {
  const now = Date.now();
  const timestamps = (complaintRateLimiter.get(ipKey) || []).filter(
    (t) => now - t < COMPLAINT_RATE_WINDOW_MS
  );
  if (timestamps.length >= COMPLAINT_RATE_MAX) {
    complaintRateLimiter.set(ipKey, timestamps);
    return false;
  }
  timestamps.push(now);
  complaintRateLimiter.set(ipKey, timestamps);
  if (complaintRateLimiter.size > 1000) {
    for (const [k, list] of complaintRateLimiter.entries()) {
      if (list.every((t) => now - t >= COMPLAINT_RATE_WINDOW_MS)) {
        complaintRateLimiter.delete(k);
      }
    }
  }
  return true;
}

export function ensureStarterArtFormsSeeded(store: ArtFormsStoreLike): boolean {
  if (!store.artFormsCatalog || typeof store.artFormsCatalog !== 'object') {
    store.artFormsCatalog = {};
  }
  if (store.starterCatalogSeededAt && Object.keys(store.artFormsCatalog).length > 0) {
    return false;
  }
  let added = 0;
  for (const item of ARTOPEDIA_STARTER_ART_FORMS) {
    if (!store.artFormsCatalog[item.id]) {
      store.artFormsCatalog[item.id] = {
        ...item,
        alternativeNames: [...item.alternativeNames],
        countryIds: [...item.countryIds],
        disciplineIds: [...item.disciplineIds],
        galleryImages: item.galleryImages.map((g) => ({ ...g })),
        visualCharacteristics: { ...item.visualCharacteristics },
        relatedArtFormIds: [...item.relatedArtFormIds],
        sourceReferences: item.sourceReferences.map((r) => ({ ...r })),
      };
      added++;
    }
  }
  if (!store.starterCatalogSeededAt) {
    store.starterCatalogSeededAt = new Date().toISOString();
    return true;
  }
  return added > 0;
}

export function attachArtopediaArtFormsRoutes(deps: ArtFormsServiceDeps): void {
  const {
    app,
    getStore,
    saveStore,
    appendAudit,
    requireCmsAuth,
    ensureSafePath,
    dataBaseDir,
    mediaDir,
    maxUploadBytes,
    validateRasterMagicBytes,
    sanitizeText,
    sanitizeStringArray,
    sanitizeHttpUrl,
    sanitizeId,
    toSlug,
  } = deps;

  const canManageArtForms = (actor: CmsContributor): boolean =>
    actor.role === 'super_admin' ||
    actor.role === 'editor_in_chief' ||
    actor.role === 'volume_editor' ||
    roleHasPermission(actor.role, 'draft_articles') ||
    roleHasPermission(actor.role, 'manage_classification');

  const canPublishArtForms = (actor: CmsContributor): boolean =>
    actor.role === 'super_admin' ||
    actor.role === 'editor_in_chief' ||
    actor.role === 'volume_editor' ||
    roleHasPermission(actor.role, 'publish_articles') ||
    roleHasPermission(actor.role, 'approve_for_editorial');

  // -------------------------------------------------------------------------
  // PUBLIC READ-ONLY ENDPOINTS (Published art forms only — drafts excluded)
  // -------------------------------------------------------------------------

  app.get('/api/artopedia/art-forms', (req: Request, res: Response) => {
    const store = getStore();
    const countryParam = typeof req.query.countryId === 'string' ? req.query.countryId : typeof req.query.country === 'string' ? req.query.country : '';
    const disciplineParam = typeof req.query.disciplineId === 'string' ? req.query.disciplineId : typeof req.query.discipline === 'string' ? req.query.discipline : '';

    const resolvedCountryId = countryParam ? resolveCanonicalCountryId(countryParam) : null;
    const resolvedDiscipline = disciplineParam ? getAoDisciplineRecord(disciplineParam) : null;

    let items = Object.values(store.artFormsCatalog || {}).filter(
      (item) => item.publicationStatus === 'published'
    );

    if (countryParam && !resolvedCountryId) {
      items = [];
    } else if (resolvedCountryId) {
      items = items.filter(
        (item) =>
          item.countryIds.includes(resolvedCountryId) ||
          item.originCountryId === resolvedCountryId
      );
    }

    if (disciplineParam && !resolvedDiscipline) {
      items = [];
    } else if (resolvedDiscipline) {
      items = items.filter((item) => item.disciplineIds.includes(resolvedDiscipline.id));
    }

    const contentTypeParam =
      typeof req.query.contentType === 'string'
        ? req.query.contentType.trim().toUpperCase()
        : typeof req.query.content_type === 'string'
        ? req.query.content_type.trim().toUpperCase()
        : '';
    if (contentTypeParam === 'ART_FORM' || contentTypeParam === 'CREATIVE_FIELD') {
      items = items.filter(
        (item) => (item.content_type === 'CREATIVE_FIELD' ? 'CREATIVE_FIELD' : 'ART_FORM') === contentTypeParam
      );
    }

    items.sort((a, b) => a.name.localeCompare(b.name));
    return res.json({ artForms: items });
  });

  app.get('/api/artopedia/art-forms/:slugOrId', (req: Request, res: Response) => {
    const store = getStore();
    const key = sanitizeId(req.params.slugOrId, 140).toLowerCase();
    const published = Object.values(store.artFormsCatalog || {}).filter(
      (item) => item.publicationStatus === 'published'
    );
    const matched = published.find(
      (item) => item.slug.toLowerCase() === key || item.id.toLowerCase() === key
    );
    if (!matched) {
      return res.status(404).json({ error: 'Art form not found or not yet published.' });
    }

    const explicitRelated = matched.relatedArtFormIds
      .map((rid) => published.find((p) => p.id === rid))
      .filter((x): x is ArtopediaArtFormRecord => Boolean(x && x.id !== matched.id));

    const inferredRelated = published.filter(
      (p) =>
        p.id !== matched.id &&
        !explicitRelated.some((e) => e.id === p.id) &&
        (p.countryIds.some((cid) => matched.countryIds.includes(cid)) ||
          p.disciplineIds.some((did) => matched.disciplineIds.includes(did)))
    );

    const artistDir = loadEligibleArtistDirectory(dataBaseDir);
    const associatedArtists: ArtopediaAssociatedArtistSummary[] = Array.isArray(
      matched.associatedArtistIds
    )
      ? matched.associatedArtistIds
          .map((aid) => artistDir.get(aid))
          .filter((a): a is ArtopediaAssociatedArtistSummary => Boolean(a))
      : [];

    return res.json({
      artForm: matched,
      relatedArtForms: [...explicitRelated, ...inferredRelated].slice(0, 4),
      associatedArtists,
    });
  });

  // -------------------------------------------------------------------------
  // ADMIN ARTIST SEARCH (Existing ArtistOcean Profiles Only)
  // -------------------------------------------------------------------------

  app.get('/api/admin/artopedia/artists/search', requireCmsAuth, (req: any, res: Response) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canManageArtForms(actor)) {
      return res.status(403).json({ error: 'Insufficient permissions to search ArtistOcean profiles.' });
    }

    const q = sanitizeText(req.query?.q, 120).toLowerCase();
    const typeFilter = sanitizeText(req.query?.type, 40);
    const artistDir = loadEligibleArtistDirectory(dataBaseDir);

    let results = Array.from(artistDir.values());
    if (
      typeFilter === 'Art Professional' ||
      typeFilter === 'Celebrity' ||
      typeFilter === 'Art Student'
    ) {
      results = results.filter((a) => a.artistTypeLabel === typeFilter);
    }

    if (q) {
      results = results.filter(
        (a) =>
          a.artistName.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          (a.username || '').toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          (a.primaryCategory || '').toLowerCase().includes(q) ||
          a.artistTypeLabel.toLowerCase().includes(q)
      );
    }

    results.sort((a, b) => a.artistName.localeCompare(b.artistName));
    return res.json({ artists: results.slice(0, 100) });
  });

  // -------------------------------------------------------------------------
  // ADMIN ART-FORMS MANAGEMENT ENDPOINTS (Protected + Validated)
  // -------------------------------------------------------------------------

  app.get('/api/admin/artopedia/art-forms', requireCmsAuth, (req: any, res: Response) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canManageArtForms(actor)) {
      return res.status(403).json({ error: 'Insufficient permissions to view Artopedia records.' });
    }
    const store = getStore();
    const items = Object.values(store.artFormsCatalog || {}).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    return res.json({
      artForms: items,
      media: Object.values(store.media || {}),
    });
  });

  const handleUpsertArtForm = (req: any, res: Response, forceUpdateId?: string) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canManageArtForms(actor)) {
      return res.status(403).json({ error: 'Insufficient permissions to manage Artopedia art forms.' });
    }

    const store = getStore();
    const requestedId = forceUpdateId || sanitizeId(req.body?.id, 100);
    const existing = requestedId ? store.artFormsCatalog[requestedId] : undefined;
    if (forceUpdateId && !existing) {
      return res.status(404).json({ error: 'Art form record not found.' });
    }

    const name = sanitizeText(req.body?.name, 140);
    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Art-form name is required (minimum 2 characters).' });
    }

    const rawContentType = req.body?.content_type ?? req.body?.contentType;
    let resolvedContentType: ArtopediaContentType = existing?.content_type === 'CREATIVE_FIELD'
      ? 'CREATIVE_FIELD'
      : 'ART_FORM';
    if (rawContentType !== undefined && rawContentType !== null && String(rawContentType).trim() !== '') {
      const normalizedCt = String(rawContentType).trim().toUpperCase();
      if (normalizedCt !== 'ART_FORM' && normalizedCt !== 'CREATIVE_FIELD') {
        return res.status(400).json({
          error: 'Invalid content_type. Allowed values are ART_FORM or CREATIVE_FIELD.',
        });
      }
      resolvedContentType = normalizedCt;
    }

    // Resolve and validate Countries against existing 195-country master
    const rawCountryList = Array.isArray(req.body?.countryIds)
      ? req.body.countryIds
      : req.body?.countryId
      ? [req.body.countryId]
      : [];
    const countryIds: string[] = Array.from(
      new Set<string>(
        rawCountryList
          .map((c: unknown) => resolveCanonicalCountryId(c))
          .filter((x: string | null): x is string => Boolean(x))
      )
    );
    const originCountryId: string | undefined =
      resolveCanonicalCountryId(req.body?.originCountryId) || countryIds[0] || undefined;
    if (originCountryId && !countryIds.includes(originCountryId)) {
      countryIds.unshift(originCountryId);
    }
    if (countryIds.length === 0) {
      return res.status(400).json({
        error: 'Please select at least one valid country from the existing country register.',
      });
    }

    // Resolve and validate ArtistOcean's exact existing Art Disciplines
    const rawDisciplines = Array.isArray(req.body?.disciplineIds)
      ? req.body.disciplineIds
      : req.body?.disciplineId
      ? [req.body.disciplineId]
      : [];
    const disciplineIds: CreativeCategory[] = Array.from(
      new Set(
        rawDisciplines
          .map((d: unknown) => getAoDisciplineRecord(typeof d === 'string' ? d : '')?.id)
          .filter((x: CreativeCategory | undefined): x is CreativeCategory => Boolean(x))
      )
    );
    if (disciplineIds.length === 0) {
      return res.status(400).json({
        error: 'Please assign at least one existing ArtistOcean Art Discipline.',
      });
    }

    const shortDescription = sanitizeText(req.body?.shortDescription, 420);
    if (!shortDescription || shortDescription.length < 10) {
      return res.status(400).json({
        error: 'Please provide a concise short description (at least 10 characters).',
      });
    }

    const detailedDescription = sanitizeText(req.body?.detailedDescription, 5000) || shortDescription;

    const requestedStatus: ArtopediaArtFormStatus =
      req.body?.publicationStatus === 'published' ? 'published' : 'draft';
    if (requestedStatus === 'published' && !canPublishArtForms(actor)) {
      return res.status(403).json({
        error: 'Only Editors or Administrators may publish art forms. You may save as draft.',
      });
    }

    const hasExplicitCoverField = req.body && Object.prototype.hasOwnProperty.call(req.body, 'coverImage');
    const coverImage = hasExplicitCoverField
      ? sanitizeArtFormImageSrc(req.body?.coverImage, sanitizeHttpUrl)
      : existing?.coverImage || '';
    const coverImageAlt =
      sanitizeText(req.body?.coverImageAlt, 240) ||
      existing?.coverImageAlt ||
      `${name} representative artwork`;

    const requestedImageStatus = req.body?.imageStatus as ArtopediaRecordImageStatus | undefined;
    const computedImageStatus: ArtopediaRecordImageStatus =
      requestedImageStatus === 'image_upload_failed'
        ? 'image_upload_failed'
        : !coverImage || coverImage === 'plate:custom-archive'
        ? 'image_required'
        : 'image_available';
    const imageUploadError =
      computedImageStatus === 'image_upload_failed'
        ? sanitizeText(req.body?.imageUploadError, 300) || existing?.imageUploadError
        : undefined;

    const galleryImages: ArtopediaArtFormGalleryImage[] = Array.isArray(req.body?.galleryImages)
      ? req.body.galleryImages
          .slice(0, 12)
          .map((g: any, idx: number) => {
            const url = sanitizeArtFormImageSrc(typeof g === 'string' ? g : g?.url, sanitizeHttpUrl);
            if (!url) return null;
            return {
              id: sanitizeId(g?.id, 60) || `gal-${Date.now()}-${idx + 1}`,
              url,
              caption: sanitizeText(g?.caption, 300) || undefined,
              altText: sanitizeText(g?.altText, 240) || `${name} gallery view ${idx + 1}`,
            };
          })
          .filter((x: ArtopediaArtFormGalleryImage | null): x is ArtopediaArtFormGalleryImage => Boolean(x))
      : existing?.galleryImages || [];

    const vc = req.body?.visualCharacteristics || {};
    const visualCharacteristics = {
      summary: sanitizeText(vc.summary, 1500),
      coloursAndPatterns: sanitizeText(vc.coloursAndPatterns, 1200),
      shapesAndComposition: sanitizeText(vc.shapesAndComposition, 1200),
      materialsAndStyle: sanitizeText(vc.materialsAndStyle, 1200),
    };

    const sourceReferences: ArtopediaArtFormReference[] = Array.isArray(req.body?.sourceReferences)
      ? req.body.sourceReferences
          .slice(0, 20)
          .map((r: any, idx: number) => {
            const title = sanitizeText(r?.title, 260);
            if (!title) return null;
            return {
              id: sanitizeId(r?.id, 60) || `ref-${Date.now()}-${idx + 1}`,
              title,
              authorOrInstitution: sanitizeText(r?.authorOrInstitution, 200) || undefined,
              year: sanitizeText(r?.year, 24) || undefined,
              url: sanitizeHttpUrl(r?.url),
              notes: sanitizeText(r?.notes, 500) || undefined,
            };
          })
          .filter((x: ArtopediaArtFormReference | null): x is ArtopediaArtFormReference => Boolean(x))
      : existing?.sourceReferences || [];

    const now = new Date().toISOString();
    const baseSlug = toSlug(sanitizeText(req.body?.slug, 120) || name) || `art-form-${Date.now()}`;
    let finalSlug = baseSlug;
    const allItems = Object.values(store.artFormsCatalog || {});
    if (allItems.some((item) => item.slug === finalSlug && item.id !== existing?.id)) {
      finalSlug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    }

    const recordId =
      existing?.id ||
      `ao-artform-${finalSlug.slice(0, 36)}-${crypto.randomBytes(2).toString('hex')}`;

    const rawBodyContent =
      req.body?.bodyContent && typeof req.body.bodyContent === 'object' && !Array.isArray(req.body.bodyContent)
        ? req.body.bodyContent
        : null;
    const sanitizedIncomingBodyContent: ArtopediaBodyContent | undefined = rawBodyContent
      ? {
          overview: sanitizeText(rawBodyContent.overview, 5000) || undefined,
          howItLooks: sanitizeText(rawBodyContent.howItLooks, 3000) || undefined,
          materialsAndTechniques: sanitizeText(rawBodyContent.materialsAndTechniques, 3500) || undefined,
          themesAndMeaning: sanitizeText(rawBodyContent.themesAndMeaning, 3500) || undefined,
          regionalContext: sanitizeText(rawBodyContent.regionalContext, 2500) || undefined,
          learningNote: sanitizeText(rawBodyContent.learningNote, 2500) || undefined,
        }
      : existing?.bodyContent;
    const bodyContent =
      sanitizedIncomingBodyContent && Object.values(sanitizedIncomingBodyContent).some(Boolean)
        ? sanitizedIncomingBodyContent
        : undefined;

    const nextCoverAttribution = coverImage
      ? req.body?.coverImageAttribution !== undefined
        ? sanitizeIncomingAttribution({
            raw: req.body.coverImageAttribution,
            existing:
              existing && coverImage === existing.coverImage
                ? existing.coverImageAttribution
                : undefined,
            actorName: actor.name,
            acknowledgeUnknownCopyright: req.body?.acknowledgeUnknownCopyright === true,
            sanitizeText,
            sanitizeHttpUrl,
          })
        : existing && coverImage === existing.coverImage
        ? existing.coverImageAttribution
        : undefined
      : undefined;

    if (
      nextCoverAttribution?.usageStatus === 'copyright_status_unknown' &&
      !nextCoverAttribution.unknownRightsAcknowledgedAt &&
      req.body?.coverImageAttribution !== undefined
    ) {
      return res.status(400).json({
        error:
          'Please acknowledge the Copyright Status Unknown educational reference notice before saving.',
      });
    }

    const rawAssociatedArtistIds =
      req.body?.associatedArtistIds !== undefined
        ? req.body.associatedArtistIds
        : req.body?.associated_artist_ids;
    let associatedArtistIds: string[] = existing?.associatedArtistIds || [];
    if (rawAssociatedArtistIds !== undefined) {
      if (!Array.isArray(rawAssociatedArtistIds)) {
        return res.status(400).json({
          error: 'associatedArtistIds must be an array of existing ArtistOcean profile IDs.',
        });
      }
      const artistDir = loadEligibleArtistDirectory(dataBaseDir);
      const validIds: string[] = [];
      const invalidIds: string[] = [];
      for (const rawAid of rawAssociatedArtistIds.slice(0, 50)) {
        const cleanAid = typeof rawAid === 'string' ? rawAid.trim() : '';
        if (!cleanAid || !artistDir.has(cleanAid)) {
          invalidIds.push(cleanAid || '(empty)');
        } else if (!validIds.includes(cleanAid)) {
          validIds.push(cleanAid);
        }
      }
      if (invalidIds.length > 0) {
        return res.status(400).json({
          error: `Unrecognised or ineligible ArtistOcean profile ID(s): ${invalidIds.join(', ')}.`,
        });
      }
      associatedArtistIds = validIds;
    }

    const record: ArtopediaArtFormRecord = {
      id: recordId,
      slug: finalSlug,
      name,
      content_type: resolvedContentType,
      alternativeNames: sanitizeStringArray(req.body?.alternativeNames, 12, 100),
      originCountryId,
      countryIds,
      regionalScopeNote: sanitizeText(req.body?.regionalScopeNote, 600) || undefined,
      disciplineIds,
      shortDescription,
      detailedDescription,
      bodyContent,
      coverImage,
      coverImageAlt,
      imageStatus: computedImageStatus,
      imageUploadError,
      coverImageSearchQuery: existing?.coverImageSearchQuery,
      coverImageVisualBrief: existing?.coverImageVisualBrief,
      coverImageAttribution: nextCoverAttribution,
      galleryImages,
      visualCharacteristics,
      materialsAndTechniques: sanitizeText(req.body?.materialsAndTechniques, 3000),
      culturalAndHistoricalContext: sanitizeText(req.body?.culturalAndHistoricalContext, 3500),
      regionalVariations: sanitizeText(req.body?.regionalVariations, 1500) || undefined,
      relatedArtFormIds: sanitizeStringArray(req.body?.relatedArtFormIds, 12, 100).filter(
        (rid) => rid !== recordId
      ),
      associatedArtistIds,
      sourceReferences,
      publicationStatus: requestedStatus,
      isSampleRecord:
        typeof req.body?.isSampleRecord === 'boolean'
          ? req.body.isSampleRecord
          : existing?.isSampleRecord ?? false,
      importBatchId: existing?.importBatchId,
      importedAt: existing?.importedAt,
      importedBy: existing?.importedBy,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    store.artFormsCatalog[recordId] = record;
    appendAudit(
      store,
      actor,
      existing ? 'UPDATE_ART_FORM' : 'CREATE_ART_FORM',
      'art_form',
      recordId,
      `${existing ? 'Updated' : 'Created'} art form "${record.name}" (${record.publicationStatus})`
    );
    saveStore(store);
    return res.status(existing ? 200 : 201).json({ artForm: record });
  };

  app.post('/api/admin/artopedia/art-forms', requireCmsAuth, (req: Request, res: Response) =>
    handleUpsertArtForm(req, res)
  );

  app.put('/api/admin/artopedia/art-forms/:id', requireCmsAuth, (req: Request, res: Response) =>
    handleUpsertArtForm(req, res, sanitizeId(req.params.id, 100))
  );

  app.patch(
    '/api/admin/artopedia/art-forms/:id/images',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({
          error: 'Insufficient permissions to update art-form images.',
        });
      }

      const store = getStore();
      const id = sanitizeId(req.params.id, 100);
      const record = store.artFormsCatalog[id];
      if (!record) return res.status(404).json({ error: 'Art form record not found.' });

      let nextCoverImage = record.coverImage;
      let nextCoverAlt = record.coverImageAlt;
      let nextImageStatus: ArtopediaRecordImageStatus = record.imageStatus ||
        (!record.coverImage || record.coverImage === 'plate:custom-archive'
          ? 'image_required'
          : 'image_available');
      let nextImageUploadError = record.imageUploadError;

      if (Object.prototype.hasOwnProperty.call(req.body || {}, 'coverImage')) {
        const sanitized = sanitizeArtFormImageSrc(req.body.coverImage, sanitizeHttpUrl);
        if (typeof req.body.coverImage === 'string' && req.body.coverImage.trim() && !sanitized) {
          return res.status(400).json({
            error: 'Invalid cover image URL or path supplied.',
          });
        }
        nextCoverImage = sanitized;
        nextImageStatus =
          !nextCoverImage || nextCoverImage === 'plate:custom-archive'
            ? 'image_required'
            : 'image_available';
        nextImageUploadError = undefined;
      }

      if (typeof req.body?.coverImageAlt === 'string' && req.body.coverImageAlt.trim()) {
        nextCoverAlt = sanitizeText(req.body.coverImageAlt, 240);
      }

      if (req.body?.imageStatus === 'image_upload_failed') {
        nextImageStatus = 'image_upload_failed';
        nextImageUploadError =
          sanitizeText(req.body?.imageUploadError, 300) || 'Image upload failed.';
      } else if (req.body?.imageStatus === 'image_required') {
        nextImageStatus = 'image_required';
        nextImageUploadError = undefined;
      } else if (
        req.body?.imageStatus === 'image_available' &&
        nextCoverImage &&
        nextCoverImage !== 'plate:custom-archive'
      ) {
        nextImageStatus = 'image_available';
        nextImageUploadError = undefined;
      }

      let nextGallery = [...(record.galleryImages || [])];
      if (Array.isArray(req.body?.appendGalleryImages)) {
        const additions: ArtopediaArtFormGalleryImage[] = req.body.appendGalleryImages
          .slice(0, 12)
          .map((g: any, idx: number) => {
            const url = sanitizeArtFormImageSrc(typeof g === 'string' ? g : g?.url, sanitizeHttpUrl);
            if (!url) return null;
            return {
              id: sanitizeId(g?.id, 60) || `gal-${Date.now()}-${idx + 1}`,
              url,
              caption: sanitizeText(g?.caption, 300) || undefined,
              altText: sanitizeText(g?.altText, 240) || `${record.name} gallery visual`,
            };
          })
          .filter((x: ArtopediaArtFormGalleryImage | null): x is ArtopediaArtFormGalleryImage =>
            Boolean(x)
          );
        for (const item of additions) {
          if (!nextGallery.some((existingImg) => existingImg.url === item.url)) {
            nextGallery.push(item);
          }
        }
        nextGallery = nextGallery.slice(0, 16);
      }

      if (typeof req.body?.removeGalleryImageId === 'string' && req.body.removeGalleryImageId.trim()) {
        const removeId = req.body.removeGalleryImageId.trim();
        nextGallery = nextGallery.filter((g) => g.id !== removeId);
      }

      const coverImageChanged =
        Object.prototype.hasOwnProperty.call(req.body || {}, 'coverImage') &&
        nextCoverImage !== record.coverImage;

      const nextCoverAttribution = !nextCoverImage
        ? undefined
        : req.body?.coverImageAttribution !== undefined
        ? sanitizeIncomingAttribution({
            raw: req.body.coverImageAttribution,
            existing: coverImageChanged ? undefined : record.coverImageAttribution,
            actorName: actor.name,
            acknowledgeUnknownCopyright: req.body?.acknowledgeUnknownCopyright === true,
            sanitizeText,
            sanitizeHttpUrl,
          })
        : coverImageChanged
        ? undefined
        : record.coverImageAttribution;

      if (
        nextCoverAttribution?.usageStatus === 'copyright_status_unknown' &&
        !nextCoverAttribution.unknownRightsAcknowledgedAt &&
        req.body?.coverImageAttribution !== undefined
      ) {
        return res.status(400).json({
          error:
            'Please acknowledge the Copyright Status Unknown educational reference notice before assigning.',
        });
      }

      const updated: ArtopediaArtFormRecord = {
        ...record,
        coverImage: nextCoverImage,
        coverImageAlt: nextCoverAlt,
        imageStatus: nextImageStatus,
        imageUploadError: nextImageUploadError,
        coverImageAttribution: nextCoverAttribution,
        galleryImages: nextGallery,
        updatedAt: new Date().toISOString(),
      };

      store.artFormsCatalog[id] = updated;
      appendAudit(
        store,
        actor,
        'UPDATE_ART_FORM_IMAGES',
        'art_form',
        id,
        `Updated visuals for "${updated.name}" (${updated.imageStatus}; status preserved: ${updated.publicationStatus})`
      );
      saveStore(store);
      return res.json({ artForm: updated });
    }
  );

  // -------------------------------------------------------------------------
  // REPRESENTATIVE IMAGE SEARCH & VERIFIED LOCAL ASSIGNMENT
  // -------------------------------------------------------------------------

  app.post(
    '/api/admin/artopedia/art-forms/images/search',
    requireCmsAuth,
    async (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({
          error: 'Insufficient permissions to search representative images.',
        });
      }

      const store = getStore();
      const recordId =
        typeof req.body?.recordId === 'string' ? sanitizeId(req.body.recordId, 100) : '';
      const record = recordId ? store.artFormsCatalog[recordId] : undefined;
      const requestedQuery = sanitizeText(req.body?.query, 240);
      const effectiveInputQuery =
        requestedQuery ||
        record?.coverImageSearchQuery ||
        record?.coverImageVisualBrief ||
        record?.name ||
        '';
      const limit =
        typeof req.body?.limit === 'number' && Number.isFinite(req.body.limit)
          ? Math.min(Math.max(Math.round(req.body.limit), 1), 16)
          : 12;

      if (!effectiveInputQuery) {
        return res.status(400).json({
          error: 'A search query or valid art form record is required.',
        });
      }

      try {
        const result = await searchRepresentativeImages({
          query: effectiveInputQuery,
          fallbackName: record?.name,
          limit,
        });
        return res.json(result);
      } catch (err: any) {
        return res.status(502).json({
          error: err?.message || 'Unable to fetch representative image candidates at this time.',
        });
      }
    }
  );

  app.post(
    '/api/admin/artopedia/art-forms/:id/images/assign-candidate',
    requireCmsAuth,
    async (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({
          error: 'Insufficient permissions to assign art-form images.',
        });
      }

      const store = getStore();
      const id = sanitizeId(req.params.id, 100);
      const record = store.artFormsCatalog[id];
      if (!record) {
        return res.status(404).json({ error: 'Art form record not found.' });
      }

      const candidateId = sanitizeText(req.body?.candidateId, 80);
      const target: 'cover' | 'gallery' = req.body?.target === 'gallery' ? 'gallery' : 'cover';
      const customAltText = sanitizeText(req.body?.altText, 240);
      const acknowledgeUnknownCopyright = req.body?.acknowledgeUnknownCopyright === true;

      if (!candidateId) {
        return res.status(400).json({ error: 'candidateId is required.' });
      }

      const cached = getCachedImageCandidate(candidateId);
      if (!cached) {
        return res.status(404).json({
          error:
            'This image candidate session has expired or was not found. Please run the image search again.',
        });
      }

      const candidate = cached.candidate;
      const resolvedUsageStatus: ArtopediaImageUsageStatus = isValidUsageStatus(
        req.body?.usageStatus
      )
        ? req.body.usageStatus
        : candidate.usageStatus || 'copyright_status_unknown';

      if (resolvedUsageStatus === 'copyright_status_unknown' && !acknowledgeUnknownCopyright) {
        return res.status(400).json({
          error:
            'Please acknowledge the Copyright Status Unknown educational reference notice before assigning this image.',
        });
      }

      const hasOverride = (key: string) => Object.prototype.hasOwnProperty.call(req.body || {}, key);
      const resolvedSourceUrl = hasOverride('sourceUrl')
        ? sanitizeHttpUrl(req.body.sourceUrl)
        : sanitizeHttpUrl(candidate.sourceUrl);
      const resolvedSourceWebsite = hasOverride('sourceWebsite')
        ? sanitizeText(req.body.sourceWebsite, 160) || deriveWebsiteFromUrl(resolvedSourceUrl)
        : sanitizeText(candidate.sourceWebsite, 160) || deriveWebsiteFromUrl(resolvedSourceUrl);
      const resolvedCreator = hasOverride('creator')
        ? sanitizeText(req.body.creator, 160) || undefined
        : sanitizeText(candidate.creator, 160) || undefined;
      const resolvedLicence = hasOverride('licence')
        ? sanitizeText(req.body.licence, 160) || undefined
        : sanitizeText(candidate.licence, 160) || undefined;
      const resolvedAttributionText = hasOverride('attributionText')
        ? sanitizeText(req.body.attributionText, 300) || undefined
        : sanitizeText(candidate.attributionText, 300) || undefined;

      const mappedUsage = mapUsageStatusToPermission(resolvedUsageStatus);
      // Never label unverified/unknown images as cleared or copyright-free
      const finalRightsStatus =
        resolvedUsageStatus === 'copyright_status_unknown' ||
        resolvedUsageStatus === 'permission_pending'
          ? 'unverified'
          : mappedUsage.rightsStatus;
      const finalPermissionStatus: CmsMediaPermissionStatus =
        finalRightsStatus === 'unverified' ? 'pending_clearance' : mappedUsage.permissionStatus;

      try {
        const downloaded = await downloadAndValidateCandidateImage({
          entry: cached,
          maxBytes: maxUploadBytes,
          validateRasterMagicBytes,
        });

        const assetId = `AO-MED-${Date.now().toString(36).toUpperCase()}-${crypto
          .randomBytes(2)
          .toString('hex')
          .toUpperCase()}`;
        const storedFileName = `${assetId.toLowerCase()}.${downloaded.ext}`;

        const safeMediaDir = ensureSafePath(dataBaseDir, mediaDir);
        if (!fs.existsSync(safeMediaDir)) {
          fs.mkdirSync(safeMediaDir, { recursive: true });
        }
        const targetFile = ensureSafePath(safeMediaDir, path.join(safeMediaDir, storedFileName));
        fs.writeFileSync(targetFile, downloaded.buffer);

        const now = new Date().toISOString();
        const altText =
          customAltText ||
          record.coverImageAlt ||
          `${record.name} — ${candidate.title}`.slice(0, 240);
        const usageLabel = ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[resolvedUsageStatus];

        const asset: CmsMediaAsset = {
          id: assetId,
          title: sanitizeText(candidate.title, 200) || `${record.name} representative image`,
          description: candidate.rightsNote,
          attributionText: resolvedAttributionText,
          mediaKind: 'artwork',
          isAiGeneratedVisual: false,
          fileName: `${toSlug(record.name).slice(0, 60) || 'art-form'}.${downloaded.ext}`,
          storedFileName,
          mimeType: downloaded.mimeType,
          fileSizeBytes: downloaded.buffer.length,
          url: `/api/artopedia/media/${storedFileName}`,
          category: 'artwork_image',
          caption: sanitizeText(`${record.name} — ${candidate.title}`, 600),
          creatorOrPhotographer: resolvedCreator || '',
          copyrightOwner: resolvedCreator || '',
          licenceType: resolvedLicence || usageLabel,
          sourceUrl: resolvedSourceUrl,
          permissionStatus: finalPermissionStatus,
          associatedArticleIds: [],
          altText,
          uploadedBy: actor.name,
          createdAt: now,
          updatedAt: now,
        };

        store.media[assetId] = asset;

        let updated: ArtopediaArtFormRecord;
        if (target === 'gallery') {
          const nextGallery: ArtopediaArtFormGalleryImage[] = [
            ...(record.galleryImages || []),
            {
              id: assetId,
              url: asset.url,
              caption: sanitizeText(candidate.title, 300) || undefined,
              altText,
            },
          ].slice(0, 16);

          updated = {
            ...record,
            galleryImages: nextGallery,
            updatedAt: now,
          };
        } else {
          const coverAttribution: ArtopediaCoverImageAttribution = {
            mediaAssetId: assetId,
            sourceUrl: resolvedSourceUrl,
            sourceWebsite: resolvedSourceWebsite,
            creator: resolvedCreator,
            usageStatus: resolvedUsageStatus,
            licence: resolvedLicence,
            licenceUrl: sanitizeHttpUrl(candidate.licenceUrl),
            attributionText: resolvedAttributionText,
            rightsStatus: finalRightsStatus,
            rightsNote: sanitizeText(candidate.rightsNote, 300) || undefined,
            sourceProvider: candidate.provider,
            unknownRightsAcknowledgedAt:
              resolvedUsageStatus === 'copyright_status_unknown' ? now : undefined,
            unknownRightsAcknowledgedBy:
              resolvedUsageStatus === 'copyright_status_unknown' ? actor.name : undefined,
            assignedAt: now,
          };

          updated = {
            ...record,
            coverImage: asset.url,
            coverImageAlt: altText,
            imageStatus: 'image_available',
            imageUploadError: undefined,
            coverImageAttribution: coverAttribution,
            // Preserve existing Draft/Published state — never auto-publish
            publicationStatus: record.publicationStatus,
            updatedAt: now,
          };
        }

        store.artFormsCatalog[id] = updated;
        appendAudit(
          store,
          actor,
          'ASSIGN_ART_FORM_CANDIDATE_IMAGE',
          'art_form',
          id,
          `Assigned ${target} image (${assetId}, usage: ${usageLabel}, rights: ${finalRightsStatus}) to "${updated.name}" (status preserved: ${updated.publicationStatus})`
        );
        saveStore(store);

        return res.status(201).json({ artForm: updated, asset });
      } catch (err: any) {
        return res.status(422).json({
          error:
            err?.message ||
            'Could not save the selected image. Try another candidate or upload an image from your computer.',
        });
      }
    }
  );

  // -------------------------------------------------------------------------
  // PUBLIC & ADMIN COPYRIGHT COMPLAINT HANDLING
  // -------------------------------------------------------------------------

  app.post('/api/artopedia/copyright-complaints', (req: Request, res: Response) => {
    const ipKey = String(req.ip || req.socket?.remoteAddress || 'unknown');
    if (!checkComplaintRateLimit(ipKey)) {
      return res.status(429).json({
        error: 'Too many copyright reports submitted recently. Please try again later.',
      });
    }

    const recordName = sanitizeText(req.body?.recordName, 180);
    const imageUrlOrPageLink = sanitizeComplaintLink(
      req.body?.imageUrlOrPageLink,
      sanitizeHttpUrl,
      sanitizeText
    );
    const proofOfOwnership = sanitizeText(req.body?.proofOfOwnership, 800) || undefined;
    const contactInfo = sanitizeText(req.body?.contactInfo, 240);
    const concernDescription = sanitizeText(req.body?.concernDescription, 2000);
    const requestedRecordId =
      typeof req.body?.recordId === 'string' ? sanitizeId(req.body.recordId, 100) : '';

    if (!recordName) {
      return res.status(400).json({ error: 'Artopedia record name is required.' });
    }
    if (!imageUrlOrPageLink) {
      return res.status(400).json({ error: 'A valid image URL or page link is required.' });
    }
    if (!contactInfo) {
      return res.status(400).json({ error: 'Contact information is required.' });
    }
    if (!concernDescription) {
      return res.status(400).json({ error: 'Description of the concern is required.' });
    }

    const store = getStore();
    if (!Array.isArray(store.artFormsCopyrightComplaints)) {
      store.artFormsCopyrightComplaints = [];
    }

    let matchedRecordId: string | undefined;
    if (requestedRecordId && store.artFormsCatalog[requestedRecordId]) {
      matchedRecordId = requestedRecordId;
    } else {
      const lowerName = recordName.toLowerCase();
      const matched = Object.values(store.artFormsCatalog || {}).find(
        (r) => r.name.toLowerCase() === lowerName || r.slug.toLowerCase() === lowerName
      );
      if (matched) matchedRecordId = matched.id;
    }

    const now = new Date().toISOString();
    const id = `AO-CPR-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;

    const complaint: ArtopediaCopyrightComplaint = {
      id,
      recordId: matchedRecordId,
      recordName,
      imageUrlOrPageLink,
      proofOfOwnership,
      contactInfo,
      concernDescription,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };

    store.artFormsCopyrightComplaints.unshift(complaint);
    if (store.artFormsCopyrightComplaints.length > 500) {
      store.artFormsCopyrightComplaints = store.artFormsCopyrightComplaints.slice(0, 500);
    }
    saveStore(store);

    return res.status(201).json({
      complaint: {
        id: complaint.id,
        recordName: complaint.recordName,
        status: complaint.status,
        createdAt: complaint.createdAt,
      },
    });
  });

  app.get('/api/admin/artopedia/copyright-complaints', requireCmsAuth, (req: any, res: Response) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canManageArtForms(actor)) {
      return res.status(403).json({
        error: 'Insufficient permissions to view copyright complaints.',
      });
    }
    const store = getStore();
    const complaints = Array.isArray(store.artFormsCopyrightComplaints)
      ? [...store.artFormsCopyrightComplaints].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      : [];
    return res.json({ complaints });
  });

  app.patch(
    '/api/admin/artopedia/copyright-complaints/:id',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({
          error: 'Insufficient permissions to review copyright complaints.',
        });
      }

      const store = getStore();
      if (!Array.isArray(store.artFormsCopyrightComplaints)) {
        store.artFormsCopyrightComplaints = [];
      }
      const complaintId = sanitizeId(req.params.id, 100);
      const complaint = store.artFormsCopyrightComplaints.find((c) => c.id === complaintId);
      if (!complaint) {
        return res.status(404).json({ error: 'Copyright complaint not found.' });
      }

      const now = new Date().toISOString();
      const action = req.body?.action === 'remove_image' ? 'remove_image' : 'none';
      const moveRecordToDraft = req.body?.moveRecordToDraft === true;
      const resolutionNote =
        req.body?.resolutionNote !== undefined
          ? sanitizeText(req.body.resolutionNote, 1000) || undefined
          : complaint.resolutionNote;

      let updatedArtForm: ArtopediaArtFormRecord | undefined;

      if (action === 'remove_image') {
        const targetRecordId = complaint.recordId;
        const targetRecord = targetRecordId ? store.artFormsCatalog[targetRecordId] : undefined;
        if (!targetRecord) {
          return res.status(404).json({
            error: 'No linked Artopedia record was found for this complaint.',
          });
        }

        updatedArtForm = {
          ...targetRecord,
          coverImage: '',
          imageStatus: 'image_required',
          imageUploadError: undefined,
          coverImageAttribution: undefined,
          publicationStatus: moveRecordToDraft ? 'draft' : targetRecord.publicationStatus,
          updatedAt: now,
        };
        store.artFormsCatalog[targetRecord.id] = updatedArtForm;
        complaint.status = 'image_removed';
        complaint.resolutionNote =
          resolutionNote || `Cover image removed following copyright review (${complaint.id}).`;
        complaint.resolvedBy = actor.name;
        complaint.resolvedAt = now;
        complaint.updatedAt = now;

        appendAudit(
          store,
          actor,
          'REMOVE_IMAGE_FOR_COPYRIGHT_COMPLAINT',
          'art_form',
          targetRecord.id,
          `Removed cover image from "${targetRecord.name}" in response to copyright report ${complaint.id}`
        );
      } else {
        if (
          typeof req.body?.status === 'string' &&
          VALID_COMPLAINT_STATUSES.includes(req.body.status as ArtopediaCopyrightComplaintStatus)
        ) {
          complaint.status = req.body.status as ArtopediaCopyrightComplaintStatus;
          if (
            complaint.status === 'image_removed' ||
            complaint.status === 'image_replaced' ||
            complaint.status === 'dismissed'
          ) {
            complaint.resolvedBy = actor.name;
            complaint.resolvedAt = now;
          }
        }
        complaint.resolutionNote = resolutionNote;
        complaint.updatedAt = now;

        appendAudit(
          store,
          actor,
          'UPDATE_COPYRIGHT_COMPLAINT',
          'art_form',
          complaint.recordId || complaint.id,
          `Updated copyright report ${complaint.id} (${complaint.recordName}) to "${complaint.status}"`
        );
      }

      saveStore(store);
      return res.json({ complaint, artForm: updatedArtForm });
    }
  );

  app.patch(
    '/api/admin/artopedia/art-forms/:id/status',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 100);
      const record = store.artFormsCatalog[id];
      if (!record) return res.status(404).json({ error: 'Art form record not found.' });

      const nextStatus: ArtopediaArtFormStatus =
        req.body?.publicationStatus === 'published' ? 'published' : 'draft';
      if (nextStatus === 'published' && !canPublishArtForms(actor)) {
        return res.status(403).json({
          error: 'Only Editors or Administrators may publish Artopedia art forms.',
        });
      }

      record.publicationStatus = nextStatus;
      record.updatedAt = new Date().toISOString();
      appendAudit(
        store,
        actor,
        nextStatus === 'published' ? 'PUBLISH_ART_FORM' : 'UNPUBLISH_ART_FORM',
        'art_form',
        id,
        `${nextStatus === 'published' ? 'Published' : 'Saved as draft'} "${record.name}"`
      );
      saveStore(store);
      return res.json({ artForm: record });
    }
  );

  app.delete('/api/admin/artopedia/art-forms/:id', requireCmsAuth, (req: any, res: Response) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canPublishArtForms(actor)) {
      return res.status(403).json({ error: 'Insufficient permissions to delete art forms.' });
    }
    const store = getStore();
    const id = sanitizeId(req.params.id, 100);
    const record = store.artFormsCatalog[id];
    if (!record) return res.status(404).json({ error: 'Art form record not found.' });

    delete store.artFormsCatalog[id];
    appendAudit(
      store,
      actor,
      'DELETE_ART_FORM',
      'art_form',
      id,
      `Deleted art form "${record.name}"`
    );
    saveStore(store);
    return res.json({ ok: true, id });
  });

  // -------------------------------------------------------------------------
  // COUNTRY-WISE JSON DATA IMPORT & HISTORY ENDPOINTS
  // -------------------------------------------------------------------------

  app.get('/api/admin/artopedia/art-forms/import/history', requireCmsAuth, (req: any, res: Response) => {
    const actor: CmsContributor = req.cmsAuth.contributor;
    if (!canManageArtForms(actor)) {
      return res.status(403).json({ error: 'Insufficient permissions to view import history.' });
    }
    const store = getStore();
    const history = Array.isArray(store.artFormsImportHistory)
      ? [...store.artFormsImportHistory].sort(
          (a, b) => new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime()
        )
      : [];
    return res.json({ history });
  });

  app.post(
    '/api/admin/artopedia/art-forms/import/validate',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({ error: 'Insufficient permissions to validate JSON imports.' });
      }

      const store = getStore();
      const rawJson = typeof req.body?.rawJson === 'string' ? req.body.rawJson : undefined;
      const payload = req.body?.payload;

      const validArtistIds = new Set(loadEligibleArtistDirectory(dataBaseDir).keys());
      const report = validateAndPreviewCountryJsonImport({
        rawJson,
        payload,
        existingCatalog: store.artFormsCatalog || {},
        validArtistIds,
        sanitizeText,
        sanitizeStringArray,
        sanitizeHttpUrl,
        toSlug,
      });

      return res.json({ report });
    }
  );

  app.post(
    '/api/admin/artopedia/art-forms/import/execute',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor: CmsContributor = req.cmsAuth.contributor;
      if (!canManageArtForms(actor)) {
        return res.status(403).json({ error: 'Insufficient permissions to execute JSON imports.' });
      }

      const store = getStore();
      if (!store.artFormsCatalog || typeof store.artFormsCatalog !== 'object') {
        store.artFormsCatalog = {};
      }
      if (!Array.isArray(store.artFormsImportHistory)) {
        store.artFormsImportHistory = [];
      }

      const rawJson = typeof req.body?.rawJson === 'string' ? req.body.rawJson : undefined;
      const payload = req.body?.payload;
      const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName : 'country-import.json';
      const duplicateActions =
        req.body?.duplicateActions && typeof req.body.duplicateActions === 'object'
          ? req.body.duplicateActions
          : {};
      const confirmOverwritePublished = req.body?.confirmOverwritePublished === true;
      const skipInvalidRecords = req.body?.skipInvalidRecords !== false;
      const validArtistIds = new Set(loadEligibleArtistDirectory(dataBaseDir).keys());

      const result = executeCountryJsonImport({
        rawJson,
        payload,
        fileName,
        actor,
        canPublish: canPublishArtForms(actor),
        duplicateActions,
        confirmOverwritePublished,
        skipInvalidRecords,
        existingCatalog: store.artFormsCatalog,
        validArtistIds,
        sanitizeText,
        sanitizeStringArray,
        sanitizeHttpUrl,
        toSlug,
      });

      if (!result.ok || !result.batch) {
        return res.status(result.statusCode || 400).json({
          error: result.errorMessage || 'Import execution failed.',
          preview: result.preview,
        });
      }

      store.artFormsImportHistory.unshift(result.batch);
      if (store.artFormsImportHistory.length > 200) {
        store.artFormsImportHistory = store.artFormsImportHistory.slice(0, 200);
      }

      appendAudit(
        store,
        actor,
        'IMPORT_COUNTRY_ART_FORMS_JSON',
        'json_import',
        result.batch.id,
        `Imported ${result.batch.importedCount} draft(s), updated ${result.batch.updatedCount}, skipped ${result.batch.skippedCount}, failed ${result.batch.failedCount} for ${result.batch.countryName} (${result.batch.fileName})`
      );
      saveStore(store);

      return res.status(201).json({
        batch: result.batch,
        artForms: result.createdOrUpdatedRecords,
        preview: result.preview,
      });
    }
  );
}
