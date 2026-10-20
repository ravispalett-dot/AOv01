import React from 'react';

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
      {/* Peacock & Ocean Wave Circular Emblem */}
      <div
        className="relative shrink-0 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full overflow-visible drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Outer circular gradient ring */}
            <linearGradient id="badgeRingGrad" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00A3FF" />
              <stop offset="45%" stopColor="#0066FF" />
              <stop offset="100%" stopColor="#00D2B4" />
            </linearGradient>

            {/* Petal 1 (Far Left, Deep Navy) */}
            <linearGradient id="badgePetal1" x1="40" y1="80" x2="70" y2="150" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0E2F6B" />
              <stop offset="100%" stopColor="#06163A" />
            </linearGradient>

            {/* Petal 2 (Mid Left, Royal Cobalt) */}
            <linearGradient id="badgePetal2" x1="45" y1="50" x2="85" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E5CFF" />
              <stop offset="100%" stopColor="#0E38B1" />
            </linearGradient>

            {/* Petal 3 (Top Center, Luminous Azure) */}
            <linearGradient id="badgePetal3" x1="75" y1="30" x2="105" y2="130" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00A3FF" />
              <stop offset="100%" stopColor="#0052CC" />
            </linearGradient>

            {/* Petal 4 (Center Right, Vibrant Cyan) */}
            <linearGradient id="badgePetal4" x1="110" y1="40" x2="115" y2="135" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00C9E8" />
              <stop offset="100%" stopColor="#0080C0" />
            </linearGradient>

            {/* Petal 5 (Far Right, Emerald Teal) */}
            <linearGradient id="badgePetal5" x1="135" y1="60" x2="120" y2="140" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D284" />
              <stop offset="100%" stopColor="#008764" />
            </linearGradient>

            {/* Ocean Waves */}
            <linearGradient id="badgeWaveCyan" x1="20" y1="140" x2="185" y2="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E5C8" />
              <stop offset="40%" stopColor="#00A3FF" />
              <stop offset="80%" stopColor="#0A369D" />
              <stop offset="100%" stopColor="#06184A" />
            </linearGradient>

            <linearGradient id="badgeWaveDark" x1="30" y1="155" x2="170" y2="185" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0047AB" />
              <stop offset="100%" stopColor="#021438" />
            </linearGradient>
          </defs>

          {/* Outer Ring Arc */}
          <circle
            cx="100"
            cy="95"
            r="82"
            stroke="url(#badgeRingGrad)"
            strokeWidth="5.5"
            fill="none"
          />

          {/* Layered Feathers Fan (Peacock Plumage) */}
          {/* Petal 1 */}
          <path
            d="M 66 138 C 38 128 22 96 34 70 C 47 48 76 76 74 136 Z"
            fill="url(#badgePetal1)"
          />
          {/* Petal 2 */}
          <path
            d="M 77 140 C 52 120 42 68 66 44 C 84 24 102 70 87 140 Z"
            fill="url(#badgePetal2)"
          />
          {/* Petal 3 (Center) */}
          <path
            d="M 90 142 C 74 104 74 38 100 22 C 124 38 120 104 98 142 Z"
            fill="url(#badgePetal3)"
          />
          {/* Petal 4 */}
          <path
            d="M 98 143 C 112 110 118 42 138 34 C 156 50 144 110 109 143 Z"
            fill="url(#badgePetal4)"
          />
          {/* Petal 5 */}
          <path
            d="M 106 142 C 130 120 148 68 166 66 C 180 86 158 126 117 142 Z"
            fill="url(#badgePetal5)"
          />

          {/* Under wave dark base */}
          <path
            d="M 22 142 C 55 130 80 170 120 152 C 150 138 175 146 190 138 C 176 158 148 168 118 168 C 76 168 50 150 22 142 Z"
            fill="url(#badgeWaveDark)"
          />

          {/* White Peacock Silhouette (Head, Neck, Fluid Chest) */}
          <path
            d="M 92 72 C 87 72 79 76 77 82 C 75 86 79 90 82 90 C 77 92 73 96 74 102 C 76 112 84 118 89 126 C 96 136 98 148 95 158 C 91 166 84 170 76 171 C 67 172 58 167 52 161 C 63 174 84 178 98 172 C 112 165 119 152 119 136 C 119 120 108 107 102 95 C 98 86 98 78 92 72 Z"
            fill="#FFFFFF"
          />

          {/* Beak */}
          <path d="M 77 82 L 64 86 L 76 89 Z" fill="#FFFFFF" />

          {/* Eye */}
          <circle cx="81" cy="83" r="2" fill="#0A2566" />

          {/* Crown Plumes (3 feathers) */}
          <path d="M 86 73 Q 80 64 76 58" stroke="#00D2B4" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="76" cy="58" r="3.2" fill="#00D2B4" />

          <path d="M 89 72 Q 88 60 88 52" stroke="#00A3FF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="88" cy="52" r="3.5" fill="#00A3FF" />

          <path d="M 93 73 Q 99 63 102 57" stroke="#1E5CFF" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="102" cy="57" r="3.2" fill="#1E5CFF" />

          {/* Front Ocean Wave Crest Swoosh */}
          <path
            d="M 12 146 C 36 134 54 142 70 154 C 88 167 108 173 128 168 C 148 164 168 146 192 146 C 172 163 146 178 122 178 C 94 178 70 166 54 156 C 38 146 25 147 12 146 Z"
            fill="url(#badgeWaveCyan)"
          />

          {/* White Sea Foam Highlight */}
          <path
            d="M 28 144 C 50 139 64 145 78 156 C 90 165 106 170 122 166 C 102 168 86 163 74 154 C 60 144 45 142 28 144 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
        </svg>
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
