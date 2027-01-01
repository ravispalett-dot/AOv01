import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Play,
  Pause,
  Heart,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';

export const CreationModal: React.FC = () => {
  const {
    selectedCreation,
    setSelectedCreation,
    creators,
    toggleLikeCreation,
    likedCreationIds,
    navigateToProfile,
  } = useApp();

  const [isPlaying, setIsPlaying] = useState(false);

  if (!selectedCreation) return null;

  const author = creators.find((c) => c.id === selectedCreation.creatorId);
  const isLiked = likedCreationIds.includes(selectedCreation.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-150">
      <div className="ao-modal-card relative w-full max-w-2xl my-6">
        <div className="ao-card-ribbon" />

        {/* Close Button */}
        <button
          onClick={() => {
            setIsPlaying(false);
            setSelectedCreation(null);
          }}
          className="absolute top-4 right-4 z-10 rounded-full bg-[#0B1E38]/80 p-2 text-white onboarding-white-text hover:bg-[#0B1E38] transition-colors backdrop-blur-sm cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media Preview Box */}
        <div className="relative aspect-video w-full bg-[#0B1E38] overflow-hidden">
          <img
            src={resolveSafeImageUrl(selectedCreation.mediaUrl)}
            alt={selectedCreation.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1E38]/90 via-[#0B1E38]/15 to-transparent" />

          {/* Audio Player Overlay if category is Music */}
          {selectedCreation.category === 'Music' && (
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-[#0B1E38]/85 backdrop-blur-md border border-white/15 flex items-center gap-4 onboarding-white-text">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="h-12 w-12 rounded-full bg-white text-[#0B1E38] flex items-center justify-center hover:scale-105 transition-transform shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-[#0B1E38] ml-0.5" />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs text-slate-200 mb-1">
                  <span className="font-semibold text-white truncate">{selectedCreation.title} (Master Audio Demo)</span>
                  <span className="font-mono tabular-nums text-cyan-300">{isPlaying ? '01:24 / 03:45' : '00:00 / 03:45'}</span>
                </div>
                {/* Waveform simulation */}
                <div className="flex items-center gap-1 h-5">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-200 ${
                        isPlaying && i < 16 ? 'bg-cyan-300' : 'bg-white/25'
                      }`}
                      style={{
                        height: isPlaying ? `${Math.sin(i * 0.4) * 50 + 50}%` : `${(i % 5) * 15 + 20}%`,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center flex-wrap gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A14B0C] mb-1">
                <span>{selectedCreation.category}</span>
                <span className="text-stone-300">·</span>
                <span className="text-[#0B556A]">{selectedCreation.style}</span>
                <span className="text-stone-300">·</span>
                <span className="font-mono tabular-nums text-slate-500">{selectedCreation.year}</span>
              </div>
              <h2
                className="fredericka-the-great-regular font-fredericka text-[#0B556A] text-2xl sm:text-3xl leading-tight"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {selectedCreation.title}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => toggleLikeCreation(selectedCreation.id)}
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  isLiked
                    ? 'text-rose-600 border-rose-200 bg-rose-50'
                    : 'text-slate-500 border-stone-200/90 bg-[#FAF8F4] hover:text-[#0B1E38] hover:border-stone-300'
                }`}
                aria-label="Like creation"
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500' : ''}`} />
              </button>

              {selectedCreation.youtubeUrl && (
                <a
                  href={selectedCreation.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white onboarding-white-text hover:bg-red-700 transition-colors"
                >
                  <i className="fa-brands fa-youtube" />
                  <span>YouTube</span>
                </a>
              )}

              {selectedCreation.spotifyUrl && (
                <a
                  href={selectedCreation.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1DB954] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#1ed760] transition-colors"
                >
                  <i className="fa-brands fa-spotify" />
                  <span>Spotify</span>
                </a>
              )}

              {selectedCreation.externalUrl && !selectedCreation.spotifyUrl && !selectedCreation.youtubeUrl && (
                <a
                  href={selectedCreation.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ao-btn-navy onboarding-white-text px-4 py-2 text-xs"
                >
                  <span>Listen on Official Stream</span>
                  <ExternalLink className="h-3.5 w-3.5 text-cyan-300" />
                </a>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            {selectedCreation.description}
          </p>

          {/* Author snippet */}
          {author && (
            <div
              onClick={() => {
                setSelectedCreation(null);
                navigateToProfile(author.id);
              }}
              className="ao-sub-panel cursor-pointer flex items-center justify-between p-4 hover:border-stone-300 transition-colors group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-0.5 rounded-xl bg-white border border-stone-200/90 shrink-0">
                  <img
                    src={resolveSafeImageUrl(author.avatar)}
                    alt={author.name}
                    className="h-10 w-10 rounded-lg object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-[#0B1E38] text-xs truncate">{author.artistName}</span>
                    {author.verificationStatus === 'verified' && (
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0B556A] shrink-0" />
                    )}
                  </div>
                  <span className="text-xs text-slate-600 block truncate">
                    {author.locality}, {author.region} · {author.primaryCategory}
                  </span>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs text-[#0B556A] font-semibold shrink-0 group-hover:translate-x-0.5 transition-transform">
                <span>View Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
