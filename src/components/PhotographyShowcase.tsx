import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Camera,
  Images,
  Image as ImageIcon,
  Plus,
  Heart,
  Share2,
  X,
  Globe2,
  Maximize2,
  Pencil,
  Trash2,
  Check,
  Upload,
  Copy,
  ExternalLink,
  Eye,
  Grid,
  List,
  Search,
  Sparkles,
  Layers,
  Sliders,
  Sun,
  MapPin,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info,
  Clock,
  Compass,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type PhotographyFilterType = 'All' | 'Individual' | 'Gallery' | 'Street' | 'Landscape' | 'Portrait' | 'Heritage';

interface PhotographyShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
}

// Preset museum-grade photography demo items (Individual shots & Gallery series)
const PRESET_PHOTOGRAPHY_ITEMS: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    photoEntryType: 'individual' | 'gallery';
    concept: string;
    description: string;
    mediaUrl: string;
    galleryPhotos?: string[];
    camera: string;
    lens: string;
    focalLength: string;
    aperture: string;
    shutterSpeed: string;
    iso: string;
    lighting: string;
    location: string;
    circleName: string;
    likesCount: number;
    year: number;
    style: string;
  }
> = [
  {
    id: 'demo-photo-1',
    title: 'Dawn Whispers on Varanasi Ghats',
    photoEntryType: 'individual',
    concept: 'Sacred Street Documentary & Chiaroscuro',
    description:
      'Plein-air atmospheric study of morning pilgrim ablutions bathed in low-angle river fog, framing traditional wooden boats against rising sun rays over the sacred Ganges.',
    mediaUrl:
      'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1400&q=85',
    camera: 'Sony Alpha 7R V',
    lens: 'FE 35mm f/1.4 GM',
    focalLength: '35mm',
    aperture: 'f/2.0',
    shutterSpeed: '1/800s',
    iso: 'ISO 100',
    lighting: 'Natural Ambient Morning Mist & Golden Hour',
    location: 'Dashashwamedh Ghat, Varanasi, Uttar Pradesh',
    circleName: 'India → Photography Circle',
    likesCount: 168,
    year: 2024,
    style: 'Street & Documentary',
  },
  {
    id: 'demo-photo-2',
    title: 'Echoes of Vijayanagara: Architectural Shadows',
    photoEntryType: 'gallery',
    concept: 'Monolithic Architectural Heritage & Spatial Symmetry',
    description:
      'A photographic series exploring the granite stone masonry, carved pillared mandapas, and high-contrast shadow geometries of the 14th-century Vijayanagara empire.',
    mediaUrl:
      'https://images.unsplash.com/photo-1600100397608-f010f443c5b9?auto=format&fit=crop&w=1400&q=85',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1600100397608-f010f443c5b9?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1400&q=85',
    ],
    camera: 'Leica Q3',
    lens: 'Summilux 28mm f/1.7 ASPH',
    focalLength: '28mm',
    aperture: 'f/5.6',
    shutterSpeed: '1/250s',
    iso: 'ISO 200',
    lighting: 'Hard Mid-Day Deccan Sunlight & Deep Shadows',
    location: 'Hampi UNESCO World Heritage Site, Karnataka',
    circleName: 'Karnataka → Photography Circle',
    likesCount: 215,
    year: 2024,
    style: 'Heritage & Architecture',
  },
  {
    id: 'demo-photo-3',
    title: 'Eyes of the Thar: Nomadic Elder Portrait',
    photoEntryType: 'individual',
    concept: 'High-Fidelity Environmental Portraiture',
    description:
      'Intimate medium-format portrait of a pastoral camel herder wearing saffron pagri, capturing deep character lines etched by desert sandstorms.',
    mediaUrl:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=85',
    camera: 'Fujifilm GFX 100 II',
    lens: 'GF 110mm f/2 R LM WR',
    focalLength: '110mm (87mm equiv.)',
    aperture: 'f/2.0',
    shutterSpeed: '1/400s',
    iso: 'ISO 160',
    lighting: 'Open Shade with Warm Sand Dune Bounce',
    location: 'Sam Sand Dunes, Jaisalmer, Rajasthan',
    circleName: 'India → Photography Circle',
    likesCount: 194,
    year: 2024,
    style: 'Portraiture',
  },
  {
    id: 'demo-photo-4',
    title: 'Monsoon Canopy of the Western Ghats',
    photoEntryType: 'gallery',
    concept: 'Fine Art Long-Exposure Rainforest Ecology',
    description:
      'Multi-image portfolio exploring torrential cloud formations, cascading jungle waterfalls, and bioluminescent understory flora in the Malabar biodiversity hotspot.',
    mediaUrl:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=85',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1400&q=85',
    ],
    camera: 'Nikon Z8',
    lens: 'NIKKOR Z 24-70mm f/2.8 S',
    focalLength: '24mm',
    aperture: 'f/11',
    shutterSpeed: '2.5s (ND 6-Stop Filter)',
    iso: 'ISO 64',
    lighting: 'Diffused Overcast Monsoon Glow',
    location: 'Agumbe Rainforest Reserve, Karnataka',
    circleName: 'Karnataka → Photography Circle',
    likesCount: 142,
    year: 2024,
    style: 'Landscape & Nature',
  },
  {
    id: 'demo-photo-5',
    title: 'Kolkata Tramlines at Twilight',
    photoEntryType: 'individual',
    concept: 'Urban Geometric Nightscape & Heritage Transit',
    description:
      'Slow shutter composition capturing electric sparks and warm streetlamp reflections glinting along vintage iron rails outside historical bookstalls.',
    mediaUrl:
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1400&q=85',
    camera: 'Canon EOS R5',
    lens: 'RF 50mm f/1.2 L USM',
    focalLength: '50mm',
    aperture: 'f/1.4',
    shutterSpeed: '1/160s',
    iso: 'ISO 1250',
    lighting: 'Tungsten Streetlamps & Twilight Blue Hour',
    location: 'College Street, Kolkata, West Bengal',
    circleName: 'India → Photography Circle',
    likesCount: 128,
    year: 2024,
    style: 'Street & Documentary',
  },
  {
    id: 'demo-photo-6',
    title: 'Theyyam: The Divine Incarnation',
    photoEntryType: 'gallery',
    concept: 'Ritual Trance & Sacred Mask Tradition',
    description:
      'Visual ethnography of sacred Theyyam performers adorned in fiery red face paints, palm headdresses, and torchlight sparks during midnight temple invocations.',
    mediaUrl:
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1400&q=85',
    galleryPhotos: [
      'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1400&q=85',
      'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=1400&q=85',
    ],
    camera: 'Sony Alpha 1',
    lens: 'FE 85mm f/1.4 GM',
    focalLength: '85mm',
    aperture: 'f/1.8',
    shutterSpeed: '1/1000s',
    iso: 'ISO 3200',
    lighting: 'Fire Torch & Sacred Bonfire Embers',
    location: 'Kannur Temple Precinct, Kerala',
    circleName: 'India → Photography Circle',
    likesCount: 176,
    year: 2024,
    style: 'Heritage & Ritual',
  },
];

