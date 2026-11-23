import React, { useState } from 'react';
import { CreatorTier, ProfileType, UserType, VerificationStatus } from '../../types';

/**
 * Type 1: Verification Seals (Individual onboarding only: Art Explorer, Art Student, Professional Artist)
 * - Default upon signup: Verification in Progress
 * - After Admin approval: Verified
 */
export const VERIFICATION_IN_PROGRESS_SEAL_SVG =
  '/assets/aistudio/verified-finla-inprogress_2a3134be.svg';

export const VERIFIED_USER_SEAL_SVG =
  '/assets/aistudio/verified-finla_4a84da6e.svg';

export const VERIFIED_USER_SEAL_SRC = VERIFIED_USER_SEAL_SVG;

/**
 * Type 2: Individual Profile Tier Seals (Basic -> Prime on payment upgrade)
 * Mapped by individual userType ('Art Explorer' | 'Art Student' | 'Professional Artist')
 */
export const ART_EXPLORER_BASIC_SEAL_SVG =
  '/assets/aistudio/art-explorer-basic_d63552f1.svg';

export const ART_EXPLORER_PRIME_SEAL_SVG =
  '/assets/aistudio/art-explorer-prime_dde28908.svg';

export const ART_STUDENT_BASIC_SEAL_SVG =
  '/assets/aistudio/art-student-basic_8f45336b.svg';

export const ART_STUDENT_PRIME_SEAL_SVG =
  '/assets/aistudio/art-student-prime_35d96bd9.svg';

export const PROFESSIONAL_ARTIST_BASIC_SEAL_SVG =
  '/assets/aistudio/professional-artist-basic_1a09fe3f.svg';

export const PROFESSIONAL_ARTIST_PRIME_SEAL_SVG =
  '/assets/aistudio/professional-artist-prime11_50eef395.svg';

export const INDIVIDUAL_TIER_SEALS: Record<
  'Art Explorer' | 'Art Student' | 'Professional Artist',
  { basic: string; prime: string }
> = {
  'Art Explorer': {
    basic: ART_EXPLORER_BASIC_SEAL_SVG,
    prime: ART_EXPLORER_PRIME_SEAL_SVG,
  },
  'Art Student': {
    basic: ART_STUDENT_BASIC_SEAL_SVG,
    prime: ART_STUDENT_PRIME_SEAL_SVG,
  },
  'Professional Artist': {
    basic: PROFESSIONAL_ARTIST_BASIC_SEAL_SVG,
    prime: PROFESSIONAL_ARTIST_PRIME_SEAL_SVG,
  },
};

const INDIVIDUAL_USER_TYPES = new Set([
  'Art Explorer',
  'Art Student',
  'Professional Artist',
]);

/**
 * Seals are strictly for Individual users onboarded as:
 * "Art Explorer", "Art Student", or "Professional Artist"
 */
export const isIndividualProfileForSeal = (
  profileType?: ProfileType | string | null,
  userType?: UserType | string | null
): boolean => {
  if (profileType && profileType !== 'Individual') {
    return false;
  }
  if (userType && !INDIVIDUAL_USER_TYPES.has(userType)) {
    return false;
  }
  return true;
};

/**
 * Returns the Type 1 Verification Seal source for an Individual user:
 * - 'verified' -> Verified Seal
 * - default ('pending' | 'none' | 'rejected' | undefined) -> Verification in Progress SVG
 */
export const getVerificationSealSrc = (
  verificationStatus?: VerificationStatus | string | null
): string => {
  return verificationStatus === 'verified'
    ? VERIFIED_USER_SEAL_SRC
    : VERIFICATION_IN_PROGRESS_SEAL_SVG;
};

/**
 * Returns the Type 2 Profile Tier Seal source (Basic or Prime) for an Individual user
 */
export const getIndividualTierSealSrc = (
  tier: 'basic' | 'prime',
  userType?: UserType | string | null,
  isExplorer?: boolean
): string => {
  const resolvedRole: 'Art Explorer' | 'Art Student' | 'Professional Artist' =
    isExplorer || userType === 'Art Explorer'
      ? 'Art Explorer'
      : userType === 'Art Student'
      ? 'Art Student'
      : 'Professional Artist';

  return INDIVIDUAL_TIER_SEALS[resolvedRole][tier === 'prime' ? 'prime' : 'basic'];
};

export interface MembershipSealProps {
  tier: CreatorTier | 'basic' | 'prime' | 'verified-user';
  userType?: UserType | 'Art Explorer' | 'Art Student' | 'Professional Artist' | string;
  profileType?: ProfileType | string | null;
  verificationStatus?: VerificationStatus | string | null;
  isExplorer?: boolean;
  sealType?: 'art-explorer' | 'creator' | 'verified-user';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  className?: string;
  showLabel?: boolean;
  variant?: 'icon' | 'badge' | 'card';
  interactive?: boolean;
  onClick?: () => void;
  title?: string;
}

