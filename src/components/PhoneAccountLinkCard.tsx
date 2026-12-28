import React, { useEffect, useRef, useState } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import {
  CheckCircle2,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  auth,
  clearFirebaseRecaptcha,
  confirmFirebasePhoneLinkOtp,
  extractFirebaseAuthErrorCode,
  hasLinkedPhoneProvider,
  normalizePhoneToE164,
  sendFirebasePhoneLinkOtp,
} from '../firebase';

const LINK_COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+61', label: 'AU +61' },
  { code: '+971', label: 'UAE +971' },
  { code: '+65', label: 'SG +65' },
  { code: '+49', label: 'DE +49' },
  { code: '+33', label: 'FR +33' },
];

interface PhoneAccountLinkCardProps {
  ownerUid: string;
  initialMobileNumber?: string;
  containerId: string;
  variant?: 'light' | 'dark';
  onLinked?: (phoneE164: string) => void;
}

export const PhoneAccountLinkCard: React.FC<PhoneAccountLinkCardProps> = ({
  ownerUid,
  initialMobileNumber,
  containerId,
  variant = 'light',
  onLinked,
}) => {
  const { firebaseUser, syncLinkedPhoneNumber, showToast } = useApp();

  const activeAuthUser = auth.currentUser || firebaseUser;
  const isOwnerAuthSession = Boolean(activeAuthUser && activeAuthUser.uid === ownerUid);
  const alreadyLinked = isOwnerAuthSession && hasLinkedPhoneProvider(activeAuthUser);
  const linkedPhoneE164 = alreadyLinked ? activeAuthUser?.phoneNumber || '' : '';

  const [countryCode, setCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpStep, setOtpStep] = useState<'idle' | 'request' | 'verify'>('idle');
  const [otpCode, setOtpCode] = useState('');
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isCredentialInUse, setIsCredentialInUse] = useState(false);

  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const targetUidRef = useRef<string | null>(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    const raw = (initialMobileNumber || '').trim();
    if (!raw || phoneInput) return;
    if (raw.startsWith('+')) {
      const matched = LINK_COUNTRY_CODES.find((item) => raw.startsWith(item.code));
      if (matched) {
        setCountryCode(matched.code);
        setPhoneInput(raw.slice(matched.code.length).replace(/\D/g, ''));
        return;
      }
    }
    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 10) {
      setPhoneInput(digits.slice(-10));
    }
  }, [initialMobileNumber, phoneInput]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    return () => {
      clearFirebaseRecaptcha(containerId);
      confirmationRef.current = null;
    };
  }, [containerId]);

  if (!isOwnerAuthSession) {
    return null;
  }

  const isDark = variant === 'dark';

  const handleSendLinkOtp = async () => {
    if (inFlightRef.current) return;
    setErrorMsg(null);
    setIsCredentialInUse(false);

    const normalized = normalizePhoneToE164(phoneInput, countryCode);
    if (!normalized) {
      setErrorMsg(
        countryCode === '+91'
          ? 'Please enter a valid 10-digit Indian mobile number.'
          : 'Please enter a valid mobile number with country code.'
      );
      return;
    }

    inFlightRef.current = true;
    setIsLoading(true);
    try {
      const result = await sendFirebasePhoneLinkOtp(phoneInput, countryCode, containerId);
      confirmationRef.current = result.confirmationResult;
      targetUidRef.current = result.targetUid;
      setMaskedPhone(result.phoneMasked);
      setOtpCode('');
      setCooldown(45);
      setOtpStep('verify');
      showToast(`6-digit verification code sent via SMS to ${result.phoneMasked}`);
    } catch (err) {
      const code = extractFirebaseAuthErrorCode(err).toLowerCase();
      setIsCredentialInUse(
        code === 'auth/credential-already-in-use' ||
          code === 'auth/account-exists-with-different-credential'
      );
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send SMS verification code. Please try again.'
      );
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const handleConfirmLinkOtp = async () => {
    setErrorMsg(null);
    setIsCredentialInUse(false);

    const cleaned = otpCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setErrorMsg('Please enter the 6-digit verification code sent via SMS.');
      return;
    }
    if (!confirmationRef.current) {
      setErrorMsg('Your OTP session expired. Please request a new SMS code.');
      setOtpStep('request');
      return;
    }

    setIsLoading(true);
    try {
      const linkedUser = await confirmFirebasePhoneLinkOtp(
        confirmationRef.current,
        cleaned,
        targetUidRef.current || ownerUid
      );
      const verifiedE164 =
        linkedUser.phoneNumber || normalizePhoneToE164(phoneInput, countryCode);

      confirmationRef.current = null;
      clearFirebaseRecaptcha(containerId);

      if (verifiedE164) {
        await syncLinkedPhoneNumber(linkedUser, verifiedE164);
        onLinked?.(verifiedE164);
      }

      setOtpStep('idle');
      setOtpCode('');
      showToast('Mobile number verified and linked! You can now sign in with Google or SMS OTP.');
    } catch (err) {
      const code = extractFirebaseAuthErrorCode(err).toLowerCase();
      setIsCredentialInUse(
        code === 'auth/credential-already-in-use' ||
          code === 'auth/account-exists-with-different-credential'
      );
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to verify OTP and link mobile number.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (alreadyLinked) {
    return (
      <div
        className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
          isDark
            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
            : 'border-emerald-200 bg-emerald-50/90 text-emerald-900'
        }`}
      >
        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">
            SMS OTP Login Linked {linkedPhoneE164 ? `(${linkedPhoneE164})` : ''}
          </p>
          <p className={`text-[11px] mt-0.5 ${isDark ? 'text-emerald-200/80' : 'text-emerald-800'}`}>
            Verified in Firebase Auth. Signing in with either Google or SMS OTP opens this exact account.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-3.5 space-y-3 text-xs ${
        isDark
          ? 'border-amber-500/30 bg-neutral-900/90 text-neutral-100'
          : 'border-amber-200 bg-amber-50/70 text-slate-800'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <Smartphone
            className={`h-4 w-4 shrink-0 mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}
          />
          <div>
            <p className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Link Mobile Number for SMS OTP Sign-In
            </p>
            <p className={`text-[11px] mt-0.5 ${isDark ? 'text-neutral-300' : 'text-slate-600'}`}>
              Verify your mobile number via SMS OTP to attach it to your existing Google account without changing your UID, profile, posts, or data.
            </p>
          </div>
        </div>
        {otpStep === 'idle' && (
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setIsCredentialInUse(false);
              setOtpStep('request');
            }}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] hover:bg-[#094354] text-white px-3 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>Verify &amp; Link</span>
          </button>
        )}
      </div>

      {/* Dedicated invisible reCAPTCHA mount node */}
      <div id={containerId} aria-hidden="true" />

      {errorMsg && (
        <div
          className={`rounded-lg border px-3 py-2 text-[11px] font-medium space-y-1.5 ${
            isDark
              ? 'border-rose-500/40 bg-rose-950/60 text-rose-200'
              : 'border-rose-200 bg-rose-50 text-rose-700'
          }`}
        >
          <p>{errorMsg}</p>
          {isCredentialInUse && (
            <div className="flex items-start gap-1.5 pt-1 border-t border-rose-300/40">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <p className="leading-snug">
                To recover safely without losing data: sign out, use <strong>SMS OTP Sign In</strong> with this number, and choose <strong>&ldquo;Sign in with Google &amp; Link This Number&rdquo;</strong> to verify and release any empty phone-only sign-in record.
              </p>
            </div>
          )}
        </div>
      )}

      {otpStep === 'request' && (
        <div className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <select
              aria-label="Country code"
              value={countryCode}
              disabled={isLoading}
              onChange={(e) => setCountryCode(e.target.value)}
              className={`rounded-lg border px-2.5 py-2 text-xs font-bold focus:outline-none ${
                isDark
                  ? 'border-neutral-700 bg-neutral-800 text-white'
                  : 'border-slate-300 bg-white text-slate-900'
              }`}
            >
              {LINK_COUNTRY_CODES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
            <input
              type="tel"
              inputMode="numeric"
              value={phoneInput}
              disabled={isLoading}
              onChange={(e) => {
                setPhoneInput(e.target.value.replace(/[^\d]/g, '').slice(0, 12));
                setErrorMsg(null);
              }}
              placeholder="10-digit mobile number"
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-mono font-bold focus:outline-none ${
                isDark
                  ? 'border-neutral-700 bg-neutral-800 text-white placeholder-neutral-400'
                  : 'border-slate-300 bg-white text-slate-900 placeholder-slate-400'
              }`}
            />
            <button
              type="button"
              disabled={isLoading || !normalizePhoneToE164(phoneInput, countryCode)}
              onClick={handleSendLinkOtp}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#142F54] text-white px-3.5 py-2 text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{isLoading ? 'Sending...' : 'Send OTP'}</span>
            </button>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setOtpStep('idle');
                setErrorMsg(null);
              }}
              className={`text-[11px] font-semibold cursor-pointer ${
                isDark ? 'text-neutral-400 hover:text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {otpStep === 'verify' && (
        <div className="space-y-2.5">
          {maskedPhone && (
            <p className={`text-[11px] font-medium ${isDark ? 'text-cyan-300' : 'text-teal-800'}`}>
              Enter the 6-digit SMS code sent to <strong>{maskedPhone}</strong>:
            </p>
          )}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otpCode}
              disabled={isLoading}
              onChange={(e) => {
                setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                setErrorMsg(null);
              }}
              placeholder="6-digit OTP"
              className={`flex-1 rounded-lg border px-3 py-2 text-center font-mono text-sm font-bold tracking-[0.35em] focus:outline-none ${
                isDark
                  ? 'border-neutral-700 bg-neutral-800 text-white placeholder-neutral-500'
                  : 'border-slate-300 bg-white text-slate-900 placeholder-slate-400'
              }`}
            />
            <button
              type="button"
              disabled={isLoading || otpCode.replace(/\D/g, '').length !== 6}
              onClick={handleConfirmLinkOtp}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold disabled:opacity-50 transition-colors cursor-pointer shrink-0"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{isLoading ? 'Linking...' : 'Verify & Link'}</span>
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                setOtpStep('request');
                setOtpCode('');
                setErrorMsg(null);
              }}
              className={`font-semibold cursor-pointer ${
                isDark ? 'text-neutral-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Change Number
            </button>
            <button
              type="button"
              disabled={isLoading || cooldown > 0}
              onClick={handleSendLinkOtp}
              className={`inline-flex items-center gap-1 font-bold disabled:opacity-50 cursor-pointer ${
                isDark ? 'text-cyan-400 hover:underline' : 'text-[#0B556A] hover:underline'
              }`}
            >
              <RefreshCw className="h-3 w-3" />
              <span>{cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
