import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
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
} from 'lucide-react';

const CATEGORIES: { label: CreativeCategory | 'All'; icon?: any }[] = [
  { label: 'All' },
  { label: 'Music', icon: Music },
  { label: 'Visual Art', icon: Palette },
  { label: 'Photography', icon: Camera },
  { label: 'Writing', icon: PenTool },
  { label: 'Dance', icon: Activity },
  { label: 'Film', icon: Film },
];

export const DiscoverView: React.FC = () => {
  const { creators, creations, navigateToProfile, isFollowing, toggleFollow } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CreativeCategory | 'All'>('All');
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

    return matchesSearch && matchesCategory && matchesCountry && matchesRegion && matchesLocality;
  });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 py-10">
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
              {filteredCreators.map((creator) => {
                const following = isFollowing(creator.id);
                return (
                  <div
                    key={creator.id}
                    className="group rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 flex flex-col justify-between hover:border-neutral-700 hover:bg-neutral-850 transition-all hover:shadow-xl"
                  >
                    <div>
                      {/* Top Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div
                          onClick={() => navigateToProfile(creator.id)}
                          className="flex items-center gap-3 cursor-pointer min-w-0"
                        >
                          <img
                            src={creator.avatar}
                            alt={creator.name}
                            className="h-14 w-14 rounded-xl object-cover border border-neutral-700"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-display font-bold text-white text-base truncate group-hover:text-cyan-400 transition-colors">
                                {creator.artistName}
                              </h3>
                              {creator.verificationStatus === 'verified' && (
                                <span className="text-cyan-400 text-xs" title="Verified Artist">
                                  🔵
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-neutral-400 truncate mt-0.5">
                              {creator.primaryCategory}
                            </p>
                            <p className="text-[11px] text-neutral-500 mt-0.5">
                              📍 {creator.locality}, {creator.region}
                            </p>
                          </div>
                        </div>

                        {creator.tier === 'prime' && (
                          <span className="rounded-full bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                            PRIME
                          </span>
                        )}
                      </div>

                      {/* Bio */}
                      <p className="mt-4 text-xs text-neutral-300 line-clamp-3 leading-relaxed">
                        {creator.bio}
                      </p>

                      {/* Style label */}
                      <div className="mt-3 text-[11px] text-neutral-400 font-mono">
                        {creator.artStyle}
                      </div>
                    </div>

                    {/* Footer Stats & Actions */}
                    <div className="mt-5 pt-4 border-t border-neutral-800 flex items-center justify-between">
                      <div className="text-xs text-neutral-400">
                        <span className="font-semibold text-white font-mono tabular-nums">
                          {creator.stats.followersCount}
                        </span>{' '}
                        followers
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleFollow(creator.id)}
                          className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            following
                              ? 'bg-neutral-800 text-neutral-300'
                              : 'bg-cyan-500 text-black hover:bg-cyan-400'
                          }`}
                        >
                          {following ? 'Following' : '+ Follow'}
                        </button>

                        <button
                          onClick={() => navigateToProfile(creator.id)}
                          className="rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white"
                        >
                          Profile →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
