import {
  ShowcaseExternalLinkItem,
  ShowcaseExternalMediaKind,
  ShowcaseMediaMetadata,
  ShowcaseMediaPlatform,
} from '../types';

const ALLOWED_EMBED_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'player.vimeo.com',
  'open.spotify.com',
  'w.soundcloud.com',
  'embed.music.apple.com',
]);

export const SUPPORTED_PLATFORMS_SUMMARY = [
  { group: 'Music & Audio', items: 'Spotify · YouTube Music · SoundCloud · Apple Music · Amazon Music' },
  { group: 'Video & Reels', items: 'YouTube · YouTube Shorts · Vimeo' },
  { group: 'Visual & Portfolio', items: 'Instagram · Behance · Dribbble · Portfolio sites' },
  { group: 'Writing & Web', items: 'Medium · Personal blogs · Any public HTTP/HTTPS URL' },
] as const;

export const sanitizeExternalHttpUrl = (raw?: string | null): string | null => {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      !host.includes('.') ||
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
};

export const isSafeEmbedUrl = (embedUrl?: string | null): boolean => {
  if (!embedUrl || typeof embedUrl !== 'string') return false;
  try {
    const parsed = new URL(embedUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_EMBED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
};

const extractYouTubeId = (url: URL): string | null => {
  const host = url.hostname.toLowerCase();
  if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
    const id = url.pathname.replace(/^\/+/, '').split('/')[0];
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  }
  if (host.includes('youtube.com')) {
    const v = url.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    const match = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/);
    if (match) return match[1];
  }
  return null;
};

const extractVimeoId = (url: URL): string | null => {
  const match = url.pathname.match(
    /\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d{6,12})/
  );
  return match ? match[1] : null;
};

const extractSpotifyEmbedUrl = (url: URL): string | null => {
  const match = url.pathname.match(
    /^\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,32})/
  );
  if (!match) return null;
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`;
};

const extractAppleMusicEmbedUrl = (url: URL): string | null => {
  if (/^\/[a-z]{2}\/(album|playlist|song|music-video)\//i.test(url.pathname)) {
    return `https://embed.music.apple.com${url.pathname}${url.search}`;
  }
  return null;
};

const deriveFallbackTitle = (url: URL, platform: ShowcaseMediaPlatform): string => {
  const host = url.hostname.replace(/^www\./, '');
  const segments = url.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  const last = segments[segments.length - 1];
  if (last && last.length > 2 && !/^[A-Za-z0-9_-]{8,24}$/.test(last)) {
    try {
      const readable = decodeURIComponent(last)
        .replace(/[-_]+/g, ' ')
        .replace(/\.[a-z0-9]{2,5}$/i, '')
        .trim();
      if (readable.length >= 3) {
        return readable.charAt(0).toUpperCase() + readable.slice(1);
      }
    } catch {
      // ignore malformed URI sequence
    }
  }
  return platform === 'Website' ? host : `${platform} Link`;
};

export interface DetectedExternalMedia {
  external_url: string;
  platform: ShowcaseMediaPlatform;
  media_type: ShowcaseExternalMediaKind;
  embed_url?: string;
  can_embed: boolean;
  thumbnail_url?: string;
  favicon_url: string;
  display_title: string;
  external_description: string;
  media_metadata: ShowcaseMediaMetadata;
}

