import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Copy,
  Check,
  Share2,
  QrCode,
  Sparkles,
  ExternalLink,
} from 'lucide-react';

export const ShareProfileModal: React.FC = () => {
  const { activeModal, setActiveModal, creators, selectedCreatorId, activeProfile, showToast } = useApp();

  const [copied, setCopied] = useState(false);

  if (activeModal !== 'share-profile') return null;

  const creator = creators.find((c) => c.id === selectedCreatorId) || activeProfile || creators[0];
  if (!creator) return null;
  const profileUrl = `https://artistocean.com/@${creator.artistName.toLowerCase().replace(/\s+/g, '')}`;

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
      } catch (err) {
        // user cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-6 sm:p-7 shadow-2xl space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display font-bold text-white text-base">
              Share Creator Profile
            </h2>
          </div>

          <button
            onClick={() => setActiveModal(null)}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Visual Share Card Preview */}
        <div className="p-5 rounded-2xl border border-neutral-800 bg-neutral-950 space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={creator.avatar}
              alt={creator.name}
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-2 border-neutral-700/80 shadow-xl shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="font-display font-bold text-white text-lg">
                  {creator.artistName}
                </h3>
                {creator.verificationStatus === 'verified' && (
                  <span className="text-cyan-400 text-xs">🔵</span>
                )}
              </div>
              <p className="text-xs font-medium text-neutral-300 mt-0.5">
                {creator.primaryCategory} · {creator.locality}
              </p>
              <div className="text-[11px] text-cyan-300 font-mono mt-1">
                artistocean.com/@{creator.artistName.toLowerCase().replace(/\s+/g, '')}
              </div>
            </div>
          </div>

          <p className="text-xs text-neutral-300 line-clamp-2 leading-relaxed">
            {creator.bio}
          </p>

          {/* QR Code Graphic Simulation */}
          <div className="pt-3 border-t border-neutral-850 flex items-center justify-between text-xs text-neutral-400">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
                <QrCode className="h-8 w-8 text-cyan-400" />
              </div>
              <div className="text-[11px]">
                <div className="font-medium text-white">Scan to view works</div>
                <div className="text-neutral-500">Fast mobile connection</div>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-neutral-500">Artistocean</span>
          </div>
        </div>

        {/* Copy Link Input */}
        <div>
          <label className="block text-xs font-semibold text-neutral-300 mb-1.5">
            Permanent Profile Link
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={profileUrl}
              className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs text-neutral-300 font-mono focus:outline-none"
            />
            <button
              onClick={handleCopy}
              className="rounded-xl bg-neutral-800 px-3 py-2 text-xs font-semibold text-neutral-200 hover:bg-neutral-700 flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Quick Social Shares */}
        <div className="flex items-center gap-2 pt-2">
          <button
            onClick={handleNativeShare}
            className="flex-1 py-2.5 rounded-xl bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition-colors flex items-center justify-center gap-2"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share Profile</span>
          </button>
        </div>
      </div>
    </div>
  );
};
