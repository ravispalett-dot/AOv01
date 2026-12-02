import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from './artopediaVolumesConfig';
import {
  ALL_DISCIPLINE_RECORDS,
  DisciplineRecord,
  TRADITION_LABELS,
  TraditionScope,
  getArtopediaDisciplinePath,
  getDisciplineById,
} from './artopediaClassification';
import {
  ARTOPEDIA_ACADEMIC_ARTICLES,
  ArtopediaAcademicArticle,
  EDITORIAL_STATUS_MAP,
  getArtopediaArticlePath,
} from './artopediaArticleSystem';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  getArtopediaCountryPath,
  getArtopediaTerritoryPath,
} from './artopediaCountries';
import {
  KNOWLEDGE_PILLARS,
  WORLD_ART_REGIONS,
  KnowledgePillar,
  WorldArtRegion,
} from './artopediaData';

export const ARTOPEDIA_SEARCH_BASE_PATH = `${ARTOPEDIA_BASE_PATH}/search`;

/**
 * All 14 canonical search categories supported by the Artopedia Global Search & Discovery Engine.
 */
export type SearchContentType =
  | 'encyclopedia-volumes'
  | 'disciplines'
  | 'sub-disciplines'
  | 'art-forms'
  | 'styles-movements'
  | 'techniques-methodologies'
  | 'artists-masters'
  | 'countries-regions'
  | 'cultural-traditions'
  | 'materials-instruments'
  | 'historical-periods'
  | 'academic-articles'
  | 'glossary-terminology'
  | 'art-institutions-schools';

export const SEARCH_CONTENT_TYPE_ORDER: SearchContentType[] = [
  'encyclopedia-volumes',
  'disciplines',
  'sub-disciplines',
  'art-forms',
  'styles-movements',
  'techniques-methodologies',
  'artists-masters',
  'countries-regions',
  'cultural-traditions',
  'materials-instruments',
  'historical-periods',
  'academic-articles',
  'glossary-terminology',
  'art-institutions-schools',
];

export const SEARCH_CONTENT_TYPE_LABELS: Record<SearchContentType, string> = {
  'encyclopedia-volumes': 'Encyclopedia Volumes',
  disciplines: 'Disciplines',
  'sub-disciplines': 'Sub-disciplines',
  'art-forms': 'Art Forms',
  'styles-movements': 'Styles & Movements',
  'techniques-methodologies': 'Techniques & Methodologies',
  'artists-masters': 'Artists & Masters',
  'countries-regions': 'Countries & Regions',
  'cultural-traditions': 'Cultural Traditions',
  'materials-instruments': 'Materials & Instruments',
  'historical-periods': 'Historical Periods',
  'academic-articles': 'Academic Articles',
  'glossary-terminology': 'Glossary & Terminology',
  'art-institutions-schools': 'Art Institutions & Schools',
};

export type SearchSortMode = 'relevance' | 'alphabetical' | 'recently-updated';

export type SearchRecordNavigationTarget =
  | { kind: 'volume'; volumeSlug: string }
  | { kind: 'discipline'; volumeSlug: string; disciplineSlug: string }
  | { kind: 'article'; articleSlug: string }
  | { kind: 'country'; countrySlug: string }
  | { kind: 'territory'; territorySlug: string }
  | { kind: 'region'; region: WorldArtRegion }
  | { kind: 'pillar'; pillar: KnowledgePillar };

/**
 * Unified Searchable Index Record derived dynamically from existing Artopedia data sources.
 * Zero duplicate databases; only approved public records are indexed.
 */
export interface ArtopediaSearchRecord {
  id: string;
  title: string;
  alternativeTitles: string[];
  contentType: SearchContentType;
  description: string;
  keywords: string[];
  volumeId: string | null;
  volumeTitle: string | null;
  volumeSlug: string | null;
  disciplineId: string | null;
  disciplineTitle: string | null;
  disciplineSlug: string | null;
  countryIds: string[];
  countryNames: string[];
  regionIds: string[];
  regionNames: string[];
  historicalPeriod: string | null;
  traditions: TraditionScope[];
  relatedRecordIds: string[];
  publicationStatus: string;
  canonicalUrl: string;
  lastUpdated: string;
  image?: string;
  imageAlt?: string;
  flag?: string;
  target: SearchRecordNavigationTarget;
}

export interface SearchFilterState {
  contentType: SearchContentType | 'all';
  volumeId: string | 'all';
  disciplineId: string | 'all';
  countryId: string | 'all';
  regionId: string | 'all';
  historicalPeriod: string | 'all';
  tradition: TraditionScope | 'all';
  publicationStatus: string | 'all';
}

export const EMPTY_SEARCH_FILTERS: SearchFilterState = {
  contentType: 'all',
  volumeId: 'all',
  disciplineId: 'all',
  countryId: 'all',
  regionId: 'all',
  historicalPeriod: 'all',
  tradition: 'all',
  publicationStatus: 'all',
};

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

