import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useMemo, useState } from 'react';
import {
  Compass,
  MapPin,
  Search,
  Plus,
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  Heart,
  Bookmark,
  Send,
  Calendar,
  Check,
  UserPlus,
  UserCheck,
  Layers,
  Palette,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Circle,
  CreativeCategory,
  CreatorProfile,
  Creation,
  Post,
  ArtEvent,
} from '../types';
import {
  RegionalCircle,
  isCreatorInRegionalCircle,
  isPostInRegionalCircle,
  isCreationInRegionalCircle,
  matchesCategoryName,
} from '../utils/circleUtils';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { UserPersonaConfig } from '../utils/userPersona';
import {
  creationToFeedPost,
  extractCreationIdFromShowcasePostId,
} from '../utils/wallFeedUtils';

import martHeroImg from '../assets/images/ao_mart_gallery_hero_1795072432590.jpg';
import martPaintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import martSculptureImg from '../assets/images/ao_mart_collection_sculpture_1795077922992.jpg';
import martPrintsImg from '../assets/images/ao_mart_collection_prints_1795077923194.jpg';
import martCraftImg from '../assets/images/ao_mart_collection_craft_1795077948752.jpg';
import schoolHeroStudioImg from '../assets/images/art_school_hero_studio_1795929900171.jpg';
import schoolCompetitionImg from '../assets/images/art_school_competition_canvas_1795929900877.jpg';
import schoolMusicDanceImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import exhibition2024Img from '../assets/images/awards_exhibition_2024_1795088061750.jpg';
import ceremony2025Img from '../assets/images/awards_ceremony_2025_1795088061469.jpg';

const ALL_DISCIPLINES: CreativeCategory[] = [
  'Music',
  'Visual Art',
  'Dance',
  'Theatre',
  'Photography',
  'Writing',
  'Film',
  'Craft',
  'Design',
  'Cheff',
  'Makup Artist',
  'Content Creator',
  'Digital/IT',
  'Other',
];

type CircleScopeFilter = 'all' | 'district' | 'state' | 'country' | 'community';
type WorkspaceTab = 'discussions' | 'members' | 'showcase' | 'gatherings';
type MemberRoleFilter = 'all' | 'artist' | 'school' | 'student' | 'explorer' | 'organization';
type PostIntent = 'Discussion' | 'Collaboration' | 'Critique' | 'Gathering';

export interface UnifiedCircleItem extends Circle {
  scopeType: 'district' | 'state' | 'country' | 'school' | 'community';
  scopeLabel: string;
  locationLabel: string;
  isRegional: boolean;
  regionalRef?: RegionalCircle;
}

interface MyCirclesExperienceProps {
  creator: CreatorProfile;
  persona: UserPersonaConfig;
  isOwnProfile: boolean;
  isExplorer: boolean;
  isArtSchool: boolean;
  isStudent: boolean;
  explorerCircles: RegionalCircle[];
  currentDisciplines: CreativeCategory[];
  activeDisciplineFilter: string;
  onChangeDisciplineFilter: (filter: string) => void;
  onRemoveDiscipline: (cat: CreativeCategory) => void;
  onOpenAddDiscipline: () => void;
  onOpenCircleFullView: (circleId: string, circleData?: Circle) => void;
  onOpenCirclesHub: () => void;
}

const getLocalFallbackCover = (
  category?: string,
  scope?: UnifiedCircleItem['scopeType']
): string => {
  if (scope === 'school') return schoolHeroStudioImg;
  const cat = (category || '').toLowerCase();
  if (cat.includes('music') || cat.includes('dance')) return schoolMusicDanceImg;
  if (cat.includes('visual') || cat.includes('paint')) {
    return scope === 'country' ? martHeroImg : martPaintingsImg;
  }
  if (cat.includes('craft')) return martCraftImg;
  if (cat.includes('design') || cat.includes('sculpt')) return martSculptureImg;
  if (cat.includes('photo') || cat.includes('writ')) return martPrintsImg;
  if (cat.includes('theatre') || cat.includes('film')) return ceremony2025Img;
  if (scope === 'country') return exhibition2024Img;
  return schoolCompetitionImg;
};

const getRoleDisplayLabel = (profile: CreatorProfile): string => {
  if (isArtSchoolProfile(profile)) return 'Art School';
  if (profile.profileType === 'Music Band / Ensemble' || profile.profileType === 'Band / Group') {
    return 'Music Band';
  }
  if (profile.profileType === 'Collective / Troupe' || profile.profileType === 'Art Group') {
    return 'Collective';
  }
  if (profile.profileType === 'Organization' || profile.profileType === 'Institution') {
    return profile.profileType;
  }
  if (profile.profileType === 'Public Figure') return 'Public Figure';
  return profile.userType || 'Member';
};

const getRoleWelcomeCopy = (profile: CreatorProfile): string => {
  if (isArtSchoolProfile(profile)) {
    return 'Connect your faculty, students, and institution with regional guilds, art enthusiasts, and peer studios across India.';
  }
  if (profile.userType === 'Art Student') {
    return 'Find mentors, peer critique groups, campus showcases, and regional creative collectives matched to your discipline.';
  }
  if (profile.userType === 'Art Explorer') {
    return 'Follow local exhibitions, join cultural conversations, and discover artists, schools, and workshops across your favourite disciplines.';
  }
  if (
    profile.profileType === 'Organization' ||
    profile.profileType === 'Institution' ||
    profile.profileType === 'Collective / Troupe' ||
    profile.profileType === 'Art Group'
  ) {
    return 'Coordinate cultural programmes, discover regional talent, and engage artists and schools across district, state, and national networks.';
  }
  return 'Collaborate with fellow artists, art schools, students, and patrons across your district, state, and pan-India creative circles.';
};

