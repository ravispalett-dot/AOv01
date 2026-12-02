import React, { useEffect, useState } from 'react';
import { Check, Share2, X, MapPin, Sparkles } from 'lucide-react';
import { AboutSchoolRichContent } from './AboutSchoolRichContent';
import { shareAboutSchoolProfile } from '../utils/aboutSchoolRichText';

interface AboutSchoolReadMoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  schoolName: string;
  schoolSubtitle?: string;
  locationLabel?: string;
  content: string;
  profileUrl: string;
  showToast: (msg: string) => void;
}

export const AboutSchoolReadMoreModal: React.FC<AboutSchoolReadMoreModalProps> = ({
  isOpen,
  onClose,
  schoolName,
  schoolSubtitle,
  locationLabel,
  content,
  profileUrl,
  showToast,
}) => {
  const [shareCopied, setShareCopied] = useState(false);

  // Support Escape key on desktop & lock body scroll while modal is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleShare = async () => {
    const result = await shareAboutSchoolProfile({
      schoolName,
      introText: content,
      profileUrl,
    });
    if (result === 'shared') {
      showToast(`Shared ${schoolName}`);
    } else if (result === 'copied') {
      setShareCopied(true);
      showToast(`Copied ${schoolName} link & introduction to clipboard`);
      window.setTimeout(() => setShareCopied(false), 2400);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-school-modal-heading"
      onClick={onClose}
      className="fixed inset-0 z-[90] bg-[#0B1E38]/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5 md:p-6 animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[#DFD4BC] bg-white shadow-[0_24px_70px_-20px_rgba(9,20,52,0.45)] overflow-hidden"
      >
        {/* Top Gold Accent Hairline */}
        <div
          className="h-[3px] w-full shrink-0 bg-gradient-to-r from-[#192868] via-[#C78C20] to-[#0E7490]"
          aria-hidden="true"
        />

        {/* Modal Header */}
        <div className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-[#EFE8D8] bg-[#FCFBF8]">
          <div className="min-w-0 space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422]">
              About School
            </div>
            <h2
              id="about-school-modal-heading"
              className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-[28px] text-[#192868] leading-snug"
            >
              {schoolName}
            </h2>
            {(schoolSubtitle || locationLabel) && (
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 pt-0.5">
                {schoolSubtitle && (
                  <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                    <Sparkles className="h-3 w-3 text-[#C78C20]" aria-hidden="true" />
                    <span>{schoolSubtitle}</span>
                  </span>
                )}
                {schoolSubtitle && locationLabel && <span aria-hidden="true">·</span>}
                {locationLabel && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-slate-400" aria-hidden="true" />
                    <span>{locationLabel}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] hover:border-[#C78C20] text-[#192868] px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="Share About School & Public Profile"
            >
              {shareCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#9E7422]" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="h-9 w-9 rounded-xl border border-stone-200 bg-white hover:bg-[#192868] hover:border-[#192868] text-slate-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Close About School dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Full Formatted Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 sm:py-6">
          <AboutSchoolRichContent content={content} />
        </div>

        {/* Quiet Footer */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-t border-[#EFE8D8] bg-[#FCFBF8]">
          <span className="text-xs text-slate-500">
            Official school introduction · {schoolName}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-[#192868] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {shareCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#9E7422]" />
                  <span>Share School</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
