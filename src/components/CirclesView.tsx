import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Circle, CreativeCategory } from '../types';
import {
  Users,
  Compass,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  MessageSquare,
  Music,
  Share2,
  Lock,
  MessageCircle,
  ShieldCheck,
  UserCheck,
  Layers,
  MapPin,
} from 'lucide-react';
import { getCreatorRegionalCircles } from '../utils/circleUtils';
import { getUserPersona } from '../utils/userPersona';

/**
 * Extracts and formats geographic location & hierarchy level for any circle.
 * Ensures the MapPin button has high-contrast, fully visible text across all views.
 */
export const getCircleGeoBadges = (circle: Circle): { location: string; level: string } => {
  let location = '';
  let level = '';

  const rc = circle as any;
  if (rc.hierarchyLevel === 'country' || rc.levelLabel === 'India (Default)') {
    location = 'Pan-India';
    level = 'National Network';
  } else if (rc.hierarchyLevel === 'state' || rc.levelLabel === 'State Circle') {
    level = 'State Circle';
  } else if (rc.hierarchyLevel === 'district' || rc.levelLabel === 'District Circle') {
    level = 'District Chapter';
  }

  if (!location && circle.name.includes('→')) {
    const parts = circle.name.split('→');
    const locCandidate = parts[0]?.trim();
    if (locCandidate) {
      location = locCandidate;
    }
  }

  if (!location) {
    const text = `${circle.name} ${circle.description || ''}`.toLowerCase();
    if (text.includes('bangalore') || text.includes('bengaluru')) location = 'Bangalore';
    else if (text.includes('mysuru') || text.includes('mysore')) location = 'Mysore';
    else if (text.includes('mumbai') || text.includes('bombay')) location = 'Mumbai';
    else if (text.includes('pune')) location = 'Pune';
    else if (text.includes('mangaluru') || text.includes('udupi')) location = 'Mangalore';
    else if (text.includes('karnataka')) location = 'Karnataka';
    else if (text.includes('maharashtra')) location = 'Maharashtra';
    else if (text.includes('tamil nadu') || text.includes('chennai')) location = 'Tamil Nadu';
    else if (text.includes('kerala') || text.includes('kochi')) location = 'Kerala';
    else if (text.includes('kolkata') || text.includes('bengal')) location = 'Kolkata';
    else if (text.includes('delhi')) location = 'Delhi NCR';
    else if (text.includes('rajasthan') || text.includes('jaipur')) location = 'Rajasthan';
    else if (text.includes('india') || text.includes('national')) location = 'Pan-India';
    else location = 'India';
  }

  if (!level) {
    if (location === 'Pan-India' || location.toLowerCase() === 'india') {
      level = 'National Network';
    } else if (
      ['Karnataka', 'Maharashtra', 'Tamil Nadu', 'Kerala', 'Rajasthan', 'Bengal'].some(
        (s) => location.toLowerCase().includes(s.toLowerCase())
      )
    ) {
      level = 'State Circle';
    } else {
      level = 'District Chapter';
    }
  }

  return { location, level };
};

