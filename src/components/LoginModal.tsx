import React, { useState, useEffect, useRef } from 'react';
import type { ConfirmationResult } from 'firebase/auth';
import { useApp } from '../context/AppContext';
import { aoAuthApi } from '../services/aoAuthApi';
import {
  auth,
  clearFirebaseRecaptcha,
  confirmFirebasePhoneLinkOtp,
  confirmFirebasePhoneOtp,
  deleteVerifiedEmptyPhoneAuthUser,
  extractFirebaseAuthErrorCode,
  getFirebaseUserProviderIds,
  hasLinkedPhoneProvider,
  isStrictlyPhoneOnlyFirebaseUser,
  normalizePhoneToE164,
  reloadActiveFirebaseUser,
  sendFirebasePhoneLinkOtp,
  sendFirebasePhoneOtp,
} from '../firebase';
import {
  auditFirebaseUserOwnedCloudData,
  type UserOwnedDataAudit,
} from '../services/firestoreSyncService';
import {
  X,
  ShieldCheck,
  ShieldAlert,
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
  CheckCircle2,
  Link2,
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

type GoogleLinkRecoveryState =
  | {
      stage: 'audit-confirm';
      phoneE164: string;
      countryCode: string;
      localNumber: string;
      phoneUid: string;
      audit: UserOwnedDataAudit;
      isStrictlyPhoneOnly: boolean;
      canReleaseEmptyPhoneAuth: boolean;
      providerIds: string[];
      sessionActiveForPhoneUid: boolean;
    }
  | {
      stage: 'google-no-profile';
      phoneE164: string;
      countryCode: string;
      localNumber: string;
      googleEmail: string;
      googleDisplayName: string;
    }
  | {
      stage: 'confirm-google-account';
      phoneE164: string;
      countryCode: string;
      localNumber: string;
      googleUid: string;
      googleEmail: string;
      profileName: string;
      profileArtistName: string;
      profileType: string;
      profileAvatar?: string;
      alreadyHasLinkedPhone: boolean;
      existingLinkedPhone?: string;
      releasedEmptyPhoneUid: boolean;
    }
  | {
      stage: 'verify-link-otp';
      phoneE164: string;
      countryCode: string;
      localNumber: string;
      googleUid: string;
      googleEmail: string;
      profileName: string;
      profileArtistName: string;
      maskedPhone: string;
      releasedEmptyPhoneUid: boolean;
    };

export const LoginModal: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    loginWithVerifiedAccount,
    signInWithGoogleAccount,
    completeFirebasePhoneSignIn,
    syncLinkedPhoneNumber,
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
    firebaseUid: string;
  } | null>(null);

  // Controlled Google + Phone account-linking recovery state
  const [linkRecovery, setLinkRecovery] = useState<GoogleLinkRecoveryState | null>(null);
  const [recoveryOtpCode, setRecoveryOtpCode] = useState('');
  const [recoveryCredentialInUse, setRecoveryCredentialInUse] = useState(false);
  const [releasedPhoneUid, setReleasedPhoneUid] = useState<string | null>(null);
  const recoveryConfirmationRef = useRef<ConfirmationResult | null>(null);
  const recoveryOtpInFlightRef = useRef(false);
  const authActionInFlightRef = useRef(false);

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
      setOtpCountryCode('+91');
      setOtpPhoneNumber('');
      setEnteredOtp('');
      setOtpMaskedPhone(null);
      setOtpResendCooldown(0);
      confirmationResultRef.current = null;
      setOtpVerifiedUnregistered(null);
      setLinkRecovery(null);
      setRecoveryOtpCode('');
      setRecoveryCredentialInUse(false);
      setReleasedPhoneUid(null);
      recoveryConfirmationRef.current = null;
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
      recoveryConfirmationRef.current = null;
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

      // Firebase Phone Auth succeeded, but this user has not created an ArtistOcean profile yet
      const phoneE164 = fbUser.phoneNumber || normalizePhoneToE164(otpPhoneNumber, otpCountryCode);
      const verifiedDigits = phoneE164.replace(/\D/g, '');
      const ccDigits = otpCountryCode.replace(/\D/g, '');
      const localNumber =
        verifiedDigits.startsWith(ccDigits) && verifiedDigits.length > ccDigits.length
          ? verifiedDigits.slice(ccDigits.length)
          : otpPhoneNumber.replace(/\D/g, '');

      confirmationResultRef.current = null;
      setOtpVerifiedUnregistered({
        phoneE164,
        countryCode: otpCountryCode,
        localNumber,
        firebaseUid: fbUser.uid,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Invalid or expired OTP. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueToVerifiedSignup = () => {
    if (!otpVerifiedUnregistered) return;
    window.dispatchEvent(
      new CustomEvent('artistocean:open-otp-onboarding', {
        detail: otpVerifiedUnregistered,
      })
    );
    setActiveModal('onboarding');
  };

  /**
   * Account Linking Recovery — Step 1:
   * Refreshes the active Firebase Auth session and audits all 9 user-owned Firestore
   * collections for the phone UID BEFORE presenting linking options.
   * Never deletes any Firebase Auth user automatically.
   */
  const handleStartGoogleLinkRecovery = async () => {
    if (!otpVerifiedUnregistered || authActionInFlightRef.current) return;
    authActionInFlightRef.current = true;
    setErrorMsg(null);
    setRecoveryCredentialInUse(false);
    setIsLoading(true);
    try {
      const currentFbUser = await reloadActiveFirebaseUser();

      // If the phone session was already released in an earlier step or switched away,
      // proceed cleanly without trapping the user behind a broken session-mismatch error.
      if (!currentFbUser || currentFbUser.uid !== otpVerifiedUnregistered.firebaseUid) {
        setLinkRecovery({
          stage: 'audit-confirm',
          phoneE164: otpVerifiedUnregistered.phoneE164,
          countryCode: otpVerifiedUnregistered.countryCode,
          localNumber: otpVerifiedUnregistered.localNumber,
          phoneUid: otpVerifiedUnregistered.firebaseUid,
          audit: {
            uid: otpVerifiedUnregistered.firebaseUid,
            checkedAllCollections: false,
            hasPublicProfiles: false,
            hasPrivateProfile: false,
            hasCreations: false,
            hasPosts: false,
            hasCircles: false,
            hasEvents: false,
            hasSocialLinks: false,
            hasVerifications: false,
            hasAdminRecord: false,
            hasAnyData: false,
          },
          isStrictlyPhoneOnly: false,
          canReleaseEmptyPhoneAuth: false,
          providerIds: currentFbUser ? getFirebaseUserProviderIds(currentFbUser) : [],
          sessionActiveForPhoneUid: false,
        });
        return;
      }

      const providerIds = getFirebaseUserProviderIds(currentFbUser);
      const strictlyPhoneOnly = isStrictlyPhoneOnlyFirebaseUser(currentFbUser);
      const audit = await auditFirebaseUserOwnedCloudData(currentFbUser.uid);
      const canReleaseEmptyPhoneAuth =
        strictlyPhoneOnly && audit.checkedAllCollections && !audit.hasAnyData;

      setLinkRecovery({
        stage: 'audit-confirm',
        phoneE164: otpVerifiedUnregistered.phoneE164,
        countryCode: otpVerifiedUnregistered.countryCode,
        localNumber: otpVerifiedUnregistered.localNumber,
        phoneUid: currentFbUser.uid,
        audit,
        isStrictlyPhoneOnly: strictlyPhoneOnly,
        canReleaseEmptyPhoneAuth,
        providerIds,
        sessionActiveForPhoneUid: true,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to audit the current phone session. Please try again.'
      );
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  /**
   * Account Linking Recovery — Step 2:
   * Signs into the user's existing Google account (preserving its Firebase UID and ArtistOcean data)
   * and keeps the modal open so the user can verify their profile identity before linking.
   *
   * Optional explicit release of a verified-empty phone-only Auth record ONLY occurs when:
   * - the user explicitly clicked the release button,
   * - the refreshed Firebase user still matches the exact phone UID and is strictly phone-only,
   * - a fresh 9-collection audit confirms zero ArtistOcean records exist on that UID.
   * If the phone UID was ALREADY released on a prior attempt (e.g., user cancelled Google popup
   * and retried), we recognize that state and continue directly to Google Sign-In instead of
   * failing with a misleading "active Firebase session changed" error.
   */
  const handleProceedToGoogleAccountCheck = async (releaseVerifiedEmptyPhoneUser: boolean) => {
    if (!linkRecovery || authActionInFlightRef.current) return;
    authActionInFlightRef.current = true;
    setErrorMsg(null);
    setRecoveryCredentialInUse(false);
    setIsLoading(true);

    let didReleaseEmptyPhoneUid =
      linkRecovery.stage === 'confirm-google-account'
        ? linkRecovery.releasedEmptyPhoneUid
        : linkRecovery.stage === 'audit-confirm' && releasedPhoneUid === linkRecovery.phoneUid;

    try {
      if (
        releaseVerifiedEmptyPhoneUser &&
        linkRecovery.stage === 'audit-confirm' &&
        !didReleaseEmptyPhoneUid
      ) {
        if (!linkRecovery.canReleaseEmptyPhoneAuth) {
          setErrorMsg(
            'This phone sign-in record was not verified empty, so it was kept intact. You can still sign in with Google below.'
          );
          return;
        }

        const activeUser = await reloadActiveFirebaseUser();

        if (!activeUser) {
          // Session was already signed out or previously released — continue directly to Google Sign-In
          // rather than leaving the user stuck on this screen.
          didReleaseEmptyPhoneUid = releasedPhoneUid === linkRecovery.phoneUid;
        } else if (activeUser.uid !== linkRecovery.phoneUid) {
          // Firebase Auth already switched to another account (for example, a Google session restored
          // in the background). Do NOT attempt to delete that account; explain clearly and proceed
          // only via Google Sign-In without deleting anything.
          const activeProviders = getFirebaseUserProviderIds(activeUser);
          setLinkRecovery({
            ...linkRecovery,
            canReleaseEmptyPhoneAuth: false,
            isStrictlyPhoneOnly: false,
            providerIds: activeProviders,
            sessionActiveForPhoneUid: false,
          });
          setErrorMsg(
            'Your Firebase session changed before the empty phone record could be released, so nothing was deleted. Tap "Continue with Google Sign-In" below, or re-verify via SMS OTP first if you need to release the unused phone record.'
          );
          return;
        } else if (!isStrictlyPhoneOnlyFirebaseUser(activeUser)) {
          const activeProviders = getFirebaseUserProviderIds(activeUser);
          setLinkRecovery({
            ...linkRecovery,
            canReleaseEmptyPhoneAuth: false,
            isStrictlyPhoneOnly: false,
            providerIds: activeProviders,
            sessionActiveForPhoneUid: true,
          });
          setErrorMsg(
            `This Firebase account has additional sign-in methods (${activeProviders.join(', ')}), so it cannot be removed. Sign in with Google instead.`
          );
          return;
        } else {
          const freshAudit = await auditFirebaseUserOwnedCloudData(activeUser.uid);
          if (!freshAudit.checkedAllCollections || freshAudit.hasAnyData) {
            setLinkRecovery({
              ...linkRecovery,
              audit: freshAudit,
              canReleaseEmptyPhoneAuth: false,
            });
            setErrorMsg(
              'ArtistOcean records were detected on this phone UID (or the cloud audit was incomplete), so nothing was deleted. Please sign in with Google instead.'
            );
            return;
          }

          await deleteVerifiedEmptyPhoneAuthUser(linkRecovery.phoneUid);
          setReleasedPhoneUid(linkRecovery.phoneUid);
          didReleaseEmptyPhoneUid = true;
          // Immediately reflect in UI state that the empty phone session is now released
          // so even if the user cancels the Google popup, retrying will not fail the safety check.
          setLinkRecovery({
            ...linkRecovery,
            canReleaseEmptyPhoneAuth: false,
            sessionActiveForPhoneUid: false,
          });
        }
      }

      const googleResult = await signInWithGoogleAccount({ keepModalOpen: true });
      if (!googleResult) {
        setErrorMsg('Google sign-in was cancelled. Tap the button again to continue.');
        return;
      }

      if (googleResult.suspended) {
        setErrorMsg('This Google-linked ArtistOcean account has been suspended by an administrator.');
        return;
      }

      if (!googleResult.hasProfile || !googleResult.profile) {
        setLinkRecovery({
          stage: 'google-no-profile',
          phoneE164: linkRecovery.phoneE164,
          countryCode: linkRecovery.countryCode,
          localNumber: linkRecovery.localNumber,
          googleEmail: googleResult.user.email || '',
          googleDisplayName: googleResult.user.displayName || '',
        });
        return;
      }

      const refreshedGoogleUser = (await reloadActiveFirebaseUser()) || googleResult.user;
      const alreadyHasLinkedPhone = hasLinkedPhoneProvider(refreshedGoogleUser);
      setLinkRecovery({
        stage: 'confirm-google-account',
        phoneE164: linkRecovery.phoneE164,
        countryCode: linkRecovery.countryCode,
        localNumber: linkRecovery.localNumber,
        googleUid: refreshedGoogleUser.uid,
        googleEmail: googleResult.privateData?.email || refreshedGoogleUser.email || '',
        profileName: googleResult.profile.name,
        profileArtistName: googleResult.profile.artistName || googleResult.profile.name,
        profileType: googleResult.profile.profileType || 'Individual',
        profileAvatar: googleResult.profile.avatar || refreshedGoogleUser.photoURL || undefined,
        alreadyHasLinkedPhone,
        existingLinkedPhone: refreshedGoogleUser.phoneNumber || undefined,
        releasedEmptyPhoneUid: didReleaseEmptyPhoneUid,
      });
    } catch (err) {
      const code = extractFirebaseAuthErrorCode(err).toLowerCase();
      if (code === 'auth/requires-recent-login') {
        setErrorMsg(
          'Your phone verification session expired before release. Please tap "Re-verify Mobile via SMS OTP" or continue directly with Google Sign-In.'
        );
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Unable to complete Google sign-in. Please try again.'
        );
      }
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  /**
   * Phase 2 Controlled Recovery — Step 3:
   * After user confirms the authenticated Google account is their intended account,
   * send a linking OTP bound to that exact Google UID (Web: linkWithPhoneNumber,
   * Capacitor native: skipNativeAuth + linkWithCredential).
   */
  const handleSendRecoveryLinkOtp = async () => {
    if (
      !linkRecovery ||
      (linkRecovery.stage !== 'confirm-google-account' && linkRecovery.stage !== 'verify-link-otp')
    ) {
      return;
    }
    if (recoveryOtpInFlightRef.current) return;
    setErrorMsg(null);
    setRecoveryCredentialInUse(false);
    recoveryOtpInFlightRef.current = true;
    setIsLoading(true);
    try {
      const result = await sendFirebasePhoneLinkOtp(
        linkRecovery.localNumber,
        linkRecovery.countryCode,
        LOGIN_RECAPTCHA_CONTAINER_ID
      );
      recoveryConfirmationRef.current = result.confirmationResult;
      setRecoveryOtpCode('');
      setOtpResendCooldown(45);
      setLinkRecovery({
        stage: 'verify-link-otp',
        phoneE164: result.phoneE164,
        countryCode: linkRecovery.countryCode,
        localNumber: linkRecovery.localNumber,
        googleUid: result.targetUid,
        googleEmail: linkRecovery.googleEmail,
        profileName: linkRecovery.profileName,
        profileArtistName: linkRecovery.profileArtistName,
        maskedPhone: result.phoneMasked,
        releasedEmptyPhoneUid: linkRecovery.releasedEmptyPhoneUid,
      });
      showToast(`6-digit verification code sent via SMS to ${result.phoneMasked}`);
    } catch (err) {
      const code = extractFirebaseAuthErrorCode(err).toLowerCase();
      setRecoveryCredentialInUse(
        code === 'auth/credential-already-in-use' ||
          code === 'auth/account-exists-with-different-credential'
      );
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send SMS verification code for account linking.'
      );
    } finally {
      recoveryOtpInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const handleConfirmRecoveryLinkOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkRecovery || linkRecovery.stage !== 'verify-link-otp') return;
    setErrorMsg(null);
    setRecoveryCredentialInUse(false);

    const cleanedCode = recoveryOtpCode.replace(/\D/g, '');
    if (cleanedCode.length !== 6) {
      setErrorMsg('Please enter the 6-digit verification code sent via SMS.');
      return;
    }
    if (!recoveryConfirmationRef.current) {
      setErrorMsg('Your OTP session expired. Please request a new SMS code.');
      return;
    }

    setIsLoading(true);
    try {
      const linkedUser = await confirmFirebasePhoneLinkOtp(
        recoveryConfirmationRef.current,
        cleanedCode,
        linkRecovery.googleUid
      );
      const verifiedPhone = linkedUser.phoneNumber || linkRecovery.phoneE164;
      recoveryConfirmationRef.current = null;
      clearFirebaseRecaptcha(LOGIN_RECAPTCHA_CONTAINER_ID);

      await syncLinkedPhoneNumber(linkedUser, verifiedPhone);

      setLinkRecovery(null);
      setOtpVerifiedUnregistered(null);
      setRecoveryOtpCode('');
      setActiveModal(null);
      showToast(
        `Mobile number linked to ${linkRecovery.profileArtistName}! You can now sign in with Google or SMS OTP.`
      );
    } catch (err) {
      const code = extractFirebaseAuthErrorCode(err).toLowerCase();
      setRecoveryCredentialInUse(
        code === 'auth/credential-already-in-use' ||
          code === 'auth/account-exists-with-different-credential'
      );
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to verify OTP and link this mobile number. Please try again.'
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
                  setLinkRecovery(null);
                  setRecoveryOtpCode('');
                  setRecoveryCredentialInUse(false);
                  recoveryConfirmationRef.current = null;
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
                  setLinkRecovery(null);
                  setRecoveryOtpCode('');
                  setRecoveryCredentialInUse(false);
                  recoveryConfirmationRef.current = null;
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
              {linkRecovery ? (
                <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-4 space-y-3.5">
                  {linkRecovery.stage === 'audit-confirm' && (
                    <>
                      <div className="flex items-start gap-2.5">
                        {linkRecovery.canReleaseEmptyPhoneAuth || releasedPhoneUid === linkRecovery.phoneUid ? (
                          <Link2 className="h-5 w-5 text-[#0B556A] shrink-0 mt-0.5" />
                        ) : (
                          <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <p className="text-xs font-bold text-[#0B1E38]">
                            {releasedPhoneUid === linkRecovery.phoneUid
                              ? 'Empty Phone Session Released — Sign in with Google'
                              : linkRecovery.canReleaseEmptyPhoneAuth
                              ? 'Link Mobile Number to Your Existing Google Account'
                              : 'Sign in with Google to Check Your Existing Account'}
                          </p>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            {releasedPhoneUid === linkRecovery.phoneUid ? (
                              <>
                                The unused phone-only record for <strong>{linkRecovery.phoneE164}</strong> has been released. Now sign in with your existing Google account so we can confirm your profile and link this mobile number to your original Google UID.
                              </>
                            ) : linkRecovery.canReleaseEmptyPhoneAuth ? (
                              <>
                                We verified that this SMS sign-in session (
                                <strong>{linkRecovery.phoneE164}</strong>) is a strictly phone-only Firebase Auth record with{' '}
                                <strong>zero ArtistOcean data</strong> across all collections. Because Firebase only allows one user to hold a mobile number at a time, releasing this empty phone-only session first lets you link{' '}
                                <strong>{linkRecovery.phoneE164}</strong> directly onto your existing Google account without losing any data.
                              </>
                            ) : !linkRecovery.sessionActiveForPhoneUid ? (
                              <>
                                Your temporary phone session is no longer active, so no record was modified or deleted. You can continue signing in with Google below to access your existing ArtistOcean account and link your mobile number.
                              </>
                            ) : (
                              <>
                                This Firebase session cannot be removed because{' '}
                                {!linkRecovery.isStrictlyPhoneOnly
                                  ? `it has additional sign-in providers attached (${linkRecovery.providerIds.join(', ') || 'multiple providers'})`
                                  : !linkRecovery.audit.checkedAllCollections
                                  ? 'the cloud data audit could not verify all collections'
                                  : 'existing ArtistOcean data belongs to this UID'}
                                . No account or data was deleted.
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      {releasedPhoneUid === linkRecovery.phoneUid ? (
                        <div className="space-y-2">
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleProceedToGoogleAccountCheck(false)}
                            className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            <Link2 className="h-4 w-4" />
                            <span>
                              {isLoading ? 'Opening Google Sign-In...' : 'Continue with Google Sign-In'}
                            </span>
                          </button>
                        </div>
                      ) : linkRecovery.canReleaseEmptyPhoneAuth ? (
                        <div className="space-y-2">
                          <p className="text-[11px] text-slate-600 leading-snug bg-white/80 rounded-lg border border-cyan-200/80 px-3 py-2">
                            <strong>Safe linking steps:</strong> (1) Release this verified-empty phone-only record (zero ArtistOcean data), (2) sign in with Google and confirm your existing profile, and (3) verify one SMS OTP to link{' '}
                            <strong>{linkRecovery.phoneE164}</strong> to your Google UID.
                          </p>
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleProceedToGoogleAccountCheck(true)}
                            className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            <Link2 className="h-4 w-4" />
                            <span>
                              {isLoading
                                ? 'Preparing Google Sign-In...'
                                : 'Release Empty Phone Session & Sign in with Google'}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleProceedToGoogleAccountCheck(false)}
                            className="w-full text-center text-xs font-semibold text-[#0B556A] hover:underline py-1 disabled:opacity-50 cursor-pointer"
                          >
                            Sign in with Google without removing phone record
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleProceedToGoogleAccountCheck(false)}
                            className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            <span>
                              {isLoading ? 'Opening Google Sign-In...' : 'Continue with Google Sign-In'}
                            </span>
                          </button>
                          {!linkRecovery.sessionActiveForPhoneUid && (
                            <button
                              type="button"
                              disabled={isLoading}
                              onClick={() => {
                                setLinkRecovery(null);
                                setOtpVerifiedUnregistered(null);
                                setOtpStep('request');
                                setErrorMsg(null);
                              }}
                              className="w-full text-center text-xs font-semibold text-[#0B556A] hover:underline py-1 cursor-pointer"
                            >
                              Re-verify Mobile via SMS OTP
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => {
                          setLinkRecovery(null);
                          setErrorMsg(null);
                        }}
                        className="w-full inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 py-0.5 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back</span>
                      </button>
                    </>
                  )}

                  {linkRecovery.stage === 'google-no-profile' && (
                    <>
                      <div className="flex items-start gap-2.5">
                        <ShieldAlert className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-[#0B1E38]">
                            No Existing ArtistOcean Profile on This Google Account
                          </p>
                          <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                            Signed in as <strong>{linkRecovery.googleEmail || linkRecovery.googleDisplayName || 'Google User'}</strong>, but no ArtistOcean profile exists under this Google account. Please choose the Google account you originally registered with.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => handleProceedToGoogleAccountCheck(false)}
                          className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                        >
                          <span>Try a Different Google Account</span>
                        </button>
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => {
                            setLinkRecovery(null);
                            setOtpVerifiedUnregistered(null);
                            setActiveModal('onboarding');
                          }}
                          className="w-full text-center text-xs font-semibold text-[#0B556A] hover:underline py-1 cursor-pointer"
                        >
                          Create a New Profile with This Google Account
                        </button>
                      </div>
                    </>
                  )}

                  {linkRecovery.stage === 'confirm-google-account' && (
                    <>
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-[#0B1E38]">
                            Confirm Your Existing ArtistOcean Account
                          </p>
                          <p className="text-xs text-slate-700 mt-0.5">
                            Verify that this is the existing Google account you want to link with{' '}
                            <strong>{linkRecovery.phoneE164}</strong>.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
                        {linkRecovery.profileAvatar ? (
                          <img
                            src={linkRecovery.profileAvatar}
                            alt={linkRecovery.profileArtistName}
                            className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-[#0B556A]/10 text-[#0B556A] flex items-center justify-center text-xs font-bold shrink-0">
                            {(linkRecovery.profileArtistName || 'AO').slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {linkRecovery.profileArtistName}
                          </p>
                          <p className="text-[11px] text-slate-600 truncate">
                            {linkRecovery.googleEmail}
                          </p>
                          <p className="text-[10px] font-semibold text-[#0B556A] mt-0.5">
                            {linkRecovery.profileType} · Existing UID &amp; data preserved
                          </p>
                        </div>
                      </div>

                      {linkRecovery.alreadyHasLinkedPhone ? (
                        <div className="space-y-2">
                          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                            This Google account already has a verified mobile number linked
                            {linkRecovery.existingLinkedPhone
                              ? ` (${linkRecovery.existingLinkedPhone})`
                              : ''}.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setLinkRecovery(null);
                              setOtpVerifiedUnregistered(null);
                              setActiveModal(null);
                              showToast(`Welcome back, ${linkRecovery.profileArtistName}!`);
                            }}
                            className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                          >
                            <span>Continue to My Account</span>
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={handleSendRecoveryLinkOtp}
                            className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            <KeyRound className="h-4 w-4" />
                            <span>
                              {isLoading
                                ? 'Sending Verification SMS...'
                                : `Yes, Send SMS OTP to Link ${linkRecovery.phoneE164}`}
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={isLoading}
                            onClick={() => handleProceedToGoogleAccountCheck(false)}
                            className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
                          >
                            Not my account — Switch Google Account
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {linkRecovery.stage === 'verify-link-otp' && (
                    <form onSubmit={handleConfirmRecoveryLinkOtp} className="space-y-3">
                      <div>
                        <p className="text-xs font-bold text-[#0B1E38]">
                          Verify SMS OTP to Link {linkRecovery.maskedPhone}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          Linking to <strong>{linkRecovery.profileArtistName}</strong> ({linkRecovery.googleEmail}). Your UID, posts, artworks, and circles stay unchanged.
                        </p>
                      </div>

                      <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        autoFocus
                        value={recoveryOtpCode}
                        onChange={(e) => {
                          setRecoveryOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                          setErrorMsg(null);
                        }}
                        placeholder="••••••"
                        required
                        className="w-full rounded-xl border border-cyan-300 bg-white text-slate-900 placeholder-slate-400 px-3.5 py-2.5 text-center text-lg font-mono tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15 focus:border-[#0E7490]"
                      />

                      {recoveryCredentialInUse && (
                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 leading-snug">
                          <strong>Number still attached to another Firebase record:</strong> If an empty phone-only user still holds this number, retry recovery from SMS OTP Sign In and choose <em>Release Empty Phone Session</em>, or remove the empty phone-only user in Firebase Console → Authentication → Users.
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isLoading || recoveryOtpCode.replace(/\D/g, '').length !== 6}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50 px-4 py-2.5 text-xs font-bold cursor-pointer"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>{isLoading ? 'Linking Account...' : 'Verify OTP & Link to Google Account'}</span>
                      </button>

                      <div className="flex items-center justify-between text-xs pt-0.5">
                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={() => {
                            setLinkRecovery(null);
                            setRecoveryOtpCode('');
                            setErrorMsg(null);
                            setActiveModal(null);
                            showToast(`Signed in as ${linkRecovery.profileArtistName}. You can link your mobile anytime in Profile Edit.`);
                          }}
                          className="font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          Skip for now
                        </button>
                        <button
                          type="button"
                          disabled={isLoading || otpResendCooldown > 0}
                          onClick={handleSendRecoveryLinkOtp}
                          className="inline-flex items-center gap-1 font-bold text-[#0B556A] hover:underline disabled:opacity-50 cursor-pointer"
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
                </div>
              ) : otpVerifiedUnregistered ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-emerald-950">
                        Mobile Verified ({otpVerifiedUnregistered.phoneE164})
                      </p>
                      <p className="text-xs text-emerald-800 mt-1">
                        No ArtistOcean account is linked to this mobile number yet. If you previously signed up with Google, link this number to your existing Google account instead of creating a duplicate profile.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleStartGoogleLinkRecovery}
                      className="ao-btn-navy w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      <Link2 className="h-4 w-4" />
                      <span>
                        {isLoading ? 'Checking Account...' : 'Sign in with Google & Link This Number'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleContinueToVerifiedSignup}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 px-4 py-2.5 text-xs font-bold cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Continue to Sign Up with Verified Mobile</span>
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setOtpVerifiedUnregistered(null);
                        setLinkRecovery(null);
                        setOtpStep('request');
                      }}
                      className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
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
