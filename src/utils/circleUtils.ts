import { Circle, CreativeCategory, CreatorProfile } from '../types';

export const DISCIPLINE_COVERS: Record<string, string> = {
  Music: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
  'Visual Art': 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
  Painting: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
  Photography: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
  Writing: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80',
  Dance: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
  Film: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
  'Makup Artist': 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80',
  Cheff: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  'Digital/IT': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
  'Content Creator': 'https://images.unsplash.com/photo-1616469829941-c7200edec809?auto=format&fit=crop&w=800&q=80',
  Theatre: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=800&q=80',
  Craft: 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=800&q=80',
  Design: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=800&q=80',
  Other: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
};

/**
 * Format discipline display name (e.g. 'Visual Art' -> 'Painting' as specified in prompt)
 */
export const getDisciplineDisplayName = (category: CreativeCategory, artStyle?: string): string => {
  if (category === 'Visual Art' || (artStyle && artStyle.toLowerCase().includes('paint'))) {
    return 'Painting';
  }
  if (category === 'Makup Artist') return 'Makeup Art';
  if (category === 'Cheff') return 'Culinary';
  if (category === 'Digital/IT') return 'Digital Art';
  return category;
};

/**
 * Clean and normalize district names from onboarding inputs
 */
export const formatDistrictName = (rawDistrict?: string, rawLocality?: string): string => {
  const raw = (rawDistrict || rawLocality || 'Bangalore').trim();
  if (raw.toLowerCase().includes('bengaluru') || raw.toLowerCase().includes('bangalore')) {
    return 'Bangalore';
  }
  // Strip trailing descriptors like "Urban", "Rural", "District"
  return raw.replace(/\s+(Urban|Rural|District)$/i, '').trim();
};

/**
 * Clean and normalize state names
 */
export const formatStateName = (rawState?: string, rawRegion?: string): string => {
  return (rawState || rawRegion || 'Karnataka').trim();
};

export type CircleLevelLabel = 'India (Default)' | 'State Circle' | 'District Circle' | 'Joined Circle';

export interface RegionalCircle extends Circle {
  levelLabel: CircleLevelLabel;
  hierarchyLevel: 'country' | 'state' | 'district';
}

/**
 * Generates the 3 mandatory regional circles (Country, State, District)
 * as a permutation & combination for ANY profile and art discipline.
 */
export const generate3RegionalCircles = (params: {
  category: CreativeCategory;
  artStyle?: string;
  country?: string;
  state?: string;
  region?: string;
  district?: string;
  locality?: string;
  creatorId?: string;
  creatorName?: string;
}): RegionalCircle[] => {
  const disciplineName = getDisciplineDisplayName(params.category, params.artStyle);
  const stateName = formatStateName(params.state, params.region);
  const districtName = formatDistrictName(params.district, params.locality);
  const discSlug = disciplineName.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const stateSlug = stateName.toLowerCase().replace(/[^a-z0-9]/g, '-');
  const districtSlug = districtName.toLowerCase().replace(/[^a-z0-9]/g, '-');

  const cover =
    DISCIPLINE_COVERS[params.category] ||
    DISCIPLINE_COVERS[disciplineName] ||
    DISCIPLINE_COVERS['Music'];

  return [
    // 1. Country Circle: India (default)
    {
      id: `circle-${discSlug}-india`,
      name: `India → ${disciplineName} Circle`,
      description: `Pan-India collective of ${disciplineName.toLowerCase()} creators, performers, and masters sharing collaborations and national showcases.`,
      category: params.category,
      creatorId: 'artistocean-network',
      creatorName: 'Artistocean India',
      memberCount: 14500,
      coverImage: cover,
      rules: [
        `Open to all verified and emerging ${disciplineName.toLowerCase()} artists across India`,
        'Share collaborations, regional productions, and releases',
        'No promotional spam or uncredited works',
      ],
      createdAt: '2023-01-01',
      levelLabel: 'India (Default)',
      hierarchyLevel: 'country',
    },
    // 2. State Circle
    {
      id: `circle-${discSlug}-${stateSlug}`,
      name: `${stateName} → ${disciplineName} Circle`,
      description: `State collective for ${disciplineName.toLowerCase()} creators across ${stateName}. Connecting regional studios, gigs, jam sessions, and cultural grants.`,
      category: params.category,
      creatorId: 'artistocean-network',
      creatorName: `${stateName} Cultural Guild`,
      memberCount: 3820,
      coverImage: cover,
      rules: [
        `Regional collaborations and initiatives across ${stateName}`,
        'Support local artists, community workshops, and exhibitions',
      ],
      createdAt: '2023-03-15',
      levelLabel: 'State Circle',
      hierarchyLevel: 'state',
    },
    // 3. District Circle
    {
      id: `circle-${discSlug}-${districtSlug}`,
      name: `${districtName} → ${disciplineName} Circle`,
      description: `Hyperlocal network for ${disciplineName.toLowerCase()} creators in ${districtName}. Neighborhood jams, studio sharing, live meetups, and local showcases.`,
      category: params.category,
      creatorId: 'artistocean-network',
      creatorName: `${districtName} Chapter`,
      memberCount: 1240,
      coverImage: cover,
      rules: [
        `Grassroots meetups and creative collaborations in ${districtName}`,
        'Neighborhood showcase and constructive peer feedback',
      ],
      createdAt: '2023-06-01',
      levelLabel: 'District Circle',
      hierarchyLevel: 'district',
    },
  ];
};

