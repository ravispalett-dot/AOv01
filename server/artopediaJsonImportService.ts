/**
 * Server-side Country-wise JSON Data Import validation, preview, execution,
 * and import history engine for Artopedia Art Forms Manager.
 *
 * Enforces:
 * - Canonical matching against existing 195-country master & ArtistOcean's 14 Art Disciplines
 * - Exact discipline name matching (no silent remapping)
 * - Duplicate detection across canonical names, alternative names, slugs, and batch items
 * - Safe draft-only creation (never auto-publishes; never silently overwrites published entries)
 * - Traceable batch history persisted in the CMS store
 */
import crypto from 'crypto';
import type { CreativeCategory } from '../src/types.ts';
import { AO_ART_DISCIPLINES } from '../src/data/aoArtDisciplines.ts';
import { ARTOPEDIA_COUNTRIES, type ArtopediaCountryRecord } from '../src/data/artopediaCountries.ts';
import { SEEDED_AO_ARTIST_PROFILES } from '../src/data/artopediaArtistDirectory.ts';
import type {
  ArtopediaArtFormGalleryImage,
  ArtopediaArtFormRecord,
  ArtopediaArtFormReference,
  ArtopediaBodyContent,
  ArtopediaContentType,
  ArtopediaJsonImportBatch,
  ArtopediaJsonImportDuplicateAction,
  ArtopediaJsonImportDuplicateMatch,
  ArtopediaJsonImportIssue,
  ArtopediaJsonImportPreviewRecord,
  ArtopediaJsonImportPreviewReport,
  ArtopediaJsonImportRecordOutcome,
  CmsContributor,
} from '../src/types/artopediaCmsTypes.ts';

const VALID_AO_DISCIPLINE_NAMES = AO_ART_DISCIPLINES.map((d) => d.name);
const AO_DISCIPLINE_BY_EXACT_NAME = new Map(
  AO_ART_DISCIPLINES.map((d) => [d.name, d] as const)
);

const MAX_JSON_BYTES = 2 * 1024 * 1024; // 2 MB max upload
const MAX_ART_FORMS_PER_FILE = 250;

function normalizeKey(raw: string): string {
  return raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function hasDangerousKeys(obj: unknown, depth = 0): boolean {
  if (!obj || typeof obj !== 'object' || depth > 12) return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => hasDangerousKeys(item, depth + 1));
  }
  for (const key of Object.keys(obj as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return true;
    }
    if (hasDangerousKeys((obj as Record<string, unknown>)[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

function resolveCountryByName(rawName: unknown): ArtopediaCountryRecord | null {
  if (typeof rawName !== 'string') return null;
  const q = rawName.trim().toLowerCase();
  if (!q) return null;
  const exact = ARTOPEDIA_COUNTRIES.find(
    (c) =>
      c.commonName.toLowerCase() === q ||
      c.officialName.toLowerCase() === q ||
      c.id.toLowerCase() === q ||
      c.slug === q
  );
  if (exact) return exact;

  const normQ = normalizeKey(rawName);
  if (!normQ) return null;
  const normMatches = ARTOPEDIA_COUNTRIES.filter(
    (c) =>
      normalizeKey(c.commonName) === normQ ||
      normalizeKey(c.officialName) === normQ ||
      normalizeKey(c.slug) === normQ
  );
  return normMatches.length === 1 ? normMatches[0] : null;
}

function resolveCountryByIso(rawIso: unknown): ArtopediaCountryRecord | null {
  if (typeof rawIso !== 'string') return null;
  const q = rawIso.trim().toLowerCase();
  if (!q) return null;
  return (
    ARTOPEDIA_COUNTRIES.find(
      (c) =>
        c.iso2.toLowerCase() === q ||
        c.iso3.toLowerCase() === q ||
        c.id.toLowerCase() === q
    ) || null
  );
}

function resolveCountryFlexible(raw: unknown): ArtopediaCountryRecord | null {
  return resolveCountryByName(raw) || resolveCountryByIso(raw);
}

function firstNonEmptyString(...candidates: unknown[]): string {
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim()) {
      return val.trim();
    }
  }
  return '';
}

function extractRichText(
  raw: unknown,
  sanitizeText: (v: unknown, max: number) => string,
  maxLen: number
): string {
  if (typeof raw === 'string') {
    return sanitizeText(raw, maxLen);
  }
  if (Array.isArray(raw)) {
    const joined = raw
      .map((item) => extractRichText(item, sanitizeText, maxLen))
      .filter(Boolean)
      .join(' ');
    return sanitizeText(joined, maxLen);
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const candidate = obj.summary ?? obj.text ?? obj.description ?? obj.content;
    if (typeof candidate === 'string' || Array.isArray(candidate)) {
      return extractRichText(candidate, sanitizeText, maxLen);
    }
  }
  return '';
}

function isLikelyImageSearchQueryOrBrief(trimmed: string): boolean {
  if (!trimmed) return false;
  if (/^(javascript|data|vbscript|file|ftp|blob):/i.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed) || /^https?:/i.test(trimmed)) return false;
  if (/^(plate:|\/api\/|\/src\/|\/)/i.test(trimmed)) return false;
  // Plain descriptive text / keywords (e.g. "Madhubani painting folk art Bihar") without URL structure
  return /\s/.test(trimmed) || !/[./\\:]/.test(trimmed);
}

interface InspectedImageResult {
  imageStatus: 'valid' | 'empty' | 'search_query' | 'invalid';
  url: string;
  altText: string;
  caption?: string;
  searchQuery?: string;
  visualBrief?: string;
}

function inspectImageEntry(
  rawEntry: unknown,
  sanitizeHttpUrl: (val: unknown) => string | undefined,
  sanitizeText: (v: unknown, max: number) => string
): InspectedImageResult {
  if (rawEntry === undefined || rawEntry === null) {
    return { imageStatus: 'empty', url: '', altText: '' };
  }

  if (typeof rawEntry === 'string') {
    const trimmed = rawEntry.trim();
    const imgCheck = validateSafeImageUrl(trimmed, sanitizeHttpUrl);
    if (imgCheck.empty) {
      return { imageStatus: 'empty', url: '', altText: '' };
    }
    if (imgCheck.valid) {
      return { imageStatus: 'valid', url: imgCheck.normalized, altText: '' };
    }
    if (isLikelyImageSearchQueryOrBrief(trimmed)) {
      return {
        imageStatus: 'search_query',
        url: '',
        altText: '',
        searchQuery: sanitizeText(trimmed, 400),
      };
    }
    return { imageStatus: 'invalid', url: '', altText: '' };
  }

  if (typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
    return { imageStatus: 'invalid', url: '', altText: '' };
  }

  const obj = rawEntry as Record<string, unknown>;
  const rawUrl = obj.url ?? obj.src ?? obj.image_url;
  const altText = sanitizeText(obj.alt_text ?? obj.altText, 240);
  const caption = sanitizeText(obj.caption, 300) || undefined;
  const searchQuery =
    sanitizeText(
      obj.search_query ?? obj.image_search_query ?? obj.searchQuery ?? obj.query ?? obj.prompt,
      400
    ) || undefined;
  const visualBrief =
    sanitizeText(obj.visual_brief ?? obj.visualBrief ?? obj.brief, 600) || undefined;

  const imgCheck = validateSafeImageUrl(rawUrl, sanitizeHttpUrl);
  if (imgCheck.valid && !imgCheck.empty) {
    return {
      imageStatus: 'valid',
      url: imgCheck.normalized,
      altText,
      caption,
      searchQuery,
      visualBrief,
    };
  }

  if (imgCheck.empty) {
    if (searchQuery || visualBrief) {
      return {
        imageStatus: 'search_query',
        url: '',
        altText,
        caption,
        searchQuery,
        visualBrief,
      };
    }
    return { imageStatus: 'empty', url: '', altText, caption };
  }

  if (typeof rawUrl === 'string' && isLikelyImageSearchQueryOrBrief(rawUrl.trim())) {
    return {
      imageStatus: 'search_query',
      url: '',
      altText,
      caption,
      searchQuery: searchQuery || sanitizeText(rawUrl.trim(), 400),
      visualBrief,
    };
  }

  return {
    imageStatus: 'invalid',
    url: '',
    altText,
    caption,
    searchQuery,
    visualBrief,
  };
}

function validateSafeImageUrl(
  raw: unknown,
  sanitizeHttpUrl: (val: unknown) => string | undefined
): { valid: boolean; empty: boolean; normalized: string } {
  if (raw === undefined || raw === null) {
    return { valid: true, empty: true, normalized: '' };
  }
  if (typeof raw !== 'string') {
    return { valid: false, empty: false, normalized: '' };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, empty: true, normalized: '' };
  }
  if (trimmed.length > 500) {
    return { valid: false, empty: false, normalized: '' };
  }
  if (
    /^\/api\/artopedia\/media\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(trimmed) ||
    /^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(trimmed)
  ) {
    return { valid: true, empty: false, normalized: trimmed };
  }
  if (/^plate:[a-z0-9-]+$/i.test(trimmed)) {
    return { valid: true, empty: false, normalized: trimmed.toLowerCase() };
  }
  const safeHttp = sanitizeHttpUrl(trimmed);
  if (safeHttp) {
    return { valid: true, empty: false, normalized: safeHttp };
  }
  return { valid: false, empty: false, normalized: '' };
}

