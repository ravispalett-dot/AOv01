/**
 * Representative Image Search & Safe Local Ingestion Service for Artopedia.
 *
 * - Queries Wikimedia Commons (primary) and Openverse (secondary fallback) using
 *   an imported record's `image_search_query`, `visual_brief`, or art form name.
 * - Extracts source URL, creator attribution, and licence metadata, stripping any
 *   HTML tags into plain text.
 * - Explicitly flags images whose usage rights are unverified or restricted.
 * - Caches server-discovered candidates in memory (bounded TTL map) and validates
 *   target URLs (HTTPS, public IP / non-private host checks, redirect validation,
 *   5 MB limit, and raster magic-byte verification) before saving to local storage.
 */
import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';
import type {
  ArtopediaImageRightsStatus,
  ArtopediaImageSearchCandidate,
  ArtopediaImageUsageStatus,
  CmsMediaPermissionStatus,
} from '../src/types/artopediaCmsTypes.ts';

const USER_AGENT = 'ArtistOcean-Artopedia/1.0 (https://artistocean.com; editorial@artistocean.com)';
const SEARCH_TIMEOUT_MS = 9000;
const DOWNLOAD_TIMEOUT_MS = 12000;
const CANDIDATE_TTL_MS = 30 * 60 * 1000;
const MAX_CACHED_CANDIDATES = 500;
const MAX_REDIRECTS = 3;

const QUERY_STOP_WORDS = new Set([
  'authentic',
  'traditional',
  'contemporary',
  'visual',
  'brief',
  'photo',
  'photograph',
  'image',
  'picture',
  'artwork',
  'artist',
  'high',
  'resolution',
  'close',
  'closeup',
  'detailed',
  'scene',
  'showing',
  'view',
  'style',
  'representative',
  'the',
  'and',
  'of',
  'in',
  'from',
  'with',
]);

export interface CachedImageCandidateEntry {
  candidate: ArtopediaImageSearchCandidate;
  downloadUrl: string;
  fallbackDownloadUrl?: string;
  permissionStatus: CmsMediaPermissionStatus;
  expiresAt: number;
}

const candidateCache = new Map<string, CachedImageCandidateEntry>();

function pruneCandidateCache(): void {
  const now = Date.now();
  for (const [key, entry] of candidateCache.entries()) {
    if (entry.expiresAt <= now) {
      candidateCache.delete(key);
    }
  }
  if (candidateCache.size > MAX_CACHED_CANDIDATES) {
    const excess = candidateCache.size - MAX_CACHED_CANDIDATES;
    let removed = 0;
    for (const key of candidateCache.keys()) {
      candidateCache.delete(key);
      removed += 1;
      if (removed >= excess) break;
    }
  }
}

function storeCandidateInCache(entry: Omit<CachedImageCandidateEntry, 'expiresAt'>): void {
  pruneCandidateCache();
  candidateCache.set(entry.candidate.id, {
    ...entry,
    expiresAt: Date.now() + CANDIDATE_TTL_MS,
  });
}

export function getCachedImageCandidate(candidateId: string): CachedImageCandidateEntry | null {
  pruneCandidateCache();
  const cleanId = typeof candidateId === 'string' ? candidateId.trim() : '';
  if (!cleanId) return null;
  const entry = candidateCache.get(cleanId);
  if (!entry || entry.expiresAt <= Date.now()) {
    if (entry) candidateCache.delete(cleanId);
    return null;
  }
  return entry;
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code >= 32 && code <= 126 ? String.fromCharCode(code) : ' ';
    });
}

function stripHtmlToPlainText(value: unknown, maxLen = 220): string {
  if (typeof value !== 'string') return '';
  const withoutTags = value.replace(/<[^>]*>/g, ' ');
  const decoded = decodeHtmlEntities(withoutTags)
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return decoded.length > maxLen ? `${decoded.slice(0, maxLen - 1).trim()}…` : decoded;
}

function sanitizeSafeHttpsUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 1000) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return undefined;
    return parsed.toString();
  } catch {
    return undefined;
  }
}

