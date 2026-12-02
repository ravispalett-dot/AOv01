import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Compass,
  Filter,
  Loader2,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ArtopediaSearchRecord,
  EMPTY_SEARCH_FILTERS,
  FacetOption,
  SEARCH_CONTENT_TYPE_LABELS,
  SUGGESTED_SEARCH_TERMS,
  SearchContentType,
  SearchFilterState,
  SearchSortMode,
  queryArtopediaSearch,
} from '../../data/artopediaSearchIndex';
import { TraditionScope } from '../../data/artopediaClassification';
import { ArtopediaSearchBar } from './ArtopediaSearchBar';
import { ArtopediaDiscoveryHub } from './ArtopediaDiscoveryHub';

interface ArtopediaSearchResultsPageProps {
  query: string;
  initialContentType?: SearchContentType | 'all';
  onExecuteSearch: (query: string, contentType?: SearchContentType | 'all') => void;
  onSelectRecord: (record: ArtopediaSearchRecord) => void;
  onBrowseByDiscipline: () => void;
  onBrowseByCountry: () => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const PAGE_SIZE = 18;

const FacetRadioGroup: React.FC<{
  title: string;
  options: FacetOption[];
  selectedValue: string;
  onChange: (value: string) => void;
}> = ({ title, options, selectedValue, onChange }) => {
  const [expanded, setExpanded] = useState(false);

  if (options.length === 0) return null;

  const visibleOptions = expanded ? options : options.slice(0, 7);

  return (
    <fieldset className="py-4 border-b border-stone-200/90 last:border-b-0">
      <legend className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B1E38] mb-2.5">
        {title}
      </legend>
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onChange('all')}
          className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
            selectedValue === 'all'
              ? 'bg-[#0B1E38] text-white onboarding-white-text font-bold'
              : 'text-stone-700 hover:bg-[#F2EFE8]'
          }`}
        >
          <span>All</span>
        </button>
        {visibleOptions.map((opt) => {
          const isSelected = selectedValue === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(isSelected ? 'all' : opt.value)}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs text-left transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-[#0B1E38] text-white onboarding-white-text font-bold'
                  : 'text-stone-700 hover:bg-[#F2EFE8]'
              }`}
            >
              <span className="truncate">{opt.label}</span>
              <span
                className={`tabular-nums shrink-0 text-[11px] ${
                  isSelected ? 'text-white/80' : 'text-stone-400'
                }`}
              >
                {opt.count}
              </span>
            </button>
          );
        })}
      </div>
      {options.length > 7 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-2 text-[11px] font-bold text-[#0E7490] hover:underline cursor-pointer"
        >
          {expanded ? 'Show fewer' : `Show all ${options.length}`}
        </button>
      )}
    </fieldset>
  );
};

