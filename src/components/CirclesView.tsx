import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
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
  ShieldCheck,
  UserCheck,
  Layers,
  MapPin,
  Send,
  Image as ImageIcon,
  Globe2,
} from 'lucide-react';
import { getCreatorRegionalCircles } from '../utils/circleUtils';
import {
  buildUnifiedPostsStream,
  extractCreationIdFromShowcasePostId,
} from '../utils/wallFeedUtils';
import { getUserPersona } from '../utils/userPersona';
import { AoWallPostCard } from './AoWallPostCard';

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
    navigateToCircle,
    setSelectedCreation,
    addPost,
    addComment,
    toggleLikePost,
    likedPostIds,
    likedCreationIds,
    bookmarkedPostIds,
    toggleBookmarkPost,
    toggleFollow,
    isFollowing,
    showToast,
    t,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [circlePostText, setCirclePostText] = useState('');
  const [circlePostMediaUrl, setCirclePostMediaUrl] = useState('');
  const [showMediaInput, setShowMediaInput] = useState(false);
  const [circleContentFilter, setCircleContentFilter] = useState<'all' | 'showcase' | 'community'>('all');
  const [commentInput, setCommentInput] = useState<Record<string, string>>({});

  const requireAuthForAction = (actionName: string): boolean => {
    if (!currentUser) {
      setActiveModal('login');
      showToast(`Please sign in or create an account to ${actionName}.`);
      return false;
    }
    return true;
  };

  const handleCircleCommentSubmit = (postId: string) => {
    if (!requireAuthForAction('comment')) return;
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput((prev) => ({ ...prev, [postId]: '' }));
  };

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
    return 'Guest Artist';
  }, [currentUser, activeProfile, creators]);

  const isArtExplorerUser = activeArtist?.userType === 'Art Explorer';

  // Active user's disciplines selected during onboarding or added in profile
  // Professional Artists & Art Students have strictly 1 primary discipline (3 regional circles);
  // Art Explorers may have multiple selected disciplines (3 regional circles per discipline).
  const userDisciplines = useMemo<CreativeCategory[]>(() => {
    if (!activeArtist) return ['Music'];
    const cats: CreativeCategory[] = [];
    if (isArtExplorerUser) {
      if (activeArtist.categories && Array.isArray(activeArtist.categories) && activeArtist.categories.length > 0) {
        cats.push(...activeArtist.categories);
      } else if (activeArtist.primaryCategory) {
        cats.push(activeArtist.primaryCategory);
      }
    } else if (activeArtist.primaryCategory) {
      cats.push(activeArtist.primaryCategory);
    } else if (activeArtist.categories && Array.isArray(activeArtist.categories) && activeArtist.categories.length > 0) {
      cats.push(activeArtist.categories[0]);
    }
    const unique = Array.from(new Set(cats.filter(Boolean)));
    return unique.length > 0 ? unique : ['Music'];
  }, [activeArtist, isArtExplorerUser]);

  // Compute strictly this user's assigned preseeded regional circles (India, State, District — 3 per discipline)
  const artistRegionalCircles = useMemo(
    () => getCreatorRegionalCircles(activeArtist),
    [activeArtist]
  );

  // Strictly show ONLY the user's assigned regional circles (never append unrelated global circles like Mumbai -> Music Circle)
  const combinedCircles = useMemo(() => {
    const map = new Map<string, Circle>();
    for (const c of artistRegionalCircles) {
      if (userDisciplines.includes(c.category)) {
        map.set(c.id, c);
      }
    }
    return Array.from(map.values());
  }, [artistRegionalCircles, userDisciplines]);

  // If a circle is actively selected, show Circle Detail View (fallback to context circles for direct circle navigation)
  const activeCircle =
    combinedCircles.find((c) => c.id === selectedCircleId) ||
    circles.find((c) => c.id === selectedCircleId);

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

    const unifiedCircleEntries = buildUnifiedPostsStream({
      posts,
      creations,
      creators,
      targetCircle: activeCircle,
      deduplicateByCreationId: true,
    });

    const filteredCircleEntries = unifiedCircleEntries.filter((entry) => {
      if (circleContentFilter === 'showcase') {
        return Boolean(entry.linkedCreation || entry.post.postType === 'creation');
      }
      if (circleContentFilter === 'community') {
        return !entry.linkedCreation && entry.post.postType !== 'creation';
      }
      return true;
    });

    const showcaseCount = unifiedCircleEntries.filter(
      (e) => Boolean(e.linkedCreation || e.post.postType === 'creation')
    ).length;
    const communityCount = unifiedCircleEntries.length - showcaseCount;

    const handlePublishCirclePost = (e: React.FormEvent) => {
      e.preventDefault();
      if (!requireAuthForAction('publish posts in this circle')) return;
      const cleanText = circlePostText.trim();
      if (!cleanText) {
        showToast('Write a message to publish to this circle.');
        return;
      }
      addPost(
        cleanText,
        circlePostMediaUrl.trim() || undefined,
        undefined,
        activeCircle.id,
        activeCircle.name,
        activeCircle.category,
        'artist'
      );
      setCirclePostText('');
      setCirclePostMediaUrl('');
      setShowMediaInput(false);
    };

    return (
      <div
        className="min-h-screen text-slate-900 pb-20 transition-colors duration-300"
        style={{ backgroundColor: currentUser ? persona.pageBg : '#F8F6F1' }}
      >
        {/* Circle Cover Banner */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 overflow-hidden shadow-sm">
          <img
            src={resolveSafeImageUrl(activeCircle.coverImage)}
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Left Column: About & Rules */}
            <div className="lg:col-span-4 space-y-5">
              <div className="ao-main-card-compact">
                <div className="ao-card-ribbon" />
                <div className="p-5 space-y-2.5">
                  <h3 className="font-display font-bold text-[#0B1E38] text-sm">About This Circle</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeCircle.description}
                  </p>
                </div>
              </div>

              {activeCircle.rules && (
                <div className="ao-main-card-compact">
                  <div className="ao-card-ribbon" />
                  <div className="p-5 space-y-2.5">
                    <h3 className="font-display font-bold text-[#0B1E38] text-sm">Circle Principles</h3>
                    <ul className="space-y-2 text-xs text-slate-600">
                      {activeCircle.rules.map((rule, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle className="h-3.5 w-3.5 text-[#0B556A] shrink-0 mt-0.5" />
                          <span>{rule}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {/* Members Preview */}
              <div className="ao-main-card-compact">
                <div className="ao-card-ribbon" />
                <div className="p-5 space-y-3">
                  <h3 className="font-display font-bold text-[#0B1E38] text-sm">
                    Active Creators in Circle ({circleMembers.length})
                  </h3>
                  <div className="space-y-2">
                    {circleMembers.map((member) => (
                      <div
                        key={member.id}
                        onClick={() => navigateToProfile(member.id)}
                        className="ao-sub-panel cursor-pointer flex items-center justify-between p-2.5 hover:border-stone-300 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-0.5 rounded-xl bg-white border border-stone-200/90 shrink-0">
                            <img
                              src={resolveSafeImageUrl(member.avatar)}
                              alt={member.name}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display font-bold text-[#0B1E38] text-xs truncate">{member.artistName}</div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate">{member.primaryCategory} · {member.locality}</div>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-[#0B556A] shrink-0 ml-2">View →</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Unified Circle Posts Stream (Composer + All Circle & Showcase Posts) */}
            <div className="lg:col-span-8 space-y-5">
              {/* Inline Circle Post Composer */}
              <div className="ao-main-card-compact">
                <div className="ao-card-ribbon" />
                <div className="p-4 sm:p-5">
                  {currentUser ? (
                    <form onSubmit={handlePublishCirclePost} className="space-y-3">
                      <div className="flex items-start gap-3">
                        <img
                          src={
                            activeProfile?.avatar ||
                            'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80'
                          }
                          alt={activeProfile?.artistName || currentUser.name}
                          className="h-10 w-10 rounded-xl object-cover border border-stone-200 shrink-0 mt-0.5"
                        />
                        <div className="flex-1 min-w-0 space-y-2">
                          <textarea
                            rows={2}
                            value={circlePostText}
                            onChange={(e) => setCirclePostText(e.target.value)}
                            placeholder={`Publish a post, update, or collaboration invite in ${activeCircle.name}...`}
                            className="w-full rounded-xl border border-stone-200/90 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none resize-none"
                          />
                          {showMediaInput && (
                            <input
                              type="url"
                              value={circlePostMediaUrl}
                              onChange={(e) => setCirclePostMediaUrl(e.target.value)}
                              placeholder="Optional image URL (https://...)"
                              className="w-full rounded-xl border border-stone-200/90 bg-white px-3.5 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0B556A] focus:outline-none"
                            />
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pl-0 sm:pl-13">
                        <div className="flex items-center gap-3 text-xs text-slate-500">
                          <button
                            type="button"
                            onClick={() => setShowMediaInput((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#0B556A] transition-colors cursor-pointer"
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>{showMediaInput ? 'Hide Image URL' : 'Add Image'}</span>
                          </button>
                          <span className="hidden sm:inline text-stone-300" aria-hidden="true">·</span>
                          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#0B556A] font-medium">
                            <Globe2 className="h-3 w-3" />
                            <span>Publishes to {activeCircle.name} &amp; Global AO Wall</span>
                          </span>
                        </div>
                        <button
                          type="submit"
                          disabled={!circlePostText.trim()}
                          className="ao-btn-navy onboarding-white-text inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Publish Post</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <h3 className="font-display font-bold text-sm text-[#0B1E38]">
                          Share a post in {activeCircle.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          Sign in to publish updates, showcase works, and join conversations across this circle and Global AO Wall.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        className="ao-btn-navy onboarding-white-text px-4 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                      >
                        Sign In to Post
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Circle Posts Stream Header & Filter Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-stone-200/80">
                <h3 className="font-display font-bold text-[#0B1E38] text-base flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#0B556A]" />
                  <span>
                    Circle Posts (
                    <span className="font-mono tabular-nums">{filteredCircleEntries.length}</span>)
                  </span>
                </h3>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: `All Posts (${unifiedCircleEntries.length})` },
                      { id: 'showcase', label: `Showcase (${showcaseCount})` },
                      { id: 'community', label: `Updates (${communityCount})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCircleContentFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        circleContentFilter === tab.id
                          ? 'bg-[#0B556A] text-white onboarding-white-text shadow-2xs'
                          : 'bg-white border border-stone-200/90 text-slate-600 hover:text-[#0B1E38]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Unified Posts Presentation */}
              {filteredCircleEntries.length === 0 ? (
                <div className="ao-main-card-compact">
                  <div className="ao-card-ribbon" />
                  <div className="p-10 text-center space-y-2.5">
                    <Compass className="mx-auto h-9 w-9 text-[#0B556A]" />
                    <h4 className="font-display font-bold text-base text-[#0B1E38]">
                      No posts in this view yet
                    </h4>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Publish the first update in {activeCircle.name} above — posts and showcase creations from members in this circle automatically appear here and on Global AO Wall.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {filteredCircleEntries.map((entry) => {
                    const { post, linkedCreation, preSeededCircles } = entry;
                    const fallbackAuthor = entry.author || {
                      id: post.creatorId,
                      userId: post.creatorId,
                      name: activeCircle.creatorName || 'Circle Member',
                      artistName: activeCircle.creatorName || 'Circle Member',
                      avatar:
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
                      bio: '',
                      experienceYears: 0,
                      primaryCategory: activeCircle.category,
                      categories: [activeCircle.category],
                      artStyle: activeCircle.category,
                      creatorType: 'independent' as const,
                      userType: 'Professional Artist' as const,
                      profileType: 'Individual' as const,
                      country: 'India',
                      region: post.state || 'India',
                      locality: post.district || 'India',
                      tier: 'basic' as const,
                      verificationStatus: 'none' as const,
                      isFeatured: false,
                      joinedAt: post.createdAt,
                      stats: {
                        followersCount: 0,
                        followingCount: 0,
                        creationsCount: 0,
                        profileViews: 0,
                      },
                    };
                    const showcaseCreationId = extractCreationIdFromShowcasePostId(post.id);
                    const isLiked = showcaseCreationId
                      ? likedCreationIds.includes(showcaseCreationId)
                      : likedPostIds.includes(post.id);

                    return (
                      <AoWallPostCard
                        key={post.id}
                        post={post}
                        author={fallbackAuthor}
                        linkedCreation={linkedCreation}
                        preSeededCircles={preSeededCircles}
                        currentUser={currentUser}
                        activeProfile={activeProfile}
                        isLiked={isLiked}
                        isBookmarked={bookmarkedPostIds.includes(post.id)}
                        isFollowingAuthor={currentUser ? isFollowing(fallbackAuthor.id) : false}
                        commentInput={commentInput[post.id] || ''}
                        onCommentChange={(val) =>
                          setCommentInput((prev) => ({ ...prev, [post.id]: val }))
                        }
                        onCommentSubmit={() => handleCircleCommentSubmit(post.id)}
                        onToggleLike={() => toggleLikePost(post.id)}
                        onToggleBookmark={() => toggleBookmarkPost(post.id)}
                        onToggleFollow={() => toggleFollow(fallbackAuthor.id)}
                        onSelectCreation={(c) => setSelectedCreation(c)}
                        onNavigateToProfile={(id) => navigateToProfile(id)}
                        onNavigateToCircle={(id, circleObj) => navigateToCircle(id, circleObj)}
                        onRequireAuth={(action) => requireAuthForAction(action)}
                        showToast={showToast}
                        t={t}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise, render full Circles Directory
  return (
    <div
      className="min-h-screen text-slate-900 py-8 sm:py-10 transition-colors duration-300"
      style={{ backgroundColor: currentUser ? persona.pageBg : '#F8F6F1' }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-7">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-0.5">
              Regional &amp; Discipline Guilds
            </p>
            <h1
              className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-4xl text-[#0B556A] tracking-wide break-words"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              &ldquo;{artistDisplayName}&rdquo; Creative Circles
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Niche artist guilds, regional language collectives, and peer feedback circles across India.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="ao-sub-panel inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B1E38]">
              <Compass className="h-4 w-4 text-[#0B556A]" />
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
              className={
                selectedCategory === 'All'
                  ? 'ao-btn-navy onboarding-white-text px-4 py-2 text-xs whitespace-nowrap cursor-pointer'
                  : 'ao-btn-stone px-4 py-2 text-xs whitespace-nowrap cursor-pointer'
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
                className={
                  isSelected
                    ? 'ao-btn-navy onboarding-white-text px-4 py-2 text-xs whitespace-nowrap cursor-pointer'
                    : 'ao-btn-stone px-4 py-2 text-xs whitespace-nowrap cursor-pointer'
                }
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Circles Grid */}
        {filteredCircles.length === 0 ? (
          <div className="ao-main-card">
            <div className="ao-card-ribbon" />
            <div className="p-12 text-center space-y-3">
              <Users className="mx-auto h-10 w-10 text-[#0B556A] mb-2" />
              <h3 className="font-display font-bold text-[#0B1E38] text-base">No creative circles in this discipline</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Circles are preseeded regional collectives for verified creators across India.
              </p>
              <button
                onClick={() => setSelectedCategory('All')}
                className="ao-btn-navy onboarding-white-text mt-3 px-5 py-2.5 text-xs cursor-pointer"
              >
                <span>View All My Disciplines</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCircles.map((circle) => {
              const geo = getCircleGeoBadges(circle);
              return (
                <div
                  key={circle.id}
                  className="ao-main-card-compact group flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:border-stone-300"
                >
                  <div className="ao-card-ribbon" />
                  <div
                    onClick={() => setSelectedCircleId(circle.id)}
                    className="cursor-pointer relative h-40 w-full overflow-hidden bg-[#0B1E38]"
                  >
                    <img
                      src={resolveSafeImageUrl(circle.coverImage)}
                      alt={circle.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/90 via-[#0B1E38]/35 to-[#0B1E38]/15" />

                    {/* Geographic Location Button on top left with MapPin */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCircleId(circle.id);
                      }}
                      className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38]/90 border border-white/20 px-2.5 py-1 text-xs font-bold text-white onboarding-white-text backdrop-blur-md transition-all active:scale-95 z-10 cursor-pointer"
                      title={`Location: ${geo.location} (${geo.level})`}
                    >
                      <MapPin className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                      <span className="text-white font-bold tracking-wide">
                        {geo.location}
                      </span>
                    </button>

                    {/* Discipline Badge on top right */}
                    <span className="absolute top-3 right-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-[#0B1E38] backdrop-blur-md border border-stone-200/80 z-10">
                      {circle.category}
                    </span>

                    {/* Bottom overlay metadata: Member count + Region Level */}
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white onboarding-white-text font-semibold z-10">
                      <div className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-cyan-300" />
                        <span className="font-mono tabular-nums">{circle.memberCount.toLocaleString()} creators</span>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        {geo.level}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="font-display font-bold text-[#0B1E38] group-hover:text-[#0B556A] text-base transition-colors cursor-pointer"
                      >
                        {circle.name}
                      </h3>
                      <p className="mt-2 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {circle.description}
                      </p>
                    </div>

                    {/* Artist & Circle Connection */}
                    <div className="mt-4 pt-3 border-t border-stone-200/80 flex items-center justify-between gap-2">
                      <div
                        onClick={() => {
                          const cr = creators.find(
                            (c) => c.id === circle.creatorId || c.artistName === circle.creatorName
                          );
                          if (cr) navigateToProfile(cr.id);
                        }}
                        className="flex items-center gap-2 min-w-0 cursor-pointer group/artist"
                      >
                        <div className="h-7 w-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 border border-stone-200 bg-[#FAF8F4] text-[#0B556A]">
                          {circle.creatorName.slice(0, 1)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#0B1E38] truncate group-hover/artist:text-[#0B556A] transition-colors">
                            {circle.creatorName}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            Circle Host
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-bold uppercase tracking-wider text-[#A14B0C] shrink-0">
                        {circle.category}
                      </span>
                    </div>

                    <div className="mt-3.5">
                      <button
                        onClick={() => setSelectedCircleId(circle.id)}
                        className="ao-btn-stone w-full py-2.5 px-3 text-xs text-[#0B556A] cursor-pointer"
                      >
                        <span>Explore Circle &amp; Contents</span>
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
