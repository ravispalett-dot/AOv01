import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen } from 'lucide-react';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_COUNTRIES_BASE_PATH,
  ARTOPEDIA_HERO_MEDIA,
  ARTOPEDIA_RELATIONSHIPS_BASE_PATH,
  ARTOPEDIA_SEARCH_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  AcademicEditorialStatus,
  ArtopediaSearchRecord,
  DISCIPLINE_FAMILY_FILTERS,
  DisciplineFamily,
  EDITORIAL_STATUS_MAP,
  KnowledgeNodeRecord,
  SearchContentType,
  UNGeoRegion,
  getAcademicArticleBySlug,
  getArtopediaArticlePath,
  getArtopediaCountryPath,
  getArtopediaDisciplinePath,
  getArtopediaSearchPath,
  getArtopediaTerritoryPath,
  getArtopediaVolumeBySlug,
  getArtopediaVolumePath,
  getCountryBySlug,
  getCountryDirectoryStats,
  getDisciplineBySlug,
  getGeographicEntityBySlug,
  getGlobalTaxonomyStats,
  parseArtopediaArticleSlugFromPath,
  parseArtopediaCountriesRouteFromPath,
  parseArtopediaDisciplineSlugFromPath,
  parseArtopediaRelationshipsRouteFromPath,
  parseArtopediaSearchRouteFromPath,
  parseArtopediaVolumeSlugFromPath,
} from '../data/artopediaData';
import { ArtopediaVolumeCard } from './artopedia/ArtopediaVolumeCard';
import { ArtopediaVolumeNav } from './artopedia/ArtopediaVolumeNav';
import { ArtopediaVolumePage } from './artopedia/ArtopediaVolumePage';
import { ArtopediaDisciplineDetailPage } from './artopedia/ArtopediaDisciplineDetailPage';
import { ArtopediaAcademicArticlePage } from './artopedia/ArtopediaAcademicArticlePage';
import { ArtopediaCountriesDirectory } from './artopedia/ArtopediaCountriesDirectory';
import { ArtopediaCountryProfilePage } from './artopedia/ArtopediaCountryProfilePage';
import { ArtopediaSearchBar } from './artopedia/ArtopediaSearchBar';
import { ArtopediaSearchResultsPage } from './artopedia/ArtopediaSearchResultsPage';
import { ArtopediaDiscoveryHub } from './artopedia/ArtopediaDiscoveryHub';
import { ArtopediaRelationshipManager } from './artopedia/ArtopediaRelationshipManager';
import { ArtopediaClassificationExplorer } from './artopedia/ArtopediaClassificationExplorer';
import { ArtopediaWorldExplorer } from './artopedia/ArtopediaWorldExplorer';
import { ArtopediaKnowledgeSection } from './artopedia/ArtopediaKnowledgeSection';
import { ArtopediaFeaturedArticles } from './artopedia/ArtopediaFeaturedArticles';
import {
  ArtopediaInspectorModal,
  ArtopediaInspectorPayload,
} from './artopedia/ArtopediaInspectorModal';
import {
  ArtopediaGlossaryPage,
  buildPublishedGlossaryEntries,
} from './artopedia/ArtopediaGlossaryPage';
import { ArtopediaContributorsDirectory } from './artopedia/ArtopediaContributorsDirectory';
import { ArtopediaContributorDashboard } from './artopedia/ArtopediaContributorDashboard';
import { useApp } from '../context/AppContext';
import {
  artopediaCmsApi,
  type PublicArtopediaOverlayPayload,
} from '../services/artopediaCmsApi';
import type { CmsArticleRecord, PublicContributorSummary } from '../types/artopediaCmsTypes';
import type { ArtopediaAcademicArticle } from '../data/artopediaData';
import {
  ARTOPEDIA_CONTRIBUTORS_BASE_PATH,
  ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH,
  ARTOPEDIA_GLOSSARY_BASE_PATH,
  buildArtopediaJsonLd,
  buildCmsArticleSeo,
  buildCountriesDirectorySeo,
  buildCountryOrTerritorySeo,
  buildDisciplineSeo,
  buildGlossarySeo,
  buildHomepageSeo,
  buildProtectedRouteSeo,
  buildVolumeSeo,
  normalizeCanonicalPath,
  resolveSeoForRequestPath,
  sanitizeMetaText,
} from '../data/artopediaSeoEngine';
import { applySeoMetadataToDocument, upsertJsonLdScript, upsertMetaTag } from '../utils/seoHeadSync';

function parseContributorsRouteFromPath(pathname: string): {
  isDirectory: boolean;
  contributorSlug: string | null;
  isDashboard: boolean;
} {
  const clean = normalizeCanonicalPath(pathname).toLowerCase();
  if (
    clean === ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH ||
    clean.startsWith(`${ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH}/`)
  ) {
    return { isDirectory: false, contributorSlug: null, isDashboard: true };
  }
  if (clean === ARTOPEDIA_CONTRIBUTORS_BASE_PATH) {
    return { isDirectory: true, contributorSlug: null, isDashboard: false };
  }
  if (clean.startsWith(`${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/`)) {
    const slug = decodeURIComponent(
      clean.slice(`${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/`.length).split('/')[0]
    );
    return { isDirectory: true, contributorSlug: slug || null, isDashboard: false };
  }
  return { isDirectory: false, contributorSlug: null, isDashboard: false };
}

function parseArtopediaGlossaryRouteFromPath(pathname: string): boolean {
  const clean = normalizeCanonicalPath(pathname).toLowerCase();
  return (
    clean === ARTOPEDIA_GLOSSARY_BASE_PATH ||
    clean.startsWith(`${ARTOPEDIA_GLOSSARY_BASE_PATH}/`)
  );
}

