import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Info,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { sanitizeExternalHttpUrl } from '../../utils/mediaLinks';
import { ResolvedShowcaseItem } from '../../utils/showcaseRendererResolver';

export interface LightboxImageItem {
  src: string;
  title?: string;
  subtitle?: string;
  description?: string;
  externalUrl?: string;
}

/**
 * Builds Lightbox image items for a single resolved Showcase work.
 * Used for visual inspection (Artwork, Photography, Craft, Makeup, Design, Chef food galleries).
 */
export const buildLightboxImagesForItem = (item: ResolvedShowcaseItem): LightboxImageItem[] => {
  const sources = item.images.length > 0 ? item.images : item.coverImage ? [item.coverImage] : [];
  if (sources.length === 0) return [];

  const externalUrl = item.primaryExternalLink?.external_url || item.projectLink;
  const baseSubtitle =
    [item.medium, item.dimensions, item.cameraMeta, item.cuisineStyle]
      .filter(Boolean)
      .slice(0, 2)
      .join(' · ') || item.publishedDateLabel;

  const isMakeupBeforeAfter =
    item.presentation === 'makeup_transformation' && sources.length >= 2;

  return sources.map((src, idx) => {
    let title = item.title;
    if (isMakeupBeforeAfter) {
      if (idx === 0) title = `${item.title} — Before`;
      else if (idx === 1) title = `${item.title} — After`;
    }
    return {
      src,
      title,
      subtitle: baseSubtitle,
      description: item.description,
      externalUrl,
    };
  });
};

/**
 * Builds a swipeable portfolio Lightbox list:
 * - Multi-image works open all frames of that work so visitors inspect the series.
 * - Single-image works open across all visual works in the section for seamless swipe navigation.
 */
export const buildPortfolioLightbox = (
  sectionItems: ResolvedShowcaseItem[],
  clickedItem: ResolvedShowcaseItem,
  initialImageIndex = 0
): { images: LightboxImageItem[]; initialIndex: number } => {
  const ownImages = buildLightboxImagesForItem(clickedItem);
  if (ownImages.length > 1) {
    return {
      images: ownImages,
      initialIndex: Math.min(Math.max(0, initialImageIndex), ownImages.length - 1),
    };
  }

  const galleryImages: LightboxImageItem[] = [];
  let startIndex = 0;

  sectionItems.forEach((entry) => {
    const entryImages = buildLightboxImagesForItem(entry);
    if (entryImages.length === 0) return;
    if (entry.raw.id === clickedItem.raw.id) {
      startIndex = galleryImages.length;
    }
    galleryImages.push(entryImages[0]);
  });

  if (galleryImages.length === 0) {
    return { images: ownImages, initialIndex: 0 };
  }

  return { images: galleryImages, initialIndex: startIndex };
};

