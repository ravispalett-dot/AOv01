import { Creation, CreatorProfile, ArtSchoolHeroBanner } from '../types';
import exhibition2024Img from '../assets/images/awards_exhibition_2024_1795088061750.jpg';
import ceremony2025Img from '../assets/images/awards_ceremony_2025_1795088061469.jpg';
import kidsPaintingImg from '../assets/images/awards_kids_painting_event_1795088061211.jpg';
import kidsStageImg from '../assets/images/awards_kids_stage_honour_1795088059511.jpg';
import paintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import sculptureImg from '../assets/images/ao_mart_collection_sculpture_1795077922992.jpg';
import craftImg from '../assets/images/ao_mart_collection_craft_1795077948752.jpg';
import printsImg from '../assets/images/ao_mart_collection_prints_1795077923194.jpg';
import galleryHeroImg from '../assets/images/ao_mart_gallery_hero_1795072432590.jpg';

export interface GalleryImageOption {
  url: string;
  title: string;
  sourceLabel: string;
}

export const DEFAULT_SCHOOL_GALLERY_FALLBACKS: GalleryImageOption[] = [
  { url: exhibition2024Img, title: 'Annual Studio Exhibition', sourceLabel: 'Academy Gallery' },
  { url: kidsPaintingImg, title: 'Youth Painting Atelier', sourceLabel: 'Academy Gallery' },
  { url: paintingsImg, title: 'Fine Painting Workshop', sourceLabel: 'Academy Gallery' },
  { url: sculptureImg, title: 'Sculpture & Clay Studio', sourceLabel: 'Academy Gallery' },
  { url: craftImg, title: 'Heritage Craft Bench', sourceLabel: 'Academy Gallery' },
  { url: ceremony2025Img, title: 'Annual Convocation & Honours', sourceLabel: 'Academy Gallery' },
  { url: printsImg, title: 'Archival Printmaking Lab', sourceLabel: 'Academy Gallery' },
  { url: kidsStageImg, title: 'Student Performing Showcase', sourceLabel: 'Academy Gallery' },
  { url: galleryHeroImg, title: 'Conservatory Viewing Hall', sourceLabel: 'Academy Gallery' },
];

export const isArtSchoolProfile = (creator?: CreatorProfile | null): boolean => {
  if (!creator) return false;
  return (
    creator.profileType === 'Art School' ||
    creator.profileType === 'Institution' ||
    Boolean(creator.schoolDetails)
  );
};

const isValidImageUrl = (url?: string): url is string => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  );
};

/**
 * Extracts all unique uploaded gallery images from a creator's Showcase / Gallery creations
 * (plus cover photo if present) so the Art School Hero Banner and Hero Banner editor can pick them up automatically.
 */
export const extractCreatorGalleryImages = (
  creator: CreatorProfile,
  creations: Creation[]
): GalleryImageOption[] => {
  const seen = new Set<string>();
  const results: GalleryImageOption[] = [];

  const pushImage = (url: string | undefined, title: string, sourceLabel: string) => {
    if (!isValidImageUrl(url)) return;
    const key = url.trim();
    if (seen.has(key)) return;
    seen.add(key);
    results.push({ url: key, title: title || 'Studio Upload', sourceLabel });
  };

  const creatorCreations = creations.filter((c) => c.creatorId === creator.id);

  creatorCreations.forEach((item) => {
    const title =
      item.title ||
      item.projectName ||
      item.eventName ||
      item.dramaName ||
      item.craftName ||
      item.designName ||
      item.otherCreationName ||
      'Gallery Upload';

    if (item.mediaUrl && (item.mediaType === 'image' || item.mediaUrl.startsWith('data:image') || !item.audioUrl)) {
      pushImage(item.mediaUrl, title, 'Gallery Upload');
    }
    if (item.albumCover) {
      pushImage(item.albumCover, title, 'Album Artwork');
    }

    const arraySources: Array<{ list?: string[]; label: string }> = [
      { list: item.galleryPhotos, label: 'Photo Gallery' },
      { list: item.eventPhotos, label: 'Event Gallery' },
      { list: item.projectPhotos, label: 'Project Gallery' },
      { list: item.makeupPhotos, label: 'Showcase Gallery' },
      { list: item.recipesImages, label: 'Studio Gallery' },
      { list: item.cheffEventImages, label: 'Event Gallery' },
      { list: item.digitalImages, label: 'Digital Gallery' },
      { list: item.dramaImages, label: 'Theatre Gallery' },
      { list: item.craftImages, label: 'Craft Gallery' },
      { list: item.designImages, label: 'Design Gallery' },
      { list: item.otherImages, label: 'Showcase Gallery' },
    ];

    arraySources.forEach(({ list, label }) => {
      if (Array.isArray(list)) {
        list.forEach((photoUrl, idx) => {
          pushImage(photoUrl, list.length > 1 ? `${title} (${idx + 1})` : title, label);
        });
      }
    });
  });

  if (creator.coverPhoto) {
    pushImage(creator.coverPhoto, `${creator.artistName || creator.name} Cover`, 'Profile Cover');
  }

  return results;
};

