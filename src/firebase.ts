import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithCredential,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
  type ConfirmationResult,
  type User as FirebaseUser,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

function createFirebaseAuth(firebaseApp: FirebaseApp): Auth {
  if (Capacitor.isNativePlatform()) {
    try {
      return initializeAuth(firebaseApp, {
        persistence: indexedDBLocalPersistence,
      });
    } catch {
      return getAuth(firebaseApp);
    }
  }
  return getAuth(firebaseApp);
}

export const auth = createFirebaseAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Returns true if the Firebase user is verified via either Google/verified email
 * or Firebase Native Phone Number Authentication.
 */
export function isVerifiedFirebaseUser(
  user: FirebaseUser | null | undefined
): user is FirebaseUser {
  return Boolean(
    user &&
      (user.emailVerified ||
        (typeof user.phoneNumber === 'string' && user.phoneNumber.trim().length >= 8))
  );
}

/**
 * Normalizes a phone number + country code into strict E.164 format (+[country][number]).
 * Returns empty string if invalid.
 */
export function normalizePhoneToE164(rawPhone: string, countryCode = '+91'): string {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('+')) {
    const cleaned = `+${trimmed.slice(1).replace(/\D/g, '')}`;
    return /^\+[1-9]\d{7,14}$/.test(cleaned) ? cleaned : '';
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) return '';

  const ccDigits = (countryCode || '+91').replace(/\D/g, '') || '91';

  // India default validation: standard 10-digit mobile numbers
  if (ccDigits === '91') {
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      return `+${digitsOnly}`;
    }
    const stripped = digitsOnly.replace(/^0+/, '');
    if (stripped.length === 10) {
      return `+91${stripped}`;
    }
    return '';
  }

  if (digitsOnly.length > 10 && digitsOnly.startsWith(ccDigits)) {
    const candidate = `+${digitsOnly}`;
    return /^\+[1-9]\d{7,14}$/.test(candidate) ? candidate : '';
  }

  if (digitsOnly.length >= 7 && digitsOnly.length <= 12) {
    const stripped = digitsOnly.replace(/^0+/, '');
    const candidate = `+${ccDigits}${stripped}`;
    return /^\+[1-9]\d{7,14}$/.test(candidate) ? candidate : '';
  }

  return '';
}

export function maskPhoneE164(phoneE164: string): string {
  if (!phoneE164 || phoneE164.length < 6) return '***';
  const prefix = phoneE164.slice(0, Math.min(4, phoneE164.length - 4));
  const suffix = phoneE164.slice(-4);
  return `${prefix} •••• ${suffix}`;
}

function extractFirebaseAuthErrorCode(err: unknown): string {
  const directCode =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '').trim()
      : '';
  if (directCode) return directCode;

  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message || '')
      : '';

  const authCodeMatch = message.match(/\bauth\/[a-z0-9-]+\b/i);
  if (authCodeMatch) return authCodeMatch[0].toLowerCase();

  const upperCodeMatch = message.match(
    /\b(OPERATION_NOT_ALLOWED|BILLING_NOT_ENABLED|QUOTA_EXCEEDED|APP_NOT_AUTHORIZED|MISSING_CLIENT_IDENTIFIER|SIGN_IN_CANCELED)\b/
  );
  return upperCodeMatch ? upperCodeMatch[1] : '';
}

function sanitizeErrorMessage(message: string): string {
  // Never expose API keys or bearer/JWT-like tokens in user-facing diagnostics
  return message
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[redacted]')
    .replace(/eyJ[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}\.[0-9A-Za-z_-]{10,}/g, '[redacted]')
    .trim();
}

