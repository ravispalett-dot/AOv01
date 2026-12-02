/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { HomeFeed } from './components/HomeFeed';
import { CreatorProfile } from './components/CreatorProfile';
import { DiscoverView } from './components/DiscoverView';
import { CirclesView } from './components/CirclesView';
import { AdminPanel } from './components/AdminPanel';
import { AcademiaView } from './components/AcademiaView';
import { AlertsPage } from './components/AlertsPage';
import { AOMartPage } from './components/AOMartPage';
import { AOAwardsPage } from './components/AOAwardsPage';
import { AOOpportunitiesPage } from './components/AOOpportunitiesPage';
import { WhyArtistOceanPage } from './components/WhyArtistOceanPage';
import { AONewsRoomPage } from './components/AONewsRoomPage';
import { ArtEncyclopediaPage } from './components/ArtEncyclopediaPage';
import { Footer } from './components/Footer';
import { MobileNavDrawer } from './components/MobileNavDrawer';
import { ScrollToTopButton } from './components/ScrollToTopButton';

// Modals
import { OnboardingModal } from './components/OnboardingModal';
import { VerificationModal } from './components/VerificationModal';
import { PrimeModal } from './components/PrimeModal';
import { CreationModal } from './components/CreationModal';
import { CreateCreationModal } from './components/CreateCreationModal';
import { PostComposerModal } from './components/PostComposerModal';
import { ShareProfileModal } from './components/ShareProfileModal';
import { LoginModal } from './components/LoginModal';
import { DemoProfilesModal } from './components/DemoProfilesModal';
import { CreateBandModal } from './components/CreateBandModal';
import { ChatModal } from './components/ChatModal';
import { ArtistSignupOfferModal } from './components/ArtistSignupOfferModal';

import { getUserPersona } from './utils/userPersona';
import {
  upsertCanonicalLink,
  upsertJsonLdScript,
  upsertMetaTag,
} from './utils/seoHeadSync';
import { buildAbsoluteUrl, sanitizeMetaText } from './data/artopediaSeoEngine';

const AppContent: React.FC = () => {
  const { currentView, activeProfileTab, toastMessage, currentUser, activeProfile, creators, selectedCreatorId, isMobileMenuOpen, setIsMobileMenuOpen } = useApp();
  const viewingCreator = creators.find((c) => c.id === selectedCreatorId) || activeProfile || creators[0];
  const isProfileView = currentView === 'profile';
  const isBandProfileView = Boolean(
    viewingCreator &&
    (viewingCreator.profileType === 'Music Band / Ensemble' || Boolean(viewingCreator.bandDetails))
  );
  const isPublicProfileView =
    isProfileView &&
    Boolean(viewingCreator) &&
    !isBandProfileView &&
    (!currentUser || activeProfileTab === 'public-profile');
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
  const isLightMode = !currentUser || isProfileView || isLandingView || isHomeView || isDiscoverView || isCirclesView || isAcademiaView || isAlertsView || isMartView || isAwardsView || isOpportunitiesView || isWhyAoView || isNewsRoomView || isArtEncyclopediaView || isAdminView;

  const activeUserType =
    activeProfile?.userType ||
    creators.find((c) => c.id === currentUser?.profileId || c.userId === currentUser?.id)?.userType ||
    (currentUser ? 'Art Explorer' : null);
  const persona = getUserPersona(activeUserType);

  let canvasColor = '#F8F6F1';
  if (isPublicProfileView) {
    canvasColor = '#FAF3E0';
  } else if (isAdminView) {
    canvasColor = '#F8F6F1';
  } else if (isAwardsView) {
    canvasColor = '#26040C';
  } else if (isMartView || isOpportunitiesView || isWhyAoView || isNewsRoomView || isArtEncyclopediaView || isAlertsView) {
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
    } else if (isAlertsView || isHomeView || isProfileView) {
      pageTitle = 'Member Workspace — ArtistOcean';
      pageDescription = 'Private ArtistOcean member workspace, alerts, and studio account settings.';
    }

    const isPrivateNonIndexable =
      isAdminView || isAlertsView || isHomeView || (isProfileView && !isPublicProfileView);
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
  ]);

  const hideTopNavbar =
    isPublicProfileView ||
    isMartView ||
    isAwardsView ||
    isOpportunitiesView ||
    isWhyAoView ||
    isNewsRoomView ||
    isAlertsView;

  return (
    <div
      className={`min-h-screen w-full flex flex-col font-sans transition-colors duration-300 ${
        isLightMode
          ? 'text-slate-900 selection:bg-stone-200 selection:text-slate-900'
          : 'text-neutral-100 selection:bg-cyan-500 selection:text-black'
      }`}
      style={{ backgroundColor: canvasColor }}
    >
      {/* Top Bar Navigation (Hidden on standalone Public Profile, AO Mart, AO Awards, Artist Jobs, Why Artist Ocean, News Rooms, and Account Alerts) */}
      {!hideTopNavbar && <Navbar />}

      {/* Main View Router */}
      <main className="flex-1 w-full" style={{ backgroundColor: canvasColor }}>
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
      </main>

      {/* Footer (AO Mart provides its own dedicated brand footer) */}
      {!isMartView && <Footer />}

      {/* Mobile Top Navigation Menu Drawer (Rendered at root outside header stacking context) */}
      {!hideTopNavbar && (
        <MobileNavDrawer
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Modals & Overlays */}
      <OnboardingModal />
      <VerificationModal />
      <PrimeModal />
      <CreationModal />
      <CreateCreationModal />
      <PostComposerModal />
      <ShareProfileModal />
      <LoginModal />
      <DemoProfilesModal />
      <CreateBandModal />
      <ChatModal />
      <ArtistSignupOfferModal />

      {/* Global Floating Scroll-to-Top Arrow Button (Bottom-Right Across All Pages) */}
      <ScrollToTopButton
        variant={
          isPublicProfileView
            ? 'public-profile'
            : isAwardsView
            ? 'awards'
            : isMartView
            ? 'mart'
            : 'default'
        }
      />

      {/* Toast Notification (Maritime Navy Folio Standard) */}
      {toastMessage && (
        <div className="fixed bottom-20 right-5 sm:right-6 z-[130] overflow-hidden rounded-2xl border border-[#0E7490]/40 bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text shadow-[0_18px_40px_-14px_rgba(11,30,56,0.5)] animate-in slide-in-from-bottom-3 duration-200 max-w-sm">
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
