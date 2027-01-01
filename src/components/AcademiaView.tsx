import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { MembershipSeal } from './seals/MembershipSeal';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import {
  buildArtSchoolThemeFromHex,
  resolveArtSchoolTheme,
} from '../utils/schoolThemeColor';
import { Circle, CreatorProfile, Post } from '../types';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Compass,
  Eye,
  GraduationCap,
  Heart,
  LogIn,
  MapPin,
  MessageSquare,
  Palette,
  School,
  Search,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';

import heroStudioImg from '../assets/images/art_school_hero_studio_1795929900171.jpg';
import competitionCanvasImg from '../assets/images/art_school_competition_canvas_1795929900877.jpg';
import musicDanceCircleImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import joinStudentsImg from '../assets/images/art_school_join_students_1795929903410.jpg';
import joinInstitutionsImg from '../assets/images/art_school_join_institutions_1795929903967.jpg';

type CircleActivityKey =
  | 'All'
  | 'Exhibitions'
  | 'Competitions'
  | 'Workshops'
  | 'Events & Celebrations'
  | 'Achievements'
  | 'Creative Learning';

interface SchoolCircleTileItem {
  post: Post;
  school: CreatorProfile;
  circle: Circle | null;
  circleLabel: string;
  activityType: Exclude<CircleActivityKey, 'All'>;
  title: string;
  excerpt: string;
  imageUrl?: string;
  displayDate: string;
}

const ACTIVITY_FILTERS: CircleActivityKey[] = [
  'All',
  'Exhibitions',
  'Competitions',
  'Workshops',
  'Events & Celebrations',
  'Achievements',
  'Creative Learning',
];

const classifySchoolActivity = (post: Post): Exclude<CircleActivityKey, 'All'> => {
  const combined = `${post.eventDetails?.title || ''} ${post.text || ''} ${post.circleName || ''}`.toLowerCase();
  if (combined.includes('competition') || combined.includes('contest') || combined.includes('finalist')) {
    return 'Competitions';
  }
  if (
    combined.includes('exhibition') ||
    combined.includes('gallery walk') ||
    combined.includes('open studio') ||
    combined.includes('showcase')
  ) {
    return 'Exhibitions';
  }
  if (
    combined.includes('workshop') ||
    combined.includes('atelier recap') ||
    combined.includes('casting') ||
    combined.includes('hands-on')
  ) {
    return 'Workshops';
  }
  if (
    combined.includes('achievement') ||
    combined.includes('laureate') ||
    combined.includes('award') ||
    combined.includes('honour') ||
    combined.includes('honor') ||
    combined.includes('merit') ||
    combined.includes('scholarship')
  ) {
    return 'Achievements';
  }
  if (
    combined.includes('utsav') ||
    combined.includes('celebration') ||
    combined.includes('festival') ||
    combined.includes('recital') ||
    post.postType === 'event'
  ) {
    return 'Events & Celebrations';
  }
  return 'Creative Learning';
};

const extractPostTitleAndExcerpt = (
  post: Post,
  linkedCreationTitle?: string
): { title: string; excerpt: string } => {
  if (post.eventDetails?.title) {
    return {
      title: post.eventDetails.title,
      excerpt: post.text.trim(),
    };
  }
  if (linkedCreationTitle) {
    return {
      title: linkedCreationTitle,
      excerpt: post.text.trim(),
    };
  }

  const raw = (post.text || '').trim();
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 8 && colonIdx < 78) {
    const candidateTitle = raw.slice(0, colonIdx).trim();
    const rest = raw.slice(colonIdx + 1).trim();
    if (rest.length > 20) {
      return { title: candidateTitle, excerpt: rest };
    }
  }

  const bangIdx = raw.indexOf('!');
  if (bangIdx > 12 && bangIdx < 88) {
    const candidateTitle = raw.slice(0, bangIdx).trim();
    const rest = raw.slice(bangIdx + 1).trim();
    if (rest.length > 20) {
      return { title: candidateTitle, excerpt: rest };
    }
  }

  const sentenceMatch = raw.match(/^([^.!?]{12,84})[.!?]\s+(.+)$/);
  if (sentenceMatch) {
    return {
      title: sentenceMatch[1].trim(),
      excerpt: sentenceMatch[2].trim(),
    };
  }

  return {
    title: raw.length > 68 ? `${raw.slice(0, 65).trim()}…` : raw || 'School Circle Update',
    excerpt: raw,
  };
};

const formatDisplayDate = (raw?: string): string => {
  if (!raw) return 'Recently published';
  if (/ago|today|yesterday/i.test(raw)) return raw;
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  return raw;
};

const getInitials = (name: string): string =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AO';

