import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FolderTree,
  Home,
  Link2,
} from 'lucide-react';
import {
  ARTOPEDIA_BASE_PATH,
  ArtopediaVolumeConfig,
  getAdjacentArtopediaVolumes,
  getRelatedArtopediaVolumes,
} from '../../data/artopediaVolumesConfig';
import {
  ENTITY_KIND_LABELS,
  getArtopediaDisciplinePath,
  getCrossVolumeRelatedDisciplinesForVolume,
  getTaxonomyStatsForVolume,
} from '../../data/artopediaClassification';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';
import { ArtopediaVolumeNav } from './ArtopediaVolumeNav';
import { ArtopediaClassificationExplorer } from './ArtopediaClassificationExplorer';

interface ArtopediaVolumePageProps {
  volume: ArtopediaVolumeConfig;
  initialDisciplineId?: string | null;
  onSelectVolume: (slug: string) => void;
  onSelectDiscipline: (volumeSlug: string, disciplineSlug: string) => void;
  onNavigateArtopediaHome: () => void;
  onNavigateSiteHome: () => void;
}

const RelatedVolumeThumbnail: React.FC<{
  volume: ArtopediaVolumeConfig;
}> = ({ volume }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !volume.image) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#ECE8E0] text-[#0B1E38]/60">
        <ArtopediaVolumeIcon icon={volume.icon} className="h-6 w-6 text-[#0E7490]" />
        <span className="text-[11px] font-bold uppercase tracking-[0.16em]">
          {volume.volumeNumber}
        </span>
      </div>
    );
  }

  return (
    <img
      src={volume.image}
      alt={volume.imageAlt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
};

/**
 * Reusable Volume Listing / Detail Page Template shared across all 15 Artopedia volumes.
 * Sections:
 *   A. Breadcrumb navigation (Home > Artopedia > Volume Name)
 *   B. Volume hero section (volume number, title, large representative artwork, academic intro, scope)
 *   C. About this volume (editorial scope and knowledge areas covered)
 *   D. Explore disciplines (renders populated disciplines or clean empty state until Phase 5)
 *   E. Related volumes (curated links to relevant volumes from the other 14 categories)
 *   F. Navigation (Back to Artopedia, Previous volume, Next volume + 15-volume rail)
 */
export const ArtopediaVolumePage: React.FC<ArtopediaVolumePageProps> = ({
  volume,
  initialDisciplineId = null,
  onSelectVolume,
  onSelectDiscipline,
  onNavigateArtopediaHome,
  onNavigateSiteHome,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [volume.id]);

  const { prev, next } = getAdjacentArtopediaVolumes(volume.slug);
  const relatedVolumes = getRelatedArtopediaVolumes(volume);
  const taxonomyStats = getTaxonomyStatsForVolume(volume.id);
  const crossVolumeDisciplines = getCrossVolumeRelatedDisciplinesForVolume(volume.id, 8);

  return (
    <div className="w-full bg-[#F8F6F1] text-[#0B1E38]">
      {/* ================================================================= */}
      {/* A. BREADCRUMB NAVIGATION (Home > Artopedia > Volume Name)         */}
      {/* ================================================================= */}
      <div className="border-b border-stone-200/90 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 min-w-0 text-stone-500"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSiteHome();
              }}
              className="inline-flex items-center gap-1 font-medium text-stone-600 hover:text-[#0B1E38] transition-colors shrink-0"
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
              className="font-semibold text-[#0B1E38] hover:text-[#0E7490] transition-colors shrink-0"
            >
              Artopedia
            </a>
            <ChevronRight className="h-3.5 w-3.5 text-stone-300 shrink-0" aria-hidden="true" />
            <span
              aria-current="page"
              className="truncate font-semibold text-[#0E7490]"
            >
              {volume.title}
            </span>
          </nav>

          <a
            href={ARTOPEDIA_BASE_PATH}
            onClick={(e) => {
              e.preventDefault();
              onNavigateArtopediaHome();
            }}
            className="inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Artopedia</span>
          </a>
        </div>
      </div>

      {/* Main Responsive Encyclopedia Shell */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Sticky 15-Volume Navigation Rail (Desktop) / Collapsible Switcher (Mobile) */}
          <div className="lg:col-span-3">
            <ArtopediaVolumeNav
              variant="rail"
              activeVolumeSlug={volume.slug}
              onSelectVolume={onSelectVolume}
              onSelectHome={onNavigateArtopediaHome}
            />
          </div>

          {/* Right Primary Editorial Reading Column */}
          <article className="lg:col-span-9 space-y-10">
            {/* =============================================================== */}
            {/* B. VOLUME HERO SECTION                                          */}
            {/* =============================================================== */}
            <header className="bg-white border border-stone-200/90 overflow-hidden">
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-stone-500 tabular-nums">
                  <ArtopediaVolumeIcon icon={volume.icon} className="h-4 w-4 text-[#0E7490]" />
                  <span className="uppercase tracking-[0.18em] font-bold text-[#0E7490]">
                    {volume.volumeNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Volume {String(volume.order).padStart(2, '0')} of 15</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#9A5B32]">{volume.publicationStatus}</span>
                </div>

                <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-4xl sm:text-5xl lg:text-[54px] text-[#0B1E38] leading-[1.06] tracking-tight text-balance">
                  {volume.title}
                </h1>

                {/* Short Description of Volume Scope */}
                <p className="mt-4 text-base sm:text-lg font-medium text-[#0B1E38]/85 leading-relaxed max-w-3xl">
                  {volume.description}
                </p>

                {/* Large Representative Cover Artwork */}
                <figure className="mt-7">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#ECE8E0] border border-stone-200/90">
                    {!heroImgFailed && volume.image ? (
                      <img
                        src={volume.image}
                        alt={volume.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImgFailed(true)}
                        className="block h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-8 text-[#0B1E38]/60">
                        <ArtopediaVolumeIcon icon={volume.icon} className="h-10 w-10 text-[#0E7490]" />
                        <span className="text-xs font-bold uppercase tracking-[0.2em]">
                          {volume.volumeNumber} — {volume.title}
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <span>{volume.imageCaption}</span>
                    <span className="font-mono text-stone-400">{volume.routePath}</span>
                  </figcaption>
                </figure>

                {/* Academic Introduction */}
                <div className="mt-7 pt-7 border-t border-stone-200/80 max-w-3xl">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                    Academic Introduction
                  </p>
                  <p className="mt-3 text-base text-stone-700 leading-[1.78]">
                    {volume.academicIntroduction}
                  </p>
                </div>
              </div>
            </header>

            {/* =============================================================== */}
            {/* C. ABOUT THIS VOLUME                                            */}
            {/* =============================================================== */}
            <section
              aria-labelledby="about-this-volume-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10"
            >
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                <div className="xl:col-span-7">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                    Curatorial Scope
                  </p>
                  <h2
                    id="about-this-volume-heading"
                    className="mt-2 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] tracking-tight"
                  >
                    About This Volume
                  </h2>
                  <p className="mt-4 text-sm sm:text-base text-stone-700 leading-[1.75]">
                    {volume.aboutVolume}
                  </p>
                  <p className="mt-3 text-sm text-stone-500 leading-relaxed">
                    {volume.scopeNote}
                  </p>
                </div>

                <div className="xl:col-span-5 xl:border-l xl:border-stone-200 xl:pl-8">
                  <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-stone-500">
                    Knowledge Areas Covered
                  </h3>
                  <ul className="mt-3.5 divide-y divide-stone-100 text-sm text-stone-800">
                    {volume.knowledgeAreas.map((area, idx) => (
                      <li key={area} className="py-2.5 flex items-baseline gap-3">
                        <span className="text-xs font-bold text-[#0E7490] tabular-nums shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="leading-snug">{area}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* =============================================================== */}
            {/* D. EXPLORE DISCIPLINES (L1–L6 GLOBAL CLASSIFICATION SYSTEM)     */}
            {/* =============================================================== */}
            <section
              id="volume-disciplines"
              aria-labelledby="explore-disciplines-heading"
              className="bg-white border border-stone-200/90 p-6 sm:p-8 lg:p-10 scroll-mt-20"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                    <FolderTree className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Global Art Discipline Classification System</span>
                  </div>
                  <h2
                    id="explore-disciplines-heading"
                    className="mt-2 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] tracking-tight"
                  >
                    Explore Disciplines
                  </h2>
                </div>
                <p className="text-xs font-semibold text-stone-500 tabular-nums">
                  {volume.volumeNumber} · {taxonomyStats.majorDisciplineCount} Major Disciplines (L2 – {taxonomyStats.maxDepthLevel})
                </p>
              </div>

              <ArtopediaClassificationExplorer
                mode="volume"
                volume={volume}
                initialDisciplineId={initialDisciplineId}
                onOpenDiscipline={onSelectDiscipline}
              />

              {/* Cross-Volume Related Disciplines Links */}
              {crossVolumeDisciplines.length > 0 && (
                <div className="mt-8 pt-6 border-t border-stone-200">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490]">
                      <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Related Disciplines Across Other Volumes</span>
                    </div>
                    <span className="text-xs text-stone-500">
                      Canonical cross-volume links (no duplicate records)
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {crossVolumeDisciplines.map(({ record, primaryVolume }) => {
                      const path = getArtopediaDisciplinePath(
                        primaryVolume.slug,
                        record.slug
                      );
                      return (
                        <a
                          key={record.id}
                          href={path}
                          onClick={(e) => {
                            e.preventDefault();
                            onSelectDiscipline(primaryVolume.slug, record.slug);
                          }}
                          className="group border border-stone-200 bg-[#FAF9F6] hover:border-[#0E7490] hover:bg-white p-3.5 transition-colors flex flex-col justify-between gap-2"
                        >
                          <div>
                            <span className="block text-[11px] font-mono text-stone-500 truncate">
                              {primaryVolume.volumeNumber} · {ENTITY_KIND_LABELS[record.entityKind]}
                            </span>
                            <span className="mt-0.5 block text-sm font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                              {record.title}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0E7490]">
                            <span>Explore</span>
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                          </span>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* =============================================================== */}
            {/* E. RELATED VOLUMES (FROM THE OTHER 14 CATEGORIES)               */}
            {/* =============================================================== */}
            {relatedVolumes.length > 0 && (
              <section aria-labelledby="related-volumes-heading" className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-stone-200">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
                      Cross-Disciplinary Connections
                    </p>
                    <h2
                      id="related-volumes-heading"
                      className="mt-1.5 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] tracking-tight"
                    >
                      Related Volumes
                    </h2>
                  </div>
                  <p className="text-xs text-stone-500">
                    Companion volumes across the 15-volume encyclopedia
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {relatedVolumes.map((rel) => (
                    <article
                      key={rel.id}
                      className="group flex flex-col bg-white border border-stone-200/90 transition-colors hover:border-[#0B1E38]/35"
                    >
                      <a
                        href={rel.routePath}
                        onClick={(e) => {
                          e.preventDefault();
                          onSelectVolume(rel.slug);
                        }}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E7490]"
                        aria-label={`Open ${rel.volumeNumber}: ${rel.title}`}
                      >
                        <RelatedVolumeThumbnail volume={rel} />
                      </a>

                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#0E7490]">
                          <ArtopediaVolumeIcon icon={rel.icon} className="h-3.5 w-3.5 shrink-0" />
                          <span className="uppercase tracking-[0.16em]">
                            {rel.volumeNumber}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-lg font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors leading-snug">
                          <a
                            href={rel.routePath}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectVolume(rel.slug);
                            }}
                          >
                            {rel.title}
                          </a>
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-stone-600 leading-relaxed line-clamp-2">
                          {rel.description}
                        </p>
                        <div className="mt-auto pt-4">
                          <a
                            href={rel.routePath}
                            onClick={(e) => {
                              e.preventDefault();
                              onSelectVolume(rel.slug);
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors whitespace-nowrap"
                          >
                            <span>Explore Volume</span>
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* =============================================================== */}
            {/* F. NAVIGATION (BACK TO ARTOPEDIA, PREVIOUS VOLUME, NEXT VOLUME) */}
            {/* =============================================================== */}
            <nav
              aria-label="Volume Navigation"
              className="pt-4 border-t border-stone-200 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prev ? (
                  <a
                    href={prev.routePath}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectVolume(prev.slug);
                    }}
                    className="group flex flex-col bg-white border border-stone-200/90 p-5 hover:border-[#0B1E38]/40 transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-stone-500 group-hover:text-[#0E7490] transition-colors">
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Previous Volume · {prev.volumeNumber}</span>
                    </span>
                    <span className="mt-1.5 text-base font-bold text-[#0B1E38] flex items-center gap-2">
                      <ArtopediaVolumeIcon icon={prev.icon} className="h-4 w-4 text-[#0E7490]" />
                      <span>{prev.title}</span>
                    </span>
                  </a>
                ) : (
                  <div className="hidden sm:block" aria-hidden="true" />
                )}

                {next && (
                  <a
                    href={next.routePath}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectVolume(next.slug);
                    }}
                    className="group flex flex-col sm:items-end text-left sm:text-right bg-white border border-stone-200/90 p-5 hover:border-[#0B1E38]/40 transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-stone-500 group-hover:text-[#0E7490] transition-colors">
                      <span>Next Volume · {next.volumeNumber}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-1.5 text-base font-bold text-[#0B1E38] flex items-center gap-2">
                      <span>{next.title}</span>
                      <ArtopediaVolumeIcon icon={next.icon} className="h-4 w-4 text-[#0E7490]" />
                    </span>
                  </a>
                )}
              </div>

              <div className="flex justify-center pt-2">
                <a
                  href={ARTOPEDIA_BASE_PATH}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateArtopediaHome();
                  }}
                  className="inline-flex items-center gap-2 border border-[#0B1E38]/25 bg-white hover:border-[#0B1E38] hover:bg-[#0B1E38] hover:text-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-[#0B1E38] transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Back to Artopedia</span>
                </a>
              </div>
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
};
