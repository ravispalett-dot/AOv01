import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe2,
  Palette,
  Search,
  X,
} from 'lucide-react';
import type { CreativeCategory } from '../types';
import type {
  ArtopediaArtFormRecord,
  ArtopediaContentType,
} from '../types/artopediaCmsTypes';
import { ART_DISCIPLINES } from '../data/artDisciplines';
import { ARTOPEDIA_COUNTRIES } from '../data/artopediaCountries';
import { ARTOPEDIA_STARTER_ART_FORMS } from '../data/artopediaStarterCatalog';
import {
  type ArtopediaDiscoveryMode,
  COUNTRY_RECORD_MAP,
  buildArtopediaDiscoveryUrl,
  filterPublishedArtForms,
  getCountriesWithPublishedArtForms,
  parseArtopediaDiscoveryRoute,
  resolveArtopediaContentType,
} from '../data/artopediaDiscoveryHelpers';
import type { ArtopediaAssociatedArtistSummary } from '../data/artopediaArtistDirectory';
import { artopediaCmsApi } from '../services/artopediaCmsApi';
import { sanitizeMetaText } from '../data/artopediaSeoEngine';
import { upsertCanonicalLink, upsertJsonLdScript, upsertMetaTag } from '../utils/seoHeadSync';
import { ArtopediaArtFormCard } from './artopedia/ArtopediaArtFormCard';
import { ArtopediaArtFormDetailPage } from './artopedia/ArtopediaArtFormDetailPage';
import { ArtopediaCopyrightNoticeModal } from './artopedia/ArtopediaCopyrightNoticeModal';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';

const INITIAL_PUBLISHED_FALLBACK = ARTOPEDIA_STARTER_ART_FORMS.filter(
  (a) => a.publicationStatus === 'published'
);

const HOME_DISCIPLINE_BY_CATEGORY = ART_DISCIPLINES.reduce(
  (acc, item) => {
    acc[item.category] = item;
    return acc;
  },
  {} as Record<CreativeCategory, (typeof ART_DISCIPLINES)[number]>
);

const ALPHABET_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
type CountryAlphaFilter = 'FEATURED' | 'ALL' | string;
type DisciplineContentTypeFilter = 'ALL' | ArtopediaContentType;

