import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type UploadTask,
} from 'firebase/storage';
import { auth, db, storage, handleFirestoreError, OperationType } from '../firebase';
import { checkIsFirebaseAdmin, toFirestoreSafeId } from './firestoreSyncService';

export const ANDROID_APP_NAME = 'ArtistOcean';
export const ANDROID_CONFIG_COLLECTION = 'appConfig';
export const ANDROID_CONFIG_DOC_ID = 'android';
export const ANDROID_RELEASES_COLLECTION = 'androidReleases';
export const MAX_APK_SIZE_BYTES = 200 * 1024 * 1024; // 200 MB

export type AndroidReleaseStatus = 'draft' | 'published' | 'unpublished';

export interface AndroidApkRelease {
  id: string;
  appName: string;
  version: string;
  releaseTitle: string;
  releaseNotes: string;
  fileName: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  status: AndroidReleaseStatus;
  isPublished: boolean;
  downloadsEnabled: boolean;
  uploadedByUid: string;
  uploadedByEmail: string;
  uploadedAtIso: string;
  publishedAtIso?: string;
}

export interface ActiveAndroidAppConfig {
  id: string;
  appName: string;
  activeReleaseId: string;
  version: string;
  releaseTitle: string;
  releaseNotes: string;
  fileName: string;
  fileSize: number;
  storagePath: string;
  downloadUrl: string;
  isPublished: boolean;
  downloadsEnabled: boolean;
  uploadedAtIso: string;
  publishedAtIso?: string;
  updatedByUid?: string;
}

export interface UploadAndroidApkParams {
  file: File;
  version: string;
  releaseTitle: string;
  releaseNotes: string;
  appName?: string;
  onProgress?: (percent: number, bytesTransferred: number, totalBytes: number) => void;
  onTaskCreated?: (task: UploadTask) => void;
}

function clip(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeStorageSegment(raw: string, fallback: string, maxLen = 64): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
  return cleaned || fallback;
}

export function formatApkFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isValidApkFile(file: File | null | undefined): { valid: boolean; reason?: string } {
  if (!file) {
    return { valid: false, reason: 'Please select an Android .apk file to upload.' };
  }
  const lowerName = file.name.trim().toLowerCase();
  if (!lowerName.endsWith('.apk')) {
    return { valid: false, reason: 'Invalid file type. Only .apk files are accepted.' };
  }
  if (file.size <= 0) {
    return { valid: false, reason: 'The selected APK file is empty.' };
  }
  if (file.size > MAX_APK_SIZE_BYTES) {
    return {
      valid: false,
      reason: `APK file exceeds maximum allowed size (${formatApkFileSize(MAX_APK_SIZE_BYTES)}).`,
    };
  }
  return { valid: true };
}

function mapDocToRelease(id: string, data: Record<string, unknown>): AndroidApkRelease {
  const statusRaw = String(data.status || 'draft');
  const status: AndroidReleaseStatus =
    statusRaw === 'published' || statusRaw === 'unpublished' ? statusRaw : 'draft';
  return {
    id: String(data.id || id),
    appName: String(data.appName || ANDROID_APP_NAME),
    version: String(data.version || ''),
    releaseTitle: String(data.releaseTitle || ''),
    releaseNotes: String(data.releaseNotes || ''),
    fileName: String(data.fileName || ''),
    fileSize: Number(data.fileSize) || 0,
    storagePath: String(data.storagePath || ''),
    downloadUrl: String(data.downloadUrl || ''),
    status,
    isPublished: Boolean(data.isPublished),
    downloadsEnabled: Boolean(data.downloadsEnabled),
    uploadedByUid: String(data.uploadedByUid || ''),
    uploadedByEmail: String(data.uploadedByEmail || ''),
    uploadedAtIso: String(data.uploadedAtIso || ''),
    publishedAtIso: data.publishedAtIso ? String(data.publishedAtIso) : undefined,
  };
}

function mapDocToActiveConfig(data: Record<string, unknown> | undefined): ActiveAndroidAppConfig | null {
  if (!data) return null;
  return {
    id: String(data.id || ANDROID_CONFIG_DOC_ID),
    appName: String(data.appName || ANDROID_APP_NAME),
    activeReleaseId: String(data.activeReleaseId || ''),
    version: String(data.version || ''),
    releaseTitle: String(data.releaseTitle || ''),
    releaseNotes: String(data.releaseNotes || ''),
    fileName: String(data.fileName || ''),
    fileSize: Number(data.fileSize) || 0,
    storagePath: String(data.storagePath || ''),
    downloadUrl: String(data.downloadUrl || ''),
    isPublished: Boolean(data.isPublished),
    downloadsEnabled: Boolean(data.downloadsEnabled),
    uploadedAtIso: String(data.uploadedAtIso || ''),
    publishedAtIso: data.publishedAtIso ? String(data.publishedAtIso) : undefined,
    updatedByUid: data.updatedByUid ? String(data.updatedByUid) : undefined,
  };
}

