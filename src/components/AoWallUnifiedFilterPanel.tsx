import React from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Users,
  MapPin,
  Palette,
  Layers,
  Bookmark,
  Flame,
  Sparkles,
  Calendar,
  Megaphone,
  Building2,
  Star,
  Theater,
  User,
  GraduationCap,
  Compass,
} from 'lucide-react';
import { RegionalCircle } from '../utils/circleUtils';
import { ALL_INDIAN_STATES } from '../data/indiaLocations';
import { getUserPersona } from '../utils/userPersona';

export type WallTab = 'global' | 'circles' | 'following' | 'school-wall';
export type GlobalFilterType =
  | 'all'
  | 'trending'
  | 'artists'
  | 'art-students'
  | 'art-explorers'
  | 'collectives'
  | 'institutions'
  | 'public-figures'
  | 'creations'
  | 'events'
  | 'announcements';

const DISCIPLINE_OPTIONS = [
  'Visual Art',
  'Music',
  'Dance',
  'Theatre',
  'Photography',
  'Writing',
  'Craft',
  'Film',
  'Design',
];

export interface AoWallUnifiedFilterPanelProps {
  currentUser: any;
  activeProfile: any;
  isArtExplorer: boolean;
  activeWall: WallTab;

  // 1. Discovery Filter (applies uniformly across walls)
  discoveryFilter: GlobalFilterType;
  setDiscoveryFilter: (filter: GlobalFilterType) => void;

  // 2. Discipline & Region Filters (applies uniformly across walls)
  selectedDiscipline: string;
  setSelectedDiscipline: (disc: string) => void;
  selectedState: string;
  handleStateChange: (state: string) => void;
  selectedDistrict: string;
  setSelectedDistrict: (district: string) => void;
  availableDistricts: string[];

  // 3. Contextual Circles Refinements
  myCircles: RegionalCircle[];
  selectedCircleId: string;
  setSelectedCircleId: (id: string) => void;
  circlesContentType: 'all' | 'posts' | 'creations';
  setCirclesContentType: (type: 'all' | 'posts' | 'creations') => void;
  circlesLevelFilter: 'all' | 'country' | 'state' | 'district';
  setCirclesLevelFilter: (lvl: 'all' | 'country' | 'state' | 'district') => void;
  circlesPostsCount: number;
  circlesCreationsCount: number;
  getCircleItemCount: (circle: RegionalCircle) => { posts: number; creations: number; total: number };

  // 4. Contextual Following Refinements
  followingSubFilter: 'all' | 'saved';
  setFollowingSubFilter: (val: 'all' | 'saved') => void;
  bookmarkedCount: number;

  // Reset
  activeFilterCount: number;
  resetAllFilters: () => void;
}

