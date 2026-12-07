/**
 * Pure TypeScript filtering, grouping, and route-parsing helpers
 * for the Country-based Artopedia Art Discovery Experience (Prompt 23).
 */

import type { CreativeCategory } from '../types.ts';
import type {
  ArtopediaArtFormRecord,
  ArtopediaContentType,
  ArtopediaRecordImageStatus,
} from '../types/artopediaCmsTypes.ts';
import {
  AO_ART_DISCIPLINES,
  getAoDisciplineRecord,
  type AoArtDisciplineRecord,
} from './aoArtDisciplines.ts';
import {
  ARTOPEDIA_COUNTRIES,
  type ArtopediaCountryRecord,
} from './artopediaCountries.ts';
import { ARTOPEDIA_BASE_PATH } from './artopediaVolumesCore.ts';

export function isPlaceholderOrEmptyCoverImage(coverImage?: string | null): boolean {
  const clean = (coverImage || '').trim();
  return !clean || clean === 'plate:custom-archive';
}

export function resolveArtFormImageStatus(
  record: Pick<ArtopediaArtFormRecord, 'coverImage' | 'imageStatus'>,
  runtimeFailed = false
): ArtopediaRecordImageStatus {
  if (runtimeFailed || record.imageStatus === 'image_upload_failed') {
    return 'image_upload_failed';
  }
  if (isPlaceholderOrEmptyCoverImage(record.coverImage) || record.imageStatus === 'image_required') {
    return 'image_required';
  }
  return 'image_available';
}

export const ARTOPEDIA_CONTENT_TYPE_LABELS: Record<ArtopediaContentType, string> = {
  ART_FORM: 'Art Form',
  CREATIVE_FIELD: 'Creative Field',
};

export function resolveArtopediaContentType(
  record?: { content_type?: string | null } | null
): ArtopediaContentType {
  const raw = typeof record?.content_type === 'string' ? record.content_type.trim().toUpperCase() : '';
  return raw === 'CREATIVE_FIELD' ? 'CREATIVE_FIELD' : 'ART_FORM';
}

export const COUNTRY_RECORD_MAP: Record<string, ArtopediaCountryRecord> = ARTOPEDIA_COUNTRIES.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, ArtopediaCountryRecord>
);

export function resolveCountryRecord(idOrSlugOrIso: string | null | undefined): ArtopediaCountryRecord | null {
  if (!idOrSlugOrIso) return null;
  const trimmed = idOrSlugOrIso.trim();
  if (!trimmed) return null;
  if (COUNTRY_RECORD_MAP[trimmed]) return COUNTRY_RECORD_MAP[trimmed];
  const lower = trimmed.toLowerCase();
  return (
    ARTOPEDIA_COUNTRIES.find(
      (c) =>
        c.id.toLowerCase() === lower ||
        c.slug === lower ||
        c.commonName.toLowerCase() === lower ||
        c.iso2.toLowerCase() === lower ||
        c.iso3.toLowerCase() === lower
    ) || null
  );
}

/**
 * Filter published art forms strictly using the two allowed filters:
 * Country (optional) and Existing ArtistOcean Art Discipline (optional).
 */
export function filterPublishedArtForms(
  artForms: ArtopediaArtFormRecord[],
  selectedCountryId: string | null,
  selectedDisciplineId: CreativeCategory | null,
  contentTypeFilter: 'ALL' | ArtopediaContentType = 'ALL'
): ArtopediaArtFormRecord[] {
  return artForms.filter((item) => {
    if (item.publicationStatus !== 'published') return false;
    if (selectedCountryId && !item.countryIds.includes(selectedCountryId)) return false;
    if (selectedDisciplineId && !item.disciplineIds.includes(selectedDisciplineId)) return false;
    if (contentTypeFilter !== 'ALL' && resolveArtopediaContentType(item) !== contentTypeFilter) {
      return false;
    }
    return true;
  });
}

/**
 * Group art forms under ArtistOcean's canonical Art Disciplines in display order.
 * Art forms belonging to multiple disciplines appear under each applicable discipline section.
 */
export function groupArtFormsByAoDiscipline(
  artForms: ArtopediaArtFormRecord[]
): Array<{ discipline: AoArtDisciplineRecord; artForms: ArtopediaArtFormRecord[] }> {
  const groups: Array<{ discipline: AoArtDisciplineRecord; artForms: ArtopediaArtFormRecord[] }> = [];
  for (const discipline of AO_ART_DISCIPLINES) {
    const matching = artForms.filter((item) => item.disciplineIds.includes(discipline.id));
    if (matching.length > 0) {
      groups.push({ discipline, artForms: matching });
    }
  }
  return groups;
}

/**
 * Build overview cards for countries that currently have published art forms.
 */
