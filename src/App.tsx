/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { HomeFeed } from './components/HomeFeed';
import { CreatorProfile } from './components/CreatorProfile';
import { DiscoverView } from './components/DiscoverView';
import { CirclesView } from './components/CirclesView';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';

// Modals
import { OnboardingModal } from './components/OnboardingModal';
import { VerificationModal } from './components/VerificationModal';
import { PrimeModal } from './components/PrimeModal';
import { CreationModal } from './components/CreationModal';
import { CreateCreationModal } from './components/CreateCreationModal';
import { CreateCircleModal } from './components/CreateCircleModal';
import { PostComposerModal } from './components/PostComposerModal';
import { ShareProfileModal } from './components/ShareProfileModal';
import { ChatModal } from './components/ChatModal';

const AppContent: React.FC = () => {
  const { currentView, toastMessage, currentUser } = useApp();
  const isGuest = !currentUser;

  return (
    <div
      className={`min-h-screen text-neutral-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black transition-colors duration-500 ${
        isGuest
          ? 'bg-[#060c18] bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(14,116,144,0.18),transparent_65%)]'
          : 'bg-[#0b0c0e] bg-[radial-gradient(ellipse_80%_40%_at_50%_0%,rgba(255,255,255,0.03),transparent_50%)]'
      }`}
    >
      {/* Top Bar Contract compliant Navigation */}
      <Navbar />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'landing' && <LandingPage />}
        {currentView === 'home' && <HomeFeed />}
        {currentView === 'profile' && <CreatorProfile />}
        {currentView === 'discover' && <DiscoverView />}
        {(currentView === 'circles' || currentView === 'circle-detail') && <CirclesView />}
        {currentView === 'admin' && <AdminPanel />}
      </main>

      {/* Footer */}
      <Footer />

      {/* Modals & Overlays */}
      <OnboardingModal />
      <VerificationModal />
      <PrimeModal />
      <CreationModal />
      <CreateCreationModal />
      <CreateCircleModal />
      <PostComposerModal />
      <ShareProfileModal />
      <ChatModal />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-3 text-xs font-semibold text-white shadow-2xl animate-in slide-in-from-bottom-3 duration-200">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyan-400" />
            <span>{toastMessage}</span>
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
