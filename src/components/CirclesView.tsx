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
  ChevronRight,
} from 'lucide-react';
import { getCreatorRegionalCircles } from '../utils/circleUtils';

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

  // If a circle is actively selected, show Circle Detail View
  const activeCircle = circles.find((c) => c.id === selectedCircleId);

  // Filter circles
  const filteredCircles = circles.filter(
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
      <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 transition-colors duration-300">
        {/* Circle Cover Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 overflow-hidden shadow-sm">
          <img
            src={activeCircle.coverImage}
            alt={activeCircle.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-slate-950/20" />

          <div className="absolute top-6 left-4 sm:left-8 right-4 sm:right-8 flex items-center justify-between gap-3 flex-wrap">
            <button
              onClick={() => setSelectedCircleId(null)}
              className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur-md hover:bg-white transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to all circles</span>
            </button>

            {/* Breadcrumb text prefix with artist name */}
            <nav className="flex items-center gap-1.5 text-xs text-white/90 bg-black/50 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/20 shadow-sm" aria-label="Breadcrumb">
              <button
                type="button"
                onClick={() => setCurrentView(currentUser ? 'home' : 'landing')}
                className="text-white/80 hover:text-cyan-200 hover:underline transition-colors cursor-pointer"
              >
                Home
              </button>
              <ChevronRight className="h-3 w-3 text-white/50 shrink-0" />
              <button
                type="button"
                onClick={() => setSelectedCircleId(null)}
                className="text-cyan-200 hover:underline transition-colors cursor-pointer"
              >
                "{artistDisplayName}" Creative Circles
              </button>
              <ChevronRight className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span className="font-bold text-white truncate max-w-[240px]">{activeCircle.name}</span>
            </nav>
          </div>

          <div className="absolute bottom-6 left-4 sm:left-8 right-4 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-cyan-300 font-semibold uppercase tracking-wider mb-1">
                <span>{activeCircle.category} Circle</span>
                <span>·</span>
                <span>Created by {activeCircle.creatorName}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white">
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
                          className="rounded-xl p-2 bg-white border border-slate-200 hover:border-cyan-500 text-slate-500 hover:text-cyan-700 transition-colors shadow-2xs"
                          title={`Chat with ${member.artistName}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>
                        <span className="text-xs text-cyan-700 font-medium">View →</span>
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
                    <Sparkles className="h-4 w-4 text-cyan-600" />
                    Featured Circle Creations ({circleCreations.length > 0 ? circleCreations.length : Math.min(creations.length, 4)})
                  </h3>
                  <span className="text-[11px] text-cyan-700 font-medium">Click to explore full work</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(circleCreations.length > 0 ? circleCreations : creations.slice(0, 4)).map((cr) => {
                    const author = creators.find((c) => c.id === cr.creatorId);
                    return (
                      <div
                        key={cr.id}
                        onClick={() => setSelectedCreation(cr)}
                        className="cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 space-y-2 hover:border-cyan-400 hover:shadow-md transition-all group"
                      >
                        <div className="relative overflow-hidden rounded-xl aspect-video bg-slate-100">
                          <img
                            src={cr.mediaUrl}
                            alt={cr.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                          <span className="absolute bottom-2 right-2 rounded-lg bg-black/75 px-2 py-0.5 text-[10px] font-mono text-cyan-200 backdrop-blur-sm">
                            {cr.mediaType.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <h4 className="font-bold text-slate-900 text-sm group-hover:text-cyan-700 transition-colors truncate">
                            {cr.title}
                          </h4>
                          <span className="text-[10px] font-mono font-medium text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded uppercase ml-2 shrink-0 border border-cyan-100">
                            {cr.style || cr.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {cr.description}
                        </p>
                        <div className="pt-2 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                          <span>By {author?.artistName || 'Circle Artist'}</span>
                          <span className="text-cyan-700 group-hover:underline flex items-center gap-1 font-semibold">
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
                  <MessageSquare className="h-4 w-4 text-cyan-600" />
                  Recent Circle Conversations
                </h3>
                <div className="space-y-4">
                  {(circlePosts.length > 0 ? circlePosts : posts.slice(0, 4)).map((post) => {
                    const author = creators.find((c) => c.id === post.creatorId);
                    return (
                      <div
                        key={post.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 hover:border-slate-300 transition-colors shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div
                            onClick={() => author && navigateToProfile(author.id)}
                            className="flex items-center gap-2 cursor-pointer group"
                          >
                            <img
                              src={author?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                              alt={author?.name}
                              className="h-8 w-8 rounded-lg object-cover border border-slate-200 group-hover:border-cyan-500 transition-colors shadow-2xs"
                            />
                            <div>
                              <span className="text-xs font-semibold text-slate-900 group-hover:text-cyan-700 transition-colors">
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
    <div className="min-h-screen bg-slate-50 text-slate-900 py-10 transition-colors duration-300">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-8">
        {/* Breadcrumb text prefix with artist name: must read as "{artistDisplayName}" Creative Circles */}
        <nav className="flex items-center gap-2 text-xs text-slate-500 font-medium" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={() => setCurrentView(currentUser ? 'home' : 'landing')}
            className="text-slate-500 hover:text-cyan-700 hover:underline transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <button
            type="button"
            onClick={() => setSelectedCircleId(null)}
            className="text-slate-500 hover:text-cyan-700 hover:underline transition-colors cursor-pointer"
          >
            Circles
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="font-bold text-slate-900 bg-white border border-slate-200/90 shadow-2xs px-2.5 py-1 rounded-lg">
            "{artistDisplayName}" Creative Circles
          </span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              "{artistDisplayName}" Creative Circles
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              Niche artist guilds, regional language collectives, and peer feedback circles across India.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50/80 px-4 py-2.5 text-xs font-semibold text-cyan-800 shadow-2xs">
              <Compass className="h-4 w-4 text-cyan-600" />
              <span>Preseeded Regional Networks</span>
            </div>
            <button
              onClick={() => setActiveModal('create-circle')}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Create Circle</span>
            </button>
          </div>
        </div>

        {/* Category Filters Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['All', 'Music', 'Visual Art', 'Photography', 'Writing', 'Theatre', 'Craft'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shadow-2xs ${
                selectedCategory === cat
                  ? 'bg-cyan-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              {cat === 'All' ? 'All Disciplines' : cat}
            </button>
          ))}
        </div>

        {/* Circles Grid */}
        {filteredCircles.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-3 shadow-xs">
            <Users className="mx-auto h-10 w-10 text-slate-400 mb-2" />
            <h3 className="font-display font-bold text-slate-900 text-base">No creative circles yet</h3>
            <p className="text-xs text-slate-600 max-w-sm mx-auto">
              Circles gather artists by discipline and region. Create the first circle to connect with other creators!
            </p>
            <button
              onClick={() => setActiveModal('create-circle')}
              className="mt-3 inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-5 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Create First Circle</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCircles.map((circle) => {
              return (
                <div
                  key={circle.id}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all hover:shadow-lg shadow-xs"
                >
                  <div
                    onClick={() => setSelectedCircleId(circle.id)}
                    className="cursor-pointer relative h-36 w-full overflow-hidden bg-slate-900"
                  >
                    <img
                      src={circle.coverImage}
                      alt={circle.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent" />
                    <div className="absolute bottom-3 left-4 flex items-center gap-1.5 text-xs text-white font-semibold">
                      <Users className="h-3.5 w-3.5 text-cyan-300" />
                      <span>{circle.memberCount.toLocaleString()} creators</span>
                    </div>
                    <span className="absolute top-3 right-3 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-mono text-slate-800 backdrop-blur-sm shadow-2xs font-medium">
                      {circle.category}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="font-display font-bold text-slate-900 text-base hover:text-cyan-700 transition-colors cursor-pointer"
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
                        <div className="h-6 w-6 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-bold flex items-center justify-center shrink-0 border border-cyan-200">
                          {circle.creatorName.slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-800 truncate group-hover/artist:text-cyan-700 transition-colors">
                            {circle.creatorName}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            Circle Host
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded border border-cyan-100 shrink-0">
                        {circle.category}
                      </span>
                    </div>

                    <div className="mt-3">
                      <button
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="w-full rounded-xl py-2.5 px-3 text-xs font-semibold transition-all bg-slate-50 hover:bg-cyan-600 hover:text-white text-slate-700 flex items-center justify-center gap-2 border border-slate-200 hover:border-cyan-600 group-hover:border-cyan-300 shadow-2xs"
                      >
                        <span>Explore Circle & Contents</span>
                        <ArrowRight className="h-3.5 w-3.5" />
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
