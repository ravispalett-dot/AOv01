import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { NewsRoomArticle, NewsRoomCategory } from '../types';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Newspaper,
  Search,
  Share2,
  ShieldAlert,
  User,
} from 'lucide-react';
import { StandaloneHeroHeader } from './StandaloneHeroHeader';

const NEWS_CATEGORIES: Array<'All' | NewsRoomCategory> = [
  'All',
  'Breaking News',
  'Official Announcement',
  'AO Awards',
  'AO Mart',
  'Community Spotlight',
  'Events & Exhibitions',
  'Platform Update',
];

function formatPublishedDate(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoString;
  }
}

function estimateReadMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function getExcerpt(article: NewsRoomArticle, maxChars = 190): string {
  const base = (article.summary || article.body || '').replace(/\s+/g, ' ').trim();
  if (base.length <= maxChars) return base;
  return `${base.slice(0, maxChars).trimEnd()}…`;
}

const ArticleCoverImage: React.FC<{
  src?: string;
  alt: string;
  headline: string;
  aspectClass?: string;
}> = ({ src, alt, headline, aspectClass = 'aspect-[16/10]' }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`w-full ${aspectClass} bg-gradient-to-br from-[#071A48] via-[#0B2A73] to-[#051130] flex flex-col items-center justify-center p-6 text-center`}
      >
        <Newspaper className="h-9 w-9 text-[#93C5FD]" />
        <p className="mt-2.5 text-xs font-semibold text-[#D8E7FF] line-clamp-2 max-w-xs">
          {headline}
        </p>
      </div>
    );
  }

  return (
    <div className={`w-full ${aspectClass} overflow-hidden bg-stone-100`}>
      <img
        src={resolveSafeImageUrl(src)}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
      />
    </div>
  );
};

