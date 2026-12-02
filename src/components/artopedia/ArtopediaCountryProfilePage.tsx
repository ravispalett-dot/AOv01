import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  FileText,
  Globe2,
  Languages,
  Layers,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  ARTOPEDIA_ACADEMIC_ARTICLES,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaCountryRecord,
  ArtopediaGeographicEntityRecord,
  getAdjacentCountries,
  getDisciplineBySlug,
  getSameSubregionCountries,
} from '../../data/artopediaData';

interface ArtopediaCountryProfilePageProps {
  country?: ArtopediaCountryRecord | null;
  geographicEntity?: ArtopediaGeographicEntityRecord | null;
  onSelectCountry: (countrySlug: string) => void;
  onSelectVolume: (volumeSlug: string) => void;
  onSelectDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  onSelectArticle: (articleSlug: string) => void;
  onNavigateCountriesDirectory: () => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const CORE_CROSS_DISCIPLINE_SLUGS = [
  'painting',
  'sculpture',
  'classical-music',
  'folk-music',
  'classical-dance',
  'folk-dance',
  'traditional-theatre',
  'ceramics',
  'weaving',
  'architecture',
  'heritage-craft',
  'oral-traditions',
];

const RESEARCH_ARCHITECTURE_SECTIONS = [
  {
    code: '01',
    title: 'Classical & Fine Art Traditions',
    scope:
      'Peer-reviewed overview of court, sacred, conservatory, and studio fine art lineages spanning visual arts, classical music, codified dance, and theatre.',
  },
  {
    code: '02',
    title: 'Folk, Indigenous & Regional Lineages',
    scope:
      'Community-stewarded regional art forms, vernacular crafts, seasonal rituals, oral narratives, and indigenous visual or performing traditions.',
  },
  {
    code: '03',
    title: 'Cultural Communities & Linguistic Heritage',
    scope:
      'Documentation of regional ethno-linguistic artistic expressions, patronage networks, guild traditions, and diaspora cultural exchanges.',
  },
  {
    code: '04',
    title: 'Historical Art Chronology & Movements',
    scope:
      'Chronological synthesis of archaeological, historical, modern, and contemporary art movements verified against academic art-historical scholarship.',
  },
  {
    code: '05',
    title: 'Traditional Crafts, Materials & Instruments',
    scope:
      'Indigenous natural pigments, textile fibers, kiln clays, stone/timber traditions, and regionally distinctive acoustic musical instruments.',
  },
  {
    code: '06',
    title: 'Museums, Archives & Verified Bibliography',
    scope:
      'National art museums, heritage archives, conservation institutes, and verified primary/secondary bibliographic references (APA 7th / Chicago).',
  },
];

export const ArtopediaCountryProfilePage: React.FC<ArtopediaCountryProfilePageProps> = ({
  country,
  geographicEntity,
  onSelectCountry,
  onSelectVolume,
  onSelectDiscipline,
  onSelectArticle,
  onNavigateCountriesDirectory,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const isSovereign = Boolean(country);
  const record = country || geographicEntity;

  const neighbouringCountries = useMemo(() => {
    if (!country) return [];
    return getSameSubregionCountries(country, 8);
  }, [country]);

  const adjacent = useMemo(() => {
    if (!country) return { prev: null, next: null };
    return getAdjacentCountries(country.slug);
  }, [country]);

  const linkedDisciplines = useMemo(() => {
    return CORE_CROSS_DISCIPLINE_SLUGS.map((slug) => getDisciplineBySlug(slug)).filter(
      (d): d is NonNullable<typeof d> => Boolean(d)
    );
  }, []);

  if (!record) return null;

  const capitalLabel = country ? 'Capital City' : 'Administrative Center';
  const capitalValue = country ? country.capital : geographicEntity!.capitalOrCenter;
  const statusBadgeText = country
    ? country.unStatus === 'un-observer-state'
      ? 'UN Permanent Observer State (195-State Research Scope)'
      : 'UN Member State (195-State Research Scope)'
    : `${geographicEntity!.statusLabel} (Separate Non-UN Entity Registry)`;

  const sampleArticle = ARTOPEDIA_ACADEMIC_ARTICLES[0];

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38] min-h-screen">
      {/* ================================================================= */}
      {/* BREADCRUMB BAR                                                    */}
      {/* ================================================================= */}
      <div className="w-full border-b border-stone-200/90 bg-[#F2EFE8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600">
            <button
              type="button"
              onClick={onNavigateSiteHome}
              className="hover:text-[#0B1E38] transition-colors cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <button
              type="button"
              onClick={onNavigateArtopediaHome}
              className="hover:text-[#0B1E38] transition-colors cursor-pointer"
            >
              Artopedia
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <button
              type="button"
              onClick={onNavigateCountriesDirectory}
              className="hover:text-[#0B1E38] transition-colors cursor-pointer"
            >
              Country Directory
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <span className="text-stone-500">{record.unRegion}</span>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <span className="font-bold text-[#0B1E38]" aria-current="page">
              {record.commonName}
            </span>
          </nav>

          <button
            type="button"
            onClick={onNavigateCountriesDirectory}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All 195 Countries</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* COUNTRY / ENTITY EDITORIAL HEADER                                 */}
      {/* ================================================================= */}
      <header className="w-full border-b border-stone-200/90 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Identity Block */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.16em]">
                <span className="text-[#0E7490]">{record.id}</span>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="text-[#9A5B32]">{statusBadgeText}</span>
              </div>