export interface SearchFacets {
  contentTypes: FacetOption[];
  volumes: FacetOption[];
  disciplines: FacetOption[];
  countries: FacetOption[];
  regions: FacetOption[];
  historicalPeriods: FacetOption[];
  traditions: FacetOption[];
  publicationStatuses: FacetOption[];
}

export interface ScoredSearchResult {
  record: ArtopediaSearchRecord;
  score: number;
  matchReason: string;
}

export interface ArtopediaSearchResponse {
  query: string;
  totalMatches: number;
  results: ScoredSearchResult[];
  facets: SearchFacets;
  relatedRecords: ArtopediaSearchRecord[];
  indexedPublicCount: number;
  excludedUnpublishedCount: number;
}

/**
 * Curated spelling variants, transliterations, and verified domain synonyms
 * used exclusively to expand query matching against existing Artopedia records.
 */
const QUERY_SYNONYM_GROUPS: string[][] = [
  ['watercolour', 'watercolor', 'aquarelle', 'gouache'],
  ['colour', 'color', 'pigment', 'pigments'],
  ['theatre', 'theater', 'drama', 'dramatic', 'stage'],
  ['carnatic', 'karnatak', 'karnatic', 'south indian classical music', 'raga', 'tala'],
  ['hindustani', 'north indian classical music', 'raga', 'tala'],
  ['bharatanatyam', 'bharata natyam', 'abhinaya', 'natya shastra', 'natyasastra', 'indian classical dance'],
  ['madhubani', 'mithila', 'folk painting', 'traditional painting', 'tribal art'],
  ['modelling', 'modeling', '3d'],
  ['ceramics', 'pottery', 'clay', 'porcelain', 'stoneware', 'kiln'],
  ['textile', 'textiles', 'weaving', 'handloom', 'loom', 'embroidery', 'fabric', 'cloth'],
  ['calligraphy', 'lettering', 'typography', 'script', 'shodo', 'khatt'],
  ['sculpture', 'carving', 'bronze', 'stone', 'statue'],
  ['cinema', 'film', 'filmmaking', 'cinematography', 'movies', 'motion pictures'],
  ['photography', 'photo', 'imaging', 'darkroom', 'camera'],
  ['architecture', 'spatial', 'urban design', 'building', 'heritage architecture'],
  ['indigenous', 'tribal', 'folk', 'traditional', 'heritage', 'ancestral'],
  ['turkiye', 'turkey'],
  ['viet nam', 'vietnam'],
  ['cote d ivoire', 'ivory coast'],
  ['eswatini', 'swaziland'],
  ['cabo verde', 'cape verde'],
  ['myanmar', 'burma'],
  ['czechia', 'czech republic'],
  ['holy see', 'vatican', 'vatican city'],
  ['united states', 'usa', 'us', 'america'],
  ['united kingdom', 'uk', 'britain', 'great britain'],
  ['south korea', 'korea', 'republic of korea'],
];

const normalizeText = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const expandQueryTerms = (rawQuery: string): { normalized: string; tokens: string[]; expandedTerms: string[] } => {
  const normalized = normalizeText(rawQuery);
  if (!normalized) {
    return { normalized: '', tokens: [], expandedTerms: [] };
  }

  const tokens = normalized.split(' ').filter((t) => t.length >= 2);
  const expanded = new Set<string>([normalized, ...tokens]);

  for (const group of QUERY_SYNONYM_GROUPS) {
    const normGroup = group.map(normalizeText);
    const matchesGroup = normGroup.some(
      (term) =>
        normalized === term ||
        normalized.includes(term) ||
        tokens.some((tok) => tok === term)
    );
    if (matchesGroup) {
      for (const term of normGroup) {
        if (term) expanded.add(term);
      }
    }
  }

  return {
    normalized,
    tokens,
    expandedTerms: Array.from(expanded),
  };
};

const classifyDisciplineContentType = (record: DisciplineRecord): SearchContentType => {
  if (record.entityKind === 'technique') return 'techniques-methodologies';
  if (record.entityKind === 'style-tradition' || record.entityKind === 'movement') {
    return 'styles-movements';
  }
  if (record.entityKind === 'art-form') return 'art-forms';
  if (record.level === 'L2') return 'disciplines';
  if (record.level === 'L3') return 'sub-disciplines';
  if (record.level === 'L4' || record.level === 'L6') return 'art-forms';
  if (record.level === 'L5') return 'styles-movements';
  return 'disciplines';
};

const mapPillarContentType = (pillarId: string): SearchContentType => {
  switch (pillarId) {
    case 'art-history-movements':
      return 'historical-periods';
    case 'art-forms-specialisations':
      return 'art-forms';
    case 'techniques-methodologies':
      return 'techniques-methodologies';
    case 'famous-artists-masters':
      return 'artists-masters';
    case 'materials-instruments':
      return 'materials-instruments';
    case 'art-glossary':
      return 'glossary-terminology';
    case 'art-education-learning':
      return 'art-institutions-schools';
    default:
      return 'encyclopedia-volumes';
  }
};