export const detectExternalMediaClient = (rawUrl: string): DetectedExternalMedia | null => {
  const safeUrl = sanitizeExternalHttpUrl(rawUrl);
  if (!safeUrl) return null;
  const parsed = new URL(safeUrl);
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const faviconUrl = `${parsed.origin}/favicon.ico`;

  let platform: ShowcaseMediaPlatform = 'Website';
  let media_type: ShowcaseExternalMediaKind = 'link';
  let embed_url: string | undefined;
  let can_embed = false;
  let thumbnail_url: string | undefined;

  if (host === 'music.youtube.com') {
    const ytId = extractYouTubeId(parsed);
    platform = 'YouTube Music';
    media_type = 'audio';
    embed_url = ytId ? `https://www.youtube.com/embed/${ytId}` : undefined;
    can_embed = Boolean(ytId);
    thumbnail_url = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : undefined;
  } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    const ytId = extractYouTubeId(parsed);
    platform = parsed.pathname.toLowerCase().startsWith('/shorts/')
      ? 'YouTube Shorts'
      : 'YouTube';
    media_type = 'video';
    embed_url = ytId ? `https://www.youtube.com/embed/${ytId}` : undefined;
    can_embed = Boolean(ytId);
    thumbnail_url = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : undefined;
  } else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const vimeoId = extractVimeoId(parsed);
    platform = 'Vimeo';
    media_type = 'video';
    embed_url = vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : undefined;
    can_embed = Boolean(vimeoId);
  } else if (host === 'open.spotify.com' || host === 'play.spotify.com' || host === 'spotify.com') {
    const spotifyEmbed = extractSpotifyEmbedUrl(parsed);
    platform = 'Spotify';
    media_type = 'audio';
    embed_url = spotifyEmbed || undefined;
    can_embed = Boolean(spotifyEmbed);
  } else if (host === 'soundcloud.com' || host === 'm.soundcloud.com' || host === 'on.soundcloud.com') {
    platform = 'SoundCloud';
    media_type = 'audio';
    can_embed = host === 'soundcloud.com' || host === 'm.soundcloud.com';
    embed_url = can_embed
      ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(safeUrl)}&color=%230B556A&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`
      : undefined;
  } else if (host === 'music.apple.com') {
    const appleEmbed = extractAppleMusicEmbedUrl(parsed);
    platform = 'Apple Music';
    media_type = 'audio';
    embed_url = appleEmbed || undefined;
    can_embed = Boolean(appleEmbed);
  } else if (host.startsWith('music.amazon.')) {
    platform = 'Amazon Music';
    media_type = 'audio';
    can_embed = false;
  } else if (host === 'instagram.com' || host === 'instagr.am') {
    platform = 'Instagram';
    media_type = parsed.pathname.includes('/reel/') ? 'video' : 'image';
    can_embed = false;
  } else if (host === 'behance.net') {
    platform = 'Behance';
    media_type = 'image';
    can_embed = false;
  } else if (host === 'dribbble.com') {
    platform = 'Dribbble';
    media_type = 'image';
    can_embed = false;
  } else if (host === 'medium.com' || host.endsWith('.medium.com')) {
    platform = 'Medium';
    media_type = 'article';
    can_embed = false;
  } else {
    platform = 'Website';
    media_type = /\/(blog|article|articles|story|stories|post|posts|essay|essays|journal|news)\b/i.test(
      parsed.pathname
    )
      ? 'article'
      : 'link';
    can_embed = false;
  }

  return {
    external_url: safeUrl,
    platform,
    media_type,
    embed_url,
    can_embed,
    thumbnail_url,
    favicon_url: faviconUrl,
    display_title: deriveFallbackTitle(parsed, platform),
    external_description: '',
    media_metadata: {
      provider: platform,
      siteName: platform === 'Website' ? host : platform,
      domain: host,
      faviconUrl,
      canEmbed: can_embed,
    },
  };
};

export interface PreviewFetchResult {
  ok: boolean;
  item?: ShowcaseExternalLinkItem;
  error?: string;
  fetchStatus?: 'fetched' | 'fallback';
}

export const fetchExternalMediaPreview = async (
  rawUrl: string
): Promise<PreviewFetchResult> => {
  const localDetected = detectExternalMediaClient(rawUrl);
  if (!localDetected) {
    return {
      ok: false,
      error: 'Please enter a valid public HTTP or HTTPS link (for example, https://...).',
    };
  }

  try {
    const response = await fetch('/api/media/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: localDetected.external_url }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 400) {
        return {
          ok: false,
          error: data?.error || 'This link could not be validated. Please check the URL.',
        };
      }
      // Graceful fallback to local client detection if server preview temporarily fails
      return {
        ok: true,
        fetchStatus: 'fallback',
        item: {
          id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          platform: localDetected.platform,
          external_url: localDetected.external_url,
          media_type: localDetected.media_type,
          embed_url: localDetected.embed_url,
          can_embed: localDetected.can_embed,
          thumbnail_url: localDetected.thumbnail_url,
          favicon_url: localDetected.favicon_url,
          display_title: localDetected.display_title,
          external_description: localDetected.external_description,
          media_metadata: localDetected.media_metadata,
        },
      };
    }

    const safeEmbed = isSafeEmbedUrl(data?.embed_url) ? data.embed_url : localDetected.embed_url;
    const safeThumb =
      sanitizeExternalHttpUrl(data?.thumbnail_url) || localDetected.thumbnail_url;
    const safeFavicon =
      sanitizeExternalHttpUrl(data?.favicon_url) || localDetected.favicon_url;

    return {
      ok: true,
      fetchStatus: data?.fetch_status === 'fetched' ? 'fetched' : 'fallback',
      item: {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        platform: (data?.platform as ShowcaseMediaPlatform) || localDetected.platform,
        external_url:
          sanitizeExternalHttpUrl(data?.external_url) || localDetected.external_url,
        media_type: (data?.media_type as ShowcaseExternalMediaKind) || localDetected.media_type,
        embed_url: safeEmbed,
        can_embed: Boolean(data?.can_embed && safeEmbed),
        thumbnail_url: safeThumb,
        favicon_url: safeFavicon,
        display_title:
          (typeof data?.external_title === 'string' && data.external_title.trim()) ||
          localDetected.display_title,
        external_description:
          typeof data?.external_description === 'string' ? data.external_description.trim() : '',
        media_metadata: {
          ...localDetected.media_metadata,
          ...(data?.media_metadata || {}),
          faviconUrl: safeFavicon,
          canEmbed: Boolean(data?.can_embed && safeEmbed),
        },
      },
    };
  } catch {
    return {
      ok: true,
      fetchStatus: 'fallback',
      item: {
        id: `ext-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        platform: localDetected.platform,
        external_url: localDetected.external_url,
        media_type: localDetected.media_type,
        embed_url: localDetected.embed_url,
        can_embed: localDetected.can_embed,
        thumbnail_url: localDetected.thumbnail_url,
        favicon_url: localDetected.favicon_url,
        display_title: localDetected.display_title,
        external_description: localDetected.external_description,
        media_metadata: localDetected.media_metadata,
      },
    };
  }
};

export const getExternalLinkActionLabel = (
  platform: ShowcaseMediaPlatform,
  mediaType: ShowcaseExternalMediaKind
): string => {
  if (mediaType === 'audio') return `Listen on ${platform === 'Website' ? 'Original Site' : platform}`;
  if (mediaType === 'video') return `Watch on ${platform === 'Website' ? 'Original Site' : platform}`;
  if (mediaType === 'article') return `Read on ${platform === 'Website' ? 'Original Site' : platform}`;
  return 'Open Original Content';
};
