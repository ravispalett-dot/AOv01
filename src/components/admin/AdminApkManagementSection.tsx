import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { UploadTask } from 'firebase/storage';
import { useApp } from '../../context/AppContext';
import { formatAdminDateTime } from './adminTypes';
import {
  ANDROID_APP_NAME,
  type ActiveAndroidAppConfig,
  type AndroidApkRelease,
  deleteAndroidApkRelease,
  formatApkFileSize,
  isDownloadableActiveConfig,
  isValidApkFile,
  publishAndroidApkRelease,
  setAndroidDownloadsEnabled,
  subscribeActiveAndroidAppConfig,
  subscribeAndroidReleases,
  unpublishAndroidApkRelease,
  uploadAndroidApkRelease,
} from '../../services/androidAppService';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  Globe,
  HardDrive,
  History,
  Lock,
  Power,
  PowerOff,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';

export const AdminApkManagementSection: React.FC = () => {
  const { isAdmin, isFirebaseAdmin, signInAdminWithGoogle, showToast } = useApp();

  // Live Firestore state
  const [activeConfig, setActiveConfig] = useState<ActiveAndroidAppConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(true);
  const [releases, setReleases] = useState<AndroidApkRelease[]>([]);
  const [releasesLoading, setReleasesLoading] = useState(false);
  const [releasesError, setReleasesError] = useState<string | null>(null);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [appNameInput, setAppNameInput] = useState(ANDROID_APP_NAME);
  const [versionInput, setVersionInput] = useState('');
  const [releaseTitleInput, setReleaseTitleInput] = useState('');
  const [releaseNotesInput, setReleaseNotesInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadBytesLabel, setUploadBytesLabel] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  // Action & UI state
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [connectingAdmin, setConnectingAdmin] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeUploadTaskRef = useRef<UploadTask | null>(null);

  // Subscribe to public active release config (/appConfig/android)
  useEffect(() => {
    return subscribeActiveAndroidAppConfig(({ config, loading }) => {
      setActiveConfig(config);
      setConfigLoading(loading);
    });
  }, []);

  // Subscribe to admin-only release history (/androidReleases) once Firebase Admin is verified
  useEffect(() => {
    if (!isFirebaseAdmin) {
      setReleases([]);
      setReleasesLoading(false);
      setReleasesError(null);
      return;
    }

    setReleasesLoading(true);
    setReleasesError(null);
    const unsub = subscribeAndroidReleases(
      (items) => {
        setReleases(items);
        setReleasesLoading(false);
        setReleasesError(null);
      },
      (err) => {
        setReleasesLoading(false);
        setReleasesError(err.message || 'Unable to load Android release history from Firestore.');
      }
    );

    return () => unsub();
  }, [isFirebaseAdmin]);

  const activePublishedRelease = useMemo(() => {
    if (activeConfig?.activeReleaseId) {
      const matched = releases.find((r) => r.id === activeConfig.activeReleaseId);
      if (matched) return matched;
    }
    return releases.find((r) => r.isPublished) || null;
  }, [activeConfig, releases]);

  const isPublicDownloadLive = isDownloadableActiveConfig(activeConfig);

  const handleConnectFirebaseAdmin = async () => {
    setConnectingAdmin(true);
    setActionError(null);
    try {
      const res = await signInAdminWithGoogle();
      if (!res.ok && res.error) {
        setActionError(res.error);
      }
    } finally {
      setConnectingAdmin(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setUploadError(null);
    setUploadSuccess(null);

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const check = isValidApkFile(file);
    if (!check.valid) {
      setSelectedFile(null);
      setUploadError(check.reason || 'Only .apk files are supported.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setSelectedFile(file);

    // Pre-fill version if filename contains a semantic version pattern (e.g. v1.2.0 or 1.2.0)
    if (!versionInput.trim()) {
      const match = file.name.match(/v?(\d+\.\d+(?:\.\d+)?(?:-[a-zA-Z0-9]+)?)/i);
      if (match?.[1]) {
        setVersionInput(match[1]);
        if (!releaseTitleInput.trim()) {
          setReleaseTitleInput(`${appNameInput.trim() || ANDROID_APP_NAME} v${match[1]}`);
        }
      }
    }
  };

  const handleCancelUpload = () => {
    if (activeUploadTaskRef.current) {
      activeUploadTaskRef.current.cancel();
      activeUploadTaskRef.current = null;
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    setUploadSuccess(null);
    setActionError(null);

    if (!isAdmin || !isFirebaseAdmin) {
      setUploadError(
        'Authorized Firebase Administrator sign-in is required to upload APK packages.'
      );
      return;
    }

    const check = isValidApkFile(selectedFile);
    if (!check.valid || !selectedFile) {
      setUploadError(check.reason || 'Please select a valid .apk file.');
      return;
    }

    const trimmedVersion = versionInput.trim();
    if (!trimmedVersion) {
      setUploadError('Please enter a version number (for example, 1.0.0).');
      return;
    }

    const trimmedTitle = releaseTitleInput.trim();
    if (!trimmedTitle) {
      setUploadError('Please enter a release title.');
      return;
    }

    setIsUploading(true);
    setUploadPercent(0);
    setUploadBytesLabel(`0 B / ${formatApkFileSize(selectedFile.size)}`);

    try {
      const created = await uploadAndroidApkRelease({
        file: selectedFile,
        appName: appNameInput.trim() || ANDROID_APP_NAME,
        version: trimmedVersion,
        releaseTitle: trimmedTitle,
        releaseNotes: releaseNotesInput.trim(),
        onTaskCreated: (task) => {
          activeUploadTaskRef.current = task;
        },
        onProgress: (pct, transferred, total) => {
          setUploadPercent(pct);
          setUploadBytesLabel(
            `${formatApkFileSize(transferred)} / ${formatApkFileSize(total)}`
          );
        },
      });

      setUploadSuccess(
        `Uploaded ${created.fileName} (v${created.version}) to Firebase Storage as a draft. Click Publish below to make it live across the website.`
      );
      showToast(`APK v${created.version} uploaded to Firebase Storage.`);
      setSelectedFile(null);
      setVersionInput('');
      setReleaseTitleInput('');
      setReleaseNotesInput('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'APK upload failed. Please try again.';
      setUploadError(msg);
      showToast('APK upload failed.');
    } finally {
      activeUploadTaskRef.current = null;
      setIsUploading(false);
    }
  };

  const handlePublish = async (release: AndroidApkRelease) => {
    setActionError(null);
    setBusyActionId(`publish-${release.id}`);
    try {
      await publishAndroidApkRelease(release, releases, true);
      showToast(
        `Published v${release.version}. Header, Hero Banner, and Footer now serve this APK.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to publish APK release.';
      setActionError(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleUnpublish = async (release: AndroidApkRelease) => {
    setActionError(null);
    setBusyActionId(`unpublish-${release.id}`);
    try {
      await unpublishAndroidApkRelease(release);
      showToast('APK unpublished. Website download controls are now hidden.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to unpublish APK release.';
      setActionError(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleToggleDownloads = async (release: AndroidApkRelease, nextEnabled: boolean) => {
    setActionError(null);
    setBusyActionId(`toggle-${release.id}`);
    try {
      await setAndroidDownloadsEnabled(release, nextEnabled);
      showToast(
        nextEnabled
          ? 'Public APK downloads enabled across Header, Hero Banner, and Footer.'
          : 'Public APK downloads disabled across all website locations.'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to update download availability.';
      setActionError(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDelete = async (release: AndroidApkRelease) => {
    setActionError(null);
    setBusyActionId(`delete-${release.id}`);
    try {
      await deleteAndroidApkRelease(release);
      setConfirmDeleteId(null);
      showToast(`Deleted APK release v${release.version} from Storage and Firestore.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete APK release.';
      setActionError(msg);
    } finally {
      setBusyActionId(null);
    }
  };

  if (!isAdmin) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center space-y-2">
        <Lock className="h-7 w-7 text-rose-600 mx-auto" />
        <h3 className="text-sm font-bold text-rose-900">Administrator Access Required</h3>
        <p className="text-xs text-rose-700">
          Only authorized ArtistOcean administrators can access Android App Management.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Smartphone className="h-5 w-5 text-[#0A2566]" />
            <span>Android App Management</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Upload versioned .apk packages to Firebase Storage, publish releases to Firestore, and control live download links across Header, Hero Banner, and Footer.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              isPublicDownloadLive
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{isPublicDownloadLive ? 'Website Downloads Live' : 'Website Downloads Inactive'}</span>
          </span>
        </div>
      </div>

      {/* Firebase Admin Auth Gate Banner when Express Admin has not connected Google Cloud Admin */}
      {!isFirebaseAdmin && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950">
            <ShieldCheck className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Firebase Admin Verification Needed for APK Writes</p>
              <p className="text-amber-800 mt-0.5">
                Connect your authorized Google Admin account to upload APKs to Firebase Storage, publish or unpublish releases, and view full release history.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={connectingAdmin}
            onClick={handleConnectFirebaseAdmin}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-60 px-3.5 py-2 text-xs font-bold text-white shrink-0 cursor-pointer"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{connectingAdmin ? 'Verifying...' : 'Connect Cloud Admin (Google)'}</span>
          </button>
        </div>
      )}

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-rose-500 hover:text-rose-700 cursor-pointer"
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ================================================================= */}
      {/* A. CURRENT PUBLISHED APK OVERVIEW                                 */}
      {/* ================================================================= */}
      <section className="rounded-2xl border border-slate-200 bg-gradient-to-br from-[#071A48] via-[#0A2566] to-[#0B3954] p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-white/15">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-sky-300">
              Active Website Configuration · /appConfig/android
            </p>
            <h3 className="text-base font-bold text-white mt-0.5">
              Current Published Android APK
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                activeConfig?.isPublished
                  ? 'border-sky-400/40 bg-sky-400/15 text-sky-200'
                  : 'border-white/20 bg-white/10 text-slate-300'
              }`}
            >
              <span>{activeConfig?.isPublished ? 'Published' : 'Unpublished'}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${
                activeConfig?.isPublished && activeConfig?.downloadsEnabled
                  ? 'border-emerald-400/40 bg-emerald-400/15 text-emerald-200'
                  : 'border-amber-400/40 bg-amber-400/15 text-amber-200'
              }`}
            >
              <span>
                {activeConfig?.isPublished && activeConfig?.downloadsEnabled
                  ? 'Downloads Enabled'
                  : 'Downloads Disabled'}
              </span>
            </span>
          </div>
        </div>

        {configLoading ? (
          <div className="py-8 text-center text-xs text-sky-200 flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin" />
            <span>Loading active release configuration from Firestore...</span>
          </div>
        ) : activeConfig?.isPublished && activeConfig.version ? (
          <div className="pt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-sky-200/80 block">
                  App Name &amp; Version
                </span>
                <p className="text-sm font-bold text-white truncate">
                  {activeConfig.appName || ANDROID_APP_NAME}
                </p>
                <p className="text-xs font-mono text-sky-300">
                  v{activeConfig.version}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-sky-200/80 block">
                  APK Filename
                </span>
                <p
                  className="text-xs font-mono font-semibold text-white truncate"
                  title={activeConfig.fileName}
                >
                  {activeConfig.fileName}
                </p>
                <p className="text-xs text-sky-200/80 tabular-nums">
                  {formatApkFileSize(activeConfig.fileSize)}
                </p>
              </div>

              <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-sky-200/80 block">
                  Upload &amp; Publish Date
                </span>
                <p className="text-xs font-semibold text-white">
                  {formatAdminDateTime(activeConfig.uploadedAtIso)}
                </p>
                {activeConfig.publishedAtIso && (
                  <p className="text-[11px] text-sky-200/80">
                    Published {formatAdminDateTime(activeConfig.publishedAtIso)}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-white/[0.07] border border-white/10 p-3.5 space-y-1">
                <span className="text-[11px] uppercase tracking-wider text-sky-200/80 block">
                  Website Sync Status
                </span>
                <p className="text-xs font-semibold text-white">
                  Header · Hero Banner · Footer
                </p>
                <p className="text-[11px] text-sky-200/85">
                  {isPublicDownloadLive
                    ? 'All 3 download controls serving active APK URL'
                    : 'Download controls hidden while downloads are disabled'}
                </p>
              </div>
            </div>

            {activeConfig.releaseTitle && (
              <div className="rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-xs text-sky-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-white">{activeConfig.releaseTitle}</p>
                  {activeConfig.releaseNotes && (
                    <p className="text-sky-100/80 mt-0.5 line-clamp-2">
                      {activeConfig.releaseNotes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {isPublicDownloadLive && (
                    <a
                      href={activeConfig.downloadUrl}
                      download={activeConfig.fileName}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 hover:bg-sky-300 px-3 py-2 text-xs font-bold text-slate-950 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Test Download</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {isFirebaseAdmin && activePublishedRelease && (
                    <>
                      <button
                        type="button"
                        disabled={Boolean(busyActionId)}
                        onClick={() =>
                          handleToggleDownloads(
                            activePublishedRelease,
                            !activeConfig.downloadsEnabled
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                          activeConfig.downloadsEnabled
                            ? 'bg-amber-400/20 border border-amber-300/40 text-amber-200 hover:bg-amber-400/30'
                            : 'bg-emerald-400/20 border border-emerald-300/40 text-emerald-200 hover:bg-emerald-400/30'
                        }`}
                      >
                        {activeConfig.downloadsEnabled ? (
                          <>
                            <PowerOff className="h-3.5 w-3.5" />
                            <span>Disable Downloads</span>
                          </>
                        ) : (
                          <>
                            <Power className="h-3.5 w-3.5" />
                            <span>Enable Downloads</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(busyActionId)}
                        onClick={() => handleUnpublish(activePublishedRelease)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 px-3 py-2 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Unpublish</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="py-7 text-center space-y-1.5">
            <p className="text-sm font-bold text-white">No Android APK Currently Published</p>
            <p className="text-xs text-sky-200/80 max-w-lg mx-auto">
              Upload an .apk release below and click Publish. Until a release is published with downloads enabled, Android download controls are automatically hidden in the Header, Hero Banner, and Footer.
            </p>
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* B. UPLOAD NEW APK  +  C. RELEASE HISTORY & MANAGEMENT CONTROLS    */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* B. Upload New APK Card */}
        <section className="xl:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#0A2566]" />
              <span>Upload New APK</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Stored in a version-specific Firebase Storage path so previous releases are never overwritten.
            </p>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {/* .apk File Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Android Package File (.apk only) *
              </label>
              <div
                className={`relative rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                  selectedFile
                    ? 'border-[#0A2566]/50 bg-sky-50/50'
                    : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".apk,application/vnd.android.package-archive"
                  disabled={!isFirebaseAdmin || isUploading}
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Select Android APK file"
                />
                <FileArchive
                  className={`mx-auto h-7 w-7 mb-2 ${
                    selectedFile ? 'text-[#0A2566]' : 'text-slate-400'
                  }`}
                />
                <p className="text-xs font-bold text-slate-800 break-all">
                  {selectedFile ? selectedFile.name : 'Click to select or drop an .apk file'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  {selectedFile
                    ? `${formatApkFileSize(selectedFile.size)} ready for Firebase Storage upload`
                    : 'Accepts .apk packages up to 200 MB'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="apk-app-name" className="text-xs font-semibold text-slate-700 block">
                  App Name
                </label>
                <input
                  id="apk-app-name"
                  type="text"
                  maxLength={120}
                  disabled={!isFirebaseAdmin || isUploading}
                  value={appNameInput}
                  onChange={(e) => setAppNameInput(e.target.value)}
                  placeholder="ArtistOcean"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566] disabled:bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="apk-version" className="text-xs font-semibold text-slate-700 block">
                  Version Number *
                </label>
                <input
                  id="apk-version"
                  type="text"
                  required
                  maxLength={40}
                  disabled={!isFirebaseAdmin || isUploading}
                  value={versionInput}
                  onChange={(e) => setVersionInput(e.target.value)}
                  placeholder="e.g. 1.0.0"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-[#0A2566] disabled:bg-slate-50"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="apk-release-title" className="text-xs font-semibold text-slate-700 block">
                Release Title *
              </label>
              <input
                id="apk-release-title"
                type="text"
                required
                maxLength={160}
                disabled={!isFirebaseAdmin || isUploading}
                value={releaseTitleInput}
                onChange={(e) => setReleaseTitleInput(e.target.value)}
                placeholder="e.g. ArtistOcean v1.0.0 Android Launch"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566] disabled:bg-slate-50"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="apk-release-notes" className="text-xs font-semibold text-slate-700 block">
                Release Notes
              </label>
              <textarea
                id="apk-release-notes"
                rows={4}
                maxLength={4000}
                disabled={!isFirebaseAdmin || isUploading}
                value={releaseNotesInput}
                onChange={(e) => setReleaseNotesInput(e.target.value)}
                placeholder="List new features, fixes, and compatibility notes for this Android build..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566] leading-relaxed disabled:bg-slate-50"
              />
            </div>

            {/* Real Upload Progress Indicator */}
            {isUploading && (
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#0A2566]" />
                    <span>Uploading APK to Firebase Storage...</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#0A2566]">{uploadPercent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-[#0A2566] transition-all duration-200"
                    style={{ width: `${uploadPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span className="font-mono tabular-nums">{uploadBytesLabel}</span>
                  <button
                    type="button"
                    onClick={handleCancelUpload}
                    className="text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                  >
                    Cancel Upload
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{uploadError}</span>
              </div>
            )}

            {uploadSuccess && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!isFirebaseAdmin || isUploading || !selectedFile}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Uploading ({uploadPercent}%)...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Upload APK</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* C. Previous Releases & Management Controls */}
        <section className="xl:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <History className="h-4 w-4 text-[#0A2566]" />
                <span>Release History &amp; Publishing Controls</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                All uploaded versions are preserved in Firebase Storage. Publish any release to switch the live website APK instantly.
              </p>
            </div>
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-mono font-bold text-slate-700 shrink-0 tabular-nums">
              {releases.length} {releases.length === 1 ? 'Release' : 'Releases'}
            </span>
          </div>

          {!isFirebaseAdmin ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center space-y-2">
              <Lock className="h-6 w-6 text-slate-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-700">
                Connect your Google Admin account to view and manage previous APK releases.
              </p>
            </div>
          ) : releasesLoading ? (
            <div className="py-10 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin text-[#0A2566]" />
              <span>Loading release records from Firestore...</span>
            </div>
          ) : releasesError ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{releasesError}</span>
            </div>
          ) : releases.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center space-y-1.5">
              <HardDrive className="h-7 w-7 text-slate-400 mx-auto" />
              <p className="text-xs font-bold text-slate-700">No APK releases uploaded yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Upload your first signed Android .apk package using the form on the left. Once uploaded, you can publish it to enable live downloads.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {releases.map((rel) => {
                const isActive = rel.isPublished && activeConfig?.activeReleaseId === rel.id;
                const isBusy = Boolean(busyActionId);

                return (
                  <article
                    key={rel.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      isActive
                        ? 'border-sky-300 bg-sky-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-900">
                            {rel.releaseTitle}
                          </span>
                          <span className="rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-700">
                            v{rel.version}
                          </span>
                          {isActive ? (
                            <span className="rounded-md bg-[#0A2566] px-2 py-0.5 text-[11px] font-bold text-white">
                              Published · Active
                            </span>
                          ) : (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 capitalize">
                              {rel.status}
                            </span>
                          )}
                          {isActive && (
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                rel.downloadsEnabled
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {rel.downloadsEnabled ? 'Downloads Enabled' : 'Downloads Disabled'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600">
                          <span className="font-mono truncate max-w-[260px]" title={rel.fileName}>
                            {rel.fileName}
                          </span>
                          <span className="tabular-nums font-medium">
                            {formatApkFileSize(rel.fileSize)}
                          </span>
                          <span>Uploaded {formatAdminDateTime(rel.uploadedAtIso)}</span>
                        </div>

                        <p
                          className="text-[11px] font-mono text-slate-400 truncate"
                          title={rel.storagePath}
                        >
                          Storage: {rel.storagePath}
                        </p>

                        {rel.releaseNotes && (
                          <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line pt-1">
                            {rel.releaseNotes}
                          </p>
                        )}

                        <p className="text-[11px] text-slate-400">
                          Uploaded by {rel.uploadedByEmail || rel.uploadedByUid}
                          {rel.publishedAtIso
                            ? ` · Last published ${formatAdminDateTime(rel.publishedAtIso)}`
                            : ''}
                        </p>
                      </div>

                      {/* Row Controls */}
                      <div className="flex items-center gap-1.5 flex-wrap shrink-0 sm:flex-col sm:items-end">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {!isActive ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handlePublish(rel)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0A2566] hover:bg-[#071A48] disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer"
                            >
                              <Rocket className="h-3.5 w-3.5" />
                              <span>
                                {busyActionId === `publish-${rel.id}` ? 'Publishing...' : 'Publish'}
                              </span>
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  handleToggleDownloads(rel, !rel.downloadsEnabled)
                                }
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                                  rel.downloadsEnabled
                                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                    : 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                }`}
                              >
                                {rel.downloadsEnabled ? (
                                  <>
                                    <PowerOff className="h-3.5 w-3.5" />
                                    <span>Disable Downloads</span>
                                  </>
                                ) : (
                                  <>
                                    <Power className="h-3.5 w-3.5" />
                                    <span>Enable Downloads</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleUnpublish(rel)}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>Unpublish</span>
                              </button>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {rel.downloadUrl && (
                            <a
                              href={rel.downloadUrl}
                              download={rel.fileName}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                              title="Download this APK build directly"
                            >
                              <Download className="h-3 w-3" />
                              <span>APK</span>
                            </a>
                          )}

                          {!isActive && confirmDeleteId !== rel.id && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(rel.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-rose-700 disabled:opacity-40 cursor-pointer"
                              title="Delete archived release"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          )}

                          {confirmDeleteId === rel.id && (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleDelete(rel)}
                                className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer disabled:opacity-50"
                              >
                                {busyActionId === `delete-${rel.id}` ? 'Deleting...' : 'Confirm'}
                              </button>
                              <span className="text-rose-300">|</span>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-[11px] font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
