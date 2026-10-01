import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Sparkles,
  Check,
  TrendingUp,
  Eye,
  Users,
  Compass,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const PrimeModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, upgradeToPrime, downgradeToBasic } = useApp();
  const [activeTab, setActiveTab] = useState<'tier' | 'analytics'>('tier');

  if (activeModal !== 'prime') return null;

  const isPrime = activeProfile?.tier === 'prime';

  const handleUpgrade = () => {
    if (activeProfile) {
      upgradeToPrime(activeProfile.id);
    }
  };

  const handleDowngrade = () => {
    if (activeProfile) {
      downgradeToBasic(activeProfile.id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-8 shadow-2xl my-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg sm:text-xl">
                Artistocean Membership Tiers
              </h2>
              <p className="text-xs text-neutral-400">
                Empowering independent creators with fair, transparent tools
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab switcher if user is already prime */}
        {isPrime && (
          <div className="flex items-center gap-2 mb-6 p-1 bg-neutral-950 rounded-xl border border-neutral-800">
            <button
              onClick={() => setActiveTab('tier')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'tier' ? 'bg-neutral-800 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Tier Status & Plan
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 ${
                activeTab === 'analytics' ? 'bg-cyan-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Prime Creator Analytics</span>
            </button>
          </div>
        )}

        {/* TAB: Tiers Comparison */}
        {activeTab === 'tier' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Tier Card */}
              <div
                className={`rounded-2xl border p-5 flex flex-col justify-between ${
                  !isPrime
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : 'border-neutral-800 bg-neutral-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                      🟢 Basic Artist
                    </span>
                    {!isPrime && (
                      <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full">
                        CURRENT PLAN
                      </span>
                    )}
                  </div>
                  <div className="font-display text-2xl font-extrabold text-white">
                    ₹0 <span className="text-xs font-normal text-neutral-400">/ forever</span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    Everything you need to build your presence and join the ecosystem.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-neutral-300">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Permanent canonical profile</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>10 showcase works</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>5 posts / month</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Full social platform links</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Geographic & genre networks</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Explore all regional & discipline Circles</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800">
                  {isPrime ? (
                    <button
                      onClick={handleDowngrade}
                      className="w-full py-2 text-xs font-semibold rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800"
                    >
                      Downgrade to Basic
                    </button>
                  ) : (
                    <span className="block text-center text-xs text-neutral-500 font-medium">
                      Active Plan
                    </span>
                  )}
                </div>
              </div>

              {/* Prime Tier Card */}
              <div
                className={`rounded-2xl border p-5 flex flex-col justify-between ${
                  isPrime
                    ? 'border-cyan-500/50 bg-cyan-500/10 shadow-lg shadow-cyan-500/10'
                    : 'border-neutral-700 bg-neutral-950/90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      🔵 Prime Artist
                    </span>
                    {isPrime ? (
                      <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full">
                        RECOMMENDED
                      </span>
                    )}
                  </div>
                  <div className="font-display text-2xl font-extrabold text-white">
                    ₹499 <span className="text-xs font-normal text-neutral-400">/ year</span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    For serious creators seeking full autonomy, analytics, and guild leadership.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-neutral-200">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="font-medium">Unlimited showcase works</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="font-medium">Unlimited feed posts</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="font-semibold text-cyan-300">Create & lead Circles</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Creator Analytics dashboard</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Featured discovery placement</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Custom profile URL & Prime badge</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800">
                  {isPrime ? (
                    <button
                      onClick={() => setActiveTab('analytics')}
                      className="w-full py-2.5 text-xs font-semibold rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Open Creator Analytics</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleUpgrade}
                      className="w-full py-2.5 text-xs font-semibold rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Upgrade to Prime for ₹499/yr</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Creator Analytics (Unlocked on Prime) */}
        {activeTab === 'analytics' && isPrime && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                <span className="text-[11px] text-neutral-400">Profile Impressions</span>
                <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
                  {activeProfile?.stats.profileViews.toLocaleString() || '9,840'}
                </div>
                <span className="text-[10px] text-emerald-400">+28% this month</span>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                <span className="text-[11px] text-neutral-400">Total Followers</span>
                <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
                  {activeProfile?.stats.followersCount.toLocaleString() || '1,420'}
                </div>
                <span className="text-[10px] text-cyan-400">+64 this week</span>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                <span className="text-[11px] text-neutral-400">Showcase Plays</span>
                <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
                  3,412
                </div>
                <span className="text-[10px] text-emerald-400">Rukkamma top track</span>
              </div>

              <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4">
                <span className="text-[11px] text-neutral-400">Network Reach</span>
                <div className="font-display text-2xl font-bold text-white font-mono tabular-nums mt-1">
                  18.4k
                </div>
                <span className="text-[10px] text-neutral-400">Bengaluru & Karnataka</span>
              </div>
            </div>

            <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-5 space-y-3">
              <h4 className="font-display font-bold text-white text-sm">
                Top Discovery Channels for Your Identity
              </h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-neutral-850">
                  <span className="text-neutral-300">Musicians — Bengaluru Network</span>
                  <span className="text-cyan-400 font-mono font-semibold">46%</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-850">
                  <span className="text-neutral-300">Kannada Musicians Circle</span>
                  <span className="text-cyan-400 font-mono font-semibold">28%</span>
                </div>
                <div className="flex items-center justify-between py-1 border-b border-neutral-850">
                  <span className="text-neutral-300">Direct Profile Share Links</span>
                  <span className="text-cyan-400 font-mono font-semibold">16%</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-neutral-300">Global Discover Search</span>
                  <span className="text-cyan-400 font-mono font-semibold">10%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
