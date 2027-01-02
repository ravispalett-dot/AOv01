/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { Footer } from './components/Footer';
import { useActiveApkRelease } from './utils/useActiveApkRelease';
import { Download, Smartphone } from 'lucide-react';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ScrollToTopButton } from './components/ScrollToTopButton';
import { UnsavedProfileBanner } from './components/UnsavedProfileBanner';
import { ChunkErrorBoundary } from './components/ChunkErrorBoundary';
import { lazyWithRetry } from './utils/lazyWithRetry';

const HomeFeed = lazyWithRetry(() => import('./components/HomeFeed').then((m) => ({ default: m.HomeFeed })));
const CreatorProfile = lazyWithRetry(() =>
  import('./components/CreatorProfile').then((m) => ({ default: m.CreatorProfile }))
);
const DiscoverView = lazyWithRetry(() =>
  import('./components/DiscoverView').then((m) => ({ default: m.DiscoverView }))
);
const CirclesView = lazyWithRetry(() =>
  import('./components/CirclesView').then((m) => ({ default: m.CirclesView }))
);
const AdminPanel = lazyWithRetry(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
const AcademiaView = lazyWithRetry(() =>
  import('./components/AcademiaView').then((m) => ({ default: m.AcademiaView }))
);
const AlertsPage = lazyWithRetry(() =>
  import('./components/AlertsPage').then((m) => ({ default: m.AlertsPage }))
);
const AOMartPage = lazyWithRetry(() =>
  import('./components/AOMartPage').then((m) => ({ default: m.AOMartPage }))
);
const AOAwardsPage = lazyWithRetry(() =>
  import('./components/AOAwardsPage').then((m) => ({ default: m.AOAwardsPage }))
);
const AOOpportunitiesPage = lazyWithRetry(() =>
  import('./components/AOOpportunitiesPage').then((m) => ({ default: m.AOOpportunitiesPage }))
);
const WhyArtistOceanPage = lazyWithRetry(() =>
  import('./components/WhyArtistOceanPage').then((m) => ({ default: m.WhyArtistOceanPage }))
);
const AONewsRoomPage = lazyWithRetry(() =>
  import('./components/AONewsRoomPage').then((m) => ({ default: m.AONewsRoomPage }))
);
const ArtEncyclopediaPage = lazyWithRetry(() =>
  import('./components/ArtEncyclopediaPage').then((m) => ({ default: m.ArtEncyclopediaPage }))
);
const NotFoundView = lazyWithRetry(() =>
  import('./components/NotFoundView').then((m) => ({ default: m.NotFoundView }))
);

// Modals (lazy-loaded on demand to keep initial entry bundle fast)
const OnboardingModal = lazyWithRetry(() =>
  import('./components/OnboardingModal').then((m) => ({ default: m.OnboardingModal }))
);
const VerificationModal = lazyWithRetry(() =>
  import('./components/VerificationModal').then((m) => ({ default: m.VerificationModal }))
);
const PrimeModal = lazyWithRetry(() =>
  import('./components/PrimeModal').then((m) => ({ default: m.PrimeModal }))
);
const CreationModal = lazyWithRetry(() =>
  import('./components/CreationModal').then((m) => ({ default: m.CreationModal }))
);
const CreateCreationModal = lazyWithRetry(() =>
  import('./components/CreateCreationModal').then((m) => ({ default: m.CreateCreationModal }))
);
const PostComposerModal = lazyWithRetry(() =>
  import('./components/PostComposerModal').then((m) => ({ default: m.PostComposerModal }))
);
const ShareProfileModal = lazyWithRetry(() =>
  import('./components/ShareProfileModal').then((m) => ({ default: m.ShareProfileModal }))
);
const LoginModal = lazyWithRetry(() =>
  import('./components/LoginModal').then((m) => ({ default: m.LoginModal }))
);
const CreateBandModal = lazyWithRetry(() =>
  import('./components/CreateBandModal').then((m) => ({ default: m.CreateBandModal }))
);
const ChatModal = lazyWithRetry(() =>
  import('./components/ChatModal').then((m) => ({ default: m.ChatModal }))
);
const ArtistSignupOfferModal = lazyWithRetry(() =>
  import('./components/ArtistSignupOfferModal').then((m) => ({ default: m.ArtistSignupOfferModal }))
);
const BasicUpgradeOfferModal = lazyWithRetry(() =>
  import('./components/BasicUpgradeOfferModal').then((m) => ({ default: m.BasicUpgradeOfferModal }))
);
const CustomerSupportModal = lazyWithRetry(() =>
  import('./components/CustomerSupportModal').then((m) => ({ default: m.CustomerSupportModal }))
);

import { getUserPersona } from './utils/userPersona';
import {
  upsertCanonicalLink,
  upsertJsonLdScript,
  upsertMetaTag,
} from './utils/seoHeadSync';
import { buildAbsoluteUrl, sanitizeMetaText } from './data/artopediaSeoEngine';

const AppContent: React.FC = () => {
  const {
    currentView,
    activeProfileTab,
    activeModal,
    selectedCreation,
    isChatOpen,
    primeChatPromptOpen,
    isAdmin,
    toastMessage,
    currentUser,
    activeProfile,
    creators,
    selectedCreatorId,
    isProfileOwnedByCurrentUser,
    isMobileMenuOpen,
    setIsMobileMenuOpen,
  } = useApp();
  const viewingCreator = selectedCreatorId
    ? creators.find((c) => c.id === selectedCreatorId) ||
      (activeProfile?.id === selectedCreatorId ? activeProfile : undefined)
    : activeProfile || (!currentUser ? creators[0] : undefined);
  const isProfileView = currentView === 'profile';
  const isBandProfileView = Boolean(
    viewingCreator &&
    (viewingCreator.profileType === 'Music Band / Ensemble' || Boolean(viewingCreator.bandDetails))
  );
  const isViewingOwnProfile = Boolean(
    currentUser &&
      viewingCreator &&
      (isProfileOwnedByCurrentUser(viewingCreator.id) ||
        (activeProfile?.id && activeProfile.id === viewingCreator.id) ||
        (currentUser.profileId && currentUser.profileId === viewingCreator.id) ||
        (currentUser.id && viewingCreator.userId && currentUser.id === viewingCreator.userId))
  );
  const isPublicProfileView =
    isProfileView &&
    Boolean(viewingCreator) &&
    !isBandProfileView &&
    (!currentUser || activeProfileTab === 'public-profile' || (!isViewingOwnProfile && !isAdmin));
  const isLandingView = currentView === 'landing';
  const isHomeView = currentView === 'home';
  const isDiscoverView = currentView === 'discover';
  const isCirclesView = currentView === 'circles' || currentView === 'circle-detail';
  const isAcademiaView = currentView === 'academia';
  const isAlertsView = currentView === 'alerts';
  const isMartView = currentView === 'mart';
  const isAwardsView = currentView === 'awards';
  const isOpportunitiesView = currentView === 'opportunities';
  const isWhyAoView = currentView === 'why-ao';
  const isNewsRoomView = currentView === 'newsroom';
  const isArtEncyclopediaView = currentView === 'art-encyclopedia';
  const isAdminView = currentView === 'admin';
  const { activeRelease: activeApkRelease } = useActiveApkRelease();
  const isNotFoundView = currentView === 'not-found';
  const hasIndependentHeader =
    isPublicProfileView ||
    isArtEncyclopediaView ||
    isAwardsView ||
    isOpportunitiesView ||
    isWhyAoView ||
    isNewsRoomView ||
    isMartView;
  const showMobileBottomNav = !hasIndependentHeader && !isAdminView && activeModal !== 'onboarding';
  const isLightMode = !currentUser || isProfileView || isLandingView || isHomeView || isDiscoverView || isCirclesView || isAcademiaView || isAlertsView || isMartView || isAwardsView || isOpportunitiesView || isWhyAoView || isNewsRoomView || isArtEncyclopediaView || isAdminView || isNotFoundView;

  const activeUserType =
    activeProfile?.userType ||
    creators.find((c) => c.id === currentUser?.profileId || c.userId === currentUser?.id)?.userType ||
    (currentUser ? 'Art Explorer' : null);
  const persona = getUserPersona(activeUserType);

  const isExplorerPublicProfile =
    isPublicProfileView && viewingCreator?.userType === 'Art Explorer';

  let canvasColor = '#F8F6F1';
  if (isExplorerPublicProfile) {
    canvasColor = '#F9F9F9';
  } else if (isPublicProfileView) {
    canvasColor = '#FAF3E0';
  } else if (isAdminView) {
    canvasColor = '#F8F6F1';
  } else if (isAwardsView) {
    canvasColor = '#26040C';
  } else if (isMartView || isOpportunitiesView || isWhyAoView || isNewsRoomView || isArtEncyclopediaView || isAlertsView || isNotFoundView) {
    canvasColor = '#F8F6F1';
  } else if (currentUser) {
    if (isHomeView) {
      canvasColor = persona.pageBg;
    } else if (isProfileView) {
      const profileUserType = viewingCreator?.userType || activeUserType;
      canvasColor = getUserPersona(profileUserType).pageBg;
    } else if (isDiscoverView || isCirclesView) {
      canvasColor = persona.pageBg;
    } else {
      canvasColor = '#F8F6F1';
    }
  } else if (isProfileView) {
    const profileUserType = viewingCreator?.userType || 'Professional Artist';
    canvasColor = getUserPersona(profileUserType).pageBg;
  } else {
    canvasColor = isLightMode ? '#F8F6F1' : '#0B1E38';
  }

  // Prefetch core navigation chunks during browser idle time so switching views is instant
  useEffect(() => {
    const prefetchCoreViews = () => {
      void import('./components/DiscoverView').catch(() => {});
      void import('./components/HomeFeed').catch(() => {});
      void import('./components/CreatorProfile').catch(() => {});
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchCoreViews, { timeout: 2000 });
      return () => {
        if (typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(idleId);
      };
    }
    const timer = window.setTimeout(prefetchCoreViews, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--canvas-bg', canvasColor);
    document.documentElement.style.setProperty('--persona-main', persona.mainColor);
    document.documentElement.style.setProperty('--persona-hover', persona.hoverColor);
    document.documentElement.style.setProperty('--persona-active', persona.activeColor);
    document.documentElement.style.setProperty('--persona-page-bg', persona.pageBg);
    document.documentElement.style.setProperty('--persona-page-subtle', persona.pageBgSubtle);
    document.documentElement.style.setProperty('--persona-card-border', persona.cardBorder);
    document.documentElement.style.setProperty('--persona-badge-bg', persona.badgeBg);
    document.documentElement.style.setProperty('--persona-badge-text', persona.badgeText);
    document.documentElement.style.setProperty('--persona-badge-border', persona.badgeBorder);
    document.documentElement.style.setProperty('--persona-border', persona.border);
    document.documentElement.style.setProperty('--persona-glow', persona.glow);
    document.body.style.backgroundColor = canvasColor;
    if (isLightMode) {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('logged-out-light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('logged-out-light');
    }

    // ArtEncyclopediaPage manages granular 12-page-type SEO, JSON-LD, and robots tags
    if (isArtEncyclopediaView) {
      return;
    }

    upsertJsonLdScript('artopedia-jsonld', null);

    let pageTitle = 'Artistocean — Your Creative Identity. All in one ocean.';
    let pageDescription =
      'ArtistOcean connects visual artists, musicians, performers, cultural practitioners, academia, and collectors across one global creative ecosystem.';

    if (isPublicProfileView && viewingCreator) {
      const displayName = viewingCreator.artistName || viewingCreator.name;
      pageTitle = `${displayName} — Portfolio | Artistocean`;
      pageDescription = sanitizeMetaText(
        viewingCreator.bio ||
          `${displayName} creative portfolio, artistic disciplines, and works on ArtistOcean.`,
        160
      );
    } else if (isMartView) {
      pageTitle = 'AO Mart — Curated Art & Collectibles by Artistocean';
      pageDescription = 'Browse curated fine artworks, limited editions, and handcrafted collectibles on ArtistOcean AO Mart.';
    } else if (isAwardsView) {
      pageTitle = 'Amar Ramesh Awards — AO Awards | Artistocean';
      pageDescription = 'Celebrating distinguished visual arts, performing arts, and cultural heritage creators at the ArtistOcean AO Awards.';
    } else if (isOpportunitiesView) {
      pageTitle = 'Artist Jobs — Open Calls, Residencies & Grants | Artistocean';
      pageDescription = 'Discover verified open calls, residencies, commissions, and cultural grants for artists worldwide.';
    } else if (isWhyAoView) {
      pageTitle = 'Why Artist Ocean? — All-in-One Creative Ecosystem | Artistocean';
      pageDescription = 'Learn how ArtistOcean supports creative portfolios, scholarly art encyclopedias, academia, and cultural preservation.';
    } else if (isNewsRoomView) {
      pageTitle = 'AO News Rooms — Official News & Announcements | Artistocean';
      pageDescription = 'Official ArtistOcean announcements, Artopedia editorial milestones, and global arts community dispatches.';
    } else if (isAcademiaView) {
      pageTitle = 'AO Academia — Art Education & Institutions | Artistocean';
      pageDescription = 'Explore global art schools, classical training lineages, and academic fellowships in ArtistOcean Academia.';
    } else if (isAdminView) {
      pageTitle = 'Admin Console — Platform Operations | Artistocean';
      pageDescription = 'Restricted administrative and editorial management console for ArtistOcean.';
    } else if (isNotFoundView) {
      pageTitle = 'Page Not Found (404) — Artistocean';
      pageDescription = 'The requested ArtistOcean page could not be found.';
    } else if (isAlertsView || isHomeView || isProfileView) {
      pageTitle = 'Member Workspace — ArtistOcean';
      pageDescription = 'Private ArtistOcean member workspace, alerts, and studio account settings.';
    }

    const isPrivateNonIndexable =
      isAdminView || isNotFoundView || isAlertsView || isHomeView || (isProfileView && !isPublicProfileView);
    const robotsValue = isPrivateNonIndexable ? 'noindex, nofollow' : 'index, follow';
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const canonicalUrl =
      typeof window !== 'undefined'
        ? buildAbsoluteUrl(origin, window.location.pathname || '/')
        : '/';

    document.title = pageTitle;
    upsertMetaTag('name', 'description', pageDescription);
    upsertMetaTag('name', 'robots', robotsValue);
    upsertCanonicalLink(isPrivateNonIndexable ? '' : canonicalUrl);
    upsertMetaTag('property', 'og:type', isPublicProfileView ? 'profile' : 'website');
    upsertMetaTag('property', 'og:title', pageTitle);
    upsertMetaTag('property', 'og:description', pageDescription);
    upsertMetaTag('property', 'og:url', isPrivateNonIndexable ? '' : canonicalUrl);
    upsertMetaTag('name', 'twitter:card', 'summary');
    upsertMetaTag('name', 'twitter:title', pageTitle);
    upsertMetaTag('name', 'twitter:description', pageDescription);
  }, [
    canvasColor,
    isLightMode,
    persona,
    isPublicProfileView,
    isProfileView,
    viewingCreator,
    isMartView,
    isAwardsView,
    isOpportunitiesView,
    isWhyAoView,
    isNewsRoomView,
    isAcademiaView,
    isHomeView,
    isAlertsView,
    isDiscoverView,
    isCirclesView,
    isArtEncyclopediaView,
    isAdminView,
    isNotFoundView,
  ]);

  const hideTopNavbar =
    isPublicProfileView ||
    isMartView ||
    isAwardsView ||
    isOpportunitiesView ||
    isWhyAoView ||
    isNewsRoomView ||
    isAlertsView ||
    isArtEncyclopediaView;

  return (
    <div
      className={`min-h-screen w-full flex flex-col font-sans transition-colors duration-300 ${
        isLightMode
          ? 'text-slate-900 selection:bg-stone-200 selection:text-slate-900'
          : 'text-neutral-100 selection:bg-cyan-500 selection:text-black'
      }`}
      style={{ backgroundColor: canvasColor }}
    >
      {/* Top Bar Navigation (Blocked when an independent landing page header is in function) */}
      {!hasIndependentHeader && <Navbar />}

      {/* Main View Router */}
      <main
        className={`flex-1 w-full ${hasIndependentHeader ? 'pt-0' : 'pt-[91px] sm:pt-[106px]'}`}
        style={{ backgroundColor: canvasColor }}
      >
        <ChunkErrorBoundary resetKey={`${currentView}-${activeProfileTab}-${selectedCreatorId || ''}`}>
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center p-8 text-xs font-medium text-slate-500">
                Loading ArtistOcean workspace...
              </div>
            }
          >
            {currentView === 'landing' && <LandingPage />}
            {currentView === 'academia' && <AcademiaView />}
            {currentView === 'home' && <HomeFeed />}
            {currentView === 'mart' && <AOMartPage />}
            {currentView === 'profile' && <CreatorProfile />}
            {currentView === 'discover' && <DiscoverView />}
            {(currentView === 'circles' || currentView === 'circle-detail') && <CirclesView />}
            {currentView === 'alerts' && <AlertsPage />}
            {currentView === 'awards' && <AOAwardsPage />}
            {currentView === 'opportunities' && <AOOpportunitiesPage />}
            {currentView === 'why-ao' && <WhyArtistOceanPage />}
            {currentView === 'newsroom' && <AONewsRoomPage />}
            {currentView === 'art-encyclopedia' && <ArtEncyclopediaPage />}
            {currentView === 'admin' && <AdminPanel />}
            {currentView === 'not-found' && <NotFoundView />}
          </Suspense>
        </ChunkErrorBoundary>
      </main>

      {/* Footer (AO Mart provides its own dedicated brand footer) - Hidden on mobile */}
      {!isMartView && (
        <div className="hidden md:block">
          <Footer />
        </div>
      )}

      {/* Mobile Version Footer (Strictly mobile version only across all pages) */}
      {!isMartView && (
        <div
          className={`md:hidden px-4 bg-[#F8F6F1] border-t border-stone-200/90 text-center space-y-2 ${
            showMobileBottomNav ? 'pt-5 pb-[84px]' : 'py-5 safe-area-bottom'
          }`}
        >
          {activeApkRelease && (
            <div>
              <a
                href={activeApkRelease.downloadUrl}
                download={activeApkRelease.fileName}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-950 transition-colors"
                title={`Download ${activeApkRelease.appName} v${activeApkRelease.version} APK`}
              >
                <Smartphone className="h-3.5 w-3.5 text-emerald-700" />
                <span>Download Android App (v{activeApkRelease.version})</span>
                <Download className="h-3.5 w-3.5 text-emerald-700" />
              </a>
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs text-slate-700 font-medium">
              Artistocean · Universal Creative Identity
            </p>
            <p className="text-[11px] text-slate-500 leading-tight">
              © 2026 Artistocean. Dedicated to independent creators across every discipline.
            </p>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Thumb-Zone Anchor on Core App Views) */}
      {showMobileBottomNav && <MobileBottomNav />}

      {/* Mobile Top Navigation Menu Drawer (Rendered at root outside header stacking context) */}
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* Modals & Overlays (mounted on demand) */}
      <ChunkErrorBoundary resetKey={`${activeModal || 'none'}-${selectedCreation?.id || ''}`} silent>
        <Suspense fallback={null}>
          {activeModal === 'onboarding' && <OnboardingModal />}
          {activeModal === 'verification' && <VerificationModal />}
          {activeModal === 'prime' && <PrimeModal />}
          {Boolean(selectedCreation) && <CreationModal />}
          {activeModal === 'create-creation' && <CreateCreationModal />}
          {activeModal === 'create-post' && <PostComposerModal />}
          {activeModal === 'share-profile' && <ShareProfileModal />}
          {activeModal === 'login' && <LoginModal />}
          {activeModal === 'create-band' && <CreateBandModal />}
          {activeModal === 'customer-support' && <CustomerSupportModal />}
          {(isChatOpen || primeChatPromptOpen) && <ChatModal />}
          {!currentUser && !isAdmin && <ArtistSignupOfferModal />}
          {currentUser && !isAdmin && <BasicUpgradeOfferModal />}
        </Suspense>
      </ChunkErrorBoundary>

      {/* Global Floating Scroll-to-Top Arrow Button (Bottom-Right Across All Pages) */}
      <ScrollToTopButton
        hasMobileBottomNav={showMobileBottomNav}
        variant={
          isExplorerPublicProfile
            ? 'mart'
            : isPublicProfileView
            ? 'public-profile'
            : isAwardsView
            ? 'awards'
            : isMartView
            ? 'mart'
            : 'default'
        }
      />

      <UnsavedProfileBanner aboveBottomNav={showMobileBottomNav} />

      {/* Toast Notification (Maritime Navy Folio Standard) */}
      {toastMessage && (
        <div
          className={`fixed ${
            showMobileBottomNav ? 'bottom-[76px] md:bottom-6' : 'bottom-5 md:bottom-6'
          } left-4 right-4 sm:left-auto sm:right-6 z-[130] overflow-hidden rounded-2xl border border-[#0E7490]/40 bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text shadow-[0_18px_40px_-14px_rgba(11,30,56,0.5)] animate-in slide-in-from-bottom-3 duration-200 sm:max-w-sm`}
        >
          <div className="h-[2.5px] w-full bg-gradient-to-r from-[#0E7490] via-[#38BDF8] to-[#F59E0B]" aria-hidden="true" />
          <div className="px-4 py-3 text-xs font-semibold text-[#FFFFFF] onboarding-white-text">
            {toastMessage}
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
