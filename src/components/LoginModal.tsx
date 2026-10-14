import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Lock,
  Edit3,
  Phone,
  CheckCircle2,
  Zap,
  User,
  Compass,
  Shield,
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { getUserPersona } from '../utils/userPersona';

const PRESET_ACCOUNTS = [
  {
    name: 'Ravi Shankar V.',
    handle: 'Ravispalette',
    role: 'Composer / Independent Artist',
    mobile: '9845012345',
    persona: 'ravi' as const,
    badge: '🎵 Artist / Composer',
    icon: '🎵',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Ashwini H.S.',
    handle: 'Ashwini H.S.',
    role: 'Art Explorer & Cultural Patron',
    mobile: '9980154321',
    persona: 'ashwini' as const,
    badge: '🎨 Art Explorer',
    icon: '🎨',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Pooja Hegde',
    handle: 'Pooja Hegde',
    role: 'Art Student / Apprentice',
    mobile: '9845112233',
    persona: 'pooja' as const,
    badge: '🎓 Art Student',
    icon: '🎓',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  },
  {
    name: 'Platform Administrator',
    handle: 'Staff Admin',
    role: 'Platform Staff & Content Reviewer',
    mobile: '9800000001',
    persona: 'admin' as const,
    badge: '🛡️ Platform Admin',
    icon: '🛡️',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  },
];

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    switchUserPersona,
    loginAsCreator,
    showToast,
    currentUser,
    creators,
    deleteAllUserData,
  } = useApp();

  const [mobileNumber, setMobileNumber] = useState('9845012345');
  const [selectedPersona, setSelectedPersona] = useState<'ravi' | 'ashwini' | 'pooja' | 'admin'>('ravi');
  const activeLoginPersona = getUserPersona(
    selectedPersona === 'ashwini'
      ? 'Art Explorer'
      : selectedPersona === 'pooja'
      ? 'Art Student'
      : 'Professional Artist'
  );
  const [step, setStep] = useState<'number' | 'otp'>('number');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [demoCode, setDemoCode] = useState('1234');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

  const otpInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Reset state when modal is opened
  useEffect(() => {
    if (activeModal === 'login') {
      setStep('number');
      setOtpDigits(['', '', '', '']);
      setIsLoading(false);
      setCountdown(30);
      setCanResend(false);
      setDemoCode('1234');
    }
  }, [activeModal]);

  // Handle countdown timer for OTP resend
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'otp' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (step === 'otp' && countdown === 0) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [step, countdown]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeModal === 'login') {
        setActiveModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, setActiveModal]);

  if (activeModal !== 'login') return null;

  const isLightMode = !currentUser;

  // Format clean 10-digit mobile number
  const cleanMobileDigits = mobileNumber.replace(/\D/g, '').slice(0, 10);
  const formattedDisplayNumber =
    cleanMobileDigits.length > 5
      ? `${cleanMobileDigits.slice(0, 5)} ${cleanMobileDigits.slice(5)}`
      : cleanMobileDigits;

  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digits);

    // Auto-map to persona if matches preset
    const preset = PRESET_ACCOUNTS.find((acc) => acc.mobile === digits);
    if (preset) {
      setSelectedPersona(preset.persona);
    }
  };

  const handlePresetSelect = (acc: (typeof PRESET_ACCOUNTS)[0]) => {
    setMobileNumber(acc.mobile);
    setSelectedPersona(acc.persona);
  };

  // Immediate fast login with dummy OTP (one click from either step)
  const handleInstantDummyLogin = (personaOverride?: 'ravi' | 'ashwini' | 'pooja' | 'admin', mobileOverride?: string) => {
    const targetPersona = personaOverride || selectedPersona;
    const targetMobile = mobileOverride || cleanMobileDigits || '9845012345';
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      switchUserPersona(targetPersona);

      if (targetPersona === 'ravi') {
        showToast('Logged in as Ravi Shankar V. (Ravispalette) via Dummy OTP');
      } else if (targetPersona === 'ashwini') {
        showToast('Logged in as Ashwini H.S. (Art Explorer) via Dummy OTP');
      } else if (targetPersona === 'pooja') {
        showToast('Logged in as Pooja Hegde (Art Student) via Dummy OTP');
      } else {
        showToast('Logged in as Platform Admin via Dummy OTP');
      }

      setActiveModal(null);
    }, 350);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanMobileDigits.length !== 10) {
      showToast('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setDemoCode('1234');
    setOtpDigits(['', '', '', '']);
    setStep('otp');
    setCountdown(30);
    setCanResend(false);
    showToast(`SMS OTP sent to +91 ${formattedDisplayNumber}. Dummy OTP: 1234`);

    // Auto-focus first digit
    setTimeout(() => {
      otpInputRefs[0].current?.focus();
    }, 150);
  };

  const handleResendOtp = () => {
    if (!canResend) return;
    setDemoCode('1234');
    setOtpDigits(['', '', '', '']);
    setCountdown(30);
    setCanResend(false);
    showToast(`New SMS OTP sent to +91 ${formattedDisplayNumber}. Dummy OTP: 1234`);
    otpInputRefs[0].current?.focus();
  };

  const handleAutoFillOtp = (autoSubmit = false) => {
    setOtpDigits(['1', '2', '3', '4']);
    otpInputRefs[3].current?.focus();

    if (autoSubmit) {
      setTimeout(() => {
        handleExecuteLogin(['1', '2', '3', '4']);
      }, 100);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);

    if (char && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (!pasteData) return;
    const newDigits = ['', '', '', ''];
    for (let i = 0; i < pasteData.length; i++) {
      newDigits[i] = pasteData[i];
    }
    setOtpDigits(newDigits);
    const focusIndex = Math.min(pasteData.length, 3);
    otpInputRefs[focusIndex].current?.focus();
  };

  const handleExecuteLogin = (digitsToUse?: string[]) => {
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      // Check if any creator exists with this mobile number in the recreated database
      const existingCreator = creators.find(
        (c) => c.mobileNumber?.replace(/\D/g, '') === cleanMobileDigits
      );

      if (existingCreator) {
        loginAsCreator(existingCreator.id);
        setActiveModal(null);
        return;
      }

      // Check preset persona mappings
      if (cleanMobileDigits === '9980154321' || selectedPersona === 'ashwini') {
        switchUserPersona('ashwini');
        showToast('Logged in as Ashwini H.S. (Art Explorer) via Mobile OTP');
      } else if (cleanMobileDigits === '9845112233' || selectedPersona === 'pooja') {
        switchUserPersona('pooja');
        showToast('Logged in as Pooja Hegde (Art Student) via Mobile OTP');
      } else if (cleanMobileDigits === '9845012345' || selectedPersona === 'ravi') {
        switchUserPersona('ravi');
        showToast('Logged in as Ravi Shankar V. (Professional Artist) via Mobile OTP');
      } else if (cleanMobileDigits === '9800000001' || selectedPersona === 'admin') {
        switchUserPersona('admin');
        showToast('Logged in as Platform Admin via Mobile OTP');
      } else {
        // If mobile is not yet registered, route to Onboarding with mobile number prefilled
        setActiveModal('onboarding');
        showToast(`Mobile +91 ${formattedDisplayNumber} verified! Please create your profile.`);
        return;
      }

      setActiveModal(null);
    }, 400);
  };

  const handleVerifyAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otpDigits.join('');

    // If blank, auto fill dummy OTP 1234 and proceed
    if (enteredOtp.length === 0) {
      setOtpDigits(['1', '2', '3', '4']);
      handleExecuteLogin(['1', '2', '3', '4']);
      return;
    }

    // In dummy OTP mode, any 4-digit entry is accepted!
    if (enteredOtp.length !== 4) {
      showToast('Please enter the 4-digit dummy OTP (e.g. 1234).');
      return;
    }

    handleExecuteLogin(otpDigits);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div
        className={`relative w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden transition-all duration-200 ${
          isLightMode
            ? 'bg-white border-slate-200/90 text-slate-900 shadow-slate-300/50'
            : 'bg-[#0f1420] border-[#22293b] text-white shadow-2xl'
        }`}
      >
        {/* Top Header Card */}
        <div
          className={`px-6 pt-5 pb-4 border-b flex items-start justify-between ${
            isLightMode ? 'border-slate-100 bg-slate-50/70' : 'border-[#1b2234] bg-[#141a29]/80'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
              style={{
                backgroundColor: activeLoginPersona.mainColor,
                boxShadow: `0 4px 12px ${activeLoginPersona.glow}`,
              }}
            >
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900">
                  Mobile OTP Sign In
                </h2>
                <span
                  className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: activeLoginPersona.badgeBg,
                    color: activeLoginPersona.badgeText,
                    borderColor: activeLoginPersona.badgeBorder,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-pulse"
                    style={{ backgroundColor: activeLoginPersona.mainColor }}
                  />
                  Strictly Mobile
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {step === 'number'
                  ? 'Sign in via 10-digit mobile number & one-time password (OTP)'
                  : 'Enter verification OTP to access your Artistocean account'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-xl p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            title="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="px-6 pt-3 pb-1 flex items-center justify-between border-b border-slate-100 bg-slate-50/40 text-[11px] font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                step === 'number'
                  ? 'text-white'
                  : 'bg-emerald-600 text-white'
              }`}
              style={step === 'number' ? { backgroundColor: activeLoginPersona.mainColor } : undefined}
            >
              {step === 'number' ? '1' : '✓'}
            </span>
            <span className={step === 'number' ? 'font-bold text-slate-900' : 'text-slate-600'}>
              Mobile Number
            </span>
          </div>

          <div className="h-0.5 w-12 bg-slate-200" />

          <div className="flex items-center gap-2">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                step === 'otp'
                  ? 'text-white'
                  : 'bg-slate-200 text-slate-500'
              }`}
              style={step === 'otp' ? { backgroundColor: activeLoginPersona.mainColor } : undefined}
            >
              2
            </span>
            <span className={step === 'otp' ? 'font-bold text-slate-900' : 'text-slate-400'}>
              Verify OTP
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {step === 'number' ? (
            /* ================= STEP 1: MOBILE NUMBER ENTRY ================= */
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center justify-between">
                  <span>Enter Indian Mobile Number</span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {cleanMobileDigits.length} / 10 digits
                  </span>
                </label>

                {/* Country Code + Mobile Input Group */}
                <div className="flex items-center gap-2">
                  <div
                    className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold select-none shrink-0 ${
                      isLightMode
                        ? 'border-slate-300 bg-slate-100 text-slate-800'
                        : 'border-[#222838] bg-[#161b26] text-neutral-200'
                    }`}
                  >
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>

                  <div className="relative flex-1">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoFocus
                      maxLength={11}
                      value={formattedDisplayNumber}
                      onChange={handleMobileInputChange}
                      placeholder="98450 12345"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-8 py-2.5 text-sm font-mono font-bold tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-slate-400/25 focus:border-slate-800"
                    />
                    {cleanMobileDigits.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMobileNumber('')}
                        className="absolute right-2.5 top-3 text-slate-400 hover:text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {cleanMobileDigits.length > 0 && cleanMobileDigits.length < 10 && (
                  <p className="text-[11px] text-amber-600 mt-1 font-medium">
                    Please enter {10 - cleanMobileDigits.length} more digit
                    {10 - cleanMobileDigits.length === 1 ? '' : 's'} to continue.
                  </p>
                )}
              </div>

              {/* Persona Selector for Custom Numbers */}
              {cleanMobileDigits.length === 10 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Select Account Role / Persona
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPersona('ashwini')}
                      className="p-2 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer shadow-2xs"
                      style={
                        selectedPersona === 'ashwini'
                          ? { backgroundColor: '#fff2ee', borderColor: '#ee653f', color: '#c9441f', fontWeight: 700 }
                          : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#334155' }
                      }
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">🎨</span>
                        <p className="truncate text-[11px] font-bold">Art Explorer</p>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate">Ashwini H.S.</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPersona('pooja')}
                      className="p-2 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer shadow-2xs"
                      style={
                        selectedPersona === 'pooja'
                          ? { backgroundColor: '#eef6fc', borderColor: '#0171d3', color: '#005fae', fontWeight: 700 }
                          : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#334155' }
                      }
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">🎓</span>
                        <p className="truncate text-[11px] font-bold">Art Student</p>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate">Pooja Hegde</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedPersona('ravi')}
                      className="p-2 rounded-xl border text-left flex flex-col gap-1 transition-all cursor-pointer shadow-2xs"
                      style={
                        selectedPersona === 'ravi'
                          ? { backgroundColor: '#fef7ee', borderColor: '#e98d44', color: '#ba641b', fontWeight: 700 }
                          : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#334155' }
                      }
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">🎵</span>
                        <p className="truncate text-[11px] font-bold">Pro Artist</p>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate">Ravi Shankar V.</p>
                    </button>
                  </div>
                </div>
              )}

              {/* Quick Preset Accounts */}
              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Quick-Fill Registered Accounts
                  </span>
                  <span className="text-[10px] text-slate-700 font-bold bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                    Dummy OTP: 1234
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {PRESET_ACCOUNTS.map((acc) => {
                    const isSelected = cleanMobileDigits === acc.mobile;
                    const personaConfig =
                      acc.persona === 'ashwini'
                        ? getUserPersona('Art Explorer')
                        : acc.persona === 'pooja'
                        ? getUserPersona('Art Student')
                        : acc.persona === 'ravi'
                        ? getUserPersona('Professional Artist')
                        : null;

                    return (
                      <div
                        key={acc.mobile}
                        onClick={() => handlePresetSelect(acc)}
                        className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'shadow-xs ring-1'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                        style={
                          personaConfig
                            ? {
                                borderLeft: `4px solid ${personaConfig.mainColor}`,
                                backgroundColor: isSelected ? personaConfig.badgeBg : undefined,
                                borderColor: isSelected ? personaConfig.mainColor : undefined,
                              }
                            : {}
                        }
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={acc.avatar}
                            alt={acc.name}
                            className="h-8 w-8 rounded-lg object-cover border shrink-0"
                            style={
                              personaConfig
                                ? { borderColor: personaConfig.cardBorder }
                                : { borderColor: '#e2e8f0' }
                            }
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-xs truncate text-slate-900">{acc.name}</span>
                              {personaConfig ? (
                                <span
                                  className="text-[10px] px-1.5 py-0.2 rounded-full border font-bold"
                                  style={{
                                    backgroundColor: personaConfig.badgeBg,
                                    color: personaConfig.badgeText,
                                    borderColor: personaConfig.badgeBorder,
                                  }}
                                >
                                  {acc.badge}
                                </span>
                              ) : (
                                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 font-medium">
                                  {acc.badge}
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[11px] font-semibold text-slate-500 block">
                              +91 {acc.mobile.slice(0, 5)} {acc.mobile.slice(5)}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleInstantDummyLogin(acc.persona, acc.mobile);
                          }}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg text-white shrink-0 shadow-xs flex items-center gap-1 transition-all hover:opacity-95 active:scale-95 cursor-pointer"
                          style={
                            personaConfig
                              ? { backgroundColor: personaConfig.mainColor }
                              : { backgroundColor: '#0284c7' }
                          }
                          title="Instant 1-Click Login with Dummy OTP"
                        >
                          <Zap className="h-3 w-3" />
                          <span>Login</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={cleanMobileDigits.length !== 10}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold text-white transition-all shadow-md active:scale-[0.98] cursor-pointer"
                >
                  <span>Send SMS OTP</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleInstantDummyLogin()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2.5 text-xs font-bold transition-all shadow-xs"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  <span>Instant Login with Dummy OTP (1234)</span>
                </button>
              </div>
            </form>
          ) : (
            /* ================= STEP 2: OTP VERIFICATION ================= */
            <form onSubmit={handleVerifyAndLogin} className="space-y-4 animate-in fade-in duration-150">
              {/* Target Mobile Info Strip with Edit Option */}
              <div className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-base">🇮🇳</span>
                  <div className="min-w-0">
                    <span className="text-slate-500 text-[10px] block">OTP sent via SMS to</span>
                    <span className="font-mono font-bold text-slate-900 text-xs truncate">
                      +91 {formattedDisplayNumber}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('number')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors shrink-0"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Change Number</span>
                </button>
              </div>

              {/* Highlighted Dummy OTP Notice Box */}
              <div
                className="rounded-2xl border p-4 text-xs space-y-2.5 shadow-2xs"
                style={{
                  backgroundColor: activeLoginPersona.badgeBg,
                  borderColor: activeLoginPersona.badgeBorder,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-bold text-xs" style={{ color: activeLoginPersona.badgeText }}>
                    <Sparkles className="h-4 w-4" style={{ color: activeLoginPersona.mainColor }} />
                    <span>Dummy OTP Mode Active</span>
                  </div>
                  <span
                    className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-white"
                    style={{ color: activeLoginPersona.badgeText, borderColor: activeLoginPersona.badgeBorder }}
                  >
                    Test Environment
                  </span>
                </div>

                <div className="flex items-center justify-between bg-white rounded-xl p-2.5 border border-slate-200 shadow-2xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">
                      Dummy OTP Code
                    </span>
                    <strong className="font-mono text-slate-900 text-base sm:text-lg tracking-widest font-extrabold">
                      {demoCode}
                    </strong>
                    <span className="text-[10px] text-slate-500 ml-2">
                      (or enter any 4 digits)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAutoFillOtp(false)}
                    className="px-3 py-1.5 rounded-xl text-white font-bold text-xs transition-colors shrink-0 shadow-xs flex items-center gap-1 cursor-pointer"
                    style={{ backgroundColor: activeLoginPersona.mainColor }}
                  >
                    <Zap className="h-3 w-3" />
                    <span>Auto-Fill (1234)</span>
                  </button>
                </div>
              </div>

              {/* 4-Box Segmented OTP Inputs */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2 text-center">
                  Enter 4-Digit Dummy Verification Code
                </label>

                <div className="flex items-center justify-center gap-2.5 sm:gap-3" onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, index) => (
                    <input
                      key={index}
                      ref={otpInputRefs[index]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className={`h-14 w-14 sm:h-16 sm:w-16 text-center font-mono text-2xl sm:text-3xl font-extrabold rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-slate-300 ${
                        digit
                          ? 'border-slate-500 bg-slate-50 text-slate-950 shadow-xs'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                      style={digit ? { borderColor: activeLoginPersona.mainColor } : undefined}
                    />
                  ))}
                </div>
              </div>

              {/* Resend Countdown Strip */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-slate-500">Didn't receive SMS?</span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1 font-bold text-cyan-600 hover:text-cyan-700 hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Resend Dummy OTP</span>
                  </button>
                ) : (
                  <span className="font-mono text-slate-400">
                    Resend in <strong className="text-slate-600">{countdown}s</strong>
                  </span>
                )}
              </div>

              {/* Verify Button */}
              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold text-white transition-all shadow-md active:scale-[0.98] cursor-pointer"
                >
                  {isLoading ? (
                    <span>Verifying OTP & Logging In...</span>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Verify Dummy OTP & Sign In</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleAutoFillOtp(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-4 py-2 text-xs font-bold transition-all shadow-xs"
                >
                  <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  <span>1-Click Auto-Fill 1234 & Login</span>
                </button>
              </div>
            </form>
          )}

          {/* Secure Assurance Badge */}
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            <span>Strictly Mobile Number and OTP Authentication</span>
          </div>

          {/* Sign Up / Create Account Option */}
          <div className="pt-3 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              New to Artistocean?{' '}
              <button
                type="button"
                onClick={() => {
                  setActiveModal('onboarding');
                }}
                className="font-bold text-cyan-600 hover:text-cyan-700 hover:underline"
              >
                Create your artist profile (free)
              </button>
            </p>
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  deleteAllUserData();
                  setActiveModal(null);
                }}
                className="text-[11px] font-medium text-rose-500 hover:text-rose-700 hover:underline"
              >
                🗑️ Delete All Users (Reset Database for Testing)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
