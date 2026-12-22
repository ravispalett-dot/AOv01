import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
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
  PlusCircle,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Trash2,
  Award,
  ExternalLink,
  Palette,
  Crown,
  MessageSquare,
  CalendarDays,
  FileText,
  ShieldCheck,
  School,
  Music,
  Globe,
  Bell,
  Store,
  ArrowLeft,
  Images,
  BookOpen,
} from 'lucide-react';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { getUserPersona } from '../utils/userPersona';
import { ProfileSecondaryTab } from '../context/AppContext';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import {
  canHaveBandProfile,
  isMusicBandProfile,
  resolveOwnPublicProfileId,
} from '../utils/bandEligibility';
import { getSchoolCourses } from '../utils/schoolCourses';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';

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
    setIsAdmin,
    setActiveModal,
    navigateToProfile,
    navigateToPublicProfile,
    showToast,
    setSelectedCircleId,
    deleteAllUserData,
    creators,
    loginAsCreator,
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
    martItems,
    martCartCount,
    openAOMartFromMainMenu,
    openNewsRoom,
  } = useApp();

  const [isProfileTabsExpanded, setIsProfileTabsExpanded] = useState(false);
  const [isRegisteredProfilesExpanded, setIsRegisteredProfilesExpanded] = useState(false);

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
  const profileCreator = activeProfile || creators.find((c) => c.id === currentUser?.profileId) || creators[0];
  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
    isArtSchoolProfile(profileCreator) ||
    isArtSchoolProfile(activeProfile)
  );
  const activePersona = getUserPersona(
    activeProfile?.userType || (currentUser ? 'Art Explorer' : null)
  );
  // Main Menu item "Academia" appears only to users who sign up as "Art School" or login as "Art School",
  // and also appears to Logged out state users. For all other logged-in users, it does not appear.
  const showAcademia = isLoggedOut || isArtSchool;

  const isBandProfile = isMusicBandProfile(profileCreator);
  const canHaveBand = canHaveBandProfile(profileCreator || activeProfile);
  const createdBandId = canHaveBand ? getMusicBandId() : null;
  const myPublicProfileId = resolveOwnPublicProfileId(
    activeProfile,
    currentUser,
    creators,
    getProfessionalArtistId()
  );
  const isExplorer = (profileCreator?.userType) === 'Art Explorer';
  const isStudent = (profileCreator?.userType) === 'Art Student';
  const isArtist =
    (profileCreator?.userType) === 'Professional Artist' ||
    (profileCreator?.userType as string) === 'Art Professional';
  const isArtProfessionalOrStudent = isArtist || isStudent;
  const isPrime = profileCreator?.tier === 'prime';
  const isOwnProfile = !currentUser || activeProfile?.id === profileCreator?.id || currentUser?.profileId === profileCreator?.id;

  const myCreationsCount = creations.filter((c) => c.creatorId === profileCreator?.id).length;
  const myMartListingsCount = martItems.filter((m) => m.sellerProfileId === profileCreator?.id).length;
  const myPostsCount = posts.filter((p) => p.creatorId === profileCreator?.id).length;
  const myCirclesCount = profileCreator ? getRegionalCirclesForCreator(profileCreator).length : 3;
  const followingCount = followedCreatorIds.length;
  const schoolCircleStudentsCount =
    isArtSchool && profileCreator
      ? getSchoolCircleForSchool(profileCreator.id)?.studentProfileIds?.length || 0
      : 0;
  const schoolCoursesCount =
    isArtSchool && profileCreator ? getSchoolCourses(profileCreator).length : 0;
  const studentSchoolCircles =
    isStudent && profileCreator ? getSchoolCirclesForStudent(profileCreator.id) : [];
  const studentSchoolWallCount = isStudent
    ? posts.filter(
        (p) =>
          studentSchoolCircles.some(
            (c) => (c.schoolProfileId || c.creatorId) === p.creatorId || c.id === p.circleId
          )
      ).length
    : 0;

  const profileTabs = [
    {
      id: 'public-profile' as ProfileSecondaryTab,
      label: 'Public Profile',
      icon: Globe,
      count: undefined,
      badge: 'Live Public View',
    },
    {
      id: 'details' as ProfileSecondaryTab,
      label: 'My Details',
      icon: User,
      count: undefined,
      badge: 'Profile Card',
    },
    ...(isStudent && isOwnProfile && !isLoggedOut
      ? [
          {
            id: 'switch-pro' as unknown as ProfileSecondaryTab,
            label: 'Switch to Professional Artist',
            icon: Sparkles,
            count: undefined,
            badge: isPrime ? 'Prime Ready' : 'Prime Req.',
          },
        ]
      : []),
    ...(isArtSchool && isOwnProfile && !isLoggedOut
      ? [
          {
            id: 'hero-banner' as ProfileSecondaryTab,
            label: 'Hero Banner',
            icon: Images,
            count: undefined,
            badge: 'School',
          },
          {
            id: 'school-circle' as ProfileSecondaryTab,
            label: 'School Circle',
            icon: School,
            count: schoolCircleStudentsCount,
            badge: 'Students',
          },
          {
            id: 'school-courses' as ProfileSecondaryTab,
            label: 'Our Courses',
            icon: BookOpen,
            count: schoolCoursesCount,
            badge: 'Courses',
          },
        ]
      : []),
    ...(isStudent && isOwnProfile && !isLoggedOut
      ? [
          {
            id: 'school-wall' as ProfileSecondaryTab,
            label: 'School Wall',
            icon: School,
            count: studentSchoolWallCount,
            badge: 'School Updates',
          },
        ]
      : []),
    ...(!isExplorer
      ? [
          {
            id: 'artists' as ProfileSecondaryTab,
            label: 'My Showcase',
            icon: Palette,
            count: myCreationsCount,
            badge: undefined,
          },
        ]
      : []),
    ...((isArtist || isArtSchool) && isOwnProfile
      ? [
          {
            id: 'ao-mart' as ProfileSecondaryTab,
            label: 'AO Mart',
            icon: Store,
            count: myMartListingsCount,
            badge: isArtSchool ? 'Shop' : 'Sell',
          },
        ]
      : []),
    {
      id: 'circles' as ProfileSecondaryTab,
      label: 'My Circles',
      icon: Users,
      count: myCirclesCount,
      badge: undefined,
    },
    {
      id: 'following' as ProfileSecondaryTab,
      label: 'Following Artists',
      icon: UserCheck,
      count: followingCount,
      badge: undefined,
    },
    ...(isOwnProfile
      ? [
          {
            id: 'prime' as ProfileSecondaryTab,
            label: 'My Prime',
            icon: Crown,
            count: undefined,
            badge: isPrime ? 'Prime Seal' : 'Basic Seal',
          },
        ]
      : []),
    {
      id: 'social' as ProfileSecondaryTab,
      label: 'My Social',
      icon: MessageSquare,
      count: myPostsCount || posts.length,
      badge: undefined,
    },
    {
      id: 'events' as ProfileSecondaryTab,
      label: 'My Events',
      icon: CalendarDays,
      count: events.length,
      badge: undefined,
    },
    {
      id: 'tools' as ProfileSecondaryTab,
      label: 'My Tools',
      icon: Sparkles,
      count: undefined,
      badge: undefined,
    },
    {
      id: 'profile' as ProfileSecondaryTab,
      label: 'My Credentials',
      icon: ShieldCheck,
      count: undefined,
      badge: 'KYC',
    },
    ...(!isExplorer
      ? [
          {
            id: 'biography' as ProfileSecondaryTab,
            label: isArtSchool ? 'About School' : 'Auto Biography',
            icon: FileText,
            count: undefined,
            badge: undefined,
          },
        ]
      : []),
    ...(isArtProfessionalOrStudent
      ? [
          {
            id: 'awards' as ProfileSecondaryTab,
            label: 'My Awards',
            icon: Award,
            count: 3,
            badge: undefined,
          },
        ]
      : []),
    ...(!isLoggedOut
      ? [
          {
            id: 'delete-profile' as ProfileSecondaryTab,
            label: 'Delete My Profile',
            icon: Trash2,
            count: undefined,
            badge: undefined,
          },
        ]
      : []),
  ];

  if (!isOpen) return null;

  const handleNavigate = (view: any, action?: () => void) => {
    if (action) {
      action();
    } else if (view) {
      setCurrentView(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] md:hidden bg-[#0B1E38]/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fixed inset-y-0 right-0 w-[88vw] max-w-sm bg-[#FDFCFA] text-slate-900 shadow-2xl flex flex-col h-full max-h-[100dvh] overflow-hidden animate-in slide-in-from-right duration-250 border-l border-stone-200">
        <div className="ao-card-ribbon shrink-0" />
        {/* Drawer Header (Strictly locked in Top Position, never scrolls out) */}
        <div className="shrink-0 px-4 py-3 sm:p-5 border-b border-stone-200/80 flex items-center justify-between bg-[#FDFCFA] z-20">
          <div className="flex items-center gap-2">
            <ArtistOceanLogo isDark={false} size="sm" showText={true} />
          </div>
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
        <div className="p-4 sm:p-5 pb-8 safe-area-bottom space-y-4 flex-1 overflow-y-auto overscroll-contain">
          {/* User Profile Card or Guest Prompt */}
          {currentUser && activeProfile ? (
            <div className="ao-main-card-compact">
              <div className="ao-card-ribbon" />
              <div className="p-3.5 sm:p-4 flex items-center gap-3">
                <img
                  src={resolveSafeImageUrl(activeProfile.avatar)}
                  alt={activeProfile.name}
                  className="h-12 w-12 rounded-2xl object-cover border-2 border-stone-200 shadow-xs shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-sm text-[#0B1E38] truncate">
                    {activeProfile.artistName || activeProfile.name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span
                      className="text-[11px] font-bold px-2 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: '#ffffff',
                        color: activePersona.mainColor,
                        borderColor: activePersona.badgeBorder,
                      }}
                    >
                      {activePersona.title}
                    </span>
                    <span className="text-xs text-slate-500 truncate">
                      {activeProfile.locality || 'India'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-3.5 pb-3.5 pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetId = getProfessionalArtistId() || activeProfile.id;
                    navigateToProfileTab('details', targetId);
                    onClose();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[42px] text-xs font-bold px-3 py-2 rounded-xl text-white shadow-2xs transition-all active:scale-95 cursor-pointer"
                  style={{ backgroundColor: activePersona.mainColor }}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>My Details</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    switchUserPersona('guest');
                    setCurrentView('landing');
                    onClose();
                    showToast('Logged out to guest view');
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-600 transition-colors active:scale-95 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 text-rose-500" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div>
                <h3 className="font-display font-bold text-sm text-slate-900">
                  Welcome to Artistocean
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sign in or create your artist profile to unlock circles, wall drops & direct contact.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('login');
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-800 shadow-xs cursor-pointer active:scale-95"
                >
                  <LogIn className="h-3.5 w-3.5 text-slate-600" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('onboarding');
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-xs cursor-pointer active:scale-95"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>Join Free</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick Creative Action Buttons */}
          {currentUser && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setActiveModal('create-creation');
                  onClose();
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 shadow-xs active:scale-95 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>+ Creation</span>
              </button>
            </div>
          )}

          {/* Primary Navigation Links */}
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 block">
              Navigation
            </span>

            {currentView === 'awards' || currentView === 'opportunities' ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNavigate(null, goBack)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-50 border border-slate-200 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ArrowLeft className="h-4 w-4 text-slate-600" />
                    <span>Back</span>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => handleNavigate('landing')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-800 hover:text-slate-950 hover:bg-slate-50 transition-colors cursor-pointer"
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
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </>
            ) : (
            <>
            {isLoggedOut ? (
              <button
                type="button"
                onClick={() => handleNavigate('landing')}
                className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors active:scale-[0.99] cursor-pointer ${
                  currentView === 'landing'
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Home className="h-4 w-4 text-slate-500" />
                  <span>Home Page</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  handleNavigate(null, () => {
                    if (myPublicProfileId) {
                      navigateToPublicProfile(myPublicProfileId);
                    } else {
                      navigateToProfileTab('public-profile');
                    }
                  });
                }}
                className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors active:scale-[0.99] cursor-pointer ${
                  currentView === 'profile' && activeProfileTab === 'public-profile'
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-[#0E7490]" />
                  <span>My Page</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors active:scale-[0.99] cursor-pointer ${
                currentView === 'home'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <LayoutGrid className="h-4 w-4 text-slate-500" />
                <span>AO Wall (Public &amp; Circles Feed)</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {showAcademia && (
              <button
                type="button"
                onClick={() => {
                  if (!isLoggedOut && isArtSchool) {
                    const targetId = activeProfile?.id || profileCreator?.id || getProfessionalArtistId();
                    handleNavigate(null, () => {
                      if (targetId) {
                        navigateToPublicProfile(targetId);
                      } else {
                        navigateToProfileTab('public-profile');
                      }
                    });
                    return;
                  }
                  handleNavigate('academia');
                }}
                className={`w-full flex items-center justify-between min-h-[44px] px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors active:scale-[0.99] cursor-pointer ${
                  (!isLoggedOut && isArtSchool
                    ? currentView === 'profile' && activeProfileTab === 'public-profile'
                    : currentView === 'academia')
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <School className="h-4 w-4 text-slate-500" />
                  <span>{!isLoggedOut && isArtSchool ? 'Art School' : 'Art Schools'}</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}

            {/* My Profile with Full Suite of Profile Tabs in Main Menu */}
            <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 overflow-hidden shadow-2xs">
              {/* Profile Main Header / Accordion Header */}
              <div
                className={`w-full flex items-center justify-between p-2.5 transition-colors ${
                  currentView === 'profile'
                    ? 'bg-slate-100/90 text-slate-900 font-bold'
                    : 'text-slate-800 hover:bg-slate-100/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isLoggedOut) {
                      setActiveModal('login');
                      onClose();
                      return;
                    }
                    const targetId = getProfessionalArtistId();
                    if (targetId) {
                      navigateToProfileTab('details', targetId);
                    } else {
                      navigateToProfileTab('details');
                    }
                    onClose();
                  }}
                  className="flex items-center gap-2.5 flex-1 text-left cursor-pointer"
                >
                  <div
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-white shadow-2xs shrink-0"
                    style={{ backgroundColor: activePersona.mainColor }}
                  >
                    <User className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-bold text-xs text-slate-900 block leading-tight">
                      My Profile
                    </span>
                    <span className="text-xs text-slate-500 font-normal">
                      {`${isExplorer ? 'Art Explorer Hub' : isStudent ? 'Art Student Studio' : 'Artist Portfolio'} · ${profileTabs.length} Tabs`}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsProfileTabsExpanded(!isProfileTabsExpanded);
                  }}
                  className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer ml-2"
                  title={isProfileTabsExpanded ? "Collapse profile tabs" : "Expand profile tabs"}
                >
                  {isProfileTabsExpanded ? (
                    <ChevronDown className="h-4 w-4 text-slate-600" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  )}
                </button>
              </div>

              {/* Sub-tabs List directly under My Profile in Main Menu */}
              {isProfileTabsExpanded && (
                <div className="px-2 pb-2 pt-1 border-t border-slate-200/60 space-y-0.5 bg-white">
                  <div className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                    <span>Tabs under My Profile</span>
                    <span className="text-xs font-mono font-semibold text-slate-400">1-click direct link</span>
                  </div>
                  {profileTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isTabActive = currentView === 'profile' && activeProfileTab === tab.id;
                    const isDeleteTab = tab.id === 'delete-profile';
                    const handleTabClick = () => {
                      if (
                        isLoggedOut &&
                        (tab.id === 'prime' ||
                          tab.id === 'delete-profile' ||
                          tab.id === 'hero-banner' ||
                          tab.id === 'school-circle' ||
                          tab.id === 'school-courses')
                      ) {
                        setActiveModal('login');
                        onClose();
                        return;
                      }
                      if ((tab.id as string) === 'switch-pro') {
                        const targetId = getProfessionalArtistId();
                        navigateToProfileTab('details', targetId || undefined);
                        onClose();
                        window.setTimeout(() => {
                          window.dispatchEvent(new CustomEvent('artistocean:open-switch-pro'));
                        }, 80);
                        return;
                      }
                      const targetId = getProfessionalArtistId();
                      navigateToProfileTab(tab.id, targetId || undefined);
                      onClose();
                    };
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={handleTabClick}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          isDeleteTab
                            ? isTabActive
                              ? 'bg-red-700 text-white font-bold shadow-xs'
                              : 'bg-red-600 hover:bg-red-700 text-white font-bold mt-1'
                            : isTabActive
                            ? 'bg-slate-100 text-slate-900 font-bold shadow-2xs'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                        }`}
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
                                className={`h-3.5 w-3.5 shrink-0 ${isDeleteTab ? 'text-white' : ''}`}
                                style={!isDeleteTab && isTabActive ? { color: activePersona.mainColor } : undefined}
                              />
                              <span className="truncate">{tab.label}</span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {tab.count !== undefined && (
                            <span
                              className="text-xs font-mono font-bold px-1.5 py-0.2 rounded-full"
                              style={
                                isTabActive
                                  ? { backgroundColor: activePersona.badgeBg, color: activePersona.badgeText }
                                  : { backgroundColor: '#f1f5f9', color: '#64748b' }
                              }
                            >
                              {tab.count}
                            </span>
                          )}
                          {tab.badge && (
                            <span className="text-xs font-mono font-bold px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                              {tab.badge}
                            </span>
                          )}
                          <ChevronRight className={`h-3 w-3 ${isDeleteTab ? 'text-red-100' : 'text-slate-300'}`} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {!isLoggedOut && canHaveBand && Boolean(createdBandId) && (
              <button
                type="button"
                onClick={() => {
                  if (createdBandId) {
                    navigateToProfile(createdBandId);
                  }
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  currentView === 'profile' && isBandProfile
                    ? 'bg-cyan-50 text-cyan-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Music className="h-4 w-4 text-cyan-600" />
                  <span>Music Band Page</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavigate('discover')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                currentView === 'discover'
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-slate-500" />
                <span>Explore Artists Directory</span>
              </div>
              <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {(isLoggedOut || !isBandProfile) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCircleId(null);
                  handleNavigate('circles');
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  currentView === 'circles' || currentView === 'circle-detail'
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="h-4 w-4 text-slate-500" />
                  <span>My Regional Circles</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              </button>
            )}

            {!isLoggedOut && (
              <button
                type="button"
                onClick={() => handleNavigate('alerts')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  currentView === 'alerts'
                    ? 'bg-rose-50 text-rose-900 font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bell className={`h-4 w-4 ${unreadAlertsCount > 0 ? 'text-rose-600' : 'text-slate-500'}`} />
                  <span>Account Alerts</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {unreadAlertsCount > 0 && (
                    <span className="font-mono text-xs font-extrabold px-2 py-0.5 rounded-full bg-rose-600 text-white tabular-nums">
                      {unreadAlertsCount > 99 ? '99+' : unreadAlertsCount}
                    </span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                </div>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsAdmin(true);
                  handleNavigate('admin');
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  currentView === 'admin'
                    ? 'bg-amber-50 text-amber-900 font-bold'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="h-4 w-4 text-amber-600" />
                  <span>Admin Console</span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-amber-500" />
              </button>
            )}

            {/* Independent AO Mart Storefront Item (Matches Compact Platform Button Style) */}
            <div className="pt-2 mt-2 border-t border-stone-200/80">
              <button
                type="button"
                onClick={() => {
                  openAOMartFromMainMenu();
                  onClose();
                }}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white hover:border-[#D4BE8C] text-xs font-semibold transition-all cursor-pointer text-slate-700 hover:text-slate-950 shadow-[0_1px_2px_rgba(11,30,56,0.04)] active:scale-[0.99]"
                aria-label={isLoggedOut ? 'AO Mart Marketplace' : 'My AO Mart Storefront'}
              >
                <div className="flex items-center">
                  <img
                    src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                    alt="AO Mart"
                    className="h-[18px] w-auto object-contain block"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {martCartCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-[#0B1E38] px-1 text-[10px] font-bold text-[#FFFFFF] onboarding-white-text tabular-nums">
                      {martCartCount > 99 ? '99+' : martCartCount}
                    </span>
                  )}
                  <ChevronRight className="h-3.5 w-3.5 text-stone-400" />
                </div>
              </button>
            </div>
            </>
            )}
          </div>

          {/* Account Actions & Registered Profiles */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            {creators.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setIsRegisteredProfilesExpanded(!isRegisteredProfilesExpanded)}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-cyan-600" />
                    <span>Quick Switch Profile ({creators.length})</span>
                  </div>
                  {isRegisteredProfilesExpanded ? (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {isRegisteredProfilesExpanded && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 space-y-1 max-h-52 overflow-y-auto">
                    {creators.map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => {
                          loginAsCreator(profile.id);
                          onClose();
                        }}
                        className="flex w-full items-center justify-between p-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-left text-xs transition-colors"
                      >
                        <div className="min-w-0 pr-1">
                          <p className="font-semibold text-slate-900 truncate text-xs">
                            {profile.artistName || profile.name}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {profile.profileType || 'Individual'} · {profile.primaryCategory}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal('onboarding');
                  onClose();
                }}
                className="flex-1 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold text-center transition-colors cursor-pointer"
              >
                + Create Profile
              </button>
              {creators.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    deleteAllUserData();
                    onClose();
                  }}
                  className="py-2 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
                  title="Delete all created users and clear storage"
                >
                  Reset Data
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Drawer Footer with Bottom Footer Menu Items */}
        <div className="shrink-0 p-3.5 sm:p-4 border-t border-slate-200/90 bg-slate-50/95 space-y-3">
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
              Footer Programs &amp; Ecosystem
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate('awards')}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <span>AO Awards</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('opportunities')}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <span>Artist Jobs</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => {
                  openNewsRoom();
                  onClose();
                }}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <span>News Rooms</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('why-ao')}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <span>Why Artist Ocean?</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('art-encyclopedia')}
                className="col-span-2 flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white border border-slate-200/90 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Artopedia Art Encyclopedia</span>
                </div>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
