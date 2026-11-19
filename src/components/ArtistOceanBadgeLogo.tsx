import React from 'react';
import { ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';

interface ArtistOceanBadgeLogoProps {
  className?: string;
  size?: number; // size in px
  showTagline?: boolean;
  align?: 'left' | 'center';
  isLightText?: boolean;
}

export const ArtistOceanBadgeLogo: React.FC<ArtistOceanBadgeLogoProps> = ({
  className = '',
  size = 48,
  showTagline = true,
  align = 'left',
  isLightText = false,
}) => {
  return (
    <div
      className={`inline-flex items-center gap-3 select-none ${
        align === 'center' ? 'flex-col justify-center text-center' : 'flex-row'
      } ${className}`}
    >
      {/* Official Peacock & Ocean Wave Emblem */}
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: Math.round(size * 1.18), height: size }}
      >
        <img
          src={ARTIST_OCEAN_LOGO_ICON_PATH}
          alt="ArtistOcean Logo"
          className="h-full w-full object-contain drop-shadow-2xs"
        />
      </div>

      {/* Typography: ARTIST OCEAN & Tagline */}
      <div className={`leading-tight ${align === 'center' ? 'items-center text-center' : 'text-left'}`}>
        <div className="flex items-center tracking-tight font-black uppercase text-sm sm:text-base">
          <span
            className={isLightText ? 'text-white' : 'text-[#0E2F6B]'}
            style={{ fontWeight: 900, letterSpacing: '0.04em' }}
          >
            ARTIST
          </span>
          <span
            className="ml-1 bg-gradient-to-r from-[#0066FF] via-[#00A3FF] to-[#00D2B4] bg-clip-text text-transparent font-black"
            style={{ fontWeight: 900, letterSpacing: '0.04em' }}
          >
            OCEAN
          </span>
        </div>

        {showTagline && (
          <p
            className={`text-[9px] sm:text-[10px] tracking-wider uppercase mt-0.5 ${
              isLightText ? 'text-cyan-200/90' : 'text-slate-600 font-semibold'
            }`}
          >
            Create. Showcase. Connect.
          </p>
        )}
      </div>
    </div>
  );
};
