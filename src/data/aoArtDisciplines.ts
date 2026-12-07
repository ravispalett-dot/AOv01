/**
 * Canonical pure-TypeScript mirror of ArtistOcean's existing 14 Art Disciplines
 * (matching CreativeCategory in src/types.ts and ART_DISCIPLINES in OnboardingModal.tsx).
 *
 * IMPORTANT: Never rename, duplicate, or split these IDs. Zero JSX/asset imports so
 * both Express server routes and Vite React client share identical IDs.
 */
import type { CreativeCategory } from '../types.ts';

export interface AoArtDisciplineRecord {
  id: CreativeCategory;
  slug: string;
  name: string;
  subtitle: string;
}

export const AO_ART_DISCIPLINES: AoArtDisciplineRecord[] = [
  { id: 'Music', slug: 'music', name: 'Music', subtitle: 'Vocals, instruments, scoring' },
  { id: 'Visual Art', slug: 'visual-art', name: 'Visual Art', subtitle: 'Painting, sculpture, sketching' },
  { id: 'Photography', slug: 'photography', name: 'Photography', subtitle: 'Portraits, documentary, aerial' },
  { id: 'Writing', slug: 'writing', name: 'Writing', subtitle: 'Poetry, fiction, literature' },
  { id: 'Dance', slug: 'dance', name: 'Dance', subtitle: 'Classical, contemporary, street' },
  { id: 'Film', slug: 'film', name: 'Film', subtitle: 'Cinema, directing, cinematography' },
  { id: 'Makup Artist', slug: 'makeup-artist', name: 'Makeup Artist', subtitle: 'Bridal, editorial, SFX & stage' },
  { id: 'Cheff', slug: 'chef', name: 'Chef', subtitle: 'Culinary arts, gastronomy, pastry' },
  { id: 'Digital/IT', slug: 'digital-it', name: 'Digital/IT', subtitle: 'Creative tech, GenAI, Web3, code' },
  { id: 'Content Creator', slug: 'content-creator', name: 'Content Creator', subtitle: 'Vlogs, podcasts, live streams' },
  { id: 'Theatre', slug: 'theatre', name: 'Theatre', subtitle: 'Acting, stagecraft, dramatics' },
  { id: 'Craft', slug: 'craft', name: 'Craft', subtitle: 'Handicraft, pottery, weaving' },
  { id: 'Design', slug: 'design', name: 'Design', subtitle: 'Fashion, graphic, industrial' },
  { id: 'Other', slug: 'other', name: 'Other', subtitle: 'Custom or multidisciplinary art' },
];

export const AO_DISCIPLINE_IDS: CreativeCategory[] = AO_ART_DISCIPLINES.map((d) => d.id);

export const AO_ART_DISCIPLINE_MAP: Record<CreativeCategory, AoArtDisciplineRecord> =
  AO_ART_DISCIPLINES.reduce((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {} as Record<CreativeCategory, AoArtDisciplineRecord>);

export function getAoDisciplineRecord(idOrNameOrSlug: string | null | undefined): AoArtDisciplineRecord | null {
  if (!idOrNameOrSlug) return null;
  const raw = idOrNameOrSlug.trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();

  // Exact ID, display name, or slug match
  const exact = AO_ART_DISCIPLINES.find(
    (d) =>
      d.id.toLowerCase() === lower ||
      d.name.toLowerCase() === lower ||
      d.slug === lower
  );
  if (exact) return exact;

  // Tolerant alias lookup for common plural query strings (e.g. "Visual Arts" -> Visual Art)
  if (lower === 'visual arts' || lower === 'visual-arts') return AO_ART_DISCIPLINE_MAP['Visual Art'];
  if (lower === 'crafts' || lower === 'crafts & artisan arts') return AO_ART_DISCIPLINE_MAP['Craft'];
  if (lower === 'performing arts') return AO_ART_DISCIPLINE_MAP['Theatre'];
  return null;
}
