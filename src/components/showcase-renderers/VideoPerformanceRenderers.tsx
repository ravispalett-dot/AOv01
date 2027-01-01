import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useEffect, useState } from 'react';
import { Calendar, ExternalLink, Film, MapPin, Play, Sparkles } from 'lucide-react';
import { ResolvedShowcaseItem } from '../../utils/showcaseRendererResolver';
import {
  getExternalLinkActionLabel,
  isSafeEmbedUrl,
  sanitizeExternalHttpUrl,
} from '../../utils/mediaLinks';
import {
  buildLightboxImagesForItem,
  LightboxImageItem,
} from './UniversalImageLightbox';

const VideoCard: React.FC<{
  item: ResolvedShowcaseItem;
  isActivePlayer: boolean;
  onRequestPlay: () => void;
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
}> = ({ item, isActivePlayer, onRequestPlay, onOpenDetail }) => {
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setThumbFailed(false);
  }, [item.raw.id, item.coverImage]);

  const canSafelyEmbed = Boolean(item.canEmbed && isSafeEmbedUrl(item.embedUrl));
  const hasDirectVideo = Boolean(item.directVideoUrl);
  const safeExternalUrl = sanitizeExternalHttpUrl(
    item.primaryExternalLink?.external_url || item.projectLink
  );
  const actionLabel = item.platform
    ? getExternalLinkActionLabel(item.platform, 'video')
    : 'Open Original';

  const containerSurfaceClass = item.isVerticalVideo
    ? 'aspect-[9/16] max-h-[380px] sm:max-h-[420px] mx-auto w-full'
    : 'aspect-video w-full';

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md ${
        item.isVerticalVideo ? 'mx-auto w-full max-w-[260px] sm:max-w-[280px]' : 'w-full'
      }`}
    >
      {/* Lazy Video Surface: Thumbnail placeholder until visitor clicks Play */}
      <div className={`relative overflow-hidden bg-[#0B1E38] shrink-0 ${containerSurfaceClass}`}>
        {isActivePlayer && hasDirectVideo && item.directVideoUrl ? (
          <video
            src={item.directVideoUrl}
            poster={item.coverImage || undefined}
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="h-full w-full object-contain bg-black"
          />
        ) : isActivePlayer && canSafelyEmbed && item.embedUrl ? (
          <iframe
            src={item.embedUrl}
            title={item.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        ) : (
          <button
            type="button"
            onClick={() => (canSafelyEmbed || hasDirectVideo ? onRequestPlay() : onOpenDetail(item))}
            className="relative block h-full w-full text-left focus:outline-none cursor-pointer"
            aria-label={`Play ${item.title}`}
          >
            {item.coverImage && !thumbFailed ? (
              <img
                src={resolveSafeImageUrl(item.coverImage)}
                alt={item.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#102744] p-5 text-center text-white/80">
                <Film className="w-7 h-7 text-[#DFC686] mb-1.5" />
                <span className="text-xs font-medium tracking-wide">
                  {item.platform || 'Video Showcase'}
                </span>
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-[#0B1E38]/30 transition group-hover:bg-[#0B1E38]/40">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0B556A] shadow-lg transition-transform group-hover:scale-105">
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Compact Metadata & Actions */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4 space-y-2 min-w-0">
        <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
          <span className="font-semibold text-[#0B556A] truncate">
            {item.platform || (item.isVerticalVideo ? 'Vertical Reel' : 'Video')}
          </span>
          <span className="text-stone-400 shrink-0">
            {item.duration || item.publishedDateLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="text-left focus:outline-none cursor-pointer"
        >
          <h4 className="font-serif text-base font-bold leading-snug text-[#0B1E38] group-hover:text-[#0B556A] transition-colors line-clamp-2">
            {item.title}
          </h4>
        </button>

        {item.description && (
          <p className="text-xs leading-relaxed text-stone-600 line-clamp-2">
            {item.description}
          </p>
        )}

        <div className="mt-auto pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              (canSafelyEmbed || hasDirectVideo) && !isActivePlayer
                ? onRequestPlay()
                : onOpenDetail(item)
            }
            className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer shrink-0"
          >
            {(canSafelyEmbed || hasDirectVideo) && !isActivePlayer ? 'Play →' : 'Details →'}
          </button>

          {safeExternalUrl && (
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-[#0B556A] transition truncate"
            >
              <span className="truncate">{actionLabel}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

interface VideoReelRendererProps {
  items: ResolvedShowcaseItem[];
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
}

export const VideoReelRenderer: React.FC<VideoReelRendererProps> = ({
  items,
  onOpenDetail,
}) => {
  // Single active video player at a time so iframes are never preloaded or duplicated
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const landscapeItems = items.filter((i) => !i.isVerticalVideo);
  const verticalItems = items.filter((i) => i.isVerticalVideo);

  return (
    <div className="space-y-6">
      {landscapeItems.length > 0 && (
        <div
          className={`grid gap-4 sm:gap-5 items-stretch ${
            landscapeItems.length === 1
              ? 'grid-cols-1 max-w-2xl'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {landscapeItems.map((item) => (
            <VideoCard
              key={item.raw.id}
              item={item}
              isActivePlayer={activeVideoId === item.raw.id}
              onRequestPlay={() => setActiveVideoId(item.raw.id)}
              onOpenDetail={onOpenDetail}
            />
          ))}
        </div>
      )}

      {verticalItems.length > 0 && (
        <div className="space-y-2.5">
          {landscapeItems.length > 0 && (
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#9E7422]">
              Shorts &amp; Vertical Reels
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {verticalItems.map((item) => (
              <VideoCard
                key={item.raw.id}
                item={item}
                isActivePlayer={activeVideoId === item.raw.id}
                onRequestPlay={() => setActiveVideoId(item.raw.id)}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface PerformanceStageRendererProps {
  items: ResolvedShowcaseItem[];
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
  onOpenLightbox?: (images: LightboxImageItem[], initialIndex?: number) => void;
}

export const PerformanceStageRenderer: React.FC<PerformanceStageRendererProps> = ({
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
        const supportingPhotos = item.images.slice(hasDirectVideo || canSafelyEmbed ? 0 : 1, 4);
        const safeExternalUrl = sanitizeExternalHttpUrl(
          item.primaryExternalLink?.external_url || item.projectLink
        );

        return (
          <article
            key={item.raw.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
          >
            {/* Lazy Video-first Stage Surface */}
            <div className="relative aspect-video w-full overflow-hidden bg-[#0B1E38]">
              {isPlaying && hasDirectVideo && item.directVideoUrl ? (
                <video
                  src={item.directVideoUrl}
                  poster={item.coverImage || undefined}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-contain bg-black"
                />
              ) : isPlaying && canSafelyEmbed && item.embedUrl ? (
                <iframe
                  src={item.embedUrl}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  loading="lazy"
                />
              ) : item.coverImage ? (
                <button
                  type="button"
                  onClick={() =>
                    canSafelyEmbed || hasDirectVideo
                      ? setPlayingId(item.raw.id)
                      : onOpenDetail(item)
                  }
                  className="relative block h-full w-full cursor-pointer"
                  aria-label={`Play or open ${item.title}`}
                >
                  <img
                    src={resolveSafeImageUrl(item.coverImage)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  {(canSafelyEmbed || hasDirectVideo) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#0B1E38]/35">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0B556A] shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  )}
                </button>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-white/75 p-5 text-center">
                  <Sparkles className="w-7 h-7 text-[#DFC686] mb-1.5" />
                  <span className="text-xs font-medium tracking-wide">Stage Production</span>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-4 space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                <span className="font-semibold text-[#9E7422]">{item.contentType}</span>
                {item.eventDate && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-stone-400" />
                    <span>{item.eventDate}</span>
                  </span>
                )}
                {item.venue && (
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                    <span className="truncate max-w-[180px]">{item.venue}</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenDetail(item)}
                className="text-left cursor-pointer"
              >
                <h4 className="font-serif text-lg font-bold text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-2">
                  {item.title}
                </h4>
              </button>

              {item.description && (
                <p className="text-xs sm:text-sm leading-relaxed text-stone-600 line-clamp-2">
                  {item.description}
                </p>
              )}

              {supportingPhotos.length > 0 && (
                <div className="flex items-center gap-1.5 pt-0.5">
                  {supportingPhotos.map((src, idx) => {
                    const actualIdx = hasDirectVideo || canSafelyEmbed ? idx : idx + 1;
                    return (
                      <button
                        key={`${src.slice(0, 24)}-${idx}`}
                        type="button"
                        onClick={() => {
                          const imgs = buildLightboxImagesForItem(item);
                          if (onOpenLightbox && imgs.length > 0) {
                            onOpenLightbox(imgs, Math.min(actualIdx, imgs.length - 1));
                          } else {
                            onOpenDetail(item);
                          }
                        }}
                        className="h-10 w-14 overflow-hidden rounded-md border border-stone-200 hover:border-[#0B556A] transition cursor-pointer shrink-0"
                        aria-label={`Inspect stage photo ${idx + 1} for ${item.title}`}
                      >
                        <img
                          src={resolveSafeImageUrl(src)}
                          alt={`${item.title} photo ${idx + 1}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-auto pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDetail(item)}
                  className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
                >
                  Production Details →
                </button>
                {safeExternalUrl && (
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-[#0B556A]"
                  >
                    <span>Open Original</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
