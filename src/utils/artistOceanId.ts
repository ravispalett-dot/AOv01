/**
 * Utility for generating and validating the official, permanent Artist Ocean ID
 * strictly for Professional Artists.
 *
 * Requirements:
 * 1. Only for Professional Artists.
 * 2. ID is exactly 8 characters long.
 * 3. Starts with 'AO'.
 * 4. State short letters (2 or 3 letters, e.g. KA for Karnataka).
 * 5. District short letters (e.g. B for Bengaluru / Bangalore).
 * 6. Numbers starting from 102 (e.g. 102, 103, 104...).
 *
 * Example:
 * Karnataka + Bengaluru + 102 => "AOKAB102" (8 characters)
 */

import { CreatorProfile } from '../types';

export const STATE_SHORT_CODES: Record<string, string> = {
  karnataka: 'KA',
  maharashtra: 'MH',
  delhi: 'DL',
  'tamil nadu': 'TN',
  tamilnadu: 'TN',
  'west bengal': 'WB',
  westbengal: 'WB',
  kerala: 'KL',
  rajasthan: 'RJ',
  gujarat: 'GJ',
  'andhra pradesh': 'AP',
  telangana: 'TG',
  'uttar pradesh': 'UP',
  punjab: 'PB',
  haryana: 'HR',
  goa: 'GA',
  bihar: 'BR',
  odisha: 'OD',
  orissa: 'OD',
  assam: 'AS',
  'madhya pradesh': 'MP',
  uttarakhand: 'UK',
  'himachal pradesh': 'HP',
  'jammu and kashmir': 'JK',
  'jammu & kashmir': 'JK',
  jharkhand: 'JH',
  chhattisgarh: 'CG',
};

export const KNOWN_PROFESSIONAL_ARTIST_NUMBERS: Record<string, number> = {
  'creator-ravi': 102,
  'ravi kumar': 102,
  'ravi': 102,
  'creator-priya': 103,
  'creator-ananya': 104,
  'creator-vikram': 105,
  'creator-meera': 106,
  'creator-kavita': 107,
  'creator-rohit': 108,
  'creator-arjun': 109,
};

/**
 * Checks if a creator / user qualifies as a Professional Artist
 */
export function isProfessionalArtist(userType?: string | null): boolean {
  if (!userType) return false;
  const normalized = userType.trim().toLowerCase();
  return (
    normalized === 'professional artist' ||
    normalized === 'art professional' ||
    normalized === 'professional' ||
    normalized.includes('professional artist')
  );
}

/**
 * Derives the state short code (2 characters)
 */
export function getStateShortCode(stateName?: string | null): string {
  if (!stateName) return 'KA';
  const clean = stateName.trim().toLowerCase();
  if (STATE_SHORT_CODES[clean]) {
    return STATE_SHORT_CODES[clean];
  }
  // Fallback to first 2 letters
  const letters = clean.replace(/[^a-z]/g, '');
  return (letters.slice(0, 2) || 'KA').toUpperCase();
}

/**
 * Derives district short code (1 or 2 characters)
 */
export function getDistrictShortCode(districtName?: string | null): string {
  if (!districtName) return 'B';
  const clean = districtName.trim().toLowerCase();
  
  if (clean.includes('bengaluru') || clean.includes('bangalore')) return 'B';
  if (clean.includes('mumbai')) return 'M';
  if (clean.includes('kolkata') || clean.includes('calcutta')) return 'K';
  if (clean.includes('chennai') || clean.includes('madras')) return 'C';
  if (clean.includes('delhi')) return 'D';
  if (clean.includes('hyderabad')) return 'H';
  if (clean.includes('jaipur')) return 'J';
  if (clean.includes('pune')) return 'P';
  if (clean.includes('ahmedabad')) return 'A';
  if (clean.includes('kochi') || clean.includes('ernakulam')) return 'K';
  if (clean.includes('mysuru') || clean.includes('mysore')) return 'M';
  
  const letters = clean.replace(/[^a-z]/g, '');
  return (letters[0] || 'B').toUpperCase();
}

/**
 * Derives a deterministic number starting from 102
 */
export function getArtistSequentialNumber(creator?: Partial<CreatorProfile> | null): number {
  if (!creator) return 102;
  
  const idKey = (creator.id || '').toLowerCase();
  const nameKey = (creator.artistName || creator.name || '').toLowerCase();
  
  if (KNOWN_PROFESSIONAL_ARTIST_NUMBERS[idKey]) {
    return KNOWN_PROFESSIONAL_ARTIST_NUMBERS[idKey];
  }
  if (KNOWN_PROFESSIONAL_ARTIST_NUMBERS[nameKey]) {
    return KNOWN_PROFESSIONAL_ARTIST_NUMBERS[nameKey];
  }

  // Deterministic hash based on creator ID or name
  const seedString = creator.id || creator.name || 'artist';
  let hash = 0;
  for (let i = 0; i < seedString.length; i++) {
    hash = (hash * 31 + seedString.charCodeAt(i)) >>> 0;
  }
  return 102 + (hash % 898); // stays within 102 - 999 (3 digits)
}

/**
 * Generates the permanent 8-character Artist Ocean ID for a Professional Artist.
 * Structure: "AO" (2) + State (2) + District (1) + Number (3, starting from 102) = 8 characters
 * E.g. "AOKAB102"
 */
export function getArtistOceanId(creator?: Partial<CreatorProfile> | null): string {
  const stateCode = getStateShortCode(creator?.state || creator?.region);
  const districtCode = getDistrictShortCode(creator?.district || creator?.locality);
  const num = getArtistSequentialNumber(creator);
  
  const rawId = `AO${stateCode}${districtCode}${num}`;
  
  // Guarantee exactly 8 characters
  if (rawId.length > 8) {
    return rawId.slice(0, 8);
  }
  if (rawId.length < 8) {
    return rawId.padEnd(8, '0');
  }
  return rawId;
}
