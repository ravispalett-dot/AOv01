import { resolveSafeImageUrl } from "../../utils/resolveSafeImageUrl";
import React, { useEffect, useRef, useState } from 'react';
import { ChevronUp, ExternalLink, Music, Pause, Play, Volume2 } from 'lucide-react';
import { ResolvedShowcaseItem } from '../../utils/showcaseRendererResolver';
import {
  getExternalLinkActionLabel,
  isSafeEmbedUrl,
  sanitizeExternalHttpUrl,
} from '../../utils/mediaLinks';

const formatSeconds = (sec: number): string => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

const getCompactEmbedUrl = (item: ResolvedShowcaseItem): string | undefined => {
  if (!item.embedUrl || !isSafeEmbedUrl(item.embedUrl)) return undefined;
  // Use compact non-visual SoundCloud waveform player to minimize vertical height
  if (item.platform === 'SoundCloud') {
    return item.embedUrl.replace(/([?&])visual=true/i, '$1visual=false');
  }
  return item.embedUrl;
};

const CompactTrackRow: React.FC<{
  item: ResolvedShowcaseItem;
  index: number;
  artistName: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
}> = ({ item, index, artistName, isExpanded, onToggleExpand, onOpenDetail }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
  }, [item.coverImage]);

  const hasDirectAudio = Boolean(item.directAudioUrl);
  const compactEmbedUrl = getCompactEmbedUrl(item);
  const canEmbedPlayer = Boolean(item.canEmbed && compactEmbedUrl);
  const safeExternalUrl = sanitizeExternalHttpUrl(
    item.primaryExternalLink?.external_url || item.projectLink
  );

  // Sync direct HTML5 audio playback with expanded/active row state
  useEffect(() => {
    if (!hasDirectAudio || !audioRef.current) return;
    if (!isExpanded && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [isExpanded, hasDirectAudio]);

  const handlePrimaryAction = () => {
    if (hasDirectAudio) {
      if (!isExpanded) {
        onToggleExpand();
        setTimeout(() => {
          if (audioRef.current) {
            void audioRef.current
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => setIsPlaying(false));
          }
        }, 0);
      } else if (audioRef.current) {
        if (audioRef.current.paused) {
          void audioRef.current
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        } else {
          audioRef.current.pause();
          setIsPlaying(false);
        }
      }
      return;
    }

    if (canEmbedPlayer) {
      onToggleExpand();
      return;
    }

    onOpenDetail(item);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const target = Number(e.target.value);
    if (audioRef.current && Number.isFinite(target)) {
      audioRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  const isProviderRichEmbed =
    canEmbedPlayer &&
    (item.platform === 'Spotify' ||
      item.platform === 'SoundCloud' ||
      item.platform === 'Apple Music');

  const isSpotifyTrackOrEpisode =
    item.platform === 'Spotify' &&
    Boolean(compactEmbedUrl && /\/embed\/(track|episode)\//.test(compactEmbedUrl));

  const actionLabel = item.platform
    ? getExternalLinkActionLabel(item.platform, 'audio')
    : 'Open Original';

  return (
    <div
      className={`overflow-hidden rounded-xl border transition-colors ${
        isExpanded
          ? 'border-[#0B556A]/45 bg-[#FAF8F4]'
          : 'border-stone-200/90 bg-white hover:border-stone-300'
      }`}
    >
      {/* When a rich provider embed (Spotify/SoundCloud/Apple Music) is expanded, avoid duplicating artwork & title */}
      {isExpanded && isProviderRichEmbed && compactEmbedUrl ? (
        <div className="p-2.5 sm:p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 px-1 text-xs">
            <div className="flex items-center gap-2 min-w-0 text-stone-600">
              <span className="font-semibold text-[#0B556A] shrink-0">
                {String(index + 1).padStart(2, '0')} · {item.platform}
              </span>
              <span className="text-stone-400">·</span>
              <span className="truncate text-stone-500">Now Playing</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {safeExternalUrl && (
                <a
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-[#0B556A] transition"
                >
                  <span className="hidden sm:inline">{actionLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={onToggleExpand}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B1E38] hover:border-[#0B556A] hover:text-[#0B556A] transition cursor-pointer"
                aria-label={`Collapse ${item.title}`}
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </button>
            </div>
          </div>

          {item.platform === 'Spotify' ? (
            <iframe
              src={compactEmbedUrl}
              title={item.title}
              className={`w-full rounded-lg ${isSpotifyTrackOrEpisode ? 'h-[80px]' : 'h-[152px]'}`}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          ) : item.platform === 'SoundCloud' ? (
            <iframe
              src={compactEmbedUrl}
              title={item.title}
              className="w-full h-[120px] rounded-lg"
              allow="autoplay"
              loading="lazy"
            />
          ) : (
            <iframe
              src={compactEmbedUrl}
              title={item.title}
              className="w-full h-[150px] rounded-lg"
              allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
              sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
              loading="lazy"
            />
          )}
        </div>
      ) : (
        /* Compact single horizontal track row (collapsed by default) */
        <div className="p-3 sm:px-4 sm:py-3 space-y-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden sm:inline-block w-5 text-center text-xs font-semibold text-stone-400 tabular-nums shrink-0">
              {String(index + 1).padStart(2, '0')}
            </span>

            {/* Compact Square Artwork */}
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 overflow-hidden rounded-lg border border-stone-200 bg-[#F5F1E8] shrink-0">
              {item.coverImage && !coverFailed ? (
                <img
                  src={resolveSafeImageUrl(item.coverImage)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setCoverFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#0B556A]">
                  <Music className="w-4 h-4" />
                </div>
              )}
            </div>

            {/* Track Title + Artist + Platform + Duration */}
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => (hasDirectAudio || canEmbedPlayer ? handlePrimaryAction() : onOpenDetail(item))}
                className="block w-full text-left focus:outline-none cursor-pointer"
              >
                <h4 className="font-serif text-sm sm:text-base font-bold text-[#0B1E38] hover:text-[#0B556A] transition-colors truncate">
                  {item.title}
                </h4>
              </button>
              <p className="text-xs text-stone-500 truncate">
                <span className="font-medium text-stone-700">{artistName}</span>
                {item.platform && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span className="font-semibold text-[#0B556A]">{item.platform}</span>
                  </>
                )}
                {(durationSec > 0 || item.duration) && (
                  <>
                    <span className="mx-1.5">·</span>
                    <span className="tabular-nums">
                      {durationSec > 0 ? formatSeconds(durationSec) : item.duration}
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* Clear Play / Expand & External Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {(hasDirectAudio || canEmbedPlayer) && (
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B556A] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#084152] cursor-pointer"
                  aria-label={
                    isPlaying || isExpanded ? `Pause ${item.title}` : `Play ${item.title}`
                  }
                >
                  {isPlaying || isExpanded ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      <span className="hidden sm:inline">
                        {hasDirectAudio ? 'Pause' : 'Collapse'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play</span>
                    </>
                  )}
                </button>
              )}

              {safeExternalUrl && (
                <a
                  href={safeExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={actionLabel}
                  aria-label={actionLabel}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:border-[#0B556A] hover:text-[#0B556A] transition"
                >
                  {!hasDirectAudio && !canEmbedPlayer && <span>Listen</span>}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Direct HTML5 Audio Scrubbing Bar — mounted only when this track is active */}
          {hasDirectAudio && isExpanded && item.directAudioUrl && (
            <div className="flex items-center gap-2.5 pt-1 border-t border-stone-200/70">
              <audio
                ref={audioRef}
                src={item.directAudioUrl}
                preload="metadata"
                onLoadedMetadata={(e) => setDurationSec(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                onEnded={() => {
                  setIsPlaying(false);
                  setCurrentTime(0);
                }}
              />
              <Volume2 className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <span className="text-[11px] font-medium text-stone-500 tabular-nums w-8">
                {formatSeconds(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={durationSec || 100}
                step={0.1}
                value={currentTime}
                onChange={handleSeek}
                aria-label={`Seek ${item.title}`}
                className="h-1.5 flex-1 cursor-pointer accent-[#0B556A]"
              />
              <span className="text-[11px] font-medium text-stone-500 tabular-nums w-8 text-right">
                {durationSec > 0 ? formatSeconds(durationSec) : item.duration || '--:--'}
              </span>
            </div>
          )}

          {/* YouTube Music compact embed when expanded */}
          {canEmbedPlayer && !isProviderRichEmbed && isExpanded && compactEmbedUrl && (
            <div className="pt-2 border-t border-stone-200/70">
              <iframe
                src={compactEmbedUrl}
                title={item.title}
                className="aspect-video w-full max-w-md rounded-lg"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface MusicAudioRendererProps {
  items: ResolvedShowcaseItem[];
  artistName: string;
  onOpenDetail: (item: ResolvedShowcaseItem) => void;
}

export const MusicAudioRenderer: React.FC<MusicAudioRendererProps> = ({
  items,
  artistName,
  onOpenDetail,
}) => {
  // Collapsed by default so zero external iframes load on initial page load
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <CompactTrackRow
          key={item.raw.id}
          item={item}
          index={idx}
          artistName={artistName}
          isExpanded={expandedId === item.raw.id}
          onToggleExpand={() =>
            setExpandedId((prev) => (prev === item.raw.id ? null : item.raw.id))
          }
          onOpenDetail={onOpenDetail}
        />
      ))}
    </div>
  );
};
