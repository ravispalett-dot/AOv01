import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FileWarning, Scale, X } from 'lucide-react';
import { ARTOPEDIA_COPYRIGHT_NOTICE_PARAGRAPHS } from '../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../services/artopediaCmsApi';

interface Props {
  initialTab?: 'notice' | 'report';
  recordId?: string;
  recordName?: string;
  imageUrlOrPageLink?: string;
  onClose: () => void;
}

export const ArtopediaCopyrightNoticeModal: React.FC<Props> = ({
  initialTab = 'notice',
  recordId,
  recordName = '',
  imageUrlOrPageLink = '',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'notice' | 'report'>(initialTab);
  const [formRecordName, setFormRecordName] = useState(recordName);
  const [formImageLink, setFormImageLink] = useState(imageUrlOrPageLink);
  const [proofOfOwnership, setProofOfOwnership] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [concernDescription, setConcernDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!formRecordName.trim()) {
      setErrorMsg('Please enter the Artopedia record name.');
      return;
    }
    if (!formImageLink.trim()) {
      setErrorMsg('Please provide the image URL or Artopedia page link.');
      return;
    }
    if (!contactInfo.trim()) {
      setErrorMsg('Please provide your contact information so we can respond.');
      return;
    }
    if (!concernDescription.trim()) {
      setErrorMsg('Please describe your copyright or attribution concern.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await artopediaCmsApi.submitCopyrightComplaint({
        recordId: recordId || undefined,
        recordName: formRecordName.trim(),
        imageUrlOrPageLink: formImageLink.trim(),
        proofOfOwnership: proofOfOwnership.trim() || undefined,
        contactInfo: contactInfo.trim(),
        concernDescription: concernDescription.trim(),
      });
      setSubmittedRef(res.complaint.id);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to submit your report right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="artopedia-copyright-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-2xl text-[#0B1E38]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-[#F8F6F1] px-5 py-4">
          <div className="space-y-1">
            <h2
              id="artopedia-copyright-modal-title"
              className="text-base sm:text-lg font-bold text-[#0B1E38]"
            >
              Copyright &amp; Educational Use Notice
            </h2>
            <p className="text-xs text-stone-600">
              Artopedia cultural documentation notice and rights-holder reporting process.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close copyright notice dialog"
            className="rounded-lg border border-stone-300 bg-white p-1.5 text-stone-600 hover:text-[#0B1E38] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex border-b border-stone-200 bg-white px-5 pt-2 gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('notice')}
            className={`inline-flex items-center gap-1.5 pb-2.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'notice'
                ? 'border-[#0B1E38] text-[#0B1E38]'
                : 'border-transparent text-stone-500 hover:text-[#0B1E38]'
            }`}
          >
            <Scale className="h-3.5 w-3.5" />
            <span>Copyright &amp; Educational Use Notice</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`inline-flex items-center gap-1.5 pb-2.5 text-xs font-semibold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'report'
                ? 'border-[#0B1E38] text-[#0B1E38]'
                : 'border-transparent text-stone-500 hover:text-[#0B1E38]'
            }`}
          >
            <FileWarning className="h-3.5 w-3.5" />
            <span>Report an Image Concern</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {activeTab === 'notice' ? (
            <div className="space-y-4">
              <div className="space-y-3.5 text-sm text-stone-700 leading-relaxed">
                {ARTOPEDIA_COPYRIGHT_NOTICE_PARAGRAPHS.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-stone-500">
                  Are you a copyright owner or authorised representative?
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('report')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  <FileWarning className="h-3.5 w-3.5" />
                  <span>Report an Image</span>
                </button>
              </div>
            </div>
          ) : submittedRef ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
              <CheckCircle2 className="h-8 w-8 text-emerald-700 mx-auto" />
              <h3 className="text-base font-bold text-emerald-950">Copyright Report Received</h3>
              <p className="text-xs text-emerald-900 leading-relaxed max-w-md mx-auto">
                Thank you for contacting Artopedia. Your report (reference{' '}
                <strong className="font-mono">{submittedRef}</strong>) has been logged for editorial
                review. Our administrators will review the details and take appropriate action,
                including updating attribution or removing or replacing the image where warranted.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-stone-600 leading-relaxed">
                If you are a copyright owner or authorised representative and believe an image on
                Artopedia has been used improperly or needs attribution updated, please share the
                details below.
              </p>

              {errorMsg && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Artopedia Record Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formRecordName}
                    onChange={(e) => setFormRecordName(e.target.value)}
                    placeholder="e.g. Madhubani Painting"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-800 mb-1">
                    Image URL or Page Link *
                  </label>
                  <input
                    type="text"
                    required
                    value={formImageLink}
                    onChange={(e) => setFormImageLink(e.target.value)}
                    placeholder="https://… or /art-encyclopedia/…"
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-[#0B1E38]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-800 mb-1">
                  Contact Information * (Name, Email, or Organisation)
                </label>
                <input
                  type="text"
                  required
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="e.g. Jane Doe — jane@example.com"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-800 mb-1">
                  Proof of Ownership or Authority (where available)
                </label>
                <input
                  type="text"
                  value={proofOfOwnership}
                  onChange={(e) => setProofOfOwnership(e.target.value)}
                  placeholder="Link to original publication, portfolio, copyright registration, or representative details"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-800 mb-1">
                  Description of the Concern *
                </label>
                <textarea
                  rows={4}
                  required
                  value={concernDescription}
                  onChange={(e) => setConcernDescription(e.target.value)}
                  placeholder="Describe your concern and whether you are requesting attribution correction, replacement, or removal."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs text-stone-900 focus:outline-none focus:border-[#0B1E38]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onClose}
                  className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting…' : 'Submit Report'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
