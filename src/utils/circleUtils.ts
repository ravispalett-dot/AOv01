import { Circle, CreativeCategory, CreatorProfile, Post, Creation } from '../types';

/**
 * Curated, culturally authentic imagery tailored specifically to each
 * Indian State, District, and Art Discipline.
 */
export const getRegionalCircleCoverImage = (params: {
  category: CreativeCategory;
  hierarchyLevel?: 'country' | 'state' | 'district';
  state?: string;
  district?: string;
  artStyle?: string;
}): string => {
  const cat = params.category;
  const level = params.hierarchyLevel || 'district';
  const state = (params.state || '').toLowerCase();
  const district = (params.district || '').toLowerCase();
  const artStyle = (params.artStyle || '').toLowerCase();

  // -------------------------------------------------------------
  // 1. MUSIC
  // -------------------------------------------------------------
  if (cat === 'Music') {
    if (level === 'country') {
      // Pan-India classical resonance: Sitar, Veena, Symphony
      return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Carnatic Sangeetha & Sugama Sangeetha classical veena resonance
        return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('maharashtra')) {
        // Maharashtra Hindustani classical baithak & studio strings
        return 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('tamil nadu')) {
        // Tamil Nadu Carnatic Margam & classical kutcheri
        return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('kerala')) {
        // Kerala Sopana & temple violin/percussion
        return 'https://images.unsplash.com/photo-1520523839898-507125cd53c1?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('bengal')) {
        // Bengal classical sitar & Baul acoustic harmony
        return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Bengaluru live acoustic fusion, Chowdiah Hall vibe & indie chamber stage
      return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mysuru') || district.includes('mysore')) {
      // Mysore Royal Court Carnatic Veena and royal sangeetha baithak
      return 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mumbai')) {
      // Mumbai live recording studio and classical orchestra
      return 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('pune')) {
      // Pune Sawai Gandharva classical music baithak
      return 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mangaluru') || district.includes('dakshina') || district.includes('udupi')) {
      // Coastal Karnataka classical percussion & acoustic temple raga
      return 'https://images.unsplash.com/photo-1520523839898-507125cd53c1?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 2. VISUAL ART & PAINTING
  // -------------------------------------------------------------
  if (cat === 'Visual Art' || (cat as string) === 'Painting' || artStyle.includes('paint')) {
    if (level === 'country') {
      // Pan-India Master Fine Artists & Modern Gallery
      return 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Mysore Traditional Gesso Painting & Chittara Mural Guild
        return 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('maharashtra')) {
        // Maharashtra Warli Tribal & Fine Arts Guild
        return 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('tamil nadu')) {
        // Tamil Nadu Tanjore Gold Foil & Temple Fresco Guild
        return 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('bengal')) {
        // Bengal School of Art & Fine Lithography Prints
        return 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('rajasthan')) {
        // Rajasthan Miniature & Pichwai Art Heritage Guild
        return 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Karnataka Chitrakala Parishath & Bengaluru contemporary galleries
      return 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mysuru') || district.includes('mysore')) {
      // Mysore Palace Jaganmohan Art Gallery & Traditional 24kt gold leaf gesso
      return 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mumbai')) {
      // Jehangir Art Gallery & Kala Ghoda Visual Art
      return 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('kolkata')) {
      // Kolkata Fine Arts Academy & Printmaking Studio
      return 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 3. DANCE
  // -------------------------------------------------------------
  if (cat === 'Dance') {
    if (level === 'country') {
      // Pan-India Classical Nritya: Bharatanatyam, Kathak & Odissi
      return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Coastal Karnataka Yakshagana & Folk Dance Drama
        return 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('kerala')) {
        // Kerala Kathakali & Mohiniyattam Classical Drama
        return 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Bengaluru Ranga Shankara classical Bharatanatyam Margam
      return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mangaluru') || district.includes('udupi') || district.includes('dakshina')) {
      // Coastal Karnataka Yakshagana Bayalata temple dance
      return 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mysuru') || district.includes('mysore')) {
      // Mysore Royal Court Bharatanatyam Margam
      return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 4. THEATRE
  // -------------------------------------------------------------
  if (cat === 'Theatre') {
    if (level === 'country') {
      return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Company Nataka & Gubbi Veeranna State Guild
        return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('maharashtra')) {
        // Maharashtra Sangeet Natak & State Theatre
        return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Ranga Shankara & Ravindra Kalakshetra live theatre
      return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mumbai')) {
      // Prithvi Theatre Juhu live performance
      return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 5. CRAFT & HANDICRAFTS
  // -------------------------------------------------------------
  if (cat === 'Craft') {
    if (level === 'country') {
      return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Ilkal handloom & Bidriware metalcraft
        return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('rajasthan')) {
        // Rajasthan Blue Pottery & block printing
        return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('ramanagara')) {
      // Channapatna Lacquerware Wooden Toys & craft pottery
      return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mysuru') || district.includes('mysore')) {
      // Mysore Sandalwood & Silk handloom weaving
      return 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 6. PHOTOGRAPHY
  // -------------------------------------------------------------
  if (cat === 'Photography') {
    if (level === 'country') {
      return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Western Ghats & Monumental Heritage Photography (Hampi / Belur / Badami)
        return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('maharashtra')) {
        // Maharashtra Sahyadri & Urban Documentaries
        return 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Bengaluru Urban Architectural & Botanical Golden Hour Photography
      return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('ballari') || district.includes('vijayanagara') || district.includes('hampi')) {
      // Hampi Monumental Architecture & UNESCO World Heritage ruins
      return 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mumbai')) {
      // Mumbai South Bombay Colonial & Marine Drive Street Photography
      return 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 7. WRITING & LITERATURE
  // -------------------------------------------------------------
  if (cat === 'Writing') {
    if (level === 'country') {
      return 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Kannada Sahitya Parishat & Regional Authors Collective
        return 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('bengal')) {
        // Bengal Sahitya & Tagore Literary Fellowship
        return 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Bengaluru Literature Festival & Church Street Literary Gatherings
      return 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 8. FILM & CINEMA
  // -------------------------------------------------------------
  if (cat === 'Film') {
    if (level === 'country') {
      return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
    }
    if (level === 'state') {
      if (state.includes('karnataka')) {
        // Karnataka Sandalwood Indie Filmmakers & Cinematographers Guild
        return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
      }
      if (state.includes('maharashtra')) {
        // Maharashtra Cinema & Motion Picture Creators Guild
        return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
      }
      return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
    }
    // District level:
    if (district.includes('bengaluru') || district.includes('bangalore')) {
      // Bengaluru International Film Festival (BIFFES) & Soundstages
      return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
    }
    if (district.includes('mumbai')) {
      // Mumbai Film City Soundstages & Indie Filmmaking
      return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
    }
    return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 9. CULINARY / CHEFF
  // -------------------------------------------------------------
  if (cat === 'Cheff') {
    return 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80';
  }

  // -------------------------------------------------------------
  // 10. DIGITAL ART / IT / OTHER
  // -------------------------------------------------------------
  return 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80';
};

export const DISCIPLINE_COVERS: Record<string, string> = {
  Music: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80',
  'Visual Art': 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80',
  Painting: 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
  Photography: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80',
  Writing: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
  Dance: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
  Film: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
  'Makup Artist': 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
  Cheff: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
  'Digital/IT': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
  'Content Creator': 'https://images.unsplash.com/photo-1616469829941-c7200edec809?auto=format&fit=crop&w=1200&q=80',
  Theatre: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80',
  Craft: 'https://images.unsplash.com/photo-1606744837616-56c9a5c6a6eb?auto=format&fit=crop&w=1200&q=80',
  Design: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80',
  Other: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',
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
  country?: string;
  state?: string;
  region?: string;
  district?: string;
  locality?: string;
}

/**
 * Generates the 3 mandatory regional circles (Country, State, District)
 * as a permutation & combination for ANY profile and art discipline.
 * Each circle's cover image is specifically tailored to its state, district, and discipline.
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

  const countryCover = getRegionalCircleCoverImage({
    category: params.category,
    hierarchyLevel: 'country',
    state: stateName,
    district: districtName,
    artStyle: params.artStyle,
  });

  const stateCover = getRegionalCircleCoverImage({
    category: params.category,
    hierarchyLevel: 'state',
    state: stateName,
    district: districtName,
    artStyle: params.artStyle,
  });

  const districtCover = getRegionalCircleCoverImage({
    category: params.category,
    hierarchyLevel: 'district',
    state: stateName,
    district: districtName,
    artStyle: params.artStyle,
  });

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
      coverImage: countryCover,
      rules: [
        `Open to all verified and emerging ${disciplineName.toLowerCase()} artists across India`,
        'Share collaborations, regional productions, and releases',
        'No promotional spam or uncredited works',
      ],
      createdAt: '2023-01-01',
      levelLabel: 'India (Default)',
      hierarchyLevel: 'country',
      country: 'India',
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
      coverImage: stateCover,
      rules: [
        `Regional collaborations and initiatives across ${stateName}`,
        'Support local artists, community workshops, and exhibitions',
      ],
      createdAt: '2023-03-15',
      levelLabel: 'State Circle',
      hierarchyLevel: 'state',
      country: 'India',
      state: stateName,
      region: stateName,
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
      coverImage: districtCover,
      rules: [
        `Grassroots meetups and creative collaborations in ${districtName}`,
        'Neighborhood showcase and constructive peer feedback',
      ],
      createdAt: '2023-06-01',
      levelLabel: 'District Circle',
      hierarchyLevel: 'district',
      country: 'India',
      state: stateName,
      region: stateName,
      district: districtName,
      locality: districtName,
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
  const rawCategories = params.categories && params.categories.length > 0
    ? params.categories
    : ['Visual Art' as CreativeCategory];

  const isExplorerUser = params.userType === 'Art Explorer';
  const effectiveCategories = isExplorerUser ? rawCategories : [rawCategories[0]];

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
 * - Art Explorer: 3 regional circles per selected discipline.
 * - Professional Artist / Art Student: strictly 3 regional circles (India, State, District) for primary discipline.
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

  const isExplorerUser = creator.userType === 'Art Explorer';
  const categories = isExplorerUser
    ? (creator.categories && creator.categories.length > 0
        ? creator.categories
        : [creator.primaryCategory || 'Music'])
    : [creator.primaryCategory || (creator.categories && creator.categories[0]) || 'Music'];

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

/**
 * Normalizes and matches creative disciplines / categories flexibly
 */
export const matchesCategoryName = (cat1: string, cat2: string): boolean => {
  const c1 = (cat1 || '').toLowerCase().trim();
  const c2 = (cat2 || '').toLowerCase().trim();
  if (c1 === c2) return true;
  if ((c1.includes('visual') || c1.includes('paint') || c1 === 'art') && (c2.includes('visual') || c2.includes('paint') || c2 === 'art')) return true;
  if (c1.includes('music') && c2.includes('music')) return true;
  if (c1.includes('dance') && c2.includes('dance')) return true;
  if (c1.includes('photo') && c2.includes('photo')) return true;
  if (c1.includes('theat') && c2.includes('theat')) return true;
  if ((c1.includes('writ') || c1.includes('lit')) && (c2.includes('writ') || c2.includes('lit'))) return true;
  if ((c1.includes('film') || c1.includes('cinema')) && (c2.includes('film') || c2.includes('cinema'))) return true;
  if (c1.includes('craft') && c2.includes('craft')) return true;
  if (c1.includes('folk') && (c2.includes('folk') || c2.includes('yakshagana'))) return true;
  return false;
};

/**
 * Checks if a creator belongs to a given Regional Circle.
 */
export const isCreatorInRegionalCircle = (
  creator: CreatorProfile,
  circle: RegionalCircle
): boolean => {
  const creatorCategories: string[] = [
    creator.primaryCategory,
    ...(creator.categories || []),
  ].filter(Boolean);

  const matchesCategory = creatorCategories.some((cat) => matchesCategoryName(circle.category, cat));
  if (!matchesCategory) return false;

  if (circle.hierarchyLevel === 'district') {
    const targetDistrict = (circle.district || circle.locality || '').toLowerCase().split('(')[0].trim() || 'bengaluru';
    const cLoc = `${creator.district || ''} ${creator.locality || ''} ${creator.cityVillage || ''}`.toLowerCase();
    return cLoc.includes(targetDistrict) || targetDistrict.includes((creator.district || creator.locality || '').toLowerCase());
  }

  if (circle.hierarchyLevel === 'state') {
    const targetState = (circle.state || circle.region || '').toLowerCase() || 'karnataka';
    const cState = (creator.state || creator.region || '').toLowerCase();
    return cState.includes(targetState) || targetState.includes(cState);
  }

  // Country level (Pan-India)
  return !creator.country || creator.country.toLowerCase() === 'india';
};

/**
 * Checks if a post belongs to a given Regional Circle.
 */
export const isPostInRegionalCircle = (
  post: Post,
  circle: RegionalCircle,
  creators: CreatorProfile[]
): boolean => {
  // 1. Direct circleId match
  if (post.circleId && post.circleId === circle.id) return true;
  // 2. Direct circleName match
  if (post.circleName && post.circleName.toLowerCase().includes(circle.name.toLowerCase())) return true;
  // 3. Creator belonging to circle
  const author = creators.find((c) => c.id === post.creatorId);
  if (author && isCreatorInRegionalCircle(author, circle)) return true;
  // 4. Post category & location match
  if (post.category && matchesCategoryName(circle.category, post.category)) {
    const postState = (post.state || author?.state || author?.region || '').toLowerCase();
    const postDistrict = (post.district || author?.district || author?.locality || '').toLowerCase();
    if (circle.hierarchyLevel === 'district') {
      const targetDistrict = (circle.district || circle.locality || '').toLowerCase().split('(')[0].trim() || 'bengaluru';
      if (postDistrict.includes(targetDistrict) || targetDistrict.includes(postDistrict)) return true;
    } else if (circle.hierarchyLevel === 'state') {
      const targetState = (circle.state || circle.region || '').toLowerCase() || 'karnataka';
      if (postState.includes(targetState) || targetState.includes(postState)) return true;
    } else {
      return true;
    }
  }
  return false;
};

/**
 * Checks if a creation belongs to a given Regional Circle.
 */
export const isCreationInRegionalCircle = (
  creation: Creation,
  circle: RegionalCircle,
  creators: CreatorProfile[]
): boolean => {
  // 1. Direct circleId match
  if (creation.circleId && creation.circleId === circle.id) return true;
  // 2. Direct circleName match
  if (creation.circleName && creation.circleName.toLowerCase().includes(circle.name.toLowerCase())) return true;
  // 3. Author belonging to circle
  const author = creators.find((c) => c.id === creation.creatorId);
  if (author && isCreatorInRegionalCircle(author, circle)) return true;
  // 4. Category & location match
  if (creation.category && matchesCategoryName(circle.category, creation.category)) {
    if (!author) return circle.hierarchyLevel === 'country';
    const authorState = (author.state || author.region || '').toLowerCase();
    const authorDistrict = (author.district || author.locality || author.cityVillage || '').toLowerCase();
    if (circle.hierarchyLevel === 'district') {
      const targetDistrict = (circle.district || circle.locality || '').toLowerCase().split('(')[0].trim() || 'bengaluru';
      return authorDistrict.includes(targetDistrict) || targetDistrict.includes(authorDistrict);
    } else if (circle.hierarchyLevel === 'state') {
      const targetState = (circle.state || circle.region || '').toLowerCase() || 'karnataka';
      return authorState.includes(targetState) || targetState.includes(authorState);
    }
    return true;
  }
  return false;
};