export function isDownloadableActiveConfig(
  config: ActiveAndroidAppConfig | null | undefined
): config is ActiveAndroidAppConfig {
  return Boolean(
    config &&
      config.isPublished &&
      config.downloadsEnabled &&
      typeof config.downloadUrl === 'string' &&
      /^https:\/\//i.test(config.downloadUrl.trim())
  );
}

// =========================================================================
// SHARED REAL-TIME PUBLIC ACTIVE CONFIG SUBSCRIPTION (SINGLETON LISTENER)
// Header, Hero Banner, and Footer all share one live Firestore onSnapshot.
// =========================================================================

type ActiveConfigListener = (state: {
  config: ActiveAndroidAppConfig | null;
  loading: boolean;
}) => void;

const activeConfigListeners = new Set<ActiveConfigListener>();
let sharedActiveConfig: ActiveAndroidAppConfig | null = null;
let sharedActiveConfigLoading = true;
let sharedActiveConfigUnsub: Unsubscribe | null = null;

function notifyActiveConfigListeners() {
  const snapshot = {
    config: sharedActiveConfig,
    loading: sharedActiveConfigLoading,
  };
  activeConfigListeners.forEach((cb) => cb(snapshot));
}

function startSharedActiveConfigSubscription() {
  if (sharedActiveConfigUnsub) return;
  const configRef = doc(db, ANDROID_CONFIG_COLLECTION, ANDROID_CONFIG_DOC_ID);
  sharedActiveConfigUnsub = onSnapshot(
    configRef,
    (snap) => {
      sharedActiveConfig = snap.exists()
        ? mapDocToActiveConfig(snap.data() as Record<string, unknown>)
        : null;
      sharedActiveConfigLoading = false;
      notifyActiveConfigListeners();
    },
    (err) => {
      console.warn('Active Android app config listener error:', err?.message || err);
      sharedActiveConfigLoading = false;
      notifyActiveConfigListeners();
    }
  );
}

export function subscribeActiveAndroidAppConfig(listener: ActiveConfigListener): Unsubscribe {
  activeConfigListeners.add(listener);
  listener({
    config: sharedActiveConfig,
    loading: sharedActiveConfigLoading,
  });
  startSharedActiveConfigSubscription();

  return () => {
    activeConfigListeners.delete(listener);
    if (activeConfigListeners.size === 0 && sharedActiveConfigUnsub) {
      sharedActiveConfigUnsub();
      sharedActiveConfigUnsub = null;
    }
  };
}

// =========================================================================
// ADMIN-ONLY REAL-TIME RELEASE HISTORY SUBSCRIPTION
// =========================================================================

export function subscribeAndroidReleases(
  onChange: (releases: AndroidApkRelease[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, ANDROID_RELEASES_COLLECTION),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        mapDocToRelease(d.id, d.data() as Record<string, unknown>)
      );
      onChange(items);
    },
    (err) => {
      if (onError) {
        onError(err instanceof Error ? err : new Error(String(err)));
      }
    }
  );
}

// =========================================================================
// AUTHORITATIVE ADMIN MUTATIONS (Firebase Storage + Firestore)
// =========================================================================

async function assertAuthorizedFirebaseAdmin(): Promise<{ uid: string; email: string }> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error(
      'Administrator authentication required. Please connect your authorized Google Admin account.'
    );
  }
  const authorized = await checkIsFirebaseAdmin(user);
  if (!authorized) {
    throw new Error(
      'Access denied: Your signed-in account does not have Firebase Administrator privileges.'
    );
  }
  return {
    uid: user.uid,
    email: clip(user.email || '', 160),
  };
}

