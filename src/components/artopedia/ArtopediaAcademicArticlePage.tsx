import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Flag,
  Globe2,
  Home,
  List,
  Quote,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from '../../data/artopediaVolumesConfig';
import {
  getArtopediaDisciplinePath,
  getDisciplineById,
  getRelatedDisciplines,
} from '../../data/artopediaClassification';
import {
  ARTICLE_TYPE_LABELS,
  AcademicEditorialStatus,
  ArticleContentBlock,
  ArticleSectionConfig,
  ArtopediaAcademicArticle,
  BIBLIOGRAPHY_CATEGORY_LABELS,
  BibliographyEntry,
  CitationStyle,
  EDITORIAL_STATUS_LIST,
  EDITORIAL_STATUS_MAP,
  InlineCitationFormat,
  STANDARD_SECTION_MAP,
  auditArticleCitations,
  formatBibliographyCitation,
  formatInlineCitation,
  getAcademicArticleBySlug,
  getAdjacentAcademicArticles,
  getArtopediaArticlePath,
} from '../../data/artopediaArticleSystem';
import {
  ArtopediaSearchRecord,
  SEARCH_CONTENT_TYPE_LABELS,
  getRelatedKnowledgeForArticle,
} from '../../data/artopediaSearchIndex';
import { KnowledgeNodeRecord } from '../../data/artopediaRelationships';
import { ArtopediaRelatedKnowledge } from './ArtopediaRelatedKnowledge';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';

interface ArtopediaAcademicArticlePageProps {
  article: ArtopediaAcademicArticle;
  onSelectVolume: (volumeSlug: string) => void;
  onSelectDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  onSelectArticle: (articleSlug: string) => void;
  onSelectSearchRecord?: (record: ArtopediaSearchRecord) => void;
  onNavigateKnowledgeNode?: (node: KnowledgeNodeRecord) => void;
  onSearchKeyword?: (keyword: string) => void;
  onOpenRelationshipManager?: () => void;
  onExploreCountriesDirectory?: () => void;
  onExploreGlobalSearch?: () => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
  onEditorialStatusPreviewChange?: (status: AcademicEditorialStatus) => void;
}

const VOLUME_BY_ID = new Map<string, ArtopediaVolumeConfig>(
  ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v])
);

const GalleryFigure: React.FC<{
  src: string;
  alt: string;
  figureNumber: string;
  caption: string;
  attribution: string;
}> = ({ src, alt, figureNumber, caption, attribution }) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="border border-stone-200 bg-[#FAF9F6] overflow-hidden flex flex-col">
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#ECE8E0]">
        {!failed && src ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setFailed(true)}
            className="block h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-500 p-6">
            <BookOpen className="h-7 w-7 text-[#0E7490]" aria-hidden="true" />
            <span className="text-xs font-mono uppercase">{figureNumber}</span>
          </div>
        )}
      </div>
      <figcaption className="p-4 text-xs leading-relaxed space-y-1">
        <p className="text-stone-700">
          <strong className="font-mono text-[#0B1E38] mr-1.5">{figureNumber}.</strong>
          {caption}
        </p>
        <p className="text-[11px] text-stone-500">Attribution: {attribution}</p>
      </figcaption>
    </figure>
  );
};

/**
 * Single reusable Standard Academic Encyclopedia Article Template for all Artopedia disciplines.
 * Supports configurable 16-section layouts, APA 7th/Chicago citations, inline footnotes,
 * reading progress indicator, auto-generated TOC, editorial controls, and error reporting.
 */
export const ArtopediaAcademicArticlePage: React.FC<
  ArtopediaAcademicArticlePageProps
