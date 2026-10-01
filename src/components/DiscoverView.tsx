import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory, UserType } from '../types';
import { CreatorCard } from './CreatorCard';
import {
  Search,
  MapPin,
  Sparkles,
  UserPlus,
  UserCheck,
  CheckCircle,
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Compass,
  ArrowRight,
  MessageCircle,
  Laptop,
  Video,
  Utensils,
  Scissors,
  Layers,
  HelpCircle,
  Users,
} from 'lucide-react';

const CATEGORIES: { label: CreativeCategory | 'All'; icon?: any }[] = [
  { label: 'All' },
  { label: 'Music', icon: Music },
  { label: 'Visual Art', icon: Palette },
  { label: 'Photography', icon: Camera },
  { label: 'Writing', icon: PenTool },
  { label: 'Dance', icon: Activity },
  { label: 'Film', icon: Film },
  { label: 'Digital/IT', icon: Laptop },
  { label: 'Content Creator', icon: Video },
  { label: 'Makup Artist', icon: Sparkles },
  { label: 'Cheff', icon: Utensils },
  { label: 'Theatre', icon: Users },
  { label: 'Craft', icon: Scissors },
  { label: 'Design', icon: Layers },
  { label: 'Other', icon: HelpCircle },
];

export const DiscoverView: React.FC = () => {
  const { creators, creations, navigateToProfile, isFollowing, toggleFollow, openChatWithCreator, wallSearchQuery } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserType, setSelectedUserType] = useState<UserType | 'All'>('All');
  const [selectedCategory, setSelectedCategory] = useState<CreativeCategory | 'All'>('All');

  useEffect(() => {
    if (wallSearchQuery) {
      // Check if wallSearchQuery matches one of the categories
      const match = CATEGORIES.find(
        (c) => c.label.toLowerCase() === wallSearchQuery.toLowerCase()
      );
      if (match) {
        setSelectedCategory(match.label as any);
      }
    }
  }, [wallSearchQuery]);
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedLocality, setSelectedLocality] = useState<string>('All');

  // Extract unique locations
  const countries = ['All', ...Array.from(new Set(creators.map((c) => c.country)))];
  const regions = [
    'All',
    ...Array.from(
      new Set(
        creators
          .filter((c) => selectedCountry === 'All' || c.country === selectedCountry)
          .map((c) => c.region)
      )
    ),
  ];
  const localities = [
    'All',
    ...Array.from(
      new Set(
        creators
          .filter(
            (c) =>
              (selectedCountry === 'All' || c.country === selectedCountry) &&
              (selectedRegion === 'All' || c.region === selectedRegion)
          )
          .map((c) => c.locality)
      )
    ),
  ];

  // Filtered creators
  const filteredCreators = creators.filter((c) => {
    // Search query filter
    const matchesSearch =
      searchQuery.trim() === '' ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.artistName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.artStyle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.locality.toLowerCase().includes(searchQuery.toLowerCase());

    // Category filter
    const matchesCategory =
      selectedCategory === 'All' ||
      c.primaryCategory === selectedCategory ||
      c.categories.includes(selectedCategory);

    // Location hierarchy filter
    const matchesCountry = selectedCountry === 'All' || c.country === selectedCountry;
    const matchesRegion = selectedRegion === 'All' || c.region === selectedRegion;
    const matchesLocality = selectedLocality === 'All' || c.locality === selectedLocality;
    const matchesUserType = selectedUserType === 'All' || c.userType === selectedUserType;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesCountry &&
      matchesRegion &&
      matchesLocality &&
      matchesUserType
    );
  });

  return (
    <div
      className="min-h-screen text-neutral-100 py-10 transition-colors duration-300"
      style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Title & Search Bar */}
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            Discover Creators
          </h1>
          <p className="text-sm text-neutral-400 mt-1 max-w-xl">
            Explore artists by discipline, geographic circles, and unique artistic lineages.
          </p>

          <div className="mt-6 relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by artist name, style (e.g. Kannada Folk, Watercolor), or city..."
              className="w-full rounded-2xl border border-neutral-800 bg-neutral-900/90 pl-12 pr-4 py-3.5 text-sm text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none shadow-lg"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* User Type Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {[
              { type: 'All', label: 'All Users', count: creators.length },
              {
                type: 'Professional Artist',
                label: '🌟 Professional Artists',
                count: creators.filter((c) => c.userType === 'Professional Artist').length,
              },
              {
                type: 'Art Student',
                label: '🎓 Art Students',
                count: creators.filter((c) => c.userType === 'Art Student').length,
              },
              {
                type: 'Art Explorer',
                label: '🧭 Art Explorers',
                count: creators.filter((c) => c.userType === 'Art Explorer').length,
              },
            ].map((tab) => (
              <button
                key={tab.type}
                onClick={() => setSelectedUserType(tab.type as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  selectedUserType === tab.type
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-sm'
                    : 'border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
              >
                <span>{tab.label}</span>
                <span className="ml-1.5 font-mono text-[10px] opacity-70">({tab.count})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Explore by Creative Category
          </p>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  onClick={() => setSelectedCategory(cat.label)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap flex items-center gap-2 border ${
                    isActive
                      ? 'border-cyan-500 bg-cyan-500 text-black shadow-md shadow-cyan-500/10'
                      : 'border-neutral-800 bg-neutral-900/70 text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900'
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Location Hierarchy Explorer */}
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-cyan-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                Explore by Location Hierarchy
              </span>
            </div>
            {(selectedCountry !== 'All' || selectedRegion !== 'All' || selectedLocality !== 'All') && (
              <button
                onClick={() => {
                  setSelectedCountry('All');
                  setSelectedRegion('All');
                  setSelectedLocality('All');
                }}
                className="text-xs text-cyan-400 hover:underline"
              >
                Reset Location
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Country</label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setSelectedRegion('All');
                  setSelectedLocality('All');
                }}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">State / Region</label>
              <select
                value={selectedRegion}
                onChange={(e) => {
                  setSelectedRegion(e.target.value);
                  setSelectedLocality('All');
                }}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">City / Locality</label>
              <select
                value={selectedLocality}
                onChange={(e) => setSelectedLocality(e.target.value)}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              >
                {localities.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-bold text-white">
              Featured & Matched Creators ({filteredCreators.length})
            </h2>
          </div>

          {filteredCreators.length === 0 ? (
            <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-12 text-center">
              <Compass className="mx-auto h-10 w-10 text-neutral-600 mb-3" />
              <h3 className="font-display font-bold text-white text-base">
                No creators matched your search criteria
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Try widening your category filter or resetting the location dropdowns.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCreators.map((creator) => (
                <CreatorCard key={creator.id} creator={creator} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
