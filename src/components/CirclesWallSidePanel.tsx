import React from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Compass,
  Globe2,
  MapPin,
  Filter,
  Check,
  Palette,
  FileText,
  Sparkles,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { CreativeCategory } from '../types';
import { RegionalCircle } from '../utils/circleUtils';
import { CreatorsNearYouWidget } from './CreatorsNearYouWidget';
import { getUserPersona } from '../utils/userPersona';

export interface CirclesWallSidePanelProps {
  isArtExplorer: boolean;
  currentUser: any;
  activeProfile: any;
  myCircles: RegionalCircle[];
  selectedCircleId: string;
  setSelectedCircleId: (id: string) => void;
  circlesContentType: 'all' | 'posts' | 'creations';
  setCirclesContentType: (type: 'all' | 'posts' | 'creations') => void;
  circlesLevelFilter: 'all' | 'country' | 'state' | 'district';
  setCirclesLevelFilter: (lvl: 'all' | 'country' | 'state' | 'district') => void;
  selectedDiscipline: string;
  setSelectedDiscipline: (disc: string) => void;
  hasActiveCircleFilters: boolean;
  resetCircleFilters: () => void;
  totalPostsCount: number;
  totalCreationsCount: number;
  getCircleItemCount: (circle: RegionalCircle) => { posts: number; creations: number; total: number };
  // Legacy / fallback props to maintain full interface compatibility
  artExplorerCircleMode?: 'all' | 'disciplines' | 'location' | 'combined';
  setArtExplorerCircleMode?: (mode: 'all' | 'disciplines' | 'location' | 'combined') => void;
  circleFilter?: string;
  setCircleFilter?: (val: any) => void;
  selectedState?: string;
  handleStateChange?: (state: string) => void;
  selectedDistrict?: string;
  setSelectedDistrict?: (district: string) => void;
  availableDistricts?: string[];
  selectedOnboardingDiscipline?: string | null;
  setSelectedOnboardingDiscipline?: (discipline: string | null) => void;
  showAllPreSeededDisciplines?: boolean;
  setShowAllPreSeededDisciplines?: (show: boolean | ((prev: boolean) => boolean)) => void;
  onboardingDisciplines?: CreativeCategory[];
  onboardingState?: string;
  onboardingDistrict?: string;
  creators: any[];
  recommendedCreators: any[];
  userLocality: string;
  userRegion: string;
  setActiveModal: (modal: any) => void;
  showToast: (msg: string) => void;
  navigateToProfile: (id: string) => void;
  openChatWithCreator: (id: string) => void;
  toggleFollow: (id: string) => void;
  isFollowing: (id: string) => boolean;
  setCurrentView: (view: any) => void;
}

