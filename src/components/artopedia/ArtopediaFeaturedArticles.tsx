import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import {
  ARTICLE_TYPE_LABELS,
  ARTOPEDIA_ACADEMIC_ARTICLES,
  ArtopediaAcademicArticle,
  EDITORIAL_STATUS_MAP,
  getArtopediaArticlePath,
} from '../../data/artopediaArticleSystem';
import { ARTOPEDIA_VOLUMES_CONFIG } from '../../data/artopediaVolumesConfig';

interface ArtopediaFeaturedArticlesProps {
  onOpenArticle: (articleSlug: string) => void;
}

const VOLUME_BY_ID = new Map(ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v]));

const ArticleMedia: React.FC<{
  src: string;
  alt: string;
  className: string;
}> = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#ECE8E0] text-[#0B1E38]/50">
        <BookOpen className="h-8 w-8 text-[#0E7490]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const ArtopediaFeaturedArticles: React.FC<ArtopediaFeaturedArticlesProps> = ({
  onOpenArticle,
}) => {
  const [leadArticle, ...secondaryArticles] = ARTOPEDIA_ACADEMIC_ARTICLES;

  const renderArticleLink = (
    article: ArtopediaAcademicArticle,
    e: React.MouseEvent<HTMLAnchorElement>
  ) => {
    e.preventDefault();
    onOpenArticle(article.slug);
  };

  const leadVolume = leadArticle ? VOLUME_BY_ID.get(leadArticle.volumeId) : null;

  return (
    <section
      id="artopedia-featured"
      aria-labelledby="artopedia-featured-heading"
      className="w-full bg-white border-t border-stone-200/90 py-16 sm:py-22 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Section Header + Transparent Sample Preview Distinction */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
              Standard Academic Article System
            </p>
            <h2
              id="artopedia-featured-heading"
              className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance"
            >
              Featured Encyclopedia Articles
            </h2>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              Explore Artopedia&apos;s reusable 16-section academic article template—complete with configurable section architecture, APA 7th and Chicago citations, footnotes, diagrams, and editorial workflow controls.
            </p>
          </div>

          <p className="max-w-md text-xs text-stone-500 leading-relaxed lg:text-right">
            Editorial Notice: Entries currently marked <span className="font-semibold text-[#9A5B32]">Sample Template Preview</span> demonstrate Artopedia&apos;s academic reading layout and are excluded from search indexing until peer-reviewed research is published.
          </p>
        </div>

        {/* Tier 1: Lead Sample Academic Article Preview */}
        {leadArticle && (
          <article className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch border-b border-stone-200 pb-10">
            <a
              href={getArtopediaArticlePath(leadArticle.slug)}
              onClick={(e) => renderArticleLink(leadArticle, e)}
              className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden bg-[#EFECE6] group block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]"
              aria-label={`Open article preview: ${leadArticle.title}`}
            >
              <ArticleMedia
                src={leadArticle.coverImage}
                alt={leadArticle.coverImageAlt}
                className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </a>

            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <span className="font-semibold uppercase tracking-[0.14em] text-[#9A5B32]">
                  {leadArticle.isSamplePreview
                    ? 'Sample Template Preview'
                    : EDITORIAL_STATUS_MAP[leadArticle.editorialStatus].label}
                </span>
                <span aria-hidden="true">·</span>
                <span>{ARTICLE_TYPE_LABELS[leadArticle.articleType]}</span>
                {leadVolume && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{leadVolume.volumeNumber}</span>
                  </>
                )}
              </div>

              <h3 className="mt-3 text-2xl sm:text-3xl font-bold text-[#0B1E38] leading-snug tracking-tight text-balance">
                <a
                  href={getArtopediaArticlePath(leadArticle.slug)}
                  onClick={(e) => renderArticleLink(leadArticle, e)}
                  className="hover:text-[#0E7490] transition-colors"
                >
                  {leadArticle.title}
                </a>
              </h3>

              <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed">
                {leadArticle.abstract.summary}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-stone-500 font-mono">
                <span>{leadArticle.id}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.sections.filter((s) => s.enabled).length} Enabled Sections</span>
                <span aria-hidden="true">·</span>
                <span>APA 7th / Chicago</span>
              </div>

              <div className="mt-7">
                <a
                  href={getArtopediaArticlePath(leadArticle.slug)}
                  onClick={(e) => renderArticleLink(leadArticle, e)}
                  className="inline-flex items-center gap-2 bg-[#0B1E38] hover:bg-[#071A48] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-white onboarding-white-text transition-colors whitespace-nowrap"
                >
                  <span>Open Academic Article Template</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </article>
        )}

        {/* Tier 2: Companion Discipline Template Previews */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {secondaryArticles.map((article) => {
            const vol = VOLUME_BY_ID.get(article.volumeId);
            const path = getArtopediaArticlePath(article.slug);
            return (
              <article
                key={article.id}
                className="group flex flex-col border border-stone-200/90 bg-[#FAF9F6]"
              >
                <a
                  href={path}
                  onClick={(e) => renderArticleLink(article, e)}
                  className="relative aspect-[16/9] w-full overflow-hidden bg-[#EFECE6] block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]"
                  aria-label={`Open article preview: ${article.title}`}
                >
                  <ArticleMedia
                    src={article.coverImage}
                    alt={article.coverImageAlt}
                    className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </a>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
                    <span className="font-semibold text-[#9A5B32]">
                      Sample Template Preview
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ARTICLE_TYPE_LABELS[article.articleType]}</span>
                    {vol && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{vol.volumeNumber}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 text-xl font-bold text-[#0B1E38] leading-snug group-hover:text-[#0E7490] transition-colors">
                    <a href={path} onClick={(e) => renderArticleLink(article, e)}>
                      {article.title}
                    </a>
                  </h3>

                  <p className="mt-2.5 text-sm text-stone-600 leading-relaxed line-clamp-3">
                    {article.abstract.summary}
                  </p>

                  <div className="mt-auto pt-5 flex items-center justify-between gap-3">
                    <a
                      href={path}
                      onClick={(e) => renderArticleLink(article, e)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors whitespace-nowrap"
                    >
                      <span>Open Article Preview</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </a>
                    <span className="font-mono text-[11px] text-stone-500">
                      {article.id}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