export const ArtopediaSearchResultsPage: React.FC<ArtopediaSearchResultsPageProps> = ({
  query,
  initialContentType = 'all',
  onExecuteSearch,
  onSelectRecord,
  onBrowseByDiscipline,
  onBrowseByCountry,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const [filters, setFilters] = useState<SearchFilterState>({
    ...EMPTY_SEARCH_FILTERS,
    contentType: initialContentType,
  });
  const [sortBy, setSortBy] = useState<SearchSortMode>('relevance');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync content type filter when entering from an Advanced Discovery link
  useEffect(() => {
    setFilters({
      ...EMPTY_SEARCH_FILTERS,
      contentType: initialContentType,
    });
    setVisibleCount(PAGE_SIZE);
  }, [initialContentType, query]);

  // Brief non-blocking transition state when query changes so screen readers and users get clear feedback
  useEffect(() => {
    setIsLoading(true);
    const t = window.setTimeout(() => {
      setIsLoading(false);
    }, 90);
    return () => window.clearTimeout(t);
  }, [query, filters, sortBy]);

  const { response, searchError } = useMemo(() => {
    try {
      return {
        response: queryArtopediaSearch({
          query,
          filters,
          sortBy,
        }),
        searchError: null as string | null,
      };
    } catch {
      return {
        response: null,
        searchError: 'Search is temporarily unavailable. Please try again.',
      };
    }
  }, [query, filters, sortBy]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.contentType !== 'all') count += 1;
    if (filters.volumeId !== 'all') count += 1;
    if (filters.disciplineId !== 'all') count += 1;
    if (filters.countryId !== 'all') count += 1;
    if (filters.regionId !== 'all') count += 1;
    if (filters.historicalPeriod !== 'all') count += 1;
    if (filters.tradition !== 'all') count += 1;
    if (filters.publicationStatus !== 'all') count += 1;
    return count;
  }, [filters]);

  const updateFilter = <K extends keyof SearchFilterState>(
    key: K,
    value: SearchFilterState[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setVisibleCount(PAGE_SIZE);
  };

  const resetAllFilters = () => {
    setFilters({ ...EMPTY_SEARCH_FILTERS });
    setVisibleCount(PAGE_SIZE);
  };

  const trimmedQuery = query.trim();
  const visibleResults = response ? response.results.slice(0, visibleCount) : [];
  const hasMoreResults = response ? visibleCount < response.results.length : false;

  const headingTitle = trimmedQuery
    ? `Search results for “${trimmedQuery}”`
    : filters.contentType !== 'all'
      ? `Browse: ${SEARCH_CONTENT_TYPE_LABELS[filters.contentType]}`
      : 'Explore the Artopedia Knowledge Index';

  const renderFilterSidebarContent = () => {
    if (!response) return null;
    const { facets } = response;
    return (
      <div className="divide-y divide-stone-200/80">
        <FacetRadioGroup
          title="Content Type"
          options={facets.contentTypes}
          selectedValue={filters.contentType}
          onChange={(val) => updateFilter('contentType', val as SearchContentType | 'all')}
        />
        <FacetRadioGroup
          title="Encyclopedia Volume"
          options={facets.volumes}
          selectedValue={filters.volumeId}
          onChange={(val) => updateFilter('volumeId', val)}
        />
        <FacetRadioGroup
          title="Discipline"
          options={facets.disciplines}
          selectedValue={filters.disciplineId}
          onChange={(val) => updateFilter('disciplineId', val)}
        />
        <FacetRadioGroup
          title="Country"
          options={facets.countries}
          selectedValue={filters.countryId}
          onChange={(val) => updateFilter('countryId', val)}
        />
        <FacetRadioGroup
          title="Region"
          options={facets.regions}
          selectedValue={filters.regionId}
          onChange={(val) => updateFilter('regionId', val)}
        />
        <FacetRadioGroup
          title="Historical Period"
          options={facets.historicalPeriods}
          selectedValue={filters.historicalPeriod}
          onChange={(val) => updateFilter('historicalPeriod', val)}
        />
        <FacetRadioGroup
          title="Tradition Scope"
          options={facets.traditions}
          selectedValue={filters.tradition}
          onChange={(val) => updateFilter('tradition', val as TraditionScope | 'all')}
        />
        <FacetRadioGroup
          title="Publication Status"
          options={facets.publicationStatuses}
          selectedValue={filters.publicationStatus}
          onChange={(val) => updateFilter('publicationStatus', val)}
        />
      </div>
    );
  };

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
              Global Search &amp; Discovery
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
      {/* SEARCH HEADER & GLOBAL SEARCH BAR                                 */}
      {/* ================================================================= */}
      <header className="w-full bg-white border-b border-stone-200/90">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10 space-y-6">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
              Artopedia Global Search &amp; Discovery Engine
            </p>
            <h1 className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance">
              {headingTitle}
            </h1>
            {response && !searchError && (
              <p className="mt-2 text-sm text-stone-600 tabular-nums">
                {isLoading ? (
                  'Exploring the Artopedia knowledge library...'
                ) : (
                  <>
                    Found <strong className="text-[#0B1E38]">{response.totalMatches}</strong>{' '}
                    matching public {response.totalMatches === 1 ? 'record' : 'records'} across{' '}
                    {response.indexedPublicCount} indexed Artopedia entries.
                  </>
                )}
              </p>
            )}
          </div>

          <div className="max-w-3xl">
            <ArtopediaSearchBar
              initialQuery={query}
              onSubmitSearch={(nextQuery) => onExecuteSearch(nextQuery, filters.contentType)}
              onSelectRecord={onSelectRecord}
            />
          </div>

          {/* Public Indexing Integrity Notice */}
          {response && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100 text-xs text-stone-500">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0E7490] shrink-0" aria-hidden="true" />
                <span>
                  Unified live index across volumes, L1–L6 disciplines, 195 sovereign states, cultural regions, and knowledge pathways.
                  {response.excludedUnpublishedCount > 0
                    ? ` ${response.excludedUnpublishedCount} draft or under-review academic manuscripts are excluded from public search.`
                    : ''}
                </span>
              </div>
              <span className="font-mono text-[11px] text-stone-400">
                robots: noindex, follow
              </span>
            </div>
          )}
        </div>
      </header>

      {/* ================================================================= */}
      {/* MAIN RESULTS + FACETED FILTER WORKSPACE                           */}
      {/* ================================================================= */}
      <main className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        {searchError ? (
          <div
            role="alert"
            className="bg-white border border-stone-300 p-10 text-center max-w-xl mx-auto"
          >
            <AlertCircle className="h-8 w-8 text-[#9A5B32] mx-auto" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-[#0B1E38]">
              Search is temporarily unavailable. Please try again.
            </h2>
            <button
              type="button"
              onClick={() => onExecuteSearch(query, filters.contentType)}
              className="mt-5 inline-flex items-center gap-2 bg-[#0B1E38] text-white onboarding-white-text px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#071A48] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry Search</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT DESKTOP FACETED FILTER RAIL */}
            <aside
              aria-label="Search result filters"
              className="hidden lg:block lg:col-span-3 bg-white border border-stone-200/90 p-5 sticky top-6"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0B1E38]">
                  <Filter className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                  <span>Filter Results</span>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-[11px] font-bold text-[#0E7490] hover:underline cursor-pointer"
                  >
                    Clear ({activeFilterCount})
                  </button>
                )}
              </div>
              {renderFilterSidebarContent()}
            </aside>

            {/* RIGHT RESULTS STREAM */}
            <div className="lg:col-span-9 space-y-6">
              {/* Top Sort & Mobile Filter Bar */}
              <div className="bg-white border border-stone-200/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen((prev) => !prev)}
                    aria-expanded={mobileFiltersOpen}
                    className="lg:hidden inline-flex items-center gap-1.5 border border-stone-300 bg-[#FAF9F6] px-3 py-1.5 text-xs font-bold text-[#0B1E38] cursor-pointer"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                    <span>
                      Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                    </span>
                  </button>
                  <p className="text-xs text-stone-600 tabular-nums">
                    {response
                      ? `Showing ${visibleResults.length} of ${response.totalMatches} matching ${
                          response.totalMatches === 1 ? 'record' : 'records'
                        }`
                      : ''}
                  </p>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-xs font-bold text-[#0E7490] hover:underline cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>

                {/* Sort Control (Relevance, Alphabetical, Recently Updated — zero fake popularity) */}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor="artopedia-search-sort"
                    className="text-xs font-semibold text-stone-500 whitespace-nowrap"
                  >
                    Sort by
                  </label>
                  <select
                    id="artopedia-search-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SearchSortMode)}
                    className="px-3 py-1.5 text-xs font-bold bg-[#FAF9F6] border border-stone-300 text-[#0B1E38] focus:outline-none focus:border-[#0B1E38] cursor-pointer"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="alphabetical">Alphabetical (A–Z)</option>
                    <option value="recently-updated">Recently Updated</option>
                  </select>
                </div>
              </div>

              {/* Mobile Collapsible Filter Panel */}
              {mobileFiltersOpen && (
                <div className="lg:hidden bg-white border border-stone-300 p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1E38]">
                      Filter Results
                    </span>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      aria-label="Close filters"
                      className="p-1 text-stone-500 hover:text-[#0B1E38] cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  {renderFilterSidebarContent()}
                </div>
              )}

              {/* Loading State */}
              {isLoading ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="bg-white border border-stone-200/90 p-10 flex items-center justify-center gap-3 text-sm text-stone-600"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-[#0E7490]" aria-hidden="true" />
                  <span>Exploring the Artopedia knowledge library...</span>
                </div>
              ) : response && response.totalMatches === 0 ? (
                /* Empty Results State with Exact Copy + Recovery Suggestions */
                <div className="bg-white border border-stone-200/90 p-8 sm:p-10 space-y-6">
                  <div className="max-w-xl">
                    <Compass className="h-8 w-8 text-[#0E7490]" aria-hidden="true" />
                    <h2 className="mt-3 text-xl font-bold text-[#0B1E38]">
                      No matching art knowledge found. Try another keyword or explore our art disciplines.
                    </h2>
                    <p className="mt-2 text-sm text-stone-600 leading-relaxed">
                      Artopedia searches only verified, publicly indexed records and never fabricates results. Try clearing active filters or exploring a verified term below.
                    </p>
                  </div>

                  {activeFilterCount > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="inline-flex items-center gap-2 bg-[#0B1E38] text-white onboarding-white-text px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#071A48] cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Clear All Filters</span>
                      </button>
                    </div>
                  )}

                  <div className="pt-4 border-t border-stone-200">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                      Suggested Verified Searches
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {SUGGESTED_SEARCH_TERMS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => onExecuteSearch(term, 'all')}
                          className="px-3.5 py-2 text-xs font-semibold border border-stone-300 bg-[#FAF9F6] text-[#0B1E38] hover:border-[#0B1E38] hover:bg-white transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Search Results Cards List */
                <div className="space-y-4">
                  {visibleResults.map(({ record, matchReason }) => (
                    <article
                      key={record.id}
                      className="group bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 transition-colors p-5 sm:p-6 flex flex-col sm:flex-row gap-5"
                    >
                      {/* Optional Relevant Artwork Thumbnail */}
                      {record.image && (
                        <div className="sm:w-36 sm:h-28 w-full h-40 shrink-0 overflow-hidden bg-[#ECE8E0] border border-stone-200">
                          <img
                            src={record.image}
                            alt={record.imageAlt || record.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="block h-full w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex-1 min-w-0 flex flex-col">
                        {/* Metadata Header */}
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                          <span className="font-bold uppercase tracking-[0.14em] text-[#0E7490]">
                            {SEARCH_CONTENT_TYPE_LABELS[record.contentType]}
                          </span>
                          <span className="text-stone-300" aria-hidden="true">·</span>
                          <span className="font-mono text-stone-500">{record.id}</span>
                          {trimmedQuery && (
                            <>
                              <span className="text-stone-300" aria-hidden="true">·</span>
                              <span className="text-[#9A5B32] font-semibold">{matchReason}</span>
                            </>
                          )}
                        </div>

                        {/* Title */}
                        <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                          <button
                            type="button"
                            onClick={() => onSelectRecord(record)}
                            className="text-left cursor-pointer focus:outline-none focus-visible:underline"
                          >
                            {record.flag ? `${record.flag} ` : ''}
                            {record.title}
                          </button>
                        </h2>

                        {/* Short Description */}
                        <p className="mt-2 text-sm text-stone-600 leading-relaxed line-clamp-2">
                          {record.description}
                        </p>

                        {/* Structured Associations Row */}
                        <dl className="mt-3.5 pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-stone-600">
                          {record.volumeTitle && (
                            <div>
                              <dt className="inline text-stone-400">Volume: </dt>
                              <dd className="inline font-semibold text-[#0B1E38]">
                                {record.volumeTitle}
                              </dd>
                            </div>
                          )}
                          {record.disciplineTitle && (
                            <div>
                              <dt className="inline text-stone-400">Discipline: </dt>
                              <dd className="inline font-semibold text-[#0B1E38]">
                                {record.disciplineTitle}
                              </dd>
                            </div>
                          )}
                          {record.countryNames.length > 0 && (
                            <div>
                              <dt className="inline text-stone-400">Country: </dt>
                              <dd className="inline font-semibold text-[#0B1E38]">
                                {record.countryNames.slice(0, 3).join(', ')}
                              </dd>
                            </div>
                          )}
                          <div>
                            <dt className="inline text-stone-400">Status: </dt>
                            <dd className="inline font-medium text-stone-700">
                              {record.publicationStatus}
                            </dd>
                          </div>
                        </dl>

                        {/* Direct Link Footer */}
                        <div className="mt-3.5 flex items-center justify-between gap-3">
                          <span className="text-[11px] font-mono text-stone-400 truncate">
                            {record.canonicalUrl}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectRecord(record)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                          >
                            <span>Open Record</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {/* Progressive Loading / Pagination Control */}
                  {hasMoreResults && response && (
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-stone-200/90 px-5 py-4">
                      <p className="text-xs text-stone-600 tabular-nums">
                        Showing {visibleResults.length} of {response.totalMatches} matching records.
                      </p>
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                        className="inline-flex items-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] text-white onboarding-white-text px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                      >
                        <span>Load More Results</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ================================================================= */}
              {/* RELATED KNOWLEDGE SUGGESTIONS (VERIFIED RELATIONSHIPS ONLY)       */}
              {/* ================================================================= */}
              {response && response.relatedRecords.length > 0 && (
                <section
                  aria-labelledby="search-related-knowledge-heading"
                  className="bg-white border border-stone-200/90 p-6 space-y-4"
                >
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Verified Related Knowledge</span>
                  </div>
                  <h2
                    id="search-related-knowledge-heading"
                    className="text-xl font-bold text-[#0B1E38]"
                  >
                    Connected Volumes, Disciplines &amp; Traditions
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {response.relatedRecords.map((rel) => (
                      <button
                        key={rel.id}
                        type="button"
                        onClick={() => onSelectRecord(rel)}
                        className="flex flex-col text-left p-4 border border-stone-200 bg-[#FAF9F6] hover:bg-white hover:border-[#0B1E38]/40 transition-colors cursor-pointer"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0E7490]">
                          {SEARCH_CONTENT_TYPE_LABELS[rel.contentType]}
                        </span>
                        <p className="mt-1 text-sm font-bold text-[#0B1E38] line-clamp-1">
                          {rel.flag ? `${rel.flag} ` : ''}
                          {rel.title}
                        </p>
                        <p className="mt-1 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                          {rel.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              {/* ================================================================= */}
              {/* ADVANCED DISCOVERY PATHWAYS (SHOWN ON EMPTY QUERY OR ZERO HITS)   */}
              {/* ================================================================= */}
              {(!trimmedQuery || (response && response.totalMatches === 0)) && (
                <div className="pt-4">
                  <ArtopediaDiscoveryHub
                    compact
                    onBrowseByDiscipline={onBrowseByDiscipline}
                    onBrowseByCountry={onBrowseByCountry}
                    onBrowseByCategory={(cat) => onExecuteSearch('', cat)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
