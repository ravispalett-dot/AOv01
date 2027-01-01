import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import madhubaniImg from '../../assets/images/artopedia_madhubani_painting_1796235228454.jpg';
import warliImg from '../../assets/images/artopedia_warli_painting_1796235229674.jpg';
import tanjoreImg from '../../assets/images/artopedia_tanjore_painting_1796235230654.jpg';
import ukiyoEImg from '../../assets/images/artopedia_ukiyo_e_print_1796235231322.jpg';
import sumiEImg from '../../assets/images/artopedia_sumi_e_ink_1796235231486.jpg';
import batikImg from '../../assets/images/artopedia_batik_cloth_1796235232902.jpg';
import heroLibraryImg from '../../assets/images/artopedia_hero_library_1796141023096.jpg';

const BUNDLED_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/artopedia_madhubani_painting_1796235228454.jpg': madhubaniImg,
  '/src/assets/images/artopedia_warli_painting_1796235229674.jpg': warliImg,
  '/src/assets/images/artopedia_tanjore_painting_1796235230654.jpg': tanjoreImg,
  '/src/assets/images/artopedia_ukiyo_e_print_1796235231322.jpg': ukiyoEImg,
  '/src/assets/images/artopedia_sumi_e_ink_1796235231486.jpg': sumiEImg,
  '/src/assets/images/artopedia_batik_cloth_1796235232902.jpg': batikImg,
  '/src/assets/images/artopedia_hero_library_1796141023096.jpg': heroLibraryImg,
};

export const ARTOPEDIA_HERO_PHOTO = heroLibraryImg;

export function resolveArtFormImageUrl(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';

  if (trimmed.includes('/api/artopedia/media/')) {
    const idx = trimmed.indexOf('/api/artopedia/media/');
    trimmed = trimmed.slice(idx);
  } else if (trimmed.includes('/src/assets/images/')) {
    const idx = trimmed.indexOf('/src/assets/images/');
    trimmed = trimmed.slice(idx);
  }

  if (trimmed.startsWith('http://')) {
    trimmed = 'https://' + trimmed.slice(7);
  }

  return BUNDLED_IMAGE_MAP[trimmed] || trimmed;
}

interface Props {
  src: string;
  alt: string;
  title: string;
  className?: string;
  compact?: boolean;
  onLoadError?: () => void;
  onLoadSuccess?: () => void;
}

