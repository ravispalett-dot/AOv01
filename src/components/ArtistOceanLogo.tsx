import React from 'react';

interface ArtistOceanLogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
  isDark?: boolean;
}

export const ArtistOceanLogo: React.FC<ArtistOceanLogoProps> = ({
  className = '',
  showText = true,
  size = 'md',
  isDark = true,
}) => {
  const sizeClasses = {
    sm: { emblem: 'h-8 w-8', text: 'text-lg', height: 'h-8' },
    md: { emblem: 'h-9 w-9 sm:h-10 sm:w-10', text: 'text-xl sm:text-2xl', height: 'h-9 sm:h-10' },
    lg: { emblem: 'h-12 w-12 sm:h-14 sm:w-14', text: 'text-2xl sm:text-3xl', height: 'h-12 sm:h-14' },
  }[size];

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      {/* Peacock & Ocean Wave Emblem */}
      <div className={`relative shrink-0 ${sizeClasses.emblem} flex items-center justify-center`}>
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full drop-shadow-sm overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Gradients */}
            <linearGradient id="ringGrad" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="50%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#00D2B4" />
            </linearGradient>

            <linearGradient id="petalNavy" x1="40" y1="90" x2="70" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#0A1E4A" />
            </linearGradient>

            <linearGradient id="petalRoyal" x1="45" y1="60" x2="85" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>

            <linearGradient id="petalAzure" x1="75" y1="40" x2="105" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>

            <linearGradient id="petalCyan" x1="110" y1="45" x2="115" y2="135" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>

            <linearGradient id="petalTeal" x1="135" y1="65" x2="120" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>

            <linearGradient id="waveCyan" x1="20" y1="150" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E5C8" />
              <stop offset="45%" stopColor="#06B6D4" />
              <stop offset="85%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0A2566" />
            </linearGradient>

            <linearGradient id="waveSub" x1="40" y1="160" x2="160" y2="175" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D2B4" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>

            <linearGradient id="peacockBody" x1="60" y1="70" x2="110" y2="160" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F0FDFA" />
              <stop offset="100%" stopColor="#CFFAFE" />
            </linearGradient>

            <linearGradient id="oceanTextGrad" x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0072FF" />
              <stop offset="100%" stopColor="#00D2B4" />
            </linearGradient>
          </defs>

          {/* Outer Ring Arc */}
          <path
            d="M 172 130 A 84 84 0 1 0 28 132"
            stroke="url(#ringGrad)"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Petal 1 (Far Left, Deep Navy) */}
          <path
            d="M 68 142 C 40 135 25 105 38 78 C 50 55 78 85 75 140 Z"
            fill="url(#petalNavy)"
            opacity="0.95"
          />

          {/* Petal 2 (Mid-Left, Royal Blue) */}
          <path
            d="M 78 144 C 55 125 45 75 68 50 C 85 30 102 75 88 144 Z"
            fill="url(#petalRoyal)"
            opacity="0.92"
          />

          {/* Petal 3 (Center Top Azure/Blue) */}
          <path
            d="M 90 145 C 75 110 75 45 100 28 C 122 45 120 110 98 145 Z"
            fill="url(#petalAzure)"
            opacity="0.88"
          />

          {/* Petal 4 (Center Right Cyan/Sky) */}
          <path
            d="M 98 146 C 110 115 115 48 135 40 C 152 55 142 115 108 146 Z"
            fill="url(#petalCyan)"
            opacity="0.9"
          />

          {/* Petal 5 (Far Right Teal/Emerald) */}
          <path
            d="M 105 146 C 128 125 145 75 162 72 C 175 92 155 130 115 146 Z"
            fill="url(#petalTeal)"
            opacity="0.92"
          />

          {/* Wave Base Background Ribbon */}
          <path
            d="M 22 145 C 55 135 75 175 115 155 C 145 140 170 148 185 140 C 172 158 145 168 115 168 C 75 168 50 152 22 145 Z"
            fill="url(#waveSub)"
            opacity="0.7"
          />

          {/* Peacock Silhouette & Fluid Body (White/Cyan Luminous) */}
          {/* Head & Neck */}
          <path
            d="M 92 78 C 88 78 80 82 78 87 C 76 91 80 95 83 95 C 78 96 74 100 75 105 C 77 114 85 120 90 128 C 96 137 98 148 95 158 C 92 165 85 170 78 171 C 70 172 60 168 55 162 C 65 174 85 178 98 172 C 112 165 118 152 118 138 C 118 122 108 110 102 98 C 98 90 98 83 92 78 Z"
            fill="url(#peacockBody)"
          />

          {/* Peacock Beak */}
          <path
            d="M 77 87 L 65 91 L 76 94 Z"
            fill="#FFFFFF"
          />

          {/* Peacock Eye */}
          <circle cx="81" cy="88" r="1.6" fill="#0A2566" />

          {/* Peacock Crown Plumes (3 delicate crest feathers) */}
          {/* Left plume */}
          <path d="M 86 78 Q 80 70 76 65" stroke="#00D2B4" strokeWidth="2" strokeLinecap="round" />
          <circle cx="76" cy="65" r="3.2" fill="#00D2B4" />

          {/* Middle plume */}
          <path d="M 89 77 Q 88 66 87 58" stroke="#06B6D4" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="87" cy="58" r="3.6" fill="#06B6D4" />

          {/* Right plume */}
          <path d="M 92 78 Q 98 68 100 63" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
          <circle cx="100" cy="63" r="3.2" fill="#2563EB" />

          {/* Front Ocean Wave Swoosh */}
          <path
            d="M 12 148 C 35 138 52 145 68 156 C 85 168 105 174 125 170 C 145 166 165 150 188 150 C 170 165 145 178 122 178 C 95 178 72 168 55 158 C 40 149 26 150 12 148 Z"
            fill="url(#waveCyan)"
          />

          {/* Inner wave crest accent */}
          <path
            d="M 28 147 C 48 142 62 148 76 158 C 88 167 102 171 118 168 C 98 170 82 165 70 156 C 58 147 44 145 28 147 Z"
            fill="#FFFFFF"
            opacity="0.85"
          />
        </svg>
      </div>

      {/* Typography: ARTIST OCEAN */}
      {showText && (
        <div className="flex items-center tracking-tight leading-none select-none">
          <span
            className={`header-logo-text font-bold font-black uppercase tracking-tight transition-colors ${
              sizeClasses.text
            } ${isDark ? 'text-white' : 'text-[#0A2566]'}`}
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
