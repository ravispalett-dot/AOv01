import { CreatorProfile } from '../types';

export const PRIME_VALIDITY_YEARS = 1;
export const MAX_PRIME_RENEWAL_YEARS = 10;
export const PRIME_RENEWAL_WARNING_DAYS = 15;

export function sanitizeRenewalYears(years?: number): number {
  if (typeof years !== 'number' || !Number.isFinite(years)) {
    return PRIME_VALIDITY_YEARS;
  }
  const rounded = Math.floor(years);
  if (rounded < 1) return 1;
  if (rounded > MAX_PRIME_RENEWAL_YEARS) return MAX_PRIME_RENEWAL_YEARS;
  return rounded;
}

export interface PrimeSubscriptionStatus {
  isEffectivePrime: boolean;
  isExpiredPrime: boolean;
  validThroughIso: string | null;
  formattedValidThrough: string | null;
  expiredOnIso: string | null;
  formattedExpiredOn: string | null;
  daysRemaining: number | null;
  isExpiringSoon: boolean;
  canRenew: boolean;
  nextRenewalValidThroughIso: string;
  nextRenewalValidThroughFormatted: string;
}

export function getTodayStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function parseLocalYmd(raw?: string | null): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (ymdMatch) {
    const parsed = new Date(Number(ymdMatch[1]), Number(ymdMatch[2]) - 1, Number(ymdMatch[3]));
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function formatYmd(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatPrimeDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function addYearsLocal(base: Date, years: number = PRIME_VALIDITY_YEARS): Date {
  return new Date(base.getFullYear() + years, base.getMonth(), base.getDate());
}

/**
 * Computes the next Prime Valid Through ISO date (YYYY-MM-DD) for a 1-year or multi-year upgrade/renewal.
 * - If currently active Prime with a future valid-through date, extends by `durationYears` from that date.
 * - If Basic or expired Prime, grants `durationYears` from today.
 */
export function computeNextPrimeExpiryIso(
  existingExpiresAt?: string,
  isCurrentlyActivePrime?: boolean,
  durationYears: number = PRIME_VALIDITY_YEARS
): string {
  const safeYears = sanitizeRenewalYears(durationYears);
  const todayStart = getTodayStart();
  let baseDate = todayStart;

  if (isCurrentlyActivePrime && existingExpiresAt) {
    const existing = parseLocalYmd(existingExpiresAt);
    if (existing && existing.getTime() >= todayStart.getTime()) {
      baseDate = existing;
    }
  }

  return formatYmd(addYearsLocal(baseDate, safeYears));
}

export function formatNextPrimeExpiryForYears(
  existingExpiresAt?: string,
  isCurrentlyActivePrime?: boolean,
  durationYears: number = PRIME_VALIDITY_YEARS
): string {
  const iso = computeNextPrimeExpiryIso(existingExpiresAt, isCurrentlyActivePrime, durationYears);
  const parsed = parseLocalYmd(iso);
  return parsed ? formatPrimeDisplayDate(parsed) : iso;
}

/**
 * Derives an annual valid-through date for legacy Prime profiles that lacked an explicit primeExpiresAt.
 */
function deriveLegacyPrimeExpiryDate(joinedAt?: string): Date {
  const todayStart = getTodayStart();
  const baseDate = parseLocalYmd(joinedAt) || todayStart;
  let expiry = addYearsLocal(baseDate, PRIME_VALIDITY_YEARS);
  while (expiry.getTime() < todayStart.getTime()) {
    expiry = addYearsLocal(expiry, PRIME_VALIDITY_YEARS);
  }
  return expiry;
}

/**
 * Enforces the 1-year Prime expiry rule on a CreatorProfile.
 * If a Prime profile's Valid Through date has passed (before today), automatically downgrades
 * the profile back to `tier: 'basic'`, records `primeExpiredAt`, and clears `primeExpiresAt`
 * so the Basic Seal swaps in immediately everywhere in the app.
 */
export function normalizeCreatorPrimeExpiry(creator: CreatorProfile): {
  creator: CreatorProfile;
  didExpire: boolean;
  didStampExpiry: boolean;
  expiredOnIso?: string;
} {
  if (creator.tier !== 'prime') {
    return { creator, didExpire: false, didStampExpiry: false };
  }

  const todayStart = getTodayStart();
  const explicitExpiry = parseLocalYmd(creator.primeExpiresAt);

  if (explicitExpiry) {
    if (explicitExpiry.getTime() < todayStart.getTime()) {
      const expiredOnIso = formatYmd(explicitExpiry);
      return {
        creator: {
          ...creator,
          tier: 'basic',
          primeExpiredAt: expiredOnIso,
          primeExpiresAt: undefined,
        },
        didExpire: true,
        didStampExpiry: false,
        expiredOnIso,
      };
    }
    return { creator, didExpire: false, didStampExpiry: false };
  }

  // Legacy Prime record without explicit primeExpiresAt — stamp its 1-year cycle date
  const derivedExpiry = deriveLegacyPrimeExpiryDate(creator.joinedAt);
  return {
    creator: {
      ...creator,
      primeExpiresAt: formatYmd(derivedExpiry),
    },
    didExpire: false,
    didStampExpiry: true,
  };
}

/**
 * Evaluates live Prime status, expiry date, days left to renew (< 15 days warning),
 * and expired/reverted-to-Basic state for any CreatorProfile.
 */
export function getPrimeSubscriptionStatus(
  creator?: Pick<CreatorProfile, 'tier' | 'primeExpiresAt' | 'primeExpiredAt' | 'joinedAt'> | null
): PrimeSubscriptionStatus {
  const todayStart = getTodayStart();
  const defaultNextIso = computeNextPrimeExpiryIso(undefined, false);
  const defaultNextFormatted = formatPrimeDisplayDate(parseLocalYmd(defaultNextIso) || addYearsLocal(todayStart, 1));

  if (!creator) {
    return {
      isEffectivePrime: false,
      isExpiredPrime: false,
      validThroughIso: null,
      formattedValidThrough: null,
      expiredOnIso: null,
      formattedExpiredOn: null,
      daysRemaining: null,
      isExpiringSoon: false,
      canRenew: false,
      nextRenewalValidThroughIso: defaultNextIso,
      nextRenewalValidThroughFormatted: defaultNextFormatted,
    };
  }

  const msPerDay = 1000 * 60 * 60 * 24;

  if (creator.tier === 'prime') {
    const expiryDate =
      parseLocalYmd(creator.primeExpiresAt) || deriveLegacyPrimeExpiryDate(creator.joinedAt);
    const expiryIso = formatYmd(expiryDate);
    const daysRemaining = Math.ceil((expiryDate.getTime() - todayStart.getTime()) / msPerDay);

    // Past Valid Through date -> treated as expired & reverted to Basic immediately
    if (daysRemaining < 0) {
      return {
        isEffectivePrime: false,
        isExpiredPrime: true,
        validThroughIso: null,
        formattedValidThrough: null,
        expiredOnIso: expiryIso,
        formattedExpiredOn: formatPrimeDisplayDate(expiryDate),
        daysRemaining,
        isExpiringSoon: false,
        canRenew: true,
        nextRenewalValidThroughIso: defaultNextIso,
        nextRenewalValidThroughFormatted: defaultNextFormatted,
      };
    }

    const nextRenewalIso = computeNextPrimeExpiryIso(expiryIso, true);
    const nextRenewalDate = parseLocalYmd(nextRenewalIso) || addYearsLocal(expiryDate, 1);

    return {
      isEffectivePrime: true,
      isExpiredPrime: false,
      validThroughIso: expiryIso,
      formattedValidThrough: formatPrimeDisplayDate(expiryDate),
      expiredOnIso: null,
      formattedExpiredOn: null,
      daysRemaining,
      isExpiringSoon: daysRemaining < PRIME_RENEWAL_WARNING_DAYS,
      canRenew: daysRemaining < PRIME_RENEWAL_WARNING_DAYS,
      nextRenewalValidThroughIso: nextRenewalIso,
      nextRenewalValidThroughFormatted: formatPrimeDisplayDate(nextRenewalDate),
    };
  }

  // Basic tier — check if downgraded due to Prime expiry
  const expiredDate = parseLocalYmd(creator.primeExpiredAt);
  if (expiredDate) {
    return {
      isEffectivePrime: false,
      isExpiredPrime: true,
      validThroughIso: null,
      formattedValidThrough: null,
      expiredOnIso: formatYmd(expiredDate),
      formattedExpiredOn: formatPrimeDisplayDate(expiredDate),
      daysRemaining: -1,
      isExpiringSoon: false,
      canRenew: true,
      nextRenewalValidThroughIso: defaultNextIso,
      nextRenewalValidThroughFormatted: defaultNextFormatted,
    };
  }

  return {
    isEffectivePrime: false,
    isExpiredPrime: false,
    validThroughIso: null,
    formattedValidThrough: null,
    expiredOnIso: null,
    formattedExpiredOn: null,
    daysRemaining: null,
    isExpiringSoon: false,
    canRenew: false,
    nextRenewalValidThroughIso: defaultNextIso,
    nextRenewalValidThroughFormatted: defaultNextFormatted,
  };
}