const mapArticleContentType = (article: ArtopediaAcademicArticle): SearchContentType => {
  switch (article.articleType) {
    case 'major-discipline':
      return 'disciplines';
    case 'sub-discipline':
      return 'sub-disciplines';
    case 'individual-art-form':
      return 'art-forms';
    case 'artistic-style':
    case 'historical-movement':
      return 'styles-movements';
    case 'technique-methodology':
      return 'techniques-methodologies';
    case 'cultural-tradition':
      return 'cultural-traditions';
    case 'materials-instruments':
      return 'materials-instruments';
    case 'historical-period':
      return 'historical-periods';
    case 'artist-biography':
      return 'artists-masters';
    default:
      return 'academic-articles';
  }
};

interface BuiltSearchIndex {
  records: ArtopediaSearchRecord[];
  byId: Map<string, ArtopediaSearchRecord>;
  excludedUnpublishedCount: number;
}

let CACHED_INDEX: BuiltSearchIndex | null = null;

/**
 * Builds and caches the unified public search index directly from existing Artopedia records.
 * Enforces editorial gating: draft, under-review, rejected, and unpublished manuscripts
 * are strictly excluded from public search results.
 */
export const getArtopediaSearchIndex = (): BuiltSearchIndex => {
  if (CACHED_INDEX) return CACHED_INDEX;

  const volumeMap = new Map<string, ArtopediaVolumeConfig>(
    ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v])
  );

  const records: ArtopediaSearchRecord[] = [];
  let excludedUnpublishedCount = 0;

  // 1. Encyclopedia Volumes (15 public volumes)
  for (const vol of ARTOPEDIA_VOLUMES_CONFIG) {
    records.push({
      id: vol.id,
      title: `${vol.volumeNumber}: ${vol.title}`,
      alternativeTitles: [vol.title, vol.shortTitle, vol.volumeNumber],
      contentType: 'encyclopedia-volumes',
      description: vol.description,
      keywords: [...vol.knowledgeAreas, vol.family, vol.slug],
      volumeId: vol.id,
      volumeTitle: vol.title,
      volumeSlug: vol.slug,
      disciplineId: null,
      disciplineTitle: null,
      disciplineSlug: null,
      countryIds: [],
      countryNames: [],
      regionIds: [],
      regionNames: [],
      historicalPeriod: null,
      traditions: [],
      relatedRecordIds: [...vol.relatedVolumeIds],
      publicationStatus: vol.publicationStatus,
      canonicalUrl: vol.routePath,
      lastUpdated: '2026-01-15',
      image: vol.image,
      imageAlt: vol.imageAlt,
      target: { kind: 'volume', volumeSlug: vol.slug },
    });
  }

  // 2. Canonical Discipline Classification Hierarchy (L2 – L6)
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    const vol = volumeMap.get(disc.primaryVolumeId);
    const parentDisc = disc.parentId ? getDisciplineById(disc.parentId) : null;
    const relatedIds = new Set<string>([
      disc.primaryVolumeId,
      ...disc.relatedVolumeIds,
      ...disc.relatedDisciplineIds,
    ]);
    if (disc.parentId) relatedIds.add(disc.parentId);

    records.push({
      id: disc.id,
      title: disc.title,
      alternativeTitles: disc.alternativeNames.map((a) => a.term),
      contentType: classifyDisciplineContentType(disc),
      description: disc.introduction,
      keywords: [
        disc.code,
        disc.level,
        disc.entityKind,
        ...disc.traditions.map((t) => TRADITION_LABELS[t]),
        ...disc.relatedTechniques,
        ...disc.relatedEncyclopediaSubjects,
        ...disc.countryAssociations,
      ],
      volumeId: disc.primaryVolumeId,
      volumeTitle: vol?.title || null,
      volumeSlug: disc.primaryVolumeSlug,
      disciplineId: disc.level === 'L2' ? disc.id : parentDisc?.id || disc.id,
      disciplineTitle: disc.level === 'L2' ? disc.title : parentDisc?.title || disc.title,
      disciplineSlug: disc.level === 'L2' ? disc.slug : parentDisc?.slug || disc.slug,
      countryIds: [],
      countryNames: [...disc.countryAssociations],
      regionIds: [],
      regionNames: [],
      historicalPeriod: null,
      traditions: [...disc.traditions],
      relatedRecordIds: Array.from(relatedIds),
      publicationStatus: disc.researchStatus,
      canonicalUrl: getArtopediaDisciplinePath(disc.primaryVolumeSlug, disc.slug),
      lastUpdated: '2026-01-20',
      target: {
        kind: 'discipline',
        volumeSlug: disc.primaryVolumeSlug,
        disciplineSlug: disc.slug,
      },
    });
  }

  // 3. Global 195 Sovereign States Master Database
  for (const country of ARTOPEDIA_COUNTRIES) {
    const regionKey = `un-region-${country.unRegion.toLowerCase()}`;
    records.push({
      id: country.id,
      title: country.commonName,
      alternativeTitles:
        country.officialName !== country.commonName
          ? [country.officialName, country.iso2, country.iso3]
          : [country.iso2, country.iso3],
      contentType: 'countries-regions',
      description: `${country.officialName} (${country.unRegion} · ${country.subregion}). ${country.geographicDescription}`,
      keywords: [
        country.iso2,
        country.iso3,
        country.unRegion,
        country.subregion,
        country.capital,
        ...country.languages,
        country.unStatus === 'un-observer-state' ? 'UN Observer State' : 'UN Member State',
      ],
      volumeId: 'artopedia-vol-14',
      volumeTitle: volumeMap.get('artopedia-vol-14')?.title || null,
      volumeSlug: 'cultural-folk-indigenous-arts',
      disciplineId: null,
      disciplineTitle: null,
      disciplineSlug: null,
      countryIds: [country.id],
      countryNames: [country.commonName],
      regionIds: [regionKey],
      regionNames: [country.unRegion, country.subregion],
      historicalPeriod: null,
      traditions: ['global'],
      relatedRecordIds: ['artopedia-vol-14'],
      publicationStatus: country.researchStatus,
      canonicalUrl: getArtopediaCountryPath(country.slug),
      lastUpdated: '2026-02-01',
      flag: country.flag,
      target: { kind: 'country', countrySlug: country.slug },
    });
  }

  // 4. Separate Dependent Territories & Other Geographic Entities Registry
  for (const entity of ARTOPEDIA_GEOGRAPHIC_ENTITIES) {
    const regionKey = `un-region-${entity.unRegion.toLowerCase()}`;
    records.push({
      id: entity.id,
      title: entity.commonName,
      alternativeTitles:
        entity.officialName !== entity.commonName
          ? [entity.officialName, entity.iso2, entity.iso3]
          : [entity.iso2, entity.iso3],
      contentType: 'countries-regions',
      description: `${entity.statusLabel} (${entity.unRegion} · ${entity.subregion}). ${entity.geographicDescription}`,
      keywords: [
        entity.iso2,
        entity.iso3,
        entity.statusLabel,
        entity.unRegion,
        entity.subregion,
        entity.capitalOrCenter,
        ...entity.languages,
      ],
      volumeId: 'artopedia-vol-14',
      volumeTitle: volumeMap.get('artopedia-vol-14')?.title || null,
      volumeSlug: 'cultural-folk-indigenous-arts',
      disciplineId: null,
      disciplineTitle: null,
      disciplineSlug: null,
      countryIds: [],
      countryNames: [entity.commonName],
      regionIds: [regionKey],
      regionNames: [entity.unRegion, entity.subregion],
      historicalPeriod: null,
      traditions: ['global'],
      relatedRecordIds: ['artopedia-vol-14'],
      publicationStatus: entity.researchStatus,
      canonicalUrl: getArtopediaTerritoryPath(entity.slug),
      lastUpdated: '2026-02-01',
      flag: entity.flag,
      target: { kind: 'territory', territorySlug: entity.slug },
    });
  }

  // 5. Cultural Regions & Living Heritage Syntheses (7 World Art Regions)
  for (const region of WORLD_ART_REGIONS) {
    const normalizedContinent = region.continent.includes('Asia')
      ? 'Asia'
      : region.continent.includes('America')
        ? 'Americas'
        : region.continent;
    const regionKey = `un-region-${normalizedContinent.toLowerCase()}`;
    records.push({
      id: `AO-REG-${region.id.toUpperCase()}`,
      title: `${region.title} — Cultural & Artistic Traditions`,
      alternativeTitles: [region.title, region.continent],
      contentType: 'cultural-traditions',
      description: region.summary,
      keywords: [
        region.continent,
        ...region.classicalTraditions,
        ...region.indigenousTraditions,
        ...region.contemporaryDirections,
        ...region.notableCenters,
      ],
      volumeId: 'artopedia-vol-14',
      volumeTitle: volumeMap.get('artopedia-vol-14')?.title || null,
      volumeSlug: 'cultural-folk-indigenous-arts',
      disciplineId: null,
      disciplineTitle: null,
      disciplineSlug: null,
      countryIds: [],
      countryNames: [],
      regionIds: [regionKey],
      regionNames: [normalizedContinent, region.title],
      historicalPeriod: 'Classical to Contemporary',
      traditions: ['classical', 'folk', 'indigenous', 'contemporary'],
      relatedRecordIds: ['artopedia-vol-14', 'artopedia-vol-01', 'artopedia-vol-02'],
      publicationStatus: 'Editorial Directory Open',
      canonicalUrl: `${ARTOPEDIA_BASE_PATH}#artopedia-world`,
      lastUpdated: '2026-01-18',
      target: { kind: 'region', region },
    });
  }

  // 6. Seven Structured Knowledge Pathways (History, Techniques, Masters, Materials, Glossary, Education)
  for (const pillar of KNOWLEDGE_PILLARS) {
    records.push({
      id: `AO-KNW-${pillar.indexLabel}`,
      title: pillar.title,
      alternativeTitles: [pillar.subtitle],
      contentType: mapPillarContentType(pillar.id),
      description: pillar.description,
      keywords: [...pillar.referenceTopics, pillar.plannedScope, pillar.slug],
      volumeId: null,
      volumeTitle: null,
      volumeSlug: null,
      disciplineId: null,
      disciplineTitle: null,
      disciplineSlug: null,
      countryIds: [],
      countryNames: [],
      regionIds: [],
      regionNames: [],
      historicalPeriod:
        pillar.id === 'art-history-movements' ? 'Prehistoric to Contemporary' : null,
      traditions: ['classical', 'contemporary', 'global'],
      relatedRecordIds: ['artopedia-vol-01', 'artopedia-vol-08', 'artopedia-vol-14'],
      publicationStatus: 'Editorial Directory Open',
      canonicalUrl: `${ARTOPEDIA_BASE_PATH}#artopedia-knowledge`,
      lastUpdated: '2026-01-16',
      target: { kind: 'pillar', pillar },
    });
  }

  // 7. Standard Academic Encyclopedia Articles (STRICTLY GATED: public approved only)
  for (const article of ARTOPEDIA_ACADEMIC_ARTICLES) {
    const statusMeta = EDITORIAL_STATUS_MAP[article.editorialStatus];
    if (!statusMeta?.searchIndexingAllowed) {
      excludedUnpublishedCount += 1;
      continue;
    }

    const vol = volumeMap.get(article.volumeId);
    const parentDisc = getDisciplineById(article.parentDisciplineId);
    const relatedIds = new Set<string>([
      article.volumeId,
      article.parentDisciplineId,
      ...article.associatedArtFormIds,
    ]);
    if (article.subDisciplineId) relatedIds.add(article.subDisciplineId);

    records.push({
      id: article.id,
      title: article.title,
      alternativeTitles: [...article.alternativeNames],
      contentType: mapArticleContentType(article),
      description: article.abstract.summary,
      keywords: [
        ...article.keywords,
        ...article.culturalTraditions,
        ...article.countryAssociations,
        article.articleType,
      ],
      volumeId: article.volumeId,
      volumeTitle: vol?.title || null,
      volumeSlug: article.volumeSlug,
      disciplineId: article.parentDisciplineId,
      disciplineTitle: parentDisc?.title || null,
      disciplineSlug: article.parentDisciplineSlug,
      countryIds: [],
      countryNames: [...article.countryAssociations],
      regionIds: [],
      regionNames: [...article.culturalTraditions],
      historicalPeriod: null,
      traditions: ['classical', 'global'],
      relatedRecordIds: Array.from(relatedIds),
      publicationStatus: statusMeta.label,
      canonicalUrl: getArtopediaArticlePath(article.slug),
      lastUpdated: article.lastReviewedDate || article.originalPublicationDate || '2026-02-01',
      image: article.coverImage,
      imageAlt: article.coverImageAlt,
      target: { kind: 'article', articleSlug: article.slug },
    });
  }

  const byId = new Map<string, ArtopediaSearchRecord>(records.map((r) => [r.id, r]));
  CACHED_INDEX = { records, byId, excludedUnpublishedCount };
  return CACHED_INDEX;
};