interface UniversalImageLightboxProps {
  isOpen: boolean;
  images: LightboxImageItem[];
  initialIndex?: number;
  onClose: () => void;
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;

const getTouchDistance = (touches: React.TouchList): number => {
  if (touches.length < 2) return 0;
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
};

export const UniversalImageLightbox: React.FC<UniversalImageLightboxProps> = ({
  isOpen,
  images,
  initialIndex = 0,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showInfoExpanded, setShowInfoExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  // Touch & pointer gesture refs
  const pinchStartDistanceRef = useRef<number>(0);
  const pinchStartScaleRef = useRef<number>(1);
  const swipeStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const panStartRef = useRef<{ x: number; y: number; originX: number; originY: number } | null>(
    null
  );
  const lastTapRef = useRef<number>(0);
  const savedScrollYRef = useRef<number>(0);

  const safeLength = images.length;
  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, safeLength - 1));
  const activeImage = images[safeIndex];

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setIsDragging(false);
  }, []);

  const goPrev = useCallback(() => {
    if (safeLength <= 1) return;
    resetZoom();
    setImgFailed(false);
    setCurrentIndex((prev) => (prev <= 0 ? safeLength - 1 : prev - 1));
  }, [safeLength, resetZoom]);

  const goNext = useCallback(() => {
    if (safeLength <= 1) return;
    resetZoom();
    setImgFailed(false);
    setCurrentIndex((prev) => (prev >= safeLength - 1 ? 0 : prev + 1));
  }, [safeLength, resetZoom]);

  // Sync index when opened
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(Math.min(Math.max(0, initialIndex), Math.max(0, images.length - 1)));
      resetZoom();
      setShowInfoExpanded(false);
      setImgFailed(false);
    }
  }, [isOpen, initialIndex, images.length, resetZoom]);

  // Reset image error state whenever the active image source changes
  useEffect(() => {
    setImgFailed(false);
  }, [activeImage?.src]);

  // Prevent background page scrolling while open and restore exact previous scroll position on close
  useEffect(() => {
    if (!isOpen) return;
    savedScrollYRef.current = window.scrollY;
    const prevOverflow = document.body.style.overflow;
    const prevTouchAction = document.body.style.touchAction;
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouchAction;
      window.scrollTo(0, savedScrollYRef.current);
    };
  }, [isOpen]);

  // Desktop keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setScale((s) => Math.min(MAX_SCALE, Number((s + 0.5).toFixed(2))));
      } else if (e.key === '-') {
        e.preventDefault();
        setScale((s) => {
          const next = Math.max(MIN_SCALE, Number((s - 0.5).toFixed(2)));
          if (next === 1) setOffset({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        e.preventDefault();
        resetZoom();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, goPrev, goNext, resetZoom]);

  if (!isOpen || !activeImage) return null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      pinchStartDistanceRef.current = getTouchDistance(e.touches);
      pinchStartScaleRef.current = scale;
      swipeStartRef.current = null;
      panStartRef.current = null;
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const now = Date.now();
      // Double-tap to toggle 2x zoom on mobile
      if (now - lastTapRef.current < 280) {
        if (scale > 1.05) {
          resetZoom();
        } else {
          setScale(2);
          setOffset({ x: 0, y: 0 });
        }
        lastTapRef.current = 0;
        return;
      }
      lastTapRef.current = now;

      if (scale > 1.02) {
        panStartRef.current = {
          x: touch.clientX,
          y: touch.clientY,
          originX: offset.x,
          originY: offset.y,
        };
        swipeStartRef.current = null;
      } else {
        swipeStartRef.current = {
          x: touch.clientX,
          y: touch.clientY,
          time: now,
        };
        panStartRef.current = null;
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartDistanceRef.current > 0) {
      const currentDist = getTouchDistance(e.touches);
      const ratio = currentDist / pinchStartDistanceRef.current;
      const nextScale = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, Number((pinchStartScaleRef.current * ratio).toFixed(2)))
      );
      setScale(nextScale);
      if (nextScale <= 1.02) {
        setOffset({ x: 0, y: 0 });
      }
      return;
    }

    if (e.touches.length === 1 && scale > 1.02 && panStartRef.current) {
      const touch = e.touches[0];
      const dx = touch.clientX - panStartRef.current.x;
      const dy = touch.clientY - panStartRef.current.y;
      const bound = (scale - 1) * 180;
      setOffset({
        x: Math.max(-bound, Math.min(bound, panStartRef.current.originX + dx)),
        y: Math.max(-bound, Math.min(bound, panStartRef.current.originY + dy)),
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStartDistanceRef.current = 0;
    }
    if (e.touches.length === 0 && swipeStartRef.current && scale <= 1.02) {
      const changed = e.changedTouches[0];
      if (changed) {
        const dx = changed.clientX - swipeStartRef.current.x;
        const dy = changed.clientY - swipeStartRef.current.y;
        // Horizontal swipe navigation between images
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }
      swipeStartRef.current = null;
    }
    if (e.touches.length === 0) {
      panStartRef.current = null;
    }
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.35 : -0.35;
    setScale((prev) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number((prev + delta).toFixed(2))));
      if (next <= 1.02) setOffset({ x: 0, y: 0 });
      return next;
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (scale <= 1.02 || e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !panStartRef.current || scale <= 1.02) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    const bound = (scale - 1) * 220;
    setOffset({
      x: Math.max(-bound, Math.min(bound, panStartRef.current.originX + dx)),
      y: Math.max(-bound, Math.min(bound, panStartRef.current.originY + dy)),
    });
  };

  const handleMouseUpOrLeave = () => {
    if (isDragging) {
      setIsDragging(false);
      panStartRef.current = null;
    }
  };

  const safeExternalUrl = sanitizeExternalHttpUrl(activeImage.externalUrl);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex flex-col text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label={activeImage.title || 'Full-screen image viewer'}
      style={{
        backgroundColor: 'rgba(8, 11, 16, 0.96)',
        color: '#ffffff',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {/* Top Safe-Area Control Bar */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-white/80 tabular-nums">
          <span>
            {safeIndex + 1} / {safeLength}
          </span>
          {scale > 1 && (
            <span className="text-white/60">· {Math.round(scale * 100)}%</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() =>
              setScale((s) => {
                const next = Math.max(MIN_SCALE, Number((s - 0.5).toFixed(2)));
                if (next <= 1.02) setOffset({ x: 0, y: 0 });
                return next;
              })
            }
            disabled={scale <= MIN_SCALE}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-35 transition cursor-pointer"
            aria-label="Zoom out"
            title="Zoom out (-)"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setScale((s) => Math.min(MAX_SCALE, Number((s + 0.5).toFixed(2))))}
            disabled={scale >= MAX_SCALE}
            className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-35 transition cursor-pointer"
            aria-label="Zoom in"
            title="Zoom in (+)"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {scale > 1 && (
            <button
              type="button"
              onClick={resetZoom}
              className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white transition cursor-pointer"
              aria-label="Reset zoom"
              title="Reset zoom (0)"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}

          {safeExternalUrl && (
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white transition"
              aria-label="Open original content"
              title="Open Original Content"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-1 inline-flex items-center justify-center rounded-lg bg-white/12 p-2 text-white hover:bg-white/22 transition cursor-pointer"
            aria-label="Close full-screen viewer"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Centered Image Stage (Preserves Original Aspect Ratio — Never Stretches or Crops) */}
      <div
        className={`relative flex flex-1 min-h-0 items-center justify-center overflow-hidden px-2 py-3 sm:px-14 ${
          scale > 1.02 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
        onClick={(e) => {
          if (e.target === e.currentTarget && scale <= 1.02) {
            onClose();
          }
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheelZoom}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
      >
        {/* Desktop Previous Arrow */}
        {safeLength > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-xs hover:bg-white/25 transition cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* Artwork / Photo Frame */}
        {imgFailed ? (
          <div className="rounded-xl border border-white/15 bg-white/5 px-6 py-10 text-center text-sm text-white/75">
            Image preview unavailable
          </div>
        ) : (
          <img
            key={activeImage.src}
            src={resolveSafeImageUrl(activeImage.src)}
            alt={activeImage.title || `Image ${safeIndex + 1}`}
            referrerPolicy="no-referrer"
            decoding="async"
            draggable={false}
            onLoad={() => setImgFailed(false)}
            onError={() => setImgFailed(true)}
            onDoubleClick={() => (scale > 1.02 ? resetZoom() : setScale(2))}
            style={{
              transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
              transition:
                pinchStartDistanceRef.current > 0 || isDragging
                  ? 'none'
                  : 'transform 160ms ease-out',
            }}
            className="block max-h-[calc(100dvh-200px)] max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-128px)] w-auto h-auto object-contain touch-none"
          />
        )}

        {/* Desktop Next Arrow */}
        {safeLength > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 h-11 w-11 items-center justify-center rounded-full bg-white/14 text-white backdrop-blur-xs hover:bg-white/25 transition cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom Caption & Filmstrip Area */}
      <div className="border-t border-white/10 bg-[#0B1018]/95 px-4 py-3 sm:px-6 shrink-0 space-y-2.5">
        <div className="mx-auto flex max-w-4xl items-start justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            {activeImage.title && (
              <h4 className="font-serif text-base sm:text-lg font-bold text-white truncate">
                {activeImage.title}
              </h4>
            )}
            {activeImage.subtitle && (
              <p className="text-xs text-white/65 truncate">{activeImage.subtitle}</p>
            )}
            {activeImage.description && (
              <p
                className={`pt-1 text-xs sm:text-sm leading-relaxed text-white/80 ${
                  showInfoExpanded ? '' : 'line-clamp-2'
                }`}
              >
                {activeImage.description}
              </p>
            )}
          </div>

          {activeImage.description && activeImage.description.length > 100 && (
            <button
              type="button"
              onClick={() => setShowInfoExpanded((prev) => !prev)}
              className="rounded-lg p-2 text-white/75 hover:bg-white/10 hover:text-white transition shrink-0 cursor-pointer"
              aria-label="Toggle full description"
              title="Toggle full description"
            >
              <Info className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Multi-image Thumbnail Filmstrip */}
        {safeLength > 1 && (
          <div className="mx-auto flex max-w-4xl items-center gap-2 overflow-x-auto pb-0.5">
            {images.map((img, idx) => (
              <button
                key={`${img.src.slice(0, 24)}-${idx}`}
                type="button"
                onClick={() => {
                  resetZoom();
                  setImgFailed(false);
                  setCurrentIndex(idx);
                }}
                className={`h-11 w-14 shrink-0 overflow-hidden rounded-md border-2 transition cursor-pointer ${
                  idx === safeIndex
                    ? 'border-[#DFC686] opacity-100'
                    : 'border-transparent opacity-50 hover:opacity-85'
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <img
                  src={resolveSafeImageUrl(img.src)}
                  alt={img.title || `Thumbnail ${idx + 1}`}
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
    </div>,
    document.body
  );
};
