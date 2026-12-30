import React, { useState, useEffect, useRef } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import { useApp } from '../context/AppContext';
import { aoAuthApi } from '../services/aoAuthApi';
import {
  clearFirebaseRecaptcha,
  confirmFirebasePhoneOtp,
  normalizePhoneToE164,
  sendFirebasePhoneOtp,
  signOutFromGoogleCloud,
} from '../firebase';
import {
  X,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Lock,
  Mail,
  Eye,
  EyeOff,
  UserPlus,
  KeyRound,
  Smartphone,
  RefreshCw,
} from 'lucide-react';

type AuthMode = 'login' | 'forgot' | 'reset' | 'otp';

const OTP_COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+971', label: 'UAE +971' },
  { code: '+65', label: 'SG +65' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
];

const LOGIN_RECAPTCHA_CONTAINER_ID = 'ao-firebase-login-recaptcha';

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    loginWithVerifiedAccount,
    signInWithGoogleAccount,
    completeFirebasePhoneSignIn,
    showToast,
    currentView,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Firebase Native Phone Authentication state
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpCountryCode, setOtpCountryCode] = useState('+91');
  const [otpPhoneNumber, setOtpPhoneNumber] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpMaskedPhone, setOtpMaskedPhone] = useState<string | null>(null);
  const [otpResendCooldown, setOtpResendCooldown] = useState(0);
  const confirmationResultRef = useRef<ConfirmationResult | null>(null);
  const otpRequestInFlightRef = useRef(false);
  const [otpVerifiedUnregistered, setOtpVerifiedUnregistered] = useState<{
    phoneE164: string;
    countryCode: string;
    localNumber: string;
  } | null>(null);

  const authActionInFlightRef = useRef(false);

  // Password reset state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pendingPhoneLoginPrefillRef = useRef<{
    countryCode: string;
    localNumber: string;
    phoneE164?: string;
  } | null>(null);

  useEffect(() => {
    const handleOpenPhoneLogin = (evt: Event) => {
      const detail = (
        evt as CustomEvent<{
          countryCode?: string;
          localNumber?: string;
          phoneE164?: string;
        }>
      ).detail;
      if (!detail) return;
      const matchedCode =
        OTP_COUNTRY_CODES.find((c) => c.code === detail.countryCode)?.code || '+91';
      const cleanedLocal = String(detail.localNumber || '').replace(/\D/g, '').slice(0, 12);
      pendingPhoneLoginPrefillRef.current = {
        countryCode: matchedCode,
        localNumber: cleanedLocal,
        phoneE164: detail.phoneE164,
      };
      if (activeModal === 'login') {
        pendingPhoneLoginPrefillRef.current = null;
        setMode('otp');
        setOtpStep('request');
        setOtpCountryCode(matchedCode);
        setOtpPhoneNumber(cleanedLocal);
        setErrorMsg(null);
      }
    };

    window.addEventListener('artistocean:open-phone-login', handleOpenPhoneLogin as EventListener);
    return () => {
      window.removeEventListener(
        'artistocean:open-phone-login',
        handleOpenPhoneLogin as EventListener
      );
    };
  }, [activeModal]);

  useEffect(() => {
    if (activeModal === 'login') {
      const prefill = pendingPhoneLoginPrefillRef.current;
      pendingPhoneLoginPrefillRef.current = null;

      setMode(prefill ? 'otp' : 'login');
      setPassword('');
      setShowPassword(false);
      setOtpStep('request');
      setOtpCountryCode(prefill?.countryCode || '+91');
      setOtpPhoneNumber(prefill?.localNumber || '');
      setEnteredOtp('');
      setOtpMaskedPhone(null);
      setOtpResendCooldown(0);
      confirmationResultRef.current = null;
      setOtpVerifiedUnregistered(null);
      authActionInFlightRef.current = false;
      setErrorMsg(null);
      setResetMessage(null);
      setResetToken('');
      setNewPassword('');
      setConfirmNewPassword('');
      setIsLoading(false);
    } else {
      clearFirebaseRecaptcha(LOGIN_RECAPTCHA_CONTAINER_ID);
      confirmationResultRef.current = null;
    }
  }, [activeModal]);

  useEffect(() => {
    return () => {
      clearFirebaseRecaptcha(LOGIN_RECAPTCHA_CONTAINER_ID);
    };
  }, []);

  useEffect(() => {
    if (otpResendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setOtpResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpResendCooldown]);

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

  const handleGoogleSignIn = async () => {
    if (authActionInFlightRef.current) return;
    authActionInFlightRef.current = true;
    setErrorMsg(null);
    setIsLoading(true);
    try {
      await signInWithGoogleAccount();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Google sign-in was cancelled or blocked. Please try again.';
      setErrorMsg(msg);
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setErrorMsg('Please enter your email or mobile number and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await aoAuthApi.loginUser({
        identifier: trimmedIdentifier,
        password,
      });
      loginWithVerifiedAccount(res.user);
      setPassword('');
      setActiveModal(null);
      showToast(`Welcome back, ${res.user.name}!`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const dispatchLoginOtp = async () => {
    if (otpRequestInFlightRef.current) return;
    setErrorMsg(null);
    setOtpVerifiedUnregistered(null);
    const trimmed = otpPhoneNumber.trim();
    const normalizedPhone = normalizePhoneToE164(trimmed, otpCountryCode);
    if (!normalizedPhone) {
      setErrorMsg(
        otpCountryCode === '+91'
          ? 'Please enter a valid 10-digit Indian mobile number.'
          : 'Please enter a valid mobile number with country code.'
      );
      return;
    }

    otpRequestInFlightRef.current = true;
    setIsLoading(true);
    try {
      const result = await sendFirebasePhoneOtp(
        trimmed,
        otpCountryCode,
        LOGIN_RECAPTCHA_CONTAINER_ID
      );
      confirmationResultRef.current = result.confirmationResult;
      setOtpMaskedPhone(result.phoneMasked);
      setOtpResendCooldown(45);
      setEnteredOtp('');
      setOtpStep('verify');
      showToast(`6-digit verification code sent via SMS to ${result.phoneMasked}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send SMS verification code. Please check your mobile number and try again.'
      );
    } finally {
      otpRequestInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatchLoginOtp();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanedCode = enteredOtp.replace(/\D/g, '');
    if (cleanedCode.length !== 6) {
      setErrorMsg('Please enter the 6-digit verification code sent to your mobile.');
      return;
    }
    if (!confirmationResultRef.current) {
      setErrorMsg('Your OTP session expired. Please request a new SMS code.');
      setOtpStep('request');
      return;
    }

    setIsLoading(true);
    try {
      const fbUser = await confirmFirebasePhoneOtp(confirmationResultRef.current, cleanedCode);
      const result = await completeFirebasePhoneSignIn(fbUser);

      if (result.suspended) {
        setErrorMsg('This account has been suspended by an administrator.');
        return;
      }

      if (result.hasProfile) {
        confirmationResultRef.current = null;
        return;
      }

      // Firebase Phone Auth succeeded, but no ArtistOcean profile exists for this mobile number yet
      const phoneE164 = fbUser.phoneNumber || normalizePhoneToE164(otpPhoneNumber, otpCountryCode);
      const verifiedDigits = phoneE164.replace(/\D/g, '');
      const ccDigits = otpCountryCode.replace(/\D/g, '');
      const localNumber =
        verifiedDigits.startsWith(ccDigits) && verifiedDigits.length > ccDigits.length
          ? verifiedDigits.slice(ccDigits.length)
          : otpPhoneNumber.replace(/\D/g, '');

      confirmationResultRef.current = null;
      // Sign out the temporary local phone session without deleting or modifying any Firebase record
      await signOutFromGoogleCloud().catch(() => {});
      setOtpVerifiedUnregistered({
        phoneE164,
        countryCode: otpCountryCode,
        localNumber,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Invalid or expired OTP. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setResetMessage(null);

    const trimmed = resetIdentifier.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your registered email address or mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await aoAuthApi.requestPasswordReset(trimmed);
      setResetMessage(
        res.message ||
          'If an account matches that email or mobile number, password reset instructions have been generated.'
      );
      setMode('reset');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not start password reset. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!resetToken.trim()) {
      setErrorMsg('Please enter the password reset token.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await aoAuthApi.confirmPasswordReset({
        token: resetToken.trim(),
        newPassword,
      });
      showToast('Your password has been reset. Please sign in with your new password.');
      setMode('login');
      setPassword('');
      setResetToken('');
      setNewPassword('');
      setConfirmNewPassword('');
      setResetMessage(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Invalid or expired reset token. Please request a new one.'
      );
    } finally {
      setIsLoading(false);
    }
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
        className="ao-modal-card w-full max-w-md max-h-[92vh] flex flex-col text-slate-900"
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
                {mode === 'login' || mode === 'otp'
                  ? 'Sign In'
                  : mode === 'forgot'
                  ? 'Reset Password'
                  : 'Set New Password'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {mode === 'login' || mode === 'otp'
                  ? 'Sign in with your registered email or mobile number'
                  : mode === 'forgot'
                  ? 'Request a password reset for your account'
                  : 'Enter your reset token and choose a new password'}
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
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {resetMessage && mode === 'reset' && (
            <div className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs text-teal-900">
              {resetMessage}
            </div>
          )}

          {/* Cloud Google Sign-In (Primary Cross-Device Auth) */}
          {(mode === 'login' || mode === 'otp') && (
            <div className="space-y-3">
              <button
                type="button"
                disabled={isLoading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-bold text-[#0B1E38] shadow-xs hover:bg-[#FAF8F4] hover:border-[#0B556A] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                  <path fill="#34A853" d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"/>
                  <path fill="#FBBC05" d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"/>
                  <path fill="#EA4335" d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                </svg>
                <span>{isLoading ? 'Connecting...' : 'Continue with Google'}</span>
              </button>
              <p className="text-[11px] text-center text-slate-500">
                Recommended — syncs your profile, posts, showcase content, and circles live across all users &amp; devices.
              </p>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-stone-200" />
                <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Or use password / SMS OTP
                </span>
                <div className="flex-grow border-t border-stone-200" />
              </div>
            </div>
          )}

          {/* Mode Switcher / Tabs for Login */}
          {(mode === 'login' || mode === 'otp') && (
            <div className="grid grid-cols-2 gap-1 bg-stone-200/70 p-1 rounded-xl text-xs font-bold mb-2">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#0B1E38] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Password Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('otp');
                  setOtpStep('request');
                  setErrorMsg(null);
                  setOtpVerifiedUnregistered(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  mode === 'otp'
                    ? 'bg-white text-[#0B1E38] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                SMS OTP Sign In
              </button>
            </div>
          )}

          {/* Dedicated invisible reCAPTCHA mount node for Firebase Phone Auth */}
          <div id={LOGIN_RECAPTCHA_CONTAINER_ID} aria-hidden="true" />

          {mode === 'otp' && (
            <div className="space-y-4">
              {otpVerifiedUnregistered ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3.5">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-[#0B1E38]">
                      No ArtistOcean account found
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      No ArtistOcean account is registered with{' '}
                      <span className="font-mono font-semibold text-slate-900">
                        {otpVerifiedUnregistered.phoneE164}
                      </span>{' '}
                      yet.
                    </p>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setOtpVerifiedUnregistered(null);
                        setActiveModal('onboarding');
                      }}
                      className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Create a New Account</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setOtpVerifiedUnregistered(null);
                        setOtpPhoneNumber('');
                        setEnteredOtp('');
                        setOtpStep('request');
                        setErrorMsg(null);
                      }}
                      className="text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] underline underline-offset-2 py-1 cursor-pointer"
                    >
                      Try a different mobile number
                    </button>
                  </div>
                </div>
              ) : otpStep === 'request' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                      Registered Mobile Number
                    </label>
                    <div className="flex gap-2">
                      <select
                        aria-label="Country code"
                        value={otpCountryCode}
                        onChange={(e) => setOtpCountryCode(e.target.value)}
                        className="rounded-xl border border-stone-300 bg-white text-slate-900 px-2.5 py-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                      >
                        {OTP_COUNTRY_CODES.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      <div className="relative flex-1">
                        <Smartphone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="tel"
                          autoFocus
                          value={otpPhoneNumber}
                          onChange={(e) => setOtpPhoneNumber(e.target.value.replace(/[^\d\s+-]/g, ''))}
                          placeholder="Enter mobile number"
                          required
                          className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      We will send a 6-digit one-time verification code via SMS.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !normalizePhoneToE164(otpPhoneNumber, otpCountryCode)}
                    className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>{isLoading ? 'Sending SMS OTP...' : 'Send 6-Digit SMS OTP'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  {otpMaskedPhone && (
                    <div className="rounded-xl border border-teal-200 bg-teal-50/80 px-3.5 py-2.5 text-xs font-medium text-teal-900">
                      6-digit verification code sent via SMS to{' '}
                      <span className="font-bold">{otpMaskedPhone}</span>. Valid for 5 minutes.
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#0B1E38]">Enter 6-Digit SMS OTP</label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('request');
                          setErrorMsg(null);
                          setEnteredOtp('');
                        }}
                        className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                      >
                        Change Number
                      </button>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      autoFocus
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="••••••"
                      required
                      className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-3 text-center text-lg font-mono tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || enteredOtp.replace(/\D/g, '').length !== 6}
                    className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>{isLoading ? 'Verifying...' : 'Verify OTP & Sign In'}</span>
                    <ShieldCheck className="h-4 w-4" />
                  </button>

                  <div className="flex items-center justify-between text-xs pt-0.5">
                    <span className="text-slate-500">Didn&apos;t receive the SMS?</span>
                    <button
                      type="button"
                      disabled={isLoading || otpResendCooldown > 0}
                      onClick={dispatchLoginOtp}
                      className="inline-flex items-center gap-1 font-bold text-[#0B556A] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>
                        {otpResendCooldown > 0
                          ? `Resend in ${otpResendCooldown}s`
                          : 'Resend SMS OTP'}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {/* Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400 font-medium uppercase tracking-wider text-xs">
                    New to ArtistOcean?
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
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                  Email or 10-Digit Mobile Number
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    autoComplete="username"
                    autoFocus
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com or 10-digit mobile"
                    required
                    className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-3 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#0B1E38]">Password</label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setResetIdentifier(identifier);
                      setMode('forgot');
                    }}
                    className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-10 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !identifier.trim() || !password}
                className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 disabled:pointer-events-none px-4 py-3 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>{isLoading ? 'Signing In...' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              {/* Divider */}
              <div className="relative py-1">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-slate-400 font-medium uppercase tracking-wider text-xs">
                    New to ArtistOcean?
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
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleRequestPasswordReset} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                  Registered Email or Mobile Number
                </label>
                <input
                  type="text"
                  value={resetIdentifier}
                  onChange={(e) => setResetIdentifier(e.target.value)}
                  placeholder="you@example.com or 10-digit mobile"
                  required
                  className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !resetIdentifier.trim()}
                className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold cursor-pointer"
              >
                <KeyRound className="h-4 w-4" />
                <span>{isLoading ? 'Sending Reset Request...' : 'Request Password Reset'}</span>
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setMode('login');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setMode('reset');
                  }}
                  className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                >
                  Have a reset token?
                </button>
              </div>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleConfirmPasswordReset} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                  Reset Token
                </label>
                <input
                  type="text"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste your password reset token"
                  required
                  className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                  New Password (min. 8 characters)
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  minLength={8}
                  className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{isLoading ? 'Updating Password...' : 'Update Password'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('login');
                }}
                className="w-full inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer pt-1"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </button>
            </form>
          )}

          {/* Secure Assurance */}
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-1">
            <Lock className="h-3.5 w-3.5 text-slate-400" />
            <span>Protected Server-Verified Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
};
