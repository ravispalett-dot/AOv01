import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Expand,
  Images,
  LayoutGrid,
  Rows3,
  Share2,
} from 'lucide-react';
import { ArtSchoolGalleryImage, CreatorProfile } from '../types';
import { getPublishedSchoolGalleryImages } from '../utils/schoolGallery';
import { SchoolGalleryLightbox } from './SchoolGalleryLightbox';

interface SchoolPublicGalleryViewProps {
  school: CreatorProfile;
  initialCategory?: string;
  initialPhotoId?: string | null;
  isOwnProfile?: boolean;
  themeBtnWhiteText?: boolean;
  shareBaseUrl?: string;
  onBackToProfile: () => void;
  onOpenManageGallery?: () => void;
  onToast?: (msg: string) => void;
}

export const SchoolPublicGalleryView: React.FC<SchoolPublicGalleryViewProps> = ({
  school,
  initialCategory = 'All',
  initialPhotoId = null,
  isOwnProfile = false,
  themeBtnWhiteText = true,
  shareBaseUrl,
  onBackToProfile,
  onOpenManageGallery,
  onToast,
}) => {
  const schoolName =
    school.schoolDetails?.institutionName || school.artistName || school.name;
  const cityRegion = [school.cityVillage || school.district, school.state]
    .filter(Boolean)
    .join(', ');

  const publishedImages = useMemo(
    () => getPublishedSchoolGalleryImages(school),
    [school]
  );

  // Build ordered category tabs strictly from published images
  const availableCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const img of publishedImages) {
      const cat = img.category || 'General';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [publishedImages]);

  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    if (
      initialCategory &&
      initialCategory !== 'All' &&
      publishedImages.some((i) => i.category === initialCategory)
    ) {
      return initialCategory;
    }
    return 'All';
  });
  const [layoutMode, setLayoutMode] = useState<'masonry' | 'grid'>('masonry');
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'All') return publishedImages;
    return publishedImages.filter((img) => img.category === selectedCategory);
  }, [publishedImages, selectedCategory]);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(() => {
    if (!initialPhotoId) return null;
    const idx = publishedImages.findIndex((i) => i.id === initialPhotoId);
    return idx >= 0 ? idx : null;
  });

  const handleShareGallery = async () => {
    const url = shareBaseUrl
      ? `${shareBaseUrl}${shareBaseUrl.includes('?') ? '&' : '?'}gallery=1`
      : typeof window !== 'undefined'
      ? window.location.href
      : '';
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: `${schoolName} — Image Gallery`,
          text: `Explore photographs from ${schoolName} on ArtistOcean.`,
          url,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard && url) {
        await navigator.clipboard.writeText(url);
      }
      onToast?.('Art School gallery link copied');
    } catch {
      onToast?.('Gallery link ready to share');
    }
  };

  const renderCard = (item: ArtSchoolGalleryImage, idx: number, isMasonry: boolean) => {
    const isFailed = Boolean(failedIds[item.id]);
    const aspectClass = !isMasonry
      ? 'aspect-[4/3]'
      : item.aspectRatio === 'portrait'
      ? 'aspect-[3/4]'
      : item.aspectRatio === 'square'
      ? 'aspect-square'
      : 'aspect-[4/3]';

    return (
      <figure
        key={item.id}
        className={`group relative overflow-hidden rounded-2xl border border-[#E5DAC0] bg-white shadow-[0_10px_28px_-22px_rgba(9,20,52,0.22)] hover:shadow-[0_18px_40px_-20px_rgba(143,91,16,0.28)] hover:border-[#C78C20] transition-all duration-200 ${
          isMasonry ? 'break-inside-avoid mb-5' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => setLightboxIndex(idx)}
          className="block w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#192868]"
          aria-label={`Open ${item.title} in full viewer`}
        >
          <div className={`relative w-full overflow-hidden bg-[#152256] ${aspectClass}`}>
            {!isFailed && item.imageUrl ? (
              <img
                src={resolveSafeImageUrl(item.imageUrl)}
                alt={item.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() =>
                  setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                }
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
              />
            ) : (
              <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67] p-6 text-center">
                <Images className="h-7 w-7 opacity-80" />
                <span className="mt-2 text-xs text-white/85 font-medium line-clamp-2">
                  {item.title}
                </span>
              </div>
            )}

            {/* Measured dark scrim on hover for effortless inspection */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
              <span className="text-xs font-medium text-white/95 line-clamp-1 pr-3">
                {item.category}
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-[#192868] shrink-0 shadow-sm">
                <Expand className="h-4 w-4" />
              </span>
            </div>
          </div>

          <figcaption className="p-4 space-y-1">
            <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
              {item.category}
            </div>
            <div className="font-display text-sm sm:text-base font-bold text-[#192868] ao-theme-heading group-hover:text-[#9E7422] transition-colors leading-snug line-clamp-2">
              {item.title}
            </div>
            {item.description && (
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 pt-0.5">
                {item.description}
              </p>
            )}
          </figcaption>
        </button>
      </figure>
    );
  };

  return (
    <div className="w-full min-h-[75vh] bg-[#FAF3E0]">
      {/* Editorial Header Band */}
      <section className="w-full bg-white border-b border-[#E5DAC0]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToProfile}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] ao-theme-btn-outline px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to {schoolName} Profile</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleShareGallery}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DAC0] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5 text-[#9E7422]" />
                <span>Share Gallery</span>
              </button>

              {isOwnProfile && onOpenManageGallery && (
                <button
                  type="button"
                  onClick={onOpenManageGallery}
                  className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                    themeBtnWhiteText ? 'onboarding-white-text' : ''
                  } px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap`}
                >
                  <span>Manage Gallery</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pt-1">
            <div className="space-y-1.5 max-w-3xl">
              <div className="text-xs font-semibold text-[#9E7422] tracking-wide flex flex-wrap items-center gap-2">
                <span>{schoolName}</span>
                {cityRegion && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{cityRegion}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {publishedImages.length}{' '}
                  {publishedImages.length === 1 ? 'Photograph' : 'Photographs'}
                </span>
                {availableCategories.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {availableCategories.length}{' '}
                      {availableCategories.length === 1 ? 'Category' : 'Categories'}
                    </span>
                  </>
                )}
              </div>

              <h1
                style={{ textWrap: 'balance' }}
                className="fredericka-the-great-regular font-fredericka font-normal text-3xl sm:text-4xl text-[#192868] ao-theme-heading leading-tight"
              >
                Image Gallery
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                Explore campus studios, classrooms, student workshops, exhibitions, and institutional highlights from {schoolName}.
              </p>
            </div>

            {/* Layout Mode Switcher */}
            {publishedImages.length > 0 && (
              <div
                className="inline-flex items-center gap-1 p-1 rounded-xl border border-[#E5DAC0] bg-[#FAF6EA] self-start lg:self-auto shrink-0"
                role="group"
                aria-label="Gallery layout"
              >
                <button
                  type="button"
                  onClick={() => setLayoutMode('masonry')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    layoutMode === 'masonry'
                      ? 'bg-white text-[#192868] shadow-xs'
                      : 'text-slate-600 hover:text-[#192868]'
                  }`}
                >
                  <Rows3 className="h-3.5 w-3.5" />
                  <span>Masonry</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode('grid')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    layoutMode === 'grid'
                      ? 'bg-white text-[#192868] shadow-xs'
                      : 'text-slate-600 hover:text-[#192868]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
              </div>
            )}
          </div>

          {/* Interactive Category Filter Bar */}
          {availableCategories.length > 0 && (
            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-2 border-t border-[#EFE8D8]"
              role="tablist"
              aria-label="Filter gallery by category"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => setSelectedCategory('All')}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedCategory === 'All'
                    ? 'bg-[#192868] text-white ao-theme-btn'
                    : 'bg-[#FAF6EA] text-slate-700 hover:bg-[#F2E9D2] hover:text-[#192868]'
                }`}
              >
                All <span className="tabular-nums opacity-80">({publishedImages.length})</span>
              </button>
              {availableCategories.map(({ name, count }) => {
                const isSelected = selectedCategory === name;
                return (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(name)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#192868] text-white ao-theme-btn'
                        : 'bg-[#FAF6EA] text-slate-700 hover:bg-[#F2E9D2] hover:text-[#192868]'
                    }`}
                  >
                    {name} <span className="tabular-nums opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Gallery Collection Body */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-12">
        {publishedImages.length === 0 ? (
          <div className="max-w-2xl mx-auto rounded-2xl border border-dashed border-[#DFC686] bg-white px-6 py-14 text-center space-y-4">
            <div className="h-12 w-12 mx-auto rounded-xl border border-[#E5DAC0] bg-[#FAF6EA] flex items-center justify-center text-[#9E7422]">
              <Images className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-[#192868]">
                No Gallery Photographs Published Yet
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                {isOwnProfile
                  ? 'Upload and publish campus photos, workshops, exhibitions, and student achievements from My Profile → Image Gallery.'
                  : `${schoolName} has not published gallery photographs yet. Check back soon for campus highlights and exhibitions.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {isOwnProfile && onOpenManageGallery && (
                <button
                  type="button"
                  onClick={onOpenManageGallery}
                  className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                    themeBtnWhiteText ? 'onboarding-white-text' : ''
                  } px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer`}
                >
                  <span>Open Image Gallery Manager</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onBackToProfile}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Profile</span>
              </button>
            </div>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-[#E5DAC0] bg-white px-6 py-12 text-center space-y-3">
            <p className="text-sm font-semibold text-[#192868]">
              No published photographs in &ldquo;{selectedCategory}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Show All Photographs
            </button>
          </div>
        ) : layoutMode === 'masonry' ? (
          <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
            {filteredImages.map((item, idx) => renderCard(item, idx, true))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredImages.map((item, idx) => renderCard(item, idx, false))}
          </div>
        )}

        {/* Bottom Return Navigation */}
        {publishedImages.length > 0 && (
          <div className="mt-12 pt-6 border-t border-[#E5DAC0] flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-600 tabular-nums">
              Showing {filteredImages.length} of {publishedImages.length} published{' '}
              {publishedImages.length === 1 ? 'photograph' : 'photographs'} · {schoolName}
            </p>
            <button
              type="button"
              onClick={onBackToProfile}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] ao-theme-btn-outline px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Art School Profile</span>
            </button>
          </div>
        )}
      </section>

      {/* Lightbox Viewer */}
      {lightboxIndex !== null && filteredImages[lightboxIndex] && (
        <SchoolGalleryLightbox
          images={filteredImages}
          activeIndex={lightboxIndex}
          schoolName={schoolName}
          shareBaseUrl={shareBaseUrl}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
          onToast={onToast}
        />
      )}
    </div>
  );
};