function formatStorageUploadError(error: unknown): Error {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  if (code === 'storage/unauthorized') {
    return new Error(
      'Firebase Storage denied this upload (storage/unauthorized). Verify your Google Admin account is connected and storage.rules are deployed to your Firebase Storage bucket.'
    );
  }
  if (code === 'storage/canceled') {
    return new Error('APK upload was canceled.');
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return new Error(
      'Firebase Storage bucket is not initialized for this project. Enable Firebase Storage in the Firebase Console and deploy storage.rules.'
    );
  }
  if (code === 'storage/retry-limit-exceeded') {
    return new Error('Network timeout while uploading APK. Please retry on a stable connection.');
  }
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Uploads an Android APK to Firebase Storage under a version-specific path and creates
 * a draft release record in Firestore (/androidReleases/{releaseId}).
 * Does NOT update the active website configuration until explicitly published.
 */
export async function uploadAndroidApkRelease(
  params: UploadAndroidApkParams
): Promise<AndroidApkRelease> {
  const adminInfo = await assertAuthorizedFirebaseAdmin();

  const fileCheck = isValidApkFile(params.file);
  if (!fileCheck.valid) {
    throw new Error(fileCheck.reason || 'Invalid APK file.');
  }

  const version = clip(params.version, 40);
  if (!version) {
    throw new Error('Version number is required (e.g., 1.0.0).');
  }

  const appName = clip(params.appName || ANDROID_APP_NAME, 120) || ANDROID_APP_NAME;
  const releaseTitle = clip(params.releaseTitle, 160) || `${appName} v${version}`;
  const releaseNotes = clip(params.releaseNotes, 4000);

  const versionSlug = sanitizeStorageSegment(version.toLowerCase(), 'release', 40);
  const releaseId = toFirestoreSafeId(`apk-${versionSlug}-${Date.now()}`, 'apk');
  const rawBaseName = params.file.name.replace(/\.apk$/i, '');
  const safeFileName = `${sanitizeStorageSegment(rawBaseName, `artistocean-v${versionSlug}`, 140)}.apk`;
  const storagePath = `android-releases/v-${versionSlug}/${releaseId}-${safeFileName}`;

  const storageRef = ref(storage, storagePath);
  const uploadTask = uploadBytesResumable(storageRef, params.file, {
    contentType: 'application/vnd.android.package-archive',
    contentDisposition: `attachment; filename="${safeFileName}"`,
    customMetadata: {
      appName,
      version,
      releaseId,
      uploadedByUid: adminInfo.uid,
    },
  });

  params.onTaskCreated?.(uploadTask);

  const downloadUrl = await new Promise<string>((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const total = snapshot.totalBytes || params.file.size || 1;
        const pct = Math.min(100, Math.round((snapshot.bytesTransferred / total) * 100));
        params.onProgress?.(pct, snapshot.bytesTransferred, total);
      },
      (err) => {
        reject(formatStorageUploadError(err));
      },
      async () => {
        try {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(url);
        } catch (err) {
          reject(formatStorageUploadError(err));
        }
      }
    );
  });

  const uploadedAtIso = new Date().toISOString();
  const firestorePayload = {
    id: releaseId,
    appName,
    version,
    releaseTitle,
    releaseNotes,
    fileName: clip(params.file.name, 200) || safeFileName,
    fileSize: params.file.size,
    storagePath,
    downloadUrl,
    status: 'draft' as AndroidReleaseStatus,
    isPublished: false,
    downloadsEnabled: false,
    uploadedByUid: adminInfo.uid,
    uploadedByEmail: adminInfo.email,
    uploadedAtIso,
    publishedAtIso: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, ANDROID_RELEASES_COLLECTION, releaseId), firestorePayload);
  } catch (err) {
    // Clean up orphaned Storage binary if Firestore metadata write fails
    try {
      await deleteObject(storageRef);
    } catch {
      // ignore cleanup failure
    }
    handleFirestoreError(err, OperationType.CREATE, `${ANDROID_RELEASES_COLLECTION}/${releaseId}`);
  }

  return {
    id: releaseId,
    appName,
    version,
    releaseTitle,
    releaseNotes,
    fileName: firestorePayload.fileName,
    fileSize: firestorePayload.fileSize,
    storagePath,
    downloadUrl,
    status: 'draft',
    isPublished: false,
    downloadsEnabled: false,
    uploadedByUid: adminInfo.uid,
    uploadedByEmail: adminInfo.email,
    uploadedAtIso,
  };
}

/**
 * Atomically publishes a release, marks any previously published releases as unpublished,
 * and updates the active public configuration (/appConfig/android) with the new APK URL.
 */
