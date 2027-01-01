import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Film,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Link2,
  Loader2,
  MapPin,
  Maximize2,
  Music,
  Palette,
  Pencil,
  Play,
  ShoppingBag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Creation,
  CreatorProfile,
  ShowcaseContentType,
  ShowcaseExternalLinkItem,
  ShowcaseMediaSourceType,
  ShowcasePublishStatus,
} from '../types';
import { compressImageFile, isCorruptTinyImage } from '../utils/imageUtils';
import {
  detectExternalMediaClient,
  fetchExternalMediaPreview,
  sanitizeExternalHttpUrl,
  SUPPORTED_PLATFORMS_SUMMARY,
} from '../utils/mediaLinks';
import { ExternalMediaPreview } from './ExternalMediaPreview';
import {
  LightboxImageItem,
  UniversalImageLightbox,
} from './showcase-renderers/UniversalImageLightbox';

export const SHOWCASE_CONTENT_TYPES: ReadonlyArray<{
  value: ShowcaseContentType;
  shortLabel: string;
  helper: string;
  mediaType: Creation['mediaType'];
}> = [
  {
    value: 'Artwork / Creative Work',
    shortLabel: 'Artwork',
    helper: 'Paintings, illustrations, sculptures, installations, or original creative pieces.',
    mediaType: 'image',
  },
  {
    value: 'Photo Gallery',
    shortLabel: 'Photo Gallery',
    helper: 'Curated photography series, editorial shoots, or multi-frame visual collections.',
    mediaType: 'image',
  },
  {
    value: 'Video / Reel',
    shortLabel: 'Video / Reel',
    helper: 'Showreels, performance films, short clips, or hosted video links.',
    mediaType: 'video',
  },
  {
    value: 'Music / Audio',
    shortLabel: 'Music / Audio',
    helper: 'Original tracks, vocal sessions, podcasts, or streaming audio links.',
    mediaType: 'audio',
  },
  {
    value: 'Article / Story',
    shortLabel: 'Article / Story',
    helper: 'Essays, creative writing, artist statements, scripts, or long-form stories.',
    mediaType: 'text',
  },
  {
    value: 'Project / Portfolio',
    shortLabel: 'Project / Portfolio',
    helper: 'Case studies, commissions, design systems, digital builds, or multidisciplinary works.',
    mediaType: 'image',
  },
  {
    value: 'Tutorial / Behind the Scenes',
    shortLabel: 'Tutorial / BTS',
    helper: 'Process breakdowns, studio guides, recipes, workshops, or creative walkthroughs.',
    mediaType: 'image',
  },
  {
    value: 'Event / Exhibition',
    shortLabel: 'Event / Exhibition',
    helper: 'Upcoming concerts, gallery exhibitions, screenings, stage shows, or showcases.',
    mediaType: 'image',
  },
  {
    value: 'Product / Service',
    shortLabel: 'Product / Service',
    helper: 'Art prints, handcrafted goods, commissioned services, bookings, or offerings.',
    mediaType: 'image',
  },
];

const getContentTypeIcon = (type: ShowcaseContentType, className = 'w-4 h-4') => {
  switch (type) {
    case 'Artwork / Creative Work':
      return <Palette className={className} />;
    case 'Photo Gallery':
      return <ImageIcon className={className} />;
    case 'Video / Reel':
      return <Film className={className} />;
    case 'Music / Audio':
      return <Music className={className} />;
    case 'Article / Story':
      return <BookOpen className={className} />;
    case 'Project / Portfolio':
      return <Briefcase className={className} />;
    case 'Tutorial / Behind the Scenes':
      return <GraduationCap className={className} />;
    case 'Event / Exhibition':
      return <Calendar className={className} />;
    case 'Product / Service':
      return <ShoppingBag className={className} />;
  }
};

export const inferShowcaseContentType = (item: Creation): ShowcaseContentType => {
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
  if (item.mediaType === 'text' || item.writingType || item.content || item.articleContent || item.isPublication) {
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

const getItemTitle = (item: Creation): string =>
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
  'Untitled Work';

const getItemDescription = (item: Creation): string =>
  item.description ||
  item.excerpt ||
  item.dramaDescription ||
  item.digitalDescription ||
  item.craftDescription ||
  item.designDescription ||
  item.otherDescription ||
  item.makeupDescription ||
  item.contentDescription ||
  '';

const getItemImages = (item: Creation): string[] => {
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
    item.albumCover,
    item.mediaUrl,
  ];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const src of candidates) {
    if (!src || isCorruptTinyImage(src)) continue;
    // Skip raw audio/video data URLs as image thumbnails
    if (src.startsWith('data:audio/') || src.startsWith('data:video/')) continue;
    if (!seen.has(src)) {
      seen.add(src);
      clean.push(src);
    }
  }
  return clean;
};

const extractYouTubeId = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

const extractVimeoId = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : null;
};

const extractSpotifyEmbedUrl = (url?: string): string | null => {
  if (!url) return null;
  const match = url.match(/open\.spotify\.com\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/);
  if (!match) return null;
  return `https://open.spotify.com/embed/${match[1]}/${match[2]}`;
};

const isDirectMediaFileUrl = (url?: string, kind: 'video' | 'audio' = 'video'): boolean => {
  if (!url) return false;
  if (kind === 'video') {
    return url.startsWith('data:video/') || /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url);
  }
  return url.startsWith('data:audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)(\?.*)?$/i.test(url);
};

const formatDisplayDate = (isoOrDate?: string): string => {
  if (!isoOrDate) return 'Recently';
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const getItemExternalLinks = (item: Creation): ShowcaseExternalLinkItem[] => {
  if (Array.isArray(item.external_links) && item.external_links.length > 0) {
    return item.external_links.filter((link) => Boolean(sanitizeExternalHttpUrl(link.external_url)));
  }
  const singleUrl = sanitizeExternalHttpUrl(item.external_url);
  if (singleUrl) {
    const detected = detectExternalMediaClient(singleUrl);
    if (detected) {
      return [
        {
          id: `ext-${item.id}`,
          platform: item.platform || detected.platform,
          external_url: singleUrl,
          media_type: item.media_type || detected.media_type,
          embed_url: item.embed_url || detected.embed_url,
          can_embed:
            typeof item.media_metadata?.canEmbed === 'boolean'
              ? item.media_metadata.canEmbed
              : Boolean(item.embed_url || detected.can_embed),
          thumbnail_url: item.thumbnail_url || detected.thumbnail_url,
          favicon_url: item.media_metadata?.faviconUrl || detected.favicon_url,
          display_title: item.external_title || getItemTitle(item),
          external_description: item.external_description || getItemDescription(item),
          media_metadata: item.media_metadata || detected.media_metadata,
        },
      ];
    }
  }
  return [];
};

const getDefaultCoverForItem = (item: Creation): string | null => {
  const images = getItemImages(item);
  if (images.length > 0) return images[0];
  const externalThumb =
    sanitizeExternalHttpUrl(item.thumbnail_url) ||
    sanitizeExternalHttpUrl(item.external_links?.[0]?.thumbnail_url);
  if (externalThumb) return externalThumb;
  const ytId = extractYouTubeId(item.videoUrl || item.youtubeUrl || item.trailerUrl || item.contentLink);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return null;
};

interface ShowcaseFormState {
  content_type: ShowcaseContentType;
  mediaSourceType: ShowcaseMediaSourceType;
  externalLinks: ShowcaseExternalLinkItem[];
  title: string;
  description: string;
  images: string[];
  medium: string;
  dimensions: string;
  videoUrl: string;
  thumbnailUrl: string;
  audioUrl: string;
  coverImageUrl: string;
  articleContent: string;
  projectDetails: string;
  projectLink: string;
  instructions: string;
  eventDate: string;
  venue: string;
  posterUrl: string;
  pricing: string;
}

const createEmptyFormState = (contentType: ShowcaseContentType): ShowcaseFormState => ({
  content_type: contentType,
  mediaSourceType: 'upload',
  externalLinks: [],
  title: '',
  description: '',
  images: [],
  medium: '',
  dimensions: '',
  videoUrl: '',
  thumbnailUrl: '',
  audioUrl: '',
  coverImageUrl: '',
  articleContent: '',
  projectDetails: '',
  projectLink: '',
  instructions: '',
  eventDate: '',
  venue: '',
  posterUrl: '',
  pricing: '',
});

const buildFormStateFromCreation = (item: Creation): ShowcaseFormState => {
  const inferred = inferShowcaseContentType(item);
  const images = getItemImages(item);
  const externalLinks = getItemExternalLinks(item);
  const mediaSourceType: ShowcaseMediaSourceType =
    item.media_source_type || (externalLinks.length > 0 ? 'external_link' : 'upload');
  return {
    content_type: inferred,
    mediaSourceType,
    externalLinks,
    title: getItemTitle(item),
    description: getItemDescription(item),
    images,
    medium: item.medium || item.craftMaterial || '',
    dimensions: item.dimensions || '',
    videoUrl: item.videoUrl || item.trailerUrl || item.contentLink || item.youtubeUrl || '',
    thumbnailUrl: item.thumbnailUrl || item.thumbnail_url || images[0] || '',
    audioUrl: item.audioUrl || item.spotifyUrl || item.youtubeUrl || '',
    coverImageUrl: item.albumCover || images[0] || '',
    articleContent: item.articleContent || item.content || item.articleBody || '',
    projectDetails: item.projectDetails || item.digitalRecognition || '',
    projectLink: item.projectLink || item.externalUrl || item.channelLink || '',
    instructions: item.instructions || '',
    eventDate: item.eventDate || item.heldMonthYear || '',
    venue: item.venue || item.heldLocation || item.location || '',
    posterUrl: item.posterUrl || images[0] || '',
    pricing: item.pricing || '',
  };
};

interface UnifiedShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  isPublicView?: boolean;
}