export interface ResolvedArtSchoolHero {
  kicker: string;
  heading: string;
  description: string;
  images: GalleryImageOption[];
  usingCustomImages: boolean;
  usingUploadedGallery: boolean;
}

export const getSavedHeroBanner = (creator?: CreatorProfile | null): ArtSchoolHeroBanner => {
  if (!creator) return {};
  return creator.heroBanner || creator.schoolDetails?.heroBanner || {};
};

/**
 * Resolves the active Art School Hero Banner content:
 * - Heading defaults to school/academy name
 * - Description defaults to school info / aboutInstitution / bio
 * - Images prioritize saved Hero Banner selections, then automatically pick up all user gallery uploads,
 *   and gracefully fall back to curated local academy gallery artwork when no uploads exist yet.
 */
export const resolveArtSchoolHeroData = (
  creator: CreatorProfile,
  creations: Creation[]
): ResolvedArtSchoolHero => {
  const saved = getSavedHeroBanner(creator);
  const school = creator.schoolDetails;
  const uploadedGallery = extractCreatorGalleryImages(creator, creations);

  const defaultKicker = school
    ? [
        school.institutionType || 'Art School & Conservatory',
        school.yearEstablished ? `Est. ${school.yearEstablished}` : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : 'Our Philosophy on Art & Learning';

  const defaultHeading =
    school?.institutionName || creator.artistName || creator.name || 'Art School';

  const defaultDescription =
    school?.aboutInstitution ||
    creator.bio ||
    'Nurturing creative expression, disciplined studio craft, and lifelong artistic exploration through mentor-led fellowships and community exhibitions.';

  const savedImages = (saved.images || []).filter(isValidImageUrl);

  let resolvedImages: GalleryImageOption[] = [];
  let usingCustomImages = false;
  let usingUploadedGallery = false;

  if (savedImages.length > 0) {
    usingCustomImages = true;
    const galleryByUrl = new Map(uploadedGallery.map((g) => [g.url, g]));
    resolvedImages = savedImages.map((url, idx) => {
      const existing = galleryByUrl.get(url);
      return (
        existing || {
          url,
          title: `${defaultHeading} · Gallery ${idx + 1}`,
          sourceLabel: 'Hero Banner',
        }
      );
    });
  } else if (uploadedGallery.length > 0) {
    usingUploadedGallery = true;
    resolvedImages = uploadedGallery;
  } else {
    resolvedImages = DEFAULT_SCHOOL_GALLERY_FALLBACKS;
  }

  return {
    kicker: (saved.kicker ?? '').trim() || defaultKicker,
    heading: (saved.heading ?? '').trim() || defaultHeading,
    description: (saved.description ?? '').trim() || defaultDescription,
    images: resolvedImages,
    usingCustomImages,
    usingUploadedGallery,
  };
};
