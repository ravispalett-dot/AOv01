import type { CreatorProfile } from '../types';
import { isMusicBandProfile } from '../utils/bandEligibility';

/**
 * Remembers, per browser, which profile saves have not reached Firestore yet and which profiles
 * are known to have been there. The second list is what stops a profile that was deleted on
 * another device (or by an admin) from being uploaded again out of this browser's local copy.
 */

const PENDING_KEY = 'artistocean_pending_profile_saves';
const SAVED_KEY = 'artistocean_cloud_saved_profiles';
const DISMISSED_KEY = 'artistocean_dismissed_profile_uploads';
const SET_ASIDE_KEY = 'artistocean_set_aside_profiles';

/** A failed edit older than this is dropped, so it cannot overwrite newer edits from another device. */
const MAX_PENDING_EDIT_AGE_MS = 24 * 60 * 60 * 1000;

export interface PendingProfileSave {
  uid: string;
  profile: CreatorProfile;
  requestedAt: number;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Returns false if storage is full or blocked. A save still runs then, it just cannot be resumed after a reload. */
function writeJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function readPendingSaves(): Record<string, PendingProfileSave> {
  return readJson<Record<string, PendingProfileSave>>(PENDING_KEY, {});
}

export function recordPendingSave(uid: string, profile: CreatorProfile): number {
  const pending = readPendingSaves();
  const requestedAt = Math.max(Date.now(), (pending[profile.id]?.requestedAt || 0) + 1);
  pending[profile.id] = { uid, profile, requestedAt };
  writeJson(PENDING_KEY, pending);
  return requestedAt;
}

/** Clears a pending save. With `requestedAt`, only if no newer save of the same profile was requested. */
export function clearPendingSave(profileId: string, requestedAt?: number): void {
  const pending = readPendingSaves();
  const entry = pending[profileId];
  if (!entry || (requestedAt !== undefined && entry.requestedAt !== requestedAt)) return;
  delete pending[profileId];
  writeJson(PENDING_KEY, pending);
}

export function readSavedProfileIds(): Set<string> {
  return new Set(readJson<string[]>(SAVED_KEY, []));
}

export function rememberSavedProfiles(profileIds: string[]): void {
  const saved = readSavedProfileIds();
  const before = saved.size;
  profileIds.forEach((id) => saved.add(id));
  if (saved.size !== before) writeJson(SAVED_KEY, Array.from(saved));
}

export function readDismissedProfileIds(): Set<string> {
  return new Set(readJson<string[]>(DISMISSED_KEY, []));
}

export function dismissProfileUpload(profileId: string): void {
  writeJson(DISMISSED_KEY, Array.from(readDismissedProfileIds().add(profileId)));
}

/**
 * Profiles that were created in this browser but are not in Firestore. The live Firestore list
 * replaces the profiles on screen, so these are kept here until their owner signs in.
 */
export function readSetAsideProfiles(): CreatorProfile[] {
  return Object.values(readJson<Record<string, CreatorProfile>>(SET_ASIDE_KEY, {}));
}

/** Returns false if the profiles could not be stored, in which case the caller must keep them. */
export function setAsideProfiles(profiles: CreatorProfile[]): boolean {
  if (profiles.length === 0) return true;
  const stored = readJson<Record<string, CreatorProfile>>(SET_ASIDE_KEY, {});
  profiles.forEach((p) => {
    stored[p.id] = p;
  });
  return writeJson(SET_ASIDE_KEY, stored);
}

export function removeSetAsideProfiles(profileIds: Iterable<string>): void {
  const stored = readJson<Record<string, CreatorProfile>>(SET_ASIDE_KEY, {});
  const before = Object.keys(stored).length;
  for (const id of profileIds) delete stored[id];
  if (Object.keys(stored).length !== before) writeJson(SET_ASIDE_KEY, stored);
}

/**
 * Contact details are never part of a public profile, neither from Firestore nor from the server.
 * A profile that has them was therefore created, or signed in to, in this browser.
 */
export function hasContactDetails(profile: CreatorProfile): boolean {
  return Boolean(profile.email || profile.mobileNumber);
}

export interface UnsavedProfileInput {
  uid: string;
  /** Only pass an email that Firebase has verified */
  verifiedEmail?: string;
  /** E.164, from the Firebase account */
  verifiedPhone?: string;
  localProfiles: CreatorProfile[];
  cloudProfiles: CreatorProfile[];
  /** profileId stored in privateProfiles/{uid}; it is only written after a successful public save */
  privateProfileId?: string;
  pending: Record<string, PendingProfileSave>;
  savedIds: Set<string>;
  excludedIds: Set<string>;
  toE164: (rawPhone: string) => string;
  now: number;
}

export interface UnsavedProfiles {
  /** Certain to be this user's and never saved: upload without asking */
  upload: CreatorProfile[];
  /** May have been deleted elsewhere: upload only if the user confirms */
  confirm: CreatorProfile[];
}

/**
 * Finds this user's profiles that exist in the browser but not in Firestore.
 * A user keeps a single personal profile, so none is offered if Firestore already has one.
 */
export function findUnsavedProfiles(input: UnsavedProfileInput): UnsavedProfiles {
  const { uid, pending, savedIds, excludedIds } = input;
  const cloudIds = new Set(input.cloudProfiles.map((p) => p.id));
  const hasPersonalInCloud = input.cloudProfiles.some((p) => !isMusicBandProfile(p));
  const upload: CreatorProfile[] = [];
  const confirm: CreatorProfile[] = [];

  const ownPending = Object.values(pending).filter((entry) => entry.uid === uid);
  for (const entry of ownPending) {
    if (
      cloudIds.has(entry.profile.id) &&
      !excludedIds.has(entry.profile.id) &&
      input.now - entry.requestedAt <= MAX_PENDING_EDIT_AGE_MS
    ) {
      upload.push(entry.profile);
    }
  }

  const candidates = new Map(input.localProfiles.map((p) => [p.id, p]));
  ownPending.forEach((entry) => candidates.set(entry.profile.id, entry.profile));
  const missing = Array.from(candidates.values()).filter(
    (p) =>
      !cloudIds.has(p.id) &&
      !savedIds.has(p.id) &&
      !excludedIds.has(p.id) &&
      p.id !== input.privateProfileId
  );

  const email = (input.verifiedEmail || '').trim().toLowerCase();
  const phone = input.verifiedPhone || '';
  const matchesVerifiedIdentity = (p: CreatorProfile): boolean =>
    (Boolean(email) && (p.email || '').trim().toLowerCase() === email) ||
    (Boolean(phone) && Boolean(p.mobileNumber) && input.toE164(p.mobileNumber || '') === phone);

  // Profiles copied down from Firestore always carry the Firebase uid. A different userId therefore
  // means the profile was created before accounts were linked to Firestore and was never saved.
  const personal = missing
    .filter((p) => !isMusicBandProfile(p))
    .map((p) => {
      if (pending[p.id]?.uid === uid) return { profile: p, certain: true, rank: 0 };
      if (p.userId === uid) return { profile: p, certain: false, rank: 1 };
      return matchesVerifiedIdentity(p) ? { profile: p, certain: true, rank: 2 } : null;
    })
    .filter((item): item is { profile: CreatorProfile; certain: boolean; rank: number } => item !== null)
    .sort(
      (a, b) =>
        a.rank - b.rank ||
        String(b.profile.joinedAt || '').localeCompare(String(a.profile.joinedAt || ''))
    )[0];

  if (personal && !hasPersonalInCloud) {
    (personal.certain ? upload : confirm).push(personal.profile);
  }

  const legacyOwnerId =
    personal && !hasPersonalInCloud && personal.certain ? personal.profile.userId : '';
  for (const band of missing.filter((p) => isMusicBandProfile(p))) {
    if (pending[band.id]?.uid === uid || (legacyOwnerId && band.userId === legacyOwnerId)) {
      upload.push(band);
    } else if (band.userId === uid || cloudIds.has(band.bandDetails?.registrantId || '')) {
      confirm.push(band);
    }
  }

  return { upload, confirm };
}

/** Profile details that are kept in the browser only, because publicProfiles has no field for them */
const LOCAL_ONLY_FIELDS = [
  'gender',
  'email',
  'mobileNumber',
  'professionalServices',
  'artProfessionalServices',
  'awards',
  'heroBanner',
  'bandDetails',
  'collectiveDetails',
  'schoolDetails',
  'courses',
  'galleryImages',
  'organizationDetails',
  'publicFigureDetails',
] as const satisfies readonly (keyof CreatorProfile)[];

/** Returns the cloud profile with the browser-only details of the local copy filled back in. */
export function keepLocalDetails(
  cloudProfile: CreatorProfile,
  localProfile: CreatorProfile | undefined
): CreatorProfile {
  if (!localProfile) return cloudProfile;
  const kept: Partial<Record<(typeof LOCAL_ONLY_FIELDS)[number], unknown>> = {};
  for (const field of LOCAL_ONLY_FIELDS) {
    if (cloudProfile[field] === undefined && localProfile[field] !== undefined) {
      kept[field] = localProfile[field];
    }
  }
  return { ...cloudProfile, ...(kept as Partial<CreatorProfile>) };
}