const CoverImageBox: React.FC<{
  src: string | null;
  alt: string;
  contentType: ShowcaseContentType;
  aspectClass?: string;
}> = ({ src, alt, contentType, aspectClass = 'aspect-[4/3]' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full shrink-0 bg-[#F5F1E8] flex flex-col items-center justify-center p-6 text-center select-none border-b border-stone-200/70`}
      >
        <div className="w-11 h-11 rounded-xl bg-white border border-stone-200/90 text-[#0B556A] flex items-center justify-center mb-3 shadow-2xs">
          {getContentTypeIcon(contentType, 'w-5 h-5')}
        </div>
        <span className="text-xs font-medium tracking-wide text-[#0B1E38]/70">
          {contentType}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full shrink-0 overflow-hidden bg-[#F5F1E8] border-b border-stone-200/70`}>
      <img
        src={resolveSafeImageUrl(src)}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="block w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
};

export const UnifiedShowcase: React.FC<UnifiedShowcaseProps> = ({
  creator,
  isOwnProfile,
  isPublicView = false,
}) => {
  const { creations, addCreation, updateCreation, deleteCreation, addPost, showToast } = useApp();

  const canManage = isOwnProfile && !isPublicView;

  const [selectedContentType, setSelectedContentType] = useState<ShowcaseContentType>(
    'Artwork / Creative Work'
  );
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Creation | null>(null);
  const [form, setForm] = useState<ShowcaseFormState>(
    createEmptyFormState('Artwork / Creative Work')
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [externalLinkInput, setExternalLinkInput] = useState('');
  const [externalLinkError, setExternalLinkError] = useState<string | null>(null);
  const [isFetchingLinkPreview, setIsFetchingLinkPreview] = useState(false);

  const [viewingItem, setViewingItem] = useState<Creation | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [viewerImgFailed, setViewerImgFailed] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    images: LightboxImageItem[];
    initialIndex: number;
  } | null>(null);
  const [deletingItem, setDeletingItem] = useState<Creation | null>(null);

  const multiImageInputRef = useRef<HTMLInputElement | null>(null);
  const singleImageInputRef = useRef<HTMLInputElement | null>(null);
  const externalCoverInputRef = useRef<HTMLInputElement | null>(null);
  const mediaFileInputRef = useRef<HTMLInputElement | null>(null);

  const liveDetectedLink = useMemo(
    () => (externalLinkInput.trim() ? detectExternalMediaClient(externalLinkInput) : null),
    [externalLinkInput]
  );

  useEffect(() => {
    setViewerImgFailed(false);
  }, [viewingItem?.id, activeSlideIndex]);

  // Close open modals cleanly on Escape (paused while Lightbox handles Escape on top)
  useEffect(() => {
    if (lightboxState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (deletingItem) {
        setDeletingItem(null);
      } else if (isFormOpen) {
        setIsFormOpen(false);
      } else if (viewingItem) {
        setViewingItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deletingItem, isFormOpen, viewingItem, lightboxState]);

  const creatorItems = useMemo(() => {
    const owned = creations.filter((item) => item.creatorId === creator.id);
    const visible = canManage
      ? owned
      : owned.filter((item) => (item.publishStatus || 'published') !== 'draft');
    return [...visible].sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );
  }, [creations, creator.id, canManage]);

  const publishedCount = useMemo(
    () => creatorItems.filter((i) => (i.publishStatus || 'published') === 'published').length,
    [creatorItems]
  );

  const draftCount = useMemo(
    () => creatorItems.filter((i) => i.publishStatus === 'draft').length,
    [creatorItems]
  );

  const filteredItems = useMemo(() => {
    if (!canManage || statusFilter === 'all') return creatorItems;
    return creatorItems.filter(
      (item) => (item.publishStatus || 'published') === statusFilter
    );
  }, [creatorItems, canManage, statusFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(createEmptyFormState(selectedContentType));
    setFormError(null);
    setExternalLinkInput('');
    setExternalLinkError(null);
    setIsFormOpen(true);
  };

  const openEditModal = (item: Creation) => {
    const hydrated = buildFormStateFromCreation(item);
    setEditingItem(item);
    setForm(hydrated);
    setSelectedContentType(hydrated.content_type);
    setFormError(null);
    setExternalLinkInput('');
    setExternalLinkError(null);
    setViewingItem(null);
    setIsFormOpen(true);
  };

  const openViewerModal = (item: Creation) => {
    setActiveSlideIndex(0);
    setViewingItem(item);
  };

  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setIsUploadingMedia(true);
    setFormError(null);
    try {
      const remainingSlots = Math.max(0, 12 - form.images.length);
      const selected = files.slice(0, remainingSlots);
      const settled = await Promise.allSettled(
        selected.map((file) => compressImageFile(file, 1280, 1280, 0.8))
      );
      const valid = settled
        .filter((res): res is PromiseFulfilledResult<string> => res.status === 'fulfilled')
        .map((res) => res.value)
        .filter((src) => Boolean(src) && !isCorruptTinyImage(src));
      if (valid.length > 0) {
        setForm((prev) => ({ ...prev, images: [...prev.images, ...valid] }));
      } else {
        setFormError('Could not preview the selected image file. Please try a JPG, PNG, or WebP image.');
      }
      if (files.length > remainingSlots) {
        showToast('Up to 12 images can be attached per item');
      }
    } catch {
      setFormError('Could not process the selected image. Please try another image file.');
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleSingleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'thumbnailUrl' | 'coverImageUrl' | 'posterUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingMedia(true);
    setFormError(null);
    try {
      const compressed = await compressImageFile(file, 1280, 1280, 0.82);
      if (compressed && !isCorruptTinyImage(compressed)) {
        setForm((prev) => ({ ...prev, [field]: compressed }));
      } else {
        setFormError('Could not preview the selected cover image. Please try a JPG, PNG, or WebP image.');
      }
    } catch {
      setFormError('Could not process the selected cover image. Please try another image file.');
    } finally {
      setIsUploadingMedia(false);
      e.target.value = '';
    }
  };

  const handleDirectMediaUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'video' | 'audio'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxBytes = 12 * 1024 * 1024;
    if (file.size > maxBytes) {
      setFormError(
        `Uploaded ${kind} files must be under 12 MB. For larger files, paste a streaming URL instead.`
      );
      e.target.value = '';
      return;
    }
    setIsUploadingMedia(true);
    setFormError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result) {
        setForm((prev) =>
          kind === 'video' ? { ...prev, videoUrl: result } : { ...prev, audioUrl: result }
        );
      }
      setIsUploadingMedia(false);
    };
    reader.onerror = () => {
      setFormError(`Could not read the selected ${kind} file. Please try another file or URL.`);
      setIsUploadingMedia(false);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const removeImageAt = (index: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.images.length) return prev;
      const copy = [...prev.images];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return { ...prev, images: copy };
    });
  };

  const handleAddExternalLink = async (rawOverride?: string) => {
    const targetUrl = (rawOverride ?? externalLinkInput).trim();
    if (!targetUrl) {
      setExternalLinkError('Paste a public HTTP or HTTPS link first.');
      return;
    }
    const safeUrl = sanitizeExternalHttpUrl(targetUrl);
    if (!safeUrl) {
      setExternalLinkError(
        'Invalid URL. Please enter a valid public HTTP or HTTPS link (e.g. https://...).'
      );
      return;
    }
    if (form.externalLinks.some((l) => l.external_url === safeUrl)) {
      setExternalLinkError('This link is already added to your showcase post.');
      return;
    }
    if (form.externalLinks.length >= 10) {
      setExternalLinkError('Up to 10 external links can be added per showcase post.');
      return;
    }

    setIsFetchingLinkPreview(true);
    setExternalLinkError(null);
    setFormError(null);

    try {
      const result = await fetchExternalMediaPreview(safeUrl);
      if (!result.ok || !result.item) {
        setExternalLinkError(result.error || 'Could not validate this link.');
        return;
      }

      const added = result.item;
      setForm((prev) => ({
        ...prev,
        externalLinks: [...prev.externalLinks, added],
        title: prev.title.trim() ? prev.title : added.display_title,
        description: prev.description.trim()
          ? prev.description
          : added.external_description || prev.description,
      }));
      setExternalLinkInput('');
      showToast(
        result.fetchStatus === 'fetched'
          ? `Added ${added.platform} preview`
          : `Added ${added.platform} link`
      );
    } finally {
      setIsFetchingLinkPreview(false);
    }
  };

  const handleUpdateExternalLinkTitle = (id: string, nextTitle: string) => {
    setForm((prev) => ({
      ...prev,
      externalLinks: prev.externalLinks.map((link) =>
        link.id === id ? { ...link, display_title: nextTitle } : link
      ),
    }));
  };

  const handleMoveExternalLink = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.externalLinks.length) return prev;
      const copy = [...prev.externalLinks];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return { ...prev, externalLinks: copy };
    });
  };

  const handleRemoveExternalLink = (id: string) => {
    setForm((prev) => ({
      ...prev,
      externalLinks: prev.externalLinks.filter((link) => link.id !== id),
    }));
  };

  const validateForm = (targetStatus: ShowcasePublishStatus): string | null => {
    if (!form.title.trim()) {
      return 'Please enter a title before saving.';
    }
    const hasExternalLinks = form.externalLinks.length > 0;

    if (form.mediaSourceType === 'external_link' && targetStatus === 'published') {
      if (!hasExternalLinks) {
        return externalLinkInput.trim()
          ? 'Click "Fetch Preview & Add" to attach your pasted link before publishing.'
          : 'Please add at least one external media link before publishing.';
      }
      return null;
    }

    if (targetStatus === 'published') {
      switch (form.content_type) {
        case 'Article / Story':
          if (!form.articleContent.trim() && !hasExternalLinks) {
            return 'Please write the article or story content (or add an external link) before publishing.';
          }
          break;
        case 'Video / Reel':
          if (!form.videoUrl.trim() && !hasExternalLinks) {
            return 'Please upload a video file or provide a supported video URL.';
          }
          break;
        case 'Music / Audio':
          if (!form.audioUrl.trim() && !hasExternalLinks) {
            return 'Please upload an audio file or provide a supported audio URL.';
          }
          break;
        case 'Event / Exhibition':
          if (!form.eventDate.trim() || !form.venue.trim()) {
            return 'Please provide both the event date and venue before publishing.';
          }
          break;
        case 'Tutorial / Behind the Scenes':
          if (!form.instructions.trim() && !hasExternalLinks) {
            return 'Please add step-by-step instructions or behind-the-scenes notes.';
          }
          break;
        default:
          break;
      }
    }
    return null;
  };

  const handleSave = (publishStatus: ShowcasePublishStatus) => {
    const error = validateForm(publishStatus);
    if (error) {
      setFormError(error);
      return;
    }

    const typeMeta =
      SHOWCASE_CONTENT_TYPES.find((t) => t.value === form.content_type) ||
      SHOWCASE_CONTENT_TYPES[0];

    const sanitizedLinks: ShowcaseExternalLinkItem[] = form.externalLinks
      .map((link) => {
        const cleanUrl = sanitizeExternalHttpUrl(link.external_url);
        if (!cleanUrl) return null;
        return {
          ...link,
          external_url: cleanUrl,
          display_title: link.display_title.trim() || form.title.trim(),
        };
      })
      .filter((item): item is ShowcaseExternalLinkItem => item !== null);

    const primaryLink = sanitizedLinks[0];
    const effectiveSourceType: ShowcaseMediaSourceType =
      form.mediaSourceType === 'external_link' || (sanitizedLinks.length > 0 && form.images.length === 0 && !form.videoUrl && !form.audioUrl)
        ? 'external_link'
        : 'upload';

    const uploadedPrimaryImage =
      form.content_type === 'Video / Reel'
        ? form.thumbnailUrl || form.images[0] || ''
        : form.content_type === 'Music / Audio' || form.content_type === 'Article / Story'
        ? form.coverImageUrl || form.images[0] || ''
        : form.content_type === 'Event / Exhibition'
        ? form.posterUrl || form.images[0] || ''
        : form.images[0] || '';

    const primaryImage =
      uploadedPrimaryImage ||
      form.thumbnailUrl ||
      primaryLink?.thumbnail_url ||
      '';

    const normalizedGallery =
      form.images.length > 0
        ? form.images
        : uploadedPrimaryImage
        ? [uploadedPrimaryImage]
        : [];

    const wordCount =
      form.content_type === 'Article / Story' && form.articleContent.trim()
        ? form.articleContent.trim().split(/\s+/).length
        : undefined;
    const readingTimeMinutes = wordCount ? Math.max(1, Math.ceil(wordCount / 200)) : undefined;

    const nowIso = new Date().toISOString();
    const isSpotifyLink = form.audioUrl.includes('spotify.com');
    const isYouTubeAudio = Boolean(extractYouTubeId(form.audioUrl));
    const isYouTubeVideo = Boolean(extractYouTubeId(form.videoUrl));

    const resolvedMediaType: Creation['mediaType'] =
      effectiveSourceType === 'external_link' && primaryLink
        ? primaryLink.media_type === 'video'
          ? 'video'
          : primaryLink.media_type === 'audio'
          ? 'audio'
          : primaryLink.media_type === 'article'
          ? 'text'
          : 'image'
        : typeMeta.mediaType;

    const payload: Omit<Creation, 'id' | 'createdAt' | 'likesCount'> = {
      creatorId: creator.id,
      artistDiscipline: creator.primaryCategory,
      category: creator.primaryCategory,
      content_type: form.content_type,
      publishStatus,
      updatedAt: nowIso,
      title: form.title.trim(),
      description: form.description.trim(),
      mediaType: resolvedMediaType,
      mediaUrl: primaryImage,
      mediaGallery: normalizedGallery,
      images: normalizedGallery,
      galleryPhotos:
        form.content_type === 'Photo Gallery' ? normalizedGallery : undefined,
      style: form.medium.trim() || creator.primaryCategory,
      year: new Date().getFullYear(),
      medium: form.medium.trim() || undefined,
      dimensions: form.dimensions.trim() || undefined,
      videoUrl:
        form.content_type === 'Video / Reel' ||
        form.content_type === 'Tutorial / Behind the Scenes'
          ? form.videoUrl.trim() || undefined
          : undefined,
      youtubeUrl:
        form.content_type === 'Video / Reel' && isYouTubeVideo
          ? form.videoUrl.trim()
          : form.content_type === 'Music / Audio' && isYouTubeAudio
          ? form.audioUrl.trim()
          : undefined,
      thumbnailUrl: form.thumbnailUrl || primaryLink?.thumbnail_url || undefined,
      audioUrl:
        form.content_type === 'Music / Audio' && !isSpotifyLink && !isYouTubeAudio
          ? form.audioUrl.trim() || undefined
          : undefined,
      spotifyUrl:
        form.content_type === 'Music / Audio' && isSpotifyLink
          ? form.audioUrl.trim()
          : undefined,
      albumCover:
        form.content_type === 'Music / Audio'
          ? form.coverImageUrl || undefined
          : undefined,
      articleContent:
        form.content_type === 'Article / Story'
          ? form.articleContent.trim() || undefined
          : undefined,
      content:
        form.content_type === 'Article / Story'
          ? form.articleContent.trim() || undefined
          : undefined,
      articleBody:
        form.content_type === 'Article / Story'
          ? form.articleContent.trim() || undefined
          : undefined,
      wordCount,
      readingTimeMinutes,
      projectDetails:
        form.content_type === 'Project / Portfolio'
          ? form.projectDetails.trim() || undefined
          : undefined,
      projectLink:
        form.content_type === 'Project / Portfolio'
          ? form.projectLink.trim() || undefined
          : undefined,
      externalUrl:
        primaryLink?.external_url ||
        (form.content_type === 'Project / Portfolio'
          ? form.projectLink.trim() || undefined
          : undefined),
      instructions:
        form.content_type === 'Tutorial / Behind the Scenes'
          ? form.instructions.trim() || undefined
          : undefined,
      eventDate:
        form.content_type === 'Event / Exhibition'
          ? form.eventDate.trim() || undefined
          : undefined,
      venue:
        form.content_type === 'Event / Exhibition'
          ? form.venue.trim() || undefined
          : undefined,
      posterUrl:
        form.content_type === 'Event / Exhibition'
          ? form.posterUrl || undefined
          : undefined,
      pricing:
        form.content_type === 'Product / Service'
          ? form.pricing.trim() || undefined
          : undefined,
      // Universal External Link & Preview fields
      media_source_type: effectiveSourceType,
      external_url: primaryLink?.external_url,
      platform: primaryLink?.platform,
      media_type: primaryLink?.media_type,
      embed_url: primaryLink?.embed_url,
      thumbnail_url: form.thumbnailUrl || primaryLink?.thumbnail_url,
      external_title: primaryLink?.display_title,
      external_description: primaryLink?.external_description,
      media_metadata: primaryLink?.media_metadata,
      external_links: sanitizedLinks.length > 0 ? sanitizedLinks : undefined,
    };

    if (editingItem) {
      updateCreation(editingItem.id, payload);
    } else {
      const created = addCreation(payload);
      if (publishStatus !== 'draft') {
        const postSummary = created.description?.trim()
          ? `${created.title} — ${created.description.trim()}`
          : `New ${created.content_type || created.category} showcase published: "${created.title}"`;
        addPost(
          postSummary,
          created.mediaUrl || created.thumbnail_url || created.posterUrl || undefined,
          created.id,
          created.circleId,
          created.circleName,
          created.category,
          'creation'
        );
      }
      showToast(
        publishStatus === 'draft'
          ? 'Saved to drafts in My Showcase'
          : 'Published to My Showcase, Pre-Seeded Circles & Global AO Wall'
      );
    }

    setIsFormOpen(false);
    setEditingItem(null);
    setFormError(null);
    setExternalLinkInput('');
    setExternalLinkError(null);
  };

  const confirmDelete = () => {
    if (!deletingItem) return;
    deleteCreation(deletingItem.id);
    if (viewingItem?.id === deletingItem.id) {
      setViewingItem(null);
    }
    setDeletingItem(null);
  };

  const toggleItemPublishStatus = (item: Creation) => {
    const nextStatus: ShowcasePublishStatus =
      (item.publishStatus || 'published') === 'draft' ? 'published' : 'draft';
    updateCreation(item.id, { publishStatus: nextStatus });
    if (viewingItem?.id === item.id) {
      setViewingItem({ ...item, publishStatus: nextStatus, updatedAt: new Date().toISOString() });
    }
  };

  const activeHelperText =
    SHOWCASE_CONTENT_TYPES.find((t) => t.value === selectedContentType)?.helper || '';

  return (
    <div className="space-y-8">
      {/* Unified Publishing Control Bar (Owner Studio View) */}
      {canManage && (
        <section className="rounded-2xl border border-[#E5DEC9] bg-[#FAF8F4] p-5 sm:p-7">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E7E1D3] pb-5">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9E7422]">
                  {creator.profileType === 'Art School' ||
                  creator.profileType === 'Institution' ||
                  Boolean(creator.schoolDetails)
                    ? `${creator.primaryCategory} · Art School Showcase`
                    : creator.userType === 'Art Student'
                    ? `${creator.primaryCategory} · Art Student Showcase`
                    : `${creator.primaryCategory} · Unified Showcase`}
                </p>
                <h2 className="font-serif text-2xl sm:text-[1.75rem] font-bold tracking-tight text-[#0B1E38]">
                  My Showcase
                </h2>
                <p className="text-sm text-stone-600 max-w-2xl">
                  {creator.profileType === 'Art School' ||
                  creator.profileType === 'Institution' ||
                  Boolean(creator.schoolDetails)
                    ? 'Publish selected works under your Art School profile — exhibitions, student portfolios, galleries, reels, recitals, articles, tutorials, events, or programs.'
                    : creator.userType === 'Art Student'
                    ? 'Publish selected creative works under your Art Student profile — artwork, photo galleries, reels, music, writing, studio projects, tutorials, or exhibitions.'
                    : 'Publish any format under your artist profile — artwork, photo galleries, reels, music, writing, projects, tutorials, events, or services.'}
                </p>
              </div>
              <div className="text-xs font-medium text-stone-600 shrink-0 tabular-nums">
                {publishedCount} Published · {draftCount} Draft{draftCount === 1 ? '' : 's'}
              </div>
            </div>

            {/* A. Content Type Dropdown + C. Single Create Content Button */}
            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="unified-showcase-content-type"
                  className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#0B1E38]/80"
                >
                  Select Content Type
                </label>
                <div className="relative">
                  <select
                    id="unified-showcase-content-type"
                    value={selectedContentType}
                    onChange={(e) =>
                      setSelectedContentType(e.target.value as ShowcaseContentType)
                    }
                    className="w-full appearance-none rounded-xl border border-stone-300 bg-white pl-4 pr-11 py-3 text-sm font-medium text-[#0B1E38] shadow-2xs transition focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                  >
                    {SHOWCASE_CONTENT_TYPES.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.value}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                </div>
                <p className="text-xs text-stone-500">{activeHelperText}</p>
              </div>

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center justify-center rounded-xl bg-[#0B556A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#084152] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/30 md:mb-5 cursor-pointer"
              >
                + Create Content
              </button>
            </div>
          </div>
        </section>
      )}

      {/* B. Unified Published Content Preview */}
      <section className="space-y-5">
        {canManage && creatorItems.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#0B1E38]">
                Published &amp; Draft Content
              </h3>
              <p className="text-xs text-stone-500">
                Showing {filteredItems.length} of {creatorItems.length} showcase item
                {creatorItems.length === 1 ? '' : 's'}
              </p>
            </div>
            <div
              className="inline-flex items-center rounded-xl border border-stone-200 bg-white p-1 self-start sm:self-auto"
              role="group"
              aria-label="Filter showcase by status"
            >
              {(
                [
                  { id: 'all', label: `All (${creatorItems.length})` },
                  { id: 'published', label: `Published (${publishedCount})` },
                  { id: 'draft', label: `Drafts (${draftCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-[#0B1E38] text-white'
                      : 'text-stone-600 hover:text-[#0B1E38]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF8F4] border border-[#E5DEC9] text-[#0B556A]">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-[#0B1E38]">
              {statusFilter === 'draft'
                ? 'No draft content saved'
                : statusFilter === 'published'
                ? 'No published content yet'
                : canManage
                ? 'Your showcase is ready for your first work'
                : 'No published showcase works yet'}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
              {canManage
                ? 'Choose any content type from the dropdown above and click "+ Create Content" to publish your first piece.'
                : `${creator.artistName || creator.name} has not published showcase works yet.`}
            </p>
            {canManage && statusFilter === 'all' && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0B556A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#084152] cursor-pointer"
              >
                + Create Content
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr items-stretch">
            {filteredItems.map((item) => {
              const contentType = inferShowcaseContentType(item);
              const title = getItemTitle(item);
              const description = getItemDescription(item);
              const coverSrc = getDefaultCoverForItem(item);
              const status: ShowcasePublishStatus = item.publishStatus || 'published';
              const dateLabel = formatDisplayDate(item.createdAt);
              const imagesCount = getItemImages(item).length;
              const externalLinks = getItemExternalLinks(item);
              const primaryPlatform = item.platform || externalLinks[0]?.platform;
              const secondaryFact =
                externalLinks.length > 0 && primaryPlatform
                  ? externalLinks.length > 1
                    ? `${primaryPlatform} · ${externalLinks.length} external links`
                    : `${primaryPlatform} · External Link`
                  : contentType === 'Event / Exhibition' && (item.eventDate || item.venue)
                  ? [item.eventDate, item.venue].filter(Boolean).join(' · ')
                  : contentType === 'Product / Service' && item.pricing
                  ? item.pricing
                  : contentType === 'Photo Gallery' && imagesCount > 1
                  ? `${imagesCount} photographs`
                  : contentType === 'Artwork / Creative Work' && item.medium
                  ? item.medium
                  : '';

              return (
                <article
                  key={item.id}
                  className="group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:border-stone-300 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => openViewerModal(item)}
                    className="relative block w-full shrink-0 text-left focus:outline-none cursor-pointer"
                    aria-label={`Open ${title}`}
                  >
                    <CoverImageBox
                      src={coverSrc}
                      alt={title}
                      contentType={contentType}
                      aspectClass="aspect-[4/3]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col p-5">
                    {/* Content type & publication status displayed together */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-[#0B556A]">
                        {getContentTypeIcon(contentType, 'w-3.5 h-3.5 shrink-0')}
                        <span className="truncate">{contentType}</span>
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${
                          status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {status === 'published' ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    {/* Clear, prominent content title */}
                    <button
                      type="button"
                      onClick={() => openViewerModal(item)}
                      className="mt-2.5 block w-full text-left focus:outline-none cursor-pointer"
                    >
                      <h4 className="font-serif text-[1.15rem] font-bold leading-snug tracking-tight text-[#0B1E38] group-hover:text-[#0B556A] transition-colors line-clamp-2 min-h-[2.85rem]">
                        {title}
                      </h4>
                    </button>

                    {/* Consistent description spacing with 2-line limit */}
                    <div className="mt-2 min-h-[2.75rem]">
                      {description ? (
                        <p className="text-sm leading-relaxed text-stone-600 line-clamp-2">
                          {description}
                        </p>
                      ) : secondaryFact ? (
                        <p className="text-sm leading-relaxed text-stone-500 line-clamp-2">
                          {secondaryFact}
                        </p>
                      ) : null}
                    </div>

                    {description && secondaryFact && (
                      <p className="mt-2 text-xs font-medium text-stone-500 truncate">
                        {secondaryFact}
                      </p>
                    )}

                    {/* Bottom section pinned uniformly across all cards */}
                    <div className="mt-auto pt-4">
                      {/* Publication date in subtle secondary text */}
                      <p className="text-xs text-stone-400">
                        {status === 'published' ? `Published ${dateLabel}` : `Saved ${dateLabel}`}
                      </p>

                      {/* Open Content, Edit and Delete actions aligned neatly */}
                      <div className="mt-3 pt-3.5 border-t border-stone-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openViewerModal(item)}
                          className="inline-flex items-center text-xs font-semibold text-[#0B556A] hover:text-[#084152] transition cursor-pointer shrink-0"
                        >
                          Open Content →
                        </button>

                        {canManage && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditModal(item)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100 hover:text-[#0B1E38] transition cursor-pointer"
                              title="Edit content"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-500 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
                              title="Delete content"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Dynamic Content Creation & Edit Modal */}
      {isFormOpen && canManage && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/60 p-3 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unified-showcase-form-title"
          onClick={() => setIsFormOpen(false)}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-[#FAF8F4] px-6 py-5">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#9E7422]">
                  {getContentTypeIcon(form.content_type, 'w-3.5 h-3.5')}
                  <span>{form.content_type}</span>
                </p>
                <h3
                  id="unified-showcase-form-title"
                  className="font-serif text-xl sm:text-2xl font-bold text-[#0B1E38]"
                >
                  {editingItem ? `Edit ${form.content_type}` : `Create ${form.content_type}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-200/60 hover:text-[#0B1E38] transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body — Dynamic fields per selected content_type */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                  {formError}
                </div>
              )}

              {/* Publishing Method Selector: Upload Media vs Add External Link */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                  Publishing Method
                </span>
                <div
                  className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-[#FAF8F4] p-1"
                  role="tablist"
                  aria-label="Choose publishing method"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={form.mediaSourceType === 'upload'}
                    onClick={() => {
                      setForm((p) => ({ ...p, mediaSourceType: 'upload' }));
                      setFormError(null);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      form.mediaSourceType === 'upload'
                        ? 'bg-[#0B556A] text-white shadow-2xs'
                        : 'text-stone-600 hover:text-[#0B1E38]'
                    }`}
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Upload Media</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={form.mediaSourceType === 'external_link'}
                    onClick={() => {
                      setForm((p) => ({ ...p, mediaSourceType: 'external_link' }));
                      setFormError(null);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      form.mediaSourceType === 'external_link'
                        ? 'bg-[#0B556A] text-white shadow-2xs'
                        : 'text-stone-600 hover:text-[#0B1E38]'
                    }`}
                  >
                    <Link2 className="w-4 h-4 shrink-0" />
                    <span>Add External Link</span>
                  </button>
                </div>
              </div>

              {/* External Link Publisher Section */}
              {form.mediaSourceType === 'external_link' && (
                <div className="space-y-4 rounded-xl border border-[#E5DEC9] bg-[#FAF8F4] p-4 sm:p-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="showcase-external-link-input"
                      className="block text-xs font-semibold uppercase tracking-wide text-[#0B1E38]"
                    >
                      Paste External Media or Website URL *
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        id="showcase-external-link-input"
                        type="url"
                        value={externalLinkInput}
                        onChange={(e) => {
                          setExternalLinkInput(e.target.value);
                          if (externalLinkError) setExternalLinkError(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleAddExternalLink();
                          }
                        }}
                        placeholder="https://open.spotify.com/... or https://youtube.com/... or any public URL"
                        className="flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                      />
                      <button
                        type="button"
                        disabled={isFetchingLinkPreview}
                        onClick={() => void handleAddExternalLink()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B556A] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition hover:bg-[#084152] disabled:opacity-60 cursor-pointer shrink-0"
                      >
                        {isFetchingLinkPreview ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Fetching Preview...</span>
                          </>
                        ) : (
                          <span>Fetch Preview &amp; Add</span>
                        )}
                      </button>
                    </div>

                    {liveDetectedLink && !externalLinkError && (
                      <p className="text-xs font-medium text-[#0B556A]">
                        Detected: {liveDetectedLink.platform} ·{' '}
                        <span className="capitalize">{liveDetectedLink.media_type}</span>
                        {liveDetectedLink.can_embed
                          ? ' · Embedded player supported'
                          : ' · Preview card & external link'}
                      </p>
                    )}

                    {externalLinkError && (
                      <p className="text-xs font-medium text-rose-700">{externalLinkError}</p>
                    )}

                    <div className="pt-1 space-y-0.5 text-[11px] leading-relaxed text-stone-500">
                      {SUPPORTED_PLATFORMS_SUMMARY.map((row) => (
                        <p key={row.group}>
                          <span className="font-semibold text-stone-600">{row.group}:</span>{' '}
                          {row.items}
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Added External Links Queue with Live Previews, Editable Titles, Reordering & Removal */}
                  {form.externalLinks.length > 0 && (
                    <div className="space-y-3 pt-2 border-t border-[#E5DEC9]">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#0B1E38]">
                          Attached Links ({form.externalLinks.length})
                        </span>
                        <span className="text-stone-500">
                          You can add multiple links, edit titles, or reorder below
                        </span>
                      </div>

                      <div className="space-y-3">
                        {form.externalLinks.map((link, idx) => (
                          <div
                            key={link.id}
                            className="rounded-xl border border-stone-200 bg-white p-3.5 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0B556A]">
                                {idx === 0 ? 'Primary Link' : `Link ${idx + 1}`} · {link.platform} ·{' '}
                                <span className="capitalize font-normal text-stone-500">
                                  {link.media_type}
                                </span>
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveExternalLink(idx, -1)}
                                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-[#0B1E38] disabled:opacity-35 cursor-pointer"
                                  title="Move up"
                                  aria-label="Move link up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === form.externalLinks.length - 1}
                                  onClick={() => handleMoveExternalLink(idx, 1)}
                                  className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-[#0B1E38] disabled:opacity-35 cursor-pointer"
                                  title="Move down"
                                  aria-label="Move link down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExternalLink(link.id)}
                                  className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                  title="Remove link"
                                  aria-label="Remove link"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <label className="block text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                                Display Title
                              </label>
                              <input
                                type="text"
                                value={link.display_title}
                                onChange={(e) =>
                                  handleUpdateExternalLinkTitle(link.id, e.target.value)
                                }
                                className="w-full rounded-lg border border-stone-200 bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#0B1E38] focus:border-[#0B556A] focus:bg-white focus:outline-none"
                              />
                            </div>

                            <ExternalMediaPreview item={link} allowDirectEmbed={false} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Optional Custom Cover Image override for external links */}
                  <div className="pt-2 border-t border-[#E5DEC9] flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[#0B1E38]">
                        Custom Cover Thumbnail (Optional)
                      </p>
                      <p className="text-[11px] text-stone-500">
                        Automatically uses the fetched preview thumbnail unless you upload your own.
                      </p>
                    </div>
                    <input
                      ref={externalCoverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSingleImageUpload(e, 'thumbnailUrl')}
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => externalCoverInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0B1E38] hover:border-[#0B556A] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>{form.thumbnailUrl ? 'Replace Cover' : 'Upload Cover'}</span>
                      </button>
                      {form.thumbnailUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveSafeImageUrl(form.thumbnailUrl)}
                            alt="Custom cover preview"
                            referrerPolicy="no-referrer"
                            className="h-9 w-12 rounded-md object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, thumbnailUrl: '' }))}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Title (common to every type, dynamically labelled) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                  {form.content_type === 'Project / Portfolio'
                    ? 'Project Title *'
                    : form.content_type === 'Event / Exhibition'
                    ? 'Event Title *'
                    : 'Title *'}
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder={
                    form.content_type === 'Event / Exhibition'
                      ? 'e.g., Monsoon Solo Exhibition'
                      : form.content_type === 'Project / Portfolio'
                      ? 'e.g., Architectural Lighting Installation'
                      : form.content_type === 'Article / Story'
                      ? 'e.g., Notes on Rhythm and Space'
                      : 'Enter a clear, memorable title'
                  }
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                />
              </div>

              {/* Short Description (all types; optional summary for Article / Story) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                  {form.content_type === 'Article / Story'
                    ? 'Short Summary (Optional)'
                    : 'Description'}
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Share context, inspiration, or highlights for your audience..."
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                />
              </div>

              {/* 1. Artwork / Creative Work */}
              {form.content_type === 'Artwork / Creative Work' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                        Medium
                      </label>
                      <input
                        type="text"
                        value={form.medium}
                        onChange={(e) => setForm((p) => ({ ...p, medium: e.target.value }))}
                        placeholder="e.g., Oil on linen, Mixed media, Bronze"
                        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                        Dimensions
                      </label>
                      <input
                        type="text"
                        value={form.dimensions}
                        onChange={(e) => setForm((p) => ({ ...p, dimensions: e.target.value }))}
                        placeholder="e.g., 24 × 36 inches"
                        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Multi-image upload section for Upload Media mode */}
              {form.mediaSourceType === 'upload' &&
                (form.content_type === 'Artwork / Creative Work' ||
                  form.content_type === 'Photo Gallery' ||
                  form.content_type === 'Project / Portfolio' ||
                  form.content_type === 'Tutorial / Behind the Scenes' ||
                  form.content_type === 'Product / Service') && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      {form.content_type === 'Artwork / Creative Work'
                        ? 'Artwork Images'
                        : form.content_type === 'Photo Gallery'
                        ? 'Photographs (Multiple)'
                        : form.content_type === 'Project / Portfolio'
                        ? 'Project Images'
                        : form.content_type === 'Tutorial / Behind the Scenes'
                        ? 'Process & Reference Images'
                        : 'Product / Service Images'}
                    </label>
                    <span className="text-xs text-stone-500">{form.images.length}/12 uploaded</span>
                  </div>

                  <input
                    ref={multiImageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiImageUpload}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => multiImageInputRef.current?.click()}
                    disabled={isUploadingMedia}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-5 text-sm font-medium text-[#0B1E38] transition hover:border-[#0B556A] hover:bg-[#F3EFE6] disabled:opacity-60 cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-[#0B556A]" />
                    <span>
                      {isUploadingMedia
                        ? 'Optimizing images...'
                        : 'Upload images (JPG, PNG, WebP)'}
                    </span>
                  </button>

                  {form.images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                      {form.images.map((src, idx) => (
                        <div
                          key={`${src.slice(0, 32)}-${idx}`}
                          className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50"
                        >
                          <img
                            src={resolveSafeImageUrl(src)}
                            alt={`Upload ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="aspect-[4/3] w-full object-cover"
                          />
                          <div className="flex items-center justify-between bg-white px-2 py-1.5 border-t border-stone-200 text-[11px] text-stone-600">
                            <span>{idx === 0 ? 'Cover' : `Image ${idx + 1}`}</span>
                            <div className="flex items-center gap-1">
                              {idx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => moveImage(idx, -1)}
                                  className="rounded p-0.5 hover:bg-stone-100 cursor-pointer"
                                  title="Move left"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {idx < form.images.length - 1 && (
                                <button
                                  type="button"
                                  onClick={() => moveImage(idx, 1)}
                                  className="rounded p-0.5 hover:bg-stone-100 cursor-pointer"
                                  title="Move right"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => removeImageAt(idx)}
                                className="rounded p-0.5 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                title="Remove image"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 3. Video / Reel (Upload Media mode) */}
              {form.mediaSourceType === 'upload' && form.content_type === 'Video / Reel' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Video Upload or Supported Video URL *
                    </label>
                    <input
                      type="url"
                      value={form.videoUrl.startsWith('data:video/') ? '' : form.videoUrl}
                      onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                      placeholder="Paste YouTube, Vimeo, or direct MP4/WebM URL"
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={mediaFileInputRef}
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime"
                        onChange={(e) => handleDirectMediaUpload(e, 'video')}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => mediaFileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-[#0B1E38] hover:bg-stone-50 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>Upload Video File (max 12 MB)</span>
                      </button>
                      {form.videoUrl.startsWith('data:video/') && (
                        <span className="text-xs font-medium text-emerald-700">
                          Video file attached
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Thumbnail Image
                    </label>
                    <input
                      ref={singleImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSingleImageUpload(e, 'thumbnailUrl')}
                      className="hidden"
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => singleImageInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-2.5 text-xs font-medium text-[#0B1E38] hover:border-[#0B556A] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>{form.thumbnailUrl ? 'Replace Thumbnail' : 'Upload Thumbnail'}</span>
                      </button>
                      {form.thumbnailUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveSafeImageUrl(form.thumbnailUrl)}
                            alt="Video thumbnail preview"
                            referrerPolicy="no-referrer"
                            className="h-12 w-16 rounded-lg object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, thumbnailUrl: '' }))}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* 4. Music / Audio (Upload Media mode) */}
              {form.mediaSourceType === 'upload' && form.content_type === 'Music / Audio' && (
                <>
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Audio Upload or Supported Audio URL *
                    </label>
                    <input
                      type="url"
                      value={form.audioUrl.startsWith('data:audio/') ? '' : form.audioUrl}
                      onChange={(e) => setForm((p) => ({ ...p, audioUrl: e.target.value }))}
                      placeholder="Paste Spotify, YouTube, or direct MP3/WAV audio URL"
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={mediaFileInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleDirectMediaUpload(e, 'audio')}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => mediaFileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-[#0B1E38] hover:bg-stone-50 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>Upload Audio File (MP3/WAV, max 12 MB)</span>
                      </button>
                      {form.audioUrl.startsWith('data:audio/') && (
                        <span className="text-xs font-medium text-emerald-700">
                          Audio file attached
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Cover Image
                    </label>
                    <input
                      ref={singleImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSingleImageUpload(e, 'coverImageUrl')}
                      className="hidden"
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => singleImageInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-2.5 text-xs font-medium text-[#0B1E38] hover:border-[#0B556A] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>{form.coverImageUrl ? 'Replace Cover' : 'Upload Cover Image'}</span>
                      </button>
                      {form.coverImageUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveSafeImageUrl(form.coverImageUrl)}
                            alt="Audio cover preview"
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 rounded-lg object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, coverImageUrl: '' }))}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* 5. Article / Story */}
              {form.content_type === 'Article / Story' && (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                        Article Content *
                      </label>
                      <span className="text-xs text-stone-500 tabular-nums">
                        {form.articleContent.trim()
                          ? `${form.articleContent.trim().split(/\s+/).length} words`
                          : '0 words'}
                      </span>
                    </div>
                    <textarea
                      rows={8}
                      value={form.articleContent}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, articleContent: e.target.value }))
                      }
                      placeholder="Write your full article, essay, script, or story here..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm leading-relaxed text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Cover Image
                    </label>
                    <input
                      ref={singleImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSingleImageUpload(e, 'coverImageUrl')}
                      className="hidden"
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => singleImageInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-2.5 text-xs font-medium text-[#0B1E38] hover:border-[#0B556A] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>{form.coverImageUrl ? 'Replace Cover' : 'Upload Cover Image'}</span>
                      </button>
                      {form.coverImageUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveSafeImageUrl(form.coverImageUrl)}
                            alt="Article cover preview"
                            referrerPolicy="no-referrer"
                            className="h-12 w-16 rounded-lg object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, coverImageUrl: '' }))}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* 6. Project / Portfolio */}
              {form.content_type === 'Project / Portfolio' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Project Details
                    </label>
                    <textarea
                      rows={4}
                      value={form.projectDetails}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, projectDetails: e.target.value }))
                      }
                      placeholder="Role, client or collaborator, tools/methods, outcomes, and key deliverables..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Project Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.projectLink}
                      onChange={(e) => setForm((p) => ({ ...p, projectLink: e.target.value }))}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                  </div>
                </>
              )}

              {/* 7. Tutorial / Behind the Scenes */}
              {form.content_type === 'Tutorial / Behind the Scenes' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Video Walkthrough URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={form.videoUrl}
                      onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
                      placeholder="Paste YouTube, Vimeo, or direct video link"
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Instructions &amp; Process Steps *
                    </label>
                    <textarea
                      rows={6}
                      value={form.instructions}
                      onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))}
                      placeholder="Step 1: Materials or setup&#10;Step 2: Technique breakdown&#10;Step 3: Finishing notes..."
                      className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm leading-relaxed text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                    />
                  </div>
                </>
              )}

              {/* 8. Event / Exhibition */}
              {form.content_type === 'Event / Exhibition' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                        Event Date *
                      </label>
                      <input
                        type="date"
                        value={form.eventDate}
                        onChange={(e) => setForm((p) => ({ ...p, eventDate: e.target.value }))}
                        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                        Venue *
                      </label>
                      <input
                        type="text"
                        value={form.venue}
                        onChange={(e) => setForm((p) => ({ ...p, venue: e.target.value }))}
                        placeholder="e.g., Kala Ghoda Art Gallery, Mumbai"
                        className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                      Event Poster
                    </label>
                    <input
                      ref={singleImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleSingleImageUpload(e, 'posterUrl')}
                      className="hidden"
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => singleImageInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-[#FAF8F4] px-4 py-2.5 text-xs font-medium text-[#0B1E38] hover:border-[#0B556A] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#0B556A]" />
                        <span>{form.posterUrl ? 'Replace Poster' : 'Upload Poster Image'}</span>
                      </button>
                      {form.posterUrl && (
                        <div className="flex items-center gap-2">
                          <img
                            src={resolveSafeImageUrl(form.posterUrl)}
                            alt="Event poster preview"
                            referrerPolicy="no-referrer"
                            className="h-14 w-11 rounded-lg object-cover border border-stone-200"
                          />
                          <button
                            type="button"
                            onClick={() => setForm((p) => ({ ...p, posterUrl: '' }))}
                            className="text-xs text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* 9. Product / Service */}
              {form.content_type === 'Product / Service' && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-700">
                    Pricing (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.pricing}
                    onChange={(e) => setForm((p) => ({ ...p, pricing: e.target.value }))}
                    placeholder="e.g., ₹4,500 · Starting at $120 · Custom quote on request"
                    className="w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm text-[#0B1E38] placeholder:text-stone-400 focus:border-[#0B556A] focus:outline-none focus:ring-2 focus:ring-[#0B556A]/20"
                  />
                </div>
              )}
            </div>

            {/* Modal Footer — Draft & Publish Controls */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-200 bg-[#FAF8F4] px-6 py-4">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-200/60 hover:text-[#0B1E38] transition cursor-pointer"
              >
                Cancel
              </button>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={() => handleSave('draft')}
                  className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1E38] transition hover:bg-stone-100 disabled:opacity-60 cursor-pointer"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={isUploadingMedia}
                  onClick={() => handleSave('published')}
                  className="rounded-xl bg-[#0B556A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#084152] disabled:opacity-60 cursor-pointer"
                >
                  {editingItem ? 'Save & Publish' : 'Publish'}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Content Detail Viewer Modal */}
      {viewingItem && (() => {
        const contentType = inferShowcaseContentType(viewingItem);
        const title = getItemTitle(viewingItem);
        const description = getItemDescription(viewingItem);
        const images = getItemImages(viewingItem);
        const externalLinks = getItemExternalLinks(viewingItem);
        const hasExternalLinks = externalLinks.length > 0;
        const videoSource =
          !hasExternalLinks
            ? viewingItem.videoUrl ||
              viewingItem.trailerUrl ||
              viewingItem.contentLink ||
              (contentType === 'Video / Reel' ? viewingItem.youtubeUrl : undefined)
            : undefined;
        const audioSource =
          !hasExternalLinks
            ? viewingItem.audioUrl ||
              viewingItem.spotifyUrl ||
              (contentType === 'Music / Audio' ? viewingItem.youtubeUrl : undefined)
            : undefined;
        const ytVideoId = extractYouTubeId(videoSource);
        const vimeoId = extractVimeoId(videoSource);
        const spotifyEmbed = extractSpotifyEmbedUrl(audioSource);
        const ytAudioId = extractYouTubeId(audioSource);
        const articleBody = viewingItem.articleContent || viewingItem.content || viewingItem.articleBody || '';
        const status: ShowcasePublishStatus = viewingItem.publishStatus || 'published';
        const safeSlideIdx = Math.min(activeSlideIndex, Math.max(0, images.length - 1));
        const hasUploadedGallery =
          images.length > 0 &&
          (!hasExternalLinks || (viewingItem.mediaGallery && viewingItem.mediaGallery.length > 0));

        const openViewerLightbox = (startIndex: number) => {
          if (images.length === 0) return;
          const subtitle = [viewingItem.medium, viewingItem.dimensions]
            .filter(Boolean)
            .join(' · ') || formatDisplayDate(viewingItem.createdAt);
          const lightboxImages: LightboxImageItem[] = images.map((src) => ({
            src,
            title,
            subtitle,
            description,
            externalUrl: viewingItem.projectLink || viewingItem.externalUrl,
          }));
          setLightboxState({
            images: lightboxImages,
            initialIndex: Math.min(Math.max(0, startIndex), lightboxImages.length - 1),
          });
        };

        return createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E38]/70 p-3 sm:p-6 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="unified-showcase-viewer-title"
            onClick={() => setViewingItem(null)}
          >
            <div
              className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Viewer Top Bar */}
              <div className="flex items-start justify-between gap-4 border-b border-stone-200 px-6 py-4 bg-[#FAF8F4]">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B556A]">
                      {getContentTypeIcon(contentType, 'w-3.5 h-3.5')}
                      <span>{contentType}</span>
                    </span>
                    {externalLinks[0]?.platform && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-[#0B1E38]">
                          {externalLinks[0].platform}
                        </span>
                      </>
                    )}
                    <span>·</span>
                    <span>{formatDisplayDate(viewingItem.createdAt)}</span>
                    {canManage && (
                      <>
                        <span>·</span>
                        <span
                          className={
                            status === 'published'
                              ? 'font-medium text-emerald-700'
                              : 'font-medium text-amber-700'
                          }
                        >
                          {status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </>
                    )}
                  </div>
                  <h3
                    id="unified-showcase-viewer-title"
                    className="font-serif text-xl sm:text-2xl font-bold text-[#0B1E38] truncate"
                  >
                    {title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setViewingItem(null)}
                  className="rounded-lg p-2 text-stone-500 hover:bg-stone-200/70 hover:text-[#0B1E38] transition cursor-pointer shrink-0"
                  aria-label="Close viewer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Viewer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Universal External Media Links & Embedded Players */}
                {hasExternalLinks && (
                  <div className="space-y-4">
                    {externalLinks.map((link) => (
                      <ExternalMediaPreview
                        key={link.id}
                        item={link}
                        allowDirectEmbed={true}
                      />
                    ))}
                  </div>
                )}

                {/* Uploaded / Legacy Video Player */}
                {videoSource && (
                  <div className="overflow-hidden rounded-xl border border-stone-200 bg-[#0B1E38]">
                    {ytVideoId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytVideoId}`}
                        title={title}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : vimeoId ? (
                      <iframe
                        src={`https://player.vimeo.com/video/${vimeoId}`}
                        title={title}
                        className="aspect-video w-full"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    ) : isDirectMediaFileUrl(videoSource, 'video') ? (
                      <video
                        src={videoSource}
                        poster={viewingItem.thumbnailUrl || images[0]}
                        controls
                        className="aspect-video w-full bg-black"
                      />
                    ) : sanitizeExternalHttpUrl(videoSource) ? (
                      <div className="p-6 text-center text-white space-y-3">
                        <Play className="w-8 h-8 mx-auto text-[#DFC686]" />
                        <p className="text-sm text-white/80">External video link attached</p>
                        <a
                          href={sanitizeExternalHttpUrl(videoSource) || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DFC686] hover:underline"
                        >
                          <span>Watch Video</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Uploaded / Legacy Audio Player */}
                {audioSource && (
                  <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 space-y-3">
                    {spotifyEmbed ? (
                      <iframe
                        src={spotifyEmbed}
                        title={title}
                        className="w-full h-[152px] rounded-lg"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      />
                    ) : ytAudioId ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${ytAudioId}`}
                        title={title}
                        className="aspect-video w-full rounded-lg"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : isDirectMediaFileUrl(audioSource, 'audio') ? (
                      <audio src={audioSource} controls className="w-full" />
                    ) : sanitizeExternalHttpUrl(audioSource) ? (
                      <a
                        href={sanitizeExternalHttpUrl(audioSource) || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B556A] hover:underline"
                      >
                        <Music className="w-4 h-4" />
                        <span>Open Audio Link</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                )}

                {/* Image Showcase / Gallery Carousel */}
                {hasUploadedGallery && !ytVideoId && !vimeoId && (
                  <div className="space-y-3">
                    <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-[#F5F1E8]">
                      {viewerImgFailed ? (
                        <div className="flex flex-col items-center justify-center py-14 px-6 text-center text-[#0B556A]">
                          <ImageIcon className="w-8 h-8 mb-2 opacity-70" />
                          <p className="text-sm font-medium text-[#0B1E38]/75">
                            Image preview unavailable
                          </p>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openViewerLightbox(safeSlideIdx)}
                            className="block w-full cursor-zoom-in focus:outline-none"
                            aria-label="Inspect full-screen in Lightbox"
                          >
                            <img
                              key={images[safeSlideIdx]}
                              src={resolveSafeImageUrl(images[safeSlideIdx])}
                              alt={`${title} — image ${safeSlideIdx + 1}`}
                              referrerPolicy="no-referrer"
                              onError={() => setViewerImgFailed(true)}
                              className="max-h-[460px] w-full object-contain mx-auto"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => openViewerLightbox(safeSlideIdx)}
                            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38]/80 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs hover:bg-[#0B1E38] transition cursor-pointer"
                            aria-label="Open full-screen lightbox"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span>Full Screen</span>
                          </button>
                        </>
                      )}
                      {images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlideIndex((prev) =>
                                prev === 0 ? images.length - 1 : prev - 1
                              )
                            }
                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#0B1E38] shadow hover:bg-white cursor-pointer"
                            aria-label="Previous image"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveSlideIndex((prev) =>
                                prev === images.length - 1 ? 0 : prev + 1
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#0B1E38] shadow hover:bg-white cursor-pointer"
                            aria-label="Next image"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>

                    {images.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {images.map((imgSrc, idx) => (
                          <button
                            key={`${imgSrc.slice(0, 28)}-${idx}`}
                            type="button"
                            onClick={() => setActiveSlideIndex(idx)}
                            className={`h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                              idx === safeSlideIdx
                                ? 'border-[#0B556A]'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={resolveSafeImageUrl(imgSrc)}
                              alt={`Thumbnail ${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Key Metadata Row */}
                {(viewingItem.medium ||
                  viewingItem.dimensions ||
                  viewingItem.eventDate ||
                  viewingItem.venue ||
                  viewingItem.pricing ||
                  viewingItem.readingTimeMinutes) && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 text-sm">
                    {viewingItem.medium && (
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                          Medium
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#0B1E38]">{viewingItem.medium}</dd>
                      </div>
                    )}
                    {viewingItem.dimensions && (
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                          Dimensions
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#0B1E38]">
                          {viewingItem.dimensions}
                        </dd>
                      </div>
                    )}
                    {viewingItem.eventDate && (
                      <div>
                        <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Date</span>
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#0B1E38]">
                          {formatDisplayDate(viewingItem.eventDate)}
                        </dd>
                      </div>
                    )}
                    {viewingItem.venue && (
                      <div>
                        <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Venue</span>
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#0B1E38]">{viewingItem.venue}</dd>
                      </div>
                    )}
                    {viewingItem.pricing && (
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                          Pricing
                        </dt>
                        <dd className="mt-0.5 font-semibold text-[#0B556A]">
                          {viewingItem.pricing}
                        </dd>
                      </div>
                    )}
                    {viewingItem.readingTimeMinutes && (
                      <div>
                        <dt className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-stone-500">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Reading Time</span>
                        </dt>
                        <dd className="mt-0.5 font-medium text-[#0B1E38]">
                          {viewingItem.readingTimeMinutes} min read
                        </dd>
                      </div>
                    )}
                  </dl>
                )}

                {description && (
                  <div className="space-y-1.5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Overview
                    </h4>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                      {description}
                    </p>
                  </div>
                )}

                {articleBody && (
                  <div className="space-y-2 border-t border-stone-200 pt-5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Story / Article</span>
                    </div>
                    <div className="whitespace-pre-line font-serif text-base leading-8 text-[#0B1E38]">
                      {articleBody}
                    </div>
                  </div>
                )}

                {viewingItem.projectDetails && (
                  <div className="space-y-1.5 border-t border-stone-200 pt-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Project Details
                    </h4>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-stone-700">
                      {viewingItem.projectDetails}
                    </p>
                  </div>
                )}

                {(() => {
                  const rawProjectHref = viewingItem.projectLink || (!hasExternalLinks ? viewingItem.externalUrl : undefined);
                  const safeProjectHref = sanitizeExternalHttpUrl(rawProjectHref);
                  if (!safeProjectHref) return null;
                  return (
                    <div>
                      <a
                        href={safeProjectHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-[#0B556A] hover:bg-stone-50"
                      >
                        <span>View Project Link</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  );
                })()}

                {viewingItem.instructions && (
                  <div className="space-y-2 border-t border-stone-200 pt-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                      Instructions &amp; Process
                    </h4>
                    <div className="whitespace-pre-line rounded-xl bg-[#FAF8F4] border border-stone-200 p-4 text-sm leading-relaxed text-stone-800">
                      {viewingItem.instructions}
                    </div>
                  </div>
                )}
              </div>

              {/* Viewer Footer */}
              {canManage && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 bg-[#FAF8F4] px-6 py-4">
                  <button
                    type="button"
                    onClick={() => toggleItemPublishStatus(viewingItem)}
                    className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#0B1E38] hover:bg-stone-100 transition cursor-pointer"
                  >
                    {status === 'draft' ? 'Publish Now' : 'Move to Draft'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(viewingItem)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B556A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#084152] transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(viewingItem)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>,
          document.body
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deletingItem && canManage && createPortal(
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B1E38]/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeletingItem(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-serif text-xl font-bold text-[#0B1E38]">
              Delete showcase content?
            </h3>
            <p className="text-sm text-stone-600">
              “{getItemTitle(deletingItem)}” will be permanently removed from your showcase and
              public profile.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Full-Screen Universal Image Lightbox for My Showcase */}
      <UniversalImageLightbox
        isOpen={Boolean(lightboxState)}
        images={lightboxState?.images || []}
        initialIndex={lightboxState?.initialIndex || 0}
        onClose={() => setLightboxState(null)}
      />
    </div>
  );
};