export const AONewsRoomPage: React.FC = () => {
  const {
    newsArticles,
    selectedNewsArticleId,
    setSelectedNewsArticleId,
    isAdmin,
    setCurrentView,
    showToast,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<'All' | NewsRoomCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Chronological listing order (newest published first)
  const orderedArticles = useMemo(() => {
    return [...newsArticles].sort((a, b) => {
      const timeA = new Date(a.publishedAt).getTime() || 0;
      const timeB = new Date(b.publishedAt).getTime() || 0;
      return timeB - timeA;
    });
  }, [newsArticles]);

  const activeArticle = useMemo(
    () =>
      selectedNewsArticleId
        ? orderedArticles.find((a) => a.id === selectedNewsArticleId) || null
        : null,
    [orderedArticles, selectedNewsArticleId]
  );

  const filteredArticles = useMemo(() => {
    return orderedArticles.filter((article) => {
      if (categoryFilter !== 'All' && article.category !== categoryFilter) {
        return false;
      }
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        article.headline.toLowerCase().includes(q) ||
        article.summary.toLowerCase().includes(q) ||
        article.body.toLowerCase().includes(q) ||
        article.category.toLowerCase().includes(q) ||
        article.author.toLowerCase().includes(q)
      );
    });
  }, [orderedArticles, categoryFilter, searchQuery]);

  const handleOpenArticle = (articleId: string) => {
    setSelectedNewsArticleId(articleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToListing = () => {
    setSelectedNewsArticleId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleShareArticle = async (article: NewsRoomArticle) => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/news-rooms`
        : 'https://artistocean.com/news-rooms';
    const shareText = `${article.headline} — Published on AO News Rooms (${formatPublishedDate(article.publishedAt)})\n${shareUrl}`;

    let shared = false;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: article.headline,
          text: shareText,
          url: shareUrl,
        });
        shared = true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    if (!shared) {
      try {
        await navigator.clipboard.writeText(shareText);
      } catch {
        // ignore clipboard unavailability
      }
      showToast('Article headline and link copied to clipboard.');
    }
  };

  // =========================================================================
  // INDIVIDUAL POST READER VIEW
  // =========================================================================
  if (activeArticle) {
    const paragraphs = activeArticle.body
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const readMinutes = estimateReadMinutes(activeArticle.body);
    const relatedArticles = orderedArticles
      .filter((a) => a.id !== activeArticle.id)
      .slice(0, 3);

    return (
      <div className="min-h-screen bg-[#F8F6F1] text-slate-900">
        <div className="ao-card-ribbon" />
        {/* Masthead Header matching AO News Rooms Hero */}
        <div className="bg-gradient-to-br from-[#071A48] via-[#0A2566] to-[#051130]">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6">
            <StandaloneHeroHeader theme="ocean" compact />
          </div>
        </div>

        {/* Top Utility Strip */}
        <div className="border-b border-stone-200 bg-white">
          <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBackToListing}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2566] hover:text-[#0066FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All AO News Rooms</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-500">
                AO News Rooms Dispatch
              </span>
              <button
                type="button"
                onClick={() => handleShareArticle(activeArticle)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Article Canvas */}
        <article className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <header className="max-w-3xl mx-auto text-left sm:text-center space-y-5">
            {/* Clean Unboxed Metadata */}
            <div className="flex flex-wrap items-center sm:justify-center gap-x-2.5 gap-y-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              <span className="text-[#0A2566] font-bold">{activeArticle.category}</span>
              {activeArticle.isBreaking && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-rose-700 font-bold">Breaking</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatPublishedDate(activeArticle.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{readMinutes} min read</span>
            </div>

            <h1 className="fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl lg:text-[46px] text-slate-950 tracking-wide leading-[1.15] text-balance">
              {activeArticle.headline}
            </h1>

            {activeArticle.summary && (
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
                {activeArticle.summary}
              </p>
            )}

            <div className="pt-2 flex flex-wrap items-center sm:justify-center gap-x-4 gap-y-1 text-xs text-slate-500 border-t border-stone-200 max-w-xl mx-auto pt-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <User className="h-3.5 w-3.5 text-slate-400" />
                <span>By {activeArticle.author || 'Artist Ocean Editorial Desk'}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Published {formatPublishedDate(activeArticle.publishedAt)}</span>
              </span>
            </div>
          </header>

          {/* Hero Image */}
          <figure className="mt-9 sm:mt-11 max-w-4xl mx-auto">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <ArticleCoverImage
                src={activeArticle.imageUrl}
                alt={activeArticle.headline}
                headline={activeArticle.headline}
                aspectClass="aspect-[16/9]"
              />
            </div>
            <figcaption className="mt-2.5 text-xs text-slate-500 text-center">
              {activeArticle.headline} — Artist Ocean News Rooms Archive
            </figcaption>
          </figure>

          {/* Editorial Body Text (Optimal 65–75ch Measure) */}
          <div className="mt-10 sm:mt-12 max-w-2xl mx-auto space-y-6 text-[16px] sm:text-[17px] text-slate-800 leading-[1.82]">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:leading-none first-letter:font-sans first-letter:font-bold first-letter:text-[#0A2566]'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          {/* Bottom Back & Share Bar */}
          <div className="mt-12 pt-6 border-t border-stone-200 max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleBackToListing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#0D3285] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FFFFFF]" />
              <span>All News &amp; Announcements</span>
            </button>

            <button
              type="button"
              onClick={() => handleShareArticle(activeArticle)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share Dispatch</span>
            </button>
          </div>
        </article>

        {/* More from AO News Rooms */}
        {relatedArticles.length > 0 && (
          <section className="border-t border-stone-200 bg-white py-12 sm:py-16">
            <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-10">
              <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0A2566]">
                    Continue Reading
                  </p>
                  <h2 className="fredericka-the-great-regular font-fredericka mt-1 text-2xl sm:text-3xl text-slate-950 tracking-wide">
                    More from AO News Rooms
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={handleBackToListing}
                  className="text-xs font-bold text-[#0A2566] hover:underline cursor-pointer whitespace-nowrap"
                >
                  View all stories
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedArticles.map((item) => (
                  <article
                    key={item.id}
                    className="group rounded-2xl border border-stone-200 bg-[#FAF9F6] overflow-hidden flex flex-col justify-between hover:border-[#0A2566]/45 hover:bg-white transition-colors"
                  >
                    <div>
                      <ArticleCoverImage
                        src={item.imageUrl}
                        alt={item.headline}
                        headline={item.headline}
                        aspectClass="aspect-[16/10]"
                      />
                      <div className="p-5 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="font-bold text-[#0A2566]">{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatPublishedDate(item.publishedAt)}</span>
                        </div>
                        <h3 className="fredericka-the-great-regular font-fredericka text-lg text-slate-950 leading-snug tracking-wide">
                          {item.headline}
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {getExcerpt(item, 130)}
                        </p>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => handleOpenArticle(item.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A2566] hover:text-[#0066FF] transition-colors cursor-pointer"
                      >
                        <span>Read More</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // =========================================================================
  // MAIN AO NEWS ROOMS LISTING VIEW
  // =========================================================================
  const leadArticle =
    categoryFilter === 'All' && !searchQuery.trim() && filteredArticles.length > 0
      ? filteredArticles[0]
      : null;
  const remainingArticles = leadArticle ? filteredArticles.slice(1) : filteredArticles;

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900">
      <div className="ao-card-ribbon" />
      {/* Masthead Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A48] via-[#0A2566] to-[#051130]">
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-5 sm:pt-6 pb-12 sm:pb-16">
          <StandaloneHeroHeader theme="ocean" />

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#7DD3FC]">
                <span className="inline-flex items-center gap-2">
                  <Newspaper className="h-4 w-4 text-[#7DD3FC]" />
                  <span>Official Press &amp; Announcements</span>
                </span>
                <span aria-hidden="true" className="text-[#93C5FD]/50">·</span>
                <span className="text-[#93C5FD] tabular-nums">
                  {orderedArticles.length}{' '}
                  {orderedArticles.length === 1 ? 'Published Dispatch' : 'Published Dispatches'}
                </span>
              </div>
              <h1 className="fredericka-the-great-regular hero-banner-title font-fredericka text-4xl sm:text-5xl lg:text-[56px] text-[#FFFFFF] onboarding-white-text tracking-wide leading-[1.08]">
                AO News Rooms
              </h1>
              <p className="text-base sm:text-lg text-[#D8E7FF] leading-relaxed max-w-2xl">
                Official news, cultural announcements, awards calendars, marketplace milestones, and community updates published directly by Artist Ocean.
              </p>
              {isAdmin && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setCurrentView('admin')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-[#FDE68A]" />
                    <span>Publish in Admin Panel</span>
                  </button>
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search headlines or announcements..."
                className="w-full rounded-xl border border-[#FFFFFF]/25 bg-[#FFFFFF] pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-[#38BDF8] focus:outline-none shadow-sm"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Category Filter Strip */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex items-center gap-1.5 overflow-x-auto">
          {NEWS_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0A2566] text-[#FFFFFF] onboarding-white-text'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-stone-100'
                }`}
              >
                {cat === 'All' ? 'All News' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main News Listing */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
        {filteredArticles.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center space-y-3">
            <Newspaper className="h-9 w-9 text-slate-400 mx-auto" />
            <h2 className="fredericka-the-great-regular font-fredericka text-2xl text-slate-950 tracking-wide">
              {orderedArticles.length === 0
                ? 'No news dispatches published yet'
                : 'No articles match your filter'}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              {orderedArticles.length === 0
                ? 'News and official announcements published via the Artist Ocean Admin Console will appear here and in the Breaking News Marquee.'
                : 'Try clearing your search term or selecting All News.'}
            </p>
            {(searchQuery || categoryFilter !== 'All') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All');
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#0A2566] px-4 py-2 text-xs font-bold text-[#FFFFFF] onboarding-white-text cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Lead Latest Story (Asymmetric 12-Column Editorial Feature) */}
            {leadArticle && (
              <article className="group ao-main-card hover:border-[#0B556A]/45 transition-all">
                <div className="ao-card-ribbon" />
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div
                    className="lg:col-span-6 cursor-pointer overflow-hidden"
                    onClick={() => handleOpenArticle(leadArticle.id)}
                  >
                    <ArticleCoverImage
                      src={leadArticle.imageUrl}
                      alt={leadArticle.headline}
                      headline={leadArticle.headline}
                      aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px]"
                    />
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-9 lg:p-11 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                        <span className="font-bold uppercase tracking-[0.14em] text-[#0A2566]">
                          Latest Dispatch
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-700">
                          {leadArticle.category}
                        </span>
                        {leadArticle.isBreaking && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold uppercase text-rose-700">Breaking</span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {formatPublishedDate(leadArticle.publishedAt)}
                        </span>
                      </div>

                      <h2
                        onClick={() => handleOpenArticle(leadArticle.id)}
                        className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl lg:text-[36px] text-slate-950 tracking-wide leading-[1.16] cursor-pointer group-hover:text-[#0A2566] transition-colors"
                      >
                        {leadArticle.headline}
                      </h2>

                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {getExcerpt(leadArticle, 280)}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{leadArticle.author}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {estimateReadMinutes(leadArticle.body)} min read
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenArticle(leadArticle.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#0D3285] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] onboarding-white-text transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Read More</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#FFFFFF]" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Chronological News Listing Feed */}
            {remainingArticles.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-end justify-between gap-4 border-b border-stone-200 pb-4">
                  <h2 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-950 tracking-wide">
                    {leadArticle ? 'All News & Announcements' : 'Matching Dispatches'}
                  </h2>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {filteredArticles.length} total
                  </span>
                </div>

                <div className="ao-main-card">
                  <div className="ao-card-ribbon" />
                  <div className="divide-y divide-stone-200/80">
                  {remainingArticles.map((article) => (
                    <article
                      key={article.id}
                      className="group p-5 sm:p-7 hover:bg-[#FAF9F6]/70 transition-colors"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-7 items-center">
                        {/* Post Image */}
                        <div
                          className="md:col-span-4 lg:col-span-3 cursor-pointer overflow-hidden rounded-2xl border border-stone-200"
                          onClick={() => handleOpenArticle(article.id)}
                        >
                          <ArticleCoverImage
                            src={article.imageUrl}
                            alt={article.headline}
                            headline={article.headline}
                            aspectClass="aspect-[16/10]"
                          />
                        </div>

                        {/* Date Published, Headline, Body Preview & Read More */}
                        <div className="md:col-span-8 lg:col-span-9 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                            <span className="font-bold text-[#0A2566]">{article.category}</span>
                            {article.isBreaking && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold uppercase text-rose-700">Breaking</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              {formatPublishedDate(article.publishedAt)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {estimateReadMinutes(article.body)} min read
                            </span>
                          </div>

                          <h3
                            onClick={() => handleOpenArticle(article.id)}
                            className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-950 tracking-wide leading-snug cursor-pointer group-hover:text-[#0A2566] transition-colors"
                          >
                            {article.headline}
                          </h3>

                          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 max-w-3xl">
                            {getExcerpt(article, 210)}
                          </p>

                          <div className="pt-1.5 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-slate-500">{article.author}</span>
                            <button
                              type="button"
                              onClick={() => handleOpenArticle(article.id)}
                              className="ao-btn-stone px-4 py-2 text-xs whitespace-nowrap"
                            >
                              <span>Read More</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};