function extractSourceWebsite(rawUrl?: string): string | undefined {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return undefined;
  }
}

function buildHonestAttributionText(creator: string, licence: string, sourceWebsite?: string): string | undefined {
  const parts = [
    creator ? creator : '',
    licence ? licence : '',
    sourceWebsite ? `via ${sourceWebsite}` : '',
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

function classifyLicence(rawLicence: string, isNonFree = false): {
  usageStatus: ArtopediaImageUsageStatus;
  licenceLabel: string;
  rightsStatus: ArtopediaImageRightsStatus;
  permissionStatus: CmsMediaPermissionStatus;
  rightsNote: string;
} {
  const clean = rawLicence.trim();
  const lower = clean.toLowerCase();

  if (
    isNonFree ||
    !clean ||
    /\b(unknown|unverified|all rights reserved|fair use|non-free|copyrighted|restricted|permission required)\b/.test(
      lower
    )
  ) {
    return {
      usageStatus: 'copyright_status_unknown',
      licenceLabel: clean,
      rightsStatus: 'unverified',
      permissionStatus: 'pending_clearance',
      rightsNote:
        'Copyright status has not been verified. Confirm appropriateness for educational reference use and record source details.',
    };
  }

  // Restrictive Creative Commons (NonCommercial / NoDerivatives) -> flag for editorial review
  if (/\b(nc|nd|by-nc|by-nd|by-nc-sa|by-nc-nd)\b/.test(lower)) {
    return {
      usageStatus: 'creative_commons',
      licenceLabel: clean,
      rightsStatus: 'unverified',
      permissionStatus: 'pending_clearance',
      rightsNote:
        'Licence includes Non-Commercial or No-Derivatives terms. Retain source attribution and review before publishing.',
    };
  }

  if (/\b(cc0|public domain|pdm|pd-|pd\b|no known copyright)\b/.test(lower)) {
    return {
      usageStatus: 'public_domain',
      licenceLabel: clean,
      rightsStatus: 'verified',
      permissionStatus: 'cleared_public_domain',
      rightsNote: 'Public domain / CC0 licence detected from source metadata.',
    };
  }

  if (/\b(cc[\s-]?by|by-sa|cc[\s-]?by-sa)\b/.test(lower) || lower === 'by') {
    return {
      usageStatus: 'creative_commons',
      licenceLabel: clean,
      rightsStatus: 'verified',
      permissionStatus: 'cleared_cc_licence',
      rightsNote: 'Open Creative Commons licence detected; retain creator attribution.',
    };
  }

  if (/\b(attribution|gfdl|fal|free art)\b/.test(lower)) {
    return {
      usageStatus: 'attribution_required',
      licenceLabel: clean,
      rightsStatus: 'verified',
      permissionStatus: 'cleared_cc_licence',
      rightsNote: 'Attribution required licence detected; retain creator and source credit.',
    };
  }

  return {
    usageStatus: 'copyright_status_unknown',
    licenceLabel: clean,
    rightsStatus: 'unverified',
    permissionStatus: 'pending_clearance',
    rightsNote:
      'Licence terms could not be automatically verified. Confirm suitability for educational reference use.',
  };
}

function buildFallbackSearchQueries(query: string, fallbackName?: string): string[] {
  const candidates: string[] = [];
  const seen = new Set<string>([query.trim().toLowerCase()]);
  const pushUnique = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      candidates.push(clean);
    }
  };

  const words = query
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2 && !QUERY_STOP_WORDS.has(w.toLowerCase()));

  if (words.length >= 3) pushUnique(words.slice(0, 3).join(' '));
  if (words.length >= 2) pushUnique(words.slice(0, 2).join(' '));
  if (fallbackName) pushUnique(fallbackName);

  return candidates;
}

function isSupportedImageMime(mime: string): boolean {
  const lower = mime.toLowerCase();
  return (
    lower === 'image/jpeg' ||
    lower === 'image/jpg' ||
    lower === 'image/png' ||
    lower === 'image/webp'
  );
}