function buildShortDescription(fullDescription: string, sanitizeText: (v: unknown, max: number) => string): string {
  const clean = sanitizeText(fullDescription, 4500);
  if (clean.length <= 280) return clean;
  const firstSentenceEnd = clean.search(/[.!?](\s|$)/);
  if (firstSentenceEnd >= 40 && firstSentenceEnd <= 280) {
    return clean.slice(0, firstSentenceEnd + 1).trim();
  }
  const clipped = clean.slice(0, 277).replace(/\s+\S*$/, '').trim();
  return `${clipped}…`;
}

function findDuplicateMatch(
  artFormName: string,
  alternativeNames: string[],
  existingCatalog: Record<string, ArtopediaArtFormRecord>,
  seenInBatch: Array<{ index: number; name: string; altNames: string[] }>,
  toSlug: (text: string) => string
): ArtopediaJsonImportDuplicateMatch | null {
  const incomingNameKey = normalizeKey(artFormName);
  const incomingSlug = toSlug(artFormName);
  const incomingAltKeys = alternativeNames.map((a) => ({ raw: a, key: normalizeKey(a) })).filter((x) => Boolean(x.key));

  const existingItems = Object.values(existingCatalog || {});

  for (const existing of existingItems) {
    const existingNameKey = normalizeKey(existing.name);
    if (incomingNameKey && existingNameKey === incomingNameKey) {
      return {
        existingId: existing.id,
        existingSlug: existing.slug,
        existingName: existing.name,
        existingStatus: existing.publicationStatus,
        matchReason: 'exact_name',
        matchedTerm: existing.name,
      };
    }

    if (incomingSlug && existing.slug.toLowerCase() === incomingSlug.toLowerCase()) {
      return {
        existingId: existing.id,
        existingSlug: existing.slug,
        existingName: existing.name,
        existingStatus: existing.publicationStatus,
        matchReason: 'slug',
        matchedTerm: existing.slug,
      };
    }

    const existingAltKeys = (existing.alternativeNames || []).map((a) => ({
      raw: a,
      key: normalizeKey(a),
    }));

    for (const exAlt of existingAltKeys) {
      if (incomingNameKey && exAlt.key === incomingNameKey) {
        return {
          existingId: existing.id,
          existingSlug: existing.slug,
          existingName: existing.name,
          existingStatus: existing.publicationStatus,
          matchReason: 'alternative_name',
          matchedTerm: exAlt.raw,
        };
      }
    }

    for (const inAlt of incomingAltKeys) {
      if (inAlt.key === existingNameKey) {
        return {
          existingId: existing.id,
          existingSlug: existing.slug,
          existingName: existing.name,
          existingStatus: existing.publicationStatus,
          matchReason: 'alternative_name',
          matchedTerm: inAlt.raw,
        };
      }
      const altMatch = existingAltKeys.find((exAlt) => exAlt.key === inAlt.key);
      if (altMatch) {
        return {
          existingId: existing.id,
          existingSlug: existing.slug,
          existingName: existing.name,
          existingStatus: existing.publicationStatus,
          matchReason: 'alternative_name',
          matchedTerm: altMatch.raw,
        };
      }
    }
  }

  for (const prev of seenInBatch) {
    const prevKey = normalizeKey(prev.name);
    if (incomingNameKey && prevKey === incomingNameKey) {
      return {
        existingId: `batch-row-${prev.index}`,
        existingSlug: '',
        existingName: `${prev.name} (duplicate row #${prev.index + 1} in file)`,
        existingStatus: 'draft',
        matchReason: 'batch_duplicate',
        matchedTerm: prev.name,
      };
    }
    for (const inAlt of incomingAltKeys) {
      if (inAlt.key === prevKey || prev.altNames.some((pa) => normalizeKey(pa) === inAlt.key)) {
        return {
          existingId: `batch-row-${prev.index}`,
          existingSlug: '',
          existingName: `${prev.name} (duplicate row #${prev.index + 1} in file)`,
          existingStatus: 'draft',
          matchReason: 'batch_duplicate',
          matchedTerm: inAlt.raw,
        };
      }
    }
  }

  return null;
}

export interface ValidateJsonImportDeps {
  rawJson?: string;
  payload?: unknown;
  existingCatalog: Record<string, ArtopediaArtFormRecord>;
  validArtistIds?: ReadonlySet<string>;
  sanitizeText: (value: unknown, maxLen: number) => string;
  sanitizeStringArray: (value: unknown, maxItems?: number, maxItemLen?: number) => string[];
  sanitizeHttpUrl: (value: unknown) => string | undefined;
  toSlug: (text: string) => string;
}

const DEFAULT_VALID_ARTIST_IDS: ReadonlySet<string> = new Set(
  SEEDED_AO_ARTIST_PROFILES.map((a) => a.id)
);

