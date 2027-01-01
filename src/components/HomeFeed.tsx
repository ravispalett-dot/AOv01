import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorCard } from './CreatorCard';
import { CreativeCategory, CreatorProfile } from '../types';
import {
  getDisciplineDisplayName,
  formatDistrictName,
  formatStateName,
  RegionalCircle,
  isPostInRegionalCircle,
  isCreationInRegionalCircle,
} from '../utils/circleUtils';
import { INDIA_STATES_DATA } from '../data/indiaLocations';
import {
  Heart,
  MessageSquare,
  Sparkles,
  Compass,
  ArrowRight,
  Search,
  X,
  Lock,
  Flame,
  Users,
  UserCheck,
  RotateCcw,
  Palette,
  SlidersHorizontal,
  Globe2,
  GraduationCap,
  PenSquare,
} from 'lucide-react';
import { CreatorsNearYouWidget } from './CreatorsNearYouWidget';
import { AoWallPostCard } from './AoWallPostCard';
import { ComposeAoWallPostModal } from './ComposeAoWallPostModal';
import {
  AoWallUnifiedFilterPanel,
  WallTab,
  GlobalFilterType,
} from './AoWallUnifiedFilterPanel';
import { getUserPersona } from '../utils/userPersona';
import {
  buildUnifiedPostsStream,
  creationToFeedPost,
  extractCreationIdFromShowcasePostId,
  resolvePreSeededCirclesForPost,
  UnifiedFeedEntry,
} from '../utils/wallFeedUtils';

