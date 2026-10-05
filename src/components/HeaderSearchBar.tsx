import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import {
  Search,
  X,
  User,
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Sparkles,
  ArrowRight,
  CheckCircle,
  FileText,
  MapPin,
  CornerDownLeft,
} from 'lucide-react';

const DISCIPLINES: { label: CreativeCategory; icon: any; count: string; keywords: string[] }[] = [
  { label: 'Music', icon: Music, count: '14.2k', keywords: ['music', 'composer', 'song', 'audio', 'sound', 'melody', 'rhythm', 'acoustic'] },
  { label: 'Visual Art', icon: Palette, count: '9.8k', keywords: ['visual art', 'art', 'paint', 'sculpture', 'canvas', 'illustration', 'sketch'] },
  { label: 'Photography', icon: Camera, count: '6.4k', keywords: ['photo', 'photography', 'camera', 'portrait', 'street', 'landscape'] },
  { label: 'Writing', icon: PenTool, count: '5.1k', keywords: ['writing', 'writer', 'poetry', 'poem', 'novel', 'prose', 'essay', 'author'] },
  { label: 'Dance', icon: Activity, count: '3.7k', keywords: ['dance', 'dancer', 'choreography', 'kathak', 'bharatanatyam', 'movement'] },
  { label: 'Film', icon: Film, count: '4.9k', keywords: ['film', 'cinema', 'director', 'video', 'cinematography', 'movie', 'short'] },
];