const formatRelativeDate = (iso?: string): string => {
  if (!iso) return 'Recently';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  const diffMs = Date.now() - parsed.getTime();
  const diffHours = Math.floor(diffMs / 3600000);
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const isCreatorMatchingCircle = (member: CreatorProfile, circle: UnifiedCircleItem): boolean => {
  if (member.isSuspended) return false;
  if (circle.scopeType === 'school') {
    if (member.id === circle.schoolProfileId || member.id === circle.creatorId) return true;
    return Boolean(circle.studentProfileIds?.includes(member.id));
  }
  if (circle.isRegional && circle.regionalRef) {
    return isCreatorInRegionalCircle(member, circle.regionalRef);
  }
  const memberCats = [member.primaryCategory, ...(member.categories || [])].filter(Boolean);
  return (
    member.id === circle.creatorId ||
    memberCats.some((cat) => matchesCategoryName(circle.category, cat))
  );
};

const isPostMatchingCircle = (
  post: Post,
  circle: UnifiedCircleItem,
  allCreators: CreatorProfile[]
): boolean => {
  if (circle.scopeType === 'school') {
    return (
      post.circleId === circle.id ||
      (post.postType === 'announcement' && post.creatorId === circle.schoolProfileId)
    );
  }
  if (circle.isRegional && circle.regionalRef) {
    return isPostInRegionalCircle(post, circle.regionalRef, allCreators);
  }
  if (post.circleId && post.circleId === circle.id) return true;
  if (post.circleName && post.circleName.toLowerCase() === circle.name.toLowerCase()) return true;
  if (post.category && matchesCategoryName(circle.category, post.category)) return true;
  const author = allCreators.find((c) => c.id === post.creatorId);
  return Boolean(author && matchesCategoryName(circle.category, author.primaryCategory));
};

const isCreationMatchingCircle = (
  creation: Creation,
  circle: UnifiedCircleItem,
  allCreators: CreatorProfile[]
): boolean => {
  if (circle.scopeType === 'school') {
    return (
      creation.creatorId === circle.schoolProfileId ||
      Boolean(circle.studentProfileIds?.includes(creation.creatorId))
    );
  }
  if (circle.isRegional && circle.regionalRef) {
    return isCreationInRegionalCircle(creation, circle.regionalRef, allCreators);
  }
  if (creation.circleId && creation.circleId === circle.id) return true;
  return matchesCategoryName(circle.category, creation.category);
};

const isEventMatchingCircle = (event: ArtEvent, circle: UnifiedCircleItem): boolean => {
  if (circle.scopeType === 'school') {
    return event.organizerId === circle.schoolProfileId || matchesCategoryName(circle.category, event.category);
  }
  const catMatch = matchesCategoryName(circle.category, event.category);
  if (!catMatch) return false;
  if (circle.scopeType === 'district' && circle.regionalRef?.district) {
    const loc = `${event.location} ${event.venue}`.toLowerCase();
    const target = circle.regionalRef.district.toLowerCase();
    if (loc.includes(target) || loc.includes('online')) return true;
  }
  return true;
};

export const MyCirclesExperience: React.FC<MyCirclesExperienceProps> = ({
  creator,
  persona,
  isOwnProfile,
  isExplorer,
  isArtSchool,
  isStudent,
  explorerCircles,
  currentDisciplines,
  activeDisciplineFilter,
  onChangeDisciplineFilter,
  onRemoveDiscipline,
  onOpenAddDiscipline,
  onOpenCircleFullView,
  onOpenCirclesHub,
}) => {
  const {
    circles,
    joinedCircleIds,
    joinCircle,
    leaveCircle,
    createCircle,
    getSchoolCircleForSchool,
    getSchoolCirclesForStudent,
    creators,
    posts,
    creations,
    events,
    currentUser,
    activeProfile,
    addPost,
    addComment,
    toggleLikePost,
    likedPostIds,
    likedCreationIds,
    toggleBookmarkPost,
    isBookmarkedPost,
    toggleFollow,
    isFollowing,
    toggleAttendEvent,
    isAttendingEvent,
    navigateToProfile,
    setSelectedCreation,
    setActiveModal,
    showToast,
  } = useApp();

  // Interactive workspace state
  const [scopeFilter, setScopeFilter] = useState<CircleScopeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllAtlasCards, setShowAllAtlasCards] = useState(false);
  const [selectedCircleId, setSelectedCircleId] = useState<string>('all');
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('discussions');
  const [memberRoleFilter, setMemberRoleFilter] = useState<MemberRoleFilter>('all');

  // Inline Circle Post Composer
  const [composerText, setComposerText] = useState('');
  const [composerIntent, setComposerIntent] = useState<PostIntent>('Discussion');
  const [composerTargetCircleId, setComposerTargetCircleId] = useState<string>('');

  // Inline Comment drawers & broken media fallback tracking
  const [openCommentPostIds, setOpenCommentPostIds] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Create Community Circle Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCircleName, setNewCircleName] = useState('');
  const [newCircleCategory, setNewCircleCategory] = useState<CreativeCategory>(
    creator.primaryCategory || 'Visual Art'
  );
  const [newCircleDescription, setNewCircleDescription] = useState('');

  // 1. Assemble unified list of this user's Circles:
  //    - Auto-assigned Regional Circles (District -> State -> Pan-India)
  //    - School Circle(s) (for Art Schools and enrolled Art Students)
  //    - Custom / Joined AO Community Circles
  const myUnifiedCircles = useMemo<UnifiedCircleItem[]>(() => {
    const map = new Map<string, UnifiedCircleItem>();

    // Regional circles ordered hyperlocal-first (District -> State -> National)
    const hierarchyOrder: Record<string, number> = { district: 0, state: 1, country: 2 };
    const sortedRegional = [...explorerCircles].sort(
      (a, b) => (hierarchyOrder[a.hierarchyLevel] ?? 3) - (hierarchyOrder[b.hierarchyLevel] ?? 3)
    );

    sortedRegional.forEach((rc) => {
      const scopeLabel =
        rc.hierarchyLevel === 'district'
          ? 'District Chapter'
          : rc.hierarchyLevel === 'state'
          ? 'State Guild'
          : 'Pan-India Network';
      const locationLabel =
        rc.hierarchyLevel === 'district'
          ? rc.district || rc.locality || creator.district || 'Local Chapter'
          : rc.hierarchyLevel === 'state'
          ? rc.state || rc.region || creator.state || 'State'
          : rc.country || 'India';

      map.set(rc.id, {
        ...rc,
        scopeType: rc.hierarchyLevel,
        scopeLabel,
        locationLabel,
        isRegional: true,
        regionalRef: rc,
      });
    });

    // School Circle(s) for Art Schools or enrolled Art Students
    if (isArtSchool) {
      const ownSchoolCircle = getSchoolCircleForSchool(creator.id);
      if (ownSchoolCircle && !map.has(ownSchoolCircle.id)) {
        map.set(ownSchoolCircle.id, {
          ...ownSchoolCircle,
          scopeType: 'school',
          scopeLabel: 'Campus Circle',
          locationLabel: creator.district || creator.locality || creator.state || 'Campus',
          isRegional: false,
        });
      }
    }
    if (isStudent) {
      const enrolledSchoolCircles = getSchoolCirclesForStudent(creator.id);
      enrolledSchoolCircles.forEach((sc) => {
        if (!map.has(sc.id)) {
          map.set(sc.id, {
            ...sc,
            scopeType: 'school',
            scopeLabel: 'School Circle',
            locationLabel: sc.creatorName || 'Art School',
            isRegional: false,
          });
        }
      });
    }

    // Joined or founded custom circles
    circles.forEach((c) => {
      if (c.isSchoolCircle) return;
      const isJoinedOrOwned =
        joinedCircleIds.includes(c.id) || c.creatorId === creator.id;
      if (isJoinedOrOwned && !map.has(c.id)) {
        map.set(c.id, {
          ...c,
          scopeType: 'community',
          scopeLabel: c.creatorId === creator.id ? 'Founded Circle' : 'Community Circle',
          locationLabel: c.category,
          isRegional: false,
        });
      }
    });

    return Array.from(map.values());
  }, [
    explorerCircles,
    isArtSchool,
    isStudent,
    creator.id,
    creator.district,
    creator.locality,
    creator.state,
    getSchoolCircleForSchool,
    getSchoolCirclesForStudent,
    circles,
    joinedCircleIds,
  ]);

  // Discoverable AO Circles the user hasn't joined yet
  const discoverableCircles = useMemo<Circle[]>(() => {
    const ownedIds = new Set(myUnifiedCircles.map((c) => c.id));
    return circles
      .filter((c) => !c.isSchoolCircle && !ownedIds.has(c.id))
      .slice(0, 6);
  }, [circles, myUnifiedCircles]);

  const hasCommunityOrSchoolCircles = useMemo(
    () => myUnifiedCircles.some((c) => c.scopeType === 'school' || c.scopeType === 'community'),
    [myUnifiedCircles]
  );

  // Filtered Atlas Cards
  const filteredAtlasCircles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return myUnifiedCircles.filter((c) => {
      if (activeDisciplineFilter !== 'all' && !matchesCategoryName(c.category, activeDisciplineFilter)) {
        return false;
      }
      if (scopeFilter === 'community') {
        if (c.scopeType !== 'community' && c.scopeType !== 'school') return false;
      } else if (scopeFilter !== 'all' && c.scopeType !== scopeFilter) {
        return false;
      }
      if (q) {
        const hay = `${c.name} ${c.category} ${c.locationLabel} ${c.scopeLabel} ${c.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myUnifiedCircles, activeDisciplineFilter, scopeFilter, searchQuery]);

  const visibleAtlasCircles = showAllAtlasCards
    ? filteredAtlasCircles
    : filteredAtlasCircles.slice(0, 6);

  // Active Circle in Workspace (null means "All My Circles" unified feed)
  const activeCircle = useMemo<UnifiedCircleItem | null>(() => {
    if (selectedCircleId === 'all') return null;
    return myUnifiedCircles.find((c) => c.id === selectedCircleId) || null;
  }, [selectedCircleId, myUnifiedCircles]);

  const targetCirclesForWorkspace = useMemo(
    () => (activeCircle ? [activeCircle] : filteredAtlasCircles.length > 0 ? filteredAtlasCircles : myUnifiedCircles),
    [activeCircle, filteredAtlasCircles, myUnifiedCircles]
  );

  // Precompute members per circle for avatar stacks & stats
  const circleMemberMap = useMemo(() => {
    const map = new Map<string, CreatorProfile[]>();
    myUnifiedCircles.forEach((circle) => {
      const matched = creators.filter((m) => isCreatorMatchingCircle(m, circle));
      map.set(circle.id, matched);
    });
    return map;
  }, [myUnifiedCircles, creators]);

  // Workspace Creations (Showcase - published items only)
  const workspaceCreations = useMemo<Creation[]>(() => {
    const seen = new Set<string>();
    const list: Creation[] = [];
    for (const item of creations) {
      if (item.publishStatus === 'draft') continue;
      if (seen.has(item.id)) continue;
      if (targetCirclesForWorkspace.some((circle) => isCreationMatchingCircle(item, circle, creators))) {
        seen.add(item.id);
        list.push(item);
      }
    }
    return list;
  }, [creations, targetCirclesForWorkspace, creators]);

  // Workspace Circle Posts (All matching circle posts + published showcase creations as Posts)
  const workspacePosts = useMemo<Post[]>(() => {
    const seenPostIds = new Set<string>();
    const coveredCreationIds = new Set<string>();
    const list: Post[] = [];

    for (const post of posts) {
      if (seenPostIds.has(post.id)) continue;
      if (post.creationId && coveredCreationIds.has(post.creationId)) continue;
      const matches = targetCirclesForWorkspace.some((circle) =>
        isPostMatchingCircle(post, circle, creators)
      );
      if (matches) {
        seenPostIds.add(post.id);
        if (post.creationId) coveredCreationIds.add(post.creationId);
        list.push(post);
      }
    }

    for (const cr of workspaceCreations) {
      if (coveredCreationIds.has(cr.id)) continue;
      const author = creators.find((c) => c.id === cr.creatorId);
      const matchedCircle =
        activeCircle ||
        targetCirclesForWorkspace.find((circle) => isCreationMatchingCircle(cr, circle, creators)) ||
        null;
      list.push(creationToFeedPost(cr, author, matchedCircle));
      coveredCreationIds.add(cr.id);
    }

    return list.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [posts, workspaceCreations, targetCirclesForWorkspace, activeCircle, creators]);

  // Workspace Members (deduplicated across selected circle(s))
  const workspaceMembers = useMemo<CreatorProfile[]>(() => {
    const map = new Map<string, CreatorProfile>();
    targetCirclesForWorkspace.forEach((circle) => {
      const list = circleMemberMap.get(circle.id) || [];
      list.forEach((m) => {
        if (!map.has(m.id)) map.set(m.id, m);
      });
    });
    return Array.from(map.values()).sort((a, b) => {
      // Surface verified / schools / active creators first, self last
      if (a.id === creator.id) return 1;
      if (b.id === creator.id) return -1;
      const aScore = (a.verificationStatus === 'verified' ? 2 : 0) + (isArtSchoolProfile(a) ? 1 : 0);
      const bScore = (b.verificationStatus === 'verified' ? 2 : 0) + (isArtSchoolProfile(b) ? 1 : 0);
      return bScore - aScore;
    });
  }, [targetCirclesForWorkspace, circleMemberMap, creator.id]);

  const filteredWorkspaceMembers = useMemo(() => {
    if (memberRoleFilter === 'all') return workspaceMembers;
    return workspaceMembers.filter((m) => {
      if (memberRoleFilter === 'school') return isArtSchoolProfile(m);
      if (memberRoleFilter === 'student') return m.userType === 'Art Student';
      if (memberRoleFilter === 'explorer') return m.userType === 'Art Explorer';
      if (memberRoleFilter === 'organization') {
        return (
          m.profileType === 'Organization' ||
          m.profileType === 'Institution' ||
          m.profileType === 'Collective / Troupe' ||
          m.profileType === 'Art Group' ||
          m.profileType === 'Music Band / Ensemble' ||
          m.profileType === 'Band / Group' ||
          m.profileType === 'Public Figure'
        );
      }
      return (
        !isArtSchoolProfile(m) &&
        (m.userType === 'Professional Artist' || (m.userType as string) === 'Art Professional')
      );
    });
  }, [workspaceMembers, memberRoleFilter]);

  // Workspace Gatherings (Events)
  const workspaceEvents = useMemo<ArtEvent[]>(() => {
    const seen = new Set<string>();
    const list: ArtEvent[] = [];
    for (const ev of events) {
      if (seen.has(ev.id)) continue;
      if (targetCirclesForWorkspace.some((circle) => isEventMatchingCircle(ev, circle))) {
        seen.add(ev.id);
        list.push(ev);
      }
    }
    return list;
  }, [events, targetCirclesForWorkspace]);

  // Aggregate pulse stats across ALL of the user's circles
  const aggregateCommunityStats = useMemo(() => {
    const memberIds = new Set<string>();
    circleMemberMap.forEach((members) => members.forEach((m) => memberIds.add(m.id)));
    const postCount = posts.filter((p) =>
      myUnifiedCircles.some((c) => isPostMatchingCircle(p, c, creators))
    ).length;
    const creationCount = creations.filter((cr) =>
      myUnifiedCircles.some((c) => isCreationMatchingCircle(cr, c, creators))
    ).length;
    return {
      circlesCount: myUnifiedCircles.length,
      membersCount: memberIds.size,
      postsCount: postCount,
      worksAndEventsCount: creationCount + events.length,
    };
  }, [circleMemberMap, myUnifiedCircles, posts, creations, creators, events.length]);

  const effectiveComposerCircle = useMemo(() => {
    if (composerTargetCircleId) {
      const found = myUnifiedCircles.find((c) => c.id === composerTargetCircleId);
      if (found) return found;
    }
    if (activeCircle) return activeCircle;
    return myUnifiedCircles[0] || null;
  }, [composerTargetCircleId, activeCircle, myUnifiedCircles]);

  const handlePublishToCircle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setActiveModal('login');
      return;
    }
    const cleanText = composerText.trim();
    if (!cleanText) {
      showToast('Write a message to share with your circle.');
      return;
    }
    const target = effectiveComposerCircle;
    const prefix = composerIntent === 'Discussion' ? '' : `[${composerIntent}] `;
    const postType: Post['postType'] =
      target?.scopeType === 'school'
        ? 'announcement'
        : composerIntent === 'Gathering'
        ? 'event'
        : 'artist';

    addPost(
      `${prefix}${cleanText}`,
      undefined,
      undefined,
      target?.id,
      target?.name,
      target?.category || creator.primaryCategory,
      postType
    );
    setComposerText('');
    setComposerIntent('Discussion');
  };

  const handleSubmitComment = (postId: string) => {
    if (!currentUser) {
      setActiveModal('login');
      return;
    }
    const draft = (commentDrafts[postId] || '').trim();
    if (!draft) return;
    addComment(postId, draft);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    setOpenCommentPostIds((prev) => ({ ...prev, [postId]: true }));
  };

  const handleCreateCustomCircle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setActiveModal('login');
      return;
    }
    if (!newCircleName.trim() || !newCircleDescription.trim()) {
      showToast('Please enter both a circle name and description.');
      return;
    }
    const created = createCircle({
      name: newCircleName.trim(),
      description: newCircleDescription.trim(),
      category: newCircleCategory,
      coverImage: getLocalFallbackCover(newCircleCategory, 'community'),
    });
    setNewCircleName('');
    setNewCircleDescription('');
    setIsCreateModalOpen(false);
    setScopeFilter('all');
    onChangeDisciplineFilter('all');
    setSelectedCircleId(created.id);
    setWorkspaceTab('discussions');
  };

  const handleSelectCircleCard = (circleId: string) => {
    setSelectedCircleId(circleId);
    setComposerTargetCircleId(circleId === 'all' ? '' : circleId);
    const room = document.getElementById('ao-circle-live-room');
    if (room && window.innerWidth < 1024) {
      room.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const locationSummary = [
    creator.district || creator.locality,
    creator.state || creator.region,
    creator.country || 'India',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div id="assigned-regional-circles-section" className="space-y-6 animate-in fade-in duration-300">
      {/* ========================================================================= */}
      {/* 1. EDITORIAL COMMUNITY MASTHEAD & PULSE STRIP                             */}
      {/* ========================================================================= */}
      <section className="rounded-2xl border border-stone-200/90 bg-white overflow-hidden shadow-[0_12px_32px_-22px_rgba(11,30,56,0.18)]">
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#0B1E38] via-[#0B556A] to-[#A14B0C]"
          aria-hidden="true"
        />

        <div className="p-5 sm:p-7 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-stone-200/80">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#A14B0C]">AO Circles</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-slate-700">{getRoleDisplayLabel(creator)}</span>
                {locationSummary && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{locationSummary}</span>
                  </>
                )}
              </div>

              <h2
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B1E38] tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif', textWrap: 'balance' }}
              >
                Your Creative Circles &amp; Regional Community
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed">
                {getRoleWelcomeCopy(creator)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isExplorer && isOwnProfile && (
                <button
                  type="button"
                  onClick={onOpenAddDiscipline}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-xs font-semibold text-[#0B1E38] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Add Discipline</span>
                </button>
              )}

              {isOwnProfile && currentUser && (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B556A]/25 bg-[#0B556A]/8 hover:bg-[#0B556A]/15 text-xs font-semibold text-[#0B556A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Start a Circle</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenCirclesHub}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Circles Hub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Hairline-Separated Tabular Community Pulse */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-0 sm:divide-x sm:divide-stone-200/80">
            <div className="sm:pr-5">
              <div className="text-2xl font-bold text-[#0B1E38] tabular-nums">
                {aggregateCommunityStats.circlesCount}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Active Circles</div>
            </div>
            <div className="sm:px-5">
              <div className="text-2xl font-bold text-[#0B1E38] tabular-nums">
                {aggregateCommunityStats.membersCount}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Connected Community Members</div>
            </div>
            <div className="sm:px-5">
              <div className="text-2xl font-bold text-[#0B1E38] tabular-nums">
                {aggregateCommunityStats.postsCount}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Circle Conversations</div>
            </div>
            <div className="sm:pl-5">
              <div className="text-2xl font-bold text-[#0B1E38] tabular-nums">
                {aggregateCommunityStats.worksAndEventsCount}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">Works &amp; Gatherings</div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. YOUR CIRCLES ATLAS — FILTERABLE VISUAL SWITCHER                        */}
      {/* ========================================================================= */}
      <section className="rounded-2xl border border-stone-200/90 bg-white p-5 sm:p-7 space-y-5 shadow-[0_10px_28px_-22px_rgba(11,30,56,0.16)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1E38]">
              Your Circles Atlas
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any circle to open its live community stream, members, shared works, and gatherings below.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search circles or city..."
                aria-label="Search your circles"
                className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] pl-8 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Scope & Discipline Interactive Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200/80">
          {/* Geographic / Community Scope Segmented Control */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FAF8F4] border border-stone-200/80 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Scopes' },
                { id: 'district', label: 'District' },
                { id: 'state', label: 'State Guild' },
                { id: 'country', label: 'Pan-India' },
                ...(hasCommunityOrSchoolCircles
                  ? [{ id: 'community' as const, label: 'School & Custom' }]
                  : []),
              ] as const
            ).map((scope) => {
              const active = scopeFilter === scope.id;
              return (
                <button
                  key={scope.id}
                  type="button"
                  onClick={() => setScopeFilter(scope.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#0B1E38] shadow-xs border border-stone-200/90'
                      : 'text-slate-600 hover:text-[#0B1E38]'
                  }`}
                >
                  {scope.label}
                </button>
              );
            })}
          </div>

          {/* Discipline Filter Controls */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => onChangeDisciplineFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeDisciplineFilter === 'all'
                  ? 'bg-[#0B1E38] text-white onboarding-white-text'
                  : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
              }`}
            >
              All Disciplines ({myUnifiedCircles.length})
            </button>

            {currentDisciplines.map((cat) => {
              const isSelected = activeDisciplineFilter === cat;
              const count = myUnifiedCircles.filter((c) => matchesCategoryName(c.category, cat)).length;
              return (
                <div
                  key={cat}
                  className={`inline-flex items-center gap-1 rounded-lg border text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#0B556A] bg-[#0B556A]/10 text-[#0B556A]'
                      : 'border-stone-200 bg-white text-slate-600 hover:border-stone-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChangeDisciplineFilter(cat)}
                    className="pl-2.5 pr-2 py-1.5 whitespace-nowrap cursor-pointer"
                  >
                    {cat} ({count})
                  </button>
                  {isExplorer && isOwnProfile && currentDisciplines.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveDiscipline(cat);
                      }}
                      title={`Remove ${cat} discipline`}
                      aria-label={`Remove ${cat} discipline`}
                      className="pr-2 py-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* All-Circles Stream Switcher Pill-Free Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {!isExplorer ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSelectCircleCard('all')}
                className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                  selectedCircleId === 'all'
                    ? 'text-[#0B556A] underline underline-offset-4'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Unified Stream Across All My Circles</span>
              </button>
            </div>
          ) : (
            <div />
          )}
          <span className="text-slate-500 tabular-nums">
            Showing {visibleAtlasCircles.length} of {filteredAtlasCircles.length}{' '}
            {filteredAtlasCircles.length === 1 ? 'circle' : 'circles'}
          </span>
        </div>

        {/* Visual Editorial Circle Cards Grid */}
        {visibleAtlasCircles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-6 py-10 text-center space-y-2">
            <Compass className="h-6 w-6 text-[#0B556A] mx-auto" />
            <p className="text-sm font-semibold text-[#0B1E38]">
              No circles match your current filter.
            </p>
            <p className="text-xs text-slate-500">
              Try resetting your search or scope filter to see all your regional and community circles.
            </p>
            <button
              type="button"
              onClick={() => {
                setScopeFilter('all');
                onChangeDisciplineFilter('all');
                setSearchQuery('');
              }}
              className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1E38] text-white onboarding-white-text text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibleAtlasCircles.map((circle) => {
              const isSelected = selectedCircleId === circle.id;
              const matchedMembers = circleMemberMap.get(circle.id) || [];
              const fallbackImg = getLocalFallbackCover(circle.category, circle.scopeType);
              const imgSrc =
                !circle.coverImage || failedImages[`cover-${circle.id}`]
                  ? fallbackImg
                  : circle.coverImage;

              return (
                <article
                  key={circle.id}
                  onClick={() =>
                    isExplorer
                      ? onOpenCircleFullView(circle.id, circle)
                      : handleSelectCircleCard(circle.id)
                  }
                  className={`group rounded-2xl border overflow-hidden flex flex-col justify-between bg-white transition-all duration-200 cursor-pointer ${
                    !isExplorer && isSelected
                      ? 'border-[#0B556A] ring-2 ring-[#0B556A]/20 shadow-[0_14px_30px_-18px_rgba(11,85,106,0.35)]'
                      : 'border-stone-200/90 hover:border-stone-300 hover:-translate-y-0.5 hover:shadow-[0_12px_26px_-18px_rgba(11,30,56,0.22)]'
                  }`}
                >
                  <div>
                    {/* 16:9 Editorial Visual Frame */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B1E38]">
                      <img
                        src={resolveSafeImageUrl(imgSrc)}
                        alt={circle.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [`cover-${circle.id}`]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/85 via-[#0B1E38]/30 to-transparent" />

                      {/* Bottom Overlay Metadata (Clean Typography — Zero Pill Clutter) */}
                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white onboarding-white-text">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/85">
                            <MapPin className="h-3 w-3 text-[#F5CE67] shrink-0" />
                            <span className="truncate">{circle.locationLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="shrink-0">{circle.scopeLabel}</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-white/90 shrink-0">
                          {circle.memberCount.toLocaleString()} members
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-[#A14B0C]">{circle.category}</span>
                        <span className="truncate">{circle.creatorName}</span>
                      </div>

                      <h4 className="font-display text-base font-bold text-[#0B1E38] leading-snug line-clamp-1 group-hover:text-[#0B556A] transition-colors">
                        {circle.name}
                      </h4>

                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {circle.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer: Real Member Avatars + Actions */}
                  <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between gap-2 bg-[#FCFBF8]">
                    <div className="flex items-center gap-2 min-w-0">
                      {matchedMembers.length > 0 ? (
                        <div className="flex -space-x-2 shrink-0">
                          {matchedMembers.slice(0, 3).map((m) => (
                            <img
                              key={m.id}
                              src={
                                !m.avatar || failedImages[`av-${m.id}`]
                                  ? getLocalFallbackCover(m.primaryCategory, 'community')
                                  : m.avatar
                              }
                              alt={m.artistName || m.name}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [`av-${m.id}`]: true }))
                              }
                              className="h-6 w-6 rounded-full object-cover ring-2 ring-white bg-stone-200"
                            />
                          ))}
                        </div>
                      ) : null}
                      <span className="text-[11px] text-slate-500 truncate tabular-nums">
                        {matchedMembers.length > 0
                          ? `${matchedMembers.length} active profiles`
                          : 'Regional collective'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {circle.scopeType === 'community' &&
                        circle.creatorId !== creator.id &&
                        isOwnProfile && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              leaveCircle(circle.id);
                              if (selectedCircleId === circle.id) setSelectedCircleId('all');
                            }}
                            className="text-[11px] font-semibold text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                          >
                            Leave
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCircleFullView(circle.id, circle);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] transition-colors whitespace-nowrap cursor-pointer"
                        title={`Open full page for ${circle.name}`}
                      >
                        <span>{isSelected ? 'Open Full' : 'Enter'}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredAtlasCircles.length > 6 && (
          <div className="pt-2 border-t border-stone-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowAllAtlasCards((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] cursor-pointer"
            >
              <span>
                {showAllAtlasCards
                  ? 'Show fewer circles'
                  : `View all ${filteredAtlasCircles.length} circles (+${filteredAtlasCircles.length - 6} more)`}
              </span>
              {showAllAtlasCards ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* 3. LIVE CIRCLE COMMUNITY WORKSPACE (8-COL STREAM / 4-COL COMMUNITY RAIL)  */}
      {/* ========================================================================= */}
      <section
        id="ao-circle-live-room"
        className={
          isExplorer
            ? 'grid grid-cols-1 gap-6 items-start'
            : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
        }
      >
        {/* LEFT / MAIN COMMUNITY COLUMN (8 COLS) — Removed completely for Art Explorer */}
        {!isExplorer && (
        <div className="lg:col-span-8 rounded-2xl border border-stone-200/90 bg-white overflow-hidden shadow-[0_10px_28px_-22px_rgba(11,30,56,0.16)]">
          {/* Active Room Header */}
          <div className="p-5 sm:p-6 border-b border-stone-200/80 bg-[#FCFBF8] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0B556A]">
                    {activeCircle ? activeCircle.scopeLabel : 'Unified Community Stream'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeCircle
                      ? `${activeCircle.category} · ${activeCircle.locationLabel}`
                      : `${targetCirclesForWorkspace.length} active circles`}
                  </span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0B1E38] leading-snug">
                  {activeCircle ? activeCircle.name : 'All My Circles Activity'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                  {activeCircle
                    ? activeCircle.description
                    : 'Conversations, peer showcases, fellow creators, and cultural gatherings happening across all your circles.'}
                </p>
              </div>

              {activeCircle && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectCircleCard('all')}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-slate-600 whitespace-nowrap cursor-pointer"
                  >
                    All Circles
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenCircleFullView(activeCircle.id, activeCircle)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text text-xs font-semibold whitespace-nowrap cursor-pointer"
                  >
                    <span>Full Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Clean Underline Workspace Sub-Navigation */}
            <div className="flex items-center gap-5 overflow-x-auto border-t border-stone-200/70 pt-3 -mb-1">
              {(
                [
                  { id: 'discussions', label: 'Circle Posts', count: workspacePosts.length },
                  { id: 'members', label: 'Members', count: workspaceMembers.length },
                  { id: 'showcase', label: 'Shared Works', count: workspaceCreations.length },
                  { id: 'gatherings', label: 'Gatherings', count: workspaceEvents.length },
                ] as const
              ).map((tab) => {
                const isTabActive = workspaceTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setWorkspaceTab(tab.id)}
                    className={`pb-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isTabActive
                        ? 'border-[#0B556A] text-[#0B1E38]'
                        : 'border-transparent text-slate-500 hover:text-[#0B1E38]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className="ml-1.5 font-mono text-xs text-slate-400 tabular-nums">
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* WORKSPACE BODY */}
          <div className="p-5 sm:p-6">
            {/* TAB A: DISCUSSIONS & INLINE COMPOSER */}
            {workspaceTab === 'discussions' && (
              <div className="space-y-6">
                {/* Inline Post Composer for logged-in owner */}
                {isOwnProfile && currentUser && myUnifiedCircles.length > 0 && (
                  <form
                    onSubmit={handlePublishToCircle}
                    className="rounded-xl border border-stone-200/90 bg-[#FAF8F4] p-4 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={
                          !creator.avatar || failedImages['composer-self']
                            ? getLocalFallbackCover(creator.primaryCategory, 'community')
                            : creator.avatar
                        }
                        alt={creator.artistName || creator.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, 'composer-self': true }))
                        }
                        className="h-9 w-9 rounded-full object-cover border border-stone-200 shrink-0 mt-0.5"
                      />
                      <div className="flex-1 min-w-0">
                        <textarea
                          rows={2}
                          value={composerText}
                          onChange={(e) => setComposerText(e.target.value)}
                          placeholder={`Start a conversation, share a collaboration call, or invite feedback in ${
                            effectiveComposerCircle?.name || 'your circle'
                          }...`}
                          className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0B556A] focus:outline-none resize-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Intent Segmented Control */}
                        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white border border-stone-200">
                          {(['Discussion', 'Collaboration', 'Critique', 'Gathering'] as PostIntent[]).map(
                            (intent) => (
                              <button
                                key={intent}
                                type="button"
                                onClick={() => setComposerIntent(intent)}
                                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                  composerIntent === intent
                                    ? 'bg-[#0B1E38] text-white onboarding-white-text'
                                    : 'text-slate-600 hover:text-[#0B1E38]'
                                }`}
                              >
                                {intent}
                              </button>
                            )
                          )}
                        </div>

                        {/* Target Circle Selector */}
                        <select
                          aria-label="Target Circle"
                          value={effectiveComposerCircle?.id || ''}
                          onChange={(e) => setComposerTargetCircleId(e.target.value)}
                          className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-[#0B556A] focus:outline-none max-w-[220px] truncate"
                        >
                          {myUnifiedCircles.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden md:inline text-[11px] text-slate-400">
                          Also appears on Global AO Wall
                        </span>
                        <button
                          type="submit"
                          disabled={!composerText.trim()}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B556A] hover:bg-[#094557] disabled:opacity-45 text-white onboarding-white-text text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Publish Post</span>
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {/* Discussion Feed */}
                {workspacePosts.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-xl bg-[#FCFBF8]">
                    <MessageSquare className="h-6 w-6 text-[#0B556A] mx-auto" />
                    <h4 className="font-display text-base font-bold text-[#0B1E38]">
                      Start the first conversation here
                    </h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Introduce your studio, invite collaborators, or share an upcoming regional workshop with fellow members.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-200/80">
                    {workspacePosts.slice(0, 16).map((post) => {
                      const author = creators.find((c) => c.id === post.creatorId);
                      const linkedCreation = post.creationId
                        ? creations.find((c) => c.id === post.creationId)
                        : undefined;
                      const synthCreationId = extractCreationIdFromShowcasePostId(post.id);
                      const isLiked = synthCreationId
                        ? likedCreationIds.includes(synthCreationId)
                        : likedPostIds.includes(post.id);
                      const isSaved = isBookmarkedPost(post.id);
                      const commentsOpen = Boolean(openCommentPostIds[post.id]);
                      const commentList = post.comments || [];

                      return (
                        <article key={post.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div
                              onClick={() => author && navigateToProfile(author.id)}
                              className="flex items-center gap-3 min-w-0 cursor-pointer group"
                            >
                              <img
                                src={
                                  !author?.avatar || failedImages[`post-av-${post.id}`]
                                    ? getLocalFallbackCover(author?.primaryCategory, 'community')
                                    : author.avatar
                                }
                                alt={author?.artistName || author?.name || 'Member'}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [`post-av-${post.id}`]: true,
                                  }))
                                }
                                className="h-10 w-10 rounded-full object-cover border border-stone-200 shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0B556A] transition-colors truncate">
                                    {author?.artistName || author?.name || 'ArtistOcean Member'}
                                  </span>
                                  {(linkedCreation || post.postType === 'creation') && (
                                    <span className="text-[11px] font-semibold text-[#0B556A] shrink-0">
                                      · Showcase
                                    </span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                  <span>{author ? getRoleDisplayLabel(author) : 'Member'}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">
                                    {author?.district || author?.locality || author?.state || 'India'}
                                  </span>
                                  {post.circleName && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#0B556A] font-medium truncate">
                                        {post.circleName}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>

                            <span className="text-xs text-slate-400 tabular-nums shrink-0">
                              {formatRelativeDate(post.createdAt)}
                            </span>
                          </div>

                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line max-w-prose">
                            {post.text}
                          </p>

                          {post.mediaUrl && !failedImages[`post-media-${post.id}`] && (
                            <div
                              onClick={() => linkedCreation && setSelectedCreation(linkedCreation)}
                              className={`overflow-hidden rounded-xl border border-stone-200/80 bg-stone-100 max-h-80 ${
                                linkedCreation ? 'cursor-pointer' : ''
                              }`}
                            >
                              <img
                                src={resolveSafeImageUrl(post.mediaUrl)}
                                alt={linkedCreation?.title || 'Shared circle post media'}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [`post-media-${post.id}`]: true,
                                  }))
                                }
                                className="w-full h-full max-h-80 object-cover"
                              />
                            </div>
                          )}

                          {linkedCreation && (
                            <button
                              type="button"
                              onClick={() => setSelectedCreation(linkedCreation)}
                              className="w-full flex items-center justify-between gap-3 rounded-xl border border-stone-200/90 bg-[#FAF8F4] hover:bg-stone-100/80 px-3.5 py-2.5 text-left transition-colors cursor-pointer group"
                            >
                              <div className="min-w-0">
                                <p className="text-[11px] font-semibold text-[#0B556A]">
                                  {linkedCreation.category}
                                  {linkedCreation.style ? ` · ${linkedCreation.style}` : ''}
                                </p>
                                <p className="text-xs font-bold text-[#0B1E38] truncate group-hover:text-[#0B556A]">
                                  {linkedCreation.title}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B556A] shrink-0">
                                <span>View</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </span>
                            </button>
                          )}

                          {/* Action Bar */}
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-5 text-xs">
                              <button
                                type="button"
                                onClick={() => toggleLikePost(post.id)}
                                className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                                  isLiked
                                    ? 'text-rose-600'
                                    : 'text-slate-500 hover:text-[#0B1E38]'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600' : ''}`} />
                                <span className="tabular-nums">{post.likesCount}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setOpenCommentPostIds((prev) => ({
                                    ...prev,
                                    [post.id]: !prev[post.id],
                                  }))
                                }
                                className="inline-flex items-center gap-1.5 font-semibold text-slate-500 hover:text-[#0B1E38] transition-colors cursor-pointer"
                              >
                                <MessageSquare className="h-4 w-4" />
                                <span className="tabular-nums">{post.commentsCount}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleBookmarkPost(post.id)}
                                className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                                  isSaved
                                    ? 'text-[#A14B0C]'
                                    : 'text-slate-500 hover:text-[#0B1E38]'
                                }`}
                              >
                                <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#A14B0C]' : ''}`} />
                                <span>{isSaved ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Expandable Inline Comment Thread */}
                          {commentsOpen && (
                            <div className="pt-3 mt-2 border-t border-stone-100 space-y-3">
                              {commentList.length > 0 ? (
                                <div className="space-y-2.5">
                                  {commentList.map((comment) => (
                                    <div
                                      key={comment.id}
                                      className="rounded-xl bg-[#FAF8F4] px-3.5 py-2.5 space-y-1"
                                    >
                                      <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="font-semibold text-[#0B1E38]">
                                          {comment.userName}
                                        </span>
                                        <span className="text-slate-400 tabular-nums">
                                          {formatRelativeDate(comment.createdAt)}
                                        </span>
                                      </div>
                                      <p className="text-xs text-slate-700 leading-relaxed">
                                        {comment.text}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-xs text-slate-400">
                                  No replies yet. Add the first response below.
                                </p>
                              )}

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={commentDrafts[post.id] || ''}
                                  onChange={(e) =>
                                    setCommentDrafts((prev) => ({
                                      ...prev,
                                      [post.id]: e.target.value,
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      handleSubmitComment(post.id);
                                    }
                                  }}
                                  placeholder="Write a constructive reply..."
                                  className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0B556A] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSubmitComment(post.id)}
                                  className="px-3.5 py-2 rounded-xl bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text text-xs font-semibold whitespace-nowrap cursor-pointer"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB B: COMMUNITY MEMBERS DIRECTORY (ALL USER TYPES) */}
            {workspaceTab === 'members' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-stone-200/80">
                  {(
                    [
                      { id: 'all', label: 'All Members' },
                      { id: 'artist', label: 'Professional Artists' },
                      { id: 'school', label: 'Art Schools' },
                      { id: 'student', label: 'Art Students' },
                      { id: 'explorer', label: 'Art Enthusiasts' },
                      { id: 'organization', label: 'Collectives & Orgs' },
                    ] as const
                  ).map((role) => (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setMemberRoleFilter(role.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        memberRoleFilter === role.id
                          ? 'bg-[#0B1E38] text-white onboarding-white-text'
                          : 'bg-[#FAF8F4] text-slate-600 hover:text-[#0B1E38] border border-stone-200/80'
                      }`}
                    >
                      {role.label}
                    </button>
                  ))}
                </div>

                {filteredWorkspaceMembers.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-500">
                    No members found under this role filter in the selected circle.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredWorkspaceMembers.slice(0, 16).map((member) => {
                      const isSelf = member.id === activeProfile?.id || member.id === creator.id;
                      const following = isFollowing(member.id);
                      return (
                        <div
                          key={member.id}
                          className="rounded-xl border border-stone-200/90 bg-[#FCFBF8] hover:border-stone-300 p-4 flex items-start justify-between gap-3 transition-colors"
                        >
                          <div
                            onClick={() => navigateToProfile(member.id)}
                            className="flex items-start gap-3 min-w-0 cursor-pointer group"
                          >
                            <img
                              src={
                                !member.avatar || failedImages[`mem-${member.id}`]
                                  ? getLocalFallbackCover(member.primaryCategory, 'community')
                                  : member.avatar
                              }
                              alt={member.artistName || member.name}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [`mem-${member.id}`]: true,
                                }))
                              }
                              className="h-11 w-11 rounded-xl object-cover border border-stone-200 shrink-0"
                            />
                            <div className="min-w-0 space-y-0.5">
                              <h4 className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0B556A] transition-colors truncate">
                                {member.artistName || member.name}
                              </h4>
                              <div className="text-xs text-slate-500 truncate">
                                {getRoleDisplayLabel(member)} · {member.primaryCategory}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {[member.district || member.locality, member.state]
                                  .filter(Boolean)
                                  .join(', ') || 'India'}
                              </div>
                            </div>
                          </div>

                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => toggleFollow(member.id)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                                following
                                  ? 'border border-stone-200 bg-white text-slate-700 hover:border-stone-300'
                                  : 'bg-[#0B556A] hover:bg-[#094557] text-white onboarding-white-text'
                              }`}
                            >
                              {following ? (
                                <>
                                  <UserCheck className="h-3.5 w-3.5 text-[#0B556A]" />
                                  <span>Following</span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="h-3.5 w-3.5" />
                                  <span>Follow</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB C: SHARED WORKS SHOWCASE */}
            {workspaceTab === 'showcase' && (
              <div>
                {workspaceCreations.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-xl bg-[#FCFBF8]">
                    <Palette className="h-6 w-6 text-[#0B556A] mx-auto" />
                    <p className="text-sm font-semibold text-[#0B1E38]">
                      No shared works in this circle yet
                    </p>
                    <p className="text-xs text-slate-500">
                      Publish creations in My Showcase to have them featured across your regional circles.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {workspaceCreations.slice(0, 8).map((item) => {
                      const author = creators.find((c) => c.id === item.creatorId);
                      const fallbackImg = getLocalFallbackCover(item.category, 'community');
                      const imgSrc =
                        !item.mediaUrl || failedImages[`work-${item.id}`]
                          ? fallbackImg
                          : item.mediaUrl;
                      return (
                        <article
                          key={item.id}
                          onClick={() => setSelectedCreation(item)}
                          className="group rounded-xl border border-stone-200/90 hover:border-stone-300 bg-white overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1E38]">
                              <img
                                src={resolveSafeImageUrl(imgSrc)}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({
                                    ...prev,
                                    [`work-${item.id}`]: true,
                                  }))
                                }
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                            </div>
                            <div className="p-4 space-y-1.5">
                              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                                <span className="font-semibold text-[#A14B0C]">{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{item.style || item.mediaType}</span>
                              </div>
                              <h4 className="font-display text-base font-bold text-[#0B1E38] group-hover:text-[#0B556A] transition-colors line-clamp-1">
                                {item.title}
                              </h4>
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </div>
                          <div className="px-4 py-3 border-t border-stone-100 flex items-center justify-between text-xs text-slate-500">
                            <span className="truncate font-medium text-slate-700">
                              By {author?.artistName || author?.name || 'Circle Creator'}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#0B556A] shrink-0">
                              <span>View</span>
                              <ArrowRight className="h-3 w-3" />
                            </span>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB D: CIRCLE GATHERINGS & EVENTS */}
            {workspaceTab === 'gatherings' && (
              <div>
                {workspaceEvents.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-stone-200 rounded-xl bg-[#FCFBF8]">
                    <Calendar className="h-6 w-6 text-[#0B556A] mx-auto" />
                    <p className="text-sm font-semibold text-[#0B1E38]">
                      No upcoming gatherings scheduled for this circle yet
                    </p>
                    <p className="text-xs text-slate-500">
                      Check back soon or share a meetup note in the Discussions tab.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-stone-200/80">
                    {workspaceEvents.slice(0, 8).map((ev) => {
                      const attending = isAttendingEvent(ev.id);
                      return (
                        <div
                          key={ev.id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="font-semibold text-[#A14B0C]">{ev.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{ev.date}</span>
                              {ev.time && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{ev.time}</span>
                                </>
                              )}
                            </div>
                            <h4 className="font-display text-base font-bold text-[#0B1E38]">
                              {ev.title}
                            </h4>
                            <p className="text-xs text-slate-600 line-clamp-2">
                              {ev.venue ? `${ev.venue}, ` : ''}
                              {ev.location} · Hosted by {ev.organizerName}
                            </p>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-mono tabular-nums text-slate-500">
                              {ev.attendeesCount} going
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleAttendEvent(ev.id)}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                                attending
                                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : 'bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text'
                              }`}
                            >
                              {attending ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Attending</span>
                                </>
                              ) : (
                                <>
                                  <Calendar className="h-3.5 w-3.5" />
                                  <span>RSVP</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}

        {/* RIGHT COMMUNITY SIDEBAR (4 COLS, OR 2-COL ROW FOR ART EXPLORER) */}
        <aside
          className={
            isExplorer
              ? 'grid grid-cols-1 md:grid-cols-2 gap-6 items-start'
              : 'lg:col-span-4 space-y-5'
          }
        >
          {/* People in This Circle */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-5 space-y-4 shadow-[0_10px_28px_-22px_rgba(11,30,56,0.14)]">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80">
              <div>
                <h4 className="font-display text-sm font-bold text-[#0B1E38]">
                  Active Community Voices
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Artists, schools &amp; patrons in {activeCircle ? activeCircle.locationLabel : 'your circles'}
                </p>
              </div>
              {!isExplorer && (
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('members')}
                  className="text-xs font-semibold text-[#0B556A] hover:underline whitespace-nowrap cursor-pointer"
                >
                  See all
                </button>
              )}
            </div>

            {workspaceMembers.length === 0 ? (
              <p className="text-xs text-slate-500">
                Invite artists, students, or art schools to join this regional collective.
              </p>
            ) : (
              <div className="space-y-3">
                {workspaceMembers.slice(0, 5).map((member) => {
                  const isSelf = member.id === activeProfile?.id || member.id === creator.id;
                  const following = isFollowing(member.id);
                  return (
                    <div key={member.id} className="flex items-center justify-between gap-2.5">
                      <div
                        onClick={() => navigateToProfile(member.id)}
                        className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                      >
                        <img
                          src={
                            !member.avatar || failedImages[`rail-${member.id}`]
                              ? getLocalFallbackCover(member.primaryCategory, 'community')
                              : member.avatar
                          }
                          alt={member.artistName || member.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [`rail-${member.id}`]: true,
                            }))
                          }
                          className="h-9 w-9 rounded-full object-cover border border-stone-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0B1E38] group-hover:text-[#0B556A] truncate">
                            {member.artistName || member.name}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {getRoleDisplayLabel(member)} · {member.district || member.locality || 'India'}
                          </div>
                        </div>
                      </div>

                      {!isSelf && (
                        <button
                          type="button"
                          onClick={() => toggleFollow(member.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            following
                              ? 'border border-stone-200 bg-[#FAF8F4] text-slate-600'
                              : 'bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text'
                          }`}
                        >
                          {following ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Circle Charter / Community Ethos */}
          <div className="rounded-2xl border border-stone-200/90 bg-white p-5 space-y-3 shadow-[0_10px_28px_-22px_rgba(11,30,56,0.14)]">
            <h4 className="font-display text-sm font-bold text-[#0B1E38] pb-2.5 border-b border-stone-200/80">
              {activeCircle ? 'Circle Charter' : 'How AO Circles Work'}
            </h4>

            {activeCircle && activeCircle.rules && activeCircle.rules.length > 0 ? (
              <ol className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                {activeCircle.rules.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-[#A14B0C] tabular-nums mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#A14B0C] mt-0.5">01.</span>
                  <span>
                    Every registered member is automatically placed in District, State, and Pan-India circles for their discipline.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#A14B0C] mt-0.5">02.</span>
                  <span>
                    Artists, art schools, students, and art enthusiasts share discussions, critique, showcases, and local events in one community space.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-[11px] font-semibold text-[#A14B0C] mt-0.5">03.</span>
                  <span>
                    Join specialized community circles below or start your own thematic guild anytime.
                  </span>
                </li>
              </ol>
            )}
          </div>

        </aside>
      </section>

      {/* ========================================================================= */}
      {/* 4. START A COMMUNITY CIRCLE MODAL                                         */}
      {/* ========================================================================= */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setIsCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-[3px] w-full bg-gradient-to-r from-[#0B1E38] via-[#0B556A] to-[#A14B0C]" />
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1E38]">
                  Start a New AO Circle
                </h3>
                <p className="text-xs text-slate-500">
                  Gather artists, students, art schools, and enthusiasts around a shared craft or city.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Close modal"
                className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-stone-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomCircle} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B1E38]">
                  Circle Name
                </label>
                <input
                  type="text"
                  required
                  value={newCircleName}
                  onChange={(e) => setNewCircleName(e.target.value)}
                  placeholder="e.g., Bengaluru Botanical Printmakers Collective"
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B556A] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B1E38]">
                  Primary Art Discipline
                </label>
                <select
                  value={newCircleCategory}
                  onChange={(e) => setNewCircleCategory(e.target.value as CreativeCategory)}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B556A] focus:bg-white focus:outline-none"
                >
                  {ALL_DISCIPLINES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#0B1E38]">
                  Purpose &amp; Community Focus
                </label>
                <textarea
                  rows={3}
                  required
                  value={newCircleDescription}
                  onChange={(e) => setNewCircleDescription(e.target.value)}
                  placeholder="Describe who should join, what members share, and how this circle collaborates..."
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0B556A] focus:bg-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0B1E38] hover:bg-[#102A4C] text-white onboarding-white-text text-xs font-semibold cursor-pointer"
                >
                  Create Circle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
