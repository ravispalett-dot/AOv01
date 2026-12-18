import dns from 'dns';
import net from 'net';
import type { Express, Request, Response } from 'express';

export type MediaPlatform =
  | 'Spotify'
  | 'YouTube Music'
  | 'SoundCloud'
  | 'Apple Music'
  | 'Amazon Music'
  | 'YouTube'
  | 'YouTube Shorts'
  | 'Vimeo'
  | 'Instagram'
  | 'Behance'
  | 'Dribbble'
  | 'Medium'
  | 'Website';

export type ExternalMediaKind = 'video' | 'audio' | 'image' | 'article' | 'link';

export interface MediaPreviewResponse {
  valid: boolean;
  external_url: string;
  platform: MediaPlatform;
  media_type: ExternalMediaKind;
  embed_url?: string;
  can_embed: boolean;
  thumbnail_url?: string;
  favicon_url?: string;
  external_title: string;
  external_description: string;
  site_name?: string;
  author_name?: string;
  media_metadata: {
    provider?: string;
    authorName?: string;
    siteName?: string;
    domain?: string;
    faviconUrl?: string;
    canEmbed?: boolean;
    fetchedAt?: string;
  };
  fetch_status: 'fetched' | 'fallback';
}

const MAX_URL_LENGTH = 2048;
const FETCH_TIMEOUT_MS = 6000;
const MAX_HTML_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const checkRateLimit = (ip: string): boolean => {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 40) return false;
  entry.count += 1;
  return true;
};

const isPrivateOrReservedIpv4 = (ip: string): boolean => {
  const parts = ip.split('.').map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 192 && b === 0) return true; // IETF protocol / TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
  if (a >= 224) return true; // multicast & reserved
  return false;
};

const isPrivateOrReservedIp = (address: string): boolean => {
  const cleaned = address.trim().toLowerCase();
  if (net.isIPv4(cleaned)) {
    return isPrivateOrReservedIpv4(cleaned);
  }
  if (net.isIPv6(cleaned)) {
    if (cleaned === '::' || cleaned === '::1') return true;
    if (cleaned.startsWith('::ffff:')) {
      const mapped = cleaned.slice('::ffff:'.length);
      if (net.isIPv4(mapped)) return isPrivateOrReservedIpv4(mapped);
    }
    if (cleaned.startsWith('fc') || cleaned.startsWith('fd')) return true; // unique local fc00::/7
    if (cleaned.startsWith('fe8') || cleaned.startsWith('fe9') || cleaned.startsWith('fea') || cleaned.startsWith('feb')) {
      return true; // link-local fe80::/10
    }
    if (cleaned.startsWith('ff')) return true; // multicast
    return false;
  }
  return true;
};

const isDisallowedHostname = (hostname: string): boolean => {
  const lower = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!lower) return true;
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower.endsWith('.home.arpa') ||
    lower === 'metadata.google.internal' ||
    lower === 'metadata'
  ) {
    return true;
  }
  if (net.isIP(lower)) {
    return isPrivateOrReservedIp(lower);
  }
  if (!lower.includes('.')) return true;
  return false;
};

const assertSafePublicUrl = async (rawUrl: string): Promise<URL> => {
  if (typeof rawUrl !== 'string') {
    throw new Error('URL must be a string.');
  }
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > MAX_URL_LENGTH) {
    throw new Error('Please enter a valid public HTTP or HTTPS URL.');
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Invalid URL format. Include https:// or http://.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS external links are allowed.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not supported.');
  }
  if (isDisallowedHostname(parsed.hostname)) {
    throw new Error('Private, local, or internal network URLs are not allowed.');
  }
  try {
    const records = await dns.promises.lookup(parsed.hostname, { all: true });
    if (!records.length) {
      throw new Error('Could not resolve host address.');
    }
    for (const rec of records) {
      if (isPrivateOrReservedIp(rec.address)) {
        throw new Error('Target host resolves to a restricted network address.');
      }
    }
  } catch (err: any) {
    if (err?.message?.includes('restricted') || err?.message?.includes('not allowed')) {
      throw err;
    }
    // Allow DNS resolution failures to fall back cleanly without exposing internal error details
    throw new Error('Unable to reach the provided domain.');
  }
  return parsed;
};

const sanitizeReturnedHttpUrl = (value: unknown, baseOrigin?: string): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    const resolved = baseOrigin ? new URL(trimmed, baseOrigin) : new URL(trimmed);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') return undefined;
    if (isDisallowedHostname(resolved.hostname)) return undefined;
    return resolved.toString();
  } catch {
    return undefined;
  }
};

