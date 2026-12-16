/**
 * Pure TypeScript ArtistOcean eligible artist profile classifier and canonical
 * directory seed shared between the Express backend (server/) and React frontend (src/).
 *
 * IMPORTANT: Must NOT import browser globals or image assets (.jpg/.png).
 */

export type ArtopediaAssociatedArtistType = 'Art Professional' | 'Celebrity' | 'Art Student';

export interface ArtopediaAssociatedArtistSummary {
  id: string;
  name: string;
  artistName: string;
  username?: string;
  avatar?: string;
  artistTypeLabel: ArtopediaAssociatedArtistType;
  userType: string;
  profileType: string;
  primaryCategory?: string;
  location?: string;
}

export interface ArtistClassificationInput {
  userType?: string | null;
  profileType?: string | null;
  isSuspended?: boolean;
}

const EXCLUDED_PROFILE_TYPES = new Set(['Art School', 'Organization', 'Institution']);

/**
 * Classifies an ArtistOcean profile into one of the three artist association types
 * allowed in Artopedia (Art Professional, Celebrity, Art Student).
 * Returns null for suspended profiles, Art Explorers, schools, and organisations.
 */
export function classifyArtopediaEligibleArtist(
  profile?: ArtistClassificationInput | null
): ArtopediaAssociatedArtistType | null {
  if (!profile || profile.isSuspended) return null;

  const profileType = (profile.profileType || 'Individual').trim();
  const userType = (profile.userType || '').trim();

  if (profileType === 'Public Figure') {
    return 'Celebrity';
  }

  if (EXCLUDED_PROFILE_TYPES.has(profileType)) {
    return null;
  }

  if (userType === 'Art Student') {
    return 'Art Student';
  }

  if (userType === 'Professional Artist' || userType === 'Art Professional') {
    return 'Art Professional';
  }

  return null;
}

/**
 * Projects any ArtistOcean profile object into a public-safe associated artist summary
 * (excludes private fields such as email, phone number, or account credentials).
 */
export function toAssociatedArtistSummary(
  profile: Record<string, any> | null | undefined
): ArtopediaAssociatedArtistSummary | null {
  if (!profile || typeof profile.id !== 'string' || !profile.id.trim()) return null;
  const artistTypeLabel = classifyArtopediaEligibleArtist({
    userType: profile.userType,
    profileType: profile.profileType,
    isSuspended: Boolean(profile.isSuspended),
  });
  if (!artistTypeLabel) return null;

  const rawName =
    typeof profile.name === 'string' && profile.name.trim()
      ? profile.name.trim()
      : typeof profile.displayName === 'string' && profile.displayName.trim()
        ? profile.displayName.trim()
        : '';
  const artistName =
    typeof profile.artistName === 'string' && profile.artistName.trim()
      ? profile.artistName.trim()
      : typeof profile.displayName === 'string' && profile.displayName.trim()
        ? profile.displayName.trim()
        : rawName;
  if (!artistName) return null;

  const city =
    typeof profile.cityVillage === 'string' && profile.cityVillage.trim()
      ? profile.cityVillage.trim()
      : typeof profile.city === 'string' && profile.city.trim()
        ? profile.city.trim()
        : '';
  const stateOrRegion =
    typeof profile.state === 'string' && profile.state.trim()
      ? profile.state.trim()
      : typeof profile.region === 'string' && profile.region.trim()
        ? profile.region.trim()
        : '';
  const locationParts = [city, stateOrRegion].filter(Boolean);

  return {
    id: profile.id.trim(),
    name: rawName || artistName,
    artistName,
    username:
      typeof profile.username === 'string' && profile.username.trim()
        ? profile.username.trim()
        : undefined,
    avatar:
      typeof profile.avatar === 'string' && profile.avatar.trim()
        ? profile.avatar.trim()
        : undefined,
    artistTypeLabel,
    userType: typeof profile.userType === 'string' ? profile.userType.trim() : 'Professional Artist',
    profileType:
      typeof profile.profileType === 'string' && profile.profileType.trim()
        ? profile.profileType.trim()
        : 'Individual',
    primaryCategory:
      typeof profile.primaryCategory === 'string' && profile.primaryCategory.trim()
        ? profile.primaryCategory.trim()
        : undefined,
    location: locationParts.length > 0 ? locationParts.join(', ') : undefined,
  };
}

/**
 * Seeded ArtistOcean profiles eligible for Artopedia artist associations.
 * Demo profiles have been removed; live registered profiles are synced from ArtistOcean runtime snapshots.
 */
export const SEEDED_AO_ARTIST_PROFILES: ArtopediaAssociatedArtistSummary[] = [];
