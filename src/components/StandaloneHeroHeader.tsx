import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React from 'react';
import { ArrowLeft, LogIn, LogOut, ShieldAlert, User, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArtistOceanLogo } from './ArtistOceanLogo';

export type StandaloneHeroTheme = 'crimson' | 'light' | 'ocean';

interface StandaloneHeroHeaderProps {
  theme: StandaloneHeroTheme;
  compact?: boolean;
}

export const StandaloneHeroHeader: React.FC<StandaloneHeroHeaderProps> = ({ theme, compact = false }) => {
  const {
    setCurrentView,
    currentUser,
    activeProfile,
    isAdmin,
    setActiveModal,
    switchUserPersona,
    navigateToProfile,
    getProfessionalArtistId,
    setActiveProfileTab,
    t,
  } = useApp();

  const isDarkHero = theme !== 'light';

  const handleBackToHome = () => {
    setCurrentView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProfile = () => {
    const targetId = getProfessionalArtistId() || activeProfile?.id || currentUser?.profileId;
    if (targetId) {
      navigateToProfile(targetId);
      setActiveProfileTab('details');
    } else {
      setActiveModal('onboarding');
    }
  };

  const dividerClass =
    theme === 'crimson'
      ? 'border-[#F7DCE2]/20'
      : theme === 'ocean'
      ? 'border-[#FFFFFF]/15'
      : 'border-stone-200';

  const ghostBtnClass =
    theme === 'crimson'
      ? 'border border-[#F7DCE2]/30 bg-[#3A0612]/45 hover:bg-[#3A0612]/75 text-[#FFFFFF] onboarding-white-text'
      : theme === 'ocean'
      ? 'border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 hover:bg-[#FFFFFF]/20 text-[#FFFFFF] onboarding-white-text'
      : 'border border-stone-200/95 bg-white hover:bg-[#FAF8F4] hover:border-stone-300 text-slate-800 shadow-[0_1px_2px_rgba(11,30,56,0.04)]';

  const signupBtnClass =
    theme === 'crimson'
      ? 'bg-[#FFFFFF] hover:bg-[#FDF2F4] text-[#660D20] shadow-xs'
      : theme === 'ocean'
      ? 'bg-[#FFFFFF] hover:bg-[#EFF6FF] text-[#0A2566] shadow-xs'
      : 'bg-[#0B1E38] hover:bg-[#122D52] text-[#FFFFFF] onboarding-white-text shadow-xs';

  const logoutBtnClass =
    theme === 'crimson'
      ? 'border border-[#F7DCE2]/30 bg-[#3A0612]/45 hover:bg-[#520819] text-[#FDF2F4] onboarding-white-text'
      : theme === 'ocean'
      ? 'border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 hover:bg-rose-500/25 hover:border-rose-300/50 text-[#FFFFFF] onboarding-white-text'
      : 'border border-stone-200/95 bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-slate-800';

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 ${
        compact ? 'pb-5 sm:pb-6' : `pb-6 mb-7 sm:pb-7 sm:mb-8 border-b ${dividerClass}`
      }`}
    >
      {/* Left: Artist Ocean Brand Logo inside Hero Banner */}
      <button
        type="button"
        onClick={handleBackToHome}
        className="group flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-400 rounded-lg transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer shrink-0"
        title="Return to Artistocean Home"
        aria-label="Artistocean Home"
      >
        <div className="sm:hidden">
          <ArtistOceanLogo isDark={isDarkHero} size="sm" showText={true} />
        </div>
        <div className="hidden sm:block">
          <ArtistOceanLogo isDark={isDarkHero} size="md" showText={true} />
        </div>
      </button>

      {/* Right: Back to Home + Login / Sign Up (or Logged-In Account Controls) */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={handleBackToHome}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${ghostBtnClass}`}
          title="Back to Home Page"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span>Back to Home</span>
        </button>

        {!currentUser ? (
          <>
            <button
              type="button"
              onClick={() => setActiveModal('login')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${ghostBtnClass}`}
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>{t('nav_login')}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('onboarding')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${signupBtnClass}`}
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0 stroke-[2.25]" />
              <span>{t('nav_signup')}</span>
            </button>
          </>
        ) : (
          <>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setCurrentView('admin')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${ghostBtnClass}`}
                title="Open Admin Panel"
              >
                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>{t('nav_admin')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenProfile}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${ghostBtnClass}`}
              title="View My Profile"
            >
              {activeProfile?.avatar ? (
                <img
                  src={resolveSafeImageUrl(activeProfile.avatar)}
                  alt={activeProfile.artistName || activeProfile.name}
                  className="h-5 w-5 rounded-md object-cover shrink-0"
                />
              ) : (
                <User className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="max-w-[110px] truncate">
                {isAdmin
                  ? 'Admin'
                  : activeProfile?.artistName || activeProfile?.name || currentUser.name}
              </span>
            </button>

            <button
              type="button"
              onClick={() => switchUserPersona('guest')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${logoutBtnClass}`}
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>{t('nav_logout')}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};