export function formatFirebasePhoneAuthError(err: unknown): string {
  const rawCode = extractFirebaseAuthErrorCode(err);
  const normalizedCode = rawCode.toLowerCase();
  const codeSuffix = rawCode ? ` (${rawCode})` : '';

  switch (normalizedCode) {
    case 'auth/invalid-phone-number':
    case 'auth/missing-phone-number':
      return `Please enter a valid mobile number with the correct country code.${codeSuffix}`;
    case 'auth/invalid-verification-code':
    case 'auth/missing-verification-code':
      return `Invalid 6-digit OTP code. Please check the SMS and try again.${codeSuffix}`;
    case 'auth/code-expired':
    case 'auth/session-expired':
      return `This OTP has expired. Please request a new SMS code.${codeSuffix}`;
    case 'auth/too-many-requests':
      return `Too many OTP requests from this device or number. Please wait a few minutes and try again.${codeSuffix}`;
    case 'auth/quota-exceeded':
    case 'quota_exceeded':
      return `SMS OTP quota has been exceeded for this Firebase project. Please try again later or check Firebase Authentication quotas.${codeSuffix}`;
    case 'auth/operation-not-allowed':
    case 'operation_not_allowed':
      return `Phone authentication is disabled or restricted for this region in Firebase Console. Verify Authentication -> Sign-in method -> Phone and SMS region policy.${codeSuffix}`;
    case 'auth/billing-not-enabled':
    case 'billing_not_enabled':
      return `SMS OTP could not be sent because Firebase Cloud Billing (Blaze plan) is not enabled for this project. Enable billing in Firebase Console or use configured test phone numbers.${codeSuffix}`;
    case 'auth/app-not-authorized':
    case 'app_not_authorized':
      return `This Android app is not authorized for Firebase Phone Authentication. Verify the package name, SHA-1/SHA-256 fingerprints, and google-services.json in Firebase Console.${codeSuffix}`;
    case 'auth/missing-client-identifier':
    case 'missing_client_identifier':
      return `Firebase could not verify the app identity (missing Play Integrity / reCAPTCHA client identifier). Verify SHA-1/SHA-256 fingerprints and Play Integrity setup in Firebase Console.${codeSuffix}`;
    case 'auth/invalid-app-credential':
      return `App verification credential is invalid for Firebase Phone Authentication. Verify SHA-1/SHA-256 fingerprints and Play Integrity / reCAPTCHA configuration.${codeSuffix}`;
    case 'auth/unauthorized-domain':
      return `This domain is not authorized for Firebase Phone Auth. Add this domain under Firebase Console -> Authentication -> Settings -> Authorized domains.${codeSuffix}`;
    case 'auth/captcha-check-failed':
      return `reCAPTCHA or Play Integrity verification failed. Please retry requesting the OTP.${codeSuffix}`;
    case 'auth/network-request-failed':
      return `Network error while reaching Firebase Authentication. Please check your connection and try again.${codeSuffix}`;
    case 'sign_in_canceled':
    case 'auth/user-cancelled':
      return `Phone verification was cancelled. Please try again.${codeSuffix}`;
    case 'auth/instant-verification-unsupported':
      return `Android instant phone verification completed without an SMS code and could not be bridged to the web session. Please tap Send OTP again to receive a 6-digit SMS code.${codeSuffix}`;
    default: {
      const rawMessage =
        err instanceof Error && err.message
          ? sanitizeErrorMessage(err.message)
          : typeof err === 'object' && err !== null && 'message' in err
          ? sanitizeErrorMessage(String((err as { message?: unknown }).message || ''))
          : '';
      if (rawMessage) {
        if (rawCode && !rawMessage.toLowerCase().includes(normalizedCode)) {
          return `${rawMessage} (${rawCode})`;
        }
        return rawMessage;
      }
      return `Unable to complete SMS OTP verification. Please try again.${codeSuffix}`;
    }
  }
}

interface ManagedRecaptchaEntry {
  verifier: RecaptchaVerifier;
  hostElement: HTMLElement;
  mountElement: HTMLElement;
  rendered: boolean;
}

const recaptchaSingletonMap = new Map<string, ManagedRecaptchaEntry>();
const recaptchaInitPromises = new Map<string, Promise<ManagedRecaptchaEntry>>();
const otpInFlightMap = new Map<string, boolean>();

function destroyManagedRecaptchaEntry(containerId: string, entry?: ManagedRecaptchaEntry): void {
  const target = entry || recaptchaSingletonMap.get(containerId);
  if (target) {
    try {
      target.verifier.clear();
    } catch {
      // ignore cleanup error if widget or DOM node was already removed
    }
    try {
      if (target.mountElement.parentNode) {
        target.mountElement.parentNode.removeChild(target.mountElement);
      }
    } catch {
      // ignore DOM detachment error
    }
    recaptchaSingletonMap.delete(containerId);
  }
  recaptchaInitPromises.delete(containerId);

  if (typeof document !== 'undefined') {
    const hostEl = document.getElementById(containerId);
    if (hostEl) {
      hostEl.innerHTML = '';
    }
  }
}