const PlateSpecimenSvg: React.FC<{ plateKey: string; title: string }> = ({ plateKey, title }) => {
  switch (plateKey) {
    case 'plate:origami':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          <rect width="400" height="300" fill="#F4EFE6" />
          <g stroke="#D5CBB8" strokeWidth="1" strokeDasharray="4 4" fill="none">
            <line x1="60" y1="30" x2="340" y2="270" />
            <line x1="340" y1="30" x2="60" y2="270" />
            <line x1="200" y1="20" x2="200" y2="280" />
            <line x1="50" y1="150" x2="350" y2="150" />
          </g>
          {/* Geometric folded crane facets */}
          <polygon points="105,155 198,118 175,188" fill="#E6DFD2" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="198,118 286,78 228,165" fill="#FBF9F4" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="175,188 228,165 268,215 195,212" fill="#D9CEBC" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="198,118 145,70 175,188" fill="#EFE7D8" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="145,70 112,84 148,96" fill="#C2412D" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="228,165 304,132 268,215" fill="#E8DEC9" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="28" y="24" width="344" height="252" fill="none" stroke="#C5B9A5" strokeWidth="1" />
        </svg>
      );

    case 'plate:kabuki':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          {/* Traditional Jōshiki-maku three-colour curtain bands */}
          <rect x="0" y="0" width="134" height="300" fill="#1F4E3D" />
          <rect x="134" y="0" width="132" height="300" fill="#C85A28" />
          <rect x="266" y="0" width="134" height="300" fill="#18181B" />
          {/* Archival oval kumadori mask plate */}
          <ellipse cx="200" cy="150" rx="88" ry="112" fill="#FAF7F0" stroke="#18181B" strokeWidth="2.5" />
          {/* Expressive vermilion kumadori facial sweeping lines */}
          <path d="M138,115 Q165,86 186,120 Q168,128 148,142" fill="none" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
          <path d="M262,115 Q235,86 214,120 Q232,128 252,142" fill="none" stroke="#B91C1C" strokeWidth="5" strokeLinecap="round" />
          <path d="M150,175 Q172,155 186,188" fill="none" stroke="#B91C1C" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M250,175 Q228,155 214,188" fill="none" stroke="#B91C1C" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M168,126 Q182,120 190,129" fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
          <path d="M232,126 Q218,120 210,129" fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
          <path d="M180,214 Q200,204 220,214 Q200,224 180,214 Z" fill="#B91C1C" />
        </svg>
      );

    case 'plate:mexican-muralism':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          <rect width="400" height="300" fill="#EFE7DA" />
          {/* Architectural fresco vault arches */}
          <path d="M35,275 L35,120 A165,105 0 0,1 365,120 L365,275 Z" fill="#D8C9B4" stroke="#292524" strokeWidth="2" />
          <path d="M60,265 L60,130 A140,88 0 0,1 340,130 L340,265 Z" fill="#9A3412" />
          {/* Sun & geometric fresco planes */}
          <circle cx="200" cy="116" r="40" fill="#D97706" />
          <polygon points="60,265 155,155 215,265" fill="#1E3A5F" />
          <polygon points="180,265 255,148 340,265" fill="#14532D" />
          <polygon points="125,265 200,178 275,265" fill="#E7D8C3" />
          {/* Stepped Mesoamerican grecas frieze */}
          <path d="M60,245 H340" stroke="#292524" strokeWidth="3" />
          <rect x="24" y="20" width="352" height="260" fill="none" stroke="#78716C" strokeWidth="1.2" />
        </svg>
      );

    case 'plate:alebrijes':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          <rect width="400" height="300" fill="#1C1917" />
          {/* Zapotec fretwork border */}
          <rect x="22" y="20" width="356" height="260" fill="none" stroke="#F59E0B" strokeWidth="2" strokeDasharray="8 6" />
          {/* Fantastic stylized winged spirit motif */}
          <path d="M125,205 C115,150 155,105 205,112 C235,72 288,78 282,126 C318,125 322,175 280,185 C265,222 195,235 125,205 Z" fill="#0E7490" stroke="#F8FAFC" strokeWidth="2" />
          <path d="M148,132 C108,82 78,108 98,150 C112,174 136,162 148,132 Z" fill="#DB2777" stroke="#FDE047" strokeWidth="2" />
          <path d="M225,115 C242,58 292,52 276,105" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          {/* Pointillist dot rings */}
          {[168, 188, 208, 228, 248].map((cx, idx) => (
            <circle key={cx} cx={cx} cy={155 + (idx % 2) * 14} r="5" fill={idx % 2 === 0 ? '#FDE047' : '#EC4899'} />
          ))}
          <circle cx="262" cy="120" r="6" fill="#FDE047" />
          <circle cx="262" cy="120" r="2.5" fill="#0F172A" />
        </svg>
      );

    case 'plate:chinese-ink':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          <rect width="400" height="300" fill="#F5F1E8" />
          {/* Atmospheric ink-wash layered peaks */}
          <path d="M20,245 Q95,120 175,188 T335,140 L380,195 L380,275 L20,275 Z" fill="#D6D3CD" />
          <path d="M20,260 Q115,175 205,212 Q275,135 375,225 L375,280 L20,280 Z" fill="#78716C" opacity="0.65" />
          <path d="M40,275 Q145,215 245,252 Q315,218 375,260 L375,285 L40,285 Z" fill="#292524" opacity="0.88" />
          {/* Expressive foreground pine & mist band */}
          <rect x="20" y="210" width="360" height="24" fill="#F5F1E8" opacity="0.55" />
          {/* Cinnabar scholar seal */}
          <rect x="318" y="42" width="24" height="24" fill="#B91C1C" rx="2" />
          <path d="M324,49 H336 M330,49 V59 M324,59 H336" stroke="#F5F1E8" strokeWidth="1.6" />
          <rect x="24" y="22" width="352" height="256" fill="none" stroke="#C7BFA9" strokeWidth="1.2" />
        </svg>
      );

    case 'plate:kalamkari':
      return (
        <svg viewBox="0 0 400 300" className="w-full h-full" role="img" aria-label={title}>
          <rect width="400" height="300" fill="#F3EADB" />
          <rect x="28" y="24" width="344" height="252" fill="none" stroke="#7F1D1D" strokeWidth="3" />
          <rect x="38" y="34" width="324" height="232" fill="none" stroke="#1E3A8A" strokeWidth="1.5" strokeDasharray="6 4" />
          {/* Tree-of-life natural dye botanical stem */}
          <path d="M200,248 Q195,180 200,72" fill="none" stroke="#292524" strokeWidth="3" />
          <path d="M200,195 Q140,175 118,142 M200,195 Q260,175 282,142" fill="none" stroke="#292524" strokeWidth="2" />
          <path d="M200,140 Q148,120 135,88 M200,140 Q252,120 265,88" fill="none" stroke="#292524" strokeWidth="2" />
          <circle cx="200" cy="70" r="18" fill="#991B1B" />
          <circle cx="118" cy="142" r="14" fill="#1E3A8A" />
          <circle cx="282" cy="142" r="14" fill="#1E3A8A" />
          <circle cx="135" cy="88" r="11" fill="#B45309" />
          <circle cx="265" cy="88" r="11" fill="#B45309" />
        </svg>
      );

    default:
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#ECE8E0] p-4 text-center text-[#0B1E38]/75">
          <BookOpen className="h-7 w-7 text-[#0E7490] shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-[#0B1E38] line-clamp-2">
            {title}
          </span>
        </div>
      );
  }
};

