import { CreatorProfile } from '../types';

export const PUBLIC_PROFILE_DOMAIN = 'artistocean.art';
export const PUBLIC_PROFILE_BASE_URL = `https://${PUBLIC_PROFILE_DOMAIN}`;

export const RESERVED_APP_ROUTES = new Set([
  '',
  'ao-mart',
  'mart',
  'art-schools',
  'academia',
  'alerts',
  'ao-awards',
  'awards',
  'ao-opportunities',
  'opportunities',
  'ao-job-opportunities',
  'why-artist-ocean',
  'why-ao',
  'news-rooms',
  'ao-news-rooms',
  'newsroom',
  'art-encyclopedia',
  'home',
  'discover',
  'circles',
  'circle-detail',
  'profile',
  'admin',
  'landing',
  'login',
  'signup',
  'api',
  'assets',
]);

export type ProfileSlugSource = Pick<CreatorProfile, 'id' | 'artistName' | 'name'> & {
  username?: string;
};

/**
 * Normalizes a raw username or artist name into a clean URL-safe slug for artistocean.art/username.
 */
export const sanitizeProfileUsername = (raw: string): string => {
  return (raw || '')
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '')
    .replace(/^[._-]+|[._-]+$/g, '');
};

/**
 * Computes the canonical username segment for a user's public profile URL (artistocean.art/username).
 */
export const getProfileUsername = (creator?: ProfileSlugSource | null): string => {
  if (!creator) return 'artist';

  const explicit = creator.username ? sanitizeProfileUsername(creator.username) : '';
  const derived = sanitizeProfileUsername(creator.artistName || creator.name || '');
  const fallbackId = sanitizeProfileUsername(creator.id || '') || 'artist';

  let candidate = explicit || derived || fallbackId;
  if (!candidate || RESERVED_APP_ROUTES.has(candidate)) {
    const suffix = fallbackId.replace(/^creator/, '') || 'artist';
    candidate = `${candidate || 'user'}-${suffix}`;
  }

  return candidate;
};

/**
 * Relative browser path for a public profile: /username
 */
export const getPublicProfilePath = (creator?: ProfileSlugSource | null): string => {
  return `/${getProfileUsername(creator)}`;
};

/**
 * Clean display URL without protocol: artistocean.art/username
 */
export const getPublicProfileDisplayUrl = (creator?: ProfileSlugSource | null): string => {
  return `${PUBLIC_PROFILE_DOMAIN}/${getProfileUsername(creator)}`;
};

/**
 * Full canonical HTTPS URL: https://artistocean.art/username
 */
export const getPublicProfileUrl = (creator?: ProfileSlugSource | null): string => {
  return `${PUBLIC_PROFILE_BASE_URL}/${getProfileUsername(creator)}`;
};

/**
 * Resolves a creator profile from the current browser pathname (/username or legacy /@username)
 * or legacy hash (#public-profile-<id> / #profile-<id>).
 */
export const findCreatorFromLocation = (
  pathname: string,
  hash: string,
  creators: CreatorProfile[]
): CreatorProfile | null => {
  if (!creators || creators.length === 0) return null;

  // 1. Primary path resolution: /username (also gracefully handles legacy /@username)
  const trimmedPath = (pathname || '').replace(/^\/+|\/+$/g, '');
  if (trimmedPath && !trimmedPath.includes('/')) {
    const lowerSegment = decodeURIComponent(trimmedPath).toLowerCase();
    const cleanedCandidate = sanitizeProfileUsername(lowerSegment);
    if (cleanedCandidate && !RESERVED_APP_ROUTES.has(lowerSegment) && !RESERVED_APP_ROUTES.has(cleanedCandidate)) {
      const byUsername = creators.find((c) => getProfileUsername(c) === cleanedCandidate);
      if (byUsername) return byUsername;

      const byId = creators.find((c) => c.id.toLowerCase() === cleanedCandidate);
      if (byId) return byId;
    }
  }

  // 2. Legacy hash fallback: #public-profile-<id> or #profile-<id>
  const cleanHash = (hash || '').trim();
  const hashMatch = cleanHash.match(/^#(?:public-profile-|profile-)(.+)$/i);
  if (hashMatch && hashMatch[1]) {
    const targetId = decodeURIComponent(hashMatch[1]).toLowerCase();
    const byHashId = creators.find(
      (c) => c.id.toLowerCase() === targetId || getProfileUsername(c) === targetId
    );
    if (byHashId) return byHashId;
  }

  return null;
};