const matchesFilters = (
  record: ArtopediaSearchRecord,
  filters: SearchFilterState,
  omitKey?: keyof SearchFilterState
): boolean => {
  if (
    omitKey !== 'contentType' &&
    filters.contentType !== 'all' &&
    record.contentType !== filters.contentType
  ) {
    return false;
  }
  if (
    omitKey !== 'volumeId' &&
    filters.volumeId !== 'all' &&
    record.volumeId !== filters.volumeId
  ) {
    return false;
  }
  if (
    omitKey !== 'disciplineId' &&
    filters.disciplineId !== 'all' &&
    record.disciplineId !== filters.disciplineId
  ) {
    return false;
  }
  if (
    omitKey !== 'countryId' &&
    filters.countryId !== 'all' &&
    !record.countryIds.includes(filters.countryId)
  ) {
    return false;
  }
  if (
    omitKey !== 'regionId' &&
    filters.regionId !== 'all' &&
    !record.regionIds.includes(filters.regionId)
  ) {
    return false;
  }
  if (
    omitKey !== 'historicalPeriod' &&
    filters.historicalPeriod !== 'all' &&
    record.historicalPeriod !== filters.historicalPeriod
  ) {
    return false;
  }
  if (
    omitKey !== 'tradition' &&
    filters.tradition !== 'all' &&
    !record.traditions.includes(filters.tradition)
  ) {
    return false;
  }
  if (
    omitKey !== 'publicationStatus' &&
    filters.publicationStatus !== 'all' &&
    record.publicationStatus !== filters.publicationStatus
  ) {
    return false;
  }
  return true;
};

