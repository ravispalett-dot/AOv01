import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { getExportContext, isCanvasReadbackWorking } from '../utils/imageUtils';
import type {
  ArtEvent,
  Circle,
  Creation,
  CreativeCategory,
  CreatorProfile,
  Post,
  PostComment,
  SocialLink,
  UserType,
  VerificationApplication,
  VerificationStatus,
} from '../types';

export const BOOTSTRAP_ADMIN_EMAIL = 'ravispalett@gmail.com';

// Validation Synchronicity constants matching firebase-blueprint.json & firestore.rules
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const MAX_ID_LEN = 128;
const MAX_MEDIA_LEN = 148_000;
const VALID_USER_TYPES = new Set<UserType>(['Art Explorer', 'Art Student', 'Professional Artist']);
const VALID_CREATOR_TYPES = new Set(['independent', 'group']);
const VALID_MEDIA_TYPES = new Set(['image', 'audio', 'video', 'text']);
const VALID_PUBLISH_STATUSES = new Set(['published', 'draft', 'archived']);
const VALID_VERIFICATION_STATUSES = new Set<VerificationStatus>(['none', 'pending', 'verified', 'rejected']);

export function toFirestoreSafeId(raw: string, fallbackPrefix = 'ao'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_ID_LEN);
  if (cleaned.length >= 2 && ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function clipStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function normalizeIsoTimestamp(val: unknown): string {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.length >= 4 && trimmed.length <= 40 && trimmed.toLowerCase() !== 'just now') {
      const parsed = Date.parse(trimmed);
      if (!Number.isNaN(parsed)) {
        return trimmed;
      }
    }
  }
  return new Date().toISOString();
}

function isSafeHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith('/');
}

/**
 * Checks if the currently signed-in Firebase user is either the bootstrapped platform admin
 * or listed in the Firestore /admins/{uid} role registry.
 */
export async function checkIsFirebaseAdmin(fbUser: FirebaseUser | null): Promise<boolean> {
  if (!fbUser) return false;
  const email = (fbUser.email || '').trim().toLowerCase();
  if (email === BOOTSTRAP_ADMIN_EMAIL || email === 'ravispalett@gmail.com') {
    return true;
  }
  if (!fbUser.emailVerified) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', fbUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

/**
 * Compresses base64 data:image URLs on an offscreen canvas so uploaded avatars,
 * covers, posts, and artworks stay strictly under Firestore's blueprint maxLength (150,000 chars)
 * and render cleanly across all devices and browsers.
 */
export async function compressMediaForFirestore(
  rawUrl: string | undefined,
  maxDimension = 720,
  quality = 0.72
): Promise<string> {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (isSafeHttpUrl(trimmed)) {
    return trimmed.slice(0, MAX_MEDIA_LEN);
  }
  if (!trimmed.startsWith('data:image/')) {
    return trimmed.length <= MAX_MEDIA_LEN ? trimmed : '';
  }
  // Already comfortably inside Firestore's 150,000-char blueprint cap — preserve verbatim
  if (trimmed.length <= 138_000) {
    return trimmed;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return trimmed.length <= MAX_MEDIA_LEN ? trimmed : '';
  }
  // Never run through canvas when browser privacy shields blank canvas readback
  if (!isCanvasReadbackWorking()) {
    return trimmed.length <= MAX_MEDIA_LEN ? trimmed : '';
  }

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const encode = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
          const natWidth = img.naturalWidth || img.width || 1;
          const natHeight = img.naturalHeight || img.height || 1;
          const scale = Math.min(1, maxDimension / Math.max(natWidth, natHeight));
          const width = Math.max(1, Math.round(natWidth * scale));
          const height = Math.max(1, Math.round(natHeight * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = getExportContext(canvas);
          if (!ctx) {
            resolve(trimmed.length <= MAX_MEDIA_LEN ? trimmed : '');
            return;
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          let out = canvas.toDataURL('image/jpeg', quality);
          if (out.length > MAX_MEDIA_LEN) {
            out = canvas.toDataURL('image/jpeg', 0.5);
          }
          if (out.length > MAX_MEDIA_LEN) {
            const smallCanvas = document.createElement('canvas');
            smallCanvas.width = Math.max(1, Math.round(width * 0.6));
            smallCanvas.height = Math.max(1, Math.round(height * 0.6));
            const sctx = getExportContext(smallCanvas);
            if (sctx) {
              sctx.fillStyle = '#FFFFFF';
              sctx.fillRect(0, 0, smallCanvas.width, smallCanvas.height);
              sctx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height);
              out = smallCanvas.toDataURL('image/jpeg', 0.5);
            }
          }
          resolve(out.length <= MAX_MEDIA_LEN ? out : '');
        } catch {
          resolve(trimmed.length <= MAX_MEDIA_LEN ? trimmed : '');
        }
      };
      void encode();
    };
    img.onerror = () => resolve(trimmed.length <= MAX_MEDIA_LEN ? trimmed : '');
    img.src = trimmed;
  });
}

// =========================================================================
// DOCUMENT MAPPERS (Lossless Firestore -> App Models)
// =========================================================================

function docToCreatorProfile(data: Record<string, any>, docId?: string): CreatorProfile {
  const categories =
    Array.isArray(data.categories) && data.categories.length > 0
      ? (data.categories as CreativeCategory[])
      : [(data.primaryCategory || 'Visual Art') as CreativeCategory];

  return {
    id: String(data.id || docId || ''),
    userId: String(data.ownerUid || data.userId || ''),
    aoId: data.aoId ? String(data.aoId) : undefined,
    username: data.username ? String(data.username) : undefined,
    name: String(data.name || 'ArtistOcean Member'),
    artistName: String(data.artistName || data.name || 'ArtistOcean Member'),
    avatar: String(data.avatar || ''),
    coverPhoto: data.coverPhoto ? String(data.coverPhoto) : undefined,
    bio: String(data.bio || ''),
    experienceYears: Number.isFinite(Number(data.experienceYears)) ? Number(data.experienceYears) : 0,
    primaryCategory: (data.primaryCategory || 'Visual Art') as CreativeCategory,
    categories,
    artStyle: String(data.artStyle || ''),
    creatorType: data.creatorType === 'group' ? 'group' : 'independent',
    groupName: data.groupName ? String(data.groupName) : undefined,
    userType: VALID_USER_TYPES.has(data.userType) ? data.userType : 'Professional Artist',
    profileType: (data.profileType || 'Individual') as CreatorProfile['profileType'],
    country: String(data.country || 'India'),
    state: data.state ? String(data.state) : undefined,
    district: data.district ? String(data.district) : undefined,
    cityVillage: data.cityVillage ? String(data.cityVillage) : undefined,
    region: String(data.region || data.state || ''),
    locality: String(data.locality || data.cityVillage || ''),
    createdBandId: data.createdBandId ? String(data.createdBandId) : undefined,
    tier: data.tier === 'prime' ? 'prime' : 'basic',
    primeActivatedAt: data.primeActivatedAt ? String(data.primeActivatedAt) : undefined,
    primeExpiresAt: data.primeExpiresAt ? String(data.primeExpiresAt) : undefined,
    primeExpiredAt: data.primeExpiredAt ? String(data.primeExpiredAt) : undefined,
    verificationStatus: VALID_VERIFICATION_STATUSES.has(data.verificationStatus)
      ? data.verificationStatus
      : 'none',
    isFeatured: Boolean(data.isFeatured),
    isSuspended: Boolean(data.isSuspended),
    joinedAt: String(data.joinedAt || new Date().toISOString().split('T')[0]),
    stats: {
      followersCount: Number(data.followersCount) || 0,
      followingCount: Number(data.followingCount) || 0,
      creationsCount: Number(data.creationsCount) || 0,
      profileViews: Number(data.profileViews) || 0,
    },
  };
}

