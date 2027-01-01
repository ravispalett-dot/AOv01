import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  UserCheck,
  MessageCircle,
  Mail,
  Lock,
  LogIn,
  Pause,
  Play,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { CreatorProfile, Creation } from '../types';
import {
  GalleryImageOption,
  resolveArtSchoolHeroData,
} from '../utils/schoolHeroGallery';
import { resolveArtSchoolTheme } from '../utils/schoolThemeColor';

const GOLD_DIVIDER_BAR =
  'linear-gradient(90deg, #8A540E 0%, #DF9F2B 18%, #FFF4B8 48%, #E5AC38 72%, #8A540E 100%)';

interface ArtSchoolHeroBannerProps {
  creator: CreatorProfile;
  creations: Creation[];
  displayName: string;
  cityRegion?: string;
  isOwnProfile: boolean;
  isLoggedOut: boolean;
  isFollowing: boolean;
  followersCount: number;
  isVerifiedAccount: boolean;
  isPrime?: boolean;
  activeSealImg?: string;
  verificationSealImg?: string;
  sealRoleLabel?: string;
  onInspectSeal?: (which: 'tier' | 'verification') => void;
  isViewerPrimeForChat: boolean;
  onToggleFollow: () => void;
  onOpenChat: () => void;
  onInquire: () => void;
  onJoinStudent?: () => void;
  isStudentInSchoolCircle?: boolean;
  onOpenSchoolCircle?: () => void;
  onSignIn: () => void;
  onEditHeroBanner?: () => void;
  onOpenImage?: (item: GalleryImageOption, allImages: GalleryImageOption[], index: number) => void;
  /** Optional override used for WYSIWYG live preview inside the Hero Banner editor tab */
  previewOverride?: {
    kicker?: string;
    heading?: string;
    description?: string;
    images?: GalleryImageOption[];
    themeColor?: string | null;
  };
  compactPreview?: boolean;
}

const buildColumnTiles = (
  pool: GalleryImageOption[],
  colIndex: number,
  targetCount: number
): GalleryImageOption[] => {
  if (pool.length === 0) return [];
  const items: GalleryImageOption[] = [];
  const offset = (colIndex * 2) % pool.length;
  for (let i = 0; i < targetCount; i++) {
    items.push(pool[(offset + i) % pool.length]);
  }
  return items;
};