export const PhotographyShowcase: React.FC<PhotographyShowcaseProps> = ({
  creator,
  isOwnProfile,
  persona,
  isStudent = false,
  isArtist = false,
  isExplorer = false,
  explorerCircles = [],
}) => {
  const {
    creations,
    addCreation,
    updateCreation,
    deleteCreation,
    addPost,
    toggleLikeCreation,
    likedCreationIds,
    showToast,
  } = useApp();

  // Filter creator's photography creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Photography' ||
          cr.photoEntryType ||
          (cr.style &&
            (cr.style.toLowerCase().includes('photo') ||
              cr.style.toLowerCase().includes('camera') ||
              cr.style.toLowerCase().includes('street') ||
              cr.style.toLowerCase().includes('portrait') ||
              cr.style.toLowerCase().includes('landscape'))))
    );
  }, [creations, creator.id]);

  // Track deleted items locally for immediate feedback
  const [removedItemIds, setRemovedItemIds] = useState<string[]>([]);

  // Primary regional circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    if (explorerCircles && explorerCircles.length > 0) {
      return explorerCircles.slice(0, 3);
    }
    return [
      { id: 'c-ind-photo', name: 'India → Photography Circle' },
      { id: 'c-kar-photo', name: 'Karnataka → Photography Circle' },
      { id: 'c-blr-photo', name: 'Bengaluru Urban → Photography Circle' },
    ];
  }, [explorerCircles]);

  // Combined photography list: creator's real uploaded items + high-quality presets
  const allPhotos: Creation[] = useMemo(() => {
    const userFilteredCreations = creatorCreations.filter(
      (cr) => !removedItemIds.includes(cr.id)
    );

    const availablePresets = PRESET_PHOTOGRAPHY_ITEMS.filter(
      (preset) => !removedItemIds.includes(preset.id)
    ).map((preset) => ({
      id: preset.id,
      creatorId: creator.id,
      title: preset.title,
      description: preset.description,
      mediaUrl: preset.mediaUrl,
      mediaType: 'image' as const,
      category: 'Photography' as const,
      style: preset.style,
      year: preset.year,
      createdAt: '2024-03-01T00:00:00.000Z',
      likesCount: preset.likesCount,
      featured: true,
      circleId: primaryCircles[0]?.id,
      circleName: preset.circleName,
      photoEntryType: preset.photoEntryType,
      concept: preset.concept,
      galleryPhotos: preset.galleryPhotos,
      camera: preset.camera,
      lens: preset.lens,
      focalLength: preset.focalLength,
      aperture: preset.aperture,
      shutterSpeed: preset.shutterSpeed,
      iso: preset.iso,
      lighting: preset.lighting,
      location: preset.location,
    }));

    return [...userFilteredCreations, ...availablePresets];
  }, [creatorCreations, creator.id, removedItemIds, primaryCircles]);

  // Filter & Search states
  const [selectedFilter, setSelectedFilter] = useState<PhotographyFilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filtered photography items
  const filteredPhotos = useMemo(() => {
    return allPhotos.filter((item) => {
      // Type filtering
      if (selectedFilter === 'Individual' && item.photoEntryType !== 'individual') return false;
      if (selectedFilter === 'Gallery' && item.photoEntryType !== 'gallery') return false;
      if (selectedFilter === 'Street' && !item.style?.toLowerCase().includes('street') && !item.concept?.toLowerCase().includes('street')) return false;
      if (selectedFilter === 'Landscape' && !item.style?.toLowerCase().includes('landscape') && !item.concept?.toLowerCase().includes('landscape') && !item.style?.toLowerCase().includes('nature')) return false;
      if (selectedFilter === 'Portrait' && !item.style?.toLowerCase().includes('portrait') && !item.concept?.toLowerCase().includes('portrait')) return false;
      if (selectedFilter === 'Heritage' && !item.style?.toLowerCase().includes('heritage') && !item.concept?.toLowerCase().includes('heritage') && !item.concept?.toLowerCase().includes('architectur')) return false;

      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchConcept = item.concept?.toLowerCase().includes(q) || false;
        const matchCamera = item.camera?.toLowerCase().includes(q) || false;
        const matchLens = item.lens?.toLowerCase().includes(q) || false;
        const matchLocation = item.location?.toLowerCase().includes(q) || false;
        const matchDesc = item.description?.toLowerCase().includes(q) || false;
        return matchTitle || matchConcept || matchCamera || matchLens || matchLocation || matchDesc;
      }
      return true;
    });
  }, [allPhotos, selectedFilter, searchQuery]);

  // Counts
  const singleShotsCount = useMemo(
    () => allPhotos.filter((p) => p.photoEntryType === 'individual').length,
    [allPhotos]
  );
  const galleryCount = useMemo(
    () => allPhotos.filter((p) => p.photoEntryType === 'gallery').length,
    [allPhotos]
  );

  // Lightbox Modal state
  const [selectedLightboxPhoto, setSelectedLightboxPhoto] = useState<Creation | null>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);

  // Delete Confirmation Modal state (Requirement standard)
  const [photoToDelete, setPhotoToDelete] = useState<Creation | null>(null);

  // "Post New Photograph / Gallery" Modal state
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postEntryType, setPostEntryType] = useState<'individual' | 'gallery'>('individual');
  const [postTitle, setPostTitle] = useState('');
  const [postConcept, setPostConcept] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postCamera, setPostCamera] = useState('');
  const [postLens, setPostLens] = useState('');
  const [postFocalLength, setPostFocalLength] = useState('');
  const [postAperture, setPostAperture] = useState('');
  const [postShutterSpeed, setPostShutterSpeed] = useState('');
  const [postIso, setPostIso] = useState('');
  const [postLighting, setPostLighting] = useState('');
  const [postLocation, setPostLocation] = useState('');
  const [postYear, setPostYear] = useState(new Date().getFullYear().toString());
  const [postStyle, setPostStyle] = useState('Street & Documentary');

  // Single photo media URL / Upload
  const [singleImageUrl, setSingleImageUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Gallery photos list (URLs or data URLs)
  const [galleryImagesList, setGalleryImagesList] = useState<string[]>([]);
  const [additionalGalleryUrlInput, setAdditionalGalleryUrlInput] = useState('');

  const [fileError, setFileError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryMultipleInputRef = useRef<HTMLInputElement>(null);

  // Edit Modal State
  const [editingPhoto, setEditingPhoto] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editConcept, setEditConcept] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCamera, setEditCamera] = useState('');
  const [editLens, setEditLens] = useState('');
  const [editAperture, setEditAperture] = useState('');
  const [editShutter, setEditShutter] = useState('');
  const [editIso, setEditIso] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');

  // Share Modal State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Open Post modal reset clean (no inheritance)
  const handleOpenPostModal = () => {
    setPostEntryType('individual');
    setPostTitle('');
    setPostConcept('');
    setPostDescription('');
    setPostCamera('');
    setPostLens('');
    setPostFocalLength('');
    setPostAperture('');
    setPostShutterSpeed('');
    setPostIso('');
    setPostLighting('');
    setPostLocation('');
    setPostYear(new Date().getFullYear().toString());
    setPostStyle('Street & Documentary');
    setSingleImageUrl('');
    setUploadedFileName('');
    setGalleryImagesList([]);
    setAdditionalGalleryUrlInput('');
    setFileError(null);
    setIsPostModalOpen(true);
  };

  // Strict file format validator: Only .jpg, .jpeg, and .png allowed
  const validateAndProcessFile = (file: File, isGalleryAppend = false) => {
    const fileName = file.name.toLowerCase();
    const isJpg = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg');
    const isPng = fileName.endsWith('.png');
    const isAllowedMime =
      file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg';

    if (!((isJpg || isPng) && (isAllowedMime || !file.type))) {
      const errorMsg = 'Invalid format. Only .jpg, .jpeg, and .png files are allowed.';
      setFileError(errorMsg);
      showToast(errorMsg);
      return;
    }

    setFileError(null);
    compressImageFile(file, 1600, 1600, 0.8).then((dataUrl) => {
      if (!dataUrl) return;
      if (isGalleryAppend) {
        setGalleryImagesList((prev) => [...prev, dataUrl]);
        showToast(`Added photograph "${file.name}" to gallery set!`);
      } else {
        setSingleImageUrl(dataUrl);
        setUploadedFileName(file.name);
        showToast(`Selected "${file.name}" (.${isPng ? 'png' : 'jpg'})`);
      }
    });
  };

  // Upload single photo
  const handleSingleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    validateAndProcessFile(file, false);
    e.target.value = '';
  };

  // Upload multiple gallery photos
  const handleMultipleGalleryFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      validateAndProcessFile(file, true);
    });
    e.target.value = '';
  };

  // Add gallery image via URL
  const handleAddGalleryUrl = () => {
    if (!additionalGalleryUrlInput.trim()) return;
    setGalleryImagesList((prev) => [...prev, additionalGalleryUrlInput.trim()]);
    setAdditionalGalleryUrlInput('');
    showToast('Photograph added to gallery set!');
  };

  // Remove photo from gallery set
  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setGalleryImagesList((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Post New Photograph / Gallery
  const handlePublishPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim()) {
      showToast('Please enter a photograph or gallery title.');
      return;
    }

    const defaultImage =
      postEntryType === 'gallery'
        ? PRESET_PHOTOGRAPHY_ITEMS[1].mediaUrl
        : PRESET_PHOTOGRAPHY_ITEMS[0].mediaUrl;

    const mainImageUrl =
      postEntryType === 'gallery'
        ? galleryImagesList[0] || singleImageUrl.trim() || defaultImage
        : singleImageUrl.trim() || defaultImage;

    const finalGalleryPhotos =
      postEntryType === 'gallery'
        ? galleryImagesList.length > 0
          ? galleryImagesList
          : [mainImageUrl, PRESET_PHOTOGRAPHY_ITEMS[1].galleryPhotos![1]]
        : undefined;

    const primaryCircle = primaryCircles[0];

    // 1. Add Creation
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: postTitle.trim(),
      description:
        postDescription.trim() ||
        `${postConcept.trim() || 'Fine art photography'} captured by ${
          creator.artistName || creator.name
        }${postLocation ? ` in ${postLocation}` : ''}.`,
      mediaUrl: mainImageUrl,
      mediaType: 'image',
      category: 'Photography',
      style: postStyle.trim() || 'Street & Documentary',
      year: parseInt(postYear) || new Date().getFullYear(),
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
      photoEntryType: postEntryType,
      concept: postConcept.trim() || 'Visual Storytelling',
      galleryPhotos: finalGalleryPhotos,
      camera: postCamera.trim() || undefined,
      lens: postLens.trim() || undefined,
      focalLength: postFocalLength.trim() || undefined,
      aperture: postAperture.trim() || undefined,
      shutterSpeed: postShutterSpeed.trim() || undefined,
      iso: postIso.trim() || undefined,
      lighting: postLighting.trim() || undefined,
      location: postLocation.trim() || undefined,
    });

    // 2. Automatically reflect in pre-seeded Circles and Circles AO Wall
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      const typeLabel = postEntryType === 'gallery' ? 'Photo Gallery Series' : 'Photograph';
      addPost(
        `📷 New ${typeLabel}: "${postTitle.trim()}" (${postConcept.trim() || 'Photography'}${
          postLocation.trim() ? ` · ${postLocation.trim()}` : ''
        }). Showcased in ${circle.name}.`,
        mainImageUrl,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Photography',
        'creation'
      );
    });

    showToast(
      `📷 "${postTitle.trim()}" published and showcased across your pre-seeded Circles!`
    );
    setIsPostModalOpen(false);
  };

  // Open Edit Modal
  const handleOpenEdit = (photo: Creation) => {
    setEditingPhoto(photo);
    setEditTitle(photo.title);
    setEditConcept(photo.concept || '');
    setEditDescription(photo.description || '');
    setEditCamera(photo.camera || '');
    setEditLens(photo.lens || '');
    setEditAperture(photo.aperture || '');
    setEditShutter(photo.shutterSpeed || '');
    setEditIso(photo.iso || '');
    setEditLocation(photo.location || '');
    setEditImageUrl(photo.mediaUrl);
  };

  // Save Edit Photo
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto || !editTitle.trim()) return;

    updateCreation(editingPhoto.id, {
      title: editTitle.trim(),
      concept: editConcept.trim() || editingPhoto.concept,
      description: editDescription.trim(),
      camera: editCamera.trim(),
      lens: editLens.trim(),
      aperture: editAperture.trim(),
      shutterSpeed: editShutter.trim(),
      iso: editIso.trim(),
      location: editLocation.trim(),
      mediaUrl: editImageUrl.trim() || editingPhoto.mediaUrl,
    });

    showToast(`Saved changes for "${editTitle.trim()}".`);
    setEditingPhoto(null);
  };

  // Confirm Delete Handler (Requirement standard)
  const handleConfirmDelete = () => {
    if (!photoToDelete) return;
    const targetId = photoToDelete.id;
    const targetTitle = photoToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (selectedLightboxPhoto?.id === targetId) {
      setSelectedLightboxPhoto(null);
    }
    if (editingPhoto?.id === targetId) {
      setEditingPhoto(null);
    }
    setPhotoToDelete(null);
    showToast(`Permanently deleted "${targetTitle}" from showcase & Circles.`);
  };

  // Share helpers
  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopied(true);
      showToast('Photography portfolio link copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Photography Showcase`,
          text: `Explore the photography portfolio & gallery collections by ${
            creator.artistName || creator.name
          } on Artistocean!`,
          url: portfolioShareUrl,
        });
      } catch {
        // User closed native sheet
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. PHOTOGRAPHY HERO SHOWCASE CARD (Standardized with Grey Text)           */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Photograph Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800">
            <img
              src={
                allPhotos[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Photography'] ||
                'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Photography Showcase Featured Cover"
              className="h-full w-full object-cover rounded-2xl"
            />
          </div>

          {/* Portfolio Information & Metadata in Grey */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Photography Showcase
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {isStudent
                  ? 'Art Student Photography Portfolio'
                  : isExplorer
                  ? 'Curated Photography Collections'
                  : 'Master Photography Showcase'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px] font-semibold">
                <Camera className="h-3 w-3 text-cyan-400" />
                <span>Single Shots · Photo Galleries · EXIF</span>
              </span>
            </div>

            {/* Showcase Title Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Darkroom & Photography Portfolio'
                  : isExplorer
                  ? 'Visual Chronicles & Photographic Collections'
                  : 'Master Photography & Curated Galleries'}
              </h1>
            </div>

            {/* Creator Byline in Grey */}
            <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap text-xs sm:text-sm text-slate-300 font-display">
              <img
                src={creator.avatar}
                alt={creator.name}
                className="h-6 w-6 rounded-full object-cover border border-slate-400"
              />
              <span className="font-bold text-slate-200 hover:underline cursor-pointer">
                {creator.artistName || creator.name}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">
                {creator.artStyle || 'Fine Art & Documentary Photography'}
              </span>
              <span className="text-slate-500">•</span>
              <span className="font-mono text-slate-200 font-semibold">
                {allPhotos.length} Exhibited Works
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{new Date().getFullYear()}</span>
            </div>

            {/* Pre-seeded Circles Attribution Bar in Grey */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 flex-wrap text-xs">
              <span className="text-slate-400 text-[11px] flex items-center gap-1 font-display">
                <Globe2 className="h-3.5 w-3.5 text-cyan-400" />
                <span>Showcased In:</span>
              </span>
              {primaryCircles.slice(0, 3).map((circle) => (
                <span
                  key={circle.id}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700 text-[10px] font-bold shadow-2xs font-display"
                  title={`Showcased in pre-seeded circle: ${circle.name}`}
                >
                  <span className="text-cyan-400">⭕</span>
                  <span className="truncate max-w-[150px]">{circle.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Toolbar with Counts & Share / Post Actions */}
        <div className="px-6 py-4 sm:px-8 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-3 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-200 font-bold font-mono shadow-2xs">
              {allPhotos.length} Total Works
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-cyan-950/50 border border-cyan-800/60 text-cyan-300 font-semibold font-display text-[11px]">
              📷 {singleShotsCount} Single Shots
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-violet-950/50 border border-violet-800/60 text-violet-300 font-semibold font-display text-[11px]">
              📚 {galleryCount} Photo Series / Galleries
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Share Portfolio Button */}
            <button
              type="button"
              onClick={() => setIsShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs font-bold transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer font-display"
              title="Share entire photography portfolio"
            >
              <Share2 className="h-3.5 w-3.5 text-slate-300" />
              <span>Share Portfolio</span>
            </button>

            {/* Post New Photo / Gallery Button for Owner */}
            {isOwnProfile && (
              <button
                type="button"
                onClick={handleOpenPostModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-md active:scale-95 hover:opacity-95 cursor-pointer font-display"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 4px 12px ${persona.glow}`,
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Post Photograph / Series</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PHOTOGRAPHY FILTER & SEARCH TOOLBAR                                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs font-semibold">
          {[
            { type: 'All', label: 'All Photographs', icon: Layers },
            { type: 'Individual', label: 'Single Shots', icon: Camera },
            { type: 'Gallery', label: 'Photo Galleries', icon: Images },
            { type: 'Street', label: 'Street & Documentary', icon: Compass },
            { type: 'Heritage', label: 'Heritage & Architecture', icon: Sparkles },
            { type: 'Portrait', label: 'Portraits', icon: Eye },
            { type: 'Landscape', label: 'Landscape & Nature', icon: Sun },
          ].map((tab) => {
            const isSelected = selectedFilter === tab.type;
            const Icon = tab.icon;
            return (
              <button
                key={tab.type}
                type="button"
                onClick={() => setSelectedFilter(tab.type as PhotographyFilterType)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & View Mode Switcher */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, concept, camera, location..."
              className="w-full h-8.5 pl-8 pr-7 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Grid vs Table View Toggle */}
          <div className="flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-slate-600">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-2xs font-bold'
                  : 'hover:text-slate-900'
              }`}
              title="List & EXIF View"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PHOTOGRAPHS DISPLAY: GRID OR LIST VIEW                                 */}
      {/* ========================================================================= */}
      {filteredPhotos.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 space-y-3">
          <Camera className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="font-display font-bold text-slate-700 text-sm">No photographs found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? `No photographs match "${searchQuery}". Try clearing search filters.`
              : 'Start posting your single shots and photo series to showcase across your pre-seeded Circles!'}
          </p>
          {isOwnProfile && (
            <button
              type="button"
              onClick={handleOpenPostModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer"
              style={{ backgroundColor: persona.mainColor }}
            >
              <Plus className="h-4 w-4" />
              <span>Post Photograph / Series</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW: High-fidelity photograph cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo) => {
            const isLiked = likedCreationIds.includes(photo.id);
            const isGallery = photo.photoEntryType === 'gallery';
            const galleryCountNum = photo.galleryPhotos?.length || (isGallery ? 3 : 1);

            return (
              <div
                key={photo.id}
                onClick={() => {
                  setSelectedLightboxPhoto(photo);
                  setActiveGalleryIndex(0);
                }}
                className="group relative rounded-2xl border border-slate-200 bg-white shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Photo Image Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-900">
                  <img
                    src={photo.mediaUrl}
                    alt={photo.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Gradient Scrim on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-white font-semibold">
                      <Eye className="h-4 w-4" />
                      <span>View Full Resolution & EXIF</span>
                    </span>
                  </div>

                  {/* Top Badges: Entry Type (Individual vs Gallery) */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                    {isGallery ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-cyan-300 border border-cyan-500/30 text-[10px] font-bold tracking-wide shadow-md font-mono">
                        <Images className="h-3 w-3" />
                        <span>Gallery ({galleryCountNum} Photos)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-slate-200 border border-white/20 text-[10px] font-bold tracking-wide shadow-md font-mono">
                        <Camera className="h-3 w-3 text-cyan-400" />
                        <span>Single Shot</span>
                      </span>
                    )}

                    {/* Pre-seeded Circle tag */}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-slate-300 border border-white/10 text-[10px] font-medium font-display">
                      <Globe2 className="h-3 w-3 text-cyan-400" />
                      <span className="truncate max-w-[120px]">{photo.circleName || 'Photography Circle'}</span>
                    </span>
                  </div>

                  {/* Gallery Sub-thumbnail Strip Preview (if gallery series) */}
                  {isGallery && photo.galleryPhotos && photo.galleryPhotos.length > 1 && (
                    <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1 p-1 rounded-xl bg-slate-950/60 backdrop-blur-md border border-white/10 opacity-90 group-hover:opacity-100 transition-opacity">
                      {photo.galleryPhotos.slice(0, 4).map((thumb, idx) => (
                        <div
                          key={idx}
                          className="h-7 w-9 rounded-lg overflow-hidden border border-white/20 shrink-0"
                        >
                          <img
                            src={thumb}
                            alt={`Thumb ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ))}
                      {photo.galleryPhotos.length > 4 && (
                        <span className="text-[10px] font-bold text-white px-1.5 font-mono">
                          +{photo.galleryPhotos.length - 4}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Content & Photographer Metadata */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Concept Badge */}
                    {photo.concept && (
                      <div className="mb-1.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-800 border border-cyan-200/80 text-[10px] font-extrabold uppercase tracking-wider font-mono">
                          <Sparkles className="h-2.5 w-2.5 text-cyan-600" />
                          <span>Concept: {photo.concept}</span>
                        </span>
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="font-display font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-cyan-700 transition-colors">
                      {photo.title}
                    </h3>

                    {/* Camera Gear & EXIF Badges */}
                    {(photo.camera || photo.lens || photo.aperture || photo.shutterSpeed) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 font-mono">
                        {photo.camera && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            <Camera className="h-2.5 w-2.5 text-slate-500" />
                            <span className="truncate max-w-[140px]">{photo.camera}</span>
                          </span>
                        )}
                        {photo.lens && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            <span>{photo.lens}</span>
                          </span>
                        )}
                        {(photo.aperture || photo.shutterSpeed || photo.iso) && (
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {[photo.aperture, photo.shutterSpeed, photo.iso].filter(Boolean).join(' · ')}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Location & Year */}
                    {photo.location && (
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-slate-500 font-display">
                        <MapPin className="h-3 w-3 text-rose-500 shrink-0" />
                        <span className="truncate">{photo.location}</span>
                        {photo.year && <span className="text-slate-400">· {photo.year}</span>}
                      </div>
                    )}

                    {/* Description preview */}
                    {photo.description && (
                      <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {photo.description}
                      </p>
                    )}
                  </div>

                  {/* Bottom Action Bar */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLikeCreation(photo.id);
                        }}
                        className={`inline-flex items-center gap-1 p-1.5 rounded-lg transition-colors cursor-pointer ${
                          isLiked ? 'text-rose-600 bg-rose-50' : 'text-slate-400 hover:text-rose-600'
                        }`}
                        title={isLiked ? 'Liked' : 'Like photograph'}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-600' : ''}`} />
                        <span className="font-mono text-[11px] font-bold">
                          {photo.likesCount + (isLiked ? 1 : 0)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLightboxPhoto(photo);
                          setActiveGalleryIndex(0);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="View EXIF details"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Owner Action Buttons: Edit & Delete */}
                    {isOwnProfile && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(photo);
                          }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors"
                          title="Edit Photo Details"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPhotoToDelete(photo);
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete Photograph"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE / LIST VIEW: Technical Photography Catalog with EXIF Details */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 font-display">
            <div className="col-span-4">Photograph & Concept</div>
            <div className="col-span-2">Type & Format</div>
            <div className="col-span-3">Camera, Lens & Exposure</div>
            <div className="col-span-2">Location & Circle</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {filteredPhotos.map((photo) => {
              const isLiked = likedCreationIds.includes(photo.id);
              const isGallery = photo.photoEntryType === 'gallery';

              return (
                <div
                  key={photo.id}
                  onClick={() => {
                    setSelectedLightboxPhoto(photo);
                    setActiveGalleryIndex(0);
                  }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 px-4 py-3 hover:bg-slate-50/80 items-center transition-colors cursor-pointer"
                >
                  {/* Photo Title & Thumbnail */}
                  <div className="col-span-1 md:col-span-4 flex items-center gap-3 min-w-0">
                    <img
                      src={photo.mediaUrl}
                      alt={photo.title}
                      className="h-14 w-14 rounded-xl object-cover shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-slate-900 truncate">
                        {photo.title}
                      </div>
                      <div className="text-[11px] text-cyan-700 font-semibold truncate">
                        {photo.concept || 'Photography'}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {photo.year || 2024}
                      </div>
                    </div>
                  </div>

                  {/* Type & Format */}
                  <div className="col-span-1 md:col-span-2 flex flex-col gap-0.5 font-mono">
                    <span className="font-bold text-slate-700">
                      {isGallery ? `Gallery (${photo.galleryPhotos?.length || 3} Photos)` : 'Single Shot'}
                    </span>
                    <span className="text-[10px] text-slate-400">.jpg / .png</span>
                  </div>

                  {/* Camera, Lens & Exposure */}
                  <div className="col-span-1 md:col-span-3 flex flex-col gap-0.5 font-mono text-[11px]">
                    <span className="text-slate-800 font-semibold truncate">
                      {photo.camera || 'Digital Camera'}
                    </span>
                    <span className="text-slate-500 truncate">
                      {photo.lens || 'Prime / Zoom Lens'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {[photo.aperture, photo.shutterSpeed, photo.iso].filter(Boolean).join(' · ') ||
                        'Manual Exposure'}
                    </span>
                  </div>

                  {/* Location & Circle */}
                  <div className="col-span-1 md:col-span-2 flex flex-col gap-0.5">
                    <span className="text-slate-700 font-medium truncate">
                      {photo.location || 'India'}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate">
                      {photo.circleName || 'Photography Circle'}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="col-span-1 md:col-span-1 flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeCreation(photo.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isLiked ? 'text-rose-600' : 'text-slate-400 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600' : ''}`} />
                    </button>

                    {isOwnProfile && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPhotoToDelete(photo);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. LIGHTBOX MODAL: FULL RESOLUTION & PHOTOGRAPHER EXIF DETAILS            */}
      {/* ========================================================================= */}
      {selectedLightboxPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-5xl rounded-3xl border border-slate-700 bg-slate-900 text-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-900/95">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="p-1.5 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/60">
                  <Camera className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm sm:text-base text-slate-100 truncate">
                    {selectedLightboxPhoto.title}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{creator.artistName || creator.name}</span>
                    <span>•</span>
                    <span className="text-cyan-400 font-semibold font-mono text-[11px]">
                      {selectedLightboxPhoto.concept || 'Photography'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoToDelete(selectedLightboxPhoto);
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    title="Delete Photograph"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedLightboxPhoto(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Split Image Viewer & Details */}
            <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 min-h-0">
              {/* Left Column: High-Res Photo Viewer */}
              <div className="lg:col-span-7 bg-black flex flex-col items-center justify-center p-4 relative min-h-[300px] lg:min-h-[480px]">
                {(() => {
                  const isGallery = selectedLightboxPhoto.photoEntryType === 'gallery';
                  const galleryPhotos = selectedLightboxPhoto.galleryPhotos || [selectedLightboxPhoto.mediaUrl];
                  const currentImage = isGallery ? galleryPhotos[activeGalleryIndex] || selectedLightboxPhoto.mediaUrl : selectedLightboxPhoto.mediaUrl;

                  return (
                    <div className="relative w-full h-full flex flex-col items-center justify-center">
                      <img
                        src={currentImage}
                        alt={selectedLightboxPhoto.title}
                        className="max-h-[55vh] lg:max-h-[65vh] w-auto max-w-full object-contain rounded-xl shadow-2xl"
                      />

                      {/* Gallery Previous / Next Nav */}
                      {isGallery && galleryPhotos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveGalleryIndex((prev) =>
                                prev === 0 ? galleryPhotos.length - 1 : prev - 1
                              )
                            }
                            className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-white/20 transition-all cursor-pointer shadow-lg"
                            title="Previous Photo in Gallery"
                          >
                            <ChevronLeft className="h-5 w-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActiveGalleryIndex((prev) =>
                                prev === galleryPhotos.length - 1 ? 0 : prev + 1
                              )
                            }
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-white/20 transition-all cursor-pointer shadow-lg"
                            title="Next Photo in Gallery"
                          >
                            <ChevronRight className="h-5 w-5" />
                          </button>

                          {/* Gallery Thumbnail Filmstrip */}
                          <div className="mt-3 flex items-center justify-center gap-2 overflow-x-auto p-1.5 rounded-xl bg-slate-900/70 border border-white/10 max-w-full">
                            {galleryPhotos.map((photoUrl, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setActiveGalleryIndex(idx)}
                                className={`h-11 w-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                                  activeGalleryIndex === idx
                                    ? 'border-cyan-400 scale-105 shadow-md'
                                    : 'border-transparent opacity-60 hover:opacity-100'
                                }`}
                              >
                                <img
                                  src={photoUrl}
                                  alt={`Thumb ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Right Column: Concept & EXIF Details */}
              <div className="lg:col-span-5 p-5 space-y-4 bg-slate-900/90 flex flex-col justify-between overflow-y-auto border-t lg:border-t-0 lg:border-l border-slate-800">
                <div className="space-y-4">
                  {/* Concept Statement */}
                  {selectedLightboxPhoto.concept && (
                    <div className="p-3 rounded-2xl bg-cyan-950/40 border border-cyan-800/50 space-y-1">
                      <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider font-mono">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Photography Concept</span>
                      </div>
                      <p className="text-xs text-slate-200 font-medium leading-relaxed">
                        {selectedLightboxPhoto.concept}
                      </p>
                    </div>
                  )}

                  {/* Description / Artistic Story */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                      Curatorial Statement & Story
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {selectedLightboxPhoto.description || 'No story provided for this work.'}
                    </p>
                  </div>

                  {/* Comprehensive EXIF & Technical Metadata Grid */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                      Camera Gear & Exposure Settings
                    </h4>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Camera Body</div>
                        <div className="font-semibold text-slate-200 truncate">
                          {selectedLightboxPhoto.camera || 'Digital Camera'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Lens & Optics</div>
                        <div className="font-semibold text-slate-200 truncate">
                          {selectedLightboxPhoto.lens || selectedLightboxPhoto.focalLength || 'Standard Optics'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Aperture / Shutter</div>
                        <div className="font-semibold text-slate-200 truncate">
                          {[selectedLightboxPhoto.aperture, selectedLightboxPhoto.shutterSpeed]
                            .filter(Boolean)
                            .join(' · ') || 'Manual Exposure'}
                        </div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-800/70 border border-slate-700/60">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">ISO & Lighting</div>
                        <div className="font-semibold text-slate-200 truncate">
                          {[selectedLightboxPhoto.iso, selectedLightboxPhoto.lighting]
                            .filter(Boolean)
                            .join(' · ') || 'Ambient Light'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Geotag & Pre-seeded Circles */}
                  <div className="space-y-1.5 text-xs">
                    {selectedLightboxPhoto.location && (
                      <div className="flex items-center gap-1.5 text-slate-300 font-display">
                        <MapPin className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                        <span>Location: {selectedLightboxPhoto.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-slate-400 font-display">
                      <Globe2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                      <span>
                        Reflected in: {selectedLightboxPhoto.circleName || 'Pre-seeded Photography Circle'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleLikeCreation(selectedLightboxPhoto.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        likedCreationIds.includes(selectedLightboxPhoto.id)
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-slate-400'
                      }`}
                    />
                    <span>Like Work</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(selectedLightboxPhoto.mediaUrl);
                        showToast('Photograph image link copied!');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                    <span>Copy High-Res Link</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. POST PHOTOGRAPH / GALLERY MODAL (Standardized Reduced Height)          */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white text-slate-900 shadow-2xl overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/70">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-cyan-500 text-white flex items-center justify-center shadow-xs">
                  <Camera className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                    Post Photograph / Gallery
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Art Student & Professional Artist Photography Showcase
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handlePublishPhoto} className="p-4 sm:p-5 space-y-3.5 text-xs">
              {/* Entry Type Selector: Individual Photo vs Gallery / Photo Series */}
              <div className="p-1 rounded-xl bg-slate-100 grid grid-cols-2 gap-1 font-semibold">
                <button
                  type="button"
                  onClick={() => setPostEntryType('individual')}
                  className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    postEntryType === 'individual'
                      ? 'bg-white text-slate-900 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Individual Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPostEntryType('gallery')}
                  className={`py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    postEntryType === 'gallery'
                      ? 'bg-white text-slate-900 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Images className="h-3.5 w-3.5 text-violet-600" />
                  <span>Gallery Entry / Series</span>
                </button>
              </div>

              {/* Title & Concept */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {postEntryType === 'gallery' ? 'Gallery Series Title *' : 'Photograph Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder={
                      postEntryType === 'gallery'
                        ? 'e.g. Echoes of Vijayanagara'
                        : 'e.g. Dawn on Varanasi Ghats'
                    }
                    className="w-full h-8.5 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Concept of Photography *
                  </label>
                  <input
                    type="text"
                    required
                    value={postConcept}
                    onChange={(e) => setPostConcept(e.target.value)}
                    placeholder="e.g. Sacred Street Documentary / Chiaroscuro"
                    className="w-full h-8.5 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Image Upload Area */}
              {postEntryType === 'individual' ? (
                /* Single Image Upload (.jpg, .jpeg, .png) */
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-slate-700">
                    Upload Photograph (.jpg, .jpeg, .png allowed) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={handleSingleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5 text-cyan-600" />
                      <span>{singleImageUrl ? 'Change File' : 'Browse File (.jpg, .png)'}</span>
                    </button>
                    <span className="text-[11px] text-slate-500 truncate flex-1">
                      {uploadedFileName || (singleImageUrl ? 'Custom Image URL' : 'No file selected')}
                    </span>
                  </div>

                  {/* Or image URL */}
                  <input
                    type="url"
                    value={singleImageUrl}
                    onChange={(e) => setSingleImageUrl(e.target.value)}
                    placeholder="Or paste direct image URL (https://...)"
                    className="w-full h-8 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none text-[11px]"
                  />
                  {fileError && <p className="text-[11px] text-rose-600 font-semibold">{fileError}</p>}
                </div>
              ) : (
                /* Gallery Entry: Multiple Photos Set */
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-700">
                      Gallery Photos in Set ({galleryImagesList.length} photos added) *
                    </label>
                    <input
                      ref={galleryMultipleInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                      onChange={handleMultipleGalleryFilesChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => galleryMultipleInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold text-[11px] border border-cyan-200 cursor-pointer"
                    >
                      <Upload className="h-3 w-3" />
                      <span>Upload Photos</span>
                    </button>
                  </div>

                  {/* Gallery URL adder */}
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={additionalGalleryUrlInput}
                      onChange={(e) => setAdditionalGalleryUrlInput(e.target.value)}
                      placeholder="Paste photo URL to add to gallery set..."
                      className="flex-1 h-8 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 text-[11px] focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddGalleryUrl}
                      className="h-8 px-3 rounded-xl bg-slate-800 text-white font-bold text-[11px] hover:bg-slate-700 cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>

                  {/* Thumbnails preview of added gallery images */}
                  {galleryImagesList.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto p-2 rounded-xl bg-slate-50 border border-slate-200 max-h-24">
                      {galleryImagesList.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          className="relative h-14 w-18 rounded-lg overflow-hidden border border-slate-300 shrink-0 group"
                        >
                          <img
                            src={imgUrl}
                            alt={`Photo ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveGalleryImage(idx)}
                            className="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/80 text-white hover:bg-rose-600 transition-colors"
                            title="Remove from set"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Camera Gear & Technical Exposure Grid (Photographer Specifics) */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                  <Sliders className="h-3 w-3 text-cyan-600" />
                  <span>Photographer Technical Details (EXIF & Gear)</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Camera Body
                    </label>
                    <input
                      type="text"
                      value={postCamera}
                      onChange={(e) => setPostCamera(e.target.value)}
                      placeholder="e.g. Sony A7 IV / Nikon Z8"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Lens & Optics
                    </label>
                    <input
                      type="text"
                      value={postLens}
                      onChange={(e) => setPostLens(e.target.value)}
                      placeholder="e.g. 35mm f/1.4 GM"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Aperture
                    </label>
                    <input
                      type="text"
                      value={postAperture}
                      onChange={(e) => setPostAperture(e.target.value)}
                      placeholder="e.g. f/1.8"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Shutter Speed
                    </label>
                    <input
                      type="text"
                      value={postShutterSpeed}
                      onChange={(e) => setPostShutterSpeed(e.target.value)}
                      placeholder="e.g. 1/500s"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      ISO Sensitivity
                    </label>
                    <input
                      type="text"
                      value={postIso}
                      onChange={(e) => setPostIso(e.target.value)}
                      placeholder="e.g. ISO 100"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-0.5">
                      Location / Geotag
                    </label>
                    <input
                      type="text"
                      value={postLocation}
                      onChange={(e) => setPostLocation(e.target.value)}
                      placeholder="e.g. Hampi, Karnataka"
                      className="w-full h-7.5 px-2 rounded-lg border border-slate-200 bg-white text-[11px] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Description & Story */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Description / Curatorial Story
                </label>
                <textarea
                  rows={2}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Tell the visual story, atmospheric conditions, or cultural context..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none resize-none text-[11px]"
                />
              </div>

              {/* Simplified Circles Reflection Strip */}
              <div className="px-3 py-1.5 rounded-xl bg-slate-900 text-slate-300 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 truncate">
                  <Globe2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span className="font-semibold truncate">
                    Reflected in: {primaryCircles.map((c) => c.name.split('→')[0].trim()).join(', ')}{' '}
                    Photography Circles
                  </span>
                </div>
                <span className="text-[10px] text-cyan-400 font-mono shrink-0">Auto-Reflected</span>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-white font-bold shadow-md hover:opacity-95 transition-all cursor-pointer font-display"
                  style={{
                    backgroundColor: persona.mainColor,
                    boxShadow: `0 4px 12px ${persona.glow}`,
                  }}
                >
                  Publish {postEntryType === 'gallery' ? 'Gallery Series' : 'Photograph'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. EDIT PHOTOGRAPH MODAL                                                  */}
      {/* ========================================================================= */}
      {editingPhoto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl p-5 space-y-3.5 my-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                Edit Photograph Information
              </h3>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full h-8.5 px-2.5 rounded-xl border border-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Concept of Photography
                </label>
                <input
                  type="text"
                  value={editConcept}
                  onChange={(e) => setEditConcept(e.target.value)}
                  className="w-full h-8.5 px-2.5 rounded-xl border border-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 font-mono">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Camera</label>
                  <input
                    type="text"
                    value={editCamera}
                    onChange={(e) => setEditCamera(e.target.value)}
                    className="w-full h-7.5 px-2 rounded-lg border border-slate-200 focus:outline-none text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Lens</label>
                  <input
                    type="text"
                    value={editLens}
                    onChange={(e) => setEditLens(e.target.value)}
                    className="w-full h-7.5 px-2 rounded-lg border border-slate-200 focus:outline-none text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-xl border border-slate-200 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full p-2 rounded-xl border border-slate-200 focus:border-cyan-500 focus:outline-none resize-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoToDelete(editingPhoto);
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold text-xs"
                >
                  Delete Photograph
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingPhoto(null)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DELETE PHOTOGRAPH CONFIRMATION MODAL (Requirement Standard)            */}
      {/* ========================================================================= */}
      {photoToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-rose-200/80 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100">
                <Trash2 className="h-6 w-6 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-slate-900 text-base sm:text-lg leading-tight">
                  Delete Photograph?
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Action cannot be undone
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
              <div className="font-semibold text-slate-800 line-clamp-1">
                "{photoToDelete.title}"
              </div>
              <div className="text-slate-500">
                {photoToDelete.photoEntryType === 'gallery'
                  ? 'Gallery Series'
                  : 'Single Photograph'}{' '}
                · {photoToDelete.concept || 'Photography'}
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This photograph will be permanently deleted from your Photography Showcase and
              removed from your pre-seeded Circles and Circles AO Wall.
            </p>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPhotoToDelete(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Delete Photograph
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. SHARE PORTFOLIO MODAL                                                  */}
      {/* ========================================================================= */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-cyan-600" />
                <h3 className="font-display font-bold text-slate-900 text-base">
                  Share Photography Showcase
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Share {creator.artistName || creator.name}'s complete photography gallery and
              single shots with collectors, curators, and peers.
            </p>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200">
              <input
                type="text"
                readOnly
                value={portfolioShareUrl}
                className="flex-1 bg-transparent text-xs text-slate-700 font-mono outline-none truncate"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shrink-0 cursor-pointer"
              >
                {isCopied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Share via Device</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
