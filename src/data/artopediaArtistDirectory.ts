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
 * Canonical seeded ArtistOcean profiles eligible for Artopedia artist associations
 * (mirrors eligible records in src/data/demoTestData.ts without importing Vite assets).
 * Server endpoints also merge live profiles synced from ArtistOcean runtime snapshots.
 */
export const SEEDED_AO_ARTIST_PROFILES: ArtopediaAssociatedArtistSummary[] = [
  {
    id: 'demo-aarav-kulkarni',
    name: 'Aarav Kulkarni',
    artistName: 'Aarav Kulkarni',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Individual',
    primaryCategory: 'Music',
    location: 'Bengaluru, Karnataka',
  },
  {
    id: 'demo-sahyadri-band',
    name: 'Sahyadri Sound Collective',
    artistName: 'Sahyadri Sound Collective',
    avatar:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Music Band / Ensemble',
    primaryCategory: 'Music',
    location: 'Bengaluru, Karnataka',
  },
  {
    id: 'demo-meera-nair',
    name: 'Meera Nair',
    artistName: 'Meera Nair Atelier',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Individual',
    primaryCategory: 'Visual Art',
    location: 'Mysuru, Karnataka',
  },
  {
    id: 'demo-kabir-deshmukh',
    name: 'Kabir Deshmukh',
    artistName: 'Kabir Deshmukh Lens',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Individual',
    primaryCategory: 'Photography',
    location: 'Dharawada, Karnataka',
  },
  {
    id: 'demo-ananya-subramanian',
    name: 'Ananya Subramanian',
    artistName: 'Ananya Subramanian',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Individual',
    primaryCategory: 'Dance',
    location: 'Chennai, Tamil Nadu',
  },
  {
    id: 'demo-devendra-joshi',
    name: 'Devendra Joshi',
    artistName: 'Devendra Joshi',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Individual',
    primaryCategory: 'Writing',
    location: 'Dharawada, Karnataka',
  },
  {
    id: 'demo-ranga-taranga',
    name: 'Ranga Taranga Nataka Troupe',
    artistName: 'Ranga Taranga Collective',
    avatar:
      'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Art Professional',
    userType: 'Professional Artist',
    profileType: 'Collective / Troupe',
    primaryCategory: 'Theatre',
    location: 'Bengaluru, Karnataka',
  },
  {
    id: 'demo-vidushi-shanta-devi',
    name: 'Vidushi Shanta Devi',
    artistName: 'Vidushi Shanta Devi',
    username: 'vidushishantadevi',
    avatar:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    artistTypeLabel: 'Celebrity',
    userType: 'Professional Artist',
    profileType: 'Public Figure',
    primaryCategory: 'Music',
    location: 'Bengaluru, Karnataka',
  },
  {
    id: 'demo-kavya-student',
    name: 'Kavya Deshpande',
    artistName: 'Kavya Deshpande',
    username: 'kavyadeshpande',
    avatar: '/src/assets/images/art_school_join_students_1795929903410.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Visual Art',
    location: 'Pune, Maharashtra',
  },
  {
    id: 'demo-rohan-student',
    name: 'Rohan Kulkarni',
    artistName: 'Rohan Kulkarni',
    avatar: '/src/assets/images/art_student_portrait_rohan_1795986363742.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Music',
    location: 'Dharawada, Karnataka',
  },
  {
    id: 'demo-anika-student',
    name: 'Anika Iyer',
    artistName: 'Anika Iyer',
    username: 'anikaiyer',
    avatar: '/src/assets/images/art_student_portrait_anika_1795986364770.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Dance',
    location: 'Mysuru, Karnataka',
  },
  {
    id: 'demo-vikram-student',
    name: 'Vikram Hegde',
    artistName: 'Vikram Hegde',
    username: 'vikramhegde',
    avatar: '/src/assets/images/art_student_portrait_vikram_1795986364338.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Photography',
    location: 'Bengaluru, Karnataka',
  },
  {
    id: 'demo-mehak-student',
    name: 'Mehak Verma',
    artistName: 'Mehak Verma',
    username: 'mehakverma',
    avatar: '/src/assets/images/art_student_portrait_mehak_1795986365238.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Craft',
    location: 'Pune, Maharashtra',
  },
  {
    id: 'demo-aditya-student',
    name: 'Aditya Rao',
    artistName: 'Aditya Rao',
    username: 'adityarao',
    avatar: '/src/assets/images/art_student_portrait_aditya_1795986365550.jpg',
    artistTypeLabel: 'Art Student',
    userType: 'Art Student',
    profileType: 'Individual',
    primaryCategory: 'Visual Art',
    location: 'Bengaluru, Karnataka',
  },
];