> = ({
  article,
  onSelectVolume,
  onSelectDiscipline,
  onSelectArticle,
  onSelectSearchRecord,
  onNavigateKnowledgeNode,
  onSearchKeyword,
  onOpenRelationshipManager,
  onExploreCountriesDirectory,
  onExploreGlobalSearch,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
  onEditorialStatusPreviewChange,
}) => {
  const relatedKnowledge = useMemo(
    () => getRelatedKnowledgeForArticle(article, 6),
    [article]
  );
  const [sectionsState, setSectionsState] = useState<ArticleSectionConfig[]>(article.sections);
  const [editorialStatus, setEditorialStatus] = useState<AcademicEditorialStatus>(
    article.editorialStatus
  );
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('apa-7');
  const [inlineFormat, setInlineFormat] = useState<InlineCitationFormat>('numbered');
  const [showEditorialPanel, setShowEditorialPanel] = useState(false);
  const [isTocCollapsed, setIsTocCollapsed] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeSectionKey, setActiveSectionKey] = useState<string>('abstract');
  const [highlightedRefId, setHighlightedRefId] = useState<string | null>(null);

  // Report an Error Modal State
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorCategory, setErrorCategory] = useState('Citation / Source Issue');
  const [errorSection, setErrorSection] = useState('General Article');
  const [errorDetails, setErrorDetails] = useState('');
  const [errorSubmitted, setErrorSubmitted] = useState(false);

  // Reset local editor preview state when navigating between articles
  useEffect(() => {
    setSectionsState(article.sections);
    setEditorialStatus(article.editorialStatus);
    setHighlightedRefId(null);
    setShowEditorialPanel(false);
    setActiveSectionKey('abstract');
  }, [article]);

  // Propagate editorial status preview change so parent can update <meta name="robots">
  useEffect(() => {
    onEditorialStatusPreviewChange?.(editorialStatus);
  }, [editorialStatus, onEditorialStatusPreviewChange]);

  const enabledSections = useMemo(
    () =>
      [...sectionsState]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [sectionsState]
  );

  // Track smooth reading progress & active section anchor on scroll
  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
        setReadingProgress(pct);
      }

      const sectionEls = enabledSections
        .map((sec) => ({
          key: sec.key,
          el: document.getElementById(`article-sec-${sec.key}`),
        }))
        .filter((x): x is { key: ArticleSectionConfig['key']; el: HTMLElement } =>
          Boolean(x.el)
        );

      let current = enabledSections[0]?.key || 'abstract';
      for (const item of sectionEls) {
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= 140) {
          current = item.key;
        }
      }
      setActiveSectionKey(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [enabledSections]);

  const parentVolume = VOLUME_BY_ID.get(article.volumeId) || ARTOPEDIA_VOLUMES_CONFIG[0];
  const parentDiscipline = getDisciplineById(article.parentDisciplineId);
  const subDiscipline = getDisciplineById(article.subDisciplineId);
  const associatedArtForms = article.associatedArtFormIds
    .map((id) => getDisciplineById(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const relatedDisciplines = parentDiscipline
    ? getRelatedDisciplines(parentDiscipline)
    : [];
  const relatedArticles = article.relatedArticleSlugs
    .map((slug) => getAcademicArticleBySlug(slug))
    .filter((a): a is ArtopediaAcademicArticle => Boolean(a));
  const { prev: prevArticle, next: nextArticle } = getAdjacentAcademicArticles(article.slug);

  const bibliographyById = useMemo(
    () => new Map<string, BibliographyEntry>(article.bibliography.map((b) => [b.id, b])),
    [article.bibliography]
  );
  const footnoteById = useMemo(
    () => new Map(article.footnotes.map((f) => [f.id, f])),
    [article.footnotes]
  );
  const citationAudit = useMemo(
    () => auditArticleCitations(article.bibliography),
    [article.bibliography]
  );
  const incompleteCitationCount = citationAudit.filter(
    (a) => a.status !== 'complete'
  ).length;

  const statusMeta = EDITORIAL_STATUS_MAP[editorialStatus];

  // Extract glossary entries for the right supporting panel ("Important Terminology")
  const glossaryHighlights = useMemo(() => {
    const glossSec = sectionsState.find((s) => s.key === 'glossary');
    if (!glossSec) return [];
    const list: { term: string; definition: string }[] = [];
    for (const blk of glossSec.blocks) {
      if (blk.type === 'glossary-list') {
        for (const e of blk.entries) {
          list.push({ term: e.term, definition: e.definition });
        }
      }
    }
    return list.slice(0, 5);
  }, [sectionsState]);

  const scrollToSection = (sectionKey: string) => {
    const el = document.getElementById(`article-sec-${sectionKey}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileTocOpen(false);
  };

  const scrollToReference = (refId: string) => {
    setHighlightedRefId(refId);
    const el = document.getElementById(`bib-${refId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      scrollToSection('references-bibliography');
    }
  };

  const scrollToFootnote = (fnId: string) => {
    const el = document.getElementById(`footnote-${fnId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Editorial section customization handlers (Enable / Disable / Reorder / Reset)
  const toggleSectionEnabled = (key: ArticleSectionConfig['key']) => {
    setSectionsState((prev) =>
      prev.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const moveSectionOrder = (key: ArticleSectionConfig['key'], direction: -1 | 1) => {
    setSectionsState((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((s) => s.key === key);
      const targetIdx = idx + direction;
      if (idx === -1 || targetIdx < 0 || targetIdx >= sorted.length) return prev;
      const copy = [...sorted];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy.map((sec, i) => ({ ...sec, order: i + 1 }));
    });
  };

  const resetEditorialConfig = () => {
    setSectionsState(article.sections);
    setEditorialStatus(article.editorialStatus);
  };

  const renderContentBlock = (block: ArticleContentBlock, index: number) => {
    switch (block.type) {
      case 'subheading':
        return block.level === 3 ? (
          <h3
            key={index}
            className="mt-6 mb-2.5 text-lg sm:text-xl font-bold text-[#0B1E38] tracking-tight"
          >
            {block.text}
          </h3>
        ) : (
          <h4
            key={index}
            className="mt-5 mb-2 text-base font-bold text-[#0B1E38]"
          >
            {block.text}
          </h4>
        );

      case 'paragraph':
        return (
          <p
            key={index}
            className="text-[15px] sm:text-base text-stone-700 leading-[1.82]"
          >
            {block.text}
            {block.citationIds &&
              block.citationIds.map((cid) => {
                const entry = bibliographyById.get(cid);
                if (!entry) return null;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => scrollToReference(cid)}
                    title={`View reference #${entry.refNumber}: ${entry.title}`}
                    className="ml-1 inline font-mono text-xs font-semibold text-[#0E7490] hover:underline cursor-pointer"
                  >
                    {formatInlineCitation(entry, inlineFormat)}
                  </button>
                );
              })}
            {block.footnoteIds &&
              block.footnoteIds.map((fid) => {
                const fn = footnoteById.get(fid);
                if (!fn) return null;
                return (
                  <sup key={fid} className="ml-0.5">
                    <button
                      type="button"
                      onClick={() => scrollToFootnote(fid)}
                      title={`Jump to endnote ${fn.number}`}
                      className="font-mono text-[11px] font-bold text-[#9A5B32] hover:underline cursor-pointer"
                    >
                      [{fn.number}]
                    </button>
                  </sup>
                );
              })}
          </p>
        );

      case 'bullet-list':
        return (
          <div key={index} className="space-y-2">
            {block.heading && (
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                {block.heading}
              </p>
            )}
            <ul className="space-y-2 pl-5 list-disc text-[15px] text-stone-700 leading-relaxed marker:text-[#0E7490]">
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        );

      case 'blockquote': {
        const citedEntry = block.citationId
          ? bibliographyById.get(block.citationId)
          : null;
        return (
          <figure
            key={index}
            className="my-5 border-l-2 border-[#0E7490] bg-[#FAF9F6] px-5 py-4 sm:px-6 sm:py-5"
          >
            <div className="flex items-start gap-3">
              <Quote
                className="h-4 w-4 text-[#0E7490] shrink-0 mt-1"
                aria-hidden="true"
              />
              <blockquote className="text-sm sm:text-[15px] italic text-[#0B1E38] leading-relaxed">
                {block.quote}
              </blockquote>
            </div>
            <figcaption className="mt-2.5 pl-7 flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <span>— {block.sourceLabel}</span>
              {citedEntry && (
                <button
                  type="button"
                  onClick={() => scrollToReference(citedEntry.id)}
                  className="font-mono font-semibold text-[#0E7490] hover:underline cursor-pointer"
                >
                  {formatInlineCitation(citedEntry, inlineFormat)}
                </button>
              )}
            </figcaption>
          </figure>
        );
      }

      case 'table':
        return (
          <figure key={index} className="my-5 overflow-x-auto border border-stone-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-[#FAF9F6] border-b border-stone-200">
                <tr>
                  {block.headers.map((header) => (
                    <th
                      key={header}
                      className="px-4 py-3 font-bold uppercase tracking-[0.12em] text-[11px] text-[#0B1E38] whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {block.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-[#FAF9F6]/70">
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 text-stone-700 leading-snug ${
                          cIdx === 0 ? 'font-semibold text-[#0B1E38]' : ''
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <figcaption className="px-4 py-2.5 bg-[#FAF9F6] border-t border-stone-200 text-xs text-stone-500">
              {block.caption}
            </figcaption>
          </figure>
        );

      case 'diagram':
        return (
          <figure
            key={index}
            className="my-5 border border-stone-200 bg-[#FAF9F6] p-5"
          >
            <div
              className={
                block.diagramType === 'process'
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
                  : 'space-y-2'
              }
            >
              {block.nodes.map((node, idx) => (
                <div
                  key={`${node.step}-${node.title}`}
                  className="border border-stone-200 bg-white px-4 py-3 flex items-start gap-3"
                  style={
                    block.diagramType === 'hierarchy'
                      ? { marginLeft: `${Math.min(idx, 5) * 14}px` }
                      : undefined
                  }
                >
                  <span className="font-mono text-xs font-bold text-[#0E7490] shrink-0 pt-0.5">
                    {node.step}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B1E38] leading-snug">
                      {node.title}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">{node.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <figcaption className="mt-3 pt-2.5 border-t border-stone-200 text-xs text-stone-500">
              {block.caption}
            </figcaption>
          </figure>
        );

      case 'gallery':
        return (
          <div key={index} className="my-5 space-y-3">
            <div
              className={`grid grid-cols-1 ${
                block.images.length > 1 ? 'md:grid-cols-2' : ''
              } gap-4`}
            >
              {block.images.map((img) => (
                <GalleryFigure
                  key={img.id}
                  src={img.src}
                  alt={img.alt}
                  figureNumber={img.figureNumber}
                  caption={img.caption}
                  attribution={img.attribution}
                />
              ))}
            </div>
            <p className="text-xs text-stone-500">{block.caption}</p>
          </div>
        );

      case 'glossary-list':
        return (
          <dl
            key={index}
            className="divide-y divide-stone-200 border-t border-b border-stone-200"
          >
            {block.entries.map((entry) => (
              <div key={entry.term} className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <dt className="sm:col-span-4">
                  <span className="font-bold text-sm text-[#0B1E38] block">
                    {entry.term}
                  </span>
                  {entry.originOrScript && (
                    <span className="text-[11px] text-[#0E7490] font-medium">
                      {entry.originOrScript}
                    </span>
                  )}
                </dt>
                <dd className="sm:col-span-8 text-sm text-stone-700 leading-relaxed">
                  {entry.definition}
                </dd>
              </div>
            ))}
          </dl>
        );

      case 'editorial-placeholder':
        return (
          <div
            key={index}
            className="border border-dashed border-stone-300 bg-[#FAF9F6] p-5 space-y-2.5"
          >
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A5B32]">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{block.heading}</span>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">{block.guidance}</p>
            {block.plannedTopics.length > 0 && (
              <ul className="pt-1 pl-4 list-disc text-xs text-stone-500 space-y-1 marker:text-stone-400">
                {block.plannedTopics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            )}
          </div>
        );
    }
  };

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38]">
      {/* Fixed Reading Progress Indicator */}
      <div
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuenow={readingProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="fixed top-0 left-0 right-0 z-40 h-1 bg-stone-200/70 pointer-events-none"
      >
        <div
          className="h-full bg-[#0E7490] transition-[width] duration-150 ease-out"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      {/* ================================================================= */}
      {/* BREADCRUMB & EDITORIAL STATUS BAR                                 */}
      {/* ================================================================= */}
      <div className="border-b border-stone-200/90 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 min-w-0 text-stone-500"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSiteHome();
              }}
              className="inline-flex items-center gap-1 font-medium text-stone-600 hover:text-[#0B1E38] shrink-0"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <a
              href={ARTOPEDIA_BASE_PATH}
              onClick={(e) => {
                e.preventDefault();
                onNavigateArtopediaHome();
              }}
              className="font-semibold text-[#0B1E38] hover:text-[#0E7490] shrink-0"
            >
              Artopedia
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <a
              href={parentVolume.routePath}
              onClick={(e) => {
                e.preventDefault();
                onSelectVolume(parentVolume.slug);
              }}
              className="font-semibold text-[#0B1E38] hover:text-[#0E7490] shrink-0"
            >
              {parentVolume.title}
            </a>
            {parentDiscipline && (
              <>
                <ChevronRight
                  className="h-3.5 w-3.5 text-stone-300 shrink-0"
                  aria-hidden="true"
                />
                <a
                  href={getArtopediaDisciplinePath(
                    parentVolume.slug,
                    parentDiscipline.slug
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectDiscipline(parentVolume.slug, parentDiscipline.slug);
                  }}
                  className="font-medium text-stone-600 hover:text-[#0E7490] shrink-0"
                >
                  {parentDiscipline.title}
                </a>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <span aria-current="page" className="truncate font-semibold text-[#0E7490]">
              {article.title}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => setShowEditorialPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-[#FAF9F6] hover:border-[#0B1E38] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.13em] text-[#0B1E38] transition-colors cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
            <span>
              {showEditorialPanel ? 'Hide Editorial Controls' : 'Configure Sections & Status'}
            </span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SAMPLE PREVIEW & EDITORIAL PUBLICATION GATE NOTICE                */}
      {/* ================================================================= */}
      <div className="border-b border-stone-200 bg-[#FAF6EE]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 max-w-4xl">
            <AlertTriangle
              className="h-4 w-4 text-[#9A5B32] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-stone-700 leading-relaxed">
              <strong className="text-[#9A5B32] uppercase tracking-[0.12em] mr-1.5">
                {article.isSamplePreview ? 'Sample Article Template Preview:' : 'Editorial Status:'}
              </strong>
              {article.previewNotice || statusMeta.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0 font-mono text-[11px]">
            <span className="font-bold text-[#0B1E38]">
              Status: {statusMeta.label}
            </span>
            <span className="text-stone-300" aria-hidden="true">|</span>
            <span
              className={
                statusMeta.searchIndexingAllowed
                  ? 'font-bold text-emerald-800'
                  : 'font-bold text-[#9A5B32]'
              }
            >
              SEO: {statusMeta.searchIndexingAllowed ? 'index, follow' : 'noindex, nofollow'}
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* INTERACTIVE EDITORIAL CONFIGURATOR (SECTION 4, 6 & 7)             */}
      {/* ================================================================= */}
      {showEditorialPanel && (
        <section
          aria-label="Editorial Section and Publication Configurator"
          className="border-b border-stone-300 bg-white"
        >
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                  Artopedia Editorial Framework Controls
                </p>
                <h2 className="text-lg font-bold text-[#0B1E38]">
                  Configure 16 Standard Sections, Editorial Workflow Status &amp; Citation Audit
                </h2>
              </div>
              <button
                type="button"
                onClick={resetEditorialConfig}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-[#0B1E38] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Section Enable / Disable / Reorder */}
              <div className="lg:col-span-7 space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-stone-500">
                  Enable, Disable &amp; Reorder Sections ({enabledSections.length} of 16 Active)
                </p>
                <div className="border border-stone-200 divide-y divide-stone-100 max-h-72 overflow-y-auto">
                  {[...sectionsState]
                    .sort((a, b) => a.order - b.order)
                    .map((sec, idx, arr) => {
                      const meta = STANDARD_SECTION_MAP[sec.key];
                      const title = sec.customTitle || meta.defaultTitle;
                      return (
                        <div
                          key={sec.key}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs bg-white hover:bg-[#FAF9F6]"
                        >
                          <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sec.enabled}
                              onChange={() => toggleSectionEnabled(sec.key)}
                              className="h-3.5 w-3.5 accent-[#0B1E38]"
                            />
                            <span className="font-mono font-bold text-[#0E7490] shrink-0">
                              {sec.sectionNumber}
                            </span>
                            <span
                              className={`truncate ${
                                sec.enabled ? 'font-semibold text-[#0B1E38]' : 'text-stone-400 line-through'
                              }`}
                            >
                              {title}
                            </span>
                          </label>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSectionOrder(sec.key, -1)}
                              aria-label={`Move ${title} up`}
                              className="p-1 border border-stone-200 text-stone-500 hover:text-[#0B1E38] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === arr.length - 1}
                              onClick={() => moveSectionOrder(sec.key, 1)}
                              aria-label={`Move ${title} down`}
                              className="p-1 border border-stone-200 text-stone-500 hover:text-[#0B1E38] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Editorial Status Gate + Citation Completeness Diagnostic */}
              <div className="lg:col-span-5 space-y-4">
                <div className="border border-stone-200 bg-[#FAF9F6] p-4 space-y-3">
                  <label
                    htmlFor="artopedia-editorial-status-select"
                    className="block text-xs font-bold uppercase tracking-[0.14em] text-stone-500"
                  >
                    Editorial Workflow Status (9 States)
                  </label>
                  <select
                    id="artopedia-editorial-status-select"
                    value={editorialStatus}
                    onChange={(e) =>
                      setEditorialStatus(e.target.value as AcademicEditorialStatus)
                    }
                    className="w-full border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-[#0B1E38]"
                  >
                    {EDITORIAL_STATUS_LIST.map((st) => (
                      <option key={st.status} value={st.status}>
                        {st.label} {st.publicDisplayAllowed ? '(Public & Indexable)' : '(Unpublished — Noindex)'}
                      </option>
                    ))}
                  </select>
                  <div className="text-xs text-stone-600 space-y-1">
                    <p>{statusMeta.description}</p>
                    <p className="font-mono text-[11px]">
                      Public Encyclopedia Display:{' '}
                      <strong className={statusMeta.publicDisplayAllowed ? 'text-emerald-800' : 'text-[#9A5B32]'}>
                        {statusMeta.publicDisplayAllowed ? 'Approved' : 'Restricted (Editorial Preview Only)'}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Missing / Incomplete Citation Audit Panel */}
                <div className="border border-stone-200 bg-[#FAF9F6] p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-[0.14em] text-stone-500">
                      Citation Completeness Audit
                    </span>
                    <span className="font-mono font-bold text-[#9A5B32]">
                      {incompleteCitationCount} / {citationAudit.length} Require Completion
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {citationAudit.map((audit) => (
                      <li
                        key={audit.entryId}
                        className="flex items-start justify-between gap-2 border-t border-stone-200/70 pt-1.5"
                      >
                        <span className="font-mono font-bold text-[#0B1E38]">
                          Ref [{audit.refNumber}]
                        </span>
                        <span className="text-right text-stone-600">
                          {audit.status === 'complete'
                            ? 'Complete'
                            : `Missing: ${audit.missingFields.join(', ')}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* ACADEMIC ARTICLE HEADER + SECTION 01 ABSTRACT                     */}
      {/* ================================================================= */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <header className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-mono font-bold uppercase tracking-[0.16em] text-[#0E7490]">
              <span>{ARTICLE_TYPE_LABELS[article.articleType]}</span>
              <span className="text-stone-300" aria-hidden="true">/</span>
              <span className="text-[#0B1E38]">{parentVolume.volumeNumber}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-stone-500 tabular-nums">
              <span>Article ID: {article.id}</span>
              <span>·</span>
              <span>Version {article.versionNumber}</span>
            </div>
          </div>

          <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-3xl sm:text-5xl text-[#0B1E38] leading-[1.08] tracking-tight text-balance">
            {article.title}
          </h1>

          {article.alternativeNames.length > 0 && (
            <p className="mt-2.5 text-xs sm:text-sm text-stone-500">
              <span className="font-semibold text-stone-600">
                Alternative names &amp; descriptors:{' '}
              </span>
              {article.alternativeNames.join(' · ')}
            </p>
          )}

          {/* Author, Reviewer & Dates Bar */}
          <dl className="mt-6 pt-5 border-t border-stone-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div>
              <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                Author / Researcher
              </dt>
              <dd className="mt-1 font-medium text-[#0B1E38]">
                {article.authorAttribution}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                Academic &amp; Cultural Review
              </dt>
              <dd className="mt-1 font-medium text-stone-700">
                {article.reviewerAttribution}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                Publication &amp; Revision Dates
              </dt>
              <dd className="mt-1 text-stone-700">
                Published: {article.originalPublicationDate || 'Unpublished Preview'}
              </dd>
              <dd className="text-stone-500">
                Last Reviewed: {article.lastReviewedDate || 'Pending Review'}
              </dd>
            </div>
            <div>
              <dt className="font-bold uppercase tracking-[0.14em] text-stone-500">
                Editorial Status
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 font-bold text-[#0B1E38]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                <span>{statusMeta.label}</span>
              </dd>
            </div>
          </dl>

          {/* SECTION 01 – ABSTRACT (Prominent Academic Summary Block) */}
          {enabledSections.some((s) => s.key === 'abstract') && (
            <section
              id="article-sec-abstract"
              aria-labelledby="abstract-heading"
              className="mt-7 border border-stone-200 bg-[#FAF9F6] p-5 sm:p-6 scroll-mt-20 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="abstract-heading"
                  className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]"
                >
                  Section 01 · Abstract
                </h2>
                <span className="text-xs text-stone-500 tabular-nums">
                  {enabledSections.length} Active Sections · ~{article.estimatedReadMinutes} min read
                </span>
              </div>

              <p className="text-sm sm:text-base text-[#0B1E38] leading-relaxed font-medium">
                {article.abstract.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-stone-200/80 text-xs sm:text-sm text-stone-700">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500 mb-1">
                    Subject Overview
                  </span>
                  <p className="leading-relaxed">{article.abstract.subjectOverview}</p>
                </div>
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500 mb-1">
                    Article Scope
                  </span>
                  <p className="leading-relaxed">{article.abstract.scope}</p>
                </div>
              </div>

              {article.abstract.keyThemes.length > 0 && (
                <div className="pt-3 border-t border-stone-200/80">
                  <span className="block text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500 mb-1.5">
                    Central Themes
                  </span>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-stone-700 list-disc pl-4 marker:text-[#0E7490]">
                    {article.abstract.keyThemes.map((theme) => (
                      <li key={theme}>{theme}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </header>

        {/* Mobile / Tablet Collapsible Table of Contents */}
        <div className="lg:hidden mb-6 bg-white border border-stone-200">
          <button
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            aria-expanded={mobileTocOpen}
            className="w-full px-4 py-3.5 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-[#0B1E38] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <List className="h-4 w-4 text-[#0E7490]" aria-hidden="true" />
              <span>Table of Contents ({enabledSections.length} Sections)</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 text-stone-500 transition-transform ${
                mobileTocOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {mobileTocOpen && (
            <nav
              aria-label="Article table of contents"
              className="border-t border-stone-200 px-4 py-3"
            >
              <ol className="space-y-1.5 text-xs">
                {enabledSections.map((sec) => {
                  const title =
                    sec.customTitle || STANDARD_SECTION_MAP[sec.key].defaultTitle;
                  return (
                    <li key={sec.key}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(sec.key)}
                        className="w-full text-left py-1 text-stone-700 hover:text-[#0E7490] flex items-baseline gap-2 cursor-pointer"
                      >
                        <span className="font-mono font-bold text-[#0E7490]">
                          {sec.sectionNumber}
                        </span>
                        <span>{title}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>

        {/* ================================================================= */}
        {/* 3-COLUMN ACADEMIC READING ARCHITECTURE                            */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT STICKY TABLE OF CONTENTS (DESKTOP) */}
          <aside
            aria-label="Article Contents Navigation"
            className="hidden lg:block lg:col-span-3 sticky top-6 space-y-4"
          >
            <div className="bg-white border border-stone-200/90">
              <div className="px-4 py-3.5 border-b border-stone-200 bg-[#FAF9F6] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#0B1E38]">
                  <List className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                  <span>Contents</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsTocCollapsed((v) => !v)}
                  className="text-[11px] font-semibold text-[#0E7490] hover:underline cursor-pointer"
                >
                  {isTocCollapsed ? 'Expand' : 'Collapse'}
                </button>
              </div>

              {!isTocCollapsed && (
                <nav aria-label="Section anchors" className="p-2">
                  <ol className="space-y-0.5 text-xs">
                    {enabledSections.map((sec) => {
                      const title =
                        sec.customTitle || STANDARD_SECTION_MAP[sec.key].defaultTitle;
                      const isActive = activeSectionKey === sec.key;
                      return (
                        <li key={sec.key}>
                          <button
                            type="button"
                            onClick={() => scrollToSection(sec.key)}
                            className={`w-full text-left px-3 py-2 flex items-baseline gap-2 transition-colors cursor-pointer ${
                              isActive
                                ? 'bg-[#F1F5F8] border-l-2 border-[#0E7490] font-bold text-[#0B1E38]'
                                : 'border-l-2 border-transparent text-stone-600 hover:bg-[#FAF9F6] hover:text-[#0B1E38]'
                            }`}
                          >
                            <span className="font-mono text-[11px] font-bold text-[#0E7490] shrink-0">
                              {sec.sectionNumber}
                            </span>
                            <span className="leading-snug">{title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              )}

              <div className="px-4 py-3 border-t border-stone-200 bg-[#FAF9F6] flex items-center justify-between text-[11px] text-stone-500 tabular-nums">
                <span>Reading Progress</span>
                <span className="font-bold text-[#0B1E38]">{readingProgress}%</span>
              </div>
            </div>

            <a
              href={parentVolume.routePath}
              onClick={(e) => {
                e.preventDefault();
                onSelectVolume(parentVolume.slug);
              }}
              className="flex items-center justify-between gap-2 bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 px-4 py-3 text-xs font-bold text-[#0B1E38] transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                <span>{parentVolume.volumeNumber}</span>
              </span>
              <span className="text-stone-400 font-normal truncate">
                {parentVolume.shortTitle}
              </span>
            </a>
          </aside>

          {/* CENTER MAIN LONG-FORM ARTICLE COLUMN */}
          <main className="lg:col-span-6 space-y-8">
            {enabledSections
              .filter((s) => s.key !== 'abstract')
              .map((sec) => {
                const meta = STANDARD_SECTION_MAP[sec.key];
                const headingTitle = sec.customTitle || meta.defaultTitle;

                // Dedicated rich rendering for Section 15 (Related Encyclopedia Articles)
                if (sec.key === 'related-articles') {
                  return (
                    <section
                      key={sec.key}
                      id={`article-sec-${sec.key}`}
                      aria-labelledby={`heading-${sec.key}`}
                      className="bg-white border border-stone-200/90 p-6 sm:p-8 scroll-mt-20 space-y-5"
                    >
                      <div className="pb-3 border-b border-stone-200">
                        <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                          Section {sec.sectionNumber}
                        </span>
                        <h2
                          id={`heading-${sec.key}`}
                          className="mt-1 fredericka-the-great-regular font-fredericka text-2xl sm:text-[28px] text-[#0B1E38]"
                        >
                          {headingTitle}
                        </h2>
                      </div>

                      {sec.blocks.map((blk, i) => renderContentBlock(blk, i))}

                      {/* Related Classification Disciplines & Art Forms */}
                      {(associatedArtForms.length > 0 || relatedDisciplines.length > 0) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          {[...associatedArtForms, ...relatedDisciplines]
                            .filter((d, i, arr) => arr.findIndex((x) => x.id === d.id) === i)
                            .slice(0, 6)
                            .map((rel) => {
                              const relVol = VOLUME_BY_ID.get(rel.primaryVolumeId);
                              const path = getArtopediaDisciplinePath(
                                rel.primaryVolumeSlug,
                                rel.slug
                              );
                              return (
                                <a
                                  key={rel.id}
                                  href={path}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    onSelectDiscipline(rel.primaryVolumeSlug, rel.slug);
                                  }}
                                  className="group border border-stone-200 bg-[#FAF9F6] hover:border-[#0E7490] px-4 py-3 transition-colors flex items-center justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <span className="block text-[11px] font-mono text-stone-500 truncate">
                                      {rel.level} · {relVol?.volumeNumber || rel.primaryVolumeSlug}
                                    </span>
                                    <span className="block text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490] truncate">
                                      {rel.title}
                                    </span>
                                  </div>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 text-stone-400 group-hover:text-[#0E7490] shrink-0"
                                    aria-hidden="true"
                                  />
                                </a>
                              );
                            })}
                        </div>
                      )}
                    </section>
                  );
                }

                // Dedicated rich rendering for Section 16 (References & Bibliography)
                if (sec.key === 'references-bibliography') {
                  return (
                    <section
                      key={sec.key}
                      id={`article-sec-${sec.key}`}
                      aria-labelledby={`heading-${sec.key}`}
                      className="bg-white border border-stone-200/90 p-6 sm:p-8 scroll-mt-20 space-y-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200">
                        <div>
                          <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                            Section {sec.sectionNumber}
                          </span>
                          <h2
                            id={`heading-${sec.key}`}
                            className="mt-1 fredericka-the-great-regular font-fredericka text-2xl sm:text-[28px] text-[#0B1E38]"
                          >
                            {headingTitle}
                          </h2>
                        </div>

                        {/* APA 7th / Chicago + Numbered / Author-Date Controls */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <div
                            role="group"
                            aria-label="Bibliography citation style"
                            className="inline-flex border border-stone-300 bg-[#FAF9F6]"
                          >
                            <button
                              type="button"
                              onClick={() => setCitationStyle('apa-7')}
                              className={`px-2.5 py-1 font-bold cursor-pointer transition-colors ${
                                citationStyle === 'apa-7'
                                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                                  : 'text-stone-600 hover:text-[#0B1E38]'
                              }`}
                            >
                              APA 7th
                            </button>
                            <button
                              type="button"
                              onClick={() => setCitationStyle('chicago')}
                              className={`px-2.5 py-1 font-bold cursor-pointer transition-colors ${
                                citationStyle === 'chicago'
                                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                                  : 'text-stone-600 hover:text-[#0B1E38]'
                              }`}
                            >
                              Chicago
                            </button>
                          </div>

                          <div
                            role="group"
                            aria-label="Inline citation style"
                            className="inline-flex border border-stone-300 bg-[#FAF9F6]"
                          >
                            <button
                              type="button"
                              onClick={() => setInlineFormat('numbered')}
                              className={`px-2.5 py-1 font-bold cursor-pointer transition-colors ${
                                inlineFormat === 'numbered'
                                  ? 'bg-[#0E7490] text-white onboarding-white-text'
                                  : 'text-stone-600 hover:text-[#0B1E38]'
                              }`}
                            >
                              [1]
                            </button>
                            <button
                              type="button"
                              onClick={() => setInlineFormat('author-date')}
                              className={`px-2.5 py-1 font-bold cursor-pointer transition-colors ${
                                inlineFormat === 'author-date'
                                  ? 'bg-[#0E7490] text-white onboarding-white-text'
                                  : 'text-stone-600 hover:text-[#0B1E38]'
                              }`}
                            >
                              (Author, Year)
                            </button>
                          </div>
                        </div>
                      </div>

                      {sec.blocks.map((blk, i) => renderContentBlock(blk, i))}

                      {/* Formatted Bibliography Entries */}
                      <ol className="space-y-3">
                        {article.bibliography.map((entry) => {
                          const audit = citationAudit.find((a) => a.entryId === entry.id);
                          const isHighlighted = highlightedRefId === entry.id;
                          return (
                            <li
                              key={entry.id}
                              id={`bib-${entry.id}`}
                              className={`p-4 border transition-colors text-xs sm:text-sm leading-relaxed ${
                                isHighlighted
                                  ? 'border-[#0E7490] bg-[#F1F5F8]'
                                  : 'border-stone-200 bg-[#FAF9F6]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] mb-1.5">
                                <span className="font-mono font-bold text-[#0E7490]">
                                  [{entry.refNumber}] ·{' '}
                                  {BIBLIOGRAPHY_CATEGORY_LABELS[entry.category]}
                                </span>
                                {audit && audit.status !== 'complete' && (
                                  <span className="font-semibold text-[#9A5B32]">
                                    {audit.status === 'sample-slot'
                                      ? 'Sample Citation Slot'
                                      : `Incomplete (${audit.missingFields.join(', ')})`}
                                  </span>
                                )}
                              </div>
                              <p className="text-stone-800">
                                {formatBibliographyCitation(entry, citationStyle)}
                              </p>
                              {(entry.url || entry.doi) && (
                                <a
                                  href={
                                    entry.doi
                                      ? `https://doi.org/${entry.doi}`
                                      : entry.url
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0E7490] hover:underline"
                                >
                                  <span>External Source Document</span>
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}
                            </li>
                          );
                        })}
                      </ol>

                      {/* Endnotes / Footnotes */}
                      {article.footnotes.length > 0 && (
                        <div className="pt-5 border-t border-stone-200 space-y-2.5">
                          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                            Endnotes &amp; Footnotes
                          </h3>
                          <ol className="space-y-2 text-xs text-stone-600 leading-relaxed">
                            {article.footnotes.map((fn) => (
                              <li
                                key={fn.id}
                                id={`footnote-${fn.id}`}
                                className="flex items-baseline gap-2"
                              >
                                <span className="font-mono font-bold text-[#9A5B32] shrink-0">
                                  [{fn.number}]
                                </span>
                                <span>
                                  {fn.text}
                                  {fn.citationId && bibliographyById.get(fn.citationId) && (
                                    <button
                                      type="button"
                                      onClick={() => scrollToReference(fn.citationId!)}
                                      className="ml-1.5 font-mono font-semibold text-[#0E7490] hover:underline cursor-pointer"
                                    >
                                      {formatInlineCitation(
                                        bibliographyById.get(fn.citationId)!,
                                        inlineFormat
                                      )}
                                    </button>
                                  )}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </section>
                  );
                }

                // Standard Academic Content Section (02..14)
                return (
                  <section
                    key={sec.key}
                    id={`article-sec-${sec.key}`}
                    aria-labelledby={`heading-${sec.key}`}
                    className="bg-white border border-stone-200/90 p-6 sm:p-8 scroll-mt-20 space-y-4"
                  >
                    <div className="pb-3 border-b border-stone-200">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                        Section {sec.sectionNumber}
                      </span>
                      <h2
                        id={`heading-${sec.key}`}
                        className="mt-1 fredericka-the-great-regular font-fredericka text-2xl sm:text-[28px] text-[#0B1E38] tracking-tight"
                      >
                        {headingTitle}
                      </h2>
                    </div>

                    <div className="space-y-4">
                      {sec.blocks.map((blk, i) => renderContentBlock(blk, i))}
                    </div>
                  </section>
                );
              })}

            {/* =============================================================== */}
            {/* ARTICLE FOOTER: EXPLORE RELATED KNOWLEDGE, PREV/NEXT & REPORT   */}
            {/* =============================================================== */}
            <footer className="space-y-6 pt-2">
              {/* Explore Related Knowledge + Interactive Visual Knowledge Map */}
              <ArtopediaRelatedKnowledge
                recordId={article.id}
                recordTitle={article.title}
                allowPreviewArticles={article.isSamplePreview}
                onNavigateNode={(node) => {
                  if (onNavigateKnowledgeNode) {
                    onNavigateKnowledgeNode(node);
                  } else if (node.target.kind === 'volume') {
                    onSelectVolume(node.target.volumeSlug);
                  } else if (node.target.kind === 'discipline') {
                    onSelectDiscipline(node.target.volumeSlug, node.target.disciplineSlug);
                  } else if (node.target.kind === 'article') {
                    onSelectArticle(node.target.articleSlug);
                  }
                }}
                onOpenRelationshipManager={onOpenRelationshipManager}
                onExploreCountriesDirectory={onExploreCountriesDirectory}
                onExploreGlobalSearch={onExploreGlobalSearch}
              />

              {/* Related Article Templates */}
              {relatedArticles.length > 0 && (
                <section
                  aria-label="Related Academic Article Previews"
                  className="bg-white border border-stone-200/90 p-6 sm:p-7 space-y-4"
                >
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                    Related Artopedia Article Previews
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relatedArticles.map((rel) => (
                      <a
                        key={rel.id}
                        href={getArtopediaArticlePath(rel.slug)}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectArticle(rel.slug);
                        }}
                        className="group border border-stone-200 bg-[#FAF9F6] hover:border-[#0E7490] p-4 transition-colors flex flex-col justify-between gap-2"
                      >
                        <div>
                          <span className="block text-[11px] font-mono text-stone-500">
                            {ARTICLE_TYPE_LABELS[rel.articleType]} · {rel.id}
                          </span>
                          <span className="mt-1 block text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490]">
                            {rel.title}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0E7490]">
                          <span>Open Article</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Previous & Next Article Navigation */}
              <nav
                aria-label="Previous and Next Articles"
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prevArticle ? (
                  <a
                    href={getArtopediaArticlePath(prevArticle.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(prevArticle.slug);
                    }}
                    className="group bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 p-4 flex flex-col"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500 group-hover:text-[#0E7490]">
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                      <span>Previous Article</span>
                    </span>
                    <span className="mt-1 text-sm font-bold text-[#0B1E38]">
                      {prevArticle.title}
                    </span>
                  </a>
                ) : (
                  <div className="hidden sm:block" aria-hidden="true" />
                )}

                {nextArticle && (
                  <a
                    href={getArtopediaArticlePath(nextArticle.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectArticle(nextArticle.slug);
                    }}
                    className="group bg-white border border-stone-200/90 hover:border-[#0B1E38]/40 p-4 flex flex-col sm:items-end sm:text-right"
                  >
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-stone-500 group-hover:text-[#0E7490]">
                      <span>Next Article</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="mt-1 text-sm font-bold text-[#0B1E38]">
                      {nextArticle.title}
                    </span>
                  </a>
                )}
              </nav>

              {/* Report an Error Bar */}
              <div className="bg-white border border-stone-200/90 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <p className="text-stone-600">
                  Spotted a factual discrepancy, missing citation, or terminology error?
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setErrorSubmitted(false);
                    setShowErrorModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 border border-stone-300 bg-[#FAF9F6] hover:border-[#0B1E38] px-3.5 py-2 font-bold uppercase tracking-[0.13em] text-[#0B1E38] transition-colors cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5 text-[#9A5B32]" aria-hidden="true" />
                  <span>Report an Error</span>
                </button>
              </div>
            </footer>
          </main>

          {/* RIGHT SUPPORTING SIDEBAR */}
          <aside
            aria-label="Article Metadata and Supporting Information"
            className="lg:col-span-3 space-y-6 lg:sticky lg:top-6"
          >
            {/* Key Facts */}
            <div className="bg-white border border-stone-200/90 p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Key Facts
              </h2>
              <dl className="divide-y divide-stone-100 text-xs">
                {article.keyFacts.map((fact) => (
                  <div key={fact.label} className="py-2">
                    <dt className="font-semibold text-stone-500">{fact.label}</dt>
                    <dd className="mt-0.5 font-semibold text-[#0B1E38]">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Related Subjects (Linked directly to Prompt 4 & 5 Classification) */}
            <div className="bg-white border border-stone-200/90 p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                Related Subjects
              </h2>
              <ul className="divide-y divide-stone-100 text-xs">
                <li className="py-2">
                  <a
                    href={parentVolume.routePath}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectVolume(parentVolume.slug);
                    }}
                    className="inline-flex items-center gap-1.5 font-bold text-[#0B1E38] hover:text-[#0E7490]"
                  >
                    <ArtopediaVolumeIcon
                      icon={parentVolume.icon}
                      className="h-3.5 w-3.5 text-[#0E7490] shrink-0"
                    />
                    <span>{parentVolume.title}</span>
                  </a>
                </li>
                {parentDiscipline && (
                  <li className="py-2">
                    <a
                      href={getArtopediaDisciplinePath(
                        parentVolume.slug,
                        parentDiscipline.slug
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDiscipline(parentVolume.slug, parentDiscipline.slug);
                      }}
                      className="font-semibold text-stone-700 hover:text-[#0E7490]"
                    >
                      {parentDiscipline.level} · {parentDiscipline.title}
                    </a>
                  </li>
                )}
                {subDiscipline && (
                  <li className="py-2">
                    <a
                      href={getArtopediaDisciplinePath(
                        subDiscipline.primaryVolumeSlug,
                        subDiscipline.slug
                      )}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectDiscipline(
                          subDiscipline.primaryVolumeSlug,
                          subDiscipline.slug
                        );
                      }}
                      className="font-semibold text-stone-700 hover:text-[#0E7490]"
                    >
                      {subDiscipline.level} · {subDiscipline.title}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            {/* Country & Cultural Associations */}
            <div className="bg-white border border-stone-200/90 p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                <Globe2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Country Associations</span>
              </div>
              {article.countryAssociations.length > 0 ? (
                <p className="text-xs text-stone-700 leading-relaxed">
                  {article.countryAssociations.join(' · ')}
                </p>
              ) : (
                <p className="text-xs text-stone-500 leading-relaxed">
                  Pending verified geographic &amp; cultural attribution during cultural review.
                </p>
              )}
            </div>

            {/* Important Terminology */}
            {glossaryHighlights.length > 0 && (
              <div className="bg-white border border-stone-200/90 p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                    Important Terminology
                  </h2>
                  <button
                    type="button"
                    onClick={() => scrollToSection('glossary')}
                    className="text-[11px] font-semibold text-stone-500 hover:text-[#0B1E38] cursor-pointer"
                  >
                    Full Glossary
                  </button>
                </div>
                <dl className="divide-y divide-stone-100 text-xs">
                  {glossaryHighlights.map((item) => (
                    <div key={item.term} className="py-2">
                      <dt className="font-bold text-[#0B1E38]">{item.term}</dt>
                      <dd className="mt-0.5 text-stone-600 line-clamp-2 leading-relaxed">
                        {item.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Verified Related Knowledge Suggestions */}
            {relatedKnowledge.length > 0 && (
              <div className="bg-white border border-stone-200/90 p-5 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                  Related Knowledge Suggestions
                </h2>
                <ul className="divide-y divide-stone-100 text-xs">
                  {relatedKnowledge.map((item) => (
                    <li key={item.id} className="py-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectSearchRecord) {
                            onSelectSearchRecord(item);
                          } else if (item.target.kind === 'discipline') {
                            onSelectDiscipline(
                              item.target.volumeSlug,
                              item.target.disciplineSlug
                            );
                          } else if (item.target.kind === 'volume') {
                            onSelectVolume(item.target.volumeSlug);
                          }
                        }}
                        className="w-full text-left group cursor-pointer"
                      >
                        <span className="block text-[10px] font-bold uppercase tracking-[0.13em] text-stone-400">
                          {SEARCH_CONTENT_TYPE_LABELS[item.contentType]}
                        </span>
                        <span className="mt-0.5 block font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                          {item.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Keywords & Search Tags */}
            <div className="bg-white border border-stone-200/90 p-5 space-y-2.5">
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                Keywords &amp; Index Tags
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {article.keywords.map((kw) =>
                  onSearchKeyword ? (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => onSearchKeyword(kw)}
                      className="px-2 py-1 text-[11px] font-semibold border border-stone-200 bg-[#FAF9F6] text-stone-700 hover:border-[#0B1E38] hover:text-[#0B1E38] transition-colors cursor-pointer"
                    >
                      {kw}
                    </button>
                  ) : (
                    <span
                      key={kw}
                      className="px-2 py-1 text-[11px] border border-stone-200 bg-[#FAF9F6] text-stone-600"
                    >
                      {kw}
                    </span>
                  )
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ================================================================= */}
      {/* REPORT AN ERROR MODAL                                             */}
      {/* ================================================================= */}
      {showErrorModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-error-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/60 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowErrorModal(false);
          }}
        >
          <div className="w-full max-w-lg bg-[#FAF9F6] border border-stone-300 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9A5B32]">
                <Flag className="h-4 w-4" aria-hidden="true" />
                <span id="report-error-title">Report an Editorial Error</span>
              </div>
              <button
                type="button"
                onClick={() => setShowErrorModal(false)}
                aria-label="Close modal"
                className="p-1 text-stone-500 hover:text-[#0B1E38] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorSubmitted ? (
              <div className="p-6 sm:p-8 text-center space-y-3">
                <CheckCircle2
                  className="mx-auto h-9 w-9 text-[#0E7490]"
                  aria-hidden="true"
                />
                <h3 className="text-lg font-bold text-[#0B1E38]">
                  Editorial Correction Logged
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Thank you for contributing to Artopedia&apos;s scholarly accuracy. Your report for{' '}
                  <strong className="text-[#0B1E38]">{article.id}</strong> has been queued for editorial review.
                </p>
                <button
                  type="button"
                  onClick={() => setShowErrorModal(false)}
                  className="mt-2 bg-[#0B1E38] hover:bg-[#071A48] px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text cursor-pointer"
                >
                  Return to Article
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setErrorSubmitted(true);
                  setErrorDetails('');
                }}
                className="p-6 space-y-4 text-sm"
              >
                <p className="text-xs text-stone-600">
                  Article: <strong className="text-[#0B1E38]">{article.title}</strong> ({article.id})
                </p>

                <div>
                  <label
                    htmlFor="error-category"
                    className="block text-xs font-bold uppercase tracking-[0.14em] text-stone-500 mb-1"
                  >
                    Issue Category
                  </label>
                  <select
                    id="error-category"
                    value={errorCategory}
                    onChange={(e) => setErrorCategory(e.target.value)}
                    className="w-full border border-stone-300 bg-white px-3 py-2 text-sm text-[#0B1E38]"
                  >
                    <option>Citation / Source Issue</option>
                    <option>Factual or Historical Accuracy</option>
                    <option>Cultural Context or Attribution</option>
                    <option>Terminology / Spelling / Translation</option>
                    <option>Classification Placement</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="error-section"
                    className="block text-xs font-bold uppercase tracking-[0.14em] text-stone-500 mb-1"
                  >
                    Affected Section
                  </label>
                  <select
                    id="error-section"
                    value={errorSection}
                    onChange={(e) => setErrorSection(e.target.value)}
                    className="w-full border border-stone-300 bg-white px-3 py-2 text-sm text-[#0B1E38]"
                  >
                    <option>General Article</option>
                    {enabledSections.map((sec) => (
                      <option key={sec.key}>
                        Section {sec.sectionNumber} —{' '}
                        {sec.customTitle || STANDARD_SECTION_MAP[sec.key].defaultTitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="error-details"
                    className="block text-xs font-bold uppercase tracking-[0.14em] text-stone-500 mb-1"
                  >
                    Details &amp; Suggested Source (Optional)
                  </label>
                  <textarea
                    id="error-details"
                    required
                    rows={4}
                    value={errorDetails}
                    onChange={(e) => setErrorDetails(e.target.value)}
                    placeholder="Describe the discrepancy or share a verifiable academic source reference..."
                    className="w-full border border-stone-300 bg-white px-3 py-2 text-sm text-[#0B1E38] focus:border-[#0B1E38] focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowErrorModal(false)}
                    className="px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-stone-600 hover:text-[#0B1E38] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#0B1E38] hover:bg-[#071A48] px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text cursor-pointer"
                  >
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
