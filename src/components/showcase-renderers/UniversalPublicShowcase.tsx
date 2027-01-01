import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  Film,
  Layers,
  MapPin,
  Maximize2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CreatorProfile } from '../../types';
import {
  getExternalLinkActionLabel,
  isSafeEmbedUrl,
  sanitizeExternalHttpUrl,
} from '../../utils/mediaLinks';
import {
  groupResolvedShowcaseItems,
  PRESENTATION_SECTIONS,
  ResolvedShowcaseItem,
  resolveShowcasePresentation,
  ShowcasePresentationType,
} from '../../utils/showcaseRendererResolver';
import { ExternalMediaPreview } from '../ExternalMediaPreview';
import { MusicAudioRenderer } from './MusicAudioRenderer';
import { PerformanceStageRenderer, VideoReelRenderer } from './VideoPerformanceRenderers';
import {
  ArtworkGalleryRenderer,
  ChefCulinaryRenderer,
  MakeupTransformationRenderer,
  PhotographyPortfolioRenderer,
} from './VisualMediaRenderers';
import {
  DesignDigitalRenderer,
  ProductServiceRenderer,
  WritingArticleRenderer,
} from './EditorialProjectRenderers';
import {
  buildLightboxImagesForItem,
  LightboxImageItem,
  UniversalImageLightbox,
} from './UniversalImageLightbox';

const INITIAL_LIMIT_BY_TYPE: Record<ShowcasePresentationType, number> = {
  music_audio: 5,
  film_creator: 3,
  video_reel: 3,
  performance_stage: 4,
  artwork_gallery: 6,
  photography_portfolio: 6,
  makeup_transformation: 4,
  culinary_chef: 4,
  design_digital: 4,
  writing_article: 3,
  product_service: 6,
};

interface UniversalPublicShowcaseProps {
  creator: CreatorProfile;
}

