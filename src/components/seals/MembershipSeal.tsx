import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useState } from 'react';
import { CreatorTier, ProfileType, UserType, VerificationStatus } from '../../types';

/**
 * Type 1: Verification Seals (Universal across ALL ArtistOcean user & profile types)
 * - Default upon signup: Verification in Progress
 * - After Admin approval: Verified
 */
export const VERIFICATION_IN_PROGRESS_SEAL_SVG =
  '/assets/aistudio/verified-finla-inprogress_2a3134be.svg';

export const VERIFIED_USER_SEAL_SVG =
  '/assets/aistudio/verified-finla_4a84da6e.svg';

export const VERIFIED_USER_SEAL_SRC = VERIFIED_USER_SEAL_SVG;

/**
 * Type 2: Profile Tier Seals (Basic -> Prime on payment upgrade)
 * Dedicated bespoke metallic SVGs for EVERY user & profile type across ArtistOcean.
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

export const ART_SCHOOL_BASIC_SEAL_SVG = '/seals/art-school-basic.svg';
export const ART_SCHOOL_PRIME_SEAL_SVG = '/seals/art-school-prime.svg';

export const MUSIC_BAND_BASIC_SEAL_SVG = '/seals/music-band-basic.svg';
export const MUSIC_BAND_PRIME_SEAL_SVG = '/seals/music-band-prime.svg';

export const COLLECTIVE_BASIC_SEAL_SVG = '/seals/collective-troupe-basic.svg';
export const COLLECTIVE_PRIME_SEAL_SVG = '/seals/collective-troupe-prime.svg';

export const ORGANIZATION_BASIC_SEAL_SVG = '/seals/organization-basic.svg';
export const ORGANIZATION_PRIME_SEAL_SVG = '/seals/organization-prime.svg';

export const PUBLIC_FIGURE_BASIC_SEAL_SVG = '/seals/public-figure-basic.svg';
export const PUBLIC_FIGURE_PRIME_SEAL_SVG = '/seals/public-figure-prime.svg';

export type SealRoleKey =
  | 'Art Explorer'
  | 'Art Student'
  | 'Professional Artist'
  | 'Art School'
  | 'Music Band'
  | 'Collective / Troupe'
  | 'Organization'
  | 'Public Figure';

export interface SealRoleConfig {
  key: SealRoleKey;
  label: string;
  basic: string;
  prime: string;
}

export const PROFILE_TIER_SEALS: Record<SealRoleKey, SealRoleConfig> = {
  'Art Explorer': {
    key: 'Art Explorer',
    label: 'Art Explorer',
    basic: ART_EXPLORER_BASIC_SEAL_SVG,
    prime: ART_EXPLORER_PRIME_SEAL_SVG,
  },
  'Art Student': {
    key: 'Art Student',
    label: 'Art Student',
    basic: ART_STUDENT_BASIC_SEAL_SVG,
    prime: ART_STUDENT_PRIME_SEAL_SVG,
  },
  'Professional Artist': {
    key: 'Professional Artist',
    label: 'Professional Artist',
    basic: PROFESSIONAL_ARTIST_BASIC_SEAL_SVG,
    prime: PROFESSIONAL_ARTIST_PRIME_SEAL_SVG,
  },
  'Art School': {
    key: 'Art School',
    label: 'Art School',
    basic: ART_SCHOOL_BASIC_SEAL_SVG,
    prime: ART_SCHOOL_PRIME_SEAL_SVG,
  },
  'Music Band': {
    key: 'Music Band',
    label: 'Music Band',
    basic: MUSIC_BAND_BASIC_SEAL_SVG,
    prime: MUSIC_BAND_PRIME_SEAL_SVG,
  },
  'Collective / Troupe': {
    key: 'Collective / Troupe',
    label: 'Collective / Troupe',
    basic: COLLECTIVE_BASIC_SEAL_SVG,
    prime: COLLECTIVE_PRIME_SEAL_SVG,
  },
  Organization: {
    key: 'Organization',
    label: 'Organization',
    basic: ORGANIZATION_BASIC_SEAL_SVG,
    prime: ORGANIZATION_PRIME_SEAL_SVG,
  },
  'Public Figure': {
    key: 'Public Figure',
    label: 'Public Figure',
    basic: PUBLIC_FIGURE_BASIC_SEAL_SVG,
    prime: PUBLIC_FIGURE_PRIME_SEAL_SVG,
  },
};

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

/**
 * Resolves the exact SealRoleConfig for any ArtistOcean user/profile type.
 */
export const resolveSealRole = (
  profileType?: ProfileType | string | null,
  userType?: UserType | string | null,
  isExplorer?: boolean
): SealRoleConfig => {
  const normalizedProfile = (profileType || '').trim();
  const normalizedUser = (userType || '').trim();

  if (normalizedProfile === 'Art School' || normalizedProfile === 'Institution') {
    return PROFILE_TIER_SEALS['Art School'];
  }
  if (
    normalizedProfile === 'Music Band / Ensemble' ||
    normalizedProfile === 'Band / Group' ||
    normalizedProfile === 'Music Band'
  ) {
    return PROFILE_TIER_SEALS['Music Band'];
  }
  if (normalizedProfile === 'Collective / Troupe' || normalizedProfile === 'Art Group') {
    return PROFILE_TIER_SEALS['Collective / Troupe'];
  }
  if (normalizedProfile === 'Organization') {
    return PROFILE_TIER_SEALS.Organization;
  }
  if (normalizedProfile === 'Public Figure') {
    return PROFILE_TIER_SEALS['Public Figure'];
  }

  if (isExplorer || normalizedUser === 'Art Explorer') {
    return PROFILE_TIER_SEALS['Art Explorer'];
  }
  if (normalizedUser === 'Art Student') {
    return PROFILE_TIER_SEALS['Art Student'];
  }
  return PROFILE_TIER_SEALS['Professional Artist'];
};

