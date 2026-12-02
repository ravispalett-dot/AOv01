import React, { useMemo, useState } from 'react';
import { ArrowRight, Globe2, MapPin, Search, X } from 'lucide-react';
import {
  ARTOPEDIA_COUNTRIES,
  UNGeoRegion,
  UN_GEO_REGIONS,
  WORLD_ART_REGIONS,
  WorldArtRegion,
  getCountryDirectoryStats,
} from '../../data/artopediaData';

type WorldViewMode = 'regions' | 'countries' | 'indigenous' | 'classical-contemporary';

interface ArtopediaWorldExplorerProps {
  onSelectRegion: (region: WorldArtRegion) => void;
  onOpenCountriesDirectory: (region?: UNGeoRegion | 'all') => void;
  onOpenCountryProfile: (countrySlug: string) => void;
}

export const ArtopediaWorldExplorer: React.FC<ArtopediaWorldExplorerProps> = ({
  onSelectRegion,
  onOpenCountriesDirectory,
  onOpenCountryProfile,
}) => {
  const [viewMode, setViewMode] = useState<WorldViewMode>('regions');
  const [selectedUNRegion, setSelectedUNRegion] = useState<UNGeoRegion | 'all'>('all');
  const [countrySearch, setCountrySearch] = useState('');
  const [activeRegionId, setActiveRegionId] = useState<string>(WORLD_ART_REGIONS[0].id);

  const directoryStats = useMemo(() => getCountryDirectoryStats(), []);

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

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return ARTOPEDIA_COUNTRIES.filter((c) => {
      if (selectedUNRegion !== 'all' && c.unRegion !== selectedUNRegion) return false;
      if (!q) return true;
      const hay = `${c.commonName} ${c.officialName} ${c.iso2} ${c.iso3} ${c.subregion} ${c.capital} ${c.languages.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [selectedUNRegion, countrySearch]);

  const activeRegion = useMemo(
    () => WORLD_ART_REGIONS.find((r) => r.id === activeRegionId) || WORLD_ART_REGIONS[0],
    [activeRegionId]
  );

  const tabs: { id: WorldViewMode; label: string }[] = [
    { id: 'regions', label: 'By Region & Continent' },
    { id: 'countries', label: `By Country (${directoryStats.totalStates})` },
    { id: 'indigenous', label: 'Traditional & Indigenous' },
    { id: 'classical-contemporary', label: 'Classical & Contemporary' },
  ];

  return (
    <section
      id="artopedia-world"
      aria-labelledby="artopedia-world-heading"
      className="w-full bg-[#F2EFE8] border-y border-stone-200/90 py-16 sm:py-22 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-300/80">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
              Global Cultural Geography · {directoryStats.totalStates} Sovereign States
            </p>
            <h2
              id="artopedia-world-heading"
              className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance"
            >
              Discover Art Around the World
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              Navigate artistic lineages across {directoryStats.totalStates} sovereign states ({directoryStats.unMembers} UN member states plus the Holy See and State of Palestine), {directoryStats.totalSubregions} UN subregions, and {directoryStats.totalSeparateEntities} separately indexed geographic entities.
            </p>
          </div>

          {/* Functional Segmented Exploration Tabs */}
          <div
            role="tablist"
            aria-label="Explore World Art Views"
            className="flex flex-wrap items-center gap-1.5 bg-[#E7E2D8] p-1 border border-stone-300/70"
          >
            {tabs.map((tab) => {
              const isActive = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3.5 py-2 text-xs font-bold tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'text-stone-700 hover:text-[#0B1E38] hover:bg-white/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct 195-Country Research Directory Bridge Bar */}
        <div className="mt-6 bg-white border border-stone-200/90 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0E7490]">
              <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Global Country-wise Art &amp; Cultural Traditions Directory</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {UN_GEO_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => onOpenCountriesDirectory(region)}
                  className="px-3 py-1.5 text-xs font-semibold border border-stone-200 bg-[#FAF9F6] text-[#0B1E38] hover:border-[#0B1E38] hover:bg-white transition-colors cursor-pointer tabular-nums"
                >
                  {region} ({regionCounts[region]})
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCountriesDirectory('all')}
            className="inline-flex items-center justify-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Open 195-Country Directory</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode 1: Browse by Continent / Cultural Region */}
        {viewMode === 'regions' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Directory Rail: 7 Cultural Regions */}
            <div className="lg:col-span-5 divide-y divide-stone-300/70 border-y border-stone-300/70">
              {WORLD_ART_REGIONS.map((region, idx) => {
                const isSelected = region.id === activeRegion.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setActiveRegionId(region.id)}
                    className={`w-full flex items-center justify-between gap-4 py-4 px-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-white text-[#0B1E38]'
                        : 'hover:bg-white/60 text-stone-700'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-stone-500 tabular-nums">
                        <span>{String(idx + 1).padStart(2, '0')}</span>
                        <span aria-hidden="true">·</span>
                        <span>{region.continent}</span>
                      </div>
                      <p
                        className={`mt-0.5 text-base ${
                          isSelected ? 'font-bold text-[#0B1E38]' : 'font-semibold text-stone-800'
                        }`}
                      >
                        {region.title}
                      </p>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isSelected ? 'text-[#0E7490] translate-x-0.5' : 'text-stone-400'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>

            {/* Right Curatorial Regional Dossier */}
            <div className="lg:col-span-7 bg-white border border-stone-200/90 p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 pb-5 border-b border-stone-200">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                    {activeRegion.continent} · Cultural Region
                  </p>
                  <h3 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B1E38]">
                    {activeRegion.title}
                  </h3>
                </div>
                <Globe2 className="h-6 w-6 text-stone-400 shrink-0" aria-hidden="true" />
              </div>

              <p className="mt-5 text-sm sm:text-base text-stone-600 leading-relaxed">
                {activeRegion.summary}
              </p>

              <dl className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-stone-100">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                    Classical Traditions
                  </dt>
                  <dd className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {activeRegion.classicalTraditions.map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                    Traditional &amp; Indigenous
                  </dt>
                  <dd className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {activeRegion.indigenousTraditions.map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                    Contemporary Currents
                  </dt>
                  <dd className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {activeRegion.contemporaryDirections.map((item) => (
                      <div key={item}>{item}</div>
                    ))}
                  </dd>
                </div>
              </dl>

              <div className="mt-7 pt-5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-[#0E7490] shrink-0" aria-hidden="true" />
                  <span>
                    Notable Art Centers: {activeRegion.notableCenters.join(' · ')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectRegion(activeRegion)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open Regional Index</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode 2: Browse by Country (Live 195-Country Preview Connected to Dedicated Profiles) */}
        {viewMode === 'countries' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedUNRegion('all')}
                  className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    selectedUNRegion === 'all'
                      ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                      : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50'
                  }`}
                >
                  All ({directoryStats.totalStates})
                </button>
                {UN_GEO_REGIONS.map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setSelectedUNRegion(region)}
                    className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      selectedUNRegion === region
                        ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                        : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]/50'
                    }`}
                  >
                    {region} ({regionCounts[region]})
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  className="h-3.5 w-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Filter 195 countries, ISO, capital..."
                  aria-label="Filter 195 countries"
                  className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-stone-300 text-[#0B1E38] placeholder:text-stone-400 focus:outline-none focus:border-[#0B1E38]"
                />
                {countrySearch && (
                  <button
                    type="button"
                    onClick={() => setCountrySearch('')}
                    aria-label="Clear country filter"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#0B1E38] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCountries.slice(0, 12).map((country) => (
                <article
                  key={country.id}
                  className="flex flex-col bg-white border border-stone-200/90 p-5 hover:border-[#0B1E38]/35 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="uppercase tracking-[0.14em] text-[#0E7490] font-semibold truncate">
                      {country.unRegion} · {country.subregion}
                    </span>
                    <span className="font-mono shrink-0">{country.iso2}/{country.iso3}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="text-2xl leading-none" aria-hidden="true">
                      {country.flag}
                    </span>
                    <h3 className="text-lg font-bold text-[#0B1E38] truncate">
                      {country.commonName}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-stone-600 leading-relaxed line-clamp-2">
                    {country.geographicDescription}
                  </p>
                  <p className="mt-2.5 text-xs text-stone-500 truncate">
                    Capital: <span className="font-semibold text-stone-700">{country.capital}</span>
                  </p>
                  <div className="mt-auto pt-3.5 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => onOpenCountryProfile(country.slug)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer"
                    >
                      <span>Open {country.commonName} Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {filteredCountries.length > 12 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-stone-200/90 px-5 py-4">
                <p className="text-xs sm:text-sm text-stone-600 tabular-nums">
                  Displaying 12 of <strong className="text-[#0B1E38]">{filteredCountries.length}</strong> matching sovereign states. Open the complete directory for A–Z index, subregion filtering, reference table, and separate geographic entities.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenCountriesDirectory(selectedUNRegion)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] hover:text-[#0B1E38] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View All {filteredCountries.length} Countries</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Mode 3: Traditional & Indigenous Arts */}
        {viewMode === 'indigenous' && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {WORLD_ART_REGIONS.map((region) => (
              <article
                key={region.id}
                className="flex flex-col bg-white border border-stone-200/90 p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A5B32]">
                  {region.continent} · Ancestral Heritage
                </p>
                <h3 className="mt-1.5 text-lg font-bold text-[#0B1E38]">{region.title}</h3>
                <ul className="mt-4 space-y-2 text-sm text-stone-700">
                  {region.indigenousTraditions.map((tradition) => (
                    <li
                      key={tradition}
                      className="flex items-center justify-between py-1.5 border-b border-stone-100 last:border-b-0"
                    >
                      <span>{tradition}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectRegion(region)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer"
                  >
                    <span>Explore Regional Lineage</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Mode 4: Classical & Contemporary Traditions */}
        {viewMode === 'classical-contemporary' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-stone-200/90 p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Enduring Foundations
              </p>
              <h3 className="mt-1.5 text-2xl font-bold text-[#0B1E38]">
                Classical Traditions
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Codified canons, sacred architecture, court music, and studio treatises refined over centuries.
              </p>
              <div className="mt-6 divide-y divide-stone-100">
                {WORLD_ART_REGIONS.map((region) => (
                  <div
                    key={region.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectRegion(region)}
                      className="text-sm font-bold text-[#0B1E38] hover:text-[#0E7490] text-left cursor-pointer shrink-0"
                    >
                      {region.title}
                    </button>
                    <span className="text-xs text-stone-600 sm:text-right">
                      {region.classicalTraditions.join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-stone-200/90 p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9A5B32]">
                Living Evolution
              </p>
              <h3 className="mt-1.5 text-2xl font-bold text-[#0B1E38]">
                Contemporary Movements
              </h3>
              <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                Cross-border biennials, material innovation, archival cinema, and modern re-interpretations of heritage craft.
              </p>
              <div className="mt-6 divide-y divide-stone-100">
                {WORLD_ART_REGIONS.map((region) => (
                  <div
                    key={region.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectRegion(region)}
                      className="text-sm font-bold text-[#0B1E38] hover:text-[#0E7490] text-left cursor-pointer shrink-0"
                    >
                      {region.title}
                    </button>
                    <span className="text-xs text-stone-600 sm:text-right">
                      {region.contemporaryDirections.join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
