import React from 'react';
import { Home, Globe, LayoutGrid, Compass, Store, User, LogIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  canHaveBandProfile,
  resolveOwnPublicProfileId,
} from '../utils/bandEligibility';

export const MobileBottomNav: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    currentUser,
    activeProfile,
    isAdmin,
    creators,
    selectedCreatorId,
    setActiveModal,
    navigateToProfile,
    navigateToPublicProfile,
    activeProfileTab,
    getProfessionalArtistId,
    getMusicBandId,
    openAOMartFromMainMenu,
    martCartCount,
    isMobileMenuOpen,
    isChatOpen,
    primeChatPromptOpen,
  } = useApp();

  // Hide bottom bar while full-screen mobile overlays are active
  if (isMobileMenuOpen || isChatOpen || primeChatPromptOpen) {
    return null;
  }

  const isLoggedOut = !currentUser;
  const currentCreator =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    activeProfile;
  const canHaveBand = canHaveBandProfile(currentCreator || activeProfile);
  const createdBandId = canHaveBand ? getMusicBandId() : null;
  const publicProfileTargetId = resolveOwnPublicProfileId(
    activeProfile,
    currentUser,
    creators,
    getProfessionalArtistId()
  );

  // Match Desktop Navbar active-state rules precisely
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
  const isViewingMyProfileStudio = Boolean(
    !isLoggedOut &&
      currentView === 'profile' &&
      !isViewingMyPublicPage &&
      !isViewingOwnBand
  );

  const handleGoHome = () => {
    setCurrentView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoMyPage = () => {
    const targetId =
      publicProfileTargetId ||
      getProfessionalArtistId() ||
      activeProfile?.id ||
      currentUser?.profileId ||
      (isAdmin ? selectedCreatorId || creators[0]?.id || '' : '');
    if (targetId) {
      navigateToPublicProfile(targetId);
    } else {
      setActiveModal('onboarding');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoWall = () => {
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoDiscover = () => {
    setCurrentView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoMart = () => {
    openAOMartFromMainMenu();
  };

  const handleGoProfile = () => {
    if (isLoggedOut) {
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
      setActiveModal('onboarding');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const items = [
    isLoggedOut
      ? {
          id: 'home',
          label: 'Home',
          active: currentView === 'landing',
          icon: Home,
          onClick: handleGoHome,
          badge: 0,
        }
      : {
          id: 'my-page',
          label: 'My Page',
          active: isViewingMyPublicPage,
          icon: Globe,
          onClick: handleGoMyPage,
          badge: 0,
        },
    {
      id: 'wall',
      label: 'AO Wall',
      active: currentView === 'home',
      icon: LayoutGrid,
      onClick: handleGoWall,
      badge: 0,
    },
    {
      id: 'explore',
      label: 'Explore',
      active: currentView === 'discover',
      icon: Compass,
      onClick: handleGoDiscover,
      badge: 0,
    },
    {
      id: 'mart',
      label: 'AO Mart',
      active: currentView === 'mart',
      icon: Store,
      onClick: handleGoMart,
      badge: martCartCount,
    },
    {
      id: 'profile',
      label: isLoggedOut ? 'Log In' : 'Profile',
      active: isViewingMyProfileStudio,
      icon: isLoggedOut ? LogIn : User,
      onClick: handleGoProfile,
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="print:hidden md:hidden fixed bottom-0 left-0 right-0 z-[75] bg-[#FDFCFA]/95 backdrop-blur-md border-t border-stone-200/90 shadow-[0_-10px_28px_-14px_rgba(11,30,56,0.18)] safe-area-bottom"
    >
      <div className="grid grid-cols-5 h-[60px] max-w-lg mx-auto px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] rounded-xl transition-all active:scale-95 cursor-pointer select-none ${
                item.active
                  ? 'text-[#0B556A]'
                  : 'text-slate-500 hover:text-[#0B1E38]'
              }`}
            >
              {/* Active Top Indicator Pill */}
              {item.active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 h-[2.5px] w-7 rounded-b-full bg-[#0B556A]"
                />
              )}

              <span className="relative inline-flex items-center justify-center">
                <Icon
                  className={`h-[20px] w-[20px] transition-transform ${
                    item.active ? 'stroke-[2.3] scale-105' : 'stroke-[1.9]'
                  }`}
                />
                {item.badge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0B1E38] px-1 text-[9px] font-extrabold text-[#FFFFFF] onboarding-white-text tabular-nums shadow-2xs"
                    style={{ color: '#ffffff' }}
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </span>

              <span
                className={`text-[10.5px] leading-tight tracking-tight ${
                  item.active ? 'font-bold text-[#0B556A]' : 'font-medium text-slate-600'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
