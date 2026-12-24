import React, { useEffect, useState } from 'react';
import { X, Crown, Sparkles, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp, PRIME_DISPLAY_PRICE, PRIME_DISCOUNT_PERCENT } from '../context/AppContext';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { getPrimeSubscriptionStatus } from '../utils/primeSubscription';

const GOLD_FOIL_GRADIENT =
  'linear-gradient(135deg, #8F5B10 0%, #D99B2B 18%, #FFF4B8 43%, #F2C14B 60%, #B37414 80%, #FCE28F 100%)';
const GOLD_CTA_GRADIENT =
  'linear-gradient(180deg, #FFF5C0 0%, #F4C857 42%, #D79624 85%, #B57512 100%)';
const ROYAL_NAVY_BAND_GRADIENT =
  'linear-gradient(180deg, #1642B8 0%, #0B2575 52%, #05133E 100%)';
const ROYAL_PILL_GRADIENT =
  'linear-gradient(180deg, #1B4ED4 0%, #0D2B86 50%, #041038 100%)';

const DISMISSED_SESSION_KEY = 'artistocean_basic_upgrade_dismissed';

export const BasicUpgradeOfferModal: React.FC = () => {
  const {
    currentUser,
    activeProfile,
    creators,
    basicUpgradePrice,
    basicUpgradeCouponCode,
    isBasicUpgradeOfferActive,
    upgradeToPrime,
    showToast,
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const profileToCheck =
    activeProfile ||
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    creators.find((c) => c.userId === currentUser?.id) ||
    creators[0];

  const primeStatus = profileToCheck ? getPrimeSubscriptionStatus(profileToCheck) : { isEffectivePrime: true };
  const isBasicTier = Boolean(currentUser && profileToCheck && !primeStatus.isEffectivePrime);

  useEffect(() => {
    if (!isBasicTier || !isBasicUpgradeOfferActive) {
      setIsOpen(false);
      return;
    }

    try {
      const dismissed = sessionStorage.getItem(DISMISSED_SESSION_KEY);
      if (dismissed === 'true') {
        return;
      }
    } catch {
      // ignore
    }

    // Trigger after 15 seconds of usage for basic users
    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 15000);

    return () => window.clearTimeout(timer);
  }, [isBasicTier, isBasicUpgradeOfferActive]);

  const handleDismiss = () => {
    setIsOpen(false);
    try {
      sessionStorage.setItem(DISMISSED_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
  };

  const handleClaimUpgrade = () => {
    if (!profileToCheck) return;
    setIsApplying(true);
    window.setTimeout(() => {
      upgradeToPrime(profileToCheck.id, {
        id: 'basic-upgrade-promo',
        code: basicUpgradeCouponCode,
        discountAmount: Math.max(0, PRIME_DISPLAY_PRICE - basicUpgradePrice),
        finalPrice: basicUpgradePrice,
      }, 1);
      setIsApplying(false);
      setIsOpen(false);
      showToast(`Congratulations! Your profile has been upgraded to Prime (₹${basicUpgradePrice}).`);
    }, 600);
  };

  if (!isOpen || !isBasicTier || !isBasicUpgradeOfferActive || !profileToCheck) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="basic-upgrade-offer-title"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#040B24]/80 backdrop-blur-sm p-3 sm:p-5 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <div
        className="relative w-full max-w-[560px] rounded-[26px] p-[2.5px] shadow-[0_28px_72px_-12px_rgba(3,9,32,0.85)] animate-in zoom-in-95 duration-200"
        style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
      >
        <div
          className="relative max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-[23.5px] p-6 sm:p-8"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 92% 48% at 50% 0%, #D9E7FF 0%, #F2F7FF 34%, #FCF8EE 68%, #DFEAFD 100%)',
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close upgrade offer"
            className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#0A2268] bg-white/95 hover:bg-[#0A2268] text-[#0A2268] hover:text-[#FFFFFF] shadow-sm transition-colors cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>

          {/* Header Branding */}
          <div className="flex flex-col items-center text-center">
            <ArtistOceanLogo isDark={false} size="md" showText={true} />

            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#D99B2B] bg-[#FFF9E6] text-[#8F5B10] text-xs font-bold tracking-wide uppercase shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#D99B2B]" />
              <span>Exclusive Member Upgrade</span>
            </div>

            <h2
              id="basic-upgrade-offer-title"
              className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#06143E] tracking-tight leading-tight"
            >
              Upgrade to Prime for Just ₹{basicUpgradePrice}
            </h2>

            <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
              You are currently on the <strong className="text-[#0B1E38]">Basic</strong> tier. Unlock your official Prime membership seal, priority discovery, and direct client connections today.
            </p>
          </div>

          {/* Offer Details Box */}
          <div className="mt-6 rounded-2xl border border-[#DEC482] bg-white/95 p-5 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#06143E] border-b border-stone-100 pb-3">
              <span>Promo Upgrade Price:</span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs line-through text-slate-400">₹{PRIME_DISPLAY_PRICE}</span>
                <span className="font-mono text-base text-emerald-700 font-extrabold">₹{basicUpgradePrice}</span>
                {basicUpgradePrice < PRIME_DISPLAY_PRICE && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {PRIME_DISCOUNT_PERCENT}% OFF
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-[#06143E] border-b border-stone-100 pb-3">
              <span>Applied Promo Code:</span>
              <span className="font-mono bg-amber-50 border border-amber-300 text-amber-900 px-2.5 py-1 rounded-lg text-xs font-bold">
                {basicUpgradeCouponCode}
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <Crown className="h-4 w-4 text-[#D99B2B] shrink-0" />
                <span>Official Prime verification seal on your portfolio</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <ShieldCheck className="h-4 w-4 text-[#0E7490] shrink-0" />
                <span>Full telephone, email &amp; direct messaging access</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Unlimited product listings on AO Mart</span>
              </div>
            </div>
          </div>

          {/* Action CTA */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <div
              className="w-full sm:w-auto rounded-full p-[2.5px] shadow-[0_12px_28px_-6px_rgba(4,13,43,0.5)] transition-transform hover:scale-[1.01]"
              style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
            >
              <button
                type="button"
                onClick={handleClaimUpgrade}
                disabled={isApplying}
                style={{ backgroundImage: ROYAL_PILL_GRADIENT }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full px-8 py-3 text-sm sm:text-base font-extrabold italic text-white onboarding-white-text hover:brightness-110 transition-all cursor-pointer disabled:opacity-70"
              >
                <span>{isApplying ? 'Upgrading...' : `Claim Prime Upgrade (₹${basicUpgradePrice})`}</span>
                <ArrowRight className="h-4 w-4 text-[#FCE28E]" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-stone-300 bg-white/80 hover:bg-white text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
