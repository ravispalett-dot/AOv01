import React from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { CreatorCard } from './CreatorCard';
import { ART_DISCIPLINES } from './OnboardingModal';
import {
  Sparkles,
  ArrowRight,
  Globe2,
  FolderGit2,
  Users2,
  Fingerprint,
  Compass,
  MessageCircle,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const {
    setCurrentView,
    setActiveModal,
    creators,
    navigateToProfile,
    openChatWithCreator,
    currentUser,
    setWallSearchQuery,
    isArtExplorer,
  } = useApp();
  const isLoggedOut = !currentUser || isArtExplorer;
  const canvasColor = isLoggedOut ? '#ffffff' : '#0b0c0e';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isLoggedOut ? 'text-slate-900' : 'text-neutral-100'
      }`}
      style={{ backgroundColor: canvasColor }}
    >
      {/* Hero Section with Ocean Reflection Backdrop */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Ocean Reflection Background Image Container with Live Animated Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className={`h-full w-full object-cover object-center scale-105 transition-opacity duration-300 ${
              isLoggedOut ? 'opacity-20 mix-blend-multiply' : 'opacity-25 mix-blend-screen'
            }`}
          />

          {/* Real Fluid Animated Waves Canvas */}
          <OceanWavesCanvas />

          {/* Depth Scrims for text contrast and seamless fade into background */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background: isLoggedOut
                ? 'linear-gradient(to bottom, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.7) 60%, #ffffff 100%)'
                : 'linear-gradient(to bottom, rgba(11, 12, 14, 0.85) 0%, rgba(11, 12, 14, 0.4) 50%, #0b0c0e 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background: isLoggedOut
                ? 'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.12), transparent, rgba(255, 255, 255, 0.95))'
                : 'radial-gradient(ellipse at center, rgba(6, 182, 212, 0.15), transparent, rgba(11, 12, 14, 0.9))',
            }}
          />
        </div>

        {/* Subtle background glow */}
        <div
          className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full blur-[130px] pointer-events-none z-0 ${
            isLoggedOut ? 'bg-sky-400/20' : 'bg-cyan-500/15'
          }`}
        />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs mb-8 backdrop-blur-md shadow-md ${
              isLoggedOut
                ? 'border border-cyan-300/80 bg-white/90 text-cyan-900 shadow-cyan-100/60'
                : 'border border-cyan-500/30 bg-neutral-900/80 text-neutral-300 shadow-cyan-950/40'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${isLoggedOut ? 'bg-cyan-600' : 'bg-cyan-400'}`} />
            <span className="font-medium">The Creative Identity Platform</span>
          </div>

          <h1
            className={`font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.08] text-balance ${
              isLoggedOut ? 'text-slate-900 drop-shadow-sm' : 'text-white drop-shadow-md'
            }`}
          >
            Your Creative Identity.
            <br />
            <span
              className={
                isLoggedOut
                  ? 'bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent'
                  : 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 bg-clip-text text-transparent'
              }
            >
              All in one ocean.
            </span>
          </h1>

          <p
            className={`mt-6 text-lg sm:text-xl max-w-2xl mx-auto font-normal leading-relaxed text-balance ${
              isLoggedOut ? 'text-slate-600' : 'text-neutral-300 drop-shadow-sm'
            }`}
          >
            Build your artist profile, showcase your creations and connect with creators around the world.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                if (isArtExplorer) {
                  navigateToProfile('creator-ashwini');
                } else {
                  setActiveModal('onboarding');
                }
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-7 py-3.5 text-sm font-bold text-neutral-950 transition-all hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/25 active:scale-[0.98]"
            >
              <span>{isArtExplorer ? 'View My Explorer Profile' : 'Create Your Profile'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => setCurrentView('discover')}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl backdrop-blur-md px-7 py-3.5 text-sm font-semibold transition-colors ${
                isLoggedOut
                  ? 'border border-slate-300 bg-white/95 text-slate-800 hover:border-slate-400 hover:bg-slate-50 shadow-sm'
                  : 'border border-neutral-700/80 bg-neutral-900/90 text-neutral-100 hover:border-neutral-600 hover:bg-neutral-800'
              }`}
            >
              <Compass className={`h-4 w-4 ${isLoggedOut ? 'text-cyan-600' : 'text-cyan-400'}`} />
              <span>Explore Artists</span>
            </button>
          </div>

          <p className={`mt-4 text-xs ${isLoggedOut ? 'text-slate-500' : 'text-neutral-500'}`}>
            Reach a beautiful public profile in ~5 minutes · Free to join
          </p>
        </div>
      </section>

      {/* Creative Category Showcase - Diverse Disciplines (Taken directly from Signup application onboarding process) */}
      <section
        className={`border-y py-16 sm:py-20 transition-colors ${
          isLoggedOut
            ? 'bg-slate-50/80 border-slate-200'
            : 'bg-[#0a0d14] border-[#1d2333]'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-cyan-500 bg-cyan-500/10 border border-cyan-500/20 mb-2.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Diverse Disciplines</span>
              </div>
              <h2
                className={`font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight ${
                  isLoggedOut ? 'text-slate-900' : 'text-white'
                }`}
              >
                A Home for Every Creator
              </h2>
            </div>
            <p
              className={`text-xs sm:text-sm max-w-md ${
                isLoggedOut ? 'text-slate-600' : 'text-neutral-400'
              }`}
            >
              Whether you are an independent lyricist in Bengaluru or a documentary filmmaker in Mumbai, your work belongs here.
            </p>
          </div>

          {/* Disciplines Grid directly from Signup Onboarding Process */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-4">
            {ART_DISCIPLINES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.category}
                  onClick={() => {
                    setWallSearchQuery(cat.category);
                    setCurrentView('discover');
                  }}
                  className={`group relative flex flex-col p-4 sm:p-5 rounded-2xl text-left transition-all duration-200 hover:-translate-y-1 overflow-hidden border ${
                    isLoggedOut
                      ? 'bg-white border-slate-200 hover:border-cyan-500 hover:shadow-lg'
                      : 'bg-[#111522] border-[#202738] hover:border-cyan-500/50 hover:bg-[#141a2a] hover:shadow-xl'
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 group-hover:scale-110 ${cat.accentBg} ${cat.accentText} border border-white/5`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <h3
                    className={`font-display text-sm sm:text-base font-bold transition-colors ${
                      isLoggedOut
                        ? 'text-slate-900 group-hover:text-cyan-700'
                        : 'text-white group-hover:text-cyan-300'
                    }`}
                  >
                    {cat.name}
                  </h3>

                  <p
                    className={`text-[11px] mt-1 leading-snug line-clamp-2 flex-1 ${
                      isLoggedOut ? 'text-slate-500' : 'text-neutral-400'
                    }`}
                  >
                    {cat.subtitle}
                  </p>

                  <div
                    className={`mt-3.5 pt-2.5 border-t flex items-center justify-between text-[11px] font-semibold transition-colors ${
                      isLoggedOut
                        ? 'border-slate-100 text-slate-700 group-hover:text-cyan-700'
                        : 'border-white/[0.06] text-neutral-400 group-hover:text-cyan-300'
                    }`}
                  >
                    <span>Explore</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Artistocean? Section */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
              Why Artistocean?
            </h2>
            <p className="text-neutral-400 text-sm mt-3">
              Built on the principle of the Minimum Lovable Product. Fewer vanity distractions, pure creative reverence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center mb-4 border border-cyan-500/20">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  Your Identity
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  A permanent creative profile. Stage name, verified badges, experience, and artistic lineage in one canonical URL.
                </p>
              </div>
              <div className="mt-6 text-xs text-cyan-400/80 font-medium">
                No algorithm treadmill
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center mb-4 border border-sky-500/20">
                  <FolderGit2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  Your Showcase
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  Keep your work together. Audio tracks, gallery pieces, showreels, and manuscripts displayed side-by-side with high-res players.
                </p>
              </div>
              <div className="mt-6 text-xs text-sky-400/80 font-medium">
                Lossless media presentation
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-4 border border-indigo-500/20">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  Your Networks
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  Connect locally and globally. Automatic hierarchical geographic discovery across country, state, and city levels.
                </p>
              </div>
              <div className="mt-6 text-xs text-indigo-400/80 font-medium">
                Zero complex manual tagging
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/50 p-6 flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4 border border-emerald-500/20">
                  <Users2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  Your Community
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  Find people who create like you. Join genre circles, share unreleased demos, exchange feedback, and form collectives.
                </p>
              </div>
              <div className="mt-6 text-xs text-emerald-400/80 font-medium">
                Circles for real artists
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Creators Strip */}
      <section className="border-t border-neutral-850 bg-neutral-900/30 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Community Spotlight
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Creators already making waves
              </h2>
            </div>
            <button
              onClick={() => setCurrentView('discover')}
              className="mt-4 sm:mt-0 text-sm font-medium text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5"
            >
              <span>Explore all artists</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {creators.length === 0 ? (
            <div className="rounded-2xl border border-neutral-800 bg-neutral-900/40 p-10 text-center space-y-3">
              <Sparkles className="mx-auto h-8 w-8 text-cyan-400" />
              <h3 className="font-display font-bold text-white text-base">
                Be the Founding Creator on Artistocean
              </h3>
              <p className="text-xs text-neutral-400 max-w-sm mx-auto">
                No profiles have been registered yet. Create your verified identity and publish your creative portfolio today.
              </p>
              <button
                onClick={() => setActiveModal('onboarding')}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
              >
                <span>Create Your Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {creators.slice(0, 6).map((creator) => (
                <CreatorCard key={creator.id} creator={creator} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5-Minute Journey Banner */}
      <section className="py-20 border-t border-neutral-850">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
            The 5-Minute Journey to Your Live Profile
          </h2>
          <p className="text-neutral-400 text-sm max-w-xl mx-auto mb-10">
            A frictionless onboarding flow designed to get your first creation and creative identity in front of the world immediately.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-neutral-400 mb-10">
            <span className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white">1. Account</span>
            <span className="text-neutral-600">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white">2. Category</span>
            <span className="text-neutral-600">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white">3. Identity</span>
            <span className="text-neutral-600">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white">4. Socials</span>
            <span className="text-neutral-600">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-white">5. First Creation</span>
            <span className="text-neutral-600">→</span>
            <span className="px-3 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-semibold">🎉 Published Profile</span>
          </div>

          <button
            onClick={() => setActiveModal('onboarding')}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-8 py-3.5 text-sm font-semibold text-neutral-950 transition-all hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/25"
          >
            <Sparkles className="h-4 w-4" />
            <span>Start Building Your Profile</span>
          </button>
        </div>
      </section>
    </div>
  );
};