const sizeMap: Record<string, number> = {
  xs: 46,
  sm: 70,
  md: 98,
  lg: 136,
  xl: 184,
  '2xl': 240,
};

export const MembershipSeal: React.FC<MembershipSealProps> = ({
  tier,
  userType,
  profileType,
  verificationStatus,
  isExplorer = false,
  sealType,
  size = 'md',
  className = '',
  showLabel = false,
  variant = 'icon',
  interactive = false,
  onClick,
  title,
}) => {
  // Only render seals for Individual user profiles ("Art Explorer", "Art Student", "Professional Artist")
  if (!isIndividualProfileForSeal(profileType, userType)) {
    return null;
  }

  const isVerificationSeal = sealType === 'verified-user' || tier === 'verified-user';
  const isVerifiedStatus = verificationStatus === 'verified';
  const isPrime = tier === 'prime';
  const isArtExplorer = isExplorer || sealType === 'art-explorer' || userType === 'Art Explorer';
  const isArtStudent = !isArtExplorer && userType === 'Art Student';
  const dimension = typeof size === 'number' ? size : sizeMap[size] || 64;
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);

  const primarySrc = isVerificationSeal
    ? getVerificationSealSrc(verificationStatus)
    : getIndividualTierSealSrc(isPrime ? 'prime' : 'basic', userType, isArtExplorer);

  const fallbackSrc = isVerificationSeal
    ? (isVerifiedStatus ? VERIFIED_USER_SEAL_SVG : VERIFICATION_IN_PROGRESS_SEAL_SVG)
    : isPrime
    ? (isArtExplorer
        ? ART_EXPLORER_PRIME_SEAL_SVG
        : isArtStudent
        ? ART_STUDENT_PRIME_SEAL_SVG
        : PROFESSIONAL_ARTIST_PRIME_SEAL_SVG)
    : (isArtExplorer
        ? ART_EXPLORER_BASIC_SEAL_SVG
        : isArtStudent
        ? ART_STUDENT_BASIC_SEAL_SVG
        : PROFESSIONAL_ARTIST_BASIC_SEAL_SVG);

  const baseSrc = useFallbackSrc ? fallbackSrc : primarySrc;
  const currentSrc = baseSrc
    ? baseSrc.endsWith('.svg')
      ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}v=transparent_seal_20261123`
      : `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}v=immut_seal_20261009`
    : baseSrc;

  const defaultTitle = isVerificationSeal
    ? isVerifiedStatus
      ? 'Artist Ocean Verified User Seal · Authenticated by Admin'
      : 'Artist Ocean Verification in Progress · Default Individual Signup Seal'
    : isPrime
    ? (isArtExplorer
        ? 'Artistocean Art Explorer Prime Seal · Verified Prime Patron (Click to view privileges)'
        : isArtStudent
        ? 'Artistocean Art Student Prime Seal · Verified Prime Student (Click to view privileges)'
        : 'Artistocean Professional Artist Prime Seal · Verified Prime Artist (Click to view privileges)')
    : (isArtExplorer
        ? 'Artistocean Art Explorer Basic Seal · Initial Registered Patron (Click to Upgrade to Prime)'
        : isArtStudent
        ? 'Artistocean Art Student Basic Seal · Initial Registered Student (Click to Upgrade to Prime)'
        : 'Artistocean Professional Artist Basic Seal · Initial Registered Artist (Click to Upgrade to Prime)');

  const sealImg = (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        interactive ? 'cursor-pointer transition-transform hover:scale-105 active:scale-95' : ''
      } ${className}`}
      onClick={onClick}
      onContextMenu={(e) => e.preventDefault()}
      title={title || defaultTitle}
      style={{ width: dimension, height: dimension }}
    >
      <img
        src={currentSrc}
        alt={
          isVerificationSeal
            ? isVerifiedStatus
              ? 'Artist Ocean Verified User Seal'
              : 'Artist Ocean Verification in Progress Seal'
            : isPrime
            ? (isArtExplorer
                ? 'Artistocean Art Explorer Prime Seal'
                : isArtStudent
                ? 'Artistocean Art Student Prime Seal'
                : 'Artistocean Professional Artist Prime Seal')
            : (isArtExplorer
                ? 'Artistocean Art Explorer Basic Seal'
                : isArtStudent
                ? 'Artistocean Art Student Basic Seal'
                : 'Artistocean Professional Artist Basic Seal')
        }
        width={dimension}
        height={dimension}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        className="w-full h-full object-contain bg-transparent drop-shadow-md transition-all duration-300 select-none pointer-events-none"
        loading="eager"
        decoding="async"
        onError={() => {
          if (!useFallbackSrc) {
            setUseFallbackSrc(true);
          }
        }}
      />
      {isPrime && !isVerificationSeal && (
        <span
          className="absolute inset-0 rounded-full pointer-events-none opacity-40 ring-2 ring-amber-400/60 animate-pulse"
          aria-hidden="true"
        />
      )}
    </div>
  );

  if (variant === 'badge') {
    return (
      <div
        className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border transition-all ${
          interactive ? 'cursor-pointer hover:shadow-md hover:scale-[1.02] active:scale-[0.98]' : ''
        } ${
          isPrime
            ? 'border-amber-400/60 bg-gradient-to-r from-amber-950/80 via-amber-900/60 to-neutral-900 text-amber-200 shadow-amber-950/30'
            : 'border-slate-300/80 bg-gradient-to-r from-slate-100 via-white to-slate-50 text-slate-800 shadow-slate-200/50'
        } ${className}`}
        onClick={onClick}
        title={title || defaultTitle}
      >
        <div style={{ width: Math.max(dimension * 0.7, 34), height: Math.max(dimension * 0.7, 34) }}>
          {sealImg}
        </div>
        <div className="flex flex-col text-left leading-tight pr-1">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-xs font-black uppercase tracking-wider ${
                isPrime
                  ? 'text-amber-300 font-display'
                  : 'text-slate-800 font-display'
              }`}
            >
              {isPrime ? '🔵 Prime Seal' : '🟢 Basic Seal'}
            </span>
            <span
              className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.2 rounded ${
                isPrime
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              }`}
            >
              {isPrime ? 'Verified' : 'Initial Plan'}
            </span>
          </div>
          <span className="text-[10px] text-neutral-400 font-medium mt-0.5">
            {isPrime ? 'Direct WhatsApp & Phone Active' : 'Upgrade to Prime available'}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div
        className={`p-4 rounded-3xl border text-center flex flex-col items-center gap-3 transition-all ${
          interactive ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
        } ${
          isPrime
            ? 'border-amber-500/50 bg-gradient-to-b from-amber-950/70 to-neutral-950 text-amber-200 shadow-xl shadow-amber-950/40'
            : 'border-slate-300 bg-gradient-to-b from-white to-slate-100 text-slate-800 shadow-md'
        } ${className}`}
        onClick={onClick}
        title={title || defaultTitle}
      >
        <div style={{ width: dimension, height: dimension }}>{sealImg}</div>
        <div className="space-y-0.5">
          <h4 className="text-sm font-black font-display tracking-wide uppercase">
            {isPrime ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal'}
          </h4>
          <p className="text-[11px] opacity-80 max-w-xs">
            {isPrime
              ? 'Verified Prime Plan · 0% Commission · Direct Contacts Active'
              : 'Registered Basic Plan · Eligible for Instant Prime Upgrade'}
          </p>
        </div>
      </div>
    );
  }

  if (!showLabel) {
    return sealImg;
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 ${
        interactive ? 'cursor-pointer group' : ''
      }`}
      onClick={onClick}
      title={title || defaultTitle}
    >
      {sealImg}
      <div className="flex flex-col text-left leading-tight">
        <span
          className={`text-xs font-black uppercase tracking-wider ${
            isPrime
              ? 'bg-gradient-to-r from-amber-400 via-pink-400 to-amber-300 bg-clip-text text-transparent'
              : 'text-slate-800 dark:text-slate-200'
          }`}
        >
          {isPrime ? 'Prime Seal' : 'Basic Seal'}
        </span>
        <span className="text-[10px] text-neutral-500 font-medium">
          {isPrime ? 'Verified Prime Tier' : 'Standard Member Plan'}
        </span>
      </div>
    </div>
  );
};

export const VerifiedUserBadge: React.FC<{
  verificationStatus?: VerificationStatus | string | null;
  profileType?: ProfileType | string | null;
  userType?: UserType | string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
  title?: string;
}> = ({
  verificationStatus,
  profileType,
  userType,
  size = 'md',
  className = '',
  interactive = false,
  onClick,
  title,
}) => {
  return (
    <MembershipSeal
      tier="basic"
      sealType="verified-user"
      verificationStatus={verificationStatus}
      profileType={profileType}
      userType={userType || undefined}
      size={size}
      className={className}
      interactive={interactive}
      onClick={onClick}
      title={title}
    />
  );
};

export default MembershipSeal;