export const AoWallUnifiedFilterPanel: React.FC<AoWallUnifiedFilterPanelProps> = ({
  currentUser,
  activeProfile,
  isArtExplorer,
  activeWall,
  discoveryFilter,
  setDiscoveryFilter,
  selectedDiscipline,
  setSelectedDiscipline,
  selectedState,
  handleStateChange,
  selectedDistrict,
  setSelectedDistrict,
  availableDistricts,
  myCircles,
  selectedCircleId,
  setSelectedCircleId,
  circlesContentType,
  setCirclesContentType,
  circlesLevelFilter,
  setCirclesLevelFilter,
  circlesPostsCount,
  circlesCreationsCount,
  getCircleItemCount,
  followingSubFilter,
  setFollowingSubFilter,
  bookmarkedCount,
  activeFilterCount,
  resetAllFilters,
}) => {
  const persona = getUserPersona(
    activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : currentUser ? 'Professional Artist' : null)
  );
  const accentColor = currentUser ? persona.mainColor : '#0B556A';

  const discoveryOptions: Array<{
    id: GlobalFilterType;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'all', label: 'All Discovery', icon: <Sparkles className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'trending', label: 'Trending', icon: <Flame className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'artists', label: 'Professional Artists', icon: <User className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'art-students', label: 'Art Students', icon: <GraduationCap className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'art-explorers', label: 'Art Explorers', icon: <Compass className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'collectives', label: 'Collectives & Bands', icon: <Theater className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'institutions', label: 'Schools & Orgs', icon: <Building2 className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'public-figures', label: 'Public Figures', icon: <Star className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'creations', label: 'Featured Creations', icon: <Palette className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'events', label: 'Events', icon: <Calendar className="h-3.5 w-3.5 shrink-0" /> },
    { id: 'announcements', label: 'Announcements', icon: <Megaphone className="h-3.5 w-3.5 shrink-0" /> },
  ];

  return (
    <div className="ao-main-card-compact text-slate-800 transition-all">
      <div className="ao-card-ribbon" />
      <div className="p-4 sm:p-5 space-y-5">
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="h-4 w-4 text-[#0B556A] shrink-0" />
            <h2 className="font-display font-bold text-sm text-[#0B1E38] truncate">
              AO Wall Filters
            </h2>
            {activeFilterCount > 0 && (
              <span className="text-xs font-mono tabular-nums font-semibold text-[#0B556A] shrink-0">
                · {activeFilterCount} active
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset All</span>
            </button>
          )}
        </div>

        {/* 1. DISCOVERY FILTERS (Unified across all walls) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Discovery Filter</span>
            {discoveryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setDiscoveryFilter('all')}
                className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
              >
                All
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {discoveryOptions.map((item) => {
              const isSelected = discoveryFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDiscoveryFilter(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer min-w-0 ${
                    item.id === 'all' ? 'col-span-2 justify-center' : ''
                  } ${
                    isSelected
                      ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38] shadow-xs'
                      : 'bg-white hover:bg-[#FAF8F4] text-slate-700 border-stone-200/90 hover:border-stone-300'
                  }`}
                >
                  <span className={isSelected ? 'text-amber-300' : 'text-[#0B556A]'}>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. DISCIPLINE & LOCATION FILTERS (Unified across all walls) */}
        <div className="space-y-3 pt-3.5 border-t border-stone-200/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Discipline &amp; Region</span>
            {(selectedDiscipline !== 'all' || selectedState !== 'All States') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedDiscipline('all');
                  handleStateChange('All States');
                }}
                className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Discipline Select */}
          <div className="space-y-1">
            <label
              htmlFor="ao-wall-discipline-filter"
              className="text-[11px] font-medium text-slate-500 flex items-center gap-1.5"
            >
              <Palette className="h-3 w-3 text-[#0B556A]" />
              <span>Art Discipline</span>
            </label>
            <select
              id="ao-wall-discipline-filter"
              value={selectedDiscipline}
              onChange={(e) => setSelectedDiscipline(e.target.value)}
              className="w-full rounded-xl border border-stone-200/90 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-[#0B556A] focus:outline-none cursor-pointer"
            >
              <option value="all">All Disciplines</option>
              {DISCIPLINE_OPTIONS.map((disc) => (
                <option key={disc} value={disc}>
                  {disc}
                </option>
              ))}
            </select>
          </div>

          {/* State & District */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ao-wall-state-filter"
                className="text-[11px] font-medium text-slate-500 flex items-center gap-1"
              >
                <MapPin className="h-3 w-3 text-[#0B556A]" />
                <span>State</span>
              </label>
              <select
                id="ao-wall-state-filter"
                value={selectedState}
                onChange={(e) => handleStateChange(e.target.value)}
                className="w-full rounded-xl border border-stone-200/90 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-[#0B556A] focus:outline-none cursor-pointer"
              >
                <option value="All States">All States</option>
                {ALL_INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ao-wall-district-filter"
                className="text-[11px] font-medium text-slate-500 flex items-center gap-1"
              >
                <span>District</span>
              </label>
              <select
                id="ao-wall-district-filter"
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                disabled={selectedState === 'All States' || availableDistricts.length === 0}
                className="w-full rounded-xl border border-stone-200/90 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-[#0B556A] focus:outline-none disabled:bg-stone-100 disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
              >
                <option value="All Districts">All Districts</option>
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 4. CONTEXTUAL FOLLOWING REFINEMENTS (Inside the same unified panel) */}
        {activeWall === 'following' && currentUser && (
          <div className="space-y-2 pt-3.5 border-t border-stone-200/80">
            <span className="text-xs font-semibold text-slate-500">Following Stream</span>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-stone-200 bg-[#FAF8F4]">
              <button
                type="button"
                onClick={() => setFollowingSubFilter('all')}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  followingSubFilter === 'all'
                    ? 'bg-white text-[#0B1E38] shadow-2xs border border-stone-200/80'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
              >
                <Users className="h-3.5 w-3.5 shrink-0" />
                <span>All Followed</span>
              </button>
              <button
                type="button"
                onClick={() => setFollowingSubFilter('saved')}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  followingSubFilter === 'saved'
                    ? 'bg-white text-[#0B1E38] shadow-2xs border border-stone-200/80'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" />
                <span>Saved</span>
                {bookmarkedCount > 0 && (
                  <span className="font-mono tabular-nums text-[11px] text-[#A14B0C] font-bold">
                    ({bookmarkedCount})
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* 5. CONTEXTUAL CIRCLES REFINEMENTS (Inside the same unified panel) */}
        {activeWall === 'circles' && currentUser && (
          <div className="space-y-4 pt-3.5 border-t border-stone-200/80">
            {/* Content Format */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#0B556A]" />
                <span>Circles Content Format</span>
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'all' as const, label: 'All', count: circlesPostsCount + circlesCreationsCount },
                  { id: 'posts' as const, label: 'Posts', count: circlesPostsCount },
                  { id: 'creations' as const, label: 'Creations', count: circlesCreationsCount },
                ].map((opt) => {
                  const isSelected = circlesContentType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCirclesContentType(opt.id)}
                      className={`px-2 py-2 rounded-xl border text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'text-white onboarding-white-text shadow-xs'
                          : 'bg-[#FAF8F4] hover:bg-white text-slate-700 border-stone-200/90'
                      }`}
                      style={
                        isSelected
                          ? { backgroundColor: accentColor, borderColor: accentColor }
                          : undefined
                      }
                    >
                      <div className="text-xs font-bold whitespace-nowrap">{opt.label}</div>
                      <div
                        className={`text-[11px] font-mono tabular-nums ${
                          isSelected ? 'text-white/85' : 'text-slate-500'
                        }`}
                      >
                        {opt.count}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hierarchy Scope */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-slate-500">Circle Hierarchy</span>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'all' as const, label: 'All Levels' },
                  { id: 'district' as const, label: 'District' },
                  { id: 'state' as const, label: 'State Guild' },
                  { id: 'country' as const, label: 'Pan-India' },
                ].map((lvl) => {
                  const isSelected = circlesLevelFilter === lvl.id;
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => setCirclesLevelFilter(lvl.id)}
                      className={`px-2.5 py-2 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38] shadow-xs'
                          : 'bg-white hover:bg-[#FAF8F4] text-slate-700 border-stone-200/90'
                      }`}
                    >
                      {lvl.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assigned Circles from My Profile > My Circles */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  Assigned Circles ({myCircles.length})
                </span>
                {selectedCircleId !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCircleId('all')}
                    className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                  >
                    Show All
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCircleId('all')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer text-left ${
                  selectedCircleId === 'all'
                    ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38] shadow-xs'
                    : 'bg-[#FAF8F4] hover:bg-white text-slate-800 border-stone-200/90'
                }`}
              >
                <span className="truncate">All My Circles ({myCircles.length})</span>
                <span
                  className={`font-mono tabular-nums text-[11px] shrink-0 ${
                    selectedCircleId === 'all' ? 'text-white/85' : 'text-slate-500'
                  }`}
                >
                  {circlesPostsCount + circlesCreationsCount}
                </span>
              </button>

              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5 scrollbar-thin">
                {myCircles.map((circle) => {
                  const isSelected = selectedCircleId === circle.id;
                  const levelText =
                    circle.hierarchyLevel === 'country'
                      ? 'Pan-India'
                      : circle.hierarchyLevel === 'state'
                      ? 'State Guild'
                      : 'District';
                  const counts = getCircleItemCount(circle);

                  return (
                    <button
                      key={circle.id}
                      type="button"
                      onClick={() => setSelectedCircleId(circle.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#0B1E38] text-white onboarding-white-text border-[#0B1E38] shadow-xs'
                          : 'bg-white hover:bg-[#FAF8F4] text-slate-800 border-stone-200/90 hover:border-stone-300'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{circle.name}</div>
                        <div
                          className={`text-[11px] truncate ${
                            isSelected ? 'text-white/75' : 'text-slate-500'
                          }`}
                        >
                          {levelText} · {circle.category}
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-mono tabular-nums shrink-0 ${
                          isSelected ? 'text-white/90' : 'text-slate-500'
                        }`}
                      >
                        {counts.total}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
