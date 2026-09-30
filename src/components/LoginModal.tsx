import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, LogIn, Sparkles, ShieldAlert, User, Mail, Phone, KeyRound, ShieldCheck } from 'lucide-react';

export const LoginModal: React.FC = () => {
  const { activeModal, setActiveModal, switchUserPersona, showToast, currentUser } = useApp();
  const [identifier, setIdentifier] = useState('ravispalett@gmail.com');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [demoCode, setDemoCode] = useState('6291');
  const [isLoading, setIsLoading] = useState(false);

  if (activeModal !== 'login') return null;

  const isLoggedOut = !currentUser;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      showToast('Please enter your email or mobile number');
      return;
    }

    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setDemoCode(code);
    setOtpSent(true);
    showToast(`Verification OTP sent to ${identifier}`);
  };

  const handleVerifyAndLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.trim() !== demoCode && otpCode.trim() !== '1234') {
      showToast('Invalid verification code. Enter the 4-digit OTP.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      switchUserPersona('ravi');
      setActiveModal(null);
      showToast('Logged in successfully via passwordless verification');
    }, 400);
  };

  const handleQuickLogin = (persona: 'ravi' | 'admin') => {
    switchUserPersona(persona);
    setActiveModal(null);
    showToast(persona === 'admin' ? 'Logged in as Platform Admin' : 'Logged in as Ravispalette');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className={`relative w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden transition-all duration-200 ${
          isLoggedOut
            ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/40'
            : 'bg-neutral-900 border-neutral-800 text-neutral-100'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-inherit">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-500">
              <LogIn className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold">
                Welcome to Artistocean
              </h2>
              <p className="text-xs text-neutral-400">
                Passwordless sign in with Mobile / Email OTP
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Quick 1-Click Login Personas */}
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 block mb-2">
              Quick 1-Click Sign In
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('ravi')}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                  isLoggedOut
                    ? 'border-cyan-200 bg-cyan-50/60 hover:bg-cyan-100/70 hover:border-cyan-400'
                    : 'border-cyan-500/30 bg-cyan-950/20 hover:bg-cyan-950/40 hover:border-cyan-500/50'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cyan-500 text-black">
                  <User className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Ravispalette</div>
                  <div className="text-[10px] text-neutral-400 truncate">Music Composer</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                  isLoggedOut
                    ? 'border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 hover:border-amber-400'
                    : 'border-amber-500/30 bg-amber-950/20 hover:bg-amber-950/40 hover:border-amber-500/50'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-black">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Platform Admin</div>
                  <div className="text-[10px] text-neutral-400 truncate">Verification & Mod</div>
                </div>
              </button>
            </div>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-inherit w-full" />
            <span className="bg-inherit px-2 text-[11px] uppercase tracking-wider text-neutral-400 absolute">
              or OTP sign in
            </span>
          </div>

          {/* Passwordless Mobile / Email OTP Form */}
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1">
                  Email ID or Mobile Number
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    placeholder="artist@artistocean.com or +91 98765 43210"
                    className={`w-full rounded-xl border pl-9 pr-3.5 py-2 text-xs focus:outline-none focus:border-cyan-500 transition-colors ${
                      isLoggedOut
                        ? 'border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400'
                        : 'border-neutral-800 bg-neutral-950 text-white placeholder-neutral-500'
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 active:scale-[0.98] mt-2"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Send Verification OTP</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyAndLogin} className="space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-400">
                  Code sent to <strong className="text-white">{identifier}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-cyan-400 hover:underline"
                >
                  Change
                </button>
              </div>

              <div className="p-2.5 rounded-xl border border-cyan-500/20 bg-cyan-500/10 flex items-center justify-between text-xs">
                <span className="text-cyan-300">
                  Demo Code: <strong>{demoCode}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtpCode(demoCode)}
                  className="text-cyan-400 font-bold hover:underline"
                >
                  Auto-fill
                </button>
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-300 block mb-1">
                  Enter 4-digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="e.g. 6291"
                  required
                  className={`w-full rounded-xl border px-3.5 py-2 text-center text-sm font-mono tracking-widest font-bold focus:outline-none focus:border-cyan-500 transition-colors ${
                    isLoggedOut
                      ? 'border-slate-300 bg-slate-50 text-slate-900 placeholder-slate-400'
                      : 'border-neutral-800 bg-neutral-950 text-white placeholder-neutral-500'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-neutral-950 hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 active:scale-[0.98] mt-2"
              >
                {isLoading ? (
                  <span>Verifying...</span>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verify & Sign In</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* New Profile CTA */}
          <div className="pt-2 border-t border-inherit text-center">
            <p className="text-xs text-neutral-400">
              Don't have an artist account yet?{' '}
              <button
                type="button"
                onClick={() => setActiveModal('onboarding')}
                className="font-semibold text-cyan-400 hover:text-cyan-300 hover:underline"
              >
                Create your profile (free)
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