const decodeHtmlEntities = (text: string): string =>
  text
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/\s+/g, ' ')
    .trim();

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
  const match = url.pathname.match(/\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/)?(\d{6,12})/);
  return match ? match[1] : null;
};

const extractSpotifyEmbed = (url: URL): { embedUrl: string; entityType: string } | null => {
  const match = url.pathname.match(/^\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,32})/);
  if (!match) return null;
  return {
    entityType: match[1],
    embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`,
  };
};

const extractAppleMusicEmbed = (url: URL): string | null => {
  if (/^\/[a-z]{2}\/(album|playlist|song|music-video)\//i.test(url.pathname)) {
    return `https://embed.music.apple.com${url.pathname}${url.search}`;
  }
  return null;
};

const detectPlatformInfo = (url: URL): {
  platform: MediaPlatform;
  media_type: ExternalMediaKind;
  embed_url?: string;
  can_embed: boolean;
  defaultThumbnail?: string;
  oembedUrl?: string;
} => {
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const canonical = url.toString();

  // YouTube Music
  if (host === 'music.youtube.com') {
    const ytId = extractYouTubeId(url);
    return {
      platform: 'YouTube Music',
      media_type: 'audio',
      embed_url: ytId ? `https://www.youtube.com/embed/${ytId}` : undefined,
      can_embed: Boolean(ytId),
      defaultThumbnail: ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : undefined,
      oembedUrl: `https://www.youtube.com/oembed?url=${encodeURIComponent(canonical)}&format=json`,
    };
  }

  // YouTube & YouTube Shorts
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    const isShorts = url.pathname.toLowerCase().startsWith('/shorts/');
    const ytId = extractYouTubeId(url);
    return {
      platform: isShorts ? 'YouTube Shorts' : 'YouTube',
      media_type: 'video',
      embed_url: ytId ? `https://www.youtube.com/embed/${ytId}` : undefined,
      can_embed: Boolean(ytId),
      defaultThumbnail: ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : undefined,
      oembedUrl: `https://www.youtube.com/oembed?url=${encodeURIComponent(canonical)}&format=json`,
    };
  }

  // Vimeo
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const vimeoId = extractVimeoId(url);
    return {
      platform: 'Vimeo',
      media_type: 'video',
      embed_url: vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : undefined,
      can_embed: Boolean(vimeoId),
      oembedUrl: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(canonical)}`,
    };
  }

  // Spotify
  if (host === 'open.spotify.com' || host === 'play.spotify.com' || host === 'spotify.com') {
    const spotify = extractSpotifyEmbed(url);
    return {
      platform: 'Spotify',
      media_type: 'audio',
      embed_url: spotify?.embedUrl,
      can_embed: Boolean(spotify?.embedUrl),
      oembedUrl: `https://open.spotify.com/oembed?url=${encodeURIComponent(canonical)}`,
    };
  }

  // SoundCloud
  if (host === 'soundcloud.com' || host === 'm.soundcloud.com' || host === 'on.soundcloud.com') {
    const canEmbed = host === 'soundcloud.com' || host === 'm.soundcloud.com';
    return {
      platform: 'SoundCloud',
      media_type: 'audio',
      embed_url: canEmbed
        ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(canonical)}&color=%230B556A&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`
        : undefined,
      can_embed: canEmbed,
      oembedUrl: `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(canonical)}`,
    };
  }

  // Apple Music
  if (host === 'music.apple.com') {
    const embedUrl = extractAppleMusicEmbed(url);
    return {
      platform: 'Apple Music',
      media_type: 'audio',
      embed_url: embedUrl || undefined,
      can_embed: Boolean(embedUrl),
    };
  }

  // Amazon Music
  if (host.startsWith('music.amazon.')) {
    return {
      platform: 'Amazon Music',
      media_type: 'audio',
      can_embed: false,
    };
  }

  // Instagram
  if (host === 'instagram.com' || host === 'instagr.am') {
    return {
      platform: 'Instagram',
      media_type: url.pathname.includes('/reel/') ? 'video' : 'image',
      can_embed: false,
    };
  }

  // Behance
  if (host === 'behance.net') {
    return {
      platform: 'Behance',
      media_type: 'image',
      can_embed: false,
    };
  }

  // Dribbble
  if (host === 'dribbble.com') {
    return {
      platform: 'Dribbble',
      media_type: 'image',
      can_embed: false,
    };
  }

  // Medium
  if (host === 'medium.com' || host.endsWith('.medium.com')) {
    return {
      platform: 'Medium',
      media_type: 'article',
      can_embed: false,
    };
  }

  // Generic public website / blog / portfolio
  const looksLikeArticle = /\/(blog|article|articles|story|stories|post|posts|essay|essays|journal|news)\b/i.test(
    url.pathname
  );
  return {
    platform: 'Website',
    media_type: looksLikeArticle ? 'article' : 'link',
    can_embed: false,
  };
};

const safeFetchWithRedirects = async (
  initialUrl: string,
  acceptHeader: string
): Promise<{ response: globalThis.Response; finalUrl: URL }> => {
  let currentUrl = await assertSafePublicUrl(initialUrl);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
      const response = await fetch(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'ArtistOceanPreviewBot/1.0 (+https://artistocean.app)',
          Accept: acceptHeader,
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      clearTimeout(timer);

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location || hop === MAX_REDIRECTS) {
          return { response, finalUrl: currentUrl };
        }
        const nextUrl = new URL(location, currentUrl.toString()).toString();
        currentUrl = await assertSafePublicUrl(nextUrl);
        continue;
      }

      return { response, finalUrl: currentUrl };
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  throw new Error('Too many redirects');
};

const readBoundedText = async (response: globalThis.Response, maxBytes: number): Promise<string> => {
  const reader = response.body?.getReader();
  if (!reader) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < maxBytes) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    const remaining = maxBytes - total;
    chunks.push(value.byteLength > remaining ? value.slice(0, remaining) : value);
    total += Math.min(value.byteLength, remaining);
  }
  try {
    await reader.cancel();
  } catch {
    // ignore cancel errors
  }
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8');
};

const extractMetaTagContent = (html: string, keys: string[]): string | undefined => {
  const metaMatches = html.match(/<meta\s+[^>]*>/gi) || [];
  for (const key of keys) {
    const target = key.toLowerCase();
    for (const tag of metaMatches) {
      const nameMatch = tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i);
      if (!nameMatch || nameMatch[1].toLowerCase() !== target) continue;
      const contentMatch = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i);
      if (contentMatch && contentMatch[1].trim()) {
        return decodeHtmlEntities(contentMatch[1]);
      }
    }
  }
  return undefined;
};

const extractHtmlTitle = (html: string): string | undefined => {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (!match || !match[1]) return undefined;
  const decoded = decodeHtmlEntities(match[1]);
  return decoded || undefined;
};

const extractFaviconHref = (html: string, baseOrigin: string): string | undefined => {
  const linkTags = html.match(/<link\s+[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const relMatch = tag.match(/\brel\s*=\s*["']([^"']+)["']/i);
    if (!relMatch || !/\bicon\b/i.test(relMatch[1])) continue;
    const hrefMatch = tag.match(/\bhref\s*=\s*["']([^"']+)["']/i);
    if (hrefMatch && hrefMatch[1]) {
      const safe = sanitizeReturnedHttpUrl(hrefMatch[1], baseOrigin);
      if (safe) return safe;
    }
  }
  return `${baseOrigin}/favicon.ico`;
};

const buildFallbackTitle = (url: URL, platform: MediaPlatform): string => {
  const host = url.hostname.replace(/^www\./, '');
  const segments = url.pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);
  const lastSegment = segments[segments.length - 1];
  if (lastSegment && lastSegment.length > 2 && !/^[A-Za-z0-9_-]{8,24}$/.test(lastSegment)) {
    const readable = decodeURIComponent(lastSegment)
      .replace(/[-_]+/g, ' ')
      .replace(/\.[a-z0-9]{2,5}$/i, '')
      .trim();
    if (readable.length >= 3) {
      return readable.charAt(0).toUpperCase() + readable.slice(1);
    }
  }
  return platform === 'Website' ? host : `${platform} Link`;
};

export function attachMediaPreviewServer(app: Express) {
  app.post('/api/media/preview', async (req: Request, res: Response) => {
    const clientIp =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';

    if (!checkRateLimit(clientIp)) {
      return res.status(429).json({
        valid: false,
        error: 'Too many preview requests. Please wait a moment and try again.',
      });
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    let parsedUrl: URL;
    try {
      parsedUrl = await assertSafePublicUrl(rawUrl);
    } catch (err: any) {
      return res.status(400).json({
        valid: false,
        error: err?.message || 'Please enter a valid public HTTP or HTTPS URL.',
      });
    }

    const detected = detectPlatformInfo(parsedUrl);
    const domain = parsedUrl.hostname.replace(/^www\./, '');
    const defaultFavicon = `${parsedUrl.origin}/favicon.ico`;

    let title: string | undefined;
    let description: string | undefined;
    let thumbnailUrl: string | undefined = detected.defaultThumbnail;
    let faviconUrl: string | undefined = defaultFavicon;
    let siteName: string | undefined = detected.platform === 'Website' ? domain : detected.platform;
    let authorName: string | undefined;
    let fetchStatus: 'fetched' | 'fallback' = 'fallback';

    // 1. Try trusted provider oEmbed endpoint first where supported
    if (detected.oembedUrl) {
      try {
        const { response } = await safeFetchWithRedirects(
          detected.oembedUrl,
          'application/json'
        );
        if (response.ok) {
          const rawJson = await readBoundedText(response, 128 * 1024);
          const data = JSON.parse(rawJson);
          if (typeof data?.title === 'string' && data.title.trim()) {
            title = data.title.trim();
          }
          if (typeof data?.description === 'string' && data.description.trim()) {
            description = data.description.trim();
          }
          if (typeof data?.author_name === 'string' && data.author_name.trim()) {
            authorName = data.author_name.trim();
          }
          if (typeof data?.provider_name === 'string' && data.provider_name.trim()) {
            siteName = data.provider_name.trim();
          }
          const oembedThumb = sanitizeReturnedHttpUrl(data?.thumbnail_url);
          if (oembedThumb) {
            thumbnailUrl = oembedThumb;
          }
          fetchStatus = 'fetched';
        }
      } catch {
        // Fall through gracefully to OpenGraph or fallback metadata
      }
    }

    // 2. Fetch OpenGraph / HTML metadata for general sites or to enrich missing fields
    if (!title || !description || !thumbnailUrl) {
      try {
        const { response, finalUrl } = await safeFetchWithRedirects(
          parsedUrl.toString(),
          'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8'
        );
        const contentType = response.headers.get('content-type') || '';
        if (response.ok && contentType.toLowerCase().includes('text/html')) {
          const html = await readBoundedText(response, MAX_HTML_BYTES);
          const ogTitle =
            extractMetaTagContent(html, ['og:title', 'twitter:title']) ||
            extractHtmlTitle(html);
          const ogDesc = extractMetaTagContent(html, [
            'og:description',
            'twitter:description',
            'description',
          ]);
          const ogImage = extractMetaTagContent(html, [
            'og:image:secure_url',
            'og:image',
            'twitter:image:src',
            'twitter:image',
          ]);
          const ogSite = extractMetaTagContent(html, ['og:site_name', 'application-name']);
          const ogAuthor = extractMetaTagContent(html, ['author', 'article:author']);

          if (!title && ogTitle) title = ogTitle;
          if (!description && ogDesc) description = ogDesc;
          if (!thumbnailUrl && ogImage) {
            thumbnailUrl = sanitizeReturnedHttpUrl(ogImage, finalUrl.origin);
          }
          if (ogSite) siteName = ogSite;
          if (!authorName && ogAuthor) authorName = ogAuthor;
          faviconUrl = extractFaviconHref(html, finalUrl.origin) || defaultFavicon;
          if (ogTitle || ogDesc || ogImage) {
            fetchStatus = 'fetched';
          }
        }
      } catch {
        // Graceful fallback when sites block automated fetches or timeout
      }
    }

    const finalTitle = (title || buildFallbackTitle(parsedUrl, detected.platform)).slice(0, 180);
    const finalDescription = (
      description ||
      (authorName ? `By ${authorName} on ${siteName || domain}` : '')
    ).slice(0, 500);

    const payload: MediaPreviewResponse = {
      valid: true,
      external_url: parsedUrl.toString(),
      platform: detected.platform,
      media_type: detected.media_type,
      embed_url: detected.embed_url,
      can_embed: detected.can_embed,
      thumbnail_url: thumbnailUrl,
      favicon_url: faviconUrl,
      external_title: finalTitle,
      external_description: finalDescription,
      site_name: siteName,
      author_name: authorName,
      media_metadata: {
        provider: detected.platform,
        authorName,
        siteName,
        domain,
        faviconUrl,
        canEmbed: detected.can_embed,
        fetchedAt: new Date().toISOString(),
      },
      fetch_status: fetchStatus,
    };

    return res.status(200).json(payload);
  });
}