export function validateAndPreviewCountryJsonImport(
  deps: ValidateJsonImportDeps
): ArtopediaJsonImportPreviewReport {
  const {
    rawJson,
    payload,
    existingCatalog,
    validArtistIds = DEFAULT_VALID_ARTIST_IDS,
    sanitizeText,
    sanitizeStringArray,
    sanitizeHttpUrl,
    toSlug,
  } = deps;

  const emptyReport = (
    topLevelIssues: ArtopediaJsonImportIssue[],
    validJson = false
  ): ArtopediaJsonImportPreviewReport => ({
    validJson,
    schemaVersion: '',
    country: { matchedId: null, name: '', isoCode: '' },
    dataset: { title: '', description: '', language: '', preparedDate: '' },
    summary: {
      totalArtForms: 0,
      newRecords: 0,
      validNewRecords: 0,
      possibleDuplicates: 0,
      invalidRecords: 0,
      missingImages: 0,
      missingDescriptions: 0,
      invalidDisciplinesCount: 0,
      invalidCountriesCount: 0,
      disciplineCounts: [],
    },
    topLevelIssues,
    records: [],
    canConfirmImport: false,
  });

  let parsed: any = payload;
  if (typeof rawJson === 'string') {
    if (Buffer.byteLength(rawJson, 'utf8') > MAX_JSON_BYTES) {
      return emptyReport([
        {
          artFormName: 'Dataset File',
          index: -1,
          field: 'file',
          severity: 'error',
          message: 'JSON file exceeds the 2 MB maximum upload limit.',
        },
      ]);
    }
    if (!rawJson.trim()) {
      return emptyReport([
        {
          artFormName: 'Dataset File',
          index: -1,
          field: 'file',
          severity: 'error',
          message: 'The uploaded JSON file is empty.',
        },
      ]);
    }
    try {
      parsed = JSON.parse(rawJson);
    } catch (err: any) {
      return emptyReport([
        {
          artFormName: 'Dataset File',
          index: -1,
          field: 'json_syntax',
          severity: 'error',
          message: `Invalid JSON syntax: ${err?.message || 'Unable to parse JSON.'}`,
        },
      ]);
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return emptyReport(
      [
        {
          artFormName: 'Dataset Root',
          index: -1,
          field: 'root',
          severity: 'error',
          message: 'JSON root must be an object matching the Country-wise Artopedia schema.',
        },
      ],
      true
    );
  }

  if (hasDangerousKeys(parsed)) {
    return emptyReport(
      [
        {
          artFormName: 'Dataset Root',
          index: -1,
          field: 'root',
          severity: 'error',
          message: 'Disallowed reserved object property detected in JSON payload.',
        },
      ],
      true
    );
  }

  const topLevelIssues: ArtopediaJsonImportIssue[] = [];

  // 1. Schema version check
  const schemaVersion = typeof parsed.schema_version === 'string' ? parsed.schema_version.trim() : '';
  if (!schemaVersion) {
    topLevelIssues.push({
      artFormName: 'Dataset Root',
      index: -1,
      field: 'schema_version',
      severity: 'error',
      message: 'Missing required "schema_version" field (expected "1.0").',
    });
  } else if (schemaVersion !== '1.0') {
    topLevelIssues.push({
      artFormName: 'Dataset Root',
      index: -1,
      field: 'schema_version',
      severity: 'error',
      message: `Unsupported schema_version "${schemaVersion}". Supported version is "1.0".`,
    });
  }

  // Locate records array upfront (used both for step 4 validation and unambiguous fallback if dataset country is omitted)
  const rawArtForms =
    parsed.art_forms !== undefined
      ? parsed.art_forms
      : Array.isArray(parsed.creative_fields)
      ? parsed.creative_fields
      : Array.isArray(parsed.records)
      ? parsed.records
      : parsed.art_forms;

  // 2. Country validation against existing 195-country master
  // Supports:
  //   - Structured object: country: { name, iso_code } (or country_name/common_name + iso2/iso3/code/country_code)
  //   - Plain string: country: "India" (or "IN")
  //   - Nested dataset.country (string or object) or flat top-level country_name / country_iso_code
  //   - Unambiguous single primary_country across records if dataset-level country is omitted
  const datasetObj =
    parsed.dataset && typeof parsed.dataset === 'object' && !Array.isArray(parsed.dataset)
      ? (parsed.dataset as Record<string, unknown>)
      : null;

  const rawCountrySource =
    parsed.country !== undefined && parsed.country !== null
      ? parsed.country
      : datasetObj?.country !== undefined && datasetObj?.country !== null
      ? datasetObj.country
      : undefined;

  const flatCountryName = firstNonEmptyString(
    parsed.country_name,
    parsed.countryName,
    datasetObj?.country_name,
    datasetObj?.countryName
  );
  const flatCountryIso = firstNonEmptyString(
    parsed.country_iso_code,
    parsed.countryIsoCode,
    parsed.country_code,
    parsed.countryCode,
    parsed.iso_code,
    datasetObj?.country_iso_code,
    datasetObj?.countryIsoCode,
    datasetObj?.country_code,
    datasetObj?.countryCode,
    datasetObj?.iso_code
  );

  let rawCountryName = '';
  let rawCountryIso = '';
  let matchedCountry: ArtopediaCountryRecord | null = null;
  let explicitCountryProvided = false;

  if (typeof rawCountrySource === 'string') {
    const trimmedCountry = rawCountrySource.trim();
    if (trimmedCountry) {
      explicitCountryProvided = true;
      const resolvedStringCountry = resolveCountryFlexible(trimmedCountry);
      const resolvedFlatIso = flatCountryIso ? resolveCountryByIso(flatCountryIso) : null;

      if (!resolvedStringCountry) {
        rawCountryName = trimmedCountry;
        rawCountryIso = flatCountryIso;
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country',
          severity: 'error',
          message: `Unrecognised country "${trimmedCountry}". Country must match an existing ArtistOcean Country master record.`,
        });
      } else if (flatCountryIso && !resolvedFlatIso) {
        rawCountryName = resolvedStringCountry.commonName;
        rawCountryIso = flatCountryIso;
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country.iso_code',
          severity: 'error',
          message: `Unrecognised country ISO code "${flatCountryIso}".`,
        });
      } else if (resolvedFlatIso && resolvedFlatIso.id !== resolvedStringCountry.id) {
        rawCountryName = resolvedStringCountry.commonName;
        rawCountryIso = flatCountryIso;
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country',
          severity: 'error',
          message: `Country mismatch: "${trimmedCountry}" (${resolvedStringCountry.iso2}) does not match ISO code "${flatCountryIso}" (${resolvedFlatIso.commonName}).`,
        });
      } else {
        matchedCountry = resolvedStringCountry;
        rawCountryName = resolvedStringCountry.commonName;
        rawCountryIso = resolvedStringCountry.iso2;
      }
    }
  } else if (
    rawCountrySource &&
    typeof rawCountrySource === 'object' &&
    !Array.isArray(rawCountrySource)
  ) {
    const cObj = rawCountrySource as Record<string, unknown>;
    rawCountryName = firstNonEmptyString(
      cObj.name,
      cObj.common_name,
      cObj.commonName,
      cObj.country_name,
      cObj.countryName,
      cObj.official_name,
      cObj.officialName,
      flatCountryName
    );
    rawCountryIso = firstNonEmptyString(
      cObj.iso_code,
      cObj.isoCode,
      cObj.iso2,
      cObj.iso3,
      cObj.code,
      cObj.country_code,
      cObj.countryCode,
      cObj.id,
      flatCountryIso
    );

    if (rawCountryName || rawCountryIso) {
      explicitCountryProvided = true;
      const byName = rawCountryName ? resolveCountryFlexible(rawCountryName) : null;
      const byIso = rawCountryIso ? resolveCountryByIso(rawCountryIso) : null;

      if (rawCountryName && !byName) {
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country.name',
          severity: 'error',
          message: `Unrecognised country name "${rawCountryName}". Country must match an existing ArtistOcean Country master record.`,
        });
      }
      if (rawCountryIso && !byIso) {
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country.iso_code',
          severity: 'error',
          message: `Unrecognised country ISO code "${rawCountryIso}".`,
        });
      }

      if (byName && byIso) {
        if (byName.id !== byIso.id) {
          topLevelIssues.push({
            artFormName: 'Dataset Country',
            index: -1,
            field: 'country',
            severity: 'error',
            message: `Country mismatch: "${rawCountryName}" (${byName.iso2}) does not match ISO code "${rawCountryIso}" (${byIso.commonName}).`,
          });
        } else {
          matchedCountry = byName;
          rawCountryName = byName.commonName;
          rawCountryIso = byName.iso2;
        }
      } else if (byName && !rawCountryIso) {
        matchedCountry = byName;
        rawCountryName = byName.commonName;
        rawCountryIso = byName.iso2;
      } else if (byIso && !rawCountryName) {
        matchedCountry = byIso;
        rawCountryName = byIso.commonName;
        rawCountryIso = byIso.iso2;
      }
    }
  } else if (rawCountrySource !== undefined) {
    explicitCountryProvided = true;
    topLevelIssues.push({
      artFormName: 'Dataset Country',
      index: -1,
      field: 'country',
      severity: 'error',
      message:
        'Invalid "country" field. Expected a country object ({ name, iso_code }) or a valid country name / ISO code string.',
    });
  } else if (flatCountryName || flatCountryIso) {
    explicitCountryProvided = true;
    rawCountryName = flatCountryName;
    rawCountryIso = flatCountryIso;
    const byName = rawCountryName ? resolveCountryFlexible(rawCountryName) : null;
    const byIso = rawCountryIso ? resolveCountryByIso(rawCountryIso) : null;

    if (rawCountryName && !byName) {
      topLevelIssues.push({
        artFormName: 'Dataset Country',
        index: -1,
        field: 'country.name',
        severity: 'error',
        message: `Unrecognised country name "${rawCountryName}". Country must match an existing ArtistOcean Country master record.`,
      });
    }
    if (rawCountryIso && !byIso) {
      topLevelIssues.push({
        artFormName: 'Dataset Country',
        index: -1,
        field: 'country.iso_code',
        severity: 'error',
        message: `Unrecognised country ISO code "${rawCountryIso}".`,
      });
    }

    if (byName && byIso) {
      if (byName.id !== byIso.id) {
        topLevelIssues.push({
          artFormName: 'Dataset Country',
          index: -1,
          field: 'country',
          severity: 'error',
          message: `Country mismatch: "${rawCountryName}" (${byName.iso2}) does not match ISO code "${rawCountryIso}" (${byIso.commonName}).`,
        });
      } else {
        matchedCountry = byName;
        rawCountryName = byName.commonName;
        rawCountryIso = byName.iso2;
      }
    } else if (byName && !rawCountryIso) {
      matchedCountry = byName;
      rawCountryName = byName.commonName;
      rawCountryIso = byName.iso2;
    } else if (byIso && !rawCountryName) {
      matchedCountry = byIso;
      rawCountryName = byIso.commonName;
      rawCountryIso = byIso.iso2;
    }
  }

  // If no explicit dataset-level country was provided, check whether all records unambiguously share one primary_country
  if (!explicitCountryProvided && !matchedCountry && Array.isArray(rawArtForms) && rawArtForms.length > 0) {
    const inferredById = new Map<string, ArtopediaCountryRecord>();
    let hasUnrecognisedRecordCountry = false;

    for (const item of rawArtForms) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const recPrimary = firstNonEmptyString(
        (item as Record<string, unknown>).primary_country,
        (item as Record<string, unknown>).primaryCountry
      );
      if (!recPrimary) continue;
      const resolvedRecCountry = resolveCountryFlexible(recPrimary);
      if (!resolvedRecCountry) {
        hasUnrecognisedRecordCountry = true;
        break;
      }
      inferredById.set(resolvedRecCountry.id, resolvedRecCountry);
    }

    if (!hasUnrecognisedRecordCountry && inferredById.size === 1) {
      const onlyMatch = Array.from(inferredById.values())[0];
      matchedCountry = onlyMatch;
      rawCountryName = onlyMatch.commonName;
      rawCountryIso = onlyMatch.iso2;
    }
  }

  if (!explicitCountryProvided && !matchedCountry) {
    topLevelIssues.push({
      artFormName: 'Dataset Country',
      index: -1,
      field: 'country.name',
      severity: 'error',
      message: 'Missing required "country.name".',
    });
    topLevelIssues.push({
      artFormName: 'Dataset Country',
      index: -1,
      field: 'country.iso_code',
      severity: 'error',
      message: 'Missing required "country.iso_code" (ISO-2 or ISO-3 code).',
    });
  }

  // 3. Dataset metadata
  const dataset = {
    title: sanitizeText(parsed.dataset?.title, 180) || (matchedCountry ? `Art Forms of ${matchedCountry.commonName}` : ''),
    description: sanitizeText(parsed.dataset?.description, 600),
    language: sanitizeText(parsed.dataset?.language, 24) || 'en',
    preparedDate: sanitizeText(parsed.dataset?.prepared_date, 32),
  };

  if (!parsed.dataset || typeof parsed.dataset !== 'object' || Array.isArray(parsed.dataset)) {
    topLevelIssues.push({
      artFormName: 'Dataset Metadata',
      index: -1,
      field: 'dataset',
      severity: 'warning',
      message: 'Missing "dataset" metadata block; default title and language will be applied.',
    });
  }

  // 4. Records array validation
  if (!Array.isArray(rawArtForms)) {
    topLevelIssues.push({
      artFormName: 'Dataset Root',
      index: -1,
      field: 'art_forms',
      severity: 'error',
      message: 'Missing required "art_forms" array.',
    });
    return {
      validJson: true,
      schemaVersion,
      country: {
        matchedId: matchedCountry?.id || null,
        name: rawCountryName,
        isoCode: rawCountryIso,
        commonName: matchedCountry?.commonName,
        flag: matchedCountry?.flag,
      },
      dataset,
      summary: {
        totalArtForms: 0,
        artFormsCount: 0,
        creativeFieldsCount: 0,
        newRecords: 0,
        validNewRecords: 0,
        possibleDuplicates: 0,
        invalidRecords: 0,
        missingImages: 0,
        missingDescriptions: 0,
        invalidDisciplinesCount: 0,
        invalidCountriesCount: 0,
        disciplineCounts: [],
      },
      topLevelIssues,
      records: [],
      canConfirmImport: false,
    };
  }

  if (rawArtForms.length === 0) {
    topLevelIssues.push({
      artFormName: 'Dataset Root',
      index: -1,
      field: 'art_forms',
      severity: 'error',
      message: '"art_forms" array is empty. Provide at least one art-form entry to import.',
    });
  } else if (rawArtForms.length > MAX_ART_FORMS_PER_FILE) {
    topLevelIssues.push({
      artFormName: 'Dataset Root',
      index: -1,
      field: 'art_forms',
      severity: 'error',
      message: `Batch exceeds ${MAX_ART_FORMS_PER_FILE} art forms (${rawArtForms.length} supplied). Split into smaller files.`,
    });
  }

  const seenInBatch: Array<{ index: number; name: string; altNames: string[] }> = [];
  const disciplineCounter = new Map<CreativeCategory, number>();
  const records: ArtopediaJsonImportPreviewRecord[] = [];

  for (let idx = 0; idx < Math.min(rawArtForms.length, MAX_ART_FORMS_PER_FILE); idx++) {
    const raw = rawArtForms[idx];
    const issues: ArtopediaJsonImportIssue[] = [];
    const explicitArtFormName =
      typeof raw?.art_form_name === 'string' ? sanitizeText(raw.art_form_name, 140) : '';
    const fallbackName =
      typeof raw?.name === 'string' ? sanitizeText(raw.name, 140) : '';
    const artFormNameRaw = explicitArtFormName || fallbackName;
    const nameSource: ArtopediaJsonImportPreviewRecord['nameSource'] = explicitArtFormName
      ? 'art_form_name'
      : fallbackName
      ? 'name'
      : undefined;
    const displayLabel = artFormNameRaw || `Record #${idx + 1}`;

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: `art_forms[${idx}]`,
        severity: 'error',
        message: 'Each item in "art_forms" must be a JSON object.',
      });
      records.push({
        index: idx,
        artFormName: displayLabel,
        contentType: 'ART_FORM',
        contentTypeProvided: false,
        alternativeNames: [],
        disciplinesRaw: [],
        matchedDisciplineIds: [],
        matchedDisciplineNames: [],
        invalidDisciplines: [],
        primaryCountryRaw: '',
        otherCountriesRaw: [],
        matchedCountryIds: matchedCountry ? [matchedCountry.id] : [],
        originCountryId: matchedCountry?.id || null,
        invalidCountries: [],
        originRegion: '',
        description: '',
        visualCharacteristics: '',
        materialsAndTechniques: '',
        culturalSignificance: '',
        coverImage: { url: '', altText: '' },
        galleryImages: [],
        references: [],
        requestedStatus: 'draft',
        effectiveImportStatus: 'draft',
        hasMissingImage: true,
        hasMissingDescription: true,
        hasInvalidDisciplines: true,
        hasInvalidCountries: false,
        isValid: false,
        duplicateMatch: null,
        recommendedAction: 'skip',
        issues,
      });
      continue;
    }

    if (!artFormNameRaw || artFormNameRaw.length < 2) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: nameSource || 'art_form_name',
        severity: 'error',
        message: !artFormNameRaw
          ? 'Missing required record name: checked "art_form_name" and "name", and both are empty.'
          : `Required record name (${nameSource || 'art_form_name'}) must be at least 2 characters.`,
      });
    }

    // Optional content_type field (defaults to ART_FORM for older JSON files)
    const rawContentTypeValue = raw.content_type ?? raw.contentType;
    let contentType: ArtopediaContentType = 'ART_FORM';
    let contentTypeProvided = false;
    if (rawContentTypeValue !== undefined && rawContentTypeValue !== null) {
      if (typeof rawContentTypeValue !== 'string') {
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'content_type',
          severity: 'error',
          message:
            'Invalid "content_type". Allowed values are "ART_FORM" or "CREATIVE_FIELD" (or omit to default to "ART_FORM").',
        });
      } else {
        const normalizedCt = rawContentTypeValue.trim().toUpperCase();
        if (normalizedCt) {
          contentTypeProvided = true;
          if (normalizedCt === 'ART_FORM' || normalizedCt === 'CREATIVE_FIELD') {
            contentType = normalizedCt;
          } else {
            issues.push({
              artFormName: displayLabel,
              index: idx,
              field: 'content_type',
              severity: 'error',
              message: `Invalid content_type "${rawContentTypeValue.trim()}". Allowed values are "ART_FORM" or "CREATIVE_FIELD".`,
            });
          }
        }
      }
    }

    const alternativeNames = sanitizeStringArray(raw.alternative_names, 15, 100);
    if (
      raw.alternative_names !== undefined &&
      raw.alternative_names !== null &&
      !Array.isArray(raw.alternative_names)
    ) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'alternative_names',
        severity: 'error',
        message: '"alternative_names" must be an array of strings.',
      });
    }

    // Strict exact ArtistOcean Art Discipline matching (never silently remap)
    const disciplinesRaw = Array.isArray(raw.disciplines)
      ? raw.disciplines.map((d: unknown) => (typeof d === 'string' ? d.trim() : String(d ?? '')))
      : [];
    const matchedDisciplineIds: CreativeCategory[] = [];
    const matchedDisciplineNames: string[] = [];
    const invalidDisciplines: string[] = [];

    if (!Array.isArray(raw.disciplines) || raw.disciplines.length === 0) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'disciplines',
        severity: 'error',
        message: `At least one existing ArtistOcean Art Discipline is required. Valid values: ${VALID_AO_DISCIPLINE_NAMES.join(', ')}.`,
      });
    } else {
      for (const rawDisc of raw.disciplines) {
        if (typeof rawDisc !== 'string' || !rawDisc.trim()) {
          invalidDisciplines.push(String(rawDisc ?? '(empty)'));
          continue;
        }
        const exact = AO_DISCIPLINE_BY_EXACT_NAME.get(rawDisc.trim());
        if (!exact) {
          invalidDisciplines.push(rawDisc.trim());
        } else if (!matchedDisciplineIds.includes(exact.id)) {
          matchedDisciplineIds.push(exact.id);
          matchedDisciplineNames.push(exact.name);
        }
      }
      if (invalidDisciplines.length > 0) {
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'disciplines',
          severity: 'error',
          message: `Unrecognised Art Discipline(s): ${invalidDisciplines.map((s) => `"${s}"`).join(', ')}. Must match exact ArtistOcean discipline names (${VALID_AO_DISCIPLINE_NAMES.join(', ')}).`,
        });
      }
    }

    // Country matching (primary_country + other_countries + dataset country)
    const primaryCountryRaw =
      typeof raw.primary_country === 'string' ? raw.primary_country.trim() : '';
    const otherCountriesRaw = Array.isArray(raw.other_countries)
      ? raw.other_countries.map((c: unknown) => (typeof c === 'string' ? c.trim() : String(c ?? '')))
      : [];
    const invalidCountries: string[] = [];
    const matchedCountryIds: string[] = [];
    let originCountryId: string | null = matchedCountry?.id || null;

    if (matchedCountry) {
      matchedCountryIds.push(matchedCountry.id);
    }

    if (primaryCountryRaw) {
      const resolvedPrimary = resolveCountryFlexible(primaryCountryRaw);
      if (!resolvedPrimary) {
        invalidCountries.push(primaryCountryRaw);
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'primary_country',
          severity: 'error',
          message: `Unrecognised primary_country "${primaryCountryRaw}".`,
        });
      } else {
        originCountryId = resolvedPrimary.id;
        if (!matchedCountryIds.includes(resolvedPrimary.id)) {
          matchedCountryIds.unshift(resolvedPrimary.id);
        }
        if (matchedCountry && resolvedPrimary.id !== matchedCountry.id) {
          issues.push({
            artFormName: displayLabel,
            index: idx,
            field: 'primary_country',
            severity: 'warning',
            message: `primary_country "${resolvedPrimary.commonName}" differs from dataset country "${matchedCountry.commonName}"; both countries will be linked.`,
          });
        }
      }
    }

    if (
      raw.other_countries !== undefined &&
      raw.other_countries !== null &&
      !Array.isArray(raw.other_countries)
    ) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'other_countries',
        severity: 'error',
        message: '"other_countries" must be an array of country names or ISO codes.',
      });
    } else {
      for (const rawOther of otherCountriesRaw) {
        if (!rawOther) continue;
        const resolvedOther = resolveCountryFlexible(rawOther);
        if (!resolvedOther) {
          invalidCountries.push(rawOther);
          issues.push({
            artFormName: displayLabel,
            index: idx,
            field: 'other_countries',
            severity: 'error',
            message: `Unrecognised country "${rawOther}" in other_countries.`,
          });
        } else if (!matchedCountryIds.includes(resolvedOther.id)) {
          matchedCountryIds.push(resolvedOther.id);
        }
      }
    }

    // Parse & preserve structured body_content fields
    const rawBodyObj =
      raw.body_content && typeof raw.body_content === 'object' && !Array.isArray(raw.body_content)
        ? (raw.body_content as Record<string, unknown>)
        : null;
    if (raw.body_content !== undefined && raw.body_content !== null && !rawBodyObj) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'body_content',
        severity: 'warning',
        message: '"body_content" should be an object with structured editorial fields; non-object value was ignored.',
      });
    }

    const bodyContentExtracted: ArtopediaBodyContent = rawBodyObj
      ? {
          overview: extractRichText(rawBodyObj.overview, sanitizeText, 5000) || undefined,
          howItLooks:
            extractRichText(rawBodyObj.how_it_looks ?? rawBodyObj.howItLooks, sanitizeText, 3000) ||
            undefined,
          materialsAndTechniques:
            extractRichText(
              rawBodyObj.materials_and_techniques ?? rawBodyObj.materialsAndTechniques,
              sanitizeText,
              3500
            ) || undefined,
          themesAndMeaning:
            extractRichText(
              rawBodyObj.themes_and_meaning ?? rawBodyObj.themesAndMeaning,
              sanitizeText,
              3500
            ) || undefined,
          regionalContext:
            extractRichText(
              rawBodyObj.regional_context ?? rawBodyObj.regionalContext,
              sanitizeText,
              2500
            ) || undefined,
          learningNote:
            extractRichText(rawBodyObj.learning_note ?? rawBodyObj.learningNote, sanitizeText, 2500) ||
            undefined,
        }
      : {};

    const hasAnyBodyContent = Object.values(bodyContentExtracted).some(Boolean);
    const bodyContent: ArtopediaBodyContent | undefined = hasAnyBodyContent
      ? bodyContentExtracted
      : undefined;

    // Description fallback resolution:
    // 1. description -> 2. short_description -> 3. body_content.overview -> 4. error if all empty
    const topDescription = extractRichText(raw.description, sanitizeText, 5000);
    const shortDescriptionInput = extractRichText(raw.short_description, sanitizeText, 5000);
    const overviewFallback = bodyContent?.overview || '';

    let description = '';
    let descriptionSource: ArtopediaJsonImportPreviewRecord['descriptionSource'];
    if (topDescription) {
      description = topDescription;
      descriptionSource = 'description';
    } else if (shortDescriptionInput) {
      description = shortDescriptionInput;
      descriptionSource = 'short_description';
    } else if (overviewFallback) {
      description = overviewFallback;
      descriptionSource = 'body_content.overview';
    }

    const hasMissingDescription = !description;
    if (hasMissingDescription) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'description',
        severity: 'error',
        message:
          'Missing required description: checked "description", "short_description", and "body_content.overview", and all three are empty.',
      });
    } else if (description.length < 10) {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: descriptionSource || 'description',
        severity: 'error',
        message: `Resolved description (${descriptionSource}) must be at least 10 characters long.`,
      });
    }

    const resolvedShortDescription = shortDescriptionInput
      ? buildShortDescription(shortDescriptionInput, sanitizeText)
      : description
      ? buildShortDescription(description, sanitizeText)
      : '';

    const originRegion = sanitizeText(raw.origin_region, 300);
    const visualCharacteristics =
      extractRichText(raw.visual_characteristics, sanitizeText, 1500) ||
      bodyContent?.howItLooks ||
      '';
    const materialsAndTechniques =
      extractRichText(raw.materials_and_techniques, sanitizeText, 3000) ||
      bodyContent?.materialsAndTechniques ||
      '';
    const culturalSignificance =
      extractRichText(raw.cultural_significance, sanitizeText, 3500) ||
      bodyContent?.themesAndMeaning ||
      '';
    const regionalVariations =
      extractRichText(raw.regional_variations, sanitizeText, 1500) ||
      bodyContent?.regionalContext ||
      '';

    // Cover image validation (distinguishes valid URL, empty URL, search query / visual brief, vs invalid/unsafe URL)
    let coverUrl = '';
    let coverAlt = '';
    let coverStatus: 'valid' | 'empty' | 'search_query' | 'invalid' = 'empty';
    let coverSearchQuery: string | undefined;
    let coverVisualBrief: string | undefined;
    let hasMissingImage = false;
    let hasImageSearchQueryOnly = false;

    if (raw.cover_image !== undefined && raw.cover_image !== null) {
      const topLevelQuery =
        sanitizeText(
          raw.image_search_query ?? raw.cover_image_query ?? raw.visual_brief,
          400
        ) || undefined;
      const inspected = inspectImageEntry(raw.cover_image, sanitizeHttpUrl, sanitizeText);
      coverAlt = inspected.altText;
      coverSearchQuery = inspected.searchQuery || topLevelQuery;
      coverVisualBrief = inspected.visualBrief;

      if (inspected.imageStatus === 'invalid') {
        coverStatus = 'invalid';
        hasMissingImage = true;
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field:
            typeof raw.cover_image === 'object' && !Array.isArray(raw.cover_image)
              ? 'cover_image.url'
              : 'cover_image',
          severity: 'error',
          message:
            'Invalid or unsafe cover_image URL. Use a valid http(s) URL or ArtistOcean asset path, or leave blank.',
        });
      } else if (inspected.imageStatus === 'search_query') {
        coverStatus = 'search_query';
        hasMissingImage = true;
        hasImageSearchQueryOnly = true;
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'cover_image',
          severity: 'warning',
          message: `Cover image contains a search query / visual brief instead of an image URL${
            coverSearchQuery ? ` ("${coverSearchQuery}")` : ''
          }; record can be imported as draft and visual uploaded later.`,
        });
      } else if (inspected.imageStatus === 'empty') {
        coverStatus = coverSearchQuery || coverVisualBrief ? 'search_query' : 'empty';
        hasMissingImage = true;
        hasImageSearchQueryOnly = coverStatus === 'search_query';
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'cover_image.url',
          severity: 'warning',
          message: hasImageSearchQueryOnly
            ? `No cover image URL provided (image search query / brief detected: "${coverSearchQuery || coverVisualBrief}"); record can be imported as draft.`
            : 'No cover image URL provided; record can be imported as draft and visual added later.',
        });
      } else {
        coverStatus = 'valid';
        coverUrl = inspected.url;
      }
    } else {
      const topLevelQuery =
        sanitizeText(
          raw.image_search_query ?? raw.cover_image_query ?? raw.visual_brief,
          400
        ) || undefined;
      hasMissingImage = true;
      if (topLevelQuery) {
        coverStatus = 'search_query';
        coverSearchQuery = topLevelQuery;
        hasImageSearchQueryOnly = true;
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'cover_image',
          severity: 'warning',
          message: `No cover_image URL supplied (visual brief/query: "${topLevelQuery}"); record will use default placeholder until an image is added.`,
        });
      } else {
        coverStatus = 'empty';
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'cover_image',
          severity: 'warning',
          message: 'No cover_image supplied; record will use default placeholder until an image is added.',
        });
      }
    }

    // Gallery images validation
    const galleryImages: Array<{ url: string; caption?: string; altText?: string }> = [];
    if (raw.gallery_images !== undefined && raw.gallery_images !== null) {
      if (!Array.isArray(raw.gallery_images)) {
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'gallery_images',
          severity: 'error',
          message: '"gallery_images" must be an array.',
        });
      } else {
        raw.gallery_images.slice(0, 12).forEach((g: any, gIdx: number) => {
          const inspected = inspectImageEntry(g, sanitizeHttpUrl, sanitizeText);
          if (inspected.imageStatus === 'valid') {
            galleryImages.push({
              url: inspected.url,
              caption: inspected.caption,
              altText: inspected.altText || `${displayLabel} visual ${gIdx + 1}`,
            });
          } else if (inspected.imageStatus === 'search_query' || inspected.imageStatus === 'empty') {
            issues.push({
              artFormName: displayLabel,
              index: idx,
              field: `gallery_images[${gIdx}]`,
              severity: 'warning',
              message:
                inspected.imageStatus === 'search_query'
                  ? `gallery_images[${gIdx}] provides an image search query / visual brief rather than an image URL; skipped from gallery without blocking import.`
                  : `gallery_images[${gIdx}] has an empty image URL; skipped from gallery.`,
            });
          } else {
            issues.push({
              artFormName: displayLabel,
              index: idx,
              field: `gallery_images[${gIdx}]`,
              severity: 'error',
              message: `gallery_images[${gIdx}] has an invalid or unsafe image URL.`,
            });
          }
        });
      }
    }

    // References structure validation
    const references: Array<{
      title: string;
      authorOrInstitution?: string;
      year?: string;
      url?: string;
      notes?: string;
    }> = [];
    if (raw.references !== undefined && raw.references !== null) {
      if (!Array.isArray(raw.references)) {
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'references',
          severity: 'error',
          message: '"references" must be an array of source reference objects.',
        });
      } else {
        raw.references.slice(0, 20).forEach((r: any, rIdx: number) => {
          if (typeof r === 'string') {
            const title = sanitizeText(r, 260);
            if (title) {
              references.push({ title });
            }
            return;
          }
          if (!r || typeof r !== 'object' || Array.isArray(r)) {
            issues.push({
              artFormName: displayLabel,
              index: idx,
              field: `references[${rIdx}]`,
              severity: 'error',
              message: `references[${rIdx}] must be an object with at least a "title" field.`,
            });
            return;
          }
          const title = sanitizeText(r.title, 260);
          if (!title) {
            issues.push({
              artFormName: displayLabel,
              index: idx,
              field: `references[${rIdx}].title`,
              severity: 'error',
              message: `references[${rIdx}] is missing required "title".`,
            });
            return;
          }
          let refUrl: string | undefined;
          if (typeof r.url === 'string' && r.url.trim()) {
            refUrl = sanitizeHttpUrl(r.url.trim());
            if (!refUrl) {
              issues.push({
                artFormName: displayLabel,
                index: idx,
                field: `references[${rIdx}].url`,
                severity: 'error',
                message: `references[${rIdx}].url must be a valid http:// or https:// URL.`,
              });
              return;
            }
          }
          references.push({
            title,
            authorOrInstitution:
              sanitizeText(r.author_or_institution ?? r.authorOrInstitution, 200) || undefined,
            year: sanitizeText(r.year, 24) || undefined,
            url: refUrl,
            notes: sanitizeText(r.notes, 500) || undefined,
          });
        });
      }
    }

    // Status validation (never auto-publishes)
    const requestedStatus =
      typeof raw.status === 'string' && raw.status.trim()
        ? raw.status.trim().toLowerCase()
        : 'draft';
    if (requestedStatus !== 'draft' && requestedStatus !== 'published') {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'status',
        severity: 'error',
        message: `Invalid status "${raw.status}". Allowed values are "draft" or "published" (all imports default to Draft).`,
      });
    } else if (requestedStatus === 'published') {
      issues.push({
        artFormName: displayLabel,
        index: idx,
        field: 'status',
        severity: 'warning',
        message: 'Records imported via JSON are saved as Draft by default and require explicit publishing.',
      });
    }

    // Optional associated_artist_ids validation against existing ArtistOcean profiles
    const rawAssociatedArtists =
      raw.associated_artist_ids !== undefined
        ? raw.associated_artist_ids
        : raw.associatedArtistIds;
    const associatedArtistProvided =
      rawAssociatedArtists !== undefined && rawAssociatedArtists !== null;
    const matchedAssociatedArtistIds: string[] = [];
    const invalidArtistIds: string[] = [];

    if (associatedArtistProvided) {
      if (!Array.isArray(rawAssociatedArtists)) {
        issues.push({
          artFormName: displayLabel,
          index: idx,
          field: 'associated_artist_ids',
          severity: 'error',
          message:
            '"associated_artist_ids" must be an array of existing ArtistOcean profile IDs.',
        });
      } else {
        for (const rawAid of rawAssociatedArtists.slice(0, 50)) {
          if (typeof rawAid !== 'string' || !rawAid.trim()) {
            invalidArtistIds.push(String(rawAid ?? '(empty)'));
            continue;
          }
          const cleanAid = rawAid.trim();
          if (!validArtistIds.has(cleanAid)) {
            invalidArtistIds.push(cleanAid);
          } else if (!matchedAssociatedArtistIds.includes(cleanAid)) {
            matchedAssociatedArtistIds.push(cleanAid);
          }
        }
        if (invalidArtistIds.length > 0) {
          issues.push({
            artFormName: displayLabel,
            index: idx,
            field: 'associated_artist_ids',
            severity: 'error',
            message: `Unrecognised or ineligible ArtistOcean profile ID(s): ${invalidArtistIds
              .map((s) => `"${s}"`)
              .join(', ')}. Only existing Art Professional, Celebrity, or Art Student profiles may be associated.`,
          });
        }
      }
    }

    // Duplicate detection (existing catalog + earlier rows in batch)
    const duplicateMatch = artFormNameRaw
      ? findDuplicateMatch(artFormNameRaw, alternativeNames, existingCatalog, seenInBatch, toSlug)
      : null;

    if (artFormNameRaw) {
      seenInBatch.push({ index: idx, name: artFormNameRaw, altNames: alternativeNames });
    }

    const hasError = issues.some((i) => i.severity === 'error');
    for (const did of matchedDisciplineIds) {
      disciplineCounter.set(did, (disciplineCounter.get(did) || 0) + 1);
    }

    records.push({
      index: idx,
      artFormName: displayLabel,
      nameSource,
      contentType,
      contentTypeProvided,
      alternativeNames,
      disciplinesRaw,
      matchedDisciplineIds,
      matchedDisciplineNames,
      invalidDisciplines,
      primaryCountryRaw,
      otherCountriesRaw,
      matchedCountryIds,
      originCountryId,
      invalidCountries,
      originRegion,
      description,
      shortDescription: resolvedShortDescription,
      descriptionSource,
      visualCharacteristics,
      materialsAndTechniques,
      culturalSignificance,
      regionalVariations: regionalVariations || undefined,
      bodyContent,
      coverImage: {
        url: coverUrl,
        altText: coverAlt || `${displayLabel} representative visual`,
        imageStatus: coverStatus,
        searchQuery: coverSearchQuery,
        visualBrief: coverVisualBrief,
      },
      galleryImages,
      references,
      requestedStatus,
      effectiveImportStatus: 'draft',
      associatedArtistIds: matchedAssociatedArtistIds,
      associatedArtistProvided,
      invalidArtistIds,
      hasMissingImage,
      hasImageSearchQueryOnly,
      hasMissingDescription,
      hasInvalidDisciplines:
        invalidDisciplines.length > 0 || matchedDisciplineIds.length === 0,
      hasInvalidCountries: invalidCountries.length > 0,
      hasInvalidArtists:
        invalidArtistIds.length > 0 ||
        (associatedArtistProvided && !Array.isArray(rawAssociatedArtists)),
      isValid: !hasError,
      duplicateMatch,
      recommendedAction: duplicateMatch ? 'skip' : 'create',
      issues,
    });
  }

  const disciplineCounts = AO_ART_DISCIPLINES.map((d) => ({
    disciplineId: d.id,
    disciplineName: d.name,
    count: disciplineCounter.get(d.id) || 0,
  })).filter((entry) => entry.count > 0);

  const hasTopLevelBlockingError = topLevelIssues.some((i) => i.severity === 'error');
  const artFormsCount = records.filter((r) => r.contentType === 'ART_FORM').length;
  const creativeFieldsCount = records.filter((r) => r.contentType === 'CREATIVE_FIELD').length;
  const possibleDuplicates = records.filter((r) => Boolean(r.duplicateMatch)).length;
  const newRecords = records.filter((r) => !r.duplicateMatch).length;
  const validNewRecords = records.filter((r) => r.isValid && !r.duplicateMatch).length;
  const invalidRecords = records.filter((r) => !r.isValid).length;
  const missingImages = records.filter((r) => r.hasMissingImage).length;
  const missingDescriptions = records.filter((r) => r.hasMissingDescription).length;
  const invalidDisciplinesCount = records.filter((r) => r.hasInvalidDisciplines).length;
  const invalidCountriesCount = records.filter((r) => r.hasInvalidCountries).length;
  const invalidArtistsCount = records.filter((r) => r.hasInvalidArtists).length;

  const canConfirmImport =
    !hasTopLevelBlockingError &&
    Boolean(matchedCountry) &&
    records.length > 0 &&
    records.some((r) => r.isValid);

  return {
    validJson: true,
    schemaVersion,
    country: {
      matchedId: matchedCountry?.id || null,
      name: rawCountryName,
      isoCode: rawCountryIso,
      commonName: matchedCountry?.commonName,
      flag: matchedCountry?.flag,
    },
    dataset,
    summary: {
      totalArtForms: records.length,
      artFormsCount,
      creativeFieldsCount,
      newRecords,
      validNewRecords,
      possibleDuplicates,
      invalidRecords,
      missingImages,
      missingDescriptions,
      invalidDisciplinesCount,
      invalidCountriesCount,
      invalidArtistsCount,
      disciplineCounts,
    },
    topLevelIssues,
    records,
    canConfirmImport,
  };
}

