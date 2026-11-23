import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  Users,
  Home,
  LayoutGrid,
  User,
  ShieldAlert,
  ChevronDown,
  PlusCircle,
  CheckCircle2,
  LogOut,
  UserCheck,
  LogIn,
  Trash2,
  Menu,
  School,
  Music,
  ArrowLeft,
} from 'lucide-react';
import { ArtistOceanLogo, ARTIST_OCEAN_LOGO_ICON_PATH } from './ArtistOceanLogo';
import { NotificationTickerBar } from './NotificationTickerBar';
import { getUserPersona } from '../utils/userPersona';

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
    showToast,
    t,
    selectedCreatorId,
    setSelectedCircleId,
    deleteAllUserData,
    creators,
    loginAsCreator,
    setActiveProfileTab,
    getProfessionalArtistId,
    getMusicBandId,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
    martCartCount,
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);

  const isLoggedOut = !currentUser;
  const activePersona = getUserPersona(activeProfile?.userType || (currentUser ? 'Art Explorer' : null));
  const isBandProfile =
    activeProfile?.profileType === 'Music Band / Ensemble' || Boolean(activeProfile?.bandDetails);

  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const createdBandId = currentCreator?.createdBandId || activeProfile?.createdBandId || getMusicBandId();
  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
    currentCreator?.profileType === 'Art School' ||
    activeProfile?.profileType === 'Art School'
  );
  // Main Menu item "Academia" appears only to users who sign up as "Art School" or login as "Art School",
  // and also appears to Logged out state users. For all other logged-in users, it does not appear.
  const showAcademia = isLoggedOut || isArtSchool;
  const isFocusedProgramPage = currentView === 'awards' || currentView === 'opportunities';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md text-slate-800 shadow-2xs transition-colors duration-200">
      {/* Header Above Notification Text Running Menu (Prioritizing Recent Push Notifications) */}
      <NotificationTickerBar />

      <div className="flex h-16 w-full items-center justify-between px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Go back to previous page"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'landing'
                  ? 'font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              style={currentView === 'landing' ? { color: activePersona.mainColor, fontWeight: 700 } : undefined}
              title="Reach Main Screen"
            >
              <Home className="h-4 w-4" />
              {t('nav_home')}
            </button>

            <button
              onClick={() => setCurrentView('home')}
              className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                currentView === 'home'
                  ? 'font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              style={currentView === 'home' ? { color: activePersona.mainColor, fontWeight: 700 } : undefined}
              title="View AO Wall"
            >
              <LayoutGrid className="h-4 w-4" />
              {t('nav_wall')}
            </button>

            {showAcademia && (
              <button
                onClick={() => setCurrentView('academia')}
                className={`transition-colors flex items-center gap-1.5 ${
                  currentView === 'academia'
                    ? 'font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                style={currentView === 'academia' ? { color: '#0284c7', fontWeight: 700 } : undefined}
                title="ArtistOcean Art Schools · Educational Institutions & Art Academies"
              >
                <School className="h-4 w-4" />
                <span>{t('nav_academia')}</span>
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
              className={`transition-colors flex items-center gap-1.5 ${
                isLoggedOut
                  ? 'text-slate-500 hover:text-slate-800 cursor-pointer'
                  : currentView === 'profile' && !isAdmin
                  ? 'font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              style={currentView === 'profile' && !isLoggedOut && !isAdmin ? { color: activePersona.mainColor, fontWeight: 700 } : undefined}
              title={
                isLoggedOut
                  ? 'Please log in or sign up to view profile'
                  : 'View My Profile'
              }
            >
              <User className="h-4 w-4" />
              <span>{t('nav_profile')}</span>
              {isLoggedOut && (
                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                  Login
                </span>
              )}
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
                className={`transition-colors flex items-center gap-1.5 ${
                  currentView === 'profile' && selectedCreatorId === (getMusicBandId() || createdBandId)
                    ? 'font-bold text-cyan-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                style={currentView === 'profile' && selectedCreatorId === (getMusicBandId() || createdBandId) ? { color: '#0e7490', fontWeight: 700 } : undefined}
                title="View Music Band Page"
              >
                <Music className="h-4 w-4 text-cyan-600" />
                <span>Music Band Page</span>
              </button>
            )}

            <button
              onClick={() => setCurrentView('discover')}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'discover'
                  ? 'font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              style={currentView === 'discover' && !isLoggedOut ? { color: activePersona.mainColor, fontWeight: 700 } : undefined}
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
                    className={`transition-colors flex items-center gap-1.5 ${
                      currentView === 'circles' || currentView === 'circle-detail'
                        ? 'font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    style={(currentView === 'circles' || currentView === 'circle-detail') ? { color: activePersona.mainColor, fontWeight: 700 } : undefined}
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
                    className={`transition-colors flex items-center gap-1.5 ${
                      currentView === 'admin'
                        ? 'text-amber-600 font-semibold'
                        : 'text-slate-600 hover:text-amber-700'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" />
                    {t('nav_admin')}
                  </button>
                )}
              </>
            )}

            {/* Independent AO Mart Storefront Item (Last item after My Circles) */}
            <span className="h-5 w-px bg-slate-200/90 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setCurrentView('mart')}
              className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-slate-50/80 hover:bg-white hover:border-slate-300 px-2.5 py-1 shadow-2xs transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
              title="Enter AO Mart Shopping Storefront"
              aria-label="AO Mart"
            >
              <img
                src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                alt="AO Mart"
                className="h-5 sm:h-6 w-auto object-contain block transition-opacity group-hover:opacity-90"
              />
              {martCartCount > 0 && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded bg-slate-900 px-1 text-[10px] font-bold text-white tabular-nums">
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
            /* Logged Out State: Desktop Login and Sign Up (hidden on mobile — accessible inside sandwich menu) */
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveModal('login')}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-xs px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-slate-600" />
                <span>{t('nav_login')}</span>
              </button>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="btn-white-text shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer hover:brightness-105 whitespace-nowrap"
                style={{
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  boxShadow: '0 1px 3px rgba(2, 132, 199, 0.3)',
                }}
              >
                <UserCheck className="h-3.5 w-3.5 stroke-[2.5]" style={{ color: '#ffffff' }} />
                <span className="font-bold" style={{ color: '#ffffff' }}>{t('nav_signup')}</span>
              </button>
            </div>
          ) : (
            /* Logged In State: Desktop Logout & Persona switcher (hidden on mobile — accessible inside sandwich menu) */
            <div className="hidden md:flex items-center gap-2">
              {/* Logout Button in lighter theme (Desktop) */}
              <button
                onClick={() => {
                  switchUserPersona('guest');
                  setCurrentView('landing');
                  showToast('Logged out to guest view');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 text-slate-800 shadow-xs px-3 py-1.5 text-xs font-semibold transition-all active:scale-95"
                title="Log out to guest view"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-500" />
                <span>{t('nav_logout')}</span>
              </button>

              {/* Persona Switcher on Desktop (Dropdown) */}
              <div className="relative">
                <button
                  onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 p-1.5 pr-2.5 text-xs font-medium text-slate-800 transition-colors shadow-2xs cursor-pointer"
                  title={`Active Persona: ${activePersona.title} (Click to switch)`}
                >
                  {activeProfile ? (
                    <img
                      src={activeProfile.avatar}
                      alt={activeProfile.name}
                      className="h-6 w-6 rounded-md object-cover border-2 shadow-2xs"
                      style={{ borderColor: activePersona.mainColor }}
                    />
                  ) : (
                    <User className="h-4 w-4 text-slate-600" />
                  )}
                  <span className="hidden sm:inline max-w-[95px] truncate text-left font-medium">
                    {isAdmin
                      ? 'Admin Mode'
                      : activeProfile
                      ? activeProfile.artistName
                      : 'Persona'}
                  </span>
                  <span
                    className="h-2 w-2 rounded-full shrink-0 shadow-2xs"
                    style={{ backgroundColor: activePersona.mainColor }}
                  />
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {isPersonaMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-900"
                    onClick={() => setIsPersonaMenuOpen(false)}
                  >
                    <div className="px-2.5 py-2 border-b border-slate-100">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Account &amp; Profile Switcher
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {creators.length > 0
                          ? `Switch among ${creators.length} registered profile${creators.length === 1 ? '' : 's'}`
                          : 'No registered profiles yet'}
                      </p>
                    </div>

                    <div className="py-1">
                      {creators.length > 0 && (
                        <div className="pb-1.5 mb-1.5 border-b border-slate-100">
                          <div className="px-2.5 py-1 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              Registered Profiles ({creators.length})
                            </span>
                          </div>
                          <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
                            {creators.map((profile) => (
                              <button
                                key={profile.id}
                                onClick={() => loginAsCreator(profile.id)}
                                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left cursor-pointer"
                              >
                                <div className="min-w-0 pr-2">
                                  <div className="font-semibold text-slate-900 truncate flex items-center gap-1">
                                    <span className="truncate">{profile.artistName || profile.name}</span>
                                    {activeProfile?.id === profile.id && !isAdmin && (
                                      <CheckCircle2 className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-500 truncate">
                                    {profile.profileType || 'Individual'} · {profile.primaryCategory}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <button
                        onClick={() => setActiveModal('onboarding')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            <PlusCircle className="h-3.5 w-3.5 text-emerald-600" />
                            Create New Artist Profile
                          </div>
                          <div className="text-[11px] text-slate-500">Walk through onboarding</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('admin')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-amber-700 flex items-center gap-1.5">
                            <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                            Platform Admin
                          </div>
                          <div className="text-[11px] text-slate-500">Verify artists, moderate, view stats</div>
                        </div>
                        {isAdmin && <CheckCircle2 className="h-4 w-4 text-[#e98d44]" />}
                      </button>

                      <button
                        onClick={() => switchUserPersona('guest')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-medium text-slate-700 flex items-center gap-1.5">
                            <LogOut className="h-3.5 w-3.5 text-slate-500" />
                            Browse as Logged-Out Guest
                          </div>
                          <div className="text-[11px] text-slate-400">View public landing & profiles</div>
                        </div>
                      </button>

                      <div className="pt-1 mt-1 border-t border-slate-100">
                        <button
                          onClick={() => {
                            deleteAllUserData();
                            setIsPersonaMenuOpen(false);
                            showToast('All user data deleted. Clean baseline ready.');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-rose-700 hover:bg-rose-50 transition-colors text-left cursor-pointer"
                          title="Delete all user data and clear storage"
                        >
                          <div>
                            <div className="font-semibold text-rose-600 flex items-center gap-1.5">
                              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                              Delete All User Data
                            </div>
                            <div className="text-[11px] text-rose-400">Clear cache, storage & all records</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Mobile Back Button on AO Awards / AO Opportunities */}
          {isFocusedProgramPage && (
            <button
              type="button"
              onClick={goBack}
              className="md:hidden inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-2.5 py-1.5 text-xs font-semibold shadow-2xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="Go back"
              aria-label="Go back"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          )}

          {/* Mobile Hamburger Button in Top Position */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden flex items-center justify-center h-9 w-9 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs transition-transform active:scale-95 cursor-pointer ml-1 shrink-0"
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

