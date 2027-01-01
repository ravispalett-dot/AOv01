import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Check,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Save,
  Globe,
  RotateCcw,
  Images,
  Sparkles,
  Plus,
  Palette,
} from 'lucide-react';
import { CreatorProfile, Creation, ArtSchoolHeroBanner as ArtSchoolHeroBannerData } from '../types';
import { useApp } from '../context/AppContext';
import { compressImageFile } from '../utils/imageUtils';
import {
  DEFAULT_SCHOOL_GALLERY_FALLBACKS,
  extractCreatorGalleryImages,
  GalleryImageOption,
  getSavedHeroBanner,
  resolveArtSchoolHeroData,
} from '../utils/schoolHeroGallery';
import {
  buildArtSchoolThemeFromHex,
  DEFAULT_ART_SCHOOL_THEME_COLOR,
  getSavedSchoolThemeColor,
  normalizeHexColor,
} from '../utils/schoolThemeColor';
import { ArtSchoolHeroBanner } from './ArtSchoolHeroBanner';

const GOLD_DIVIDER_BAR =
  'linear-gradient(90deg, #8A540E 0%, #DF9F2B 18%, #FFF4B8 48%, #E5AC38 72%, #8A540E 100%)';
const GOLD_CARD_RIM =
  'linear-gradient(135deg, #C7922E 0%, #F7DF92 28%, #D49B32 54%, #FFF4C2 78%, #B27A1C 100%)';

interface HeroBannerManagerTabProps {
  creator: CreatorProfile;
  creations: Creation[];
  accentColor: string;
  onOpenPublicProfile: () => void;
  onOpenShowcase: () => void;
}