export const ArtSchoolHeroBanner: React.FC<ArtSchoolHeroBannerProps> = ({
  creator,
  creations,
  displayName,
  cityRegion,
  isOwnProfile,
  isLoggedOut,
  isFollowing,
  followersCount,
  isVerifiedAccount,
  isPrime = false,
  activeSealImg,
  verificationSealImg,
  sealRoleLabel = 'Art School',
  onInspectSeal,
  isViewerPrimeForChat,
  onToggleFollow,
  onOpenChat,
  onInquire,
  onJoinStudent,
  isStudentInSchoolCircle = false,
  onOpenSchoolCircle,
  onSignIn,
  onOpenImage,
  previewOverride,
  compactPreview = false,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});
  const [logoFailed, setLogoFailed] = useState(false);

  const resolved = useMemo(
    () => resolveArtSchoolHeroData(creator, creations),
    [creator, creations]
  );

  const schoolTheme = useMemo(
    () =>
      resolveArtSchoolTheme(
        creator,
        previewOverride && 'themeColor' in previewOverride
          ? previewOverride.themeColor
          : undefined
      ),
    [creator, previewOverride?.themeColor]
  );

  const hasCustomTheme = Boolean(schoolTheme?.isCustom);
  const whiteTextOnPrimary = !hasCustomTheme || schoolTheme?.onPrimary === '#FFFFFF';

  const kicker =
    previewOverride?.kicker !== undefined
      ? previewOverride.kicker.trim() || resolved.kicker
      : resolved.kicker;
  const heading =
    previewOverride?.heading !== undefined
      ? previewOverride.heading.trim() || resolved.heading
      : resolved.heading;
  const description =
    previewOverride?.description !== undefined
      ? previewOverride.description.trim() || resolved.description
      : resolved.description;
  const activeImages =
    previewOverride?.images && previewOverride.images.length > 0
      ? previewOverride.images
      : resolved.images;

  const school = creator.schoolDetails;
  const schoolLogo = school?.institutionLogo || creator.avatar;
  const monogram = (heading || displayName || 'A')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  // Distribute user gallery uploads across 3 vertical columns (opposing scroll directions) + 1 horizontal strip
  const col1 = useMemo(() => buildColumnTiles(activeImages, 0, Math.max(4, activeImages.length)), [activeImages]);
  const col2 = useMemo(() => buildColumnTiles(activeImages, 1, Math.max(4, activeImages.length)), [activeImages]);
  const col3 = useMemo(() => buildColumnTiles(activeImages, 2, Math.max(4, activeImages.length)), [activeImages]);
  const horizontalTiles = useMemo(
    () => buildColumnTiles(activeImages, 0, Math.max(6, activeImages.length)),
    [activeImages]
  );

  const col1Heights = compactPreview
    ? ['h-28', 'h-32', 'h-24', 'h-30']
    : ['h-44 sm:h-52', 'h-52 sm:h-60', 'h-40 sm:h-48', 'h-48 sm:h-56'];
  const col2Heights = compactPreview
    ? ['h-32', 'h-24', 'h-30', 'h-28']
    : ['h-52 sm:h-60', 'h-40 sm:h-48', 'h-48 sm:h-56', 'h-44 sm:h-52'];
  const col3Heights = compactPreview
    ? ['h-26', 'h-32', 'h-28', 'h-24']
    : ['h-48 sm:h-56', 'h-44 sm:h-52', 'h-56 sm:h-64', 'h-40 sm:h-48'];

  const renderTile = (
    item: GalleryImageOption,
    heightClass: string,
    key: string,
    indexInPool: number,
    extraClasses = ''
  ) => {
    const isBroken = Boolean(brokenUrls[item.url]);
    const clickable = Boolean(onOpenImage && !compactPreview);

    return (
      <div
        key={key}
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        onClick={() => {
          if (clickable && onOpenImage) {
            onOpenImage(item, activeImages, indexInPool);
          }
        }}
        onKeyDown={(e) => {
          if (clickable && onOpenImage && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onOpenImage(item, activeImages, indexInPool);
          }
        }}
        className={`group relative w-full ${heightClass} ${extraClasses} overflow-hidden bg-[#E5E3DD] shrink-0 ${
          clickable ? 'cursor-pointer' : ''
        }`}
      >
        {!isBroken ? (
          <img
            src={resolveSafeImageUrl(item.url)}
            alt={item.title}
            referrerPolicy="no-referrer"
            onError={() => setBrokenUrls((prev) => ({ ...prev, [item.url]: true }))}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#192868] to-[#091434] text-[#FCE28E] p-3 text-center">
            <ImageIcon className="h-5 w-5 opacity-80 mb-1" />
            <span className="text-[11px] font-semibold line-clamp-2">{item.title}</span>
          </div>
        )}
      </div>
    );
  };

  const institutionTypeLabel = school?.institutionType || 'Fine Arts Academy';

  return (
    <section
      id={compactPreview ? undefined : 'pp-hero'}
      style={hasCustomTheme && schoolTheme ? schoolTheme.cssVars : undefined}
      className={`relative w-full overflow-hidden bg-[#EFEFED] ${
        hasCustomTheme ? 'ao-school-custom-theme' : ''
      } ${
        compactPreview ? 'rounded-2xl border border-[#DFC686] shadow-sm' : ''
      }`}
    >
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 items-stretch ${
          compactPreview ? 'min-h-[340px]' : 'min-h-[540px] lg:min-h-[620px]'
        }`}
      >
        {/* LEFT HALF: Vertical Multi-Column & Horizontal Scrolling User Gallery Collage */}
        <div
          data-paused={isPaused ? 'true' : 'false'}
          className="ao-school-collage lg:col-span-6 relative bg-white flex flex-col overflow-hidden select-none"
        >


          {/* 3-Column Staggered Vertical Scrolling Photo Wall */}
          <div
            className={`relative w-full overflow-hidden bg-white p-2 sm:p-2.5 pb-0 ${
              compactPreview ? 'h-[240px]' : 'h-[340px] sm:h-[420px] lg:h-[476px]'
            }`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 h-full">
              {/* Column 1: Scrolls Upward */}
              <div className="relative h-full overflow-hidden">
                <div className="ao-marquee-track ao-marquee-up flex flex-col gap-2 sm:gap-2.5">
                  {[0, 1].map((dup) => (
                    <div key={`c1-${dup}`} className="flex flex-col gap-2 sm:gap-2.5">
                      {col1.map((item, idx) =>
                        renderTile(
                          item,
                          col1Heights[idx % col1Heights.length],
                          `c1-${dup}-${idx}`,
                          idx % activeImages.length
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 2: Scrolls Downward (Opposing Vertical Flow) */}
              <div className="relative h-full overflow-hidden">
                <div className="ao-marquee-track ao-marquee-down flex flex-col gap-2 sm:gap-2.5">
                  {[0, 1].map((dup) => (
                    <div key={`c2-${dup}`} className="flex flex-col gap-2 sm:gap-2.5">
                      {col2.map((item, idx) =>
                        renderTile(
                          item,
                          col2Heights[idx % col2Heights.length],
                          `c2-${dup}-${idx}`,
                          (idx + 1) % activeImages.length
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Column 3: Scrolls Upward (Desktop & Tablet) */}
              <div className="hidden sm:block relative h-full overflow-hidden">
                <div
                  className="ao-marquee-track ao-marquee-up flex flex-col gap-2 sm:gap-2.5"
                  style={{ animationDuration: '37s' }}
                >
                  {[0, 1].map((dup) => (
                    <div key={`c3-${dup}`} className="flex flex-col gap-2 sm:gap-2.5">
                      {col3.map((item, idx) =>
                        renderTile(
                          item,
                          col3Heights[idx % col3Heights.length],
                          `c3-${dup}-${idx}`,
                          (idx + 2) % activeImages.length
                        )
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Horizontal Scrolling Gallery Strip (Dual-Axis Vertical + Horizontal Motion) */}
          <div
            className={`relative w-full overflow-hidden bg-white p-2 sm:p-2.5 ${
              compactPreview ? 'h-[98px]' : 'h-[126px] sm:h-[144px]'
            }`}
          >
            <div className="ao-marquee-track ao-marquee-left flex items-stretch gap-2 sm:gap-2.5 h-full w-max">
              {[0, 1].map((dup) => (
                <div key={`h-${dup}`} className="flex items-stretch gap-2 sm:gap-2.5 h-full">
                  {horizontalTiles.map((item, idx) =>
                    renderTile(
                      item,
                      'h-full',
                      `h-${dup}-${idx}`,
                      idx % activeImages.length,
                      compactPreview ? '!w-28' : '!w-36 sm:!w-44'
                    )
                  )}
                </div>
              ))}
            </div>

            {/* Pause / Resume Motion Control for Accessibility */}
            {!compactPreview && (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Resume gallery scroll' : 'Pause gallery scroll'}
                title={isPaused ? 'Resume gallery scroll' : 'Pause gallery scroll'}
                className={`absolute bottom-3.5 right-3.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-md backdrop-blur-xs transition-colors cursor-pointer ${
                  hasCustomTheme
                    ? `border-[#F2C14B]/80 ao-theme-btn ${whiteTextOnPrimary ? 'onboarding-white-text' : ''}`
                    : 'border-[#FFFFFF]/35 bg-[#091434]/80 hover:bg-[#091434] text-[#FFFFFF] onboarding-white-text'
                }`}
              >
                {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* RIGHT HALF: Editorial Academy / School Headline & Additional School Info */}
        <div
          className={`lg:col-span-6 bg-[#EFEFED] flex flex-col justify-center ${
            compactPreview
              ? 'px-6 py-7'
              : 'px-6 sm:px-11 lg:px-14 xl:px-16 py-11 sm:py-14 lg:py-16'
          }`}
        >
          <div className="max-w-xl">




            {/* Additional School Info / Description Text */}
            <p
              className={`mt-5 text-[#293548] leading-[1.78] font-normal whitespace-pre-line max-w-[60ch] ${
                compactPreview ? 'text-xs sm:text-[13px] line-clamp-5' : 'text-[15px] sm:text-base lg:text-[16.5px]'
              }`}
            >
              {description}
            </p>

            {/* About Section Prospectus Excerpt in Right Hero Area */}
            {!compactPreview && school?.aboutInstitution && school.aboutInstitution.trim() !== description.trim() && (
              <div className="mt-5 p-4 sm:p-4.5 rounded-xl border border-[#DFC686]/70 bg-[#F9F6EE] text-slate-700 text-xs sm:text-[13.5px] leading-relaxed shadow-xs">
                <div className="font-semibold text-[#192868] ao-theme-heading mb-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#9E7422]"></span>
                  <span>Institutional Overview &amp; Philosophy</span>
                </div>
                <p className="line-clamp-3 italic text-slate-600">
                  &ldquo;{school.aboutInstitution}&rdquo;
                </p>
              </div>
            )}

            {/* Official ArtistOcean Art School Seals (Tier Seal + Verification Seal) */}
            {!compactPreview && (activeSealImg || verificationSealImg) && (
              <div className="mt-6 pt-5 border-t border-[#DCD6C8] flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2.5">
                  {activeSealImg && (
                    <div
                      title={`${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`}
                      className="relative flex items-center justify-center rounded-full select-none"
                    >
                      <img
                        src={resolveSafeImageUrl(activeSealImg)}
                        alt={`${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        className="h-14 w-14 sm:h-15 sm:w-15 object-contain drop-shadow-[0_6px_14px_rgba(9,20,52,0.2)] pointer-events-none select-none"
                      />
                    </div>
                  )}
                  {verificationSealImg && (
                    <div
                      title={
                        isVerifiedAccount
                          ? `ArtistOcean Verified ${sealRoleLabel} Seal`
                          : 'Verification in Progress'
                      }
                      className="relative flex items-center justify-center rounded-full select-none"
                    >
                      <img
                        src={resolveSafeImageUrl(verificationSealImg)}
                        alt={
                          isVerifiedAccount
                            ? `ArtistOcean Verified ${sealRoleLabel} Seal`
                            : 'Verification in Progress Seal'
                        }
                        referrerPolicy="no-referrer"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        className="h-14 w-14 sm:h-15 sm:w-15 object-contain drop-shadow-[0_6px_14px_rgba(9,20,52,0.2)] pointer-events-none select-none"
                      />
                    </div>
                  )}
                </div>
                <div className="text-xs text-[#475569] leading-relaxed">
                  <div className="inline-flex items-center gap-1.5 font-semibold text-[#192868] ao-theme-heading">
                    {isVerifiedAccount && (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#9E7422] shrink-0" />
                    )}
                    <span>
                      {isVerifiedAccount ? 'ArtistOcean Certified Institution' : `${sealRoleLabel} Member`}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#64748B]">
                    {sealRoleLabel} {isPrime ? 'Prime Registry' : 'Basic Registry'}
                    {cityRegion ? ` · ${cityRegion}` : ''}
                  </div>
                </div>
              </div>
            )}

            {/* Primary Actions (Hidden in Compact Live Editor Preview) */}
            {!compactPreview && (
              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                {!isOwnProfile ? (
                  <button
                    type="button"
                    onClick={onToggleFollow}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                      hasCustomTheme
                        ? `border-[#DFC686] ao-theme-btn ${whiteTextOnPrimary ? 'onboarding-white-text' : ''}`
                        : 'border-[#DFC686]/70 bg-[#192868] hover:bg-[#0E1C52] text-[#FFFFFF] onboarding-white-text shadow-[0_10px_22px_-10px_rgba(25,40,104,0.45)]'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>Following · {followersCount.toLocaleString()}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Follow Academy</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onInquire}
                    className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                      hasCustomTheme
                        ? `border-[#DFC686] ao-theme-btn ${whiteTextOnPrimary ? 'onboarding-white-text' : ''}`
                        : 'border-[#DFC686]/70 bg-[#192868] hover:bg-[#0E1C52] text-[#FFFFFF] onboarding-white-text shadow-[0_10px_22px_-10px_rgba(25,40,104,0.45)]'
                    }`}
                  >
                    <Mail className="h-4 w-4" />
                    <span>Admissions &amp; Contact</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenChat}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  title={
                    isViewerPrimeForChat
                      ? isOwnProfile
                        ? 'Open your Direct Chat Inbox'
                        : `Start a direct chat with ${displayName}`
                      : 'Prime Feature: Direct Chat requires Prime membership'
                  }
                >
                  <MessageCircle className="h-4 w-4 text-[#192868] ao-theme-icon" />
                  <span>{isOwnProfile ? 'Chat Inbox' : 'Direct Chat'}</span>
                  {!isViewerPrimeForChat && <Lock className="h-3.5 w-3.5 opacity-70" />}
                </button>

                {!isOwnProfile ? (
                  <button
                    type="button"
                    onClick={onJoinStudent || onInquire}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    {isStudentInSchoolCircle ? (
                      <>
                        <UserCheck className="h-4 w-4 text-[#192868] ao-theme-icon" />
                        <span>In School Circle</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 text-[#192868] ao-theme-icon" />
                        <span>Add to School Circle</span>
                      </>
                    )}
                  </button>
                ) : (
                  onOpenSchoolCircle && (
                    <button
                      type="button"
                      onClick={onOpenSchoolCircle}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="h-4 w-4 text-[#192868] ao-theme-icon" />
                      <span>Add Student to Circle</span>
                    </button>
                  )
                )}

                {isLoggedOut && (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="h-4 w-4 text-[#192868] ao-theme-icon" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Preserved Signature Brushed Metallic-Gold Foil Divider */}
      <div
        className="h-[3px] w-full"
        style={{ backgroundImage: GOLD_DIVIDER_BAR }}
        aria-hidden="true"
      />
    </section>
  );
};
