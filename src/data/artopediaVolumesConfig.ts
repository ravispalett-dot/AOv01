import danceTheatreImg from '../assets/images/artopedia_dance_theatre_1796141021292.jpg';
import literatureManuscriptImg from '../assets/images/artopedia_literature_manuscript_1796141024312.jpg';
import cinemaFilmImg from '../assets/images/artopedia_cinema_film_1796141024210.jpg';
import fashionTextileImg from '../assets/images/artopedia_fashion_textile_1796141024931.jpg';
import digitalGraphicImg from '../assets/images/artopedia_digital_graphic_1796141025674.jpg';
import paintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import musicCircleImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import theatreStageImg from '../assets/images/awards_ceremony_2025_1795088061469.jpg';
import photographyPrintsImg from '../assets/images/ao_mart_collection_prints_1795077923194.jpg';
import craftsClayImg from '../assets/images/school_gallery_clay_workshop_1796138187969.jpg';
import graphicCanvasImg from '../assets/images/art_school_competition_canvas_1795929900877.jpg';
import architectureCourtyardImg from '../assets/images/school_gallery_campus_courtyard_1796138186667.jpg';
import decorativeSculptureImg from '../assets/images/ao_mart_collection_sculpture_1795077922992.jpg';
import culturalCraftImg from '../assets/images/ao_mart_collection_craft_1795077948752.jpg';
import galleryInterdisciplinaryImg from '../assets/images/ao_mart_gallery_hero_1795072432590.jpg';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CORE,
  ARTOPEDIA_VOLUME_ROUTE_PREFIX,
  LEGACY_VOLUME_SLUG_ALIAS,
  getArtopediaVolumePath,
  type ArtopediaDisciplineNode,
  type ArtopediaVolumeCore,
  type ArtopediaVolumeIconKey,
  type DisciplineFamily,
  type VolumePublicationStatus,
} from './artopediaVolumesCore';

export {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUME_ROUTE_PREFIX,
  getArtopediaVolumePath,
};
export type {
  ArtopediaDisciplineNode,
  ArtopediaVolumeIconKey,
  DisciplineFamily,
  VolumePublicationStatus,
};

export interface ArtopediaVolumeConfig extends ArtopediaVolumeCore {
  image: string;
}

const VOLUME_IMAGES: Record<string, string> = {
  'artopedia-vol-01': paintingsImg,
  'artopedia-vol-02': musicCircleImg,
  'artopedia-vol-03': danceTheatreImg,
  'artopedia-vol-04': theatreStageImg,
  'artopedia-vol-05': literatureManuscriptImg,
  'artopedia-vol-06': photographyPrintsImg,
  'artopedia-vol-07': cinemaFilmImg,
  'artopedia-vol-08': craftsClayImg,
  'artopedia-vol-09': fashionTextileImg,
  'artopedia-vol-10': graphicCanvasImg,
  'artopedia-vol-11': architectureCourtyardImg,
  'artopedia-vol-12': digitalGraphicImg,
  'artopedia-vol-13': decorativeSculptureImg,
  'artopedia-vol-14': culturalCraftImg,
  'artopedia-vol-15': galleryInterdisciplinaryImg,
};

export const ARTOPEDIA_VOLUMES_CONFIG: ArtopediaVolumeConfig[] = ARTOPEDIA_VOLUMES_CORE.map(
  (core) => ({
    ...core,
    image: VOLUME_IMAGES[core.id] || paintingsImg,
  })
);

export const getArtopediaVolumeBySlug = (
  slug: string | null | undefined
): ArtopediaVolumeConfig | null => {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  const canonicalSlug = LEGACY_VOLUME_SLUG_ALIAS[normalized] || normalized;
  return (
    ARTOPEDIA_VOLUMES_CONFIG.find(
      (v) => v.slug.toLowerCase() === canonicalSlug || v.id.toLowerCase() === canonicalSlug
    ) || null
  );
};

export const parseArtopediaVolumeSlugFromPath = (pathname: string): string | null => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();

  // Canonical route: /art-encyclopedia/<slug>
  const directMatch = clean.match(/^\/art-encyclopedia\/([^/]+)/);
  if (directMatch?.[1] && directMatch[1] !== 'volume') {
    const candidate = decodeURIComponent(directMatch[1]);
    const resolved = getArtopediaVolumeBySlug(candidate);
    if (resolved) return resolved.slug;
  }

  // Backward-compatible route: /art-encyclopedia/volume/<slug>
  const legacyVolumeMatch = clean.match(/^\/art-encyclopedia\/volume\/([^/]+)/);
  if (legacyVolumeMatch?.[1]) {
    const candidate = decodeURIComponent(legacyVolumeMatch[1]);
    const resolved = getArtopediaVolumeBySlug(candidate);
    if (resolved) return resolved.slug;
  }

  return null;
};

export const getAdjacentArtopediaVolumes = (
  slug: string
): { prev: ArtopediaVolumeConfig | null; next: ArtopediaVolumeConfig | null } => {
  const idx = ARTOPEDIA_VOLUMES_CONFIG.findIndex((v) => v.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ARTOPEDIA_VOLUMES_CONFIG[idx - 1] : null,
    next: idx < ARTOPEDIA_VOLUMES_CONFIG.length - 1 ? ARTOPEDIA_VOLUMES_CONFIG[idx + 1] : null,
  };
};

export const getRelatedArtopediaVolumes = (
  volume: ArtopediaVolumeConfig
): ArtopediaVolumeConfig[] => {
  return volume.relatedVolumeIds
    .map((id) => ARTOPEDIA_VOLUMES_CONFIG.find((v) => v.id === id))
    .filter((v): v is ArtopediaVolumeConfig => Boolean(v && v.id !== volume.id));
};
