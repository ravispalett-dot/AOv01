import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ArtopediaVolumeConfig } from '../../data/artopediaVolumesConfig';
import { getTaxonomyStatsForVolume } from '../../data/artopediaClassification';
import { ArtopediaVolumeIcon } from './ArtopediaVolumeIcon';

interface ArtopediaVolumeCardProps {
  volume: ArtopediaVolumeConfig;
  onNavigate: (slug: string) => void;
}

export const ArtopediaVolumeCard: React.FC<ArtopediaVolumeCardProps> = ({
  volume,
  onNavigate,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const taxonomyStats = getTaxonomyStatsForVolume(volume.id);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate(volume.slug);
  };

  return (
    <article className="group flex flex-col bg-white border border-stone-200/90 transition-all duration-200 hover:border-[#0B1E38]/30 hover:shadow-[0_14px_30px_-18px_rgba(11,30,56,0.18)]">
      {/* Uniform 4:3 Editorial Artwork Frame */}
      <a
        href={volume.routePath}
        onClick={handleLinkClick}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFECE6] block focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0E7490]"
        aria-label={`Open ${volume.volumeNumber}: ${volume.title}`}
      >
        {!imgFailed && volume.image ? (
          <img
            src={volume.image}
            alt={volume.imageAlt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="block h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ECE8E0] p-6 text-center text-[#0B1E38]/60">
            <ArtopediaVolumeIcon icon={volume.icon} className="h-7 w-7 text-[#0E7490]" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              {volume.volumeNumber}
            </span>
          </div>
        )}
      </a>

      {/* Clean Editorial Metadata & Description */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 tabular-nums">
          <ArtopediaVolumeIcon icon={volume.icon} className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
          <span className="uppercase tracking-[0.16em] text-[#0E7490]">
            {volume.volumeNumber}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">
            {taxonomyStats.majorDisciplineCount} Major Disciplines
          </span>
        </div>

        <h3 className="mt-2 text-xl font-bold text-[#0B1E38] leading-snug tracking-tight group-hover:text-[#0E7490] transition-colors">
          <a
            href={volume.routePath}
            onClick={handleLinkClick}
            className="focus:outline-none focus-visible:underline"
          >
            {volume.title}
          </a>
        </h3>

        <p className="mt-2.5 text-sm text-stone-600 leading-relaxed line-clamp-3">
          {volume.description}
        </p>

        <div className="mt-auto pt-5 border-t border-stone-100 flex items-center justify-between">
          <a
            href={volume.routePath}
            onClick={handleLinkClick}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors whitespace-nowrap"
          >
            <span>Explore Volume</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
          <span className="text-xs text-stone-400 tabular-nums">
            {String(volume.order).padStart(2, '0')} / 15
          </span>
        </div>
      </div>
    </article>
  );
};
