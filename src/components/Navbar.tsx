import React, { useState, useRef, useEffect } from 'react';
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
  Check,
  Trash2,
  Sparkles,
  Menu,
  School,
  Music,
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { NotificationTickerBar } from './NotificationTickerBar';
import { getUserPersona } from '../utils/userPersona';

export const Navbar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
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
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);

  const professionalArtistsByDiscipline = React.useMemo(() => {
    const proArtists = creators.filter((c) => c.userType === 'Professional Artist');
    return proArtists;
  }, [creators]);

  const isLoggedOut = !currentUser;
  const activePersona = getUserPersona(activeProfile?.userType || (currentUser ? 'Art Explorer' : null));
  const isBandProfile =
    activeProfile?.profileType === 'Music Band / Ensemble' || Boolean(activeProfile?.bandDetails);

  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const isArtSchool = Boolean(
    currentUser?.profileType === 'Art School' ||
    currentCreator?.profileType === 'Art School' ||
    activeProfile?.profileType === 'Art School'
  );
  // Main Menu item "Academia" appears only to users who sign up as "Art School" or login as "Art School",
  // and also appears to Logged out state users. For all other logged-in users, it does not appear.
  const showAcademia = isLoggedOut || isArtSchool;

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
              className={`transition-colors flex items-center gap-1.5 ${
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
                title="ArtistOcean Academia · Educational Institutions & Art Academies"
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
                if (currentUser?.profileId) {
                  navigateToProfile(currentUser.profileId);
                } else if (activeProfile?.id) {
                  navigateToProfile(activeProfile.id);
                } else if (selectedCreatorId) {
                  navigateToProfile(selectedCreatorId);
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
                  : isBandProfile
                  ? 'View Band Profile & Landing Page'
                  : 'View Profile'
              }
            >
              {isBandProfile ? <Music className="h-4 w-4" /> : <User className="h-4 w-4" />}
              <span>{isBandProfile ? 'Band Profile' : t('nav_profile')}</span>
              {isLoggedOut && (
                <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 border border-slate-200">
                  Login
                </span>
              )}
            </button>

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
          </nav>
        </div>

        {/* Zone 3: Actions & User Persona Switcher */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Logged Out State Actions vs Logged In State Actions */}
          {isLoggedOut ? (
            /* Logged Out State: Clean Login, Join, and Recreate & Test Options */
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setActiveModal('login')}
                className="shrink-0 inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-xs px-2 sm:px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5 text-slate-600" />
                <span>{t('nav_login')}</span>
              </button>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="btn-white-text shrink-0 inline-flex items-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3.5 py-1.5 text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer hover:brightness-105 whitespace-nowrap"
                style={{
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  boxShadow: '0 1px 3px rgba(2, 132, 199, 0.3)',
                }}
              >
                <UserCheck className="h-3.5 w-3.5 stroke-[2.5]" style={{ color: '#ffffff' }} />
                <span className="font-bold" style={{ color: '#ffffff' }}>{t('nav_signup')}</span>
              </button>

              {/* Quick Recreate & Test Dropdown (Hidden on smallest mobile to prevent header overflow) */}
              <div className="relative hidden sm:block">
                <button
                  onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-2xs px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer"
                  title="Test Persona Recreation"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>Recreate & Test</span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {isPersonaMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 text-slate-900"
                    onClick={() => setIsPersonaMenuOpen(false)}
                  >
                    <div className="px-2.5 py-1.5 border-b border-slate-100 mb-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Recreate & Test Personas
                      </p>
                      <p className="text-xs text-slate-600 font-medium">
                        One-click recreate using approved master UX
                      </p>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => switchUserPersona('ashwini')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-[#fff2ee] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎨 Ashwini H.S.</span>
                            <span className="text-[10px] bg-[#fff2ee] text-[#ee653f] border border-[#fbc7b7] font-bold px-1.5 py-0.5 rounded">Art Explorer</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Patron mode, dual seals, wall, circles</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('pooja')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-[#eef6fc] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎓 Pooja Hegde</span>
                            <span className="text-[10px] bg-[#eef6fc] text-[#0171d3] border border-[#b3d8f7] font-bold px-1.5 py-0.5 rounded">Art Student</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Apprentice credentials, project portfolio</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('ravi')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-[#fef7ee] text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎵 Ravi Shankar V.</span>
                            <span className="text-[10px] bg-[#fef7ee] text-[#e98d44] border border-[#f9d2a6] font-bold px-1.5 py-0.5 rounded">Professional Artist</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Composer, verified badge, studio wall</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('band')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-cyan-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎸 Deccan Resonance</span>
                            <span className="text-[10px] bg-cyan-50 text-cyan-800 border border-cyan-200 font-bold px-1.5 py-0.5 rounded">Band Profile</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Band Landing Page, dashboard, lineup & rider</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('art-school')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-sky-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🏫 Chitrakala Parishath Academy</span>
                            <span className="text-[10px] bg-sky-50 text-sky-800 border border-sky-200 font-bold px-1.5 py-0.5 rounded">Art School</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Art School & Academy Profile (Has Academia menu)</div>
                        </div>
                      </button>

                      {/* All 14 Art Disciplines — Professional Artists Quick Switch */}
                      <div className="pt-1.5 mt-1.5 border-t border-slate-100">
                        <div className="px-2.5 py-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#e98d44]">
                            Professional Artists · All 14 Disciplines ({professionalArtistsByDiscipline.length})
                          </span>
                        </div>
                        <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
                          {professionalArtistsByDiscipline.map((artist) => (
                            <button
                              key={artist.id}
                              onClick={() => loginAsCreator(artist.id)}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs hover:bg-[#fef7ee] text-left transition-colors cursor-pointer"
                            >
                              <div className="min-w-0 pr-2">
                                <div className="font-semibold text-slate-900 truncate">
                                  {artist.name}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {artist.locality || artist.state} · {artist.artStyle}
                                </div>
                              </div>
                              <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fef7ee] text-[#e98d44] border border-[#f9d2a6]">
                                {artist.primaryCategory}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => setActiveModal('onboarding')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-emerald-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <PlusCircle className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Create Custom User</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Full 4-step onboarding form</div>
                        </div>
                      </button>

                      <div className="pt-1 mt-1 border-t border-slate-100">
                        <button
                          onClick={() => {
                            deleteAllUserData();
                            setIsPersonaMenuOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-rose-600 hover:bg-rose-50 text-left transition-colors cursor-pointer"
                        >
                          <div>
                            <div className="font-bold flex items-center gap-1.5">
                              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                              <span>Delete All Users</span>
                            </div>
                            <div className="text-[10px] text-rose-400">Clear storage & return to 0 users</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Logged In State: Lighter Theme with Logout button, Persona switcher */
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Logout Button in lighter theme (Desktop/Tablet) */}
              <button
                onClick={() => {
                  switchUserPersona('guest');
                  setCurrentView('landing');
                  showToast('Logged out to guest view');
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 text-slate-800 shadow-xs px-3 py-1.5 text-xs font-semibold transition-all active:scale-95"
                title="Log out to guest view"
              >
                <LogOut className="h-3.5 w-3.5 text-rose-500" />
                <span>{t('nav_logout')}</span>
              </button>

              {/* Persona Switcher on Desktop (Dropdown) */}
              <div className="relative hidden sm:block">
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
                        Interactive Persona Switcher
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Experience Artistocean from any role
                      </p>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => switchUserPersona('ravi')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Ravi Shankar V.
                            <span className="text-[10px] text-[#e98d44] font-bold bg-[#fef7ee] px-1.5 py-0.5 rounded border border-[#f9d2a6]">● Professional Artist</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Ravispalette · Music Composer · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-ravi' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-[#e98d44]" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('pooja')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Pooja Hegde
                            <span className="text-[10px] text-[#0171d3] font-bold bg-[#eef6fc] px-1.5 py-0.5 rounded border border-[#b3d8f7]">● Art Student</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Fine Arts Apprentice · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-pooja' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-[#0171d3]" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('ashwini')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Ashwini H.S.
                            <span className="text-[10px] text-[#ee653f] font-bold bg-[#fff2ee] px-1.5 py-0.5 rounded border border-[#fbc7b7]">● Art Explorer</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Patron & Art Explorer · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-ashwini' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-[#ee653f]" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('band')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-cyan-50/70 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Deccan Resonance
                            <span className="text-[10px] text-cyan-800 font-bold bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200">● Band Profile</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Music Band / Ensemble · Landing Page & Dashboard</div>
                        </div>
                        {activeProfile?.id === 'creator-band-deccan' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-cyan-600" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('art-school')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-sky-50/70 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Chitrakala Parishath Academy
                            <span className="text-[10px] text-sky-800 font-bold bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">● Art School</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Fine Arts Academy & Institution Profile (Sees Academia menu)</div>
                        </div>
                        {activeProfile?.id === 'creator-chitrakala-parishath' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-sky-600" />
                        )}
                      </button>

                      {/* All 14 Art Disciplines — Professional Artists Switcher */}
                      <div className="pt-1.5 mt-1.5 border-t border-slate-100">
                        <div className="px-2.5 py-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#e98d44]">
                            Professional Artists · All 14 Disciplines ({professionalArtistsByDiscipline.length})
                          </span>
                        </div>
                        <div className="max-h-56 overflow-y-auto space-y-0.5 pr-1">
                          {professionalArtistsByDiscipline.map((artist) => (
                            <button
                              key={artist.id}
                              onClick={() => loginAsCreator(artist.id)}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-slate-800 hover:bg-[#fef7ee] transition-colors text-left cursor-pointer"
                            >
                              <div className="min-w-0 pr-2">
                                <div className="font-semibold text-slate-900 truncate flex items-center gap-1">
                                  <span className="truncate">{artist.name}</span>
                                  {activeProfile?.id === artist.id && !isAdmin && (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#e98d44] shrink-0" />
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {artist.locality || artist.state} · {artist.artStyle}
                                </div>
                              </div>
                              <span className="shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fef7ee] text-[#e98d44] border border-[#f9d2a6]">
                                {artist.primaryCategory}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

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

