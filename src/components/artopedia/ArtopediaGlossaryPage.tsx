import React, { useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Home, Search } from 'lucide-react';
import {
  ALL_DISCIPLINE_RECORDS,
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  type ArtopediaAcademicArticle,
  type DisciplineRecord,
} from '../../data/artopediaData';

export interface GlossaryResolvedEntry {
  id: string;
  term: string;
  originOrScript?: string;
  definition: string;
  sourceLabel: string;
  target:
    | { kind: 'article'; articleSlug: string }
    | { kind: 'discipline'; volumeSlug: string; disciplineSlug: string };
}

interface ArtopediaGlossaryPageProps {
  publishedArticles: ArtopediaAcademicArticle[];
  onSelectArticle: (articleSlug: string) => void;
  onSelectDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const VOLUME_BY_ID = new Map(ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v]));

export const buildPublishedGlossaryEntries = (
  publishedArticles: ArtopediaAcademicArticle[]
): GlossaryResolvedEntry[] => {
  const entries: GlossaryResolvedEntry[] = [];
  const seen = new Set<string>();

  // 1. Extract verified glossary blocks from strictly published academic articles
  for (const art of publishedArticles) {
    if (art.editorialStatus !== 'published') continue;
    for (const sec of art.sections) {
      for (const blk of sec.blocks) {
        if (blk.type === 'glossary-list') {
          for (const g of blk.entries) {
            const key = g.term.trim().toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            entries.push({
              id: `gl-${art.id}-${key.replace(/[^a-z0-9]+/g, '-')}`,
              term: g.term,
              originOrScript: g.originOrScript,
              definition: g.definition,
              sourceLabel: art.title,
              target: { kind: 'article', articleSlug: art.slug },
            });
          }
        }
      }
    }
  }

  // 2. Include verified canonical classification terms & historical/vernacular equivalents
  for (const disc of ALL_DISCIPLINE_RECORDS as DisciplineRecord[]) {
    if (disc.alternativeNames.length === 0) continue;
    const vol = VOLUME_BY_ID.get(disc.primaryVolumeId);
    for (const alt of disc.alternativeNames) {
      const key = alt.term.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      entries.push({
        id: `gl-disc-${disc.id}-${key.replace(/[^a-z0-9]+/g, '-')}`,
        term: alt.term,
        originOrScript: alt.language
          ? `${alt.kind.replace('-', ' ')} · ${alt.language}`
          : alt.kind.replace('-', ' '),
        definition: `${disc.title} (${disc.code}) — ${disc.introduction}`,
        sourceLabel: vol ? `${vol.title} · ${disc.title}` : disc.title,
        target: {
          kind: 'discipline',
          volumeSlug: disc.primaryVolumeSlug,
          disciplineSlug: disc.slug,
        },
      });
    }
  }

  return entries.sort((a, b) => a.term.localeCompare(b.term));
};

export const ArtopediaGlossaryPage: React.FC<ArtopediaGlossaryPageProps> = ({
  publishedArticles,
  onSelectArticle,
  onSelectDiscipline,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const [query, setQuery] = useState('');
  const [letterFilter, setLetterFilter] = useState<string>('ALL');

  const allEntries = useMemo(
    () => buildPublishedGlossaryEntries(publishedArticles),
    [publishedArticles]
  );

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const e of allEntries) {
      const first = e.term.trim().charAt(0).toUpperCase();
      if (/^[A-Z]$/.test(first)) set.add(first);
    }
    return Array.from(set).sort();
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((e) => {
      if (letterFilter !== 'ALL') {
        const first = e.term.trim().charAt(0).toUpperCase();
        if (first !== letterFilter) return false;
      }
      if (!q) return true;
      return `${e.term} ${e.originOrScript || ''} ${e.definition} ${e.sourceLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [allEntries, letterFilter, query]);

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38] min-h-screen">
      {/* Breadcrumb Bar */}
      <div className="w-full border-b border-stone-200/90 bg-[#F2EFE8]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-stone-600"
          >
            <button
              type="button"
              onClick={onNavigateSiteHome}
              className="inline-flex items-center gap-1 hover:text-[#0B1E38] transition-colors cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <a
              href={ARTOPEDIA_BASE_PATH}
              onClick={(e) => {
                e.preventDefault();
                onNavigateArtopediaHome();
              }}
              className="hover:text-[#0B1E38] transition-colors"
            >
              Artopedia
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
            <span className="font-semibold text-[#0B1E38]">Glossary & Terminology</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-8">
        <header className="max-w-3xl border-b border-stone-200 pb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Authoritative Reference Vocabulary</span>
          </div>
          <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-3xl sm:text-5xl text-[#0B1E38] tracking-tight">
            Glossary of Global Art Terms & Traditions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
            Canonical terminology, historical designations, and linguistic equivalents linked to Artopedia&apos;s published academic articles and classification records.
          </p>
        </header>

        {/* Search & A-Z Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <Search
              className="h-4 w-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter glossary terms, scripts, or art traditions…"
              className="w-full border border-stone-300 bg-white pl-10 pr-4 py-2.5 text-sm text-[#0B1E38] focus:outline-none focus:border-[#0B1E38]"
            />
          </div>
          <div className="text-xs font-mono tabular-nums text-stone-500">
            Showing {filteredEntries.length} of {allEntries.length} indexed terms
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter glossary terms alphabetically"
          className="flex flex-wrap gap-1.5 border-b border-stone-200 pb-4"
        >
          <button
            type="button"
            onClick={() => setLetterFilter('ALL')}
            className={`px-2.5 py-1 text-xs font-bold border transition-colors cursor-pointer ${
              letterFilter === 'ALL'
                ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]'
            }`}
          >
            All
          </button>
          {availableLetters.map((letter) => (
            <button
              key={letter}
              type="button"
              onClick={() => setLetterFilter(letter)}
              className={`px-2.5 py-1 text-xs font-bold border font-mono transition-colors cursor-pointer ${
                letterFilter === letter
                  ? 'border-[#0B1E38] bg-[#0B1E38] text-white onboarding-white-text'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-[#0B1E38]'
              }`}
            >
              {letter}
            </button>
          ))}
        </div>

        {/* Terms Grid */}
        {filteredEntries.length === 0 ? (
          <div className="border border-stone-200 bg-white p-10 text-center text-sm text-stone-600">
            No glossary entries match your current filter. Clear search or switch letters to view all indexed terminology.
          </div>
        ) : (
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="border border-stone-200 bg-white p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <dt className="text-base font-bold text-[#0B1E38]">{entry.term}</dt>
                    {entry.originOrScript && (
                      <span className="text-xs font-medium text-[#9A5B32]">
                        {entry.originOrScript}
                      </span>
                    )}
                  </div>
                  <dd className="mt-2 text-sm text-stone-700 leading-relaxed">
                    {entry.definition}
                  </dd>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-stone-500 truncate">Source: {entry.sourceLabel}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (entry.target.kind === 'article') {
                        onSelectArticle(entry.target.articleSlug);
                      } else {
                        onSelectDiscipline(entry.target.volumeSlug, entry.target.disciplineSlug);
                      }
                    }}
                    className="font-semibold text-[#0E7490] hover:text-[#0B1E38] whitespace-nowrap cursor-pointer"
                  >
                    Open Reference →
                  </button>
                </div>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
};