export const ArtopediaArtFormMedia: React.FC<Props> = ({
  src,
  alt,
  title,
  className = '',
  compact = false,
  onLoadError,
  onLoadSuccess,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolved = resolveArtFormImageUrl(src || '');

  useEffect(() => {
    setImgFailed(false);
  }, [resolved]);

  const renderPlaceholder = () => (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-[#ECE8E0] text-center text-[#0B1E38]/75 ${
        compact ? 'gap-1 p-1.5' : 'gap-2 p-6'
      } ${className}`}
    >
      <BookOpen
        className={`${compact ? 'h-4 w-4' : 'h-8 w-8'} text-[#0E7490] shrink-0`}
        aria-hidden="true"
      />
      <span
        className={`${
          compact ? 'text-[10px] leading-tight' : 'text-xs'
        } font-semibold tracking-wide text-[#0B1E38] line-clamp-2`}
      >
        {title || 'Art Form'}
      </span>
    </div>
  );

  if (resolved === 'plate:custom-archive') {
    return renderPlaceholder();
  }

  if (resolved.startsWith('plate:')) {
    return (
      <div className={`w-full h-full overflow-hidden bg-[#ECE8E0] ${className}`}>
        <PlateSpecimenSvg plateKey={resolved} title={alt || title} />
      </div>
    );
  }

  if (!resolved || imgFailed) {
    return renderPlaceholder();
  }

  return (
    <img
      src={resolveSafeImageUrl(resolved)}
      alt={alt || title}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => {
        setImgFailed(false);
        onLoadSuccess?.();
      }}
      onError={() => {
        setImgFailed(true);
        onLoadError?.();
      }}
      className={`block h-full w-full object-cover ${className}`}
    />
  );
};
