import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Compass,
  Users,
  Home,
  LayoutGrid,
  User,
  ShieldAlert,
  Sparkles,
  ChevronDown,
  PlusCircle,
  CheckCircle2,
  LogOut,
  UserCheck,
  MessageCircle,
  LogIn,
  Globe,
  Check,
} from 'lucide-react';
import { HeaderSearchBar } from './HeaderSearchBar';
import { SUPPORTED_LANGUAGES } from '../translations/languages';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { MembershipSeal } from './seals/MembershipSeal';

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
    creators,
    selectedCreatorId,
    isArtExplorer,
  } = useApp();

  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const isLoggedOut = !currentUser;

  // Use light logged out state menu styling and items for logged out visitors and Art Explorer
  const useLoggedOutMenu = isLoggedOut || isArtExplorer;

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
    <header
      className={`sticky top-0 z-40 w-full border-b backdrop-blur-md transition-colors duration-300 ${
        useLoggedOutMenu ? 'border-slate-200 text-slate-800' : 'border-neutral-800 text-neutral-100'
      }`}
      style={{ backgroundColor: useLoggedOutMenu ? 'rgba(255, 255, 255, 0.92)' : 'rgba(11, 12, 14, 0.92)' }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Artist Ocean Brand Logo to reach main screen */}
        <div className="flex items-center">
          <button
            onClick={() => setCurrentView('landing')}
            className="group flex items-center text-left focus:outline-none transition-transform hover:scale-[1.01] active:scale-[0.99]"
            title="Artistocean Home"
            aria-label="Artistocean Home"
          >
            <ArtistOceanLogo
              isDark={!useLoggedOutMenu}
              size="md"
              showText={true}
            />
          </button>
        </div>

        {/* Zone 2: Navigation Links & Search Bar */}
        <div className="flex items-center gap-4 sm:gap-6 flex-1 justify-center max-w-3xl mx-2 sm:mx-4">
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium shrink-0">
            <button
              onClick={() => setCurrentView('landing')}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'landing'
                  ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-semibold'
                  : useLoggedOutMenu ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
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
                  ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-semibold'
                  : useLoggedOutMenu ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
              }`}
              title="View AO Wall"
            >
              <LayoutGrid className="h-4 w-4" />
              {t('nav_wall')}
            </button>

            {/* Profile link shown only when logged in */}
            {!isLoggedOut && (
              <button
                onClick={() => {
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
                className={`transition-colors flex items-center gap-1.5 ${
                  currentView === 'profile' && !isAdmin
                    ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-semibold'
                    : useLoggedOutMenu ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
                }`}
                title="View Profile"
              >
                <User className="h-4 w-4" />
                {t('nav_profile')}
              </button>
            )}

            <button
              onClick={() => setCurrentView('discover')}
              className={`transition-colors flex items-center gap-1.5 ${
                currentView === 'discover'
                  ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-semibold'
                  : useLoggedOutMenu ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
              }`}
              title="Explore Artists"
            >
              <Compass className="h-4 w-4" />
              {t('nav_discover')}
            </button>

            {!useLoggedOutMenu && (
              <>
                <button
                  onClick={() => setCurrentView('circles')}
                  className={`transition-colors flex items-center gap-1.5 ${
                    currentView === 'circles' || currentView === 'circle-detail'
                      ? 'text-cyan-400 font-semibold'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  {t('nav_circles')}
                </button>

                <button
                  onClick={() => openChatWithAdmin()}
                  className="transition-colors flex items-center gap-1.5 text-neutral-400 hover:text-cyan-300"
                >
                  <MessageCircle className="h-4 w-4" />
                  {t('nav_chat')}
                </button>

                <button
                  onClick={() => {
                    setIsAdmin(true);
                    setCurrentView('admin');
                  }}
                  className={`transition-colors flex items-center gap-1.5 ${
                    currentView === 'admin'
                      ? 'text-amber-500 font-semibold'
                      : 'text-neutral-400 hover:text-amber-300'
                  }`}
                >
                  <ShieldAlert className="h-4 w-4" />
                  {t('nav_admin')}
                </button>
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
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                useLoggedOutMenu
                  ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-800 shadow-xs'
                  : 'border-neutral-800 bg-[#131722] hover:bg-[#1a2030] hover:border-cyan-500/40 text-neutral-200'
              }`}
              title={`Language / ಭಾಷೆ: ${activeLang.nativeName}`}
              aria-label="Change Language"
              aria-expanded={isLanguageMenuOpen}
            >
              <Globe className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
              <span className="text-xs leading-none">{activeLang.flag}</span>
              <span className="hidden sm:inline font-medium text-xs">{activeLang.nativeName}</span>
              <span className={`sm:hidden font-mono text-[11px] uppercase font-bold ${useLoggedOutMenu ? 'text-cyan-700' : 'text-cyan-400'}`}>
                {activeLang.code}
              </span>
              <ChevronDown
                className={`h-3 w-3 ${useLoggedOutMenu ? 'text-slate-500' : 'text-neutral-400'} transition-transform duration-200 ${
                  isLanguageMenuOpen ? 'rotate-180 text-cyan-500' : ''
                }`}
              />
            </button>

            {isLanguageMenuOpen && (
              <div
                className={`absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 ${
                  useLoggedOutMenu
                    ? 'border-slate-200 bg-white text-slate-900 shadow-slate-300/60'
                    : 'border-[#222838] bg-[#121622] text-neutral-100 shadow-black/90 ring-1 ring-white/[0.05]'
                }`}
              >
                {/* Header */}
                <div className="px-3 py-2 border-b border-inherit mb-1 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-cyan-500" />
                    <div>
                      <h4 className={`text-xs font-bold leading-tight ${useLoggedOutMenu ? 'text-slate-900' : 'text-white'}`}>
                        {t('lang_selector_title')}
                      </h4>
                      <p className={`text-[10px] ${useLoggedOutMenu ? 'text-slate-500' : 'text-neutral-400'}`}>
                        Regional Indian & Global Communities
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-500 font-bold border border-cyan-500/20">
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
                            ? useLoggedOutMenu
                              ? 'bg-cyan-50 border border-cyan-200 text-cyan-950 font-semibold'
                              : 'bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-semibold'
                            : useLoggedOutMenu
                            ? 'hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-transparent'
                            : 'hover:bg-neutral-800/70 text-neutral-300 hover:text-white border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base shrink-0 leading-none">{lang.flag}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold">{lang.nativeName}</span>
                              <span
                                className={`text-[10px] ${
                                  isSelected
                                    ? 'opacity-90'
                                    : useLoggedOutMenu
                                    ? 'text-slate-400'
                                    : 'text-neutral-400'
                                }`}
                              >
                                ({lang.name})
                              </span>
                            </div>
                            <span
                              className={`text-[10px] block mt-0.5 ${
                                isSelected
                                  ? useLoggedOutMenu ? 'text-cyan-700 font-semibold' : 'text-cyan-400 font-medium'
                                  : useLoggedOutMenu
                                  ? 'text-slate-500'
                                  : 'text-neutral-400'
                              }`}
                            >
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

          {useLoggedOutMenu ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {!isLoggedOut ? (
                /* Art Explorer once logged in: menu Login button changes to logout, on click logs out to return to logged out status */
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
              ) : (
                /* Logged out status: show Login and Join buttons */
                <>
                  <button
                    onClick={() => setActiveModal('login')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white/90 hover:bg-slate-100 text-slate-800 shadow-xs px-3 py-1.5 text-xs font-semibold transition-all active:scale-95"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>{t('nav_login')}</span>
                  </button>

                  <button
                    onClick={() => setActiveModal('onboarding')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 px-3 py-1.5 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>{t('nav_signup')}</span>
                  </button>
                </>
              )}

              {/* Persona Switcher preserved for convenient testing if user is logged in */}
              {currentUser && (
                <div className="relative ml-1">
                  <button
                    onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 p-1.5 pr-2 text-xs font-medium text-slate-800 transition-colors shadow-2xs"
                    title="Switch persona"
                  >
                    {activeProfile ? (
                      <img
                        src={activeProfile.avatar}
                        alt={activeProfile.name}
                        className="h-5 w-5 rounded-md object-cover ring-1 ring-slate-200"
                      />
                    ) : (
                      <User className="h-4 w-4 text-slate-600" />
                    )}
                    <span className="hidden sm:inline max-w-[90px] truncate text-left font-medium">
                      {activeProfile?.artistName || 'Persona'}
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
                              Ravispalette
                              <span className="text-[10px] text-cyan-600">● Default</span>
                            </div>
                            <div className="text-[11px] text-slate-500">Music Composer · Bengaluru</div>
                          </div>
                          {activeProfile?.id === 'creator-ravi' && !isAdmin && (
                            <CheckCircle2 className="h-4 w-4 text-cyan-600" />
                          )}
                        </button>

                        <button
                          onClick={() => switchUserPersona('ashwini')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-slate-800 hover:bg-slate-100 transition-colors text-left"
                        >
                          <div>
                            <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                              Ashwini H.S.
                              <span className="text-[10px] text-cyan-600">● Art Explorer</span>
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
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => {
                  switchUserPersona('guest');
                  setCurrentView('landing');
                  showToast('Logged out to guest view');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/80 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:text-white hover:border-neutral-700 transition-colors"
                title="Log out to guest view"
              >
                <LogOut className="h-3.5 w-3.5 text-neutral-400" />
                <span className="hidden sm:inline">{t('nav_logout')}</span>
              </button>

              {currentUser && (
                <>
                  <button
                    onClick={() => setActiveModal('create-post')}
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:border-neutral-600 hover:bg-neutral-800"
                  >
                    <PlusCircle className="h-3.5 w-3.5 text-cyan-400" />
                    {t('nav_post')}
                  </button>

                  <button
                    onClick={() => setActiveModal('prime')}
                    className={`hidden lg:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition-all cursor-pointer ${
                      activeProfile?.tier === 'prime'
                        ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30 shadow-xs hover:bg-amber-500/20'
                        : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                    }`}
                    title={activeProfile?.tier === 'prime' ? 'Prime Seal Active · Verified Prime Plan' : 'Basic Seal · Click to Upgrade to Prime Plan'}
                  >
                    <MembershipSeal tier={activeProfile?.tier || 'basic'} size="xs" />
                    <span>{activeProfile?.tier === 'prime' ? 'Prime Seal' : 'Basic Seal'}</span>
                  </button>
                </>
              )}

              {/* Persona / Account Switcher Dropdown - Only shown when logged in */}
              {!isLoggedOut && (
                <div className="relative">
                  <button
                    onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
                    className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900/80 p-1.5 pr-2.5 text-xs font-medium text-neutral-200 hover:border-neutral-700 hover:bg-neutral-850 transition-colors cursor-pointer"
                    title="Switch viewing persona or role"
                  >
                    {activeProfile ? (
                      <div className="relative">
                        <img
                          src={activeProfile.avatar}
                          alt={activeProfile.name}
                          className="h-6 w-6 rounded-md object-cover"
                        />
                        <div className="absolute -bottom-1 -right-1">
                          <MembershipSeal tier={activeProfile.tier} size="xs" />
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-md bg-neutral-800 text-neutral-400">
                        <User className="h-3.5 w-3.5" />
                      </div>
                    )}
                    <span className="max-w-[110px] truncate text-left">
                      {isAdmin
                        ? 'Admin Mode'
                        : activeProfile
                        ? activeProfile.artistName
                        : 'Guest'}
                    </span>
                    <ChevronDown className="h-3 w-3 text-neutral-400" />
                  </button>

                  {isPersonaMenuOpen && (
                    <div
                      className="absolute right-0 mt-2 w-64 rounded-xl border border-neutral-800 bg-neutral-900 p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150"
                      onClick={() => setIsPersonaMenuOpen(false)}
                    >
                      <div className="px-2.5 py-2 border-b border-neutral-800">
                        <p className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                          Interactive Persona Switcher
                        </p>
                        <p className="text-xs text-neutral-300 mt-0.5">
                          Experience Artistocean from any role
                        </p>
                      </div>

                      <div className="py-1">
                        <button
                          onClick={() => switchUserPersona('ravi')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                        >
                          <div>
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              Ravispalette
                              <span className="text-[10px] text-cyan-400">● Default</span>
                            </div>
                            <div className="text-[11px] text-neutral-400">Music Composer · Bengaluru</div>
                          </div>
                          {activeProfile?.id === 'creator-ravi' && !isAdmin && (
                            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                          )}
                        </button>

                        <button
                          onClick={() => switchUserPersona('ashwini')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                        >
                          <div>
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              Ashwini H.S.
                              <span className="text-[10px] text-cyan-400">● Art Explorer</span>
                            </div>
                            <div className="text-[11px] text-neutral-400">Patron & Art Explorer · Bengaluru</div>
                          </div>
                          {activeProfile?.id === 'creator-ashwini' && !isAdmin && (
                            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                          )}
                        </button>

                        <button
                          onClick={() => setActiveModal('onboarding')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                        >
                          <div>
                            <div className="font-semibold text-white flex items-center gap-1.5">
                              <PlusCircle className="h-3.5 w-3.5 text-emerald-400" />
                              Create New Artist Profile
                            </div>
                            <div className="text-[11px] text-neutral-400">Walk through the 5-min onboarding</div>
                          </div>
                        </button>

                        <button
                          onClick={() => switchUserPersona('admin')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-200 hover:bg-neutral-800 transition-colors text-left"
                        >
                          <div>
                            <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                              Platform Admin
                            </div>
                            <div className="text-[11px] text-neutral-400">Verify artists, moderate, view stats</div>
                          </div>
                          {isAdmin && <CheckCircle2 className="h-4 w-4 text-amber-400" />}
                        </button>

                        <button
                          onClick={() => switchUserPersona('guest')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-neutral-300 hover:bg-neutral-800 transition-colors text-left"
                        >
                          <div>
                            <div className="font-medium text-neutral-300 flex items-center gap-1.5">
                              <LogOut className="h-3.5 w-3.5 text-neutral-400" />
                              Browse as Logged-Out Guest
                            </div>
                            <div className="text-[11px] text-neutral-500">View public landing & profiles</div>
                          </div>
                          {!currentUser && <CheckCircle2 className="h-4 w-4 text-neutral-400" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav bar row - streamlined for all views */}
      <div
        className={`flex md:hidden border-t px-4 py-2 justify-around text-xs transition-colors duration-300 ${
          useLoggedOutMenu
            ? 'border-slate-200 bg-white/95 text-slate-600'
            : 'border-neutral-850 bg-[rgba(11,12,14,0.98)] text-neutral-400'
        }`}
      >
        <button
          onClick={() => setCurrentView('landing')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'landing'
              ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-medium'
              : useLoggedOutMenu ? 'text-slate-500' : 'text-neutral-400'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>{t('nav_home')}</span>
        </button>

        <button
          onClick={() => setCurrentView('home')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'home'
              ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-medium'
              : useLoggedOutMenu ? 'text-slate-500' : 'text-neutral-400'
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
          <span>{t('nav_wall')}</span>
        </button>

        {!isLoggedOut && (
          <button
            onClick={() => {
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
              currentView === 'profile'
                ? useLoggedOutMenu ? 'text-cyan-600 font-semibold' : 'text-cyan-400 font-medium'
                : useLoggedOutMenu ? 'text-slate-500' : 'text-neutral-400'
            }`}
          >
            <User className="h-4 w-4" />
            <span>{t('nav_profile')}</span>
          </button>
        )}

        <button
          onClick={() => setCurrentView('discover')}
          className={`flex flex-col items-center gap-1 py-1 ${
            currentView === 'discover'
              ? useLoggedOutMenu ? 'text-cyan-600 font-medium' : 'text-cyan-400 font-medium'
              : useLoggedOutMenu ? 'text-slate-600' : 'text-neutral-400'
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{t('nav_discover')}</span>
        </button>

        {!useLoggedOutMenu && (
          <>
            <button
              onClick={() => setCurrentView('circles')}
              className={`flex flex-col items-center gap-1 py-1 ${
                currentView === 'circles' || currentView === 'circle-detail'
                  ? 'text-cyan-400 font-medium'
                  : 'text-neutral-400'
              }`}
            >
              <Users className="h-4 w-4" />
              <span>{t('nav_circles')}</span>
            </button>

            <button
              onClick={() => openChatWithAdmin()}
              className="flex flex-col items-center gap-1 py-1 text-neutral-400 hover:text-cyan-400"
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
