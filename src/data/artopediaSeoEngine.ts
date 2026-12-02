/**
 * Centralised SEO, OpenGraph, Indexing Policy & Schema.org JSON-LD Engine
 * for Artopedia – Global Encyclopedia of Arts.
 *
 * Pure TypeScript (zero asset/browser-only imports) so it runs identically on
 * both the Node/Express server (HTML meta injection, sitemaps, robots, API)
 * and the React client (dynamic SPA <head> synchronization & CMS SEO Studio).
 */

import type {
  CmsArticleRecord,
  CmsContributorProfile,
  CmsCountryMetadataOverride,
  CmsDisciplineOverride,
  CmsSeoIndexingStatus,
  CmsSeoMetadataRecord,
  CmsSeoOverride,
  CmsSeoPageType,
  CmsVolumeOverride,
} from '../types/artopediaCmsTypes.ts';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CORE,
  LEGACY_VOLUME_SLUG_ALIAS,
  type ArtopediaVolumeCore,
} from './artopediaVolumesCore.ts';
import {
  ALL_DISCIPLINE_RECORDS,
  type DisciplineRecord,
  getArtopediaDisciplinePath,
} from './artopediaClassification.ts';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_COUNTRIES_BASE_PATH,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  ARTOPEDIA_TERRITORIES_BASE_PATH,
  type ArtopediaCountryRecord,
  type ArtopediaGeographicEntityRecord,
} from './artopediaCountries.ts';

export const ARTOPEDIA_GLOSSARY_BASE_PATH = `${ARTOPEDIA_BASE_PATH}/glossary`;
export const ARTOPEDIA_CONTRIBUTORS_BASE_PATH = '/artopedia/contributors';
export const ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH = '/artopedia/contributor/dashboard';
export const ARTOPEDIA_SITE_NAME = 'Artopedia — ArtistOcean';

