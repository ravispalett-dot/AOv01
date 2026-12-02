import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Loader2,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ArtopediaSearchRecord,
  SEARCH_CONTENT_TYPE_LABELS,
  SUGGESTED_SEARCH_TERMS,
  ScoredSearchResult,
  clearRecentSearches,
  getArtopediaAutocompleteSuggestions,
  loadRecentSearches,
  removeRecentSearch,
  saveRecentSearch,
} from '../../data/artopediaSearchIndex';

interface ArtopediaSearchBarProps {
  initialQuery?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  autoFocus?: boolean;
  compact?: boolean;
  onSubmitSearch: (query: string) => void;
  onSelectRecord: (record: ArtopediaSearchRecord) => void;
}

type DropdownSelectableItem =
  | { kind: 'record'; item: ScoredSearchResult }
  | { kind: 'view-all'; query: string }
  | { kind: 'recent'; term: string }
  | { kind: 'suggested'; term: string };

export const ArtopediaSearchBar: React.FC<ArtopediaSearchBarProps> = ({
  initialQuery = '',
  inputRef,
  autoFocus = false,
  compact = false,
  onSubmitSearch,
  onSelectRecord,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());

  const containerRef = useRef<HTMLDivElement | null>(null);
  const internalInputRef = useRef<HTMLInputElement | null>(null);
  const resolvedInputRef = inputRef || internalInputRef;

  const listboxId = useId();
  const inputId = useId();

  // Sync external initialQuery updates (e.g., browser back/forward or URL change)
  useEffect(() => {
    setQuery(initialQuery);
    setDebouncedQuery(initialQuery);
  }, [initialQuery]);

  // Debounce live search-as-you-type requests (150ms)
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDebouncedQuery('');
      setIsSearching(false);
      return;
    }
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
      setIsSearching(false);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { suggestions, searchError } = useMemo<{
    suggestions: ScoredSearchResult[];
    searchError: string | null;
  }>(() => {
    if (!debouncedQuery) return { suggestions: [], searchError: null };
    try {
      return {
        suggestions: getArtopediaAutocompleteSuggestions(debouncedQuery, 7),
        searchError: null,
      };
    } catch {
      return {
        suggestions: [],
        searchError: 'Search is temporarily unavailable. Please try again.',
      };
    }
  }, [debouncedQuery]);

  // Flatten selectable items for accessible ArrowUp / ArrowDown / Enter keyboard navigation
  const selectableItems = useMemo<DropdownSelectableItem[]>(() => {
    const trimmed = query.trim();
    if (trimmed) {
      const items: DropdownSelectableItem[] = suggestions.map((item) => ({
        kind: 'record',
        item,
      }));
      items.push({ kind: 'view-all', query: trimmed });
      return items;
    }
    const items: DropdownSelectableItem[] = [];
    for (const term of recentSearches) {
      items.push({ kind: 'recent', term });
    }
    for (const term of SUGGESTED_SEARCH_TERMS.slice(0, 6)) {
      items.push({ kind: 'suggested', term });
    }
    return items;
  }, [query, suggestions, recentSearches]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, isOpen]);

  const executeFullSearch = (rawTerm: string) => {
    const clean = rawTerm.trim();
    if (clean) {
      setRecentSearches(saveRecentSearch(clean));
    }
    setIsOpen(false);
    setActiveIndex(-1);
    onSubmitSearch(clean);
  };

  const handleSelectDropdownItem = (choice: DropdownSelectableItem) => {
    if (choice.kind === 'record') {
      const current = query.trim();
      if (current) {
        setRecentSearches(saveRecentSearch(current));
      }
      setIsOpen(false);
      setActiveIndex(-1);
      onSelectRecord(choice.item.record);
      return;
    }
    if (choice.kind === 'view-all') {
      executeFullSearch(choice.query);
      return;
    }
    setQuery(choice.term);
    setDebouncedQuery(choice.term);
    executeFullSearch(choice.term);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      if (isOpen) {
        setIsOpen(false);
        setActiveIndex(-1);
      } else if (query) {
        setQuery('');
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(0);
      } else if (selectableItems.length > 0) {
        setActiveIndex((prev) => (prev + 1) % selectableItems.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setActiveIndex(Math.max(0, selectableItems.length - 1));
      } else if (selectableItems.length > 0) {
        setActiveIndex((prev) =>
          prev <= 0 ? selectableItems.length - 1 : prev - 1
        );
      }
      return;
    }

    if (e.key === 'Enter') {
      if (isOpen && activeIndex >= 0 && selectableItems[activeIndex]) {
        e.preventDefault();
        handleSelectDropdownItem(selectableItems[activeIndex]);
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeFullSearch(query);
  };

  const handleClearInput = () => {
    setQuery('');
    setDebouncedQuery('');
    setActiveIndex(-1);
    setIsOpen(true);
    resolvedInputRef.current?.focus();
  };

  const handleRemoveRecent = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    setRecentSearches(removeRecentSearch(term));
  };

  const handleClearAllRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const hasTypedQuery = query.trim().length > 0;

  return (
    <div ref={containerRef} className="w-full relative">
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="Global Artopedia Search"
        className="flex items-stretch bg-white border border-[#0B1E38]/30 focus-within:border-[#0B1E38] focus-within:ring-2 focus-within:ring-[#0E7490]/25 transition-all"
      >
        <label htmlFor={inputId} className="sr-only">
          Search art forms, disciplines, techniques, artists, countries and more
        </label>
        <div className="flex items-center pl-3.5 sm:pl-4 pr-2 text-stone-400">
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#0E7490] shrink-0" aria-hidden="true" />
          ) : (
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
        </div>
        <input
          ref={resolvedInputRef}
          id={inputId}
          type="text"
          role="combobox"
          autoFocus={autoFocus}
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={
            isOpen && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
          }
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search art forms, disciplines, techniques, artists, countries and more..."
          className={`w-full pr-2 bg-transparent text-[#0B1E38] placeholder:text-stone-400 focus:outline-none ${
            compact ? 'py-2.5 text-sm' : 'py-3.5 text-sm sm:text-[15px]'
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={handleClearInput}
            aria-label="Clear search query"
            className="px-2.5 text-stone-400 hover:text-[#0B1E38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className="bg-[#0B1E38] hover:bg-[#071A48] px-4 sm:px-6 text-xs font-bold uppercase tracking-[0.15em] text-white onboarding-white-text focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E7490] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Search
        </button>
      </form>

      {/* Autocomplete / Recent / Suggested Dropdown Panel */}
      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Artopedia search suggestions"
          className="absolute left-0 right-0 top-full mt-1.5 z-40 bg-white border border-stone-300 shadow-2xl shadow-stone-900/15 max-h-[420px] overflow-y-auto"
        >
          {searchError ? (
            <div className="px-4 py-5 text-sm text-stone-700">
              {searchError}
            </div>
          ) : hasTypedQuery ? (
            isSearching ? (
              <div className="px-4 py-5 flex items-center gap-2.5 text-sm text-stone-600">
                <Loader2 className="h-4 w-4 animate-spin text-[#0E7490] shrink-0" aria-hidden="true" />
                <span>Exploring the Artopedia knowledge library...</span>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {suggestions.length > 0 ? (
                  suggestions.map((entry, idx) => {
                    const isActive = activeIndex === idx;
                    const rec = entry.record;
                    return (
                      <button
                        key={rec.id}
                        id={`${listboxId}-opt-${idx}`}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => handleSelectDropdownItem({ kind: 'record', item: entry })}
                        className={`w-full px-4 py-3 text-left transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                          isActive ? 'bg-[#F2EFE8]' : 'hover:bg-[#FAF9F6]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                            <span className="font-bold uppercase tracking-[0.13em] text-[#0E7490]">
                              {SEARCH_CONTENT_TYPE_LABELS[rec.contentType]}
                            </span>
                            {rec.volumeTitle && rec.contentType !== 'encyclopedia-volumes' && (
                              <>
                                <span className="text-stone-300" aria-hidden="true">·</span>
                                <span className="text-stone-500 truncate">{rec.volumeTitle}</span>
                              </>
                            )}
                            <span className="text-stone-300" aria-hidden="true">·</span>
                            <span className="text-[#9A5B32] font-medium">{entry.matchReason}</span>
                          </div>
                          <p className="mt-0.5 text-sm font-bold text-[#0B1E38] truncate">
                            {rec.flag ? `${rec.flag} ` : ''}
                            {rec.title}
                          </p>
                          <p className="mt-0.5 text-xs text-stone-500 line-clamp-1">
                            {rec.description}
                          </p>
                        </div>
                        <ArrowRight
                          className="h-4 w-4 text-stone-400 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })
                ) : (
                  <div className="px-4 py-4 text-sm text-stone-600">
                    No matching art knowledge found. Try another keyword or explore our art disciplines.
                  </div>
                )}

                {/* View All Full Search Results Action */}
                <button
                  id={`${listboxId}-opt-${suggestions.length}`}
                  role="option"
                  aria-selected={activeIndex === suggestions.length}
                  type="button"
                  onMouseEnter={() => setActiveIndex(suggestions.length)}
                  onClick={() => executeFullSearch(query)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                    activeIndex === suggestions.length
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'bg-[#FAF9F6] text-[#0B1E38] hover:bg-[#0B1E38] hover:text-white'
                  }`}
                >
                  <span className="truncate">
                    View full search results &amp; filters for &ldquo;{query.trim()}&rdquo;
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )
          ) : (
            /* Empty Input State: Recent Searches + Suggested Terms */
            <div className="divide-y divide-stone-200/80">
              {recentSearches.length > 0 && (
                <div className="p-3.5">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-stone-500">
                      <Clock className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                      <span>Recent Searches</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleClearAllRecent}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500 hover:text-[#0B1E38] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  </div>
                  <div className="divide-y divide-stone-100">
                    {recentSearches.map((term, idx) => {
                      const isActive = activeIndex === idx;
                      return (
                        <div
                          key={term}
                          id={`${listboxId}-opt-${idx}`}
                          role="option"
                          aria-selected={isActive}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelectDropdownItem({ kind: 'recent', term })}
                          className={`flex items-center justify-between gap-2 px-2.5 py-2 text-sm cursor-pointer transition-colors ${
                            isActive ? 'bg-[#F2EFE8] text-[#0B1E38]' : 'text-stone-700 hover:bg-[#FAF9F6]'
                          }`}
                        >
                          <span className="font-medium truncate">{term}</span>
                          <button
                            type="button"
                            onClick={(e) => handleRemoveRecent(e, term)}
                            aria-label={`Remove ${term} from recent searches`}
                            className="p-1 text-stone-400 hover:text-[#0B1E38] cursor-pointer shrink-0"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-stone-500 pb-2.5">
                  <Compass className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                  <span>Suggested Search Terms</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {SUGGESTED_SEARCH_TERMS.slice(0, 6).map((term, sIdx) => {
                    const optionIdx = recentSearches.length + sIdx;
                    const isActive = activeIndex === optionIdx;
                    return (
                      <button
                        key={term}
                        id={`${listboxId}-opt-${optionIdx}`}
                        role="option"
                        aria-selected={isActive}
                        type="button"
                        onMouseEnter={() => setActiveIndex(optionIdx)}
                        onClick={() => handleSelectDropdownItem({ kind: 'suggested', term })}
                        className={`px-3 py-2 text-left text-xs font-semibold border transition-colors cursor-pointer truncate ${
                          isActive
                            ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                            : 'border-stone-200 bg-[#FAF9F6] text-[#0B1E38] hover:border-[#0B1E38]/50 hover:bg-white'
                        }`}
                      >
                        {term}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
