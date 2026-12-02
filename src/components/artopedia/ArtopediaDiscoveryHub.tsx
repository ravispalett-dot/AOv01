import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Compass,
  Globe2,
  Layers,
  Palette,
  Wrench,
} from 'lucide-react';
import {
  ARTOPEDIA_VOLUMES_CONFIG,
  SearchContentType,
  getArtopediaSearchIndex,
  getCountryDirectoryStats,
  getGlobalTaxonomyStats,
} from '../../data/artopediaData';

interface ArtopediaDiscoveryHubProps {
  compact?: boolean;
  onBrowseByDiscipline: () => void;
  onBrowseByCountry: () => void;
  onBrowseByCategory: (category: SearchContentType) => void;
}

export const ArtopediaDiscoveryHub: React.FC<ArtopediaDiscoveryHubProps> = ({
  compact = false,
  onBrowseByDiscipline,
  onBrowseByCountry,
  onBrowseByCategory,
}) => {
  const counts = useMemo(() => {
    const index = getArtopediaSearchIndex();
    const countryStats = getCountryDirectoryStats();
    const taxStats = getGlobalTaxonomyStats();
    const countByType = (type: SearchContentType) =>
      index.records.filter((r) => r.contentType === type).length;

    return {
      volumes: ARTOPEDIA_VOLUMES_CONFIG.length,
      disciplines: taxStats.totalMajorDisciplines,
      countries: countryStats.totalStates,
      artForms: countByType('art-forms'),
      techniques: countByType('techniques-methodologies'),
      historicalPeriods: countByType('historical-periods'),
      stylesMovements: countByType('styles-movements'),
    };
  }, []);

  const pathways = [
    {
      id: 'browse-discipline',
      index: '01',
      title: 'Browse by Art Discipline',
      subtitle: `${counts.volumes} Volumes · ${counts.disciplines} Major Disciplines`,
      description:
        'Explore all fifteen encyclopedia volumes and navigate their hierarchical discipline and sub-discipline architecture.',
      icon: Layers,
      actionLabel: 'Explore Disciplines',
      onClick: onBrowseByDiscipline,
    },
    {
      id: 'browse-country',
      index: '02',
      title: 'Browse by Country',
      subtitle: `${counts.countries} Sovereign States · 5 UN Regions`,
      description:
        'Navigate the global country directory spanning all 195 sovereign states, UN subregions, and separate geographic entities.',
      icon: Globe2,
      actionLabel: 'Open Country Directory',
      onClick: onBrowseByCountry,
    },
    {
      id: 'browse-art-form',
      index: '03',
      title: 'Browse by Art Form',
      subtitle: `${counts.artForms} Indexed Art Form Records`,
      description:
        'Discover individual art forms and specialised creative practices across visual, musical, performing, craft, and media traditions.',
      icon: Palette,
      actionLabel: 'Explore Art Forms',
      onClick: () => onBrowseByCategory('art-forms'),
    },
    {
      id: 'browse-technique',
      index: '04',
      title: 'Browse by Technique',
      subtitle: `${counts.techniques} Indexed Techniques & Methodologies`,
      description:
        'Find documented studio techniques, craft methodologies, and technical frameworks linked across disciplines.',
      icon: Wrench,
      actionLabel: 'Explore Techniques',
      onClick: () => onBrowseByCategory('techniques-methodologies'),
    },
    {
      id: 'browse-historical-period',
      index: '05',
      title: 'Browse by Historical Period',
      subtitle: `${counts.historicalPeriods} Historical Pathway Indexed`,
      description:
        'Trace artistic developments across eras, comparative chronologies, and historical aesthetic transformations.',
      icon: Clock,
      actionLabel: 'Explore Art History',
      onClick: () => onBrowseByCategory('historical-periods'),
    },
    {
      id: 'browse-style-movement',
      index: '06',
      title: 'Browse by Style & Movement',
      subtitle: `${counts.stylesMovements} Indexed Styles & Traditions`,
      description:
        'Explore codified regional styles, classical lineages, folk traditions, and art historical movements.',
      icon: Compass,
      actionLabel: 'Explore Styles & Movements',
      onClick: () => onBrowseByCategory('styles-movements'),
    },
  ];

  return (
    <section
      id="artopedia-discovery"
      aria-labelledby="artopedia-discovery-heading"
      className={compact ? 'w-full' : 'w-full bg-white border-b border-stone-200/90 py-14 sm:py-18 scroll-mt-20'}
    >
      <div className={compact ? '' : 'mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10'}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0E7490]">
              <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Advanced Knowledge Discovery</span>
            </div>
            <h2
              id="artopedia-discovery-heading"
              className="mt-2 fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] tracking-tight"
            >
              Six Pathways Into Artopedia
            </h2>
            <p className="mt-2 text-sm text-stone-600 leading-relaxed">
              Enter the global encyclopedia by discipline, country, art form, studio technique, historical period, or artistic style and movement.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pathways.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.id}
                className="group flex flex-col bg-[#FAF9F6] border border-stone-200/90 hover:border-[#0B1E38]/40 hover:bg-white transition-colors p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono font-bold text-[#0E7490]">
                    DISCOVERY {item.index}
                  </span>
                  <Icon
                    className="h-4 w-4 text-stone-400 group-hover:text-[#0E7490] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-2.5 text-lg font-bold text-[#0B1E38] group-hover:text-[#0E7490] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#9A5B32] tabular-nums">
                  {item.subtitle}
                </p>
                <p className="mt-2.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                  {item.description}
                </p>
                <div className="mt-auto pt-4 border-t border-stone-200/70">
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B1E38] hover:text-[#0E7490] transition-colors cursor-pointer"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