export function clearFirebaseRecaptcha(containerId?: string): void {
  if (containerId) {
    destroyManagedRecaptchaEntry(containerId);
    return;
  }

  const ids = new Set<string>([
    ...recaptchaSingletonMap.keys(),
    ...recaptchaInitPromises.keys(),
  ]);
  for (const id of ids) {
    destroyManagedRecaptchaEntry(id);
  }
}

/**
 * Returns the persistent singleton RecaptchaVerifier for a given DOM host container.
 * Uses a dedicated child mount element so resetting on failure never collides with
 * Google reCAPTCHA's internal rendered-element tracking.
 */
async function getOrCreateFirebaseRecaptcha(containerId: string): Promise<ManagedRecaptchaEntry> {
  if (typeof document === 'undefined') {
    throw new Error('Unable to initialize reCAPTCHA verification container. Please try again.');
  }

  const hostEl = document.getElementById(containerId);
  if (!hostEl || !hostEl.isConnected) {
    throw new Error('Unable to initialize reCAPTCHA verification container. Please try again.');
  }

  const existing = recaptchaSingletonMap.get(containerId);
  if (
    existing &&
    existing.rendered &&
    existing.hostElement === hostEl &&
    existing.mountElement.isConnected
  ) {
    return existing;
  }

  const pending = recaptchaInitPromises.get(containerId);
  if (pending) {
    return pending;
  }

  // Safely clear any stale or detached verifier before creating a new one
  destroyManagedRecaptchaEntry(containerId, existing);

  const initPromise = (async (): Promise<ManagedRecaptchaEntry> => {
    const mountEl = document.createElement('div');
    mountEl.setAttribute('data-ao-recaptcha-mount', 'true');
    hostEl.appendChild(mountEl);

    const verifier = new RecaptchaVerifier(auth, mountEl, {
      size: 'invisible',
      'expired-callback': () => {
        clearFirebaseRecaptcha(containerId);
      },
      'error-callback': () => {
        clearFirebaseRecaptcha(containerId);
      },
    });

    const entry: ManagedRecaptchaEntry = {
      verifier,
      hostElement: hostEl,
      mountElement: mountEl,
      rendered: false,
    };
    recaptchaSingletonMap.set(containerId, entry);

    try {
      await verifier.render();
      entry.rendered = true;
      return entry;
    } catch (err) {
      destroyManagedRecaptchaEntry(containerId, entry);
      throw err;
    } finally {
      recaptchaInitPromises.delete(containerId);
    }
  })();

  recaptchaInitPromises.set(containerId, initPromise);
  return initPromise;
}

function isNativePhoneProviderUnavailableError(err: unknown): boolean {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message?: unknown }).message || '')
      : String(err || '');
  const combined = `${code} ${message}`.toLowerCase();
  return (
    combined.includes('phone_provider_not_enabled') ||
    combined.includes('phone provider is not enabled') ||
    combined.includes('phone provider not enabled') ||
    combined.includes('unimplemented') ||
    combined.includes('not implemented') ||
    combined.includes('plugin is not implemented')
  );
}

/**
 * Uses the native Capacitor Firebase Authentication plugin for SMS OTP on Android/iOS,
 * bridging the verified phone credential into the Firebase JS Auth instance via signInWithCredential().
 * Returns null if the native phone provider is not enabled in the Capacitor wrapper so callers can
 * safely fall back to the singleton web RecaptchaVerifier flow.
 */
