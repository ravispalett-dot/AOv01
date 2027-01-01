import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Film,
  Globe,
  Image as ImageIcon,
  Link2,
  Music,
  Play,
} from 'lucide-react';
import { ShowcaseExternalLinkItem, ShowcaseExternalMediaKind } from '../types';
import {
  getExternalLinkActionLabel,
  isSafeEmbedUrl,
  sanitizeExternalHttpUrl,
} from '../utils/mediaLinks';

export const getExternalMediaKindIcon = (
  kind: ShowcaseExternalMediaKind,
  className = 'w-4 h-4'
) => {
  switch (kind) {
    case 'video':
      return <Film className={className} />;
    case 'audio':
      return <Music className={className} />;
    case 'image':
      return <ImageIcon className={className} />;
    case 'article':
      return <BookOpen className={className} />;
    default:
      return <Globe className={className} />;
  }
};

interface ExternalMediaPreviewProps {
  item: ShowcaseExternalLinkItem;
  /** When true, embeds supported players immediately; when false, shows thumbnail + play trigger in compact spaces */
  allowDirectEmbed?: boolean;
}

export const ExternalMediaPreview: React.FC<ExternalMediaPreviewProps> = ({
  item,
  allowDirectEmbed = true,
}) => {
  const [thumbFailed, setThumbFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);
  const [playerActive, setPlayerActive] = useState(allowDirectEmbed);

  useEffect(() => {
    setThumbFailed(false);
    setFaviconFailed(false);
    setPlayerActive(allowDirectEmbed);
  }, [item.external_url, item.thumbnail_url, allowDirectEmbed]);

  const safeExternalUrl = sanitizeExternalHttpUrl(item.external_url);
  const canSafelyEmbed = Boolean(item.can_embed && isSafeEmbedUrl(item.embed_url));
  const domain =
    item.media_metadata?.domain ||
    (safeExternalUrl ? new URL(safeExternalUrl).hostname.replace(/^www\./, '') : '');
  const actionLabel = getExternalLinkActionLabel(item.platform, item.media_type);

  const isSpotifyPlaylistOrAlbum =
    item.platform === 'Spotify' &&
    Boolean(item.embed_url && /\/embed\/(album|playlist)\//.test(item.embed_url));

  const renderEmbedPlayer = () => {
    if (!canSafelyEmbed || !item.embed_url) return null;

    if (item.platform === 'Spotify') {
      return (
        <div className="bg-[#0B1E38] p-3">
          <iframe
            src={item.embed_url}
            title={item.display_title}
            className={`w-full rounded-lg ${isSpotifyPlaylistOrAlbum ? 'h-[352px]' : 'h-[152px]'}`}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      );
    }

    if (item.platform === 'SoundCloud') {
      return (
        <div className="bg-[#FAF8F4] p-3 border-b border-stone-200/80">
          <iframe
            src={item.embed_url}
            title={item.display_title}
            className="w-full h-[166px] rounded-lg"
            allow="autoplay"
            loading="lazy"
          />
        </div>
      );
    }

    if (item.platform === 'Apple Music') {
      return (
        <div className="bg-[#FAF8F4] p-3 border-b border-stone-200/80">
          <iframe
            src={item.embed_url}
            title={item.display_title}
            className="w-full h-[175px] rounded-lg"
            allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
            sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation"
            loading="lazy"
          />
        </div>
      );
    }

    // YouTube, YouTube Shorts, YouTube Music, Vimeo
    return (
      <div className="bg-[#0B1E38]">
        <iframe
          src={item.embed_url}
          title={item.display_title}
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      {/* Embedded Player or Thumbnail Preview */}
      {canSafelyEmbed && playerActive ? (
        renderEmbedPlayer()
      ) : item.thumbnail_url && !thumbFailed ? (
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5F1E8] border-b border-stone-200/80">
          <img
            src={resolveSafeImageUrl(item.thumbnail_url)}
            alt={item.display_title}
            referrerPolicy="no-referrer"
            onError={() => setThumbFailed(true)}
            className="h-full w-full object-cover"
          />
          {canSafelyEmbed && (
            <button
              type="button"
              onClick={() => setPlayerActive(true)}
              className="absolute inset-0 flex items-center justify-center bg-[#0B1E38]/35 transition hover:bg-[#0B1E38]/45 cursor-pointer"
              aria-label={`Play ${item.display_title}`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0B556A] shadow-lg">
                <Play className="w-6 h-6 fill-current ml-0.5" />
              </span>
            </button>
          )}
        </div>
      ) : null}

      {/* Metadata & Action Footer */}
      <div className="p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
          <div className="flex items-center gap-2 min-w-0">
            {item.favicon_url && !faviconFailed ? (
              <img
                src={resolveSafeImageUrl(item.favicon_url)}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setFaviconFailed(true)}
                className="h-4 w-4 rounded-xs object-contain shrink-0"
              />
            ) : (
              <span className="text-[#0B556A] shrink-0">
                {getExternalMediaKindIcon(item.media_type, 'w-3.5 h-3.5')}
              </span>
            )}
            <span className="font-semibold text-[#0B556A] shrink-0">{item.platform}</span>
            {domain && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate text-stone-500">{domain}</span>
              </>
            )}
          </div>
          <span className="capitalize text-stone-400 shrink-0">{item.media_type}</span>
        </div>

        <h5 className="font-serif text-base font-bold text-[#0B1E38] leading-snug">
          {item.display_title}
        </h5>

        {item.external_description && (
          <p className="text-xs leading-relaxed text-stone-600 line-clamp-3">
            {item.external_description}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {canSafelyEmbed && !playerActive && (
            <button
              type="button"
              onClick={() => setPlayerActive(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B556A] hover:text-[#084152] cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Play Preview</span>
            </button>
          )}

          {safeExternalUrl ? (
            <a
              href={safeExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-[#FAF8F4] px-3 py-1.5 text-xs font-semibold text-[#0B1E38] hover:border-[#0B556A] hover:text-[#0B556A] transition"
            >
              <Link2 className="w-3.5 h-3.5 text-[#0B556A]" />
              <span>{actionLabel}</span>
              <ExternalLink className="w-3 h-3 text-stone-400" />
            </a>
          ) : (
            <span className="text-xs text-stone-400">External link unavailable</span>
          )}
        </div>
      </div>
    </div>
  );
};