const DISCOVERY_LABELS: Record<GlobalFilterType, string> = {
  all: 'All Discovery',
  trending: 'Trending',
  artists: 'Professional Artists',
  'art-students': 'Art Students',
  'art-explorers': 'Art Explorers',
  collectives: 'Collectives & Bands',
  institutions: 'Schools & Orgs',
  'public-figures': 'Public Figures',
  creations: 'Featured Creations',
  events: 'Events',
  announcements: 'Announcements',
};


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
    setSelectedCreation,
    setActiveModal,
    addPost,
    addComment,
    joinedCircleIds,
    navigateToCircle,
    openChatWithCreator,
    getRegionalCirclesForCreator,
    getSchoolCirclesForStudent,
    wallSearchQuery,
    setWallSearchQuery,
    setCurrentView,
    showToast,
    t,
    isArtExplorer,
    navigateToProfileTab,
    getProfessionalArtistId,
  } = useApp();

  const activeUserType =
    activeProfile?.userType ||
    (isArtExplorer ? 'Art Explorer' : currentUser ? 'Professional Artist' : null);
  const currentPersona = getUserPersona(activeUserType);
  const isArtProfessional =
    (activeProfile?.userType as string) === 'Professional Artist' ||
    (activeProfile?.userType as string) === 'Art Professional';
  const isArtStudent = activeProfile?.userType === 'Art Student';
  const followersCount = activeProfile?.stats?.followersCount || 0;
  const followingCount =
    followedCreatorIds && followedCreatorIds.length > 0
      ? followedCreatorIds.length
      : activeProfile?.stats?.followingCount || 0;

  // Unified mobile filter, expandable top search & compose post modal states
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isComposeModalOpen, setIsComposeModalOpen] = useState(false);

  // Unified Filter States (All managed in ONE right-hand filter sidebar)
  const [activeWall, setActiveWall] = useState<WallTab>('global');
  const [discoveryFilter, setDiscoveryFilter] = useState<GlobalFilterType>('all');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All Districts');

  // Contextual Circles Refinements
  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [circlesContentType, setCirclesContentType] = useState<'all' | 'posts' | 'creations'>('all');
  const [circlesLevelFilter, setCirclesLevelFilter] = useState<'all' | 'country' | 'state' | 'district'>('all');

  // Contextual Following Refinements
  const [followingSubFilter, setFollowingSubFilter] = useState<'all' | 'saved'>('all');

  // Comment input per post
  const [commentInput, setCommentInput] = useState<{ [key: string]: string }>({});

  const availableDistricts = useMemo(() => {
    if (!selectedState || selectedState === 'All States') return [];
    return INDIA_STATES_DATA[selectedState] || [];
  }, [selectedState]);

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedDistrict('All Districts');
  };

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

  const userLocality = activeProfile?.locality || 'Bengaluru';
  const userRegion = activeProfile?.region || 'Karnataka';
  const userState = formatStateName(activeProfile?.state, activeProfile?.region);
  const userDistrict = formatDistrictName(activeProfile?.district, activeProfile?.locality);
  const userDiscipline: CreativeCategory = activeProfile?.primaryCategory || 'Music';
  const disciplineName = getDisciplineDisplayName(userDiscipline, activeProfile?.artStyle);

  // Creators near user (excluding Music Band sub-pages)
  const individualCreators = creators.filter(
    (c) => c.profileType !== 'Music Band / Ensemble' && !c.bandDetails
  );
  const nearbyCreators = individualCreators.filter(
    (c) =>
      c.id !== activeProfile?.id &&
      (c.locality.toLowerCase() === userLocality.toLowerCase() ||
        c.region.toLowerCase() === userRegion.toLowerCase())
  );
  const recommendedCreators = nearbyCreators.length > 0 ? nearbyCreators : individualCreators.slice(0, 4);

  // User's assigned regional circles from My Profile > My Circles
  const myCircles: RegionalCircle[] = useMemo(() => {
    return getRegionalCirclesForCreator(activeProfile);
  }, [activeProfile, getRegionalCirclesForCreator]);

  const displayedRegionalCircles = myCircles;
  const cleanQuery = wallSearchQuery.trim().toLowerCase();

  // =========================================================================
  // SHARED UNIFIED FILTER HELPERS (Discovery, Discipline, Region, Search)
  // Applied uniformly across Global, Circles, Following & School Wall feeds
  // =========================================================================
  const matchesDisciplineFilter = (categoryName: string, itemCategory?: string, author?: any) => {
    if (categoryName === 'all') return true;
    const cat = categoryName.trim().toLowerCase();
    const postCat = (itemCategory || '').toLowerCase();
    const authorCat = (author?.primaryCategory || '').toLowerCase();
    const authorCategories: string[] = (author?.categories || []).map((c: string) => c.toLowerCase());

    if (cat.includes('visual') || cat.includes('paint')) {
      return (
        postCat.includes('visual') ||
        postCat.includes('paint') ||
        authorCat.includes('visual') ||
        authorCat.includes('paint') ||
        authorCategories.some((c) => c.includes('visual') || c.includes('paint'))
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
    return (
      postCat.includes(cat) ||
      authorCat.includes(cat) ||
      authorCategories.some((c) => c.includes(cat))
    );
  };

  const matchesLocationFilter = (itemState?: string, itemDistrict?: string, author?: any) => {
    if (selectedState !== 'All States') {
      const targetState = selectedState.toLowerCase();
      const postState = (itemState || author?.state || author?.region || '').toLowerCase();
      if (!postState.includes(targetState) && !targetState.includes(postState || '___')) {
        return false;
      }
    }
    if (selectedDistrict !== 'All Districts') {
      const targetDist = selectedDistrict.toLowerCase();
      const postDist = (
        itemDistrict ||
        author?.district ||
        author?.cityVillage ||
        author?.locality ||
        ''
      ).toLowerCase();
      if (!postDist.includes(targetDist) && !targetDist.includes(postDist || '___')) {
        return false;
      }
    }
    return true;
  };

  const matchesDiscoveryFilter = (p: (typeof posts)[number], author?: any) => {
    if (discoveryFilter === 'all') return true;
    if (discoveryFilter === 'trending') {
      return Boolean(p.isTrending) || (p.reachCount || 0) >= 2000 || p.likesCount >= 50;
    }
    if (discoveryFilter === 'artists') {
      if (p.postType && p.postType !== 'artist') return false;
      if (author?.userType && author.userType !== 'Professional Artist' && author.userType !== 'Art Professional') return false;
      if (author?.profileType && author.profileType !== 'Individual') return false;
      return true;
    }
    if (discoveryFilter === 'art-students') {
      return author?.userType === 'Art Student';
    }
    if (discoveryFilter === 'art-explorers') {
      return author?.userType === 'Art Explorer';
    }
    if (discoveryFilter === 'collectives') {
      return (
        p.postType === 'collective' ||
        author?.profileType === 'Collective / Troupe' ||
        author?.profileType === 'Band / Group' ||
        author?.profileType === 'Music Band / Ensemble' ||
        author?.profileType === 'Art Group'
      );
    }
    if (discoveryFilter === 'institutions') {
      return (
        p.postType === 'institution' ||
        author?.profileType === 'Institution' ||
        author?.profileType === 'Art School' ||
        author?.profileType === 'Organization'
      );
    }
    if (discoveryFilter === 'public-figures') {
      return author?.profileType === 'Public Figure';
    }
    if (discoveryFilter === 'creations') {
      return Boolean(p.creationId) || p.postType === 'creation';
    }
    if (discoveryFilter === 'events') {
      return p.postType === 'event' || Boolean(p.eventDetails);
    }
    if (discoveryFilter === 'announcements') {
      return p.postType === 'announcement';
    }
    return true;
  };

  const matchesPostQuery = (
    p: (typeof posts)[number],
    author?: any,
    preSeededCircles?: RegionalCircle[]
  ) => {
    if (!cleanQuery) return true;
    const linkedCreation = creations.find((cr) => cr.id === p.creationId);
    const matchesText = p.text.toLowerCase().includes(cleanQuery);
    const matchesCircle =
      (p.circleName || '').toLowerCase().includes(cleanQuery) ||
      (preSeededCircles || []).some((c) => c.name.toLowerCase().includes(cleanQuery));
    const matchesCreator =
      author &&
      (author.name.toLowerCase().includes(cleanQuery) ||
        author.artistName.toLowerCase().includes(cleanQuery) ||
        author.primaryCategory.toLowerCase().includes(cleanQuery) ||
        author.locality.toLowerCase().includes(cleanQuery) ||
        author.region.toLowerCase().includes(cleanQuery) ||
        (author.artStyle || '').toLowerCase().includes(cleanQuery) ||
        (author.profileType || '').toLowerCase().includes(cleanQuery));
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
    return Boolean(
      matchesText || matchesCircle || matchesCreator || matchesCreation || matchesEvent
    );
  };

  // =========================================================================
  // 1. GLOBAL AO WALL FEED (All Pre-Seeded Group Posts + User Showcase Content)
  // =========================================================================
  const allGlobalEntries = useMemo<UnifiedFeedEntry[]>(() => {
    return buildUnifiedPostsStream({
      posts,
      creations,
      creators,
      deduplicateByCreationId: true,
    });
  }, [posts, creations, creators]);

  const globalEntries = useMemo<UnifiedFeedEntry[]>(() => {
    return allGlobalEntries.filter((entry) => {
      const { post: p, author, preSeededCircles } = entry;
      if (!matchesDiscoveryFilter(p, author)) return false;
      if (!matchesDisciplineFilter(selectedDiscipline, p.category, author)) return false;
      if (!matchesLocationFilter(p.state, p.district, author)) return false;
      return matchesPostQuery(p, author, preSeededCircles);
    });
  }, [
    allGlobalEntries,
    creations,
    discoveryFilter,
    selectedDiscipline,
    selectedState,
    selectedDistrict,
    cleanQuery,
  ]);

  // =========================================================================
  // 2. CIRCLES AO WALL FEED
  // =========================================================================
  const activeCircles: RegionalCircle[] = useMemo(() => {
    let list = myCircles;
    if (selectedCircleId !== 'all') {
      list = list.filter((c) => c.id === selectedCircleId);
    }
    if (circlesLevelFilter !== 'all') {
      list = list.filter((c) => c.hierarchyLevel === circlesLevelFilter);
    }
    if (selectedDiscipline !== 'all') {
      list = list.filter((c) => c.category.toLowerCase() === selectedDiscipline.toLowerCase());
    }
    return list;
  }, [myCircles, selectedCircleId, circlesLevelFilter, selectedDiscipline]);

  const circlesPosts = useMemo(() => {
    return posts
      .map((p) => {
        const matchedCircle = activeCircles.find((c) => isPostInRegionalCircle(p, c, creators));
        return { post: p, matchedCircle };
      })
      .filter(({ post: p, matchedCircle }) => {
        if (!matchedCircle) return false;
        const author = creators.find((c) => c.id === p.creatorId);
        if (!matchesDiscoveryFilter(p, author)) return false;
        if (!matchesDisciplineFilter(selectedDiscipline, p.category, author)) return false;
        if (!matchesLocationFilter(p.state, p.district, author)) return false;
        return matchesPostQuery(p, author);
      })
      .map(({ post, matchedCircle }) => ({
        ...post,
        circleId: post.circleId || matchedCircle!.id,
        circleName: post.circleName || matchedCircle!.name,
      }));
  }, [
    posts,
    activeCircles,
    creators,
    creations,
    discoveryFilter,
    selectedDiscipline,
    selectedState,
    selectedDistrict,
    cleanQuery,
  ]);

  const circlesCreations = useMemo(() => {
    return creations
      .map((cr) => {
        const matchedCircle = activeCircles.find((c) => isCreationInRegionalCircle(cr, c, creators));
        return { creation: cr, matchedCircle };
      })
      .filter(({ creation: cr, matchedCircle }) => {
        if (!matchedCircle) return false;
        const author = creators.find((c) => c.id === cr.creatorId);
        if (!matchesDisciplineFilter(selectedDiscipline, cr.category, author)) return false;
        if (!matchesLocationFilter(author?.state, author?.district, author)) return false;
        if (discoveryFilter === 'artists' && author?.profileType && author.profileType !== 'Individual') {
          return false;
        }
        if (
          discoveryFilter === 'collectives' &&
          author?.profileType !== 'Collective / Troupe' &&
          author?.profileType !== 'Band / Group' &&
          author?.profileType !== 'Music Band / Ensemble' &&
          author?.profileType !== 'Art Group'
        ) {
          return false;
        }
        if (
          discoveryFilter === 'institutions' &&
          author?.profileType !== 'Institution' &&
          author?.profileType !== 'Art School' &&
          author?.profileType !== 'Organization'
        ) {
          return false;
        }
        if (discoveryFilter === 'public-figures' && author?.profileType !== 'Public Figure') {
          return false;
        }
        if (discoveryFilter === 'events' || discoveryFilter === 'announcements') {
          return false;
        }
        if (!cleanQuery) return true;
        const matchesText =
          cr.title.toLowerCase().includes(cleanQuery) ||
          cr.description.toLowerCase().includes(cleanQuery) ||
          cr.style.toLowerCase().includes(cleanQuery);
        const matchesAuthor =
          author &&
          (author.name.toLowerCase().includes(cleanQuery) ||
            author.artistName.toLowerCase().includes(cleanQuery) ||
            author.primaryCategory.toLowerCase().includes(cleanQuery));
        return Boolean(matchesText || matchesAuthor);
      })
      .map(({ creation, matchedCircle }) => ({
        ...creation,
        matchedCircle,
      }));
  }, [
    creations,
    activeCircles,
    creators,
    discoveryFilter,
    selectedDiscipline,
    selectedState,
    selectedDistrict,
    cleanQuery,
  ]);

  const circlesPostEntries = useMemo<UnifiedFeedEntry[]>(() => {
    const seenCreationIds = new Set<string>();
    const list: UnifiedFeedEntry[] = [];

    for (const p of circlesPosts) {
      if (p.creationId && seenCreationIds.has(p.creationId)) continue;
      const author = creators.find((c) => c.id === p.creatorId);
      const linkedCreation = p.creationId
        ? creations.find((cr) => cr.id === p.creationId)
        : undefined;
      if (linkedCreation && linkedCreation.publishStatus === 'draft') continue;

      if (p.creationId) seenCreationIds.add(p.creationId);
      const matchedCircles = activeCircles.filter((c) => isPostInRegionalCircle(p, c, creators));
      const preSeededCircles = resolvePreSeededCirclesForPost(
        p,
        author,
        linkedCreation,
        matchedCircles
      );

      list.push({
        post: p,
        author,
        linkedCreation,
        preSeededCircles,
        isSynthesizedShowcase: false,
      });
    }

    return list.sort(
      (a, b) => new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime()
    );
  }, [circlesPosts, creators, creations, activeCircles]);

  const circlesUnifiedEntries = useMemo<UnifiedFeedEntry[]>(() => {
    const coveredCreationIds = new Set<string>();
    const combined: UnifiedFeedEntry[] = [];

    for (const entry of circlesPostEntries) {
      if (entry.post.creationId) coveredCreationIds.add(entry.post.creationId);
      combined.push(entry);
    }

    for (const cr of circlesCreations) {
      if (cr.publishStatus === 'draft') continue;
      if (coveredCreationIds.has(cr.id)) continue;
      const author = creators.find((c) => c.id === cr.creatorId);
      const synthesizedPost = creationToFeedPost(cr, author, cr.matchedCircle);
      const matchedCircles = activeCircles.filter((c) => isCreationInRegionalCircle(cr, c, creators));
      const preSeededCircles = resolvePreSeededCirclesForPost(
        synthesizedPost,
        author,
        cr,
        matchedCircles
      );

      combined.push({
        post: synthesizedPost,
        author,
        linkedCreation: cr,
        preSeededCircles,
        isSynthesizedShowcase: true,
      });
      coveredCreationIds.add(cr.id);
    }

    return combined.sort(
      (a, b) => new Date(b.post.createdAt).getTime() - new Date(a.post.createdAt).getTime()
    );
  }, [circlesPostEntries, circlesCreations, creators, activeCircles]);

  const getCircleItemCount = (circle: RegionalCircle) => {
    const cPosts = posts.filter((p) => isPostInRegionalCircle(p, circle, creators)).length;
    const cCreations = creations.filter(
      (cr) => cr.publishStatus !== 'draft' && isCreationInRegionalCircle(cr, circle, creators)
    ).length;
    return { posts: cPosts, creations: cCreations, total: cPosts + cCreations };
  };

  // =========================================================================
  // 3. FOLLOWING AO WALL FEED
  // =========================================================================
  const followingEntries = useMemo<UnifiedFeedEntry[]>(() => {
    return allGlobalEntries.filter((entry) => {
      const { post: p, author, preSeededCircles } = entry;
      const isFromFollowed =
        followedCreatorIds.includes(p.creatorId) ||
        (activeProfile && p.creatorId === activeProfile.id);

      if (!isFromFollowed) return false;
      if (followingSubFilter === 'saved' && !bookmarkedPostIds.includes(p.id)) return false;

      if (!matchesDiscoveryFilter(p, author)) return false;
      if (!matchesDisciplineFilter(selectedDiscipline, p.category, author)) return false;
      if (!matchesLocationFilter(p.state, p.district, author)) return false;
      return matchesPostQuery(p, author, preSeededCircles);
    });
  }, [
    allGlobalEntries,
    creations,
    followedCreatorIds,
    activeProfile,
    followingSubFilter,
    bookmarkedPostIds,
    discoveryFilter,
    selectedDiscipline,
    selectedState,
    selectedDistrict,
    cleanQuery,
  ]);

  // =========================================================================
  // 4. SCHOOL WALL FEED (Art Students linked to Art School Circles)
  // =========================================================================
  const studentSchoolCircles = useMemo(() => {
    if (!activeProfile || !isArtStudent) return [];
    return getSchoolCirclesForStudent(activeProfile.id);
  }, [activeProfile, isArtStudent, getSchoolCirclesForStudent]);

  const schoolWallEntries = useMemo<UnifiedFeedEntry[]>(() => {
    if (!isArtStudent || studentSchoolCircles.length === 0) return [];
    const schoolIds = new Set(
      studentSchoolCircles.map((c) => c.schoolProfileId || c.creatorId)
    );
    const circleIds = new Set(studentSchoolCircles.map((c) => c.id));
    return allGlobalEntries.filter((entry) => {
      const { post: p, author, preSeededCircles } = entry;
      const isFromEnrolledSchool =
        schoolIds.has(p.creatorId) || (p.circleId && circleIds.has(p.circleId));
      if (!isFromEnrolledSchool) return false;
      if (!matchesDiscoveryFilter(p, author)) return false;
      if (!matchesDisciplineFilter(selectedDiscipline, p.category, author)) return false;
      if (!matchesLocationFilter(p.state, p.district, author)) return false;
      return matchesPostQuery(p, author, preSeededCircles);
    });
  }, [
    isArtStudent,
    studentSchoolCircles,
    allGlobalEntries,
    creations,
    discoveryFilter,
    selectedDiscipline,
    selectedState,
    selectedDistrict,
    cleanQuery,
  ]);

  const displayedEntries =
    activeWall === 'global'
      ? globalEntries
      : activeWall === 'circles'
      ? circlesUnifiedEntries
      : activeWall === 'school-wall'
      ? schoolWallEntries
      : followingEntries;

  // Count active filters across the unified filter panel
  const activeFilterCount =
    (discoveryFilter !== 'all' ? 1 : 0) +
    (selectedDiscipline !== 'all' ? 1 : 0) +
    (selectedState !== 'All States' ? 1 : 0) +
    (selectedDistrict !== 'All Districts' ? 1 : 0) +
    (activeWall === 'circles' && selectedCircleId !== 'all' ? 1 : 0) +
    (activeWall === 'circles' && circlesLevelFilter !== 'all' ? 1 : 0) +
    (activeWall === 'circles' && circlesContentType !== 'all' ? 1 : 0) +
    (activeWall === 'following' && followingSubFilter !== 'all' ? 1 : 0) +
    (cleanQuery ? 1 : 0);

  const resetAllFilters = () => {
    setDiscoveryFilter('all');
    setSelectedDiscipline('all');
    setSelectedState('All States');
    setSelectedDistrict('All Districts');
    setSelectedCircleId('all');
    setCirclesLevelFilter('all');
    setCirclesContentType('all');
    setFollowingSubFilter('all');
    setWallSearchQuery('');
  };

  // Active removable filter summary items
  const activeFilterItems: Array<{ id: string; label: string; onRemove: () => void }> = [
    ...(discoveryFilter !== 'all'
      ? [
          {
            id: 'discovery',
            label: DISCOVERY_LABELS[discoveryFilter],
            onRemove: () => setDiscoveryFilter('all'),
          },
        ]
      : []),
    ...(selectedDiscipline !== 'all'
      ? [
          {
            id: 'discipline',
            label: selectedDiscipline,
            onRemove: () => setSelectedDiscipline('all'),
          },
        ]
      : []),
    ...(selectedState !== 'All States'
      ? [
          {
            id: 'state',
            label:
              selectedDistrict !== 'All Districts'
                ? `${selectedDistrict}, ${selectedState}`
                : selectedState,
            onRemove: () => handleStateChange('All States'),
          },
        ]
      : []),
    ...(activeWall === 'circles' && selectedCircleId !== 'all'
      ? [
          {
            id: 'circle',
            label: myCircles.find((c) => c.id === selectedCircleId)?.name || 'Selected Circle',
            onRemove: () => setSelectedCircleId('all'),
          },
        ]
      : []),
    ...(activeWall === 'circles' && circlesLevelFilter !== 'all'
      ? [
          {
            id: 'level',
            label:
              circlesLevelFilter === 'country'
                ? 'Pan-India'
                : circlesLevelFilter === 'state'
                ? 'State Guild'
                : 'District',
            onRemove: () => setCirclesLevelFilter('all'),
          },
        ]
      : []),
    ...(activeWall === 'circles' && circlesContentType !== 'all'
      ? [
          {
            id: 'content-type',
            label: circlesContentType === 'posts' ? 'Posts Only' : 'Creations Only',
            onRemove: () => setCirclesContentType('all'),
          },
        ]
      : []),
    ...(activeWall === 'following' && followingSubFilter === 'saved'
      ? [
          {
            id: 'saved',
            label: 'Saved Only',
            onRemove: () => setFollowingSubFilter('all'),
          },
        ]
      : []),
    ...(cleanQuery
      ? [
          {
            id: 'search',
            label: `"${wallSearchQuery.trim()}"`,
            onRemove: () => setWallSearchQuery(''),
          },
        ]
      : []),
  ];

  const renderPostsList = (entriesToDisplay: UnifiedFeedEntry[]) => {
    if (
      !currentUser &&
      (activeWall === 'circles' || activeWall === 'following' || activeWall === 'school-wall')
    ) {
      return null;
    }

    if (entriesToDisplay.length === 0) {
      return (
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-3 shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200">
              <Compass className="h-6 w-6" />
            </div>
            <h3 className="font-display font-bold text-base text-[#0B1E38]">
              {activeFilterCount > 0
                ? 'No posts match your selected filters'
                : activeWall === 'school-wall'
                ? 'Your School Wall is waiting for updates'
                : activeWall === 'following'
                ? 'Your Following stream is quiet'
                : 'No posts to display in this feed yet'}
            </h3>
            <p className="text-xs max-w-md mx-auto text-slate-500 leading-relaxed">
              {activeFilterCount > 0
                ? 'Try clearing one or more discovery, discipline, or region filters from the right-hand filter panel to broaden your feed.'
                : activeWall === 'school-wall'
                ? studentSchoolCircles.length === 0
                  ? 'Join an Art School Circle from any Art School page (or ask your school to add you from their School Circle panel) to see school announcements here.'
                  : 'No published updates from your enrolled Art Schools yet. New workshops, notices, and exhibitions will appear here automatically.'
                : activeWall === 'following'
                ? 'Follow creators from the Global AO Wall or Circles to see their studio updates and releases here.'
                : 'Be the first artist to share a creation, rehearsal note, or exhibition event.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="ao-btn-navy onboarding-white-text px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
              )}
              {activeWall === 'school-wall' && (
                <button
                  type="button"
                  onClick={() => setCurrentView('academia')}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0171d3] hover:bg-[#015eb0] text-white onboarding-white-text transition-colors cursor-pointer"
                >
                  Explore Art Schools
                </button>
              )}
              {activeWall === 'following' && (
                <button
                  type="button"
                  onClick={() => setActiveWall('global')}
                  className="ao-btn-stone px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Explore Global AO Wall
                </button>
              )}
            </div>
          </div>

          {creators.length > 0 && activeWall === 'following' && activeFilterCount === 0 && (
            <div className="space-y-3">
              <h4 className="font-display font-bold text-sm text-[#0B1E38]">
                Featured Creators to Follow
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {individualCreators.slice(0, 4).map((c) => (
                  <CreatorCard key={c.id} creator={c} />
                ))}
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {entriesToDisplay.map((entry) => {
          const { post, linkedCreation, preSeededCircles } = entry;
          const author: CreatorProfile =
            entry.author ||
            creators.find((c) => c.id === post.creatorId) || {
              id: post.creatorId,
              userId: post.creatorId,
              name: 'Artistocean Artist',
              artistName: 'Artistocean Artist',
              avatar:
                'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80',
              primaryCategory: (post.category || 'Visual Art') as CreativeCategory,
              categories: [(post.category || 'Visual Art') as CreativeCategory],
              artStyle: post.category || 'Fine Art',
              experienceYears: 0,
              creatorType: 'independent',
              locality: post.district || 'India',
              region: post.state || 'India',
              country: 'India',
              bio: '',
              tier: 'basic',
              verificationStatus: 'none',
              stats: { followersCount: 0, followingCount: 0, creationsCount: 0, profileViews: 0 },
              joinedAt: post.createdAt,
            };

          const synthCreationId = extractCreationIdFromShowcasePostId(post.id);
          const isLiked = synthCreationId
            ? likedCreationIds.includes(synthCreationId)
            : likedPostIds.includes(post.id);

          return (
            <AoWallPostCard
              key={post.id}
              post={post}
              author={author}
              linkedCreation={linkedCreation}
              preSeededCircles={preSeededCircles}
              onNavigateToCircle={(circleId, circleData) =>
                navigateToCircle(circleId, circleData)
              }
              currentUser={currentUser}
              activeProfile={activeProfile}
              isLiked={isLiked}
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

  const renderCreationsGrid = (
    creationsToDisplay: ((typeof creations)[0] & { matchedCircle?: RegionalCircle })[]
  ) => {
    if (!currentUser && activeWall === 'circles') return null;

    if (creationsToDisplay.length === 0) {
      return (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-3 shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200">
            <Palette className="h-6 w-6" />
          </div>
          <h3 className="font-display font-bold text-base text-[#0B1E38]">
            No creations matching your active filters
          </h3>
          <p className="text-xs max-w-sm mx-auto text-slate-500">
            Try switching to All My Circles or clearing your discovery and region filters on the right.
          </p>
          {activeFilterCount > 0 && (
            <div className="pt-1">
              <button
                type="button"
                onClick={resetAllFilters}
                className="ao-btn-navy onboarding-white-text px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Reset All Filters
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
              className="group ao-main-card-compact hover:border-[#0B556A]/35 hover:shadow-md transition-all flex flex-col"
            >
              <div className="ao-card-ribbon" />
              <div
                className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden cursor-pointer"
                onClick={() => setSelectedCreation(cr)}
              >
                <img
                  src={resolveSafeImageUrl(cr.mediaUrl)}
                  alt={cr.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                  <p className="text-[11px] text-slate-200/95 truncate">
                    {cr.category}
                    {matchedCircle ? ` · ${matchedCircle.name}` : ''}
                  </p>
                  <h4 className="font-display font-bold text-sm leading-snug truncate drop-shadow-sm group-hover:text-amber-200 transition-colors mt-0.5">
                    {cr.title}
                  </h4>
                  <p className="text-xs text-slate-200 truncate opacity-90">
                    {cr.style} {cr.year ? `· ${cr.year}` : ''}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-white flex items-center justify-between gap-2 border-t border-stone-100 mt-auto">
                {author ? (
                  <div
                    className="flex items-center gap-2 min-w-0 cursor-pointer group/author"
                    onClick={() => navigateToProfile(author.id)}
                  >
                    <img
                      src={resolveSafeImageUrl(author.avatar)}
                      alt={author.artistName}
                      referrerPolicy="no-referrer"
                      className="h-7 w-7 rounded-full object-cover border border-stone-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate group-hover/author:underline">
                        {author.artistName || author.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {[author.locality, author.region].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Circle Artist</span>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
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
                    <span className="text-xs font-mono tabular-nums">
                      {cr.likesCount + (isLiked ? 1 : 0)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedCreation(cr)}
                    className="ao-btn-navy onboarding-white-text px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95"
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

  const renderMemberGate = (wallKind: 'circles' | 'following') => (
    <div className="ao-main-card text-slate-800">
      <div className="ao-card-ribbon" />
      <div className="p-8 sm:p-10 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200">
          <Lock className="h-7 w-7" />
        </div>
        <div className="max-w-md mx-auto space-y-2">
          <p className="text-xs font-semibold text-[#A14B0C]">Logged-In Members Only</p>
          <h3 className="font-display text-xl font-bold text-[#0B1E38]">
            {wallKind === 'circles'
              ? 'Circles AO Wall is reserved for members'
              : 'Following AO Wall is reserved for members'}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            {wallKind === 'circles'
              ? 'A personalized community feed based on your regional Circle selections, district guilds, and state arts circles. Sign in or create an account to unlock your Circles stream.'
              : 'Curate your personal creative stream. Follow independent artists, ensembles, schools, and organizations to see their latest releases and studio notes.'}
          </p>
        </div>
        <div className="pt-2 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveModal('login')}
            className="ao-btn-stone px-5 py-2.5 text-xs font-semibold rounded-xl cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('onboarding')}
            className="ao-btn-navy onboarding-white-text px-5 py-2.5 text-xs font-bold rounded-xl active:scale-95 cursor-pointer"
          >
            Create Account
          </button>
        </div>
      </div>
    </div>
  );

  const unifiedFilterProps = {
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
    circlesPostsCount: circlesPostEntries.length,
    circlesCreationsCount: circlesCreations.length,
    getCircleItemCount,
    followingSubFilter,
    setFollowingSubFilter,
    bookmarkedCount: bookmarkedPostIds.length,
    activeFilterCount,
    resetAllFilters,
  };

  const accentColor = currentUser ? currentPersona.mainColor : '#0B556A';
  const wallScopeTabs: Array<{
    id: WallTab;
    label: string;
    shortLabel: string;
    meta: string;
    locked?: boolean;
    icon: React.ReactNode;
  }> = [
    {
      id: 'global',
      label: 'Global AO Wall',
      shortLabel: 'Global',
      meta: `${globalEntries.length}`,
      icon: <Globe2 className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: 'circles',
      label: 'Circles AO Wall',
      shortLabel: 'Circles',
      meta: currentUser ? `${circlesUnifiedEntries.length}` : 'Members',
      locked: !currentUser,
      icon: <Compass className="h-3.5 w-3.5 shrink-0" />,
    },
    {
      id: 'following',
      label: 'Following AO Wall',
      shortLabel: 'Following',
      meta: currentUser ? `${followingEntries.length}` : 'Members',
      locked: !currentUser,
      icon: <UserCheck className="h-3.5 w-3.5 shrink-0" />,
    },
    ...(currentUser && isArtStudent
      ? [
          {
            id: 'school-wall' as WallTab,
            label: 'School Wall',
            shortLabel: 'School',
            meta: `${schoolWallEntries.length}`,
            icon: <GraduationCap className="h-3.5 w-3.5 shrink-0" />,
          },
        ]
      : []),
  ];

  return (
    <div
      className="min-h-screen py-1.5 sm:py-4 text-slate-900 transition-colors duration-300"
      style={{ backgroundColor: currentUser ? currentPersona.pageBg : '#F8F6F1' }}
    >
      <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-2 sm:space-y-4">
        {/* ================================================================= */}
        {/* MERGED COMPACT TOP HEADER: AO Wall + User + Metrics + Search      */}
        {/* Mobile (<sm): Single avatar-height strip (2 tight lines beside    */}
        {/* avatar) to minimize vertical footprint. Desktop: Single row.      */}
        {/* ================================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-4 pb-2 sm:pb-3 border-b border-stone-200/80">
          {currentUser ? (
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
              <img
                src={
                  activeProfile?.avatar ||
                  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=150&q=80'
                }
                alt={activeProfile?.artistName || activeProfile?.name || 'User'}
                referrerPolicy="no-referrer"
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl object-cover border border-stone-200 shadow-2xs shrink-0"
              />

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-0.5 sm:gap-x-3 sm:gap-y-1 min-w-0 flex-1">
                {/* Merged AO Wall + Active User Name */}
                <div className="flex items-baseline gap-1.5 sm:gap-2 min-w-0 leading-none">
                  <h1
                    className="fredericka-the-great-regular hero-banner-title font-fredericka text-lg sm:text-[28px] leading-none text-[#0B556A] tracking-wide shrink-0"
                    style={{ fontFamily: '"Fredericka the Great", serif' }}
                  >
                    AO Wall
                  </h1>
                  <span className="text-stone-300 font-light text-xs sm:text-base shrink-0" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-display font-extrabold text-xs sm:text-base text-[#0B1E38] truncate leading-tight">
                    {activeProfile?.artistName || activeProfile?.name || currentUser.name}
                  </span>
                </div>

                <span className="hidden sm:inline text-stone-300 font-light" aria-hidden="true">
                  |
                </span>

                {/* Compact Followers / Following / Live Drops */}
                <div className="flex items-center gap-x-2.5 sm:gap-x-3.5 text-[11px] sm:text-xs text-slate-600 leading-none overflow-x-auto no-scrollbar">
                  {(isArtProfessional || isArtStudent) && (
                    <div className="inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0">
                      <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#0B556A]" />
                      <span className="font-mono tabular-nums font-bold text-[#0B1E38]">
                        {followersCount.toLocaleString()}
                      </span>
                      <span>Followers</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!currentUser) {
                        showToast('Please log in to view artists you follow.');
                        setActiveModal('login');
                        return;
                      }
                      const targetId = activeProfile?.id || currentUser?.profileId || getProfessionalArtistId();
                      navigateToProfileTab('following', targetId || undefined);
                    }}
                    className="inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 hover:text-[#0B556A] transition-colors cursor-pointer"
                    title="Open Artists I Follow in My Profile"
                  >
                    <UserCheck className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#0B556A]" />
                    <span className="font-mono tabular-nums font-bold text-[#0B1E38]">
                      {followingCount.toLocaleString()}
                    </span>
                    <span>Following</span>
                  </button>

                  <div className="inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0">
                    <Flame className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#A14B0C]" />
                    <span className="font-mono tabular-nums font-bold text-[#0B1E38]">
                      {allGlobalEntries.length.toLocaleString()}
                    </span>
                    <span className="sm:hidden">Drops</span>
                    <span className="hidden sm:inline">Live Drops</span>
                  </div>
                </div>
              </div>

              {/* Mobile Create Post Button */}
              <button
                type="button"
                onClick={() => setIsComposeModalOpen(true)}
                className="lg:hidden inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094557] text-white onboarding-white-text text-[11px] sm:text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <PenSquare className="h-3.5 w-3.5 shrink-0" />
                <span>Create Post</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-3 min-w-0 flex-1">
              <div className="flex items-baseline gap-2 min-w-0">
                <h1
                  className="fredericka-the-great-regular hero-banner-title font-fredericka text-xl sm:text-[28px] leading-none text-[#0B556A] tracking-wide shrink-0"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  AO Wall
                </h1>
                <span className="hidden sm:inline text-stone-300 font-light" aria-hidden="true">
                  |
                </span>
                <div className="flex items-center gap-x-2 sm:gap-x-3 text-[11px] sm:text-xs text-slate-600">
                  <span className="whitespace-nowrap">
                    <strong className="font-mono tabular-nums text-[#0B1E38]">
                      {creators.length.toLocaleString()}
                    </strong>{' '}
                    Artists
                  </span>
                  <span className="text-stone-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="whitespace-nowrap">
                    <strong className="font-mono tabular-nums text-[#0B1E38]">
                      {allGlobalEntries.length.toLocaleString()}
                    </strong>{' '}
                    <span className="sm:hidden">Drops</span>
                    <span className="hidden sm:inline">Live Drops</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => requireAuthForAction('create a post')}
                  className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B556A] hover:bg-[#094557] text-white onboarding-white-text text-[11px] font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <PenSquare className="h-3 w-3 shrink-0" />
                  <span>Post</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('login')}
                  className="ao-btn-navy onboarding-white-text px-2.5 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Sign In
                </button>
              </div>
            </div>
          )}

          {/* Desktop Create Post Button + Search Input */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!requireAuthForAction('create a post')) return;
                setIsComposeModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B556A] hover:bg-[#094557] text-white onboarding-white-text text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            >
              <PenSquare className="h-3.5 w-3.5 shrink-0" />
              <span>Create Post</span>
            </button>

            <div className="relative w-64 xl:w-72 shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={wallSearchQuery}
                onChange={(e) => setWallSearchQuery(e.target.value)}
                placeholder="Search feed, artists, works..."
                className="w-full pl-9 pr-8 py-2 text-xs rounded-xl border border-stone-300/90 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B556A] shadow-xs transition-all"
              />
              {wallSearchQuery && (
                <button
                  type="button"
                  onClick={() => setWallSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* UNIFIED TWO-COLUMN STANDARD LAYOUT FOR ALL AO WALL MODES          */}
        {/* Left (8 cols): Filtered Content Stream                            */}
        {/* Right (4 cols): ONE Standard Merged Filter Rail + Discovery       */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
          {/* LEFT CONTENT COLUMN (8 cols): Always holds filtered feed content */}
          <main className="min-w-0 lg:col-span-8 space-y-3 sm:space-y-5">
            {/* Enlarged Mobile Search Bar (on top) + Full-Width Feed Scope Bar + Mobile Filter Panel */}
            <div className="flex flex-col gap-2">
              {/* Mobile Enlarged Expandable Search Bar (opens on top when Search icon is tapped) */}
              {isMobileSearchOpen && (
                <div className="lg:hidden relative w-full">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#0B556A]" />
                  <input
                    type="text"
                    value={wallSearchQuery}
                    onChange={(e) => setWallSearchQuery(e.target.value)}
                    placeholder="Search feed, artists, works..."
                    autoFocus
                    className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border-2 border-[#0B556A] bg-white text-slate-900 placeholder-slate-400 focus:outline-none shadow-md transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (wallSearchQuery) {
                        setWallSearchQuery('');
                      } else {
                        setIsMobileSearchOpen(false);
                      }
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 cursor-pointer"
                    aria-label={wallSearchQuery ? 'Clear search' : 'Close search'}
                    title={wallSearchQuery ? 'Clear search' : 'Close search'}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Full-Width Horizontal Feed Scope Bar (Matches post width across mobile & desktop) */}
              <div className="w-full flex items-center gap-1 sm:gap-1.5 p-1 rounded-xl border border-stone-200/90 bg-[#F4F0E8]/90">
                <div
                  className={`flex-1 min-w-0 ${
                    wallScopeTabs.length === 4
                      ? 'grid grid-cols-2 sm:grid-cols-4'
                      : 'flex items-stretch lg:grid lg:grid-cols-3'
                  } gap-1 sm:gap-1.5`}
                  role="tablist"
                  aria-label="AO Wall Feed Scope"
                >
                  {wallScopeTabs.map((scope) => {
                    const isSelected = activeWall === scope.id;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveWall(scope.id)}
                        className={`flex-auto lg:w-full min-w-0 inline-flex items-center justify-center gap-1 sm:gap-2 px-1.5 sm:px-3 py-2 min-h-[40px] rounded-lg border text-[11px] sm:text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'text-white onboarding-white-text shadow-xs'
                            : 'bg-white/85 hover:bg-white text-[#0B1E38] border-transparent hover:border-stone-200/90'
                        }`}
                        style={
                          isSelected
                            ? { backgroundColor: accentColor, borderColor: accentColor }
                            : undefined
                        }
                      >
                        <span
                          className={`hidden min-[390px]:inline-flex ${
                            isSelected ? 'text-white' : 'text-[#0B556A]'
                          }`}
                        >
                          {scope.icon}
                        </span>
                        <span className="truncate sm:hidden">{scope.shortLabel}</span>
                        <span className="truncate hidden sm:inline">{scope.label}</span>
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] sm:text-[11px] font-mono tabular-nums shrink-0 ${
                            isSelected ? 'text-white/90 font-semibold' : 'text-slate-500'
                          }`}
                        >
                          {scope.locked && <Lock className="h-2.5 w-2.5 shrink-0" />}
                          <span className={scope.locked ? 'hidden md:inline' : ''}>{scope.meta}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Mobile Search Icon (just before Filters) & Filters Icon directly next to Following */}
                <div className="lg:hidden flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsMobileSearchOpen((prev) => !prev)}
                    aria-label="Toggle search bar"
                    aria-expanded={isMobileSearchOpen}
                    title="Search AO Wall"
                    className={`relative h-10 w-10 inline-flex items-center justify-center rounded-lg border transition-all active:scale-95 cursor-pointer ${
                      isMobileSearchOpen || Boolean(wallSearchQuery)
                        ? 'bg-[#0B556A] text-white onboarding-white-text border-[#0B556A] shadow-xs'
                        : 'bg-white/90 hover:bg-white text-[#0B1E38] border-stone-200/80'
                    }`}
                  >
                    <Search className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen((prev) => !prev)}
                    aria-label="Toggle AO Wall filters"
                    aria-expanded={isMobileFilterOpen}
                    title="AO Wall Filters"
                    className={`relative h-10 w-10 inline-flex items-center justify-center rounded-lg border transition-all active:scale-95 cursor-pointer ${
                      isMobileFilterOpen || activeFilterCount > 0
                        ? 'bg-[#0B556A] text-white onboarding-white-text border-[#0B556A] shadow-xs'
                        : 'bg-white/90 hover:bg-white text-[#0B556A] border-stone-200/80'
                    }`}
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    {activeFilterCount > 0 && (
                      <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-[#A14B0C] text-white onboarding-white-text text-[10px] font-mono tabular-nums font-bold leading-4 text-center">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Pop-out Filter Menu Modal */}
              {isMobileFilterOpen && (
                <div
                  className="fixed inset-0 z-[95] lg:hidden bg-[#0B1E38]/65 backdrop-blur-sm flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in duration-200"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) setIsMobileFilterOpen(false);
                  }}
                >
                  <div className="w-full sm:max-w-md max-h-[85dvh] bg-[#FDFCFA] rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250 border border-stone-200">
                    {/* Mobile Drag Handle */}
                    <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-white shrink-0">
                      <span className="h-1 w-10 rounded-full bg-stone-300" aria-hidden="true" />
                    </div>

                    {/* Modal Header */}
                    <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between bg-white shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-xl bg-[#0B556A]/10 text-[#0B556A] flex items-center justify-center">
                          <SlidersHorizontal className="h-4 w-4" />
                        </div>
                        <h3 className="font-display font-bold text-base text-[#0B1E38]">
                          AO Wall Filters
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsMobileFilterOpen(false)}
                        className="h-10 w-10 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1E38] hover:bg-stone-100 transition-colors cursor-pointer"
                        title="Close filters"
                        aria-label="Close filters"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    {/* Scrollable Filter Panel Content */}
                    <div className="p-4 sm:p-5 overflow-y-auto flex-1 overscroll-contain space-y-4">
                      <AoWallUnifiedFilterPanel {...unifiedFilterProps} />
                    </div>

                    {/* Modal Footer / Apply Button */}
                    <div className="p-4 border-t border-stone-200 bg-stone-50/90 shrink-0 flex items-center justify-between gap-3 safe-area-bottom">
                      <button
                        type="button"
                        onClick={() => {
                          resetAllFilters();
                        }}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                      >
                        Reset All
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsMobileFilterOpen(false)}
                        className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B556A] hover:bg-[#0B3D4C] text-white onboarding-white-text text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                      >
                        Apply Filters ({activeFilterCount})
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeFilterItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 mr-0.5">Filtered by:</span>
                  {activeFilterItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onRemove}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-stone-50 border border-stone-200/90 text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer whitespace-nowrap"
                      title={`Remove ${item.label} filter`}
                    >
                      <span>{item.label}</span>
                      <X className="h-3 w-3 text-slate-400" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] hover:underline ml-auto cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset all</span>
                  </button>
                </div>
              )}
            </div>

            {/* Filtered Feed Stream */}
            {activeWall === 'circles' && !currentUser ? (
              renderMemberGate('circles')
            ) : activeWall === 'following' && !currentUser ? (
              renderMemberGate('following')
            ) : activeWall === 'circles' && currentUser ? (
              <>
                {circlesContentType === 'creations' && renderCreationsGrid(circlesCreations)}
                {circlesContentType === 'posts' && renderPostsList(circlesPostEntries)}
                {circlesContentType === 'all' && renderPostsList(circlesUnifiedEntries)}
              </>
            ) : (
              renderPostsList(displayedEntries)
            )}
          </main>

          {/* RIGHT FILTER RAIL & SIDEBAR (4 cols): Always on right-hand side */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            {/* Desktop Unified Filter Panel (All Wall Scopes + All Discovery Filters in ONE area) */}
            <div className="hidden lg:block">
              <AoWallUnifiedFilterPanel {...unifiedFilterProps} />
            </div>

            {/* Community Discovery Widgets neatly below the filter panel */}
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
            <div className="ao-main-card-compact transition-all text-slate-900">
              <div className="ao-card-ribbon" />
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
                  <div>
                    <p className="text-xs font-semibold text-[#A14B0C]">Regional Guilds</p>
                    <h3 className="font-display font-bold text-sm text-[#0B1E38] mt-0.5">
                      Active Regional Circles
                    </h3>
                    <p className="text-xs mt-0.5 text-slate-500">
                      {disciplineName} · {userDistrict}, {userState}
                    </p>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FAF8F4] border border-stone-200 text-[#0B556A]">
                    <Users className="h-4 w-4" />
                  </div>
                </div>

                <div className="space-y-2.5">
                  {displayedRegionalCircles.length === 0 ? (
                    <div className="p-4 text-center rounded-xl border border-dashed border-stone-300 text-xs text-slate-500">
                      No active regional circles yet
                    </div>
                  ) : (
                    displayedRegionalCircles.map((circle) => (
                      <div
                        key={circle.id}
                        onClick={() => navigateToCircle(circle.id, circle)}
                        className="ao-sub-panel cursor-pointer group flex items-center justify-between p-3 hover:border-[#0B556A]/40 hover:bg-white transition-all"
                      >
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="text-[11px] font-semibold text-[#0B556A] mb-0.5">
                            {circle.levelLabel}
                          </div>
                          <h4 className="font-semibold text-xs truncate transition-colors text-[#0B1E38] group-hover:text-[#0B556A]">
                            {circle.name}
                          </h4>
                          <p className="text-xs mt-0.5 truncate text-slate-500">
                            <span className="font-mono tabular-nums">
                              {circle.memberCount.toLocaleString()}
                            </span>{' '}
                            creators ·{' '}
                            <span className="text-[#0B556A] font-medium">{circle.category}</span>
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 group-hover:text-[#0B556A] transition-all shrink-0" />
                      </div>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('circles')}
                  className="ao-btn-stone w-full py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Browse all regional circles</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Compose Post Modal Popup */}
      <ComposeAoWallPostModal
        isOpen={isComposeModalOpen}
        onClose={() => setIsComposeModalOpen(false)}
        activeProfile={activeProfile}
        userName={currentUser?.name || 'Artist'}
        myCircles={myCircles}
        onPublish={({ text, mediaUrl, circleId, circleName, category, postType }) => {
          addPost(text, mediaUrl, undefined, circleId, circleName, category, postType);
          if (circlesContentType === 'creations') {
            setCirclesContentType('all');
          }
        }}
      />
    </div>
  );
};
