import { resolveSafeImageUrl } from "../../../utils/resolveSafeImageUrl";
import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS,
  ARTOPEDIA_UNKNOWN_COPYRIGHT_CONFIRMATION,
  type ArtopediaArtFormRecord,
  type ArtopediaImageSearchCandidate,
  type ArtopediaImageUsageStatus,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';

interface Props {
  record: ArtopediaArtFormRecord;
  onClose: () => void;
  onRecordUpdated: (updated: ArtopediaArtFormRecord, message: string) => Promise<void> | void;
  onError: (message: string) => void;
}

const IMAGE_USAGE_STATUS_OPTIONS: ArtopediaImageUsageStatus[] = [
  'licensed_permission_granted',
  'public_domain',
  'creative_commons',
  'attribution_required',
  'copyright_status_unknown',
  'permission_pending',
];

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export const ArtopediaImageFinderModal: React.FC<Props> = ({
  record,
  onClose,
  onRecordUpdated,
  onError,
}) => {
  const initialQuery =
    record.coverImageSearchQuery || record.coverImageVisualBrief || record.name || '';
  const hasImportedQuery = Boolean(record.coverImageSearchQuery || record.coverImageVisualBrief);

  const [query, setQuery] = useState(initialQuery);
  const [effectiveQuery, setEffectiveQuery] = useState('');
  const [usedFallbackQuery, setUsedFallbackQuery] = useState(false);
  const [candidates, setCandidates] = useState<ArtopediaImageSearchCandidate[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [failedPreviewIds, setFailedPreviewIds] = useState<Record<string, boolean>>({});

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [altText, setAltText] = useState(
    record.coverImageAlt || `${record.name} representative image`
  );

  // Editable Image Source & Copyright Status fields (never fabricated)
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceWebsite, setSourceWebsite] = useState('');
  const [creator, setCreator] = useState('');
  const [usageStatus, setUsageStatus] = useState<ArtopediaImageUsageStatus>(
    'copyright_status_unknown'
  );
  const [licence, setLicence] = useState('');
  const [attributionText, setAttributionText] = useState('');
  const [acknowledgeUnknownCopyright, setAcknowledgeUnknownCopyright] = useState(false);

  const [assigningTarget, setAssigningTarget] = useState<'cover' | 'gallery' | null>(null);
  const [uploadingLocal, setUploadingLocal] = useState(false);

  const selectedCandidate = candidates.find((c) => c.id === selectedId) || null;

  const selectCandidate = (candidate: ArtopediaImageSearchCandidate) => {
    setSelectedId(candidate.id);
    setSourceUrl(candidate.sourceUrl || '');
    setSourceWebsite(candidate.sourceWebsite || '');
    setCreator(candidate.creator || '');
    setUsageStatus(candidate.usageStatus || 'copyright_status_unknown');
    setLicence(candidate.licence || '');
    setAttributionText(candidate.attributionText || '');
    setAcknowledgeUnknownCopyright(false);
  };

  const runSearch = useCallback(
    async (searchText: string) => {
      const trimmed = searchText.trim();
      if (!trimmed) {
        setSearchError('Enter a search query to find representative images.');
        return;
      }
      setSearching(true);
      setSearchError(null);
      setWarnings([]);
      setSelectedId(null);
      setFailedPreviewIds({});
      try {
        const res = await artopediaCmsApi.searchAdminArtFormImages({
          query: trimmed,
          recordId: record.id,
          limit: 12,
        });
        setCandidates(res.candidates || []);
        setEffectiveQuery(res.effectiveQuery || trimmed);
        setUsedFallbackQuery(Boolean(res.usedFallbackQuery));
        setWarnings(res.warnings || []);
      } catch (err: any) {
        setCandidates([]);
        setSearchError(err?.message || 'Unable to search representative images right now.');
      } finally {
        setSearching(false);
      }
    },
    [record.id]
  );

  useEffect(() => {
    if (initialQuery.trim()) {
      runSearch(initialQuery);
    }
  }, [initialQuery, runSearch]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !assigningTarget && !uploadingLocal) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, assigningTarget, uploadingLocal]);

  const requiresUnknownAck = usageStatus === 'copyright_status_unknown';

  const handleAssignCandidate = async (target: 'cover' | 'gallery') => {
    if (!selectedCandidate) return;
    if (requiresUnknownAck && !acknowledgeUnknownCopyright) {
      onError(
        'Please acknowledge the Copyright Status Unknown educational reference notice before assigning.'
      );
      return;
    }
    try {
      setAssigningTarget(target);
      const res = await artopediaCmsApi.assignAdminArtFormImageCandidate(record.id, {
        candidateId: selectedCandidate.id,
        altText: altText.trim() || `${record.name} — ${selectedCandidate.title}`,
        target,
        sourceUrl: sourceUrl.trim() || undefined,
        sourceWebsite: sourceWebsite.trim() || undefined,
        creator: creator.trim() || undefined,
        usageStatus,
        licence: licence.trim() || undefined,
        attributionText: attributionText.trim() || undefined,
        acknowledgeUnknownCopyright: requiresUnknownAck ? acknowledgeUnknownCopyright : undefined,
      });
      const usageLabel = ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[usageStatus];
      const message =
        target === 'gallery'
          ? `Added image to "${record.name}" gallery (${usageLabel}; status preserved: ${res.artForm.publicationStatus}).`
          : `Saved cover image for "${record.name}" (${usageLabel}; status preserved: ${res.artForm.publicationStatus}).`;
      await onRecordUpdated(res.artForm, message);
      if (target === 'cover') {
        onClose();
      }
    } catch (err: any) {
      onError(err?.message || 'Could not assign the selected image.');
    } finally {
      setAssigningTarget(null);
    }
  };

  const handleUploadOwnImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      onError('Please upload a JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError('Image must be under 5 MB.');
      return;
    }

    try {
      setUploadingLocal(true);
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await artopediaCmsApi.uploadMedia({
        dataUrl,
        fileName: file.name,
        category: 'artwork_image',
        caption: `${record.name} representative visual`,
        creatorOrPhotographer: creator.trim() || undefined,
        copyrightOwner: creator.trim() || 'Rights Holder (Unverified)',
        licenceType: ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
        permissionStatus: 'pending_clearance',
        altText: altText.trim() || `${record.name} representative artwork`,
      });
      const updated = await artopediaCmsApi.updateAdminArtFormImages(record.id, {
        coverImage: uploaded.asset.url,
        coverImageAlt: altText.trim() || uploaded.asset.altText || `${record.name} artwork`,
        imageStatus: 'image_available',
      });
      await onRecordUpdated(
        updated.artForm,
        `Uploaded your cover image for "${record.name}" (status preserved: ${updated.artForm.publicationStatus}). You can add source and copyright status in Edit.`
      );
      onClose();
    } catch (err: any) {
      onError(err?.message || 'Failed to upload image from your computer.');
    } finally {
      setUploadingLocal(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artopedia-image-finder-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3
                id="artopedia-image-finder-title"
                className="text-base font-bold text-slate-900 truncate"
              >
                Find Representative Images — {record.name}
              </h3>
              <span
                className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                  record.publicationStatus === 'published'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                {record.publicationStatus === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Search representative educational reference images, record source details and copyright
              status honestly, and save a copy to ArtistOcean media storage. Existing publication
              status is preserved.
            </p>
          </div>
          <button
            type="button"
            disabled={Boolean(assigningTarget) || uploadingLocal}
            onClick={onClose}
            aria-label="Close image finder"
            className="rounded-lg border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="border-b border-slate-200 bg-white px-5 py-3 space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch(query);
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by art form, region, technique, or visual subject…"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
              />
            </div>
            <button
              type="submit"
              disabled={searching || Boolean(assigningTarget) || uploadingLocal}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50 shrink-0"
            >
              {searching ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Search className="h-3.5 w-3.5" />
              )}
              <span>{searching ? 'Searching…' : 'Search Images'}</span>
            </button>
            <label
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer shrink-0 ${
                uploadingLocal ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingLocal ? 'Uploading…' : 'Upload Own Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUploadOwnImage}
                disabled={uploadingLocal || Boolean(assigningTarget)}
                className="hidden"
              />
            </label>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-2">
              {hasImportedQuery && (
                <span>
                  Pre-filled from imported{' '}
                  <code className="font-mono text-slate-800">image_search_query</code> (used for
                  search only, never as an image URL).
                </span>
              )}
              {usedFallbackQuery && effectiveQuery && (
                <span className="rounded border border-cyan-200 bg-cyan-50 px-2 py-0.5 font-medium text-[#0E7490]">
                  Broadened search to &ldquo;{effectiveQuery}&rdquo;
                </span>
              )}
            </div>
            {hasImportedQuery && query.trim().toLowerCase() !== record.name.trim().toLowerCase() && (
              <button
                type="button"
                onClick={() => {
                  setQuery(record.name);
                  runSearch(record.name);
                }}
                className="text-[#0E7490] font-semibold hover:underline cursor-pointer"
              >
                Search by record name (&ldquo;{record.name}&rdquo;)
              </button>
            )}
          </div>
        </div>

        {/* Results Grid */}
        <div className="flex-1 overflow-y-auto px-5 py-4 bg-slate-50/60">
          {warnings.length > 0 && (
            <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {warnings.join(' ')}
            </div>
          )}

          {searching ? (
            <div className="flex flex-col items-center justify-center py-14 text-slate-500 space-y-2">
              <Loader2 className="h-6 w-6 animate-spin text-[#0B1E38]" />
              <div className="text-xs font-medium">Searching Wikimedia Commons &amp; Openverse…</div>
            </div>
          ) : searchError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center space-y-2">
              <AlertTriangle className="h-6 w-6 text-red-600 mx-auto" />
              <div className="text-sm font-semibold text-red-900">{searchError}</div>
              <p className="text-xs text-red-700">
                Try refining your search keywords or upload an image directly from your computer.
              </p>
            </div>
          ) : candidates.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <ImageIcon className="h-7 w-7 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-slate-800">
                No image candidates matched &ldquo;{query}&rdquo;
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try shorter keywords (for example the art form name and region), or use &ldquo;Upload
                Own Image&rdquo; above to add a local file.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {candidates.map((candidate) => {
                const isSelected = selectedId === candidate.id;
                const isUnverified = candidate.rightsStatus === 'unverified';
                const previewFailed = Boolean(failedPreviewIds[candidate.id]);
                const usageLabel =
                  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[candidate.usageStatus] ||
                  'Copyright Status Unknown';

                return (
                  <div
                    key={candidate.id}
                    onClick={() => selectCandidate(candidate)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectCandidate(candidate);
                      }
                    }}
                    className={`flex flex-col rounded-xl border bg-white overflow-hidden transition-all cursor-pointer text-left ${
                      isSelected
                        ? 'border-[#0B1E38] ring-2 ring-[#0B1E38]/20 shadow-md'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <div className="relative aspect-[4/3] w-full bg-[#ECE8E0] overflow-hidden border-b border-slate-200">
                      {!previewFailed ? (
                        <img
                          src={resolveSafeImageUrl(candidate.previewUrl)}
                          alt={candidate.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedPreviewIds((prev) => ({ ...prev, [candidate.id]: true }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex flex-col items-center justify-center text-slate-500 text-xs px-3 text-center">
                          <ImageIcon className="h-5 w-5 mb-1 text-slate-400" />
                          <span>Preview unavailable</span>
                        </div>
                      )}

                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        {isUnverified ? (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50/95 px-2 py-0.5 text-[10px] font-bold text-amber-900 shadow-sm">
                            <ShieldAlert className="h-3 w-3 shrink-0" />
                            <span>{usageLabel}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-emerald-50/95 px-2 py-0.5 text-[10px] font-bold text-emerald-900 shadow-sm">
                            <ShieldCheck className="h-3 w-3 shrink-0" />
                            <span>{usageLabel}</span>
                          </span>
                        )}
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 rounded-full bg-[#0B1E38] text-white p-1 shadow">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="text-xs font-bold text-slate-900 line-clamp-2">
                          {candidate.title}
                        </div>
                        {candidate.creator && (
                          <div className="text-[11px] text-slate-600 line-clamp-1">
                            <span className="font-semibold text-slate-700">Creator:</span>{' '}
                            {candidate.creator}
                          </div>
                        )}
                        <div className="text-[11px] text-slate-600 line-clamp-1">
                          <span className="font-semibold text-slate-700">Rights / Licence:</span>{' '}
                          {candidate.licence ? `${usageLabel} (${candidate.licence})` : usageLabel}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-[11px]">
                        <span className="text-slate-500 truncate">
                          {candidate.sourceWebsite ||
                            (candidate.provider === 'wikimedia_commons'
                              ? 'commons.wikimedia.org'
                              : 'openverse.org')}
                          {candidate.width && candidate.height
                            ? ` · ${candidate.width}×${candidate.height}`
                            : ''}
                        </span>
                        <a
                          href={candidate.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-semibold text-[#0E7490] hover:underline shrink-0"
                        >
                          <span>Source</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Selection, Source Information & Assignment Footer */}
        <div className="border-t border-slate-200 bg-white px-5 py-3.5 space-y-3 max-h-[46vh] overflow-y-auto">
          {selectedCandidate ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Copyright / Licence Status *
                  </label>
                  <select
                    value={usageStatus}
                    onChange={(e) => {
                      setUsageStatus(e.target.value as ArtopediaImageUsageStatus);
                      setAcknowledgeUnknownCopyright(false);
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  >
                    {IMAGE_USAGE_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS[opt]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Image Source URL
                  </label>
                  <input
                    type="url"
                    value={sourceUrl}
                    onChange={(e) => setSourceUrl(e.target.value)}
                    placeholder="https://…"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Source Website
                  </label>
                  <input
                    type="text"
                    value={sourceWebsite}
                    onChange={(e) => setSourceWebsite(e.target.value)}
                    placeholder="e.g. commons.wikimedia.org"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Original Creator (if known)
                  </label>
                  <input
                    type="text"
                    value={creator}
                    onChange={(e) => setCreator(e.target.value)}
                    placeholder="Leave blank if unknown"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Attribution Text (if available)
                  </label>
                  <input
                    type="text"
                    value={attributionText}
                    onChange={(e) => setAttributionText(e.target.value)}
                    placeholder="Optional credit line"
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Image Alt Text
                  </label>
                  <input
                    type="text"
                    value={altText}
                    onChange={(e) => setAltText(e.target.value)}
                    placeholder={`Descriptive alt text for ${record.name}`}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>
              </div>

              {requiresUnknownAck && (
                <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 space-y-2 text-xs text-amber-950">
                  <div className="flex items-start gap-2">
                    <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{ARTOPEDIA_UNKNOWN_COPYRIGHT_CONFIRMATION}</p>
                  </div>
                  <label className="flex items-center gap-2 pl-6 font-semibold text-amber-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acknowledgeUnknownCopyright}
                      onChange={(e) => setAcknowledgeUnknownCopyright(e.target.checked)}
                      className="accent-[#0B1E38]"
                    />
                    <span>
                      I acknowledge this notice and confirm this image is appropriate for
                      educational reference use.
                    </span>
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500">
                  Unverified images are never labelled copyright-free and will not be auto-published.
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={
                      Boolean(assigningTarget) ||
                      uploadingLocal ||
                      (requiresUnknownAck && !acknowledgeUnknownCopyright)
                    }
                    onClick={() => handleAssignCandidate('gallery')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    {assigningTarget === 'gallery' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    <span>{assigningTarget === 'gallery' ? 'Saving…' : 'Add to Gallery'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={
                      Boolean(assigningTarget) ||
                      uploadingLocal ||
                      (requiresUnknownAck && !acknowledgeUnknownCopyright)
                    }
                    onClick={() => handleAssignCandidate('cover')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    {assigningTarget === 'cover' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {assigningTarget === 'cover'
                        ? 'Saving to Storage…'
                        : 'Assign as Cover Image'}
                    </span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Select an image candidate above to record source details and assign as cover or
                gallery visual, or upload your own image.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
