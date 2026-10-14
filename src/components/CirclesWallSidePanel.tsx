import React from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Compass,
  Globe2,
  MapPin,
  Filter,
  Check,
} from 'lucide-react';
import { CreativeCategory } from '../types';
import { ALL_INDIAN_STATES } from '../data/indiaLocations';
import { CreatorsNearYouWidget } from './CreatorsNearYouWidget';
import { getUserPersona } from '../utils/userPersona';

interface CirclesWallSidePanelProps {
  isArtExplorer: boolean;
  currentUser: any;
  hasActiveCircleFilters: boolean;
  resetCircleFilters: () => void;
  artExplorerCircleMode: 'all' | 'disciplines' | 'location' | 'combined';
  setArtExplorerCircleMode: (mode: 'all' | 'disciplines' | 'location' | 'combined') => void;
  circleFilter: string;
  setCircleFilter: (val: any) => void;
  selectedState: string;
  handleStateChange: (state: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  availableDistricts: string[];
  selectedOnboardingDiscipline: string | null;
  setSelectedOnboardingDiscipline: (discipline: string | null) => void;
  showAllPreSeededDisciplines: boolean;
  setShowAllPreSeededDisciplines: (show: boolean | ((prev: boolean) => boolean)) => void;
  onboardingDisciplines: CreativeCategory[];
  onboardingState: string;
  onboardingDistrict: string;
  // For creators near you widget
  creators: any[];
  recommendedCreators: any[];
  userLocality: string;
  userRegion: string;
  activeProfile: any;
  setActiveModal: (modal: any) => void;
  showToast: (msg: string) => void;
  navigateToProfile: (id: string) => void;
  openChatWithCreator: (id: string) => void;
  toggleFollow: (id: string) => void;
  isFollowing: (id: string) => boolean;
  setCurrentView: (view: any) => void;
}

const ALL_CREATIVE_DISCIPLINES: string[] = [
  'Visual Art',
  'Music',
  'Photography',
  'Painting',
  'Dance',
  'Theatre',
  'Literature',
  'Cinema',
  'Folk Arts',
  'Digital Art',
  'Craft & Design',
];

export const CirclesWallSidePanel: React.FC<CirclesWallSidePanelProps> = ({
  isArtExplorer,
  currentUser,
  hasActiveCircleFilters,
  resetCircleFilters,
  artExplorerCircleMode,
  setArtExplorerCircleMode,
  circleFilter,
  setCircleFilter,
  selectedState,
  handleStateChange,
  selectedDistrict,
  setSelectedDistrict,
  availableDistricts,
  selectedOnboardingDiscipline,
  setSelectedOnboardingDiscipline,
  showAllPreSeededDisciplines,
  setShowAllPreSeededDisciplines,
  onboardingDisciplines,
  onboardingState,
  onboardingDistrict,
  creators,
  recommendedCreators,
  userLocality,
  userRegion,
  activeProfile,
  setActiveModal,
  showToast,
  navigateToProfile,
  openChatWithCreator,
  toggleFollow,
  isFollowing,
  setCurrentView,
}) => {
  const persona = getUserPersona(activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : (currentUser ? 'Professional Artist' : null)));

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

