import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DEMO_PROFESSIONAL_PROFILES } from '../data/demoTestData';
import { formatCategoryDisplayLabel } from '../utils/categoryLabel';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import {
  X,
  Sparkles,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Music2,
  Users,
  GraduationCap,
  Building2,
  User,
} from 'lucide-react';

type ProfileTypeFilter =
  | 'All'
  | 'Art School'
  | 'Art Student'
  | 'Music Band / Ensemble'
  | 'Collective / Troupe'
  | 'Organization'
  | 'Individual';

const PROFILE_TYPE_TABS: Array<{ id: ProfileTypeFilter; label: string }> = [
  { id: 'All', label: 'All Profiles' },
  { id: 'Art School', label: 'Art School' },
  { id: 'Art Student', label: 'Art Student' },
  { id: 'Music Band / Ensemble', label: 'Music Band / Ensemble' },
  { id: 'Collective / Troupe', label: 'Collective / Troupe' },
  { id: 'Organization', label: 'Organization' },
  { id: 'Individual', label: 'Individual Artist' },
];

const getProfileTypeBadgeMeta = (profileType?: string, userType?: string) => {
  if (userType === 'Art Student') {
    return {
      label: 'Art Student',
      className: 'bg-sky-50 text-sky-900 border-sky-200',
      Icon: GraduationCap,
    };
  }
  switch (profileType) {
    case 'Music Band / Ensemble':
      return {
        label: 'Music Band / Ensemble',
        className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        Icon: Music2,
      };
    case 'Collective / Troupe':
      return {
        label: 'Collective / Troupe',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        Icon: Users,
      };
    case 'Art School':
      return {
        label: 'Art School',
        className: 'bg-cyan-50 text-cyan-900 border-cyan-200',
        Icon: GraduationCap,
      };
    case 'Organization':
      return {
        label: 'Organization',
        className: 'bg-amber-50 text-amber-900 border-amber-200',
        Icon: Building2,
      };
    default:
      return {
        label: 'Individual Artist',
        className: 'bg-stone-100 text-stone-700 border-stone-200',
        Icon: User,
      };
  }
};

