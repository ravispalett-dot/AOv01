import React, { useEffect, useState } from 'react';
import { useApp, PRIME_ANNUAL_PRICE, PRIME_DISPLAY_PRICE, PRIME_DISCOUNT_PERCENT } from '../context/AppContext';
import { PrimeCouponValidationResult } from '../types';
import { getArtistOceanId } from '../utils/artistOceanId';
import { launchPayuCheckout } from '../services/payuCheckout';
import {
  formatNextPrimeExpiryForYears,
  getPrimeSubscriptionStatus,
  MAX_PRIME_RENEWAL_YEARS,
} from '../utils/primeSubscription';
import { MembershipSeal, getSealRoleLabel } from './seals/MembershipSeal';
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
  Ticket,
  Tag,
  AlertCircle,
  Calendar,
} from 'lucide-react';

export const PrimeModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    activeProfile,
    creators,
    selectedCreatorId,
    upgradeToPrime,
    downgradeToBasic,
    showToast,
    primeCoupons,
    validatePrimeCoupon,
  } = useApp();
  const [activeTab, setActiveTab] = useState<'tier' | 'analytics'>('tier');
  const [paymentStep, setPaymentStep] = useState<'overview' | 'checkout' | 'success'>('overview');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('patron@okhdfcbank');
  const [isProcessing, setIsProcessing] = useState(false);

  // Duration state (1 year, 2 years, or custom years)
  const [durationMode, setDurationMode] = useState<'1' | '2' | 'custom'>('1');
  const [customYearsInput, setCustomYearsInput] = useState<string>('3');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [couponResult, setCouponResult] = useState<PrimeCouponValidationResult | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [completedSummary, setCompletedSummary] = useState<{
    paidAmount: number;
    discountAmount: number;
    couponCode?: string;
    durationYears: number;
    validThrough: string;
    paymentId?: string;
  } | null>(null);

  useEffect(() => {
    if (activeModal !== 'prime') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        setPaymentStep('overview');
        setDurationMode('1');
        setCouponInput('');
        setCouponResult(null);
        setCompletedSummary(null);
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, isProcessing, setActiveModal]);

  if (activeModal !== 'prime') return null;

  const targetProfileId = activeProfile?.id || selectedCreatorId || '';
  const targetCreator = creators.find((c) => c.id === targetProfileId) || activeProfile;
  const targetAoId = targetCreator ? getArtistOceanId(targetCreator) : '';
  const primeStatus = getPrimeSubscriptionStatus(targetCreator);
  const isPrime = primeStatus.isEffectivePrime;
  const isExpiredPrime = primeStatus.isExpiredPrime;
  const isRenewing = isPrime || isExpiredPrime;
  const isArtExplorer = targetCreator?.userType === 'Art Explorer';
  const roleLabel = getSealRoleLabel(
    targetCreator?.profileType,
    targetCreator?.userType,
    isArtExplorer
  );

  const parsedCustomYears = parseInt(customYearsInput, 10);
  const selectedYears =
    durationMode === '1'
      ? 1
      : durationMode === '2'
      ? 2
      : Number.isFinite(parsedCustomYears)
      ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parsedCustomYears))
      : 1;
  const selectedYearsLabel = `${selectedYears} ${selectedYears === 1 ? 'Year' : 'Years'}`;
  const isCouponAllowed = selectedYears === 1;
  const previewValidThrough = formatNextPrimeExpiryForYears(
    targetCreator?.primeExpiresAt,
    isPrime,
    selectedYears
  );

  const basePrice = PRIME_ANNUAL_PRICE;
  const totalBasePrice = basePrice * selectedYears;
  const appliedCoupon = isCouponAllowed && couponResult?.valid && couponResult.coupon ? couponResult.coupon : null;
  const discountAmount = isCouponAllowed && couponResult?.valid ? couponResult.discountAmount : 0;
  const finalPrice = Math.max(0, totalBasePrice - discountAmount);

  // Active personal coupons specifically issued by Admin to this member
  const todayIso = new Date().toISOString().split('T')[0];
  const personalAvailableCoupons = primeCoupons.filter((c) => {
    if (!c.isActive || c.scope !== 'individual') return false;
    if (c.expiresAt && c.expiresAt < todayIso) return false;
    if (typeof c.maxUses === 'number' && c.maxUses > 0 && c.usedCount >= c.maxUses) return false;
    if (c.usedByProfileIds.includes(targetProfileId)) return false;
    const matchesProfile = Boolean(c.targetProfileId && c.targetProfileId === targetProfileId);
    const matchesAoId = Boolean(
      c.targetAoId && targetAoId && c.targetAoId.toUpperCase() === targetAoId.toUpperCase()
    );
    return matchesProfile || matchesAoId;
  });

  const handleSelectDurationMode = (mode: '1' | '2' | 'custom') => {
    setDurationMode(mode);
    const nextYears =
      mode === '1'
        ? 1
        : mode === '2'
        ? 2
        : Number.isFinite(parseInt(customYearsInput, 10))
        ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parseInt(customYearsInput, 10)))
        : 3;
    if (nextYears > 1 && couponResult) {
      setCouponResult(null);
      if (couponResult.valid) {
        showToast('Coupon removed: coupon codes apply only to the 1-Year plan.');
      }
    }
  };

  const handleCustomYearsInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 2);
    setCustomYearsInput(digits);
    const parsed = parseInt(digits, 10);
    if (Number.isFinite(parsed) && parsed > 1 && couponResult) {
      setCouponResult(null);
      if (couponResult.valid) {
        showToast('Coupon removed: coupon codes apply only to the 1-Year plan.');
      }
    }
  };

  const resetModalAndClose = () => {
    setPaymentStep('overview');
    setDurationMode('1');
    setCouponInput('');
    setCouponResult(null);
    setPaymentError(null);
    setCompletedSummary(null);
    setActiveModal(null);
  };

  const handleStartCheckout = (prefillCode?: string) => {
    setCompletedSummary(null);
    setDurationMode('1');
    if (prefillCode) {
      const normalized = prefillCode.trim().toUpperCase();
      setCouponInput(normalized);
      setCouponResult(validatePrimeCoupon(normalized, targetProfileId, basePrice));
    } else {
      setCouponInput('');
      setCouponResult(null);
    }
    setPaymentStep('checkout');
  };

  const handleApplyCoupon = (codeOverride?: string) => {
    if (!isCouponAllowed) {
      showToast('Coupon codes apply only to the 1-Year plan. Switch to 1 Year to redeem.');
      return;
    }
    const raw = (codeOverride ?? couponInput).trim().toUpperCase();
    setCouponInput(raw);
    const result = validatePrimeCoupon(raw, targetProfileId, basePrice);
    setCouponResult(result);
    if (result.valid) {
      showToast(result.message);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponInput('');
    setCouponResult(null);
  };

  const handleConfirmPaymentAndUpgrade = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setPaymentError(null);
    setIsProcessing(true);
    const couponPayload =
      isCouponAllowed && appliedCoupon
        ? {
            id: appliedCoupon.id,
            code: appliedCoupon.code,
            discountAmount,
            finalPrice,
          }
        : undefined;

    // 100% coupon discount activates instantly with no gateway charge
    if (finalPrice === 0) {
      const snapshot = {
        paidAmount: 0,
        discountAmount,
        couponCode: couponPayload?.code,
        durationYears: selectedYears,
        validThrough: previewValidThrough,
      };
      setTimeout(() => {
        setIsProcessing(false);
        upgradeToPrime(targetProfileId, couponPayload, selectedYears);
        setCompletedSummary(snapshot);
        setPaymentStep('success');
        setTimeout(() => {
          resetModalAndClose();
        }, 2400);
      }, 500);
      return;
    }

    const result = await launchPayuCheckout({
      purpose: isRenewing ? 'prime_renewal' : 'prime_subscription',
      profileId: targetProfileId,
      durationYears: selectedYears,
      couponCode: couponPayload?.code,
      title: 'Artistocean Prime',
      description: `${roleLabel} Prime Seal · ${selectedYearsLabel}`,
      customerName: targetCreator?.name || targetCreator?.artistName,
      customerEmail: targetCreator?.email,
      customerPhone: targetCreator?.mobileNumber,
    });

    setIsProcessing(false);
    if (!result.ok || !result.verified) {
      setPaymentError(
        result.error || 'Payment could not be completed. Please try again.'
      );
      if (result.error && !result.cancelled) {
        showToast(result.error);
      }
      return;
    }

    const snapshot = {
      paidAmount: result.amountINR ?? finalPrice,
      discountAmount,
      couponCode: couponPayload?.code,
      durationYears: selectedYears,
      validThrough: previewValidThrough,
      paymentId: result.paymentId,
    };
    upgradeToPrime(targetProfileId, couponPayload, selectedYears);
    setCompletedSummary(snapshot);
    setPaymentStep('success');
    setTimeout(() => {
      resetModalAndClose();
    }, 2800);
  };

  const handleDowngrade = () => {
    downgradeToBasic(targetProfileId);
    showToast('Profile returned to Basic Plan with Basic Seal.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isProcessing) {
          resetModalAndClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Artistocean Prime Membership"
        className="ao-modal-card w-full max-w-2xl my-6 text-slate-900"
      >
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
                {isPrime
                  ? `Prime Seal Valid Through ${primeStatus.formattedValidThrough}. Annual renewal is required every year or the account reverts to Basic Seal.`
                  : isExpiredPrime
                  ? `Your 1-year Prime membership expired on ${primeStatus.formattedExpiredOn} and reverted to the Basic Seal. Renew for 1 year to restore your Prime Seal.`
                  : 'All registered members begin on the Basic Plan. Basic to Prime upgrades are valid for 1 year and require annual renewal.'}
              </p>
            </div>

            <button
              type="button"
              onClick={resetModalAndClose}
              disabled={isProcessing}
              className="rounded-xl p-2 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] border border-transparent hover:border-stone-200 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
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
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 gap-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentStep('overview');
                      setCouponInput('');
                      setCouponResult(null);
                    }}
                    className="ao-btn-stone px-2.5 py-1 text-xs"
                  >
                    ← Back to Plans
                  </button>
                  <span className="text-sm font-bold text-[#0B1E38]">
                    {isRenewing
                      ? `Renew Prime Membership (${selectedYearsLabel})`
                      : `Upgrade to Prime Membership (${selectedYearsLabel})`}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono line-through text-slate-400 tabular-nums">
                    ₹{discountAmount > 0 ? totalBasePrice : PRIME_DISPLAY_PRICE * selectedYears}
                  </span>
                  <span className={`text-xs font-mono font-bold tabular-nums ${finalPrice === 0 ? 'text-emerald-700' : 'text-[#A14B0C]'}`}>
                    {finalPrice === 0 ? 'FREE (₹0)' : `₹${finalPrice} (${selectedYearsLabel})`}
                  </span>
                </div>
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
                    {roleLabel} Prime Seal · Valid Through {previewValidThrough}
                  </div>
                  <p className="text-sm font-bold text-[#0B1E38] mt-0.5">
                    {targetCreator?.name || targetCreator?.artistName || 'Member'}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Unlocks your official Prime Seal, Direct Chat, unmasked phone calling, and WhatsApp artist messaging for {selectedYearsLabel}.
                  </p>
                </div>
              </div>

              {/* Seal Renewal / Plan Duration Selector (1 Year, 2 Years, or Custom Years) */}
              <div className="ao-sub-panel p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-[#0E7490] shrink-0" />
                    <span className="text-xs font-bold text-[#0B1E38]">Select Renewal Duration</span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#A14B0C] tabular-nums">
                    ₹{basePrice} × {selectedYears} = ₹{totalBasePrice}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectDurationMode('1')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      durationMode === '1'
                        ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] ring-1 ring-[#0E7490]/25'
                        : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0B1E38]">1 Year</div>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-xs font-mono font-bold text-[#0B556A] tabular-nums">
                        ₹{basePrice}
                      </span>
                      <span className="text-[10px] font-mono line-through text-slate-400 tabular-nums">
                        ₹{PRIME_DISPLAY_PRICE}
                      </span>
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium mt-0.5">Coupon eligible</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectDurationMode('2')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      durationMode === '2'
                        ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] ring-1 ring-[#0E7490]/25'
                        : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0B1E38]">2 Years</div>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-xs font-mono font-bold text-[#0B556A] tabular-nums">
                        ₹{basePrice * 2}
                      </span>
                      <span className="text-[10px] font-mono line-through text-slate-400 tabular-nums">
                        ₹{PRIME_DISPLAY_PRICE * 2}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">2 × ₹{basePrice}/yr</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectDurationMode('custom')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      durationMode === 'custom'
                        ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] ring-1 ring-[#0E7490]/25'
                        : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#0B1E38]">Custom</div>
                    <div className="text-xs font-mono font-bold text-[#0B556A] tabular-nums mt-0.5">
                      {durationMode === 'custom' ? `₹${totalBasePrice}` : `1–${MAX_PRIME_RENEWAL_YEARS} Yrs`}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">Choose years</div>
                  </button>
                </div>

                {durationMode === 'custom' && (
                  <div className="rounded-xl border border-sky-200/90 bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                    <label htmlFor="pm-custom-years" className="text-xs font-semibold text-slate-700">
                      Number of Years (1–{MAX_PRIME_RENEWAL_YEARS}):
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="pm-custom-years"
                        type="number"
                        min={1}
                        max={MAX_PRIME_RENEWAL_YEARS}
                        step={1}
                        value={customYearsInput}
                        onChange={(e) => handleCustomYearsInput(e.target.value)}
                        onBlur={() => {
                          const clamped = Number.isFinite(parseInt(customYearsInput, 10))
                            ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parseInt(customYearsInput, 10)))
                            : 1;
                          setCustomYearsInput(String(clamped));
                        }}
                        className="w-20 px-2.5 py-1 rounded-lg border border-stone-300 bg-white text-xs font-mono font-bold text-center text-[#0B1E38] focus:outline-none focus:border-[#0E7490] tabular-nums"
                      />
                      <span className="text-xs font-semibold text-slate-600">
                        {selectedYearsLabel} = <strong className="font-mono text-[#0B556A]">₹{totalBasePrice}</strong>
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Prime Coupon Code Application Panel (Strictly 1-Year Plan Only) */}
              <div className="ao-sub-panel p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[#0E7490] shrink-0" />
                    <span className="text-xs font-bold text-[#0B1E38]">
                      Have an Event or Personal Coupon Code?
                    </span>
                  </div>
                  {appliedCoupon ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      Saved ₹{discountAmount}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-500">1-Year Plan Only</span>
                  )}
                </div>

                {!isCouponAllowed ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                    <div className="flex items-center gap-2 min-w-0">
                      <AlertCircle className="h-4 w-4 text-[#B45309] shrink-0" />
                      <span>
                        Coupon codes apply only to the <strong>1-Year</strong> plan. Switch to 1 Year to redeem a coupon.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectDurationMode('1')}
                      className="px-2.5 py-1 rounded-lg bg-[#0B1E38] hover:bg-[#13325A] text-white onboarding-white-text text-xs font-bold cursor-pointer shrink-0"
                    >
                      Switch to 1 Year
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Personal coupon quick-apply strip if Admin issued one for this user */}
                    {personalAvailableCoupons.length > 0 && !appliedCoupon && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/75 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Tag className="h-3.5 w-3.5 text-[#A14B0C] shrink-0" />
                          <span className="text-xs text-slate-800">
                            Personal coupon assigned to you:{' '}
                            <strong className="font-mono text-[#0B1E38]">{personalAvailableCoupons[0].code}</strong>{' '}
                            <span className="text-[#A14B0C] font-semibold">
                              (
                              {personalAvailableCoupons[0].discountType === 'percent'
                                ? `${personalAvailableCoupons[0].discountValue}% Off`
                                : `₹${personalAvailableCoupons[0].discountValue} Off`}
                              )
                            </span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon(personalAvailableCoupons[0].code)}
                          className="px-3 py-1 rounded-lg bg-[#0B1E38] hover:bg-[#13325A] text-white onboarding-white-text text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          Apply Now
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase();
                          setCouponInput(val);
                          if (couponResult) setCouponResult(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleApplyCoupon();
                          }
                        }}
                        placeholder="Enter coupon code (e.g. AOWELCOME20)"
                        className="flex-1 px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-mono uppercase tracking-wider text-slate-900 focus:outline-none focus:border-[#0E7490]"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="ao-btn-stone px-4 py-2 text-xs font-bold shrink-0"
                        >
                          Remove Coupon
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleApplyCoupon()}
                          disabled={!couponInput.trim()}
                          className="ao-btn-navy onboarding-white-text px-4 py-2 text-xs font-bold shrink-0 disabled:opacity-45"
                        >
                          Apply Code
                        </button>
                      )}
                    </div>

                    {couponResult && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs flex items-start gap-2 border ${
                          couponResult.valid
                            ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50/90 border-rose-200 text-rose-800'
                        }`}
                      >
                        {couponResult.valid ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-semibold">{couponResult.message}</div>
                          {couponResult.valid && couponResult.coupon && (
                            <div className="text-xs text-emerald-700 mt-0.5">
                              {couponResult.coupon.title} ·{' '}
                              {couponResult.coupon.scope === 'event' ? 'Common Event Coupon' : 'Personal Member Coupon'}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Payment Method Selector — Hidden when coupon makes Prime 100% Free */}
              {finalPrice === 0 ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-emerald-900">
                      100% Discount Applied — No Payment Required
                    </div>
                    <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                      Coupon <strong className="font-mono">{appliedCoupon?.code}</strong> covers the full ₹{basePrice} 1-year Prime fee. Click below to redeem your coupon and activate your official {roleLabel} Prime Seal immediately.
                    </p>
                  </div>
                </div>
              ) : (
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
                      <div className="text-xs text-slate-500">GPay, PhonePe, Paytm</div>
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
                      <div className="text-xs text-slate-500">Debit / Credit</div>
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
                      <div className="text-xs text-slate-500">All Indian Banks</div>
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
                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <QrCode className="h-3.5 w-3.5 text-[#0E7490]" />
                        <span>Instant activation via secure PayUMoney gateway</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Price Breakdown */}
              <div className="ao-sub-panel p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Regular Display Price ({selectedYearsLabel} × ₹{PRIME_DISPLAY_PRICE})</span>
                  <span className="font-mono line-through tabular-nums">
                    ₹{(PRIME_DISPLAY_PRICE * selectedYears).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {roleLabel} Prime Offer ({selectedYearsLabel} × ₹{basePrice})
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">₹{totalBasePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Valid Through</span>
                  <span className="font-mono font-semibold text-[#0B556A] tabular-nums">{previewValidThrough}</span>
                </div>
                {appliedCoupon && discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Coupon Discount ({appliedCoupon.code} · 1 Yr)</span>
                    <span className="font-mono tabular-nums">−₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                {paymentError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{paymentError}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500">Total Due Today ({selectedYearsLabel})</div>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-xl font-extrabold font-mono tabular-nums ${finalPrice === 0 ? 'text-emerald-700' : 'text-[#0B1E38]'}`}>
                        ₹{finalPrice.toFixed(2)}
                      </span>
                      {finalPrice === 0 && (
                        <span className="text-xs font-bold text-emerald-700">FREE</span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmPaymentAndUpgrade}
                    disabled={isProcessing}
                    className="ao-btn-navy onboarding-white-text px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>{finalPrice === 0 ? 'Activating Prime...' : 'Awaiting PayUMoney...'}</span>
                      </>
                    ) : finalPrice === 0 ? (
                      <>
                        <Ticket className="h-4 w-4 text-amber-300" />
                        <span>Redeem Coupon &amp; Activate Prime (₹0)</span>
                      </>
                    ) : (
                      <>
                        <Crown className="h-4 w-4 text-amber-300" />
                        <span>
                          {isRenewing
                            ? `Pay ₹${finalPrice} via PayUMoney · Renew (${selectedYearsLabel})`
                            : `Pay ₹${finalPrice} via PayUMoney · Activate (${selectedYearsLabel})`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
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
                  Your official <strong className="text-[#0B1E38]">{roleLabel} Prime Seal</strong> is active for{' '}
                  <strong className="text-[#0B1E38]">
                    {completedSummary?.durationYears ?? 1}{' '}
                    {(completedSummary?.durationYears ?? 1) === 1 ? 'year' : 'years'}
                  </strong>{' '}
                  (Valid Through <strong className="text-[#0B556A]">{completedSummary?.validThrough}</strong>).
                </p>
                {completedSummary?.couponCode && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {completedSummary.paidAmount === 0
                      ? `Activated Free (₹0) via Coupon ${completedSummary.couponCode}`
                      : `Paid ₹${completedSummary.paidAmount} · Saved ₹${completedSummary.discountAmount} with Coupon ${completedSummary.couponCode}`}
                  </p>
                )}
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Direct Chat, WhatsApp &amp; Unmasked Telephone Contacts Unlocked</span>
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
                    <span className="text-xs font-semibold text-slate-500 shrink-0">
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
                    <span className="text-xs font-semibold text-[#7DD3FC] shrink-0">
                      {isPrime ? 'Active' : 'Recommended'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono tabular-nums">
                    <span className="text-2xl font-extrabold text-[#FFFFFF] onboarding-white-text">
                      ₹{basePrice}
                    </span>
                    <span className="text-sm line-through text-[#94A3B8]">
                      ₹{PRIME_DISPLAY_PRICE}
                    </span>
                    <span className="text-[11px] font-sans font-bold text-[#0B1E38] bg-[#FDE68A] px-1.5 py-0.5 rounded">
                      {PRIME_DISCOUNT_PERCENT}% OFF
                    </span>
                    <span className="text-xs font-sans font-normal text-[#B8D0F2]">/ 1 year</span>
                  </div>
                  <p className="text-xs text-[#D6E4F7] mt-1">
                    Valid for 1 year from activation. Subject to annual renewal; unrenewed accounts automatically revert to Basic Plan &amp; Basic Seal.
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

                  {!isPrime && personalAvailableCoupons.length > 0 && (
                    <div className="mt-4 rounded-xl border border-amber-300/35 bg-white/10 p-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#FDE68A] flex items-center gap-1.5">
                          <Ticket className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate font-mono">{personalAvailableCoupons[0].code}</span>
                        </div>
                        <div className="text-xs text-[#D6E4F7]">
                          Personal offer:{' '}
                          {personalAvailableCoupons[0].discountType === 'percent'
                            ? `${personalAvailableCoupons[0].discountValue}% Off`
                            : `₹${personalAvailableCoupons[0].discountValue} Off`}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartCheckout(personalAvailableCoupons[0].code)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#FBBF24] hover:bg-[#FCD34D] text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-3.5 border-t border-white/15 space-y-2">
                  {isPrime ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStartCheckout()}
                        className={`w-full py-2.5 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          primeStatus.isExpiringSoon
                            ? 'bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-[#0B1E38] shadow-md'
                            : 'bg-white/15 hover:bg-white/20 text-[#FFFFFF] border border-white/20'
                        }`}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span>
                          {primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null
                            ? `Renew Prime (${primeStatus.daysRemaining === 0 ? 'Expires Today' : `${primeStatus.daysRemaining}d left`})`
                            : `Renew Early (+1 Yr · Valid thru ${primeStatus.formattedValidThrough})`}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('analytics')}
                        className="w-full py-2 text-xs font-bold rounded-xl bg-white hover:bg-[#FAF8F4] text-[#0B1E38] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <TrendingUp className="h-3.5 w-3.5 text-[#0E7490]" />
                        <span>Open Creator Analytics</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStartCheckout()}
                        className="w-full py-2.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-[#0B1E38] transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isExpiredPrime ? <RefreshCw className="h-3.5 w-3.5" /> : <Crown className="h-3.5 w-3.5" />}
                        <span>
                          {isExpiredPrime ? `Renew Prime (1 Yr) · ₹${basePrice}` : `Upgrade to Prime · ₹${basePrice}/yr`}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStartCheckout()}
                        className="w-full py-1.5 text-xs font-semibold text-[#7DD3FC] hover:text-[#FFFFFF] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>Have a Coupon Code? Redeem at Checkout</span>
                      </button>
                    </>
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
                  <span className="text-xs text-slate-500">Profile Impressions</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    {activeProfile?.stats.profileViews.toLocaleString() || '9,840'}
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">+28% this month</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-xs text-slate-500">Total Followers</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    {activeProfile?.stats.followersCount.toLocaleString() || '1,420'}
                  </div>
                  <span className="text-xs font-semibold text-[#0B556A]">+64 this week</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-xs text-slate-500">Showcase Plays</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    3,412
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">Top featured work</span>
                </div>

                <div className="ao-sub-panel p-3.5">
                  <span className="text-xs text-slate-500">Network Reach</span>
                  <div className="text-2xl font-extrabold text-[#0B1E38] font-mono tabular-nums mt-1">
                    18.4k
                  </div>
                  <span className="text-xs text-slate-500">Regional Circles</span>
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