export const CirclesView: React.FC = () => {
  const {
    circles,
    activeProfile,
    currentUser,
    setCurrentView,
    setActiveModal,
    selectedCircleId,
    setSelectedCircleId,
    creators,
    creations,
    posts,
    navigateToProfile,
    openChatWithCreator,
    setSelectedCreation,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Identify active artist/creator persona across all user types
  const activeArtist =
    (currentUser ? creators.find((c) => c.userId === currentUser.id || c.id === currentUser.profileId) : null) ||
    activeProfile ||
    creators.find((c) => c.id === 'creator-ravi') ||
    creators[0] ||
    null;

  const persona = getUserPersona(activeProfile?.userType || activeArtist?.userType || (currentUser ? 'Art Explorer' : null));

  // Resolve artist display name across all personas (Logged Out, Art Explorer, Art Student, Professional Artist, Admin)
  const artistDisplayName = useMemo(() => {
    // 1. Current logged-in user persona takes immediate precedence for this user's circles view
    if (currentUser) {
      const userCreator = creators.find(
        (c) => c.userId === currentUser.id || c.id === currentUser.profileId
      );
      if (userCreator?.artistName) return userCreator.artistName;
      if (userCreator?.name) return userCreator.name;
      if (currentUser.name) return currentUser.name;
    }
    // 2. Active profile if visiting an artist or logged out
    if (activeProfile?.artistName) return activeProfile.artistName;
    if (activeProfile?.name) return activeProfile.name;
    // 3. Featured Master Artist fallback (Ravi Shankar V.)
    const ravi = creators.find((c) => c.id === 'creator-ravi');
    if (ravi?.artistName) return ravi.artistName;
    if (ravi?.name) return ravi.name;
    if (creators.length > 0) {
      return creators[0].artistName || creators[0].name;
    }
    return 'Ravi Shankar V.';
  }, [currentUser, activeProfile, creators]);

  // Active user's disciplines selected during onboarding or added in profile
  const userDisciplines = useMemo<CreativeCategory[]>(() => {
    if (!activeArtist) return ['Visual Art', 'Music'];
    const cats: CreativeCategory[] = [];
    if (activeArtist.categories && Array.isArray(activeArtist.categories) && activeArtist.categories.length > 0) {
      cats.push(...activeArtist.categories);
    } else if (activeArtist.primaryCategory) {
      cats.push(activeArtist.primaryCategory);
    }
    const unique = Array.from(new Set(cats.filter(Boolean)));
    return unique.length > 0 ? unique : ['Visual Art'];
  }, [activeArtist]);

  // Compute this artist's circles (preseeded regional circles and any joined/created circles)
  const artistRegionalCircles = activeArtist ? getCreatorRegionalCircles(activeArtist) : [];
  const artistOwnCircles = circles.filter(
    (c) => activeArtist && (c.creatorId === activeArtist.id || c.creatorName === activeArtist.artistName)
  );

  // Combined artist circle names for display
  const artistCircleNames = Array.from(
    new Set([
      ...artistRegionalCircles.map((c) => c.name),
      ...artistOwnCircles.map((c) => c.name),
      ...(circles.length > 0 ? [circles[0].name] : []),
    ])
  );

  // Combined list of circles for directory display:
  // Shows ONLY circles belonging to disciplines selected in profile during onboarding or added in profile
  const combinedCircles = useMemo(() => {
    const map = new Map<string, Circle>();
    // Artist regional circles first (e.g. Bangalore, Karnataka, India) for user's disciplines
    for (const c of artistRegionalCircles) {
      if (userDisciplines.includes(c.category)) {
        map.set(c.id, c);
      }
    }
    // Then preseeded context circles that match the user's selected/profile disciplines
    for (const c of circles) {
      if (userDisciplines.includes(c.category) && !map.has(c.id)) {
        map.set(c.id, c);
      }
    }
    return Array.from(map.values());
  }, [artistRegionalCircles, circles, userDisciplines]);

  // If a circle is actively selected, show Circle Detail View
  const activeCircle = combinedCircles.find((c) => c.id === selectedCircleId);

  // Filter circles: if category is 'All', show all userDisciplines circles; otherwise filter to selected discipline
  const filteredCircles = combinedCircles.filter(
    (c) => selectedCategory === 'All' || c.category === selectedCategory
  );

  // If viewing active circle details:
  if (activeCircle) {
    const circleMembers = creators.filter(
      (cr) =>
        cr.id === activeCircle.creatorId ||
        cr.primaryCategory === activeCircle.category ||
        cr.categories.includes(activeCircle.category)
    );
    const circleCreations = creations.filter((cr) => cr.category === activeCircle.category);
    const circlePosts = posts.filter((p) => {
      const author = creators.find((c) => c.id === p.creatorId);
      return author?.primaryCategory === activeCircle.category;
    });

    const circleFounder =
      creators.find((c) => c.id === activeCircle.creatorId || c.artistName === activeCircle.creatorName) ||
      null;

    return (
      <div
        className="min-h-screen text-slate-900 pb-20 transition-colors duration-300"
        style={{ backgroundColor: currentUser ? persona.pageBg : '#f8fafc' }}
      >
        {/* Circle Cover Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 overflow-hidden shadow-sm">
          <img
            src={activeCircle.coverImage}
            alt={activeCircle.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-950/20" />

          <div className="absolute top-6 left-4 sm:left-8 z-10">
            <button
              onClick={() => setSelectedCircleId(null)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-md hover:bg-white transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to all circles</span>
            </button>
          </div>

          <div className="absolute bottom-6 left-4 sm:left-8 right-4 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              {/* Visual Geographic & Discipline Badging */}
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950/90 border border-slate-700/80 px-3 py-1 text-xs font-bold text-white shadow-md backdrop-blur-md cursor-default"
                >
                  <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span className="text-white font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                    {getCircleGeoBadges(activeCircle).location}
                  </span>
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-950/80 border border-cyan-500/40 px-2.5 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-md">
                  {getCircleGeoBadges(activeCircle).level}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/20 border border-white/30 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                  {activeCircle.category} Discipline
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-cyan-200 font-medium tracking-wide mb-1">
                <span>Created by {activeCircle.creatorName}</span>
              </div>
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-4xl text-white tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {activeCircle.name}
              </h1>
              <p className="text-xs text-slate-200 mt-1 flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-300" />
                <span className="font-mono tabular-nums font-bold text-white">
                  {activeCircle.memberCount.toLocaleString()}
                </span>{' '}
                creators in this collective
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md shadow-md">
                <Compass className="h-4 w-4 text-cyan-300" />
                <span>Preseeded Regional Circle</span>
              </span>
            </div>
          </div>
        </div>

        {/* Content Container */}
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: About & Rules */}
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
                <h3 className="font-display font-bold text-slate-900 text-sm">About This Circle</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeCircle.description}
                </p>
              </div>

              {activeCircle.rules && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
                  <h3 className="font-display font-bold text-slate-900 text-sm">Circle Principles</h3>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {activeCircle.rules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="h-3.5 w-3.5 text-cyan-600 shrink-0 mt-0.5" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Members Preview */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
                <h3 className="font-display font-bold text-slate-900 text-sm">
                  Active Creators in Circle ({circleMembers.length})
                </h3>
                <div className="space-y-2">
                  {circleMembers.map((member) => (
                    <div
                      key={member.id}
                      onClick={() => navigateToProfile(member.id)}
                      className="cursor-pointer flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-200/80"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={member.avatar}
                          alt={member.name}
                          className="h-14 w-14 rounded-2xl object-cover border-2 border-slate-200 shadow-xs shrink-0"
                        />
                        <div>
                          <div className="font-display font-bold text-slate-900 text-xs">{member.artistName}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{member.primaryCategory} · {member.locality}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openChatWithCreator(member.id);
                          }}
                          className="rounded-xl p-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
                          style={{ borderColor: undefined }}
                          title={`Chat with ${member.artistName}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs font-semibold" style={{ color: persona.mainColor }}>View →</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Showcase & Activity */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-slate-900 text-base flex items-center gap-2">
                    <Sparkles className="h-4 w-4" style={{ color: persona.mainColor }} />
                    Featured Circle Creations ({circleCreations.length > 0 ? circleCreations.length : Math.min(creations.length, 4)})
                  </h3>
                  <span className="text-[11px] font-semibold" style={{ color: persona.mainColor }}>Click to explore full work</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(circleCreations.length > 0 ? circleCreations : creations.slice(0, 4)).map((cr) => {
                    const author = creators.find((c) => c.id === cr.creatorId);
                    return (
                      <div
                        key={cr.id}
                        onClick={() => setSelectedCreation(cr)}
                        className="cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2 hover:border-slate-300 hover:shadow-md transition-all group"
                      >
                        <div className="relative overflow-hidden rounded-xl aspect-video bg-slate-100">
                          <img
                            src={cr.mediaUrl}
                            alt={cr.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                          <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-2 py-0.5 text-[10px] font-mono text-white backdrop-blur-sm">
                            {cr.mediaType.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-slate-800 transition-colors truncate">
                            {cr.title}
                          </h4>
                          <span
                            className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded uppercase ml-2 shrink-0 border"
                            style={{
                              backgroundColor: persona.badgeBg,
                              color: persona.badgeText,
                              borderColor: persona.badgeBorder,
                            }}
                          >
                            {cr.style || cr.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {cr.description}
                        </p>
                        <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                          <span>By {author?.artistName || 'Circle Artist'}</span>
                          <span className="group-hover:underline flex items-center gap-1 font-semibold" style={{ color: persona.mainColor }}>
                            Explore Media <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" style={{ color: persona.mainColor }} />
                  Recent Circle Conversations
                </h3>
                <div className="space-y-4">
                  {(circlePosts.length > 0 ? circlePosts : posts.slice(0, 4)).map((post) => {
                    const author = creators.find((c) => c.id === post.creatorId);
                    return (
                      <div
                        key={post.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 hover:border-slate-300 transition-colors shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <div
                            onClick={() => author && navigateToProfile(author.id)}
                            className="flex items-center gap-2 cursor-pointer group"
                          >
                            <img
                              src={author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                              alt={author?.name}
                              className="h-8 w-8 rounded-lg object-cover border border-slate-200 transition-colors shadow-2xs"
                            />
                            <div>
                              <span className="text-xs font-semibold text-slate-900 group-hover:underline transition-colors">
                                {author?.artistName || 'Circle Member'}
                              </span>
                              <span className="text-[10px] text-slate-500 ml-2">
                                {author?.locality || 'India'}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-slate-400">
                            {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : 'Active conversation'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed pl-10">{post.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise, render full Circles Directory
  return (
    <div
      className="min-h-screen text-slate-900 py-10 transition-colors duration-300"
      style={{ backgroundColor: currentUser ? persona.pageBg : '#f8fafc' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1
              className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-4xl text-slate-900 tracking-wide break-words"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              "{artistDisplayName}" Creative Circles
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              Niche artist guilds, regional language collectives, and peer feedback circles across India.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-2xs"
              style={{
                backgroundColor: persona.badgeBg,
                color: persona.badgeText,
                borderColor: persona.badgeBorder,
              }}
            >
              <Compass className="h-4 w-4" style={{ color: persona.mainColor }} />
              <span>Preseeded Regional Networks</span>
            </div>
          </div>
        </div>

        {/* Category Filters Bar: shows only disciplines selected in profile or added in profile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {userDisciplines.length > 1 && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-2xs cursor-pointer border"
              style={
                selectedCategory === 'All'
                  ? {
                      backgroundColor: persona.mainColor,
                      color: '#ffffff',
                      borderColor: persona.mainColor,
                      boxShadow: `0 2px 8px ${persona.glow}`,
                    }
                  : {
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      borderColor: '#e2e8f0',
                    }
              }
            >
              All My Disciplines ({userDisciplines.length})
            </button>
          )}
          {userDisciplines.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-2xs cursor-pointer border"
                style={
                  isSelected
                    ? {
                        backgroundColor: persona.mainColor,
                        color: '#ffffff',
                        borderColor: persona.mainColor,
                        boxShadow: `0 2px 8px ${persona.glow}`,
                      }
                    : {
                        backgroundColor: '#ffffff',
                        color: '#475569',
                        borderColor: '#e2e8f0',
                      }
                }
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Circles Grid */}
        {filteredCircles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-xs">
            <Users className="mx-auto h-10 w-10 text-slate-400 mb-2" />
            <h3 className="font-display font-bold text-slate-900 text-base">No creative circles in this discipline</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Circles are preseeded regional collectives for verified creators across India.
            </p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="mt-3 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 cursor-pointer hover:opacity-95"
              style={{
                backgroundColor: persona.mainColor,
                boxShadow: `0 2px 8px ${persona.glow}`,
              }}
            >
              <span>View All My Disciplines</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCircles.map((circle) => {
              const geo = getCircleGeoBadges(circle);
              return (
                <div
                  key={circle.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all hover:shadow-lg shadow-xs"
                >
                  <div
                    onClick={() => setSelectedCircleId(circle.id)}
                    className="cursor-pointer relative h-40 w-full overflow-hidden bg-slate-900"
                  >
                    <img
                      src={circle.coverImage}
                      alt={circle.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/20" />

                    {/* Geographic Location Button on top left with MapPin (High-contrast, fully visible text) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCircleId(circle.id);
                      }}
                      className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-950/90 hover:bg-black border border-slate-700/80 px-2.5 py-1 text-xs font-bold text-white shadow-md backdrop-blur-md transition-all active:scale-95 z-10 cursor-pointer"
                      title={`Location: ${geo.location} (${geo.level})`}
                    >
                      <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="text-white font-bold tracking-wide drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                        {geo.location}
                      </span>
                    </button>

                    {/* Discipline Badge on top right */}
                    <span className="absolute top-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] font-bold text-slate-900 backdrop-blur-md shadow-md border border-slate-200/80 z-10">
                      {circle.category}
                    </span>

                    {/* Bottom overlay metadata: Member count + Region Level */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white font-semibold z-10">
                      <div className="flex items-center gap-1.5 drop-shadow-sm">
                        <Users className="h-3.5 w-3.5 text-cyan-300" />
                        <span>{circle.memberCount.toLocaleString()} creators</span>
                      </div>
                      <span className="rounded-md bg-cyan-950/80 border border-cyan-500/40 px-2 py-0.5 text-[10px] font-medium text-cyan-300 backdrop-blur-xs">
                        {geo.level}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="font-display font-bold text-slate-900 text-base transition-colors cursor-pointer hover:underline"
                        style={{ color: undefined }}
                      >
                        {circle.name}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {circle.description}
                      </p>
                    </div>

                    {/* Artist & Circle Connection */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div
                        onClick={() => {
                          const cr = creators.find(
                            (c) => c.id === circle.creatorId || c.artistName === circle.creatorName
                          );
                          if (cr) navigateToProfile(cr.id);
                        }}
                        className="flex items-center gap-2 min-w-0 cursor-pointer group/artist"
                      >
                        <div
                          className="h-6 w-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 border"
                          style={{
                            backgroundColor: persona.badgeBg,
                            color: persona.badgeText,
                            borderColor: persona.badgeBorder,
                          }}
                        >
                          {circle.creatorName.slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-800 truncate group-hover/artist:underline transition-colors">
                            {circle.creatorName}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            Circle Host
                          </p>
                        </div>
                      </div>

                      <span
                        className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded border shrink-0"
                        style={{
                          backgroundColor: persona.badgeBg,
                          color: persona.badgeText,
                          borderColor: persona.badgeBorder,
                        }}
                      >
                        {circle.category}
                      </span>
                    </div>

                    <div className="mt-3">
                      <button
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="w-full rounded-xl py-2.5 px-3 text-xs font-semibold transition-all flex items-center justify-center gap-2 border shadow-2xs hover:opacity-95 active:scale-95 cursor-pointer"
                        style={{
                          backgroundColor: persona.badgeBg,
                          color: persona.badgeText,
                          borderColor: persona.badgeBorder,
                        }}
                      >
                        <span>Explore Circle & Contents</span>
                        <ArrowRight className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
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
  );
};
