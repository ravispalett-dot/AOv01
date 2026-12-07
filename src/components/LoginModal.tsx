import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { formatCategoryDisplayLabel } from '../utils/categoryLabel';
import {
  X,
  Smartphone,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Lock,
  Edit3,
  Phone,
  UserPlus,
  Sparkles,
} from 'lucide-react';
import {
  DEMO_PRIMARY_ARTIST_ID,
  DEMO_EXPIRING_PRIME_ID,
  DEMO_BASIC_STUDENT_ID,
  DEMO_EXPLORER_ID,
} from '../data/demoTestData';

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    switchUserPersona,
    loginAsCreator,
    loadDemoTestData,
    showToast,
    creators,
    currentView,
  } = useApp();

  const [mobileNumber, setMobileNumber] = useState('');
  const [step, setStep] = useState<'number' | 'otp'>('number');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [selectedTestDiscipline, setSelectedTestDiscipline] = useState<string>('All');
  const [testSearchQuery, setTestSearchQuery] = useState<string>('');

  const ALL_14_DISCIPLINES = [
    'All',
    'Music',
    'Visual Art',
    'Photography',
    'Writing',
    'Dance',
    'Film',
    'Makup Artist',
    'Cheff',
    'Digital/IT',
    'Content Creator',
    'Theatre',
    'Craft',
    'Design',
    'Other',
  ];

  const filteredTestArtists = React.useMemo(() => {
    return creators.filter((c) => {
      const matchesDiscipline =
        selectedTestDiscipline === 'All' || c.primaryCategory === selectedTestDiscipline;
      if (!matchesDiscipline) return false;
      if (!testSearchQuery.trim()) return true;
      const q = testSearchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.artistName && c.artistName.toLowerCase().includes(q)) ||
        c.primaryCategory.toLowerCase().includes(q) ||
        (c.profileType && c.profileType.toLowerCase().includes(q)) ||
        (c.mobileNumber && c.mobileNumber.includes(q)) ||
        (c.locality && c.locality.toLowerCase().includes(q)) ||
        (c.state && c.state.toLowerCase().includes(q))
      );
    });
  }, [creators, selectedTestDiscipline, testSearchQuery]);

  const otpInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Clean 10-digit mobile number
  const cleanMobileDigits = mobileNumber.replace(/\D/g, '').slice(0, 10);
  const formattedDisplayNumber =
    cleanMobileDigits.length > 5
      ? `${cleanMobileDigits.slice(0, 5)} ${cleanMobileDigits.slice(5)}`
      : cleanMobileDigits;

  // Reset state when modal opens
  useEffect(() => {
    if (activeModal === 'login') {
      setStep('number');
      setOtpDigits(['', '', '', '']);
      setIsLoading(false);
      setCountdown(30);
      setCanResend(false);
      if (creators.length === 0) {
        setMobileNumber('');
      }
    }
  }, [activeModal, creators.length]);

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

  const handleMobileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
    setMobileNumber(digits);
  };

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanMobileDigits.length !== 10) {
      showToast('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setOtpDigits(['', '', '', '']);
    setStep('otp');
    setCountdown(30);
    setCanResend(false);
    showToast(`OTP sent to +91 ${formattedDisplayNumber}`);

    setTimeout(() => {
      otpInputRefs[0].current?.focus();
    }, 150);
  };

  const handleResendOtp = () => {
    if (!canResend) return;
    setOtpDigits(['', '', '', '']);
    setCountdown(30);
    setCanResend(false);
    showToast(`New OTP sent to +91 ${formattedDisplayNumber}`);
    otpInputRefs[0].current?.focus();
  };

  const handleOtpChange = (index: number, value: string) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);

    if (char && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }

    // Auto-submit when all 4 digits entered
    if (char && index === 3) {
      const allDigits = [updated[0], updated[1], updated[2], char];
      if (allDigits.every((d) => d.length === 1)) {
        setTimeout(() => {
          handleExecuteLogin(allDigits);
        }, 150);
      }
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

    if (pasteData.length === 4) {
      setTimeout(() => {
        handleExecuteLogin(newDigits);
      }, 150);
    }
  };

  const handleExecuteLogin = (digitsToUse?: string[]) => {
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      // 1. Check if existing creator in database has this mobile number
      const existingCreator = creators.find(
        (c) => c.mobileNumber?.replace(/\D/g, '').slice(-10) === cleanMobileDigits
      );

      if (existingCreator) {
        if (existingCreator.isSuspended) {
          showToast('This account has been suspended by an administrator.');
          setStep('number');
          return;
        }
        loginAsCreator(existingCreator.id);
        setActiveModal(null);
        showToast(`Welcome back, ${existingCreator.artistName || existingCreator.name}!`);
        return;
      }

      if (cleanMobileDigits === '9800000001') {
        switchUserPersona('admin');
        showToast('Logged in as Platform Admin');
        setActiveModal(null);
        return;
      }

      showToast(`No registered profile found for +91 ${formattedDisplayNumber}. Click Sign Up to create one.`);
      setStep('number');
    }, 400);
  };

  const handleVerifyAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otpDigits.join('');

    // If blank or incomplete
    if (enteredOtp.length !== 4) {
      showToast('Please enter the 4-digit OTP.');
      return;
    }

    handleExecuteLogin(otpDigits);
  };

  const handleOpenSignup = () => {
    if (currentView === 'academia') {
      window.dispatchEvent(
        new CustomEvent('artistocean:open-institutional-onboarding', {
          detail: { profileType: 'Art School', userType: 'Professional Artist' },
        })
      );
    }
    setActiveModal('onboarding');
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign In to ArtistOcean"
        className="ao-modal-card w-full max-w-xl max-h-[92vh] flex flex-col text-slate-900"
      >
        {/* Signature Atelier Top Accent Ribbon */}
        <div className="ao-card-ribbon" aria-hidden="true" />

        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-stone-200/80 flex items-start justify-between bg-[#FAF8F4]/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-12 shrink-0 items-center justify-center rounded-2xl bg-white border border-stone-200/90 p-1.5 shadow-xs">
              <img
                src="/assets/aistudio/AO-icons-02_49f9cfa6.svg"
                alt="ArtistOcean Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <h2 className="fredericka-the-great-regular font-fredericka text-2xl font-normal tracking-[0.02em] text-[#0B556A] leading-tight">
                {step === 'number' ? 'Sign In' : 'Verify Mobile OTP'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {step === 'number'
                  ? 'Enter your mobile number to sign in'
                  : `Enter the 4-digit code sent to +91 ${formattedDisplayNumber}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="rounded-xl p-2 text-slate-500 hover:text-[#0B1E38] hover:bg-white border border-transparent hover:border-stone-200 transition-colors cursor-pointer"
            aria-label="Close sign in dialog"
            title="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {step === 'number' ? (
            /* ================= STEP 1: MOBILE NUMBER ENTRY ================= */
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5 flex items-center justify-between">
                  <span>Mobile Number</span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {cleanMobileDigits.length} / 10 digits
                  </span>
                </label>

                {/* Country Code + Mobile Input */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-300 bg-[#FAF8F4] text-slate-800 text-xs font-bold select-none shrink-0">
                    <span>IN</span>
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
                      placeholder="Enter 10-digit mobile number"
                      required
                      className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-8 py-2.5 text-sm font-mono font-bold tracking-wider transition-all focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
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
                  <p className="text-xs text-[#A14B0C] mt-1.5 font-medium">
                    Please enter {10 - cleanMobileDigits.length} more digit
                    {10 - cleanMobileDigits.length === 1 ? '' : 's'} to continue.
                  </p>
                )}
              </div>

              {/* Send OTP Button */}
              <button
                type="submit"
                disabled={cleanMobileDigits.length !== 10}
                className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Send OTP (Default OTP: 1234)</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* ================= REGISTERED PROFILES QUICK ACCESS ================= */}
              <div className="rounded-2xl border border-[#f9d2a6] bg-[#fef7ee]/60 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#c96a1b]">
                      Registered Profiles
                    </p>
                    <p className="text-xs text-slate-600">
                      Sign in with any profile you registered (Default OTP: <code className="font-mono font-bold text-slate-900">1234</code>)
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold px-2 py-0.5 rounded-md bg-white text-[#e98d44] border border-[#f9d2a6]">
                    {filteredTestArtists.length} {filteredTestArtists.length === 1 ? 'Profile' : 'Profiles'}
                  </span>
                </div>

                {/* 1-Click Demo Test Scenarios (Prime, Expiring Prime <15d, Basic Student, Explorer) */}
                <div className="rounded-xl border border-[#f9d2a6]/90 bg-white/90 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0B556A]">
                      <Sparkles className="h-3.5 w-3.5 text-[#C2651A]" />
                      <span>1-Click Demo Test Profiles</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => loadDemoTestData({ enrichCurrentProfile: true })}
                      className="text-xs font-semibold text-[#A14B0C] hover:underline cursor-pointer"
                    >
                      Refresh Demo Data
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => loadDemoTestData({ loginProfileId: DEMO_PRIMARY_ARTIST_ID })}
                      className="px-2 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-[#0B556A] hover:text-white text-left text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer"
                    >
                      Prime Artist · Aarav
                    </button>
                    <button
                      type="button"
                      onClick={() => loadDemoTestData({ loginProfileId: DEMO_EXPIRING_PRIME_ID })}
                      className="px-2 py-1.5 rounded-lg border border-amber-200 bg-amber-50/70 hover:bg-[#A14B0C] hover:text-white text-left text-xs font-semibold text-[#92400E] transition-colors cursor-pointer"
                    >
                      Expiring Prime (9d) · Meera
                    </button>
                    <button
                      type="button"
                      onClick={() => loadDemoTestData({ loginProfileId: DEMO_BASIC_STUDENT_ID })}
                      className="px-2 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-[#0B556A] hover:text-white text-left text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer"
                    >
                      Basic Student · Rohan
                    </button>
                    <button
                      type="button"
                      onClick={() => loadDemoTestData({ loginProfileId: DEMO_EXPLORER_ID })}
                      className="px-2 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-[#0B556A] hover:text-white text-left text-xs font-semibold text-[#0B1E38] transition-colors cursor-pointer"
                    >
                      Art Explorer · Nandini
                    </button>
                  </div>
                </div>

                {/* Search & Discipline Filter Pills */}
                <input
                  type="text"
                  value={testSearchQuery}
                  onChange={(e) => setTestSearchQuery(e.target.value)}
                  placeholder="Search artist name, discipline, city, or mobile..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#e98d44]"
                />

                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {ALL_14_DISCIPLINES.map((disc) => {
                    const active = selectedTestDiscipline === disc;
                    return (
                      <button
                        key={disc}
                        type="button"
                        onClick={() => setSelectedTestDiscipline(disc)}
                        className={`shrink-0 px-2 py-1 rounded-md text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#e98d44] text-white shadow-2xs'
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {formatCategoryDisplayLabel(disc)}
                      </button>
                    );
                  })}
                </div>

                {/* Scrollable Artist Test Login Cards */}
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {filteredTestArtists.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#f9d2a6] bg-white/80 p-4 text-center text-xs text-slate-500 space-y-2.5">
                      <p>
                        No matching registered profiles. Load the full demo test suite or click{' '}
                        <strong className="text-slate-800">Create New Account / Sign Up</strong> below.
                      </p>
                      <button
                        type="button"
                        onClick={() => loadDemoTestData({ loginProfileId: DEMO_PRIMARY_ARTIST_ID })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white text-xs font-bold cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Load Full Demo Profiles &amp; Test Data</span>
                      </button>
                    </div>
                  ) : (
                    filteredTestArtists.map((artist) => {
                    const mobile = artist.mobileNumber || '9845012345';
                    return (
                      <div
                        key={artist.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-white px-2.5 py-2 hover:border-[#e98d44] transition-all"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={artist.avatar}
                            alt={artist.name}
                            className="h-8 w-8 rounded-lg object-cover border border-[#f9d2a6] shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {artist.name}
                              </span>
                              <span className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded bg-[#fef7ee] text-[#e98d44] border border-[#f9d2a6]">
                                {formatCategoryDisplayLabel(artist.primaryCategory)}
                              </span>
                              {artist.profileType && artist.profileType !== 'Individual' && (
                                <span className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                  {artist.profileType}
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 font-mono truncate">
                              +91 {mobile.slice(0, 5)} {mobile.slice(5)} · {artist.locality || artist.state}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setMobileNumber(mobile);
                              showToast(`Filled +91 ${mobile} for ${artist.name} (OTP: 1234)`);
                            }}
                            className="px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                            title="Fill mobile number to test OTP flow"
                          >
                            Use Number
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (artist.isSuspended) {
                                showToast('This account has been suspended by an administrator.');
                                return;
                              }
                              loginAsCreator(artist.id);
                              setActiveModal(null);
                              showToast(`Logged in as ${artist.name} (${artist.primaryCategory})`);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#e98d44] hover:bg-[#d87c35] text-white text-xs font-bold shadow-2xs cursor-pointer"
                            title="1-click instant test login"
                          >
                            Instant Login
                          </button>
                        </div>
                      </div>
                    );
                    })
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400 font-medium uppercase tracking-wider text-xs">
                    Don't have an account?
                  </span>
                </div>
              </div>

              {/* Sign Up Button */}
              <button
                type="button"
                onClick={handleOpenSignup}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white hover:bg-slate-50 text-slate-900 px-4 py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-[0.98]"
              >
                <UserPlus className="h-4 w-4 text-slate-900" />
                <span>Create New Account / Sign Up</span>
              </button>
            </form>
          ) : (
            /* ================= STEP 2: OTP VERIFICATION ================= */
            <form onSubmit={handleVerifyAndLogin} className="space-y-5 animate-in fade-in duration-150">
              {/* Number display with edit button */}
              <div className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 bg-slate-50 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-base">🇮🇳</span>
                  <div className="min-w-0">
                    <span className="text-slate-500 text-xs block">OTP sent to</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      +91 {formattedDisplayNumber}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('number')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition-colors shrink-0 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>Change</span>
                </button>
              </div>

              {/* 4-Box Segmented OTP Inputs */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-2.5 text-center">
                  Enter 4-Digit Verification Code
                </label>

                <div className="flex items-center justify-center gap-3" onPaste={handleOtpPaste}>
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
                      className={`h-14 w-14 text-center font-mono text-2xl font-extrabold rounded-2xl border transition-all focus:outline-none focus:ring-2 focus:ring-slate-300 ${
                        digit
                          ? 'border-slate-800 bg-slate-50 text-slate-950 shadow-xs'
                          : 'border-slate-300 bg-white text-slate-900'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-center text-slate-400 mt-2 font-mono">
                  Default OTP: 1234
                </p>
              </div>

              {/* Resend Countdown */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-slate-500">Didn't receive code?</span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="inline-flex items-center gap-1 font-bold text-slate-900 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Resend OTP</span>
                  </button>
                ) : (
                  <span className="font-mono text-slate-400">
                    Resend in <strong className="text-slate-600">{countdown}s</strong>
                  </span>
                )}
              </div>

              {/* Verify Button */}
              <button
                type="submit"
                disabled={isLoading || otpDigits.join('').length !== 4}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold text-white transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                {isLoading ? (
                  <span>Verifying & Signing In...</span>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verify & Sign In</span>
                  </>
                )}
              </button>

              {/* Sign up alternative in step 2 */}
              <div className="text-center pt-1 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  New to Artistocean?{' '}
                  <button
                    type="button"
                    onClick={handleOpenSignup}
                    className="font-bold text-slate-900 hover:underline"
                  >
                    Sign Up
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* Secure Assurance */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-1">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            <span>Secure Mobile OTP Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
};
