import React from 'react';
import { useApp } from '../context/AppContext';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { CreatorCard } from './CreatorCard';
import { ART_DISCIPLINES } from './OnboardingModal';
import { HomeWhyArtistoceanSection } from './HomeWhyArtistoceanSection';
import {
  Sparkles,
  ArrowRight,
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
    <div className="min-h-screen bg-[#F8F6F1] text-slate-900 transition-colors duration-300">
      {/* Hero Section with Luminous Cyan Ocean Backdrop - Identical in Logged-in & Logged-out States */}
      <section className="relative overflow-hidden min-h-[calc(100vh-100px)] min-h-[calc(100dvh-100px)] md:min-h-[calc(100vh-104px)] md:min-h-[calc(100dvh-104px)] flex flex-col justify-center items-center py-10 sm:py-14 md:py-16 bg-white">
        {/* Ocean Reflection Background Image Container with Live Animated Cyan Ocean Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className="h-full w-full object-cover object-center scale-105 opacity-20 mix-blend-multiply transition-opacity duration-300"
          />

          {/* Real Fluid Animated Cyan-Sky Waves Canvas */}
          <OceanWavesCanvas forceLightMode={true} />

          {/* Airy Luminous Cyan Halo & Soft White Edge Scrims */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.45) 58%, rgba(255, 255, 255, 0.96) 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'radial-gradient(ellipse at 50% 28%, rgba(56, 189, 248, 0.24) 0%, rgba(14, 165, 233, 0.1) 36%, rgba(255, 255, 255, 0.78) 72%)',
            }}
          />
          <div className="absolute top-[22%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[360px] rounded-full blur-[110px] pointer-events-none bg-cyan-300/35" />
        </div>

        <div className="relative z-10 w-full px-4 text-center sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/80 bg-white/85 backdrop-blur-sm px-4 py-1 text-xs font-semibold text-slate-800 shadow-xs mb-4">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" aria-hidden="true" />
            <span>The Creative Identity Platform</span>
          </div>

          <h1
            className="fredericka-the-great-regular hero-banner-title font-fredericka text-4xl sm:text-7xl md:text-8xl lg:text-[7.25rem] max-w-7xl mx-auto tracking-wide text-slate-950"
            style={{
              fontFamily: '"Fredericka the Great", serif',
              fontSize: 'clamp(2.15rem, 7vw, 7.25rem)',
              lineHeight: 1.08,
            }}
          >
            <span
              className="block fredericka-the-great-regular text-slate-950"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Your Creative Identity
            </span>
            <span
              className="block fredericka-the-great-regular bg-gradient-to-r from-[#06B6D4] via-[#0284C7] to-[#4F46E5] bg-clip-text text-transparent"
              style={{
                fontFamily: '"Fredericka the Great", serif',
                WebkitTextFillColor: 'transparent',
              }}
            >
              All in One Ocean.
            </span>
          </h1>

          <p className="mt-4 md:mt-5 text-base sm:text-lg max-w-xl mx-auto font-normal leading-relaxed text-balance text-slate-600">
            Build your artist profile, showcase your creations and connect with creators around the world.
          </p>

          <div className="mt-6 md:mt-7 flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap">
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Music className="h-4 w-4 text-slate-950" />
                <span>My Band</span>
                <ArrowRight className="h-4 w-4 text-slate-950" />
              </button>
            )}

            {!currentUser ? (
              <>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B4D8] hover:bg-[#00A3C4] text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-slate-950" />
                  <span>Register to Artist Ocean</span>
                  <ArrowRight className="h-4 w-4 text-slate-950" />
                </button>

                <button
                  onClick={() => setCurrentView('discover')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold shadow-xs w-full sm:w-auto px-7 py-3.5 text-sm transition-all cursor-pointer"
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
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00B4D8] hover:bg-[#00A3C4] text-slate-950 font-bold w-full sm:w-auto px-7 py-3.5 text-sm shadow-md shadow-cyan-500/20 transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <Compass className="h-4 w-4 text-slate-950" />
                  <span>View My Profile</span>
                  <ArrowRight className="h-4 w-4 text-slate-950" />
                </button>

                <button
                  onClick={() => setCurrentView('home')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold shadow-xs w-full sm:w-auto px-7 py-3.5 text-sm transition-all cursor-pointer"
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
            className="pt-6 sm:pt-8 flex flex-col items-center justify-center mx-auto text-slate-400 hover:text-cyan-600 transition-colors cursor-pointer group"
            title="Scroll down to explore disciplines"
          >
            <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 group-hover:text-cyan-600 transition-colors">
              Explore Disciplines
            </span>
            <ChevronDown className="h-4 w-4 animate-bounce mt-1 text-cyan-600" />
          </button>
        </div>
      </section>

      {/* Creative Category Showcase - Diverse Disciplines */}
      <section id="diverse-disciplines" className="border-y border-stone-200/90 bg-[#F8F6F1] py-16 sm:py-20 transition-colors">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1.5">
                Diverse Disciplines
              </p>
              <h2
                className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl lg:text-4xl tracking-tight text-[#0B556A]"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                A Home for Every Creator
              </h2>
            </div>
            <p className="text-xs sm:text-sm max-w-md text-slate-600 leading-relaxed">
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
                  className="ao-main-card-compact group relative flex flex-col text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 cursor-pointer"
                >
                  <div className="ao-card-ribbon opacity-75 group-hover:opacity-100 transition-opacity" />
                  <div className="p-4 sm:p-5 flex flex-col flex-1 w-full">
                    <div className="flex items-center justify-between w-full mb-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${cat.accentBg} ${cat.accentText} border border-stone-200/80`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-bold transition-colors text-[#0B1E38] group-hover:text-[#0B556A]">
                      {cat.name}
                    </h3>

                    <p className="text-[11px] mt-1 leading-snug line-clamp-2 flex-1 text-slate-600">
                      {cat.subtitle}
                    </p>

                    <div className="mt-3.5 pt-2.5 border-t border-stone-200/80 flex items-center justify-between text-[11px] font-semibold transition-colors text-slate-700 group-hover:text-[#0B556A]">
                      <span>Explore</span>
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Artistocean? Editorial Ecosystem Showcase */}
      <HomeWhyArtistoceanSection />

      {/* Featured Creators Strip / Community Spotlight */}
      <section className="border-t border-stone-200/90 bg-[#F8F6F1] py-20">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C]">
                Community Spotlight
              </p>
              <h2
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-[#0B556A] mt-1 tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Creators already making waves
              </h2>
            </div>
            <button
              onClick={() => setCurrentView('discover')}
              className="ao-btn-stone self-start sm:self-auto px-4 py-2 text-xs cursor-pointer"
            >
              <span>Explore all artists</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#0B556A]" />
            </button>
          </div>

          {creators.length === 0 ? (
            <div className="ao-main-card">
              <div className="ao-card-ribbon" />
              <div className="p-10 text-center space-y-3">
                <Sparkles className="mx-auto h-8 w-8 text-[#0B556A]" />
                <h3 className="font-display font-bold text-[#0B1E38] text-base">
                  Be the Founding Creator on Artistocean
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                  No profiles have been registered yet. Create your verified identity and publish your creative portfolio today.
                </p>
                <button
                  onClick={() => setActiveModal('onboarding')}
                  className="ao-btn-navy onboarding-white-text mt-2 px-5 py-2.5 text-xs cursor-pointer"
                >
                  <span>Create Your Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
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
      <section className="py-20 border-t border-stone-200/90 bg-gradient-to-b from-[#FDFCFA] to-[#F8F6F1]">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="ao-main-card">
            <div className="ao-card-ribbon" />
            <div className="p-8 sm:p-12 text-center">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-2">
                Guided Onboarding
              </p>
              <h2
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl text-[#0B556A] mb-3 tracking-wide"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                The 5-Minute Journey to Your Live Profile
              </h2>
              <p className="text-slate-600 text-sm max-w-xl mx-auto mb-8 leading-relaxed">
                A frictionless onboarding flow designed to get your first creation and creative identity in front of the world immediately.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-slate-600 mb-9">
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  1. Account
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  2. Category
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  3. Identity
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  4. Socials
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FAF8F4] border border-stone-200/90 text-[#0B1E38] font-semibold">
                  5. First Creation
                </span>
                <span className="text-stone-400 font-bold">→</span>
                <span className="px-3.5 py-1.5 rounded-xl bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text font-bold">
                  Published Profile
                </span>
              </div>

              <button
                onClick={() => setActiveModal('onboarding')}
                className="ao-btn-navy onboarding-white-text px-8 py-3.5 text-sm cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Start Building Your Profile</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
