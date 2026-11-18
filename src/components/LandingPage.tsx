import React from 'react';
import { useApp } from '../context/AppContext';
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
  LayoutGrid,
  Music,
  ChevronDown,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const {
    setCurrentView,
    setActiveModal,
    creators,
    navigateToProfile,
    currentUser,
    activeProfile,
    setWallSearchQuery,
    getArtistCreatedBand,
  } = useApp();

  const createdBand = getArtistCreatedBand();
  const currentProfile = activeProfile || creators.find((c) => c.id === currentUser?.profileId) || creators.find((c) => c.userId === currentUser?.id);
  const isArtist = currentProfile?.userType === 'Professional Artist';
  const isMusicDiscipline = Boolean(
    (currentProfile?.categories && currentProfile.categories.includes('Music')) ||
    (currentProfile?.primaryCategory === 'Music') ||
    (currentProfile?.artStyle && currentProfile.artStyle.toLowerCase().includes('music'))
  );
  const canCreateBand = isArtist && isMusicDiscipline;

  return (
    <div className="min-h-screen bg-white text-slate-900 transition-colors duration-300">
      {/* Hero Section with Ocean Reflection Backdrop - Full Screen Vertical Size */}
      <section className="relative overflow-hidden min-h-[calc(100vh-100px)] min-h-[calc(100dvh-100px)] md:min-h-[calc(100vh-104px)] md:min-h-[calc(100dvh-104px)] flex flex-col justify-center items-center py-10 sm:py-14 md:py-16 bg-white">
        {/* Ocean Reflection Background Image Container with Live Animated Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className="h-full w-full object-cover object-center scale-105 opacity-20 mix-blend-multiply transition-opacity duration-300"
          />

          {/* Real Fluid Animated Waves Canvas */}
          <OceanWavesCanvas forceLightMode={true} />

          {/* Depth Scrims for text contrast and seamless fade into background */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.7) 60%, #ffffff 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.12), transparent, rgba(255, 255, 255, 0.95))',
            }}
          />
        </div>

        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full blur-[130px] pointer-events-none z-0 bg-sky-400/20" />

        <div className="relative z-10 w-full px-4 text-center sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="inline-flex items-center gap-2 rounded-full px-4 py-1 text-xs mb-2 md:mb-2.5 backdrop-blur-md shadow-sm border border-cyan-300/80 bg-white/90 text-cyan-900 shadow-cyan-100/60">
            <span className="h-1.5 w-1.5 rounded-full animate-pulse bg-cyan-600" />
            <span className="font-semibold tracking-wide">The Creative Identity Platform</span>
          </div>

          <h1
            className="fredericka-the-great-regular hero-banner-title font-fredericka text-4xl sm:text-7xl md:text-8xl lg:text-[7.25rem] max-w-7xl mx-auto drop-shadow-sm tracking-wide"
            style={{
              fontFamily: '"Fredericka the Great", serif',
              fontSize: 'clamp(2.15rem, 7vw, 7.25rem)',
              lineHeight: 1.08,
            }}
          >
            <span
              className="block fredericka-the-great-regular"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Your Creative Identity
            </span>
            <span
              className="block fredericka-the-great-regular bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              All in One Ocean.
            </span>
          </h1>

          <p className="mt-2.5 md:mt-3 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-normal text-balance text-slate-600">
            Build your artist profile, showcase your creations and connect with creators around the world.
          </p>

          <div className="mt-4 md:mt-5 flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap">
            {currentUser && canCreateBand && (
              <button
                type="button"
                onClick={() => {
                  if (createdBand) {
                    navigateToProfile(createdBand.id);
                  } else {
                    setActiveModal('create-band');
                  }
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-7 py-3.5 text-sm font-bold text-white transition-all hover:from-purple-500 hover:to-indigo-500 hover:shadow-xl hover:shadow-purple-500/25 active:scale-[0.98] cursor-pointer shadow-lg"
              >
                <Music className="h-4 w-4 text-purple-200" />
                <span>My Band</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            {!currentUser ? (
              <>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-7 py-3.5 text-sm font-bold text-neutral-950 transition-all hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/25 active:scale-[0.98] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Register to Artist Ocean</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setCurrentView('discover')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl backdrop-blur-md px-7 py-3.5 text-sm font-semibold border border-slate-300 bg-white/95 text-slate-800 hover:border-slate-400 hover:bg-slate-50 shadow-sm transition-colors cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-cyan-600" />
                  <span>Explore Artists</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    if (currentUser?.profileId) {
                      navigateToProfile(currentUser.profileId);
                    } else if (creators[0]?.id) {
                      navigateToProfile(creators[0].id);
                    } else {
                      setActiveModal('onboarding');
                    }
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-7 py-3.5 text-sm font-bold text-neutral-950 transition-all hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/25 active:scale-[0.98] cursor-pointer"
                >
                  <Compass className="h-4 w-4" />
                  <span>View My Profile</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setCurrentView('home')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl backdrop-blur-md px-7 py-3.5 text-sm font-semibold border border-slate-300 bg-white/95 text-slate-800 hover:border-slate-400 hover:bg-slate-50 shadow-sm transition-colors cursor-pointer"
                >
                  <LayoutGrid className="h-4 w-4 text-cyan-600" />
                  <span>Open AO Wall</span>
                </button>
              </>
            )}
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Reach a beautiful public profile in ~5 minutes · Free to join
          </p>

          {/* Smooth Scroll Cue to Explore Below */}
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('diverse-disciplines');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="pt-6 sm:pt-8 flex flex-col items-center justify-center mx-auto text-slate-400 hover:text-cyan-700 transition-colors cursor-pointer group"
            title="Scroll down to explore disciplines"
          >
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 group-hover:text-cyan-700 transition-colors">
              Explore Disciplines
            </span>
            <ChevronDown className="h-4 w-4 animate-bounce mt-1 text-cyan-600" />
          </button>
        </div>
      </section>

      {/* Creative Category Showcase - Diverse Disciplines */}
      <section id="diverse-disciplines" className="border-y border-slate-200 bg-slate-50/80 py-16 sm:py-20 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider text-cyan-700 bg-cyan-100/70 border border-cyan-200/80 mb-2.5">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Diverse Disciplines</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
                A Home for Every Creator
              </h2>
            </div>
            <p className="text-xs sm:text-sm max-w-md text-slate-600">
              Whether you are an independent lyricist in Bengaluru or a documentary filmmaker in Mumbai, your work belongs here.
            </p>
          </div>

          {/* Disciplines Grid */}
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
                  className="group relative flex flex-col p-4 sm:p-5 rounded-2xl text-left transition-all duration-200 hover:-translate-y-1 overflow-hidden border bg-white border-slate-200 hover:border-cyan-500 hover:shadow-lg cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 group-hover:scale-110 ${cat.accentBg} ${cat.accentText} border border-slate-100`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <h3 className="font-display text-sm sm:text-base font-bold transition-colors text-slate-900 group-hover:text-cyan-700">
                    {cat.name}
                  </h3>

                  <p className="text-[11px] mt-1 leading-snug line-clamp-2 flex-1 text-slate-500">
                    {cat.subtitle}
                  </p>

                  <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold transition-colors text-slate-700 group-hover:text-cyan-700">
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
      <section className="py-20 border-t border-slate-200/80 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2
              className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-4xl text-slate-900 tracking-wide"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Why Artistocean?
            </h2>
            <p className="text-slate-600 text-sm mt-3">
              Built on the principle of the Minimum Lovable Product. Fewer vanity distractions, pure creative reverence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-cyan-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-4 border border-cyan-200/70">
                  <Fingerprint className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                  Your Identity
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  A permanent creative profile. Stage name, verified badges, experience, and artistic lineage in one canonical URL.
                </p>
              </div>
              <div className="mt-6 text-xs text-cyan-700 font-semibold uppercase tracking-wider">
                No algorithm treadmill
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-sky-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4 border border-sky-200/70">
                  <FolderGit2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                  Your Showcase
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Keep your work together. Audio tracks, gallery pieces, showreels, and manuscripts displayed side-by-side with high-res players.
                </p>
              </div>
              <div className="mt-6 text-xs text-sky-700 font-semibold uppercase tracking-wider">
                Lossless media presentation
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 border border-indigo-200/70">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                  Your Networks
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Connect locally and globally. Automatic hierarchical geographic discovery across country, state, and city levels.
                </p>
              </div>
              <div className="mt-6 text-xs text-indigo-700 font-semibold uppercase tracking-wider">
                Zero complex manual tagging
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 border border-emerald-200/70">
                  <Users2 className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                  Your Community
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Find people who create like you. Join genre circles, share unreleased demos, exchange feedback, and form collectives.
                </p>
              </div>
              <div className="mt-6 text-xs text-emerald-700 font-semibold uppercase tracking-wider">
                Circles for real artists
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Creators Strip / Community Spotlight */}
      <section className="border-t border-slate-200 bg-slate-50/70 py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                Community Spotlight
              </p>
              <h2
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-slate-900 mt-1 tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Creators already making waves
              </h2>
            </div>
            <button
              onClick={() => setCurrentView('discover')}
              className="mt-4 sm:mt-0 text-sm font-semibold text-cyan-700 hover:text-cyan-800 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Explore all artists</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {creators.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3 shadow-xs">
              <Sparkles className="mx-auto h-8 w-8 text-cyan-600" />
              <h3 className="font-display font-bold text-slate-900 text-base">
                Be the Founding Creator on Artistocean
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No profiles have been registered yet. Create your verified identity and publish your creative portfolio today.
              </p>
              <button
                onClick={() => setActiveModal('onboarding')}
                className="mt-2 inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-5 py-2.5 text-xs font-bold text-white transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <span>Create Your Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {creators
                .filter((c) => c.profileType !== 'Music Band / Ensemble' && !c.bandDetails)
                .slice(0, 6)
                .map((creator) => (
                  <CreatorCard key={creator.id} creator={creator} />
                ))}
            </div>
          )}
        </div>
      </section>

      {/* 5-Minute Journey Banner */}
      <section className="py-20 border-t border-slate-200 bg-white">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 text-center">
          <h2
            className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-slate-900 mb-4 tracking-wide"
            style={{ fontFamily: '"Fredericka the Great", serif' }}
          >
            The 5-Minute Journey to Your Live Profile
          </h2>
          <p className="text-slate-600 text-sm max-w-xl mx-auto mb-10">
            A frictionless onboarding flow designed to get your first creation and creative identity in front of the world immediately.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-600 mb-10">
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800 font-semibold shadow-2xs">
              1. Account
            </span>
            <span className="text-slate-400 font-bold">→</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800 font-semibold shadow-2xs">
              2. Category
            </span>
            <span className="text-slate-400 font-bold">→</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800 font-semibold shadow-2xs">
              3. Identity
            </span>
            <span className="text-slate-400 font-bold">→</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800 font-semibold shadow-2xs">
              4. Socials
            </span>
            <span className="text-slate-400 font-bold">→</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200 text-slate-800 font-semibold shadow-2xs">
              5. First Creation
            </span>
            <span className="text-slate-400 font-bold">→</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-cyan-50 border border-cyan-300 text-cyan-900 font-bold shadow-2xs">
              🎉 Published Profile
            </span>
          </div>

          <button
            onClick={() => setActiveModal('onboarding')}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-8 py-3.5 text-sm font-bold text-white transition-all hover:bg-cyan-500 hover:shadow-lg hover:shadow-cyan-600/25 active:scale-95 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Start Building Your Profile</span>
          </button>
        </div>
      </section>
    </div>
  );
};
