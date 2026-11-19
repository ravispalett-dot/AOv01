import React from 'react';

export const ARTIST_OCEAN_LOGO_ICON_PATH = '/assets/aistudio/AO-icons-02_49f9cfa6.svg';

interface ArtistOceanLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isDark?: boolean;
}

export const ArtistOceanLogo: React.FC<ArtistOceanLogoProps> = ({
  className = '',
  showText = true,
  size = 'md',
  isDark = true,
}) => {
  const sizeClasses = {
    xs: { emblem: 'h-6 w-7', text: 'text-[13px]', height: 'h-6' },
    sm: { emblem: 'h-8 w-9', text: 'text-lg', height: 'h-8' },
    md: { emblem: 'h-9 w-11 sm:h-10 sm:w-12', text: 'text-xl sm:text-2xl', height: 'h-9 sm:h-10' },
    lg: { emblem: 'h-12 w-14 sm:h-14 sm:w-16', text: 'text-2xl sm:text-3xl', height: 'h-12 sm:h-14' },
  }[size];

  return (
    <div className={`flex items-center ${size === 'xs' ? 'gap-1.5' : 'gap-2 sm:gap-2.5'} select-none ${className}`}>
      {/* Official Peacock & Ocean Wave Emblem */}
      <div className={`relative shrink-0 ${sizeClasses.emblem} flex items-center justify-center`}>
        <img
          src={ARTIST_OCEAN_LOGO_ICON_PATH}
          alt="ArtistOcean Logo"
          className="h-full w-full object-contain drop-shadow-2xs"
        />
      </div>

      {/* Typography: ARTIST OCEAN */}
      {showText && (
        <div className="flex items-center tracking-tight leading-none select-none">
          <span
            className={`header-logo-text font-bold font-black uppercase tracking-tight transition-colors ${
              sizeClasses.text
            } ${isDark ? 'text-[#FAF9F6] onboarding-white-text' : 'text-[#0A2566]'}`}
            style={{
              fontWeight: 800,
              fontFamily: "'Montserrat', 'Arimo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            }}
          >
            ARTIST
          </span>
          <span
            className={`header-logo-text font-bold font-black uppercase tracking-tight ml-1.5 bg-gradient-to-r from-[#0066FF] via-[#00A3FF] to-[#00D2B4] bg-clip-text text-transparent ${
              sizeClasses.text
            }`}
            style={{
              fontWeight: 800,
              fontFamily: "'Montserrat', 'Arimo', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            }}
          >
            OCEAN
          </span>
        </div>
      )}
    </div>
  );
};
