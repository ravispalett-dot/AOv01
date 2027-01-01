import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Share2,
  X,
} from 'lucide-react';
import { ArtSchoolGalleryImage } from '../types';

interface SchoolGalleryLightboxProps {
  images: ArtSchoolGalleryImage[];
  activeIndex: number;
  schoolName: string;
  shareBaseUrl?: string;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onToast?: (msg: string) => void;
}

export const SchoolGalleryLightbox: React.FC<SchoolGalleryLightboxProps> = ({
  images,
  activeIndex,
  schoolName,
  shareBaseUrl,
  onClose,
  onChangeIndex,
  onToast,
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const safeIndex =
    images.length > 0 ? Math.min(Math.max(0, activeIndex), images.length - 1) : 0;
  const activeImage = images[safeIndex];

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        e.preventDefault();
        onChangeIndex((safeIndex + 1) % images.length);
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        e.preventDefault();
        onChangeIndex((safeIndex - 1 + images.length) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [images.length, safeIndex, onClose, onChangeIndex]);

  if (!activeImage) return null;

  const handlePrev = () => {
    if (images.length <= 1) return;
    onChangeIndex((safeIndex - 1 + images.length) % images.length);
  };

  const handleNext = () => {
    if (images.length <= 1) return;
    onChangeIndex((safeIndex + 1) % images.length);
  };

  const handleShare = async () => {
    const base =
      shareBaseUrl ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '');
    const shareUrl = base
      ? `${base}${base.includes('?') ? '&' : '?'}gallery=1&photo=${encodeURIComponent(
          activeImage.id
        )}`
      : '';
    const shareTitle = `${activeImage.title} — ${schoolName}`;
    const shareText = activeImage.description
      ? `${activeImage.title} (${activeImage.category}) · ${activeImage.description}`
      : `${activeImage.title} · ${schoolName} Image Gallery`;

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl || undefined,
        });
        onToast?.('Gallery image shared');
        return;
      }
    } catch {
      // User dismissed native share sheet or browser restricted share; fall back to clipboard
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopiedShare(true);
      onToast?.('Gallery photo link copied to clipboard');
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      onToast?.(`Share link: ${shareUrl || shareTitle}`);
    }
  };

  const isFailed = Boolean(failedIds[activeImage.id]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${activeImage.title} — ${schoolName} Image Gallery`}
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-[#070B14]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none animate-in fade-in duration-150"
    >
      {/* Top Bar: Counter, School & Category Context, Share & Close */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1380px] mx-auto flex items-center justify-between gap-4 pb-3 border-b border-white/10"
      >
        <div className="min-w-0 flex items-center gap-2.5 text-xs sm:text-sm text-white/75">
          <span className="font-mono font-semibold text-[#F5CE67] tabular-nums shrink-0">
            {safeIndex + 1} / {images.length}
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span className="truncate font-medium text-white/90">{schoolName}</span>
          <span aria-hidden="true" className="hidden sm:inline text-white/30">
            ·
          </span>
          <span className="hidden sm:inline truncate text-white/70">
            {activeImage.category}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white onboarding-white-text px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            aria-label="Share this gallery photograph"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-300" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-[#F5CE67]" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 hover:bg-white/25 text-white onboarding-white-text transition-colors cursor-pointer"
            aria-label="Close gallery viewer"
            title="Close (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Viewing Stage with Prev / Next Controls */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex-1 min-h-0 w-full max-w-[1380px] mx-auto flex items-center justify-center py-4 sm:py-6"
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-0 sm:left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0B1224]/85 hover:bg-white hover:text-[#0B1224] text-white transition-all cursor-pointer shadow-lg"
            aria-label="Previous image"
            title="Previous image (Left arrow)"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div className="w-full h-full flex items-center justify-center px-12 sm:px-16">
          {!isFailed && activeImage.imageUrl ? (
            <img
              key={activeImage.id}
              src={resolveSafeImageUrl(activeImage.imageUrl)}
              alt={activeImage.title}
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedIds((prev) => ({ ...prev, [activeImage.id]: true }))
              }
              className="max-h-[62vh] sm:max-h-[66vh] max-w-full w-auto h-auto object-contain rounded-xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] ring-1 ring-white/10"
            />
          ) : (
            <div className="w-full max-w-lg aspect-[4/3] rounded-2xl border border-white/15 bg-white/5 flex flex-col items-center justify-center text-white/70 p-8 text-center">
              <ImageIcon className="h-10 w-10 text-[#F5CE67]/80 mb-3" />
              <p className="text-sm font-semibold text-white">{activeImage.title}</p>
              <p className="text-xs text-white/60 mt-1">
                Unable to display this photograph at full resolution.
              </p>
            </div>
          )}
        </div>

        {images.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-0 sm:right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#0B1224]/85 hover:bg-white hover:text-[#0B1224] text-white transition-all cursor-pointer shadow-lg"
            aria-label="Next image"
            title="Next image (Right arrow)"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Bottom Caption & Filmstrip */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1380px] mx-auto pt-3 border-t border-white/10 space-y-3"
      >
        <div className="max-w-3xl mx-auto text-center space-y-1">
          <div className="text-xs font-medium text-[#F5CE67] tracking-wide sm:hidden">
            {activeImage.category}
          </div>
          <h3 className="font-display text-base sm:text-lg font-bold text-white onboarding-white-text leading-snug">
            {activeImage.title}
          </h3>
          {activeImage.description && (
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed max-w-2xl mx-auto">
              {activeImage.description}
            </p>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
            {images.map((thumb, idx) => {
              const isCurrent = idx === safeIndex;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => onChangeIndex(idx)}
                  className={`relative h-12 w-16 sm:h-14 sm:w-20 rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer ${
                    isCurrent
                      ? 'ring-2 ring-[#F5CE67] opacity-100 scale-[1.03]'
                      : 'opacity-50 hover:opacity-85 ring-1 ring-white/15'
                  }`}
                  aria-label={`View ${thumb.title}`}
                  aria-current={isCurrent ? 'true' : undefined}
                >
                  <img
                    src={resolveSafeImageUrl(thumb.imageUrl)}
                    alt={thumb.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