const scoreRecordAgainstQuery = (
  record: ArtopediaSearchRecord,
  normalizedQuery: string,
  tokens: string[],
  expandedTerms: string[]
): { score: number; matchReason: string } => {
  if (!normalizedQuery) {
    return { score: 1, matchReason: 'Directory Browse' };
  }

  const titleNorm = normalizeText(record.title);
  const altNorms = record.alternativeTitles.map(normalizeText).filter(Boolean);
  const keywordsNorm = normalizeText(record.keywords.join(' '));
  const descNorm = normalizeText(record.description);
  const contextNorm = normalizeText(
    [
      record.volumeTitle || '',
      record.disciplineTitle || '',
      ...record.countryNames,
      ...record.regionNames,
    ].join(' ')
  );

  let score = 0;
  let matchReason = '';

  // 1. Exact title match
  if (titleNorm === normalizedQuery) {
    score += 120;
    matchReason = 'Exact Title Match';
  } else if (titleNorm.startsWith(normalizedQuery)) {
    score += 95;
    matchReason = 'Title Prefix Match';
  } else if (titleNorm.includes(normalizedQuery)) {
    score += 80;
    matchReason = 'Title Match';
  }

  // 2. Alternative name / transliteration / ISO code exact & partial match
  for (const alt of altNorms) {
    if (alt === normalizedQuery) {
      score += 105;
      if (!matchReason) matchReason = 'Alternative Name / Code Match';
    } else if (alt.includes(normalizedQuery)) {
      score += 70;
      if (!matchReason) matchReason = 'Alternative Name Match';
    }
  }

  // 3. Multi-token title coverage
  if (tokens.length > 1) {
    const matchedTitleTokens = tokens.filter((t) => titleNorm.includes(t)).length;
    if (matchedTitleTokens === tokens.length) {
      score += 65;
      if (!matchReason) matchReason = 'Full Phrase Match';
    } else if (matchedTitleTokens > 0) {
      score += matchedTitleTokens * 22;
      if (!matchReason) matchReason = 'Partial Title Match';
    }
  }

  // 4. Expanded synonym & spelling-variant matching (e.g., watercolor <-> watercolour)
  for (const term of expandedTerms) {
    if (term === normalizedQuery) continue;
    if (titleNorm === term) {
      score += 85;
      if (!matchReason) matchReason = 'Spelling / Synonym Match';
    } else if (titleNorm.includes(term)) {
      score += 48;
      if (!matchReason) matchReason = 'Related Terminology Match';
    } else if (altNorms.some((a) => a.includes(term))) {
      score += 40;
      if (!matchReason) matchReason = 'Alternative Term Match';
    } else if (keywordsNorm.includes(term)) {
      score += 24;
      if (!matchReason) matchReason = 'Keyword & Concept Match';
    }
  }

  // 5. Keywords, context (country/region/volume/discipline), and description matching
  if (keywordsNorm.includes(normalizedQuery)) {
    score += 42;
    if (!matchReason) matchReason = 'Keyword Match';
  }
  if (contextNorm.includes(normalizedQuery)) {
    score += 32;
    if (!matchReason) matchReason = 'Volume / Regional Match';
  }
  if (descNorm.includes(normalizedQuery)) {
    score += 20;
    if (!matchReason) matchReason = 'Description Match';
  }

  // 6. Individual token coverage across combined searchable text
  if (tokens.length > 0) {
    const combined = `${titleNorm} ${altNorms.join(' ')} ${keywordsNorm} ${contextNorm} ${descNorm}`;
    const matchedTokens = tokens.filter((t) => combined.includes(t)).length;
    if (matchedTokens === tokens.length) {
      score += 18;
    } else if (matchedTokens > 0 && score === 0) {
      // Only award partial token hits if at least half the tokens match
      if (matchedTokens >= Math.ceil(tokens.length / 2)) {
        score += matchedTokens * 10;
        if (!matchReason) matchReason = 'Partial Keyword Match';
      }
    }
  }

  return { score, matchReason: matchReason || 'Related Match' };
};