export const ArtEncyclopediaPage: React.FC = () => {
  const rightDisciplineContentRef = useRef<HTMLDivElement | null>(null);
  const countryContentRef = useRef<HTMLDivElement | null>(null);
  const countryRailRef = useRef<HTMLDivElement | null>(null);

  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        page: 'discovery' as const,
        mode: 'discipline' as ArtopediaDiscoveryMode,
        countryId: null,
        disciplineId: 'Visual Art' as CreativeCategory | null,
        artFormSlug: null,
      };
    }
    return parseArtopediaDiscoveryRoute(window.location.pathname, window.location.search);
  }, []);

  const [discoveryMode, setDiscoveryMode] = useState<ArtopediaDiscoveryMode>(initialRoute.mode);
  const [selectedDisciplineId, setSelectedDisciplineId] = useState<CreativeCategory | null>(
    initialRoute.disciplineId || (initialRoute.mode === 'discipline' ? 'Visual Art' : null)
  );
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(initialRoute.countryId);
  const [activeArtFormSlug, setActiveArtFormSlug] = useState<string | null>(
    initialRoute.page === 'detail' ? initialRoute.artFormSlug : null
  );

  // Discipline panel search, content-type distinction & mobile collapse
  const [disciplineSearch, setDisciplineSearch] = useState('');
  const [disciplineContentTypeFilter, setDisciplineContentTypeFilter] =
    useState<DisciplineContentTypeFilter>('ALL');
  const [mobileDisciplineExpanded, setMobileDisciplineExpanded] = useState(true);

  // Country alphabetical filter + horizontal search + content-type filter
  const [countryAlphaFilter, setCountryAlphaFilter] = useState<CountryAlphaFilter>(
    initialRoute.countryId ? 'ALL' : 'FEATURED'
  );
  const [countrySearch, setCountrySearch] = useState('');
  const [countryContentTypeFilter, setCountryContentTypeFilter] =
    useState<DisciplineContentTypeFilter>('ALL');

  const [publishedArtForms, setPublishedArtForms] = useState<ArtopediaArtFormRecord[]>(
    INITIAL_PUBLISHED_FALLBACK
  );
  const [detailArtForm, setDetailArtForm] = useState<ArtopediaArtFormRecord | null>(null);
  const [detailRelatedForms, setDetailRelatedForms] = useState<ArtopediaArtFormRecord[]>([]);
  const [detailAssociatedArtists, setDetailAssociatedArtists] = useState<
    ArtopediaAssociatedArtistSummary[]
  >([]);
  const [loadingCatalog, setLoadingCatalog] = useState<boolean>(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [copyrightModalTab, setCopyrightModalTab] = useState<'notice' | 'report' | null>(null);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);
  const [detailNotFound, setDetailNotFound] = useState<boolean>(false);

  // Fetch published art forms from backend (reflects newly published admin art forms live)
  const loadPublishedCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const res = await artopediaCmsApi.getPublicArtForms();
      if (Array.isArray(res?.artForms)) {
        setPublishedArtForms(
          res.artForms.filter((item) => item.publicationStatus === 'published')
        );
      }
    } catch {
      setPublishedArtForms((prev) => (prev.length > 0 ? prev : INITIAL_PUBLISHED_FALLBACK));
      setCatalogError('Unable to refresh the live catalogue. Showing saved entries.');
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    loadPublishedCatalog();
  }, [loadPublishedCatalog]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const parsed = parseArtopediaDiscoveryRoute(
        window.location.pathname,
        window.location.search
      );
      setDiscoveryMode(parsed.mode);
      setSelectedCountryId(parsed.countryId);
      setSelectedDisciplineId(parsed.disciplineId);
      setActiveArtFormSlug(parsed.page === 'detail' ? parsed.artFormSlug : null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Load detail record whenever activeArtFormSlug changes
  useEffect(() => {
    if (!activeArtFormSlug) {
      setDetailArtForm(null);
      setDetailRelatedForms([]);
      setDetailAssociatedArtists([]);
      setDetailNotFound(false);
      return;
    }

    let cancelled = false;
    const localMatch = publishedArtForms.find(
      (a) => a.slug === activeArtFormSlug || a.id === activeArtFormSlug
    );
    if (localMatch) {
      setDetailArtForm(localMatch);
      setDetailNotFound(false);
    }

    setLoadingDetail(true);
    artopediaCmsApi
      .getPublicArtFormDetail(activeArtFormSlug)
      .then((res) => {
        if (cancelled) return;
        setDetailArtForm(res.artForm);
        setDetailRelatedForms(res.relatedArtForms || []);
        setDetailAssociatedArtists(res.associatedArtists || []);
        setDetailNotFound(false);
      })
      .catch(() => {
        if (cancelled) return;
        if (localMatch) {
          const fallbackRelated = publishedArtForms
            .filter(
              (a) =>
                a.id !== localMatch.id &&
                (localMatch.relatedArtFormIds.includes(a.id) ||
                  a.countryIds.some((c) => localMatch.countryIds.includes(c)) ||
                  a.disciplineIds.some((d) => localMatch.disciplineIds.includes(d)))
            )
            .slice(0, 3);
          setDetailRelatedForms(fallbackRelated);
          setDetailAssociatedArtists([]);
          setDetailNotFound(false);
        } else {
          setDetailArtForm(null);
          setDetailRelatedForms([]);
          setDetailAssociatedArtists([]);
          setDetailNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeArtFormSlug, publishedArtForms]);

  // Update browser URL cleanly without page reloads
  const syncBrowserUrl = useCallback(
    (
      nextMode: ArtopediaDiscoveryMode,
      countryId: string | null,
      disciplineId: CreativeCategory | null,
      artFormSlug: string | null
    ) => {
      if (typeof window === 'undefined') return;
      const target = buildArtopediaDiscoveryUrl({
        mode: nextMode,
        countryId,
        disciplineId,
        artFormSlug,
      });
      const current = `${window.location.pathname}${window.location.search}`;
      if (current !== target) {
        window.history.pushState({ view: 'art-encyclopedia' }, '', target);
      }
    },
    []
  );

  // Sync <head> SEO metadata cleanly
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;

    const selectedCountry = selectedCountryId ? COUNTRY_RECORD_MAP[selectedCountryId] : null;
    const selectedDiscipline = selectedDisciplineId
      ? HOME_DISCIPLINE_BY_CATEGORY[selectedDisciplineId]
      : null;

    let title = 'Artopedia — Global Encyclopedia of Arts | ArtistOcean';
    let description =
      "Explore culturally significant painting, craft, theatre, dance, music, design, and living traditions from countries across the globe — organised using ArtistOcean's existing Art Disciplines.";
    let canonicalPath = buildArtopediaDiscoveryUrl({
      mode: discoveryMode,
      countryId: selectedCountryId,
      disciplineId: selectedDisciplineId,
      artFormSlug: activeArtFormSlug,
    });

    if (activeArtFormSlug && detailArtForm) {
      const firstCountry = detailArtForm.countryIds
        .map((id) => COUNTRY_RECORD_MAP[id]?.commonName)
        .filter(Boolean)[0];
      title = `${detailArtForm.name}${firstCountry ? ` (${firstCountry})` : ''} — Artopedia | ArtistOcean`;
      description = sanitizeMetaText(detailArtForm.shortDescription, 160);
      canonicalPath = `/art-encyclopedia/art-form/${detailArtForm.slug}`;
    } else if (discoveryMode === 'country' && selectedCountry) {
      title = `Explore the Arts of ${selectedCountry.commonName} — Artopedia | ArtistOcean`;
      description = `Discover culturally significant art forms from ${selectedCountry.commonName} on Artopedia, organised by ArtistOcean Art Disciplines.`;
    } else if (discoveryMode === 'discipline' && selectedDiscipline) {
      title = `Explore ${selectedDiscipline.name} Around the World — Artopedia | ArtistOcean`;
      description = `Discover ${selectedDiscipline.name} art forms across countries on Artopedia.`;
    }

    const absUrl = `${window.location.origin}${canonicalPath}`;
    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('name', 'robots', 'index, follow');
    upsertCanonicalLink(absUrl);
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', absUrl);
    upsertJsonLdScript('artopedia-jsonld', null);
  }, [activeArtFormSlug, detailArtForm, discoveryMode, selectedCountryId, selectedDisciplineId]);

  const handleSwitchMode = useCallback(
    (nextMode: ArtopediaDiscoveryMode) => {
      setActiveArtFormSlug(null);
      setDiscoveryMode(nextMode);
      if (nextMode === 'discipline') {
        setMobileDisciplineExpanded(true);
      }
      syncBrowserUrl(nextMode, selectedCountryId, selectedDisciplineId, null);
    },
    [selectedCountryId, selectedDisciplineId, syncBrowserUrl]
  );

  const handleSelectDiscipline = useCallback(
    (disciplineId: CreativeCategory | null) => {
      setActiveArtFormSlug(null);
      setDiscoveryMode('discipline');
      if (disciplineId !== selectedDisciplineId || disciplineId === null) {
        setDisciplineContentTypeFilter('ALL');
      }
      setSelectedDisciplineId(disciplineId);
      syncBrowserUrl('discipline', selectedCountryId, disciplineId, null);
      if (
        disciplineId &&
        typeof window !== 'undefined' &&
        window.innerWidth < 1024 &&
        rightDisciplineContentRef.current
      ) {
        setMobileDisciplineExpanded(false);
        rightDisciplineContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [selectedCountryId, selectedDisciplineId, syncBrowserUrl]
  );

  const handleSelectCountry = useCallback(
    (countryId: string | null) => {
      setActiveArtFormSlug(null);
      setDiscoveryMode('country');
      if (countryId !== selectedCountryId || countryId === null) {
        setCountryContentTypeFilter('ALL');
      }
      setSelectedCountryId(countryId);
      syncBrowserUrl('country', countryId, selectedDisciplineId, null);
      if (countryId && countryContentRef.current && typeof window !== 'undefined' && window.innerWidth < 768) {
        countryContentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [selectedCountryId, selectedDisciplineId, syncBrowserUrl]
  );

  const handleOpenArtForm = useCallback(
    (slug: string) => {
      setActiveArtFormSlug(slug);
      syncBrowserUrl(discoveryMode, selectedCountryId, selectedDisciplineId, slug);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [discoveryMode, selectedCountryId, selectedDisciplineId, syncBrowserUrl]
  );

  const handleBackFromDetail = useCallback(() => {
    setActiveArtFormSlug(null);
    syncBrowserUrl(discoveryMode, selectedCountryId, selectedDisciplineId, null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [discoveryMode, selectedCountryId, selectedDisciplineId, syncBrowserUrl]);

  const scrollCountryRail = (direction: 'left' | 'right') => {
    if (!countryRailRef.current) return;
    const distance = Math.max(320, countryRailRef.current.clientWidth * 0.65);
    countryRailRef.current.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  // Country index computations
  const countriesWithArt = useMemo(
    () => getCountriesWithPublishedArtForms(publishedArtForms),
    [publishedArtForms]
  );

  const countryPublishedCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of countriesWithArt) {
      counts.set(entry.country.id, entry.count);
    }
    return counts;
  }, [countriesWithArt]);

  const letterCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const letter of ALPHABET_LETTERS) map.set(letter, 0);
    for (const c of ARTOPEDIA_COUNTRIES) {
      const initial = c.commonName.trim().charAt(0).toUpperCase();
      if (map.has(initial)) {
        map.set(initial, (map.get(initial) || 0) + 1);
      }
    }
    return map;
  }, []);

  const horizontalCountryList = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (query) {
      return [...ARTOPEDIA_COUNTRIES]
        .filter(
          (c) =>
            c.commonName.toLowerCase().includes(query) ||
            c.officialName.toLowerCase().includes(query) ||
            c.iso2.toLowerCase() === query ||
            c.iso3.toLowerCase() === query
        )
        .sort((a, b) => {
          const ca = countryPublishedCounts.get(a.id) || 0;
          const cb = countryPublishedCounts.get(b.id) || 0;
          if (ca !== cb) return cb - ca;
          return a.commonName.localeCompare(b.commonName);
        });
    }

    if (countryAlphaFilter === 'FEATURED') {
      return countriesWithArt.map((item) => item.country);
    }

    if (countryAlphaFilter === 'ALL') {
      return [...ARTOPEDIA_COUNTRIES].sort((a, b) => a.commonName.localeCompare(b.commonName));
    }

    return ARTOPEDIA_COUNTRIES.filter(
      (c) => c.commonName.trim().charAt(0).toUpperCase() === countryAlphaFilter
    ).sort((a, b) => {
      const ca = countryPublishedCounts.get(a.id) || 0;
      const cb = countryPublishedCounts.get(b.id) || 0;
      if (ca !== cb) return cb - ca;
      return a.commonName.localeCompare(b.commonName);
    });
  }, [countryAlphaFilter, countryPublishedCounts, countrySearch, countriesWithArt]);

  // Discipline index computations using ArtistOcean's exact ART_DISCIPLINES master list & home icons
  const disciplinePublishedCounts = useMemo(() => {
    const counts = new Map<CreativeCategory, number>();
    for (const d of ART_DISCIPLINES) {
      counts.set(
        d.category,
        publishedArtForms.filter((item) => item.disciplineIds.includes(d.category)).length
      );
    }
    return counts;
  }, [publishedArtForms]);

  const leftDisciplineList = useMemo(() => {
    const q = disciplineSearch.trim().toLowerCase();
    if (!q) return ART_DISCIPLINES;
    return ART_DISCIPLINES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
    );
  }, [disciplineSearch]);

  // Content for selected Discipline or Country
  const selectedHomeDiscipline = selectedDisciplineId
    ? HOME_DISCIPLINE_BY_CATEGORY[selectedDisciplineId] || null
    : null;
  const disciplineAllEntries = useMemo(
    () =>
      selectedDisciplineId
        ? filterPublishedArtForms(publishedArtForms, null, selectedDisciplineId, 'ALL')
        : [],
    [publishedArtForms, selectedDisciplineId]
  );
  const disciplineArtFormItems = useMemo(
    () =>
      disciplineAllEntries.filter((item) => resolveArtopediaContentType(item) === 'ART_FORM'),
    [disciplineAllEntries]
  );
  const disciplineCreativeFieldItems = useMemo(
    () =>
      disciplineAllEntries.filter((item) => resolveArtopediaContentType(item) === 'CREATIVE_FIELD'),
    [disciplineAllEntries]
  );
  const disciplineVisibleEntries = useMemo(() => {
    if (disciplineContentTypeFilter === 'ART_FORM') return disciplineArtFormItems;
    if (disciplineContentTypeFilter === 'CREATIVE_FIELD') return disciplineCreativeFieldItems;
    return disciplineAllEntries;
  }, [
    disciplineContentTypeFilter,
    disciplineAllEntries,
    disciplineArtFormItems,
    disciplineCreativeFieldItems,
  ]);

  const selectedCountry = selectedCountryId ? COUNTRY_RECORD_MAP[selectedCountryId] || null : null;
  const countryAllEntries = useMemo(
    () =>
      selectedCountryId
        ? filterPublishedArtForms(publishedArtForms, selectedCountryId, null, 'ALL')
        : [],
    [publishedArtForms, selectedCountryId]
  );
  const countryArtFormItems = useMemo(
    () => countryAllEntries.filter((item) => resolveArtopediaContentType(item) === 'ART_FORM'),
    [countryAllEntries]
  );
  const countryCreativeFieldItems = useMemo(
    () =>
      countryAllEntries.filter((item) => resolveArtopediaContentType(item) === 'CREATIVE_FIELD'),
    [countryAllEntries]
  );
  const countryVisibleEntries = useMemo(() => {
    if (countryContentTypeFilter === 'ART_FORM') return countryArtFormItems;
    if (countryContentTypeFilter === 'CREATIVE_FIELD') return countryCreativeFieldItems;
    return countryAllEntries;
  }, [
    countryContentTypeFilter,
    countryAllEntries,
    countryArtFormItems,
    countryCreativeFieldItems,
  ]);

  // =========================================================================
  // DETAIL PAGE ROUTE (/art-encyclopedia/art-form/:slug)
  // =========================================================================
  if (activeArtFormSlug) {
    if (loadingDetail && !detailArtForm) {
      return (
        <div className="w-full min-h-[70vh] bg-[#F8F6F1] text-[#01332f] flex items-center justify-center p-8">
          <p className="text-sm text-stone-600">Loading Artopedia art form…</p>
        </div>
      );
    }

    if (detailNotFound || !detailArtForm) {
      return (
        <div className="w-full min-h-[70vh] bg-[#F8F6F1] text-[#01332f]">
          <div className="mx-auto max-w-[780px] px-6 py-20 text-center space-y-5">
            <h1 className="text-3xl font-serif font-bold text-[#01332f]">Art Form Not Found</h1>
            <p className="text-sm text-stone-600 leading-relaxed">
              This Artopedia entry is unavailable or has not been published yet. Return to
              Artopedia to explore published cultural art forms by Discipline or Country.
            </p>
            <button
              type="button"
              onClick={handleBackFromDetail}
              className="inline-flex items-center gap-2 bg-[#01332f] hover:bg-[#132F55] text-white onboarding-white-text px-5 py-2.5 text-xs font-semibold cursor-pointer"
            >
              Return to Artopedia
            </button>
          </div>
        </div>
      );
    }

    return (
      <ArtopediaArtFormDetailPage
        artForm={detailArtForm}
        relatedArtForms={detailRelatedForms}
        associatedArtists={detailAssociatedArtists}
        countryMap={COUNTRY_RECORD_MAP}
        onBackToDiscovery={handleBackFromDetail}
        onSelectCountry={handleSelectCountry}
        onSelectDiscipline={handleSelectDiscipline}
        onOpenArtForm={handleOpenArtForm}
      />
    );
  }

  // =========================================================================
  // MAIN ARTOPEDIA SCREEN
  // =========================================================================
  return (
    <div className="w-full min-h-screen bg-[#F8F6F1] text-[#01332f]">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-6">
        <StandaloneHeroHeader theme="light" />
      </div>
      {/* ================================================================= */}
      {/* 1. EDITORIAL HERO HEADER (LEFT: TITLE, RIGHT: MODE SELECTION)      */}
      {/* ================================================================= */}
      <header className="relative overflow-hidden border-b border-stone-200/90 bg-[#F8F6F1]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
          style={{ backgroundImage: 'url(/assets/aistudio/image_b11f11e5.png)' }}
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-4 sm:py-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12">
            {/* Left Side: Big Artopedia Tree Logo with Tagline */}
            <div className="shrink-0">
              <img
                src="/assets/aistudio/Artopedia_Tree_Logo_with_Tagline_e9995048.png"
                alt="Artopedia — Explore Art & Culture"
                className="w-full max-w-lg sm:max-w-xl lg:max-w-2xl object-contain drop-shadow-sm"
              />
            </div>

            {/* Right Side: Explanation text on top, with discovery buttons placed below it */}
            <div className="flex flex-col items-start lg:items-end gap-5 max-w-xl">
              <div className="space-y-2.5 lg:text-right">
                <div className="text-xs font-semibold tracking-widest uppercase text-[#0E7490]">
                  Global Encyclopedia of Arts
                </div>
                <p className="text-base sm:text-lg text-stone-700 leading-relaxed">
                  Explore culturally significant painting, craft, theatre, dance, music, design, and
                  living traditions from countries across the globe — organised using ArtistOcean&apos;s
                  existing Art Disciplines.
                </p>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-2.5 w-full">
                <div
                  role="tablist"
                  aria-label="Artopedia discovery mode"
                  className="inline-flex w-full sm:w-auto border border-stone-300 bg-white p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={discoveryMode === 'discipline'}
                    onClick={() => handleSwitchMode('discipline')}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      discoveryMode === 'discipline'
                        ? 'bg-[#01332f] text-white onboarding-white-text'
                        : 'text-stone-700 hover:text-[#01332f]'
                    }`}
                  >
                    <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Select by Discipline</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={discoveryMode === 'country'}
                    onClick={() => handleSwitchMode('country')}
                    className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      discoveryMode === 'country'
                        ? 'bg-[#01332f] text-white onboarding-white-text'
                        : 'text-stone-700 hover:text-[#01332f]'
                    }`}
                  >
                    <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Select by Country</span>
                  </button>
                </div>

                <div className="text-xs text-stone-500 tabular-nums">
                  {loadingCatalog && publishedArtForms.length === 0
                    ? 'Loading collection…'
                    : `${publishedArtForms.length} published entries · ${countriesWithArt.length} countries`}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {catalogError && (
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-4">
          <div className="border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-3">
            <span>{catalogError}</span>
            <button
              type="button"
              onClick={loadPublishedCatalog}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 1: SELECT BY DISCIPLINE (LEFT DISCIPLINE PANEL + RIGHT GRID) */}
      {/* ================================================================= */}
      {discoveryMode === 'discipline' && (
        <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row items-start gap-7 lg:gap-10">
            {/* Left Side Panel: Existing ArtistOcean Art Disciplines & Home Icons */}
            <aside
              aria-label="Art Disciplines selection"
              className="w-full md:w-[33%] lg:w-[30%] lg:min-w-[280px] lg:max-w-[370px] shrink-0 md:sticky md:top-5 border border-stone-200 bg-white"
            >
              <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3.5">
                <div>
                  <h2 className="text-sm font-bold text-[#01332f]">Art Disciplines</h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {selectedHomeDiscipline
                      ? `Selected: ${selectedHomeDiscipline.name}`
                      : 'Choose an ArtistOcean discipline'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDisciplineExpanded((prev) => !prev)}
                  aria-expanded={mobileDisciplineExpanded}
                  className="md:hidden inline-flex items-center gap-1 border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-[#01332f] cursor-pointer"
                >
                  <span>{mobileDisciplineExpanded ? 'Hide' : 'Choose'}</span>
                  {mobileDisciplineExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className={`${mobileDisciplineExpanded ? 'block' : 'hidden'} md:block p-4 space-y-3`}>
                <div className="relative">
                  <Search
                    className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={disciplineSearch}
                    onChange={(e) => setDisciplineSearch(e.target.value)}
                    placeholder="Search art disciplines…"
                    aria-label="Search art disciplines"
                    className="w-full border border-stone-300 bg-[#F8F6F1]/50 pl-8 pr-8 py-2 text-xs text-[#01332f] placeholder:text-stone-400 focus:outline-none focus:border-[#01332f]"
                  />
                  {disciplineSearch && (
                    <button
                      type="button"
                      onClick={() => setDisciplineSearch('')}
                      aria-label="Clear discipline search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#01332f] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="max-h-[460px] md:max-h-[580px] overflow-y-auto divide-y divide-stone-100 border border-stone-200/80">
                  {leftDisciplineList.length === 0 ? (
                    <div className="p-6 text-center text-xs text-stone-500">
                      No Art Disciplines match &ldquo;{disciplineSearch}&rdquo;.
                    </div>
                  ) : (
                    leftDisciplineList.map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = selectedDisciplineId === cat.category;
                      const count = disciplinePublishedCounts.get(cat.category) || 0;
                      return (
                        <button
                          key={cat.category}
                          type="button"
                          onClick={() => handleSelectDiscipline(cat.category)}
                          aria-pressed={isSelected}
                          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#01332f] text-white onboarding-white-text'
                              : 'bg-white text-[#01332f] hover:bg-[#F8F6F1]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-xl shrink-0 border ${
                                isSelected
                                  ? 'bg-white/15 text-white border-white/20'
                                  : `${cat.accentBg} ${cat.accentText} border-stone-200/80`
                              }`}
                            >
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold truncate">{cat.name}</div>
                              <div
                                className={`text-[11px] truncate ${
                                  isSelected ? 'text-stone-300' : 'text-stone-500'
                                }`}
                              >
                                {cat.subtitle}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`text-xs font-semibold tabular-nums shrink-0 ${
                              isSelected
                                ? 'text-white'
                                : count > 0
                                ? 'text-[#0E7490]'
                                : 'text-stone-400'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </aside>

            {/* Right Content Area */}
            <div ref={rightDisciplineContentRef} className="flex-1 min-w-0 w-full">
              {!selectedHomeDiscipline ? (
                <div className="border border-stone-200 bg-white p-8 sm:p-12 space-y-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#9A5B32]">
                    Explore by Art Discipline
                  </div>
                  <h2
                    className="text-2xl sm:text-3xl font-serif font-bold text-[#01332f]"
                    style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                  >
                    Select an Art Discipline from the Left Panel
                  </h2>
                  <p className="text-sm sm:text-base text-stone-600 max-w-xl leading-relaxed">
                    Choose any of ArtistOcean&apos;s Art Disciplines on the left to discover
                    famous art forms and creative fields belonging to that discipline across
                    countries around the world.
                  </p>
                </div>
              ) : (
                <div className="space-y-7">
                  <header className="border-b border-stone-200 pb-6 space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="space-y-2.5 max-w-2xl">
                        <div className="text-xs font-semibold uppercase tracking-wider text-[#9A5B32]">
                          ArtistOcean Art Discipline
                        </div>
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`flex h-11 w-11 items-center justify-center rounded-xl border border-stone-200 shrink-0 ${selectedHomeDiscipline.accentBg} ${selectedHomeDiscipline.accentText}`}
                          >
                            <selectedHomeDiscipline.icon className="h-5 w-5" aria-hidden="true" />
                          </div>
                          <h2
                            className="text-3xl sm:text-4xl font-serif font-bold text-[#01332f]"
                            style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                          >
                            Explore {selectedHomeDiscipline.name} Around the World
                          </h2>
                        </div>
                        <p className="text-sm text-stone-600 leading-relaxed">
                          {selectedHomeDiscipline.subtitle}. Click any entry to view its full guide,
                          or click a country label to explore all arts from that nation.
                        </p>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-stone-600 shrink-0">
                        <span className="tabular-nums">
                          <strong className="text-sm font-bold text-[#01332f]">
                            {disciplineVisibleEntries.length}
                          </strong>{' '}
                          {disciplineContentTypeFilter === 'ART_FORM'
                            ? disciplineVisibleEntries.length === 1
                              ? 'art form'
                              : 'art forms'
                            : disciplineContentTypeFilter === 'CREATIVE_FIELD'
                            ? disciplineVisibleEntries.length === 1
                              ? 'creative field'
                              : 'creative fields'
                            : disciplineVisibleEntries.length === 1
                            ? 'entry'
                            : 'entries'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSelectDiscipline(null)}
                          className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    {/* Main Content Area Content Filter Tabs: All | Art Forms | Creative Fields */}
                    <div
                      role="tablist"
                      aria-label={`Filter ${selectedHomeDiscipline.name} content`}
                      className="inline-flex w-full sm:w-auto border border-stone-300 bg-white p-1"
                    >
                      {(
                        [
                          {
                            value: 'ALL',
                            label: 'All',
                            count: disciplineAllEntries.length,
                          },
                          {
                            value: 'ART_FORM',
                            label: 'Art Forms',
                            count: disciplineArtFormItems.length,
                          },
                          {
                            value: 'CREATIVE_FIELD',
                            label: 'Creative Fields',
                            count: disciplineCreativeFieldItems.length,
                          },
                        ] as const
                      ).map((tab) => {
                        const active = disciplineContentTypeFilter === tab.value;
                        return (
                          <button
                            key={tab.value}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setDisciplineContentTypeFilter(tab.value)}
                            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#01332f] text-white onboarding-white-text'
                                : 'text-stone-700 hover:text-[#01332f]'
                            }`}
                          >
                            <span>{tab.label}</span>
                            <span
                              className={`text-[11px] tabular-nums ${
                                active ? 'text-stone-300' : 'text-stone-400'
                              }`}
                            >
                              ({tab.count})
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </header>

                  {disciplineVisibleEntries.length > 0 ? (
                    disciplineContentTypeFilter === 'ALL' ? (
                      <div className="space-y-10">
                        {disciplineArtFormItems.length > 0 && (
                          <section
                            aria-label={`${selectedHomeDiscipline.name} Art Forms`}
                            className="space-y-5"
                          >
                            <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 pb-2.5">
                              <h3 className="text-lg sm:text-xl font-bold text-[#01332f]">
                                Art Forms
                              </h3>
                              <span className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
                                {disciplineArtFormItems.length}{' '}
                                {disciplineArtFormItems.length === 1 ? 'entry' : 'entries'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                              {disciplineArtFormItems.map((artForm) => (
                                <ArtopediaArtFormCard
                                  key={artForm.id}
                                  artForm={artForm}
                                  countryMap={COUNTRY_RECORD_MAP}
                                  onOpenArtForm={handleOpenArtForm}
                                  onSelectCountry={handleSelectCountry}
                                  onSelectDiscipline={handleSelectDiscipline}
                                />
                              ))}
                            </div>
                          </section>
                        )}

                        {disciplineCreativeFieldItems.length > 0 && (
                          <section
                            aria-label={`${selectedHomeDiscipline.name} Creative Fields`}
                            className="space-y-5"
                          >
                            <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 pb-2.5">
                              <h3 className="text-lg sm:text-xl font-bold text-[#01332f]">
                                Creative Fields
                              </h3>
                              <span className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
                                {disciplineCreativeFieldItems.length}{' '}
                                {disciplineCreativeFieldItems.length === 1 ? 'entry' : 'entries'}
                              </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                              {disciplineCreativeFieldItems.map((artForm) => (
                                <ArtopediaArtFormCard
                                  key={artForm.id}
                                  artForm={artForm}
                                  countryMap={COUNTRY_RECORD_MAP}
                                  onOpenArtForm={handleOpenArtForm}
                                  onSelectCountry={handleSelectCountry}
                                  onSelectDiscipline={handleSelectDiscipline}
                                />
                              ))}
                            </div>
                          </section>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {disciplineVisibleEntries.map((artForm) => (
                          <ArtopediaArtFormCard
                            key={artForm.id}
                            artForm={artForm}
                            countryMap={COUNTRY_RECORD_MAP}
                            onOpenArtForm={handleOpenArtForm}
                            onSelectCountry={handleSelectCountry}
                            onSelectDiscipline={handleSelectDiscipline}
                          />
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="border border-stone-200 bg-white p-10 text-center space-y-3">
                      <h3 className="text-lg font-bold text-[#01332f]">
                        {disciplineContentTypeFilter === 'CREATIVE_FIELD'
                          ? `No Published ${selectedHomeDiscipline.name} Creative Fields Yet`
                          : disciplineContentTypeFilter === 'ART_FORM'
                          ? `No Published ${selectedHomeDiscipline.name} Art Forms Yet`
                          : `No Published ${selectedHomeDiscipline.name} Entries Yet`}
                      </h3>
                      <p className="text-sm text-stone-600 max-w-lg mx-auto leading-relaxed">
                        {disciplineContentTypeFilter === 'ALL'
                          ? `There are currently no published entries assigned to ${selectedHomeDiscipline.name}. Choose another Art Discipline from the left panel to continue exploring.`
                          : `There are currently no published ${
                              disciplineContentTypeFilter === 'CREATIVE_FIELD'
                                ? 'creative fields'
                                : 'art forms'
                            } assigned to ${selectedHomeDiscipline.name}.`}
                      </p>
                      {disciplineContentTypeFilter !== 'ALL' && (
                        <div>
                          <button
                            type="button"
                            onClick={() => setDisciplineContentTypeFilter('ALL')}
                            className="inline-flex items-center border border-[#01332f] bg-[#01332f] hover:bg-[#132F55] text-white onboarding-white-text px-4 py-2 text-xs font-semibold cursor-pointer"
                          >
                            Show All {selectedHomeDiscipline.name} Entries
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MODE 2: SELECT BY COUNTRY                                         */}
      {/* Alphabetical Horizontal Filter + Horizontal Larger Flags & Names  */}
      {/* ================================================================= */}
      {discoveryMode === 'country' && (
        <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-9">
          {/* Alphabetical Horizontal Filter Bar + Country Search */}
          <div className="border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#01332f]">
                  Select a Country
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Filter alphabetically A–Z or browse countries horizontally below
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search
                    className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={countrySearch}
                    onChange={(e) => setCountrySearch(e.target.value)}
                    placeholder="Search country…"
                    aria-label="Search countries"
                    className="w-full border border-stone-300 bg-[#F8F6F1]/50 pl-8 pr-8 py-2 text-xs text-[#01332f] placeholder:text-stone-400 focus:outline-none focus:border-[#01332f]"
                  />
                  {countrySearch && (
                    <button
                      type="button"
                      onClick={() => setCountrySearch('')}
                      aria-label="Clear country search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#01332f] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Horizontal Rail Scroll Controls */}
                <div className="hidden sm:flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollCountryRail('left')}
                    aria-label="Scroll countries left"
                    className="h-8 w-8 inline-flex items-center justify-center border border-stone-300 bg-white hover:border-[#01332f] text-[#01332f] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCountryRail('right')}
                    aria-label="Scroll countries right"
                    className="h-8 w-8 inline-flex items-center justify-center border border-stone-300 bg-white hover:border-[#01332f] text-[#01332f] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Alphabetical Horizontal Filter */}
            <div
              role="group"
              aria-label="Alphabetical country filter"
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              <button
                type="button"
                onClick={() => {
                  setCountrySearch('');
                  setCountryAlphaFilter('FEATURED');
                }}
                aria-pressed={!countrySearch && countryAlphaFilter === 'FEATURED'}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !countrySearch && countryAlphaFilter === 'FEATURED'
                    ? 'border-[#01332f] bg-[#01332f] text-white onboarding-white-text'
                    : 'border-stone-200 bg-[#F8F6F1]/70 text-[#01332f] hover:border-[#01332f]/50'
                }`}
              >
                Featured ({countriesWithArt.length})
              </button>

              <button
                type="button"
                onClick={() => {
                  setCountrySearch('');
                  setCountryAlphaFilter('ALL');
                }}
                aria-pressed={!countrySearch && countryAlphaFilter === 'ALL'}
                className={`px-3 py-1.5 text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !countrySearch && countryAlphaFilter === 'ALL'
                    ? 'border-[#01332f] bg-[#01332f] text-white onboarding-white-text'
                    : 'border-stone-200 bg-[#F8F6F1]/70 text-[#01332f] hover:border-[#01332f]/50'
                }`}
              >
                All A–Z ({ARTOPEDIA_COUNTRIES.length})
              </button>

              <span className="h-4 w-px bg-stone-200 mx-0.5 shrink-0" aria-hidden="true" />

              {ALPHABET_LETTERS.map((letter) => {
                const count = letterCounts.get(letter) || 0;
                const isActive = !countrySearch && countryAlphaFilter === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={count === 0}
                    onClick={() => {
                      setCountrySearch('');
                      setCountryAlphaFilter(letter);
                    }}
                    aria-pressed={isActive}
                    className={`min-w-[32px] px-2 py-1.5 text-xs font-semibold border text-center transition-colors whitespace-nowrap shrink-0 ${
                      count === 0
                        ? 'border-stone-100 bg-stone-50 text-stone-300 cursor-not-allowed'
                        : isActive
                        ? 'border-[#01332f] bg-[#01332f] text-white onboarding-white-text cursor-pointer'
                        : 'border-stone-200 bg-white text-[#01332f] hover:border-[#01332f]/60 cursor-pointer'
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>

            {/* Horizontal Strip of Larger Country Flags & Country Names */}
            <div
              ref={countryRailRef}
              aria-label="Horizontal list of countries"
              className="flex items-stretch gap-3.5 overflow-x-auto pt-1 pb-2 scroll-smooth"
            >
              {horizontalCountryList.length === 0 ? (
                <div className="w-full py-6 text-center text-xs text-stone-500">
                  No countries match &ldquo;{countrySearch}&rdquo;.
                </div>
              ) : (
                horizontalCountryList.map((country) => {
                  const isSelected = selectedCountryId === country.id;
                  const count = countryPublishedCounts.get(country.id) || 0;
                  return (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => handleSelectCountry(country.id)}
                      aria-pressed={isSelected}
                      className={`group min-w-[158px] sm:min-w-[182px] max-w-[200px] shrink-0 border px-4 py-4 flex flex-col items-center justify-center text-center gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#01332f] bg-[#01332f] text-white onboarding-white-text'
                          : 'border-stone-200 bg-[#F8F6F1]/45 text-[#01332f] hover:border-[#01332f]/60 hover:bg-white'
                      }`}
                    >
                      <span
                        className="text-4xl sm:text-5xl leading-none select-none transition-transform duration-150 group-hover:scale-105"
                        aria-hidden="true"
                      >
                        {country.flag}
                      </span>
                      <span className="text-sm sm:text-base font-bold leading-snug line-clamp-2">
                        {country.commonName}
                      </span>
                      <span
                        className={`text-[11px] font-medium tabular-nums ${
                          isSelected
                            ? 'text-stone-300'
                            : count > 0
                            ? 'text-[#0E7490]'
                            : 'text-stone-400'
                        }`}
                      >
                        {count > 0
                          ? `${count} ${count === 1 ? 'art form' : 'art forms'}`
                          : country.unRegion}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Selected Country Art Discovery Area Below */}
          <div ref={countryContentRef}>
            {!selectedCountry ? (
              <div className="border border-stone-200 bg-white p-8 sm:p-12 space-y-3 text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#0E7490]">
                  Country Discovery
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-serif font-bold text-[#01332f]"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  Select a Country Above to Explore Its Arts
                </h2>
                <p className="text-sm sm:text-base text-stone-600 max-w-xl mx-auto leading-relaxed">
                  Click any country card above to browse its culturally significant art forms
                  grouped under ArtistOcean&apos;s Art Disciplines.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                <header className="border-b border-stone-200 pb-6 space-y-5">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-2 max-w-3xl">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#0E7490]">
                        {selectedCountry.unRegion} · {selectedCountry.subregion}
                      </div>
                      <h2
                        className="text-3xl sm:text-4xl font-serif font-bold text-[#01332f] flex items-center gap-3.5"
                        style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                      >
                        <span className="text-4xl sm:text-5xl leading-none" aria-hidden="true">
                          {selectedCountry.flag}
                        </span>
                        <span>Explore the Arts of {selectedCountry.commonName}</span>
                      </h2>
                      <p className="text-sm text-stone-600 leading-relaxed">
                        {selectedCountry.geographicDescription}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-stone-600 shrink-0">
                      <span className="tabular-nums">
                        <strong className="text-sm font-bold text-[#01332f]">
                          {countryVisibleEntries.length}
                        </strong>{' '}
                        {countryContentTypeFilter === 'ART_FORM'
                          ? countryVisibleEntries.length === 1
                            ? 'art form'
                            : 'art forms'
                          : countryContentTypeFilter === 'CREATIVE_FIELD'
                          ? countryVisibleEntries.length === 1
                            ? 'creative field'
                            : 'creative fields'
                          : countryVisibleEntries.length === 1
                          ? 'entry'
                          : 'entries'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectCountry(null)}
                        className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Main Content Area Content Filter Tabs: All | Art Forms | Creative Fields */}
                  <div
                    role="tablist"
                    aria-label={`Filter ${selectedCountry.commonName} content`}
                    className="inline-flex w-full sm:w-auto border border-stone-300 bg-white p-1"
                  >
                    {(
                      [
                        {
                          value: 'ALL',
                          label: 'All',
                          count: countryAllEntries.length,
                        },
                        {
                          value: 'ART_FORM',
                          label: 'Art Forms',
                          count: countryArtFormItems.length,
                        },
                        {
                          value: 'CREATIVE_FIELD',
                          label: 'Creative Fields',
                          count: countryCreativeFieldItems.length,
                        },
                      ] as const
                    ).map((tab) => {
                      const active = countryContentTypeFilter === tab.value;
                      return (
                        <button
                          key={tab.value}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setCountryContentTypeFilter(tab.value)}
                          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#01332f] text-white onboarding-white-text'
                              : 'text-stone-700 hover:text-[#01332f]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span
                            className={`text-[11px] tabular-nums ${
                              active ? 'text-stone-300' : 'text-stone-400'
                            }`}
                          >
                            ({tab.count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </header>

                {countryVisibleEntries.length > 0 ? (
                  countryContentTypeFilter === 'ALL' ? (
                    <div className="space-y-10">
                      {countryArtFormItems.length > 0 && (
                        <section
                          aria-label={`Art Forms in ${selectedCountry.commonName}`}
                          className="space-y-5"
                        >
                          <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 pb-2.5">
                            <h3 className="text-lg sm:text-xl font-bold text-[#01332f]">
                              Art Forms
                            </h3>
                            <span className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
                              {countryArtFormItems.length}{' '}
                              {countryArtFormItems.length === 1 ? 'entry' : 'entries'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {countryArtFormItems.map((artForm) => (
                              <ArtopediaArtFormCard
                                key={artForm.id}
                                artForm={artForm}
                                countryMap={COUNTRY_RECORD_MAP}
                                onOpenArtForm={handleOpenArtForm}
                                onSelectCountry={handleSelectCountry}
                                onSelectDiscipline={handleSelectDiscipline}
                              />
                            ))}
                          </div>
                        </section>
                      )}

                      {countryCreativeFieldItems.length > 0 && (
                        <section
                          aria-label={`Creative Fields in ${selectedCountry.commonName}`}
                          className="space-y-5"
                        >
                          <div className="flex items-center justify-between gap-3 border-b border-stone-200/80 pb-2.5">
                            <h3 className="text-lg sm:text-xl font-bold text-[#01332f]">
                              Creative Fields
                            </h3>
                            <span className="text-xs font-semibold text-stone-500 tabular-nums shrink-0">
                              {countryCreativeFieldItems.length}{' '}
                              {countryCreativeFieldItems.length === 1 ? 'entry' : 'entries'}
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {countryCreativeFieldItems.map((artForm) => (
                              <ArtopediaArtFormCard
                                key={artForm.id}
                                artForm={artForm}
                                countryMap={COUNTRY_RECORD_MAP}
                                onOpenArtForm={handleOpenArtForm}
                                onSelectCountry={handleSelectCountry}
                                onSelectDiscipline={handleSelectDiscipline}
                              />
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {countryVisibleEntries.map((artForm) => (
                        <ArtopediaArtFormCard
                          key={artForm.id}
                          artForm={artForm}
                          countryMap={COUNTRY_RECORD_MAP}
                          onOpenArtForm={handleOpenArtForm}
                          onSelectCountry={handleSelectCountry}
                          onSelectDiscipline={handleSelectDiscipline}
                        />
                      ))}
                    </div>
                  )
                ) : (
                  <div className="border border-stone-200 bg-white p-10 text-center space-y-3">
                    <h3 className="text-lg font-bold text-[#01332f]">
                      {countryContentTypeFilter === 'CREATIVE_FIELD'
                        ? `No Published Creative Fields for ${selectedCountry.commonName} Yet`
                        : countryContentTypeFilter === 'ART_FORM'
                        ? `No Published Art Forms for ${selectedCountry.commonName} Yet`
                        : `No Published Entries for ${selectedCountry.commonName} Yet`}
                    </h3>
                    <p className="text-sm text-stone-600 max-w-lg mx-auto leading-relaxed">
                      {countryContentTypeFilter === 'ALL'
                        ? `Published entries for ${selectedCountry.commonName} have not been added yet. Select a country from the Featured list above to browse documented traditions.`
                        : `There are currently no published ${
                            countryContentTypeFilter === 'CREATIVE_FIELD'
                              ? 'creative fields'
                              : 'art forms'
                          } for ${selectedCountry.commonName}.`}
                    </p>
                    {countryContentTypeFilter !== 'ALL' && (
                      <div>
                        <button
                          type="button"
                          onClick={() => setCountryContentTypeFilter('ALL')}
                          className="inline-flex items-center border border-[#01332f] bg-[#01332f] hover:bg-[#132F55] text-white onboarding-white-text px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          Show All {selectedCountry.commonName} Entries
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Artopedia Footer — Copyright & Educational Use Notice */}
      <footer className="border-t border-stone-200/90 bg-[#F8F6F1]">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
          <p className="max-w-2xl leading-relaxed">
            Artopedia is an educational and cultural knowledge platform. Images are displayed for
            educational, informational, identification, and cultural documentation purposes;
            copyright remains with respective rights holders.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setCopyrightModalTab('notice')}
              className="font-semibold text-[#01332f] hover:text-[#0E7490] underline underline-offset-2 cursor-pointer"
            >
              Copyright &amp; Educational Use Notice
            </button>
            <button
              type="button"
              onClick={() => setCopyrightModalTab('report')}
              className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
            >
              Report an Image Concern
            </button>
          </div>
        </div>
      </footer>

      {copyrightModalTab && (
        <ArtopediaCopyrightNoticeModal
          initialTab={copyrightModalTab}
          imageUrlOrPageLink={typeof window !== 'undefined' ? window.location.href : '/art-encyclopedia'}
          onClose={() => setCopyrightModalTab(null)}
        />
      )}
    </div>
  );
};
