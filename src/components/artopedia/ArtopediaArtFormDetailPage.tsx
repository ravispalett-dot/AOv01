import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, BookOpen, ExternalLink, Globe2, Maximize2, X } from 'lucide-react';
import {
  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS,
  type ArtopediaArtFormRecord,
} from '../../types/artopediaCmsTypes';
import type { ArtopediaCountryRecord } from '../../data/artopediaCountries';
import type { CreativeCategory } from '../../types';
import { getAoDisciplineRecord } from '../../data/aoArtDisciplines';
import {
  ARTOPEDIA_CONTENT_TYPE_LABELS,
  resolveArtopediaContentType,
} from '../../data/artopediaDiscoveryHelpers';
import {
  toAssociatedArtistSummary,
  type ArtopediaAssociatedArtistSummary,
} from '../../data/artopediaArtistDirectory';
import { useApp } from '../../context/AppContext';
import { getPublicProfilePath } from '../../utils/publicProfileUrl';
import { ArtopediaArtFormMedia } from './ArtopediaArtFormMedia';
import { ArtopediaArtFormCard } from './ArtopediaArtFormCard';
import { ArtopediaCopyrightNoticeModal } from './ArtopediaCopyrightNoticeModal';

interface Props {
  artForm: ArtopediaArtFormRecord;
  relatedArtForms: ArtopediaArtFormRecord[];
  associatedArtists?: ArtopediaAssociatedArtistSummary[];
  countryMap: Record<string, ArtopediaCountryRecord>;
  onBackToDiscovery: () => void;
  onSelectCountry: (countryId: string) => void;
  onSelectDiscipline: (disciplineId: CreativeCategory) => void;
  onOpenArtForm: (slug: string) => void;
}