export function sanitizeMetaText(raw: string | undefined | null, maxLen = 160): string {
  const cleaned = String(raw || '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  if (cleaned.length <= maxLen) return cleaned;
  const sliced = cleaned.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const bounded = lastSpace > Math.floor(maxLen * 0.6) ? sliced.slice(0, lastSpace) : sliced;
  return `${bounded.replace(/[.,;:\s]+$/, '')}…`;
}

export function normalizeCanonicalPath(raw: string): string {
  const withoutHash = String(raw || '/').split('#')[0];
  const withoutQuery = withoutHash.split('?')[0];
  const collapsed = withoutQuery.replace(/\/+/g, '/').replace(/\/+$/, '');
  return collapsed ? (collapsed.startsWith('/') ? collapsed : `/${collapsed}`) : '/';
}

export function buildAbsoluteUrl(origin: string, pathOrUrl: string): string {
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  const normalizedPath = normalizeCanonicalPath(pathOrUrl);
  return cleanOrigin ? `${cleanOrigin}${normalizedPath}` : normalizedPath;
}

export function resolveDisciplineSeoPageType(
  level: 'L2' | 'L3' | 'L4' | 'L5' | 'L6',
  entityKind: string
): CmsSeoPageType {
  if (entityKind === 'art-form') return 'art_form';
  if (entityKind === 'style-tradition' || entityKind === 'movement') return 'style_tradition';
  if (level === 'L3') return 'sub_discipline';
  if (level === 'L2') return 'discipline';
  if (level === 'L4') return 'art_form';
  return 'style_tradition';
}

export function resolveArticleSeoPageType(articleType: string): CmsSeoPageType {
  if (articleType === 'cultural-tradition') return 'cultural_tradition';
  if (articleType === 'artist-biography') return 'artist_master_profile';
  return 'academic_article';
}

function applyOverrideWithPolicy(
  base: CmsSeoMetadataRecord,
  override: Partial<CmsSeoOverride> | undefined | null,
  policyLockNoindex: boolean,
  robotsWhenLocked = 'noindex, nofollow'
): CmsSeoMetadataRecord {
  const hasOverride = Boolean(
    override &&
      (override.seoTitle ||
        override.metaDescription ||
        override.canonicalUrl ||
        override.primaryKeyword ||
        (override.secondaryKeywords && override.secondaryKeywords.length > 0) ||
        override.authorOrResearcher ||
        override.featuredImage ||
        override.imageAltText ||
        (override.indexingStatusOverride && override.indexingStatusOverride !== 'auto'))
  );

  let indexingStatus: CmsSeoIndexingStatus = base.indexingStatus;
  let indexingReason = base.indexingReason;

  if (policyLockNoindex) {
    // Hard security & editorial policy: never allow draft, awaiting review, private,
    // restricted, admin, search-combination, or excluded records to become indexable.
    indexingStatus = 'noindex';
  } else if (override?.indexingStatusOverride === 'noindex') {
    indexingStatus = 'noindex';
    indexingReason = 'Manually excluded from search indexing by authorised editor.';
  } else if (override?.indexingStatusOverride === 'index') {
    indexingStatus = 'index';
  }

  const robotsDirective =
    indexingStatus === 'index' ? 'index, follow' : policyLockNoindex ? robotsWhenLocked : 'noindex, nofollow';

  return {
    ...base,
    seoTitle: override?.seoTitle?.trim()
      ? sanitizeMetaText(override.seoTitle, 72)
      : base.seoTitle,
    metaDescription: override?.metaDescription?.trim()
      ? sanitizeMetaText(override.metaDescription, 165)
      : base.metaDescription,
    canonicalUrl: override?.canonicalUrl?.trim()
      ? normalizeCanonicalPath(override.canonicalUrl)
      : base.canonicalUrl,
    primaryKeyword: override?.primaryKeyword?.trim() || base.primaryKeyword,
    secondaryKeywords:
      override?.secondaryKeywords && override.secondaryKeywords.length > 0
        ? override.secondaryKeywords
        : base.secondaryKeywords,
    authorOrResearcher: override?.authorOrResearcher?.trim() || base.authorOrResearcher,
    featuredImage: override?.featuredImage?.trim() || base.featuredImage,
    imageAltText: override?.imageAltText?.trim() || base.imageAltText,
    indexingStatus,
    robotsDirective,
    indexingReason,
    isOverridden: hasOverride,
  };
}

export function buildHomepageSeo(override?: Partial<CmsSeoOverride>): CmsSeoMetadataRecord {
  const base: CmsSeoMetadataRecord = {
    entityKey: 'homepage',
    seoTitle: 'Artopedia — Global Encyclopedia of Arts | ArtistOcean',
    metaDescription: sanitizeMetaText(
      'Explore 15 encyclopedic volumes, global art disciplines, 195 country cultural profiles, techniques, and peer-reviewed art history in Artopedia by ArtistOcean.',
      160
    ),
    canonicalUrl: ARTOPEDIA_BASE_PATH,
    primaryKeyword: 'global encyclopedia of arts',
    secondaryKeywords: [
      'art disciplines',
      'world art traditions',
      'art history encyclopedia',
      'indigenous and folk arts',
      'art techniques and materials',
    ],
    contentType: 'homepage',
    authorOrResearcher: 'ArtistOcean Artopedia Editorial Board',
    lastUpdatedDate: '2026-04-01',
    publicationDate: '2026-01-15',
    featuredImage: '',
    imageAltText: 'Artopedia Global Encyclopedia of Arts reading room and reference archive',
    indexingStatus: 'index',
    robotsDirective: 'index, follow',
    indexingReason: 'Public Artopedia landing page eligible for global search indexing.',
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, override, false);
}

export function buildCountriesDirectorySeo(override?: Partial<CmsSeoOverride>): CmsSeoMetadataRecord {
  const base: CmsSeoMetadataRecord = {
    entityKey: 'countries-directory',
    seoTitle: 'World Art Traditions by Country (195 States) — Artopedia',
    metaDescription: sanitizeMetaText(
      'Browse artistic heritage, classical lineages, folk crafts, and living cultural traditions across 195 sovereign states and global geographic regions.',
      160
    ),
    canonicalUrl: ARTOPEDIA_COUNTRIES_BASE_PATH,
    primaryKeyword: 'world art traditions by country',
    secondaryKeywords: [
      'global cultural heritage directory',
      'national art traditions',
      '195 sovereign states art',
      'regional folk arts',
    ],
    contentType: 'country_profile',
    authorOrResearcher: 'ArtistOcean Global Cultural Directory',
    lastUpdatedDate: '2026-04-01',
    publicationDate: '2026-01-15',
    featuredImage: '',
    imageAltText: 'Global Directory of Art and Cultural Traditions across 195 Sovereign States',
    indexingStatus: 'index',
    robotsDirective: 'index, follow',
    indexingReason: 'Public country-wise global discovery directory.',
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, override, false);
}

export function buildGlossarySeo(
  termCount = 0,
  override?: Partial<CmsSeoOverride>
): CmsSeoMetadataRecord {
  const countFragment = termCount > 0 ? `${termCount} verified ` : '';
  const base: CmsSeoMetadataRecord = {
    entityKey: 'glossary',
    seoTitle: 'Glossary of Global Art Terms & Traditions — Artopedia',
    metaDescription: sanitizeMetaText(
      `Consult ${countFragment}authoritative art terms, studio techniques, vernacular scripts, and historical terminology linked to published Artopedia research.`,
      160
    ),
    canonicalUrl: ARTOPEDIA_GLOSSARY_BASE_PATH,
    primaryKeyword: 'art encyclopedia glossary',
    secondaryKeywords: [
      'fine art terminology',
      'art technique definitions',
      'cultural art vocabulary',
      'studio materials glossary',
    ],
    contentType: 'glossary',
    authorOrResearcher: 'ArtistOcean Artopedia Terminology Desk',
    lastUpdatedDate: '2026-04-01',
    publicationDate: '2026-02-01',
    featuredImage: '',
    imageAltText: 'Artopedia scholarly glossary of global art terminology',
    indexingStatus: 'index',
    robotsDirective: 'index, follow',
    indexingReason: 'Public scholarly glossary page derived from published entries and canonical terminology.',
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, override, false);
}

export function buildVolumeSeo(
  volume: ArtopediaVolumeCore,
  volumeOverride?: Partial<CmsVolumeOverride> | null,
  isExcluded = false,
  seoOverride?: Partial<CmsSeoOverride>
): CmsSeoMetadataRecord {
  const title = volumeOverride?.title || volume.title;
  const description = volumeOverride?.description || volume.description;
  const visibility = volumeOverride?.visibility || 'public';
  const archived = Boolean(volumeOverride?.archived);
  const policyLocked = isExcluded || archived || visibility !== 'public';

  let reason = 'Published encyclopedia volume eligible for indexing.';
  if (isExcluded) reason = 'Excluded by Search Index configuration.';
  else if (archived) reason = 'Archived volume excluded from public indexing.';
  else if (visibility !== 'public') reason = `Volume visibility is "${visibility}" (editorial/hidden).`;

  const base: CmsSeoMetadataRecord = {
    entityKey: `volume:${volume.id}`,
    seoTitle: sanitizeMetaText(`${title} (Vol. ${volume.romanNumeral}) — Artopedia`, 68),
    metaDescription: sanitizeMetaText(
      `${description} Browse classified disciplines and research scope in Volume ${volume.romanNumeral}.`,
      160
    ),
    canonicalUrl: volume.routePath,
    primaryKeyword: `${title.toLowerCase()} encyclopedia`,
    secondaryKeywords: volume.knowledgeAreas.slice(0, 4),
    contentType: 'volume',
    authorOrResearcher: 'ArtistOcean Artopedia Volume Editors',
    lastUpdatedDate: volumeOverride?.updatedAt?.slice(0, 10) || '2026-03-01',
    publicationDate: '2026-01-15',
    featuredImage: volumeOverride?.coverImageUrl || '',
    imageAltText: volume.imageAlt,
    indexingStatus: policyLocked ? 'noindex' : 'index',
    robotsDirective: policyLocked ? 'noindex, nofollow' : 'index, follow',
    indexingReason: reason,
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, seoOverride, policyLocked);
}

export function buildDisciplineSeo(
  discipline: DisciplineRecord,
  parentVolumeTitle: string,
  parentVolumePublic = true,
  discOverride?: Partial<CmsDisciplineOverride> | null,
  isExcluded = false,
  seoOverride?: Partial<CmsSeoOverride>
): CmsSeoMetadataRecord {
  const title = discOverride?.title || discipline.title;
  const intro = discOverride?.introduction || discipline.introduction;
  const status = discOverride?.status || 'active';
  const pageType = resolveDisciplineSeoPageType(
    (discOverride?.level || discipline.level) as 'L2' | 'L3' | 'L4' | 'L5' | 'L6',
    discOverride?.entityKind || discipline.entityKind
  );
  const policyLocked = isExcluded || !parentVolumePublic || status !== 'active';

  let reason = 'Active public discipline classification page eligible for indexing.';
  if (isExcluded) reason = 'Excluded by Search Index configuration.';
  else if (!parentVolumePublic) reason = 'Parent volume is non-public or archived.';
  else if (status !== 'active') reason = `Classification status is "${status}" (non-active).`;

  const canonicalPath = getArtopediaDisciplinePath(discipline.primaryVolumeSlug, discipline.slug);
  const base: CmsSeoMetadataRecord = {
    entityKey: `discipline:${discipline.id}`,
    seoTitle: sanitizeMetaText(`${title} — ${parentVolumeTitle} | Artopedia`, 68),
    metaDescription: sanitizeMetaText(
      `${intro} Explore sub-disciplines, techniques, and cultural context under ${parentVolumeTitle}.`,
      160
    ),
    canonicalUrl: canonicalPath,
    primaryKeyword: title.toLowerCase(),
    secondaryKeywords: [
      parentVolumeTitle,
      ...discipline.alternativeNames.slice(0, 3).map((a) => a.term),
      ...discipline.traditions.slice(0, 2),
    ].filter(Boolean),
    contentType: pageType,
    authorOrResearcher: 'ArtistOcean Artopedia Taxonomy Committee',
    lastUpdatedDate: discOverride?.updatedAt?.slice(0, 10) || '2026-03-01',
    publicationDate: '2026-01-20',
    featuredImage: '',
    imageAltText: `${title} reference record in ${parentVolumeTitle}`,
    indexingStatus: policyLocked ? 'noindex' : 'index',
    robotsDirective: policyLocked ? 'noindex, nofollow' : 'index, follow',
    indexingReason: reason,
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, seoOverride, policyLocked);
}

export function buildCountryOrTerritorySeo(
  entity: ArtopediaCountryRecord | ArtopediaGeographicEntityRecord,
  isSovereign: boolean,
  countryOverride?: Partial<CmsCountryMetadataOverride> | null,
  isExcluded = false,
  seoOverride?: Partial<CmsSeoOverride>
): CmsSeoMetadataRecord {
  const geoDesc = countryOverride?.geographicDescription || entity.geographicDescription;
  const communities = countryOverride?.culturalCommunities || [];
  const policyLocked = isExcluded;

  const extraCommunity =
    communities.length > 0 ? ` Highlights traditions of ${communities.slice(0, 2).join(' and ')}.` : '';

  const base: CmsSeoMetadataRecord = {
    entityKey: `${isSovereign ? 'country' : 'territory'}:${entity.id}`,
    seoTitle: sanitizeMetaText(
      `Arts & Cultural Traditions of ${entity.commonName} | Artopedia`,
      68
    ),
    metaDescription: sanitizeMetaText(
      `${entity.commonName} (${entity.unRegion} · ${entity.subregion}): ${geoDesc}${extraCommunity}`,
      160
    ),
    canonicalUrl: entity.profileUrl,
    primaryKeyword: `art and culture of ${entity.commonName.toLowerCase()}`,
    secondaryKeywords: [
      `${entity.commonName} traditional arts`,
      `${entity.commonName} folk and classical heritage`,
      entity.subregion,
      entity.unRegion,
    ],
    contentType: 'country_profile',
    authorOrResearcher: 'ArtistOcean Global Cultural Directory',
    lastUpdatedDate: countryOverride?.updatedAt?.slice(0, 10) || '2026-03-01',
    publicationDate: '2026-01-18',
    featuredImage: '',
    imageAltText: `${entity.commonName} regional art and cultural heritage profile`,
    indexingStatus: policyLocked ? 'noindex' : 'index',
    robotsDirective: policyLocked ? 'noindex, nofollow' : 'index, follow',
    indexingReason: policyLocked
      ? 'Excluded by Search Index configuration.'
      : isSovereign
      ? 'Approved public sovereign state cultural profile (195-state register).'
      : 'Approved public geographic entity cultural profile.',
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, seoOverride, policyLocked);
}

export function buildCmsArticleSeo(
  article: CmsArticleRecord,
  volumeTitle: string,
  authorNames: string[],
  featuredImageUrl = '',
  featuredImageAlt = '',
  isExcluded = false,
  seoOverride?: Partial<CmsSeoOverride>
): CmsSeoMetadataRecord {
  const isPublished = article.workflowStage === 'published';
  const policyLocked = isExcluded || !isPublished;

  const abstractSec = article.sections.find((s) => s.key === 'abstract');
  const summarySource =
    abstractSec?.body?.trim() ||
    article.subtitle?.trim() ||
    `${article.title} academic encyclopedia article in ${volumeTitle}.`;

  let reason = 'Published academic article cleared for global indexing.';
  if (isExcluded) reason = 'Excluded by Search Index configuration.';
  else if (!isPublished) {
    reason = `Article workflow stage is "${article.workflowStage}" — strictly excluded from indexing until published.`;
  }

  const effectiveOverride = {
    ...(article.seoOverride || {}),
    ...(seoOverride || {}),
  };

  const base: CmsSeoMetadataRecord = {
    entityKey: `article:${article.id}`,
    seoTitle: sanitizeMetaText(`${article.title} — ${volumeTitle} | Artopedia`, 68),
    metaDescription: sanitizeMetaText(summarySource, 160),
    canonicalUrl: `${ARTOPEDIA_BASE_PATH}/article/${article.slug}`,
    primaryKeyword: article.keywords[0] || article.title.toLowerCase(),
    secondaryKeywords: article.keywords.slice(1, 6),
    contentType: resolveArticleSeoPageType(article.articleType),
    authorOrResearcher:
      authorNames.length > 0 ? authorNames.join(', ') : 'ArtistOcean Artopedia Research Desk',
    lastUpdatedDate: (article.lastReviewedAt || article.updatedAt).slice(0, 10),
    publicationDate: (article.originalPublishedAt || article.createdAt).slice(0, 10),
    featuredImage: featuredImageUrl,
    imageAltText: featuredImageAlt || `${article.title} scholarly illustration`,
    indexingStatus: policyLocked ? 'noindex' : 'index',
    robotsDirective: policyLocked ? 'noindex, nofollow' : 'index, follow',
    indexingReason: reason,
    isOverridden: false,
  };
  return applyOverrideWithPolicy(base, effectiveOverride, policyLocked);
}

export function buildProtectedRouteSeo(
  kind: 'search' | 'relationships' | 'admin' | 'unpublished_draft' | 'user_private',
  pathname: string,
  searchQuery = ''
): CmsSeoMetadataRecord {
  const cleanPath = normalizeCanonicalPath(pathname);
  const trimmedQ = searchQuery.trim();
  const baseMap: Record<
    typeof kind,
    {
      title: string;
      desc: string;
      robots: string;
      reason: string;
    }
  > = {
    search: {
      title: trimmedQ
        ? `Search: “${trimmedQ}” — Artopedia | ArtistOcean`
        : 'Global Search & Discovery — Artopedia | ArtistOcean',
      desc: 'Search verified Artopedia encyclopedia volumes, art disciplines, countries, and published scholarship.',
      robots: 'noindex, follow',
      reason: 'Internal search results and filter parameter combinations are excluded from search indexing.',
    },
    relationships: {
      title: 'Knowledge Connection Manager — Artopedia | ArtistOcean',
      desc: 'Editorial tool for reviewing cross-disciplinary and cultural knowledge links across Artopedia.',
      robots: 'noindex, nofollow',
      reason: 'Editorial curation route excluded from search indexing.',
    },
    admin: {
      title: 'Artopedia CMS & Operations Console — ArtistOcean',
      desc: 'Restricted administrative and editorial management console for ArtistOcean Artopedia.',
      robots: 'noindex, nofollow',
      reason: 'Admin and CMS routes are strictly blocked from crawling and indexing.',
    },
    unpublished_draft: {
      title: 'Unpublished Editorial Record — Artopedia',
      desc: 'This Artopedia research topic or draft manuscript has not yet completed scholarly review and publication.',
      robots: 'noindex, nofollow',
      reason: 'Draft, awaiting review, or private research records must never become indexable via direct URL.',
    },
    user_private: {
      title: 'Member Workspace — ArtistOcean',
      desc: 'Personal creator notifications and account workspace on ArtistOcean.',
      robots: 'noindex, nofollow',
      reason: 'User-specific workspace pages are excluded from search indexing.',
    },
  };

  const cfg = baseMap[kind];
  return {
    entityKey: `protected:${kind}:${cleanPath}`,
    seoTitle: cfg.title,
    metaDescription: cfg.desc,
    canonicalUrl: cleanPath,
    primaryKeyword: 'artopedia',
    secondaryKeywords: [],
    contentType: 'homepage',
    authorOrResearcher: 'ArtistOcean',
    lastUpdatedDate: new Date().toISOString().slice(0, 10),
    publicationDate: '2026-01-15',
    featuredImage: '',
    imageAltText: 'ArtistOcean Artopedia',
    indexingStatus: 'noindex',
    robotsDirective: cfg.robots,
    indexingReason: cfg.reason,
    isOverridden: false,
  };
}

export function buildArtopediaJsonLd(
  meta: CmsSeoMetadataRecord,
  origin: string,
  extra?: {
    breadcrumbs?: Array<{ name: string; path: string }>;
    articleIdentifier?: string;
    versionNumber?: string;
    volumeTitle?: string;
    countryCode?: string;
    glossaryTerms?: Array<{ term: string; definition: string }>;
  }
): Record<string, unknown> | null {
  if (meta.indexingStatus !== 'index') {
    return null;
  }

  const canonicalFull = buildAbsoluteUrl(origin, meta.canonicalUrl);
  const homeUrl = buildAbsoluteUrl(origin, '/');
  const artoUrl = buildAbsoluteUrl(origin, ARTOPEDIA_BASE_PATH);
  const publisherObj = {
    '@type': 'Organization',
    name: 'ArtistOcean — Artopedia',
    url: artoUrl,
  };

  const graph: Array<Record<string, unknown>> = [];

  if (meta.contentType === 'homepage') {
    graph.push({
      '@type': ['WebSite', 'CollectionPage'],
      '@id': canonicalFull,
      name: 'Artopedia — Global Encyclopedia of Arts',
      url: canonicalFull,
      description: meta.metaDescription,
      inLanguage: 'en',
      publisher: publisherObj,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${artoUrl}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });
  } else if (meta.contentType === 'volume') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': canonicalFull,
      name: meta.seoTitle,
      description: meta.metaDescription,
      url: canonicalFull,
      isPartOf: { '@type': 'WebSite', '@id': artoUrl, name: 'Artopedia' },
      publisher: publisherObj,
    });
  } else if (
    meta.contentType === 'discipline' ||
    meta.contentType === 'sub_discipline' ||
    meta.contentType === 'art_form' ||
    meta.contentType === 'style_tradition'
  ) {
    graph.push({
      '@type': 'DefinedTerm',
      '@id': canonicalFull,
      name: meta.seoTitle.split('—')[0].trim(),
      description: meta.metaDescription,
      url: canonicalFull,
      inDefinedTermSet: {
        '@type': 'DefinedTermSet',
        name: extra?.volumeTitle || 'Artopedia Classification System',
        url: artoUrl,
      },
    });
  } else if (
    meta.contentType === 'academic_article' ||
    meta.contentType === 'cultural_tradition'
  ) {
    graph.push({
      '@type': 'ScholarlyArticle',
      '@id': canonicalFull,
      headline: meta.seoTitle.split('—')[0].trim(),
      description: meta.metaDescription,
      url: canonicalFull,
      identifier: extra?.articleIdentifier,
      version: extra?.versionNumber,
      datePublished: meta.publicationDate,
      dateModified: meta.lastUpdatedDate,
      keywords: [meta.primaryKeyword, ...meta.secondaryKeywords].filter(Boolean).join(', '),
      ...(meta.featuredImage ? { image: buildAbsoluteUrl(origin, meta.featuredImage) } : {}),
      author: { '@type': 'Person', name: meta.authorOrResearcher },
      publisher: publisherObj,
      isAccessibleForFree: true,
    });
  } else if (meta.contentType === 'country_profile') {
    graph.push({
      '@type': 'Place',
      '@id': canonicalFull,
      name: meta.seoTitle.split('|')[0].trim(),
      description: meta.metaDescription,
      url: canonicalFull,
      ...(extra?.countryCode ? { identifier: extra.countryCode } : {}),
    });
  } else if (meta.contentType === 'artist_master_profile') {
    graph.push({
      '@type': 'Person',
      '@id': canonicalFull,
      name: meta.seoTitle.split('—')[0].trim(),
      description: meta.metaDescription,
      url: canonicalFull,
    });
  } else if (meta.contentType === 'institution_art_school') {
    graph.push({
      '@type': 'EducationalOrganization',
      '@id': canonicalFull,
      name: meta.seoTitle.split('—')[0].trim(),
      description: meta.metaDescription,
      url: canonicalFull,
    });
  } else if (meta.contentType === 'glossary') {
    graph.push({
      '@type': 'DefinedTermSet',
      '@id': canonicalFull,
      name: meta.seoTitle,
      description: meta.metaDescription,
      url: canonicalFull,
      hasDefinedTerm: (extra?.glossaryTerms || []).slice(0, 40).map((t) => ({
        '@type': 'DefinedTerm',
        name: t.term,
        description: t.definition,
      })),
    });
  }

  const crumbs = extra?.breadcrumbs;
  if (crumbs && crumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: c.name,
        item: idx === 0 && c.path === '/' ? homeUrl : buildAbsoluteUrl(origin, c.path),
      })),
    });
  }

  return graph.length > 0 ? { '@context': 'https://schema.org', '@graph': graph } : null;
}

