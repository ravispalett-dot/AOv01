import React, { useEffect, useRef, useState } from 'react';
import { X, Crown, Monitor, Users, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArtistOceanLogo } from './ArtistOceanLogo';

const FIRST_TRIGGER_SECONDS = 30; // 30 seconds of usage for new unregistered visitors
const SECOND_TRIGGER_SECONDS = 300; // 5 minutes of usage
const HAS_LOGGED_IN_STORAGE_KEY = 'artistocean_has_logged_in';

// Exact Public Profile metallic-gold & deep royal-navy branding gradients
const GOLD_FOIL_GRADIENT =
  'linear-gradient(135deg, #8F5B10 0%, #D99B2B 18%, #FFF4B8 43%, #F2C14B 60%, #B37414 80%, #FCE28F 100%)';
const GOLD_CTA_GRADIENT =
  'linear-gradient(180deg, #FFF5C0 0%, #F4C857 42%, #D79624 85%, #B57512 100%)';
const ROYAL_NAVY_BAND_GRADIENT =
  'linear-gradient(180deg, #1642B8 0%, #0B2575 52%, #05133E 100%)';
const ROYAL_PILL_GRADIENT =
  'linear-gradient(180deg, #1B4ED4 0%, #0D2B86 50%, #041038 100%)';