export const HeaderSearchBar: React.FC = () => {
  const {
    creators,
    posts,
    creations,
    wallSearchQuery,
    setWallSearchQuery,
    setCurrentView,
    navigateToProfile,
    currentUser,
    currentView,
    activeProfile,
    selectedCreatorId,
    t,
  } = useApp();

  const isArtExplorerProfile =
    currentView === 'profile' &&
    ((activeProfile?.userType === 'Art Explorer') ||
      creators.find((c) => c.id === selectedCreatorId)?.userType === 'Art Explorer' ||
      selectedCreatorId === 'creator-ashwini' ||
      (!selectedCreatorId && activeProfile?.id === 'creator-ashwini'));

  const isArtExplorerUser =
    activeProfile?.userType === 'Art Explorer' ||
    currentUser?.profileId === 'creator-ashwini';

  const isLoggedOut = !currentUser || isArtExplorerProfile || isArtExplorerUser;
  const [inputValue, setInputValue] = useState(wallSearchQuery);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync internal state when external wallSearchQuery changes
  useEffect(() => {
    setInputValue(wallSearchQuery);
  }, [wallSearchQuery]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut listener (Cmd+K or Ctrl+K or /)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const cleanQuery = inputValue.trim().toLowerCase();

  // Matched Artists
  const matchedArtists = cleanQuery
    ? creators.filter((c) => {
        return (
          c.name.toLowerCase().includes(cleanQuery) ||
          c.artistName.toLowerCase().includes(cleanQuery) ||
          c.bio.toLowerCase().includes(cleanQuery) ||
          c.primaryCategory.toLowerCase().includes(cleanQuery) ||
          c.categories.some((cat) => cat.toLowerCase().includes(cleanQuery)) ||
          c.locality.toLowerCase().includes(cleanQuery) ||
          c.region.toLowerCase().includes(cleanQuery) ||
          c.artStyle.toLowerCase().includes(cleanQuery)
        );
      }).slice(0, 4)
    : [];

  // Matched Disciplines
  const matchedDisciplines = cleanQuery
    ? DISCIPLINES.filter((d) => {
        return (
          d.label.toLowerCase().includes(cleanQuery) ||
          d.keywords.some((k) => k.includes(cleanQuery))
        );
      })
    : [];

  // Matched Posts on AO Wall
  const matchedPosts = cleanQuery
    ? posts.filter((p) => {
        const creator = creators.find((c) => c.id === p.creatorId);
        const linkedCreation = creations.find((cr) => cr.id === p.creationId);
        const inText = p.text.toLowerCase().includes(cleanQuery);
        const inCreator = creator && (
          creator.name.toLowerCase().includes(cleanQuery) ||
          creator.artistName.toLowerCase().includes(cleanQuery) ||
          creator.primaryCategory.toLowerCase().includes(cleanQuery)
        );
        const inCreation = linkedCreation && (
          linkedCreation.title.toLowerCase().includes(cleanQuery) ||
          linkedCreation.description.toLowerCase().includes(cleanQuery) ||
          linkedCreation.category.toLowerCase().includes(cleanQuery)
        );
        return inText || inCreator || inCreation;
      }).slice(0, 3)
    : [];

  const handleSelectArtist = (artistId: string) => {
    navigateToProfile(artistId);
    setIsOpen(false);
  };

  const handleSelectDiscipline = (discipline: CreativeCategory) => {
    setWallSearchQuery(discipline);
    setCurrentView('home');
    setIsOpen(false);
  };

  const handleSearchWall = (queryToSearch: string) => {
    setWallSearchQuery(queryToSearch);
    setCurrentView('home');
    setIsOpen(false);
  };

  const handleKeyDownInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearchWall(inputValue);
      inputRef.current?.blur();
    }
  };

  const handleClear = () => {
    setInputValue('');
    setWallSearchQuery('');
    inputRef.current?.focus();
  };

  const hasResults =
    cleanQuery.length > 0 &&
    (matchedArtists.length > 0 || matchedDisciplines.length > 0 || matchedPosts.length > 0);

  return (
    <div ref={containerRef} className="relative w-full max-w-xs sm:max-w-sm lg:max-w-md">
      {/* Search Input Box */}
      <div
        className={`group flex items-center gap-2 rounded-xl border px-3 py-1.5 transition-all duration-200 ${
          isLoggedOut
            ? isOpen
              ? 'border-cyan-500 bg-white ring-2 ring-cyan-500/20 shadow-md'
              : 'border-slate-200 bg-slate-100/90 hover:border-slate-300 hover:bg-white text-slate-900'
            : isOpen
            ? 'border-cyan-500/70 bg-neutral-900 ring-2 ring-cyan-500/20 shadow-lg shadow-cyan-950/30'
            : 'border-neutral-800 bg-neutral-900/80 hover:border-neutral-700 hover:bg-neutral-900 text-neutral-100'
        }`}
      >
        <Search
          className={`h-4 w-4 shrink-0 transition-colors ${
            isOpen
              ? 'text-cyan-500'
              : isLoggedOut
              ? 'text-slate-400 group-hover:text-slate-600'
              : 'text-neutral-400 group-hover:text-neutral-300'
          }`}
        />

        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDownInput}
          placeholder={t('search_placeholder')}
          className={`w-full bg-transparent text-xs sm:text-sm focus:outline-none placeholder:text-neutral-400/80 ${
            isLoggedOut ? 'text-slate-900 placeholder:text-slate-400' : 'text-neutral-100 placeholder:text-neutral-400'
          }`}
        />

        {inputValue && (
          <button
            type="button"
            onClick={handleClear}
            className="rounded-md p-0.5 text-neutral-400 hover:text-neutral-200 transition-colors"
            title="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Keyboard shortcut indicator */}
        <kbd
          className={`hidden xl:inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-mono tracking-tight shrink-0 border select-none ${
            isLoggedOut
              ? 'border-slate-200 bg-slate-50 text-slate-500'
              : 'border-neutral-800 bg-neutral-950/70 text-neutral-400'
          }`}
        >
          ⌘K
        </kbd>
      </div>

      {/* Dropdown Results Box */}
      {isOpen && (
        <div
          className={`absolute left-0 right-0 mt-2 rounded-2xl border shadow-2xl z-50 overflow-hidden backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 ${
            isLoggedOut
              ? 'border-slate-200 bg-white/95 text-slate-800 shadow-slate-300/60'
              : 'border-neutral-800 bg-neutral-900/95 text-neutral-100 shadow-black/80'
          }`}
          style={{ maxHeight: '78vh', overflowY: 'auto' }}
        >
          {/* Quick search CTA for AO Wall */}
          {cleanQuery && (
            <button
              type="button"
              onClick={() => handleSearchWall(inputValue)}
              className={`flex w-full items-center justify-between px-4 py-3 border-b text-xs font-semibold transition-colors text-left ${
                isLoggedOut
                  ? 'border-slate-100 bg-cyan-50/70 text-cyan-800 hover:bg-cyan-100/80'
                  : 'border-neutral-800/80 bg-cyan-950/30 text-cyan-300 hover:bg-cyan-950/50'
              }`}
            >
              <div className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0 text-cyan-500" />
                <span className="truncate">
                  Search AO Wall for <span className="font-bold underline">"{inputValue}"</span>
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 text-[11px] font-mono opacity-80">
                <span>Enter</span>
                <CornerDownLeft className="h-3 w-3" />
              </div>
            </button>
          )}

          {/* If there's an active query with results */}
          {cleanQuery && hasResults && (
            <div className="p-2 space-y-3">
              {/* Disciplines Category */}
              {matchedDisciplines.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Disciplines
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                    {matchedDisciplines.map((d) => {
                      const Icon = d.icon;
                      return (
                        <button
                          key={d.label}
                          type="button"
                          onClick={() => handleSelectDiscipline(d.label)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
                            isLoggedOut
                              ? 'hover:bg-slate-100 text-slate-800'
                              : 'hover:bg-neutral-800 text-neutral-200'
                          }`}
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                            <Icon className="h-3.5 w-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold truncate">{d.label}</div>
                            <div className="text-[10px] text-neutral-400">{d.count} creators</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Artists Category */}
              {matchedArtists.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Artists & Creators
                  </div>
                  <div className="space-y-1 mt-1">
                    {matchedArtists.map((artist) => (
                      <button
                        key={artist.id}
                        type="button"
                        onClick={() => handleSelectArtist(artist.id)}
                        className={`flex w-full items-center justify-between px-3 py-2 rounded-xl text-left transition-colors ${
                          isLoggedOut
                            ? 'hover:bg-slate-100 text-slate-800'
                            : 'hover:bg-neutral-800 text-neutral-200'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={artist.avatar}
                            alt={artist.name}
                            className="h-8 w-8 shrink-0 rounded-lg object-cover border border-neutral-700/50"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold truncate">{artist.artistName}</span>
                              {artist.verificationStatus === 'verified' && (
                                <CheckCircle className="h-3 w-3 text-cyan-400 shrink-0" />
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-neutral-400 truncate">
                              <span className="text-cyan-400 font-medium">{artist.primaryCategory}</span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 truncate">
                                <MapPin className="h-2.5 w-2.5 inline" />
                                {artist.locality}, {artist.region}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 pl-2">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full border ${
                              isLoggedOut
                                ? 'bg-slate-50 border-slate-200 text-slate-600'
                                : 'bg-neutral-850 border-neutral-700 text-neutral-300'
                            }`}
                          >
                            View
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* AO Wall Posts Content */}
              {matchedPosts.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Content on AO Wall
                  </div>
                  <div className="space-y-1 mt-1">
                    {matchedPosts.map((post) => {
                      const creator = creators.find((c) => c.id === post.creatorId);
                      const linkedCreation = creations.find((cr) => cr.id === post.creationId);
                      return (
                        <button
                          key={post.id}
                          type="button"
                          onClick={() => handleSearchWall(post.text.slice(0, 30))}
                          className={`flex w-full items-start gap-2.5 px-3 py-2 rounded-xl text-left transition-colors ${
                            isLoggedOut
                              ? 'hover:bg-slate-100 text-slate-800'
                              : 'hover:bg-neutral-800 text-neutral-200'
                          }`}
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-800 border border-neutral-700/60 text-neutral-400 mt-0.5">
                            <FileText className="h-3.5 w-3.5 text-cyan-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-medium line-clamp-2 leading-snug">
                              "{post.text}"
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 mt-0.5">
                              <span>By {creator?.artistName || 'Artist'}</span>
                              {linkedCreation && (
                                <>
                                  <span>•</span>
                                  <span className="text-cyan-400 truncate">
                                    {linkedCreation.title}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* When query has no direct matches */}
          {cleanQuery && !hasResults && (
            <div className="p-6 text-center space-y-3">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-800/80 text-neutral-400">
                <Search className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold">No direct matches for "{inputValue}"</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  Try searching for a discipline like Music or Visual Art, an artist name, or explore the full AO Wall.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSearchWall(inputValue)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-neutral-950 hover:bg-cyan-400 transition-colors shadow-sm"
              >
                <span>Search all posts on AO Wall</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* Zero Query state (suggestions when focused with no input) */}
          {!cleanQuery && (
            <div className="p-4 space-y-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Browse by Discipline
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {DISCIPLINES.map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.label}
                        type="button"
                        onClick={() => handleSelectDiscipline(d.label)}
                        className={`flex items-center gap-2 p-2 rounded-xl text-left transition-all ${
                          isLoggedOut
                            ? 'bg-slate-100/70 hover:bg-cyan-50 hover:text-cyan-700 text-slate-800'
                            : 'bg-neutral-800/60 hover:bg-neutral-800 hover:text-cyan-300 text-neutral-300'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        <span className="text-xs font-medium truncate">{d.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-inherit pt-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 mb-2">
                  Suggested Artists
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {creators.slice(0, 4).map((creator) => (
                    <button
                      key={creator.id}
                      type="button"
                      onClick={() => handleSelectArtist(creator.id)}
                      className={`flex items-center gap-2 p-2 rounded-xl text-left transition-colors ${
                        isLoggedOut
                          ? 'hover:bg-slate-100 text-slate-800'
                          : 'hover:bg-neutral-800 text-neutral-200'
                      }`}
                    >
                      <img
                        src={creator.avatar}
                        alt={creator.name}
                        className="h-6 w-6 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{creator.artistName}</div>
                        <div className="text-[10px] text-neutral-400 truncate">
                          {creator.primaryCategory}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
