import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Compass,
  Newspaper,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';

export const Footer: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    openNewsRoom,
    setIsAdmin,
    resetToDefaults,
    deleteAllUserData,
    isArtExplorer,
    currentUser,
    showToast,
  } = useApp();

  const isLightMode =
    !currentUser ||
    isArtExplorer ||
    currentView === 'landing' ||
    currentView === 'home' ||
    currentView === 'profile' ||
    currentView === 'discover' ||
    currentView === 'circles' ||
    currentView === 'circle-detail' ||
    currentView === 'academia' ||
    currentView === 'alerts' ||
    currentView === 'awards' ||
    currentView === 'opportunities' ||
    currentView === 'why-ao' ||
    currentView === 'newsroom' ||
    currentView === 'admin';

  const headingClass = isLightMode
    ? 'text-[11px] font-bold uppercase tracking-[0.18em] text-slate-900'
    : 'text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-100';

  const linkClass = (active = false) =>
    `inline-flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
      active
        ? isLightMode
          ? 'font-bold text-slate-950'
          : 'font-bold text-white'
        : isLightMode
        ? 'text-slate-600 hover:text-slate-950'
        : 'text-neutral-400 hover:text-white'
    }`;

  return (
    <footer
      className={`border-t transition-colors duration-300 ${
        isLightMode
          ? 'border-slate-200 bg-white text-slate-600'
          : 'border-neutral-850 text-neutral-400'
      }`}
      style={{ backgroundColor: isLightMode ? '#ffffff' : 'var(--canvas-bg, #0b0c0e)' }}
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Artist Ocean Identity & AO Mart Brand Cross-Link (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setCurrentView('landing')}
                className="inline-flex items-center text-left cursor-pointer focus:outline-none"
                aria-label="Artistocean Home"
              >
                <ArtistOceanLogo isDark={!isLightMode} size="md" showText={true} />
              </button>
              <p
                className={`text-sm leading-relaxed max-w-sm ${
                  isLightMode ? 'text-slate-600' : 'text-neutral-400'
                }`}
              >
                Your Creative Identity. All in one ocean. A unified ecosystem for independent artists, performing ensembles, academies, and patrons worldwide.
              </p>
            </div>

            {/* Official AO Mart Logo & Cross-Link Module */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('mart')}
                className={`group w-full max-w-sm flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-all cursor-pointer ${
                  isLightMode
                    ? 'border-slate-200 bg-slate-50/80 hover:border-slate-400 hover:bg-slate-100/80'
                    : 'border-neutral-800 bg-neutral-900/60 hover:border-neutral-600 hover:bg-neutral-900'
                }`}
                title="Visit AO Mart — Official Curated Marketplace by Artistocean"
                aria-label="Visit AO Mart Marketplace"
              >
                <div className="space-y-1.5 min-w-0">
                  <img
                    src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                    alt="AO Mart"
                    className={`h-7 sm:h-8 w-auto object-contain block ${
                      !isLightMode ? 'brightness-0 invert opacity-95' : ''
                    }`}
                  />
                  <p
                    className={`text-xs leading-snug ${
                      isLightMode ? 'text-slate-500' : 'text-neutral-400'
                    }`}
                  >
                    Official curated marketplace for original artworks &amp; studio editions
                  </p>
                </div>
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    isLightMode
                      ? 'border-slate-200 bg-white text-slate-900'
                      : 'border-neutral-700 bg-neutral-800 text-white'
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>

          {/* Column 2: Explore Artistocean (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className={headingClass}>Explore AO</h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('landing')}
                  className={linkClass(currentView === 'landing')}
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('home')}
                  className={linkClass(currentView === 'home')}
                >
                  AO Wall
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('discover')}
                  className={linkClass(currentView === 'discover')}
                >
                  Explore Artists
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('circles')}
                  className={linkClass(currentView === 'circles' || currentView === 'circle-detail')}
                >
                  My Circles
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('academia')}
                  className={linkClass(currentView === 'academia')}
                >
                  Art Schools
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Programs & Commerce (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className={headingClass}>Programs &amp; Commerce</h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('awards')}
                  className={linkClass(currentView === 'awards')}
                >
                  <Award
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLightMode ? 'text-amber-600' : 'text-amber-400'
                    }`}
                  />
                  <span>AO Awards</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('opportunities')}
                  className={linkClass(currentView === 'opportunities')}
                >
                  <Briefcase
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLightMode ? 'text-cyan-700' : 'text-cyan-400'
                    }`}
                  />
                  <span>AO Job Opportunities</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openNewsRoom()}
                  className={linkClass(currentView === 'newsroom')}
                >
                  <Newspaper
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLightMode ? 'text-rose-600' : 'text-rose-400'
                    }`}
                  />
                  <span>News Rooms</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('why-ao')}
                  className={linkClass(currentView === 'why-ao')}
                >
                  <Compass
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isLightMode ? 'text-[#0A2566]' : 'text-sky-400'
                    }`}
                  />
                  <span>Why Artist Ocean?</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('mart')}
                  className={linkClass(false)}
                >
                  <span>AO Mart Storefront</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('alerts')}
                  className={linkClass(currentView === 'alerts')}
                >
                  Account Alerts
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Platform & Controls (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className={headingClass}>Platform</h4>
            <ul className="space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdmin(true);
                    setCurrentView('admin');
                  }}
                  className={`inline-flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
                    isLightMode
                      ? 'text-amber-700 hover:text-amber-900 font-medium'
                      : 'text-amber-400 hover:text-amber-300 font-medium'
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>Admin Console</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={resetToDefaults}
                  className={`inline-flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
                    isLightMode
                      ? 'text-slate-500 hover:text-slate-900'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                  title="Reset state to initial sample data"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                  <span>Reset Data</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    deleteAllUserData();
                    showToast('All user data deleted. Clean baseline ready.');
                  }}
                  className={`inline-flex items-center gap-1.5 text-sm transition-colors cursor-pointer ${
                    isLightMode
                      ? 'text-rose-600 hover:text-rose-800'
                      : 'text-rose-400 hover:text-rose-300'
                  }`}
                  title="Delete all user data and clear all client storage"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Delete All User Data</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Ecosystem Strip */}
        <div
          className={`mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
            isLightMode
              ? 'border-slate-200 text-slate-500'
              : 'border-neutral-850 text-neutral-500'
          }`}
        >
          <p>© 2026 Artistocean. Dedicated to independent creators across every discipline.</p>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setCurrentView('awards')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors cursor-pointer' : 'hover:text-white transition-colors cursor-pointer'}
            >
              AO Awards
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCurrentView('opportunities')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors cursor-pointer' : 'hover:text-white transition-colors cursor-pointer'}
            >
              AO Job Opportunities
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => openNewsRoom()}
              className={isLightMode ? 'hover:text-slate-900 transition-colors cursor-pointer' : 'hover:text-white transition-colors cursor-pointer'}
            >
              News Rooms
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCurrentView('why-ao')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors cursor-pointer' : 'hover:text-white transition-colors cursor-pointer'}
            >
              Why Artist Ocean?
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCurrentView('mart')}
              className={isLightMode ? 'hover:text-slate-900 transition-colors cursor-pointer' : 'hover:text-white transition-colors cursor-pointer'}
            >
              AO Mart
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
