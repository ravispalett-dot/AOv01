import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileWarning,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS,
  type ArtopediaArtFormRecord,
  type ArtopediaCopyrightComplaint,
  type ArtopediaCopyrightComplaintStatus,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import { ArtopediaArtFormMedia } from '../../artopedia/ArtopediaArtFormMedia';

interface Props {
  complaints: ArtopediaCopyrightComplaint[];
  artForms: ArtopediaArtFormRecord[];
  loading: boolean;
  onBackToList: () => void;
  onRefreshComplaints: () => Promise<void>;
  onRecordUpdated: (updated: ArtopediaArtFormRecord, message: string) => Promise<void>;
  onOpenFindImagesForComplaint: (record: ArtopediaArtFormRecord, complaintId: string) => void;
  onSuccess: (message: string) => void;
  onError: (message: string) => void;
}

const STATUS_LABELS: Record<ArtopediaCopyrightComplaintStatus, string> = {
  open: 'Open',
  under_review: 'Under Review',
  image_removed: 'Image Removed',
  image_replaced: 'Image Replaced',
  dismissed: 'Dismissed',
};

const STATUS_BADGE_CLASSES: Record<ArtopediaCopyrightComplaintStatus, string> = {
  open: 'border-red-300 bg-red-50 text-red-800',
  under_review: 'border-amber-300 bg-amber-50 text-amber-900',
  image_removed: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  image_replaced: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  dismissed: 'border-slate-300 bg-slate-100 text-slate-700',
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function isSafeHref(value: string): boolean {
  return /^https?:\/\//i.test(value) || value.startsWith('/');
}

export const ArtopediaCopyrightComplaintsPanel: React.FC<Props> = ({
  complaints,
  artForms,
  loading,
  onBackToList,
  onRefreshComplaints,
  onRecordUpdated,
  onOpenFindImagesForComplaint,
  onSuccess,
  onError,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notesById, setNotesById] = useState<Record<string, string>>({});

  const artFormMap = new Map<string, ArtopediaArtFormRecord>(artForms.map((a) => [a.id, a]));

  const handleRemoveImage = async (complaint: ArtopediaCopyrightComplaint) => {
    try {
      setBusyId(complaint.id);
      const res = await artopediaCmsApi.updateAdminCopyrightComplaint(complaint.id, {
        action: 'remove_image',
        resolutionNote: notesById[complaint.id]?.trim() || undefined,
      });
      if (res.artForm) {
        await onRecordUpdated(
          res.artForm,
          `Removed cover image from "${res.artForm.name}" and resolved copyright report ${complaint.id}.`
        );
      } else {
        onSuccess(`Marked copyright report ${complaint.id} as Image Removed.`);
      }
      await onRefreshComplaints();
    } catch (err: any) {
      onError(err?.message || 'Unable to remove image for this report.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUploadReplacement = async (
    complaint: ArtopediaCopyrightComplaint,
    linkedRecord: ArtopediaArtFormRecord,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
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
      setBusyId(complaint.id);
      const dataUrl = await readFileAsDataUrl(file);
      const uploaded = await artopediaCmsApi.uploadMedia({
        dataUrl,
        fileName: file.name,
        category: 'artwork_image',
        caption: `${linkedRecord.name} replacement visual`,
        copyrightOwner: 'Rights Holder (See Record)',
        licenceType: ARTOPEDIA_IMAGE_USAGE_STATUS_LABELS.copyright_status_unknown,
        permissionStatus: 'pending_clearance',
        altText: linkedRecord.coverImageAlt || `${linkedRecord.name} artwork`,
      });
      const updated = await artopediaCmsApi.updateAdminArtFormImages(linkedRecord.id, {
        coverImage: uploaded.asset.url,
        coverImageAlt: linkedRecord.coverImageAlt || `${linkedRecord.name} artwork`,
        imageStatus: 'image_available',
      });
      await artopediaCmsApi.updateAdminCopyrightComplaint(complaint.id, {
        status: 'image_replaced',
        resolutionNote:
          notesById[complaint.id]?.trim() ||
          `Cover image replaced with uploaded file "${file.name}".`,
      });
      await onRecordUpdated(
        updated.artForm,
        `Replaced image for "${linkedRecord.name}" and marked report ${complaint.id} resolved.`
      );
      await onRefreshComplaints();
    } catch (err: any) {
      onError(err?.message || 'Unable to upload replacement image.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateStatus = async (
    complaint: ArtopediaCopyrightComplaint,
    status: ArtopediaCopyrightComplaintStatus
  ) => {
    try {
      setBusyId(complaint.id);
      await artopediaCmsApi.updateAdminCopyrightComplaint(complaint.id, {
        status,
        resolutionNote: notesById[complaint.id]?.trim() || undefined,
      });
      await onRefreshComplaints();
      onSuccess(`Updated report ${complaint.id} to "${STATUS_LABELS[status]}".`);
    } catch (err: any) {
      onError(err?.message || 'Unable to update copyright report status.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Artopedia Copyright &amp; Image Concern Reports
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Review reports submitted by copyright owners or authorised representatives, and remove
            or replace reported images directly.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToList}
          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
        >
          Back to Art Forms Manager
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-500">
            Loading copyright reports…
          </div>
        ) : complaints.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <FileWarning className="h-7 w-7 text-slate-400 mx-auto" />
            <div className="text-sm font-semibold text-slate-800">
              No copyright reports submitted
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              When rights holders submit a report via the Copyright &amp; Educational Use Notice or
              image attribution link on Artopedia, it will appear here for review.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {complaints.map((complaint) => {
              const linkedRecord = complaint.recordId
                ? artFormMap.get(complaint.recordId)
                : artForms.find(
                    (a) => a.name.toLowerCase() === complaint.recordName.toLowerCase()
                  );
              const isBusy = busyId === complaint.id;
              const noteVal =
                notesById[complaint.id] !== undefined
                  ? notesById[complaint.id]
                  : complaint.resolutionNote || '';

              return (
                <div key={complaint.id} className="p-5 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4 min-w-0">
                      {linkedRecord && (
                        <div className="h-16 w-24 rounded-lg overflow-hidden border border-slate-200 bg-[#ECE8E0] shrink-0">
                          <ArtopediaArtFormMedia
                            src={linkedRecord.coverImage}
                            alt={linkedRecord.coverImageAlt}
                            title={linkedRecord.name}
                            compact
                          />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-slate-500">
                            {complaint.id}
                          </span>
                          <span
                            className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                              STATUS_BADGE_CLASSES[complaint.status]
                            }`}
                          >
                            {STATUS_LABELS[complaint.status]}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            Submitted {complaint.createdAt.slice(0, 10)}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Record: {complaint.recordName}
                          {linkedRecord ? (
                            <span className="ml-2 text-xs font-normal text-emerald-700">
                              (Linked · {linkedRecord.publicationStatus})
                            </span>
                          ) : (
                            <span className="ml-2 text-xs font-normal text-slate-500">
                              (No exact record matched)
                            </span>
                          )}
                        </h3>
                        <div className="text-xs text-slate-700 break-all">
                          <span className="font-semibold">Image / Page Link:</span>{' '}
                          {isSafeHref(complaint.imageUrlOrPageLink) ? (
                            <a
                              href={complaint.imageUrlOrPageLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#0E7490] hover:underline"
                            >
                              <span>{complaint.imageUrlOrPageLink}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </a>
                          ) : (
                            <span>{complaint.imageUrlOrPageLink}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-700">
                          <span className="font-semibold">Contact:</span> {complaint.contactInfo}
                        </div>
                        {complaint.proofOfOwnership && (
                          <div className="text-xs text-slate-700">
                            <span className="font-semibold">Proof of Ownership / Authority:</span>{' '}
                            {complaint.proofOfOwnership}
                          </div>
                        )}
                        <p className="text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 mt-1.5 leading-relaxed">
                          {complaint.concernDescription}
                        </p>
                        {complaint.resolvedBy && complaint.resolvedAt && (
                          <div className="text-[11px] text-slate-500">
                            Last reviewed by {complaint.resolvedBy} on{' '}
                            {complaint.resolvedAt.slice(0, 10)}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Resolution Note & Actions */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) =>
                        setNotesById((prev) => ({ ...prev, [complaint.id]: e.target.value }))
                      }
                      placeholder="Optional editorial resolution note…"
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-[#0B1E38]"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {linkedRecord && linkedRecord.coverImage && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleRemoveImage(complaint)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 hover:bg-red-800 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove Image</span>
                        </button>
                      )}
                      {linkedRecord && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              onOpenFindImagesForComplaint(linkedRecord, complaint.id)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0E7490] bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 text-xs font-semibold text-[#0E7490] cursor-pointer disabled:opacity-50"
                          >
                            <Search className="h-3.5 w-3.5" />
                            <span>Replace via Find Images</span>
                          </button>
                          <label
                            className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer ${
                              isBusy ? 'opacity-50 pointer-events-none' : ''
                            }`}
                          >
                            <Upload className="h-3.5 w-3.5" />
                            <span>Upload Replacement</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) =>
                                handleUploadReplacement(complaint, linkedRecord, e)
                              }
                              disabled={isBusy}
                              className="hidden"
                            />
                          </label>
                        </>
                      )}
                      {complaint.status === 'open' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdateStatus(complaint, 'under_review')}
                          className="rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1.5 text-xs font-semibold text-amber-900 cursor-pointer disabled:opacity-50"
                        >
                          Mark Under Review
                        </button>
                      )}
                      {complaint.status !== 'dismissed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdateStatus(complaint, 'dismissed')}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Dismiss</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
