import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  getPublicProfileDisplayUrl,
  getPublicProfileUrl,
} from '../utils/publicProfileUrl';
import {
  X,
  Copy,
  Check,
  Share2,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

export const ShareProfileModal: React.FC = () => {
  const { activeModal, setActiveModal, creators, selectedCreatorId, activeProfile, showToast } = useApp();

  const [copied, setCopied] = useState(false);

  if (activeModal !== 'share-profile') return null;

  const creator = creators.find((c) => c.id === selectedCreatorId) || activeProfile || creators[0];
  if (!creator) return null;
  const profileUrl = getPublicProfileUrl(creator);
  const displayProfileUrl = getPublicProfileDisplayUrl(creator);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      showToast('Profile link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName} on Artistocean`,
          text: `Check out ${creator.artistName}'s creative showcase on Artistocean.`,
          url: profileUrl,
        });
      } catch {
        // user cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150">
      <div className="ao-modal-card relative w-full max-w-md my-6">
        <div className="ao-card-ribbon" />
        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between border-b border-stone-200/80 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-0.5">
                Public Portfolio Pass
              </p>
              <h2
                className="fredericka-the-great-regular font-fredericka text-[#0B556A] text-xl leading-tight"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Share Creator Profile
              </h2>
            </div>

            <button
              onClick={() => setActiveModal(null)}
              className="rounded-xl p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-800 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Visual Share Card Preview */}
          <div className="ao-sub-panel p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-1 rounded-2xl bg-white border border-stone-200/90 shadow-xs shrink-0">
                <img
                  src={resolveSafeImageUrl(creator.avatar)}
                  alt={creator.name}
                  className="h-18 w-18 sm:h-20 sm:w-20 rounded-xl object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display font-bold text-[#0B1E38] text-base sm:text-lg truncate">
                    {creator.artistName}
                  </h3>
                  {creator.verificationStatus === 'verified' && (
                    <ShieldCheck className="h-4 w-4 text-[#0B556A] shrink-0" />
                  )}
                </div>
                <p className="text-xs font-medium text-slate-600 mt-0.5">
                  {creator.primaryCategory} · {creator.locality}
                </p>
                <div className="text-xs text-[#0B556A] font-mono mt-1 truncate">
                  {displayProfileUrl}
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {creator.bio}
            </p>

            {/* QR Code Graphic Simulation */}
            <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-white border border-stone-200/90">
                  <QrCode className="h-7 w-7 text-[#0B1E38]" />
                </div>
                <div className="text-xs">
                  <div className="font-semibold text-[#0B1E38]">Scan to view works</div>
                  <div className="text-slate-500">Instant mobile profile</div>
                </div>
              </div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#A14B0C]">
                Artistocean
              </span>
            </div>
          </div>

          {/* Copy Link Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Permanent Profile Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={profileUrl}
                className="flex-1 rounded-xl border border-stone-300/90 bg-[#FAF8F4] px-3 py-2 text-xs text-slate-800 font-mono focus:outline-none"
              />
              <button
                onClick={handleCopy}
                className="ao-btn-stone px-3.5 py-2 text-xs cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5 text-[#0B556A]" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Quick Social Shares */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={handleNativeShare}
              className="ao-btn-navy onboarding-white-text flex-1 py-2.5 text-xs cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-cyan-300" />
              <span>Share Profile</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
