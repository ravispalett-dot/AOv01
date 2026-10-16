import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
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
} from 'lucide-react';

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    switchUserPersona,
    loginAsCreator,
    showToast,
    creators,
    completeOnboarding,
  } = useApp();

  const [mobileNumber, setMobileNumber] = useState('');
  const [step, setStep] = useState<'number' | 'otp'>('number');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);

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
      // Pre-fill default test number if empty
      if (!mobileNumber) {
        setMobileNumber('9845012345');
      }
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
        loginAsCreator(existingCreator.id);
        setActiveModal(null);
        showToast(`Welcome back, ${existingCreator.artistName || existingCreator.name}!`);
        return;
      }

      // 2. Preset core persona numbers
      if (cleanMobileDigits === '9800000001') {
        switchUserPersona('admin');
        showToast('Logged in as Platform Admin');
      } else if (cleanMobileDigits === '9980154321') {
        switchUserPersona('ashwini');
        showToast('Welcome back, Ashwini H.S.!');
      } else if (cleanMobileDigits === '9845112233') {
        switchUserPersona('pooja');
        showToast('Welcome back, Pooja Hegde!');
      } else if (cleanMobileDigits === '9845012345') {
        switchUserPersona('ravi');
        showToast('Welcome back, Ravi Shankar V.!');
      } else {
        // 3. New mobile number: create session profile so user is seamlessly logged in
        const suffix = cleanMobileDigits.slice(-4) || '1001';
        completeOnboarding({
          name: `User ${suffix}`,
          artistName: `Artist ${suffix}`,
          email: `user${suffix}@artistocean.com`,
          userType: 'Art Explorer',
          profileType: 'Individual',
          categories: ['Visual Art'],
          primaryCategory: 'Visual Art',
          mobileNumber: cleanMobileDigits,
          country: 'India',
          state: 'Karnataka',
          district: 'Bengaluru Urban',
          cityVillage: 'Bengaluru',
          bio: `Member on Artistocean via Mobile OTP (+91 ${formattedDisplayNumber}).`,
          artStyle: 'Contemporary Art Explorer',
          experienceYears: 1,
        });
        showToast(`Welcome to Artistocean! Mobile verified (+91 ${formattedDisplayNumber}).`);
      }

      setActiveModal(null);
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
    setActiveModal('onboarding');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl text-slate-900 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">
                {step === 'number' ? 'Sign In' : 'Verify Mobile OTP'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {step === 'number'
                  ? 'Enter your mobile number to sign in'
                  : `Enter the 4-digit code sent to +91 ${formattedDisplayNumber}`}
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

        {/* Content */}
        <div className="p-6 space-y-5">
          {step === 'number' ? (
            /* ================= STEP 1: MOBILE NUMBER ENTRY ================= */
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center justify-between">
                  <span>Mobile Number</span>
                  <span className="text-[11px] font-mono text-slate-400">
                    {cleanMobileDigits.length} / 10 digits
                  </span>
                </label>

                {/* Country Code + Mobile Input */}
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-100 text-slate-800 text-xs font-bold select-none shrink-0">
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
                  <p className="text-[11px] text-amber-600 mt-1.5 font-medium">
                    Please enter {10 - cleanMobileDigits.length} more digit
                    {10 - cleanMobileDigits.length === 1 ? '' : 's'} to continue.
                  </p>
                )}
              </div>

              {/* Send OTP Button */}
              <button
                type="submit"
                disabled={cleanMobileDigits.length !== 10}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold text-white transition-all shadow-md active:scale-[0.98] cursor-pointer"
              >
                <span>Send OTP</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400 font-medium uppercase tracking-wider text-[10px]">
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
                    <span className="text-slate-500 text-[10px] block">OTP sent to</span>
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
                <p className="text-[11px] text-center text-slate-400 mt-2 font-mono">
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
          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            <span>Secure Mobile OTP Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
};
