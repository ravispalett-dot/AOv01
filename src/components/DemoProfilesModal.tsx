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
} from 'lucide-react';

export const DemoProfilesModal: React.FC = () => {
  const { activeModal, setActiveModal, loadDemoTestData } = useApp();
  const [selectedDisciplineFilter, setSelectedDisciplineFilter] = useState<string>('All');

  if (activeModal !== 'demo-profiles') return null;

  const filteredProfiles = selectedDisciplineFilter === 'All'
    ? DEMO_PROFESSIONAL_PROFILES
    : DEMO_PROFESSIONAL_PROFILES.filter(p => p.primaryCategory === selectedDisciplineFilter);

  const disciplinesList = [
    'All',
    ...Array.from(new Set(DEMO_PROFESSIONAL_PROFILES.map(p => p.primaryCategory)))
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-profiles-modal-title"
    >
      <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-stone-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <Sparkles className="h-5 w-5 text-amber-300" />
            </div>
            <div>
              <h2 id="demo-profiles-modal-title" className="text-lg font-bold">
                Professional Artist Demo Profiles (All 14 Disciplines)
              </h2>
              <p className="text-xs text-stone-200">
                Instantly switch to any professional artist demo profile to test public pages, showcase, and features.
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

        {/* Discipline Filter Tabs */}
        <div className="px-6 py-3 border-b border-stone-100 bg-[#FAF8F4] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {disciplinesList.map(disc => {
            const active = selectedDisciplineFilter === disc;
            return (
              <button
                key={disc}
                type="button"
                onClick={() => setSelectedDisciplineFilter(disc)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0B556A] text-white shadow-2xs'
                    : 'bg-white text-stone-700 border border-stone-200 hover:bg-stone-100'
                }`}
              >
                {disc === 'All' ? 'All Disciplines (14)' : formatCategoryDisplayLabel(disc as any)}
              </button>
            );
          })}
        </div>

        {/* Content Grid */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1 bg-stone-50/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredProfiles.map(artist => (
              <div
                key={artist.id}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs hover:shadow-md hover:border-[#0E7490] transition-all"
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={resolveSafeImageUrl(artist.avatar)}
                    alt={artist.name}
                    className="h-14 w-14 rounded-xl object-cover border-2 border-amber-300 shadow-2xs shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#0E7490] transition-colors">
                        {artist.name}
                      </h3>
                      <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 text-[11px] font-bold border border-amber-200">
                        <ShieldCheck className="h-3 w-3 text-amber-600" />
                        <span>Prime</span>
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-[#0E7490] truncate">
                      {artist.artistName}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap text-[11px] text-stone-500">
                      <span className="font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {formatCategoryDisplayLabel(artist.primaryCategory)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-stone-600 truncate">
                        <MapPin className="h-3 w-3 text-stone-400 shrink-0" />
                        <span>{artist.cityVillage}, {artist.country}</span>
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
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-100 bg-white flex items-center justify-between text-xs text-stone-500">
          <span>Click any artist card to instantly log in as that professional creator.</span>
          <button
            type="button"
            onClick={() => {
              loadDemoTestData({ loginProfileId: DEMO_PROFESSIONAL_PROFILES[0].id });
              setActiveModal(null);
            }}
            className="font-bold text-[#0E7490] hover:underline cursor-pointer"
          >
            Load All &amp; Switch to First Artist
          </button>
        </div>
      </div>
    </div>
  );
};
