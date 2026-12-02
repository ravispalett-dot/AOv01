import { ArtSchoolGalleryCategory, ArtSchoolGalleryImage, CreatorProfile } from '../types';

export const MAX_GALLERY_FILE_SIZE_MB = 15;
export const MAX_GALLERY_FILE_SIZE_BYTES = MAX_GALLERY_FILE_SIZE_MB * 1024 * 1024;
export const ACCEPTED_GALLERY_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const DEFAULT_SCHOOL_GALLERY_CATEGORIES: ArtSchoolGalleryCategory[] = [
  {
    id: 'cat-school-infrastructure',
    name: 'School Infrastructure',
    description: 'Campus architecture, courtyards, libraries, and gallery halls',
    isActive: true,
    sortOrder: 0,
  },
  {
    id: 'cat-classrooms-studios',
    name: 'Classrooms & Studios',
    description: 'Painting ateliers, rehearsal halls, pottery wheels, and studio benches',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'cat-student-activities',
    name: 'Student Activities',
    description: 'Daily practice sessions, plein-air sketching, and group collaborations',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'cat-workshops-training',
    name: 'Workshops & Training',
    description: 'Masterclasses, visiting artist intensives, and hands-on demonstrations',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'cat-art-exhibitions',
    name: 'Art Exhibitions',
    description: 'Annual juried shows, gallery openings, and public installations',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'cat-events-celebrations',
    name: 'Events & Celebrations',
    description: 'Cultural festivals, recitals, convocations, and milestone gatherings',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'cat-student-artwork',
    name: 'Student Artwork',
    description: 'Original student paintings, sculptures, ceramics, and studio pieces',
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'cat-faculty-activities',
    name: 'Faculty & Activities',
    description: 'Mentors at work, portfolio critiques, and faculty demonstrations',
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 'cat-achievements',
    name: 'Achievements',
    description: 'Awards, honours, competition wins, and institutional recognitions',
    isActive: true,
    sortOrder: 8,
  },
];

/**
 * Returns all gallery images strictly belonging to the given Art School profile ID,
 * sorted deterministically by sortOrder ascending (then uploadedAt descending).
 */
export function getSchoolGalleryImages(creator?: CreatorProfile | null): ArtSchoolGalleryImage[] {
  if (!creator) return [];
  const raw = Array.isArray(creator.schoolDetails?.galleryImages)
    ? creator.schoolDetails!.galleryImages!
    : Array.isArray(creator.galleryImages)
    ? creator.galleryImages
    : [];

  return raw
    .filter((img) => {
      if (!img || !img.imageUrl) return false;
      // Enforce strict school profile isolation so images never mix across Art Schools
      if (img.schoolProfileId && img.schoolProfileId !== creator.id) return false;
      return true;
    })
    .map((img, idx) => ({
      ...img,
      schoolProfileId: img.schoolProfileId || creator.id,
      sortOrder: typeof img.sortOrder === 'number' ? img.sortOrder : idx,
    }))
    .sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return new Date(b.uploadedAt || 0).getTime() - new Date(a.uploadedAt || 0).getTime();
    });
}

/**
 * Returns strictly published gallery images for a public Art School profile.
 * Unpublished drafts and deleted items are never returned.
 */
export function getPublishedSchoolGalleryImages(
  creator?: CreatorProfile | null
): ArtSchoolGalleryImage[] {
  return getSchoolGalleryImages(creator).filter((img) => Boolean(img.isPublished));
}

export interface OptimizedGalleryUploadResult {
  dataUrl: string;
  aspectRatio: 'landscape' | 'portrait' | 'square';
  width: number;
  height: number;
  sizeKb: number;
  suggestedTitle: string;
}

export function deriveTitleFromFilename(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'Untitled Studio Photograph';
  return cleaned.replace(/\b\w/g, (ch) => ch.toUpperCase()).slice(0, 80);
}

/**
 * Validates and optimizes an uploaded gallery image using client-side canvas downscaling
 * so photographs load fast with crisp visual fidelity while respecting localStorage limits.
 */
export function optimizeGalleryImageFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<OptimizedGalleryUploadResult> {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error(`"${file.name}" is not a supported image format (JPG, PNG, or WebP).`));
      return;
    }
    if (file.size > MAX_GALLERY_FILE_SIZE_BYTES) {
      reject(
        new Error(
          `"${file.name}" exceeds the ${MAX_GALLERY_FILE_SIZE_MB} MB upload limit.`
        )
      );
      return;
    }

    onProgress?.(20);
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      onProgress?.(55);
      const naturalW = img.naturalWidth || img.width || 1200;
      const naturalH = img.naturalHeight || img.height || 900;

      const ratio = naturalW / Math.max(1, naturalH);
      const aspectRatio: 'landscape' | 'portrait' | 'square' =
        ratio > 1.15 ? 'landscape' : ratio < 0.88 ? 'portrait' : 'square';

      const maxLongestEdge = 1440;
      let targetW = naturalW;
      let targetH = naturalH;

      if (Math.max(naturalW, naturalH) > maxLongestEdge) {
        if (naturalW >= naturalH) {
          targetW = maxLongestEdge;
          targetH = Math.round((naturalH * maxLongestEdge) / naturalW);
        } else {
          targetH = maxLongestEdge;
          targetW = Math.round((naturalW * maxLongestEdge) / naturalH);
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, targetW);
      canvas.height = Math.max(1, targetH);
      const ctx = canvas.getContext('2d');

      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        reject(new Error(`Unable to process "${file.name}". Please try another photo.`));
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      URL.revokeObjectURL(objectUrl);
      onProgress?.(82);

      try {
        let dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        // Step down gently if encoded image is still heavy to keep gallery snappy
        if (dataUrl.length > 340000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        }
        if (dataUrl.length > 260000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.62);
        }
        onProgress?.(100);
        resolve({
          dataUrl,
          aspectRatio,
          width: targetW,
          height: targetH,
          sizeKb: Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024)),
          suggestedTitle: deriveTitleFromFilename(file.name),
        });
      } catch {
        reject(new Error(`Unable to optimize "${file.name}".`));
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`"${file.name}" could not be read as a valid image.`));
    };

    img.src = objectUrl;
  });
}

export function validateGalleryItemFields(values: {
  title: string;
  category: string;
  description?: string;
}): { title?: string; category?: string; description?: string } {
  const errors: { title?: string; category?: string; description?: string } = {};
  const trimmedTitle = values.title.trim();
  const trimmedCategory = values.category.trim();
  const trimmedDesc = (values.description || '').trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a title for this image.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be 100 characters or fewer.';
  }

  if (!trimmedCategory) {
    errors.category = 'Please select a gallery category.';
  }

  if (trimmedDesc.length > 420) {
    errors.description = 'Description must be 420 characters or fewer.';
  }

  return errors;
}
