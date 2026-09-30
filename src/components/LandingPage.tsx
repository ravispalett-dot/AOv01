import React from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import {
  Sparkles,
  ArrowRight,
  Globe2,
  FolderGit2,
  Users2,
  Fingerprint,
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Compass,
} from 'lucide-react';

const CATEGORIES: { label: CreativeCategory; icon: any; count: string; desc: string }[] = [
  { label: 'Music', icon: Music, count: '14.2k creators', desc: 'Composers, lyricists, vocalists & multi-instrumentalists' },
  { label: 'Visual Art', icon: Palette, count: '9.8k creators', desc: 'Painters, sculptors, illustrators & printmakers' },
  { label: 'Photography', icon: Camera, count: '6.4k creators', desc: 'Documentary, street, architectural & nature photographers' },
  { label: 'Writing', icon: PenTool, count: '5.1k creators', desc: 'Poets, novelists, dramatists & essayists' },
  { label: 'Dance', icon: Activity, count: '3.7k creators', desc: 'Classical exponents, physical theatre & choreographers' },
  { label: 'Film', icon: Film, count: '4.9k creators', desc: 'Independent cinematographers, documentary directors & editors' },
];

export const LandingPage: React.FC = () => {
  const { setCurrentView, setActiveModal, creators, navigateToProfile } = useApp();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      {/* Hero Section with Ocean Reflection Backdrop */}
      <section className="relative overflow-hidden pt-16 pb-24 md:pt-24 md:pb-32">
        {/* Ocean Reflection Background Image Container with Live Animated Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className="h-full w-full object-cover object-center opacity-25 mix-blend-screen scale-105"
          />

          {/* Real Fluid Animated Waves Canvas */}
          <OceanWavesCanvas />

          {/* Depth Scrims for text contrast and seamless fade into background */}
          <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/85 via-neutral-950/40 to-neutral-950" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/15 via-transparent to-neutral-950/90" />
        </div>

        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-cyan-500/15 rounded-full blur-[130px] pointer-events-none z-0" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-neutral-900/80 px-4 py-1.5 text-xs text-neutral-300 mb-8 backdrop-blur-md shadow-lg shadow-cyan-950/40">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>The Creative Identity Platform</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.08] text-balance drop-shadow-md">
            Your Creative Identity.
            <br />
            <span className="bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              All in one ocean.
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-neutral-300 max-w-2xl mx-auto font-normal leading-relaxed text-balance drop-shadow-sm">
            Build your artist profile, showcase your creations and connect with creators around the world.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => setActiveModal('onboarding')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-7 py-3.5 text-sm font-bold text-neutral-950 transition-all hover:bg-cyan-400 hover:shadow-xl hover:shadow-cyan-500/25 active:scale-[0.98]"
            >
              <span>Create Your Profile</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              onClick={() => setCurrentView('discover')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-neutral-700/80 bg-neutral-900/90 backdrop-blur-md px-7 py-3.5 text-sm font-semibold text-neutral-100 transition-colors hover:border-neutral-600 hover:bg-neutral-800"
            >
              <Compass className="h-4 w-4 text-cyan-400" />
              <span>Explore Artists</span>
            </button>
          </div>

          <p className="mt-4 text-xs text-neutral-500">
            Reach a beautiful public profile in ~5 minutes · Free to join
          </p>
        </div>
      </section>

      {/* Creative Category Showcase */}
      <section className="border-y border-neutral-850 bg-neutral-900/40 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Diverse Disciplines
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                A home for every creator
              </h2>
            </div>
            <p className="text-sm text-neutral-400 max-w-md mt-2 md:mt-0">
              Whether you are an independent lyricist in Bengaluru or a documentary filmmaker in Mumbai, your work belongs here.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <button
                  key={cat.label}
                  onClick={() => setCurrentView('discover')}
                  className="group relative flex flex-col p-6 rounded-2xl border border-neutral-800/80 bg-neutral-900/60 text-left transition-all hover:border-cyan-500/40 hover:bg-neutral-900 hover:translate-y-[-2px]"
                >
                  <div className="flex items-center justify-between w-full mb-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-800 border border-neutral-700/60 text-cyan-400 group-hover:scale-105 group-hover:border-cyan-500/40 transition-all">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs text-neutral-500 font-mono">
                      {cat.count}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {cat.label}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    {cat.desc}
                  </p>

                  <div className="mt-4 pt-3 border-t border-neutral-800/60 flex items-center justify-between text-xs text-neutral-400 group-hover:text-cyan-400 transition-colors">
                    <span>Explore {cat.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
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
              <span>View all creators</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {creators.slice(0, 3).map((creator) => (
              <div
                key={creator.id}
                onClick={() => navigateToProfile(creator.id)}
                className="group cursor-pointer rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 transition-all hover:border-neutral-700 hover:bg-neutral-850 hover:-translate-y-1 shadow-md"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    className="h-16 w-16 rounded-xl object-cover border border-neutral-700/60"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-display font-bold text-white truncate text-base group-hover:text-cyan-400 transition-colors">
                        {creator.artistName}
                      </h4>
                      {creator.verificationStatus === 'verified' && (
                        <span className="text-cyan-400 text-xs" title="Verified Artist">
                          🔵
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {creator.primaryCategory} · {creator.artStyle}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      📍 {creator.locality}, {creator.region}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-neutral-300 line-clamp-2 leading-relaxed">
                  {creator.bio}
                </p>

                <div className="mt-4 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
                  <div className="flex items-center gap-3">
                    <span>{creator.stats.creationsCount} works</span>
                    <span>·</span>
                    <span>{creator.stats.followersCount} followers</span>
                  </div>
                  <span className="text-cyan-400 font-medium group-hover:translate-x-0.5 transition-transform">
                    View Profile →
                  </span>
                </div>
              </div>
            ))}
          </div>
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
