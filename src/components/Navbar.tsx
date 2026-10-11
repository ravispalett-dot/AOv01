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
  MessageCircle,
  LogIn,
  Globe,
  Check,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { HeaderSearchBar } from './HeaderSearchBar';
import { SUPPORTED_LANGUAGES } from '../translations/languages';
import { ArtistOceanLogo } from './ArtistOceanLogo';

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
    openChatWithAdmin,
    showToast,
    currentLanguage,
    setLanguage,
    t,
    selectedCreatorId,
    deleteAllUserData,
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const isLoggedOut = !currentUser;

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  // Click outside listener for language menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLanguageMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-md text-slate-800 shadow-2xs transition-colors duration-200">
      <div className="flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
        {/* Zone 1: Artist Ocean Brand Logo to reach main screen */}
        <div className="flex items-center">
          <button
            onClick={() => setCurrentView('landing')}
            className="group flex items-center text-left focus:outline-none transition-transform hover:scale-[1.01] active:scale-[0.99]"
            title="Artistocean Home"
            aria-label="Artistocean Home"
          >
            <ArtistOceanLogo
              isDark={false}
              size="md"
              showText={true}
            />
          </button>
        </div>

        {/* Zone 2: Navigation Links & Search Bar */}
        <div className="flex items-center gap-4 sm:gap-6 flex-1 justify-center max-w-4xl mx-2 sm:mx-6">
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium shrink-0">
            <button
              onClick={() => setCurrentView('landing')}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'landing'
                  ? 'text-cyan-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Reach Main Screen"
            >
              <Home className="h-4 w-4" />
              {t('nav_home')}
            </button>

            <button
              onClick={() => setCurrentView('home')}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'home'
                  ? 'text-cyan-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="View AO Wall"
            >
              <LayoutGrid className="h-4 w-4" />
              {t('nav_wall')}
            </button>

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
                  ? 'text-slate-400 hover:text-cyan-700 cursor-pointer'
                  : currentView === 'profile' && !isAdmin
                  ? 'text-cyan-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title={isLoggedOut ? "Please log in or sign up to view profile" : "View Profile"}
            >
              <User className="h-4 w-4" />
              <span>{t('nav_profile')}</span>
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
                  ? 'text-cyan-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              title="Explore Artists"
            >
              <Compass className="h-4 w-4" />
              {t('nav_discover')}
            </button>

            {!isLoggedOut && (
              <>
                <button
                  onClick={() => setCurrentView('circles')}
                  className={`transition-colors flex items-center gap-1.5 ${
                    currentView === 'circles' || currentView === 'circle-detail'
                      ? 'text-cyan-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  {t('nav_circles')}
                </button>

                <button
                  onClick={() => openChatWithAdmin()}
                  className="transition-colors flex items-center gap-1.5 text-slate-600 hover:text-cyan-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('nav_chat')}
                </button>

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

          {/* Search Bar in Header's Navigation Section */}
          <div className="w-full max-w-[190px] xs:max-w-[240px] sm:max-w-xs md:max-w-sm">
            <HeaderSearchBar />
          </div>
        </div>

        {/* Zone 3: Actions & Language Switcher & User Persona Switcher */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Regional & Global Language Switcher */}
          <div className="relative" ref={langMenuRef}>
            <button
              onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-2xs px-2.5 py-1.5 text-xs font-semibold transition-all"
              title={`Language / ಭಾಷೆ: ${activeLang.nativeName}`}
              aria-label="Change Language"
              aria-expanded={isLanguageMenuOpen}
            >
              <Globe className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
              <span className="text-xs leading-none">{activeLang.flag}</span>
              <span className="hidden sm:inline font-medium text-xs">{activeLang.nativeName}</span>
              <span className="sm:hidden font-mono text-[11px] uppercase font-bold text-cyan-700">
                {activeLang.code}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-slate-400 transition-transform duration-200 ${
                  isLanguageMenuOpen ? 'rotate-180 text-cyan-600' : ''
                }`}
              />
            </button>

            {isLanguageMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-xl shadow-slate-300/60 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                {/* Header */}
                <div className="px-3 py-2 border-b border-slate-100 mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-600" />
                    <div>
                      <h4 className="text-xs font-bold leading-tight text-slate-900">
                        {t('lang_selector_title')}
                      </h4>
                      <p className="text-[10px] text-slate-500">
                        Regional Indian & Global Communities
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 font-bold border border-cyan-200">
                    {SUPPORTED_LANGUAGES.length}
                  </span>
                </div>

                {/* Languages List */}
                <div className="space-y-1 max-h-72 overflow-y-auto pr-0.5">
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isSelected = lang.code === currentLanguage;
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          setLanguage(lang.code);
                          setIsLanguageMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all ${
                          isSelected
                            ? 'bg-cyan-50 border border-cyan-200 text-cyan-950 font-semibold'
                            : 'hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base shrink-0 leading-none">{lang.flag}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold">{lang.nativeName}</span>
                              <span className={`text-[10px] ${isSelected ? 'opacity-90' : 'text-slate-400'}`}>
                                ({lang.name})
                              </span>
                            </div>
                            <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-cyan-700 font-semibold' : 'text-slate-500'}`}>
                              {lang.region}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-neutral-950 shrink-0">
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Logged Out State Actions vs Logged In State Actions */}
          {isLoggedOut ? (
            /* Logged Out State: Clean Login, Join, and Recreate & Test Options */
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => setActiveModal('login')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 shadow-xs px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
              >
                <LogIn className="h-3.5 w-3.5 text-slate-600" />
                <span>{t('nav_login')}</span>
              </button>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3.5 py-1.5 text-xs font-bold text-neutral-950 transition-all shadow-xs active:scale-95 cursor-pointer"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span>{t('nav_signup')}</span>
              </button>

              {/* Quick Recreate & Test Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300 bg-cyan-50/80 hover:bg-cyan-100 text-cyan-900 shadow-2xs px-2.5 py-1.5 text-xs font-bold transition-all cursor-pointer"
                  title="Test Persona Recreation"
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                  <span className="hidden sm:inline">Recreate & Test</span>
                  <ChevronDown className="h-3 w-3 text-cyan-700" />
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
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-cyan-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎨 Ashwini H.S.</span>
                            <span className="text-[10px] bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.5 rounded">Art Explorer</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Patron mode, dual seals, wall, circles</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('pooja')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-indigo-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎓 Pooja Hegde</span>
                            <span className="text-[10px] bg-indigo-100 text-indigo-800 font-bold px-1.5 py-0.5 rounded">Art Student</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Apprentice credentials, project portfolio</div>
                        </div>
                      </button>

                      <button
                        onClick={() => switchUserPersona('ravi')}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs hover:bg-amber-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <div className="font-bold text-slate-900 flex items-center gap-1.5">
                            <span>🎵 Ravi Shankar V.</span>
                            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">Professional Artist</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Composer, verified badge, studio wall</div>
                        </div>
                      </button>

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
            /* Logged In State: Lighter Theme with Post button (for creators), Logout button, Persona switcher */
            <div className="flex items-center gap-1.5 sm:gap-2">
              {currentUser && activeProfile?.userType !== 'Art Explorer' && (
                <button
                  onClick={() => setActiveModal('create-post')}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition-colors"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-cyan-600" />
                  <span>{t('nav_post')}</span>
                </button>
              )}

              {/* Logout Button in lighter theme */}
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

              {/* Persona Switcher in lighter theme */}
              <div className="relative ml-1">
                <button
                  onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 p-1.5 pr-2.5 text-xs font-medium text-slate-800 transition-colors shadow-2xs cursor-pointer"
                  title="Switch persona"
                >
                  {activeProfile ? (
                    <img
                      src={activeProfile.avatar}
                      alt={activeProfile.name}
                      className="h-6 w-6 rounded-md object-cover ring-1 ring-slate-200"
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
                            <span className="text-[10px] text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">● Professional Artist</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Ravispalette · Music Composer · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-ravi' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-amber-600" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('pooja')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Pooja Hegde
                            <span className="text-[10px] text-indigo-700 font-bold bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200">● Art Student</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Fine Arts Apprentice · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-pooja' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-indigo-600" />
                        )}
                      </button>

                      <button
                        onClick={() => switchUserPersona('ashwini')}
                        className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                            Ashwini H.S.
                            <span className="text-[10px] text-cyan-700 font-bold bg-cyan-50 px-1.5 py-0.5 rounded border border-cyan-200">● Art Explorer</span>
                          </div>
                          <div className="text-[11px] text-slate-500">Patron & Art Explorer · Bengaluru</div>
                        </div>
                        {activeProfile?.id === 'creator-ashwini' && !isAdmin && (
                          <CheckCircle2 className="h-4 w-4 text-cyan-600" />
                        )}
                      </button>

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
                        {isAdmin && <CheckCircle2 className="h-4 w-4 text-amber-600" />}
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
        </div>
      </div>

      {/* Mobile nav bar row - lighter theme across all pages and users */}
      <div className="flex md:hidden border-t px-4 py-2 justify-around text-xs border-slate-200 bg-white/95 text-slate-600">
        <button
          onClick={() => setCurrentView('landing')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'landing' ? 'text-cyan-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>{t('nav_home')}</span>
        </button>

        <button
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'home' ? 'text-cyan-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>{t('nav_wall')}</span>
        </button>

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
              navigateToProfile('creator-ashwini');
            }
          }}
          className={`flex flex-col items-center gap-1 py-1 ${
            isLoggedOut
              ? 'text-slate-400'
              : currentView === 'profile'
              ? 'text-cyan-700 font-semibold'
              : 'text-slate-500'
          }`}
          title={isLoggedOut ? "Please log in or sign up to view profile" : "View Profile"}
        >
          <User className="h-4 w-4" />
          <span>{t('nav_profile')}</span>
        </button>

        <button
          onClick={() => setCurrentView('discover')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'discover' ? 'text-cyan-700 font-semibold' : 'text-slate-500'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{t('nav_discover')}</span>
        </button>

        {!isLoggedOut && (
          <>
            <button
              onClick={() => setCurrentView('circles')}
              className={`flex flex-col items-center gap-1 py-1 ${
                currentView === 'circles' || currentView === 'circle-detail'
                  ? 'text-cyan-700 font-semibold'
                  : 'text-slate-500'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>{t('nav_circles')}</span>
            </button>

            <button
              onClick={() => openChatWithAdmin()}
              className="flex flex-col items-center gap-1 py-1 text-slate-500 hover:text-cyan-700"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t('nav_chat')}</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

