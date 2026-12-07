import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, Check, Link2 } from 'lucide-react';

const ELIGIBILITY_OPTIONS = [
  'Creative education (formal degree, guild apprentice, or conservatory)',
  'Public exhibition/showcase (galleries, festivals, published releases)',
  'Stage/performance (live concerts, theatre seasons, recitals)',
  'Established social/creative portfolio (proven body of original work)',
  'Other professional evidence (awards, media press, grant recipient)',
];

export const VerificationModal: React.FC = () => {
  const { activeModal, setActiveModal, applyForVerification } = useApp();

  const [selectedReasons, setSelectedReasons] = useState<string[]>([
    'Stage/performance (live concerts, theatre seasons, recitals)',
  ]);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');

  useEffect(() => {
    if (activeModal !== 'verification') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, setActiveModal]);

  if (activeModal !== 'verification') return null;

  const toggleReason = (opt: string) => {
    if (selectedReasons.includes(opt)) {
      setSelectedReasons(selectedReasons.filter((r) => r !== opt));
    } else {
      setSelectedReasons([...selectedReasons, opt]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedReasons.length === 0 || !evidenceNotes.trim()) return;

    applyForVerification(selectedReasons, evidenceNotes, evidenceUrl);
    setActiveModal(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Identity Verification"
        className="ao-modal-card w-full max-w-lg text-slate-900"
      >
        <div className="ao-card-ribbon" aria-hidden="true" />

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3 border-b border-stone-200/80 pb-4 mb-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF8F4] text-[#0E7490] border border-stone-200/90 shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="fredericka-the-great-regular font-fredericka text-2xl font-normal text-[#0B556A] leading-tight">
                  Identity Verification
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Peer credibility and official authenticity seal on Artistocean
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="rounded-xl p-1.5 text-slate-500 hover:bg-[#FAF8F4] hover:text-[#0B1E38] transition-colors cursor-pointer"
              aria-label="Close verification modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#0B1E38] mb-2">
                Why are you eligible for verification? (Select all that apply)
              </label>
              <div className="space-y-2">
                {ELIGIBILITY_OPTIONS.map((opt) => {
                  const isSelected = selectedReasons.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleReason(opt)}
                      className={`w-full flex items-start gap-2.5 p-3 rounded-xl border text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#0E7490] bg-sky-50/60 text-[#0B1E38] font-medium'
                          : 'border-stone-200/90 bg-[#FAF8F4]/80 text-slate-700 hover:border-stone-300'
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'border-[#0B1E38] bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text'
                            : 'border-stone-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      </div>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1E38] mb-1.5">
                Professional Evidence &amp; Portfolio Notes
              </label>
              <textarea
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                rows={3}
                placeholder="Cite your past concerts, institutional training, gallery exhibitions, discography, or notable reviews..."
                className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B1E38] mb-1.5">
                Evidence Link (Optional)
              </label>
              <div className="relative">
                <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="url"
                  value={evidenceUrl}
                  onChange={(e) => setEvidenceUrl(e.target.value)}
                  placeholder="https://... (Press coverage, concert listing, or gallery catalog)"
                  className="w-full rounded-xl border border-stone-300 bg-white pl-10 pr-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#0E7490]/15"
                />
              </div>
            </div>

            <div className="pt-3.5 border-t border-stone-200/80 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                Reviewed by Artistocean curators in ~24h
              </span>

              <button
                type="submit"
                disabled={selectedReasons.length === 0 || !evidenceNotes.trim()}
                className="ao-btn-navy inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Submit Application</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
