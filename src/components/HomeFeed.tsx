import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorCard } from './CreatorCard';
import { CreativeCategory, Circle } from '../types';
import {
  getDisciplineDisplayName,
  formatDistrictName,
  formatStateName,
} from '../utils/circleUtils';
import {
  Heart,
  MessageSquare,
  Share2,
  Sparkles,
  Play,
  PlusCircle,
  MapPin,
  UserPlus,
  UserCheck,
  Compass,
  ArrowRight,
  MessageCircle,
  Search,
  X,
  User,
  Lock,
  Send,
  CheckCircle2,
  Flame,
  Users,
  Tag,
  Lightbulb,
  Eye,
  Bookmark,
} from 'lucide-react';

export const HomeFeed: React.FC = () => {
  const {
    posts,
    creators,
    creations,
    currentUser,
    activeProfile,
    followedCreatorIds,
    toggleFollow,
    isFollowing,
    navigateToProfile,
    toggleLikePost,
    likedPostIds,
    bookmarkedPostIds,
    toggleBookmarkPost,
    isBookmarkedPost,
    setSelectedCreation,
    setActiveModal,
    addComment,
    networks,
    circles,
    joinedCircleIds,
    navigateToCircle,
    openChatWithCreator,
    getRegionalCirclesForCreator,
    wallSearchQuery,
    setWallSearchQuery,
    setCurrentView,
    showToast,
    t,
  } = useApp();

  const isLoggedOut = !currentUser;

  const [filterMode, setFilterMode] = useState<'following' | 'all' | 'saved'>(() => {
    return currentUser ? 'following' : 'all';
  });
  const [commentInput, setCommentInput] = useState<{ [key: string]: string }>({});

  const cleanQuery = wallSearchQuery.trim().toLowerCase();

  // Filter posts based on selected tab and search query
  const displayedPosts = posts.filter((p) => {
    // In logged-out state, there is no user account, so always display all posts on AO Wall
    if (!currentUser) {
      if (!cleanQuery) return true;
    } else {
      // In logged-in state, apply 'following' or 'saved' filter if active
      if (!cleanQuery && filterMode === 'following') {
        const isFromFollowed =
          followedCreatorIds.includes(p.creatorId) ||
          (activeProfile && p.creatorId === activeProfile.id);
        if (!isFromFollowed) return false;
      }
      if (!cleanQuery && filterMode === 'saved') {
        if (!bookmarkedPostIds.includes(p.id)) return false;
      }
    }

    if (!cleanQuery) return true;

    // Search query matching
    const creator = creators.find((c) => c.id === p.creatorId);
    const linkedCreation = creations.find((cr) => cr.id === p.creationId);

    const matchesText = p.text.toLowerCase().includes(cleanQuery);
    const matchesCreator =
      creator &&
      (creator.name.toLowerCase().includes(cleanQuery) ||
        creator.artistName.toLowerCase().includes(cleanQuery) ||
        creator.primaryCategory.toLowerCase().includes(cleanQuery) ||
        creator.locality.toLowerCase().includes(cleanQuery) ||
        creator.region.toLowerCase().includes(cleanQuery) ||
        creator.artStyle.toLowerCase().includes(cleanQuery));
    const matchesCreation =
      linkedCreation &&
      (linkedCreation.title.toLowerCase().includes(cleanQuery) ||
        linkedCreation.description.toLowerCase().includes(cleanQuery) ||
        linkedCreation.category.toLowerCase().includes(cleanQuery) ||
        linkedCreation.style.toLowerCase().includes(cleanQuery));

    return matchesText || matchesCreator || matchesCreation;
  });

  // Creators near user (matching locality or region)
  const userLocality = activeProfile?.locality || 'Bengaluru';
  const userRegion = activeProfile?.region || 'Karnataka';

  const nearbyCreators = creators.filter(
    (c) =>
      c.id !== activeProfile?.id &&
      (c.locality.toLowerCase() === userLocality.toLowerCase() ||
        c.region.toLowerCase() === userRegion.toLowerCase())
  );

  // Other recommendations if nearby list is short
  const recommendedCreators = nearbyCreators.length > 0 ? nearbyCreators : creators.slice(0, 4);

  // User's onboarding location & art discipline for Active Regional Circles
  // Every profile created has 3 circles: country, state, district as permutation & combination
  const regionalCircles = getRegionalCirclesForCreator(activeProfile);
  const userDiscipline: CreativeCategory = activeProfile?.primaryCategory || 'Music';
  const disciplineName = getDisciplineDisplayName(userDiscipline, activeProfile?.artStyle);
  const userCountry = activeProfile?.country || 'India';
  const userState = formatStateName(activeProfile?.state, activeProfile?.region);
  const userDistrict = formatDistrictName(activeProfile?.district, activeProfile?.locality);

  // Users can only explore preseeded circles based on onboarding location & discipline
  const displayedRegionalCircles = regionalCircles;

  const handleCommentSubmit = (postId: string) => {
    if (!currentUser) {
      setActiveModal('create-post');
      return;
    }
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput({ ...commentInput, [postId]: '' });
  };

  return (
    <div
      className={`min-h-screen py-8 transition-colors duration-300 ${
        isLoggedOut ? 'bg-slate-50 text-slate-900' : 'bg-[#090b10] text-neutral-100'
      }`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Feed Column (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Top header with post trigger */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1
                  className={`font-display text-2xl sm:text-3xl font-bold tracking-tight ${
                    isLoggedOut ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  AO Wall
                </h1>
                <p className={`text-xs mt-0.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                  {currentUser
                    ? 'Chronological creative stream from minds you follow'
                    : 'Discover public releases, creations, and updates from independent artists'}
                </p>
              </div>

              {/* Segmented Filter Control - Only shown when logged in */}
              {currentUser && (
                <div
                  className={`flex items-center gap-1 p-1 rounded-xl border ${
                    isLoggedOut
                      ? 'bg-slate-100 border-slate-200'
                      : 'bg-[#131722] border-[#222838]'
                  }`}
                >
                  <button
                    onClick={() => setFilterMode('following')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      filterMode === 'following'
                        ? isLoggedOut
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-[#1e2434] text-white shadow-sm'
                        : isLoggedOut
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {t('filter_following')} ({followedCreatorIds.length})
                  </button>
                  <button
                    onClick={() => setFilterMode('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      filterMode === 'all'
                        ? isLoggedOut
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-[#1e2434] text-white shadow-sm'
                        : isLoggedOut
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {t('filter_all')}
                  </button>
                  <button
                    onClick={() => setFilterMode('saved')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      filterMode === 'saved'
                        ? isLoggedOut
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'bg-[#1e2434] text-white shadow-sm'
                        : isLoggedOut
                        ? 'text-slate-500 hover:text-slate-900'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{t('filter_saved')}</span>
                    {bookmarkedPostIds.length > 0 && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                          filterMode === 'saved'
                            ? 'bg-amber-400/20 text-amber-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {bookmarkedPostIds.length}
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Quick Post Box (logged in) or Welcome Banner (logged out) */}
            {currentUser ? (
              <div
                className={`rounded-2xl border p-4 shadow-lg transition-all ${
                  isLoggedOut
                    ? 'bg-white border-slate-200 shadow-slate-200/50'
                    : 'bg-[#131722] border-[#222838] shadow-black/35 ring-1 ring-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={
                      activeProfile?.avatar ||
                      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                    }
                    alt="Avatar"
                    className="h-12 w-12 rounded-xl object-cover border-2 border-cyan-500/40 shadow-md shrink-0"
                  />
                  <button
                    onClick={() => setActiveModal('create-post')}
                    className={`flex-1 text-left rounded-xl border px-4 py-3 text-xs transition-colors ${
                      isLoggedOut
                        ? 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-800'
                        : 'border-[#222838] bg-[#0c0f16] text-neutral-400 hover:border-cyan-500/50 hover:text-neutral-200'
                    }`}
                  >
                    Share what you're working on in your studio today...
                  </button>
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 px-3.5 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 transition-all shrink-0"
                  >
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Work</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Standardized Single Snippet for Logged-Out Visitors */
              <div
                className={`rounded-2xl border p-5 sm:p-6 shadow-md transition-all ${
                  isLoggedOut
                    ? 'bg-white border-slate-200 shadow-slate-200/50 text-slate-900'
                    : 'bg-[#131722] border-[#222838] shadow-black/35 text-white ring-1 ring-white/[0.04]'
                }`}
              >
                {/* Header: Welcome & Community CTA */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-inherit">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                      <span className="text-[11px] font-bold text-cyan-500 uppercase tracking-wider">
                        Welcome to Artistocean
                      </span>
                    </div>
                    <h2
                      className={`font-display text-base sm:text-lg font-bold mt-1 tracking-tight ${
                        isLoggedOut ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      Discover, Follow & Chat with Independent Artists
                    </h2>
                    <p className={`text-xs mt-1 max-w-xl ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                      Explore original work from independent creators, or sign in to share your studio updates on the AO Wall.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setActiveModal('login')}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all shadow-sm ${
                        isLoggedOut
                          ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800'
                          : 'border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-white'
                      }`}
                    >
                      Log In
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal('onboarding')}
                      className="rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
                    >
                      Sign Up
                    </button>
                  </div>
                </div>

                {/* Integrated Post Prompt Row */}
                <div className="pt-4 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isLoggedOut
                        ? 'bg-slate-100 border-slate-200 text-slate-400'
                        : 'bg-[#0c0f16] border-[#1d2332] text-neutral-400'
                    }`}
                  >
                    <User className="h-5 w-5" />
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModal('create-post')}
                    className={`flex-1 text-left rounded-xl border px-4 py-2.5 text-xs transition-all flex items-center justify-between group ${
                      isLoggedOut
                        ? 'border-slate-200 bg-slate-50 hover:border-cyan-500/50 hover:bg-slate-100/80 text-slate-500'
                        : 'border-[#1d2332] bg-[#0c0f16] hover:border-cyan-500/50 hover:bg-[#10141e] text-neutral-400'
                    }`}
                  >
                    <span className="truncate">Share what you're working on in your studio today...</span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20 shrink-0 ml-2">
                      <Lock className="h-3 w-3" />
                      Sign in to post
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('create-post')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95 shrink-0"
                    title="Post on AO Wall"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Post</span>
                  </button>
                </div>
              </div>
            )}

            {/* Active Search Banner when wallSearchQuery is present */}
            {wallSearchQuery && (
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 text-cyan-200 shadow-md">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-500/20 text-cyan-300">
                    <Search className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 text-xs">
                    <span>Searching AO Wall for </span>
                    <span className="font-bold text-white underline">"{wallSearchQuery}"</span>
                    <span className="text-cyan-400 ml-1.5 font-mono">
                      ({displayedPosts.length} {displayedPosts.length === 1 ? 'post' : 'posts'} found)
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setWallSearchQuery('')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-900/60 hover:bg-cyan-800 border border-cyan-500/30 text-xs font-semibold text-cyan-100 hover:text-white transition-colors shrink-0"
                  title="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
              </div>
            )}

            {/* Feed Stream */}
            {displayedPosts.length === 0 ? (
              <div className="space-y-6">
                {wallSearchQuery ? (
                  <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-8 text-center space-y-3">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-800 text-neutral-400">
                      <Search className="h-6 w-6 text-cyan-400" />
                    </div>
                    <h3 className="font-display font-bold text-white text-base">
                      No posts found matching "{wallSearchQuery}"
                    </h3>
                    <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                      We couldn't find any posts or creative works matching this keyword on the AO Wall.
                    </p>
                    <div className="flex items-center justify-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setWallSearchQuery('')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
                      >
                        Clear Search Filter
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentView('discover')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-neutral-950 transition-colors"
                      >
                        Explore Artists in Discover
                      </button>
                    </div>
                  </div>
                ) : filterMode === 'saved' ? (
                  <div
                    className={`rounded-2xl border p-8 text-center space-y-3 ${
                      isLoggedOut
                        ? 'bg-white border-slate-200 text-slate-800'
                        : 'border-[#222838] bg-[#131722] text-neutral-200'
                    }`}
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/10 text-amber-400 border border-amber-400/20">
                      <Bookmark className="h-6 w-6" />
                    </div>
                    <h3 className={`font-display font-bold text-base ${isLoggedOut ? 'text-slate-900' : 'text-white'}`}>
                      No saved creations yet
                    </h3>
                    <p className={`text-xs max-w-sm mx-auto ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                      Tap the Bookmark icon on any post on the AO Wall to save your favorite independent tracks, art releases, and poetry.
                    </p>
                    <button
                      onClick={() => setFilterMode('all')}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95"
                    >
                      <span>Explore All Recent Posts</span>
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-8 text-center">
                    <Compass className="mx-auto h-9 w-9 text-neutral-600 mb-2" />
                    <h3 className="font-display font-bold text-white text-base">
                      No posts in your following feed yet
                    </h3>
                    <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                      Follow creators below to see their releases, works-in-progress, and thoughts.
                    </p>
                    <button
                      onClick={() => setFilterMode('all')}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400"
                    >
                      <span>Explore All Recent Posts</span>
                    </button>
                  </div>
                )}

                <div>
                  <h4 className="font-display font-bold text-white text-sm mb-4">
                    Featured Creators to Follow
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {creators.slice(0, 4).map((c) => (
                      <CreatorCard key={c.id} creator={c} />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {displayedPosts.map((post) => {
                  const author = creators.find((c) => c.id === post.creatorId);
                  const isLiked = likedPostIds.includes(post.id);
                  const linkedCreation = creations.find((c) => c.id === post.creationId);

                  if (!author) return null;

                  return (
                    <article
                      key={post.id}
                      className={`rounded-2xl border p-5 sm:p-6 space-y-4.5 transition-all duration-200 ${
                        isLoggedOut
                          ? 'border-slate-200/90 bg-white shadow-sm hover:shadow-md hover:border-cyan-500/40 text-slate-900'
                          : 'border-[#222838] bg-[#131722] shadow-xl shadow-black/40 hover:border-cyan-500/40 text-neutral-100 ring-1 ring-white/[0.04]'
                      }`}
                    >
                      {/* Author Header */}
                      <div className="flex items-center justify-between">
                        <div
                          onClick={() => navigateToProfile(author.id)}
                          className="flex items-center gap-3.5 cursor-pointer group"
                        >
                          <img
                            src={author.avatar}
                            alt={author.name}
                            className={`h-13 w-13 rounded-2xl object-cover border-2 shadow-md transition-all shrink-0 group-hover:scale-105 ${
                              isLoggedOut
                                ? 'border-slate-200 group-hover:border-cyan-500'
                                : 'border-neutral-700 group-hover:border-cyan-400'
                            }`}
                          />
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`font-display font-bold text-sm sm:text-base transition-colors ${
                                  isLoggedOut
                                    ? 'text-slate-900 group-hover:text-cyan-600'
                                    : 'text-white group-hover:text-cyan-400'
                                }`}
                              >
                                {author.artistName}
                              </span>
                              {author.verificationStatus === 'verified' && (
                                <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 inline shrink-0" />
                              )}
                              <span className="text-neutral-500 text-[11px]">·</span>
                              <span
                                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                  isLoggedOut
                                    ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                                    : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                }`}
                              >
                                {author.primaryCategory}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                isLoggedOut ? 'text-slate-500' : 'text-neutral-400'
                              }`}
                            >
                              📍 {author.locality}, {author.region} · {new Date(post.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {author.id !== activeProfile?.id && (
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                setActiveModal('create-post');
                                return;
                              }
                              toggleFollow(author.id);
                            }}
                            className={`text-xs font-semibold px-3 py-1 rounded-full border transition-all ${
                              isFollowing(author.id)
                                ? isLoggedOut
                                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                                  : 'bg-neutral-800 border-neutral-700 text-neutral-300'
                                : 'border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10'
                            }`}
                          >
                            {isFollowing(author.id) ? 'Following' : '+ Follow'}
                          </button>
                        )}
                      </div>

                      {/* Post Text */}
                      <p
                        className={`text-sm sm:text-[15px] leading-relaxed font-normal ${
                          isLoggedOut ? 'text-slate-800' : 'text-neutral-100'
                        }`}
                      >
                        {post.text}
                      </p>

                      {/* Full-Width Post Image */}
                      {post.mediaUrl && (
                        <div
                          className={`-mx-5 sm:-mx-6 overflow-hidden border-y transition-all ${
                            isLoggedOut ? 'border-slate-200/90 bg-slate-100' : 'border-[#1e2536] bg-[#0c0f16]'
                          }`}
                        >
                          <div
                            className="relative group cursor-pointer"
                            onClick={() => linkedCreation && setSelectedCreation(linkedCreation)}
                          >
                            <img
                              src={post.mediaUrl}
                              alt="Post media"
                              className="w-full max-h-[560px] sm:max-h-[640px] object-cover hover:scale-[1.01] transition-transform duration-300"
                            />
                            {linkedCreation && linkedCreation.category === 'Music' && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/25 transition-colors">
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500 text-neutral-950 shadow-2xl group-hover:scale-110 transition-transform">
                                  <Play className="h-6 w-6 fill-current translate-x-0.5" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Linked Creation Release Bar (if attached) */}
                      {linkedCreation && (
                        <div
                          onClick={() => setSelectedCreation(linkedCreation)}
                          className={`cursor-pointer group flex items-center justify-between gap-3.5 rounded-xl border p-3.5 transition-all ${
                            isLoggedOut
                              ? 'border-slate-200 bg-slate-50/90 hover:border-cyan-500/40 hover:bg-slate-100/90 shadow-sm'
                              : 'border-[#1e2536] bg-[#0c0f16] hover:border-cyan-500/40 hover:bg-[#10141e] shadow-inner'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                              <span>Creation Release</span>
                              <span>·</span>
                              <span>{linkedCreation.year}</span>
                              <span>·</span>
                              <span>{linkedCreation.style}</span>
                            </div>
                            <h4
                              className={`font-display font-bold text-sm truncate transition-colors ${
                                isLoggedOut
                                  ? 'text-slate-900 group-hover:text-cyan-600'
                                  : 'text-white group-hover:text-cyan-400'
                              }`}
                            >
                              {linkedCreation.title}
                            </h4>
                            <p className={`text-xs line-clamp-1 mt-0.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                              {linkedCreation.description}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-cyan-400 shrink-0 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            <span>View Work</span>
                            <ArrowRight className="h-3 w-3" />
                          </span>
                        </div>
                      )}

                      {/* Post Actions: Like, Comment, Reach, Share */}
                      <div
                        className={`flex items-center justify-between pt-3 border-t text-xs ${
                          isLoggedOut ? 'border-slate-100 text-slate-500' : 'border-[#1e2536] text-neutral-400'
                        }`}
                      >
                        <div className="flex items-center gap-4 sm:gap-6">
                          {/* Likes Count */}
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                setActiveModal('create-post');
                                return;
                              }
                              toggleLikePost(post.id);
                            }}
                            className={`flex items-center gap-1.5 transition-colors ${
                              isLiked ? 'text-rose-500 font-bold' : isLoggedOut ? 'hover:text-slate-900' : 'hover:text-white'
                            }`}
                            title={isLiked ? "Unlike post" : "Like post"}
                          >
                            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                            <span className="font-mono tabular-nums font-semibold">{post.likesCount}</span>
                          </button>

                          {/* Comments Count */}
                          <div className="flex items-center gap-1.5" title={`${post.commentsCount} comments`}>
                            <MessageSquare className="h-4 w-4" />
                            <span className="font-mono tabular-nums font-semibold">{post.commentsCount}</span>
                          </div>

                          {/* Reach Metric */}
                          <div
                            className="flex items-center gap-1.5 cursor-default group"
                            title={`${(post.reachCount || 640).toLocaleString()} reach impressions on AO Wall`}
                          >
                            <Eye className="h-4 w-4 text-cyan-500/80 group-hover:text-cyan-400 transition-colors" />
                            <span className="font-mono tabular-nums font-semibold text-inherit">
                              {(post.reachCount || 640) >= 1000
                                ? ((post.reachCount || 640) / 1000).toFixed(1) + 'k'
                                : (post.reachCount || 640).toLocaleString()}
                            </span>
                            <span className="text-[11px] opacity-75 hidden sm:inline">{t('reach_label')}</span>
                          </div>
                        </div>

                        {/* Action buttons right: Bookmark & Share */}
                        <div className="flex items-center gap-1 sm:gap-2">
                          {/* Bookmark Button */}
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                setActiveModal('create-post');
                                return;
                              }
                              toggleBookmarkPost(post.id);
                            }}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                              isBookmarkedPost(post.id)
                                ? 'text-amber-400 bg-amber-400/10 border border-amber-400/25 font-semibold'
                                : isLoggedOut
                                ? 'hover:text-slate-900 hover:bg-slate-100'
                                : 'hover:text-white hover:bg-neutral-800/60'
                            }`}
                            title={
                              isBookmarkedPost(post.id)
                                ? 'Remove from saved bookmarks'
                                : currentUser
                                ? 'Bookmark post'
                                : 'Log in to bookmark'
                            }
                          >
                            <Bookmark
                              className={`h-4 w-4 ${
                                isBookmarkedPost(post.id) ? 'fill-amber-400 text-amber-400' : ''
                              }`}
                            />
                            <span className="hidden sm:inline text-xs">
                              {isBookmarkedPost(post.id) ? t('saved_button') : t('save_button')}
                            </span>
                          </button>

                          {/* Share Button - Restrict to login/signup when logged out */}
                          <button
                            onClick={() => {
                              if (!currentUser) {
                                setActiveModal('create-post');
                                return;
                              }
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(window.location.href);
                                showToast('Post link copied to clipboard');
                              }
                            }}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                              isLoggedOut
                                ? 'hover:text-slate-900 hover:bg-slate-100'
                                : 'hover:text-white hover:bg-neutral-800/60'
                            }`}
                            title={currentUser ? "Share post" : "Log in to share"}
                          >
                            <Share2 className="h-4 w-4" />
                            <span className="hidden sm:inline text-xs">{t('share_button')}</span>
                          </button>
                        </div>
                      </div>

                      {/* Comments List */}
                      {post.comments && post.comments.length > 0 && (
                        <div
                          className={`space-y-2 pt-3 border-t ${
                            isLoggedOut ? 'border-slate-100' : 'border-[#1e2536]'
                          }`}
                        >
                          {post.comments.map((comment) => (
                            <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                              <img
                                src={comment.userAvatar}
                                alt={comment.userName}
                                className="h-7 w-7 rounded-lg object-cover mt-0.5 border border-inherit shrink-0"
                              />
                              <div
                                className={`rounded-xl px-3.5 py-2.5 flex-1 ${
                                  isLoggedOut
                                    ? 'bg-slate-100 text-slate-800 border border-slate-200/70'
                                    : 'bg-[#0c0f16] text-neutral-200 border border-[#1e2536]'
                                }`}
                              >
                                <span
                                  className={`font-semibold mr-2 ${
                                    isLoggedOut ? 'text-slate-900' : 'text-white'
                                  }`}
                                >
                                  {comment.userName}
                                </span>
                                <span className={isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}>
                                  {comment.text}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Comment input */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          value={commentInput[post.id] || ''}
                          onChange={(e) =>
                            setCommentInput({ ...commentInput, [post.id]: e.target.value })
                          }
                          onFocus={() => {
                            if (!currentUser) {
                              setActiveModal('create-post');
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleCommentSubmit(post.id);
                          }}
                          placeholder={
                            currentUser
                              ? "Write a supportive comment or critique..."
                              : "Log in or sign up to comment..."
                          }
                          className={`flex-1 rounded-xl border px-3.5 py-2 text-xs focus:outline-none transition-colors ${
                            isLoggedOut
                              ? 'border-slate-200 bg-slate-50 text-slate-900 placeholder-slate-400 focus:border-cyan-500'
                              : 'border-[#1e2536] bg-[#0c0f16] text-white placeholder-neutral-500 focus:border-cyan-500'
                          }`}
                        />
                        <button
                          onClick={() => handleCommentSubmit(post.id)}
                          className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                            isLoggedOut
                              ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                              : 'bg-[#1e2536] hover:bg-[#283248] text-neutral-200'
                          }`}
                        >
                          Post
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Sidebar: Separate, Distinct Items */}
          <div className="lg:col-span-4 space-y-6">
            {/* Sidebar Item 1: Creators Near You */}
            <div
              className={`rounded-2xl border p-5 space-y-4 shadow-lg transition-all ${
                isLoggedOut
                  ? 'bg-white border-slate-200 shadow-slate-200/50'
                  : 'bg-[#131722] border-[#222838] shadow-black/35 ring-1 ring-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-inherit">
                <div>
                  <h3
                    className={`font-display font-bold text-sm ${
                      isLoggedOut ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    Creators Near You
                  </h3>
                  <p className={`text-[11px] mt-0.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    {userLocality} · {userRegion}
                  </p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>

              {/* Separated Individual Creator Cards */}
              <div className="space-y-2.5">
                {recommendedCreators.map((creator) => (
                  <div
                    key={creator.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-3 transition-all hover:border-cyan-500/40 hover:scale-[1.01] ${
                      isLoggedOut
                        ? 'bg-slate-50/80 border-slate-200/90 shadow-sm'
                        : 'bg-[#0c0f16] border-[#1d2332] shadow-sm'
                    }`}
                  >
                    {/* Creator Avatar & Info */}
                    <div
                      onClick={() => navigateToProfile(creator.id)}
                      className="flex items-center gap-3 min-w-0 cursor-pointer group flex-1"
                    >
                      <div className="relative shrink-0">
                        <img
                          src={creator.avatar}
                          alt={creator.name}
                          className="h-11 w-11 rounded-xl object-cover border border-neutral-700/60 shadow-sm group-hover:scale-105 transition-transform"
                        />
                        {creator.tier === 'prime' && (
                          <span className="absolute -bottom-1 -right-1 rounded-full bg-cyan-500 px-1 py-0.2 text-[8px] font-extrabold text-black">
                            ★
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 truncate">
                          <h4
                            className={`font-semibold text-xs truncate transition-colors ${
                              isLoggedOut
                                ? 'text-slate-900 group-hover:text-cyan-600'
                                : 'text-white group-hover:text-cyan-400'
                            }`}
                          >
                            {creator.artistName}
                          </h4>
                          {creator.verificationStatus === 'verified' && (
                            <CheckCircle2 className="h-3 w-3 text-cyan-400 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-neutral-400 mt-0.5 truncate">
                          <span className="text-cyan-400 font-medium">{creator.primaryCategory}</span>
                          <span>•</span>
                          <span className="truncate">{creator.locality}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Buttons */}
                    {isLoggedOut ? (
                      <button
                        onClick={() => setActiveModal('login')}
                        className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-cyan-500/40 text-cyan-500 hover:bg-cyan-500/10 transition-all shrink-0"
                        title="Sign in to follow"
                      >
                        + Follow
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => openChatWithCreator(creator.id)}
                          className="p-1.5 rounded-lg border border-[#1d2332] bg-[#131722] hover:bg-[#1a2030] text-neutral-300 hover:text-cyan-300 transition-colors"
                          title={`Message ${creator.artistName}`}
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => toggleFollow(creator.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                            isFollowing(creator.id)
                              ? 'bg-[#1e2434] border-[#293246] text-neutral-300'
                              : 'border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10'
                          }`}
                        >
                          {isFollowing(creator.id) ? 'Following' : '+ Follow'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentView('discover')}
                className={`w-full py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                  isLoggedOut
                    ? 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    : 'border-[#222838] hover:bg-[#181d2a] text-neutral-300 hover:text-white'
                }`}
              >
                <span>Explore all creators in Discover</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Sidebar Item 2: Active Regional Circles */}
            <div
              className={`rounded-2xl border p-5 space-y-4 shadow-lg transition-all ${
                isLoggedOut
                  ? 'bg-white border-slate-200 shadow-slate-200/50'
                  : 'bg-[#131722] border-[#222838] shadow-black/35 ring-1 ring-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-inherit">
                <div>
                  <h3
                    className={`font-display font-bold text-sm ${
                      isLoggedOut ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    Active Regional Circles
                  </h3>
                  <p className={`text-[11px] mt-0.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    {disciplineName} · {userDistrict}, {userState}, {userCountry}
                  </p>
                </div>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <Users className="h-4 w-4" />
                </div>
              </div>

              {/* Separated Individual Circle Cards */}
              <div className="space-y-2.5">
                {displayedRegionalCircles.map((circle) => (
                  <div
                    key={circle.id}
                    onClick={() => navigateToCircle(circle.id, circle)}
                    className={`cursor-pointer group flex items-center justify-between p-3 rounded-xl border transition-all hover:scale-[1.01] ${
                      isLoggedOut
                        ? 'bg-slate-50/80 border-slate-200/90 hover:border-cyan-500/40 shadow-sm'
                        : 'bg-[#0c0f16] border-[#1d2332] hover:border-cyan-500/40 hover:bg-[#10141e] shadow-sm'
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-md font-semibold ${
                            circle.levelLabel === 'India (Default)'
                              ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20'
                              : circle.levelLabel === 'State Circle'
                              ? 'bg-violet-500/10 text-violet-500 border border-violet-500/20'
                              : circle.levelLabel === 'District Circle'
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                          }`}
                        >
                          {circle.levelLabel}
                        </span>
                      </div>
                      <h4
                        className={`font-semibold text-xs truncate transition-colors ${
                          isLoggedOut ? 'text-slate-900 group-hover:text-cyan-600' : 'text-white group-hover:text-cyan-400'
                        }`}
                      >
                        {circle.name}
                      </h4>
                      <p className={`text-[10px] mt-0.5 truncate ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                        {circle.memberCount.toLocaleString()} creators · <span className="text-cyan-400 font-medium">{circle.category}</span>
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-neutral-400 group-hover:translate-x-1 group-hover:text-cyan-400 transition-all shrink-0" />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCurrentView('circles')}
                className={`w-full py-2 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                  isLoggedOut
                    ? 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    : 'border-[#222838] hover:bg-[#181d2a] text-neutral-300 hover:text-white'
                }`}
              >
                <span>Browse all regional circles</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            {/* Sidebar Item 3: Filter AO Wall by Discipline */}
            <div
              className={`rounded-2xl border p-5 space-y-3.5 shadow-lg transition-all ${
                isLoggedOut
                  ? 'bg-white border-slate-200 shadow-slate-200/50'
                  : 'bg-[#131722] border-[#222838] shadow-black/35 ring-1 ring-white/[0.03]'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-inherit">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-amber-400" />
                  <h3
                    className={`font-display font-bold text-sm ${
                      isLoggedOut ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    Disciplines on AO Wall
                  </h3>
                </div>
                {wallSearchQuery && (
                  <button
                    onClick={() => setWallSearchQuery('')}
                    className="text-[10px] font-semibold text-cyan-400 hover:underline"
                  >
                    Clear Filter
                  </button>
                )}
              </div>

              {/* Separated Discipline Filter Pills */}
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1">
                {[
                  'Music',
                  'Visual Art',
                  'Photography',
                  'Writing',
                  'Dance',
                  'Film',
                  'Digital/IT',
                  'Content Creator',
                  'Makup Artist',
                  'Cheff',
                  'Theatre',
                  'Craft',
                  'Design',
                  'Other',
                ].map((category) => {
                  const isSelected = wallSearchQuery.toLowerCase() === category.toLowerCase();
                  return (
                    <button
                      key={category}
                      onClick={() => setWallSearchQuery(isSelected ? '' : category)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                        isSelected
                          ? 'bg-cyan-500 text-neutral-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                          : isLoggedOut
                          ? 'bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 border-slate-200 text-slate-700'
                          : 'bg-[#0c0f16] hover:bg-[#161c28] hover:text-cyan-300 border-[#1d2332] text-neutral-300'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Item 4: AO Wall Creator Tips */}
            <div
              className={`rounded-2xl border p-4.5 space-y-2.5 shadow-lg transition-all ${
                isLoggedOut
                  ? 'bg-cyan-50/50 border-cyan-200 text-slate-800'
                  : 'bg-[#131722]/80 border-[#222838] text-neutral-300'
              }`}
            >
              <div className="flex items-center gap-2 text-cyan-400">
                <Lightbulb className="h-4 w-4" />
                <span className="font-display font-bold text-xs uppercase tracking-wider">
                  AO Wall Creator Guide
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${isLoggedOut ? 'text-slate-600' : 'text-neutral-400'}`}>
                Share works-in-progress, raw rehearsal clips, or release announcements. Link your creations directly to build a permanent studio archive.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
