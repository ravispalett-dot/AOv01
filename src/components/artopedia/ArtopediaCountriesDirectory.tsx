import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Globe2,
  Info,
  LayoutGrid,
  List,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  ARTOPEDIA_VOLUMES_CONFIG,
  CountryUNStatus,
  UNGeoRegion,
  UN_GEO_REGIONS,
  getCountryDirectoryStats,
  getSubregionsForUNRegion,
} from '../../data/artopediaData';

interface ArtopediaCountriesDirectoryProps {
  initialRegionFilter?: UNGeoRegion | 'all';
  onSelectCountry: (countrySlug: string) => void;
  onSelectTerritory: (territorySlug: string) => void;
  onSelectVolume: (volumeSlug: string) => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const ArtopediaCountriesDirectory: React.FC<ArtopediaCountriesDirectoryProps> = ({
  initialRegionFilter = 'all',
  onSelectCountry,
  onSelectTerritory,
  onSelectVolume,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<UNGeoRegion | 'all'>(initialRegionFilter);
  const [selectedSubregion, setSelectedSubregion] = useState<string>('all');
  const [selectedUNStatus, setSelectedUNStatus] = useState<CountryUNStatus | 'all'>('all');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [showSeparateEntities, setShowSeparateEntities] = useState(false);

  const stats = useMemo(() => getCountryDirectoryStats(), []);

  const regionCounts = useMemo(() => {
    const counts: Record<UNGeoRegion, number> = {
      Africa: 0,
      Americas: 0,
      Asia: 0,
      Europe: 0,
      Oceania: 0,
    };
    for (const c of ARTOPEDIA_COUNTRIES) {
      counts[c.unRegion] += 1;
    }
    return counts;
  }, []);

  const availableSubregions = useMemo(
    () => getSubregionsForUNRegion(selectedRegion),
    [selectedRegion]
  );

  // Letters that have at least one country under the current region/subregion/status scope
  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const c of ARTOPEDIA_COUNTRIES) {
      if (selectedRegion !== 'all' && c.unRegion !== selectedRegion) continue;
      if (selectedSubregion !== 'all' && c.subregion !== selectedSubregion) continue;
      if (selectedUNStatus !== 'all' && c.unStatus !== selectedUNStatus) continue;
      const first = c.commonName.normalize('NFD').replace(/[\u0300-\u036f]/g, '')[0]?.toUpperCase();
      if (first) set.add(first);
    }
    return set;
  }, [selectedRegion, selectedSubregion, selectedUNStatus]);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTOPEDIA_COUNTRIES.filter((c) => {
      if (selectedRegion !== 'all' && c.unRegion !== selectedRegion) return false;
      if (selectedSubregion !== 'all' && c.subregion !== selectedSubregion) return false;
      if (selectedUNStatus !== 'all' && c.unStatus !== selectedUNStatus) return false;
      if (selectedLetter !== 'ALL') {
        const first = c.commonName.normalize('NFD').replace(/[\u0300-\u036f]/g, '')[0]?.toUpperCase();
        if (first !== selectedLetter) return false;
      }
      if (!q) return true;
      const hay = `${c.id} ${c.commonName} ${c.officialName} ${c.iso2} ${c.iso3} ${c.unRegion} ${c.subregion} ${c.capital} ${c.languages.join(' ')} ${c.geographicDescription}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, selectedRegion, selectedSubregion, selectedUNStatus, selectedLetter]);

  const filteredSeparateEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTOPEDIA_GEOGRAPHIC_ENTITIES.filter((e) => {
      if (selectedRegion !== 'all' && e.unRegion !== selectedRegion) return false;
      if (!q) return true;
      const hay = `${e.id} ${e.commonName} ${e.officialName} ${e.iso2} ${e.iso3} ${e.statusLabel} ${e.unRegion} ${e.subregion} ${e.capitalOrCenter} ${e.languages.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [searchQuery, selectedRegion]);

  const handleRegionChange = (region: UNGeoRegion | 'all') => {
    setSelectedRegion(region);
    setSelectedSubregion('all');
    setSelectedLetter('ALL');
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedRegion('all');
    setSelectedSubregion('all');
    setSelectedUNStatus('all');
    setSelectedLetter('ALL');
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedRegion !== 'all' ||
    selectedSubregion !== 'all' ||
    selectedUNStatus !== 'all' ||
    selectedLetter !== 'ALL';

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
            <span className="font-bold text-[#0B1E38]" aria-current="page">
              Global Country-wise Art &amp; Cultural Traditions Directory
            </span>
          </nav>

          <button
            type="button"
            onClick={onNavigateArtopediaHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Artopedia</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* EDITORIAL DIRECTORY MASTHEAD                                      */}
      {/* ================================================================= */}
      <header className="w-full border-b border-stone-200/90 bg-[#F8F6F1]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Artopedia · Geographical Knowledge Directory</span>
              </div>
              <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl text-[#0B1E38] tracking-tight text-balance">
                Global Country-wise Art &amp; Cultural Traditions Directory
              </h1>
              <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed max-w-3xl">
                A structured geographical reference registry indexing all {stats.totalStates} sovereign states in the conventional research scope ({stats.unMembers} UN member states plus the Holy See and State of Palestine), connecting nations, UN regions, subregions, and linguistic communities with Artopedia&apos;s 15 encyclopedia volumes and L1–L6 art discipline taxonomy.
              </p>
            </div>

            {/* Scope Classification Ledger */}
            <div className="lg:col-span-4 bg-white border border-stone-200/90 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A5B32]">
                Verified Research Scope
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm tabular-nums">
                <div className="border-t border-stone-100 pt-2">
                  <dt className="text-xs text-stone-500">Sovereign States</dt>
                  <dd className="text-xl font-bold text-[#0B1E38]">{stats.totalStates}</dd>
                </div>
                <div className="border-t border-stone-100 pt-2">
                  <dt className="text-xs text-stone-500">UN Regions / Subregions</dt>
                  <dd className="text-xl font-bold text-[#0B1E38]">
                    {stats.totalRegions} <span className="text-sm font-normal text-stone-500">/ {stats.totalSubregions}</span>
                  </dd>
                </div>
                <div className="border-t border-stone-100 pt-2">
                  <dt className="text-xs text-stone-500">UN Member / Observer</dt>
                  <dd className="text-sm font-bold text-[#0B1E38]">
                    {stats.unMembers} Members · {stats.unObservers} Observers
                  </dd>
                </div>
                <div className="border-t border-stone-100 pt-2">
                  <dt className="text-xs text-stone-500">Separate Entities Registry</dt>
                  <dd className="text-sm font-bold text-[#0E7490]">
                    {stats.totalSeparateEntities} Indexed Separately
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* INTERACTIVE DISCOVERY & RESEARCH CONTROLS                         */}
      {/* ================================================================= */}
      <section
        aria-label="Filter and search 195-country directory"
        className="w-full bg-white border-b border-stone-200/90 sticky top-0 z-20 shadow-xs"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-4 space-y-3.5">
          {/* Row 1: Search + Subregion + UN Status + View Toggle */}
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            {/* Live Search */}
            <div className="relative flex-1 min-w-0">
              <label htmlFor="artopedia-country-search" className="sr-only">
                Search 195 countries by name, ISO code, capital, language, or region
              </label>
              <Search
                className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="artopedia-country-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, official name, ISO code (IN, JPN), capital, language, or subregion..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#FAF9F6] border border-stone-300 text-[#0B1E38] placeholder:text-stone-400 focus:outline-none focus:border-[#0B1E38] focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#0B1E38] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Subregion Dropdown */}
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter by UN Subregion"
                value={selectedSubregion}
                onChange={(e) => {
                  setSelectedSubregion(e.target.value);
                  setSelectedLetter('ALL');
                }}
                className="px-3 py-2.5 text-xs font-semibold bg-[#FAF9F6] border border-stone-300 text-[#0B1E38] focus:outline-none focus:border-[#0B1E38] cursor-pointer"
              >
                <option value="all">All Subregions ({availableSubregions.length})</option>
                {availableSubregions.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>

              {/* UN Status Filter */}
              <select
                aria-label="Filter by UN Status"
                value={selectedUNStatus}
                onChange={(e) => {
                  setSelectedUNStatus(e.target.value as CountryUNStatus | 'all');
                  setSelectedLetter('ALL');
                }}
                className="px-3 py-2.5 text-xs font-semibold bg-[#FAF9F6] border border-stone-300 text-[#0B1E38] focus:outline-none focus:border-[#0B1E38] cursor-pointer"
              >
                <option value="all">All 195 Sovereign States</option>
                <option value="un-member-state">UN Member States ({stats.unMembers})</option>
                <option value="un-observer-state">UN Observer States ({stats.unObservers})</option>
              </select>

              {/* View Switcher */}
              <div
                role="group"
                aria-label="Directory layout view"
                className="inline-flex border border-stone-300 bg-[#FAF9F6]"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  aria-pressed={viewMode === 'cards'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold cursor-pointer transition-colors ${
                    viewMode === 'cards'
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'text-stone-700 hover:text-[#0B1E38]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  aria-pressed={viewMode === 'table'}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border-l border-stone-300 cursor-pointer transition-colors ${
                    viewMode === 'table'
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'text-stone-700 hover:text-[#0B1E38]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Table</span>
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: UN Geographical Region Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="tablist" aria-label="Filter by UN Geographical Region" className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                role="tab"
                aria-selected={selectedRegion === 'all'}
                onClick={() => handleRegionChange('all')}
                className={`px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  selectedRegion === 'all'
                    ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                    : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50'
                }`}
              >
                All Regions ({stats.totalStates})
              </button>
              {UN_GEO_REGIONS.map((region) => {
                const isActive = selectedRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleRegionChange(region)}
                    className={`px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      isActive
                        ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                        : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50'
                    }`}
                  >
                    {region} ({regionCounts[region]})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-xs text-stone-600 tabular-nums">
              <span>
                Showing <strong className="text-[#0B1E38]">{filteredCountries.length}</strong> of {stats.totalStates} sovereign states
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="font-bold text-[#0E7490] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Row 3: A–Z Alphabetical Index Ribbon */}
          <div
            role="navigation"
            aria-label="Alphabetical country filter"
            className="flex items-center gap-1 overflow-x-auto pt-1 pb-0.5"
          >
            <button
              type="button"
              onClick={() => setSelectedLetter('ALL')}
              className={`px-2 py-1 text-[11px] font-bold uppercase tracking-wider border cursor-pointer shrink-0 transition-colors ${
                selectedLetter === 'ALL'
                  ? 'border-[#0E7490] bg-[#0E7490] text-white onboarding-white-text'
                  : 'border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-stone-400'
              }`}
            >
              A–Z
            </button>
            {ALPHABET.map((letter) => {
              const hasCountries = availableLetters.has(letter);
              const isSelected = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  disabled={!hasCountries}
                  onClick={() => setSelectedLetter(isSelected ? 'ALL' : letter)}
                  className={`w-7 h-7 text-[11px] font-bold border shrink-0 transition-colors ${
                    isSelected
                      ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text cursor-pointer'
                      : hasCountries
                        ? 'border-stone-200 bg-white text-stone-700 hover:border-[#0B1E38]/60 cursor-pointer'
                        : 'border-stone-100 bg-stone-50 text-stone-300 cursor-not-allowed'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* MAIN 195-COUNTRY DIRECTORY LISTING                                */}
      {/* ================================================================= */}
      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10">
        {filteredCountries.length === 0 ? (
          <div className="bg-white border border-stone-200 p-10 text-center">
            <Globe2 className="h-8 w-8 text-stone-400 mx-auto" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#0B1E38]">
              No sovereign states matched your current filter
            </h2>
            <p className="mt-1.5 text-sm text-stone-600 max-w-md mx-auto">
              Adjust your search term, UN region, subregion, or alphabetical filter—or check the separate Dependent Territories &amp; Other Geographic Entities section below.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-5 inline-flex items-center gap-2 bg-[#0B1E38] text-white onboarding-white-text px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#071A48] transition-colors cursor-pointer"
            >
              Show All 195 Sovereign States
            </button>
          </div>
        ) : viewMode === 'cards' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredCountries.map((country) => (
              <article
                key={country.id}
                className="group flex flex-col bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 transition-colors p-5"
              >
                {/* Top Metadata Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="text-2xl leading-none select-none shrink-0"
                      role="img"
                      aria-label={`Flag of ${country.commonName}`}
                    >
                      {country.flag}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E7490] truncate">
                        {country.unRegion} · {country.subregion}
                      </p>
                      <p className="text-[11px] font-mono text-stone-500">
                        {country.id} · {country.iso2}/{country.iso3}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Common & Official Name */}
                <h2 className="mt-3.5 text-lg font-bold text-[#0B1E38] leading-snug group-hover:text-[#0E7490] transition-colors">
                  <button
                    type="button"
                    onClick={() => onSelectCountry(country.slug)}
                    className="text-left cursor-pointer focus:outline-none"
                  >
                    {country.commonName}
                  </button>
                </h2>
                {country.officialName !== country.commonName && (
                  <p className="mt-0.5 text-xs text-stone-500 line-clamp-1" title={country.officialName}>
                    {country.officialName}
                  </p>
                )}

                {country.unStatus === 'un-observer-state' && (
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A5B32]">
                    UN Permanent Observer State
                  </p>
                )}

                {/* Geographic Description */}
                <p className="mt-2.5 text-xs text-stone-600 leading-relaxed line-clamp-3">
                  {country.geographicDescription}
                </p>

                {/* Capital & Languages */}
                <dl className="mt-4 pt-3 border-t border-stone-100 space-y-1.5 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-stone-500 shrink-0">Capital</dt>
                    <dd className="font-semibold text-stone-800 text-right truncate">
                      {country.capital}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <dt className="text-stone-500 shrink-0">Languages</dt>
                    <dd className="text-stone-700 text-right truncate" title={country.languages.join(', ')}>
                      {country.languages.slice(0, 2).join(', ')}
                      {country.languages.length > 2 ? ` +${country.languages.length - 2}` : ''}
                    </dd>
                  </div>
                </dl>

                {/* Action Footer */}
                <div className="mt-auto pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-stone-400">Research Ready</span>
                  <button
                    type="button"
                    onClick={() => onSelectCountry(country.slug)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Country Profile</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          /* Institutional Reference Table View */
          <div className="bg-white border border-stone-200/90 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="border-b border-stone-200 bg-[#F2EFE8] text-[11px] font-bold uppercase tracking-[0.14em] text-stone-600">
                  <th className="py-3 px-4">Country ID</th>
                  <th className="py-3 px-4">Common &amp; Official Name</th>
                  <th className="py-3 px-4">ISO-2 / ISO-3</th>
                  <th className="py-3 px-4">UN Region &amp; Subregion</th>
                  <th className="py-3 px-4">Capital</th>
                  <th className="py-3 px-4">Languages</th>
                  <th className="py-3 px-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredCountries.map((country) => (
                  <tr
                    key={country.id}
                    className="hover:bg-[#FAF9F6] transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-stone-500 whitespace-nowrap">
                      {country.id}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectCountry(country.slug)}
                        className="flex items-center gap-2.5 text-left group cursor-pointer"
                      >
                        <span className="text-lg leading-none" aria-hidden="true">
                          {country.flag}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                            {country.commonName}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {country.officialName}
                            {country.unStatus === 'un-observer-state' ? ' · UN Observer State' : ''}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono text-stone-700 whitespace-nowrap">
                      {country.iso2} / {country.iso3}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#0B1E38]">{country.unRegion}</p>
                      <p className="text-stone-500">{country.subregion}</p>
                    </td>
                    <td className="py-3 px-4 text-stone-700">{country.capital}</td>
                    <td className="py-3 px-4 text-stone-600 max-w-[220px]">
                      {country.languages.join(', ')}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectCountry(country.slug)}
                        className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.12em] text-[#0E7490] hover:text-[#0B1E38] cursor-pointer"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ================================================================= */}
        {/* SEPARATE EXPANDABLE CLASSIFICATION: DEPENDENT TERRITORIES         */}
        {/* & OTHER GEOGRAPHIC ENTITIES                                       */}
        {/* ================================================================= */}
        <section
          aria-labelledby="separate-geographic-entities-heading"
          className="mt-14 border border-stone-300/90 bg-white"
        >
          <button
            type="button"
            onClick={() => setShowSeparateEntities((prev) => !prev)}
            aria-expanded={showSeparateEntities}
            className="w-full px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left bg-[#F2EFE8] hover:bg-[#ECE7DD] transition-colors cursor-pointer"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#9A5B32]">
                Separate Expandable Classification · Non-UN Member Scope
              </p>
              <h2
                id="separate-geographic-entities-heading"
                className="mt-1 text-xl sm:text-2xl font-bold text-[#0B1E38]"
              >
                Dependent Territories &amp; Other Geographic Entities ({stats.totalSeparateEntities})
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-stone-600 max-w-3xl">
                Maintained strictly outside the 195 sovereign states registry so dependent territories, special administrative regions, associated states, and other geographic entities with distinct artistic traditions are documented accurately without misclassification.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] shrink-0">
              <span>{showSeparateEntities ? 'Collapse Registry' : 'Expand Registry'}</span>
              {showSeparateEntities ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
          </button>

          {showSeparateEntities && (
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3 p-4 bg-[#FAF9F6] border border-stone-200 text-xs text-stone-700 leading-relaxed">
                <Info className="h-4 w-4 text-[#0E7490] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong>Classification Methodology:</strong> Artopedia&apos;s primary sovereign country directory strictly follows the conventional 195-state research scope (193 UN member states + Holy See + State of Palestine). The {stats.totalSeparateEntities} entities below are indexed in a separate expandable taxonomy under <code className="font-mono text-[#0B1E38]">/art-encyclopedia/territories/</code> to preserve both geopolitical rigor and cultural coverage.
                </p>
              </div>

              {filteredSeparateEntities.length === 0 ? (
                <p className="text-sm text-stone-600 py-4">
                  No separate geographic entities matched your active search or UN region filter.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredSeparateEntities.map((entity) => (
                    <article
                      key={entity.id}
                      className="flex flex-col border border-stone-200 bg-[#FAF9F6] hover:border-[#0B1E38]/40 transition-colors p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xl leading-none" aria-hidden="true">
                          {entity.flag}
                        </span>
                        <span className="text-[10px] font-mono text-stone-500">
                          {entity.id} · {entity.iso2}/{entity.iso3}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-base font-bold text-[#0B1E38]">
                        {entity.commonName}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A5B32]">
                        {entity.statusLabel}
                      </p>
                      <p className="mt-1.5 text-xs text-stone-500">
                        {entity.unRegion} · {entity.subregion}
                      </p>
                      <p className="mt-2 text-xs text-stone-600 leading-relaxed line-clamp-3">
                        {entity.geographicDescription}
                      </p>
                      <div className="mt-auto pt-3 border-t border-stone-200/70 flex items-center justify-between">
                        <span className="text-[11px] text-stone-500 flex items-center gap-1 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-[#0E7490]" aria-hidden="true" />
                          <span className="truncate">{entity.capitalOrCenter}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectTerritory(entity.slug)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer shrink-0 ml-2"
                        >
                          <span>Profile</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* ================================================================= */}
        {/* CROSS-LINK STRIP TO THE 15 ARTOPEDIA VOLUMES                      */}
        {/* ================================================================= */}
        <section
          aria-labelledby="directory-volumes-bridge-heading"
          className="mt-12 bg-white border border-stone-200/90 p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Encyclopedia Cross-Reference
              </p>
              <h2
                id="directory-volumes-bridge-heading"
                className="mt-1 text-2xl font-bold text-[#0B1E38]"
              >
                Connected Across All 15 Artopedia Volumes
              </h2>
            </div>
            <button
              type="button"
              onClick={onNavigateArtopediaHome}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Return to Artopedia Index</span>
            </button>
          </div>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ARTOPEDIA_VOLUMES_CONFIG.map((vol) => (
              <button
                key={vol.id}
                type="button"
                onClick={() => onSelectVolume(vol.slug)}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 border border-stone-200/80 bg-[#FAF9F6] hover:border-[#0B1E38]/40 hover:bg-white text-left transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0E7490]">
                    {vol.volumeNumber}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#0B1E38] truncate">
                    {vol.title}
                  </p>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-stone-400 shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
