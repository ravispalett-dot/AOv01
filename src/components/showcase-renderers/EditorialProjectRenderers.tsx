import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Clock,
  ExternalLink,
  ShoppingBag,
} from 'lucide-react';
import { ResolvedShowcaseItem } from '../../utils/showcaseRendererResolver';
import { sanitizeExternalHttpUrl } from '../../utils/mediaLinks';
import {
  buildLightboxImagesForItem,
  LightboxImageItem,
} from './UniversalImageLightbox';

interface EditorialRendererProps {
  items: ResolvedShowcaseItem[];
  artistName: string;
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
}

/**
 * E. Writing / Article Layout — Compact editorial monograph rows with lazy cover images
 * Always opens dedicated Reading View (never an image lightbox).
 */
export const WritingArticleRenderer: React.FC<EditorialRendererProps> = ({
  items,
  artistName,
  onOpenDetail,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const hasCover = Boolean(item.coverImage && !failedIds[item.raw.id]);
        const safeExternalUrl = sanitizeExternalHttpUrl(
          item.primaryExternalLink?.external_url || item.projectLink
        );
        const excerptText = item.description || item.articleBody;

        return (
          <article
            key={item.raw.id}
            className="overflow-hidden rounded-2xl border border-stone-200/90 bg-[#FAF8F4]/70 transition hover:border-stone-300 hover:shadow-md"
          >
            <div
              className={`grid grid-cols-1 ${
                hasCover ? 'sm:grid-cols-[200px_minmax(0,1fr)] lg:grid-cols-[240px_minmax(0,1fr)]' : ''
              }`}
            >
              {hasCover && item.coverImage && (
                <button
                  type="button"
                  onClick={() => onOpenDetail(item)}
                  className="block aspect-[16/10] sm:aspect-auto sm:h-full w-full overflow-hidden bg-[#EFEADF] cursor-pointer"
                >
                  <img
                    src={resolveSafeImageUrl(item.coverImage)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setFailedIds((prev) => ({ ...prev, [item.raw.id]: true }))}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </button>
              )}

              <div className="flex flex-col p-4 sm:p-5 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#9E7422]">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>
                      {item.platform && item.platform !== 'Website' ? item.platform : 'Article'}
                    </span>
                  </span>
                  <span>·</span>
                  <span className="font-medium text-stone-700">By {artistName}</span>
                  <span>·</span>
                  <span>{item.publishedDateLabel}</span>
                  {item.readingTimeMinutes && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{item.readingTimeMinutes} min</span>
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDetail(item)}
                  className="text-left focus:outline-none cursor-pointer"
                >
                  <h4 className="font-serif text-lg sm:text-xl font-bold leading-snug text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-2 max-w-[65ch]">
                    {item.title}
                  </h4>
                </button>

                {excerptText && (
                  <p className="font-serif text-sm leading-6 text-stone-700 line-clamp-2 max-w-[65ch]">
                    {excerptText}
                  </p>
                )}

                <div className="mt-auto pt-2 border-t border-stone-200/70 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
                  >
                    {item.articleBody ? 'Read Article →' : 'Open Preview →'}
                  </button>

                  {safeExternalUrl && (
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1E38] hover:text-[#0B556A] transition"
                    >
                      <span>
                        {item.platform === 'Medium' ? 'Read on Medium' : 'Open Original'}
                      </span>
                      <ExternalLink className="w-3 h-3 text-stone-400" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};

interface ProjectServiceRendererProps {
  items: ResolvedShowcaseItem[];
  onOpenDetail: (item: ResolvedShowcaseItem, initialImageIndex?: number) => void;
  onOpenLightbox?: (images: LightboxImageItem[], initialIndex?: number) => void;
}

/**
 * J. Design / Digital IT — Compact case study portfolio cards with lazy images
 * Image click opens full-screen Lightbox for detailed inspection; Case Study button opens structured Detail View.
 */
export const DesignDigitalRenderer: React.FC<ProjectServiceRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {items.map((item) => {
        const hasCover = Boolean(item.coverImage && !failedIds[item.raw.id]);
        const safeLink = sanitizeExternalHttpUrl(item.projectLink);

        const handleOpenImage = () => {
          const imgs = buildLightboxImagesForItem(item);
          if (onOpenLightbox && imgs.length > 0 && hasCover) {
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
            <button
              type="button"
              onClick={handleOpenImage}
              className="group relative aspect-[16/10] w-full overflow-hidden bg-[#F5F1E8] border-b border-stone-200/70 cursor-pointer"
              aria-label={`Inspect visual preview for ${item.title}`}
            >
              {hasCover && item.coverImage ? (
                <img
                  src={resolveSafeImageUrl(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedIds((prev) => ({ ...prev, [item.raw.id]: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-[#0B556A]">
                  <Briefcase className="w-6 h-6 mb-1.5" />
                  <span className="text-xs font-medium text-[#0B1E38]/70">
                    {item.platform || 'Case Study'}
                  </span>
                </div>
              )}
            </button>

            <div className="flex flex-1 flex-col p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                <span className="font-semibold text-[#0B556A] truncate">
                  {item.medium || item.platform || 'Project'}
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

              {item.projectDetails && (
                <p className="text-xs text-stone-500 line-clamp-1">
                  <span className="font-semibold text-stone-700">Tools:</span> {item.projectDetails}
                </p>
              )}

              <div className="mt-auto pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onOpenDetail(item, 0)}
                  className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
                >
                  Case Study →
                </button>
                {safeLink && (
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1E38] hover:text-[#0B556A]"
                  >
                    <span>
                      {item.platform === 'Behance' || item.platform === 'Dribbble'
                        ? item.platform
                        : 'Live Link'}
                    </span>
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

/**
 * K. Product / Service — Compact boutique offering grid with lazy images & clear pricing
 */
export const ProductServiceRenderer: React.FC<ProjectServiceRendererProps> = ({
  items,
  onOpenDetail,
  onOpenLightbox,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 auto-rows-fr items-stretch">
      {items.map((item) => {
        const hasCover = Boolean(item.coverImage && !failedIds[item.raw.id]);
        const safeLink = sanitizeExternalHttpUrl(item.projectLink);

        const handleOpenProductImage = () => {
          const imgs = buildLightboxImagesForItem(item);
          if (onOpenLightbox && imgs.length > 0 && hasCover) {
            onOpenLightbox(imgs, 0);
          } else {
            onOpenDetail(item, 0);
          }
        };

        return (
          <article
            key={item.raw.id}
            className="flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition hover:border-stone-300 hover:shadow-md"
          >
            <button
              type="button"
              onClick={handleOpenProductImage}
              className="group relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[#F5F1E8] border-b border-stone-200/70 cursor-pointer"
              aria-label={`Inspect image for ${item.title}`}
            >
              {hasCover && item.coverImage ? (
                <img
                  src={resolveSafeImageUrl(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setFailedIds((prev) => ({ ...prev, [item.raw.id]: true }))}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-[#0B556A]">
                  <ShoppingBag className="w-6 h-6 mb-1.5" />
                  <span className="text-xs font-medium text-[#0B1E38]/70">Offering</span>
                </div>
              )}
            </button>

            <div className="flex flex-1 flex-col p-4 space-y-2 min-w-0">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#9E7422]">Offering</span>
                {item.pricing && (
                  <span className="font-bold text-sm text-[#0B556A] truncate">{item.pricing}</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenDetail(item, 0)}
                className="text-left cursor-pointer"
              >
                <h4 className="font-serif text-base font-bold text-[#0B1E38] hover:text-[#0B556A] transition-colors line-clamp-2">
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
                  onClick={() => onOpenDetail(item, 0)}
                  className="text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
                >
                  Details →
                </button>
                {safeLink && (
                  <a
                    href={safeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B556A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#084152] transition shrink-0"
                  >
                    <span>Visit</span>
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