export const AcademiaView: React.FC = () => {
  const {
    creators,
    creations,
    posts,
    circles,
    setActiveModal,
    setCurrentView,
    navigateToPublicProfile,
    navigateToCircle,
  } = useApp();

  const [selectedActivity, setSelectedActivity] = useState<CircleActivityKey>('All');
  const [showAllCirclePosts, setShowAllCirclePosts] = useState(false);
  const [selectedSchoolDiscipline, setSelectedSchoolDiscipline] = useState<string>('All');
  const [schoolSearchQuery, setSchoolSearchQuery] = useState<string>('');
  const [showAllSchools, setShowAllSchools] = useState(false);
  const [selectedStudentDiscipline, setSelectedStudentDiscipline] = useState<string>('All');
  const [activePostModal, setActivePostModal] = useState<SchoolCircleTileItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Close post preview modal on Escape
  useEffect(() => {
    if (!activePostModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePostModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePostModal]);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  // All signed-up Art Schools / Institutions (publicly visible, excludes suspended)
  const registeredArtSchools = useMemo(
    () => creators.filter((c) => !c.isSuspended && isArtSchoolProfile(c)),
    [creators]
  );

  // All signed-up Art Student Individuals
  const registeredArtStudents = useMemo(
    () =>
      creators.filter(
        (c) =>
          !c.isSuspended &&
          !isArtSchoolProfile(c) &&
          c.userType === 'Art Student' &&
          (!c.profileType || c.profileType === 'Individual')
      ),
    [creators]
  );

  const creationsById = useMemo(() => {
    const map = new Map<string, (typeof creations)[number]>();
    creations.forEach((cr) => map.set(cr.id, cr));
    return map;
  }, [creations]);

  const creationsCountByCreator = useMemo(() => {
    const counts: Record<string, number> = {};
    creations.forEach((cr) => {
      counts[cr.creatorId] = (counts[cr.creatorId] || 0) + 1;
    });
    return counts;
  }, [creations]);

  const circlesById = useMemo(() => {
    const map = new Map<string, Circle>();
    circles.forEach((c) => map.set(c.id, c));
    return map;
  }, [circles]);

  // Publicly accessible School Circle Community Posts published by registered Art Schools
  const schoolCirclePosts = useMemo<SchoolCircleTileItem[]>(() => {
    const schoolMap = new Map<string, CreatorProfile>();
    registeredArtSchools.forEach((s) => schoolMap.set(s.id, s));

    return posts
      .filter((post) => {
        const author = schoolMap.get(post.creatorId);
        if (!author) return false;
        // Only publicly accessible posts from active registered Art Schools
        return !author.isSuspended && Boolean(post.text?.trim());
      })
      .map((post) => {
        const school = schoolMap.get(post.creatorId)!;
        const linkedCreation = post.creationId ? creationsById.get(post.creationId) : undefined;
        const circle = post.circleId ? circlesById.get(post.circleId) || null : null;
        const schoolName = school.schoolDetails?.institutionName || school.artistName || school.name;
        const circleLabel =
          post.circleName ||
          circle?.name ||
          `${schoolName} · ${post.category || school.primaryCategory} Circle`;

        const { title, excerpt } = extractPostTitleAndExcerpt(post, linkedCreation?.title);
        const imageUrl =
          post.mediaUrl ||
          linkedCreation?.mediaUrl ||
          school.heroBanner?.images?.[0] ||
          school.schoolDetails?.heroBanner?.images?.[0] ||
          school.coverPhoto ||
          school.avatar;

        return {
          post,
          school,
          circle,
          circleLabel,
          activityType: classifySchoolActivity(post),
          title,
          excerpt,
          imageUrl,
          displayDate: formatDisplayDate(post.eventDetails?.date || post.createdAt),
        };
      });
  }, [posts, registeredArtSchools, creationsById, circlesById]);

  const availableActivityFilters = useMemo(() => {
    const present = new Set(schoolCirclePosts.map((item) => item.activityType));
    return ACTIVITY_FILTERS.filter((key) => key === 'All' || present.has(key));
  }, [schoolCirclePosts]);

  const filteredCirclePosts = useMemo(() => {
    if (selectedActivity === 'All') return schoolCirclePosts;
    return schoolCirclePosts.filter((item) => item.activityType === selectedActivity);
  }, [schoolCirclePosts, selectedActivity]);

  const visibleCirclePosts = showAllCirclePosts
    ? filteredCirclePosts
    : filteredCirclePosts.slice(0, 6);

  // School Disciplines & Filtered Art Schools
  const schoolDisciplines = useMemo(() => {
    const set = new Set<string>();
    registeredArtSchools.forEach((s) => {
      const primary = s.schoolDetails?.primaryDiscipline || s.primaryCategory;
      if (primary) set.add(primary);
      (s.schoolDetails?.secondaryDisciplines || []).forEach((d) => set.add(d));
    });
    return ['All', ...Array.from(set)];
  }, [registeredArtSchools]);

  const filteredArtSchools = useMemo(() => {
    const query = schoolSearchQuery.trim().toLowerCase();
    return registeredArtSchools.filter((s) => {
      const primary = s.schoolDetails?.primaryDiscipline || s.primaryCategory;
      const secondary = s.schoolDetails?.secondaryDisciplines || s.categories || [];
      const matchesDiscipline =
        selectedSchoolDiscipline === 'All' ||
        primary === selectedSchoolDiscipline ||
        secondary.some((cat) => cat === selectedSchoolDiscipline);

      if (!matchesDiscipline) return false;
      if (!query) return true;

      const haystack = [
        s.schoolDetails?.institutionName,
        s.artistName,
        s.name,
        s.schoolDetails?.institutionType,
        s.cityVillage,
        s.locality,
        s.state,
        primary,
        ...secondary,
        ...(s.schoolDetails?.artFormsTaught || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [registeredArtSchools, selectedSchoolDiscipline, schoolSearchQuery]);

  const visibleArtSchools = showAllSchools ? filteredArtSchools : filteredArtSchools.slice(0, 6);

  // Art Student Disciplines & Filtered Art Students
  const studentDisciplines = useMemo(() => {
    const set = new Set<string>();
    registeredArtStudents.forEach((st) => {
      if (st.primaryCategory) set.add(st.primaryCategory);
    });
    return ['All', ...Array.from(set)];
  }, [registeredArtStudents]);

  const filteredArtStudents = useMemo(() => {
    if (selectedStudentDiscipline === 'All') return registeredArtStudents;
    return registeredArtStudents.filter(
      (st) =>
        st.primaryCategory === selectedStudentDiscipline ||
        st.categories?.some((cat) => cat === selectedStudentDiscipline)
    );
  }, [registeredArtStudents, selectedStudentDiscipline]);

  // Actions
  const handleSchoolSignUp = () => {
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: { profileType: 'Art School', userType: 'Professional Artist' },
      })
    );
    setActiveModal('onboarding');
  };

  const handleStudentSignUp = () => {
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: { profileType: 'Individual', userType: 'Art Student' },
      })
    );
    setActiveModal('onboarding');
  };

  const handleOpenLogin = () => {
    setActiveModal('login');
  };

  const handleOpenPublicProfile = (creatorId: string) => {
    setActivePostModal(null);
    navigateToPublicProfile(creatorId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreCircle = (item: SchoolCircleTileItem) => {
    setActivePostModal(null);
    if (item.circle) {
      navigateToCircle(item.circle.id, item.circle);
      return;
    }
    const schoolName =
      item.school.schoolDetails?.institutionName || item.school.artistName || item.school.name;
    const fallbackCircleId =
      item.post.circleId || `school-circle-${item.school.id}`;
    const syntheticCircle: Circle = {
      id: fallbackCircleId,
      name: item.circleLabel,
      description:
        item.school.schoolDetails?.aboutInstitution ||
        item.school.bio ||
        `Public creative circle hosted by ${schoolName}.`,
      category: item.school.schoolDetails?.primaryDiscipline || item.school.primaryCategory,
      creatorId: item.school.id,
      creatorName: schoolName,
      memberCount: Math.max(48, item.school.stats.followersCount || 120),
      coverImage: item.imageUrl || heroStudioImg,
      createdAt: item.school.joinedAt,
    };
    navigateToCircle(fallbackCircleId, syntheticCircle);
  };

  const academiaMenuRef = useRef<HTMLElement | null>(null);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const menuHeight = academiaMenuRef.current?.offsetHeight ?? 54;
    const targetRectTop = el.getBoundingClientRect().top;
    const scrollingUp = targetRectTop < 0;
    const navHeight = parseFloat(
      getComputedStyle(document.documentElement).getPropertyValue('--ao-navbar-height') || '0'
    );
    const offset = menuHeight + (scrollingUp ? navHeight : 0) + 12;
    const targetY = Math.max(0, window.scrollY + targetRectTop - offset);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const getSchoolCover = (school: CreatorProfile): string | undefined =>
    school.heroBanner?.images?.[0] ||
    school.schoolDetails?.heroBanner?.images?.[0] ||
    school.coverPhoto ||
    school.avatar;

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900">
      {/* Sticky Art School Sub-Navigation Bar (Tracks Navbar visibility smoothly across all viewports) */}
      <nav
        ref={academiaMenuRef}
        aria-label="Academia Menu"
        className="sticky z-40 w-full border-b border-stone-200/90 bg-white/95 backdrop-blur-md shadow-[0_2px_10px_-4px_rgba(11,30,56,0.12)] transition-[top] duration-300 ease-out"
        style={{ top: 'var(--ao-navbar-visible-height, 0px)' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 sm:gap-4 px-3 sm:px-6 lg:px-8 py-2">
          <div className="flex w-full lg:w-auto items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-[0.15em] text-[#0B556A] shrink-0 mr-2">
              Academia Menu:
            </span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <School className="h-3.5 w-3.5 text-cyan-600" />
              <span>Overview</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('discover-art-schools')}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
              <span>Explore Schools</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('art-students')}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Palette className="h-3.5 w-3.5 text-rose-600" />
              <span>Art Students</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('school-circles')}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 text-amber-600" />
              <span>School Circles</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('join-community')}
              className="inline-flex items-center gap-1.5 min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-stone-100 hover:text-stone-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
              <span>Join Community</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <span className="text-xs font-semibold text-stone-500">
              {registeredArtSchools.length} Schools · {registeredArtStudents.length} Students
            </span>
          </div>
        </div>
      </nav>

      {/* ===================================================================== */}
      {/* SECTION 1: ART SCHOOL SHOWCASE / HERO AREA                            */}
      {/* ===================================================================== */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-gradient-to-b from-[#FFFFFF] via-[#FDFCFA] to-[#F8F6F1] pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden opacity-15">
          <OceanWavesCanvas forceLightMode={true} />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Split-column editorial showcase */}
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left narrative & primary CTA */}
            <div className="flex flex-col justify-center lg:col-span-5">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0B556A]">
                <span>ArtistOcean Art Schools</span>
                <span aria-hidden="true" className="text-stone-300">
                  ·
                </span>
                <span className="text-[#B45309]">Discovery &amp; Showcase</span>
              </div>

              <h1
                className="fredericka-the-great-regular font-fredericka text-balance text-3xl leading-[1.12] tracking-tight text-[#0B1E38] sm:text-5xl lg:text-[3.25rem]"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Where Art Schools Inspire, Create &amp; Connect.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Explore verified fine arts academies, music and dance conservatories, and studio schools across India. Discover student exhibitions, competitions, workshops, and collaborative learning circles before you join.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToSection('discover-art-schools')}
                  className="ao-btn-navy onboarding-white-text inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-6 py-3.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1E38]"
                >
                  <span>Explore Art Schools</span>
                  <ArrowRight className="h-4 w-4 text-cyan-300" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('school-circles')}
                  className="ao-btn-stone inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-3.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A]"
                >
                  <span>Browse School Circles</span>
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-stone-200/80 pt-5 text-xs text-slate-500">
                <span>Fine Arts &amp; Painting</span>
                <span aria-hidden="true">·</span>
                <span>Classical Music &amp; Dance</span>
                <span aria-hidden="true">·</span>
                <span>Sculpture, Craft &amp; Design</span>
              </div>
            </div>

            {/* Right visual storytelling showcase mosaic */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12 lg:col-span-7">
              {/* Primary studio activity frame */}
              <div className="group relative overflow-hidden rounded-xl border border-stone-200/90 bg-[#0B1E38] sm:col-span-8 lg:min-h-[380px]">
                {!failedImages['hero-main'] ? (
                  <img
                    src={resolveSafeImageUrl(heroStudioImg)}
                    alt="Art school students painting at wooden easels alongside a senior studio mentor"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('hero-main')}
                    className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:h-full"
                  />
                ) : (
                  <div className="flex h-64 w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1E38] via-[#0F2C52] to-[#0E7490] p-6 text-center text-white sm:h-full">
                    <Palette className="h-10 w-10 text-cyan-300" />
                    <p className="mt-3 text-base font-semibold">Mentor-Led Fine Arts Studios</p>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/85 via-[#0B1E38]/20 to-transparent" />
                <div className="onboarding-white-text absolute right-4 bottom-4 left-4 text-white">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
                    Studio Practice · Mentorship
                  </div>
                  <p className="mt-1 text-sm font-semibold leading-snug text-white sm:text-base">
                    Guided studio critiques &amp; traditional painting ateliers
                  </p>
                </div>
              </div>

              {/* Two stacked editorial activity vignettes */}
              <div className="grid grid-cols-2 gap-3.5 sm:col-span-4 sm:grid-cols-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedActivity('Competitions');
                    scrollToSection('school-circles');
                  }}
                  className="group relative overflow-hidden rounded-xl border border-stone-200/90 bg-[#0B1E38] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A]"
                >
                  {!failedImages['hero-comp'] ? (
                    <img
                      src={resolveSafeImageUrl(competitionCanvasImg)}
                      alt="Students participating in an outdoor courtyard watercolour painting competition"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed('hero-comp')}
                      className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-full"
                    />
                  ) : (
                    <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-[#0B556A] to-[#0B1E38] p-4 text-center text-white sm:h-full">
                      <span className="text-xs font-semibold">Courtyard Painting Competitions</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/85 via-[#0B1E38]/25 to-transparent" />
                  <div className="onboarding-white-text absolute right-3 bottom-3 left-3 text-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-amber-200">
                      Competitions
                    </div>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-white">
                      Courtyard Drawing &amp; Watercolour Meets
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedActivity('Events & Celebrations');
                    scrollToSection('school-circles');
                  }}
                  className="group relative overflow-hidden rounded-xl border border-stone-200/90 bg-[#0B1E38] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A]"
                >
                  {!failedImages['hero-music'] ? (
                    <img
                      src={resolveSafeImageUrl(musicDanceCircleImg)}
                      alt="Students rehearsing classical Indian music and Bharatanatyam in a heritage hall"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed('hero-music')}
                      className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] sm:h-full"
                    />
                  ) : (
                    <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-[#0B1E38] to-[#0E7490] p-4 text-center text-white sm:h-full">
                      <span className="text-xs font-semibold">Performing Arts Celebrations</span>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/85 via-[#0B1E38]/25 to-transparent" />
                  <div className="onboarding-white-text absolute right-3 bottom-3 left-3 text-white">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.15em] text-cyan-200">
                      Music &amp; Dance
                    </div>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-white">
                      Stage Recitals &amp; Conservatory Circles
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Full-width operational summary ribbon below hero split */}
          <div className="mt-10 grid grid-cols-2 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <button
              type="button"
              onClick={() => scrollToSection('discover-art-schools')}
              className="group cursor-pointer px-5 py-4 text-left transition-colors hover:bg-stone-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B556A]"
            >
              <div className="font-mono text-xl font-bold tabular-nums text-[#0B1E38] group-hover:text-[#0B556A]">
                {registeredArtSchools.length}
              </div>
              <div className="mt-0.5 text-xs font-medium text-slate-600">
                Registered Art Schools
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('school-circles')}
              className="group cursor-pointer px-5 py-4 text-left transition-colors hover:bg-stone-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B556A]"
            >
              <div className="font-mono text-xl font-bold tabular-nums text-[#0B1E38] group-hover:text-[#0B556A]">
                {schoolCirclePosts.length}
              </div>
              <div className="mt-0.5 text-xs font-medium text-slate-600">
                School Circle Posts
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('art-students')}
              className="group cursor-pointer px-5 py-4 text-left transition-colors hover:bg-stone-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B556A]"
            >
              <div className="font-mono text-xl font-bold tabular-nums text-[#0171d3] group-hover:text-[#0B1E38]">
                {registeredArtStudents.length}
              </div>
              <div className="mt-0.5 text-xs font-medium text-slate-600">
                Art Student Portfolios
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('join-community')}
              className="group flex cursor-pointer items-center justify-between px-5 py-4 text-left transition-colors hover:bg-stone-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0B556A]"
            >
              <div>
                <div className="text-sm font-bold text-[#0B1E38] group-hover:text-[#0B556A]">
                  Join the Community
                </div>
                <div className="mt-0.5 text-xs text-slate-500">
                  Students &amp; Art Schools
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#0B556A] transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 2: DISCOVER ART SCHOOLS (+ ART STUDENTS DIRECTORY)            */}
      {/* ===================================================================== */}
      <section id="discover-art-schools" className="scroll-mt-36 sm:scroll-mt-40 border-b border-stone-200/80 bg-white py-14 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B556A]">
                Art School Directory
              </div>
              <h2
                className="fredericka-the-great-regular font-fredericka mt-2 text-balance text-2xl text-[#0B1E38] sm:text-4xl"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Discover Art Schools
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Browse registered fine arts academies, conservatories, and creative training institutes on ArtistOcean. Open any school profile to inspect courses, galleries, faculty, and admissions.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={schoolSearchQuery}
                onChange={(e) => {
                  setSchoolSearchQuery(e.target.value);
                  setShowAllSchools(false);
                }}
                placeholder="Search by school, city, or discipline..."
                aria-label="Search Art Schools"
                className="w-full rounded-lg border border-stone-200 bg-[#F8F6F1] py-2.5 pr-4 pl-10 text-sm text-[#0B1E38] placeholder:text-slate-400 focus:border-[#0B556A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Interactive Discipline Filter Tabs */}
          {schoolDisciplines.length > 2 && (
            <div
              role="tablist"
              aria-label="Filter Art Schools by discipline"
              className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {schoolDisciplines.map((discipline) => {
                const isActive = selectedSchoolDiscipline === discipline;
                return (
                  <button
                    key={discipline}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedSchoolDiscipline(discipline);
                      setShowAllSchools(false);
                    }}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A] ${
                      isActive
                        ? 'bg-[#0B1E38] text-white'
                        : 'border border-stone-200 bg-[#F8F6F1] text-slate-700 hover:border-stone-300 hover:text-[#0B1E38]'
                    }`}
                  >
                    {discipline === 'All' ? 'All Disciplines' : discipline}
                  </button>
                );
              })}
            </div>
          )}

          {/* School Cards Grid */}
          {visibleArtSchools.length > 0 ? (
            <>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleArtSchools.map((school) => {
                  const details = school.schoolDetails;
                  const schoolName = details?.institutionName || school.artistName || school.name;
                  const institutionType = details?.institutionType || 'Art School';
                  const locationText =
                    [school.cityVillage || school.locality, school.state || school.country]
                      .filter(Boolean)
                      .join(', ') || 'India';
                  const intro =
                    details?.aboutInstitution ||
                    school.bio ||
                    'Registered art school nurturing creative talent on ArtistOcean.';
                  const disciplinesList = Array.from(
                    new Set(
                      [
                        details?.primaryDiscipline || school.primaryCategory,
                        ...(details?.secondaryDisciplines || school.categories || []),
                      ].filter(Boolean)
                    )
                  );
                  const specialisations = (details?.artFormsTaught || []).slice(0, 3);
                  const coverUrl = getSchoolCover(school);
                  const logoUrl = details?.institutionLogo || school.avatar;
                  const coverKey = `school-cover-${school.id}`;
                  const logoKey = `school-logo-${school.id}`;
                  const schoolTheme =
                    resolveArtSchoolTheme(school) || buildArtSchoolThemeFromHex(undefined, false);
                  const whiteTextOnBtn = schoolTheme.onPrimary === '#FFFFFF';

                  return (
                    <article
                      key={school.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenPublicProfile(school.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenPublicProfile(school.id);
                        }
                      }}
                      style={schoolTheme.cssVars}
                      className="ao-school-custom-theme ao-school-dir-card group flex flex-col overflow-hidden rounded-xl border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                    >
                      {/* Signature Theme Color Top Bar */}
                      <div
                        className="h-1.5 w-full shrink-0"
                        style={{ backgroundColor: schoolTheme.primary }}
                        aria-hidden="true"
                      />

                      {/* Cover Showcase Strip */}
                      <div
                        className="relative h-44 w-full overflow-hidden"
                        style={{ backgroundColor: schoolTheme.deep }}
                      >
                        {coverUrl && !failedImages[coverKey] ? (
                          <img
                            src={resolveSafeImageUrl(coverUrl)}
                            alt={`${schoolName} campus and studio showcase`}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(coverKey)}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center"
                            style={{
                              backgroundImage: `linear-gradient(135deg, ${schoolTheme.deep}, ${schoolTheme.primary})`,
                            }}
                          >
                            <School
                              className="h-10 w-10 opacity-80"
                              style={{ color: schoolTheme.onPrimary }}
                            />
                          </div>
                        )}
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            backgroundImage: `linear-gradient(to top, ${schoolTheme.deep}D9 0%, ${schoolTheme.deep}33 48%, transparent 100%)`,
                          }}
                        />
                        <div className="onboarding-white-text absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2 text-[11px] font-medium text-white/95">
                          <span className="truncate">{institutionType}</span>
                          {details?.yearEstablished && (
                            <span className="shrink-0 tabular-nums text-amber-200">
                              Est. {details.yearEstablished}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Card Content */}
                      <div className="flex flex-1 flex-col p-5">
                        {/* Logo + Name + Seal */}
                        <div className="flex items-start gap-3.5">
                          <div
                            className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border shadow-xs"
                            style={{
                              borderColor: schoolTheme.softBorder,
                              backgroundColor: schoolTheme.primary,
                            }}
                          >
                            {logoUrl && !failedImages[logoKey] ? (
                              <img
                                src={resolveSafeImageUrl(logoUrl)}
                                alt={`${schoolName} logo`}
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(logoKey)}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div
                                className="flex h-full w-full items-center justify-center text-sm font-bold"
                                style={{ color: schoolTheme.onPrimary }}
                              >
                                {getInitials(schoolName)}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <h3 className="ao-theme-heading truncate text-base font-bold transition-colors">
                                {schoolName}
                              </h3>
                              {school.verificationStatus === 'verified' && (
                                <CheckCircle2 className="ao-theme-icon h-4 w-4 shrink-0" />
                              )}
                              <MembershipSeal
                                tier={school.tier}
                                profileType={school.profileType || 'Art School'}
                                userType={school.userType}
                                size="xs"
                                showLabel={false}
                                className="shrink-0"
                              />
                            </div>

                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="ao-theme-icon h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{locationText}</span>
                            </div>
                          </div>
                        </div>

                        {/* Short Introduction */}
                        <p className="mt-3.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                          {intro}
                        </p>

                        {/* Main Disciplines & Specialisations (unboxed clean typography) */}
                        <div
                          className="mt-4 border-t pt-3.5"
                          style={{ borderColor: schoolTheme.softBorder }}
                        >
                          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                            Disciplines &amp; Specialisations
                          </div>
                          <div className="ao-theme-heading mt-1 text-xs font-semibold">
                            {disciplinesList.join(' · ')}
                          </div>
                          {specialisations.length > 0 && (
                            <div className="mt-1 truncate text-xs text-slate-500">
                              {specialisations.join(' · ')}
                            </div>
                          )}
                        </div>

                        {/* Institutional Stats & Explore School CTA */}
                        <div
                          className="mt-4 flex items-center justify-between gap-3 border-t pt-4"
                          style={{ borderColor: schoolTheme.softBorder }}
                        >
                          <div className="flex items-center gap-3 text-xs tabular-nums text-slate-600">
                            {details?.totalInstructors ? (
                              <span>
                                <strong className="ao-theme-heading font-semibold">
                                  {details.totalInstructors}
                                </strong>{' '}
                                Faculty
                              </span>
                            ) : null}
                            {details?.coursesOffered?.length ? (
                              <span>
                                <strong className="ao-theme-heading font-semibold">
                                  {details.coursesOffered.length}
                                </strong>{' '}
                                Programs
                              </span>
                            ) : (
                              <span>
                                <strong className="ao-theme-heading font-semibold">
                                  {school.stats.followersCount.toLocaleString('en-IN')}
                                </strong>{' '}
                                Followers
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleOpenPublicProfile(school.id)}
                            className={`ao-theme-btn ${
                              whiteTextOnBtn ? 'onboarding-white-text' : ''
                            } inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2`}
                          >
                            <span>Explore School</span>
                            <ArrowRight className="h-3.5 w-3.5 opacity-90" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Explore More Schools / Full Directory Footer Bar */}
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                {filteredArtSchools.length > 6 && (
                  <button
                    type="button"
                    onClick={() => setShowAllSchools((prev) => !prev)}
                    className="ao-btn-navy onboarding-white-text inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-xs font-semibold"
                  >
                    <span>
                      {showAllSchools
                        ? 'Show Fewer Schools'
                        : `Explore More Schools (${filteredArtSchools.length - 6} more)`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-cyan-300" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setCurrentView('discover');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="ao-btn-stone inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-xs font-semibold"
                >
                  <Compass className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Explore More Schools &amp; Artists in Directory</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-xl border border-stone-200 bg-[#F8F6F1] px-6 py-12 text-center">
              <School className="mx-auto h-9 w-9 text-[#0B556A]" />
              <h3 className="mt-3 text-base font-bold text-[#0B1E38]">
                No matching Art Schools found
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                Try clearing your search or discipline filter, or register your art school to appear in the ArtistOcean directory.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {(schoolSearchQuery || selectedSchoolDiscipline !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSchoolSearchQuery('');
                      setSelectedSchoolDiscipline('All');
                    }}
                    className="ao-btn-stone cursor-pointer whitespace-nowrap px-4 py-2 text-xs font-semibold"
                  >
                    Reset Filters
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSchoolSignUp}
                  className="ao-btn-navy onboarding-white-text cursor-pointer whitespace-nowrap px-5 py-2.5 text-xs font-semibold"
                >
                  School Sign Up
                </button>
              </div>
            </div>
          )}

          {/* Art Students (Individuals) Showcase — Preserved & Cleanly Integrated */}
          {registeredArtStudents.length > 0 && (
            <div id="art-students" className="mt-16 scroll-mt-36 sm:scroll-mt-40 border-t border-stone-200 pt-14">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0171d3]">
                    Art Students · Individual Portfolios
                  </div>
                  <h3
                    className="fredericka-the-great-regular font-fredericka mt-1.5 text-balance text-2xl text-[#0B1E38] sm:text-3xl"
                    style={{ fontFamily: '"Fredericka the Great", serif' }}
                  >
                    Emerging Art Students on ArtistOcean
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Explore individual portfolios created by art students sharing studies, recitals, and award-winning works.
                  </p>
                </div>

                {studentDisciplines.length > 2 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {studentDisciplines.map((disc) => {
                      const active = selectedStudentDiscipline === disc;
                      return (
                        <button
                          key={disc}
                          type="button"
                          onClick={() => setSelectedStudentDiscipline(disc)}
                          className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-[#0171d3] text-white'
                              : 'border border-stone-200 bg-[#F8F6F1] text-slate-700 hover:text-[#0B1E38]'
                          }`}
                        >
                          {disc}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredArtStudents.map((student) => {
                  const displayName = student.artistName || student.name;
                  const studentLocation = [
                    student.cityVillage || student.locality,
                    student.state || student.country,
                  ]
                    .filter(Boolean)
                    .join(', ');
                  const worksCount =
                    creationsCountByCreator[student.id] ?? student.stats.creationsCount ?? 0;
                  const avatarKey = `student-avatar-${student.id}`;
                  const topAward = student.awards?.[0];

                  return (
                    <article
                      key={student.id}
                      onClick={() => handleOpenPublicProfile(student.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenPublicProfile(student.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      className="group flex cursor-pointer flex-col rounded-xl border border-stone-200 bg-[#F8F6F1]/50 p-5 text-left transition-all duration-200 hover:border-[#0171d3]/50 hover:bg-white hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0171d3]"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-[#0B1E38]">
                          {student.avatar && !failedImages[avatarKey] ? (
                            <img
                              src={resolveSafeImageUrl(student.avatar)}
                              alt={displayName}
                              referrerPolicy="no-referrer"
                              onError={() => markImageFailed(avatarKey)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0171d3] to-[#0B1E38] text-sm font-bold text-white">
                              {getInitials(displayName)}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="truncate text-base font-bold text-[#0B1E38] group-hover:text-[#0171d3]">
                              {displayName}
                            </h4>
                            {student.verificationStatus === 'verified' && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0171d3]" />
                            )}
                            <MembershipSeal
                              tier={student.tier}
                              profileType={student.profileType || 'Individual'}
                              userType={student.userType || 'Art Student'}
                              size="xs"
                              showLabel={false}
                              className="shrink-0"
                            />
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-semibold text-[#0171d3]">Art Student</span>
                            <span aria-hidden="true">·</span>
                            <span>{student.primaryCategory}</span>
                          </div>

                          {studentLocation && (
                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate">{studentLocation}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <p className="mt-3.5 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                        {student.bio}
                      </p>

                      {topAward && (
                        <div className="mt-3 flex items-center gap-1.5 truncate text-xs text-[#B45309]">
                          <Award className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate font-medium">
                            {topAward.awardName} ({topAward.awardedYear})
                          </span>
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-200/70 pt-3.5 text-xs">
                        <div className="flex items-center gap-3 tabular-nums text-slate-500">
                          <span>
                            <strong className="font-semibold text-[#0B1E38]">{worksCount}</strong>{' '}
                            {worksCount === 1 ? 'Work' : 'Works'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <strong className="font-semibold text-[#0B1E38]">
                              {student.stats.followersCount}
                            </strong>{' '}
                            Followers
                          </span>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-[#0171d3] group-hover:underline">
                          <span>View Portfolio</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 3: SCHOOL CIRCLES – COMMUNITY POSTS                           */}
      {/* ===================================================================== */}
      <section id="school-circles" className="scroll-mt-36 sm:scroll-mt-40 border-b border-stone-200/80 bg-[#F8F6F1] py-14 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B556A]">
                School Circles · Community Posts
              </div>
              <h2
                className="fredericka-the-great-regular font-fredericka mt-2 text-balance text-2xl text-[#0B1E38] sm:text-4xl"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Inside Art School Circles
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                Publicly shared exhibitions, drawing and painting competitions, studio workshops, celebrations, student achievements, and creative learning sessions from registered Art Schools.
              </p>
            </div>

            <div className="text-xs font-medium tabular-nums text-slate-500">
              Showing {visibleCirclePosts.length} of {filteredCirclePosts.length}{' '}
              {filteredCirclePosts.length === 1 ? 'public post' : 'public posts'}
            </div>
          </div>

          {/* Interactive Activity Filter Bar */}
          {availableActivityFilters.length > 2 && (
            <div
              role="tablist"
              aria-label="Filter School Circle posts by activity"
              className="mt-7 flex items-center gap-1.5 overflow-x-auto pb-1"
            >
              {availableActivityFilters.map((activity) => {
                const isActive = selectedActivity === activity;
                return (
                  <button
                    key={activity}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSelectedActivity(activity);
                      setShowAllCirclePosts(false);
                    }}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A] ${
                      isActive
                        ? 'bg-[#0B1E38] text-white'
                        : 'border border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:text-[#0B1E38]'
                    }`}
                  >
                    {activity === 'All' ? 'All Activities' : activity}
                  </button>
                );
              })}
            </div>
          )}

          {/* Visual Tile Grid of Published School Circle Posts */}
          {visibleCirclePosts.length > 0 ? (
            <>
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {visibleCirclePosts.map((item) => {
                  const schoolName =
                    item.school.schoolDetails?.institutionName ||
                    item.school.artistName ||
                    item.school.name;
                  const schoolLogo =
                    item.school.schoolDetails?.institutionLogo || item.school.avatar;
                  const imgKey = `circle-post-${item.post.id}`;
                  const logoKey = `circle-logo-${item.post.id}`;
                  const schoolLocation = [
                    item.school.cityVillage || item.school.locality,
                    item.school.state,
                  ]
                    .filter(Boolean)
                    .join(', ');

                  return (
                    <article
                      key={item.post.id}
                      className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-all duration-200 hover:border-[#0B556A]/45 hover:shadow-md"
                    >
                      {/* Visual Media Preview */}
                      <button
                        type="button"
                        onClick={() => setActivePostModal(item)}
                        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#0B1E38] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0E7490]"
                        aria-label={`View post: ${item.title}`}
                      >
                        {item.imageUrl && !failedImages[imgKey] ? (
                          <img
                            src={resolveSafeImageUrl(item.imageUrl)}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(imgKey)}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1E38] via-[#0F2C52] to-[#0B556A] p-6 text-center text-white">
                            <Palette className="h-9 w-9 text-cyan-300" />
                            <span className="mt-2 line-clamp-2 text-xs font-semibold text-white/90">
                              {item.title}
                            </span>
                          </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/80 via-[#0B1E38]/15 to-transparent" />
                        <div className="onboarding-white-text absolute right-4 bottom-3 left-4 flex items-center justify-between gap-2 text-[11px] font-semibold tracking-wide text-white/95">
                          <span className="truncate text-cyan-200">{item.activityType}</span>
                          <span className="shrink-0 tabular-nums text-white/85">
                            {item.displayDate}
                          </span>
                        </div>
                      </button>

                      {/* Tile Body */}
                      <div className="flex flex-1 flex-col p-5">
                        {/* Circle & Category unboxed metadata */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                          <span className="truncate font-semibold text-[#0B556A]">
                            {item.circleLabel}
                          </span>
                        </div>

                        {/* Title & Short Description */}
                        <h3 className="mt-2 line-clamp-2 text-base font-bold leading-snug text-[#0B1E38] transition-colors group-hover:text-[#0B556A]">
                          <button
                            type="button"
                            onClick={() => setActivePostModal(item)}
                            className="cursor-pointer text-left focus-visible:underline focus-visible:outline-none"
                          >
                            {item.title}
                          </button>
                        </h3>

                        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                          {item.excerpt}
                        </p>

                        {/* School Profile Identification */}
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-3.5">
                          <button
                            type="button"
                            onClick={() => handleOpenPublicProfile(item.school.id)}
                            className="flex min-w-0 cursor-pointer items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A]"
                          >
                            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-[#0B1E38]">
                              {schoolLogo && !failedImages[logoKey] ? (
                                <img
                                  src={resolveSafeImageUrl(schoolLogo)}
                                  alt={schoolName}
                                  referrerPolicy="no-referrer"
                                  onError={() => markImageFailed(logoKey)}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[11px] font-bold text-white">
                                  {getInitials(schoolName)}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1">
                                <span className="truncate text-xs font-semibold text-[#0B1E38] hover:text-[#0B556A]">
                                  {schoolName}
                                </span>
                                {item.school.verificationStatus === 'verified' && (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0E7490]" />
                                )}
                              </div>
                              {schoolLocation && (
                                <div className="truncate text-[11px] text-slate-500">
                                  {schoolLocation}
                                </div>
                              )}
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-2.5 text-xs tabular-nums text-slate-400">
                            <span className="inline-flex items-center gap-1" title="Likes">
                              <Heart className="h-3.5 w-3.5" />
                              {item.post.likesCount}
                            </span>
                            {(item.post.commentsCount || 0) > 0 && (
                              <span className="inline-flex items-center gap-1" title="Comments">
                                <MessageSquare className="h-3.5 w-3.5" />
                                {item.post.commentsCount}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* View Post & Explore Circle Actions */}
                        <div className="mt-4 flex items-center gap-2 border-t border-stone-100 pt-3.5">
                          <button
                            type="button"
                            onClick={() => setActivePostModal(item)}
                            className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-200 bg-[#F8F6F1] px-3 py-2 text-xs font-semibold text-[#0B1E38] transition-colors hover:border-[#0B1E38]/30 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1E38]"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#0B556A]" />
                            <span>View Post</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleExploreCircle(item)}
                            className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0B1E38] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#132E52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B556A]"
                          >
                            <span>Explore Circle</span>
                            <ArrowRight className="h-3.5 w-3.5 text-cyan-300" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {filteredCirclePosts.length > 6 && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllCirclePosts((prev) => !prev)}
                    className="ao-btn-stone inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-xs font-semibold"
                  >
                    <span>
                      {showAllCirclePosts
                        ? 'Show Fewer Posts'
                        : `View All ${filteredCirclePosts.length} School Circle Posts`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-8 rounded-xl border border-stone-200 bg-white px-6 py-12 text-center">
              <Palette className="mx-auto h-9 w-9 text-[#0B556A]" />
              <h3 className="mt-3 text-base font-bold text-[#0B1E38]">
                No public School Circle posts in this category yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                When registered Art Schools publish exhibitions, workshops, competitions, or student milestones to their Circles, they appear here automatically.
              </p>
              {selectedActivity !== 'All' ? (
                <button
                  type="button"
                  onClick={() => setSelectedActivity('All')}
                  className="ao-btn-stone mt-5 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-4 py-2 text-xs font-semibold"
                >
                  Show All School Circle Posts
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSchoolSignUp}
                  className="ao-btn-navy onboarding-white-text mt-5 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap px-5 py-2.5 text-xs font-semibold"
                >
                  <span>Register Your Art School</span>
                  <ArrowRight className="h-3.5 w-3.5 text-cyan-300" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION 4: STUDENTS & SCHOOLS – JOIN THE COMMUNITY                    */}
      {/* ===================================================================== */}
      <section id="join-community" className="scroll-mt-36 sm:scroll-mt-40 bg-[#F8F6F1] py-14 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0B556A]">
              Join the Community
            </div>
            <h2
              className="fredericka-the-great-regular font-fredericka mt-2 text-balance text-2xl text-[#0B1E38] sm:text-4xl"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Built for Aspiring Students &amp; Dedicated Art Schools
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Choose how you would like to participate on ArtistOcean—create your personal student portfolio or establish your school’s official public home.
            </p>
          </div>

          {/* Two Visually Distinct Onboarding Panels */}
          <div className="mt-10 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-8">
            {/* PANEL 1: FOR STUDENTS */}
            <div className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                {!failedImages['join-students'] ? (
                  <img
                    src={resolveSafeImageUrl(joinStudentsImg)}
                    alt="Art student sketching a charcoal study at a sunlit studio desk"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('join-students')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0171d3] to-[#0B1E38] p-6 text-white">
                    <GraduationCap className="h-12 w-12 text-sky-200" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/55 via-transparent to-transparent" />
                <div className="onboarding-white-text absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                  For Students
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0171d3]">
                  <GraduationCap className="h-4 w-4" />
                  <span>For Students</span>
                </div>

                <h3
                  className="fredericka-the-great-regular font-fredericka mt-2.5 text-2xl text-[#0B1E38] sm:text-3xl"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  Discover. Learn. Create.
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Connect with art schools, explore creative opportunities, showcase your talent, and become part of the ArtistOcean community.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleStudentSignUp}
                    className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0171d3] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#025db0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0171d3] sm:flex-none"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Student Sign Up</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenLogin}
                    className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-[#0B1E38] transition-colors hover:border-[#0171d3] hover:text-[#0171d3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0171d3] sm:flex-none"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Student Login</span>
                  </button>
                </div>
              </div>
            </div>

            {/* PANEL 2: FOR ART SCHOOLS */}
            <div className="onboarding-white-text flex flex-col overflow-hidden rounded-2xl border border-[#1E3A5F] bg-[#0B1E38] text-white shadow-xs">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2C52]">
                {!failedImages['join-schools'] ? (
                  <img
                    src={resolveSafeImageUrl(joinInstitutionsImg)}
                    alt="Fine arts academy gallery showcasing curated student paintings and sculptures"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('join-schools')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F2C52] to-[#0B556A] p-6 text-white">
                    <School className="h-12 w-12 text-amber-300" />
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1E38]/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
                  For Art Schools
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                  <School className="h-4 w-4" />
                  <span>For Art Schools</span>
                </div>

                <h3
                  className="fredericka-the-great-regular font-fredericka mt-2.5 text-2xl tracking-wide text-white sm:text-3xl"
                  style={{ fontFamily: '"Fredericka the Great", serif' }}
                >
                  Inspire. Educate. Showcase.
                </h3>

                <p className="mt-3 flex-1 text-sm leading-relaxed tracking-[0.01em] text-slate-200 sm:text-base">
                  Bring your art school online, showcase student achievements, share activities, build your creative community, and connect with aspiring artists.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSchoolSignUp}
                    className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#D4AF37] px-5 py-3 text-sm font-bold text-[#0B1E38] transition-colors hover:bg-[#E2C258] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:flex-none"
                  >
                    <School className="h-4 w-4" />
                    <span>School Sign Up</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenLogin}
                    className="inline-flex flex-1 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:flex-none"
                  >
                    <LogIn className="h-4 w-4 text-cyan-300" />
                    <span>School Login</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SCHOOL CIRCLE POST DETAIL LIGHTBOX MODAL                              */}
      {/* ===================================================================== */}
      {activePostModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/75 p-4 backdrop-blur-xs"
          onClick={() => setActivePostModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="school-circle-post-modal-title"
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-stone-200 px-5 py-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500">
                  <span className="font-semibold text-[#0B556A]">
                    {activePostModal.circleLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activePostModal.activityType}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{activePostModal.displayDate}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePostModal(null)}
                aria-label="Close post preview"
                className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-stone-200 text-slate-600 transition-colors hover:bg-stone-100 hover:text-[#0B1E38]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto">
              {activePostModal.imageUrl && !failedImages[`modal-${activePostModal.post.id}`] && (
                <div className="max-h-[380px] w-full overflow-hidden bg-[#0B1E38]">
                  <img
                    src={resolveSafeImageUrl(activePostModal.imageUrl)}
                    alt={activePostModal.title}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(`modal-${activePostModal.post.id}`)}
                    className="h-full max-h-[380px] w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <h3
                  id="school-circle-post-modal-title"
                  className="text-xl font-bold leading-snug text-[#0B1E38] sm:text-2xl"
                >
                  {activePostModal.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                  {activePostModal.post.text}
                </p>

                {activePostModal.post.eventDetails && (
                  <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-stone-200 bg-[#F8F6F1] p-4 text-xs text-slate-700 sm:grid-cols-3">
                    <div className="flex items-start gap-2">
                      <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#0B556A]" />
                      <div>
                        <div className="font-semibold text-[#0B1E38]">Date &amp; Time</div>
                        <div className="mt-0.5 tabular-nums text-slate-600">
                          {formatDisplayDate(activePostModal.post.eventDetails.date)}
                          {activePostModal.post.eventDetails.time
                            ? ` · ${activePostModal.post.eventDetails.time}`
                            : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0B556A]" />
                      <div>
                        <div className="font-semibold text-[#0B1E38]">Venue</div>
                        <div className="mt-0.5 text-slate-600">
                          {activePostModal.post.eventDetails.venue},{' '}
                          {activePostModal.post.eventDetails.city}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#0B556A]" />
                      <div>
                        <div className="font-semibold text-[#0B1E38]">Access</div>
                        <div className="mt-0.5 text-slate-600">
                          {activePostModal.post.eventDetails.ticketInfo || 'Open Public Entry'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* School Attribution & Actions */}
                <div className="mt-6 flex flex-col gap-4 border-t border-stone-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => handleOpenPublicProfile(activePostModal.school.id)}
                    className="flex cursor-pointer items-center gap-3 text-left"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-[#0B1E38]">
                      {(activePostModal.school.schoolDetails?.institutionLogo ||
                        activePostModal.school.avatar) &&
                      !failedImages[`modal-logo-${activePostModal.school.id}`] ? (
                        <img
                          src={
                            activePostModal.school.schoolDetails?.institutionLogo ||
                            activePostModal.school.avatar
                          }
                          alt={
                            activePostModal.school.schoolDetails?.institutionName ||
                            activePostModal.school.artistName
                          }
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(`modal-logo-${activePostModal.school.id}`)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white">
                          {getInitials(
                            activePostModal.school.schoolDetails?.institutionName ||
                              activePostModal.school.artistName
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-bold text-[#0B1E38] hover:text-[#0B556A]">
                        <span>
                          {activePostModal.school.schoolDetails?.institutionName ||
                            activePostModal.school.artistName}
                        </span>
                        {activePostModal.school.verificationStatus === 'verified' && (
                          <CheckCircle2 className="h-4 w-4 text-[#0E7490]" />
                        )}
                      </div>
                      <div className="text-xs text-slate-500">
                        {[
                          activePostModal.school.cityVillage || activePostModal.school.locality,
                          activePostModal.school.state,
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOpenPublicProfile(activePostModal.school.id)}
                      className="ao-btn-stone inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold"
                    >
                      <span>Explore School</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExploreCircle(activePostModal)}
                      className="ao-btn-navy onboarding-white-text inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-4 py-2 text-xs font-semibold"
                    >
                      <span>Explore Circle</span>
                      <ArrowRight className="h-3.5 w-3.5 text-cyan-300" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
