import {
  Creation,
  ShowcaseContentType,
  ShowcaseExternalLinkItem,
  ShowcaseMediaPlatform,
} from '../types';
import { isCorruptTinyImage } from './imageUtils';
import {
  detectExternalMediaClient,
  isSafeEmbedUrl,
  sanitizeExternalHttpUrl,
} from './mediaLinks';

export type ShowcasePresentationType =
  | 'music_audio'
  | 'artwork_gallery'
  | 'video_reel'
  | 'photography_portfolio'
  | 'writing_article'
  | 'performance_stage'
  | 'film_creator'
  | 'makeup_transformation'
  | 'culinary_chef'
  | 'design_digital'
  | 'product_service';

export interface PresentationSectionMeta {
  type: ShowcasePresentationType;
  label: string;
  eyebrow: string;
  order: number;
}

export const PRESENTATION_SECTIONS: Record<ShowcasePresentationType, PresentationSectionMeta> = {
  music_audio: {
    type: 'music_audio',
    label: 'Music & Audio',
    eyebrow: 'Discography & Recordings',
    order: 1,
  },
  film_creator: {
    type: 'film_creator',
    label: 'Films & Reels',
    eyebrow: 'Screening Room',
    order: 2,
  },
  video_reel: {
    type: 'video_reel',
    label: 'Videos & Reels',
    eyebrow: 'Motion & Visuals',
    order: 3,
  },
  performance_stage: {
    type: 'performance_stage',
    label: 'Performances & Productions',
    eyebrow: 'Stage & Live Works',
    order: 4,
  },
  artwork_gallery: {
    type: 'artwork_gallery',
    label: 'Artwork Gallery',
    eyebrow: 'Visual Creations',
    order: 5,
  },
  photography_portfolio: {
    type: 'photography_portfolio',
    label: 'Photography Portfolio',
    eyebrow: 'Curated Frames',
    order: 6,
  },
  makeup_transformation: {
    type: 'makeup_transformation',
    label: 'Transformations & Looks',
    eyebrow: 'Beauty & Artistry',
    order: 7,
  },
  culinary_chef: {
    type: 'culinary_chef',
    label: 'Culinary Showcase',
    eyebrow: 'Dishes & Recipes',
    order: 8,
  },
  design_digital: {
    type: 'design_digital',
    label: 'Projects & Case Studies',
    eyebrow: 'Design & Digital Portfolio',
    order: 9,
  },
  writing_article: {
    type: 'writing_article',
    label: 'Writing & Articles',
    eyebrow: 'Editorial & Stories',
    order: 10,
  },
  product_service: {
    type: 'product_service',
    label: 'Products & Services',
    eyebrow: 'Offerings & Commissions',
    order: 11,
  },
};

export interface ResolvedShowcaseItem {
  raw: Creation;
  presentation: ShowcasePresentationType;
  contentType: ShowcaseContentType;
  title: string;
  description: string;
  images: string[];
  coverImage: string | null;
  externalLinks: ShowcaseExternalLinkItem[];
  primaryExternalLink: ShowcaseExternalLinkItem | null;
  platform?: ShowcaseMediaPlatform;
  directAudioUrl?: string;
  directVideoUrl?: string;
  embedUrl?: string;
  canEmbed: boolean;
  isVerticalVideo: boolean;
  articleBody: string;
  readingTimeMinutes?: number;
  medium?: string;
  dimensions?: string;
  duration?: string;
  eventDate?: string;
  venue?: string;
  credits?: string;
  pricing?: string;
  projectDetails?: string;
  projectLink?: string;
  instructions?: string;
  cuisineStyle?: string;
  cameraMeta?: string;
  publishedDateLabel: string;
}

const isDirectVideoFile = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
};