export const getSealRoleLabel = (
  profileType?: ProfileType | string | null,
  userType?: UserType | string | null,
  isExplorer?: boolean
): string => resolveSealRole(profileType, userType, isExplorer).label;

/**
 * Seals are enabled universally for ALL ArtistOcean user and profile types
 * (Individual: Art Explorer, Art Student, Professional Artist; plus Art School / Institution,
 * Music Band / Ensemble, Collective / Troupe, Organization, and Public Figure).
 */
export const isProfileEligibleForSeal = (
  _profileType?: ProfileType | string | null,
  _userType?: UserType | string | null
): boolean => true;

/**
 * Backwards-compatible alias kept exported so all existing call sites
 * seamlessly unlock seals across every user and profile type.
 */
export const isIndividualProfileForSeal = isProfileEligibleForSeal;

/**
 * Returns the Type 1 Verification Seal source for any ArtistOcean member:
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
 * Returns the Type 2 Profile Tier Seal source (Basic or Prime) for any user/profile type.
 */
export const getProfileTierSealSrc = (
  tier: 'basic' | 'prime',
  profileType?: ProfileType | string | null,
  userType?: UserType | string | null,
  isExplorer?: boolean
): string => {
  const role = resolveSealRole(profileType, userType, isExplorer);
  return tier === 'prime' ? role.prime : role.basic;
};

/**
 * Backwards-compatible helper supporting optional profileType argument.
 */
export const getIndividualTierSealSrc = (
  tier: 'basic' | 'prime',
  userType?: UserType | string | null,
  isExplorer?: boolean,
  profileType?: ProfileType | string | null
): string => {
  return getProfileTierSealSrc(tier, profileType, userType, isExplorer);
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
  const isVerificationSeal = sealType === 'verified-user' || tier === 'verified-user';
  const isVerifiedStatus = verificationStatus === 'verified';
  const isPrime = tier === 'prime';
  const effectiveIsExplorer = isExplorer || sealType === 'art-explorer' || userType === 'Art Explorer';
  const sealRole = resolveSealRole(profileType, userType, effectiveIsExplorer);
  const dimension = typeof size === 'number' ? size : sizeMap[size] || 64;
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);

  const primarySrc = isVerificationSeal
    ? getVerificationSealSrc(verificationStatus)
    : isPrime
    ? sealRole.prime
    : sealRole.basic;

  const fallbackSrc = isVerificationSeal
    ? isVerifiedStatus
      ? VERIFIED_USER_SEAL_SVG
      : VERIFICATION_IN_PROGRESS_SEAL_SVG
    : isPrime
    ? PROFESSIONAL_ARTIST_PRIME_SEAL_SVG
    : PROFESSIONAL_ARTIST_BASIC_SEAL_SVG;

  const baseSrc = useFallbackSrc ? fallbackSrc : primarySrc;
  const currentSrc = baseSrc
    ? baseSrc.endsWith('.svg')
      ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}v=universal_seal_20261129`
      : `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}v=immut_seal_20261009`
    : baseSrc;

  const defaultTitle = isVerificationSeal
    ? isVerifiedStatus
      ? `ArtistOcean Verified ${sealRole.label} Seal · Authenticated by Admin`
      : `ArtistOcean Verification in Progress · ${sealRole.label}`
    : isPrime
    ? `ArtistOcean ${sealRole.label} Prime Seal · Verified Prime Member (Click to view privileges)`
    : `ArtistOcean ${sealRole.label} Basic Seal · Registered Member (Click to Upgrade to Prime)`;

  const altText = isVerificationSeal
    ? isVerifiedStatus
      ? `ArtistOcean Verified ${sealRole.label} Seal`
      : `ArtistOcean Verification in Progress Seal`
    : `ArtistOcean ${sealRole.label} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`;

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
        src={resolveSafeImageUrl(currentSrc)}
        alt={altText}
        width={dimension}
        height={dimension}
        draggable={false}
        referrerPolicy="no-referrer"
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
          className="absolute inset-0 rounded-full pointer-events-none opacity-45 ring-2 ring-amber-400/60"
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
                isPrime ? 'text-amber-300 font-display' : 'text-slate-800 font-display'
              }`}
            >
              {sealRole.label} · {isPrime ? 'Prime Seal' : 'Basic Seal'}
            </span>
          </div>
          <span className="text-xs text-neutral-400 font-medium mt-0.5">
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
            {sealRole.label} {isPrime ? 'Prime Seal' : 'Basic Seal'}
          </h4>
          <p className="text-xs opacity-80 max-w-xs">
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
              ? 'bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-200 bg-clip-text text-transparent'
              : 'text-slate-800 dark:text-slate-200'
          }`}
        >
          {sealRole.label} {isPrime ? 'Prime Seal' : 'Basic Seal'}
        </span>
        <span className="text-xs text-neutral-500 font-medium">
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
