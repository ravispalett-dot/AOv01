import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MembershipSeal } from './seals/MembershipSeal';
import {
  X,
  Check,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  QrCode,
  Smartphone,
  Building,
  RefreshCw,
  Crown,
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
  const roleLabel = isArtExplorer ? 'Art Explorer' : targetCreator?.userType || 'Individual';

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setPaymentStep('overview');
          setActiveModal(null);
        }
      }}
    >
      <div className="ao-modal-card w-full max-w-2xl my-6 text-slate-900">
        {/* Signature Atelier Top Accent Ribbon */}
        <div className="ao-card-ribbon" aria-hidden="true" />

        <div className="p-5 sm:p-7">
          {/* Editorial Masthead Header */}
          <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 pb-4 mb-5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-none">
                <h2 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-[28px] font-normal text-[#0B556A] tracking-[0.02em]">
                  Artistocean Prime
                </h2>
                <span className="text-stone-300 font-extralight" aria-hidden="true">|</span>
                <span className="text-sm font-semibold text-[#A14B0C]">{roleLabel}</span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5">
                All registered members begin on the Basic Plan. Upgrade to Prime to activate your official Prime Seal and direct connections.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setPaymentStep('overview');
                setActiveModal(null);
              }}
              className="rounded-xl p-2 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] border border-transparent hover:border-stone-200 transition-colors cursor-pointer shrink-0"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tab switcher if user is already prime */}
          {isPrime && paymentStep === 'overview' && (
            <div className="app-tab-group mb-5">
              <button
                type="button"
                onClick={() => setActiveTab('tier')}
                className={`app-tab flex-1 ${activeTab === 'tier' ? 'active' : ''}`}
              >
                Membership Seals &amp; Plans
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('analytics')}
                className={`app-tab flex-1 ${activeTab === 'analytics' ? 'active' : ''}`}
              >
                <TrendingUp className="h-3.5 w-3.5 text-[#0E7490]" />
                <span>Prime Creator Analytics</span>
              </button>
            </div>
          )}

          {/* ================= STEP: CHECKOUT & PAYMENT ================= */}
          {paymentStep === 'checkout' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200/80">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentStep('overview')}
                    className="ao-btn-stone px-2.5 py-1 text-xs"
                  >
                    ← Back to Plans
                  </button>
                  <span className="text-sm font-bold text-[#0B1E38]">Upgrade to Prime Membership</span>
                </div>
                <span className="text-xs font-mono font-bold tabular-nums text-[#A14B0C]">
                  ₹499 / Year
                </span>
              </div>

              {/* Seal Upgrade Visual Banner */}
              <div className="ao-sub-panel p-4 flex items-center gap-4">
                <div className="shrink-0 bg-transparent">
                  <MembershipSeal
                    tier="prime"
                    profileType={targetCreator?.profileType}
                    userType={roleLabel}
                    isExplorer={isArtExplorer}
                    size="lg"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#A14B0C]">
                    {roleLabel} Prime Seal Activation
                  </div>
                  <p className="text-sm font-bold text-[#0B1E38] mt-0.5">
                    {targetCreator?.name || targetCreator?.artistName || 'Member'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Unlocks your official Prime Seal, unmasked phone calling, and direct WhatsApp artist messaging.
                  </p>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-slate-700 block">Select Payment Method</label>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('upi')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedPaymentMethod === 'upi'
                        ? 'border-[#0E7490] bg-sky-50/60 text-[#0B1E38] shadow-2xs'
                        : 'border-stone-200/90 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 mb-1.5 text-[#0E7490]" />
                    <div className="text-xs font-bold text-[#0B1E38]">UPI / QR</div>
                    <div className="text-[10px] text-slate-500">GPay, PhonePe, Paytm</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedPaymentMethod === 'card'
                        ? 'border-[#0E7490] bg-sky-50/60 text-[#0B1E38] shadow-2xs'
                        : 'border-stone-200/90 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 mb-1.5 text-[#0E7490]" />
                    <div className="text-xs font-bold text-[#0B1E38]">Card</div>
                    <div className="text-[10px] text-slate-500">Debit / Credit</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPaymentMethod('netbanking')}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedPaymentMethod === 'netbanking'
                        ? 'border-[#0E7490] bg-sky-50/60 text-[#0B1E38] shadow-2xs'
                        : 'border-stone-200/90 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <Building className="h-4 w-4 mb-1.5 text-[#0E7490]" />
                    <div className="text-xs font-bold text-[#0B1E38]">Net Banking</div>
                    <div className="text-[10px] text-slate-500">All Indian Banks</div>
                  </button>
                </div>

                {selectedPaymentMethod === 'upi' && (
                  <div className="ao-sub-panel p-3.5 space-y-2">
                    <div className="text-xs text-slate-700 font-semibold">Virtual Payment Address (VPA) / UPI ID</div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="username@upi"
                        className="flex-1 px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:border-[#0E7490]"
                      />
                      <span className="inline-flex items-center px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                        Verified
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <QrCode className="h-3.5 w-3.5 text-[#0E7490]" />
                      <span>Instant activation via simulated secure gateway</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Total and CTA */}
              <div className="pt-3.5 border-t border-stone-200/80 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] text-slate-500">Total Due Today (Annual)</div>
                  <div className="text-xl font-extrabold text-[#0B1E38] font-mono tabular-nums">₹499.00</div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPaymentAndUpgrade}
                  disabled={isProcessing}
                  className="ao-btn-navy px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <Crown className="h-4 w-4 text-amber-300" />
                      <span>Pay ₹499 &amp; Activate Prime Seal</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP: SUCCESS ================= */}
          {paymentStep === 'success' && (
            <div className="py-8 text-center space-y-4 animate-in zoom-in-95 duration-200">
              <div className="mx-auto flex justify-center bg-transparent">
                <MembershipSeal
                  tier="prime"
                  profileType={targetCreator?.profileType}
                  userType={roleLabel}
                  isExplorer={isArtExplorer}
                  size="xl"
                />
              </div>
              <div className="space-y-1.5">
                <h3 className="fredericka-the-great-regular font-fredericka text-2xl font-normal text-[#0B556A]">
                  Welcome to Artistocean Prime
                </h3>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Your official <strong className="text-[#0B1E38]">{roleLabel} Prime Seal</strong> is now active across your profile and discovery listings.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Direct WhatsApp &amp; Unmasked Telephone Contacts Unlocked</span>
              </div>
            </div>
          )}

          {/* ================= STEP: OVERVIEW (TIERS COMPARISON) ================= */}
          {paymentStep === 'overview' && activeTab === 'tier' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Basic Tier Folio Card */}
              <div className="ao-sub-panel p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-200/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MembershipSeal
                        tier="basic"
                        profileType={targetCreator?.profileType}
                        userType={roleLabel}
                        isExplorer={isArtExplorer}
                        size="sm"
                      />
                      <span className="text-xs font-bold text-[#0B1E38] truncate">
                        {roleLabel} Basic
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                      {!isPrime ? 'Current Plan' : 'Initial Plan'}
                    </span>
                  </div>

                  <div className="font-mono tabular-nums text-2xl font-extrabold text-[#0B1E38]">
                    ₹0 <span className="text-xs font-sans font-normal text-slate-500">/ forever</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Every registered member begins here with the official Basic Seal.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0 mt-0.5" />
                      <span>Official Basic Seal displayed on your profile</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0 mt-0.5" />
                      <span>Permanent canonical profile on Artistocean</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0 mt-0.5" />
                      <span>10 showcase works &amp; 5 feed posts / month</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#0E7490] shrink-0 mt-0.5" />
                      <span>Regional Circles &amp; cultural discovery</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-5 pt-3.5 border-t border-stone-200/80">
                  {isPrime ? (
                    <button
                      type="button"
                      onClick={handleDowngrade}
                      className="ao-btn-stone w-full py-2 text-xs"
                      title="Test downgrading to Basic Plan"
                    >
                      Downgrade to Basic Plan
                    </button>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5 py-2 text-xs text-[#0B556A] font-semibold">
                      <ShieldCheck className="h-4 w-4 text-[#0E7490]" />
                      <span>Active Default Plan</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Prime Tier Maritime Navy Folio Card */}
              <div className="ao-folio-dark rounded-2xl p-5 flex flex-col justify-between text-[#FFFFFF] onboarding-white-text">
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/15">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MembershipSeal
                        tier="prime"
                        profileType={targetCreator?.profileType}
                        userType={roleLabel}
                        isExplorer={isArtExplorer}
                        size="sm"
                      />
                      <span className="text-xs font-bold text-[#FDE68A] truncate">
                        {roleLabel} Prime
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#7DD3FC] shrink-0">
                      {isPrime ? 'Active' : 'Recommended'}
                    </span>
                  </div>

                  <div className="font-mono tabular-nums text-2xl font-extrabold text-[#FFFFFF] onboarding-white-text">
                    ₹499 <span className="text-xs font-sans font-normal text-[#B8D0F2]">/ year</span>
                  </div>
                  <p className="text-xs text-[#D6E4F7] mt-1">
                    Unlock full patronage privileges and your official Prime Seal.
                  </p>

                  <ul className="mt-4 space-y-2 text-xs text-[#EAF2FC]">
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#FDE68A] shrink-0 mt-0.5" />
                      <span>Official {roleLabel} Prime Seal on profile &amp; directory</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0 mt-0.5" />
                      <span>Direct WhatsApp &amp; unmasked telephone contact</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0 mt-0.5" />
                      <span>Unlimited portfolio works &amp; feed publications</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0 mt-0.5" />
                      <span>Priority directory ranking &amp; 0% platform fee</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-5 pt-3.5 border-t border-white/15">
                  {isPrime ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('analytics')}
                      className="w-full py-2.5 text-xs font-bold rounded-xl bg-white hover:bg-[#FAF8F4] text-[#0B1E38] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <TrendingUp className="h-3.5 w-3.5 text-[#0E7490]" />
                      <span>Open Creator Analytics</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartCheckout}
                      className="w-full py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-[#0B1E38] transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Crown className="h-3.5 w-3.5" />
                      <span>Upgrade to Prime · ₹499/yr</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: Creator Analytics (Unlocked on Prime) */}
          {activeTab === 'analytics' && isPrime && paymentStep === 'overview' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="ao-sub-panel p-3.5">
                  <span className="text-[11px] text-slate-500">Profile Impressions</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    {activeProfile?.stats.profileViews.toLocaleString() || '9,840'}
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700">+28% this month</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-[11px] text-slate-500">Total Followers</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    {activeProfile?.stats.followersCount.toLocaleString() || '1,420'}
                  </div>
                  <span className="text-[11px] font-semibold text-[#0B556A]">+64 this week</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-[11px] text-slate-500">Showcase Plays</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    3,412
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-700">Top featured work</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-[11px] text-slate-500">Network Reach</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    18.4k
                  </div>
                  <span className="text-[11px] text-slate-500">Regional Circles</span>
                </div>
              </div>

              <div className="ao-sub-panel p-4 space-y-2.5">
                <h4 className="font-display font-bold text-[#0B1E38] text-sm">
                  Top Discovery Channels
                </h4>
                <div className="divide-y divide-stone-200/80 text-xs">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-slate-700">Regional Discipline Network</span>
                    <span className="text-[#0B556A] font-mono tabular-nums font-bold">46%</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-slate-700">Assigned Artist Circles</span>
                    <span className="text-[#0B556A] font-mono tabular-nums font-bold">28%</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-slate-700">Direct Profile Share Links</span>
                    <span className="text-[#0B556A] font-mono tabular-nums font-bold">16%</span>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <span className="text-slate-700">Global Directory Search</span>
                    <span className="text-[#0B556A] font-mono tabular-nums font-bold">10%</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