export const UniversalPublicShowcase: React.FC<UniversalPublicShowcaseProps> = ({ creator }) => {
  const { creations } = useApp();
  const [activeSectionFilter, setActiveSectionFilter] = useState<'all' | ShowcasePresentationType>(
    'all'
  );
  const [collapsedSections, setCollapsedSections] = useState<
    Partial<Record<ShowcasePresentationType, boolean>>
  >({});
  const [visibleCounts, setVisibleCounts] = useState<
    Partial<Record<ShowcasePresentationType, number>>
  >({});
  const [selectedDetail, setSelectedDetail] = useState<ResolvedShowcaseItem | null>(null);
  const [detailSlideIndex, setDetailSlideIndex] = useState(0);
  const [detailImgFailed, setDetailImgFailed] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    images: LightboxImageItem[];
    initialIndex: number;
  } | null>(null);

  const detailSavedScrollYRef = useRef<number>(0);

  const artistName = creator.artistName || creator.name || 'Artist';

  const resolvedItems = useMemo(() => {
    const published = creations
      .filter(
        (item) =>
          item.creatorId === creator.id && (item.publishStatus || 'published') !== 'draft'
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0).getTime() -
          new Date(a.updatedAt || a.createdAt || 0).getTime()
      );
    return published.map((item) => resolveShowcasePresentation(item, creator.primaryCategory));
  }, [creations, creator.id, creator.primaryCategory]);

  const groups = useMemo(() => groupResolvedShowcaseItems(resolvedItems), [resolvedItems]);

  const visibleGroups = useMemo(() => {
    if (activeSectionFilter === 'all') return groups;
    return groups.filter((g) => g.meta.type === activeSectionFilter);
  }, [groups, activeSectionFilter]);

  useEffect(() => {
    if (
      activeSectionFilter !== 'all' &&
      !groups.some((g) => g.meta.type === activeSectionFilter)
    ) {
      setActiveSectionFilter('all');
    }
  }, [groups, activeSectionFilter]);

  // Reset per-profile state cleanly when switching artists
  useEffect(() => {
    setCollapsedSections({});
    setVisibleCounts({});
    setActiveSectionFilter('all');
    setSelectedDetail(null);
    setLightboxState(null);
  }, [creator.id]);

  useEffect(() => {
    setDetailImgFailed(false);
  }, [selectedDetail?.raw.id, detailSlideIndex]);

  // Lock background scroll for Video / Article / Detail overlays and restore exact scroll position on close
  const isDetailOpen = Boolean(selectedDetail);
  useEffect(() => {
    if (!isDetailOpen) return;
    detailSavedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = prevOverflow;
      window.scrollTo(0, detailSavedScrollYRef.current);
    };
  }, [isDetailOpen]);

  // Keyboard navigation for detail modals (paused when Lightbox is open on top)
  useEffect(() => {
    if (!selectedDetail || lightboxState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedDetail(null);
      } else if (e.key === 'ArrowLeft' && selectedDetail.images.length > 1) {
        setDetailSlideIndex((prev) =>
          prev === 0 ? selectedDetail.images.length - 1 : prev - 1
        );
      } else if (e.key === 'ArrowRight' && selectedDetail.images.length > 1) {
        setDetailSlideIndex((prev) =>
          prev === selectedDetail.images.length - 1 ? 0 : prev + 1
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedDetail, lightboxState]);

  const openDetail = (item: ResolvedShowcaseItem, initialImageIndex = 0) => {
    setDetailSlideIndex(initialImageIndex);
    setSelectedDetail(item);
  };

  const openLightbox = (images: LightboxImageItem[], initialIndex = 0) => {
    if (images.length === 0) return;
    setLightboxState({ images, initialIndex });
  };

  const toggleSectionCollapse = (type: ShowcasePresentationType) => {
    setCollapsedSections((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const handleLoadMore = (type: ShowcasePresentationType) => {
    const step = INITIAL_LIMIT_BY_TYPE[type] || 4;
    setVisibleCounts((prev) => ({
      ...prev,
      [type]: (prev[type] ?? step) + step,
    }));
  };

  if (resolvedItems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-[#FAF8F4]/70 px-6 py-12 text-center">
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-[#E5DEC9] text-[#0B556A]">
          <Layers className="w-5 h-5" />
        </div>
        <h3 className="font-serif text-lg font-semibold text-[#0B1E38]">
          No published showcase works yet
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">
          {artistName} has not published works to their public showcase yet.
        </p>
      </div>
    );
  }

  const renderGroupContent = (type: ShowcasePresentationType, items: ResolvedShowcaseItem[]) => {
    switch (type) {
      case 'music_audio':
        // Music strictly uses the Music Player (never an image lightbox)
        return (
          <MusicAudioRenderer
            items={items}
            artistName={artistName}
            onOpenDetail={(it) => openDetail(it, 0)}
          />
        );
      case 'film_creator':
      case 'video_reel':
        // Videos strictly use inline video playback or the dedicated Video Viewer (never an image lightbox)
        return (
          <VideoReelRenderer
            items={items}
            onOpenDetail={(it) => openDetail(it, 0)}
          />
        );
      case 'performance_stage':
        return (
          <PerformanceStageRenderer
            items={items}
            onOpenDetail={(it) => openDetail(it, 0)}
            onOpenLightbox={openLightbox}
          />
        );
      case 'artwork_gallery':
        return (
          <ArtworkGalleryRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
      case 'photography_portfolio':
        return (
          <PhotographyPortfolioRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
      case 'makeup_transformation':
        return (
          <MakeupTransformationRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
      case 'culinary_chef':
        return (
          <ChefCulinaryRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
      case 'writing_article':
        // Articles strictly use the dedicated Reading View (never an image lightbox)
        return (
          <WritingArticleRenderer
            items={items}
            artistName={artistName}
            onOpenDetail={(it) => openDetail(it, 0)}
          />
        );
      case 'design_digital':
        return (
          <DesignDigitalRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
      case 'product_service':
        return (
          <ProductServiceRenderer
            items={items}
            onOpenDetail={openDetail}
            onOpenLightbox={openLightbox}
          />
        );
    }
  };

  const renderDedicatedOverlay = () => {
    if (!selectedDetail) return null;

    // 1. Dedicated Video & Reels Viewer (never an image lightbox)
    if (
      selectedDetail.presentation === 'video_reel' ||
      selectedDetail.presentation === 'film_creator'
    ) {
      const canSafelyEmbed = Boolean(
        selectedDetail.canEmbed && isSafeEmbedUrl(selectedDetail.embedUrl)
      );
      const hasDirectVideo = Boolean(selectedDetail.directVideoUrl);
      const safeExternalUrl = sanitizeExternalHttpUrl(
        selectedDetail.primaryExternalLink?.external_url || selectedDetail.projectLink
      );
      const externalActionLabel = selectedDetail.platform
        ? getExternalLinkActionLabel(selectedDetail.platform, 'video')
        : 'Open Original';

      return (
        <div
          className="fixed inset-0 z-[105] flex flex-col text-white"
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-video-viewer-title"
          style={{
            backgroundColor: 'rgba(8, 11, 16, 0.96)',
            color: '#ffffff',
            paddingTop: 'env(safe-area-inset-top)',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 shrink-0">
            <div className="min-w-0 flex items-center gap-2 text-xs sm:text-sm text-white/75">
              <Film className="w-4 h-4 text-[#DFC686] shrink-0" />
              <span className="font-semibold text-white truncate">
                {selectedDetail.platform ||
                  (selectedDetail.isVerticalVideo ? 'Vertical Reel' : 'Video Viewer')}
              </span>
              {selectedDetail.duration && (
                <>
                  <span className="text-white/40">·</span>
                  <span className="tabular-nums text-white/65">{selectedDetail.duration}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {safeExternalUrl && (
                <a
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  <span className="hidden sm:inline">{externalActionLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="inline-flex items-center justify-center rounded-lg bg-white/12 p-2 text-white hover:bg-white/22 transition cursor-pointer"
                aria-label="Close video viewer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Centered Responsive Video Stage (16:9 Landscape or 9:16 Portrait) */}
          <div
            className="flex flex-1 min-h-0 flex-col items-center justify-center overflow-y-auto px-4 py-5 sm:px-8"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedDetail(null);
            }}
          >
            <div
              className={`w-full overflow-hidden rounded-2xl border border-white/12 bg-black shadow-2xl ${
                selectedDetail.isVerticalVideo
                  ? 'max-w-[360px] aspect-[9/16] max-h-[70vh]'
                  : 'max-w-4xl aspect-video'
              }`}
            >
              {hasDirectVideo && selectedDetail.directVideoUrl ? (
                <video
                  src={selectedDetail.directVideoUrl}
                  poster={selectedDetail.coverImage || undefined}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain bg-black"
                />
              ) : canSafelyEmbed && selectedDetail.embedUrl ? (
                <iframe
                  src={selectedDetail.embedUrl}
                  title={selectedDetail.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                  <Film className="w-10 h-10 text-[#DFC686]" />
                  <p className="text-sm text-white/80 max-w-sm">
                    This video opens directly on {selectedDetail.platform || 'its source platform'}.
                  </p>
                  {safeExternalUrl && (
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B556A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E6D87] transition"
                    >
                      <span>{externalActionLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 w-full max-w-4xl space-y-1.5 text-left">
              <h3
                id="public-video-viewer-title"
                className="font-serif text-lg sm:text-xl font-bold text-white"
              >
                {selectedDetail.title}
              </h3>
              <p className="text-xs text-white/60">
                By {artistName} · {selectedDetail.publishedDateLabel}
                {selectedDetail.credits ? ` · ${selectedDetail.credits}` : ''}
              </p>
              {selectedDetail.description && (
                <p className="pt-1 text-sm leading-relaxed text-white/80 max-w-[68ch] whitespace-pre-line">
                  {selectedDetail.description}
                </p>
              )}
            </div>
          </div>
        </div>
      );
    }

    // 2. Dedicated Writing / Article Reading View (clean, focused reading experience)
    if (selectedDetail.presentation === 'writing_article') {
      const safeExternalUrl = sanitizeExternalHttpUrl(
        selectedDetail.primaryExternalLink?.external_url || selectedDetail.projectLink
      );

      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/75 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="public-article-reader-title"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="flex h-full sm:h-auto sm:max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden bg-[#FAF8F4] sm:rounded-2xl sm:border sm:border-stone-200 shadow-2xl"
            style={{
              paddingTop: 'env(safe-area-inset-top)',
              paddingBottom: 'env(safe-area-inset-bottom)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Clean Reader Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3 sm:px-6 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs sm:text-sm font-semibold text-[#0B1E38] hover:bg-stone-100 transition cursor-pointer"
                aria-label="Back to showcase"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>

              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7422]">
                {selectedDetail.platform && selectedDetail.platform !== 'Website'
                  ? selectedDetail.platform
                  : 'Article'}
              </span>

              <div className="flex items-center gap-1.5">
                {safeExternalUrl && (
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-[#0B556A] transition"
                    aria-label="Open original article"
                    title="Open Original Article"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedDetail(null)}
                  className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 hover:text-[#0B1E38] transition cursor-pointer"
                  aria-label="Close article reader"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Editorial Reading Surface */}
            <article className="flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-8">
              <div className="mx-auto max-w-[65ch] space-y-5">
                {selectedDetail.coverImage && (
                  <div className="overflow-hidden rounded-xl border border-stone-200 bg-[#EFEADF]">
                    <img
                      src={resolveSafeImageUrl(selectedDetail.coverImage)}
                      alt={selectedDetail.title}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="max-h-[340px] w-full object-cover"
                    />
                  </div>
                )}

                <header className="space-y-2.5 border-b border-stone-200/80 pb-5">
                  <h2
                    id="public-article-reader-title"
                    className="font-serif text-2xl sm:text-3xl font-bold leading-tight text-[#0B1E38]"
                  >
                    {selectedDetail.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-stone-500">
                    <span className="font-semibold text-[#0B1E38]">By {artistName}</span>
                    <span>·</span>
                    <span>{selectedDetail.publishedDateLabel}</span>
                    {selectedDetail.readingTimeMinutes && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{selectedDetail.readingTimeMinutes} min read</span>
                        </span>
                      </>
                    )}
                  </div>
                </header>

                {selectedDetail.description && (
                  <p className="font-serif text-base sm:text-lg leading-relaxed text-stone-700 italic">
                    {selectedDetail.description}
                  </p>
                )}

                {selectedDetail.articleBody && (
                  <div className="whitespace-pre-line font-serif text-base sm:text-[17px] leading-8 text-[#0B1E38]">
                    {selectedDetail.articleBody}
                  </div>
                )}

                {safeExternalUrl && (
                  <div className="pt-4 border-t border-stone-200/80">
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B556A] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#084152] transition"
                    >
                      <span>
                        {selectedDetail.platform === 'Medium'
                          ? 'Read Full Story on Medium'
                          : 'Read Original Article'}
                      </span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                )}
              </div>
            </article>
          </div>
        </div>
      );
    }

    // 3. Structured Detail Modal (Chef Recipes, Design Case Studies, Makeup Notes, Performances, Offerings, Music details)
    const safeSlideIdx = Math.min(
      detailSlideIndex,
      Math.max(0, selectedDetail.images.length - 1)
    );
    const safeProjectHref = sanitizeExternalHttpUrl(selectedDetail.projectLink);
    const showDedicatedExternalPlayers = selectedDetail.externalLinks.length > 0;
    const showDirectGallery =
      selectedDetail.images.length > 0 &&
      (!showDedicatedExternalPlayers ||
        selectedDetail.presentation === 'artwork_gallery' ||
        selectedDetail.presentation === 'photography_portfolio' ||
        selectedDetail.presentation === 'makeup_transformation' ||
        selectedDetail.presentation === 'culinary_chef' ||
        selectedDetail.presentation === 'design_digital' ||
        selectedDetail.presentation === 'product_service' ||
        selectedDetail.presentation === 'performance_stage');

    const launchGalleryLightbox = (startIndex: number) => {
      const imgs = buildLightboxImagesForItem(selectedDetail);
      if (imgs.length > 0) {
        openLightbox(imgs, startIndex);
      }
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/75 p-3 sm:p-6 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="public-showcase-detail-title"
        onClick={() => setSelectedDetail(null)}
      >
        <div
          className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-[#FAF8F4] px-5 sm:px-6 py-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                <span className="font-semibold text-[#0B556A]">
                  {PRESENTATION_SECTIONS[selectedDetail.presentation].label}
                </span>
                {selectedDetail.platform && (
                  <>
                    <span>·</span>
                    <span className="font-medium text-[#0B1E38]">{selectedDetail.platform}</span>
                  </>
                )}
                <span>·</span>
                <span>By {artistName}</span>
                <span>·</span>
                <span>{selectedDetail.publishedDateLabel}</span>
              </div>
              <h3
                id="public-showcase-detail-title"
                className="font-serif text-lg sm:text-2xl font-bold text-[#0B1E38] truncate"
              >
                {selectedDetail.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setSelectedDetail(null)}
              className="rounded-lg p-2 text-stone-500 hover:bg-stone-200/70 hover:text-[#0B1E38] transition cursor-pointer shrink-0"
              aria-label="Close detail view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {selectedDetail.directVideoUrl && (
              <div className="overflow-hidden rounded-xl border border-stone-200 bg-black">
                <video
                  src={selectedDetail.directVideoUrl}
                  poster={selectedDetail.coverImage || undefined}
                  controls
                  preload="metadata"
                  className="max-h-[480px] w-full object-contain"
                />
              </div>
            )}

            {selectedDetail.directAudioUrl && (
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4">
                <audio
                  src={selectedDetail.directAudioUrl}
                  controls
                  preload="metadata"
                  className="w-full"
                />
              </div>
            )}

            {showDedicatedExternalPlayers && (
              <div className="space-y-4">
                {selectedDetail.externalLinks.map((link) => (
                  <ExternalMediaPreview
                    key={link.id}
                    item={link}
                    allowDirectEmbed={true}
                  />
                ))}
              </div>
            )}

            {/* Embedded Image Gallery — Click any image to inspect full-screen with pinch-zoom & swipe */}
            {showDirectGallery && (
              <div className="space-y-3">
                <div className="group relative overflow-hidden rounded-xl border border-stone-200 bg-[#111827]">
                  {detailImgFailed ? (
                    <div className="flex flex-col items-center justify-center py-14 px-6 text-center text-white/75">
                      <p className="text-sm font-medium">Image preview unavailable</p>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => launchGalleryLightbox(safeSlideIdx)}
                        className="block w-full cursor-zoom-in"
                        aria-label="Inspect full-screen in Lightbox"
                      >
                        <img
                          key={selectedDetail.images[safeSlideIdx]}
                          src={resolveSafeImageUrl(selectedDetail.images[safeSlideIdx])}
                          alt={`${selectedDetail.title} — image ${safeSlideIdx + 1}`}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => setDetailImgFailed(true)}
                          className="mx-auto max-h-[460px] w-full object-contain"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => launchGalleryLightbox(safeSlideIdx)}
                        className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38]/80 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs hover:bg-[#0B1E38] transition cursor-pointer"
                        aria-label="Open full-screen viewer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Full Screen</span>
                      </button>
                    </>
                  )}

                  {selectedDetail.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailSlideIndex((prev) =>
                            prev === 0 ? selectedDetail.images.length - 1 : prev - 1
                          )
                        }
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#0B1E38] shadow hover:bg-white cursor-pointer"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailSlideIndex((prev) =>
                            prev === selectedDetail.images.length - 1 ? 0 : prev + 1
                          )
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#0B1E38] shadow hover:bg-white cursor-pointer"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <span className="absolute bottom-3 right-3 rounded-md bg-[#0B1E38]/80 px-2.5 py-1 text-xs font-medium text-white">
                        {safeSlideIdx + 1} / {selectedDetail.images.length}
                      </span>
                    </>
                  )}
                </div>

                {selectedDetail.images.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {selectedDetail.images.map((src, idx) => (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() => setDetailSlideIndex(idx)}
                        className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                          idx === safeSlideIdx
                            ? 'border-[#0B556A]'
                            : 'border-transparent opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={resolveSafeImageUrl(src)}
                          alt={`Frame ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(selectedDetail.medium ||
              selectedDetail.dimensions ||
              selectedDetail.eventDate ||
              selectedDetail.venue ||
              selectedDetail.pricing ||
              selectedDetail.cameraMeta ||
              selectedDetail.credits ||
              selectedDetail.readingTimeMinutes) && (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 text-sm">
                {selectedDetail.medium && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Medium / Discipline
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.medium}
                    </dd>
                  </div>
                )}
                {selectedDetail.dimensions && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Dimensions
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.dimensions}
                    </dd>
                  </div>
                )}
                {selectedDetail.eventDate && (
                  <div>
                    <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Date</span>
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.eventDate}
                    </dd>
                  </div>
                )}
                {selectedDetail.venue && (
                  <div>
                    <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Venue / Location</span>
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.venue}
                    </dd>
                  </div>
                )}
                {selectedDetail.pricing && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Pricing
                    </dt>
                    <dd className="mt-0.5 font-semibold text-[#0B556A]">
                      {selectedDetail.pricing}
                    </dd>
                  </div>
                )}
                {selectedDetail.cameraMeta && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Camera &amp; Optics
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.cameraMeta}
                    </dd>
                  </div>
                )}
                {selectedDetail.credits && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Credits
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.credits}
                    </dd>
                  </div>
                )}
                {selectedDetail.readingTimeMinutes && (
                  <div>
                    <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Reading Time</span>
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#0B1E38]">
                      {selectedDetail.readingTimeMinutes} min read
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {selectedDetail.description && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700 max-w-[68ch]">
                {selectedDetail.description}
              </p>
            )}

            {selectedDetail.articleBody && (
              <div className="border-t border-stone-200 pt-5">
                <div className="mx-auto max-w-[65ch] whitespace-pre-line font-serif text-base leading-8 text-[#0B1E38]">
                  {selectedDetail.articleBody}
                </div>
              </div>
            )}

            {selectedDetail.projectDetails && (
              <div className="space-y-1.5 border-t border-stone-200 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  Project Details &amp; Tools
                </h4>
                <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                  {selectedDetail.projectDetails}
                </p>
              </div>
            )}

            {selectedDetail.instructions && (
              <div className="space-y-2 border-t border-stone-200 pt-5">
                <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                  {selectedDetail.presentation === 'culinary_chef'
                    ? 'Ingredients & Preparation Steps'
                    : 'Process & Instructions'}
                </h4>
                <div className="whitespace-pre-line rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 text-sm leading-relaxed text-stone-800">
                  {selectedDetail.instructions}
                </div>
              </div>
            )}

            {safeProjectHref && !showDedicatedExternalPlayers && (
              <div>
                <a
                  href={safeProjectHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B556A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#084152] transition"
                >
                  <span>Open Original Content</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-w-0 max-w-full space-y-6 sm:space-y-7">
      {/* Sticky Multi-Format Navigation Strip (always visible while browsing & preserved when closing viewers) */}
      {groups.length > 1 && (
        <div
          className="sticky top-16 z-20 -mx-1 flex items-center gap-x-4 sm:gap-x-5 overflow-x-auto border-b border-stone-200 bg-white/95 px-1 pt-1.5 pb-2.5 backdrop-blur-xs"
          role="tablist"
          aria-label="Filter showcase by presentation format"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSectionFilter === 'all'}
            onClick={() => setActiveSectionFilter('all')}
            className={`shrink-0 pb-1 text-xs sm:text-sm font-semibold transition border-b-2 cursor-pointer ${
              activeSectionFilter === 'all'
                ? 'border-[#0B556A] text-[#0B1E38]'
                : 'border-transparent text-stone-500 hover:text-[#0B1E38]'
            }`}
          >
            All ({resolvedItems.length})
          </button>
          {groups.map((group) => (
            <button
              key={group.meta.type}
              type="button"
              role="tab"
              aria-selected={activeSectionFilter === group.meta.type}
              onClick={() => {
                setActiveSectionFilter(group.meta.type);
                setCollapsedSections((prev) => ({ ...prev, [group.meta.type]: false }));
              }}
              className={`shrink-0 pb-1 text-xs sm:text-sm font-semibold transition border-b-2 cursor-pointer ${
                activeSectionFilter === group.meta.type
                  ? 'border-[#0B556A] text-[#0B1E38]'
                  : 'border-transparent text-stone-500 hover:text-[#0B1E38]'
              }`}
            >
              {group.meta.label} ({group.items.length})
            </button>
          ))}
        </div>
      )}

      {/* Compact, Collapsible Discipline-Aware & Media-Aware Showcase Sections */}
      <div className="space-y-7 sm:space-y-8">
        {visibleGroups.map((group) => {
          const sectionType = group.meta.type;
          const isCollapsed =
            activeSectionFilter === 'all' &&
            groups.length > 1 &&
            Boolean(collapsedSections[sectionType]);
          const initialLimit = INITIAL_LIMIT_BY_TYPE[sectionType] || 4;
          const currentLimit = visibleCounts[sectionType] ?? initialLimit;
          const displayedItems = group.items.slice(0, currentLimit);
          const remainingCount = Math.max(0, group.items.length - displayedItems.length);
          const showHeader = groups.length > 1 || activeSectionFilter !== 'all';

          return (
            <section key={sectionType} className="min-w-0 space-y-3.5 sm:space-y-4">
              {showHeader && (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9E7422] truncate">
                      {group.meta.eyebrow}
                    </p>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0B1E38] truncate">
                      {group.meta.label}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-xs font-medium text-stone-400 tabular-nums">
                      {group.items.length} {group.items.length === 1 ? 'work' : 'works'}
                    </span>
                    {activeSectionFilter === 'all' && groups.length > 1 && (
                      <button
                        type="button"
                        onClick={() => toggleSectionCollapse(sectionType)}
                        aria-expanded={!isCollapsed}
                        className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-[#FAF8F4] px-2.5 py-1 text-xs font-medium text-stone-600 hover:border-[#0B556A] hover:text-[#0B556A] transition cursor-pointer"
                      >
                        <span>{isCollapsed ? 'Expand' : 'Collapse'}</span>
                        {isCollapsed ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronUp className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Do not render collapsed section children or media players in the DOM */}
              {!isCollapsed && (
                <div className="space-y-4">
                  {renderGroupContent(sectionType, displayedItems)}

                  {remainingCount > 0 && (
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => handleLoadMore(sectionType)}
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-[#FAF8F4] px-4 py-2 text-xs font-semibold text-[#0B1E38] hover:border-[#0B556A] hover:text-[#0B556A] transition cursor-pointer"
                      >
                        <span>
                          Load More {group.meta.label} ({remainingCount} remaining)
                        </span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Dedicated Content-Specific Overlays (Video Viewer, Article Reading View, or Structured Detail View) */}
      {typeof document !== 'undefined' && selectedDetail
        ? createPortal(renderDedicatedOverlay(), document.body)
        : null}

      {/* Reusable Full-Screen Universal Image Lightbox (Visual Art, Photography, Craft, Makeup, Design, Chef Food Galleries) */}
      <UniversalImageLightbox
        isOpen={Boolean(lightboxState)}
        images={lightboxState?.images || []}
        initialIndex={lightboxState?.initialIndex || 0}
        onClose={() => setLightboxState(null)}
      />
    </div>
  );
};