const buildFacets = (
  queryMatchedRecords: ArtopediaSearchRecord[],
  filters: SearchFilterState
): SearchFacets => {
  const countMap = (
    items: ArtopediaSearchRecord[],
    extractor: (r: ArtopediaSearchRecord) => { value: string; label: string }[]
  ): FacetOption[] => {
    const map = new Map<string, { label: string; count: number }>();
    for (const r of items) {
      for (const entry of extractor(r)) {
        const prev = map.get(entry.value);
        if (prev) {
          prev.count += 1;
        } else {
          map.set(entry.value, { label: entry.label, count: 1 });
        }
      }
    }
    return Array.from(map.entries())
      .map(([value, meta]) => ({ value, label: meta.label, count: meta.count }))
      .filter((opt) => opt.count > 0)
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  };

  const forContentType = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'contentType'));
  const forVolume = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'volumeId'));
  const forDiscipline = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'disciplineId'));
  const forCountry = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'countryId'));
  const forRegion = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'regionId'));
  const forPeriod = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'historicalPeriod'));
  const forTradition = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'tradition'));
  const forStatus = queryMatchedRecords.filter((r) => matchesFilters(r, filters, 'publicationStatus'));

  const contentTypesRaw = countMap(forContentType, (r) => [
    { value: r.contentType, label: SEARCH_CONTENT_TYPE_LABELS[r.contentType] },
  ]);
  // Preserve canonical 14-category order when counts are present
  const contentTypes = contentTypesRaw.sort(
    (a, b) =>
      SEARCH_CONTENT_TYPE_ORDER.indexOf(a.value as SearchContentType) -
      SEARCH_CONTENT_TYPE_ORDER.indexOf(b.value as SearchContentType)
  );

  return {
    contentTypes,
    volumes: countMap(forVolume, (r) =>
      r.volumeId && r.volumeTitle ? [{ value: r.volumeId, label: r.volumeTitle }] : []
    ),
    disciplines: countMap(forDiscipline, (r) =>
      r.disciplineId && r.disciplineTitle
        ? [{ value: r.disciplineId, label: r.disciplineTitle }]
        : []
    ).slice(0, 24),
    countries: countMap(forCountry, (r) =>
      r.countryIds.map((id, idx) => ({
        value: id,
        label: r.countryNames[idx] || id,
      }))
    ).slice(0, 24),
    regions: countMap(forRegion, (r) =>
      r.regionIds.map((id, idx) => ({
        value: id,
        label: r.regionNames[idx] || id,
      }))
    ),
    historicalPeriods: countMap(forPeriod, (r) =>
      r.historicalPeriod ? [{ value: r.historicalPeriod, label: r.historicalPeriod }] : []
    ),
    traditions: countMap(forTradition, (r) =>
      r.traditions.map((t) => ({ value: t, label: TRADITION_LABELS[t] }))
    ),
    publicationStatuses: countMap(forStatus, (r) => [
      { value: r.publicationStatus, label: r.publicationStatus },
    ]),
  };
};

