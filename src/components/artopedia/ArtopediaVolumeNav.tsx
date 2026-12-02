import React, { useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown } from 'lucide-react';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from '../../data/artopediaVolumesConfig';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';

interface ArtopediaVolumeNavProps {
  activeVolumeSlug?: string | null;
  onSelectVolume: (slug: string) => void;
  onSelectHome?: () => void;
  variant: 'directory' | 'rail';
  volumes?: ArtopediaVolumeConfig[];
}

/**
 * Reusable, responsive 15-volume Artopedia navigation layout.
 * - `directory`: Clean multi-column editorial volume index for the Artopedia landing page.
 * - `rail`: Sticky desktop sidebar + collapsible mobile/tablet volume switcher inside Volume pages.
 */
export const ArtopediaVolumeNav: React.FC<ArtopediaVolumeNavProps> = ({
  activeVolumeSlug = null,
  onSelectVolume,
  onSelectHome,
  variant,
  volumes = ARTOPEDIA_VOLUMES_CONFIG,
}) => {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);

  const activeVolume = volumes.find((v) => v.slug === activeVolumeSlug) || null;

  if (variant === 'directory') {
    return (
      <nav
        aria-label="Artopedia 15-Volume Quick Index"
        className="bg-white border border-stone-200/90"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-stone-200 bg-[#FAF9F6]">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0B1E38]">
            <BookOpen className="h-3.5 w-3.5 text-[#0E7490] shrink-0" aria-hidden="true" />
            <span>15-Volume Encyclopedia Index</span>
          </div>
          <span className="text-xs text-stone-500 tabular-nums">
            Volumes I – XV · Direct Volume Routes
          </span>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 divide-y sm:divide-y-0 border-stone-100">
          {volumes.map((vol) => {
            const isActive = vol.slug === activeVolumeSlug;
            return (
              <li
                key={vol.id}
                className="border-b border-r border-stone-100 last:border-b-0"
              >
                <a
                  href={vol.routePath}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectVolume(vol.slug);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center justify-between gap-2.5 px-4 py-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E7490] ${
                    isActive
                      ? 'bg-[#0B1E38] text-white onboarding-white-text'
                      : 'hover:bg-[#F8F6F1] text-[#0B1E38]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ArtopediaVolumeIcon
                      icon={vol.icon}
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive ? 'text-[#7DD3FC]' : 'text-[#0E7490]'
                      }`}
                    />
                    <div className="min-w-0">
                      <span
                        className={`block text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums ${
                          isActive ? 'text-stone-300' : 'text-stone-400'
                        }`}
                      >
                        Vol. {vol.romanNumeral}
                      </span>
                      <span className="block text-xs font-bold truncate group-hover:text-[#0E7490] transition-colors">
                        {vol.shortTitle}
                      </span>
                    </div>
                  </div>
                  <ArrowRight
                    className={`h-3 w-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                      isActive ? 'text-white' : 'text-stone-300 group-hover:text-[#0E7490]'
                    }`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  // variant === 'rail' (Sticky desktop volume sidebar + responsive mobile/tablet selector)
  return (
    <aside aria-label="Artopedia Volumes Navigation" className="w-full">
      {/* Mobile / Tablet Collapsible Volume Switcher */}
      <div className="lg:hidden bg-white border border-stone-200/90">
        <button
          type="button"
          onClick={() => setIsMobileExpanded((prev) => !prev)}
          aria-expanded={isMobileExpanded}
          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {activeVolume ? (
              <ArtopediaVolumeIcon
                icon={activeVolume.icon}
                className="h-4 w-4 text-[#0E7490] shrink-0"
              />
            ) : (
              <BookOpen className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-stone-500">
                Encyclopedia Volumes (15)
              </span>
              <span className="block text-sm font-bold text-[#0B1E38] truncate">
                {activeVolume
                  ? `${activeVolume.volumeNumber}: ${activeVolume.title}`
                  : 'Select Volume'}
              </span>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-stone-500 shrink-0 transition-transform duration-200 ${
              isMobileExpanded ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {isMobileExpanded && (
          <div className="border-t border-stone-200 max-h-[60vh] overflow-y-auto divide-y divide-stone-100">
            {onSelectHome && (
              <a
                href={ARTOPEDIA_BASE_PATH}
                onClick={(e) => {
                  e.preventDefault();
                  setIsMobileExpanded(false);
                  onSelectHome();
                }}
                className="flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] bg-[#FAF9F6]"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Artopedia Overview</span>
              </a>
            )}
            {volumes.map((vol) => {
              const isActive = vol.slug === activeVolumeSlug;
              return (
                <a
                  key={vol.id}
                  href={vol.routePath}
                  onClick={(e) => {
                    e.preventDefault();
                    setIsMobileExpanded(false);
                    onSelectVolume(vol.slug);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#0B1E38] text-white onboarding-white-text font-bold'
                      : 'text-stone-700 hover:bg-[#F8F6F1]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ArtopediaVolumeIcon
                      icon={vol.icon}
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#7DD3FC]' : 'text-[#0E7490]'
                      }`}
                    />
                    <span className="truncate">{vol.title}</span>
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      isActive ? 'text-stone-300' : 'text-stone-400'
                    }`}
                  >
                    {vol.romanNumeral}
                  </span>
                </a>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Sticky 15-Volume Navigation Rail */}
      <div className="hidden lg:block sticky top-6 bg-white border border-stone-200/90">
        <div className="px-5 py-4 border-b border-stone-200 bg-[#FAF9F6] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#0E7490] shrink-0" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#0B1E38]">
              Artopedia Volumes
            </span>
          </div>
          <span className="text-xs text-stone-400 tabular-nums">15</span>
        </div>

        {onSelectHome && (
          <a
            href={ARTOPEDIA_BASE_PATH}
            onClick={(e) => {
              e.preventDefault();
              onSelectHome();
            }}
            className="flex items-center justify-between px-5 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#0E7490] hover:bg-[#F8F6F1] border-b border-stone-200 transition-colors"
          >
            <span>All Volumes Overview</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        <ol className="divide-y divide-stone-100">
          {volumes.map((vol) => {
            const isActive = vol.slug === activeVolumeSlug;
            return (
              <li key={vol.id}>
                <a
                  href={vol.routePath}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectVolume(vol.slug);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center justify-between gap-3 px-5 py-2.5 text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E7490] ${
                    isActive
                      ? 'bg-[#0B1E38] text-white onboarding-white-text font-semibold'
                      : 'text-stone-700 hover:bg-[#F8F6F1] hover:text-[#0B1E38]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <ArtopediaVolumeIcon
                      icon={vol.icon}
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isActive
                          ? 'text-[#7DD3FC]'
                          : 'text-stone-400 group-hover:text-[#0E7490]'
                      }`}
                    />
                    <span className="truncate">{vol.title}</span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold tabular-nums shrink-0 ${
                      isActive ? 'text-stone-300' : 'text-stone-400'
                    }`}
                  >
                    {vol.romanNumeral}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
};