export async function publishAndroidApkRelease(
  targetRelease: AndroidApkRelease,
  allReleases: AndroidApkRelease[],
  enableDownloads = true
): Promise<void> {
  const adminInfo = await assertAuthorizedFirebaseAdmin();
  const nowIso = new Date().toISOString();
  const batch = writeBatch(db);

  for (const rel of allReleases) {
    if (rel.id !== targetRelease.id && (rel.isPublished || rel.status === 'published')) {
      batch.update(doc(db, ANDROID_RELEASES_COLLECTION, rel.id), {
        status: 'unpublished',
        isPublished: false,
        downloadsEnabled: false,
        updatedAt: serverTimestamp(),
      });
    }
  }

  batch.update(doc(db, ANDROID_RELEASES_COLLECTION, targetRelease.id), {
    status: 'published',
    isPublished: true,
    downloadsEnabled: enableDownloads,
    publishedAtIso: nowIso,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, ANDROID_CONFIG_COLLECTION, ANDROID_CONFIG_DOC_ID), {
    id: ANDROID_CONFIG_DOC_ID,
    appName: clip(targetRelease.appName || ANDROID_APP_NAME, 120) || ANDROID_APP_NAME,
    activeReleaseId: targetRelease.id,
    version: clip(targetRelease.version, 40),
    releaseTitle: clip(targetRelease.releaseTitle, 160),
    releaseNotes: clip(targetRelease.releaseNotes, 4000),
    fileName: clip(targetRelease.fileName, 200),
    fileSize: Math.max(0, Number(targetRelease.fileSize) || 0),
    storagePath: clip(targetRelease.storagePath, 400),
    downloadUrl: enableDownloads ? clip(targetRelease.downloadUrl, 2000) : '',
    isPublished: true,
    downloadsEnabled: enableDownloads,
    uploadedAtIso: clip(targetRelease.uploadedAtIso, 40),
    publishedAtIso: nowIso,
    updatedByUid: adminInfo.uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${ANDROID_CONFIG_COLLECTION}/${ANDROID_CONFIG_DOC_ID}`);
  }
}

/**
 * Unpublishes the active release and clears the public download URL in /appConfig/android
 * while preserving the release record and binary in release history.
 */
export async function unpublishAndroidApkRelease(targetRelease: AndroidApkRelease): Promise<void> {
  const adminInfo = await assertAuthorizedFirebaseAdmin();
  const batch = writeBatch(db);

  batch.update(doc(db, ANDROID_RELEASES_COLLECTION, targetRelease.id), {
    status: 'unpublished',
    isPublished: false,
    downloadsEnabled: false,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, ANDROID_CONFIG_COLLECTION, ANDROID_CONFIG_DOC_ID), {
    id: ANDROID_CONFIG_DOC_ID,
    appName: clip(targetRelease.appName || ANDROID_APP_NAME, 120) || ANDROID_APP_NAME,
    activeReleaseId: '',
    version: '',
    releaseTitle: '',
    releaseNotes: '',
    fileName: '',
    fileSize: 0,
    storagePath: '',
    downloadUrl: '',
    isPublished: false,
    downloadsEnabled: false,
    uploadedAtIso: '',
    publishedAtIso: '',
    updatedByUid: adminInfo.uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${ANDROID_CONFIG_COLLECTION}/${ANDROID_CONFIG_DOC_ID}`);
  }
}

/**
 * Enables or disables public downloads for the currently published release.
 * When disabled, removes the downloadUrl from the public /appConfig/android doc;
 * when re-enabled, restores the downloadUrl from the published release metadata.
 */
export async function setAndroidDownloadsEnabled(
  activeRelease: AndroidApkRelease,
  enabled: boolean
): Promise<void> {
  const adminInfo = await assertAuthorizedFirebaseAdmin();
  if (!activeRelease.isPublished) {
    throw new Error('Publish a release before enabling public downloads.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, ANDROID_RELEASES_COLLECTION, activeRelease.id), {
    downloadsEnabled: enabled,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, ANDROID_CONFIG_COLLECTION, ANDROID_CONFIG_DOC_ID), {
    id: ANDROID_CONFIG_DOC_ID,
    appName: clip(activeRelease.appName || ANDROID_APP_NAME, 120) || ANDROID_APP_NAME,
    activeReleaseId: activeRelease.id,
    version: clip(activeRelease.version, 40),
    releaseTitle: clip(activeRelease.releaseTitle, 160),
    releaseNotes: clip(activeRelease.releaseNotes, 4000),
    fileName: clip(activeRelease.fileName, 200),
    fileSize: Math.max(0, Number(activeRelease.fileSize) || 0),
    storagePath: clip(activeRelease.storagePath, 400),
    downloadUrl: enabled ? clip(activeRelease.downloadUrl, 2000) : '',
    isPublished: true,
    downloadsEnabled: enabled,
    uploadedAtIso: clip(activeRelease.uploadedAtIso, 40),
    publishedAtIso: clip(activeRelease.publishedAtIso || new Date().toISOString(), 40),
    updatedByUid: adminInfo.uid,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${ANDROID_CONFIG_COLLECTION}/${ANDROID_CONFIG_DOC_ID}`);
  }
}

/**
 * Deletes an unpublished/draft APK release from both Firebase Storage and Firestore.
 * Refuses to delete the currently published release to avoid breaking live downloads.
 */
export async function deleteAndroidApkRelease(release: AndroidApkRelease): Promise<void> {
  await assertAuthorizedFirebaseAdmin();
  if (release.isPublished) {
    throw new Error(
      'Cannot delete the currently published APK release. Unpublish it or publish a different release first.'
    );
  }

  if (release.storagePath) {
    try {
      await deleteObject(ref(storage, release.storagePath));
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code !== 'storage/object-not-found') {
        throw formatStorageUploadError(err);
      }
    }
  }

  try {
    await deleteDoc(doc(db, ANDROID_RELEASES_COLLECTION, release.id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `${ANDROID_RELEASES_COLLECTION}/${release.id}`);
  }
}