/**
 * Derive verified Related Knowledge Suggestions purely from explicit relationships
 * (`relatedRecordIds`, shared `volumeId`, shared `disciplineId`) — zero fabricated links.
 */
export const getRelatedKnowledgeForRecords = (
  seedRecords: ArtopediaSearchRecord[],
  limit = 6
): ArtopediaSearchRecord[] => {
  const { byId } = getArtopediaSearchIndex();
  const seedIds = new Set(seedRecords.map((r) => r.id));
  const candidateScores = new Map<string, number>();

  for (const seed of seedRecords.slice(0, 8)) {
    for (const relId of seed.relatedRecordIds) {
      if (seedIds.has(relId)) continue;
      if (!byId.has(relId)) continue;
      candidateScores.set(relId, (candidateScores.get(relId) || 0) + 3);
    }
    if (seed.disciplineId && !seedIds.has(seed.disciplineId) && byId.has(seed.disciplineId)) {
      candidateScores.set(
        seed.disciplineId,
        (candidateScores.get(seed.disciplineId) || 0) + 2
      );
    }
    if (seed.volumeId && !seedIds.has(seed.volumeId) && byId.has(seed.volumeId)) {
      candidateScores.set(seed.volumeId, (candidateScores.get(seed.volumeId) || 0) + 1);
    }
  }

  return Array.from(candidateScores.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => byId.get(id)!)
    .filter(Boolean);
};

/**
 * Derive verified Related Knowledge Suggestions for an Academic Article Page
 * from its linked volume, parent discipline, sub-discipline, associated art forms, and related disciplines.
 */
export const getRelatedKnowledgeForArticle = (
  article: ArtopediaAcademicArticle,
  limit = 6
): ArtopediaSearchRecord[] => {
  const { byId } = getArtopediaSearchIndex();
  const seen = new Set<string>([article.id]);
  const orderedIds: string[] = [];

  const pushIfIndexed = (id?: string | null) => {
    if (!id || seen.has(id) || !byId.has(id)) return;
    seen.add(id);
    orderedIds.push(id);
  };

  pushIfIndexed(article.parentDisciplineId);
  pushIfIndexed(article.subDisciplineId);
  for (const artFormId of article.associatedArtFormIds) {
    pushIfIndexed(artFormId);
  }

  // Pull verified related disciplines from parent & sub discipline records
  const parentDisc = getDisciplineById(article.parentDisciplineId);
  if (parentDisc) {
    for (const relId of parentDisc.relatedDisciplineIds) {
      pushIfIndexed(relId);
    }
  }
  if (article.subDisciplineId) {
    const subDisc = getDisciplineById(article.subDisciplineId);
    if (subDisc) {
      for (const relId of subDisc.relatedDisciplineIds) {
        pushIfIndexed(relId);
      }
    }
  }

  pushIfIndexed(article.volumeId);

  return orderedIds
    .slice(0, limit)
    .map((id) => byId.get(id)!)
    .filter(Boolean);
};

export interface QueryArtopediaSearchOptions {
  query: string;
  filters?: Partial<SearchFilterState>;
  sortBy?: SearchSortMode;
}