export const HeroBannerManagerTab: React.FC<HeroBannerManagerTabProps> = ({
  creator,
  creations,
  accentColor,
  onOpenPublicProfile,
  onOpenShowcase,
}) => {
  const { updateCreatorProfile, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resolvedDefaults = useMemo(
    () => resolveArtSchoolHeroData(creator, creations),
    [creator, creations]
  );

  const uploadedGallery = useMemo(
    () => extractCreatorGalleryImages(creator, creations),
    [creator, creations]
  );

  const savedBanner = useMemo(() => getSavedHeroBanner(creator), [creator]);
  const savedThemeColor = useMemo(() => getSavedSchoolThemeColor(creator), [creator]);

  const [kicker, setKicker] = useState<string>(
    savedBanner.kicker ?? resolvedDefaults.kicker
  );
  const [heading, setHeading] = useState<string>(
    savedBanner.heading ?? resolvedDefaults.heading
  );
  const [description, setDescription] = useState<string>(
    savedBanner.description ?? resolvedDefaults.description
  );
  const [selectedImages, setSelectedImages] = useState<string[]>(() => {
    if (savedBanner.images && savedBanner.images.length > 0) {
      return savedBanner.images;
    }
    return uploadedGallery.map((g) => g.url);
  });

  // Main Theme Colour state (null = Default ArtistOcean Theme)
  const [themeColor, setThemeColor] = useState<string | null>(savedThemeColor);
  const [hexInput, setHexInput] = useState<string>(
    savedThemeColor || DEFAULT_ART_SCHOOL_THEME_COLOR
  );
  const [themeSavedFeedback, setThemeSavedFeedback] = useState(false);

  const [isUploading, setIsUploading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Sync when switching to another profile
  useEffect(() => {
    const nextSaved = getSavedHeroBanner(creator);
    const nextResolved = resolveArtSchoolHeroData(creator, creations);
    const nextGallery = extractCreatorGalleryImages(creator, creations);
    const nextTheme = getSavedSchoolThemeColor(creator);
    setKicker(nextSaved.kicker ?? nextResolved.kicker);
    setHeading(nextSaved.heading ?? nextResolved.heading);
    setDescription(nextSaved.description ?? nextResolved.description);
    setSelectedImages(
      nextSaved.images && nextSaved.images.length > 0
        ? nextSaved.images
        : nextGallery.map((g) => g.url)
    );
    setThemeColor(nextTheme);
    setHexInput(nextTheme || DEFAULT_ART_SCHOOL_THEME_COLOR);
    setIsDirty(false);
  }, [creator.id]);

  const liveTheme = useMemo(
    () => buildArtSchoolThemeFromHex(themeColor || DEFAULT_ART_SCHOOL_THEME_COLOR, Boolean(themeColor)),
    [themeColor]
  );

  const persistHeroBanner = (overrides?: Partial<ArtSchoolHeroBannerData>) => {
    const cleanHeading = (overrides?.heading ?? heading).trim() || resolvedDefaults.heading;
    const nextThemeColor =
      overrides && 'themeColor' in overrides ? overrides.themeColor : themeColor || undefined;

    const payload: ArtSchoolHeroBannerData = {
      kicker: (overrides?.kicker ?? kicker).trim(),
      heading: cleanHeading,
      description: (overrides?.description ?? description).trim(),
      images: overrides?.images ?? selectedImages,
      themeColor: nextThemeColor,
      updatedAt: new Date().toISOString(),
    };

    updateCreatorProfile(creator.id, {
      heroBanner: payload,
      ...(creator.schoolDetails
        ? {
            schoolDetails: {
              ...creator.schoolDetails,
              heroBanner: payload,
            },
          }
        : {}),
    });
  };

  const handleColorPickerChange = (rawValue: string) => {
    const normalized = normalizeHexColor(rawValue);
    if (!normalized) return;
    setThemeColor(normalized);
    setHexInput(normalized);
    setIsDirty(true);
  };

  const handleHexInputChange = (rawValue: string) => {
    const prefixed = rawValue.startsWith('#') ? rawValue : `#${rawValue}`;
    const cleaned = prefixed.slice(0, 7).toUpperCase();
    setHexInput(cleaned);
    const normalized = normalizeHexColor(cleaned);
    if (normalized) {
      setThemeColor(normalized);
      setIsDirty(true);
    }
  };

  const handleSaveThemeColorOnly = () => {
    const normalized = normalizeHexColor(hexInput) || themeColor;
    if (!normalized) {
      showToast('Please select a valid colour before saving.');
      return;
    }
    setThemeColor(normalized);
    setHexInput(normalized);
    persistHeroBanner({ themeColor: normalized });
    setThemeSavedFeedback(true);
    setIsDirty(false);
    showToast(`Main Theme Colour (${normalized}) saved to your Art School Public Page!`);
    window.setTimeout(() => setThemeSavedFeedback(false), 2600);
  };

  const handleResetThemeColorToDefault = () => {
    setThemeColor(null);
    setHexInput(DEFAULT_ART_SCHOOL_THEME_COLOR);
    persistHeroBanner({ themeColor: undefined });
    setThemeSavedFeedback(false);
    setIsDirty(false);
    showToast('Restored default ArtistOcean Public Page theme.');
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const compressed = await compressImageFile(file, 1100, 0.82);
        uploadedUrls.push(compressed);
      }

      if (uploadedUrls.length > 0) {
        setSelectedImages((prev) => {
          const existing = new Set(prev);
          const merged = [...prev];
          uploadedUrls.forEach((u) => {
            if (!existing.has(u)) {
              merged.push(u);
              existing.add(u);
            }
          });
          return merged.slice(0, 18);
        });
        setIsDirty(true);
        showToast(
          `Added ${uploadedUrls.length} ${uploadedUrls.length === 1 ? 'image' : 'images'} to your Hero Banner.`
        );
      }
    } catch {
      showToast('Could not process one or more selected images.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleGalleryImage = (url: string) => {
    setSelectedImages((prev) => {
      if (prev.includes(url)) {
        return prev.filter((item) => item !== url);
      }
      if (prev.length >= 18) {
        showToast('Hero Banner supports up to 18 scrolling gallery images.');
        return prev;
      }
      return [...prev, url];
    });
    setIsDirty(true);
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= selectedImages.length) return;
    setSelectedImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
    setIsDirty(true);
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, idx) => idx !== index));
    setIsDirty(true);
  };

  const handleSelectAllUploaded = () => {
    const urls = uploadedGallery.map((g) => g.url).slice(0, 18);
    if (urls.length === 0) {
      showToast('No uploaded gallery photos found yet. Upload images below or in My Showcase.');
      return;
    }
    setSelectedImages(urls);
    setIsDirty(true);
    showToast(`Selected all ${urls.length} uploaded gallery images.`);
  };

  const handleResetToDefaults = () => {
    const school = creator.schoolDetails;
    setKicker(
      school
        ? [
            school.institutionType || 'Art School & Conservatory',
            school.yearEstablished ? `Est. ${school.yearEstablished}` : '',
          ]
            .filter(Boolean)
            .join(' · ')
        : 'Our Philosophy on Art & Learning'
    );
    setHeading(school?.institutionName || creator.artistName || creator.name || 'Art School');
    setDescription(school?.aboutInstitution || creator.bio || '');
    setSelectedImages(uploadedGallery.map((g) => g.url));
    setThemeColor(null);
    setHexInput(DEFAULT_ART_SCHOOL_THEME_COLOR);
    setIsDirty(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHeading = heading.trim();
    if (!cleanHeading) {
      showToast('Please enter a Hero Banner heading (Academy / School Name).');
      return;
    }

    persistHeroBanner({
      kicker: kicker.trim(),
      heading: cleanHeading,
      description: description.trim(),
      images: selectedImages,
      themeColor: themeColor || undefined,
    });

    setIsDirty(false);
    setSavedFeedback(true);
    showToast('Hero Banner & Theme Colour saved to your Public Profile!');
    window.setTimeout(() => setSavedFeedback(false), 2600);
  };

  const previewImages: GalleryImageOption[] = useMemo(() => {
    if (selectedImages.length === 0) {
      return uploadedGallery.length > 0 ? uploadedGallery : DEFAULT_SCHOOL_GALLERY_FALLBACKS;
    }
    const galleryByUrl = new Map(uploadedGallery.map((g) => [g.url, g]));
    return selectedImages.map((url, idx) => {
      const match = galleryByUrl.get(url);
      return (
        match || {
          url,
          title: `${heading || creator.artistName} · Image ${idx + 1}`,
          sourceLabel: 'Hero Banner',
        }
      );
    });
  }, [selectedImages, uploadedGallery, heading, creator.artistName]);

  const cityRegion = [creator.cityVillage || creator.district || creator.locality, creator.state]
    .filter(Boolean)
    .join(', ');

  const isThemeUnchangedFromSaved = (themeColor || null) === (savedThemeColor || null);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
            Art School Public Page Customizer
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#0B1E38]">
            Hero Banner &amp; Theme Colour
          </h2>
          <p className="mt-1 text-sm text-slate-600 max-w-2xl">
            Personalise your Art School Public Page theme colour, scrolling gallery images, Academy headline, and school information while keeping ArtistOcean&apos;s Golden Gradient identity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenPublicProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF8F4] hover:bg-white text-[#0B1E38] px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5 text-[#9E7422]" />
            <span>View Public Profile</span>
          </button>
        </div>
      </div>

      {/* Live Split Hero Banner Preview */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            Live Public Profile Hero Preview
          </span>
          <span className="text-xs text-slate-500">
            {selectedImages.length > 0
              ? `${selectedImages.length} selected ${selectedImages.length === 1 ? 'image' : 'images'} scrolling vertically & horizontally`
              : uploadedGallery.length > 0
              ? `Auto-syncing ${uploadedGallery.length} gallery uploads`
              : 'Showing academy sample collage until you add gallery photos'}
            {' · '}
            {themeColor ? `Theme ${themeColor}` : 'Default Theme'}
          </span>
        </div>

        <ArtSchoolHeroBanner
          creator={creator}
          creations={creations}
          displayName={creator.artistName || creator.name}
          cityRegion={cityRegion}
          isOwnProfile={true}
          isLoggedOut={false}
          isFollowing={false}
          followersCount={creator.stats?.followersCount || 0}
          isVerifiedAccount={creator.verificationStatus === 'verified'}
          isViewerPrimeForChat={true}
          onToggleFollow={() => {}}
          onOpenChat={() => {}}
          onInquire={() => {}}
          onSignIn={() => {}}
          compactPreview={true}
          previewOverride={{
            kicker,
            heading,
            description,
            images: previewImages,
            themeColor,
          }}
        />
      </div>

      {/* Main Editor Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Main Theme Colour (Strictly for Art School Public Page) */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-3.5">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38] flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#9E7422]" />
                <span>1. Main Theme Colour</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose a single primary colour for your Art School Public Page menu, headings, buttons, and highlights. Golden Gradient borders, outlines, and accents are preserved automatically.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-500 shrink-0">
              {themeColor ? (
                <span className="font-mono font-semibold text-slate-800">{themeColor}</span>
              ) : (
                <span>Default ArtistOcean Theme</span>
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Single-Colour Picker & Actions */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-stone-200/90 bg-[#FDFCF9] p-4 sm:p-5">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="school-main-theme-color"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Select Primary Theme Colour
                  </label>

                  <div className="flex items-center gap-3">
                    <label
                      htmlFor="school-main-theme-color"
                      className="relative h-12 w-14 rounded-xl p-[2px] cursor-pointer shrink-0 shadow-xs transition-transform active:scale-95"
                      style={{ backgroundImage: GOLD_CARD_RIM }}
                      title="Open colour picker"
                    >
                      <span
                        className="block h-full w-full rounded-[10px] border border-white/60"
                        style={{ backgroundColor: liveTheme.primary }}
                      />
                      <input
                        id="school-main-theme-color"
                        type="color"
                        value={liveTheme.primary}
                        onChange={(e) => handleColorPickerChange(e.target.value)}
                        aria-label="Main Theme Colour picker"
                        className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
                      />
                    </label>

                    <div className="flex-1 min-w-0">
                      <label htmlFor="school-main-theme-hex" className="sr-only">
                        Hex colour code
                      </label>
                      <input
                        id="school-main-theme-hex"
                        type="text"
                        value={hexInput}
                        onChange={(e) => handleHexInputChange(e.target.value)}
                        placeholder="#192868"
                        maxLength={7}
                        spellCheck={false}
                        className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 font-mono text-sm font-bold text-slate-900 uppercase tracking-wider focus:border-[#9E7422] focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-slate-500">
                        Click the swatch or enter any 6-digit hex code.
                      </p>
                    </div>
                  </div>
                </div>

                {themeColor && liveTheme.headingAdjustedForContrast && (
                  <p className="text-[11px] text-slate-600 leading-relaxed bg-[#FAF6EA] border border-[#E7DEC8] rounded-lg px-3 py-2">
                    Your selected colour is bright — headings and active menu text automatically use a deeper tone of the same hue so text remains legible on light backgrounds.
                  </p>
                )}
              </div>

              {/* Save & Reset to Default Controls */}
              <div className="pt-3 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleResetThemeColorToDefault}
                  disabled={!themeColor && !savedThemeColor}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-700 px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset to Default</span>
                </button>

                <div className="flex items-center gap-2">
                  {themeSavedFeedback && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <Check className="h-3.5 w-3.5" />
                      <span>Saved</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveThemeColorOnly}
                    disabled={!themeColor || isThemeUnchangedFromSaved}
                    className="ao-btn-navy inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Colour</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Public Page Theme & Golden Gradient Harmony Preview */}
            <div className="lg:col-span-7 flex flex-col">
              <div
                className="rounded-[16px] p-[1.5px] h-full shadow-xs"
                style={{ backgroundImage: GOLD_CARD_RIM }}
              >
                <div className="h-full rounded-[14.5px] bg-[#FAF3E0] overflow-hidden flex flex-col justify-between">
                  {/* Mini Public Page Header with Golden Gradient Top Trim + Active Menu Highlight */}
                  <div>
                    <div
                      className="h-[2.5px] w-full"
                      style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                      aria-hidden="true"
                    />
                    <div className="bg-white/95 border-b border-[#E4D5B2] px-4 py-2.5 flex items-center justify-between gap-3">
                      <span
                        className="text-xs font-bold truncate"
                        style={{ color: liveTheme.heading }}
                      >
                        {heading || creator.artistName || creator.name}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] font-semibold">
                        <span
                          className="relative px-2 py-0.5 rounded-md"
                          style={{
                            color: liveTheme.heading,
                            backgroundColor: liveTheme.softBg,
                          }}
                        >
                          About
                          <span
                            className="absolute inset-x-1.5 -bottom-[9px] h-[2px] rounded-full"
                            style={{ backgroundColor: liveTheme.primary }}
                          />
                        </span>
                        <span className="text-slate-500">Works</span>
                        <span className="text-slate-500">Contact</span>
                      </div>
                    </div>

                    {/* Mini Editorial Content Card showing Heading, Buttons & Active Tab */}
                    <div className="p-4 space-y-3.5">
                      <div className="rounded-xl bg-white border border-[#DFC686]/90 overflow-hidden shadow-2xs">
                        <div
                          className="h-[2px] w-full"
                          style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                          aria-hidden="true"
                        />
                        <div className="p-3.5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9E7422]">
                                Public Page Live Preview
                              </div>
                              <div
                                className="text-base font-bold leading-snug"
                                style={{
                                  fontFamily: '"Playfair Display", Georgia, serif',
                                  color: liveTheme.heading,
                                }}
                              >
                                Selected Works &amp; Academy Overview
                              </div>
                            </div>

                            {/* Segmented Filter Tabs */}
                            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#FAF8F4] border border-[#E7DEC8] text-[10px] font-bold">
                              <span
                                className="px-2 py-1 rounded-md border border-[#DFC686]"
                                style={{
                                  backgroundColor: liveTheme.primary,
                                  color: liveTheme.onPrimary,
                                }}
                              >
                                All
                              </span>
                              <span className="px-2 py-1 text-slate-600">Painting</span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="inline-flex items-center rounded-lg border border-[#DFC686] px-3 py-1.5 text-[11px] font-bold"
                              style={{
                                backgroundColor: liveTheme.primary,
                                color: liveTheme.onPrimary,
                              }}
                            >
                              Primary Action
                            </span>
                            <span
                              className="inline-flex items-center rounded-lg border bg-white px-3 py-1.5 text-[11px] font-semibold"
                              style={{
                                color: liveTheme.heading,
                                borderColor: liveTheme.softBorder,
                              }}
                            >
                              Secondary Action
                            </span>
                            <span
                              className="inline-flex items-center rounded-lg border border-[#FFF4B8]/70 px-3 py-1.5 text-[11px] font-bold text-[#091434]"
                              style={{
                                backgroundImage:
                                  'linear-gradient(135deg, #B67714 0%, #E7B23B 24%, #FFF3B2 49%, #E6AE35 74%, #A4670E 100%)',
                              }}
                            >
                              Golden Gradient CTA
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Footer Colophon with Preserved Golden Divider */}
                  <div>
                    <div
                      className="h-[2px] w-full"
                      style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                      aria-hidden="true"
                    />
                    <div
                      className="px-4 py-2 flex items-center justify-between text-[10px] text-[#E2E8F0]"
                      style={{
                        backgroundImage: `linear-gradient(90deg, ${liveTheme.deep} 0%, ${liveTheme.primary} 50%, ${liveTheme.deep} 100%)`,
                      }}
                    >
                      <span className="font-bold text-[#FCE28E] truncate">
                        {heading || creator.artistName || creator.name}
                      </span>
                      <span className="text-[#FCE28E] font-mono shrink-0">Golden Gradient Preserved</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Headline & School Info Text */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="border-b border-stone-200/80 pb-3">
            <h3 className="font-display text-lg font-bold text-[#0B1E38]">
              2. Headline &amp; School Information
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Displayed cleanly beside the scrolling photo gallery on your Public Profile hero banner.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="hero-banner-heading"
                className="block text-xs font-bold text-slate-700"
              >
                Headline (Academy / School Name) *
              </label>
              <input
                id="hero-banner-heading"
                type="text"
                required
                maxLength={120}
                value={heading}
                onChange={(e) => {
                  setHeading(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="e.g. Chitrakala Heritage Academy"
                className="w-full rounded-xl border border-stone-300 bg-[#FDFCF9] px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#0E7490] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hero-banner-kicker"
                className="block text-xs font-bold text-slate-700"
              >
                Subtitle / Philosophy Kicker (Optional)
              </label>
              <input
                id="hero-banner-kicker"
                type="text"
                maxLength={90}
                value={kicker}
                onChange={(e) => {
                  setKicker(e.target.value);
                  setIsDirty(true);
                }}
                placeholder="e.g. Our Philosophy on Learning · Est. 2002"
                className="w-full rounded-xl border border-stone-300 bg-[#FDFCF9] px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0E7490] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="hero-banner-description"
                className="block text-xs font-bold text-slate-700"
              >
                Additional School Info / Description
              </label>
              <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                {description.length} / 650
              </span>
            </div>
            <textarea
              id="hero-banner-description"
              rows={4}
              maxLength={650}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Share your academy's philosophy, studio fellowships, disciplines taught, and what makes your school unique..."
              className="w-full rounded-xl border border-stone-300 bg-[#FDFCF9] px-3.5 py-2.5 text-sm text-slate-800 leading-relaxed focus:border-[#0E7490] focus:bg-white focus:outline-none resize-y"
            />
          </div>
        </div>

        {/* Section 3: Hero Gallery Images (Upload + Pick from User Gallery) */}
        <div className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-3">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                3. Scrolling Gallery Images ({selectedImages.length}/18)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Upload photos directly or select images from your uploaded Showcase gallery. These scroll vertically and horizontally in your Hero Banner.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadFiles}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                style={{ backgroundColor: accentColor }}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#FFFFFF] onboarding-white-text hover:brightness-105 transition-all cursor-pointer disabled:opacity-60"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{isUploading ? 'Uploading...' : 'Upload Images'}</span>
              </button>
            </div>
          </div>

          {/* Active Selected Hero Images List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                Selected for Hero Banner Collage
              </span>
              {selectedImages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedImages([]);
                    setIsDirty(true);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                >
                  Clear Selection (Use Auto Gallery)
                </button>
              )}
            </div>

            {selectedImages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-6 text-center space-y-2">
                <Images className="h-6 w-6 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-600">
                  No custom hero selection yet — your Public Profile Hero Banner will automatically pick up images from your uploaded Showcase gallery.
                </p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-1.5 text-xs font-bold text-[#0B1E38] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Upload Hero Photos</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {selectedImages.map((url, idx) => (
                  <div
                    key={`${url.slice(0, 48)}-${idx}`}
                    className="group relative rounded-xl overflow-hidden border border-stone-200 bg-stone-100 aspect-[4/3]"
                  >
                    <img
                      src={resolveSafeImageUrl(url)}
                      alt={`Hero gallery ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-1.5 left-1.5 rounded-md bg-[#091434]/80 px-1.5 py-0.5 text-[10px] font-bold font-mono text-[#FFFFFF] onboarding-white-text tabular-nums">
                      #{idx + 1}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-[#091434]/85 via-[#091434]/50 to-transparent flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          title="Move earlier"
                          aria-label="Move image left"
                          className="h-6 w-6 rounded-md bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === selectedImages.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          title="Move later"
                          aria-label="Move image right"
                          className="h-6 w-6 rounded-md bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        title="Remove from Hero Banner"
                        aria-label="Remove image from Hero Banner"
                        className="h-6 w-6 rounded-md bg-red-600 hover:bg-red-700 text-[#FFFFFF] onboarding-white-text flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pick from User's Uploaded Gallery / Showcase */}
          <div className="pt-4 border-t border-stone-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-700 block">
                  Pick from Your Uploaded Gallery ({uploadedGallery.length})
                </span>
                <span className="text-[11px] text-slate-500">
                  Click any uploaded gallery photo below to include or remove it from your scrolling Hero Banner.
                </span>
              </div>

              <div className="flex items-center gap-2">
                {uploadedGallery.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSelectAllUploaded}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-[#FAF8F4] hover:bg-white px-2.5 py-1.5 text-xs font-bold text-[#0B1E38] cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-[#9E7422]" />
                    <span>Select All Gallery</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenShowcase}
                  className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                >
                  Manage My Showcase
                </button>
              </div>
            </div>

            {uploadedGallery.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] px-4 py-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span>
                  You haven&apos;t uploaded any Showcase gallery images yet. Upload directly above or add creations in <strong>My Showcase</strong>.
                </span>
                <button
                  type="button"
                  onClick={onOpenShowcase}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-bold text-[#0B1E38] shrink-0 cursor-pointer"
                >
                  <span>Go to My Showcase</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {uploadedGallery.map((item, idx) => {
                  const isSelected = selectedImages.includes(item.url);
                  return (
                    <button
                      key={`${item.url.slice(0, 48)}-pick-${idx}`}
                      type="button"
                      onClick={() => toggleGalleryImage(item.url)}
                      className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all cursor-pointer aspect-[4/3] ${
                        isSelected
                          ? 'border-[#0B1E38] ring-2 ring-[#0B1E38]/20'
                          : 'border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <img
                        src={resolveSafeImageUrl(item.url)}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#091434]/85 via-[#091434]/40 to-transparent px-2 py-1.5">
                        <span className="block text-[11px] font-semibold text-[#FFFFFF] onboarding-white-text truncate">
                          {item.title}
                        </span>
                      </div>
                      <span
                        className={`absolute top-1.5 right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border shadow-xs transition-colors ${
                          isSelected
                            ? 'bg-[#0B1E38] border-white text-[#FFFFFF] onboarding-white-text'
                            : 'bg-white/90 border-stone-300 text-slate-600'
                        }`}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Plus className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Save Action Bar */}
        <div className="rounded-2xl border border-stone-200/90 bg-white px-5 py-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All to Defaults</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {savedFeedback && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <Check className="h-4 w-4" />
                <span>Saved to Public Profile</span>
              </span>
            )}
            <button
              type="submit"
              className="ao-btn-navy inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer"
            >
              <Save className="h-4 w-4" />
              <span>{isDirty ? 'Save Hero Banner & Theme' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
