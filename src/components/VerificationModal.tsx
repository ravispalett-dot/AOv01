import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, ShieldCheck, Check, Link2, Sparkles } from 'lucide-react';

const ELIGIBILITY_OPTIONS = [
  'Creative education (formal degree, guild apprentice, or conservatory)',
  'Public exhibition/showcase (galleries, festivals, published releases)',
  'Stage/performance (live concerts, theatre seasons, recitals)',
  'Established social/creative portfolio (proven body of original work)',
  'Other professional evidence (awards, media press, grant recipient)',
];

export const VerificationModal: React.FC = () => {
  const { activeModal, setActiveModal, applyForVerification, activeProfile } = useApp();

  const [selectedReasons, setSelectedReasons] = useState<string[]>([
    'Stage/performance (live concerts, theatre seasons, recitals)',
  ]);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-lg flex items-center gap-1.5">
                Apply for Verified Artist Badge <span className="text-cyan-400 text-sm">🔵</span>
              </h2>
              <p className="text-xs text-neutral-400">
                Peer credibility and official authenticity on Artistocean
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-neutral-200 mb-2">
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
                    className={`w-full flex items-start gap-2.5 p-3 rounded-xl border text-left text-xs transition-colors ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-200'
                        : 'border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-neutral-700'
                    }`}
                  >
                    <div
                      className={`h-4 w-4 rounded mt-0.5 flex items-center justify-center border shrink-0 ${
                        isSelected
                          ? 'border-cyan-400 bg-cyan-500 text-black'
                          : 'border-neutral-700 bg-neutral-900'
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
            <label className="block text-xs font-semibold text-neutral-200 mb-1">
              Professional Evidence & Portfolio Notes
            </label>
            <textarea
              value={evidenceNotes}
              onChange={(e) => setEvidenceNotes(e.target.value)}
              rows={3}
              placeholder="Cite your past concerts, institutional training, gallery exhibitions, discography, or notable reviews..."
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-200 mb-1">
              Evidence Link (Optional)
            </label>
            <div className="relative">
              <Link2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
              <input
                type="url"
                value={evidenceUrl}
                onChange={(e) => setEvidenceUrl(e.target.value)}
                placeholder="https://... (Press coverage, concert listing, or gallery catalog)"
                className="w-full rounded-xl border border-neutral-800 bg-neutral-950 pl-10 pr-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
            <span className="text-[11px] text-neutral-500">
              Reviewed by Artistocean moderators in ~24h
            </span>

            <button
              type="submit"
              disabled={selectedReasons.length === 0 || !evidenceNotes.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-5 py-2 text-xs font-semibold text-black transition-colors hover:bg-cyan-400 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>Submit Application</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
