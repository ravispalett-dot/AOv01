import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useState } from 'react';
import {
  Camera,
  ChefHat,
  ExternalLink,
  Images,
  Maximize2,
  Palette,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import { ResolvedShowcaseItem } from '../../utils/showcaseRendererResolver';
import { isSafeEmbedUrl, sanitizeExternalHttpUrl } from '../../utils/mediaLinks';
import {
  buildLightboxImagesForItem,
  buildPortfolioLightbox,
  LightboxImageItem,
} from './UniversalImageLightbox';

interface VisualRendererProps {
  items: ResolvedShowcaseItem[];
  onOpenDetail: (item: ResolvedShowcaseItem, initialImageIndex?: number) => void;
  onOpenLightbox?: (images: LightboxImageItem[], initialIndex?: number) => void;
}

/**
 * B. Artwork / Creative Work Gallery — Compact responsive masonry with progressive lazy loading
 */
export const ArtworkGalleryRenderer: React.FC<VisualRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const openArtworkLightbox = (item: ResolvedShowcaseItem) => {
    const payload = buildPortfolioLightbox(items, item, 0);
    if (onOpenLightbox && payload.images.length > 0 && !failedIds[item.raw.id]) {
      onOpenLightbox(payload.images, payload.initialIndex);
    } else {
      onOpenDetail(item, 0);
    }
  };

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 sm:gap-5 space-y-4 sm:space-y-5">
      {items.map((item) => {
        const hasImage = Boolean(item.coverImage && !failedIds[item.raw.id]);
        const safeExternalUrl = sanitizeExternalHttpUrl(
          item.primaryExternalLink?.external_url || item.projectLink
        );
        const specsLine = [item.medium, item.dimensions].filter(Boolean).join(' · ');

        return (
          <article
            key={item.raw.id}
            className="break-inside-avoid overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => openArtworkLightbox(item)}
              className="group relative block w-full overflow-hidden bg-[#F5F1E8] text-left cursor-pointer"
              aria-label={`View full-size ${item.title}`}
            >
              {hasImage && item.coverImage ? (
                <img
                  src={resolveSafeImageUrl(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedIds((prev) => ({ ...prev, [item.raw.id]: true }))}
                  className="block w-full h-auto max-h-[340px] sm:max-h-[380px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="aspect-[4/3] flex flex-col items-center justify-center p-5 text-center text-[#0B556A]">
                  <Palette className="w-6 h-6 mb-1.5" />
                  <span className="text-xs font-medium text-[#0B1E38]/70">{item.contentType}</span>
                </div>
              )}
              {hasImage && (
                <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B1E38] opacity-0 shadow transition-opacity group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              )}
            </button>

            <div className="p-3.5 sm:p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span className="font-semibold text-[#0B556A] truncate">
                  {specsLine || item.platform || 'Original Work'}
                </span>
                {item.images.length > 1 && (
                  <span className="inline-flex items-center gap-1 text-stone-500 shrink-0">
                    <Images className="w-3 h-3" />
                    <span>{item.images.length}</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => openArtworkLightbox(item)}
                className="text-left cursor-pointer"
              >
                <h4 className="font-serif text-base font-bold leading-snug text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-2">
                  {item.title}
                </h4>
              </button>

              {item.description && (
                <p className="text-xs leading-relaxed text-stone-600 line-clamp-2">
                  {item.description}
                </p>
              )}

              <div className="pt-1.5 flex items-center justify-between gap-2 text-xs text-stone-400">
                <span>{item.publishedDateLabel}</span>
                {safeExternalUrl ? (
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0B556A] hover:underline"
                  >
                    <span>Open Original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openArtworkLightbox(item)}
                    className="font-semibold text-[#0B556A] hover:underline cursor-pointer"
                  >
                    Full Size →
                  </button>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

/**
 * D. Photography Portfolio — Image-first compact responsive grid with fullscreen lightbox
 */
export const PhotographyPortfolioRenderer: React.FC<VisualRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const openPhotoLightbox = (item: ResolvedShowcaseItem) => {
    const payload = buildPortfolioLightbox(items, item, 0);
    if (onOpenLightbox && payload.images.length > 0 && !failedIds[item.raw.id]) {
      onOpenLightbox(payload.images, payload.initialIndex);
    } else {
      onOpenDetail(item, 0);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {items.map((item) => {
        const hasImage = Boolean(item.coverImage && !failedIds[item.raw.id]);
        const safeExternalUrl = sanitizeExternalHttpUrl(
          item.primaryExternalLink?.external_url || item.projectLink
        );

        return (
          <figure
            key={item.raw.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => openPhotoLightbox(item)}
              className="relative block aspect-[4/3] w-full overflow-hidden bg-[#101826] cursor-pointer"
              aria-label={`Open fullscreen photograph ${item.title}`}
            >
              {hasImage && item.coverImage ? (
                <img
                  src={resolveSafeImageUrl(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedIds((prev) => ({ ...prev, [item.raw.id]: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-white/75 p-5">
                  <Camera className="w-6 h-6 text-[#DFC686] mb-1.5" />
                  <span className="text-xs">Photography Series</span>
                </div>
              )}
              {hasImage && (
                <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B1E38] opacity-0 shadow transition-opacity group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              )}
              {item.images.length > 1 && (
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-[#0B1E38]/80 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                  {item.images.length} Photos
                </span>
              )}
            </button>

            <figcaption className="flex flex-1 flex-col p-3.5 sm:p-4 space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span className="font-semibold text-[#0B556A] truncate">
                  {item.platform || (item.images.length > 1 ? 'Photo Gallery' : 'Photograph')}
                </span>
                <span className="text-stone-400 shrink-0">{item.publishedDateLabel}</span>
              </div>

              <button
                type="button"
                onClick={() => openPhotoLightbox(item)}
                className="text-left cursor-pointer"
              >
                <h4 className="font-serif text-base font-bold text-[#0B1E38] group-hover:text-[#0B556A] transition-colors line-clamp-1">
                  {item.title}
                </h4>
              </button>

              {item.description && (
                <p className="text-xs leading-relaxed text-stone-600 line-clamp-2">
                  {item.description}
                </p>
              )}

              {item.cameraMeta && (
                <p className="text-[11px] font-medium text-stone-400 truncate">{item.cameraMeta}</p>
              )}

              {safeExternalUrl && (
                <div className="mt-auto pt-1.5">
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B556A] hover:underline"
                  >
                    <span>Open Original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
};

/**
 * H. Makeup Artist — Interactive Before/After Comparison Slider + Transformation Gallery
 */
const BeforeAfterComparison: React.FC<{
  beforeSrc: string;
  afterSrc: string;
  title: string;
  onExpand?: () => void;
}> = ({ beforeSrc, afterSrc, title, onExpand }) => {
  const [splitPercent, setSplitPercent] = useState(50);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F1E8] select-none">
      <img
        src={resolveSafeImageUrl(afterSrc)}
        alt={`${title} — After look`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
      >
        <img
          src={resolveSafeImageUrl(beforeSrc)}
          alt={`${title} — Before look`}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
        style={{ left: `${splitPercent}%` }}
      />
      <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-[#0B1E38]/75 px-2 py-0.5 text-[11px] font-semibold text-white">
        Before
      </span>
      <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
        <span className="pointer-events-none rounded-md bg-[#0B1E38]/75 px-2 py-0.5 text-[11px] font-semibold text-white">
          After
        </span>
        {onExpand && (
          <button
            type="button"
            onClick={onExpand}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B1E38] shadow hover:bg-white transition cursor-pointer"
            aria-label={`Open full-screen gallery for ${title}`}
            title="Inspect full-screen"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 rounded-lg bg-[#0B1E38]/70 px-2.5 py-1 text-white backdrop-blur-xs">
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-[#DFC686]" />
        <input
          type="range"
          min={5}
          max={95}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label={`Compare before and after for ${title}`}
          className="w-full cursor-pointer accent-[#DFC686]"
        />
      </div>
    </div>
  );
};

export const MakeupTransformationRenderer: React.FC<VisualRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
    {items.map((item) => {
      const hasBeforeAfter = item.images.length >= 2;
      const techniqueLine = [
        item.raw.makeupEventType,
        item.raw.makeupTo ? `For ${item.raw.makeupTo}` : undefined,
        item.medium,
      ]
        .filter(Boolean)
        .join(' · ');

      const openMakeupLightbox = () => {
        const imgs = buildLightboxImagesForItem(item);
        if (onOpenLightbox && imgs.length > 0) {
          onOpenLightbox(imgs, 0);
        } else {
          onOpenDetail(item, 0);
        }
      };

      return (
        <article
          key={item.raw.id}
          className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
        >
          {hasBeforeAfter ? (
            <BeforeAfterComparison
              beforeSrc={item.images[0]}
              afterSrc={item.images[1]}
              title={item.title}
              onExpand={openMakeupLightbox}
            />
          ) : item.coverImage ? (
            <button
              type="button"
              onClick={openMakeupLightbox}
              className="group relative aspect-[4/3] w-full overflow-hidden bg-[#F5F1E8] cursor-pointer"
              aria-label={`Open full-screen look for ${item.title}`}
            >
              <img
                src={resolveSafeImageUrl(item.coverImage)}
                alt={item.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B1E38] opacity-0 shadow transition-opacity group-hover:opacity-100">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
            </button>
          ) : null}

          <div className="flex flex-1 flex-col p-4 space-y-2 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
              <span className="font-semibold text-[#0B556A] truncate">
                {hasBeforeAfter ? 'Before & After' : 'Makeup Look'}
              </span>
              <span className="text-stone-400 shrink-0">{item.eventDate || item.publishedDateLabel}</span>
            </div>

            <button
              type="button"
              onClick={() => onOpenDetail(item, 0)}
              className="text-left cursor-pointer"
            >
              <h4 className="font-serif text-lg font-bold text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-1">
                {item.title}
              </h4>
            </button>

            {techniqueLine && (
              <p className="text-xs font-medium text-[#9E7422] truncate">{techniqueLine}</p>
            )}

            {item.description && (
              <p className="text-xs sm:text-sm leading-relaxed text-stone-600 line-clamp-2">
                {item.description}
              </p>
            )}

            <div className="mt-auto pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={openMakeupLightbox}
                className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
              >
                Open Gallery →
              </button>
              <button
                type="button"
                onClick={() => onOpenDetail(item, 0)}
                className="text-xs font-medium text-stone-500 hover:text-[#0B1E38] cursor-pointer"
              >
                Look Notes
              </button>
            </div>
          </div>
        </article>
      );
    })}
  </div>
);

/**
 * I. Chef Culinary Showcase — Compact food photography, recipe highlights & click-to-load cooking video
 */
export const ChefCulinaryRenderer: React.FC<VisualRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {items.map((item) => {
        const canSafelyEmbed = Boolean(item.canEmbed && isSafeEmbedUrl(item.embedUrl));
        const hasDirectVideo = Boolean(item.directVideoUrl);
        const isPlaying = playingId === item.raw.id;
        const stepsList = item.instructions
          ? item.instructions
              .split(/\n+/)
              .map((line) => line.trim())
              .filter(Boolean)
          : [];

        const handleOpenFoodGallery = () => {
          const imgs = buildLightboxImagesForItem(item);
          if (onOpenLightbox && imgs.length > 0) {
            onOpenLightbox(imgs, 0);
          } else {
            onOpenDetail(item, 0);
          }
        };

        return (
          <article
            key={item.raw.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F1E8]">
              {isPlaying && hasDirectVideo && item.directVideoUrl ? (
                <video
                  src={item.directVideoUrl}
                  poster={item.coverImage || undefined}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover bg-black"
                />
              ) : isPlaying && canSafelyEmbed && item.embedUrl ? (
                <iframe
                  src={item.embedUrl}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              ) : item.coverImage ? (
                <button
                  type="button"
                  onClick={() =>
                    canSafelyEmbed || hasDirectVideo
                      ? setPlayingId(item.raw.id)
                      : handleOpenFoodGallery()
                  }
                  className="group relative block h-full w-full cursor-pointer"
                  aria-label={
                    canSafelyEmbed || hasDirectVideo
                      ? `Play cooking video for ${item.title}`
                      : `Inspect food gallery for ${item.title}`
                  }
                >
                  <img
                    src={resolveSafeImageUrl(item.coverImage)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  {canSafelyEmbed || hasDirectVideo ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#0B1E38]/30">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0B556A] shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  ) : (
                    <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0B1E38] opacity-0 shadow transition-opacity group-hover:opacity-100">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-[#0B556A]">
                  <ChefHat className="w-7 h-7 mb-1.5" />
                  <span className="text-xs font-medium text-[#0B1E38]/70">Culinary Creation</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span className="font-semibold text-[#9E7422] truncate">
                  {item.cuisineStyle || item.venue || 'Signature Recipe'}
                </span>
                <span className="text-stone-400 shrink-0">{item.publishedDateLabel}</span>
              </div>

              <button
                type="button"
                onClick={() => onOpenDetail(item, 0)}
                className="text-left cursor-pointer"
              >
                <h4 className="font-serif text-lg font-bold text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-1">
                  {item.title}
                </h4>
              </button>

              {item.description && (
                <p className="text-xs sm:text-sm leading-relaxed text-stone-600 line-clamp-2">
                  {item.description}
                </p>
              )}

              {stepsList.length > 0 && (
                <p className="text-xs text-stone-500 line-clamp-1">
                  <span className="font-semibold text-[#0B556A]">Recipe:</span> {stepsList[0]}
                </p>
              )}

              <div className="mt-auto pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDetail(item, 0)}
                  className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
                >
                  View Full Recipe →
                </button>
                {item.images.length > 1 && (
                  <span className="text-xs text-stone-400">{item.images.length} photos</span>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