export interface ServerSeoResolveContext {
  volumes?: Record<string, CmsVolumeOverride>;
  disciplines?: Record<string, CmsDisciplineOverride>;
  countryOverrides?: Record<string, CmsCountryMetadataOverride>;
  articles?: Record<string, CmsArticleRecord>;
  seoOverrides?: Record<string, CmsSeoOverride>;
  excludedRecordIds?: string[];
  contributors?: Record<string, { id: string; name: string }>;
  contributorProfiles?: Record<string, CmsContributorProfile>;
  media?: Record<string, { id: string; url: string; altText: string }>;
}

/**
 * Resolve authoritative SEO metadata + Schema.org JSON-LD for any request path.
 * Used by Express HTML head injection & GET /api/artopedia/seo/resolve.
 */
export function resolveSeoForRequestPath(
  pathname: string,
  search: string,
  origin: string,
  ctx: ServerSeoResolveContext = {}
): { meta: CmsSeoMetadataRecord; jsonLd: Record<string, unknown> | null } | null {
  const clean = normalizeCanonicalPath(pathname).toLowerCase();
  const excluded = new Set(ctx.excludedRecordIds || []);
  const seoOverrides = ctx.seoOverrides || {};

  // Admin, CMS, Contributor Workspace, and User-private routes -> strictly noindex, nofollow
  if (clean === '/admin' || clean.startsWith('/admin/')) {
    const meta = buildProtectedRouteSeo('admin', clean);
    return { meta, jsonLd: null };
  }
  if (clean === '/alerts' || clean === '/home' || clean.startsWith('/artopedia/contributor/')) {
    const meta = buildProtectedRouteSeo('user_private', clean);
    return { meta, jsonLd: null };
  }

  // Public Global Contributors Directory (/artopedia/contributors)
  if (clean === ARTOPEDIA_CONTRIBUTORS_BASE_PATH) {
    const meta: CmsSeoMetadataRecord = {
      entityKey: 'contributors-directory',
      seoTitle: 'Global Contributors, Scholars & Researchers | Artopedia — ArtistOcean',
      metaDescription: sanitizeMetaText(
        'Explore verified art historians, academic scholars, practising artists, museum curators, cultural consultants, and researchers contributing to Artopedia.',
        160
      ),
      canonicalUrl: ARTOPEDIA_CONTRIBUTORS_BASE_PATH,
      primaryKeyword: 'artopedia global art researchers and contributors',
      secondaryKeywords: ['art historians', 'cultural consultants', 'museum curators', 'academic art scholars'],
      contentType: 'homepage',
      authorOrResearcher: 'ArtistOcean Artopedia Editorial Board',
      lastUpdatedDate: new Date().toISOString().slice(0, 10),
      publicationDate: '2026-01-15',
      featuredImage: '',
      imageAltText: 'Artopedia Global Contributors Directory',
      indexingStatus: 'index',
      robotsDirective: 'index, follow',
      indexingReason: 'Public scholarly contributors directory.',
      isOverridden: false,
    };
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Contributors', path: ARTOPEDIA_CONTRIBUTORS_BASE_PATH },
        ],
      }),
    };
  }

  // Public Contributor Profile (/artopedia/contributors/:slug)
  if (clean.startsWith(`${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/`)) {
    const slug = decodeURIComponent(
      clean.slice(`${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/`.length).split('/')[0]
    );
    const prof = Object.values(ctx.contributorProfiles || {}).find(
      (p) => p.slug.toLowerCase() === slug || p.id.toLowerCase() === slug
    );
    if (!prof || prof.publicVisibility !== 'public' || prof.accountStatus !== 'active') {
      const meta = buildProtectedRouteSeo('user_private', clean);
      return { meta, jsonLd: null };
    }
    const meta: CmsSeoMetadataRecord = {
      entityKey: `contributor:${prof.id}`,
      seoTitle: sanitizeMetaText(
        `${prof.fullName}${prof.professionalDesignation ? ` — ${prof.professionalDesignation}` : ''} | Artopedia`,
        70
      ),
      metaDescription: sanitizeMetaText(
        prof.biography ||
          `${prof.fullName} — Artopedia contributor (${prof.country || 'International'}) specialising in ${prof.expertiseAreas.slice(0, 4).join(', ') || 'global arts scholarship'}.`,
        160
      ),
      canonicalUrl: `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${prof.slug}`,
      primaryKeyword: `${prof.fullName} art researcher`,
      secondaryKeywords: prof.expertiseAreas.slice(0, 8),
      contentType: 'artist_master_profile',
      authorOrResearcher: prof.fullName,
      lastUpdatedDate: prof.updatedAt.slice(0, 10),
      publicationDate: prof.createdAt.slice(0, 10),
      featuredImage: prof.profilePhoto || '',
      imageAltText: `${prof.fullName} contributor portrait`,
      indexingStatus: 'index',
      robotsDirective: 'index, follow',
      indexingReason: 'Public verified or active Artopedia contributor profile.',
      isOverridden: false,
    };
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Contributors', path: ARTOPEDIA_CONTRIBUTORS_BASE_PATH },
          { name: prof.fullName, path: `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${prof.slug}` },
        ],
      }),
    };
  }

  // Not an Artopedia route -> let root HTML or App.tsx manage ArtistOcean's main pages
  if (clean !== ARTOPEDIA_BASE_PATH && !clean.startsWith(`${ARTOPEDIA_BASE_PATH}/`)) {
    return null;
  }

  // 1. Artopedia Homepage
  if (clean === ARTOPEDIA_BASE_PATH) {
    const meta = buildHomepageSeo(seoOverrides['homepage']);
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
        ],
      }),
    };
  }

  // 2. Internal Search & Relationship Editorial Routes -> noindex
  if (clean === `${ARTOPEDIA_BASE_PATH}/search` || clean.startsWith(`${ARTOPEDIA_BASE_PATH}/search/`)) {
    const params = new URLSearchParams(search || '');
    const meta = buildProtectedRouteSeo('search', clean, params.get('q') || '');
    return { meta, jsonLd: null };
  }
  if (
    clean === `${ARTOPEDIA_BASE_PATH}/relationships` ||
    clean.startsWith(`${ARTOPEDIA_BASE_PATH}/relationships/`)
  ) {
    const meta = buildProtectedRouteSeo('relationships', clean);
    return { meta, jsonLd: null };
  }

  // 3. Glossary Page
  if (clean === ARTOPEDIA_GLOSSARY_BASE_PATH || clean.startsWith(`${ARTOPEDIA_GLOSSARY_BASE_PATH}/`)) {
    const meta = buildGlossarySeo(0, seoOverrides['glossary']);
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Glossary', path: ARTOPEDIA_GLOSSARY_BASE_PATH },
        ],
      }),
    };
  }

  // 4. Countries Directory
  if (clean === ARTOPEDIA_COUNTRIES_BASE_PATH) {
    const meta = buildCountriesDirectorySeo(seoOverrides['countries-directory']);
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Countries Directory', path: ARTOPEDIA_COUNTRIES_BASE_PATH },
        ],
      }),
    };
  }

  // 5. Country Profile (/art-encyclopedia/countries/:slug)
  if (clean.startsWith(`${ARTOPEDIA_COUNTRIES_BASE_PATH}/`)) {
    const slug = decodeURIComponent(clean.slice(ARTOPEDIA_COUNTRIES_BASE_PATH.length + 1).split('/')[0]);
    const country = ARTOPEDIA_COUNTRIES.find((c) => c.slug.toLowerCase() === slug);
    if (!country) {
      const meta = buildProtectedRouteSeo('unpublished_draft', clean);
      return { meta, jsonLd: null };
    }
    const key = `country:${country.id}`;
    const meta = buildCountryOrTerritorySeo(
      country,
      true,
      ctx.countryOverrides?.[country.id],
      excluded.has(country.id),
      seoOverrides[key]
    );
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        countryCode: country.iso2,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Countries Directory', path: ARTOPEDIA_COUNTRIES_BASE_PATH },
          { name: country.commonName, path: country.profileUrl },
        ],
      }),
    };
  }

  // 6. Geographic Entity Profile (/art-encyclopedia/territories/:slug)
  if (clean.startsWith(`${ARTOPEDIA_TERRITORIES_BASE_PATH}/`)) {
    const slug = decodeURIComponent(
      clean.slice(ARTOPEDIA_TERRITORIES_BASE_PATH.length + 1).split('/')[0]
    );
    const terr = ARTOPEDIA_GEOGRAPHIC_ENTITIES.find((t) => t.slug.toLowerCase() === slug);
    if (!terr) {
      const meta = buildProtectedRouteSeo('unpublished_draft', clean);
      return { meta, jsonLd: null };
    }
    const key = `territory:${terr.id}`;
    const meta = buildCountryOrTerritorySeo(
      terr,
      false,
      ctx.countryOverrides?.[terr.id],
      excluded.has(terr.id),
      seoOverrides[key]
    );
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        countryCode: terr.iso2,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Countries Directory', path: ARTOPEDIA_COUNTRIES_BASE_PATH },
          { name: terr.commonName, path: terr.profileUrl },
        ],
      }),
    };
  }

  // 7. Academic Article (/art-encyclopedia/article/:slug)
  if (clean.startsWith(`${ARTOPEDIA_BASE_PATH}/article/`)) {
    const slug = decodeURIComponent(clean.slice(`${ARTOPEDIA_BASE_PATH}/article/`.length).split('/')[0]);
    const cmsArticle = Object.values(ctx.articles || {}).find(
      (a) => a.slug.toLowerCase() === slug
    );
    if (cmsArticle) {
      if (cmsArticle.workflowStage !== 'published' || excluded.has(cmsArticle.id)) {
        // Strictly block unpublished/draft article details from meta/crawlers
        const meta = buildProtectedRouteSeo('unpublished_draft', clean);
        return { meta, jsonLd: null };
      }
      const vol =
        ctx.volumes?.[cmsArticle.volumeId] ||
        ARTOPEDIA_VOLUMES_CORE.find((v) => v.id === cmsArticle.volumeId);
      const authorNames = cmsArticle.authorIds
        .map((id) => ctx.contributors?.[id]?.name || id)
        .filter(Boolean);
      const firstMedia = cmsArticle.mediaIds[0] ? ctx.media?.[cmsArticle.mediaIds[0]] : undefined;
      const meta = buildCmsArticleSeo(
        cmsArticle,
        vol?.title || 'Artopedia',
        authorNames,
        firstMedia?.url || '',
        firstMedia?.altText || '',
        excluded.has(cmsArticle.id),
        seoOverrides[`article:${cmsArticle.id}`]
      );
      return {
        meta,
        jsonLd: buildArtopediaJsonLd(meta, origin, {
          articleIdentifier: cmsArticle.id,
          versionNumber: cmsArticle.versionNumber,
          volumeTitle: vol?.title,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
            ...(vol ? [{ name: vol.title, path: `${ARTOPEDIA_BASE_PATH}/${vol.slug}` }] : []),
            { name: cmsArticle.title, path: meta.canonicalUrl },
          ],
        }),
      };
    }

    // Static sample previews or unknown article slugs -> strictly noindex
    const meta = buildProtectedRouteSeo('unpublished_draft', clean);
    return { meta, jsonLd: null };
  }

  // 8. Volume or Discipline route (/art-encyclopedia/:volumeSlug[/ :disciplineSlug])
  const restSegments = clean.slice(ARTOPEDIA_BASE_PATH.length + 1).split('/').filter(Boolean);
  const rawVolSegment =
    restSegments[0] === 'volume' && restSegments[1] ? restSegments[1] : restSegments[0];
  const canonicalVolSlug = LEGACY_VOLUME_SLUG_ALIAS[rawVolSegment] || rawVolSegment;

  const staticVolume = ARTOPEDIA_VOLUMES_CORE.find(
    (v) => v.slug.toLowerCase() === canonicalVolSlug || v.id.toLowerCase() === canonicalVolSlug
  );
  const customVolume = Object.values(ctx.volumes || {}).find(
    (v) => v.slug.toLowerCase() === canonicalVolSlug || v.id.toLowerCase() === canonicalVolSlug
  );

  const volId = staticVolume?.id || customVolume?.id;
  const volOverride = volId ? ctx.volumes?.[volId] : undefined;
  const volTitle = volOverride?.title || staticVolume?.title || '';
  const volPublic =
    Boolean(volId) &&
    !excluded.has(volId!) &&
    !volOverride?.archived &&
    (volOverride?.visibility || 'public') === 'public';

  if (restSegments.length >= 2 && restSegments[0] !== 'volume') {
    const discSlug = decodeURIComponent(restSegments[1]);
    const staticDisc = ALL_DISCIPLINE_RECORDS.find((d) => d.slug.toLowerCase() === discSlug);
    const customDisc = Object.values(ctx.disciplines || {}).find(
      (d) => d.slug.toLowerCase() === discSlug
    );
    if (staticDisc) {
      const meta = buildDisciplineSeo(
        staticDisc,
        volTitle || staticVolume?.title || 'Artopedia',
        volPublic,
        ctx.disciplines?.[staticDisc.id],
        excluded.has(staticDisc.id),
        seoOverrides[`discipline:${staticDisc.id}`]
      );
      return {
        meta,
        jsonLd: buildArtopediaJsonLd(meta, origin, {
          volumeTitle: volTitle,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
            ...(staticVolume ? [{ name: volTitle, path: staticVolume.routePath }] : []),
            { name: staticDisc.title, path: meta.canonicalUrl },
          ],
        }),
      };
    }
    if (customDisc && staticVolume) {
      const syntheticDisc: DisciplineRecord = {
        id: customDisc.id,
        code: customDisc.code,
        slug: customDisc.slug,
        title: customDisc.title,
        level: customDisc.level,
        entityKind: customDisc.entityKind,
        parentId: customDisc.parentId,
        primaryVolumeId: customDisc.primaryVolumeId,
        primaryVolumeSlug: staticVolume.slug,
        relatedVolumeIds: customDisc.relatedVolumeIds,
        relatedDisciplineIds: [],
        introduction: customDisc.introduction,
        scopeDefinition: customDisc.scopeDefinition,
        alternativeNames: customDisc.alternativeNames,
        traditions: [],
        countryAssociations: [],
        relatedTechniques: [],
        relatedEncyclopediaSubjects: [],
        researchStatus: customDisc.researchStatus,
      };
      const meta = buildDisciplineSeo(
        syntheticDisc,
        volTitle || staticVolume.title,
        volPublic,
        customDisc,
        excluded.has(customDisc.id),
        seoOverrides[`discipline:${customDisc.id}`]
      );
      return {
        meta,
        jsonLd: buildArtopediaJsonLd(meta, origin, {
          volumeTitle: volTitle,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
            { name: volTitle, path: staticVolume.routePath },
            { name: customDisc.title, path: meta.canonicalUrl },
          ],
        }),
      };
    }
  }

  if (staticVolume) {
    const meta = buildVolumeSeo(
      staticVolume,
      volOverride,
      excluded.has(staticVolume.id),
      seoOverrides[`volume:${staticVolume.id}`]
    );
    return {
      meta,
      jsonLd: buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: meta.seoTitle.split('(')[0].trim(), path: staticVolume.routePath },
        ],
      }),
    };
  }

  return null;
}
