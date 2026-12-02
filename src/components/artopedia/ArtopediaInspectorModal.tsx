import React, { useEffect } from 'react';
import { BookOpen, Globe2, MapPin, X } from 'lucide-react';
import {
  ArtopediaVolume,
  FeaturedEncyclopediaArticle,
  KnowledgePillar,
  WorldArtCountry,
  WorldArtRegion,
} from '../../data/artopediaData';

export type ArtopediaInspectorPayload =
  | { kind: 'volume'; data: ArtopediaVolume }
  | { kind: 'region'; data: WorldArtRegion }
  | { kind: 'country'; data: WorldArtCountry }
  | { kind: 'pillar'; data: KnowledgePillar }
  | { kind: 'article'; data: FeaturedEncyclopediaArticle };

interface ArtopediaInspectorModalProps {
  payload: ArtopediaInspectorPayload | null;
  onClose: () => void;
  onSearchTopic: (term: string) => void;
}

export const ArtopediaInspectorModal: React.FC<ArtopediaInspectorModalProps> = ({
  payload,
  onClose,
  onSearchTopic,
}) => {
  useEffect(() => {
    if (!payload) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [payload, onClose]);

  if (!payload) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/65 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-[#FAF9F6] border border-stone-300 shadow-2xl my-auto max-h-[88vh] flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-white border-b border-stone-200">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#0E7490] min-w-0">
            {payload.kind === 'region' || payload.kind === 'country' ? (
              <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">
              {payload.kind === 'volume' && `${payload.data.volumeNumber} · Encyclopedia Volume`}
              {payload.kind === 'region' && `${payload.data.continent} · Cultural Region Index`}
              {payload.kind === 'country' && `${payload.data.continent} · Country Heritage Index`}
              {payload.kind === 'pillar' && `Knowledge Pathway ${payload.data.indexLabel}`}
              {payload.kind === 'article' &&
                `${
                  payload.data.publicationStatus === 'published-research'
                    ? 'Published Research'
                    : 'Sample Editorial Preview'
                } · ${payload.data.volumeNumber}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-8 w-8 items-center justify-center border border-stone-200 bg-white text-stone-600 hover:border-stone-400 hover:text-stone-950 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6">
          {payload.kind === 'volume' && (
            <>
              <div>
                <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]">
                  {payload.data.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                  {payload.data.academicIntroduction}
                </p>
                <p className="mt-2 text-sm text-stone-500 leading-relaxed">
                  {payload.data.aboutVolume}
                </p>
              </div>

              <div className="pt-5 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                  Knowledge Areas Covered
                </h4>
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-stone-800">
                  {payload.data.knowledgeAreas.map((area) => (
                    <li key={area} className="flex items-center justify-between gap-2">
                      <span>{area}</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSearchTopic(area);
                        }}
                        className="text-xs font-semibold text-[#0E7490] hover:underline cursor-pointer shrink-0"
                      >
                        Search
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-4 border-t border-stone-200 text-xs text-stone-500 leading-relaxed">
                Status: {payload.data.publicationStatus}. Individual discipline hierarchies and monographs will be published in the next editorial phase.
              </p>
            </>
          )}

          {payload.kind === 'region' && (
            <>
              <div>
                <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]">
                  {payload.data.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                  {payload.data.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-stone-200">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                    Classical
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {payload.data.classicalTraditions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                    Indigenous
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {payload.data.indigenousTraditions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                    Contemporary
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {payload.data.contemporaryDirections.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex items-center gap-2 text-xs text-stone-500">
                <MapPin className="h-3.5 w-3.5 text-[#0E7490] shrink-0" aria-hidden="true" />
                <span>Key Cultural Centers: {payload.data.notableCenters.join(' · ')}</span>
              </div>
            </>
          )}

          {payload.kind === 'country' && (
            <>
              <div>
                <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]">
                  Art of {payload.data.name}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                  {payload.data.heritageFocus}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-stone-200">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                    Classical &amp; Historical Forms
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {payload.data.classicalForms.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                    Traditional &amp; Indigenous Heritage
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-stone-800">
                    {payload.data.indigenousForms.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                  Contemporary Panorama
                </h4>
                <p className="mt-1.5 text-sm text-stone-700 leading-relaxed">
                  {payload.data.contemporaryFocus}
                </p>
              </div>
            </>
          )}

          {payload.kind === 'pillar' && (
            <>
              <div>
                <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38]">
                  {payload.data.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-[#0E7490]">{payload.data.subtitle}</p>
                <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                  {payload.data.description}
                </p>
              </div>

              <div className="pt-5 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-stone-500">
                  Indexed Reference Topics
                </h4>
                <ul className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-stone-800">
                  {payload.data.referenceTopics.map((topic) => (
                    <li
                      key={topic}
                      className="flex items-center justify-between border-b border-stone-100 pb-1.5"
                    >
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="pt-4 border-t border-stone-200 text-xs text-stone-500 leading-relaxed">
                {payload.data.plannedScope}
              </p>
            </>
          )}

          {payload.kind === 'article' && (
            <>
              <div>
                <p className="text-xs font-semibold text-[#9A5B32]">
                  {payload.data.editorialNote}
                </p>
                <h3 className="mt-3 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] leading-snug">
                  {payload.data.title}
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-stone-500">
                  <span>{payload.data.volumeNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{payload.data.volumeTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{payload.data.region}</span>
                  <span aria-hidden="true">·</span>
                  <span>{payload.data.readTime}</span>
                </div>
                <p className="mt-4 text-sm sm:text-base text-stone-700 leading-relaxed">
                  {payload.data.excerpt}
                </p>
              </div>

              <div className="pt-5 border-t border-stone-200">
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
                  Planned Monograph Outline
                </h4>
                <ol className="mt-3 space-y-2.5 text-sm text-stone-800">
                  {payload.data.plannedSections.map((sec, idx) => (
                    <li key={sec} className="flex items-baseline gap-3">
                      <span className="text-xs font-bold text-[#0E7490] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{sec}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}
        </div>

        {/* Footer Action */}
        <div className="px-6 py-4 bg-white border-t border-stone-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-[#0B1E38] hover:bg-[#071A48] px-5 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white onboarding-white-text transition-colors cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