/**
 * Generates all regional circles for a creator based on userType and disciplines.
 * - If userType is 'Art Explorer': generates 3 circles per discipline (1 national, 1 state, 1 district).
 *   e.g. 1 discipline = 3 circles, 2 disciplines = 6 circles, 3 disciplines = 9 circles.
 * - If userType is 'Art Student' or 'Professional Artist': generates exactly 3 circles for the single selected discipline.
 */
export const generateRegionalCirclesForUser = (params: {
  categories: CreativeCategory[];
  userType?: string;
  artStyle?: string;
  country?: string;
  state?: string;
  region?: string;
  district?: string;
  locality?: string;
  creatorId?: string;
  creatorName?: string;
}): RegionalCircle[] => {
  const effectiveCategories = params.categories && params.categories.length > 0
    ? params.categories
    : ['Visual Art' as CreativeCategory];

  const allCircles: RegionalCircle[] = [];
  const seenIds = new Set<string>();

  for (const cat of effectiveCategories) {
    const circles = generate3RegionalCircles({
      category: cat,
      artStyle: params.artStyle,
      country: params.country,
      state: params.state,
      region: params.region,
      district: params.district,
      locality: params.locality,
      creatorId: params.creatorId,
      creatorName: params.creatorName,
    });

    for (const c of circles) {
      if (!seenIds.has(c.id)) {
        seenIds.add(c.id);
        allCircles.push(c);
      }
    }
  }

  return allCircles;
};

/**
 * Helper to get all regional circles for any creator profile.
 * Supports primary discipline + any additional art disciplines added by user.
 */
export const getCreatorRegionalCircles = (creator: CreatorProfile | null): RegionalCircle[] => {
  if (!creator) {
    // Default fallback for guest / logged-out user:
    return generate3RegionalCircles({
      category: 'Music',
      country: 'India',
      state: 'Karnataka',
      district: 'Bangalore',
    });
  }

  const categories = creator.categories && creator.categories.length > 0
    ? creator.categories
    : [creator.primaryCategory || 'Music'];

  return generateRegionalCirclesForUser({
    categories,
    userType: creator.userType,
    artStyle: creator.artStyle,
    country: creator.country || 'India',
    state: creator.state || creator.region,
    district: creator.district || creator.locality,
    creatorId: creator.id,
    creatorName: creator.artistName,
  });
};