export const ArtopediaArtFormDetailPage: React.FC<Props> = ({
  artForm,
  relatedArtForms,
  associatedArtists: apiAssociatedArtists,
  countryMap,
  onBackToDiscovery,
  onSelectCountry,
  onSelectDiscipline,
  onOpenArtForm,
}) => {
  const { creators, navigateToPublicProfile } = useApp();
  const allVisuals = [
    {
      id: 'cover',
      url: artForm.coverImage,
      caption: artForm.coverImageAlt || artForm.name,
      altText: artForm.coverImageAlt || artForm.name,
    },
    ...(artForm.galleryImages || []).filter((g) => g.url && g.url !== artForm.coverImage),
  ];

  const [selectedVisualIdx, setSelectedVisualIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copyrightModalTab, setCopyrightModalTab] = useState<'notice' | 'report' | null>(null);

  const activeVisual = allVisuals[selectedVisualIdx] || allVisuals[0];
  const originCountry = artForm.originCountryId ? countryMap[artForm.originCountryId] : undefined;
  const associatedCountries = artForm.countryIds
    .map((id) => countryMap[id])
    .filter((c): c is ArtopediaCountryRecord => Boolean(c));
  const disciplines = artForm.disciplineIds
    .map((id) => getAoDisciplineRecord(id))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  const contentType = resolveArtopediaContentType(artForm);
  const contentTypeLabel = ARTOPEDIA_CONTENT_TYPE_LABELS[contentType];

  const resolvedAssociatedArtists = useMemo<ArtopediaAssociatedArtistSummary[]>(() => {
    const ids = Array.isArray(artForm.associatedArtistIds) ? artForm.associatedArtistIds : [];
    const liveCreatorMap = new Map(creators.map((c) => [c.id, c] as const));
    const apiMap = new Map((apiAssociatedArtists || []).map((a) => [a.id, a] as const));

    const targetIds =
      ids.length > 0 ? ids : (apiAssociatedArtists || []).map((a) => a.id);

    const resolved: ArtopediaAssociatedArtistSummary[] = [];
    const seen = new Set<string>();
    for (const id of targetIds) {
      if (!id || seen.has(id)) continue;
      const liveCreator = liveCreatorMap.get(id);
      if (liveCreator) {
        const projected = toAssociatedArtistSummary(liveCreator);
        if (projected) {
          seen.add(id);
          resolved.push(projected);
        }
        continue;
      }
      const fromApi = apiMap.get(id);
      if (fromApi) {
        seen.add(id);
        resolved.push(fromApi);
      }
    }
    return resolved;
  }, [artForm.associatedArtistIds, apiAssociatedArtists, creators]);

  return (
    <div className="w-full bg-[#F8F6F1] text-[#01332f] min-h-screen">
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-stone-200/90 bg-[#F8F6F1]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
            <button
              type="button"
              onClick={onBackToDiscovery}
              className="inline-flex items-center gap-1.5 font-semibold text-[#01332f] hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Artopedia Discovery</span>
            </button>
            {associatedCountries[0] && (
              <>
                <span className="text-stone-300" aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onSelectCountry(associatedCountries[0].id)}
                  className="font-semibold text-[#0E7490] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {associatedCountries[0].flag} {associatedCountries[0].commonName}
                </button>
              </>
            )}
            <span className="text-stone-300" aria-hidden="true">/</span>
            <span className="font-medium text-stone-800">{artForm.name}</span>
          </nav>

          <p className="text-xs text-stone-500">
            <span className="font-semibold text-[#01332f]">{contentTypeLabel}</span>
            <span aria-hidden="true"> · </span>
            {artForm.isSampleRecord ? 'Curated Sample Entry' : 'Published Artopedia Entry'}
            <span aria-hidden="true"> · </span>
            Updated {artForm.updatedAt.slice(0, 10)}
          </p>
        </div>
      </div>

      {/* Main Museum Catalogue Body */}
      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
        {/* Header & Representative Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Large Representative Visual + Additional Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <figure className="border border-stone-200/90 bg-white">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE8E0]">
                <ArtopediaArtFormMedia
                  src={activeVisual.url}
                  alt={activeVisual.altText || artForm.name}
                  title={artForm.name}
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Inspect artwork visual in full view"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 border border-stone-300 bg-white/95 hover:bg-white px-3 py-1.5 text-xs font-semibold text-[#01332f] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Inspect</span>
                </button>
              </div>
              <figcaption className="px-4 py-3 text-xs text-stone-600 border-t border-stone-200/80 space-y-1.5">
                {activeVisual.caption && <div>{activeVisual.caption}</div>}
                {selectedVisualIdx === 0 && artForm.coverImageAttribution && (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500">
                    {artForm.coverImageAttribution.attributionText ? (
                      <span>{artForm.coverImageAttribution.attributionText}</span>
                    ) : (
                      <>
                        {artForm.coverImageAttribution.creator && (
                          <span>Creator: {artForm.coverImageAttribution.creator}</span>
                        )}
                        {artForm.coverImageAttribution.sourceWebsite && (
                          <span>
                            {artForm.coverImageAttribution.creator ? '· ' : ''}
                            Source: {artForm.coverImageAttribution.sourceWebsite}
                          </span>
                        )}
                      </>
                    )}
                    {(artForm.coverImageAttribution.licence ||
                      artForm.coverImageAttribution.usageStatus) && (
                      <span>
                        ·{' '}
                        {artForm.coverImageAttribution.licence ||
                          (artForm.coverImageAttribution.usageStatus
                            ? ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[
                                artForm.coverImageAttribution.usageStatus
                              ]
                            : '')}
                      </span>
                    )}
                    {artForm.coverImageAttribution.sourceUrl && (
                      <a
                        href={artForm.coverImageAttribution.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-medium text-[#0E7490] hover:underline"
                      >
                        <span>Original Source</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setCopyrightModalTab('notice')}
                    className="hover:text-[#01332f] underline underline-offset-2 cursor-pointer"
                  >
                    Copyright &amp; Educational Use Notice
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => setCopyrightModalTab('report')}
                    className="hover:text-[#01332f] underline underline-offset-2 cursor-pointer"
                  >
                    Report Image Concern
                  </button>
                </div>
              </figcaption>
            </figure>

            {/* Additional Image Gallery Thumbnails */}
            {allVisuals.length > 1 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-stone-600">
                  Gallery ({allVisuals.length} visuals)
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {allVisuals.map((vis, idx) => (
                    <button
                      key={vis.id}
                      type="button"
                      onClick={() => setSelectedVisualIdx(idx)}
                      className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                        idx === selectedVisualIdx
                          ? 'border-[#01332f] ring-1 ring-[#01332f]'
                          : 'border-stone-200 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <ArtopediaArtFormMedia
                        src={vis.url}
                        alt={vis.altText || `${artForm.name} gallery ${idx + 1}`}
                        title={artForm.name}
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Title, Country Association, AO Disciplines & Short Introduction */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              {/* Associated Disciplines */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
                <span>ArtistOcean Art Disciplines</span>
                <span aria-hidden="true">·</span>
                {disciplines.map((disc, idx) => (
                  <React.Fragment key={disc.id}>
                    {idx > 0 && <span className="text-stone-300" aria-hidden="true">/</span>}
                    <button
                      type="button"
                      onClick={() => onSelectDiscipline(disc.id)}
                      className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
                    >
                      {disc.name}
                    </button>
                  </React.Fragment>
                ))}
              </div>

              <h1 className="mt-3 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl lg:text-5xl text-[#01332f] leading-tight text-balance">
                {artForm.name}
              </h1>

              {artForm.alternativeNames.length > 0 && (
                <p className="mt-2 text-sm text-stone-500">
                  Also known as: {artForm.alternativeNames.join(' · ')}
                </p>
              )}
            </div>

            {/* Structured Origin & Country Links */}
            <dl className="border-y border-stone-200 py-4 space-y-3 text-sm">
              {originCountry && (
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-xs font-semibold text-stone-500 shrink-0 pt-0.5">
                    Place of Origin
                  </dt>
                  <dd className="text-right">
                    <button
                      type="button"
                      onClick={() => onSelectCountry(originCountry.id)}
                      className="font-semibold text-[#01332f] hover:text-[#0E7490] hover:underline cursor-pointer"
                    >
                      {originCountry.flag} {originCountry.commonName}
                    </button>
                  </dd>
                </div>
              )}

              <div className="flex items-start justify-between gap-4">
                <dt className="text-xs font-semibold text-stone-500 shrink-0 pt-0.5">
                  Countries Associated
                </dt>
                <dd className="flex flex-wrap justify-end gap-x-3 gap-y-1">
                  {associatedCountries.map((country) => (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => onSelectCountry(country.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:text-[#01332f] hover:underline cursor-pointer"
                    >
                      <span aria-hidden="true">{country.flag}</span>
                      <span>{country.commonName}</span>
                    </button>
                  ))}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-4">
                <dt className="text-xs font-semibold text-stone-500 shrink-0 pt-0.5">
                  Art Disciplines
                </dt>
                <dd className="flex flex-wrap justify-end gap-x-2 gap-y-1">
                  {disciplines.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => onSelectDiscipline(d.id)}
                      className="font-semibold text-[#01332f] hover:text-[#0E7490] hover:underline cursor-pointer"
                    >
                      {d.name}
                    </button>
                  ))}
                </dd>
              </div>
            </dl>

            {/* Short Introduction */}
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A5B32]">
                Introduction
              </h2>
              <p className="text-base text-stone-700 leading-relaxed">
                {artForm.detailedDescription || artForm.shortDescription}
              </p>
              {artForm.bodyContent?.overview &&
                artForm.bodyContent.overview !== artForm.detailedDescription && (
                  <p className="text-sm text-stone-600 leading-relaxed pt-1">
                    {artForm.bodyContent.overview}
                  </p>
                )}
              {artForm.regionalScopeNote && (
                <p className="text-xs text-stone-500 leading-relaxed pt-1 flex items-start gap-2">
                  <Globe2 className="h-4 w-4 text-[#0E7490] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{artForm.regionalScopeNote}</span>
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Section 7: What the Art Form Looks Like */}
        <section aria-labelledby="visual-characteristics-heading" className="border-t border-stone-200 pt-10">
          <div className="max-w-2xl mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0E7490]">
              Visual Guide
            </p>
            <h2
              id="visual-characteristics-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#01332f]"
            >
              What {artForm.name} Looks Like
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-stone-200/90 bg-white p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#01332f]">Visual Characteristics</h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {artForm.visualCharacteristics.summary || 'Defined by distinctive traditional form and proportion.'}
              </p>
            </div>
            <div className="border border-stone-200/90 bg-white p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#01332f]">Colours &amp; Patterns</h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {artForm.visualCharacteristics.coloursAndPatterns || 'Grounded in regional pigment and motif traditions.'}
              </p>
            </div>
            <div className="border border-stone-200/90 bg-white p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#01332f]">Shapes &amp; Composition</h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {artForm.visualCharacteristics.shapesAndComposition || 'Structured according to classical or community conventions.'}
              </p>
            </div>
            <div className="border border-stone-200/90 bg-white p-6 space-y-2">
              <h3 className="text-sm font-bold text-[#01332f]">Materials &amp; Artistic Style</h3>
              <p className="text-sm text-stone-700 leading-relaxed">
                {artForm.visualCharacteristics.materialsAndStyle || 'Crafted with region-specific natural or studio materials.'}
              </p>
            </div>
          </div>
        </section>

        {/* Sections 8, 9, 10: How It Is Created, Cultural & Historical Significance, Regional Variations */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-stone-200 pt-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-2.5 max-w-prose">
              <h2 className="text-xl sm:text-2xl font-bold text-[#01332f]">
                How It Is Created or Performed
              </h2>
              <p className="text-base text-stone-700 leading-relaxed">
                {artForm.materialsAndTechniques || 'Traditional process passed across master practitioners and regional workshops.'}
              </p>
            </div>

            <div className="space-y-2.5 max-w-prose">
              <h2 className="text-xl sm:text-2xl font-bold text-[#01332f]">
                Cultural &amp; Historical Significance
              </h2>
              <p className="text-base text-stone-700 leading-relaxed">
                {artForm.culturalAndHistoricalContext || 'Deeply connected with community memory, ritual life, and regional heritage.'}
              </p>
            </div>

            {(artForm.regionalVariations || artForm.bodyContent?.regionalContext) && (
              <div className="space-y-2.5 max-w-prose">
                <h2 className="text-xl sm:text-2xl font-bold text-[#01332f]">
                  Regional Variations &amp; Context
                </h2>
                <p className="text-base text-stone-700 leading-relaxed">
                  {artForm.regionalVariations || artForm.bodyContent?.regionalContext}
                </p>
              </div>
            )}

            {artForm.bodyContent?.learningNote && (
              <div className="border border-stone-200/90 bg-white p-5 space-y-2 max-w-prose">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0E7490]">
                  Learning Note
                </h2>
                <p className="text-sm text-stone-700 leading-relaxed">
                  {artForm.bodyContent.learningNote}
                </p>
              </div>
            )}
          </div>

          {/* Sources & Reference Attribution Column */}
          <aside className="lg:col-span-5 space-y-5">
            <div className="border border-stone-200/90 bg-white p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0E7490]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Sources &amp; Cultural References</span>
              </div>

              {artForm.sourceReferences && artForm.sourceReferences.length > 0 ? (
                <ul className="divide-y divide-stone-100 text-sm">
                  {artForm.sourceReferences.map((ref) => (
                    <li key={ref.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                      <div className="font-semibold text-[#01332f]">{ref.title}</div>
                      {(ref.authorOrInstitution || ref.year) && (
                        <div className="text-xs text-stone-600">
                          {[ref.authorOrInstitution, ref.year].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      {ref.notes && (
                        <p className="text-xs text-stone-500 leading-relaxed">{ref.notes}</p>
                      )}
                      {ref.url && (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E7490] hover:underline pt-0.5"
                        >
                          <span>External Archive</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-stone-500">
                  Reference documentation can be added by administrators in Artopedia CMS.
                </p>
              )}
            </div>
          </aside>
        </section>

        {/* Associated Artists on ArtistOcean (hidden when empty) */}
        {resolvedAssociatedArtists.length > 0 && (
          <section
            aria-labelledby="associated-artists-heading"
            className="border-t border-stone-200 pt-10"
          >
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0E7490]">
                  ArtistOcean Profiles
                </p>
                <h2
                  id="associated-artists-heading"
                  className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#01332f]"
                >
                  Associated Artists
                </h2>
              </div>
              <span className="text-xs font-semibold text-stone-500 tabular-nums">
                {resolvedAssociatedArtists.length}{' '}
                {resolvedAssociatedArtists.length === 1 ? 'artist' : 'artists'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {resolvedAssociatedArtists.map((artist) => {
                const profileHref = getPublicProfilePath(artist);
                const initials = (artist.artistName || artist.name || 'A')
                  .split(/\s+/)
                  .map((part) => part[0])
                  .filter(Boolean)
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();

                return (
                  <a
                    key={artist.id}
                    href={profileHref}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateToPublicProfile(artist.id);
                    }}
                    className="group flex items-center gap-4 border border-stone-200/90 bg-white p-4 transition-colors hover:border-[#01332f]/50"
                  >
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border border-stone-200 bg-[#ECE8E0] flex items-center justify-center">
                      {artist.avatar ? (
                        <img
                          src={resolveSafeImageUrl(artist.avatar)}
                          alt={artist.artistName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-sm font-bold text-[#01332f]">{initials}</span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-sm sm:text-base font-bold text-[#01332f] group-hover:text-[#0E7490] transition-colors truncate">
                        {artist.artistName}
                      </div>
                      <div className="text-xs text-stone-600 truncate">
                        {artist.artistTypeLabel}
                        {artist.primaryCategory ? ` · ${artist.primaryCategory}` : ''}
                      </div>
                      <div className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-[#0E7490] group-hover:underline">
                        <span>View ArtistOcean Profile</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        {/* Section 11: Related Art Forms */}
        {relatedArtForms.length > 0 && (
          <section aria-labelledby="related-art-forms-heading" className="border-t border-stone-200 pt-10">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9A5B32]">
                Continue Exploring
              </p>
              <h2
                id="related-art-forms-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#01332f]"
              >
                Related Entries
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {relatedArtForms.slice(0, 3).map((rel) => (
                <ArtopediaArtFormCard
                  key={rel.id}
                  artForm={rel}
                  countryMap={countryMap}
                  onOpenArtForm={onOpenArtForm}
                  onSelectCountry={onSelectCountry}
                  onSelectDiscipline={onSelectDiscipline}
                />
              ))}
            </div>
          </section>
        )}
        {/* Quiet Artopedia Educational & Copyright Notice Footer */}
        <footer className="border-t border-stone-200/90 pt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
          <p>
            Images on Artopedia are shared for educational, identification, and cultural
            documentation purposes. Rights remain with their respective holders.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setCopyrightModalTab('notice')}
              className="font-semibold text-[#01332f] hover:text-[#0E7490] underline underline-offset-2 cursor-pointer"
            >
              Copyright &amp; Educational Use Notice
            </button>
            <button
              type="button"
              onClick={() => setCopyrightModalTab('report')}
              className="font-semibold text-[#0E7490] hover:underline cursor-pointer"
            >
              Report an Image Concern
            </button>
          </div>
        </footer>
      </main>

      {/* Copyright & Educational Use Notice / Report Modal */}
      {copyrightModalTab && (
        <ArtopediaCopyrightNoticeModal
          initialTab={copyrightModalTab}
          recordId={artForm.id}
          recordName={artForm.name}
          imageUrlOrPageLink={
            activeVisual.url && !activeVisual.url.startsWith('plate:')
              ? activeVisual.url
              : typeof window !== 'undefined'
              ? window.location.href
              : `/art-encyclopedia/art-form/${artForm.slug}`
          }
          onClose={() => setCopyrightModalTab(null)}
        />
      )}

      {/* Lightbox Modal for Cover / Gallery Inspection */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeVisual.caption || artForm.name}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-stone-950/85 flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-white border border-stone-300 overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200">
              <span className="text-sm font-semibold text-[#01332f] truncate">
                {artForm.name} — {activeVisual.caption || 'Representative Visual'}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close inspection view"
                className="p-1.5 text-stone-600 hover:text-[#01332f] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-[4/3] max-h-[75vh] w-full bg-[#ECE8E0]">
              <ArtopediaArtFormMedia
                src={activeVisual.url}
                alt={activeVisual.altText || artForm.name}
                title={artForm.name}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
