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
  Sparkles,
} from 'lucide-react';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { NotificationTickerBar } from './NotificationTickerBar';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';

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
  const isBandProfile =
    activeProfile?.profileType === 'Music Band / Ensemble' || Boolean(activeProfile?.bandDetails);

  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const createdBandId = currentCreator?.createdBandId || activeProfile?.createdBandId || getMusicBandId();
  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
    isArtSchoolProfile(currentCreator) ||
    isArtSchoolProfile(activeProfile)
  );
  const rawDisplayName = (
    activeProfile?.name ||
    activeProfile?.artistName ||
    currentUser?.name ||
    'Artist'
  ).trim();
  const userFirstName = isAdmin
    ? 'Admin'
    : rawDisplayName.split(/\s+/)[0] || rawDisplayName;
  const publicProfileTargetId =
    activeProfile?.id || currentCreator?.id || getProfessionalArtistId();
  const isViewingArtSchoolPublicProfile = Boolean(
    !isLoggedOut &&
    isArtSchool &&
    currentView === 'profile' &&
    activeProfileTab === 'public-profile' &&
    (!selectedCreatorId || selectedCreatorId === publicProfileTargetId)
  );
  // Main Menu item "Academia" / "Art School" appears only to users who sign up as "Art School" or login as "Art School",
  // and also appears to Logged out state users. For all other logged-in users, it does not appear.
  const showAcademia = isLoggedOut || isArtSchool;
  const navActiveColor = '#0B556A';
  const isFocusedProgramPage = currentView === 'awards' || currentView === 'opportunities';

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);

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

            {showAcademia && (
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
                title={
                  !isLoggedOut && isArtSchool
                    ? `View ${activeProfile?.artistName || activeProfile?.name || 'Art School'} Public Profile`
                    : 'ArtistOcean Art Schools · Educational Institutions & Art Academies'
                }
              >
                <School className="h-4 w-4" />
                <span>{!isLoggedOut && isArtSchool ? 'Art School' : t('nav_academia')}</span>
              </button>
            )}

            {/* Profile link */}
            <button
              onClick={() => {
                if (isLoggedOut) {
                  showToast('Please log in or sign up to view your profile');
                  setActiveModal('login');
                  return;
                }
                const targetId = getProfessionalArtistId();
                if (targetId) {
                  navigateToProfile(targetId);
                  setActiveProfileTab('details');
                } else {
                  setCurrentView('profile');
                }
              }}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                isLoggedOut
                  ? 'text-slate-500 hover:text-[#0B1E38]'
                  : currentView === 'profile' && !isAdmin && !isViewingArtSchoolPublicProfile
                  ? 'font-bold text-[#0B556A]'
                  : 'text-slate-600 hover:text-[#0B1E38]'
              }`}
              style={currentView === 'profile' && !isLoggedOut && !isAdmin && !isViewingArtSchoolPublicProfile ? { color: navActiveColor, fontWeight: 700 } : undefined}
              title={
                isLoggedOut
                  ? 'Please log in or sign up to view profile'
                  : 'View My Profile'
              }
            >
              <User className="h-4 w-4" />
              <span>{t('nav_profile')}</span>
            </button>

            {/* Music Band Page Main Menu Item (when band is created or user has a band) */}
            {!isLoggedOut && Boolean(createdBandId) && (
              <button
                onClick={() => {
                  const bandId = getMusicBandId() || createdBandId;
                  if (bandId) {
                    navigateToProfile(bandId);
                  }
                }}
                className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  currentView === 'profile' && selectedCreatorId === (getMusicBandId() || createdBandId)
                    ? 'font-bold text-[#0B556A]'
                    : 'text-slate-600 hover:text-[#0B1E38]'
                }`}
                style={currentView === 'profile' && selectedCreatorId === (getMusicBandId() || createdBandId) ? { color: navActiveColor, fontWeight: 700 } : undefined}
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
                      setIsAdmin(true);
                      setCurrentView('admin');
                    }}
                    className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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

            {/* Independent AO Mart Storefront Item (Matches Compact Public Profile & AO Mart Menu Button Style) */}
            <span className="h-4 w-px shrink-0 bg-stone-200/95" aria-hidden="true" />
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
          </nav>
          )}
        </div>

        {/* Zone 3: Actions & User Persona Switcher */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Logged Out State Actions vs Logged In State Actions (Desktop md+ only; mobile uses sandwich menu) */}
          {isLoggedOut ? (
            /* Logged Out State: Desktop Demo Profiles, Login and Sign Up (hidden on mobile — accessible inside sandwich menu) */
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('demo-profiles')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-amber-300/90 bg-amber-50/90 hover:bg-amber-100 hover:border-amber-400 text-amber-950 shadow-[0_1px_2px_rgba(11,30,56,0.04)] px-3 py-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                title="Open Demo & Registered Profiles Switcher"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#A14B0C]" />
                <span className="hidden xl:inline">Demo Profiles</span>
                <span className="xl:hidden">Demo</span>
              </button>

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
            /* Logged In State: Demo Profiles, User First Name (Public Profile link), and Logout at right extreme end */
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('demo-profiles')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-amber-300/90 bg-amber-50/90 hover:bg-amber-100 hover:border-amber-400 text-amber-950 shadow-[0_1px_2px_rgba(11,30,56,0.04)] px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
                title="Open Demo & Registered Profiles Switcher"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#A14B0C]" />
                <span className="hidden xl:inline">Demo Profiles</span>
                <span className="xl:hidden">Demo</span>
              </button>

              {/* User First Name — Direct Link to Public Profile (Hidden for Art School since Art School menu links directly to Public Profile) */}
              {!isArtSchool && (
                <a
                  href="#public-profile"
                  onClick={(e) => {
                    e.preventDefault();
                    if (isAdmin && !publicProfileTargetId) {
                      setCurrentView('admin');
                      return;
                    }
                    if (publicProfileTargetId) {
                      navigateToPublicProfile(publicProfileTargetId);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] hover:border-[#0E7490]/40 hover:text-[#0B556A] p-1 pr-3 text-xs font-semibold text-slate-800 transition-colors shadow-[0_1px_2px_rgba(11,30,56,0.04)] cursor-pointer whitespace-nowrap"
                  title={isAdmin && !publicProfileTargetId ? 'Open Admin Console' : `View ${userFirstName}'s Public Profile`}
                >
                  {activeProfile ? (
                    <img
                      src={resolveSafeImageUrl(activeProfile.avatar)}
                      alt={userFirstName}
                      className="h-6 w-6 rounded-lg object-cover border border-stone-300 shadow-2xs shrink-0"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-stone-100 border border-stone-200 shrink-0">
                      <User className="h-3.5 w-3.5 text-slate-600" />
                    </span>
                  )}
                  <span className="max-w-[110px] truncate text-left font-semibold">
                    {userFirstName}
                  </span>
                </a>
              )}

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

          {/* Mobile Quick Auth / Public Profile Shortcut */}
          {!isFocusedProgramPage && (
            isLoggedOut ? (
              <button
                type="button"
                onClick={() => setActiveModal('login')}
                className="md:hidden inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] text-slate-800 px-3 py-1.5 text-xs font-bold shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0 whitespace-nowrap"
                aria-label="Sign in to Artistocean"
              >
                <LogIn className="h-3.5 w-3.5 text-[#0E7490]" />
                <span>{t('nav_login')}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (isAdmin && !publicProfileTargetId) {
                    setCurrentView('admin');
                    return;
                  }
                  if (publicProfileTargetId) {
                    navigateToPublicProfile(publicProfileTargetId);
                  }
                }}
                className="md:hidden inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-stone-200/95 bg-white hover:bg-[#FAF8F4] p-1 pr-2.5 text-xs font-semibold text-slate-800 shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0 max-w-[132px]"
                title={isAdmin && !publicProfileTargetId ? 'Open Admin Console' : `View ${userFirstName}'s Public Profile`}
                aria-label={isAdmin && !publicProfileTargetId ? 'Open Admin Console' : `View ${userFirstName}'s Public Profile`}
              >
                {activeProfile ? (
                  <img
                    src={resolveSafeImageUrl(activeProfile.avatar)}
                    alt={userFirstName}
                    className="h-7 w-7 rounded-lg object-cover border border-stone-300 shrink-0"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-100 border border-stone-200 shrink-0">
                    <User className="h-3.5 w-3.5 text-slate-600" />
                  </span>
                )}
                <span className="truncate font-bold text-[#0B1E38]">{userFirstName}</span>
              </button>
            )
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

