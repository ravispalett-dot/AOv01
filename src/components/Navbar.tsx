import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  Users,
  Home,
  LayoutGrid,
  User,
  ShieldAlert,
  LogOut,
  UserCheck,
  LogIn,
  Menu,
  School,
  Music,
  ArrowLeft,
  Smartphone,
  Download,
} from 'lucide-react';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { NotificationTickerBar } from './NotificationTickerBar';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import {
  canHaveBandProfile,
  isMusicBandProfile,
  resolveOwnPublicProfileId,
} from '../utils/bandEligibility';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import { formatCategoryDisplayLabel } from '../utils/categoryLabel';
import { useActiveApkRelease } from '../utils/useActiveApkRelease';

export const Navbar: React.FC = () => {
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
    t,
    selectedCreatorId,
    setSelectedCircleId,
    creators,
    activeProfileTab,
    setActiveProfileTab,
    getProfessionalArtistId,
    getMusicBandId,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    martCartCount,
    openAOMartFromMainMenu,
  } = useApp();

  const isLoggedOut = !currentUser;
  const isBandProfile = isMusicBandProfile(activeProfile);
  const { activeRelease: activeApkRelease } = useActiveApkRelease();

  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const canHaveBand = canHaveBandProfile(currentCreator || activeProfile);
  const createdBandId = canHaveBand ? getMusicBandId() : null;
  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
    isArtSchoolProfile(currentCreator) ||
    isArtSchoolProfile(activeProfile)
  );
  const publicProfileTargetId = resolveOwnPublicProfileId(
    currentCreator || activeProfile,
    currentUser,
    creators
  );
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
    Boolean(publicProfileTargetId) &&
    selectedCreatorId === publicProfileTargetId
  );
  const isViewingArtSchoolPublicProfile = Boolean(
    isViewingMyPublicPage && isArtSchool
  );
  // Main Menu item "Academia" / "Art School" appears only to users who sign up as "Art School" or login as "Art School",
  // and also appears to Logged out state users. For all other logged-in users, it does not appear.
  const showAcademia = isLoggedOut || isArtSchool;
  const navActiveColor = '#0B556A';
  const isFocusedProgramPage = currentView === 'awards' || currentView === 'opportunities' || currentView === 'alerts';

  const navUserProfile = currentCreator || activeProfile;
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
  const navUserUserType = navUserProfile?.userType || (currentUser?.isAdmin ? 'Admin' : 'Member');
  const navUserFirstName = navUserResolvedName
    ? navUserResolvedName.split(/\s+/).filter(Boolean)[0] || navUserResolvedName
    : 'My Page';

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
  const [navThumbFailed, setNavThumbFailed] = useState(false);

  useEffect(() => {
    setNavThumbFailed(false);
  }, [navUserThumbSrc]);

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);
  const headerRef = useRef<HTMLElement | null>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const measure = () => {
      const nextHeight = Math.round(el.getBoundingClientRect().height);
      setHeaderHeight((prev) => (prev === nextHeight ? prev : nextHeight));
    };

    measure();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      document.documentElement.style.setProperty('--ao-navbar-height', '0px');
      document.documentElement.style.setProperty('--ao-navbar-visible-height', '0px');
    };
  }, []);

  useEffect(() => {
    const heightPx = `${headerHeight}px`;
    document.documentElement.style.setProperty('--ao-navbar-height', heightPx);
    document.documentElement.style.setProperty(
      '--ao-navbar-visible-height',
      isVisible ? heightPx : '0px'
    );
  }, [headerHeight, isVisible]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);
      const delta = currentScrollY - lastScrollYRef.current;

      if (currentScrollY < 32) {
        setIsVisible(true);
      } else if (delta > 8 && currentScrollY > 72) {
        setIsVisible(false);
      } else if (delta < -6) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 left-0 right-0 z-50 w-full bg-[#FDFCFA]/95 backdrop-blur-md text-slate-800 border-b border-stone-200/90 shadow-[0_6px_24px_-16px_rgba(11,30,56,0.16)] transition-transform duration-300 will-change-transform ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      {/* Signature Atelier Top Accent Ribbon */}
      <div
        className="h-[2.5px] w-full bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
        aria-hidden="true"
      />
      {/* Header Above Notification Text Running Menu (Prioritizing Recent Push Notifications) */}
      <NotificationTickerBar />

      <div className="flex h-14 md:h-16 w-full items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Zone 1: Artist Ocean Brand Logo to reach main screen */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setCurrentView('landing')}
            className="group flex items-center text-left focus:outline-none transition-transform hover:scale-[1.01] active:scale-[0.99] font-bold cursor-pointer"
            title="Artistocean Home"
            aria-label="Artistocean Home"
          >
            <div className="sm:hidden">
              <ArtistOceanLogo
                isDark={false}
                size="sm"
                showText={true}
              />
            </div>
            <div className="hidden sm:block">
              <ArtistOceanLogo
                isDark={false}
                size="md"
                showText={true}
              />
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links (Desktop only, hidden on mobile) */}
        <div className="hidden md:flex items-center gap-4 sm:gap-6 flex-1 justify-center max-w-4xl mx-2 sm:mx-6">
          {isFocusedProgramPage ? (
            <nav className="hidden md:flex items-center gap-3 lg:gap-4 text-sm font-medium shrink-0">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] text-slate-800 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_1px_2px_rgba(11,30,56,0.04)]"
                title="Go back to previous page"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-semibold text-slate-700 hover:text-[#0B556A] hover:bg-[#F7F4EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Return to Artist Ocean Home"
              >
                <img
                  src={ARTIST_OCEAN_LOGO_ICON_PATH}
                  alt=""
                  aria-hidden="true"
                  className="h-4 w-4 object-contain shrink-0"
                />
                <span>AO Home</span>
              </button>
            </nav>
          ) : (
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium shrink-0">
            {isLoggedOut ? (
              <button
                onClick={() => setCurrentView('landing')}
                className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  currentView === 'landing'
                    ? 'font-bold text-[#0B556A]'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
                style={currentView === 'landing' ? { color: navActiveColor, fontWeight: 700 } : undefined}
                title="Reach Main Screen"
              >
                <Home className="h-4 w-4" />
                {t('nav_home')}
              </button>
            ) : (
              <button
                onClick={() => {
                  const targetId =
                    publicProfileTargetId ||
                    (navUserProfile && !isMusicBandProfile(navUserProfile) ? navUserProfile.id : '') ||
                    getProfessionalArtistId() ||
                    activeProfile?.id ||
                    currentUser?.profileId ||
                    (isAdmin ? selectedCreatorId || creators[0]?.id || '' : '');
                  if (targetId) {
                    navigateToPublicProfile(targetId);
                  } else {
                    showToast('Complete your profile setup to view your Public Profile');
                    setActiveModal('onboarding');
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group transition-colors flex items-center gap-2 rounded-lg px-1.5 py-0.5 text-left whitespace-nowrap shrink-0 cursor-pointer ${
                  isViewingMyPublicPage
                    ? 'bg-[#FDF8EC]'
                    : 'hover:bg-[#FAF8F4]'
                }`}
                title={`View ${navUserDisplayName} · ${navUserDiscipline}`}
              >
                <span className="inline-flex rounded-full p-[1.5px] bg-gradient-to-tr from-[#B67C16] via-[#F4D378] to-[#C68D23] shadow-[0_1px_3px_rgba(182,124,22,0.25)] shrink-0">
                  {navUserThumbSrc && !navThumbFailed ? (
                    <img
                      src={resolveSafeImageUrl(navUserThumbSrc)}
                      alt={navUserFirstName}
                      onError={() => setNavThumbFailed(true)}
                      className="h-7 w-7 rounded-full object-cover bg-white block"
                    />
                  ) : (
                    <span
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FFFDF7] text-[#8E6214] text-[11px] font-bold"
                      aria-hidden="true"
                    >
                      {navUserInitial}
                    </span>
                  )}
                </span>
                <span className="flex flex-col items-start leading-none min-w-0">
                  <span className="text-[10px] font-medium text-slate-500 max-w-[110px] truncate">
                    {navUserUserType}
                  </span>
                  <span className="text-[13px] font-bold leading-tight text-[#8E6214] group-hover:text-[#734D0D] max-w-[110px] truncate mt-0.5">
                    Hi, {navUserFirstName}
                  </span>
                </span>
              </button>
            )}

            {/* Independent AO Mart Storefront Item (Matches Compact Public Profile & AO Mart Menu Button Style) */}
            <button
              type="button"
              onClick={openAOMartFromMainMenu}
              className="group inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 hover:border-[#D4BE8C] bg-[#FAF8F4] hover:bg-white px-2.5 py-1 shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              title={isLoggedOut ? 'Explore AO Mart Marketplace' : 'Open My AO Mart Storefront'}
              aria-label={isLoggedOut ? 'AO Mart Marketplace' : 'My AO Mart Storefront'}
            >
              <img
                src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                alt="AO Mart"
                className="h-[18px] w-auto object-contain block transition-opacity group-hover:opacity-90"
              />
              {martCartCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-[#0B1E38] px-1 text-[10px] font-bold text-[#FFFFFF] onboarding-white-text tabular-nums">
                  {martCartCount > 99 ? '99+' : martCartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentView('home')}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'home'
                  ? 'font-bold text-[#0B556A]'
                  : 'text-slate-600 hover:text-[#0B1E38]'
              }`}
              style={currentView === 'home' ? { color: navActiveColor, fontWeight: 700 } : undefined}
              title="View AO Wall"
            >
              <LayoutGrid className="h-4 w-4" />
              {t('nav_wall')}
            </button>

            {/* Profile link / Creator Studio (Button 4) */}
            <button
              onClick={() => {
                if (isLoggedOut) {
                  showToast('Please log in or sign up to view Creator Studio');
                  setActiveModal('login');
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
              }}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isLoggedOut
                  ? 'text-slate-500 hover:text-[#0B1E38]'
                  : currentView === 'profile' && !isAdmin && !isViewingMyPublicPage && !isViewingOwnBand
                  ? 'font-bold text-[#0B556A]'
                  : 'text-slate-600 hover:text-[#0B1E38]'
              }`}
              style={currentView === 'profile' && !isLoggedOut && !isAdmin && !isViewingMyPublicPage && !isViewingOwnBand ? { color: navActiveColor, fontWeight: 700 } : undefined}
              title={
                isLoggedOut
                  ? 'Please log in or sign up to view Creator Studio'
                  : 'Creator Studio'
              }
            >
              <User className="h-4 w-4" style={currentView === 'profile' && !isLoggedOut && !isAdmin && !isViewingMyPublicPage && !isViewingOwnBand ? { color: navActiveColor } : undefined} />
              <span>{t('nav_profile')}</span>
            </button>

             {/* Art Schools (Button 5) - Always visible to all users */}
            <button
              onClick={() => {
                if (!isLoggedOut && isArtSchool) {
                  if (publicProfileTargetId) {
                    navigateToPublicProfile(publicProfileTargetId);
                  } else {
                    setActiveProfileTab('public-profile');
                    setCurrentView('profile');
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  return;
                }
                setCurrentView('academia');
              }}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                (!isLoggedOut && isArtSchool ? isViewingArtSchoolPublicProfile : currentView === 'academia')
                  ? 'font-bold text-[#0B556A]'
                  : 'text-slate-600 hover:text-[#0B1E38]'
              }`}
              style={
                (!isLoggedOut && isArtSchool ? isViewingArtSchoolPublicProfile : currentView === 'academia')
                  ? { color: navActiveColor, fontWeight: 700 }
                  : undefined
              }
              title={t('nav_academia')}
            >
              <School className="h-4 w-4" />
              <span>{t('nav_academia')}</span>
            </button>

            {/* Music Band Page Main Menu Item (strictly ONLY for Individual Music Artists with a Band or Direct Music Band/Ensemble) */}
            {!isLoggedOut && canHaveBand && Boolean(createdBandId) && (
              <button
                onClick={() => {
                  if (createdBandId) {
                    navigateToProfile(createdBandId);
                  }
                }}
                className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  isViewingOwnBand
                    ? 'font-bold text-[#0B556A]'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
                style={isViewingOwnBand ? { color: navActiveColor, fontWeight: 700 } : undefined}
                title="View Music Band Page"
              >
                <Music className="h-4 w-4 text-[#0E7490]" />
                <span>Music Band Page</span>
              </button>
            )}

            <button
              onClick={() => setCurrentView('discover')}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                currentView === 'discover'
                  ? 'font-bold text-[#0B556A]'
                  : 'text-slate-600 hover:text-[#0B1E38]'
              }`}
              style={currentView === 'discover' ? { color: navActiveColor, fontWeight: 700 } : undefined}
              title="Explore Artists"
            >
              <Compass className="h-4 w-4" />
              {t('nav_discover')}
            </button>

            {!isLoggedOut && (
              <>
                {!isBandProfile && (
                  <button
                    onClick={() => {
                      setSelectedCircleId(null);
                      setCurrentView('circles');
                    }}
                    className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      currentView === 'circles' || currentView === 'circle-detail'
                        ? 'font-bold text-[#0B556A]'
                        : 'text-slate-600 hover:text-[#0B1E38]'
                    }`}
                    style={(currentView === 'circles' || currentView === 'circle-detail') ? { color: navActiveColor, fontWeight: 700 } : undefined}
                    title="My Circles"
                  >
                    <Users className="h-4 w-4" />
                    {t('nav_circles')}
                  </button>
                )}

                {isAdmin && (
                  <button
                    onClick={() => {
                      setCurrentView('admin');
                    }}
                    className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      currentView === 'admin'
                        ? 'text-[#A14B0C] font-bold'
                        : 'text-slate-600 hover:text-[#A14B0C]'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" />
                    {t('nav_admin')}
                  </button>
                )}
              </>
            )}
          </nav>
          )}
        </div>

        {/* Zone 3: Actions & User Persona Switcher */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Dynamic Android App Download Icon (only shown when published & downloads enabled) */}
          {activeApkRelease && (
            <a
              href={activeApkRelease.downloadUrl}
              download={activeApkRelease.fileName}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 h-9 md:h-auto rounded-xl border border-emerald-200/95 bg-emerald-50/90 hover:bg-emerald-100 hover:border-emerald-300 text-emerald-900 shadow-[0_1px_2px_rgba(11,30,56,0.04)] px-2.5 md:px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              title={`Download ${activeApkRelease.appName} Android App (v${activeApkRelease.version})`}
              aria-label={`Download ${activeApkRelease.appName} Android App v${activeApkRelease.version}`}
            >
              <Smartphone className="h-4 w-4 text-emerald-700 shrink-0" />
              <Download className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
              <span className="hidden xl:inline font-bold">Android App</span>
            </a>
          )}

          {/* Logged Out State Actions vs Logged In State Actions (Desktop md+ only; mobile uses sandwich menu) */}
          {isLoggedOut ? (
            /* Logged Out State: Desktop Login and Sign Up (hidden on mobile — accessible inside sandwich menu) */
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveModal('login')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] hover:border-stone-300 text-slate-800 shadow-[0_1px_2px_rgba(11,30,56,0.04)] px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-[#0E7490]" />
                <span>{t('nav_login')}</span>
              </button>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="ao-btn-navy shrink-0 inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <UserCheck className="h-3.5 w-3.5 stroke-[2.25]" />
                <span className="font-bold">{t('nav_signup')}</span>
              </button>
            </div>
          ) : (
            /* Logged In State: User First Name (Public Profile link), and Logout at right extreme end */
            <div className="hidden md:flex items-center gap-2 shrink-0">
              {/* Logout Button at the right extreme end */}
              <button
                type="button"
                onClick={() => {
                  switchUserPersona('guest');
                  setCurrentView('landing');
                  showToast('Logged out to guest view');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-slate-800 shadow-[0_1px_2px_rgba(11,30,56,0.04)] px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                title="Log out to guest view"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-600" />
                <span>{t('nav_logout')}</span>
              </button>
            </div>
          )}

          {/* Mobile Back Button on AO Awards / AO Opportunities */}
          {isFocusedProgramPage && (
            <button
              type="button"
              onClick={goBack}
              className="md:hidden inline-flex items-center gap-1 min-h-[40px] rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-slate-800 px-3 py-1.5 text-xs font-semibold shadow-2xs transition-colors active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              title="Go back"
              aria-label="Go back"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}

          {/* Mobile Quick Login Shortcut (Logged-out only; logged-in users navigate via My Page in menu) */}
          {!isFocusedProgramPage && isLoggedOut && (
            <button
              type="button"
              onClick={() => setActiveModal('login')}
              className="md:hidden inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] text-slate-800 px-3 py-1.5 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
              aria-label="Sign in to Artistocean"
            >
              <LogIn className="h-3.5 w-3.5 text-[#0E7490]" />
              <span>{t('nav_login')}</span>
            </button>
          )}

          {/* Mobile Hamburger Button (44x44px Thumb-Friendly Target) */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden flex items-center justify-center h-11 w-11 rounded-xl border border-stone-300/90 bg-white hover:bg-[#FAF8F4] text-[#0B1E38] shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0"
            title="Open Navigation Menu"
            aria-label="Open Navigation Menu"
            aria-expanded={isMobileMenuOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