const isDirectAudioFile = (url?: string): boolean => {
  if (!url) return false;
  return url.startsWith('data:audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)(\?.*)?$/i.test(url);
};

const isVerticalVideoUrl = (url?: string, platform?: ShowcaseMediaPlatform): boolean => {
  if (platform === 'YouTube Shorts') return true;
  if (!url) return false;
  const lower = url.toLowerCase();
  return lower.includes('/shorts/') || lower.includes('/reel/') || lower.includes('tiktok.com');
};

const formatShowcaseDate = (isoOrDate?: string): string => {
  if (!isoOrDate) return 'Published';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const normalizeDiscipline = (discipline?: string): string =>
  (discipline || '').trim().toLowerCase();

export const inferContentTypeForPublic = (item: Creation): ShowcaseContentType => {
  if (item.content_type) return item.content_type;
  if (item.isDanceEvent || item.isTheatreShowcase || (item.eventDate && item.venue)) {
    return 'Event / Exhibition';
  }
  if (item.photoEntryType === 'gallery' || (item.galleryPhotos && item.galleryPhotos.length > 1)) {
    return 'Photo Gallery';
  }
  if (
    item.mediaType === 'video' ||
    item.isFilmProject ||
    item.isContentCreatorShowcase ||
    item.videoUrl ||
    item.trailerUrl
  ) {
    return 'Video / Reel';
  }
  if (item.mediaType === 'audio' || item.audioUrl || item.spotifyUrl || item.albumName) {
    return 'Music / Audio';
  }
  if (
    item.mediaType === 'text' ||
    item.writingType ||
    item.content ||
    item.articleContent ||
    item.isPublication
  ) {
    return 'Article / Story';
  }
  if (item.isDigitalITShowcase || item.isDesignShowcase || item.projectDetails) {
    return 'Project / Portfolio';
  }
  if (item.isCheffShowcase && item.specialRecipesName) {
    return 'Tutorial / Behind the Scenes';
  }
  if (item.isCraftShowcase && item.pricing) {
    return 'Product / Service';
  }
  return 'Artwork / Creative Work';
};

const collectImages = (item: Creation): string[] => {
  const candidates: Array<string | undefined> = [
    ...(item.mediaGallery || []),
    ...(item.images || []),
    ...(item.galleryPhotos || []),
    ...(item.makeupPhotos || []),
    ...(item.digitalImages || []),
    ...(item.craftImages || []),
    ...(item.designImages || []),
    ...(item.otherImages || []),
    ...(item.dramaImages || []),
    ...(item.eventPhotos || []),
    ...(item.projectPhotos || []),
    ...(item.recipesImages || []),
    ...(item.cheffEventImages || []),
    item.posterUrl,
    item.thumbnailUrl,
    item.thumbnail_url,
    item.albumCover,
    item.mediaUrl,
  ];
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const src of candidates) {
    if (!src || isCorruptTinyImage(src)) continue;
    if (src.startsWith('data:audio/') || src.startsWith('data:video/')) continue;
    if (!seen.has(src)) {
      seen.add(src);
      valid.push(src);
    }
  }
  return valid;
};

const collectExternalLinks = (item: Creation): ShowcaseExternalLinkItem[] => {
  if (Array.isArray(item.external_links) && item.external_links.length > 0) {
    return item.external_links.filter((link) => Boolean(sanitizeExternalHttpUrl(link.external_url)));
  }

  // Synthesize from top-level external_url or legacy provider links
  const legacyUrlCandidates = [
    item.external_url,
    item.spotifyUrl,
    item.youtubeUrl,
    item.trailerUrl,
    item.contentLink,
    item.videoUrl && !isDirectVideoFile(item.videoUrl) ? item.videoUrl : undefined,
    item.audioUrl && !isDirectAudioFile(item.audioUrl) ? item.audioUrl : undefined,
    item.externalUrl,
  ];

  for (const candidate of legacyUrlCandidates) {
    const safeUrl = sanitizeExternalHttpUrl(candidate);
    if (!safeUrl) continue;
    const detected = detectExternalMediaClient(safeUrl);
    if (!detected) continue;
    const resolvedEmbed = isSafeEmbedUrl(item.embed_url) ? item.embed_url : detected.embed_url;
    return [
      {
        id: `ext-${item.id}`,
        platform: item.platform || detected.platform,
        external_url: safeUrl,
        media_type: item.media_type || detected.media_type,
        embed_url: resolvedEmbed,
        can_embed: Boolean(resolvedEmbed && (item.media_metadata?.canEmbed ?? detected.can_embed)),
        thumbnail_url:
          sanitizeExternalHttpUrl(item.thumbnail_url) ||
          sanitizeExternalHttpUrl(item.thumbnailUrl) ||
          detected.thumbnail_url,
        favicon_url: item.media_metadata?.faviconUrl || detected.favicon_url,
        display_title: item.external_title || item.title || detected.display_title,
        external_description: item.external_description || item.description || '',
        media_metadata: item.media_metadata || detected.media_metadata,
      },
    ];
  }

  return [];
};

/**
 * Resolves the appropriate public presentation component for any published Showcase item.
 *
 * Precedence:
 * 1. Actual media type & platform (e.g., YouTube video by a Music artist -> Video player; Spotify track -> Music player).
 * 2. Selected content type (e.g., Photo Gallery, Article / Story, Product / Service, Project / Portfolio).
 * 3. Artist's registered discipline default when content type is general or discipline-aligned.
 */
export const resolveShowcasePresentation = (
  item: Creation,
  artistDiscipline?: string
): ResolvedShowcaseItem => {
  const discipline = normalizeDiscipline(artistDiscipline || item.artistDiscipline || item.category);
  const contentType = inferContentTypeForPublic(item);
  const images = collectImages(item);
  const externalLinks = collectExternalLinks(item);
  const primaryExternalLink = externalLinks[0] || null;

  const directAudioUrl =
    item.audioUrl && isDirectAudioFile(item.audioUrl) ? item.audioUrl : undefined;
  const directVideoUrl =
    item.videoUrl && isDirectVideoFile(item.videoUrl) ? item.videoUrl : undefined;

  const platform: ShowcaseMediaPlatform | undefined =
    item.platform || primaryExternalLink?.platform;

  const rawEmbed =
    (isSafeEmbedUrl(item.embed_url) ? item.embed_url : undefined) ||
    (isSafeEmbedUrl(primaryExternalLink?.embed_url) ? primaryExternalLink?.embed_url : undefined);
  const canEmbed = Boolean(rawEmbed && (primaryExternalLink?.can_embed ?? true));

  const isVerticalVideo =
    isVerticalVideoUrl(primaryExternalLink?.external_url || item.videoUrl || item.youtubeUrl, platform);

  const hasVideoMedia = Boolean(
    directVideoUrl ||
      primaryExternalLink?.media_type === 'video' ||
      platform === 'YouTube' ||
      platform === 'YouTube Shorts' ||
      platform === 'Vimeo' ||
      item.media_type === 'video'
  );

  const hasAudioMedia = Boolean(
    directAudioUrl ||
      primaryExternalLink?.media_type === 'audio' ||
      platform === 'Spotify' ||
      platform === 'SoundCloud' ||
      platform === 'Apple Music' ||
      platform === 'Amazon Music' ||
      platform === 'YouTube Music' ||
      item.media_type === 'audio'
  );

  const isChef = discipline.includes('chef') || discipline.includes('cheff') || Boolean(item.isCheffShowcase);
  const isMakeup = discipline.includes('makeup') || discipline.includes('makup') || Boolean(item.isMakeupShowcase);
  const isDanceOrTheatre =
    discipline.includes('dance') ||
    discipline.includes('theatre') ||
    discipline.includes('theater') ||
    Boolean(item.isDanceEvent || item.isTheatreShowcase);
  const isFilmOrCreator =
    discipline.includes('film') ||
    discipline.includes('content creator') ||
    Boolean(item.isFilmProject || item.isContentCreatorShowcase);
  const isDesignOrDigital =
    discipline.includes('design') ||
    discipline.includes('digital') ||
    discipline.includes('it') ||
    Boolean(item.isDesignShowcase || item.isDigitalITShowcase);
  const isPhotography = discipline.includes('photo');
  const isWriting = discipline.includes('writing') || discipline.includes('writer');

  const articleBody = (item.articleContent || item.content || item.articleBody || '').trim();
  const hasRichArticle =
    contentType === 'Article / Story' ||
    primaryExternalLink?.media_type === 'article' ||
    platform === 'Medium' ||
    Boolean(articleBody.length > 80);

  let presentation: ShowcasePresentationType;

  // Step 1: Actual playback media type takes precedence
  if (hasAudioMedia) {
    presentation = 'music_audio';
  } else if (hasVideoMedia) {
    if (isChef && (contentType === 'Tutorial / Behind the Scenes' || Boolean(item.instructions))) {
      presentation = 'culinary_chef';
    } else if (isDanceOrTheatre && (contentType === 'Event / Exhibition' || Boolean(item.venue || item.eventDate))) {
      presentation = 'performance_stage';
    } else if (isFilmOrCreator) {
      presentation = 'film_creator';
    } else {
      presentation = 'video_reel';
    }
  }
  // Step 2: Explicit non-playback content types
  else if (contentType === 'Product / Service') {
    presentation = 'product_service';
  } else if (hasRichArticle) {
    presentation = 'writing_article';
  } else if (contentType === 'Photo Gallery') {
    if (isMakeup) {
      presentation = 'makeup_transformation';
    } else if (isChef) {
      presentation = 'culinary_chef';
    } else {
      presentation = 'photography_portfolio';
    }
  } else if (contentType === 'Project / Portfolio') {
    presentation = 'design_digital';
  } else if (contentType === 'Event / Exhibition') {
    presentation = 'performance_stage';
  } else if (contentType === 'Tutorial / Behind the Scenes') {
    if (isChef) {
      presentation = 'culinary_chef';
    } else if (isMakeup) {
      presentation = 'makeup_transformation';
    } else if (isDesignOrDigital) {
      presentation = 'design_digital';
    } else {
      presentation = 'artwork_gallery';
    }
  } else if (contentType === 'Music / Audio') {
    presentation = 'music_audio';
  } else if (contentType === 'Video / Reel') {
    presentation = isFilmOrCreator ? 'film_creator' : 'video_reel';
  }
  // Step 3: Discipline-specific defaults for Artwork / Creative Work & general visual items
  else if (isChef) {
    presentation = 'culinary_chef';
  } else if (isMakeup) {
    presentation = 'makeup_transformation';
  } else if (isDanceOrTheatre) {
    presentation = 'performance_stage';
  } else if (isPhotography) {
    presentation = 'photography_portfolio';
  } else if (isDesignOrDigital) {
    presentation = 'design_digital';
  } else if (isWriting && !images.length) {
    presentation = 'writing_article';
  } else {
    presentation = 'artwork_gallery';
  }

  const title =
    item.title ||
    item.specialRecipesName ||
    item.cheffEventName ||
    item.projectName ||
    item.dramaName ||
    item.theatreEventName ||
    item.eventName ||
    item.craftName ||
    item.designName ||
    item.otherCreationName ||
    primaryExternalLink?.display_title ||
    'Untitled Work';

  const description =
    item.description ||
    item.excerpt ||
    item.dramaDescription ||
    item.digitalDescription ||
    item.craftDescription ||
    item.designDescription ||
    item.otherDescription ||
    item.makeupDescription ||
    item.contentDescription ||
    primaryExternalLink?.external_description ||
    '';

  const coverImage =
    images[0] ||
    sanitizeExternalHttpUrl(primaryExternalLink?.thumbnail_url) ||
    sanitizeExternalHttpUrl(item.thumbnail_url) ||
    null;

  const computedWordCount =
    item.wordCount || (articleBody ? articleBody.split(/\s+/).filter(Boolean).length : 0);
  const readingTimeMinutes =
    item.readingTimeMinutes ||
    (computedWordCount > 0 ? Math.max(1, Math.ceil(computedWordCount / 200)) : undefined);

  const cameraParts = [item.camera, item.lens, item.focalLength, item.aperture, item.iso]
    .filter(Boolean)
    .join(' · ');

  const creditsParts = [item.artistNameCredit, item.crewType, item.danceStyle, item.laurels]
    .filter(Boolean)
    .join(' · ');

  return {
    raw: item,
    presentation,
    contentType,
    title,
    description,
    images,
    coverImage,
    externalLinks,
    primaryExternalLink,
    platform,
    directAudioUrl,
    directVideoUrl,
    embedUrl: rawEmbed,
    canEmbed,
    isVerticalVideo,
    articleBody,
    readingTimeMinutes,
    medium: item.medium || item.craftMaterial || item.designSubCategory || item.digitalITType,
    dimensions: item.dimensions,
    duration: item.duration || item.runtime,
    eventDate: item.eventDate || item.heldMonthYear || item.makeupEventMonthYear,
    venue: item.venue || item.heldLocation || item.location || item.restaurantName,
    credits: creditsParts || undefined,
    pricing: item.pricing,
    projectDetails: item.projectDetails || item.digitalRecognition,
    projectLink:
      sanitizeExternalHttpUrl(item.projectLink) ||
      sanitizeExternalHttpUrl(item.externalUrl) ||
      sanitizeExternalHttpUrl(primaryExternalLink?.external_url) ||
      undefined,
    instructions: item.instructions,
    cuisineStyle: item.cuisineStyle,
    cameraMeta: cameraParts || undefined,
    publishedDateLabel: formatShowcaseDate(item.createdAt),
  };
};

export interface ShowcasePresentationGroup {
  meta: PresentationSectionMeta;
  items: ResolvedShowcaseItem[];
}

export const groupResolvedShowcaseItems = (
  items: ResolvedShowcaseItem[]
): ShowcasePresentationGroup[] => {
  const buckets = new Map<ShowcasePresentationType, ResolvedShowcaseItem[]>();
  for (const resolved of items) {
    const existing = buckets.get(resolved.presentation);
    if (existing) {
      existing.push(resolved);
    } else {
      buckets.set(resolved.presentation, [resolved]);
    }
  }

  return Array.from(buckets.entries())
    .map(([type, groupItems]) => ({
      meta: PRESENTATION_SECTIONS[type],
      items: groupItems,
    }))
    .sort((a, b) => a.meta.order - b.meta.order);
};