export const CirclesWallSidePanel: React.FC<CirclesWallSidePanelProps> = ({
  isArtExplorer,
  currentUser,
  activeProfile,
  myCircles = [],
  selectedCircleId,
  setSelectedCircleId,
  circlesContentType,
  setCirclesContentType,
  circlesLevelFilter,
  setCirclesLevelFilter,
  selectedDiscipline,
  setSelectedDiscipline,
  hasActiveCircleFilters,
  resetCircleFilters,
  totalPostsCount,
  totalCreationsCount,
  getCircleItemCount,
  creators,
  recommendedCreators,
  userLocality,
  userRegion,
  setActiveModal,
  showToast,
  navigateToProfile,
  openChatWithCreator,
  toggleFollow,
  isFollowing,
  setCurrentView,
}) => {
  const persona = getUserPersona(
    activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : (currentUser ? 'Professional Artist' : null))
  );

  // Distinct disciplines from the user's assigned circles
  const circleDisciplines = Array.from(new Set(myCircles.map((c) => c.category))).filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Primary Filter Box */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-5 text-slate-800 transition-all">
        {/* Panel Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" style={{ color: persona.mainColor }} />
            <span className="font-display font-bold text-xs uppercase tracking-wider text-slate-800">
              Circles AO Wall Filters
            </span>
            {hasActiveCircleFilters && (
              <span
                className="px-1.5 py-0.2 rounded-full text-[10px] font-mono text-white font-bold"
                style={{ backgroundColor: persona.mainColor }}
              >
                Active
              </span>
            )}
          </div>
          {hasActiveCircleFilters && (
            <button
              type="button"
              onClick={resetCircleFilters}
              className="text-[11px] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              style={{ color: persona.mainColor }}
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Sync with My Profile > My Circles Banner */}
        <div
          className="p-3.5 rounded-xl border space-y-1.5"
          style={{
            backgroundColor: persona.badgeBg,
            borderColor: persona.badgeBorder,
          }}
        >
          <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: persona.mainColor }}>
            <Compass className="h-4 w-4" style={{ color: persona.mainColor }} />
            <span>Selective Pre-Seeded Circles</span>
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Content is strictly filtered from the <strong className="text-slate-900">{myCircles.length} assigned circles</strong> in your Profile (<strong>My Profile &gt; My Circles</strong>).
          </p>
          <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>Posts: <strong>{totalPostsCount}</strong></span>
            <span>Creations: <strong>{totalCreationsCount}</strong></span>
            <span>Total: <strong>{totalPostsCount + totalCreationsCount}</strong></span>
          </div>
        </div>

        {/* 1. Content Type Filter (Both Posts and Creations Filtered) */}
        <div className="space-y-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Layers className="h-3 w-3 text-cyan-600" />
            <span>Content Filter</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setCirclesContentType('all')}
              className={`px-2 py-2 rounded-xl text-center font-bold transition-all cursor-pointer border ${
                circlesContentType === 'all'
                  ? 'text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
              style={
                circlesContentType === 'all'
                  ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                  : undefined
              }
            >
              <div className="text-[11px]">All Content</div>
              <div className="text-[9px] opacity-80 font-mono">{totalPostsCount + totalCreationsCount}</div>
            </button>

            <button
              type="button"
              onClick={() => setCirclesContentType('posts')}
              className={`px-2 py-2 rounded-xl text-center font-bold transition-all cursor-pointer border ${
                circlesContentType === 'posts'
                  ? 'text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
              style={
                circlesContentType === 'posts'
                  ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                  : undefined
              }
            >
              <div className="text-[11px]">Posts</div>
              <div className="text-[9px] opacity-80 font-mono">{totalPostsCount}</div>
            </button>

            <button
              type="button"
              onClick={() => setCirclesContentType('creations')}
              className={`px-2 py-2 rounded-xl text-center font-bold transition-all cursor-pointer border ${
                circlesContentType === 'creations'
                  ? 'text-white shadow-xs'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
              style={
                circlesContentType === 'creations'
                  ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                  : undefined
              }
            >
              <div className="text-[11px]">Creations</div>
              <div className="text-[9px] opacity-80 font-mono">{totalCreationsCount}</div>
            </button>
          </div>
        </div>

        {/* 2. Assigned Circles Selector (From My Profile > My Circles) */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Globe2 className="h-3 w-3 text-cyan-600" />
              <span>Assigned Circles ({myCircles.length})</span>
            </label>
            {selectedCircleId !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCircleId('all')}
                className="text-[10px] font-semibold text-cyan-700 hover:underline cursor-pointer"
              >
                Show All
              </button>
            )}
          </div>

          {/* Master "All My Circles" Chip */}
          <button
            type="button"
            onClick={() => setSelectedCircleId('all')}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-left ${
              selectedCircleId === 'all'
                ? 'text-white shadow-xs'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
            }`}
            style={
              selectedCircleId === 'all'
                ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                : undefined
            }
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">⭕</span>
              <div>
                <div className="leading-tight">All My Circles ({myCircles.length})</div>
                <div className={`text-[10px] font-normal ${selectedCircleId === 'all' ? 'text-white/80' : 'text-slate-500'}`}>
                  Combined feed of all assigned circles
                </div>
              </div>
            </div>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                selectedCircleId === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {totalPostsCount + totalCreationsCount}
            </span>
          </button>

          {/* List of Individual Circles from My Profile */}
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-0.5 scrollbar-thin">
            {myCircles.map((circle) => {
              const isSelected = selectedCircleId === circle.id;
              const isCountry = circle.hierarchyLevel === 'country';
              const isState = circle.hierarchyLevel === 'state';
              const tierBadge = isCountry
                ? { label: 'Pan-India', bg: 'bg-amber-100 text-amber-800 border-amber-300' }
                : isState
                ? { label: 'State Guild', bg: 'bg-emerald-100 text-emerald-800 border-emerald-300' }
                : { label: 'District', bg: 'bg-sky-100 text-sky-800 border-sky-300' };

              const counts = getCircleItemCount ? getCircleItemCount(circle) : { posts: 0, creations: 0, total: 0 };

              return (
                <button
                  key={circle.id}
                  type="button"
                  onClick={() => setSelectedCircleId(circle.id)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl border text-left transition-all cursor-pointer group ${
                    isSelected
                      ? 'border-slate-800 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border ${
                          isSelected ? 'bg-white/20 text-white border-white/30' : tierBadge.bg
                        }`}
                      >
                        {tierBadge.label}
                      </span>
                      <span className={`text-[10px] font-medium truncate ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                        {circle.category}
                      </span>
                    </div>
                    <div className="font-bold text-xs truncate mt-0.5 group-hover:underline">
                      {circle.name}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full block ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {counts.total} items
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Hierarchy Level Filter */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-cyan-600" />
            <span>Hierarchy Scope</span>
          </label>
          <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
            {[
              { id: 'all' as const, label: 'All Levels' },
              { id: 'district' as const, label: '🏛️ District' },
              { id: 'state' as const, label: '📍 State Guild' },
              { id: 'country' as const, label: '🇮🇳 Pan-India' },
            ].map((lvl) => {
              const isSelected = circlesLevelFilter === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setCirclesLevelFilter(lvl.id)}
                  className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="text-xs font-bold">{lvl.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Discipline Filter (If Multi-Discipline) */}
        {circleDisciplines.length > 1 && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Palette className="h-3 w-3 text-cyan-600" />
              <span>Disciplines</span>
            </label>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setSelectedDiscipline('all')}
                className={`px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                  selectedDiscipline === 'all'
                    ? 'text-white shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
                style={
                  selectedDiscipline === 'all'
                    ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                    : undefined
                }
              >
                All ({circleDisciplines.length})
              </button>
              {circleDisciplines.map((cat) => {
                const isSelected = selectedDiscipline === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedDiscipline(cat)}
                    className={`px-2.5 py-1 rounded-lg border font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor }
                        : undefined
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* When logged out, render Creators Near You right in this side panel */}
      {!currentUser && (
        <CreatorsNearYouWidget
          creators={creators}
          recommendedCreators={recommendedCreators}
          currentUser={currentUser}
          userLocality={userLocality}
          userRegion={userRegion}
          activeProfile={activeProfile}
          setActiveModal={setActiveModal}
          showToast={showToast}
          navigateToProfile={navigateToProfile}
          openChatWithCreator={openChatWithCreator}
          toggleFollow={toggleFollow}
          isFollowing={isFollowing}
          setCurrentView={setCurrentView}
          compact={true}
        />
      )}
    </div>
  );
};