const readHasEverLoggedIn = (): boolean => {
  try {
    return window.localStorage.getItem(HAS_LOGGED_IN_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

export const ArtistSignupOfferModal: React.FC = () => {
  const { currentUser, isAdmin, activeModal, setActiveModal } = useApp();
  const isLoggedIn = Boolean(currentUser || isAdmin);
  const [hasEverLoggedIn, setHasEverLoggedIn] = useState<boolean>(readHasEverLoggedIn);
  const [isOpen, setIsOpen] = useState(false);

  const elapsedSecondsRef = useRef(0);
  const firstTriggeredRef = useRef(false);
  const secondTriggeredRef = useRef(false);
  const pendingOpenRef = useRef(false);
  const activeModalRef = useRef(activeModal);

  useEffect(() => {
    activeModalRef.current = activeModal;
  }, [activeModal]);

  // Mark user as having logged in so the signup offer never triggers for logged-in or returning users
  useEffect(() => {
    if (isLoggedIn) {
      setHasEverLoggedIn(true);
      try {
        window.localStorage.setItem(HAS_LOGGED_IN_STORAGE_KEY, 'true');
      } catch {
        // Ignore storage errors in restricted environments
      }
    }
  }, [isLoggedIn]);

  const shouldSuppressOffer = isLoggedIn || hasEverLoggedIn;

  // Never trigger for logged-in users or users who have already logged in; only trigger for new unregistered visitors
  useEffect(() => {
    if (shouldSuppressOffer) {
      setIsOpen(false);
      elapsedSecondsRef.current = 0;
      firstTriggeredRef.current = false;
      secondTriggeredRef.current = false;
      pendingOpenRef.current = false;
      return;
    }

    const timer = window.setInterval(() => {
      elapsedSecondsRef.current += 1;
      const elapsed = elapsedSecondsRef.current;

      const shouldTriggerFirst =
        !firstTriggeredRef.current && elapsed >= FIRST_TRIGGER_SECONDS;
      const shouldTriggerSecond =
        !secondTriggeredRef.current && elapsed >= SECOND_TRIGGER_SECONDS;

      if (shouldTriggerFirst) {
        firstTriggeredRef.current = true;
        if (activeModalRef.current === null) {
          setIsOpen(true);
        } else {
          pendingOpenRef.current = true;
        }
      } else if (shouldTriggerSecond) {
        secondTriggeredRef.current = true;
        if (activeModalRef.current === null) {
          setIsOpen(true);
        } else {
          pendingOpenRef.current = true;
        }
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [shouldSuppressOffer]);

  // If a scheduled trigger fired while another modal was open, show it once that modal closes (only if still eligible)
  useEffect(() => {
    if (shouldSuppressOffer) {
      pendingOpenRef.current = false;
      if (isOpen) setIsOpen(false);
      return;
    }
    if (activeModal === null && pendingOpenRef.current) {
      pendingOpenRef.current = false;
      setIsOpen(true);
    }
    if (activeModal !== null && isOpen) {
      setIsOpen(false);
    }
  }, [activeModal, shouldSuppressOffer, isOpen]);

  // Support Escape key dismissal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen || shouldSuppressOffer) return null;

  const handleArtistSignup = () => {
    setIsOpen(false);
    pendingOpenRef.current = false;
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: { userType: 'Professional Artist', profileType: 'Individual' },
      })
    );
    setActiveModal('onboarding');
  };

  const handleViewPrime = () => {
    setIsOpen(false);
    pendingOpenRef.current = false;
    setActiveModal('prime');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="artist-signup-offer-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#040B24]/78 backdrop-blur-sm p-3 sm:p-5 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setIsOpen(false);
        }
      }}
    >
      {/* Outer Brushed Metallic-Gold Foil Frame */}
      <div
        className="relative w-full max-w-[590px] rounded-[26px] p-[2.5px] shadow-[0_28px_72px_-12px_rgba(3,9,32,0.82),0_0_32px_-8px_rgba(242,193,75,0.45)] animate-in zoom-in-95 duration-200"
        style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
      >
        {/* Inner Celebratory Modal Surface (Public Profile Royal-Blue & Champagne-Gold Palette) */}
        <div
          className="relative max-h-[92vh] overflow-y-auto overflow-x-hidden rounded-[23.5px]"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 92% 48% at 50% 0%, #D9E7FF 0%, #F2F7FF 34%, #FCF8EE 68%, #DFEAFD 100%)',
          }}
        >
          {/* Decorative Gold & Royal-Blue Fireworks + Sweeping Side Ribbons */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 420"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute inset-x-0 top-0 w-full h-[360px] sm:h-[390px]"
          >
            <defs>
              <linearGradient id="nyRibbonBlueL" x1="0" y1="210" x2="210" y2="170" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#071A54" />
                <stop offset="50%" stopColor="#123BA8" />
                <stop offset="100%" stopColor="#2661E5" stopOpacity="0.45" />
              </linearGradient>
              <linearGradient id="nyRibbonBlueR" x1="600" y1="150" x2="380" y2="230" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#06174B" />
                <stop offset="52%" stopColor="#123BA8" />
                <stop offset="100%" stopColor="#2661E5" stopOpacity="0.4" />
              </linearGradient>
              <linearGradient id="nyRibbonGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#9B6210" />
                <stop offset="35%" stopColor="#FFF4B8" />
                <stop offset="70%" stopColor="#E6AE35" />
                <stop offset="100%" stopColor="#B37414" />
              </linearGradient>
            </defs>

            {/* Top-left royal-blue & gold fireworks */}
            <g transform="translate(84 82)" opacity="0.82">
              {Array.from({ length: 16 }).map((_, idx) => {
                const angle = (idx * 360) / 16;
                const isGold = idx % 2 === 0;
                return (
                  <line
                    key={`fw-tl-${idx}`}
                    x1="0"
                    y1="-8"
                    x2="0"
                    y2={isGold ? '-44' : '-35'}
                    stroke={isGold ? '#D89A26' : '#1B4ED4'}
                    strokeWidth={isGold ? '1.6' : '1.3'}
                    strokeLinecap="round"
                    transform={`rotate(${angle})`}
                    opacity={isGold ? '0.9' : '0.62'}
                  />
                );
              })}
              <circle cx="0" cy="0" r="3" fill="#FFF4B8" />
            </g>

            {/* Secondary small gold firework lower-left */}
            <g transform="translate(46 146)" opacity="0.68">
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 360) / 12;
                return (
                  <line
                    key={`fw-tl2-${idx}`}
                    x1="0"
                    y1="-5"
                    x2="0"
                    y2="-24"
                    stroke={idx % 2 === 0 ? '#E5AC38' : '#255CE0'}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    transform={`rotate(${angle})`}
                  />
                );
              })}
            </g>

            {/* Top-right gold & royal-blue fireworks */}
            <g transform="translate(502 78)" opacity="0.82">
              {Array.from({ length: 16 }).map((_, idx) => {
                const angle = (idx * 360) / 16;
                const isGold = idx % 2 === 0;
                return (
                  <line
                    key={`fw-tr-${idx}`}
                    x1="0"
                    y1="-7"
                    x2="0"
                    y2={isGold ? '-40' : '-31'}
                    stroke={isGold ? '#D89A26' : '#1B4ED4'}
                    strokeWidth={isGold ? '1.5' : '1.25'}
                    strokeLinecap="round"
                    transform={`rotate(${angle})`}
                    opacity={isGold ? '0.88' : '0.62'}
                  />
                );
              })}
              <circle cx="0" cy="0" r="2.8" fill="#FFF4B8" />
            </g>

            <g transform="translate(550 132)" opacity="0.72">
              {Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx * 360) / 12;
                return (
                  <line
                    key={`fw-tr2-${idx}`}
                    x1="0"
                    y1="-5"
                    x2="0"
                    y2="-26"
                    stroke={idx % 2 === 0 ? '#1138A6' : '#E5AC38'}
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    transform={`rotate(${angle})`}
                  />
                );
              })}
            </g>

            {/* Left sweeping royal-blue & brushed-gold ribbon */}
            <path
              d="M-10 218 C38 175, 92 186, 152 214 C96 200, 44 202, -10 248 Z"
              fill="url(#nyRibbonBlueL)"
              opacity="0.92"
            />
            <path
              d="M-10 245 C42 200, 96 198, 146 214 C94 209, 44 220, -10 264 Z"
              fill="url(#nyRibbonGold)"
              opacity="0.95"
            />

            {/* Right sweeping royal-blue & brushed-gold ribbon */}
            <path
              d="M610 156 C552 198, 494 218, 428 228 C498 205, 554 180, 610 128 Z"
              fill="url(#nyRibbonGold)"
              opacity="0.95"
            />
            <path
              d="M610 182 C548 220, 492 232, 422 236 C495 216, 554 196, 610 154 Z"
              fill="url(#nyRibbonBlueR)"
              opacity="0.92"
            />

            {/* Subtle metallic-gold confetti flecks */}
            <rect x="148" y="64" width="7" height="3.5" rx="1" transform="rotate(-24 148 64)" fill="#D99B2B" opacity="0.8" />
            <rect x="434" y="62" width="7" height="3.5" rx="1" transform="rotate(28 434 62)" fill="#D99B2B" opacity="0.8" />
            <rect x="66" y="226" width="6" height="3" rx="1" transform="rotate(35 66 226)" fill="#C8871B" opacity="0.85" />
            <path d="M524 218 Q536 224 528 236 Q522 244 532 250" stroke="#D99B2B" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          </svg>

          {/* Bottom Sweeping Public-Profile Blue & Gold Wave Ribbons */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 135"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute inset-x-0 bottom-0 w-full h-[112px] sm:h-[126px]"
          >
            <defs>
              <linearGradient id="nyBotBlue1" x1="0" y1="30" x2="600" y2="115" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#081D5C" />
                <stop offset="35%" stopColor="#1440B6" />
                <stop offset="70%" stopColor="#0A2370" />
                <stop offset="100%" stopColor="#040E30" />
              </linearGradient>
              <linearGradient id="nyBotBlue2" x1="0" y1="80" x2="600" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1F56DC" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#0D2C88" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#061648" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="nyBotGold" x1="0" y1="70" x2="600" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#A4670E" />
                <stop offset="22%" stopColor="#FFF4B8" />
                <stop offset="52%" stopColor="#E6AE35" />
                <stop offset="80%" stopColor="#FFF2B0" />
                <stop offset="100%" stopColor="#9B6210" />
              </linearGradient>
            </defs>

            <path
              d="M0 32 C105 58, 178 106, 300 98 C425 90, 502 52, 600 22 L600 135 L0 135 Z"
              fill="url(#nyBotBlue2)"
            />
            <path
              d="M0 64 C94 42, 184 96, 306 104 C432 112, 514 78, 600 44 L600 72 C510 102, 424 124, 302 114 C182 104, 96 64, 0 84 Z"
              fill="url(#nyBotGold)"
            />
            <path
              d="M0 80 C102 62, 198 108, 320 112 C442 116, 520 88, 600 66 L600 135 L0 135 Z"
              fill="url(#nyBotBlue1)"
            />
          </svg>

          {/* Top Bar: Centered Artist Ocean Logo + Circular Close Button */}
          <div className="relative z-20 flex items-center justify-center px-5 pt-4 sm:pt-5">
            <ArtistOceanLogo isDark={false} size="md" showText={true} />

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close signup offer"
              title="Close"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] border-[#0A2268] bg-white/95 hover:bg-[#0A2268] text-[#0A2268] hover:text-[#FFFFFF] shadow-sm transition-colors cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>

          {/* Main Content Stack */}
          <div className="relative z-10 px-4 sm:px-7 pt-1 pb-5 sm:pb-6 flex flex-col items-center">
            {/* Festive Centerpiece Emblem: Gold Crown + "NEW YEAR" + Royal-Navy Arched "OFFER" Ribbon + Gold Laurels + "FOR ARTISTS" */}
            <div className="w-full max-w-[465px] -mt-1">
              <svg
                viewBox="0 0 560 218"
                fill="none"
                role="img"
                aria-label="New Year Offer for Artists"
                className="w-full h-auto drop-shadow-[0_12px_20px_rgba(4,13,43,0.18)]"
              >
                <defs>
                  {/* Brushed Metallic-Gold Foil Gradients */}
                  <linearGradient id="emblemGoldText" x1="0" y1="36" x2="0" y2="112" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFF9D6" />
                    <stop offset="28%" stopColor="#FCE07A" />
                    <stop offset="58%" stopColor="#E4A82C" />
                    <stop offset="86%" stopColor="#B87612" />
                    <stop offset="100%" stopColor="#F5C958" />
                  </linearGradient>
                  <linearGradient id="emblemGoldBevel" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#945D0E" />
                    <stop offset="30%" stopColor="#F6CB5B" />
                    <stop offset="52%" stopColor="#FFF7C8" />
                    <stop offset="76%" stopColor="#D79723" />
                    <stop offset="100%" stopColor="#8A540C" />
                  </linearGradient>
                  <linearGradient id="emblemCrownGold" x1="230" y1="4" x2="330" y2="54" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#B07011" />
                    <stop offset="32%" stopColor="#FFF4B8" />
                    <stop offset="60%" stopColor="#EBB43A" />
                    <stop offset="100%" stopColor="#995F0E" />
                  </linearGradient>
                  {/* Deep Royal-Navy Arched Ribbon Gradient (Public Profile Branding) */}
                  <linearGradient id="emblemNavyRibbon" x1="90" y1="88" x2="470" y2="178" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#040D2B" />
                    <stop offset="25%" stopColor="#0B2472" />
                    <stop offset="50%" stopColor="#1642B8" />
                    <stop offset="75%" stopColor="#0A2168" />
                    <stop offset="100%" stopColor="#040D2B" />
                  </linearGradient>
                  <linearGradient id="emblemNavyTail" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#030A22" />
                    <stop offset="55%" stopColor="#0B226B" />
                    <stop offset="100%" stopColor="#05133E" />
                  </linearGradient>
                  <linearGradient id="emblemCapsuleGold" x1="150" y1="168" x2="410" y2="208" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#C48219" />
                    <stop offset="24%" stopColor="#FFEFA8" />
                    <stop offset="52%" stopColor="#F4C754" />
                    <stop offset="78%" stopColor="#FFF3B8" />
                    <stop offset="100%" stopColor="#B37212" />
                  </linearGradient>
                  <radialGradient id="emblemCenterGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF6C4" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#F2C14B" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#F2C14B" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Subtle Golden Aura Behind Emblem */}
                <ellipse cx="280" cy="112" rx="220" ry="74" fill="url(#emblemCenterGlow)" />

                {/* Left Metallic-Gold Laurel Sprig */}
                <g transform="translate(80 96) rotate(-14)">
                  <path d="M20 74 C0 48, -4 20, 12 -14" stroke="url(#emblemGoldBevel)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  <ellipse cx="14" cy="58" rx="9" ry="4.4" transform="rotate(-35 14 58)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="6" cy="40" rx="9.5" ry="4.5" transform="rotate(-24 6 40)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="4" cy="20" rx="9.5" ry="4.5" transform="rotate(-12 4 20)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="7" cy="2" rx="9" ry="4.2" transform="rotate(8 7 2)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="14" cy="-14" rx="7.5" ry="3.8" transform="rotate(24 14 -14)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-3" cy="50" rx="8.5" ry="4" transform="rotate(30 -3 50)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-8" cy="30" rx="8.8" ry="4.1" transform="rotate(22 -8 30)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-7" cy="10" rx="8.2" ry="3.9" transform="rotate(14 -7 10)" fill="url(#emblemGoldBevel)" />
                </g>

                {/* Right Metallic-Gold Laurel Sprig (Mirrored) */}
                <g transform="translate(480 96) scale(-1 1) rotate(-14)">
                  <path d="M20 74 C0 48, -4 20, 12 -14" stroke="url(#emblemGoldBevel)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                  <ellipse cx="14" cy="58" rx="9" ry="4.4" transform="rotate(-35 14 58)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="6" cy="40" rx="9.5" ry="4.5" transform="rotate(-24 6 40)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="4" cy="20" rx="9.5" ry="4.5" transform="rotate(-12 4 20)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="7" cy="2" rx="9" ry="4.2" transform="rotate(8 7 2)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="14" cy="-14" rx="7.5" ry="3.8" transform="rotate(24 14 -14)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-3" cy="50" rx="8.5" ry="4" transform="rotate(30 -3 50)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-8" cy="30" rx="8.8" ry="4.1" transform="rotate(22 -8 30)" fill="url(#emblemGoldBevel)" />
                  <ellipse cx="-7" cy="10" rx="8.2" ry="3.9" transform="rotate(14 -7 10)" fill="url(#emblemGoldBevel)" />
                </g>

                {/* Golden Crown Perched Above "NEW YEAR" */}
                <g transform="translate(232 4)">
                  <path
                    d="M12 42 L4 14 L27 28 L48 6 L69 28 L92 14 L84 42 Z"
                    fill="url(#emblemCrownGold)"
                    stroke="#8E590E"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <rect x="12" y="40" width="72" height="8" rx="3.5" fill="url(#emblemGoldBevel)" stroke="#8A540C" strokeWidth="1.2" />
                  {/* Crown pearl tips */}
                  <circle cx="4" cy="13" r="3.6" fill="#FFF6C4" stroke="#B37414" strokeWidth="1" />
                  <circle cx="48" cy="5.5" r="4.5" fill="#FFF6C4" stroke="#B37414" strokeWidth="1.1" />
                  <circle cx="92" cy="13" r="3.6" fill="#FFF6C4" stroke="#B37414" strokeWidth="1" />
                  {/* Royal Sapphire Center Jewel */}
                  <polygon points="48,22 54,30 48,37 42,30" fill="#133CAD" stroke="#FFF4B8" strokeWidth="1.1" />
                  <circle cx="29" cy="33" r="2.6" fill="#133CAD" stroke="#FFF4B8" strokeWidth="0.9" />
                  <circle cx="67" cy="33" r="2.6" fill="#133CAD" stroke="#FFF4B8" strokeWidth="0.9" />
                </g>

                {/* 3D Extruded "NEW YEAR" Metallic-Gold Display Title */}
                <g>
                  {/* Deep royal-navy 3D shadow extrusion */}
                  <text
                    x="280"
                    y="102"
                    textAnchor="middle"
                    fill="#071645"
                    stroke="#040D2B"
                    strokeWidth="7"
                    strokeLinejoin="round"
                    style={{
                      fontFamily: '"Plus Jakarta Sans", "Montserrat", "Roboto Condensed", sans-serif',
                      fontSize: '60px',
                      fontWeight: 900,
                      letterSpacing: '0.02em',
                    }}
                  >
                    NEW YEAR
                  </text>
                  <text
                    x="280"
                    y="98"
                    textAnchor="middle"
                    fill="#7D4C0A"
                    stroke="#7D4C0A"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                    style={{
                      fontFamily: '"Plus Jakarta Sans", "Montserrat", "Roboto Condensed", sans-serif',
                      fontSize: '60px',
                      fontWeight: 900,
                      letterSpacing: '0.02em',
                    }}
                  >
                    NEW YEAR
                  </text>
                  {/* Luminous gold foil foreground letters */}
                  <text
                    x="280"
                    y="95"
                    textAnchor="middle"
                    fill="url(#emblemGoldText)"
                    stroke="#FFF8D6"
                    strokeWidth="1"
                    strokeLinejoin="round"
                    style={{
                      fontFamily: '"Plus Jakarta Sans", "Montserrat", "Roboto Condensed", sans-serif',
                      fontSize: '60px',
                      fontWeight: 900,
                      letterSpacing: '0.02em',
                    }}
                  >
                    NEW YEAR
                  </text>
                </g>

                {/* Left & Right Folded Royal-Navy Ribbon Tails */}
                <path
                  d="M126 144 L60 162 L84 182 L68 206 L146 184 Z"
                  fill="url(#emblemNavyTail)"
                  stroke="url(#emblemGoldBevel)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M434 144 L500 162 L476 182 L492 206 L414 184 Z"
                  fill="url(#emblemNavyTail)"
                  stroke="url(#emblemGoldBevel)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* Main Arched Royal-Navy "OFFER" Ribbon Banner with Brushed Gold Frame */}
                <path
                  d="M108 112 Q280 86 452 112 L436 183 Q280 158 124 183 Z"
                  fill="url(#emblemNavyRibbon)"
                  stroke="url(#emblemGoldBevel)"
                  strokeWidth="4.2"
                  strokeLinejoin="round"
                />
                {/* Inner fine metallic-gold hairline bevel */}
                <path
                  d="M116 117 Q280 93 444 117 L430 176 Q280 152 130 176 Z"
                  fill="none"
                  stroke="#FCE28F"
                  strokeOpacity="0.52"
                  strokeWidth="1.2"
                />

                {/* Bold Dimensional White "OFFER" Text */}
                <text
                  x="280"
                  y="162"
                  textAnchor="middle"
                  fill="#030A22"
                  opacity="0.7"
                  style={{
                    fontFamily: '"Plus Jakarta Sans", "Montserrat", sans-serif',
                    fontSize: '58px',
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                  }}
                >
                  OFFER
                </text>
                <text
                  x="280"
                  y="158"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  style={{
                    fontFamily: '"Plus Jakarta Sans", "Montserrat", sans-serif',
                    fontSize: '58px',
                    fontWeight: 900,
                    letterSpacing: '0.06em',
                  }}
                >
                  OFFER
                </text>

                {/* Subtle Specular Glint Stars on the Gold Rim */}
                <g transform="translate(120 112)">
                  <path d="M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2 Z" fill="#FFFBE0" />
                </g>
                <g transform="translate(441 152)">
                  <path d="M0 -8 L1.8 -1.8 L8 0 L1.8 1.8 L0 8 L-1.8 1.8 L-8 0 L-1.8 -1.8 Z" fill="#FFFBE0" />
                </g>

                {/* Nested Metallic-Gold Arched Capsule: "★ FOR ARTISTS ★" */}
                <path
                  d="M168 175 Q280 162 392 175 C404 177 408 189 403 197 C399 203 392 206 384 205 Q280 193 176 205 C168 206 161 203 157 197 C152 189 156 177 168 175 Z"
                  fill="url(#emblemCapsuleGold)"
                  stroke="#FFF7CC"
                  strokeWidth="1.6"
                />
                <text
                  x="280"
                  y="194"
                  textAnchor="middle"
                  fill="#06143E"
                  style={{
                    fontFamily: '"Plus Jakarta Sans", "Montserrat", sans-serif',
                    fontSize: '18.5px',
                    fontWeight: 900,
                    letterSpacing: '0.1em',
                  }}
                >
                  ★ FOR ARTISTS ★
                </text>
              </svg>
            </div>

            {/* Offer Headline + Angled Public-Profile Navy & Gold Urgency Ribbon */}
            <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-center">
              <h2
                id="artist-signup-offer-title"
                className="text-[17px] sm:text-[20px] font-extrabold italic tracking-tight text-[#06143E] leading-snug"
              >
                If you are an Artist then Signup Now
              </h2>

              <span
                className="relative inline-flex items-center px-3.5 py-1 rounded-md -rotate-2 shadow-[0_8px_18px_-6px_rgba(4,13,43,0.55)] border border-[#F2C14B]/80 onboarding-white-text"
                style={{
                  backgroundImage:
                    'linear-gradient(108deg, #040D2B 0%, #1035A0 52%, #061646 100%)',
                }}
              >
                <span className="text-[12.5px] sm:text-[13.5px] font-extrabold italic tracking-wide text-[#FFF4B8]">
                  Very Few Signups Remaining!
                </span>
              </span>
            </div>

            {/* Gift Box + Two-Tier Royal-Navy & Brushed-Gold Offer Banner */}
            <div className="relative mt-3.5 w-full flex items-center justify-center">
              {/* Wrapped Ivory, Royal-Navy & Metallic-Gold Gift Box SVG */}
              <div className="relative z-20 -mr-5 sm:-mr-6 shrink-0 w-[82px] sm:w-[98px] drop-shadow-[0_10px_16px_rgba(4,13,43,0.28)]">
                <svg viewBox="0 0 120 116" fill="none" aria-hidden="true" className="w-full h-auto">
                  <defs>
                    <linearGradient id="giftBoxFront" x1="12" y1="42" x2="62" y2="108" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#EDE4CF" />
                    </linearGradient>
                    <linearGradient id="giftBoxSide" x1="62" y1="44" x2="108" y2="102" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#E6ECF8" />
                      <stop offset="100%" stopColor="#B8C7E6" />
                    </linearGradient>
                    <linearGradient id="giftRibbonNavy" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#1A4CD1" />
                      <stop offset="52%" stopColor="#0A2372" />
                      <stop offset="100%" stopColor="#040E30" />
                    </linearGradient>
                    <linearGradient id="giftRibbonGold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#9C6410" />
                      <stop offset="45%" stopColor="#FFF4B8" />
                      <stop offset="100%" stopColor="#D69422" />
                    </linearGradient>
                  </defs>

                  {/* Soft ground shadow */}
                  <ellipse cx="60" cy="108" rx="44" ry="6.5" fill="#06143E" opacity="0.22" />

                  {/* Box Left Front Face */}
                  <polygon points="16,49 60,64 60,108 16,92" fill="url(#giftBoxFront)" stroke="#D9C89E" strokeWidth="1" />
                  {/* Box Right Side Face */}
                  <polygon points="60,64 104,49 104,92 60,108" fill="url(#giftBoxSide)" stroke="#AEBEE0" strokeWidth="1" />

                  {/* Vertical Royal-Navy Ribbon Strips with Gold Trim */}
                  <polygon points="32,54 44,58 44,102 32,98" fill="url(#giftRibbonNavy)" stroke="url(#giftRibbonGold)" strokeWidth="1.2" />
                  <polygon points="76,58 88,54 88,98 76,102" fill="url(#giftRibbonNavy)" stroke="url(#giftRibbonGold)" strokeWidth="1.2" />

                  {/* Box Lid */}
                  <polygon points="10,41 60,57 110,41 60,26" fill="#FDF9EE" stroke="#DFC686" strokeWidth="1.1" />
                  <polygon points="10,41 60,57 60,67 10,51" fill="url(#giftRibbonGold)" />
                  <polygon points="60,57 110,41 110,51 60,67" fill="#D59524" />

                  {/* Crossed Navy Ribbon Across Lid */}
                  <polygon points="28,47 41,51 90,35 77,31" fill="url(#giftRibbonNavy)" />
                  <polygon points="30,35 43,31 92,47 79,51" fill="url(#giftRibbonNavy)" />
                  <polygon points="31,48 43,52 43,62 31,58" fill="url(#giftRibbonNavy)" />
                  <polygon points="77,52 89,48 89,58 77,62" fill="url(#giftRibbonNavy)" />

                  {/* Sculpted Satin Bow (Royal Navy + Brushed Gold Inner Lining) */}
                  <path
                    d="M60 39 C40 16, 18 20, 24 34 C29 44, 48 44, 60 39 Z"
                    fill="url(#giftRibbonNavy)"
                    stroke="url(#giftRibbonGold)"
                    strokeWidth="2"
                  />
                  <path
                    d="M60 39 C80 16, 102 20, 96 34 C91 44, 72 44, 60 39 Z"
                    fill="url(#giftRibbonNavy)"
                    stroke="url(#giftRibbonGold)"
                    strokeWidth="2"
                  />
                  <path
                    d="M60 38 C46 22, 34 14, 43 10 C52 6, 58 24, 60 38 Z"
                    fill="url(#giftRibbonGold)"
                    stroke="#8F5B10"
                    strokeWidth="1"
                  />
                  <path
                    d="M60 38 C74 22, 86 14, 77 10 C68 6, 62 24, 60 38 Z"
                    fill="url(#giftRibbonGold)"
                    stroke="#8F5B10"
                    strokeWidth="1"
                  />
                  {/* Center Bow Knot */}
                  <ellipse cx="60" cy="38" rx="8.5" ry="6.5" fill="url(#giftRibbonGold)" stroke="#071952" strokeWidth="1.4" />
                </svg>
              </div>

              {/* Dual-Band Offer Banner (Top Royal Navy + Bottom Metallic Gold) */}
              <div
                className="relative z-10 flex-1 max-w-[460px] rounded-2xl p-[2px] shadow-[0_12px_26px_-10px_rgba(4,13,43,0.4)]"
                style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
              >
                <div className="overflow-hidden rounded-[14px]">
                  {/* Upper Royal-Navy Band */}
                  <div
                    className="px-4 sm:px-5 pl-7 sm:pl-8 py-2 text-center onboarding-white-text"
                    style={{ backgroundImage: ROYAL_NAVY_BAND_GRADIENT }}
                  >
                    <p className="text-[11px] sm:text-[13px] font-extrabold italic uppercase tracking-[0.05em] text-[#FFFFFF] leading-tight">
                      First 100 People Get Free Prime Upgrades
                    </p>
                  </div>

                  {/* Lower Brushed Metallic-Gold Band */}
                  <div
                    className="px-4 sm:px-5 pl-7 sm:pl-8 py-2 text-center border-t border-[#FFF6C8]/70"
                    style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                  >
                    <p className="text-[12.5px] sm:text-[15px] font-black italic uppercase tracking-[0.04em] text-[#06143E] leading-tight">
                      Explore · Join · Upgrade with Special Benefits
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3-Column Crisp White Feature Card Strip (Matching Reference Layout) */}
            <div className="mt-4 w-full rounded-2xl border border-[#DEC482]/85 bg-white/95 shadow-[0_14px_32px_-14px_rgba(6,20,62,0.18)] backdrop-blur-xs overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#DCE4F4]">
                {/* Benefit 1 */}
                <div className="flex flex-row sm:flex-col items-center sm:text-center gap-3 sm:gap-2 px-4 py-3.5 sm:px-3.5 sm:py-4">
                  <div
                    className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-xl p-[1.5px] shadow-[0_6px_14px_-4px_rgba(181,117,18,0.45)]"
                    style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
                  >
                    <div
                      className="h-full w-full rounded-[10.5px] flex items-center justify-center"
                      style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                    >
                      <Crown className="h-5 w-5 text-[#06143E] stroke-[2.2]" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] sm:text-[14px] font-extrabold text-[#06143E] leading-tight">
                      Free Prime Upgrade
                    </h3>
                    <p className="mt-1 text-[11.5px] sm:text-[12px] text-[#334155] leading-snug">
                      Higher visibility, priority inquiries &amp; an official Prime Seal.
                    </p>
                  </div>
                </div>

                {/* Benefit 2 */}
                <div className="flex flex-row sm:flex-col items-center sm:text-center gap-3 sm:gap-2 px-4 py-3.5 sm:px-3.5 sm:py-4">
                  <div
                    className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-xl p-[1.5px] shadow-[0_6px_14px_-4px_rgba(181,117,18,0.45)]"
                    style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
                  >
                    <div
                      className="h-full w-full rounded-[10.5px] flex items-center justify-center"
                      style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                    >
                      <Monitor className="h-5 w-5 text-[#06143E] stroke-[2.2]" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] sm:text-[14px] font-extrabold text-[#06143E] leading-tight">
                      Get Your Artist Website
                    </h3>
                    <p className="mt-1 text-[11.5px] sm:text-[12px] text-[#334155] leading-snug">
                      Showcase works, awards, events &amp; sell directly on AO Mart.
                    </p>
                  </div>
                </div>

                {/* Benefit 3 */}
                <div className="flex flex-row sm:flex-col items-center sm:text-center gap-3 sm:gap-2 px-4 py-3.5 sm:px-3.5 sm:py-4">
                  <div
                    className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-xl p-[1.5px] shadow-[0_6px_14px_-4px_rgba(181,117,18,0.45)]"
                    style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
                  >
                    <div
                      className="h-full w-full rounded-[10.5px] flex items-center justify-center"
                      style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                    >
                      <Users className="h-5 w-5 text-[#06143E] stroke-[2.2]" />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[13.5px] sm:text-[14px] font-extrabold text-[#06143E] leading-tight">
                      Join Directory &amp; Circles
                    </h3>
                    <p className="mt-1 text-[11.5px] sm:text-[12px] text-[#334155] leading-snug">
                      Connect with artists, guides &amp; collectors across India.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Royal-Navy Pill CTA Button with Brushed Gold Rim & Gold Burst Accents */}
            <div className="mt-5 flex items-center justify-center gap-2.5 sm:gap-3.5">
              {/* Left golden burst rays */}
              <svg viewBox="0 0 28 34" fill="none" aria-hidden="true" className="hidden sm:block w-6 h-7 shrink-0">
                <line x1="24" y1="9" x2="8" y2="3" stroke="#E5AC38" strokeWidth="3" strokeLinecap="round" />
                <line x1="22" y1="17" x2="3" y2="17" stroke="#F4C754" strokeWidth="3" strokeLinecap="round" />
                <line x1="24" y1="25" x2="8" y2="31" stroke="#D49424" strokeWidth="3" strokeLinecap="round" />
              </svg>

              {/* Brushed Metallic-Gold Outer Pill Rim */}
              <div
                className="rounded-full p-[3px] shadow-[0_14px_30px_-8px_rgba(4,13,43,0.65),0_0_20px_-4px_rgba(242,193,75,0.55)] transition-transform hover:scale-[1.015] active:scale-[0.99]"
                style={{ backgroundImage: GOLD_FOIL_GRADIENT }}
              >
                <button
                  type="button"
                  onClick={handleArtistSignup}
                  style={{ backgroundImage: ROYAL_PILL_GRADIENT }}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full px-6 sm:px-9 py-2.5 sm:py-3 text-[14.5px] sm:text-[16.5px] font-extrabold italic tracking-wide text-[#FFFFFF] onboarding-white-text hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>Sign Up as an Artist Now</span>
                  <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 text-[#FCE28E] shrink-0" />
                </button>
              </div>

              {/* Right golden burst rays */}
              <svg viewBox="0 0 28 34" fill="none" aria-hidden="true" className="hidden sm:block w-6 h-7 shrink-0">
                <line x1="4" y1="9" x2="20" y2="3" stroke="#E5AC38" strokeWidth="3" strokeLinecap="round" />
                <line x1="6" y1="17" x2="25" y2="17" stroke="#F4C754" strokeWidth="3" strokeLinecap="round" />
                <line x1="4" y1="25" x2="20" y2="31" stroke="#D49424" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </div>

            {/* Quiet Secondary Links (Legible Over Bottom Navy/Gold Wave) */}
            <div className="mt-3.5 inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-full border border-[#FCE28F]/45 bg-[#051238]/88 px-4 py-1.5 text-[11.5px] sm:text-xs shadow-sm onboarding-white-text">
              <button
                type="button"
                onClick={handleViewPrime}
                className="inline-flex items-center gap-1.5 font-semibold text-[#FCE28E] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>Explore Prime Benefits</span>
              </button>
              <span aria-hidden="true" className="text-[#FCE28E]/40">·</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="font-medium text-[#DBE6FF] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
