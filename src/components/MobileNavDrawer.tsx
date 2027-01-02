import React, { useState, useEffect } from 'react';
import { useApp, ProfileSecondaryTab } from '../context/AppContext';
import {
  X,
  Home,
  LayoutGrid,
  User,
  Compass,
  Users,
  ShieldAlert,
  LogOut,
  LogIn,
  UserCheck,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Trash2,
  Award,
  Palette,
  Crown,
  MessageSquare,
  CalendarDays,
  FileText,
  ShieldCheck,
  School,
  Music,
  Bell,
  Store,
  ArrowLeft,
  Images,
  BookOpen,
  KeyRound,
  GraduationCap,
  Briefcase,
  Newspaper,
  Megaphone,
  Layers,
  Info,
  Headphones,
} from 'lucide-react';
import { INITIAL_PUSH_NOTIFICATIONS } from '../data/initialNotifications';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { getUserPersona } from '../utils/userPersona';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import {
  canHaveBandProfile,
  isMusicBandProfile,
  resolveOwnPublicProfileId,
} from '../utils/bandEligibility';
import { getSchoolCourses } from '../utils/schoolCourses';
import { getSchoolGalleryImages } from '../utils/schoolGallery';
import { getDefaultAwardsForCreator } from '../utils/awardsUtils';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import { formatCategoryDisplayLabel } from '../utils/categoryLabel';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileNavDrawer: React.FC<MobileNavDrawerProps> = ({ isOpen, onClose }) => {
  const {
    currentView,
    setCurrentView,
    goBack,
    activeProfile,
    currentUser,
    switchUserPersona,
    isAdmin,
    setActiveModal,
    navigateToProfile,
    navigateToPublicProfile,
    showToast,
    selectedCreatorId,
    setSelectedCircleId,
    creators,
    navigateToProfileTab,
    getProfessionalArtistId,
    getMusicBandId,
    activeProfileTab,
    creations,
    posts,
    events,
    followedCreatorIds,
    getRegionalCirclesForCreator,
    getSchoolCircleForSchool,
    getSchoolCirclesForStudent,
    unreadAlertsCount,
    pushNotifications,
    newsArticles,
    martItems,
    martCartCount,
    openAOMartFromMainMenu,
    openNewsRoom,
    t,
  } = useApp();

  const [isProfileTabsExpanded, setIsProfileTabsExpanded] = useState(false);
  const [drawerThumbFailed, setDrawerThumbFailed] = useState(false);

  const totalNotificationsCount =
    (newsArticles || []).filter((article) => article.showInMarquee !== false).length +
    (pushNotifications && pushNotifications.length > 0
      ? pushNotifications.length
      : INITIAL_PUSH_NOTIFICATIONS.length);

  useEffect(() => {
    if (!isOpen) return;
    setIsProfileTabsExpanded(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const isLoggedOut = !currentUser;
  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const navUserProfile = currentCreator || activeProfile;

  // Match Desktop Navbar identity resolution across all user & entity types
  const navUserResolvedName =
    [
      navUserProfile?.schoolDetails?.institutionName,
      navUserProfile?.bandDetails?.bandName,
      navUserProfile?.collectiveDetails?.collectiveName,
      navUserProfile?.organizationDetails?.organizationName,
      navUserProfile?.publicFigureDetails?.professionalName,
      navUserProfile?.artistName,
      navUserProfile?.groupName,
      navUserProfile?.name,
      currentUser?.name,
    ]
      .map((val) => (typeof val === 'string' ? val.trim() : ''))
      .find(Boolean) || '';

  const navUserDisplayName = navUserResolvedName || 'My Page';
  const navUserFirstName = navUserResolvedName
    ? navUserResolvedName.split(/\s+/).filter(Boolean)[0] || navUserResolvedName
    : 'My Page';
  const navUserUserType = navUserProfile?.userType || (currentUser?.isAdmin ? 'Admin' : 'Member');
  const navUserRawDiscipline =
    navUserProfile?.primaryCategory ||
    navUserProfile?.schoolDetails?.primaryDiscipline ||
    navUserProfile?.collectiveDetails?.primaryDiscipline ||
    navUserProfile?.organizationDetails?.primaryFocusArea ||
    navUserProfile?.publicFigureDetails?.primaryProfession ||
    (Array.isArray(navUserProfile?.categories) && navUserProfile.categories.length > 0
      ? navUserProfile.categories[0]
      : '') ||
    navUserProfile?.userType ||
    (currentUser?.isAdmin ? 'Admin' : 'Member');
  const navUserDiscipline = formatCategoryDisplayLabel(String(navUserRawDiscipline).trim());

  const navUserRawThumb = [
    navUserProfile?.schoolDetails?.institutionLogo,
    navUserProfile?.bandDetails?.bandLogo,
    navUserProfile?.collectiveDetails?.groupPortrait,
    navUserProfile?.organizationDetails?.organizationLogo,
    navUserProfile?.publicFigureDetails?.profilePortrait,
    navUserProfile?.avatar,
    currentUser?.avatar,
  ]
    .map((val) => (typeof val === 'string' ? val.trim() : ''))
    .find(Boolean);
  const navUserThumbSrc = navUserRawThumb ? resolveSafeImageUrl(navUserRawThumb) : undefined;
  const navUserInitial = navUserFirstName.replace(/[^A-Za-z0-9]/g, '').charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    setDrawerThumbFailed(false);
  }, [navUserThumbSrc]);

  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
      isArtSchoolProfile(currentCreator) ||
      isArtSchoolProfile(activeProfile)
  );
  const isBandProfile = isMusicBandProfile(navUserProfile);
  const canHaveBand = canHaveBandProfile(currentCreator || activeProfile);
  const createdBandId = canHaveBand ? getMusicBandId() : null;
  const publicProfileTargetId = resolveOwnPublicProfileId(
    activeProfile,
    currentUser,
    creators,
    getProfessionalArtistId()
  );

  // Match Desktop Navbar active states precisely
  const isViewingOwnBand = Boolean(
    !isLoggedOut &&
      createdBandId &&
      currentView === 'profile' &&
      selectedCreatorId === createdBandId
  );
  const isViewingMyPublicPage = Boolean(
    !isLoggedOut &&
      !isViewingOwnBand &&
      currentView === 'profile' &&
      activeProfileTab === 'public-profile' &&
      (!selectedCreatorId || selectedCreatorId === publicProfileTargetId)
  );
  const isViewingArtSchoolPublicProfile = Boolean(isViewingMyPublicPage && isArtSchool);
  const isViewingMyProfileStudio = Boolean(
    !isLoggedOut &&
      currentView === 'profile' &&
      !isViewingMyPublicPage &&
      !isViewingOwnBand
  );
  const isFocusedProgramPage =
    currentView === 'awards' || currentView === 'opportunities' || currentView === 'alerts';
  const showAcademia = true;

  const activePersona = getUserPersona(
    navUserProfile?.userType || (currentUser ? 'Art Explorer' : null)
  );
  const isExplorer = navUserProfile?.userType === 'Art Explorer';
  const isStudent = navUserProfile?.userType === 'Art Student';
  const isArtist =
    navUserProfile?.userType === 'Professional Artist' ||
    (navUserProfile?.userType as string) === 'Art Professional';
  const isArtProfessionalOrStudent = isArtist || isStudent;
  const isPrime = navUserProfile?.tier === 'prime';
  const isOwnProfile = Boolean(
    !isLoggedOut &&
      navUserProfile &&
      (activeProfile?.id === navUserProfile.id || currentUser?.profileId === navUserProfile.id)
  );

  // Live counts matching Desktop ArtExplorerProfile.tsx sidebar
  const myCreationsCount = navUserProfile
    ? creations.filter((c) => c.creatorId === navUserProfile.id).length
    : 0;
  const myMartListingsCount = navUserProfile
    ? martItems.filter((m) => m.sellerProfileId === navUserProfile.id).length
    : 0;
  const myPostsCount = navUserProfile
    ? posts.filter((p) => p.creatorId === navUserProfile.id).length
    : 0;
  const myCirclesCount = navUserProfile ? getRegionalCirclesForCreator(navUserProfile).length : 0;
  const followingCount = followedCreatorIds.length;
  const schoolCircleStudentsCount =
    isArtSchool && navUserProfile
      ? getSchoolCircleForSchool(navUserProfile.id)?.studentProfileIds?.length || 0
      : 0;
  const schoolCoursesCount =
    isArtSchool && navUserProfile ? getSchoolCourses(navUserProfile).length : 0;
  const schoolGalleryCount =
    isArtSchool && navUserProfile ? getSchoolGalleryImages(navUserProfile).length : 0;
  const myEventsCount =
    navUserProfile
      ? isArtSchool
        ? events.filter(
            (ev) =>
              ev.organizerId === navUserProfile.id ||
              (ev.organizerName || '').trim().toLowerCase() ===
                (navUserProfile.artistName || navUserProfile.name || '').trim().toLowerCase()
          ).length
        : events.filter((ev) => ev.organizerId === navUserProfile.id).length
      : 0;
  const myAwardsCount =
    isArtProfessionalOrStudent && navUserProfile
      ? getDefaultAwardsForCreator(navUserProfile).length
      : 0;
  const studentSchoolCircles =
    isStudent && navUserProfile ? getSchoolCirclesForStudent(navUserProfile.id) : [];
  const studentSchoolWallCount = isStudent
    ? posts.filter((p) =>
        studentSchoolCircles.some(
          (c) => (c.schoolProfileId || c.creatorId) === p.creatorId || c.id === p.circleId
        )
      ).length
    : 0;

  // Profile sub-tabs mirrored 1-for-1 with Desktop ArtExplorerProfile.tsx sidebar
  const profileTabs: Array<{
    id: ProfileSecondaryTab | 'switch-pro' | 'switch-explorer-role';
    label: string;
    icon: React.FC<{ className?: string; style?: React.CSSProperties }>;
    count?: number;
    badge?: string;
  }> = [
    {
      id: 'details',
      label: 'My Details',
      icon: User,
    },
    ...(isOwnProfile
      ? [
          {
            id: 'prime' as const,
            label: 'My Prime',
            icon: Crown,
            badge: isPrime ? 'Prime Seal' : 'Basic Seal',
          },
        ]
      : []),
    ...(isArtSchool && isOwnProfile
      ? [
          {
            id: 'hero-banner' as const,
            label: 'Hero Banner',
            icon: Images,
          },
          {
            id: 'school-circle' as const,
            label: 'School Circle',
            icon: GraduationCap,
            count: schoolCircleStudentsCount,
          },
          {
            id: 'school-courses' as const,
            label: 'Our Courses',
            icon: BookOpen,
            count: schoolCoursesCount,
          },
          {
            id: 'school-gallery' as const,
            label: 'Image Gallery',
            icon: Images,
            count: schoolGalleryCount,
          },
        ]
      : []),
    ...(!isExplorer
      ? [
          {
            id: 'artists' as const,
            label: 'My Showcase',
            icon: Palette,
            count: myCreationsCount,
          },
        ]
      : []),
    ...((isArtist || isArtSchool) && isOwnProfile
      ? [
          {
            id: 'ao-mart' as const,
            label: 'AO Mart',
            icon: Store,
            count: myMartListingsCount,
          },
        ]
      : []),
    {
      id: 'circles',
      label: 'My Circles',
      icon: Users,
      count: myCirclesCount,
    },
    {
      id: 'social',
      label: 'My Social',
      icon: MessageSquare,
      count: myPostsCount,
    },
    {
      id: 'events',
      label: 'My Events',
      icon: CalendarDays,
      count: myEventsCount,
    },
    ...(isOwnProfile
      ? [
          {
            id: 'tools' as const,
            label: 'My Tools',
            icon: Sparkles,
          },
          {
            id: 'profile' as const,
            label: 'My Credentials',
            icon: ShieldCheck,
          },
          {
            id: 'password-reset' as const,
            label: 'Password Reset',
            icon: KeyRound,
          },
        ]
      : []),
    ...(!isExplorer
      ? [
          {
            id: 'biography' as const,
            label: isArtSchool ? 'About School' : 'Auto Biography',
            icon: FileText,
          },
        ]
      : []),
    ...(isArtProfessionalOrStudent
      ? [
          {
            id: 'awards' as const,
            label: 'My Awards',
            icon: Award,
            count: myAwardsCount,
          },
        ]
      : []),
    ...(isOwnProfile
      ? [
          {
            id: 'following' as const,
            label: 'Following Artists',
            icon: UserCheck,
            count: followingCount,
          },
        ]
      : []),
    ...(isStudent && isOwnProfile
      ? [
          {
            id: 'school-wall' as const,
            label: 'School Wall',
            icon: GraduationCap,
            count: studentSchoolWallCount,
          },
        ]
      : []),
    ...(isStudent && isOwnProfile
      ? [
          {
            id: 'switch-pro' as const,
            label: 'Switch to Professional Artist',
            icon: Sparkles,
            badge: 'Switch',
          },
        ]
      : []),
    ...(isExplorer && isOwnProfile
      ? [
          {
            id: 'switch-explorer-role' as const,
            label: 'Switch to Student / Artist',
            icon: Sparkles,
            badge: 'Switch',
          },
        ]
      : []),
    ...(isOwnProfile
      ? [
          {
            id: 'delete-profile' as const,
            label: 'Delete My Profile',
            icon: Trash2,
          },
        ]
      : []),
  ];

  if (!isOpen) return null;

  const handleNavigate = (view: Parameters<typeof setCurrentView>[0] | null, action?: () => void) => {
    if (action) {
      action();
    } else if (view) {
      setCurrentView(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onClose();
  };

  const openOwnPublicPage = () => {
    handleNavigate(null, () => {
      const targetId =
        publicProfileTargetId ||
        getProfessionalArtistId() ||
        activeProfile?.id ||
        currentUser?.profileId ||
        (isAdmin ? selectedCreatorId || creators[0]?.id || '' : '');
      if (targetId) {
        navigateToPublicProfile(targetId);
      } else {
        showToast('Complete your profile setup to open your public page');
        setActiveModal('onboarding');
      }
    });
  };

  const openMyProfileDetails = () => {
    if (isLoggedOut) {
      showToast('Please log in or sign up to view Creator Studio');
      setActiveModal('login');
      onClose();
      return;
    }
    const targetId =
      publicProfileTargetId ||
      getProfessionalArtistId() ||
      activeProfile?.id ||
      currentUser?.profileId ||
      (isAdmin ? selectedCreatorId || creators[0]?.id || '' : '');
    if (targetId) {
      navigateToProfile(targetId);
    } else {
      showToast('Complete your profile setup to open Creator Studio');
      setActiveModal('onboarding');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onClose();
  };

  const activeItemClass = 'bg-[#EDF5F7] text-[#0B556A] font-bold border border-[#0B556A]/15';
  const inactiveItemClass =
    'text-slate-700 hover:text-[#0B1E38] hover:bg-[#F5F1E9] border border-transparent';

  return (
    <div
      className="fixed inset-0 z-[90] md:hidden bg-[#0B1E38]/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fixed inset-y-0 right-0 w-[88vw] max-w-sm bg-[#FDFCFA] text-slate-900 shadow-2xl flex flex-col h-full max-h-[100dvh] overflow-hidden animate-in slide-in-from-right duration-250 border-l border-stone-200">
        {/* Signature Atelier Top Accent Ribbon (Matches Desktop Navbar) */}
        <div
          className="h-[2.5px] w-full shrink-0 bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
          aria-hidden="true"
        />

        {/* Drawer Header */}
        <div className="shrink-0 px-4 py-3 border-b border-stone-200/90 flex items-center justify-between bg-[#FDFCFA] z-20">
          <button
            type="button"
            onClick={() => handleNavigate('landing')}
            className="flex items-center cursor-pointer focus:outline-none"
            aria-label="Artistocean Home"
          >
            <ArtistOceanLogo isDark={false} size="sm" showText={true} />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-11 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1E38] hover:bg-stone-100 active:scale-95 transition-all cursor-pointer"
            title="Close menu"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-4 flex-1 overflow-y-auto overscroll-contain">
          {/* Account Header: Logged-In User Identity Card vs Logged-Out Auth Card */}
          {!isLoggedOut && navUserProfile ? (
            <div className="rounded-2xl border border-stone-200/95 bg-white shadow-[0_6px_18px_-14px_rgba(11,30,56,0.22)] overflow-hidden">
              <div className="h-[2px] w-full bg-gradient-to-r from-[#B67C16] via-[#F4D378] to-[#0E7490]" />
              <div
                className="w-full p-3.5 flex items-center gap-3 text-left bg-white"
                title={`${navUserDisplayName} · ${navUserDiscipline}`}
              >
                <span className="inline-flex rounded-full p-[1.5px] bg-gradient-to-tr from-[#B67C16] via-[#F4D378] to-[#C68D23] shadow-[0_2px_6px_rgba(182,124,22,0.25)] shrink-0">
                  {navUserThumbSrc && !drawerThumbFailed ? (
                    <img
                      src={resolveSafeImageUrl(navUserThumbSrc)}
                      alt={navUserFirstName}
                      onError={() => setDrawerThumbFailed(true)}
                      className="h-11 w-11 rounded-full object-cover bg-white block"
                    />
                  ) : (
                    <span
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FFFDF7] text-[#8E6214] text-sm font-bold"
                      aria-hidden="true"
                    >
                      {navUserInitial}
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-slate-500 truncate">
                    {navUserUserType}
                    {navUserDiscipline && navUserDiscipline !== navUserUserType
                      ? ` · ${navUserDiscipline}`
                      : ''}
                  </div>
                  <div className="font-bold text-sm text-[#8E6214] truncate leading-tight mt-0.5">
                    Hi, {navUserFirstName}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider ${
                        isPrime
                          ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs'
                          : 'bg-stone-100 text-stone-700 border border-stone-200'
                      }`}
                    >
                      {isPrime ? '★ PRIME' : 'Profile Type - Basic'}
                    </span>
                    {!isPrime && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          const targetId =
                            publicProfileTargetId ||
                            getProfessionalArtistId() ||
                            activeProfile?.id ||
                            currentUser?.profileId;
                          if (targetId) {
                            navigateToProfileTab('prime', targetId);
                            onClose();
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="text-[11px] font-bold text-[#B45309] hover:underline cursor-pointer"
                      >
                        Upgrade
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-3.5 pb-3 pt-2.5 border-t border-stone-200/75 bg-[#FAF8F4]/70 flex items-center gap-2">
                <button
                  type="button"
                  onClick={openOwnPublicPage}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] text-xs font-bold px-3 py-2 rounded-xl text-white onboarding-white-text shadow-2xs transition-all active:scale-95 cursor-pointer"
                  style={{ backgroundColor: activePersona.mainColor, color: '#ffffff' }}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>My Public Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (!isLoggedOut && !isExplorer && navUserProfile) {
                      navigateToProfileTab('ao-mart', navUserProfile.id);
                    } else {
                      openAOMartFromMainMenu();
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] text-xs font-semibold px-2.5 py-2 rounded-xl border border-stone-200/95 bg-white hover:bg-stone-50 text-slate-800 shadow-2xs transition-colors active:scale-95 cursor-pointer"
                  title={!isLoggedOut && !isExplorer ? 'Open My AO Mart Storefront' : 'Open AO Mart Marketplace'}
                >
                  <img
                    src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                    alt="AO Mart"
                    className="h-4 w-auto object-contain block shrink-0"
                  />
                  <span className="truncate font-bold">AO Mart</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-stone-200/95 bg-white p-4 space-y-3 shadow-[0_6px_18px_-14px_rgba(11,30,56,0.2)]">
              <div>
                <h3 className="font-display font-bold text-sm text-[#0B1E38]">
                  Welcome to ArtistOcean
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                  Log in or sign up to access your profile, circles, wall drops, and direct messaging.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('login');
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-slate-800 shadow-[0_1px_2px_rgba(11,30,56,0.04)] cursor-pointer active:scale-95"
                >
                  <LogIn className="h-3.5 w-3.5 text-[#0E7490]" />
                  <span>{t('nav_login')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('onboarding');
                    onClose();
                  }}
                  className="ao-btn-navy inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl text-white onboarding-white-text text-xs font-bold shadow-xs cursor-pointer active:scale-95"
                  style={{ color: '#ffffff' }}
                >
                  <UserCheck className="h-3.5 w-3.5 stroke-[2.25]" />
                  <span>{t('nav_signup')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick Creative Action (Logged-in non-Explorer creators only) */}
          {!isLoggedOut && !isExplorer && (
            <button
              type="button"
              onClick={() => {
                setActiveModal('create-creation');
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl border border-[#DFC686] bg-[#FFFDF7] hover:bg-[#FAF4E3] text-xs font-bold text-[#0B1E38] shadow-[0_1px_2px_rgba(11,30,56,0.04)] active:scale-95 cursor-pointer transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
              <span>+ Add Creation</span>
            </button>
          )}

          {/* Primary Navigation Links — Mirrored Directly from Desktop Navbar */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
              Menu
            </span>

            {isFocusedProgramPage ? (
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleNavigate(null, goBack)}
                  className="w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold text-slate-800 hover:bg-[#FAF8F4] border border-stone-200/95 bg-white transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ArrowLeft className="h-4 w-4 text-slate-600" />
                    <span>Back</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('landing')}
                  className="w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold text-slate-800 hover:bg-[#FAF8F4] border border-transparent transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={ARTIST_OCEAN_LOGO_ICON_PATH}
                      alt=""
                      aria-hidden="true"
                      className="h-4 w-4 object-contain shrink-0"
                    />
                    <span>AO Home</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                {/* Slot 1: Home (Logged-out only; logged-in users open their public page via the top identity card) */}
                {isLoggedOut && (
                  <button
                    type="button"
                    onClick={() => handleNavigate('landing')}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      currentView === 'landing' ? activeItemClass : inactiveItemClass
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Home className="h-4 w-4 shrink-0" />
                      <span>{t('nav_home')}</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                  </button>
                )}

                {/* Slot 2: AO Wall */}
                <button
                  type="button"
                  onClick={() => handleNavigate('home')}
                  className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                    currentView === 'home' ? activeItemClass : inactiveItemClass
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <LayoutGrid className="h-4 w-4 shrink-0" />
                    <span>{t('nav_wall')}</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                {/* Slot 3: Academia / Art School (Logged-out & Art School accounts only, matching Desktop) */}
                {showAcademia && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isLoggedOut && isArtSchool) {
                        openOwnPublicPage();
                        return;
                      }
                      handleNavigate('academia');
                    }}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      (!isLoggedOut && isArtSchool
                        ? isViewingArtSchoolPublicProfile
                        : currentView === 'academia')
                        ? activeItemClass
                        : inactiveItemClass
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <School className="h-4 w-4 shrink-0" />
                      <span>{t('nav_academia')}</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                  </button>
                )}

                {/* Slot 4: Profile (Simple link when Logged-out; Expandable user-type tabs when Logged-in) */}
                {isLoggedOut ? (
                  <button
                    type="button"
                    onClick={openMyProfileDetails}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${inactiveItemClass}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <User className="h-4 w-4 shrink-0" />
                      <span>{t('nav_profile')}</span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">Log in</span>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-stone-200/95 bg-white overflow-hidden shadow-[0_1px_2px_rgba(11,30,56,0.03)]">
                    <div
                      className={`w-full flex items-center justify-between px-2.5 py-2 transition-colors ${
                        isViewingMyProfileStudio ? 'bg-[#EDF5F7] text-[#0B556A]' : 'hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div
                        onClick={() => setIsProfileTabsExpanded((prev) => !prev)}
                        className="flex items-center gap-2.5 flex-1 min-h-[36px] text-left cursor-pointer min-w-0 select-none"
                      >
                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-white onboarding-white-text shadow-2xs shrink-0"
                          style={{ backgroundColor: activePersona.mainColor, color: '#ffffff' }}
                        >
                          <User className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <span className="font-bold text-[13px] text-[#0B1E38] block leading-tight truncate">
                            {t('nav_profile')}
                          </span>
                          <span className="text-[11px] text-slate-500 font-normal block truncate">
                            {isArtSchool
                              ? 'Art School Studio'
                              : isExplorer
                              ? 'Art Explorer Hub'
                              : isStudent
                              ? 'Art Student Studio'
                              : 'Artist Studio'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsProfileTabsExpanded((prev) => !prev);
                        }}
                        className="h-9 w-9 inline-flex items-center justify-center rounded-lg hover:bg-stone-200/60 text-slate-500 hover:text-[#0B1E38] transition-colors cursor-pointer shrink-0 ml-1"
                        aria-label={
                          isProfileTabsExpanded ? 'Collapse profile tabs' : 'Expand profile tabs'
                        }
                        aria-expanded={isProfileTabsExpanded}
                      >
                        {isProfileTabsExpanded ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {isProfileTabsExpanded && (
                      <div className="px-2 pb-2 pt-1.5 border-t border-stone-200/80 space-y-0.5 bg-[#FDFCFA]">
                        {profileTabs.map((tab) => {
                          const Icon = tab.icon;
                          const isTabActive =
                            isViewingMyProfileStudio &&
                            tab.id !== 'switch-pro' &&
                            tab.id !== 'switch-explorer-role' &&
                            activeProfileTab === tab.id;
                          const isDeleteTab = tab.id === 'delete-profile';

                          const handleTabClick = () => {
                            const targetId =
                              publicProfileTargetId ||
                              getProfessionalArtistId() ||
                              activeProfile?.id ||
                              currentUser?.profileId;
                            if (!targetId) {
                              showToast('Complete your profile setup to open Creator Studio');
                              setActiveModal('onboarding');
                              onClose();
                              return;
                            }
                            if (tab.id === 'switch-pro') {
                              navigateToProfileTab('details', targetId);
                              onClose();
                              window.setTimeout(() => {
                                window.dispatchEvent(new CustomEvent('artistocean:open-switch-pro'));
                              }, 80);
                              return;
                            }
                            if (tab.id === 'switch-explorer-role') {
                              navigateToProfileTab('details', targetId);
                              onClose();
                              window.setTimeout(() => {
                                window.dispatchEvent(
                                  new CustomEvent('artistocean:open-switch-explorer-role')
                                );
                              }, 80);
                              return;
                            }
                            navigateToProfileTab(tab.id, targetId);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            onClose();
                          };

                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={handleTabClick}
                              className={`w-full flex items-center justify-between min-h-[38px] px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                                isDeleteTab
                                  ? 'bg-red-600 hover:bg-red-700 text-white onboarding-white-text font-bold mt-1.5'
                                  : isTabActive
                                  ? 'bg-[#EDF5F7] text-[#0B556A] font-bold'
                                  : 'text-slate-700 hover:text-[#0B1E38] hover:bg-[#F5F1E9]'
                              }`}
                              style={isDeleteTab ? { color: '#ffffff' } : undefined}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {tab.id === 'ao-mart' ? (
                                  <img
                                    src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                                    alt="AO Mart"
                                    className="h-4.5 w-auto object-contain block"
                                  />
                                ) : (
                                  <>
                                    <Icon
                                      className={`h-3.5 w-3.5 shrink-0 ${
                                        isDeleteTab ? 'text-white' : ''
                                      }`}
                                      style={
                                        !isDeleteTab && isTabActive
                                          ? { color: activePersona.mainColor }
                                          : undefined
                                      }
                                    />
                                    <span className="truncate">{tab.label}</span>
                                  </>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {tab.count !== undefined && (
                                  <span
                                    className="text-[11px] font-mono font-bold px-1.5 py-0.2 rounded-full tabular-nums"
                                    style={
                                      isTabActive
                                        ? {
                                            backgroundColor: activePersona.badgeBg,
                                            color: activePersona.badgeText,
                                          }
                                        : { backgroundColor: '#f1f5f9', color: '#64748b' }
                                    }
                                  >
                                    {tab.count}
                                  </span>
                                )}
                                {tab.badge && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                                    {tab.badge}
                                  </span>
                                )}
                                <ChevronRight
                                  className={`h-3 w-3 ${
                                    isDeleteTab ? 'text-red-100' : 'text-stone-400'
                                  }`}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Slot 5: Music Band Page (Strictly eligible Music Artists/Bands with a band, matching Desktop) */}
                {!isLoggedOut && canHaveBand && Boolean(createdBandId) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (createdBandId) {
                        navigateToProfile(createdBandId);
                      }
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      isViewingOwnBand ? activeItemClass : inactiveItemClass
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Music className="h-4 w-4 shrink-0 text-[#0E7490]" />
                      <span>Music Band Page</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                  </button>
                )}

                {/* Slot 6: Explore Artists */}
                <button
                  type="button"
                  onClick={() => handleNavigate('discover')}
                  className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                    currentView === 'discover' ? activeItemClass : inactiveItemClass
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Compass className="h-4 w-4 shrink-0" />
                    <span>{t('nav_discover')}</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                </button>

                {/* Slot 7: My Circles (Logged-in non-Band users only, matching Desktop) */}
                {!isLoggedOut && !isBandProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCircleId(null);
                      handleNavigate('circles');
                    }}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      currentView === 'circles' || currentView === 'circle-detail'
                        ? activeItemClass
                        : inactiveItemClass
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="h-4 w-4 shrink-0" />
                      <span>{t('nav_circles')}</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                  </button>
                )}

                {/* Slot 8: Admin Console (Admins only, matching Desktop) */}
                {!isLoggedOut && isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNavigate('admin')}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      currentView === 'admin'
                        ? 'bg-amber-50 text-[#A14B0C] font-bold border border-amber-200'
                        : 'text-[#A14B0C] hover:bg-amber-50 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{t('nav_admin')}</span>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                  </button>
                )}

                {/* Slot 9: Account Alerts (Logged-in mobile shortcut) */}
                {!isLoggedOut && (
                  <button
                    type="button"
                    onClick={() => handleNavigate('alerts')}
                    className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] transition-colors active:scale-[0.99] cursor-pointer ${
                      (currentView as string) === 'alerts'
                        ? 'bg-rose-50 text-rose-900 font-bold border border-rose-200'
                        : inactiveItemClass
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Bell
                        className={`h-4 w-4 shrink-0 ${
                          unreadAlertsCount > 0 ? 'text-rose-600' : ''
                        }`}
                      />
                      <span>Account Alerts</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {unreadAlertsCount > 0 && (
                        <span
                          className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-rose-600 text-white onboarding-white-text tabular-nums"
                          style={{ color: '#ffffff' }}
                        >
                          {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
                        </span>
                      )}
                      <ChevronRight className="h-3.5 w-3.5 opacity-50" />
                    </div>
                  </button>
                )}

                {/* Independent AO Mart Storefront Button (Matches Desktop Navbar) */}
                <div className="pt-2.5 mt-2 border-t border-stone-200/80">
                  <button
                    type="button"
                    onClick={() => {
                      openAOMartFromMainMenu();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between min-h-[46px] px-3.5 py-2.5 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white hover:border-[#D4BE8C] text-[13px] font-semibold transition-all cursor-pointer text-slate-800 shadow-[0_1px_2px_rgba(11,30,56,0.04)] active:scale-[0.99]"
                    aria-label={isLoggedOut ? 'AO Mart Marketplace' : 'My AO Mart Storefront'}
                  >
                    <img
                      src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                      alt="AO Mart"
                      className="h-[19px] w-auto object-contain block"
                    />
                    <div className="flex items-center gap-1.5">
                      {martCartCount > 0 && (
                        <span
                          className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[#0B1E38] px-1.5 text-[10px] font-bold text-[#FFFFFF] onboarding-white-text tabular-nums"
                          style={{ color: '#ffffff' }}
                        >
                          {martCartCount > 99 ? '99+' : martCartCount}
                        </span>
                      )}
                      <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Programs & Ecosystem (part of main scrollable menu — moves naturally as other menus expand/collapse) */}
            <div className="pt-1">
              <div className="rounded-2xl border border-stone-200/95 bg-white overflow-hidden shadow-[0_1px_2px_rgba(11,30,56,0.03)]">
                <div className="w-full flex items-center gap-2.5 px-3 py-2.5 bg-white">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1E38] text-white onboarding-white-text shadow-2xs shrink-0">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="font-bold text-[13px] text-[#0B1E38] block leading-tight truncate">
                      Programs &amp; Ecosystem
                    </span>
                    <span className="text-[11px] text-slate-500 font-normal block truncate">
                      Awards, Jobs, News &amp; Notifications
                    </span>
                  </div>
                </div>

                <div className="p-2 border-t border-stone-200/80 bg-[#F3EFE7]">
                    <div className="grid grid-cols-2 gap-1.5">
                      {/* Tile 1: AO Awards */}
                      <button
                        type="button"
                        onClick={() => handleNavigate('awards')}
                        className={`group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-105 cursor-pointer shadow-xs onboarding-white-text ${
                          currentView === 'awards' ? 'ring-2 ring-[#0B1E38] ring-offset-1 ring-offset-[#F3EFE7]' : ''
                        }`}
                        style={{ backgroundColor: '#B45309', color: '#ffffff' }}
                      >
                        <Award
                          className="absolute -right-2 -top-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full">
                          <Award className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {currentView === 'awards' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            AO Awards
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Honors &amp; Seals
                          </span>
                        </div>
                      </button>

                      {/* Tile 2: Artist Jobs */}
                      <button
                        type="button"
                        onClick={() => handleNavigate('opportunities')}
                        className={`group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-105 cursor-pointer shadow-xs onboarding-white-text ${
                          currentView === 'opportunities' ? 'ring-2 ring-[#0B1E38] ring-offset-1 ring-offset-[#F3EFE7]' : ''
                        }`}
                        style={{ backgroundColor: '#0B556A', color: '#ffffff' }}
                      >
                        <Briefcase
                          className="absolute -right-2 -top-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full">
                          <Briefcase className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {currentView === 'opportunities' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Artist Jobs
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Open Calls
                          </span>
                        </div>
                      </button>

                      {/* Tile 3: News Rooms */}
                      <button
                        type="button"
                        onClick={() => {
                          openNewsRoom();
                          onClose();
                        }}
                        className={`group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-105 cursor-pointer shadow-xs onboarding-white-text ${
                          currentView === 'newsroom' ? 'ring-2 ring-[#0B1E38] ring-offset-1 ring-offset-[#F3EFE7]' : ''
                        }`}
                        style={{ backgroundColor: '#BE123C', color: '#ffffff' }}
                      >
                        <Newspaper
                          className="absolute -right-2 -top-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full">
                          <Newspaper className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {currentView === 'newsroom' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            News Rooms
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Dispatches
                          </span>
                        </div>
                      </button>

                      {/* Tile 4: Notifications (Live Tile with bold counter) */}
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          window.setTimeout(() => {
                            window.dispatchEvent(
                              new CustomEvent('artistocean:open-push-notifications')
                            );
                          }, 60);
                        }}
                        className="group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-105 cursor-pointer shadow-xs onboarding-white-text"
                        style={{ backgroundColor: '#0E7490', color: '#ffffff' }}
                      >
                        <Megaphone
                          className="absolute -right-2 -bottom-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full gap-1">
                          <Megaphone className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {totalNotificationsCount > 0 && (
                            <span
                              className="font-mono text-xl font-black leading-none tracking-tight tabular-nums onboarding-white-text"
                              style={{ color: '#ffffff' }}
                            >
                              {totalNotificationsCount > 99 ? '99+' : totalNotificationsCount}
                            </span>
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Notifications
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Live Updates
                          </span>
                        </div>
                      </button>

                      {/* Tile 5: Why Artist Ocean? */}
                      <button
                        type="button"
                        onClick={() => handleNavigate('why-ao')}
                        className={`group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-110 cursor-pointer shadow-xs onboarding-white-text ${
                          currentView === 'why-ao' ? 'ring-2 ring-[#B45309] ring-offset-1 ring-offset-[#F3EFE7]' : ''
                        }`}
                        style={{ backgroundColor: '#0B1E38', color: '#ffffff' }}
                      >
                        <Info
                          className="absolute -right-2 -top-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full">
                          <Info className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {currentView === 'why-ao' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Why Artist Ocean?
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Platform Guide
                          </span>
                        </div>
                      </button>

                      {/* Tile 6: Artopedia */}
                      <button
                        type="button"
                        onClick={() => handleNavigate('art-encyclopedia')}
                        className={`group relative min-h-[86px] p-2.5 rounded-lg flex flex-col justify-between text-left overflow-hidden transition-all active:scale-[0.97] hover:brightness-105 cursor-pointer shadow-xs onboarding-white-text ${
                          currentView === 'art-encyclopedia' ? 'ring-2 ring-[#0B1E38] ring-offset-1 ring-offset-[#F3EFE7]' : ''
                        }`}
                        style={{ backgroundColor: '#0F766E', color: '#ffffff' }}
                      >
                        <BookOpen
                          className="absolute -right-2 -top-2 h-14 w-14 opacity-15 pointer-events-none"
                          aria-hidden="true"
                          style={{ color: '#ffffff' }}
                        />
                        <div className="relative z-10 flex items-start justify-between w-full">
                          <BookOpen className="h-5 w-5 shrink-0" style={{ color: '#ffffff' }} />
                          {currentView === 'art-encyclopedia' && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
                          )}
                        </div>
                        <div className="relative z-10 min-w-0">
                          <span
                            className="block text-[12px] font-bold leading-tight tracking-tight truncate onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Artopedia
                          </span>
                          <span
                            className="block text-[10px] opacity-85 truncate mt-0.5 onboarding-white-text"
                            style={{ color: '#ffffff' }}
                          >
                            Art Encyclopedia
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
              </div>
            </div>

            {/* Mobile AO Customer Support Button (placed directly before Logout) */}
            <div className={isLoggedOut ? 'pt-2 pb-1' : 'pt-2'}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveModal('customer-support');
                }}
                className="w-full flex items-center justify-between gap-2 min-h-[46px] px-4 py-3 rounded-xl border border-[#0E7490]/30 bg-[#0E7490]/10 hover:bg-[#0E7490]/15 text-[#0B1E38] text-xs font-bold transition-all active:scale-[0.99] cursor-pointer shadow-xs"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Headphones className="h-4 w-4 text-[#0E7490] shrink-0" />
                  <span className="truncate">AO Customer Support</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#0E7490] shrink-0" />
              </button>
            </div>

            {/* Logged-in Mobile Bottom Logout Button */}
            {!isLoggedOut && (
              <div className="pt-2 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    switchUserPersona('guest');
                    setCurrentView('landing');
                    onClose();
                    showToast('Logged out to guest view');
                  }}
                  className="w-full flex items-center justify-center gap-2 min-h-[46px] px-4 py-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all active:scale-[0.99] cursor-pointer shadow-xs"
                >
                  <LogOut className="h-4 w-4 text-rose-600" />
                  <span>{t('nav_logout')}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