async function searchWikimediaCommons(
  query: string,
  limit: number
): Promise<Array<Omit<CachedImageCandidateEntry, 'expiresAt'>>> {
  const url = new URL('https://commons.wikimedia.org/w/api.php');
  url.searchParams.set('action', 'query');
  url.searchParams.set('generator', 'search');
  url.searchParams.set('gsrnamespace', '6');
  url.searchParams.set('gsrsearch', `${query} filetype:bitmap`);
  url.searchParams.set('gsrlimit', String(Math.min(Math.max(limit, 4), 16)));
  url.searchParams.set('prop', 'imageinfo');
  url.searchParams.set('iiprop', 'url|extmetadata|mime|size');
  url.searchParams.set('iiurlwidth', '1000');
  url.searchParams.set('format', 'json');

  const res = await fetch(url.toString(), {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Wikimedia Commons returned status ${res.status}`);
  }

  const data: any = await res.json();
  const pagesObj = data?.query?.pages;
  if (!pagesObj || typeof pagesObj !== 'object') return [];

  const pages = Object.values(pagesObj)
    .filter((p: any) => p && Array.isArray(p.imageinfo) && p.imageinfo.length > 0)
    .sort((a: any, b: any) => Number(a.index || 999) - Number(b.index || 999));

  const results: Array<Omit<CachedImageCandidateEntry, 'expiresAt'>> = [];

  for (const page of pages as any[]) {
    const info = page.imageinfo[0];
    const mime = String(info?.mime || '').toLowerCase();
    const originalUrl = sanitizeSafeHttpsUrl(info?.url);
    const thumbUrl = sanitizeSafeHttpsUrl(info?.thumburl);
    const sourceUrl = sanitizeSafeHttpsUrl(info?.descriptionurl) || originalUrl;
    if (!sourceUrl) continue;

    // Require raster image or a Wikimedia JPEG/PNG thumbnail for large/TIFF files
    const previewUrl = thumbUrl || (isSupportedImageMime(mime) ? originalUrl : undefined);
    if (!previewUrl) continue;

    const sizeBytes = Number(info?.size || 0);
    // Prefer Wikimedia's scaled JPEG/PNG thumbnail when original is > 4MB or non-standard raster (e.g. TIFF)
    const primaryDownload =
      thumbUrl && (sizeBytes > 4 * 1024 * 1024 || !isSupportedImageMime(mime))
        ? thumbUrl
        : originalUrl && isSupportedImageMime(mime)
        ? originalUrl
        : thumbUrl;
    const fallbackDownload =
      primaryDownload === originalUrl && thumbUrl
        ? thumbUrl
        : primaryDownload === thumbUrl && originalUrl && isSupportedImageMime(mime)
        ? originalUrl
        : undefined;

    if (!primaryDownload) continue;

    const meta = info?.extmetadata || {};
    const rawTitle =
      stripHtmlToPlainText(meta.ObjectName?.value, 140) ||
      stripHtmlToPlainText(String(page.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '), 140) ||
      'Wikimedia Commons Image';

    const creator =
      stripHtmlToPlainText(meta.Artist?.value, 140) ||
      stripHtmlToPlainText(meta.Credit?.value, 140) ||
      '';

    const rawLicence =
      stripHtmlToPlainText(meta.LicenseShortName?.value, 100) ||
      stripHtmlToPlainText(meta.UsageTerms?.value, 100) ||
      '';
    const isNonFree =
      String(meta.NonFree?.value || '').toLowerCase() === 'true' ||
      (String(meta.Copyrighted?.value || '').toLowerCase() === 'true' && !rawLicence);
    const licenceUrl = sanitizeSafeHttpsUrl(meta.LicenseUrl?.value);

    const classified = classifyLicence(rawLicence, isNonFree);
    const sourceWebsite = extractSourceWebsite(sourceUrl) || 'commons.wikimedia.org';
    const candidateId = `wc-${crypto.randomBytes(6).toString('hex')}`;

    results.push({
      candidate: {
        id: candidateId,
        title: rawTitle,
        previewUrl,
        sourceUrl,
        sourceWebsite,
        creator,
        usageStatus: classified.usageStatus,
        licence: classified.licenceLabel,
        licenceUrl,
        attributionText: buildHonestAttributionText(creator, classified.licenceLabel, sourceWebsite),
        rightsStatus: classified.rightsStatus,
        rightsNote: classified.rightsNote,
        mimeType: isSupportedImageMime(mime) ? mime : 'image/jpeg',
        width: typeof info?.width === 'number' ? info.width : undefined,
        height: typeof info?.height === 'number' ? info.height : undefined,
        provider: 'wikimedia_commons',
      },
      downloadUrl: primaryDownload,
      fallbackDownloadUrl: fallbackDownload,
      permissionStatus: classified.permissionStatus,
    });

    if (results.length >= limit) break;
  }

  return results;
}

async function searchOpenverse(
  query: string,
  limit: number
): Promise<Array<Omit<CachedImageCandidateEntry, 'expiresAt'>>> {
  const url = new URL('https://api.openverse.org/v1/images/');
  url.searchParams.set('q', query);
  url.searchParams.set('page_size', String(Math.min(Math.max(limit, 4), 12)));

  const res = await fetch(url.toString(), {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`Openverse returned status ${res.status}`);
  }

  const data: any = await res.json();
  const items = Array.isArray(data?.results) ? data.results : [];
  const results: Array<Omit<CachedImageCandidateEntry, 'expiresAt'>> = [];

  for (const item of items) {
    const imageUrl = sanitizeSafeHttpsUrl(item?.url);
    const thumbUrl = sanitizeSafeHttpsUrl(item?.thumbnail);
    const sourceUrl = sanitizeSafeHttpsUrl(item?.foreign_landing_url) || imageUrl;
    const previewUrl = thumbUrl || imageUrl;
    if (!previewUrl || !sourceUrl) continue;

    // Require HTTPS for download safety
    const primaryDownload = imageUrl?.startsWith('https://')
      ? imageUrl
      : thumbUrl?.startsWith('https://')
      ? thumbUrl
      : undefined;
    const fallbackDownload =
      primaryDownload === imageUrl && thumbUrl?.startsWith('https://') ? thumbUrl : undefined;
    if (!primaryDownload) continue;

    const rawLicenseCode = stripHtmlToPlainText(item?.license, 40);
    const licenseVersion = stripHtmlToPlainText(item?.license_version, 20);
    const licenceString = rawLicenseCode
      ? rawLicenseCode.toLowerCase() === 'pdm'
        ? 'Public Domain Mark'
        : rawLicenseCode.toLowerCase() === 'cc0'
        ? 'CC0 1.0'
        : `CC ${rawLicenseCode.toUpperCase()}${licenseVersion ? ` ${licenseVersion}` : ''}`
      : '';
    const classified = classifyLicence(licenceString, false);
    const creator = stripHtmlToPlainText(item?.creator, 140) || '';
    const sourceWebsite =
      stripHtmlToPlainText(item?.source, 80) || extractSourceWebsite(sourceUrl);
    const candidateId = `ov-${crypto.randomBytes(6).toString('hex')}`;

    results.push({
      candidate: {
        id: candidateId,
        title: stripHtmlToPlainText(item?.title, 140) || 'Representative Image',
        previewUrl,
        sourceUrl,
        sourceWebsite,
        creator,
        usageStatus: classified.usageStatus,
        licence: classified.licenceLabel,
        licenceUrl: sanitizeSafeHttpsUrl(item?.license_url),
        attributionText: buildHonestAttributionText(creator, classified.licenceLabel, sourceWebsite),
        rightsStatus: classified.rightsStatus,
        rightsNote: classified.rightsNote,
        mimeType: 'image/jpeg',
        width: typeof item?.width === 'number' ? item.width : undefined,
        height: typeof item?.height === 'number' ? item.height : undefined,
        provider: 'openverse',
      },
      downloadUrl: primaryDownload,
      fallbackDownloadUrl: fallbackDownload,
      permissionStatus: classified.permissionStatus,
    });

    if (results.length >= limit) break;
  }

  return results;
}

export async function searchRepresentativeImages(params: {
  query: string;
  fallbackName?: string;
  limit?: number;
}): Promise<{
  query: string;
  effectiveQuery: string;
  usedFallbackQuery: boolean;
  candidates: ArtopediaImageSearchCandidate[];
  warnings: string[];
}> {
  const cleanQuery = params.query.trim();
  const limit = Math.min(Math.max(params.limit || 12, 1), 16);
  const warnings: string[] = [];

  if (!cleanQuery) {
    return {
      query: '',
      effectiveQuery: '',
      usedFallbackQuery: false,
      candidates: [],
      warnings: ['Enter a search term to look up representative images.'],
    };
  }

  const entries: Array<Omit<CachedImageCandidateEntry, 'expiresAt'>> = [];
  const seenSources = new Set<string>();
  const appendUnique = (items: Array<Omit<CachedImageCandidateEntry, 'expiresAt'>>) => {
    for (const item of items) {
      if (entries.length >= limit) break;
      if (!seenSources.has(item.candidate.sourceUrl)) {
        entries.push(item);
        seenSources.add(item.candidate.sourceUrl);
      }
    }
  };

  let effectiveQuery = cleanQuery;
  let usedFallbackQuery = false;

  try {
    appendUnique(await searchWikimediaCommons(cleanQuery, limit));
  } catch (err: any) {
    warnings.push(`Wikimedia Commons search unavailable: ${err?.message || 'network error'}`);
  }

  // If the full visual brief / search query was too specific, try progressively broader terms
  const fallbackQueries = buildFallbackSearchQueries(cleanQuery, params.fallbackName);
  if (entries.length < 4) {
    for (const fallback of fallbackQueries) {
      if (entries.length >= 6) break;
      try {
        const retryEntries = await searchWikimediaCommons(fallback, limit - entries.length);
        if (retryEntries.length > 0) {
          if (entries.length === 0) {
            effectiveQuery = fallback;
            usedFallbackQuery = true;
          }
          appendUnique(retryEntries);
        }
      } catch {
        // Ignore secondary retry failure
      }
    }
  }

  // Supplement with Openverse when Wikimedia Commons returned fewer than 4 candidates
  if (entries.length < 4) {
    const ovQuery =
      entries.length === 0 && fallbackQueries.length > 0
        ? fallbackQueries[fallbackQueries.length - 1]
        : effectiveQuery;
    try {
      const ovEntries = await searchOpenverse(ovQuery, limit - entries.length);
      if (ovEntries.length > 0) {
        if (entries.length === 0 && ovQuery !== cleanQuery) {
          effectiveQuery = ovQuery;
          usedFallbackQuery = true;
        }
        appendUnique(ovEntries);
      }
    } catch {
      // Openverse is an optional secondary source
    }
  }

  for (const entry of entries) {
    storeCandidateInCache(entry);
  }

  return {
    query: cleanQuery,
    effectiveQuery,
    usedFallbackQuery,
    candidates: entries.map((e) => e.candidate),
    warnings,
  };
}

// =========================================================================
// SAFE OUTBOUND IMAGE DOWNLOAD & RASTER VALIDATION
// =========================================================================

function isPrivateOrReservedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true; // link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a >= 224) return true; // multicast / reserved
  return false;
}

function isPrivateOrReservedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  if (net.isIPv4(normalized)) {
    return isPrivateOrReservedIpv4(normalized);
  }
  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7);
      if (net.isIPv4(mapped)) return isPrivateOrReservedIpv4(mapped);
    }
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA
    if (
      normalized.startsWith('fe8') ||
      normalized.startsWith('fe9') ||
      normalized.startsWith('fea') ||
      normalized.startsWith('feb')
    ) {
      return true; // link-local
    }
    return false;
  }
  return true;
}

async function assertSafePublicHttpsUrl(
  rawUrl: string,
  provider: 'wikimedia_commons' | 'openverse'
): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS image sources are permitted.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    net.isIP(hostname) !== 0
  ) {
    throw new Error('Image source host is not permitted.');
  }

  if (provider === 'wikimedia_commons') {
    const allowedWiki =
      hostname === 'upload.wikimedia.org' ||
      hostname === 'commons.wikimedia.org' ||
      hostname.endsWith('.wikimedia.org');
    if (!allowedWiki) {
      throw new Error('Wikimedia image URL resolved outside permitted Wikimedia hosts.');
    }
  }

  const resolved = await dns.lookup(hostname, { all: true });
  if (!resolved || resolved.length === 0) {
    throw new Error('Unable to resolve image source host.');
  }
  for (const record of resolved) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error('Image source resolved to a non-public network address.');
    }
  }

  return parsed;
}

function detectRasterMimeFromMagicBytes(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return 'image/webp';
  }
  return null;
}

async function fetchSingleValidatedImage(
  initialUrl: string,
  provider: 'wikimedia_commons' | 'openverse',
  maxBytes: number,
  validateRasterMagicBytes: (buffer: Buffer, mimeType: string) => boolean
): Promise<{ buffer: Buffer; mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' }> {
  let currentUrl = initialUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertSafePublicHttpsUrl(currentUrl, provider);
    const res = await fetch(safeUrl.toString(), {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'image/jpeg,image/png,image/webp,image/*;q=0.8',
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error('Image source exceeded allowed redirects.');
      }
      currentUrl = new URL(location, safeUrl).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`Image source responded with HTTP ${res.status}.`);
    }

    const contentLengthHeader = res.headers.get('content-length');
    if (contentLengthHeader) {
      const declaredLen = Number(contentLengthHeader);
      if (Number.isFinite(declaredLen) && declaredLen > maxBytes) {
        throw new Error('Selected image exceeds the 5 MB storage limit.');
      }
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;

    if (res.body) {
      const reader = res.body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            totalBytes += value.byteLength;
            if (totalBytes > maxBytes) {
              await reader.cancel().catch(() => {});
              throw new Error('Selected image exceeds the 5 MB storage limit.');
            }
            chunks.push(Buffer.from(value));
          }
        }
      } finally {
        reader.releaseLock();
      }
    } else {
      const ab = await res.arrayBuffer();
      if (ab.byteLength > maxBytes) {
        throw new Error('Selected image exceeds the 5 MB storage limit.');
      }
      chunks.push(Buffer.from(ab));
      totalBytes = ab.byteLength;
    }

    if (totalBytes === 0) {
      throw new Error('Downloaded image was empty.');
    }

    const buffer = Buffer.concat(chunks);
    const detectedMime = detectRasterMimeFromMagicBytes(buffer);
    if (!detectedMime || !validateRasterMagicBytes(buffer, detectedMime)) {
      throw new Error('Downloaded file is not a valid JPEG, PNG, or WebP raster image.');
    }

    const ext = detectedMime === 'image/png' ? 'png' : detectedMime === 'image/webp' ? 'webp' : 'jpg';
    return { buffer, mimeType: detectedMime, ext };
  }

  throw new Error('Unable to download selected image.');
}

export async function downloadAndValidateCandidateImage(params: {
  entry: CachedImageCandidateEntry;
  maxBytes: number;
  validateRasterMagicBytes: (buffer: Buffer, mimeType: string) => boolean;
}): Promise<{ buffer: Buffer; mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; ext: 'jpg' | 'png' | 'webp' }> {
  const { entry, maxBytes, validateRasterMagicBytes } = params;
  try {
    return await fetchSingleValidatedImage(
      entry.downloadUrl,
      entry.candidate.provider,
      maxBytes,
      validateRasterMagicBytes
    );
  } catch (primaryErr) {
    if (entry.fallbackDownloadUrl && entry.fallbackDownloadUrl !== entry.downloadUrl) {
      return await fetchSingleValidatedImage(
        entry.fallbackDownloadUrl,
        entry.candidate.provider,
        maxBytes,
        validateRasterMagicBytes
      );
    }
    throw primaryErr;
  }
}
