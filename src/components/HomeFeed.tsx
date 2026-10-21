import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorCard } from './CreatorCard';
import { CreativeCategory } from '../types';
import {
  getDisciplineDisplayName,
  formatDistrictName,
  formatStateName,
  RegionalCircle,
  isPostInRegionalCircle,
  isCreationInRegionalCircle,
} from '../utils/circleUtils';
import { INDIA_STATES_DATA, ALL_INDIAN_STATES } from '../data/indiaLocations';
import {
  Heart,
  MessageSquare,
  Share2,
  Sparkles,
  Play,
  PlusCircle,
  MapPin,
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
  UserCheck,
  Eye,
  Bookmark,
  Calendar,
  Megaphone,
  Filter,
  RotateCcw,
  Globe2,
  Shield,
  Palette,
  Theater,
  Camera,
  Music,
  Film,
  BookOpen,
  SlidersHorizontal,
  Check,
} from 'lucide-react';
import { INITIAL_CIRCLES } from '../data/initialData';
import { CirclesWallSidePanel } from './CirclesWallSidePanel';
import { CreatorsNearYouWidget } from './CreatorsNearYouWidget';
import { AoWallPostCard } from './AoWallPostCard';
import { getUserPersona } from '../utils/userPersona';

type WallTab = 'global' | 'circles' | 'following';
type GlobalFilterType = 'all' | 'trending' | 'artists' | 'collectives' | 'institutions' | 'creations' | 'events' | 'announcements';
type CircleDisciplineFilter =
  | 'All Circles'
  | 'My Circles'
  | 'My Disciplines'
  | 'Visual Art'
  | 'Music'
  | 'Dance'
  | 'Theatre'
  | 'Photography'
  | 'Painting'
  | 'Literature'
  | 'Cinema'
  | 'Folk Arts'
  | 'Other disciplines';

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
    likedCreationIds,
    toggleLikeCreation,
    bookmarkedPostIds,
    toggleBookmarkPost,
    isBookmarkedPost,
    setSelectedCreation,
    setActiveModal,
    addComment,
    joinedCircleIds,
    navigateToCircle,
    openChatWithCreator,
    getRegionalCirclesForCreator,
    wallSearchQuery,
    setWallSearchQuery,
    setCurrentView,
    showToast,
    t,
    isArtExplorer,
  } = useApp();

  const isLoggedOut = !currentUser;
  const isLightMode = true; // Follow standard design aesthetics from Logged out Status across AO Wall
  const activeUserType = activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : (currentUser ? 'Professional Artist' : null));
  const currentPersona = getUserPersona(activeUserType);
  const isArtProfessional =
    (activeProfile?.userType as string) === 'Professional Artist' ||
    (activeProfile?.userType as string) === 'Art Professional';
  const isArtStudent = activeProfile?.userType === 'Art Student';
  const followersCount = activeProfile?.stats?.followersCount || 0;
  const followingCount = followedCreatorIds && followedCreatorIds.length > 0
    ? followedCreatorIds.length
    : (activeProfile?.stats?.followingCount || 0);
  const [isMobileCircleFilterOpen, setIsMobileCircleFilterOpen] = useState(false);

  // 1. Navigation Tab between the 3 independent post walls (feeds)
  const [activeWall, setActiveWall] = useState<WallTab>('global');

  // Global AO Wall Sub-Filter
  const [globalFilter, setGlobalFilter] = useState<GlobalFilterType>('all');

  // Circles AO Wall Filters: Dedicated strictly to user's assigned circles from My Profile > My Circles
  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [circlesContentType, setCirclesContentType] = useState<'all' | 'posts' | 'creations'>('all');
  const [circlesLevelFilter, setCirclesLevelFilter] = useState<'all' | 'country' | 'state' | 'district'>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [circleFilter, setCircleFilter] = useState<CircleDisciplineFilter>('All Circles');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All Districts');
  const [artExplorerCircleMode, setArtExplorerCircleMode] = useState<'all' | 'disciplines' | 'location' | 'combined'>('all');
  const [selectedOnboardingDiscipline, setSelectedOnboardingDiscipline] = useState<string | null>(null);
  const [showAllPreSeededDisciplines, setShowAllPreSeededDisciplines] = useState(false);

  // Following AO Wall Filter
  const [followingSubFilter, setFollowingSubFilter] = useState<'all' | 'saved'>('all');

  // Comment input per post
  const [commentInput, setCommentInput] = useState<{ [key: string]: string }>({});

  // Available districts for the selected state
  const availableDistricts = useMemo(() => {
    if (!selectedState || selectedState === 'All States') return [];
    return INDIA_STATES_DATA[selectedState] || [];
  }, [selectedState]);

  // Handle state change: reset district
  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedDistrict('All Districts');
  };

  // Helper for logged-out action guards
  const requireAuthForAction = (actionName: string): boolean => {
    if (!currentUser) {
      setActiveModal('login');
      showToast(`Please sign in or create an account to ${actionName}.`);
      return false;
    }
    return true;
  };

  const handleCommentSubmit = (postId: string) => {
    if (!requireAuthForAction('comment')) return;
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput({ ...commentInput, [postId]: '' });
  };

  // User's onboarding profile metadata for Circles Feed
  const onboardingDisciplines: CreativeCategory[] = useMemo(() => {
    if (activeProfile?.categories && activeProfile.categories.length > 0) {
      return activeProfile.categories;
    }
    if (activeProfile?.primaryCategory) {
      return [activeProfile.primaryCategory];
    }
    return ['Visual Art', 'Music', 'Photography'];
  }, [activeProfile]);

  const onboardingState = activeProfile?.state || activeProfile?.region || 'Karnataka';
  const onboardingDistrict = activeProfile?.district || activeProfile?.locality || 'Bengaluru Urban';
  const userLocality = activeProfile?.locality || 'Bengaluru';
  const userRegion = activeProfile?.region || 'Karnataka';
  const userState = formatStateName(activeProfile?.state, activeProfile?.region);
  const userDistrict = formatDistrictName(activeProfile?.district, activeProfile?.locality);
  const userDiscipline: CreativeCategory = activeProfile?.primaryCategory || 'Music';
  const disciplineName = getDisciplineDisplayName(userDiscipline, activeProfile?.artStyle);
  const userCountry = activeProfile?.country || 'India';

  // Creators near user (matching locality or region)
  const nearbyCreators = creators.filter(
    (c) =>
      c.id !== activeProfile?.id &&
      (c.locality.toLowerCase() === userLocality.toLowerCase() ||
        c.region.toLowerCase() === userRegion.toLowerCase())
  );
  const recommendedCreators = nearbyCreators.length > 0 ? nearbyCreators : creators.slice(0, 4);
  const displayedRegionalCircles = getRegionalCirclesForCreator(activeProfile);

  // Search query normalization
  const cleanQuery = wallSearchQuery.trim().toLowerCase();

  // =========================================================================
  // 1. GLOBAL AO WALL FEED LOGIC
  // Public discovery feed showcasing content from across the Artistocean ecosystem
  // =========================================================================
  const globalPosts = useMemo(() => {
    return posts.filter((p) => {
      const author = creators.find((c) => c.id === p.creatorId);

      // Sub-filter matching
      if (globalFilter === 'trending') {
        if (!p.isTrending && (p.reachCount || 0) < 2000 && p.likesCount < 50) return false;
      } else if (globalFilter === 'artists') {
        if (p.postType && p.postType !== 'artist') return false;
        if (author?.profileType && author.profileType !== 'Individual') return false;
      } else if (globalFilter === 'collectives') {
        const isCollective =
          p.postType === 'collective' ||
          author?.profileType === 'Collective / Troupe' ||
          author?.profileType === 'Band / Group' ||
          author?.profileType === 'Art Group';
        if (!isCollective) return false;
      } else if (globalFilter === 'institutions') {
        const isInstitution =
          p.postType === 'institution' ||
          author?.profileType === 'Institution' ||
          author?.profileType === 'Art School' ||
          author?.profileType === 'Organization';
        if (!isInstitution) return false;
      } else if (globalFilter === 'creations') {
        if (!p.creationId && p.postType !== 'creation') return false;
      } else if (globalFilter === 'events') {
        if (p.postType !== 'event' && !p.eventDetails) return false;
      } else if (globalFilter === 'announcements') {
        if (p.postType !== 'announcement') return false;
      }

      // Keyword search
      if (!cleanQuery) return true;
      const linkedCreation = creations.find((cr) => cr.id === p.creationId);
      const matchesText = p.text.toLowerCase().includes(cleanQuery);
      const matchesCreator =
        author &&
        (author.name.toLowerCase().includes(cleanQuery) ||
          author.artistName.toLowerCase().includes(cleanQuery) ||
          author.primaryCategory.toLowerCase().includes(cleanQuery) ||
          author.locality.toLowerCase().includes(cleanQuery) ||
          author.region.toLowerCase().includes(cleanQuery) ||
          author.artStyle.toLowerCase().includes(cleanQuery));
      const matchesCreation =
        linkedCreation &&
        (linkedCreation.title.toLowerCase().includes(cleanQuery) ||
          linkedCreation.description.toLowerCase().includes(cleanQuery) ||
          linkedCreation.category.toLowerCase().includes(cleanQuery));
      const matchesEvent =
        p.eventDetails &&
        (p.eventDetails.title.toLowerCase().includes(cleanQuery) ||
          p.eventDetails.venue.toLowerCase().includes(cleanQuery) ||
          p.eventDetails.city.toLowerCase().includes(cleanQuery));

      return matchesText || matchesCreator || matchesCreation || matchesEvent;
    });
  }, [posts, creators, creations, globalFilter, cleanQuery]);