export const queryArtopediaSearch = ({
  query,
  filters = {},
  sortBy = 'relevance',
}: QueryArtopediaSearchOptions): ArtopediaSearchResponse => {
  const index = getArtopediaSearchIndex();
  const activeFilters: SearchFilterState = {
    ...EMPTY_SEARCH_FILTERS,
    ...filters,
  };

  const { normalized, tokens, expandedTerms } = expandQueryTerms(query);

  // Step 1: Score all public records against query
  const scoredBase: ScoredSearchResult[] = [];
  for (const record of index.records) {
    const { score, matchReason } = scoreRecordAgainstQuery(
      record,
      normalized,
      tokens,
      expandedTerms
    );
    if (!normalized || score > 0) {
      scoredBase.push({ record, score, matchReason });
    }
  }

  // Step 2: Verified relationship boost (when a strong match exists, elevate directly linked records slightly)
  if (normalized && scoredBase.length > 0) {
    const topMatches = scoredBase
      .filter((s) => s.score >= 70)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const existingIds = new Set(scoredBase.map((s) => s.record.id));
    for (const top of topMatches) {
      for (const relId of top.record.relatedRecordIds) {
        const relRec = index.byId.get(relId);
        if (!relRec) continue;
        if (existingIds.has(relId)) {
          const hit = scoredBase.find((s) => s.record.id === relId);
          if (hit) hit.score += 12;
        } else {
          existingIds.add(relId);
          scoredBase.push({
            record: relRec,
            score: 18,
            matchReason: `Related to ${top.record.title}`,
          });
        }
      }
    }
  }

  // Step 3: Build dynamic facets using ONLY matched records that have real data
  const facets = buildFacets(
    scoredBase.map((s) => s.record),
    activeFilters
  );

  // Step 4: Apply active filters
  const filtered = scoredBase.filter((item) => matchesFilters(item.record, activeFilters));

  // Step 5: Sort strictly by Relevance, Alphabetical, or Recently Updated (no invented popularity)
  filtered.sort((a, b) => {
    if (sortBy === 'alphabetical') {
      return a.record.title.localeCompare(b.record.title);
    }
    if (sortBy === 'recently-updated') {
      const dateCmp = b.record.lastUpdated.localeCompare(a.record.lastUpdated);
      if (dateCmp !== 0) return dateCmp;
      return b.score - a.score || a.record.title.localeCompare(b.record.title);
    }
    // Relevance (default)
    if (b.score !== a.score) return b.score - a.score;
    return a.record.title.localeCompare(b.record.title);
  });

  // Step 6: Compute verified related knowledge suggestions
  const relatedRecords = getRelatedKnowledgeForRecords(
    filtered.slice(0, 10).map((f) => f.record),
    6
  );

  return {
    query: query.trim(),
    totalMatches: filtered.length,
    results: filtered,
    facets,
    relatedRecords,
    indexedPublicCount: index.records.length,
    excludedUnpublishedCount: index.excludedUnpublishedCount,
  };
};

/**
 * Instant autocomplete helper returning up to `limit` top scored public records.
 */
export const getArtopediaAutocompleteSuggestions = (
  query: string,
  limit = 8
): ScoredSearchResult[] => {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const res = queryArtopediaSearch({ query: trimmed, sortBy: 'relevance' });
  return res.results.slice(0, limit);
};

export const SUGGESTED_SEARCH_TERMS: string[] = [
  'Watercolour',
  'Carnatic Music',
  'Painting',
  'Botanical Illustration',
  'Ceramics',
  'Architecture',
  'Folk Dance',
  'India',
  'Japan',
  'Calligraphy',
];

const RECENT_SEARCHES_KEY = 'artopedia_recent_searches_v1';
const MAX_RECENT_SEARCHES = 6;

export const loadRecentSearches = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
};

export const saveRecentSearch = (term: string): string[] => {
  const clean = term.trim();
  if (!clean || typeof window === 'undefined') return loadRecentSearches();
  try {
    const existing = loadRecentSearches().filter(
      (item) => item.toLowerCase() !== clean.toLowerCase()
    );
    const updated = [clean, ...existing].slice(0, MAX_RECENT_SEARCHES);
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const removeRecentSearch = (term: string): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const updated = loadRecentSearches().filter(
      (item) => item.toLowerCase() !== term.toLowerCase()
    );
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
};

export const clearRecentSearches = (): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // ignore storage errors in restricted browsing modes
  }
};

/**
 * Build canonical `/art-encyclopedia/search?q=...` URL with optional content-type filter.
 */
export const getArtopediaSearchPath = (
  query: string,
  contentType?: SearchContentType | 'all'
): string => {
  const params = new URLSearchParams();
  const trimmed = query.trim();
  if (trimmed) params.set('q', trimmed);
  if (contentType && contentType !== 'all') params.set('type', contentType);
  const qs = params.toString();
  return qs ? `${ARTOPEDIA_SEARCH_BASE_PATH}?${qs}` : ARTOPEDIA_SEARCH_BASE_PATH;
};

export const parseArtopediaSearchRouteFromPath = (
  pathname: string,
  search: string
): {
  isSearchRoute: boolean;
  query: string;
  initialContentType: SearchContentType | 'all';
} => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();
  if (clean !== ARTOPEDIA_SEARCH_BASE_PATH) {
    return { isSearchRoute: false, query: '', initialContentType: 'all' };
  }
  const params = new URLSearchParams(search || '');
  const query = params.get('q') || '';
  const rawType = params.get('type') as SearchContentType | null;
  const initialContentType =
    rawType && SEARCH_CONTENT_TYPE_ORDER.includes(rawType) ? rawType : 'all';

  return {
    isSearchRoute: true,
    query,
    initialContentType,
  };
};
