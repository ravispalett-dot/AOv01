import React, { useState } from 'react';
import { CreatorTier, UserType } from '../../types';
import primeSealJpg from '../../assets/seals/prime-seal.jpg';
import basicSealJpg from '../../assets/seals/basic-seal.jpg';
import artExplorerPrimeJpg from '../../assets/seals/art-explorer-prime.jpg';
import artExplorerBasicJpg from '../../assets/seals/art-explorer-basic.jpg';
import verifiedUserBadgeJpg from '../../assets/seals/verified-user-badge.jpg';

export interface MembershipSealProps {
  tier: CreatorTier | 'basic' | 'prime' | 'verified-user';
  userType?: UserType | 'Art Explorer' | 'Art Student' | 'Professional Artist' | string;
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
  const isVerifiedUser = sealType === 'verified-user' || tier === 'verified-user';
  const isPrime = tier === 'prime';
  const isArtExplorer = isExplorer || sealType === 'art-explorer' || userType === 'Art Explorer';
  const dimension = typeof size === 'number' ? size : sizeMap[size] || 64;
  const [useFallbackSrc, setUseFallbackSrc] = useState(false);

  // Exclusively JPG format images
  const primarySrc = isVerifiedUser
    ? verifiedUserBadgeJpg
    : isPrime
    ? (isArtExplorer ? artExplorerPrimeJpg : primeSealJpg)
    : (isArtExplorer ? artExplorerBasicJpg : basicSealJpg);

  const fallbackSrc = isVerifiedUser
    ? '/verified.jpg'
    : isPrime
    ? (isArtExplorer ? '/seals/art-explorer-prime.jpg' : '/seals/prime-seal.jpg')
    : (isArtExplorer ? '/seals/art-explorer-basic.jpg' : '/seals/basic-seal.jpg');

  const baseSrc = useFallbackSrc ? fallbackSrc : primarySrc;
  const currentSrc = baseSrc ? `${baseSrc}${baseSrc.includes('?') ? '&' : '?'}v=immut_seal_20261009` : '';

  const defaultTitle = isVerifiedUser
    ? 'Artist Ocean Verified User Badge · Authenticated Cultural Patron'
    : isPrime
    ? (isArtExplorer
        ? 'Artistocean Art Explorer Prime Seal · Verified Prime Patron (Click to view privileges)'
        : 'Artistocean Prime Member Seal · Verified Prime Plan (Click to view privileges)')
    : (isArtExplorer
        ? 'Artistocean Art Explorer Basic Seal · Initial Registered Patron (Click to Upgrade to Prime)'
        : 'Artistocean Basic Seal · Initial Registered Plan (Click to Upgrade to Prime)');

  const sealImg = (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        interactive ? 'cursor-pointer transition-transform hover:scale-105 active:scale-95' : ''
      } ${className}`}
      onClick={onClick}
      title={title || defaultTitle}
      style={{ width: dimension, height: dimension }}
    >
      <img
        src={currentSrc}
        alt={
          isVerifiedUser
            ? 'Artist Ocean Verified User Badge'
            : isPrime
            ? (isArtExplorer ? 'Artistocean Art Explorer Prime Seal' : 'Artistocean Prime Seal')
            : (isArtExplorer ? 'Artistocean Art Explorer Basic Seal' : 'Artistocean Basic Seal')
        }
        width={dimension}
        height={dimension}
        className="w-full h-full object-contain drop-shadow-md transition-all duration-300 rounded-full"
        loading="eager"
        decoding="async"
        onError={() => {
          if (!useFallbackSrc) {
            setUseFallbackSrc(true);
          }
        }}
      />
      {isPrime && !isVerifiedUser && (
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
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  className?: string;
  interactive?: boolean;
  onClick?: () => void;
  title?: string;
}> = ({ size = 'md', className = '', interactive = false, onClick, title }) => {
  return (
    <MembershipSeal
      tier="basic"
      sealType="verified-user"
      size={size}
      className={className}
      interactive={interactive}
      onClick={onClick}
      title={title || 'Artist Ocean Verified User Badge · Authenticated Cultural Patron'}
    />
  );
};

export default MembershipSeal;
