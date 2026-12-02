import React from 'react';
import {
  ArrowRight,
  BookMarked,
  Compass,
  GraduationCap,
  History,
  Layers,
  Palette,
  Users,
} from 'lucide-react';
import {
  KNOWLEDGE_PILLARS,
  KnowledgeIconKey,
  KnowledgePillar,
} from '../../data/artopediaData';

interface ArtopediaKnowledgeSectionProps {
  onSelectPillar: (pillar: KnowledgePillar) => void;
}

const renderPillarIcon = (iconKey: KnowledgeIconKey) => {
  const cls = 'h-4 w-4 text-[#0E7490] shrink-0';
  switch (iconKey) {
    case 'history':
      return <History className={cls} aria-hidden="true" />;
    case 'forms':
      return <Compass className={cls} aria-hidden="true" />;
    case 'techniques':
      return <Layers className={cls} aria-hidden="true" />;
    case 'masters':
      return <Users className={cls} aria-hidden="true" />;
    case 'materials':
      return <Palette className={cls} aria-hidden="true" />;
    case 'glossary':
      return <BookMarked className={cls} aria-hidden="true" />;
    case 'education':
      return <GraduationCap className={cls} aria-hidden="true" />;
  }
};

export const ArtopediaKnowledgeSection: React.FC<ArtopediaKnowledgeSectionProps> = ({
  onSelectPillar,
}) => {
  return (
    <section
      id="artopedia-knowledge"
      aria-labelledby="artopedia-knowledge-heading"
      className="w-full bg-[#F8F6F1] py-16 sm:py-22 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Section Header */}
        <div className="max-w-2xl pb-10 border-b border-stone-200">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
            Structured Reference Pathways
          </p>
          <h2
            id="artopedia-knowledge-heading"
            className="mt-2 fredericka-the-great-regular font-fredericka text-3xl sm:text-4xl text-[#0B1E38] tracking-tight text-balance"
          >
            Explore Knowledge
          </h2>
          <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
            Approach the world of art from seven foundational reference lenses—whether studying historical timelines, studio materials, master biographies, or multilingual art terminology.
          </p>
        </div>

        {/* Clean Editorial Index Grid (7 Knowledge Pillars) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {KNOWLEDGE_PILLARS.map((pillar, idx) => {
            const isFeaturedSpan = idx === KNOWLEDGE_PILLARS.length - 1;
            return (
              <article
                key={pillar.id}
                className={`group flex flex-col bg-white border border-stone-200/90 p-6 sm:p-7 transition-colors hover:border-[#0B1E38]/30 ${
                  isFeaturedSpan ? 'md:col-span-2 lg:col-span-3' : ''
                }`}
              >
                <div className={isFeaturedSpan ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-center' : 'flex flex-1 flex-col'}>
                  <div className={isFeaturedSpan ? 'lg:col-span-7' : 'flex flex-1 flex-col'}>
                    <div className="flex items-center gap-2.5 text-xs font-semibold text-stone-500 tabular-nums">
                      {renderPillarIcon(pillar.iconKey)}
                      <span>{pillar.indexLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{pillar.subtitle}</span>
                    </div>

                    <h3 className="mt-3 text-xl font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                      <button
                        type="button"
                        onClick={() => onSelectPillar(pillar)}
                        className="text-left cursor-pointer focus:outline-none focus-visible:underline"
                      >
                        {pillar.title}
                      </button>
                    </h3>

                    <p className="mt-2.5 text-sm text-stone-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>

                  <div
                    className={
                      isFeaturedSpan
                        ? 'lg:col-span-5 lg:border-l lg:border-stone-200 lg:pl-7 space-y-4'
                        : 'mt-auto pt-5 border-t border-stone-100 space-y-4'
                    }
                  >
                    <p className="text-xs text-stone-500 leading-relaxed">
                      {pillar.referenceTopics.join(' · ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectPillar(pillar)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Explore Section</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
