import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MembershipSeal } from './seals/MembershipSeal';
import {
  X,
  Sparkles,
  Check,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  Lock,
  ArrowRight,
  QrCode,
  Smartphone,
  Building,
  RefreshCw,
} from 'lucide-react';

export const PrimeModal: React.FC = () => {
  const { activeModal, setActiveModal, activeProfile, creators, selectedCreatorId, upgradeToPrime, downgradeToBasic, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'tier' | 'analytics'>('tier');
  const [paymentStep, setPaymentStep] = useState<'overview' | 'checkout' | 'success'>('overview');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('patron@okhdfcbank');
  const [isProcessing, setIsProcessing] = useState(false);

  if (activeModal !== 'prime') return null;

  const targetProfileId = activeProfile?.id || selectedCreatorId || '';
  const targetCreator = creators.find((c) => c.id === targetProfileId) || activeProfile;
  const isPrime = targetCreator?.tier === 'prime';
  const isArtExplorer = targetCreator?.userType === 'Art Explorer';

  const handleStartCheckout = () => {
    setPaymentStep('checkout');
  };

  const handleConfirmPaymentAndUpgrade = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      upgradeToPrime(targetProfileId);
      setPaymentStep('success');
      setTimeout(() => {
        setPaymentStep('overview');
        setActiveModal(null);
      }, 1800);
    }, 900);
  };

  const handleDowngrade = () => {
    downgradeToBasic(targetProfileId);
    showToast('Profile returned to Basic Plan with Basic Seal.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-8 shadow-2xl my-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-bold text-white text-lg sm:text-xl">
                  Artistocean Membership Seals & Plans
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5">
                All registered users start on the Basic Plan. Upgrade to Prime to unlock the Prime Seal.
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setPaymentStep('overview');
              setActiveModal(null);
            }}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab switcher if user is already prime */}
        {isPrime && paymentStep === 'overview' && (
          <div className="flex items-center gap-2 mb-6 p-1 bg-neutral-950 rounded-xl border border-neutral-800">
            <button
              onClick={() => setActiveTab('tier')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'tier' ? 'bg-neutral-800 text-white shadow-xs' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Membership Seals & Plans
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'analytics' ? 'bg-cyan-500 text-black font-bold' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Prime Creator Analytics</span>
            </button>
          </div>
        )}

        {/* ================= STEP: CHECKOUT & PAYMENT ================= */}
        {paymentStep === 'checkout' && (
          <div className="space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentStep('overview')}
                  className="text-xs text-neutral-400 hover:text-white cursor-pointer px-2 py-1 rounded-lg border border-neutral-800 bg-neutral-950"
                >
                  ← Back to Plans
                </button>
                <span className="text-sm font-bold text-white">Upgrade to Prime Membership</span>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/20">
                ₹499 / Year
              </span>
            </div>

            {/* Seal Upgrade Visual banner */}
            <div className="p-4 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-neutral-900 to-cyan-500/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <MembershipSeal tier="prime" profileType={targetCreator?.profileType} userType={isArtExplorer ? 'Art Explorer' : targetCreator?.userType} isExplorer={isArtExplorer} size="lg" />
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{`${isArtExplorer ? 'Art Explorer' : targetCreator?.userType || 'Individual'} Prime Seal Activation`}</span>
                  </div>
                  <p className="text-xs text-neutral-300 mt-0.5">
                    For <strong className="text-white">{targetCreator?.name || targetCreator?.artistName || 'Patron'}</strong>
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Unlocks official Prime Seal, unmasked phone calling, & direct WhatsApp artist messaging.
                  </p>
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-neutral-300 block">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('upi')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPaymentMethod === 'upi'
                      ? 'border-cyan-500 bg-cyan-500/10 text-white ring-1 ring-cyan-500/40'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="h-4 w-4 mb-1.5 text-cyan-400" />
                  <div className="text-xs font-bold">UPI / QR</div>
                  <div className="text-[10px] text-neutral-400">GPay, PhonePe, Paytm</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('card')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPaymentMethod === 'card'
                      ? 'border-cyan-500 bg-cyan-500/10 text-white ring-1 ring-cyan-500/40'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <CreditCard className="h-4 w-4 mb-1.5 text-cyan-400" />
                  <div className="text-xs font-bold">Card</div>
                  <div className="text-[10px] text-neutral-400">Debit / Credit</div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPaymentMethod('netbanking')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    selectedPaymentMethod === 'netbanking'
                      ? 'border-cyan-500 bg-cyan-500/10 text-white ring-1 ring-cyan-500/40'
                      : 'border-neutral-800 bg-neutral-950/60 text-neutral-400 hover:text-white'
                  }`}
                >
                  <Building className="h-4 w-4 mb-1.5 text-cyan-400" />
                  <div className="text-xs font-bold">Net Banking</div>
                  <div className="text-[10px] text-neutral-400">All Indian Banks</div>
                </button>
              </div>

              {selectedPaymentMethod === 'upi' && (
                <div className="p-3.5 rounded-xl border border-neutral-800 bg-neutral-950 space-y-2">
                  <div className="text-xs text-neutral-300 font-medium">Virtual Payment Address (VPA) / UPI ID</div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="username@upi"
                      className="flex-1 px-3 py-2 rounded-lg border border-neutral-700 bg-neutral-900 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                    />
                    <span className="inline-flex items-center px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                      Verified
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                    <QrCode className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Instant activation via simulated secure gateway</span>
                  </div>
                </div>
              )}
            </div>

            {/* Total and CTA */}
            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-neutral-400">Total Due Today (Annual)</div>
                <div className="text-lg font-black text-white font-mono">₹499.00</div>
              </div>

              <button
                type="button"
                onClick={handleConfirmPaymentAndUpgrade}
                disabled={isProcessing}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black font-extrabold text-xs shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Pay ₹499 & Activate Prime Seal</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ================= STEP: SUCCESS ================= */}
        {paymentStep === 'success' && (
          <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="mx-auto flex justify-center">
              <MembershipSeal tier="prime" profileType={targetCreator?.profileType} userType={isArtExplorer ? 'Art Explorer' : targetCreator?.userType} isExplorer={isArtExplorer} size="xl" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-black text-white font-display">
                🎉 Congratulations! You are now a Prime Member!
              </h3>
              <p className="text-xs text-neutral-300 max-w-md mx-auto">
                The <strong>{`${isArtExplorer ? 'Art Explorer' : targetCreator?.userType || 'Individual'} Prime Seal`}</strong> is now permanently applied next to your profile and all discovery listings.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4 text-cyan-400" />
              <span>Direct WhatsApp & Patron Phone Contacts Unlocked</span>
            </div>
          </div>
        )}

        {/* ================= STEP: OVERVIEW (TIERS COMPARISON) ================= */}
        {paymentStep === 'overview' && activeTab === 'tier' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Tier Card with Visual Basic Seal */}
              <div
                className={`rounded-2xl border p-5 flex flex-col justify-between ${
                  !isPrime
                    ? 'border-emerald-500/40 bg-emerald-950/20 shadow-md ring-1 ring-emerald-500/30'
                    : 'border-neutral-800 bg-neutral-950/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MembershipSeal tier="basic" profileType={targetCreator?.profileType} userType={isArtExplorer ? 'Art Explorer' : targetCreator?.userType} isExplorer={isArtExplorer} size="sm" />
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        {`🟢 ${isArtExplorer ? 'Art Explorer' : targetCreator?.userType || 'Individual'} Basic Seal`}
                      </span>
                    </div>
                    {!isPrime ? (
                      <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                        CURRENT PLAN
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono text-neutral-500">
                        INITIAL PLAN
                      </span>
                    )}
                  </div>

                  <div className="font-display text-2xl font-extrabold text-white">
                    ₹0 <span className="text-xs font-normal text-neutral-400">/ forever</span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-1">
                    Every user registered starts here with the official <strong>Basic Seal</strong>.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-neutral-300">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span><strong>Basic Seal</strong> displayed next to profile</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Permanent canonical profile on Artistocean</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>10 showcase works & 5 feed posts / month</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Geographic & genre network discovery</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span>Explore all regional Circles & events</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800">
                  {isPrime ? (
                    <button
                      type="button"
                      onClick={handleDowngrade}
                      className="w-full py-2 text-xs font-semibold rounded-xl border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer transition-colors"
                      title="Test downgrading to Basic Plan"
                    >
                      Downgrade to Basic Plan
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 py-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                      <ShieldCheck className="h-4 w-4" />
                      <span>Active Default Plan</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Prime Tier Card with Visual Prime Seal */}
              <div
                className={`rounded-2xl border p-5 flex flex-col justify-between ${
                  isPrime
                    ? 'border-cyan-500/50 bg-cyan-950/20 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/40'
                    : 'border-amber-500/50 bg-gradient-to-b from-neutral-900 to-amber-950/20 shadow-xl'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MembershipSeal tier="prime" profileType={targetCreator?.profileType} userType={isArtExplorer ? 'Art Explorer' : targetCreator?.userType} isExplorer={isArtExplorer} size="sm" />
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        {`🔵 ${isArtExplorer ? 'Art Explorer' : targetCreator?.userType || 'Individual'} Prime Seal`}
                      </span>
                    </div>
                    {isPrime ? (
                      <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full font-bold border border-cyan-500/30">
                        ACTIVE
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-bold border border-amber-500/30">
                        UPGRADE
                      </span>
                    )}
                  </div>

                  <div className="font-display text-2xl font-extrabold text-white">
                    ₹499 <span className="text-xs font-normal text-neutral-400">/ year</span>
                  </div>
                  <p className="text-xs text-neutral-300 mt-1">
                    On pay and upgrading, become a Prime user with verified <strong>Prime Seal</strong>.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-neutral-200">
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                      <span className="font-semibold text-amber-300">Prestigious 24K Gold Prime Seal next to profile</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="font-medium">Unlimited showcase portfolio & feed posts</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span className="font-semibold text-cyan-300">Access & connect in pre-seeded regional Circles</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>Creator Analytics dashboard</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                      <span className="font-semibold text-emerald-300">Direct WhatsApp messaging & verified phone contacts</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800">
                  {isPrime ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('analytics')}
                      className="w-full py-2.5 text-xs font-semibold rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="h-3.5 w-3.5" />
                      <span>Open Creator Analytics</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartCheckout}
                      className="w-full py-2.5 text-xs font-extrabold rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-black transition-all shadow-lg shadow-amber-500/25 flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Pay & Upgrade to Prime (₹499/yr)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Creator Analytics (Unlocked on Prime) */}
        {activeTab === 'analytics' && isPrime && paymentStep === 'overview' && (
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