function docToCreation(data: Record<string, any>): Creation {
  return {
    id: String(data.id || ''),
    creatorId: String(data.creatorId || ''),
    title: String(data.title || 'Untitled Artwork'),
    description: String(data.description || ''),
    mediaUrl: String(data.mediaUrl || ''),
    mediaType: VALID_MEDIA_TYPES.has(data.mediaType) ? data.mediaType : 'image',
    category: (data.category || 'Visual Art') as CreativeCategory,
    style: String(data.style || ''),
    year: Number.isFinite(Number(data.year)) ? Number(data.year) : new Date().getFullYear(),
    externalUrl: data.externalUrl ? String(data.externalUrl) : undefined,
    circleId: data.circleId ? String(data.circleId) : undefined,
    circleName: data.circleName ? String(data.circleName) : undefined,
    content_type: data.content_type ? (String(data.content_type) as Creation['content_type']) : undefined,
    publishStatus: VALID_PUBLISH_STATUSES.has(data.publishStatus) ? data.publishStatus : 'published',
    likesCount: Number(data.likesCount) || 0,
    featured: Boolean(data.featured),
    createdAt: String(data.createdAtIso || new Date().toISOString()),
  };
}

function docToPost(data: Record<string, any>): Post {
  return {
    id: String(data.id || ''),
    creatorId: String(data.creatorId || ''),
    text: String(data.text || ''),
    mediaUrl: data.mediaUrl ? String(data.mediaUrl) : undefined,
    creationId: data.creationId ? String(data.creationId) : undefined,
    circleId: data.circleId ? String(data.circleId) : undefined,
    circleName: data.circleName ? String(data.circleName) : undefined,
    category: data.category ? (String(data.category) as CreativeCategory) : undefined,
    postType: data.postType ? (String(data.postType) as Post['postType']) : 'artist',
    state: data.state ? String(data.state) : undefined,
    district: data.district ? String(data.district) : undefined,
    createdAt: String(data.createdAtIso || new Date().toISOString()),
    likesCount: Number(data.likesCount) || 0,
    commentsCount: Number(data.commentsCount) || 0,
    reachCount: Number(data.reachCount) || 1,
    comments: [],
  };
}

function docToPostComment(data: Record<string, any>): PostComment {
  return {
    id: String(data.id || ''),
    userId: String(data.ownerUid || ''),
    userName: String(data.userName || 'ArtistOcean Member'),
    userAvatar: String(data.userAvatar || ''),
    text: String(data.text || ''),
    createdAt: String(data.createdAtIso || new Date().toISOString()),
  };
}

function docToCircle(data: Record<string, any>): Circle {
  return {
    id: String(data.id || ''),
    creatorId: String(data.creatorId || data.ownerUid || ''),
    creatorName: String(data.creatorName || data.region || 'ArtistOcean Member'),
    name: String(data.name || ''),
    description: String(data.description || ''),
    category: (data.category || 'Visual Art') as CreativeCategory,
    memberCount: Number(data.memberCount) || 1,
    coverImage: String(data.coverImage || ''),
    rules: Array.isArray(data.rules) ? data.rules.map(String) : undefined,
    isSchoolCircle: Boolean(data.isSchoolCircle) || undefined,
    schoolProfileId: data.schoolProfileId ? String(data.schoolProfileId) : undefined,
    studentProfileIds: Array.isArray(data.studentProfileIds)
      ? data.studentProfileIds.map(String)
      : undefined,
    createdAt: String(
      data.createdAt?.toDate?.()?.toISOString?.()?.split('T')[0] ||
        new Date().toISOString().split('T')[0]
    ),
  };
}

function docToArtEvent(data: Record<string, any>): ArtEvent {
  const loc = String(data.location || 'India');
  return {
    id: String(data.id || ''),
    organizerId: data.organizerId ? String(data.organizerId) : undefined,
    organizerName: String(data.organizerName || 'ArtistOcean Community'),
    title: String(data.title || ''),
    description: String(data.description || ''),
    category: (data.category || 'Visual Art') as CreativeCategory,
    date: String(data.date || ''),
    time: '10:00 AM',
    location: loc,
    venue: loc,
    city: loc,
    state: 'India',
    coverImage: String(data.coverImage || ''),
    attendeesCount: Number(data.attendeesCount) || 0,
    isVirtual: false,
    status: 'Published',
    visibility: 'Public',
  };
}

function docToSocialLink(data: Record<string, any>): SocialLink {
  return {
    id: String(data.id || ''),
    creatorId: String(data.creatorId || ''),
    platform: String(data.platform || 'website') as SocialLink['platform'],
    url: String(data.url || ''),
    label: String(data.label || data.platform || 'LINK'),
  };
}

function docToVerification(data: Record<string, any>): VerificationApplication {
  return {
    id: String(data.id || ''),
    userId: String(data.ownerUid || data.profileId || ''),
    profileId: data.profileId ? String(data.profileId) : undefined,
    applicantName: String(data.applicantName || 'Applicant'),
    artistName: String(data.artistName || data.applicantName || 'Artist'),
    primaryCategory: (data.primaryCategory || 'Visual Art') as CreativeCategory,
    reasons: Array.isArray(data.reasons) ? data.reasons.map(String) : ['Identity & Portfolio Verification'],
    evidenceNotes: String(data.evidenceNotes || ''),
    evidenceUrl: data.evidenceUrl ? String(data.evidenceUrl) : undefined,
    submittedAt: String(data.submittedAtIso || new Date().toISOString()),
    status: VALID_VERIFICATION_STATUSES.has(data.status) ? data.status : 'pending',
    reviewedAt: data.reviewedAtIso ? String(data.reviewedAtIso) : undefined,
    reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
  };
}