function mapPublishedCmsArticleToPublic(
  cmsArticle: CmsArticleRecord,
  overlay: PublicArtopediaOverlayPayload
): ArtopediaAcademicArticle {
  const vol = getArtopediaVolumeBySlug(cmsArticle.volumeId) || ARTOPEDIA_VOLUMES_CONFIG[0];
  const parentDisc = getDisciplineBySlug(cmsArticle.parentDisciplineId) || null;
  const mediaList = overlay.media || [];
  const firstMedia = cmsArticle.mediaIds
    .map((id) => mediaList.find((m) => m.id === id))
    .find(Boolean);
  const coverImage = firstMedia?.url || vol.image;
  const coverImageAlt = firstMedia?.altText || vol.imageAlt;

  const refMap = new Map((overlay.references || []).map((r) => [r.id, r]));
  const authorNames = cmsArticle.authorIds
    .map((id) => overlay.contributorNames?.[id] || id)
    .filter(Boolean);
  const reviewerNames = cmsArticle.assignedReviewerIds
    .map((id) => overlay.contributorNames?.[id] || id)
    .filter(Boolean);

  const abstractSec = cmsArticle.sections.find((s) => s.key === 'abstract');
  const wordCount = cmsArticle.sections
    .filter((s) => s.enabled)
    .map((s) => s.body)
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return {
    id: cmsArticle.id,
    slug: cmsArticle.slug,
    title: cmsArticle.title,
    alternativeNames: cmsArticle.alternativeNames,
    articleType: cmsArticle.articleType,
    volumeId: vol.id,
    volumeSlug: vol.slug,
    parentDisciplineId: parentDisc?.id || cmsArticle.parentDisciplineId,
    parentDisciplineSlug: parentDisc?.slug || 'painting',
    subDisciplineId: cmsArticle.subDisciplineId,
    associatedArtFormIds: cmsArticle.associatedArtFormIds,
    countryAssociations: cmsArticle.countryIds,
    culturalTraditions: cmsArticle.culturalTraditions,
    keywords: cmsArticle.keywords,
    authorAttribution: authorNames.join(', ') || 'ArtistOcean Artopedia Research Desk',
    reviewerAttribution: reviewerNames.join(', ') || 'Artopedia Peer Review Board',
    editorialStatus: 'published',
    isSamplePreview: false,
    originalPublicationDate: (cmsArticle.originalPublishedAt || cmsArticle.createdAt).slice(0, 10),
    lastReviewedDate: (cmsArticle.lastReviewedAt || cmsArticle.updatedAt).slice(0, 10),
    versionNumber: cmsArticle.versionNumber,
    coverImage,
    coverImageAlt,
    estimatedReadMinutes: Math.max(4, Math.round(wordCount / 200)),
    abstract: {
      summary: abstractSec?.body?.trim() || cmsArticle.subtitle || cmsArticle.title,
      subjectOverview: cmsArticle.subtitle || `${cmsArticle.title} (${vol.title})`,
      scope: `${vol.title} · Peer-reviewed academic encyclopedia entry`,
      keyThemes: cmsArticle.keywords.slice(0, 6),
    },
    keyFacts: [
      { label: 'Encyclopedia Volume', value: `${vol.volumeNumber}: ${vol.title}` },
      { label: 'Article Type', value: cmsArticle.articleType.replace(/-/g, ' ') },
      { label: 'Version', value: `v${cmsArticle.versionNumber}` },
    ],
    sections: cmsArticle.sections
      .filter((s) => s.enabled)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        key: s.key as any,
        sectionNumber: s.sectionNumber,
        title: s.title,
        defaultTitle: s.title,
        enabled: s.enabled,
        order: s.order,
        blocks: [
          ...(s.body
            ? s.body
                .split(/\n{2,}/)
                .map((p) => p.trim())
                .filter(Boolean)
                .map((text) => ({ type: 'paragraph' as const, text, citationIds: s.citationIds }))
            : []),
          ...s.tables.map((t) => ({
            type: 'table' as const,
            caption: t.caption,
            headers: t.headers,
            rows: t.rows,
          })),
        ],
      })),
    footnotes: [],
    bibliography: cmsArticle.referenceIds
      .map((rid, idx) => {
        const ref = refMap.get(rid);
        if (!ref) return null;
        return {
          id: ref.id,
          refNumber: idx + 1,
          category: 'academic-book' as const,
          isSampleSlot: false,
          authors: ref.authorOrOrganization,
          shortAuthor: ref.authorOrOrganization,
          year: ref.publicationYear,
          title: ref.publicationTitle,
          publisher: ref.publisherOrJournal,
          url: ref.url,
          doi: ref.identifier,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    relatedArticleSlugs: [],
    seo: {
      metaTitle: sanitizeMetaText(`${cmsArticle.title} — ${vol.title} | Artopedia`, 68),
      metaDescription: sanitizeMetaText(
        abstractSec?.body?.trim() || cmsArticle.subtitle || cmsArticle.title,
        160
      ),
      canonicalPath: getArtopediaArticlePath(cmsArticle.slug),
      keywords: cmsArticle.keywords,
    },
  };
}

export const ArtEncyclopediaPage: React.FC = () => {
  const { setCurrentView } = useApp();
  const [activeVolumeSlug, setActiveVolumeSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseArtopediaVolumeSlugFromPath(window.location.pathname);
  });
  const [activeDisciplineSlug, setActiveDisciplineSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseArtopediaDisciplineSlugFromPath(window.location.pathname);
  });
  const [activeArticleSlug, setActiveArticleSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseArtopediaArticleSlugFromPath(window.location.pathname);
  });
  const [isCountriesDirectory, setIsCountriesDirectory] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseArtopediaCountriesRouteFromPath(window.location.pathname).isDirectoryIndex;
  });
  const [countriesInitialRegion, setCountriesInitialRegion] = useState<UNGeoRegion | 'all'>('all');
  const [activeCountrySlug, setActiveCountrySlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseArtopediaCountriesRouteFromPath(window.location.pathname).countrySlug;
  });
  const [activeTerritorySlug, setActiveTerritorySlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseArtopediaCountriesRouteFromPath(window.location.pathname).territorySlug;
  });
  const [isSearchPage, setIsSearchPage] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseArtopediaSearchRouteFromPath(window.location.pathname, window.location.search)
      .isSearchRoute;
  });
  const [searchRouteQuery, setSearchRouteQuery] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return parseArtopediaSearchRouteFromPath(window.location.pathname, window.location.search)
      .query;
  });
  const [searchRouteContentType, setSearchRouteContentType] = useState<
    SearchContentType | 'all'
  >(() => {
    if (typeof window === 'undefined') return 'all';
    return parseArtopediaSearchRouteFromPath(window.location.pathname, window.location.search)
      .initialContentType;
  });
  const [isRelationshipsManager, setIsRelationshipsManager] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseArtopediaRelationshipsRouteFromPath(window.location.pathname);
  });
  const [isGlossaryPage, setIsGlossaryPage] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseArtopediaGlossaryRouteFromPath(window.location.pathname);
  });
  const [isContributorsDirectory, setIsContributorsDirectory] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseContributorsRouteFromPath(window.location.pathname).isDirectory;
  });
  const [activeContributorSlug, setActiveContributorSlug] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return parseContributorsRouteFromPath(window.location.pathname).contributorSlug;
  });
  const [isContributorDashboard, setIsContributorDashboard] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseContributorsRouteFromPath(window.location.pathname).isDashboard;
  });
  const [resolvedContributorProfile, setResolvedContributorProfile] =
    useState<PublicContributorSummary | null>(null);
  const [publicOverlay, setPublicOverlay] = useState<PublicArtopediaOverlayPayload | null>(null);
  const [previewEditorialStatus, setPreviewEditorialStatus] =
    useState<AcademicEditorialStatus | null>(null);
  const [selectedFamily, setSelectedFamily] = useState<DisciplineFamily>('all');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [inspectorPayload, setInspectorPayload] =
    useState<ArtopediaInspectorPayload | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const globalTaxonomyStats = useMemo(() => getGlobalTaxonomyStats(), []);
  const countryDirectoryStats = useMemo(() => getCountryDirectoryStats(), []);

  useEffect(() => {
    let active = true;
    artopediaCmsApi
      .getPublicOverlay()
      .then((data) => {
        if (active) setPublicOverlay(data);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const seoOverrideMap = useMemo(() => {
    const map: Record<string, (typeof publicOverlay extends null ? never : NonNullable<typeof publicOverlay>['seoOverrides'][number])> = {};
    for (const ov of publicOverlay?.seoOverrides || []) {
      map[ov.entityKey] = ov;
    }
    return map;
  }, [publicOverlay]);

  const publishedCmsArticles = useMemo(() => {
    if (!publicOverlay) return [];
    const excluded = new Set(publicOverlay.excludedRecordIds || []);
    return (publicOverlay.articles || [])
      .filter((a) => a.workflowStage === 'published' && !excluded.has(a.id))
      .map((a) => ({
        raw: a,
        publicArticle: mapPublishedCmsArticleToPublic(a, publicOverlay),
      }));
  }, [publicOverlay]);

  const activeVolume = useMemo(
    () => getArtopediaVolumeBySlug(activeVolumeSlug),
    [activeVolumeSlug]
  );

  const activeDiscipline = useMemo(
    () => getDisciplineBySlug(activeDisciplineSlug),
    [activeDisciplineSlug]
  );

  const activeCmsArticleMatch = useMemo(() => {
    if (!activeArticleSlug) return null;
    const norm = activeArticleSlug.toLowerCase();
    return (
      publishedCmsArticles.find(
        (item) => item.raw.slug.toLowerCase() === norm || item.raw.id.toLowerCase() === norm
      ) || null
    );
  }, [activeArticleSlug, publishedCmsArticles]);

  const activeArticle = useMemo(() => {
    if (activeCmsArticleMatch) return activeCmsArticleMatch.publicArticle;
    return getAcademicArticleBySlug(activeArticleSlug);
  }, [activeArticleSlug, activeCmsArticleMatch]);

  const activeCountry = useMemo(
    () => getCountryBySlug(activeCountrySlug),
    [activeCountrySlug]
  );

  const activeTerritory = useMemo(
    () => getGeographicEntityBySlug(activeTerritorySlug),
    [activeTerritorySlug]
  );

  const activeDisciplineParentVolume = useMemo(() => {
    if (!activeDiscipline) return null;
    return getArtopediaVolumeBySlug(activeDiscipline.primaryVolumeSlug) || activeVolume;
  }, [activeDiscipline, activeVolume]);

  // Sync dedicated relationship, glossary, search, country, territory, article, discipline & volume routes with browser history
  useEffect(() => {
    const syncRouteFromLocation = () => {
      if (typeof window === 'undefined') return;
      const pathname = window.location.pathname;
      const search = window.location.search;
      const searchRoute = parseArtopediaSearchRouteFromPath(pathname, search);
      const countriesRoute = parseArtopediaCountriesRouteFromPath(pathname);
      const contribRoute = parseContributorsRouteFromPath(pathname);
      setIsRelationshipsManager(parseArtopediaRelationshipsRouteFromPath(pathname));
      setIsGlossaryPage(parseArtopediaGlossaryRouteFromPath(pathname));
      setIsContributorsDirectory(contribRoute.isDirectory);
      setActiveContributorSlug(contribRoute.contributorSlug);
      setIsContributorDashboard(contribRoute.isDashboard);
      setIsSearchPage(searchRoute.isSearchRoute);
      setSearchRouteQuery(searchRoute.query);
      setSearchRouteContentType(searchRoute.initialContentType);
      setIsCountriesDirectory(countriesRoute.isDirectoryIndex);
      setActiveCountrySlug(countriesRoute.countrySlug);
      setActiveTerritorySlug(countriesRoute.territorySlug);
      setActiveArticleSlug(parseArtopediaArticleSlugFromPath(pathname));
      setActiveVolumeSlug(parseArtopediaVolumeSlugFromPath(pathname));
      setActiveDisciplineSlug(parseArtopediaDisciplineSlugFromPath(pathname));
    };
    window.addEventListener('popstate', syncRouteFromLocation);
    window.addEventListener('ao-route-change', syncRouteFromLocation);
    return () => {
      window.removeEventListener('popstate', syncRouteFromLocation);
      window.removeEventListener('ao-route-change', syncRouteFromLocation);
    };
  }, []);

  useEffect(() => {
    if (!activeContributorSlug) {
      setResolvedContributorProfile(null);
      return;
    }
    let active = true;
    artopediaCmsApi
      .getPublicContributorProfile(activeContributorSlug)
      .then((res) => {
        if (active) setResolvedContributorProfile(res.contributor || null);
      })
      .catch(() => {
        if (active) setResolvedContributorProfile(null);
      });
    return () => {
      active = false;
    };
  }, [activeContributorSlug]);

  // Keep SEO page title, meta descriptions, robots indexing gate, OpenGraph, Twitter cards, canonical URL, and JSON-LD synchronized
  useEffect(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const excluded = new Set(publicOverlay?.excludedRecordIds || []);
    const cmsVolMap = new Map((publicOverlay?.volumes || []).map((v) => [v.id, v]));
    const cmsDiscMap = new Map((publicOverlay?.disciplines || []).map((d) => [d.id, d]));

    // 0. Contributor Workspace Dashboard -> strictly noindex, nofollow
    if (isContributorDashboard) {
      applySeoMetadataToDocument(
        buildProtectedRouteSeo('user_private', ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH),
        null
      );
      return;
    }

    // 0B. Global Contributors Directory & Public Contributor Profiles
    if (isContributorsDirectory) {
      if (activeContributorSlug) {
        if (resolvedContributorProfile) {
          const syntheticProfile = {
            ...resolvedContributorProfile,
            aoUserId: '',
            disciplineIds: resolvedContributorProfile.disciplineIds || [],
            roles: [],
            assignedVolumeIds: [],
            accountStatus: 'active' as const,
            publicVisibility: 'public' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            lastActiveAt: new Date().toISOString(),
          };
          const resolved = resolveSeoForRequestPath(
            `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${resolvedContributorProfile.slug}`,
            '',
            origin,
            {
              contributorProfiles: { [resolvedContributorProfile.id]: syntheticProfile },
            }
          );
          if (resolved) {
            applySeoMetadataToDocument(resolved.meta, resolved.jsonLd);
            return;
          }
        }
        applySeoMetadataToDocument(
          buildProtectedRouteSeo(
            'user_private',
            `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${activeContributorSlug}`
          ),
          null
        );
        return;
      }
      const dirSeo = resolveSeoForRequestPath(ARTOPEDIA_CONTRIBUTORS_BASE_PATH, '', origin, {});
      if (dirSeo) {
        applySeoMetadataToDocument(dirSeo.meta, dirSeo.jsonLd);
        return;
      }
    }

    // A. Direct URL pointing to an unpublished/draft or non-existent article slug -> strictly noindex
    if (activeArticleSlug && !activeArticle) {
      const meta = buildProtectedRouteSeo(
        'unpublished_draft',
        typeof window !== 'undefined' ? window.location.pathname : ARTOPEDIA_BASE_PATH
      );
      applySeoMetadataToDocument(meta, null);
      return;
    }

    // B. Academic Article (published CMS article or static preview article)
    if (activeArticle) {
      const effectiveStatus = previewEditorialStatus || activeArticle.editorialStatus;
      const allowIndex =
        EDITORIAL_STATUS_MAP[effectiveStatus].searchIndexingAllowed &&
        !excluded.has(activeArticle.id);
      const articleVol = getArtopediaVolumeBySlug(activeArticle.volumeSlug);

      if (activeCmsArticleMatch) {
        const meta = buildCmsArticleSeo(
          activeCmsArticleMatch.raw,
          articleVol?.title || 'Artopedia',
          [activeArticle.authorAttribution],
          activeArticle.coverImage,
          activeArticle.coverImageAlt,
          !allowIndex,
          seoOverrideMap[`article:${activeCmsArticleMatch.raw.id}`]
        );
        const jsonLd = buildArtopediaJsonLd(meta, origin, {
          articleIdentifier: activeArticle.id,
          versionNumber: activeArticle.versionNumber,
          volumeTitle: articleVol?.title,
          breadcrumbs: [
            { name: 'Home', path: '/' },
            { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
            ...(articleVol ? [{ name: articleVol.title, path: articleVol.routePath }] : []),
            { name: activeArticle.title, path: meta.canonicalUrl },
          ],
        });
        applySeoMetadataToDocument(meta, jsonLd);
        return;
      }

      // Static preview templates remain strictly noindex unless editorialStatus === 'published'
      const ov = seoOverrideMap[`article:${activeArticle.id}`];
      const meta = {
        entityKey: `article:${activeArticle.id}`,
        seoTitle: ov?.seoTitle || activeArticle.seo.metaTitle,
        metaDescription: ov?.metaDescription || activeArticle.seo.metaDescription,
        canonicalUrl: ov?.canonicalUrl || activeArticle.seo.canonicalPath,
        primaryKeyword: ov?.primaryKeyword || activeArticle.seo.keywords[0] || activeArticle.title,
        secondaryKeywords: ov?.secondaryKeywords || activeArticle.seo.keywords.slice(1),
        contentType: 'academic_article' as const,
        authorOrResearcher: ov?.authorOrResearcher || activeArticle.authorAttribution,
        lastUpdatedDate: activeArticle.lastReviewedDate || '2026-03-01',
        publicationDate: activeArticle.originalPublicationDate || '2026-02-01',
        featuredImage: ov?.featuredImage || activeArticle.coverImage,
        imageAltText: ov?.imageAltText || activeArticle.coverImageAlt,
        indexingStatus: (allowIndex ? 'index' : 'noindex') as 'index' | 'noindex',
        robotsDirective: allowIndex ? 'index, follow' : 'noindex, nofollow',
        indexingReason: allowIndex
          ? 'Published academic article'
          : 'Sample preview or pre-publication editorial status excluded from indexing',
        isOverridden: Boolean(ov),
      };
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        articleIdentifier: activeArticle.id,
        versionNumber: activeArticle.versionNumber,
        volumeTitle: articleVol?.title,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          ...(articleVol ? [{ name: articleVol.title, path: articleVol.routePath }] : []),
          { name: activeArticle.title, path: meta.canonicalUrl },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);
      return;
    }

    // C. Relationships Manager (editorial only -> noindex)
    if (isRelationshipsManager) {
      applySeoMetadataToDocument(
        buildProtectedRouteSeo('relationships', ARTOPEDIA_RELATIONSHIPS_BASE_PATH),
        null
      );
      return;
    }

    // D. Search Results & Filter Combinations -> strictly noindex
    if (isSearchPage) {
      applySeoMetadataToDocument(
        buildProtectedRouteSeo('search', ARTOPEDIA_SEARCH_BASE_PATH, searchRouteQuery),
        null
      );
      return;
    }

    // E. Glossary Page
    if (isGlossaryPage) {
      const glossaryEntries = buildPublishedGlossaryEntries(
        publishedCmsArticles.map((p) => p.publicArticle)
      );
      const meta = buildGlossarySeo(glossaryEntries.length, seoOverrideMap['glossary']);
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        glossaryTerms: glossaryEntries.map((g) => ({ term: g.term, definition: g.definition })),
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Glossary & Terminology', path: ARTOPEDIA_GLOSSARY_BASE_PATH },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);
      return;
    }

    // F. Country or Geographic Entity Profile
    if (activeCountry || activeTerritory) {
      const rec = activeCountry || activeTerritory!;
      const isSovereign = Boolean(activeCountry);
      const key = `${isSovereign ? 'country' : 'territory'}:${rec.id}`;
      const meta = buildCountryOrTerritorySeo(
        rec,
        isSovereign,
        null,
        excluded.has(rec.id),
        seoOverrideMap[key]
      );
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        countryCode: rec.iso2,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Global Country Directory', path: ARTOPEDIA_COUNTRIES_BASE_PATH },
          { name: rec.commonName, path: rec.profileUrl },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);
      return;
    }

    // G. Countries Directory
    if (isCountriesDirectory) {
      const meta = buildCountriesDirectorySeo(seoOverrideMap['countries-directory']);
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: 'Global Country Directory', path: ARTOPEDIA_COUNTRIES_BASE_PATH },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);
      return;
    }

    // H. Discipline / Sub-discipline / Art Form / Style Detail Page
    if (activeDiscipline && activeDisciplineParentVolume) {
      const canonicalPath = getArtopediaDisciplinePath(
        activeDisciplineParentVolume.slug,
        activeDiscipline.slug
      );
      const parentVolCms = cmsVolMap.get(activeDisciplineParentVolume.id);
      const parentVolPublic =
        !excluded.has(activeDisciplineParentVolume.id) &&
        !parentVolCms?.archived &&
        (parentVolCms?.visibility || 'public') === 'public';

      const meta = buildDisciplineSeo(
        activeDiscipline,
        parentVolCms?.title || activeDisciplineParentVolume.title,
        parentVolPublic,
        cmsDiscMap.get(activeDiscipline.id),
        excluded.has(activeDiscipline.id),
        seoOverrideMap[`discipline:${activeDiscipline.id}`]
      );
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        volumeTitle: activeDisciplineParentVolume.title,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: activeDisciplineParentVolume.title, path: activeDisciplineParentVolume.routePath },
          { name: activeDiscipline.title, path: canonicalPath },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);

      if (typeof window !== 'undefined' && window.location.pathname !== canonicalPath) {
        window.history.replaceState(
          {
            view: 'art-encyclopedia',
            volumeSlug: activeDisciplineParentVolume.slug,
            disciplineSlug: activeDiscipline.slug,
          },
          '',
          canonicalPath
        );
      }
      return;
    }

    // I. Volume Page
    if (activeVolume) {
      const meta = buildVolumeSeo(
        activeVolume,
        cmsVolMap.get(activeVolume.id),
        excluded.has(activeVolume.id),
        seoOverrideMap[`volume:${activeVolume.id}`]
      );
      if (!meta.featuredImage) {
        meta.featuredImage = activeVolume.image;
      }
      const jsonLd = buildArtopediaJsonLd(meta, origin, {
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
          { name: activeVolume.title, path: activeVolume.routePath },
        ],
      });
      applySeoMetadataToDocument(meta, jsonLd);

      if (typeof window !== 'undefined' && window.location.pathname !== activeVolume.routePath) {
        window.history.replaceState(
          { view: 'art-encyclopedia', volumeSlug: activeVolume.slug },
          '',
          activeVolume.routePath
        );
      }
      return;
    }

    // J. Artopedia Homepage
    const homeMeta = buildHomepageSeo(seoOverrideMap['homepage']);
    if (!homeMeta.featuredImage) {
      homeMeta.featuredImage = ARTOPEDIA_HERO_MEDIA.image;
    }
    const homeJsonLd = buildArtopediaJsonLd(homeMeta, origin, {
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Artopedia', path: ARTOPEDIA_BASE_PATH },
      ],
    });
    applySeoMetadataToDocument(homeMeta, homeJsonLd);
  }, [
    activeArticleSlug,
    activeArticle,
    activeCmsArticleMatch,
    previewEditorialStatus,
    isContributorDashboard,
    isContributorsDirectory,
    activeContributorSlug,
    resolvedContributorProfile,
    isRelationshipsManager,
    isSearchPage,
    searchRouteQuery,
    isGlossaryPage,
    isCountriesDirectory,
    activeCountry,
    activeTerritory,
    activeVolume,
    activeDiscipline,
    activeDisciplineParentVolume,
    publicOverlay,
    seoOverrideMap,
    publishedCmsArticles,
  ]);

  useEffect(() => {
    return () => {
      upsertJsonLdScript('artopedia-jsonld', null);
      upsertMetaTag('name', 'robots', 'index, follow');
    };
  }, []);

  const clearAllSubRoutes = () => {
    setInspectorPayload(null);
    setIsRelationshipsManager(false);
    setIsGlossaryPage(false);
    setIsContributorsDirectory(false);
    setActiveContributorSlug(null);
    setIsContributorDashboard(false);
    setIsSearchPage(false);
    setIsCountriesDirectory(false);
    setActiveCountrySlug(null);
    setActiveTerritorySlug(null);
    setActiveArticleSlug(null);
    setPreviewEditorialStatus(null);
    setActiveDisciplineSlug(null);
    setActiveVolumeSlug(null);
  };

  const navigateToVolume = (slug: string) => {
    const targetVolume = getArtopediaVolumeBySlug(slug);
    if (!targetVolume) return;
    clearAllSubRoutes();
    setActiveVolumeSlug(targetVolume.slug);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaVolumePath(targetVolume.slug);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', volumeSlug: targetVolume.slug },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDiscipline = (volumeSlug: string, disciplineSlug: string) => {
    const targetDiscipline = getDisciplineBySlug(disciplineSlug);
    if (!targetDiscipline) {
      navigateToVolume(volumeSlug);
      return;
    }
    const canonicalVolumeSlug = targetDiscipline.primaryVolumeSlug || volumeSlug;
    clearAllSubRoutes();
    setActiveVolumeSlug(canonicalVolumeSlug);
    setActiveDisciplineSlug(targetDiscipline.slug);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaDisciplinePath(
        canonicalVolumeSlug,
        targetDiscipline.slug
      );
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          {
            view: 'art-encyclopedia',
            volumeSlug: canonicalVolumeSlug,
            disciplineSlug: targetDiscipline.slug,
          },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToArticle = (articleSlug: string) => {
    const cmsMatch = publishedCmsArticles.find(
      (item) =>
        item.raw.slug.toLowerCase() === articleSlug.toLowerCase() ||
        item.raw.id.toLowerCase() === articleSlug.toLowerCase()
    );
    const target = cmsMatch?.publicArticle || getAcademicArticleBySlug(articleSlug);
    if (!target) return;
    clearAllSubRoutes();
    setPreviewEditorialStatus(target.editorialStatus);
    setActiveArticleSlug(target.slug);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaArticlePath(target.slug);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', articleSlug: target.slug },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToGlossary = () => {
    clearAllSubRoutes();
    setIsGlossaryPage(true);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== ARTOPEDIA_GLOSSARY_BASE_PATH) {
        window.history.pushState(
          { view: 'art-encyclopedia', glossary: true },
          '',
          ARTOPEDIA_GLOSSARY_BASE_PATH
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCountriesDirectory = (regionFilter: UNGeoRegion | 'all' = 'all') => {
    clearAllSubRoutes();
    setCountriesInitialRegion(regionFilter);
    setIsCountriesDirectory(true);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== ARTOPEDIA_COUNTRIES_BASE_PATH) {
        window.history.pushState(
          { view: 'art-encyclopedia', countriesDirectory: true },
          '',
          ARTOPEDIA_COUNTRIES_BASE_PATH
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCountry = (countrySlug: string) => {
    const target = getCountryBySlug(countrySlug);
    if (!target) return;
    clearAllSubRoutes();
    setActiveCountrySlug(target.slug);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaCountryPath(target.slug);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', countrySlug: target.slug },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTerritory = (territorySlug: string) => {
    const target = getGeographicEntityBySlug(territorySlug);
    if (!target) return;
    clearAllSubRoutes();
    setActiveTerritorySlug(target.slug);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaTerritoryPath(target.slug);
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', territorySlug: target.slug },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSearch = (
    query: string,
    contentType: SearchContentType | 'all' = 'all'
  ) => {
    clearAllSubRoutes();
    setSearchRouteQuery(query.trim());
    setSearchRouteContentType(contentType);
    setIsSearchPage(true);
    if (typeof window !== 'undefined') {
      const targetPath = getArtopediaSearchPath(query, contentType);
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', searchQuery: query.trim(), contentType },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSearchRecord = (record: ArtopediaSearchRecord) => {
    switch (record.target.kind) {
      case 'volume':
        navigateToVolume(record.target.volumeSlug);
        return;
      case 'discipline':
        navigateToDiscipline(record.target.volumeSlug, record.target.disciplineSlug);
        return;
      case 'article':
        navigateToArticle(record.target.articleSlug);
        return;
      case 'country':
        navigateToCountry(record.target.countrySlug);
        return;
      case 'territory':
        navigateToTerritory(record.target.territorySlug);
        return;
      case 'region':
        navigateToArtopediaHome();
        setInspectorPayload({ kind: 'region', data: record.target.region });
        return;
      case 'pillar':
        navigateToArtopediaHome();
        setInspectorPayload({ kind: 'pillar', data: record.target.pillar });
        return;
    }
  };

  const navigateToRelationshipManager = () => {
    clearAllSubRoutes();
    setIsRelationshipsManager(true);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== ARTOPEDIA_RELATIONSHIPS_BASE_PATH) {
        window.history.pushState(
          { view: 'art-encyclopedia', relationshipsManager: true },
          '',
          ARTOPEDIA_RELATIONSHIPS_BASE_PATH
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToKnowledgeNode = (node: KnowledgeNodeRecord) => {
    switch (node.target.kind) {
      case 'volume':
        navigateToVolume(node.target.volumeSlug);
        return;
      case 'discipline':
        navigateToDiscipline(node.target.volumeSlug, node.target.disciplineSlug);
        return;
      case 'article':
        navigateToArticle(node.target.articleSlug);
        return;
      case 'country':
        navigateToCountry(node.target.countrySlug);
        return;
      case 'territory':
        navigateToTerritory(node.target.territorySlug);
        return;
      case 'region':
        navigateToArtopediaHome();
        setInspectorPayload({ kind: 'region', data: node.target.region });
        return;
      case 'pillar':
        navigateToArtopediaHome();
        setInspectorPayload({ kind: 'pillar', data: node.target.pillar });
        return;
    }
  };

  const navigateToArtopediaHome = () => {
    clearAllSubRoutes();
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== ARTOPEDIA_BASE_PATH || window.location.search) {
        window.history.pushState({ view: 'art-encyclopedia' }, '', ARTOPEDIA_BASE_PATH);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDisciplinesLanding = () => {
    navigateToArtopediaHome();
    window.setTimeout(() => {
      const el = document.getElementById('artopedia-volumes');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const filteredVolumes = useMemo(() => {
    if (selectedFamily === 'all') return ARTOPEDIA_VOLUMES_CONFIG;
    return ARTOPEDIA_VOLUMES_CONFIG.filter((v) => v.family === selectedFamily);
  }, [selectedFamily]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchFromInspector = (term: string) => {
    setInspectorPayload(null);
    navigateToSearch(term, 'all');
  };

  const navigateToContributorsDirectory = (slug: string | null = null) => {
    clearAllSubRoutes();
    setIsContributorsDirectory(true);
    setActiveContributorSlug(slug);
    if (typeof window !== 'undefined') {
      const targetPath = slug
        ? `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${encodeURIComponent(slug)}`
        : ARTOPEDIA_CONTRIBUTORS_BASE_PATH;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(
          { view: 'art-encyclopedia', contributors: true, contributorSlug: slug },
          '',
          targetPath
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToContributorDashboard = () => {
    clearAllSubRoutes();
    setIsContributorDashboard(true);
    if (typeof window !== 'undefined') {
      if (window.location.pathname !== ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH) {
        window.history.pushState(
          { view: 'art-encyclopedia', contributorDashboard: true },
          '',
          ARTOPEDIA_CONTRIBUTOR_DASHBOARD_PATH
        );
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToArtopediaPath = (rawPath: string) => {
    const clean = normalizeCanonicalPath(rawPath);
    if (typeof window !== 'undefined' && window.location.pathname !== clean) {
      window.history.pushState({ view: 'art-encyclopedia' }, '', clean);
      window.dispatchEvent(new Event('ao-route-change'));
    } else {
      const contrib = parseContributorsRouteFromPath(clean);
      if (contrib.isDashboard) {
        navigateToContributorDashboard();
      } else if (contrib.isDirectory) {
        navigateToContributorsDirectory(contrib.contributorSlug);
      } else if (clean === ARTOPEDIA_BASE_PATH) {
        navigateToArtopediaHome();
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated Contributor Workspace Dashboard (/artopedia/contributor/dashboard)
  if (isContributorDashboard) {
    return <ArtopediaContributorDashboard onNavigate={navigateToArtopediaPath} />;
  }

  // Dedicated Global Contributors Directory & Public Profiles (/artopedia/contributors[/ :slug])
  if (isContributorsDirectory) {
    return (
      <ArtopediaContributorsDirectory
        selectedSlug={activeContributorSlug}
        onNavigate={navigateToArtopediaPath}
        onOpenContributorDashboard={navigateToContributorDashboard}
      />
    );
  }

  // Dedicated Editorial Relationship Management Interface (/art-encyclopedia/relationships)
  if (isRelationshipsManager) {
    return (
      <ArtopediaRelationshipManager
        onNavigateNode={navigateToKnowledgeNode}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Dedicated Global Search & Discovery Results View (/art-encyclopedia/search?q=...)
  if (isSearchPage) {
    return (
      <ArtopediaSearchResultsPage
        query={searchRouteQuery}
        initialContentType={searchRouteContentType}
        onExecuteSearch={navigateToSearch}
        onSelectRecord={navigateToSearchRecord}
        onBrowseByDiscipline={navigateToDisciplinesLanding}
        onBrowseByCountry={() => navigateToCountriesDirectory('all')}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Dedicated Country or Separate Geographic Entity Profile View
  if (activeCountry || activeTerritory) {
    return (
      <ArtopediaCountryProfilePage
        country={activeCountry}
        geographicEntity={activeTerritory}
        onSelectCountry={navigateToCountry}
        onSelectVolume={navigateToVolume}
        onSelectDiscipline={navigateToDiscipline}
        onSelectArticle={navigateToArticle}
        onNavigateCountriesDirectory={() => navigateToCountriesDirectory('all')}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Dedicated 195-Country Global Art & Cultural Traditions Directory (/art-encyclopedia/countries)
  if (isCountriesDirectory) {
    return (
      <ArtopediaCountriesDirectory
        initialRegionFilter={countriesInitialRegion}
        onSelectCountry={navigateToCountry}
        onSelectTerritory={navigateToTerritory}
        onSelectVolume={navigateToVolume}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Dedicated Glossary & Terminology Page (/art-encyclopedia/glossary)
  if (isGlossaryPage) {
    return (
      <ArtopediaGlossaryPage
        publishedArticles={publishedCmsArticles.map((p) => p.publicArticle)}
        onSelectArticle={navigateToArticle}
        onSelectDiscipline={navigateToDiscipline}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Strictly block direct URL access to unpublished/draft/non-existent articles (noindex, nofollow)
  if (activeArticleSlug && !activeArticle) {
    return (
      <div className="w-full bg-[#F8F6F1] text-[#0B1E38] min-h-[70vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-lg border border-stone-200 bg-white p-8 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A5B32]">
            Editorial Verification Gate · Non-Indexed
          </p>
          <h1 className="text-2xl font-bold text-[#0B1E38]">
            Encyclopedia Entry Not Yet Published
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            This Artopedia article is either still undergoing scholarly, cultural, and editorial review or does not exist at this URL. Draft and private research records remain inaccessible to public search engines.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={navigateToArtopediaHome}
              className="bg-[#0B1E38] px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-white onboarding-white-text cursor-pointer"
            >
              Return to Artopedia
            </button>
            <button
              type="button"
              onClick={() => navigateToSearch('', 'all')}
              className="border border-stone-300 bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#0B1E38] cursor-pointer"
            >
              Search Published Records
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dedicated Standard Academic Article View (/art-encyclopedia/article/:slug)
  if (activeArticle) {
    return (
      <ArtopediaAcademicArticlePage
        article={activeArticle}
        onSelectVolume={navigateToVolume}
        onSelectDiscipline={navigateToDiscipline}
        onSelectArticle={navigateToArticle}
        onSelectSearchRecord={navigateToSearchRecord}
        onNavigateKnowledgeNode={navigateToKnowledgeNode}
        onSearchKeyword={(kw) => navigateToSearch(kw, 'all')}
        onOpenRelationshipManager={navigateToRelationshipManager}
        onExploreCountriesDirectory={() => navigateToCountriesDirectory('all')}
        onExploreGlobalSearch={() => navigateToSearch('', 'all')}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onEditorialStatusPreviewChange={setPreviewEditorialStatus}
      />
    );
  }

  // Dedicated Discipline Detail Page View (/art-encyclopedia/:volumeSlug/:disciplineSlug)
  if (activeDiscipline && activeDisciplineParentVolume) {
    return (
      <ArtopediaDisciplineDetailPage
        discipline={activeDiscipline}
        parentVolume={activeDisciplineParentVolume}
        onSelectVolume={navigateToVolume}
        onSelectDiscipline={navigateToDiscipline}
        onSelectArticle={navigateToArticle}
        onNavigateKnowledgeNode={navigateToKnowledgeNode}
        onOpenRelationshipManager={navigateToRelationshipManager}
        onExploreCountriesDirectory={() => navigateToCountriesDirectory('all')}
        onExploreGlobalSearch={() => navigateToSearch('', 'all')}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Dedicated Volume Listing Page View (/art-encyclopedia/:slug)
  if (activeVolume) {
    return (
      <ArtopediaVolumePage
        volume={activeVolume}
        onSelectVolume={navigateToVolume}
        onSelectDiscipline={navigateToDiscipline}
        onNavigateArtopediaHome={navigateToArtopediaHome}
        onNavigateSiteHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38]">
      {/* ================================================================= */}
      {/* 1. EDITORIAL HERO SECTION                                         */}
      {/* ================================================================= */}
      <section
        aria-labelledby="artopedia-hero-heading"
        className="w-full border-b border-stone-200/90 bg-[#F8F6F1]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Editorial Masthead & Live Search */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#0E7490]">
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>ArtistOcean Global Reference Archive</span>
              </div>

              <h1
                id="artopedia-hero-heading"
                className="mt-4 fredericka-the-great-regular font-fredericka text-5xl sm:text-6xl lg:text-[64px] leading-[1.02] tracking-wide text-[#0B1E38]"
              >
                ARTOPEDIA
              </h1>

              <p className="mt-3 text-xl sm:text-2xl font-bold text-[#0B1E38] tracking-tight text-balance">
                A Global Encyclopedia of Arts
              </p>

              <p className="mt-2 text-sm sm:text-base font-medium text-[#9A5B32]">
                Explore the World of Art, Knowledge and Creativity.
              </p>

              <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl">
                Discover the world&apos;s artistic disciplines, art forms, cultural traditions, techniques, history and creative knowledge through a comprehensive global encyclopedia.
              </p>

              {/* Prominent Global Search & Discovery Bar */}
              <div className="mt-7 max-w-2xl">
                <ArtopediaSearchBar
                  inputRef={searchInputRef}
                  onSubmitSearch={(q) => navigateToSearch(q, 'all')}
                  onSelectRecord={navigateToSearchRecord}
                />
              </div>

              {/* Primary CTA & Quiet Editorial Jump Link */}
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => scrollToSection('artopedia-volumes')}
                  className="inline-flex items-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-white onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explore Artopedia</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('artopedia-world')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Discover Art Around the World</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Curatorial Archival Figure */}
            <figure className="lg:col-span-5 flex flex-col">
              <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] lg:min-h-0 overflow-hidden bg-[#ECE8E0] border border-stone-200/90">
                {!heroImgFailed ? (
                  <img
                    src={ARTOPEDIA_HERO_MEDIA.image}
                    alt={ARTOPEDIA_HERO_MEDIA.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="block h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center text-[#0B1E38]/60">
                    <BookOpen className="h-10 w-10 text-[#0E7490]" aria-hidden="true" />
                    <span className="text-xs font-bold uppercase tracking-[0.2em]">
                      Artopedia Archival Library
                    </span>
                  </div>
                )}
              </div>
              <figcaption className="mt-2.5 text-xs text-stone-500">
                {ARTOPEDIA_HERO_MEDIA.caption}
              </figcaption>
            </figure>
          </div>

          {/* Full-Width Editorial Index Ribbon Below Hero Split */}
          <nav
            aria-label="Artopedia Page Sections"
            className="mt-10 pt-6 border-t border-stone-200/90 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-xs sm:text-sm"
          >
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-stone-600">
              <button
                type="button"
                onClick={() => navigateToSearch('', 'all')}
                className="font-semibold text-[#0E7490] hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                Global Search
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => scrollToSection('artopedia-volumes')}
                className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                15 Encyclopedia Volumes
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => scrollToSection('artopedia-classification')}
                className="font-semibold text-stone-700 hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                Classification (L1–L6)
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigateToCountriesDirectory('all')}
                className="font-semibold text-[#0E7490] hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                {countryDirectoryStats.totalStates} Countries Directory
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => scrollToSection('artopedia-knowledge')}
                className="font-semibold text-stone-700 hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                7 Knowledge Pathways
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => scrollToSection('artopedia-featured')}
                className="font-semibold text-stone-700 hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                Featured Articles
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={navigateToGlossary}
                className="font-semibold text-stone-700 hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                Glossary
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={navigateToRelationshipManager}
                className="font-semibold text-[#9A5B32] hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                Knowledge Connections
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigateToContributorsDirectory(null)}
                className="font-semibold text-[#0E7490] hover:text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
              >
                Global Contributors
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={navigateToContributorDashboard}
                className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                Contributor Workspace
              </button>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({ view: 'admin', section: 'artopedia-cms' }, '', '/admin/artopedia');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }}
                className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
              >
                Artopedia CMS
              </button>
            </div>

            <p className="text-xs text-stone-500 tabular-nums">
              {ARTOPEDIA_VOLUMES_CONFIG.length} Volumes · {globalTaxonomyStats.totalMajorDisciplines} Major Disciplines · {countryDirectoryStats.totalStates} Sovereign States
            </p>
          </nav>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 1B. ADVANCED DISCOVERY PATHWAYS (6 DEDICATED BROWSE MODES)        */}
      {/* ================================================================= */}
      <ArtopediaDiscoveryHub
        onBrowseByDiscipline={() => scrollToSection('artopedia-volumes')}
        onBrowseByCountry={() => navigateToCountriesDirectory('all')}
        onBrowseByCategory={(category) => navigateToSearch('', category)}
      />

      {/* ================================================================= */}
      {/* 2. EXPLORE BY MAJOR DISCIPLINES (15-VOLUME NAVIGATION + CARDS)    */}
      {/* ================================================================= */}
      <section
        id="artopedia-volumes"
        aria-labelledby="artopedia-volumes-heading"
        className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16 sm:py-22 scroll-mt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
              Encyclopedia Volumes I – XV
            </p>
            <h2
              id="artopedia-volumes-heading"
              className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance"
            >
              Explore by Major Disciplines
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              Browse the fifteen foundational volumes of Artopedia, structured to expand into hundreds of specialized disciplines and thousands of researched art-form entries.
            </p>
          </div>

          {/* Functional Discipline Family Filter Bar */}
          <div
            role="group"
            aria-label="Filter encyclopedia volumes by discipline family"
            className="flex flex-wrap items-center gap-1.5"
          >
            {DISCIPLINE_FAMILY_FILTERS.map((fam) => {
              const isActive = selectedFamily === fam.id;
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setSelectedFamily(fam.id)}
                  className={`px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50 hover:text-[#0B1E38]'
                  }`}
                >
                  {fam.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Reusable Responsive 15-Volume Quick Navigation Directory */}
        <div className="mt-8">
          <ArtopediaVolumeNav
            variant="directory"
            activeVolumeSlug={activeVolumeSlug}
            onSelectVolume={navigateToVolume}
          />
        </div>

        {/* 15 Volume Cards Grid (Each Navigates to Dedicated Volume Route) */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredVolumes.map((volume) => (
            <ArtopediaVolumeCard
              key={volume.id}
              volume={volume}
              onNavigate={navigateToVolume}
            />
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2B. GLOBAL ART DISCIPLINE CLASSIFICATION SYSTEM (L1 – L6)         */}
      {/* ================================================================= */}
      <ArtopediaClassificationExplorer
        mode="global"
        onOpenVolume={navigateToVolume}
        onOpenDiscipline={navigateToDiscipline}
      />

      {/* ================================================================= */}
      {/* 3. DISCOVER ART AROUND THE WORLD                                  */}
      {/* ================================================================= */}
      <ArtopediaWorldExplorer
        onSelectRegion={(region) => setInspectorPayload({ kind: 'region', data: region })}
        onOpenCountriesDirectory={navigateToCountriesDirectory}
        onOpenCountryProfile={navigateToCountry}
      />

      {/* ================================================================= */}
      {/* 4. EXPLORE KNOWLEDGE (7 STRUCTURED SECTIONS)                      */}
      {/* ================================================================= */}
      <ArtopediaKnowledgeSection
        onSelectPillar={(pillar) => setInspectorPayload({ kind: 'pillar', data: pillar })}
      />

      {/* ================================================================= */}
      {/* 5. FEATURED ENCYCLOPEDIA ARTICLES (ACADEMIC TEMPLATE PREVIEWS)    */}
      {/* ================================================================= */}
      <ArtopediaFeaturedArticles onOpenArticle={navigateToArticle} />

      {/* ================================================================= */}
      {/* ACCESSIBLE PREVIEW MODAL (REGIONS, COUNTRIES, PILLARS, ARTICLES)  */}
      {/* ================================================================= */}
      <ArtopediaInspectorModal
        payload={inspectorPayload}
        onClose={() => setInspectorPayload(null)}
        onSearchTopic={handleSearchFromInspector}
      />
    </div>
  );
};