// Helper to match creative category / discipline across post and author
const matchesCategory = (categoryName: string, post: any, author: any) => {
  const cat = categoryName.trim().toLowerCase();
  const postCat = (post.category || '').toLowerCase();
  const authorCat = (author?.primaryCategory || '').toLowerCase();
  const authorCategories: string[] = (author?.categories || []).map((c: string) => c.toLowerCase());
  const postText = (post.text || '').toLowerCase();

  if (cat.includes('visual') || cat.includes('paint') || cat === 'art') {
    return (
      postCat.includes('visual') ||
      postCat.includes('paint') ||
      authorCat.includes('visual') ||
      authorCat.includes('paint') ||
      authorCategories.some((c) => c.includes('visual') || c.includes('paint'))
    );
  }
  if (cat.includes('music')) {
    return postCat.includes('music') || authorCat.includes('music') || authorCategories.includes('music');
  }
  if (cat.includes('photo')) {
    return postCat.includes('photo') || authorCat.includes('photo') || authorCategories.includes('photo');
  }
  if (cat.includes('dance')) {
    return postCat.includes('dance') || authorCat.includes('dance') || authorCategories.includes('dance');
  }
  if (cat.includes('theat')) {
    return (
      postCat.includes('theat') ||
      authorCat.includes('theat') ||
      authorCategories.some((c) => c.includes('theat'))
    );
  }
  if (cat.includes('writ') || cat.includes('lit')) {
    return (
      postCat.includes('writ') ||
      postCat.includes('lit') ||
      authorCat.includes('writ') ||
      authorCat.includes('lit') ||
      authorCategories.some((c) => c.includes('writ') || c.includes('lit'))
    );
  }
  if (cat.includes('film') || cat.includes('cinema')) {
    return (
      postCat.includes('film') ||
      postCat.includes('cinema') ||
      authorCat.includes('film') ||
      authorCat.includes('cinema') ||
      authorCategories.some((c) => c.includes('film') || c.includes('cinema'))
    );
  }
  if (cat.includes('folk')) {
    return (
      postCat.includes('folk') ||
      authorCat.includes('folk') ||
      (author?.artStyle && author.artStyle.toLowerCase().includes('folk')) ||
      (author?.artStyle && author.artStyle.toLowerCase().includes('yakshagana')) ||
      postText.includes('folk')
    );
  }
  return postCat === cat || authorCat === cat || authorCategories.includes(cat);
};

  // The user's assigned pre-seeded regional circles strictly matching "My Profile > My Circles"
  const myCircles: RegionalCircle[] = useMemo(() => {
    return getRegionalCirclesForCreator(activeProfile);
  }, [activeProfile, getRegionalCirclesForCreator]);

  // Active circle subset based on individual selection, hierarchy level, or discipline
  const activeCircles: RegionalCircle[] = useMemo(() => {
    let list = myCircles;
    if (selectedCircleId !== 'all') {
      list = list.filter((c) => c.id === selectedCircleId);
    }
    if (circlesLevelFilter !== 'all') {
      list = list.filter((c) => c.hierarchyLevel === circlesLevelFilter);
    }
    if (selectedDiscipline !== 'all') {
      list = list.filter((c) => c.category === selectedDiscipline);
    }
    return list;
  }, [myCircles, selectedCircleId, circlesLevelFilter, selectedDiscipline]);

  // =========================================================================
  // 2. CIRCLES AO WALL FEED LOGIC
  // Dedicated user-based selective Pre-seeded circles content
  // Strictly filtered from the Circles listed in "My Profile" tab "My Circles"
  // Both Posts and Creations are filtered!
  // =========================================================================
  const circlesPosts = useMemo(() => {
    return posts
      .map((p) => {
        const matchedCircle = activeCircles.find((c) => isPostInRegionalCircle(p, c, creators));
        return { post: p, matchedCircle };
      })
      .filter(({ post: p, matchedCircle }) => {
        if (!matchedCircle) return false;
        if (!cleanQuery) return true;
        const author = creators.find((c) => c.id === p.creatorId);
        const linkedCreation = creations.find((cr) => cr.id === p.creationId);
        const matchesText = p.text.toLowerCase().includes(cleanQuery);
        const matchesCreator =
          author &&
          (author.name.toLowerCase().includes(cleanQuery) ||
            author.artistName.toLowerCase().includes(cleanQuery) ||
            author.primaryCategory.toLowerCase().includes(cleanQuery) ||
            author.locality.toLowerCase().includes(cleanQuery) ||
            author.region.toLowerCase().includes(cleanQuery));
        const matchesCreation =
          linkedCreation &&
          (linkedCreation.title.toLowerCase().includes(cleanQuery) ||
            linkedCreation.description.toLowerCase().includes(cleanQuery));
        return matchesText || matchesCreator || matchesCreation;
      })
      .map(({ post, matchedCircle }) => ({
        ...post,
        circleId: post.circleId || matchedCircle!.id,
        circleName: post.circleName || matchedCircle!.name,
      }));
  }, [posts, activeCircles, creators, creations, cleanQuery]);

  const circlesCreations = useMemo(() => {
    return creations
      .map((cr) => {
        const matchedCircle = activeCircles.find((c) => isCreationInRegionalCircle(cr, c, creators));
        return { creation: cr, matchedCircle };
      })
      .filter(({ creation: cr, matchedCircle }) => {
        if (!matchedCircle) return false;
        if (!cleanQuery) return true;
        const author = creators.find((c) => c.id === cr.creatorId);
        const matchesText =
          cr.title.toLowerCase().includes(cleanQuery) ||
          cr.description.toLowerCase().includes(cleanQuery) ||
          cr.style.toLowerCase().includes(cleanQuery);
        const matchesAuthor =
          author &&
          (author.name.toLowerCase().includes(cleanQuery) ||
            author.artistName.toLowerCase().includes(cleanQuery) ||
            author.primaryCategory.toLowerCase().includes(cleanQuery));
        return matchesText || matchesAuthor;
      })
      .map(({ creation, matchedCircle }) => ({
        ...creation,
        matchedCircle,
      }));
  }, [creations, activeCircles, creators, cleanQuery]);

  // Helper to count posts & creations for each individual circle in My Circles
  const getCircleItemCount = (circle: RegionalCircle) => {
    const cPosts = posts.filter((p) => isPostInRegionalCircle(p, circle, creators)).length;
    const cCreations = creations.filter((cr) => isCreationInRegionalCircle(cr, circle, creators)).length;
    return { posts: cPosts, creations: cCreations, total: cPosts + cCreations };
  };

  // =========================================================================
  // 3. FOLLOWING AO WALL FEED LOGIC
  // Updates exclusively from creators you follow
  // =========================================================================
  const followingPosts = useMemo(() => {
    return posts.filter((p) => {
      const isFromFollowed =
        followedCreatorIds.includes(p.creatorId) ||
        (activeProfile && p.creatorId === activeProfile.id);

      if (!isFromFollowed) return false;

      if (followingSubFilter === 'saved') {
        if (!bookmarkedPostIds.includes(p.id)) return false;
      }

      if (!cleanQuery) return true;
      const author = creators.find((c) => c.id === p.creatorId);
      return (
        p.text.toLowerCase().includes(cleanQuery) ||
        (author && author.artistName.toLowerCase().includes(cleanQuery))
      );
    });
  }, [posts, creators, followedCreatorIds, activeProfile, followingSubFilter, bookmarkedPostIds, cleanQuery]);

  // Current displayed posts according to active wall tab
  const displayedPosts =
    activeWall === 'global'
      ? globalPosts
      : activeWall === 'circles'
      ? circlesPosts
      : followingPosts;

  const hasActiveCircleFilters =
    selectedCircleId !== 'all' ||
    circlesLevelFilter !== 'all' ||
    selectedDiscipline !== 'all' ||
    circlesContentType !== 'all';

  const resetCircleFilters = () => {
    setSelectedCircleId('all');
    setCirclesLevelFilter('all');
    setSelectedDiscipline('all');
    setCirclesContentType('all');
    setCircleFilter('All Circles');
    setSelectedState('All States');
    setSelectedDistrict('All Districts');
    setArtExplorerCircleMode('all');
    setSelectedOnboardingDiscipline(null);
  };

  const renderPostsList = (postsToDisplay: typeof posts) => {
    if (!currentUser && (activeWall === 'circles' || activeWall === 'following')) return null;

    if (postsToDisplay.length === 0) {
      return (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 border border-cyan-200">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900">
              {activeWall === 'following'
                ? 'Your Following stream is quiet'
                : activeWall === 'circles' && hasActiveCircleFilters
                ? 'No posts matching the selected filters'
                : 'No posts to display in this feed yet'}
            </h3>
            <p className="text-xs max-w-sm mx-auto text-slate-500">
              {activeWall === 'following'
                ? 'Follow creators from the Global AO Wall or Circles to see their studio updates and tracks here.'
                : activeWall === 'circles' && hasActiveCircleFilters
                ? isArtExplorer
                  ? 'No pre-seeded circle posts match the selected discipline & location filters. Try selecting another onboarding discipline or resetting to All Pre-Seeded Circles.'
                  : `We couldn't find posts for ${circleFilter !== 'All Circles' ? circleFilter : ''} in ${
                      selectedDistrict !== 'All Districts' ? selectedDistrict + ', ' : ''
                    }${selectedState !== 'All States' ? selectedState : ''}. Try broadening your selection.`
                : 'Be the first artist to share a creation, rehearsal note, or exhibition event.'}
            </p>
            <div className="pt-2 flex items-center justify-center gap-3">
              {hasActiveCircleFilters && activeWall === 'circles' && (
                <button
                  type="button"
                  onClick={resetCircleFilters}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-xs"
                >
                  Reset All Filters
                </button>
              )}
              {activeWall === 'following' && (
                <button
                  type="button"
                  onClick={() => setActiveWall('global')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-xs"
                >
                  Discover Artists on Global Wall
                </button>
              )}
            </div>
          </div>

          {creators.length > 0 && activeWall === 'following' && (
            <div className="space-y-3">
              <h4 className="font-display font-bold text-sm text-slate-900">
                Featured Creators to Follow
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {creators.slice(0, 4).map((c) => (
                  <CreatorCard key={c.id} creator={c} />
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {postsToDisplay.map((post) => {
          const author = creators.find((c) => c.id === post.creatorId);
          if (!author) return null;
          const linkedCreation = creations.find((c) => c.id === post.creationId);

          return (
            <AoWallPostCard
              key={post.id}
              post={post}
              author={author}
              linkedCreation={linkedCreation}
              currentUser={currentUser}
              activeProfile={activeProfile}
              isLiked={likedPostIds.includes(post.id)}
              isBookmarked={bookmarkedPostIds.includes(post.id)}
              isFollowingAuthor={currentUser ? isFollowing(author.id) : false}
              commentInput={commentInput[post.id] || ''}
              onCommentChange={(val) => setCommentInput({ ...commentInput, [post.id]: val })}
              onCommentSubmit={() => handleCommentSubmit(post.id)}
              onToggleLike={() => toggleLikePost(post.id)}
              onToggleBookmark={() => toggleBookmarkPost(post.id)}
              onToggleFollow={() => toggleFollow(author.id)}
              onSelectCreation={(c) => setSelectedCreation(c)}
              onNavigateToProfile={(id) => navigateToProfile(id)}
              onRequireAuth={(action) => requireAuthForAction(action)}
              showToast={showToast}
              t={t}
            />
          );
        })}
      </div>
    );
  };

  const renderCreationsGrid = (creationsToDisplay: (typeof creations[0] & { matchedCircle?: RegionalCircle })[]) => {
    if (!currentUser && activeWall === 'circles') return null;

    if (creationsToDisplay.length === 0) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 border border-cyan-200">
            <Palette className="h-6 w-6" />
          </div>
          <h3 className="font-display font-bold text-base text-slate-900">
            No creations matching this circle selection
          </h3>
          <p className="text-xs max-w-sm mx-auto text-slate-500">
            {hasActiveCircleFilters
              ? 'Try switching to All Circles or resetting the hierarchy scope to see verified creations.'
              : 'Be the first creator in your circle to publish a portfolio creation!'}
          </p>
          {hasActiveCircleFilters && (
            <div className="pt-2">
              <button
                type="button"
                onClick={resetCircleFilters}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-xs cursor-pointer"
              >
                Reset Circle Filters
              </button>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {creationsToDisplay.map((cr) => {
          const author = creators.find((c) => c.id === cr.creatorId);
          const isLiked = likedCreationIds.includes(cr.id);
          const matchedCircle = cr.matchedCircle;

          return (
            <div
              key={cr.id}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col"
            >
              {/* Media Thumbnail */}
              <div
                className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden cursor-pointer"
                onClick={() => setSelectedCreation(cr)}
              >
                <img
                  src={cr.mediaUrl}
                  alt={cr.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />

                {/* Circle Attribution Badge */}
                {matchedCircle && (
                  <div className="absolute top-2.5 left-2.5 max-w-[85%]">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/85 text-white backdrop-blur-xs border border-white/20 truncate shadow-2xs">
                      <span>⭕</span>
                      <span className="truncate">{matchedCircle.name}</span>
                    </span>
                  </div>
                )}

                {/* Category Pill */}
                <div className="absolute top-2.5 right-2.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-slate-800 backdrop-blur-xs shadow-2xs">
                    {cr.category}
                  </span>
                </div>

                {/* Title & Style */}
                <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                  <h4 className="font-display font-bold text-sm leading-snug truncate drop-shadow-sm group-hover:text-cyan-300 transition-colors">
                    {cr.title}
                  </h4>
                  <p className="text-[11px] text-slate-200 truncate opacity-90">
                    {cr.style} {cr.year ? `· ${cr.year}` : ''}
                  </p>
                </div>
              </div>

              {/* Card Footer: Author & Like/View */}
              <div className="p-3 bg-white flex items-center justify-between gap-2 border-t border-slate-100 mt-auto">
                {author ? (
                  <div
                    className="flex items-center gap-2 min-w-0 cursor-pointer group/author"
                    onClick={() => navigateToProfile(author.id)}
                  >
                    <img
                      src={author.avatar}
                      alt={author.artistName}
                      className="h-7 w-7 rounded-full object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate group-hover/author:underline">
                        {author.artistName || author.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {[author.locality, author.region].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Circle Artist</span>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                  {cr.youtubeUrl && (
                    <a
                      href={cr.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 text-[10px] font-bold transition-colors"
                      title="Watch on YouTube"
                    >
                      <i className="fa-brands fa-youtube" />
                      <span className="hidden sm:inline">YouTube</span>
                    </a>
                  )}
                  {cr.spotifyUrl && (
                    <a
                      href={cr.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-bold transition-colors"
                      title="Listen on Spotify"
                    >
                      <i className="fa-brands fa-spotify" />
                      <span className="hidden sm:inline">Spotify</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!requireAuthForAction('like creations')) return;
                      toggleLikeCreation(cr.id);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      isLiked
                        ? 'text-rose-600 bg-rose-50'
                        : 'text-slate-500 hover:text-rose-600 hover:bg-slate-50'
                    }`}
                    title="Like creation"
                  >
                    <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span className="text-[11px] font-mono">{cr.likesCount + (isLiked ? 1 : 0)}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCreation(cr)}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                  >
                    View
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="min-h-screen py-4 sm:py-8 text-slate-900 transition-colors duration-300"
      style={{ backgroundColor: currentUser ? currentPersona.pageBg : '#f8fafc' }}
    >
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4 sm:space-y-6">
        {/* ================================================================= */}
        {/* TOP HEADER: Page Title & Search Bar                              */}
        {/* ================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1
              className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-4xl text-slate-900 tracking-wide"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              AO Wall
            </h1>
            <p className="text-xs mt-0.5 text-slate-500">
              The living pulse of independent Indian art, regional circles & creative minds
            </p>
          </div>

          {/* Quick Search on Wall */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={wallSearchQuery}
              onChange={(e) => setWallSearchQuery(e.target.value)}
              placeholder="Search feed, artists, works..."
              className="w-full pl-10 pr-9 py-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none shadow-xs transition-all"
              style={{
                borderColor: wallSearchQuery ? currentPersona.mainColor : undefined,
              }}
            />
            {wallSearchQuery && (
              <button
                type="button"
                onClick={() => setWallSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* USER COLOR PERSONA WELCOME BAR (For Logged-In User)               */}
        {/* Reflects: Art Explorer (#ee653f) | Art Student (#0171d3) | Professional Artist (#e98d44) */}
        {/* ================================================================= */}
        {/* ================================================================= */}
        {/* USER COLOR PERSONA WELCOME BAR (AO Wall Top Card)                 */}
        {/* Reflects: Art Explorer (#ee653f) | Art Student (#0171d3) | Professional Artist (#e98d44) */}
        {/* ================================================================= */}
        {currentUser ? (
          <div
            className="rounded-2xl border p-4 sm:p-5 shadow-xs transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
            style={{
              backgroundColor: currentPersona.badgeBg,
              borderColor: currentPersona.cardBorder,
              borderLeft: `5px solid ${currentPersona.mainColor}`,
            }}
          >
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="relative shrink-0">
                <img
                  src={
                    activeProfile?.avatar ||
                    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80'
                  }
                  alt={activeProfile?.name || 'User'}
                  className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl object-cover border-2 shadow-xs"
                  style={{ borderColor: currentPersona.mainColor }}
                />
                <span
                  className="absolute -bottom-1 -right-1 text-xs px-1.5 py-0.2 rounded-md shadow-xs font-bold"
                  style={{ backgroundColor: currentPersona.mainColor, color: '#ffffff' }}
                >
                  {currentPersona.icon}
                </span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900 truncate">
                    {activeProfile?.artistName || activeProfile?.name || currentUser.name}
                  </h2>
                  <span
                    className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs"
                    style={{
                      backgroundColor: '#ffffff',
                      color: currentPersona.mainColor,
                      borderColor: currentPersona.badgeBorder,
                    }}
                  >
                    ● {currentPersona.title}
                  </span>
                  <span className="text-xs text-slate-500 hidden sm:inline">
                    📍 {activeProfile?.locality || 'Bengaluru'}, {activeProfile?.region || 'Karnataka'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5 max-w-xl">
                  {currentPersona.description}
                </p>
              </div>
            </div>

            {/* Snippet Counters & Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto justify-between lg:justify-end">
              {/* Followers / Audience Snippet Counter (For Art Professional & Art Student) */}
              {(isArtProfessional || isArtStudent) && (
                <div
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-white/95 shadow-2xs hover:shadow-xs transition-all select-none"
                  style={{
                    background: `linear-gradient(135deg, #ffffff 65%, ${currentPersona.lightBg})`,
                    borderColor: currentPersona.badgeBorder,
                  }}
                  title={`${followersCount.toLocaleString()} community followers on AO Wall`}
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-2xs shrink-0"
                    style={{ backgroundColor: currentPersona.mainColor }}
                  >
                    <Users className="h-3.5 w-3.5 stroke-[2.5]" />
                  </div>
                  <div className="flex flex-col text-left leading-none">
                    <div className="flex items-baseline gap-1">
                      <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                        {followersCount.toLocaleString()}
                      </span>
                      <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                        Followers
                      </span>
                    </div>
                    <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                      Audience Reach
                    </span>
                  </div>
                </div>
              )}

              {/* Following Artist Count Snippet (For all personas) */}
              <button
                type="button"
                onClick={() => setActiveWall('following')}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-white/95 shadow-2xs hover:shadow-xs transition-all select-none cursor-pointer text-left group/following"
                style={{
                  background: `linear-gradient(135deg, #ffffff 65%, ${currentPersona.lightBg})`,
                  borderColor: currentPersona.badgeBorder,
                }}
                title={`${followingCount.toLocaleString()} followed creators on AO Wall (Click to open Following AO Wall)`}
              >
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-2xs shrink-0 transition-transform group-hover/following:scale-110"
                  style={{ backgroundColor: currentPersona.mainColor }}
                >
                  <UserCheck className="h-3.5 w-3.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                      {followingCount.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                      Following
                    </span>
                  </div>
                  <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                    Curated Artists
                  </span>
                </div>
              </button>

              {/* AO Wall Live Drops Counter Snippet */}
              <div
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border bg-white/95 shadow-2xs hover:shadow-xs transition-all select-none"
                style={{
                  background: `linear-gradient(135deg, #ffffff 65%, ${currentPersona.lightBg})`,
                  borderColor: currentPersona.badgeBorder,
                }}
                title={`${posts.length} creative drops on the AO Wall`}
              >
                <div
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-2xs shrink-0"
                  style={{ backgroundColor: currentPersona.mainColor }}
                >
                  <Flame className="h-3.5 w-3.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                      {posts.length.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                      Live Drops
                    </span>
                  </div>
                  <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                    AO Community
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* AO Wall Top Card for Guests / Logged-Out Users */
          <div
            className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
            style={{ borderLeft: '5px solid #0078B8' }}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 border border-cyan-200 font-display font-extrabold text-lg shadow-2xs">
                AO
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Welcome to the Independent Artist Ocean Wall
                  </h2>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 border border-cyan-200">
                    ● Public Feed
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chronological stream of original artwork, acoustic music releases, studio notes & cultural drops.
                </p>
              </div>
            </div>

            {/* Small Snippet Counters for Guests */}
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 shadow-2xs select-none">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-600 text-white shadow-2xs shrink-0">
                  <Users className="h-3.5 w-3.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                      {creators.length.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                      Artists
                    </span>
                  </div>
                  <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                    Across India
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 shadow-2xs select-none">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white shadow-2xs shrink-0">
                  <Flame className="h-3.5 w-3.5 stroke-[2.5]" />
                </div>
                <div className="flex flex-col text-left leading-none">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-tight">
                      {posts.length.toLocaleString()}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider">
                      Live Drops
                    </span>
                  </div>
                  <span className="text-[9px] font-medium text-slate-400 mt-0.5">
                    Public Feed
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveModal('login')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* HORIZONTAL TAB / BUTTON NAVIGATION: 3 Independent Post Walls     */}
        {/* 1. 🌍 Global AO Wall | 2. ⭕ Circles AO Wall | 3. 👥 Following AO Wall */}
        {/* ================================================================= */}
        <div className="rounded-2xl border border-slate-200/90 bg-slate-100/70 p-1.5 shadow-2xs transition-all">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5" role="tablist">
            {/* Tab 1: 🌍 Global AO Wall */}
            <button
              type="button"
              role="tab"
              aria-selected={activeWall === 'global'}
              onClick={() => setActiveWall('global')}
              className={`flex items-center justify-between sm:justify-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeWall === 'global'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/90'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
              }`}
              style={
                activeWall === 'global' && currentUser
                  ? { borderBottom: `2.5px solid ${currentPersona.mainColor}` }
                  : {}
              }
            >
              <div className="flex items-center gap-2">
                <span className="text-base">🌍</span>
                <span className="tracking-tight text-xs sm:text-sm font-bold">Global AO Wall</span>
              </div>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-mono border"
                style={
                  activeWall === 'global' && currentUser
                    ? {
                        backgroundColor: currentPersona.badgeBg,
                        color: currentPersona.badgeText,
                        borderColor: currentPersona.badgeBorder,
                        fontWeight: 700,
                      }
                    : {
                        backgroundColor: '#f1f5f9',
                        color: '#64748b',
                        borderColor: '#e2e8f0',
                      }
                }
              >
                Public
              </span>
            </button>

            {/* Tab 2: ⭕ Circles AO Wall */}
            <button
              type="button"
              role="tab"
              aria-selected={activeWall === 'circles'}
              onClick={() => setActiveWall('circles')}
              className={`flex items-center justify-between sm:justify-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeWall === 'circles'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/90'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
              }`}
              style={
                activeWall === 'circles' && currentUser
                  ? { borderBottom: `2.5px solid ${currentPersona.mainColor}` }
                  : {}
              }
            >
              <div className="flex items-center gap-2">
                <span className="text-base">⭕</span>
                <span className="tracking-tight text-xs sm:text-sm font-bold">Circles AO Wall</span>
              </div>
              {currentUser ? (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono border"
                  style={
                    activeWall === 'circles'
                      ? {
                          backgroundColor: currentPersona.badgeBg,
                          color: currentPersona.badgeText,
                          borderColor: currentPersona.badgeBorder,
                          fontWeight: 700,
                        }
                      : {
                          backgroundColor: '#f1f5f9',
                          color: '#64748b',
                          borderColor: '#e2e8f0',
                        }
                  }
                >
                  {joinedCircleIds.length > 0 ? `${joinedCircleIds.length} Joined` : 'Regional'}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-700 border border-amber-400/20 font-medium">
                  <Lock className="h-2.5 w-2.5" />
                  Members
                </span>
              )}
            </button>

            {/* Tab 3: 👥 Following AO Wall */}
            <button
              type="button"
              role="tab"
              aria-selected={activeWall === 'following'}
              onClick={() => setActiveWall('following')}
              className={`flex items-center justify-between sm:justify-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeWall === 'following'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200/90'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 border border-transparent'
              }`}
              style={
                activeWall === 'following' && currentUser
                  ? { borderBottom: `2.5px solid ${currentPersona.mainColor}` }
                  : {}
              }
            >
              <div className="flex items-center gap-2">
                <span className="text-base">👥</span>
                <span className="tracking-tight text-xs sm:text-sm">Following AO Wall</span>
              </div>
              {currentUser ? (
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-mono border"
                  style={
                    activeWall === 'following'
                      ? {
                          backgroundColor: currentPersona.badgeBg,
                          color: currentPersona.badgeText,
                          borderColor: currentPersona.badgeBorder,
                          fontWeight: 700,
                        }
                      : {
                          backgroundColor: '#f1f5f9',
                          color: '#64748b',
                          borderColor: '#e2e8f0',
                        }
                  }
                >
                  {followedCreatorIds.length} Following
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-700 border border-amber-400/20 font-medium">
                  <Lock className="h-2.5 w-2.5" />
                  Members
                </span>
              )}
            </button>
          </div>
        </div>

        {/* ================================================================= */}
                {/* ================================================================= */}
        {/* MAIN LAYOUT: Circles Wall (Side Panel Filters + Feed) OR Global/Following (Feed + Sidebar) */}
        {/* ================================================================= */}
        {activeWall === 'circles' ? (
          /* Circles AO Wall: 2-Column Side Panel Filters Layout (similar to Explore Artists page) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Mobile Filter Toggle Button */}
            <div className="lg:hidden col-span-1">
              <button
                type="button"
                onClick={() => setIsMobileCircleFilterOpen(!isMobileCircleFilterOpen)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-800 shadow-xs hover:border-slate-300 transition-all"
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <SlidersHorizontal className="h-4 w-4 text-cyan-600" />
                  <span>Circles AO Wall Filters</span>
                  {hasActiveCircleFilters && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-cyan-600 text-white font-bold">
                      Active
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-cyan-700">
                  {isMobileCircleFilterOpen ? 'Hide Filters' : 'Show Filters'}
                </span>
              </button>

              {isMobileCircleFilterOpen && (
                <div className="mt-3">
                  <CirclesWallSidePanel
                    isArtExplorer={isArtExplorer}
                    currentUser={currentUser}
                    activeProfile={activeProfile}
                    myCircles={myCircles}
                    selectedCircleId={selectedCircleId}
                    setSelectedCircleId={setSelectedCircleId}
                    circlesContentType={circlesContentType}
                    setCirclesContentType={setCirclesContentType}
                    circlesLevelFilter={circlesLevelFilter}
                    setCirclesLevelFilter={setCirclesLevelFilter}
                    selectedDiscipline={selectedDiscipline}
                    setSelectedDiscipline={setSelectedDiscipline}
                    hasActiveCircleFilters={hasActiveCircleFilters}
                    resetCircleFilters={resetCircleFilters}
                    totalPostsCount={circlesPosts.length}
                    totalCreationsCount={circlesCreations.length}
                    getCircleItemCount={getCircleItemCount}
                    creators={creators}
                    recommendedCreators={recommendedCreators}
                    userLocality={userLocality}
                    userRegion={userRegion}
                    setActiveModal={setActiveModal}
                    showToast={showToast}
                    navigateToProfile={navigateToProfile}
                    openChatWithCreator={openChatWithCreator}
                    toggleFollow={toggleFollow}
                    isFollowing={isFollowing}
                    setCurrentView={setCurrentView}
                  />
                </div>
              )}
            </div>

            {/* Desktop Left Side Panel (4 cols): Sticky */}
            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1 scrollbar-thin">
              <CirclesWallSidePanel
                isArtExplorer={isArtExplorer}
                currentUser={currentUser}
                activeProfile={activeProfile}
                myCircles={myCircles}
                selectedCircleId={selectedCircleId}
                setSelectedCircleId={setSelectedCircleId}
                circlesContentType={circlesContentType}
                setCirclesContentType={setCirclesContentType}
                circlesLevelFilter={circlesLevelFilter}
                setCirclesLevelFilter={setCirclesLevelFilter}
                selectedDiscipline={selectedDiscipline}
                setSelectedDiscipline={setSelectedDiscipline}
                hasActiveCircleFilters={hasActiveCircleFilters}
                resetCircleFilters={resetCircleFilters}
                totalPostsCount={circlesPosts.length}
                totalCreationsCount={circlesCreations.length}
                getCircleItemCount={getCircleItemCount}
                creators={creators}
                recommendedCreators={recommendedCreators}
                userLocality={userLocality}
                userRegion={userRegion}
                setActiveModal={setActiveModal}
                showToast={showToast}
                navigateToProfile={navigateToProfile}
                openChatWithCreator={openChatWithCreator}
                toggleFollow={toggleFollow}
                isFollowing={isFollowing}
                setCurrentView={setCurrentView}
              />
            </aside>

            {/* Right Feed Column (8 cols) */}
            <main className="lg:col-span-8 space-y-5">
              {/* Circles Feed Header */}
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-base">⭕</span>
                      <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                        Circles AO Wall Feed
                      </h2>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono font-bold">
                        {circlesPosts.length} posts · {circlesCreations.length} creations
                      </span>
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: currentPersona.badgeBg,
                          color: currentPersona.badgeText,
                          borderColor: currentPersona.badgeBorder,
                        }}
                      >
                        {selectedCircleId === 'all'
                          ? `All ${myCircles.length} My Circles`
                          : myCircles.find((c) => c.id === selectedCircleId)?.name || 'Filtered Circle'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Dedicated pre-seeded circles feed strictly synchronized with <strong>My Profile &gt; My Circles</strong>. Both Posts and Creations are filtered.
                    </p>
                  </div>

                  {hasActiveCircleFilters && (
                    <button
                      type="button"
                      onClick={resetCircleFilters}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors self-start sm:self-auto shrink-0 border border-slate-200 cursor-pointer active:scale-95"
                    >
                      <RotateCcw className="h-3 w-3 text-slate-500" />
                      <span>Reset Filters</span>
                    </button>
                  )}
                </div>

                {/* Content Type Filter Pills */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar">
                  {[
                    { id: 'all' as const, label: 'All Content', count: circlesPosts.length + circlesCreations.length, icon: '🌐' },
                    { id: 'posts' as const, label: 'Posts Only', count: circlesPosts.length, icon: '📝' },
                    { id: 'creations' as const, label: 'Creations Only', count: circlesCreations.length, icon: '🎨' },
                  ].map((btn) => {
                    const isSelected = circlesContentType === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        onClick={() => setCirclesContentType(btn.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border shrink-0 ${
                          isSelected
                            ? 'shadow-xs text-white'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                        style={
                          isSelected
                            ? { backgroundColor: currentPersona.mainColor, borderColor: currentPersona.mainColor }
                            : undefined
                        }
                      >
                        <span>{btn.icon}</span>
                        <span>{btn.label}</span>
                        <span
                          className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {btn.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Filter Chips Strip */}
              {hasActiveCircleFilters && (
                <div className="flex items-center gap-1.5 flex-wrap text-xs bg-slate-100/90 p-2.5 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-medium text-slate-500">Active Filters:</span>
                  {selectedCircleId !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-900 font-semibold border border-sky-200">
                      ⭕ Circle: {myCircles.find((c) => c.id === selectedCircleId)?.name || selectedCircleId}
                      <button onClick={() => setSelectedCircleId('all')} className="hover:opacity-75 cursor-pointer">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {circlesLevelFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-900 font-semibold border border-indigo-200">
                      Scope: {circlesLevelFilter === 'country' ? 'Pan-India' : circlesLevelFilter === 'state' ? 'State Guild' : 'District Hyperlocal'}
                      <button onClick={() => setCirclesLevelFilter('all')} className="hover:opacity-75 cursor-pointer">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {selectedDiscipline !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200">
                      Discipline: {selectedDiscipline}
                      <button onClick={() => setSelectedDiscipline('all')} className="hover:opacity-75 cursor-pointer">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {circlesContentType !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                      Content: {circlesContentType === 'posts' ? 'Posts' : 'Creations'}
                      <button onClick={() => setCirclesContentType('all')} className="hover:opacity-75 cursor-pointer">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={resetCircleFilters}
                    className="text-[11px] font-bold text-cyan-700 hover:underline ml-auto cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Logged Out Visitor Gate Notice */}
              {!currentUser && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center space-y-3 shadow-xs">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700 border border-cyan-200">
                    <Lock className="h-6 w-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold border border-amber-200">
                      <span>⭕</span>
                      <span>Logged-In Members Only</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Circles AO Wall is reserved for members
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      A personalized community feed based on regional Circle selections, local district communities, and state arts guilds. Sign in or create an account to interact with the community.
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveModal('login')}
                      className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-xs cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal('onboarding')}
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white shadow-xs cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              )}

              {/* Content Stream (Selective by Content Type) */}
              {currentUser && (
                <>
                  {circlesContentType === 'creations' && renderCreationsGrid(circlesCreations)}
                  {circlesContentType === 'posts' && renderPostsList(circlesPosts)}
                  {circlesContentType === 'all' && (
                    <div className="space-y-6">
                      {circlesCreations.length > 0 && (
                        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white shadow-xs space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                              <Palette className="h-4 w-4" style={{ color: currentPersona.mainColor }} />
                              <h3 className="font-display font-bold text-sm text-slate-900">
                                Featured Creations from Your Circles ({circlesCreations.length})
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCirclesContentType('creations')}
                              className="text-xs font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                              style={{ color: currentPersona.mainColor }}
                            >
                              <span>View All Creations ({circlesCreations.length})</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                          {renderCreationsGrid(circlesCreations.slice(0, 3))}
                        </div>
                      )}

                      <div className="space-y-4">
                        <div className="flex items-center gap-2 px-1">
                          <MessageSquare className="h-4 w-4 text-slate-500" />
                          <h3 className="font-display font-bold text-sm text-slate-900">
                            Circle Community Posts ({circlesPosts.length})
                          </h3>
                        </div>
                        {renderPostsList(circlesPosts)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        ) : (
          /* Global & Following Walls (8 cols feed + 4 cols right sidebar) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Feed Column (8 cols) */}
            <div className="lg:col-span-8 space-y-6">

              {activeWall === 'global' && (
              <div className="space-y-4">
                {/* Global Wall Sub-Filters */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {[
                    { id: 'all', label: 'All Discovery' },
                    { id: 'trending', label: '🔥 Trending' },
                    { id: 'artists', label: '🎨 Artists' },
                    { id: 'collectives', label: '🎭 Collectives & Troupes' },
                    { id: 'institutions', label: '🏛️ Institutions' },
                    { id: 'creations', label: '✨ Featured Creations' },
                    { id: 'events', label: '📅 Events' },
                    { id: 'announcements', label: '📢 Announcements' },
                  ].map((filterItem) => {
                    const isSelected = globalFilter === filterItem.id;
                    return (
                      <button
                        key={filterItem.id}
                        type="button"
                        onClick={() => setGlobalFilter(filterItem.id as GlobalFilterType)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-xl border shrink-0 transition-all cursor-pointer ${
                          isSelected
                            ? 'shadow-xs font-bold'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50 shadow-xs'
                        }`}
                        style={
                          isSelected
                            ? {
                                backgroundColor: currentPersona.mainColor,
                                color: '#ffffff',
                                borderColor: currentPersona.mainColor,
                                boxShadow: `0 2px 8px ${currentPersona.glow}`,
                              }
                            : {}
                        }
                      >
                        {filterItem.label}
                      </button>
                    );
                  })}
                </div>

                {/* Logged-Out CTA Banner: Required specifically for Global Wall */}
                {isLoggedOut && (
                  <div className="rounded-2xl border border-cyan-200 bg-gradient-to-r from-cyan-50/80 via-sky-50/60 to-indigo-50/80 p-5 sm:p-6 shadow-sm text-slate-900 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
                          <span className="text-[11px] font-bold text-cyan-600 uppercase tracking-wider">
                            Public Discovery Wall
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                          Sign In or Create Account to interact with the community.
                        </h3>
                        <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                          Browse creations, discover verified practitioners, and explore events across India. Sign in or create an account to like, comment, follow, save works, join circles, and share your own creations.
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setActiveModal('login')}
                          className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-xs transition-all cursor-pointer"
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModal('onboarding')}
                          className="px-4 py-2 text-xs font-bold rounded-xl text-white shadow-sm transition-all active:scale-95 cursor-pointer hover:opacity-95"
                          style={{
                            backgroundColor: currentPersona.mainColor,
                            boxShadow: `0 2px 8px ${currentPersona.glow}`,
                          }}
                        >
                          Create Account
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Quick Post Box for Logged-In Users */}
                {currentUser && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          activeProfile?.avatar ||
                          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=100&q=80'
                        }
                        alt="Avatar"
                        className="h-10 w-10 rounded-xl object-cover border-2 shadow-xs shrink-0"
                        style={{ borderColor: currentPersona.mainColor }}
                      />
                      <button
                        onClick={() => setActiveModal('create-post')}
                        className="flex-1 text-left rounded-xl border border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-800 px-4 py-2.5 text-xs transition-colors cursor-pointer"
                      >
                        Share an update, work-in-progress, event, or announcement on the Global Wall...
                      </button>
                      <button
                        onClick={() => setActiveModal('create-post')}
                        className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-all shadow-xs active:scale-95 shrink-0 cursor-pointer hover:opacity-95"
                        style={{
                          backgroundColor: currentPersona.mainColor,
                          boxShadow: `0 2px 8px ${currentPersona.glow}`,
                        }}
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span>Post</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
              {activeWall === 'following' && (
              <div className="space-y-4">
                {!currentUser ? (
                  /* Locked Gate for Logged-Out Visitors */
                  <div
                    className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center space-y-4 shadow-sm text-slate-800"
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600 border border-indigo-500/20">
                      <Lock className="h-7 w-7" />
                    </div>
                    <div className="max-w-md mx-auto space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 text-amber-700 text-[11px] font-bold border border-amber-400/20">
                        <span>👥</span>
                        <span>Logged-In Members Only</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-slate-900">
                        Following AO Wall is reserved for members
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        Curate your personal creative stream. Follow independent artists, ensembles, and institutions to see their latest compositions, works-in-progress, and releases.
                      </p>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs font-bold text-slate-700 mb-3">
                        Sign In or Create Account to interact with the community.
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setActiveModal('login')}
                          className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-xs cursor-pointer"
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModal('onboarding')}
                          className="px-5 py-2.5 text-xs font-bold rounded-xl text-white shadow-md active:scale-95 cursor-pointer hover:opacity-95"
                          style={{
                            backgroundColor: currentPersona.mainColor,
                            boxShadow: `0 2px 8px ${currentPersona.glow}`,
                          }}
                        >
                          Create Account
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Following Stream Sub-Filter */
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">👥</span>
                      <span
                        className={`text-xs font-bold ${
                          isLoggedOut ? 'text-slate-700' : 'text-slate-700'
                        }`}
                      >
                        Updates from {followedCreatorIds.length} creators you follow
                      </span>
                    </div>

                    <div
                      className={`flex items-center gap-1 p-1 rounded-xl border ${
                        isLoggedOut
                          ? 'bg-slate-100 border-slate-200'
                          : 'bg-slate-100 border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setFollowingSubFilter('all')}
                        className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                          followingSubFilter === 'all'
                            ? isLoggedOut
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isLoggedOut
                            ? 'text-slate-500 hover:text-slate-900'
                            : 'text-slate-500 hover:text-white'
                        }`}
                      >
                        All Followed
                      </button>
                      <button
                        type="button"
                        onClick={() => setFollowingSubFilter('saved')}
                        className={`flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg transition-colors ${
                          followingSubFilter === 'saved'
                            ? isLoggedOut
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'bg-white text-slate-900 shadow-xs'
                            : isLoggedOut
                            ? 'text-slate-500 hover:text-slate-900'
                            : 'text-slate-500 hover:text-white'
                        }`}
                      >
                        <Bookmark className="h-3 w-3" />
                        <span>Saved</span>
                        {bookmarkedPostIds.length > 0 && (
                          <span className="text-[10px] font-mono px-1 rounded-full bg-amber-400/20 text-amber-500 font-bold ml-1">
                            {bookmarkedPostIds.length}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

              {/* Active Search Banner when wallSearchQuery is present */}
              {wallSearchQuery && (
                <div className="flex items-center justify-between p-3.5 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-900 shadow-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-cyan-100 text-cyan-700">
                      <Search className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 text-xs">
                      <span>Searching current wall for </span>
                      <span className="font-bold text-slate-900 underline">"{wallSearchQuery}"</span>
                      <span className="text-cyan-700 ml-1.5 font-mono font-semibold">
                        ({displayedPosts.length} {displayedPosts.length === 1 ? 'post' : 'posts'} found)
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setWallSearchQuery('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 transition-colors shrink-0 shadow-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              )}

              {renderPostsList(displayedPosts)}
            </div>

            {/* Right Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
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
              />

              {/* Active Regional Circles */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm transition-all text-slate-900">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900">
                      Active Regional Circles
                    </h3>
                    <p className="text-[11px] mt-0.5 text-slate-500">
                      {disciplineName} · {userDistrict}, {userState}
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-600">
                    <Users className="h-4 w-4" />
                  </div>
                </div>

                <div className="space-y-2.5">
                  {displayedRegionalCircles.length === 0 ? (
                    <div className="p-4 text-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
                      No active regional circles yet
                    </div>
                  ) : (
                    displayedRegionalCircles.map((circle) => (
                      <div
                        key={circle.id}
                        onClick={() => navigateToCircle(circle.id, circle)}
                        className="cursor-pointer group flex items-center justify-between p-3 rounded-xl border border-slate-200/90 bg-slate-50/80 hover:border-cyan-500/40 hover:bg-white transition-all shadow-xs"
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="flex items-center gap-1.5 mb-1">
                            <span
                              className={`text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-md font-semibold ${
                                circle.levelLabel === 'India (Default)'
                                  ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                                  : circle.levelLabel === 'State Circle'
                                  ? 'bg-violet-50 text-violet-700 border border-violet-200'
                                  : circle.levelLabel === 'District Circle'
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {circle.levelLabel}
                            </span>
                          </div>
                          <h4 className="font-semibold text-xs truncate transition-colors text-slate-900 group-hover:text-cyan-600">
                            {circle.name}
                          </h4>
                          <p className="text-[10px] mt-0.5 truncate text-slate-500">
                            {circle.memberCount.toLocaleString()} creators · <span className="text-cyan-600 font-medium">{circle.category}</span>
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 group-hover:text-cyan-600 transition-all shrink-0" />
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('circles')}
                  className="w-full py-2 rounded-xl text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 transition-all flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <span>Browse all regional circles</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              {/* AO Wall Navigation Guide */}
              <div className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-4.5 space-y-2.5 shadow-sm text-slate-800 transition-all">
                <div className="flex items-center gap-2 text-cyan-700">
                  <Sparkles className="h-4 w-4" />
                  <span className="font-display font-bold text-xs uppercase tracking-wider">
                    AO Wall Navigation Guide
                  </span>
                </div>
                <ul className="text-xs space-y-1.5 leading-relaxed text-slate-600">
                  <li>
                    <strong className="text-slate-900">🌍 Global AO Wall:</strong> Public discovery stream showcasing releases, events & announcements across India.
                  </li>
                  <li>
                    <strong className="text-slate-900">⭕ Circles AO Wall:</strong> Regional community posts with dedicated side panel filters.
                  </li>
                  <li>
                    <strong className="text-slate-900">👥 Following AO Wall:</strong> Private stream of creators you follow and your saved bookmarks.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