export interface ExecuteJsonImportDeps extends ValidateJsonImportDeps {
  fileName: string;
  actor: Pick<CmsContributor, 'id' | 'name' | 'email' | 'role'>;
  canPublish: boolean;
  duplicateActions?: Record<number, ArtopediaJsonImportDuplicateAction>;
  confirmOverwritePublished?: boolean;
  skipInvalidRecords?: boolean;
}

export interface ExecuteJsonImportResult {
  ok: boolean;
  statusCode: number;
  errorMessage?: string;
  preview: ArtopediaJsonImportPreviewReport;
  batch?: ArtopediaJsonImportBatch;
  createdOrUpdatedRecords: ArtopediaArtFormRecord[];
}

export function executeCountryJsonImport(deps: ExecuteJsonImportDeps): ExecuteJsonImportResult {
  const {
    fileName,
    actor,
    canPublish,
    duplicateActions = {},
    confirmOverwritePublished = false,
    skipInvalidRecords = true,
    existingCatalog,
    sanitizeText,
    toSlug,
  } = deps;

  const preview = validateAndPreviewCountryJsonImport(deps);
  const topBlocking = preview.topLevelIssues.filter((i) => i.severity === 'error');
  if (!preview.validJson || topBlocking.length > 0 || !preview.country.matchedId) {
    return {
      ok: false,
      statusCode: 400,
      errorMessage:
        topBlocking[0]?.message ||
        'Dataset validation failed before import. Correct the top-level errors and retry.',
      preview,
      createdOrUpdatedRecords: [],
    };
  }

  if (!skipInvalidRecords && preview.summary.invalidRecords > 0) {
    return {
      ok: false,
      statusCode: 400,
      errorMessage: `${preview.summary.invalidRecords} invalid record(s) found. Fix the validation errors or enable skipping invalid records.`,
      preview,
      createdOrUpdatedRecords: [],
    };
  }

  // Verify published overwrite confirmation upfront (atomic safeguard: never partially overwrite)
  for (const rec of preview.records) {
    if (!rec.isValid || !rec.duplicateMatch) continue;
    const action = duplicateActions[rec.index] || 'skip';
    if (
      action === 'update_existing' &&
      rec.duplicateMatch.existingStatus === 'published'
    ) {
      if (!canPublish) {
        return {
          ok: false,
          statusCode: 403,
          errorMessage: `Cannot overwrite published record "${rec.duplicateMatch.existingName}" with your current editorial role.`,
          preview,
          createdOrUpdatedRecords: [],
        };
      }
      if (!confirmOverwritePublished) {
        return {
          ok: false,
          statusCode: 409,
          errorMessage: `Explicit administrator confirmation is required before updating published record "${rec.duplicateMatch.existingName}".`,
          preview,
          createdOrUpdatedRecords: [],
        };
      }
    }
  }

  const now = new Date().toISOString();
  const isoUpper = (preview.country.isoCode || 'XX').toUpperCase();
  const batchId = `IMP-${isoUpper}-${now.slice(0, 10).replace(/-/g, '')}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const batchName = `${preview.country.commonName || preview.country.name} Import · ${now.slice(0, 10)}`;

  const outcomes: ArtopediaJsonImportRecordOutcome[] = [];
  const errors: ArtopediaJsonImportIssue[] = [...preview.topLevelIssues.filter((i) => i.severity === 'error')];
  const createdOrUpdatedRecords: ArtopediaArtFormRecord[] = [];
  const existingSlugs = new Set(Object.values(existingCatalog).map((r) => r.slug.toLowerCase()));

  let importedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;
  let manualReviewCount = 0;
  let failedCount = 0;

  for (const rec of preview.records) {
    if (!rec.isValid) {
      failedCount++;
      errors.push(...rec.issues.filter((i) => i.severity === 'error'));
      outcomes.push({
        index: rec.index,
        artFormName: rec.artFormName,
        outcome: 'failed',
        message:
          rec.issues
            .filter((i) => i.severity === 'error')
            .map((i) => `${i.field}: ${i.message}`)
            .join(' | ') || 'Validation failed.',
      });
      continue;
    }

    if (rec.duplicateMatch) {
      const action: ArtopediaJsonImportDuplicateAction =
        duplicateActions[rec.index] || 'skip';

      if (rec.duplicateMatch.matchReason === 'batch_duplicate' || action === 'skip') {
        skippedCount++;
        outcomes.push({
          index: rec.index,
          artFormName: rec.artFormName,
          outcome: 'skipped',
          recordId: rec.duplicateMatch.existingId,
          status: rec.duplicateMatch.existingStatus,
          message: `Skipped duplicate matching "${rec.duplicateMatch.existingName}" (${rec.duplicateMatch.matchReason}).`,
        });
        continue;
      }

      if (action === 'review_manually') {
        manualReviewCount++;
        skippedCount++;
        outcomes.push({
          index: rec.index,
          artFormName: rec.artFormName,
          outcome: 'flagged_manual_review',
          recordId: rec.duplicateMatch.existingId,
          status: rec.duplicateMatch.existingStatus,
          message: `Flagged for manual editorial review against "${rec.duplicateMatch.existingName}".`,
        });
        continue;
      }

      // action === 'update_existing'
      const existing = existingCatalog[rec.duplicateMatch.existingId];
      if (!existing) {
        failedCount++;
        outcomes.push({
          index: rec.index,
          artFormName: rec.artFormName,
          outcome: 'failed',
          message: 'Matched existing record could not be located during update.',
        });
        continue;
      }

      const mergedGallery: ArtopediaArtFormGalleryImage[] =
        rec.galleryImages.length > 0
          ? rec.galleryImages.map((g, gIdx) => ({
              id: `gal-${Date.now()}-${rec.index}-${gIdx + 1}`,
              url: g.url,
              caption: g.caption,
              altText: g.altText,
            }))
          : existing.galleryImages;

      const mergedRefs: ArtopediaArtFormReference[] =
        rec.references.length > 0
          ? rec.references.map((r, rIdx) => ({
              id: `ref-${Date.now()}-${rec.index}-${rIdx + 1}`,
              title: r.title,
              authorOrInstitution: r.authorOrInstitution,
              year: r.year,
              url: r.url,
              notes: r.notes,
            }))
          : existing.sourceReferences;

      const mergedBodyContent: ArtopediaBodyContent | undefined =
        existing.bodyContent || rec.bodyContent
          ? {
              ...(existing.bodyContent || {}),
              ...(rec.bodyContent || {}),
            }
          : undefined;

      const resolvedUpdatedCover = rec.coverImage.url || existing.coverImage || '';
      const resolvedUpdatedImageStatus = rec.coverImage.url
        ? 'image_available'
        : existing.imageStatus ||
          (!resolvedUpdatedCover || resolvedUpdatedCover === 'plate:custom-archive'
            ? 'image_required'
            : 'image_available');

      const updated: ArtopediaArtFormRecord = {
        ...existing,
        content_type: rec.contentTypeProvided
          ? rec.contentType
          : existing.content_type || 'ART_FORM',
        alternativeNames: Array.from(
          new Set([...(existing.alternativeNames || []), ...rec.alternativeNames])
        ),
        originCountryId: rec.originCountryId || existing.originCountryId,
        countryIds: Array.from(
          new Set([...(existing.countryIds || []), ...rec.matchedCountryIds])
        ),
        regionalScopeNote: rec.originRegion || existing.regionalScopeNote,
        disciplineIds: rec.matchedDisciplineIds,
        shortDescription:
          rec.shortDescription || buildShortDescription(rec.description, sanitizeText),
        detailedDescription: rec.description,
        bodyContent: mergedBodyContent,
        coverImage: resolvedUpdatedCover,
        coverImageAlt: rec.coverImage.altText || existing.coverImageAlt,
        imageStatus: resolvedUpdatedImageStatus,
        imageUploadError: rec.coverImage.url ? undefined : existing.imageUploadError,
        coverImageSearchQuery: rec.coverImage.searchQuery || existing.coverImageSearchQuery,
        coverImageVisualBrief: rec.coverImage.visualBrief || existing.coverImageVisualBrief,
        galleryImages: mergedGallery,
        visualCharacteristics: {
          ...existing.visualCharacteristics,
          summary: rec.visualCharacteristics || existing.visualCharacteristics.summary,
        },
        materialsAndTechniques: rec.materialsAndTechniques || existing.materialsAndTechniques,
        culturalAndHistoricalContext:
          rec.culturalSignificance || existing.culturalAndHistoricalContext,
        regionalVariations: rec.regionalVariations || existing.regionalVariations,
        associatedArtistIds: rec.associatedArtistProvided
          ? rec.associatedArtistIds || []
          : existing.associatedArtistIds,
        sourceReferences: mergedRefs,
        importBatchId: batchId,
        importedAt: now,
        importedBy: actor.name,
        updatedAt: now,
      };

      existingCatalog[existing.id] = updated;
      createdOrUpdatedRecords.push(updated);
      updatedCount++;
      outcomes.push({
        index: rec.index,
        artFormName: updated.name,
        outcome: 'updated',
        recordId: updated.id,
        status: updated.publicationStatus,
        message: `Updated existing ${updated.publicationStatus} record "${updated.name}".`,
      });
      continue;
    }

    // Create new Draft art-form record (never auto-publish)
    const baseSlug = toSlug(rec.artFormName) || `art-form-${Date.now()}-${rec.index}`;
    let finalSlug = baseSlug;
    while (existingSlugs.has(finalSlug.toLowerCase())) {
      finalSlug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
    }
    existingSlugs.add(finalSlug.toLowerCase());

    const recordId = `ao-artform-${finalSlug.slice(0, 36)}-${crypto.randomBytes(2).toString('hex')}`;
    const newRecord: ArtopediaArtFormRecord = {
      id: recordId,
      slug: finalSlug,
      name: rec.artFormName,
      content_type: rec.contentType,
      alternativeNames: rec.alternativeNames,
      originCountryId: rec.originCountryId || preview.country.matchedId,
      countryIds: rec.matchedCountryIds.length > 0 ? rec.matchedCountryIds : [preview.country.matchedId],
      regionalScopeNote: rec.originRegion || undefined,
      disciplineIds: rec.matchedDisciplineIds,
      shortDescription:
        rec.shortDescription || buildShortDescription(rec.description, sanitizeText),
      detailedDescription: rec.description,
      bodyContent: rec.bodyContent,
      coverImage: rec.coverImage.url || '',
      coverImageAlt: rec.coverImage.altText || `${rec.artFormName} representative visual`,
      imageStatus: rec.coverImage.url ? 'image_available' : 'image_required',
      coverImageSearchQuery: rec.coverImage.searchQuery,
      coverImageVisualBrief: rec.coverImage.visualBrief,
      galleryImages: rec.galleryImages.map((g, gIdx) => ({
        id: `gal-${Date.now()}-${rec.index}-${gIdx + 1}`,
        url: g.url,
        caption: g.caption,
        altText: g.altText,
      })),
      visualCharacteristics: {
        summary: rec.visualCharacteristics,
        coloursAndPatterns: '',
        shapesAndComposition: '',
        materialsAndStyle: '',
      },
      materialsAndTechniques: rec.materialsAndTechniques,
      culturalAndHistoricalContext: rec.culturalSignificance,
      regionalVariations: rec.regionalVariations || undefined,
      relatedArtFormIds: [],
      associatedArtistIds:
        rec.associatedArtistIds && rec.associatedArtistIds.length > 0
          ? rec.associatedArtistIds
          : [],
      sourceReferences: rec.references.map((r, rIdx) => ({
        id: `ref-${Date.now()}-${rec.index}-${rIdx + 1}`,
        title: r.title,
        authorOrInstitution: r.authorOrInstitution,
        year: r.year,
        url: r.url,
        notes: r.notes,
      })),
      publicationStatus: 'draft',
      isSampleRecord: false,
      importBatchId: batchId,
      importedAt: now,
      importedBy: actor.name,
      createdAt: now,
      updatedAt: now,
    };

    existingCatalog[recordId] = newRecord;
    createdOrUpdatedRecords.push(newRecord);
    importedCount++;
    outcomes.push({
      index: rec.index,
      artFormName: newRecord.name,
      outcome: 'imported',
      recordId: newRecord.id,
      status: 'draft',
      message: 'Imported as Draft record.',
    });
  }

  const batchStatus: ArtopediaJsonImportBatch['status'] =
    failedCount > 0 && importedCount + updatedCount === 0
      ? 'failed'
      : failedCount > 0
      ? 'partial'
      : 'completed';

  const batch: ArtopediaJsonImportBatch = {
    id: batchId,
    batchName,
    fileName: sanitizeText(fileName || 'country-import.json', 160),
    countryId: preview.country.matchedId,
    countryName: preview.country.commonName || preview.country.name,
    countryFlag: preview.country.flag || '',
    isoCode: isoUpper,
    datasetTitle: preview.dataset.title,
    datasetDescription: preview.dataset.description || undefined,
    datasetLanguage: preview.dataset.language || 'en',
    preparedDate: preview.dataset.preparedDate || undefined,
    importedById: actor.id,
    importedByName: actor.name,
    importedByEmail: actor.email,
    importedAt: now,
    status: batchStatus,
    totalRecords: preview.records.length,
    importedCount,
    updatedCount,
    skippedCount,
    manualReviewCount,
    failedCount,
    outcomes,
    errors,
  };

  return {
    ok: true,
    statusCode: 200,
    preview,
    batch,
    createdOrUpdatedRecords,
  };
}

export function buildCountryJsonTemplate(countryName = 'India', isoCode = 'IN') {
  return {
    schema_version: '1.0',
    country: {
      name: countryName,
      iso_code: isoCode,
    },
    dataset: {
      title: `Art Forms of ${countryName}`,
      description: `A curated catalogue of notable artistic traditions associated with ${countryName}.`,
      language: 'en',
      prepared_date: new Date().toISOString().slice(0, 10),
    },
    art_forms: [
      {
        art_form_name: 'Madhubani Painting',
        content_type: 'ART_FORM',
        alternative_names: ['Mithila Painting'],
        disciplines: ['Visual Art'],
        primary_country: countryName,
        other_countries: [],
        origin_region: 'Mithila region',
        description:
          'A traditional painting practice known for intricate patterns, bold outlines and colourful compositions.',
        visual_characteristics:
          'Geometric patterns, natural motifs, bold outlines and vibrant colours.',
        materials_and_techniques:
          'Traditional pigments and drawing surfaces, with techniques varying by practitioner and community.',
        cultural_significance:
          'Associated with regional cultural practices and artistic traditions of Mithila.',
        cover_image: {
          url: '',
          alt_text: 'Traditional Madhubani painting',
        },
        gallery_images: [],
        references: [],
        associated_artist_ids: [],
        status: 'draft',
      },
    ],
  };
}