export const DemoProfilesModal: React.FC = () => {
  const { activeModal, setActiveModal, loadDemoTestData } = useApp();
  const [selectedProfileType, setSelectedProfileType] = useState<ProfileTypeFilter>('All');
  const [selectedDisciplineFilter, setSelectedDisciplineFilter] = useState<string>('All');

  if (activeModal !== 'demo-profiles') return null;

  const matchesFilter = (p: (typeof DEMO_PROFESSIONAL_PROFILES)[number], filter: ProfileTypeFilter) => {
    if (filter === 'All') return true;
    if (filter === 'Art Student') return p.userType === 'Art Student';
    if (filter === 'Individual') {
      return p.userType !== 'Art Student' && (p.profileType || 'Individual') === 'Individual';
    }
    return (p.profileType || 'Individual') === filter;
  };

  const byProfileType = DEMO_PROFESSIONAL_PROFILES.filter((p) =>
    matchesFilter(p, selectedProfileType)
  );

  const disciplinesList = [
    'All',
    ...Array.from(new Set(byProfileType.map((p) => p.primaryCategory))),
  ];

  const activeDiscipline = disciplinesList.includes(selectedDisciplineFilter)
    ? selectedDisciplineFilter
    : 'All';

  const filteredProfiles =
    activeDiscipline === 'All'
      ? byProfileType
      : byProfileType.filter((p) => p.primaryCategory === activeDiscipline);

  const countForType = (type: ProfileTypeFilter) =>
    DEMO_PROFESSIONAL_PROFILES.filter((p) => matchesFilter(p, type)).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-profiles-modal-title"
    >
      <div className="relative w-full max-w-5xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <Sparkles className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 id="demo-profiles-modal-title" className="text-lg font-bold">
                ArtistOcean Demo Profiles ({DEMO_PROFESSIONAL_PROFILES.length} Profiles · All Types &amp; Disciplines)
              </h2>
              <p className="text-xs text-stone-200">
                Switch instantly to any Music Band, Collective, Art School, Organization, or Individual Artist profile to test all pages &amp; Showcase content types.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Profile Type Filter Tabs */}
        <div className="px-6 py-3 border-b border-stone-200/80 bg-white flex items-center gap-2 overflow-x-auto shrink-0">
          {PROFILE_TYPE_TABS.map((tab) => {
            const active = selectedProfileType === tab.id;
            const count = countForType(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSelectedProfileType(tab.id);
                  setSelectedDisciplineFilter('All');
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B1E38] text-white shadow-2xs'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200/80'
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Discipline Filter Tabs */}
        {disciplinesList.length > 2 && (
          <div className="px-6 py-2.5 border-b border-stone-100 bg-[#FAF8F4] flex items-center gap-1.5 overflow-x-auto shrink-0">
            {disciplinesList.map((disc) => {
              const active = activeDiscipline === disc;
              return (
                <button
                  key={disc}
                  type="button"
                  onClick={() => setSelectedDisciplineFilter(disc)}
                  className={`shrink-0 px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0E7490] text-white shadow-2xs'
                      : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                  }`}
                >
                  {disc === 'All' ? `All Disciplines (${byProfileType.length})` : formatCategoryDisplayLabel(disc as any)}
                </button>
              );
            })}
          </div>
        )}

        {/* Content Grid */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1 bg-stone-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredProfiles.map((artist) => {
              const typeBadge = getProfileTypeBadgeMeta(artist.profileType, artist.userType);
              const TypeIcon = typeBadge.Icon;
              return (
                <div
                  key={artist.id}
                  className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs hover:shadow-md hover:border-[#0E7490] transition-all"
                >
                  <div className="flex items-start gap-3.5">
                    <img
                      src={resolveSafeImageUrl(artist.avatar)}
                      alt={artist.artistName || artist.name}
                      className="h-14 w-14 rounded-xl object-cover border-2 border-amber-300 shadow-2xs shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#0E7490] transition-colors">
                          {artist.artistName || artist.name}
                        </h3>
                        <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 text-[11px] font-bold border border-amber-200">
                          <ShieldCheck className="h-3 w-3 text-amber-600" />
                          <span>Prime</span>
                        </span>
                      </div>

                      <p className="text-xs font-semibold text-[#0E7490] truncate">
                        {artist.name !== artist.artistName ? `Managed by ${artist.name}` : artist.artStyle}
                      </p>

                      <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-stone-500">
                        <span
                          className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded border ${typeBadge.className}`}
                        >
                          <TypeIcon className="h-3 w-3 shrink-0" />
                          <span>{typeBadge.label}</span>
                        </span>
                        <span className="font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {formatCategoryDisplayLabel(artist.primaryCategory)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-stone-600 truncate">
                          <MapPin className="h-3 w-3 text-stone-400 shrink-0" />
                          <span>
                            {artist.cityVillage}, {artist.country}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                    {artist.bio}
                  </p>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <div className="text-[11px] text-stone-500 font-semibold">
                      {artist.stats.followersCount.toLocaleString()} Followers · {artist.stats.creationsCount} Creations
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        loadDemoTestData({ loginProfileId: artist.id });
                        setActiveModal(null);
                      }}
                      className="ao-btn-navy inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-transform active:scale-95 cursor-pointer"
                    >
                      <span>Test Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-100 bg-white flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <span>
            Click any card to log in as that Music Band, Collective, Art School, Organization, or Artist.
          </span>
          <button
            type="button"
            onClick={() => {
              loadDemoTestData({ loginProfileId: DEMO_PROFESSIONAL_PROFILES[0].id });
              setActiveModal(null);
            }}
            className="font-bold text-[#0E7490] hover:underline cursor-pointer"
          >
            Load All Demo Data &amp; Switch to Default Artist
          </button>
        </div>
      </div>
    </div>
  );
};