// =========================================================================
// REAL-TIME PUBLIC LISTENERS (Work for ALL visitors & logged-in devices)
// =========================================================================

export function subscribePublicProfiles(
  onData: (profiles: CreatorProfile[]) => void
): Unsubscribe {
  const path = 'publicProfiles';
  const q = query(collection(db, path), where('isSuspended', '==', false), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => docToCreatorProfile(d.data(), d.id))
        .sort((a, b) => String(b.joinedAt || '').localeCompare(String(a.joinedAt || '')));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Admin-only real-time subscription that includes suspended profiles as well
 * so administrators can inspect, suspend, reactivate, and edit every profile live.
 */
export function subscribeAllProfilesForAdmin(
  expectedAdminUid: string,
  onData: (profiles: CreatorProfile[]) => void
): Unsubscribe {
  if (!expectedAdminUid || !auth.currentUser || auth.currentUser.uid !== expectedAdminUid) {
    return () => {};
  }
  const path = 'publicProfiles';
  const q = query(collection(db, path), limit(400));
  return onSnapshot(
    q,
    (snap) => {
      if (!auth.currentUser || auth.currentUser.uid !== expectedAdminUid) return;
      const items = snap.docs
        .map((d) => docToCreatorProfile(d.data(), d.id))
        .sort((a, b) => String(b.joinedAt || '').localeCompare(String(a.joinedAt || '')));
      onData(items);
    },
    (error) => {
      // Ignore transient permission-denied errors emitted while tearing down after an auth switch or sign-out
      if (!auth.currentUser || auth.currentUser.uid !== expectedAdminUid) return;
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublishedCreations(
  onData: (creations: Creation[]) => void
): Unsubscribe {
  const path = 'creations';
  const q = query(collection(db, path), where('publishStatus', '==', 'published'), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => docToCreation(d.data()))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicPosts(
  onData: (posts: Post[]) => void
): Unsubscribe {
  const path = 'posts';
  const q = query(collection(db, path), where('visibility', '==', 'public'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => docToPost(d.data()))
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Fetches comments from posts/{postId}/comments subcollection for a single post.
 */
export async function fetchPostCommentsFromCloud(postId: string): Promise<PostComment[]> {
  const safePostId = toFirestoreSafeId(postId, 'post');
  const path = `posts/${safePostId}/comments`;
  try {
    const q = query(collection(db, 'posts', safePostId, 'comments'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToPostComment(d.data()))
      .sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribePublicCircles(
  onData: (circles: Circle[]) => void
): Unsubscribe {
  const path = 'circles';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(250));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => docToCircle(d.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicEvents(
  onData: (events: ArtEvent[]) => void
): Unsubscribe {
  const path = 'events';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => docToArtEvent(d.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicSocialLinks(
  onData: (links: SocialLink[]) => void
): Unsubscribe {
  const path = 'socialLinks';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(300));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => docToSocialLink(d.data())));
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Admin-only real-time subscription to ALL verification applications across all users.
 */
export function subscribeVerificationsForAdmin(
  expectedAdminUid: string,
  onData: (verifications: VerificationApplication[]) => void
): Unsubscribe {
  if (!expectedAdminUid || !auth.currentUser || auth.currentUser.uid !== expectedAdminUid) {
    return () => {};
  }
  const path = 'verifications';
  const q = query(collection(db, path), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      if (!auth.currentUser || auth.currentUser.uid !== expectedAdminUid) return;
      const items = snap.docs
        .map((d) => docToVerification(d.data()))
        .sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
      onData(items);
    },
    (error) => {
      // Ignore transient permission-denied errors emitted while tearing down after an auth switch or sign-out
      if (!auth.currentUser || auth.currentUser.uid !== expectedAdminUid) return;
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

/**
 * Owner-only real-time subscription to their own verification applications so admin
 * approvals/rejections immediately appear on the applicant's device.
 */
export function subscribeOwnedVerifications(
  uid: string,
  onData: (verifications: VerificationApplication[]) => void
): Unsubscribe {
  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    return () => {};
  }
  const path = 'verifications';
  const q = query(collection(db, path), where('ownerUid', '==', uid), limit(25));
  return onSnapshot(
    q,
    (snap) => {
      if (!auth.currentUser || auth.currentUser.uid !== uid) return;
      const items = snap.docs
        .map((d) => docToVerification(d.data()))
        .sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
      onData(items);
    },
    (error) => {
      // Ignore transient permission-denied errors emitted while tearing down after an auth switch or sign-out
      if (!auth.currentUser || auth.currentUser.uid !== uid) return;
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

// =========================================================================
// AUTHENTICATED READS (Owner PII & Own Profiles)
// =========================================================================

export async function fetchOwnedCloudProfile(uid: string): Promise<{
  profiles: CreatorProfile[];
  privateData: { profileId?: string; email?: string; mobileNumber?: string; gender?: string } | null;
}> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) {
    return { profiles: [], privateData: null };
  }

  let profiles: CreatorProfile[] = [];
  let privateData: { profileId?: string; email?: string; mobileNumber?: string; gender?: string } | null = null;

  try {
    const q = query(collection(db, 'publicProfiles'), where('ownerUid', '==', uid), limit(10));
    const snap = await getDocs(q);
    profiles = snap.docs.map((d) => docToCreatorProfile(d.data(), d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'publicProfiles');
  }

  try {
    const privSnap = await getDoc(doc(db, 'privateProfiles', uid));
    if (privSnap.exists()) {
      const p = privSnap.data();
      privateData = {
        profileId: p.profileId ? String(p.profileId) : undefined,
        email: p.email ? String(p.email) : undefined,
        mobileNumber: p.mobileNumber ? String(p.mobileNumber) : undefined,
        gender: p.gender ? String(p.gender) : undefined,
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `privateProfiles/${uid}`);
  }

  if (privateData && profiles.length > 0) {
    profiles = profiles.map((prof) => ({
      ...prof,
      email: privateData?.email || prof.email,
      mobileNumber: privateData?.mobileNumber || prof.mobileNumber,
      gender: (privateData?.gender as CreatorProfile['gender']) || prof.gender,
    }));
  }

  return { profiles, privateData };
}

export interface UserOwnedDataAudit {
  uid: string;
  checkedAllCollections: boolean;
  hasPublicProfiles: boolean;
  hasPrivateProfile: boolean;
  hasCreations: boolean;
  hasPosts: boolean;
  hasCircles: boolean;
  hasEvents: boolean;
  hasSocialLinks: boolean;
  hasVerifications: boolean;
  hasAdminRecord: boolean;
  hasAnyData: boolean;
}

/**
 * Fail-closed audit of EVERY user-owned Firestore collection for a given authenticated UID.
 * Must pass with checkedAllCollections === true and hasAnyData === false before any
 * controlled release of an empty phone-only Firebase Auth user is permitted.
 */
export async function auditFirebaseUserOwnedCloudData(uid: string): Promise<UserOwnedDataAudit> {
  const failClosed: UserOwnedDataAudit = {
    uid,
    checkedAllCollections: false,
    hasPublicProfiles: true,
    hasPrivateProfile: true,
    hasCreations: true,
    hasPosts: true,
    hasCircles: true,
    hasEvents: true,
    hasSocialLinks: true,
    hasVerifications: true,
    hasAdminRecord: true,
    hasAnyData: true,
  };

  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    return failClosed;
  }

  try {
    const [
      pubSnap,
      privSnap,
      creationsSnap,
      postsSnap,
      circlesSnap,
      eventsSnap,
      socialsSnap,
      verifsSnap,
      adminSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'publicProfiles'), where('ownerUid', '==', uid), limit(1))),
      getDoc(doc(db, 'privateProfiles', uid)),
      getDocs(query(collection(db, 'creations'), where('ownerUid', '==', uid), limit(1))),
      getDocs(query(collection(db, 'posts'), where('ownerUid', '==', uid), limit(1))),
      getDocs(query(collection(db, 'circles'), where('ownerUid', '==', uid), limit(1))),
      getDocs(query(collection(db, 'events'), where('ownerUid', '==', uid), limit(1))),
      getDocs(query(collection(db, 'socialLinks'), where('ownerUid', '==', uid), limit(1))),
      getDocs(query(collection(db, 'verifications'), where('ownerUid', '==', uid), limit(1))),
      getDoc(doc(db, 'admins', uid)),
    ]);

    const hasPublicProfiles = !pubSnap.empty;
    const hasPrivateProfile = privSnap.exists();
    const hasCreations = !creationsSnap.empty;
    const hasPosts = !postsSnap.empty;
    const hasCircles = !circlesSnap.empty;
    const hasEvents = !eventsSnap.empty;
    const hasSocialLinks = !socialsSnap.empty;
    const hasVerifications = !verifsSnap.empty;
    const hasAdminRecord = adminSnap.exists();

    const hasAnyData =
      hasPublicProfiles ||
      hasPrivateProfile ||
      hasCreations ||
      hasPosts ||
      hasCircles ||
      hasEvents ||
      hasSocialLinks ||
      hasVerifications ||
      hasAdminRecord;

    return {
      uid,
      checkedAllCollections: true,
      hasPublicProfiles,
      hasPrivateProfile,
      hasCreations,
      hasPosts,
      hasCircles,
      hasEvents,
      hasSocialLinks,
      hasVerifications,
      hasAdminRecord,
      hasAnyData,
    };
  } catch {
    return failClosed;
  }
}

/**
 * Persists a verified E.164 phone number strictly into owner-isolated /privateProfiles/{uid}.
 * Preserves existing private profile fields and never writes PII to /publicProfiles.
 */
export async function saveVerifiedPhoneToPrivateProfile(
  uid: string,
  phoneE164: string,
  fallbackProfileId?: string
): Promise<void> {
  if (!uid || !auth.currentUser || auth.currentUser.uid !== uid) {
    throw new Error('Cannot save verified mobile number: authenticated UID mismatch.');
  }
  const normalized = clipStr(phoneE164, 32);
  if (!normalized || !/^\+[1-9]\d{7,14}$/.test(normalized)) {
    throw new Error('Verified phone number must be in strict E.164 format.');
  }

  const privRef = doc(db, 'privateProfiles', uid);
  let privSnap = null;
  try {
    privSnap = await getDoc(privRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `privateProfiles/${uid}`);
  }

  try {
    if (privSnap && privSnap.exists()) {
      await updateDoc(privRef, {
        mobileNumber: normalized,
        updatedAt: serverTimestamp(),
      });
    } else {
      let resolvedProfileId = fallbackProfileId ? toFirestoreSafeId(fallbackProfileId, 'creator') : '';
      if (!resolvedProfileId) {
        const pubSnap = await getDocs(
          query(collection(db, 'publicProfiles'), where('ownerUid', '==', uid), limit(1))
        );
        if (!pubSnap.empty) {
          resolvedProfileId = toFirestoreSafeId(String(pubSnap.docs[0].data().id || pubSnap.docs[0].id), 'creator');
        }
      }
      if (!resolvedProfileId) {
        return;
      }
      await setDoc(privRef, {
        uid,
        profileId: resolvedProfileId,
        email: clipStr(auth.currentUser.email, 160),
        mobileNumber: normalized,
        gender: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      privSnap && privSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
      `privateProfiles/${uid}`
    );
  }
}

// =========================================================================
// AUTHENTICATED CLOUD WRITES (Strict Blueprint Conformance)
// =========================================================================

export async function saveProfileToCloud(
  profile: CreatorProfile,
  uid: string,
  options?: {
    /** Set for a secondary profile (a band page) so it does not replace the account's main profile */
    keepPrivateProfile?: boolean;
  }
): Promise<string> {
  const safeId = toFirestoreSafeId(profile.id, 'creator');
  const avatar = await compressMediaForFirestore(profile.avatar, 480, 0.72);
  const coverPhoto = await compressMediaForFirestore(profile.coverPhoto, 960, 0.7);

  const safeCategories = (
    Array.isArray(profile.categories) && profile.categories.length > 0
      ? profile.categories
      : [profile.primaryCategory || 'Visual Art']
  )
    .slice(0, 15)
    .map((c) => clipStr(c, 60))
    .filter(Boolean);
  if (safeCategories.length === 0) safeCategories.push('Visual Art');

  const safeUserType: UserType = VALID_USER_TYPES.has(profile.userType as UserType)
    ? (profile.userType as UserType)
    : 'Professional Artist';

  const safeCreatorType = VALID_CREATOR_TYPES.has(profile.creatorType)
    ? profile.creatorType
    : 'independent';

  const pubRef = doc(db, 'publicProfiles', safeId);
  let existingData: Record<string, any> | null = null;
  try {
    const existingSnap = await getDoc(pubRef);
    if (existingSnap.exists()) {
      existingData = existingSnap.data();
    }
  } catch (error) {
    // Without this read we cannot tell a new profile from an existing one, so do not guess
    handleFirestoreError(error, OperationType.GET, `publicProfiles/${safeId}`);
  }

  const editableFields: Record<string, any> = {
    aoId: clipStr(profile.aoId, 64),
    username: clipStr(profile.username, 80),
    name: clipStr(profile.name, 120) || 'ArtistOcean Member',
    artistName: clipStr(profile.artistName || profile.name, 120) || 'ArtistOcean Member',
    avatar,
    coverPhoto,
    bio: clipStr(profile.bio, 4000),
    experienceYears: Math.min(100, Math.max(0, Number(profile.experienceYears) || 0)),
    primaryCategory: clipStr(profile.primaryCategory || safeCategories[0], 60) || 'Visual Art',
    categories: safeCategories,
    artStyle: clipStr(profile.artStyle, 240),
    creatorType: safeCreatorType,
    groupName: clipStr(profile.groupName, 120),
    userType: safeUserType,
    profileType: clipStr(profile.profileType || 'Individual', 60) || 'Individual',
    country: clipStr(profile.country || 'India', 80) || 'India',
    state: clipStr(profile.state || profile.region, 80),
    district: clipStr(profile.district, 80),
    cityVillage: clipStr(profile.cityVillage || profile.locality, 100),
    region: clipStr(profile.region || profile.state, 80),
    locality: clipStr(profile.locality || profile.cityVillage, 100),
    createdBandId: clipStr(profile.createdBandId, 128),
    creationsCount: Math.min(1_000_000, Math.max(0, Number(profile.stats?.creationsCount) || 0)),
    followingCount: Math.min(100_000_000, Math.max(0, Number(profile.stats?.followingCount) || 0)),
    updatedAt: serverTimestamp(),
  };

  if (profile.tier === 'prime' || profile.tier === 'basic') {
    editableFields.tier = profile.tier;
    if (profile.primeActivatedAt) editableFields.primeActivatedAt = clipStr(profile.primeActivatedAt, 40);
    if (profile.primeExpiresAt) editableFields.primeExpiresAt = clipStr(profile.primeExpiresAt, 40);
    if (profile.primeExpiredAt) editableFields.primeExpiredAt = clipStr(profile.primeExpiredAt, 40);
  }

  const joinedAtCandidate = clipStr(profile.joinedAt, 40);
  const safeJoinedAt =
    joinedAtCandidate.length >= 4
      ? joinedAtCandidate
      : new Date().toISOString().split('T')[0];

  const writePublicProfile = async () => {
    if (existingData) {
      // Allow owner to transition none/rejected -> pending if requested, never override verified
      if (
        profile.verificationStatus === 'pending' &&
        (existingData.verificationStatus === 'none' || existingData.verificationStatus === 'rejected')
      ) {
        editableFields.verificationStatus = 'pending';
      }
      await updateDoc(pubRef, editableFields);
    } else {
      const createPayload = {
        id: safeId,
        ownerUid: uid,
        userId: uid,
        ...editableFields,
        tier: 'basic',
        verificationStatus:
          profile.verificationStatus === 'pending' ||
          (!profile.profileType || profile.profileType === 'Individual')
            ? 'pending'
            : 'none',
        isFeatured: false,
        isSuspended: false,
        joinedAt: safeJoinedAt,
        followersCount: Math.min(100_000_000, Math.max(0, Number(profile.stats?.followersCount) || 0)),
        profileViews: Math.min(1_000_000_000, Math.max(0, Number(profile.stats?.profileViews) || 0)),
        createdAt: serverTimestamp(),
      };
      await setDoc(pubRef, createPayload);
    }
  };

  try {
    try {
      await writePublicProfile();
    } catch (firstErr: any) {
      const code = String(firstErr?.code || '').toLowerCase();
      if (
        (code === 'permission-denied' || code.endsWith('/permission-denied')) &&
        auth.currentUser &&
        auth.currentUser.uid === uid
      ) {
        try {
          await auth.currentUser.getIdToken(true);
        } catch {
          // Proceed to rethrow original error if token refresh fails
        }
        await writePublicProfile();
      } else {
        throw firstErr;
      }
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existingData ? OperationType.UPDATE : OperationType.CREATE,
      `publicProfiles/${safeId}`
    );
  }

  // Save PII strictly in owner-isolated /privateProfiles/{uid}
  const privRef = doc(db, 'privateProfiles', uid);
  let privExists = false;
  try {
    const privSnap = await getDoc(privRef);
    privExists = privSnap.exists();
  } catch {
    privExists = false;
  }
  if (options?.keepPrivateProfile && privExists) return safeId;

  const verifiedAuthPhone =
    auth.currentUser?.uid === uid &&
    typeof auth.currentUser.phoneNumber === 'string' &&
    /^\+[1-9]\d{7,14}$/.test(auth.currentUser.phoneNumber.trim())
      ? auth.currentUser.phoneNumber.trim()
      : '';

  const rawProfilePhone = clipStr(profile.mobileNumber, 32);
  let resolvedPrivatePhone = rawProfilePhone;
  if (verifiedAuthPhone) {
    const verifiedDigits = verifiedAuthPhone.replace(/\D/g, '').slice(-10);
    const rawDigits = rawProfilePhone.replace(/\D/g, '').slice(-10);
    if (!rawProfilePhone || (verifiedDigits.length === 10 && rawDigits === verifiedDigits)) {
      resolvedPrivatePhone = verifiedAuthPhone;
    }
  }

  const privateFields = {
    profileId: safeId,
    email: clipStr(profile.email || auth.currentUser?.email, 160),
    mobileNumber: resolvedPrivatePhone,
    gender: clipStr(profile.gender, 40),
    updatedAt: serverTimestamp(),
  };

  try {
    if (privExists) {
      await updateDoc(privRef, privateFields);
    } else {
      await setDoc(privRef, {
        uid,
        ...privateFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      privExists ? OperationType.UPDATE : OperationType.CREATE,
      `privateProfiles/${uid}`
    );
  }

  return safeId;
}

/**
 * Ensures the user's publicProfiles/{profileId} doc exists in Firestore before creating
 * child documents (creations, posts, socialLinks, verifications) that enforce isOwnedProfile().
 */
export async function ensureProfileInCloud(
  profile: CreatorProfile | undefined,
  uid: string
): Promise<string | null> {
  if (!profile) return null;
  const safeId = toFirestoreSafeId(profile.id, 'creator');
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', safeId));
    if (snap.exists()) {
      return safeId;
    }
  } catch {
    // Proceed to create
  }
  return saveProfileToCloud({ ...profile, userId: uid }, uid);
}

export async function updateProfilePrimeTierInCloud(
  profileId: string,
  payload: {
    tier: 'basic' | 'prime';
    primeActivatedAt?: string;
    primeExpiresAt?: string;
    primeExpiredAt?: string;
  }
): Promise<void> {
  const safeId = toFirestoreSafeId(profileId, 'creator');
  const updatePayload: Record<string, any> = {
    tier: payload.tier,
    primeActivatedAt: clipStr(payload.primeActivatedAt || '', 40),
    primeExpiresAt: clipStr(payload.primeExpiresAt || '', 40),
    primeExpiredAt: clipStr(payload.primeExpiredAt || '', 40),
    updatedAt: serverTimestamp(),
  };
  try {
    await updateDoc(doc(db, 'publicProfiles', safeId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${safeId}`);
  }
}

export async function updateProfileVerificationPendingInCloud(profileId: string): Promise<void> {
  const safeId = toFirestoreSafeId(profileId, 'creator');
  try {
    await updateDoc(doc(db, 'publicProfiles', safeId), {
      verificationStatus: 'pending',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${safeId}`);
  }
}

export async function updateCreatorFollowersCountInCloud(
  creatorId: string,
  delta: 1 | -1
): Promise<void> {
  const safeId = toFirestoreSafeId(creatorId, 'creator');
  try {
    await updateDoc(doc(db, 'publicProfiles', safeId), {
      followersCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${safeId}`);
  }
}

export async function saveCreationToCloud(
  creation: Creation,
  uid: string,
  ownerProfile?: CreatorProfile
): Promise<void> {
  if (ownerProfile) {
    await ensureProfileInCloud(ownerProfile, uid);
  }
  const safeId = toFirestoreSafeId(creation.id, 'creation');
  const safeCreatorId = toFirestoreSafeId(creation.creatorId, 'creator');
  const mediaUrl = await compressMediaForFirestore(creation.mediaUrl, 960, 0.72);
  const ref = doc(db, 'creations', safeId);

  let existsAlready = false;
  try {
    const snap = await getDoc(ref);
    existsAlready = snap.exists();
  } catch {
    existsAlready = false;
  }

  const editableFields: Record<string, any> = {
    title: clipStr(creation.title, 200) || 'Untitled Artwork',
    description: clipStr(creation.description, 4000),
    mediaUrl,
    mediaType: VALID_MEDIA_TYPES.has(creation.mediaType) ? creation.mediaType : 'image',
    category: clipStr(creation.category || 'Visual Art', 60) || 'Visual Art',
    style: clipStr(creation.style, 160),
    year: Math.min(2100, Math.max(1900, Number(creation.year) || new Date().getFullYear())),
    externalUrl: clipStr(creation.externalUrl, 500),
    circleId: clipStr(creation.circleId, 128),
    circleName: clipStr(creation.circleName, 160),
    content_type: clipStr(creation.content_type || 'artwork', 40),
    publishStatus: VALID_PUBLISH_STATUSES.has(creation.publishStatus || 'published')
      ? creation.publishStatus || 'published'
      : 'published',
    featured: Boolean(creation.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    if (existsAlready) {
      await updateDoc(ref, editableFields);
    } else {
      await setDoc(ref, {
        id: safeId,
        ownerUid: uid,
        creatorId: safeCreatorId,
        ...editableFields,
        likesCount: Math.max(0, Number(creation.likesCount) || 0),
        createdAtIso: normalizeIsoTimestamp(creation.createdAt),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existsAlready ? OperationType.UPDATE : OperationType.CREATE,
      `creations/${safeId}`
    );
  }
}

export async function updateCreationLikeInCloud(
  creationId: string,
  delta: 1 | -1
): Promise<void> {
  const safeId = toFirestoreSafeId(creationId, 'creation');
  try {
    await updateDoc(doc(db, 'creations', safeId), {
      likesCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `creations/${safeId}`);
  }
}

export async function savePostToCloud(
  post: Post,
  uid: string,
  ownerProfile?: CreatorProfile
): Promise<void> {
  if (ownerProfile) {
    await ensureProfileInCloud(ownerProfile, uid);
  }
  const safeId = toFirestoreSafeId(post.id, 'post');
  const safeCreatorId = toFirestoreSafeId(post.creatorId, 'creator');
  const mediaUrl = await compressMediaForFirestore(post.mediaUrl, 960, 0.72);
  const ref = doc(db, 'posts', safeId);

  try {
    await setDoc(ref, {
      id: safeId,
      ownerUid: uid,
      creatorId: safeCreatorId,
      text: clipStr(post.text, 5000) || 'Shared an update on ArtistOcean.',
      mediaUrl,
      creationId: clipStr(post.creationId, 128),
      circleId: clipStr(post.circleId, 128),
      circleName: clipStr(post.circleName, 160),
      category: clipStr(post.category, 60),
      postType: clipStr(post.postType || 'artist', 40),
      state: clipStr(post.state, 80),
      district: clipStr(post.district, 80),
      visibility: 'public',
      likesCount: Math.max(0, Number(post.likesCount) || 0),
      commentsCount: Math.max(0, Number(post.commentsCount) || 0),
      reachCount: Math.max(1, Number(post.reachCount) || 1),
      createdAtIso: normalizeIsoTimestamp(post.createdAt),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `posts/${safeId}`);
  }
}

export async function deletePostFromCloud(postId: string): Promise<void> {
  const safeId = toFirestoreSafeId(postId, 'post');
  try {
    await deleteDoc(doc(db, 'posts', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `posts/${safeId}`);
  }
}

export async function updatePostLikeInCloud(postId: string, delta: 1 | -1): Promise<void> {
  const safeId = toFirestoreSafeId(postId, 'post');
  try {
    await updateDoc(doc(db, 'posts', safeId), {
      likesCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `posts/${safeId}`);
  }
}

export async function addPostCommentInCloud(
  postId: string,
  comment: { id: string; userName: string; userAvatar?: string; text: string; createdAt: string },
  uid: string
): Promise<void> {
  const safePostId = toFirestoreSafeId(postId, 'post');
  const safeCommentId = toFirestoreSafeId(comment.id, 'comment');
  const avatar = await compressMediaForFirestore(comment.userAvatar, 256, 0.7);
  try {
    await setDoc(doc(db, 'posts', safePostId, 'comments', safeCommentId), {
      id: safeCommentId,
      postId: safePostId,
      ownerUid: uid,
      userName: clipStr(comment.userName, 120) || 'ArtistOcean Member',
      userAvatar: avatar,
      text: clipStr(comment.text, 2000),
      createdAtIso: normalizeIsoTimestamp(comment.createdAt),
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'posts', safePostId), {
      commentsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `posts/${safePostId}/comments/${safeCommentId}`);
  }
}

export async function saveCircleToCloud(circle: Circle, uid: string): Promise<void> {
  const safeId = toFirestoreSafeId(circle.id, 'circle');
  const ref = doc(db, 'circles', safeId);
  let existsAlready = false;
  try {
    const snap = await getDoc(ref);
    existsAlready = snap.exists();
  } catch {
    existsAlready = false;
  }

  const coverImage = await compressMediaForFirestore(circle.coverImage, 720, 0.7);
  const safeRules = Array.isArray(circle.rules)
    ? circle.rules.slice(0, 20).map((r) => clipStr(r, 200)).filter(Boolean)
    : [];
  const safeStudentIds = Array.isArray(circle.studentProfileIds)
    ? circle.studentProfileIds.slice(0, 500).map((s) => clipStr(s, 128)).filter(Boolean)
    : [];

  try {
    if (existsAlready) {
      // Only update if caller is owner/admin; otherwise skip silently for pre-seeded circles
      await updateDoc(ref, {
        creatorName: clipStr(circle.creatorName, 120) || 'ArtistOcean Member',
        name: clipStr(circle.name, 160) || 'Community Circle',
        description: clipStr(circle.description, 2000),
        category: clipStr(circle.category || 'Visual Art', 60) || 'Visual Art',
        coverImage,
        rules: safeRules,
        isSchoolCircle: Boolean(circle.isSchoolCircle),
        schoolProfileId: clipStr(circle.schoolProfileId, 128),
        studentProfileIds: safeStudentIds,
        memberCount: Math.max(1, Number(circle.memberCount) || 1),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ownerUid: uid,
        creatorId: clipStr(circle.creatorId, 128),
        creatorName: clipStr(circle.creatorName, 120) || 'ArtistOcean Member',
        name: clipStr(circle.name, 160) || 'Community Circle',
        description: clipStr(circle.description, 2000),
        category: clipStr(circle.category || 'Visual Art', 60) || 'Visual Art',
        level: 'locality',
        country: 'India',
        state: '',
        region: clipStr(circle.creatorName, 80),
        district: '',
        locality: '',
        memberCount: Math.max(1, Number(circle.memberCount) || 1),
        coverImage,
        rules: safeRules,
        isSchoolCircle: Boolean(circle.isSchoolCircle),
        schoolProfileId: clipStr(circle.schoolProfileId, 128),
        studentProfileIds: safeStudentIds,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // If another user already created a shared pre-seeded circle, updating it as non-owner is expected to fail
    if (existsAlready) return;
    handleFirestoreError(error, OperationType.CREATE, `circles/${safeId}`);
  }
}

export async function updateCircleMembershipInCloud(
  circleId: string,
  delta: 1 | -1
): Promise<void> {
  const safeId = toFirestoreSafeId(circleId, 'circle');
  try {
    await updateDoc(doc(db, 'circles', safeId), {
      memberCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `circles/${safeId}`);
  }
}

export async function deleteCircleFromCloud(circleId: string): Promise<void> {
  const safeId = toFirestoreSafeId(circleId, 'circle');
  try {
    await deleteDoc(doc(db, 'circles', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `circles/${safeId}`);
  }
}

export async function saveSocialLinkToCloud(
  link: SocialLink,
  uid: string,
  ownerProfile?: CreatorProfile
): Promise<void> {
  if (ownerProfile) {
    await ensureProfileInCloud(ownerProfile, uid);
  }
  const safeId = toFirestoreSafeId(link.id, 'social');
  const safeCreatorId = toFirestoreSafeId(link.creatorId, 'creator');
  try {
    await setDoc(doc(db, 'socialLinks', safeId), {
      id: safeId,
      ownerUid: uid,
      creatorId: safeCreatorId,
      platform: clipStr(link.platform || 'website', 40) || 'website',
      url: clipStr(link.url, 500),
      label: clipStr(link.label || link.platform, 80),
      isPublic: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `socialLinks/${safeId}`);
  }
}

export async function submitVerificationToCloud(
  verif: VerificationApplication,
  profileId: string,
  uid: string,
  ownerProfile?: CreatorProfile
): Promise<void> {
  if (ownerProfile) {
    await ensureProfileInCloud(ownerProfile, uid);
  }
  const safeId = toFirestoreSafeId(verif.id, 'verif');
  const safeProfileId = toFirestoreSafeId(profileId, 'creator');
  const safeReasons = Array.isArray(verif.reasons)
    ? verif.reasons.slice(0, 15).map((r) => clipStr(r, 120)).filter(Boolean)
    : ['Identity & Portfolio Verification'];

  try {
    await setDoc(doc(db, 'verifications', safeId), {
      id: safeId,
      ownerUid: uid,
      profileId: safeProfileId,
      applicantName: clipStr(verif.applicantName, 120) || 'Applicant',
      artistName: clipStr(verif.artistName, 120) || 'Artist',
      primaryCategory: clipStr(verif.primaryCategory || 'Visual Art', 60) || 'Visual Art',
      reasons: safeReasons,
      evidenceNotes: clipStr(verif.evidenceNotes, 2000),
      evidenceUrl: clipStr(verif.evidenceUrl, 500),
      status: 'pending',
      submittedAtIso: normalizeIsoTimestamp(verif.submittedAt),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `verifications/${safeId}`);
  }
}

export async function deleteProfileFromCloud(profileId: string): Promise<void> {
  const safeId = toFirestoreSafeId(profileId, 'creator');
  try {
    await deleteDoc(doc(db, 'publicProfiles', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `publicProfiles/${safeId}`);
  }
}

/**
 * Authoritative Admin update for ANY public profile field (verification, Prime tier,
 * featured, suspension, bio, name, category, location, profileType, userType, etc.).
 */
export async function adminUpdatePublicProfileInCloud(
  profileId: string,
  patch: Partial<CreatorProfile>
): Promise<void> {
  const safeId = toFirestoreSafeId(profileId, 'creator');
  const cleanPatch: Record<string, any> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.aoId !== undefined) cleanPatch.aoId = clipStr(patch.aoId, 64);
  if (patch.username !== undefined) cleanPatch.username = clipStr(patch.username, 80);
  if (patch.name !== undefined) cleanPatch.name = clipStr(patch.name, 120) || 'ArtistOcean Member';
  if (patch.artistName !== undefined) cleanPatch.artistName = clipStr(patch.artistName, 120) || 'ArtistOcean Member';
  if (patch.avatar !== undefined) cleanPatch.avatar = await compressMediaForFirestore(patch.avatar, 480, 0.72);
  if (patch.coverPhoto !== undefined) cleanPatch.coverPhoto = await compressMediaForFirestore(patch.coverPhoto, 960, 0.7);
  if (patch.bio !== undefined) cleanPatch.bio = clipStr(patch.bio, 4000);
  if (patch.experienceYears !== undefined) {
    cleanPatch.experienceYears = Math.min(100, Math.max(0, Number(patch.experienceYears) || 0));
  }
  if (patch.primaryCategory !== undefined) {
    cleanPatch.primaryCategory = clipStr(patch.primaryCategory, 60) || 'Visual Art';
  }
  if (Array.isArray(patch.categories) && patch.categories.length > 0) {
    const safeCats = patch.categories.slice(0, 15).map((c) => clipStr(c, 60)).filter(Boolean);
    if (safeCats.length > 0) cleanPatch.categories = safeCats;
  }
  if (patch.artStyle !== undefined) cleanPatch.artStyle = clipStr(patch.artStyle, 240);
  if (patch.creatorType !== undefined && VALID_CREATOR_TYPES.has(patch.creatorType)) {
    cleanPatch.creatorType = patch.creatorType;
  }
  if (patch.groupName !== undefined) cleanPatch.groupName = clipStr(patch.groupName, 120);
  if (patch.userType !== undefined && VALID_USER_TYPES.has(patch.userType)) {
    cleanPatch.userType = patch.userType;
  }
  if (patch.profileType !== undefined) cleanPatch.profileType = clipStr(patch.profileType, 60) || 'Individual';
  if (patch.country !== undefined) cleanPatch.country = clipStr(patch.country, 80) || 'India';
  if (patch.state !== undefined) cleanPatch.state = clipStr(patch.state, 80);
  if (patch.district !== undefined) cleanPatch.district = clipStr(patch.district, 80);
  if (patch.cityVillage !== undefined) cleanPatch.cityVillage = clipStr(patch.cityVillage, 100);
  if (patch.region !== undefined) cleanPatch.region = clipStr(patch.region, 80);
  if (patch.locality !== undefined) cleanPatch.locality = clipStr(patch.locality, 100);
  if (patch.createdBandId !== undefined) cleanPatch.createdBandId = clipStr(patch.createdBandId, 128);
  if (patch.tier === 'basic' || patch.tier === 'prime') cleanPatch.tier = patch.tier;
  if (patch.primeActivatedAt !== undefined) cleanPatch.primeActivatedAt = clipStr(patch.primeActivatedAt || '', 40);
  if (patch.primeExpiresAt !== undefined) cleanPatch.primeExpiresAt = clipStr(patch.primeExpiresAt || '', 40);
  if (patch.primeExpiredAt !== undefined) cleanPatch.primeExpiredAt = clipStr(patch.primeExpiredAt || '', 40);
  if (patch.verificationStatus !== undefined && VALID_VERIFICATION_STATUSES.has(patch.verificationStatus)) {
    cleanPatch.verificationStatus = patch.verificationStatus;
  }
  if (typeof patch.isFeatured === 'boolean') cleanPatch.isFeatured = patch.isFeatured;
  if (typeof patch.isSuspended === 'boolean') cleanPatch.isSuspended = patch.isSuspended;

  try {
    await updateDoc(doc(db, 'publicProfiles', safeId), cleanPatch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${safeId}`);
  }
}

export async function deleteCreationFromCloud(creationId: string): Promise<void> {
  const safeId = toFirestoreSafeId(creationId, 'creation');
  try {
    await deleteDoc(doc(db, 'creations', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `creations/${safeId}`);
  }
}

export async function saveEventToCloud(event: ArtEvent, uid: string): Promise<void> {
  const safeId = toFirestoreSafeId(event.id, 'evt');
  const ref = doc(db, 'events', safeId);
  const coverImage = await compressMediaForFirestore(event.coverImage, 960, 0.72);
  const isPublic = event.status !== 'Draft' && event.visibility !== 'Private';
  let existsAlready = false;
  try {
    const existing = await getDoc(ref);
    existsAlready = existing.exists();
  } catch {
    existsAlready = false;
  }
  try {
    if (existsAlready) {
      await updateDoc(ref, {
        title: clipStr(event.title, 200) || 'Cultural Event',
        description: clipStr(event.description, 4000),
        date: clipStr(event.date || new Date().toISOString().split('T')[0], 40),
        location: clipStr(event.location, 200),
        coverImage,
        isPublic,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ownerUid: uid,
        organizerId: clipStr(event.organizerId, 128),
        organizerName: clipStr(event.organizerName, 120),
        title: clipStr(event.title, 200) || 'Cultural Event',
        description: clipStr(event.description, 4000),
        category: clipStr(event.category || 'Visual Art', 60) || 'Visual Art',
        date: clipStr(event.date || new Date().toISOString().split('T')[0], 40),
        location: clipStr(event.location, 200),
        coverImage,
        isPublic,
        attendeesCount: Math.max(0, Number(event.attendeesCount) || 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${safeId}`);
  }
}

export async function updateEventAttendanceInCloud(
  eventId: string,
  delta: 1 | -1
): Promise<void> {
  const safeId = toFirestoreSafeId(eventId, 'evt');
  try {
    await updateDoc(doc(db, 'events', safeId), {
      attendeesCount: increment(delta),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `events/${safeId}`);
  }
}

export async function deleteEventFromCloud(eventId: string): Promise<void> {
  const safeId = toFirestoreSafeId(eventId, 'evt');
  try {
    await deleteDoc(doc(db, 'events', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${safeId}`);
  }
}

export async function adminReviewVerificationInCloud(
  verifId: string,
  status: VerificationStatus,
  reviewedBy?: string
): Promise<void> {
  if (status !== 'pending' && status !== 'verified' && status !== 'rejected') return;
  const safeId = toFirestoreSafeId(verifId, 'verif');
  try {
    await updateDoc(doc(db, 'verifications', safeId), {
      status,
      reviewedAtIso: new Date().toISOString(),
      reviewedBy: clipStr(reviewedBy || auth.currentUser?.email || 'Admin', 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `verifications/${safeId}`);
  }
}
