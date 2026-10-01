import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation, Post, ArtEvent, Circle } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import {
  Compass,
  Heart,
  MessageSquare,
  Share2,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Users,
  CheckCircle2,
  BookmarkCheck,
  Plus,
  Play,
  Pause,
  ExternalLink,
  Ticket,
  FolderPlus,
  Trash2,
  Eye,
  ArrowRight,
  Music,
  Palette,
  Search,
  MessageCircle,
  Check,
  X,
  Volume2,
  Send,
  Filter,
  Globe2,
  Flame,
  ChevronRight,
} from 'lucide-react';

interface ArtExplorerProfileProps {
  creator: CreatorProfile;
}

export const ArtExplorerProfile: React.FC<ArtExplorerProfileProps> = ({ creator }) => {
  const {
    activeProfile,
    currentUser,
    creators,
    creations,
    posts,
    events,
    attendingEventIds,
    toggleAttendEvent,
    isAttendingEvent,
    savedCreationIds,
    toggleSaveCreation,
    userCollections,
    createCollection,
    deleteCollection,
    isFollowing,
    toggleFollow,
    likedPostIds,
    likedCreationIds,
    toggleLikePost,
    toggleLikeCreation,
    addComment,
    getRegionalCirclesForCreator,
    navigateToCircle,
    navigateToProfile,
    setSelectedCreation,
    openChatWithCreator,
    showToast,
    setCurrentView,
  } = useApp();

  // The 3 Regional circles for this explorer (strictly 3: Country, State, District)
  const explorerCircles = getRegionalCirclesForCreator(creator);

  // AO Wall Circle filter: 'all' | circle-1 (India) | circle-2 (Karnataka) | circle-3 (District)
  const [selectedCircleFilter, setSelectedCircleFilter] = useState<string>('all');

  // AO Wall Content type filter: 'all' | 'posts' | 'creations'
  const [feedContentType, setFeedContentType] = useState<'all' | 'posts' | 'creations'>('all');

  // Selected event to display in the main Event Showcase Card below profile
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || 'event-1');
  const [showEventShowcase, setShowEventShowcase] = useState<boolean>(true);

  // Audio preview state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Comments input state
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // New Collection modal state
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  const isOwnProfile = activeProfile?.id === creator.id || currentUser?.profileId === creator.id;

  // Active selected event object
  const activeEvent: ArtEvent | undefined = events.find((e) => e.id === selectedEventId) || events[0];

  // Followed creators categorization
  const followedCreators = creators.filter((c) => isFollowing(c.id));
  const followedBands = followedCreators.filter(
    (c) => c.profileType === 'Music Band / Ensemble' || c.profileType === 'Band / Group'
  );
  const followedTroupes = followedCreators.filter(
    (c) => c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group'
  );

  // Filter creators strictly by the 3 Regional Circles (Country, State, District)
  const countryCircle = explorerCircles.find((c) => c.hierarchyLevel === 'country') || explorerCircles[0];
  const stateCircle = explorerCircles.find((c) => c.hierarchyLevel === 'state') || explorerCircles[1];
  const districtCircle = explorerCircles.find((c) => c.hierarchyLevel === 'district') || explorerCircles[2];

  const countryCircleCreators = creators.filter((c) => {
    return !c.country || c.country.toLowerCase() === (creator.country || 'india').toLowerCase();
  });

  const stateCircleCreators = creators.filter((c) => {
    const targetState = (creator.state || creator.region || 'karnataka').toLowerCase();
    const cState = (c.state || c.region || '').toLowerCase();
    return cState.includes(targetState) || targetState.includes(cState);
  });

  const districtCircleCreators = creators.filter((c) => {
    const targetDistrict = (creator.district || creator.locality || creator.cityVillage || 'bengaluru').toLowerCase();
    const cLoc = `${c.district || ''} ${c.locality || ''} ${c.cityVillage || ''}`.toLowerCase();
    return cLoc.includes(targetDistrict) || targetDistrict.includes((c.district || c.locality || 'bengaluru').toLowerCase());
  });

  // Strict set of creators belonging to these 3 Regional Circles
  const all3RegionalCreators = Array.from(
    new Map(
      [...countryCircleCreators, ...stateCircleCreators, ...districtCircleCreators].map((c) => [c.id, c])
    ).values()
  );

  const getCreatorsForCircle = (filterId: string): CreatorProfile[] => {
    if (districtCircle && filterId === districtCircle.id) return districtCircleCreators;
    if (stateCircle && filterId === stateCircle.id) return stateCircleCreators;
    if (countryCircle && filterId === countryCircle.id) return countryCircleCreators;
    return all3RegionalCreators;
  };

  const currentCircleCreators = getCreatorsForCircle(selectedCircleFilter);
  const currentCircleCreatorIds = new Set(currentCircleCreators.map((c) => c.id));

  // Filter posts STRICTLY from the 3 Regional Circles
  const circlePosts = posts.filter((p) => currentCircleCreatorIds.has(p.creatorId));

  // Filter creations STRICTLY from the 3 Regional Circles
  const circleCreations = creations.filter((cr) => currentCircleCreatorIds.has(cr.creatorId));

  const handleAudioToggle = (creationId: string) => {
    if (playingAudioId === creationId) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(creationId);
      showToast('Playing preview audio track');
    }
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  const handleCreateCollectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection({
      name: newColName.trim(),
      description: newColDesc.trim() || 'Curated art exploration collection',
      creationIds: savedCreationIds.slice(0, 2),
    });
    setNewColName('');
    setNewColDesc('');
    setIsNewCollectionOpen(false);
  };

  const copyProfileLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Explorer Profile link copied to clipboard!');
  };

  const scrollToWall = () => {
    const el = document.getElementById('circles-wall');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28 transition-colors">
      {/* ========================================================================= */}
      {/* 1. HERO & UPPER PROFILE CARD (Compact 3-Section Layout)                   */}
      {/* ========================================================================= */}
      <header className="relative overflow-hidden pt-5 pb-6 md:pt-7 md:pb-8 border-b border-slate-200/90 bg-white">
        {/* Ocean Reflection Background Image Container with Live Animated Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className="h-full w-full object-cover object-center scale-105 opacity-20 mix-blend-multiply transition-opacity duration-300"
          />

          {/* Real Fluid Animated Waves Canvas */}
          <OceanWavesCanvas />

          {/* Depth Scrims for text contrast and seamless fade into background */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.8) 60%, #ffffff 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.14), transparent, rgba(255, 255, 255, 0.95))',
            }}
          />
        </div>

        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] rounded-full blur-[130px] pointer-events-none z-0 bg-sky-400/20" />

        {/* Main Card Container */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Top Kicker Row */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs backdrop-blur-md border border-cyan-300/80 bg-white/95 text-cyan-900 shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full animate-pulse bg-cyan-600" />
              <span className="font-bold tracking-wide">Art Explorer Identity</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-600 font-medium">{creator.profileType || 'Individual Explorer'}</span>
            </div>
          </div>

          {/* Compact 3-Section Profile Card */}
          <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-lg shadow-slate-200/50 p-5 sm:p-6 lg:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
              {/* SECTION 1: User Identity & Basic Meta (Left, 4 cols) */}
              <div className="lg:col-span-4 flex items-center gap-4 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover ring-3 ring-white shadow-md border border-slate-200/90"
                  />
                  <div
                    className="absolute -bottom-1.5 -right-1 flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-600 to-sky-400 text-white shadow-md ring-2 ring-white"
                    title="Art Explorer"
                  >
                    <Compass className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-700">
                    <span>Patron</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="text-slate-500 font-semibold normal-case truncate">
                      {creator.primaryCategory}
                    </span>
                  </div>

                  <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 leading-tight truncate">
                    <span className="bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-900 bg-clip-text text-transparent">
                      {creator.artistName || creator.name}
                    </span>
                  </h1>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1 font-medium text-slate-700 truncate max-w-[200px]">
                      <MapPin className="h-3 w-3 text-cyan-600 shrink-0" />
                      <span className="truncate">
                        {[creator.locality, creator.district, creator.state, creator.country]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="flex items-center gap-1 text-slate-500 whitespace-nowrap">
                      <Calendar className="h-3 w-3 text-slate-400 shrink-0" />
                      Since {creator.joinedAt || '2024'}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 2: Bio & Simple Info of Circles He Is In (Centre, 5 cols) */}
              <div className="lg:col-span-5 lg:border-x lg:border-slate-100 lg:px-5 min-w-0">
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {creator.bio ||
                    'Art enthusiast, gallery patron & heritage collector exploring contemporary Indian visual arts, acoustic folk rhythms, and local stagecraft.'}
                </p>

                {/* Simple Info of circles he is in (with direct redirect to respective circle page) */}
                <div className="mt-2.5 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Sparkles className="h-3 w-3 text-violet-600" />
                      <span>Circles Member ({explorerCircles.length})</span>
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Click to open circle page</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {explorerCircles.map((circle) => {
                      const tierTag =
                        circle.hierarchyLevel === 'country'
                          ? 'India'
                          : circle.hierarchyLevel === 'state'
                          ? 'State'
                          : 'District';

                      return (
                        <button
                          key={circle.id}
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-violet-50 hover:border-violet-300 text-slate-800 hover:text-violet-900 transition-all text-xs"
                          title={`Open ${circle.name} page`}
                        >
                          <span className="text-[9px] font-bold text-violet-700 bg-violet-100 px-1 py-0.2 rounded uppercase">
                            {tierTag}
                          </span>
                          <span className="font-semibold text-slate-800 group-hover:text-violet-900 truncate max-w-[130px] text-[11px]">
                            {circle.name.replace(/Regional Circle|Circle/gi, '').trim()}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            ({circle.memberCount})
                          </span>
                          <ExternalLink className="h-2.5 w-2.5 text-slate-400 group-hover:text-violet-600 ml-0.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* SECTION 3: Action Buttons Cluster (Right, 3 cols) */}
              <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
                <button
                  onClick={() => setCurrentView('discover')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all hover:shadow-md hover:shadow-cyan-500/20 active:scale-[0.98]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore Directory</span>
                </button>

                <div className="grid grid-cols-2 gap-2 w-full">
                  <button
                    onClick={scrollToWall}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-all active:scale-[0.98]"
                    title="Jump down to AO Wall"
                  >
                    <Search className="h-3.5 w-3.5 text-cyan-700" />
                    <span>Circles Wall</span>
                  </button>

                  <button
                    onClick={copyProfileLink}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-all active:scale-[0.98]"
                    title="Share Explorer Card"
                  >
                    <Share2 className="h-3.5 w-3.5 text-slate-500" />
                    <span>Share</span>
                  </button>
                </div>

                {!isOwnProfile && (
                  <button
                    onClick={() => openChatWithCreator(creator.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50/80 hover:bg-cyan-100 px-3 py-1.5 text-xs font-semibold text-cyan-900 shadow-2xs transition-all active:scale-[0.98]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-cyan-700" />
                    <span>Message Explorer</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE: 3 CIRCLES AO WALL (Left) + RICH SIDE PANEL (Right)     */}
      {/* ========================================================================= */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ===================================================================== */}
          {/* LEFT COLUMN (8 COLS): EVENT SHOWCASE CARD + AO 3 CIRCLES WALL FEED    */}
          {/* ===================================================================== */}
          <main className="lg:col-span-8 space-y-8">
            {/* ------------------------------------------------------------------- */}
            {/* EVENT SHOWCASE CARD: Dynamically displayed below profile section     */}
            {/* ------------------------------------------------------------------- */}
            {showEventShowcase && activeEvent && (
              <section className="rounded-3xl border border-slate-200/90 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden">
                {/* Event Card Header Bar */}
                <div className="px-6 py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-cyan-400" />
                    <span className="font-bold text-xs tracking-wide">Featured Cultural Event Showcase</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-[11px] text-cyan-300">Selected from Eventable Side Panel</span>
                  </div>
                  <button
                    onClick={() => setShowEventShowcase(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Minimize showcase"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Event Content Grid */}
                <div className="p-6 sm:p-7">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Event Banner */}
                    <div className="relative aspect-video md:w-72 rounded-2xl overflow-hidden bg-slate-950 shrink-0 shadow-sm">
                      <img
                        src={activeEvent.coverImage}
                        alt={activeEvent.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                      {/* Date Badge */}
                      <div className="absolute top-3 left-3 flex flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1 text-slate-950 shadow-md">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-rose-600">
                          {new Date(activeEvent.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-base font-extrabold leading-none mt-0.5">
                          {new Date(activeEvent.date).getDate()}
                        </span>
                      </div>

                      {/* Category */}
                      <div className="absolute top-3 right-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/70 text-white backdrop-blur-sm">
                          {activeEvent.category}
                        </span>
                      </div>

                      {/* Ticket price */}
                      <div className="absolute bottom-3 left-3 text-xs font-bold text-white">
                        <span>{activeEvent.price}</span>
                      </div>
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1">
                          <span>Organized by {activeEvent.organizerName}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-cyan-700 font-semibold">{activeEvent.city}</span>
                        </div>

                        <h2 className="font-display font-bold text-slate-900 text-xl leading-snug">
                          {activeEvent.title}
                        </h2>

                        <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {activeEvent.description}
                        </p>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>{activeEvent.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            <span className="truncate">{activeEvent.venue}</span>
                          </div>
                          <div className="flex items-center gap-2 text-cyan-800 font-semibold sm:col-span-2">
                            <Users className="h-3.5 w-3.5 text-cyan-600" />
                            <span>{activeEvent.attendeesCount} cultural explorers confirmed attending</span>
                          </div>
                        </div>
                      </div>

                      {/* RSVP Buttons */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <button
                          onClick={() => toggleAttendEvent(activeEvent.id)}
                          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${
                            isAttendingEvent(activeEvent.id)
                              ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700'
                              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                          }`}
                        >
                          {isAttendingEvent(activeEvent.id) ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span>Attending (RSVP Confirmed)</span>
                            </>
                          ) : (
                            <>
                              <Ticket className="h-4 w-4" />
                              <span>Confirm RSVP / Attend Event</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(window.location.origin);
                            showToast('Event link copied!');
                          }}
                          className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
                          title="Share Event"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ------------------------------------------------------------------- */}
            {/* AO WALL SECTION: Explore All 3 Regional Circles Walls Data & Posts   */}
            {/* ------------------------------------------------------------------- */}
            <section id="circles-wall" className="space-y-6">
              {/* AO Wall Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-cyan-600" />
                    <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                      AO Wall · 3 Circles Explorer Feed
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Chronological posts, audio releases, discussions, and artworks from all 3 of your regional circles
                  </p>
                </div>

                {/* Content Type Filter: All / Posts / Creations */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start sm:self-auto">
                  <button
                    onClick={() => setFeedContentType('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Stream
                  </button>
                  <button
                    onClick={() => setFeedContentType('posts')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'posts'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Posts ({circlePosts.length})
                  </button>
                  <button
                    onClick={() => setFeedContentType('creations')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'creations'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Creations ({circleCreations.length})
                  </button>
                </div>
              </div>

              {/* 3 CIRCLES SELECTOR BAR */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <button
                  onClick={() => setSelectedCircleFilter('all')}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    selectedCircleFilter === 'all'
                      ? 'border-cyan-500 bg-white ring-2 ring-cyan-500/20 shadow-md'
                      : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">Combined</div>
                    <div className="text-xs font-bold text-slate-900 truncate">All 3 Circles Wall</div>
                  </div>
                  <Globe2 className="h-4 w-4 text-cyan-600 shrink-0 ml-2" />
                </button>

                {explorerCircles.map((circle, index) => (
                  <button
                    key={circle.id}
                    onClick={() => setSelectedCircleFilter(circle.id)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      selectedCircleFilter === circle.id
                        ? 'border-cyan-500 bg-white ring-2 ring-cyan-500/20 shadow-md'
                        : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {index === 0 ? 'India' : index === 1 ? 'State Circle' : 'District Circle'}
                      </div>
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {circle.name.replace(/Regional Circle|Circle/gi, '').trim()}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-1">
                      {circle.memberCount}
                    </span>
                  </button>
                ))}
              </div>

              {/* Circle Scope Info Banner */}
              {selectedCircleFilter !== 'all' && (
                <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 flex items-center justify-between text-xs text-cyan-950">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cyan-600" />
                    <span>
                      Viewing Wall for{' '}
                      <strong>{explorerCircles.find((c) => c.id === selectedCircleFilter)?.name}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const circle = explorerCircles.find((c) => c.id === selectedCircleFilter);
                      if (circle) navigateToCircle(circle.id, circle);
                    }}
                    className="font-bold text-cyan-700 hover:underline flex items-center gap-1"
                  >
                    <span>Full Circle Page</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* FEED STREAM */}
              <div className="space-y-6">
                {/* 1. CREATIONS STREAM (If viewing Creations or All) */}
                {(feedContentType === 'all' || feedContentType === 'creations') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Recent Artwork & Music Releases
                      </h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {circleCreations.length} works
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {circleCreations.slice(0, 4).map((cr) => {
                        const author = creators.find((c) => c.id === cr.creatorId);
                        const isLiked = likedCreationIds.includes(cr.id);
                        const isPlaying = playingAudioId === cr.id;

                        return (
                          <div
                            key={cr.id}
                            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 mb-3">
                                <img
                                  src={cr.mediaUrl}
                                  alt={cr.title}
                                  className="h-full w-full object-cover"
                                />
                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-semibold backdrop-blur-sm">
                                  {cr.category}
                                </div>

                                {cr.category === 'Music' && (
                                  <button
                                    onClick={() => handleAudioToggle(cr.id)}
                                    className="absolute inset-0 m-auto h-11 w-11 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                                  >
                                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5 fill-current" />}
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                <span
                                  onClick={() => author && navigateToProfile(author.id)}
                                  className="font-bold text-cyan-700 hover:underline cursor-pointer truncate"
                                >
                                  {author?.artistName || 'Creator'}
                                </span>
                                <span>{cr.year}</span>
                              </div>

                              <h4
                                onClick={() => setSelectedCreation(cr)}
                                className="font-display font-bold text-slate-900 text-sm hover:text-cyan-700 cursor-pointer truncate"
                              >
                                {cr.title}
                              </h4>
                              <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {cr.description}
                              </p>
                            </div>

                            <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                              <button
                                onClick={() => toggleLikeCreation(cr.id)}
                                className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
                                  isLiked ? 'text-rose-600 font-bold' : 'text-slate-500 hover:text-rose-600'
                                }`}
                              >
                                <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                                <span>{cr.likesCount + (isLiked ? 1 : 0)}</span>
                              </button>

                              <button
                                onClick={() => toggleSaveCreation(cr.id)}
                                className={`text-xs font-semibold flex items-center gap-1 ${
                                  savedCreationIds.includes(cr.id) ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'
                                }`}
                              >
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                <span>{savedCreationIds.includes(cr.id) ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. CIRCLE POSTS STREAM */}
                {(feedContentType === 'all' || feedContentType === 'posts') && (
                  <div className="space-y-5 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Discussions, Field Notes & Live Drops
                      </h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {circlePosts.length} posts
                      </span>
                    </div>

                    {circlePosts.map((post) => {
                      const author = creators.find((c) => c.id === post.creatorId);
                      const isLiked = likedPostIds.includes(post.id);

                      return (
                        <article
                          key={post.id}
                          className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-md transition-all space-y-4"
                        >
                          {/* Post Author Header */}
                          <div className="flex items-center justify-between">
                            <div
                              onClick={() => author && navigateToProfile(author.id)}
                              className="flex items-center gap-3.5 cursor-pointer group"
                            >
                              <img
                                src={author?.avatar}
                                alt={author?.name}
                                className="h-12 w-12 rounded-2xl object-cover border border-slate-200 group-hover:border-cyan-500 transition-colors"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-display font-bold text-slate-900 text-sm group-hover:text-cyan-700 transition-colors">
                                    {author?.artistName || author?.name}
                                  </h4>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.2 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                                    {author?.primaryCategory}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="h-3 w-3 text-slate-400" />
                                  <span>{author?.locality || author?.district}, {author?.state}</span>
                                  <span>·</span>
                                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => author && openChatWithCreator(author.id)}
                              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-cyan-700 transition-colors shadow-2xs"
                              title="Message Artist"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Post Text */}
                          <p className="text-sm text-slate-700 leading-relaxed font-normal">
                            {post.text}
                          </p>

                          {/* Post Media Attachment */}
                          {post.mediaUrl && (
                            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 max-h-[460px]">
                              <img
                                src={post.mediaUrl}
                                alt="Post media"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          {/* Post Engagement Bar */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => toggleLikePost(post.id)}
                                className={`flex items-center gap-1.5 font-semibold transition-colors ${
                                  isLiked ? 'text-rose-600 font-bold' : 'hover:text-rose-600'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                                <span>{post.likesCount + (isLiked ? 1 : 0)} Likes</span>
                              </button>

                              <div className="flex items-center gap-1.5 font-semibold text-slate-600">
                                <MessageSquare className="h-4 w-4" />
                                <span>{(post.comments || []).length} Comments</span>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(window.location.origin);
                                showToast('Post link copied to clipboard!');
                              }}
                              className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-semibold"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                              <span>Share</span>
                            </button>
                          </div>

                          {/* Comment Thread & Composer */}
                          <div className="pt-3 border-t border-slate-100 space-y-3">
                            {(post.comments || []).slice(0, 2).map((comm) => (
                              <div key={comm.id} className="flex items-start gap-2.5 text-xs">
                                <img
                                  src={comm.userAvatar}
                                  alt={comm.userName}
                                  className="h-7 w-7 rounded-xl object-cover shrink-0 mt-0.5 border border-slate-200"
                                />
                                <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex-1">
                                  <div className="font-bold text-slate-900 text-[11px]">
                                    {comm.userName}
                                  </div>
                                  <div className="text-slate-600 mt-0.5">{comm.text}</div>
                                </div>
                              </div>
                            ))}

                            <div className="flex items-center gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Add appreciation or art discussion note..."
                                value={commentInputs[post.id] || ''}
                                onChange={(e) =>
                                  setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleCommentSubmit(post.id);
                                }}
                                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors"
                              />
                              <button
                                onClick={() => handleCommentSubmit(post.id)}
                                className="p-2 rounded-xl bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 text-white transition-colors"
                                title="Send Comment"
                              >
                                <Send className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </main>

          {/* ===================================================================== */}
          {/* RIGHT COLUMN (4 COLS): TECHNICALLY RICH & EVENTABLE SIDE PANEL        */}
          {/* ===================================================================== */}
          <aside className="lg:col-span-4 space-y-6">
            {/* ------------------------------------------------------------------- */}
            {/* 1. EVENTABLE HUB: Event Calendar & RSVP Selector (3 Cards + Scroll) */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                    <Ticket className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900">
                      Eventable Hub
                    </h3>
                    <div className="text-[10px] text-slate-500">
                      Showing 3 of {Math.min(events.length, 12)} · Scroll for more
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {Math.min(events.length, 12)} Events
                </span>
              </div>

              {/* Event items list: Exactly 3 cards visible, remaining scrollable up to 12 items */}
              <div className="mt-4 max-h-[300px] overflow-y-auto pr-1.5 space-y-2.5 scroll-smooth overscroll-contain">
                {events.slice(0, 12).map((evt) => {
                  const isSelected = activeEvent?.id === evt.id && showEventShowcase;
                  const isAttending = isAttendingEvent(evt.id);

                  return (
                    <div
                      key={evt.id}
                      onClick={() => {
                        setSelectedEventId(evt.id);
                        setShowEventShowcase(true);
                      }}
                      className={`cursor-pointer p-3 rounded-2xl border transition-all flex items-start gap-3 text-left ${
                        isSelected
                          ? 'border-amber-400 bg-amber-50/50 ring-2 ring-amber-400/20 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {/* Date Chip */}
                      <div className="flex flex-col items-center justify-center rounded-xl bg-white border border-slate-200 px-2 py-1 text-slate-900 shrink-0 shadow-2xs">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-rose-600">
                          {new Date(evt.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-sm font-black leading-none mt-0.5">
                          {new Date(evt.date).getDate()}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                            {evt.category}
                          </span>
                          {isAttending && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                              RSVP'd ✓
                            </span>
                          )}
                        </div>

                        <h4 className="font-display font-bold text-xs text-slate-900 truncate mt-0.5">
                          {evt.title}
                        </h4>

                        <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                          📍 {evt.venue}, {evt.city}
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-slate-700">{evt.price}</span>
                          <span className="text-cyan-700 font-bold hover:underline flex items-center gap-0.5">
                            <span>Preview</span>
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 3. EXPLORER CURATORIAL METRICS GRID                                 */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <h3 className="font-display font-bold text-sm text-slate-900 mb-3">
                Curatorial Vital Metrics
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Favorites</span>
                    <Heart className="h-3 w-3 text-rose-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {savedCreationIds.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Saved works</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Following</span>
                    <Users className="h-3 w-3 text-indigo-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {followedCreators.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Artists & bands</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Attending</span>
                    <Ticket className="h-3 w-3 text-amber-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {attendingEventIds.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Event RSVPs</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Collections</span>
                    <FolderPlus className="h-3 w-3 text-emerald-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {userCollections.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Curated boards</div>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 4. QUICK SAVED CREATIONS & AUDIO PREVIEWS TRAY                      */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-800">
                    <Heart className="h-4 w-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Saved Favorites Tray
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {savedCreationIds.length}
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {creations
                  .filter((c) => savedCreationIds.includes(c.id))
                  .slice(0, 3)
                  .map((cr) => (
                    <div
                      key={cr.id}
                      className="p-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={cr.mediaUrl}
                          alt={cr.title}
                          className="h-10 w-10 rounded-xl object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {cr.title}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {cr.category} · {cr.style}
                          </div>
                        </div>
                      </div>

                      {cr.category === 'Music' && (
                        <button
                          onClick={() => handleAudioToggle(cr.id)}
                          className="p-1.5 rounded-lg bg-cyan-100 hover:bg-cyan-200 text-cyan-900 transition-colors"
                          title="Play preview"
                        >
                          {playingAudioId === cr.id ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 5. CURATED COLLECTIONS TRAY                                         */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                    <FolderPlus className="h-4 w-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Curated Collections
                  </h3>
                </div>

                <button
                  onClick={() => setIsNewCollectionOpen(true)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                  title="Create new collection"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {userCollections.map((col) => (
                  <div
                    key={col.id}
                    className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {col.name}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {col.creationIds.length} items · Created {col.createdAt}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.origin);
                        showToast('Collection link copied!');
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 6. PATRON SUPPORT & DIRECT APPRECIATION SHORTCUT                     */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-cyan-50/60 to-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 text-cyan-800 font-bold text-xs mb-2">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                <span>Patron Appreciation</span>
              </div>
              <h4 className="font-display font-bold text-sm text-slate-900">
                Support Independent Indian Creators
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Directly chat with followed practitioners in Bengaluru, RSVP to local events, or share portfolios to help artists thrive.
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                {followedCreators.slice(0, 4).map((cr) => (
                  <img
                    key={cr.id}
                    src={cr.avatar}
                    alt={cr.name}
                    onClick={() => openChatWithCreator(cr.id)}
                    className="h-8 w-8 rounded-xl object-cover border border-slate-200 cursor-pointer hover:scale-110 transition-transform shadow-2xs"
                    title={`Chat with ${cr.artistName}`}
                  />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MODALS (Create Collection)                                              */}
      {/* ========================================================================= */}
      {isNewCollectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Create New Art Collection
              </h3>
              <button
                onClick={() => setIsNewCollectionOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCollectionSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Collection Name <span className="text-cyan-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monsoon Melodies, Contemporary Watercolours"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the aesthetic, mood or curatorial purpose of this collection..."
                  value={newColDesc}
                  onChange={(e) => setNewColDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsNewCollectionOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-500/20"
                >
                  Create Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