        {/* Art Explorer Mode Banner */}
        {isArtExplorer && (
          <div
            className="p-3 rounded-xl border space-y-1"
            style={{
              backgroundColor: persona.badgeBg,
              borderColor: persona.badgeBorder,
            }}
          >
            <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: persona.mainColor }}>
              <Compass className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
              <span>Art Explorer Pre-Seeded Circles</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Default feed shows pre-seeded community circles only. Refine with your onboarding disciplines & regional location below.
            </p>
          </div>
        )}

        {/* Scope Selector: For Art Explorer */}
        {isArtExplorer ? (
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Quick Scope Filter</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setArtExplorerCircleMode('all');
                  setCircleFilter('All Circles');
                  handleStateChange('All States');
                  setSelectedDistrict('All Districts');
                  setSelectedOnboardingDiscipline(null);
                }}
                className="p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer"
                style={
                  artExplorerCircleMode === 'all' &&
                  circleFilter === 'All Circles' &&
                  selectedState === 'All States' &&
                  selectedDistrict === 'All Districts' &&
                  !selectedOnboardingDiscipline
                    ? { backgroundColor: persona.mainColor, color: '#ffffff', borderColor: persona.mainColor }
                    : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                }
              >
                <div className="flex items-center gap-1.5">
                  <Globe2 className="h-3 w-3" />
                  <span>All Circles</span>
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">Pre-seeded feed</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setArtExplorerCircleMode('disciplines');
                  setSelectedOnboardingDiscipline(null);
                  setCircleFilter('All Circles');
                  handleStateChange('All States');
                  setSelectedDistrict('All Districts');
                }}
                className="p-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer"
                style={
                  artExplorerCircleMode === 'disciplines' && !selectedOnboardingDiscipline
                    ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor, color: '#ffffff', boxShadow: `0 2px 6px ${persona.glow}` }
                    : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                }
              >
                <div className="flex items-center gap-1.5">
                  <Filter className="h-3 w-3" />
                  <span>Disciplines</span>
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">Onboarding picks</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setArtExplorerCircleMode('location');
                  handleStateChange(onboardingState);
                  setSelectedDistrict(onboardingDistrict);
                  setSelectedOnboardingDiscipline(null);
                  setCircleFilter('All Circles');
                }}
                className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all ${
                  artExplorerCircleMode === 'location'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3 w-3" />
                  <span>My Location</span>
                </div>
                <div className="text-[10px] opacity-80 mt-0.5 truncate">{onboardingDistrict}</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setArtExplorerCircleMode('combined');
                  handleStateChange(onboardingState);
                  setSelectedDistrict(onboardingDistrict);
                  setSelectedOnboardingDiscipline(null);
                  setCircleFilter('All Circles');
                }}
                className={`p-2 rounded-xl border text-left text-xs font-semibold transition-all ${
                  artExplorerCircleMode === 'combined'
                    ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Compass className="h-3 w-3" />
                  <span>Combined</span>
                </div>
                <div className="text-[10px] opacity-80 mt-0.5">Discipline + Loc</div>
              </button>
            </div>
          </div>
        ) : null}

        {/* Discipline Filter Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Filter className="h-3 w-3 text-cyan-600" />
              <span>Discipline Filter</span>
            </label>
            {isArtExplorer && (
              <button
                type="button"
                onClick={() => setShowAllPreSeededDisciplines((prev) => !prev)}
                className="text-[11px] font-semibold text-cyan-700 hover:underline"
              >
                {showAllPreSeededDisciplines ? 'Show Onboarding' : 'Browse All'}
              </button>
            )}
          </div>

          {/* Quick Chips for Onboarding Disciplines */}
          {isArtExplorer && !showAllPreSeededDisciplines ? (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedOnboardingDiscipline(null);
                  setArtExplorerCircleMode('disciplines');
                  setCircleFilter('All Circles');
                }}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
                style={
                  selectedOnboardingDiscipline === null && (artExplorerCircleMode === 'disciplines' || artExplorerCircleMode === 'all')
                    ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor, color: '#ffffff', boxShadow: `0 2px 6px ${persona.glow}` }
                    : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                }
              >
                All Onboarding
              </button>
              {onboardingDisciplines.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setSelectedOnboardingDiscipline(d);
                    setArtExplorerCircleMode('disciplines');
                    setCircleFilter('All Circles');
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
                  style={
                    selectedOnboardingDiscipline === d
                      ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor, color: '#ffffff', boxShadow: `0 2px 6px ${persona.glow}` }
                      : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                  }
                >
                  {d}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCircleFilter('All Circles');
                  setSelectedOnboardingDiscipline(null);
                }}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
                style={
                  circleFilter === 'All Circles' && !selectedOnboardingDiscipline
                    ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor, color: '#ffffff', boxShadow: `0 2px 6px ${persona.glow}` }
                    : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                }
              >
                All Circles
              </button>
              {ALL_CREATIVE_DISCIPLINES.map((disc) => (
                <button
                  key={disc}
                  type="button"
                  onClick={() => {
                    setCircleFilter(disc);
                    if (isArtExplorer) {
                      setSelectedOnboardingDiscipline(disc);
                    }
                  }}
                  className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
                  style={
                    circleFilter === disc || selectedOnboardingDiscipline === disc
                      ? { backgroundColor: persona.mainColor, borderColor: persona.mainColor, color: '#ffffff', boxShadow: `0 2px 6px ${persona.glow}` }
                      : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#334155' }
                  }
                >
                  {disc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Location Filter Section */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-cyan-600" />
            <span>Regional Location</span>
          </label>

          {/* Quick Location Chips */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                handleStateChange('All States');
                setSelectedDistrict('All Districts');
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                selectedState === 'All States' && selectedDistrict === 'All Districts'
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
              }`}
            >
              All India
            </button>
            <button
              type="button"
              onClick={() => {
                handleStateChange(onboardingState);
                setSelectedDistrict('All Districts');
              }}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
              style={
                selectedState === onboardingState && selectedDistrict === 'All Districts'
                  ? {
                      backgroundColor: persona.mainColor,
                      borderColor: persona.mainColor,
                      color: '#ffffff',
                      boxShadow: `0 2px 6px ${persona.glow}`,
                    }
                  : {
                      backgroundColor: '#f8fafc',
                      borderColor: '#e2e8f0',
                      color: '#334155',
                    }
              }
            >
              {onboardingState}
            </button>
            <button
              type="button"
              onClick={() => {
                handleStateChange(onboardingState);
                setSelectedDistrict(onboardingDistrict);
              }}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer"
              style={
                selectedDistrict === onboardingDistrict && selectedState === onboardingState
                  ? {
                      backgroundColor: persona.mainColor,
                      borderColor: persona.mainColor,
                      color: '#ffffff',
                      boxShadow: `0 2px 6px ${persona.glow}`,
                    }
                  : {
                      backgroundColor: '#f8fafc',
                      borderColor: '#e2e8f0',
                      color: '#334155',
                    }
              }
            >
              📍 {onboardingDistrict}
            </button>
          </div>

          {/* Dropdown Selects for State & District */}
          <div className="space-y-2 pt-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">State:</span>
              <select
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs cursor-pointer"
              >
                <option value="All States">All States (All India)</option>
                {ALL_INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">District:</span>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                disabled={selectedState === 'All States'}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs cursor-pointer"
              >
                <option value="All Districts">
                  {selectedState === 'All States'
                    ? 'Select a State first...'
                    : `All Districts in ${selectedState}`}
                </option>
                {availableDistricts.map((dst) => (
                  <option key={dst} value={dst}>
                    {dst}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* When logged out, render Creators Near You right in this side panel! */}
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