async function sendNativeCapacitorPhoneOtp(
  phoneE164: string
): Promise<ConfirmationResult | null> {
  const listeners: PluginListenerHandle[] = [];
  let timeoutId: number | null = null;
  let settled = false;

  const cleanup = async () => {
    if (timeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
    const handles = listeners.splice(0, listeners.length);
    await Promise.allSettled(handles.map((handle) => handle.remove()));
  };

  try {
    return await new Promise<ConfirmationResult | null>((resolve, reject) => {
      let capturedVerificationId: string | null = null;
      // Guard against stale retained events emitted by Capacitor's notifyListeners(..., true)
      // from a prior attempt before signInWithPhoneNumber() is dispatched for this attempt.
      let requestDispatched = false;

      const finishResolve = (value: ConfirmationResult | null) => {
        if (settled) return;
        settled = true;
        void cleanup().finally(() => resolve(value));
      };

      const finishReject = (error: unknown) => {
        if (settled) return;
        settled = true;
        void cleanup().finally(() => reject(error));
      };

      if (typeof window !== 'undefined') {
        timeoutId = window.setTimeout(() => {
          finishReject(
            new Error('SMS verification timed out. Please check your connection and try again.')
          );
        }, 60_000);
      }

      const startNativeFlow = async () => {
        try {
          listeners.push(
            await FirebaseAuthentication.addListener('phoneCodeSent', (event) => {
              if (!requestDispatched) return;
              const verificationId = event?.verificationId;
              if (!verificationId) {
                finishReject(new Error('Unable to start SMS verification. Please try again.'));
                return;
              }
              capturedVerificationId = verificationId;
              const nativeConfirmation: ConfirmationResult = {
                verificationId,
                confirm: async (rawCode: string) => {
                  const cleaned = (rawCode || '').replace(/\D/g, '');
                  const credential = PhoneAuthProvider.credential(verificationId, cleaned);
                  return await signInWithCredential(auth, credential);
                },
              };
              finishResolve(nativeConfirmation);
            })
          );

          listeners.push(
            await FirebaseAuthentication.addListener('phoneVerificationFailed', (event) => {
              if (!requestDispatched) return;
              const err = new Error(
                event?.message || 'Unable to send SMS verification code. Please try again.'
              ) as Error & { code?: string };
              if (event?.code) {
                err.code = event.code;
              }
              finishReject(err);
            })
          );

          listeners.push(
            await FirebaseAuthentication.addListener('phoneVerificationCompleted', (event) => {
              if (!requestDispatched) return;
              const autoCode = event?.verificationCode?.replace(/\D/g, '') || '';
              const verificationId = capturedVerificationId;
              if (verificationId && autoCode.length === 6) {
                const autoConfirmation: ConfirmationResult = {
                  verificationId,
                  confirm: async (rawCode: string) => {
                    const cleaned = (rawCode || '').replace(/\D/g, '') || autoCode;
                    const credential = PhoneAuthProvider.credential(verificationId, cleaned);
                    return await signInWithCredential(auth, credential);
                  },
                };
                finishResolve(autoConfirmation);
                return;
              }

              // Instant verification on Android does not provide a verificationId/SMS code
              // when skipNativeAuth is true, so fail cleanly instead of hanging until timeout.
              const instantErr = new Error(
                'Android instant phone verification completed without an SMS code.'
              ) as Error & { code?: string };
              instantErr.code = 'auth/instant-verification-unsupported';
              finishReject(instantErr);
            })
          );

          // Drain any buffered retained events from a previous attempt before dispatching the new request.
          await new Promise<void>((r) => {
            if (typeof window !== 'undefined') {
              window.setTimeout(r, 0);
            } else {
              r();
            }
          });

          if (settled) return;
          requestDispatched = true;

          // timeout: 0 disables SMS auto-retrieval on Android so phoneCodeSent fires consistently,
          // and skipNativeAuth: true ensures Firebase JS SDK signInWithCredential() consumes the OTP cleanly.
          await FirebaseAuthentication.signInWithPhoneNumber({
            phoneNumber: phoneE164,
            skipNativeAuth: true,
            timeout: 0,
          });
        } catch (err) {
          if (isNativePhoneProviderUnavailableError(err)) {
            finishResolve(null);
            return;
          }
          finishReject(err);
        }
      };

      void startNativeFlow();
    });
  } finally {
    await cleanup();
  }
}

async function sendWebPhoneOtpWithSingletonRecaptcha(
  phoneE164: string,
  containerId: string,
  allowRetry = true
): Promise<ConfirmationResult> {
  try {
    const entry = await getOrCreateFirebaseRecaptcha(containerId);
    return await signInWithPhoneNumber(auth, phoneE164, entry.verifier);
  } catch (err) {
    // Always safely clear/reset verifier on failure so the next attempt uses a fresh child element
    clearFirebaseRecaptcha(containerId);
    const errMessage = err instanceof Error ? err.message : String(err);
    if (allowRetry && errMessage.toLowerCase().includes('already been rendered')) {
      return sendWebPhoneOtpWithSingletonRecaptcha(phoneE164, containerId, false);
    }
    throw err;
  }
}

/**
 * Sends a Firebase SMS OTP:
 * - On Capacitor Android/iOS: uses @capacitor-firebase/authentication native phone auth
 *   (bridged into the Firebase JS SDK via PhoneAuthProvider.credential + signInWithCredential),
 *   falling back to the hardened singleton RecaptchaVerifier if the native phone provider is not enabled yet.
 * - On web browsers: uses a single persistent RecaptchaVerifier per container + signInWithPhoneNumber().
 */
export async function sendFirebasePhoneOtp(
  rawPhone: string,
  countryCode: string,
  containerId: string
): Promise<{
  confirmationResult: ConfirmationResult;
  phoneE164: string;
  phoneMasked: string;
}> {
  const phoneE164 = normalizePhoneToE164(rawPhone, countryCode);
  if (!phoneE164) {
    throw new Error(
      countryCode === '+91'
        ? 'Please enter a valid 10-digit Indian mobile number.'
        : 'Please enter a valid mobile number with country code.'
    );
  }

  if (otpInFlightMap.get(containerId)) {
    throw new Error('An OTP request is already in progress. Please wait a moment.');
  }

  otpInFlightMap.set(containerId, true);
  try {
    let confirmationResult: ConfirmationResult | null = null;

    if (Capacitor.isNativePlatform()) {
      confirmationResult = await sendNativeCapacitorPhoneOtp(phoneE164);
    }

    if (!confirmationResult) {
      confirmationResult = await sendWebPhoneOtpWithSingletonRecaptcha(phoneE164, containerId);
    }

    return {
      confirmationResult,
      phoneE164,
      phoneMasked: maskPhoneE164(phoneE164),
    };
  } catch (err) {
    clearFirebaseRecaptcha(containerId);
    throw new Error(formatFirebasePhoneAuthError(err));
  } finally {
    otpInFlightMap.delete(containerId);
  }
}

/**
 * Verifies a 6-digit SMS OTP code using ConfirmationResult.confirm() and returns the authenticated FirebaseUser.
 */
export async function confirmFirebasePhoneOtp(
  confirmationResult: ConfirmationResult,
  rawCode: string
): Promise<FirebaseUser> {
  const code = (rawCode || '').replace(/\D/g, '');
  if (code.length !== 6) {
    throw new Error('Please enter the 6-digit verification code sent via SMS.');
  }
  try {
    const credential = await confirmationResult.confirm(code);
    return credential.user;
  } catch (err) {
    throw new Error(formatFirebasePhoneAuthError(err));
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    phoneNumber?: string | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
      phoneNumber?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      phoneNumber: auth.currentUser?.phoneNumber,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
          phoneNumber: provider.phoneNumber,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function signInWithGoogleCloud(): Promise<FirebaseUser> {
  if (Capacitor.isNativePlatform()) {
    const nativeResult = await FirebaseAuthentication.signInWithGoogle();
    const idToken = nativeResult.credential?.idToken;
    if (!idToken) {
      throw new Error('Google sign-in did not return an ID token. Please try again.');
    }
    const credential = GoogleAuthProvider.credential(idToken);
    const userCredential = await signInWithCredential(auth, credential);
    return userCredential.user;
  }

  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromGoogleCloud(): Promise<void> {
  clearFirebaseRecaptcha();

  let jsSignOutError: unknown = null;
  try {
    await firebaseSignOut(auth);
  } catch (err) {
    jsSignOutError = err;
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await FirebaseAuthentication.signOut();
    } catch {
      // Ignore native sign-out error if native auth session was skipped or already cleared
    }
  }

  if (jsSignOutError) {
    throw jsSignOutError;
  }
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}