              <div className="mt-4 flex items-start gap-4">
                <span
                  className="text-5xl sm:text-6xl leading-none select-none shrink-0 mt-1"
                  role="img"
                  aria-label={`Flag of ${record.commonName}`}
                >
                  {record.flag}
                </span>
                <div>
                  <h1 className="fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl text-[#0B1E38] tracking-tight">
                    {record.commonName}
                  </h1>
                  <p className="mt-1.5 text-base sm:text-lg font-semibold text-stone-600">
                    {record.officialName}
                  </p>
                </div>
              </div>

              <p className="mt-5 text-sm sm:text-base text-stone-700 leading-relaxed max-w-3xl">
                {record.geographicDescription}
              </p>

              {/* Editorial Integrity Notice */}
              <div className="mt-6 flex items-start gap-3 p-4 bg-[#FAF9F6] border border-stone-200/90 text-xs text-stone-700 leading-relaxed max-w-3xl">
                <ShieldCheck className="h-4 w-4 text-[#0E7490] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-bold text-[#0B1E38] uppercase tracking-[0.12em]">
                    {record.researchStatus}
                  </p>
                  <p className="mt-1">
                    This verified geographical profile connects {record.commonName} to Artopedia&apos;s 15 encyclopedia volumes and L1–L6 art discipline classification. Country-specific art histories, master artists, and archival bibliographies will be published only after scholarly peer review—zero unverified or fabricated claims are shown.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Structured Geopolitical Fact Ledger */}
            <aside
              aria-label="Structured country reference metadata"
              className="lg:col-span-4 bg-[#FAF9F6] border border-stone-200/90 p-6"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Master Geographic Record
              </p>
              <dl className="mt-4 divide-y divide-stone-200/80 text-xs sm:text-sm">
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 shrink-0">Unique Record ID</dt>
                  <dd className="font-mono font-bold text-[#0B1E38]">{record.id}</dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 shrink-0">ISO 3166-1 Codes</dt>
                  <dd className="font-mono font-bold text-[#0B1E38]">
                    {record.iso2} / {record.iso3}
                  </dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 shrink-0">UN Region</dt>
                  <dd className="font-semibold text-[#0B1E38]">{record.unRegion}</dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 shrink-0">UN Subregion</dt>
                  <dd className="font-semibold text-[#0B1E38] text-right">{record.subregion}</dd>
                </div>
                <div className="py-2.5 flex items-baseline justify-between gap-4">
                  <dt className="text-stone-500 shrink-0 flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                    <span>{capitalLabel}</span>
                  </dt>
                  <dd className="font-semibold text-[#0B1E38] text-right">{capitalValue}</dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-stone-500 flex items-center gap-1.5">
                    <Languages className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                    <span>Official &amp; Widely Used Languages</span>
                  </dt>
                  <dd className="mt-1.5 font-medium text-stone-800 leading-relaxed">
                    {record.languages.join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-stone-500">Canonical Profile URL</dt>
                  <dd className="mt-1 font-mono text-xs text-[#0E7490] break-all">
                    {record.profileUrl}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12 space-y-12">
        {/* ================================================================= */}
        {/* 1. RESEARCH-READY COUNTRY ART DOCUMENTATION ARCHITECTURE          */}
        {/* ================================================================= */}
        <section aria-labelledby="country-research-architecture-heading">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Structured Cultural Documentation Framework
              </p>
              <h2
                id="country-research-architecture-heading"
                className="mt-1.5 fredericka-the-great-regular font-fredericka text-3xl text-[#0B1E38]"
              >
                Art &amp; Cultural Traditions of {record.commonName}
              </h2>
            </div>
            {sampleArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(sampleArticle.slug)}
                className="inline-flex items-center gap-2 border border-[#0B1E38] bg-white hover:bg-[#0B1E38] hover:text-white px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect 16-Section Article Standard</span>
              </button>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {RESEARCH_ARCHITECTURE_SECTIONS.map((sec) => (
              <article
                key={sec.code}
                className="flex flex-col bg-white border border-stone-200/90 p-6"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#0E7490]">MODULE {sec.code}</span>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A5B32]">
                    Research Pending
                  </span>
                </div>
                <h3 className="mt-2.5 text-lg font-bold text-[#0B1E38]">{sec.title}</h3>
                <p className="mt-2 text-sm text-stone-600 leading-relaxed">{sec.scope}</p>
                <p className="mt-auto pt-4 border-t border-stone-100 text-xs text-stone-500">
                  Awaiting verified regional research monograph for {record.commonName}.
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 2. CONNECTED L1–L6 GLOBAL ART DISCIPLINES                         */}
        {/* ================================================================= */}
        <section
          aria-labelledby="country-disciplines-bridge-heading"
          className="bg-white border border-stone-200/90 p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Global Art Discipline Classification Bridge (L1–L6)</span>
              </div>
              <h2
                id="country-disciplines-bridge-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B1E38]"
              >
                Explore Art Disciplines Connected to {record.commonName}
              </h2>
              <p className="mt-1.5 text-sm text-stone-600 max-w-2xl">
                Navigate directly from this geographical record into Artopedia&apos;s canonical discipline pages across classical, folk, indigenous, craft, and architectural traditions.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {linkedDisciplines.map((disc) => (
              <button
                key={disc.id}
                type="button"
                onClick={() => onSelectDiscipline(disc.primaryVolumeSlug, disc.slug)}
                className="flex flex-col text-left p-4 border border-stone-200 bg-[#FAF9F6] hover:bg-white hover:border-[#0B1E38]/40 transition-colors cursor-pointer"
              >
                <span className="text-[11px] font-mono text-[#0E7490]">
                  {disc.level} · {disc.id}
                </span>
                <p className="mt-1 text-sm font-bold text-[#0B1E38]">{disc.title}</p>
                <p className="mt-1 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                  {disc.introduction}
                </p>
                <span className="mt-auto pt-3 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B1E38]">
                  <span>Open Discipline</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 3. ALL 15 ARTOPEDIA VOLUMES CROSS-INDEX                           */}
        {/* ================================================================= */}
        <section
          aria-labelledby="country-volumes-heading"
          className="bg-white border border-stone-200/90 p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>15-Volume Encyclopedia Cross-Index</span>
          </div>
          <h2 id="country-volumes-heading" className="mt-1.5 text-2xl font-bold text-[#0B1E38]">
            Browse Encyclopedia Volumes for {record.commonName}
          </h2>
          <p className="mt-1.5 text-sm text-stone-600 max-w-3xl">
            Every country profile is designed to link bidirectionally with all fifteen Artopedia volumes as regional research entries and art-form dossiers are published.
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ARTOPEDIA_VOLUMES_CONFIG.map((vol) => (
              <button
                key={vol.id}
                type="button"
                onClick={() => onSelectVolume(vol.slug)}
                className="flex items-center justify-between gap-3 px-4 py-3 border border-stone-200/80 bg-[#FAF9F6] hover:bg-white hover:border-[#0B1E38]/40 text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E7490]">
                    {vol.volumeNumber}
                  </p>
                  <p className="text-sm font-bold text-[#0B1E38] truncate">{vol.title}</p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-stone-400 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

        {/* ================================================================= */}
        {/* 4. SAME-SUBREGION NEIGHBOURING COUNTRIES                          */}
        {/* ================================================================= */}
        {isSovereign && neighbouringCountries.length > 0 && (
          <section aria-labelledby="subregion-neighbours-heading">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Regional Discovery · {record.unRegion}</span>
                </div>
                <h2
                  id="subregion-neighbours-heading"
                  className="mt-1 text-2xl font-bold text-[#0B1E38]"
                >
                  Other Countries in {record.subregion}
                </h2>
              </div>
              <button
                type="button"
                onClick={onNavigateCountriesDirectory}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore Full 195-Country Directory</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {neighbouringCountries.map((nbr) => (
                <button
                  key={nbr.id}
                  type="button"
                  onClick={() => onSelectCountry(nbr.slug)}
                  className="flex items-center justify-between gap-3 p-4 bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                      {nbr.flag}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0B1E38] truncate">{nbr.commonName}</p>
                      <p className="text-xs text-stone-500 truncate">{nbr.capital}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-stone-400 shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* 5. PREVIOUS / NEXT COUNTRY DIRECTORY PAGINATION                   */}
        {/* ================================================================= */}
        <nav
          aria-label="Adjacent countries navigation"
          className="pt-8 border-t border-stone-300/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4"
        >
          {adjacent.prev ? (
            <button
              type="button"
              onClick={() => onSelectCountry(adjacent.prev!.slug)}
              className="flex items-center gap-3 p-4 bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 text-left transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Previous Country
                </p>
                <p className="text-sm font-bold text-[#0B1E38]">
                  {adjacent.prev.flag} {adjacent.prev.commonName}
                </p>
              </div>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={onNavigateCountriesDirectory}
            className="inline-flex items-center justify-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] text-white onboarding-white-text px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
          >
            <Globe2 className="h-4 w-4" aria-hidden="true" />
            <span>Browse All 195 Countries</span>
          </button>

          {adjacent.next ? (
            <button
              type="button"
              onClick={() => onSelectCountry(adjacent.next!.slug)}
              className="flex items-center justify-end gap-3 p-4 bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 text-right transition-colors cursor-pointer"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  Next Country
                </p>
                <p className="text-sm font-bold text-[#0B1E38]">
                  {adjacent.next.commonName} {adjacent.next.flag}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <div />
          )}
        </nav>
      </main>
    </div>
  );
};
