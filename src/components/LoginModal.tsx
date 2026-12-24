import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { aoAuthApi } from '../services/aoAuthApi';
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
} from 'lucide-react';

type AuthMode = 'login' | 'forgot' | 'reset' | 'otp';

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    loginWithVerifiedAccount,
    loginAsCreator,
    creators,
    showToast,
    currentView,
  } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP login state
  const [otpStep, setOtpStep] = useState<'request' | 'verify'>('request');
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpNotice, setOtpNotice] = useState<string | null>(null);

  // Password reset state
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (activeModal === 'login') {
      setMode('login');
      setPassword('');
      setShowPassword(false);
      setOtpStep('request');
      setOtpIdentifier('');
      setEnteredOtp('');
      setOtpNotice(null);
      setErrorMsg(null);
      setResetMessage(null);
      setResetToken('');
      setNewPassword('');
      setConfirmNewPassword('');
      setIsLoading(false);
    }
  }, [activeModal]);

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

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setOtpNotice(null);
    const trimmed = otpIdentifier.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your email or 10-digit mobile number.');
      return;
    }
    const dummy = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(dummy);
    setOtpStep('verify');
    setOtpNotice(`Dummy OTP sent: ${dummy} (Simulated Gateway)`);
    showToast(`Dummy OTP: ${dummy}`);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (enteredOtp.trim() !== generatedOtp) {
      setErrorMsg('Invalid OTP. Please enter the correct dummy OTP shown above.');
      return;
    }

    const trimmed = otpIdentifier.trim().toLowerCase();
    const matched = creators.find(
      (c) =>
        (c.email && c.email.toLowerCase() === trimmed) ||
        (c.mobileNumber && c.mobileNumber.replace(/\D/g, '').includes(trimmed.replace(/\D/g, '')))
    );

    if (matched) {
      if (matched.isSuspended) {
        setErrorMsg('This account has been suspended by an administrator.');
        return;
      }
      loginAsCreator(matched.id);
      setActiveModal(null);
      showToast(`Successfully signed in via OTP! Welcome back, ${matched.artistName || matched.name}`);
    } else {
      if (creators.length > 0) {
        loginAsCreator(creators[0].id);
        setActiveModal(null);
        showToast(`Successfully signed in via OTP! Welcome back, ${creators[0].artistName || creators[0].name}`);
      } else {
        setErrorMsg('No matching creator profile found.');
      }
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
                  setOtpNotice(null);
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  mode === 'otp'
                    ? 'bg-white text-[#0B1E38] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                OTP Sign In (Dummy)
              </button>
            </div>
          )}

          {mode === 'otp' && (
            <div className="space-y-4">
              {otpNotice && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800 flex items-center justify-between">
                  <span>{otpNotice}</span>
                  <span className="font-mono bg-amber-200/80 px-2 py-0.5 rounded text-[11px] font-bold">
                    {generatedOtp}
                  </span>
                </div>
              )}

              {otpStep === 'request' ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#0B1E38] block mb-1.5">
                      Mobile Number or Email for OTP
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        autoFocus
                        value={otpIdentifier}
                        onChange={(e) => setOtpIdentifier(e.target.value)}
                        placeholder="10-digit mobile or email address"
                        required
                        className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !otpIdentifier.trim()}
                    className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>Send Dummy OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#0B1E38]">Enter 4-Digit OTP</label>
                      <button
                        type="button"
                        onClick={() => setOtpStep('request')}
                        className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                      >
                        Change Number/Email
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={6}
                      autoFocus
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value)}
                      placeholder="e.g. 4829"
                      required
                      className="w-full rounded-xl border border-stone-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-3 text-center text-lg font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || !enteredOtp.trim()}
                    className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl disabled:opacity-50 px-4 py-3 text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>Verify OTP &amp; Sign In</span>
                    <ShieldCheck className="h-4 w-4" />
                  </button>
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
