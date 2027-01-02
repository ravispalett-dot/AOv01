import React from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  Download,
  Headphones,
  LogIn,
  ShieldAlert,
  Smartphone,
  UserCheck,
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { useActiveApkRelease } from '../utils/useActiveApkRelease';

export const Footer: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    openNewsRoom,
    isAdmin,
    currentUser,
    setActiveModal,
    openAOMartFromMainMenu,
  } = useApp();

  const isAwardsTheme = currentView === 'awards';
  const { activeRelease: activeApkRelease } = useActiveApkRelease();

  const navigateAndScrollTop = (view: Parameters<typeof setCurrentView>[0]) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Explicit hex colors prevent `.logged-out-light` overrides and guarantee WCAG AA/AAA contrast
  const surfaceClass = isAwardsTheme
    ? 'bg-gradient-to-b from-[#340510] via-[#26040C] to-[#190208] border-[#F7DCE2]/15'
    : 'bg-gradient-to-b from-[#071A48] via-[#051232] to-[#030A1F] border-[#FFFFFF]/12';

  const topAccentLineClass = isAwardsTheme
    ? 'from-transparent via-[#FDE68A]/55 to-transparent'
    : 'from-transparent via-[#38BDF8]/60 to-transparent';

  const dividerClass = isAwardsTheme ? 'border-[#F7DCE2]/15' : 'border-[#FFFFFF]/14';
  const kickerClass = isAwardsTheme
    ? 'text-xs font-bold uppercase tracking-[0.2em] text-[#FDE68A]'
    : 'text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC]';
  const mutedTextClass = isAwardsTheme ? 'text-[#E8C5CE]' : 'text-[#B8D0F2]';
  const subtleTextClass = isAwardsTheme ? 'text-[#C99AA6]' : 'text-[#8AA8D6]';

  const navLinkClass = (active = false) =>
    `group inline-flex items-center gap-1 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
      active
        ? 'font-bold text-[#FFFFFF] onboarding-white-text'
        : isAwardsTheme
        ? 'text-[#F2D5DC] hover:text-[#FFFFFF]'
        : 'text-[#C9DDF8] hover:text-[#FFFFFF]'
    }`;

  return (
    <footer className={`relative overflow-hidden border-t transition-colors duration-300 ${surfaceClass}`}>
      {/* Signature Atelier Top Accent Ribbon */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 ${
          isAwardsTheme
            ? `h-px bg-gradient-to-r ${topAccentLineClass}`
            : 'h-[3px] bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]'
        }`}
        aria-hidden="true"
      />

      {/* Quiet Architectural Ocean Horizon Wave */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full opacity-[0.06]"
        aria-hidden="true"
      >
        <path
          d="M0 100 Q360 45 720 95 T1440 70 L1440 160 L0 160 Z"
          fill={isAwardsTheme ? '#FDE68A' : '#38BDF8'}
        />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-7 pb-5 sm:pt-8 sm:pb-6">
        {/* ================================================================= */}
        {/* COMPACT 3-COLUMN DIRECTORY (LOGO, AO MART, PROGRAMS & CONTROLS)   */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Column 1: Artist Ocean Logo & Compact AO Mart Card (5 cols) */}
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => navigateAndScrollTop('landing')}
                className="inline-flex items-center text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-lg transition-transform hover:scale-[1.01]"
                aria-label="Artistocean Home"
              >
                <ArtistOceanLogo isDark={true} size="md" showText={true} />
              </button>
            </div>

            <button
              type="button"
              onClick={openAOMartFromMainMenu}
              className={`group w-full max-w-md flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                isAwardsTheme
                  ? 'border-[#F7DCE2]/18 bg-[#FFFFFF]/[0.05] hover:bg-[#FFFFFF]/[0.09] hover:border-[#FDE68A]/45'
                  : 'border-[#FFFFFF]/14 bg-[#FFFFFF]/[0.05] hover:bg-[#FFFFFF]/[0.09] hover:border-[#38BDF8]/45'
              }`}
              title="Visit AO Mart — Curated Art Marketplace"
              aria-label="Visit AO Mart Marketplace"
            >
              <div className="space-y-1 min-w-0">
                <img
                  src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                  alt="AO Mart"
                  className="h-6 sm:h-7 w-auto object-contain block brightness-0 invert opacity-95"
                />
                <p className={`text-xs truncate ${mutedTextClass}`}>
                  Original artworks &amp; editions direct from artists.
                </p>
              </div>
              <span
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                  isAwardsTheme
                    ? 'border-[#F7DCE2]/25 bg-[#FFFFFF]/10 text-[#FFFFFF]'
                    : 'border-[#FFFFFF]/20 bg-[#FFFFFF]/10 text-[#FFFFFF]'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>

          {/* Column 2: Programs & Ecosystem — Compact 2-Column Grid (4 cols) */}
          <div className="md:col-span-4 space-y-3">
            <h3 className={kickerClass}>Programs &amp; Ecosystem</h3>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('awards')}
                  className={navLinkClass(currentView === 'awards')}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    AO Awards
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('opportunities')}
                  className={navLinkClass(currentView === 'opportunities')}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    Artist Jobs
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    openNewsRoom();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={navLinkClass(currentView === 'newsroom')}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    News Rooms
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('why-ao')}
                  className={navLinkClass(currentView === 'why-ao')}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    Why Artist Ocean?
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openAOMartFromMainMenu}
                  className={navLinkClass(false)}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    AO Mart
                  </span>
                  <ArrowUpRight className="h-3 w-3 opacity-70" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('alerts')}
                  className={navLinkClass(currentView === 'alerts')}
                >
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    Account Alerts
                  </span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('art-encyclopedia')}
                  className={navLinkClass(currentView === 'art-encyclopedia')}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
                  <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                    Artopedia
                  </span>
                </button>
              </li>
              {activeApkRelease && (
                <li>
                  <a
                    href={activeApkRelease.downloadUrl}
                    download={activeApkRelease.fileName}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={navLinkClass(false)}
                    title={`Download ${activeApkRelease.appName} v${activeApkRelease.version} APK`}
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
                    <span className="group-hover:underline underline-offset-4 decoration-[#FFFFFF]/40">
                      Download Android App
                    </span>
                    <Download className="h-3 w-3 opacity-80 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Column 3: Community & Account Access (3 cols) */}
          <div className="md:col-span-3 space-y-3">
            <h3 className={kickerClass}>Community &amp; Access</h3>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => navigateAndScrollTop('discover')}
                className={`group w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isAwardsTheme
                    ? 'border-[#F7DCE2]/30 bg-[#FFFFFF]/[0.08] hover:bg-[#FFFFFF]/[0.15]'
                    : 'border-[#38BDF8]/35 bg-[#38BDF8]/[0.10] hover:bg-[#38BDF8]/[0.18]'
                }`}
                title="Discover verified creators across all disciplines"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Compass
                    className={`h-4 w-4 shrink-0 ${
                      isAwardsTheme ? 'text-[#FDE68A]' : 'text-[#7DD3FC]'
                    }`}
                  />
                  <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate">
                    Explore Creators
                  </span>
                </div>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    isAwardsTheme ? 'text-[#FDE68A]' : 'text-[#7DD3FC]'
                  }`}
                />
              </button>

              {!currentUser ? (
                <button
                  type="button"
                  onClick={() => setActiveModal('login')}
                  className={`group w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isAwardsTheme
                      ? 'border-[#F7DCE2]/25 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                      : 'border-[#FFFFFF]/20 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <LogIn className="h-4 w-4 text-[#7DD3FC] shrink-0" />
                    <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate">
                      Member Sign In
                    </span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              ) : isAdmin ? (
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('admin')}
                  className={`group w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isAwardsTheme
                      ? 'border-[#FDE68A]/30 bg-[#FDE68A]/[0.08] hover:bg-[#FDE68A]/[0.15]'
                      : 'border-[#F59E0B]/30 bg-[#F59E0B]/[0.09] hover:bg-[#F59E0B]/[0.16]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldAlert className="h-4 w-4 text-[#FDE68A] shrink-0" />
                    <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate">
                      Admin Console
                    </span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigateAndScrollTop('profile')}
                  className={`group w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                    isAwardsTheme
                      ? 'border-[#F7DCE2]/25 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                      : 'border-[#FFFFFF]/20 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <UserCheck className="h-4 w-4 text-[#7DD3FC] shrink-0" />
                    <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate">
                      My Artist Workspace
                    </span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveModal('customer-support')}
                className={`group w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                  isAwardsTheme
                    ? 'border-[#F7DCE2]/25 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                    : 'border-[#FFFFFF]/20 bg-[#FFFFFF]/[0.06] hover:bg-[#FFFFFF]/[0.12]'
                }`}
                title="Open AO Customer Support form"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Headphones
                    className={`h-4 w-4 shrink-0 ${
                      isAwardsTheme ? 'text-[#FDE68A]' : 'text-[#7DD3FC]'
                    }`}
                  />
                  <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] onboarding-white-text truncate">
                    AO Customer Support
                  </span>
                </div>
                <ArrowUpRight
                  className={`h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    isAwardsTheme ? 'text-[#FDE68A]' : 'text-[#7DD3FC]'
                  }`}
                />
              </button>
            </div>

            <p className={`text-[11px] leading-relaxed ${subtleTextClass}`}>
              ArtistOcean connects independent artists, educators, and cultural patrons worldwide.
            </p>
          </div>
        </div>

        {/* Copyright Text Positioned Above the Bottom Separator */}
        <div className={`mt-6 pb-3 border-b ${dividerClass}`}>
          <p className={`text-xs text-center sm:text-left ${subtleTextClass}`}>
            © 2026 Artistocean. Dedicated to independent creators across every discipline.
          </p>
        </div>
      </div>
    </footer>
  );
};
