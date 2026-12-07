import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { ArtopediaArtFormRecord } from '../../types/artopediaCmsTypes';
import type { ArtopediaCountryRecord } from '../../data/artopediaCountries';
import type { CreativeCategory } from '../../types';
import { getAoDisciplineRecord } from '../../data/aoArtDisciplines';
import {
  ARTOPEDIA_CONTENT_TYPE_LABELS,
  resolveArtopediaContentType,
} from '../../data/artopediaDiscoveryHelpers';
import { ArtopediaArtFormMedia } from './ArtopediaArtFormMedia';

interface Props {
  artForm: ArtopediaArtFormRecord;
  countryMap: Record<string, ArtopediaCountryRecord>;
  onOpenArtForm: (slug: string) => void;
  onSelectCountry?: (countryId: string) => void;
  onSelectDiscipline?: (disciplineId: CreativeCategory) => void;
}

export const ArtopediaArtFormCard: React.FC<Props> = ({
  artForm,
  countryMap,
  onOpenArtForm,
  onSelectCountry,
  onSelectDiscipline,
}) => {
  const countries = artForm.countryIds
    .map((id) => countryMap[id])
    .filter((c): c is ArtopediaCountryRecord => Boolean(c));

  const disciplines = artForm.disciplineIds
    .map((id) => getAoDisciplineRecord(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const contentType = resolveArtopediaContentType(artForm);
  const contentTypeLabel = ARTOPEDIA_CONTENT_TYPE_LABELS[contentType];

  return (
    <article
      onClick={() => onOpenArtForm(artForm.slug)}
      className="group flex flex-col border border-stone-200/90 bg-white transition-colors duration-200 hover:border-[#01332f]/40 cursor-pointer"
    >
      {/* Prominent 4:3 museum-cropped image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE8E0] border-b border-stone-200/80">
        <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
          <ArtopediaArtFormMedia
            src={artForm.coverImage}
            alt={artForm.coverImageAlt}
            title={artForm.name}
          />
        </div>
      </div>

      {/* Card body — zero pill enclosures, unboxed typographic hierarchy */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean country & discipline line + small unobtrusive content-type label */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600 min-w-0">
            {countries.map((country, idx) => (
              <React.Fragment key={country.id}>
                {idx > 0 && <span className="text-stone-300" aria-hidden="true">/</span>}
                {onSelectCountry ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCountry(country.id);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:text-[#01332f] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span aria-hidden="true">{country.flag}</span>
                    <span>{country.commonName}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0E7490] whitespace-nowrap">
                    <span aria-hidden="true">{country.flag}</span>
                    <span>{country.commonName}</span>
                  </span>
                )}
              </React.Fragment>
            ))}

            {disciplines.length > 0 && (
              <>
                <span className="text-stone-300" aria-hidden="true">·</span>
                <span className="text-stone-500">
                  {disciplines.map((d, dIdx) => (
                    <React.Fragment key={d.id}>
                      {dIdx > 0 && ', '}
                      {onSelectDiscipline ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDiscipline(d.id);
                          }}
                          className="hover:text-[#01332f] hover:underline cursor-pointer"
                        >
                          {d.name}
                        </button>
                      ) : (
                        <span>{d.name}</span>
                      )}
                    </React.Fragment>
                  ))}
                </span>
              </>
            )}
          </div>

          <span
            className={`shrink-0 border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] whitespace-nowrap ${
              contentType === 'CREATIVE_FIELD'
                ? 'border-[#0E7490]/30 bg-cyan-50/50 text-[#0E7490]'
                : 'border-stone-200 bg-[#F8F6F1] text-stone-600'
            }`}
          >
            {contentTypeLabel}
          </span>
        </div>

        {/* Art form / Creative field name */}
        <h3 className="mt-2.5 text-lg sm:text-xl font-bold text-[#01332f] group-hover:text-[#0E7490] transition-colors leading-snug text-balance">
          {artForm.name}
        </h3>

        {/* Short informative description */}
        <p className="mt-2 text-sm text-stone-600 leading-relaxed line-clamp-3 flex-1">
          {artForm.shortDescription}
        </p>

        {/* Quiet editorial footer */}
        <div className="mt-4 pt-3.5 border-t border-stone-100 flex items-center justify-between gap-3 text-xs">
          <span className="text-stone-400">
            {artForm.isSampleRecord ? 'Curated Sample Entry' : 'Published Entry'}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#01332f] group-hover:text-[#0E7490] transition-colors whitespace-nowrap">
            <span>
              {contentType === 'CREATIVE_FIELD' ? 'View Creative Field' : 'View Art Form'}
            </span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  );
};
