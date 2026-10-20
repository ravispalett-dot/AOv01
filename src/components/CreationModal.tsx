import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  X,
  Play,
  Pause,
  Heart,
  Share2,
  ExternalLink,
  Calendar,
  Layers,
  Sparkles,
  Music,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-neutral-800 bg-neutral-900 overflow-hidden shadow-2xl my-6">
        {/* Close Button */}
        <button
          onClick={() => {
            setIsPlaying(false);
            setSelectedCreation(null);
          }}
          className="absolute top-4 right-4 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black/90 transition-colors backdrop-blur-sm"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Media Preview Box */}
        <div className="relative aspect-video w-full bg-neutral-950 overflow-hidden">
          <img
            src={selectedCreation.mediaUrl}
            alt={selectedCreation.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />

          {/* Audio Player Overlay if category is Music */}
          {selectedCreation.category === 'Music' && (
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-black/75 backdrop-blur-md border border-white/10 flex items-center gap-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="h-12 w-12 rounded-full bg-cyan-500 text-black flex items-center justify-center hover:scale-105 transition-transform shrink-0"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-black ml-0.5" />}
              </button>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between text-xs text-neutral-300 mb-1">
                  <span className="font-semibold text-white truncate">{selectedCreation.title} (Master Audio Demo)</span>
                  <span className="font-mono text-cyan-400">{isPlaying ? '01:24 / 03:45' : '00:00 / 03:45'}</span>
                </div>
                {/* Waveform simulation */}
                <div className="flex items-center gap-1 h-5">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-full transition-all duration-200 ${
                        isPlaying && i < 16
                          ? 'bg-cyan-400'
                          : 'bg-neutral-700'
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
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                <span>{selectedCreation.category}</span>
                <span>·</span>
                <span>{selectedCreation.style}</span>
                <span>·</span>
                <span>{selectedCreation.year}</span>
              </div>
              <h2 className="font-display font-bold text-white text-2xl">
                {selectedCreation.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleLikeCreation(selectedCreation.id)}
                className={`p-2.5 rounded-xl border border-neutral-800 bg-neutral-950 transition-colors ${
                  isLiked ? 'text-rose-400 border-rose-900/50' : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-400' : ''}`} />
              </button>

              {selectedCreation.youtubeUrl && (
                <a
                  href={selectedCreation.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors"
                >
                  <span>Listen on Official Stream</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          <p className="text-sm text-neutral-300 leading-relaxed">
            {selectedCreation.description}
          </p>

          {/* Author snippet */}
          {author && (
            <div
              onClick={() => {
                setSelectedCreation(null);
                navigateToProfile(author.id);
              }}
              className="cursor-pointer flex items-center justify-between p-3.5 rounded-xl border border-neutral-850 bg-neutral-950/70 hover:border-neutral-750 transition-colors"
            >
              <div className="flex items-center gap-3">
                <img
                  src={author.avatar}
                  alt={author.name}
                  className="h-10 w-10 rounded-lg object-cover"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-xs">{author.artistName}</span>
                    {author.verificationStatus === 'verified' && (
                      <span className="text-cyan-400 text-xs">🔵</span>
                    )}
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    {author.locality}, {author.region} · {author.primaryCategory}
                  </span>
                </div>
              </div>

              <span className="text-xs text-cyan-400 font-medium">View Artist Profile →</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