export function getCountriesWithPublishedArtForms(
  artForms: ArtopediaArtFormRecord[]
): Array<{
  country: ArtopediaCountryRecord;
  count: number;
  coverImage: string;
  coverAlt: string;
  sampleArtFormNames: string[];
}> {
  const published = artForms.filter((a) => a.publicationStatus === 'published');
  const buckets = new Map<string, ArtopediaArtFormRecord[]>();

  for (const item of published) {
    for (const cid of item.countryIds) {
      if (!COUNTRY_RECORD_MAP[cid]) continue;
      const list = buckets.get(cid) || [];
      list.push(item);
      buckets.set(cid, list);
    }
  }

  return Array.from(buckets.entries())
    .map(([countryId, items]) => {
      const country = COUNTRY_RECORD_MAP[countryId];
      const lead = items[0];
      return {
        country,
        count: items.length,
        coverImage: lead?.coverImage || '',
        coverAlt: lead?.coverImageAlt || `${country.commonName} art forms`,
        sampleArtFormNames: items.slice(0, 3).map((i) => i.name),
      };
    })
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.country.commonName.localeCompare(b.country.commonName);
    });
}

/**
 * Compute live published counts across existing ArtistOcean Art Disciplines.
 */
export function getDisciplineCountsFromArtForms(
  artForms: ArtopediaArtFormRecord[]
): Array<{ discipline: AoArtDisciplineRecord; count: number }> {
  const published = artForms.filter((a) => a.publicationStatus === 'published');
  return AO_ART_DISCIPLINES.map((discipline) => ({
    discipline,
    count: published.filter((item) => item.disciplineIds.includes(discipline.id)).length,
  }));
}

export type ArtopediaDiscoveryMode = 'country' | 'discipline';

export interface ParsedArtopediaDiscoveryRoute {
  page: 'discovery' | 'detail';
  mode: ArtopediaDiscoveryMode;
  countryId: string | null;
  disciplineId: CreativeCategory | null;
  artFormSlug: string | null;
}

export function parseArtopediaDiscoveryRoute(
  pathname: string,
  search = ''
): ParsedArtopediaDiscoveryRoute {
  const cleanPath = (pathname || '/art-encyclopedia').split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);

  const rawMode = params.get('mode');
  const rawCountry = params.get('country');
  const rawDiscipline = params.get('discipline');

  const queryCountry = resolveCountryRecord(rawCountry);
  const queryDiscipline = getAoDisciplineRecord(rawDiscipline);

  const inferredMode: ArtopediaDiscoveryMode =
    rawMode === 'country' || (!rawMode && Boolean(queryCountry))
      ? 'country'
      : 'discipline';

  // Detail route: /art-encyclopedia/art-form/:slug or /artopedia/art-form/:slug
  const detailMatch = /^\/(?:art-encyclopedia|artopedia)\/(?:art-form|article)\/([^/]+)$/i.exec(cleanPath);
  if (detailMatch) {
    return {
      page: 'detail',
      mode: inferredMode,
      countryId: queryCountry?.id || null,
      disciplineId: queryDiscipline?.id || null,
      artFormSlug: decodeURIComponent(detailMatch[1]),
    };
  }

  // Country shortcut route: /art-encyclopedia/countries/:slug
  const countryPathMatch = /^\/(?:art-encyclopedia|artopedia)\/countries\/([^/]+)$/i.exec(cleanPath);
  if (countryPathMatch) {
    const matched = resolveCountryRecord(decodeURIComponent(countryPathMatch[1]));
    return {
      page: 'discovery',
      mode: 'country',
      countryId: matched?.id || queryCountry?.id || null,
      disciplineId: queryDiscipline?.id || null,
      artFormSlug: null,
    };
  }

  return {
    page: 'discovery',
    mode: inferredMode,
    countryId: queryCountry?.id || null,
    disciplineId: queryDiscipline?.id || null,
    artFormSlug: null,
  };
}

export function buildArtopediaDiscoveryUrl(options: {
  mode?: ArtopediaDiscoveryMode;
  countryId?: string | null;
  disciplineId?: CreativeCategory | null;
  artFormSlug?: string | null;
}): string {
  if (options.artFormSlug) {
    return `${ARTOPEDIA_BASE_PATH}/art-form/${encodeURIComponent(options.artFormSlug)}`;
  }

  const qs = new URLSearchParams();
  const mode = options.mode || 'discipline';
  if (mode === 'country') {
    qs.set('mode', 'country');
    if (options.countryId) {
      const c = COUNTRY_RECORD_MAP[options.countryId];
      if (c) qs.set('country', c.slug);
    }
  } else if (options.disciplineId) {
    const d = getAoDisciplineRecord(options.disciplineId);
    if (d) qs.set('discipline', d.slug);
  }

  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return `${ARTOPEDIA_BASE_PATH}${suffix}`;
}
