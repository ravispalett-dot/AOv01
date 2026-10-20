import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Sparkles,
  Calendar,
  Share2,
  Images,
  Image as ImageIcon,
  Plus,
  Heart,
  X,
  Globe2,
  Pencil,
  Trash2,
  Check,
  Upload,
  Eye,
  ChevronLeft,
  ChevronRight,
  Search,
  Grid,
  List,
  CheckCircle2,
  User,
  Crown,
  Users,
  FileText,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type MakeupFilterOption =
  | 'All'
  | 'Public Event'
  | 'Wedding Event'
  | 'Model'
  | 'Bride'
  | 'Groom';

const MONTHS_LIST = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const YEARS_LIST = Array.from({ length: 18 }, (_, i) => (new Date().getFullYear() + 1 - i).toString());

interface MakeupArtistShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
}

// Preset museum-grade Makup Artist showcase items with one or more image uploads & 600-letter descriptions
const PRESET_MAKEUP_SHOWCASES: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    makeupArtistName: string;
    makeupEventType: 'Public Event' | 'Wedding Event';
    makeupEventMonth: string;
    makeupEventYear: string;
    makeupEventMonthYear: string;
    makeupTo: 'Model' | 'Bride' | 'Groom';
    mediaUrl: string;
    makeupPhotos: string[];
    makeupDescription: string;
    description: string;
    circleName: string;
    likesCount: number;
    year: number;
  }
> = [
  {
    id: 'demo-makeup-1',
    title: 'Royal Heritage Sabyasachi Bridal Glow',
    makeupArtistName: 'Zoya Khan Bridal Artistry',
    makeupEventType: 'Wedding Event',
    makeupEventMonth: 'November',
    makeupEventYear: '2024',
    makeupEventMonthYear: 'November 2024',
    makeupTo: 'Bride',
    mediaUrl:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
    makeupPhotos: [
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1200&q=80',
    ],
    makeupDescription:
      'Luminous glass-skin bridal artistry crafted for a royal heritage wedding ceremony. Features micro-fine HD silicone airbrush base balanced for warm golden-hour palace lighting, smoked bronze and antique gold kohl-rimmed eyes, hand-placed individual silk lashes, and a custom crimson-berry velvet lip veil designed for 16-hour humidity resistance.',
    description:
      'Luminous glass-skin bridal artistry crafted for a royal heritage wedding ceremony. Features micro-fine HD silicone airbrush base balanced for warm golden-hour palace lighting, smoked bronze and antique gold kohl-rimmed eyes, hand-placed individual silk lashes, and a custom crimson-berry velvet lip veil designed for 16-hour humidity resistance.',
    circleName: 'India → Makup Artist & Cosmetology Circle',
    likesCount: 318,
    year: 2024,
  },
  {
    id: 'demo-makeup-2',
    title: 'Couture Runway Metallic Chrome Editorial',
    makeupArtistName: 'Zoya Khan Bridal Artistry',
    makeupEventType: 'Public Event',
    makeupEventMonth: 'January',
    makeupEventYear: '2025',
    makeupEventMonthYear: 'January 2025',
    makeupTo: 'Model',
    mediaUrl:
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
    makeupPhotos: [
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
    ],
    makeupDescription:
      'High-fashion editorial runway look created for a public couture showcase. Designed with sculpted satin-dewy skin architecture, graphic molten-silver chrome inner-corner wing, brushed soap-brows, and a sheer terracotta balm stain that catches stage spotlights without flashback.',
    description:
      'High-fashion editorial runway look created for a public couture showcase. Designed with sculpted satin-dewy skin architecture, graphic molten-silver chrome inner-corner wing, brushed soap-brows, and a sheer terracotta balm stain that catches stage spotlights without flashback.',
    circleName: 'Maharashtra → Bridal & Editorial Makup Guild',
    likesCount: 245,
    year: 2025,
  },
  {
    id: 'demo-makeup-3',
    title: 'Regal Palace Groom HD Complexion & Styling',
    makeupArtistName: 'Zoya Khan Bridal Artistry',
    makeupEventType: 'Wedding Event',
    makeupEventMonth: 'December',
    makeupEventYear: '2024',
    makeupEventMonthYear: 'December 2024',
    makeupTo: 'Groom',
    mediaUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
    makeupPhotos: [
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1200&q=80',
    ],
    makeupDescription:
      'Undetectable no-makeup HD complexion perfection tailored for the groom at a winter palace wedding reception. Includes targeted under-eye color neutralization, anti-shine T-zone mattifying primer, crisp beard & brow architecture, and hydrating matte lip conditioning for 4K wedding cinematography.',
    description:
      'Undetectable no-makeup HD complexion perfection tailored for the groom at a winter palace wedding reception. Includes targeted under-eye color neutralization, anti-shine T-zone mattifying primer, crisp beard & brow architecture, and hydrating matte lip conditioning for 4K wedding cinematography.',
    circleName: 'Mumbai → Makup Artists Collective',
    likesCount: 189,
    year: 2024,
  },
];

export const MakeupArtistShowcase: React.FC<MakeupArtistShowcaseProps> = ({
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

  // Normalize location
  const creatorLocation =
    creator.locality || creator.cityVillage || creator.district || creator.state || 'India';

  // Filter creator's Makup Artist creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Makup Artist' ||
          cr.isMakeupShowcase ||
          cr.makeupEventType ||
          cr.makeupTo ||
          (cr.style &&
            (cr.style.toLowerCase().includes('makeup') ||
              cr.style.toLowerCase().includes('makup') ||
              cr.style.toLowerCase().includes('bridal') ||
              cr.style.toLowerCase().includes('cosmet') ||
              cr.style.toLowerCase().includes('groom') ||
              cr.style.toLowerCase().includes('editorial'))))
    );
  }, [creations, creator.id]);

  // Track deleted items locally for immediate UI feedback
  const [removedItemIds, setRemovedItemIds] = useState<string[]>([]);

  // Primary regional circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    if (explorerCircles && explorerCircles.length > 0) {
      return explorerCircles.slice(0, 3);
    }
    const stateName = creator.state || 'Maharashtra';
    const locName = creatorLocation;
    return [
      { id: 'c-ind-makeup', name: 'India → Makup Artist & Cosmetology Circle' },
      { id: 'c-reg-makeup', name: `${stateName} → Bridal & Editorial Makup Guild` },
      { id: 'c-city-makeup', name: `${locName} → Makup Artists Collective` },
    ];
  }, [explorerCircles, creator.state, creatorLocation]);

  // Combine live creations with preset demo items if empty
  const allMakeupShowcases = useMemo(() => {
    const liveList = creatorCreations.filter((c) => !removedItemIds.includes(c.id));
    if (liveList.length > 0) {
      return liveList;
    }
    return PRESET_MAKEUP_SHOWCASES.filter((p) => !removedItemIds.includes(p.id)).map((preset) => ({
      ...preset,
      makeupArtistName: creator.artistName || creator.name || preset.makeupArtistName,
    })) as unknown as Creation[];
  }, [creatorCreations, removedItemIds, creator.artistName, creator.name]);

  // Filter & Search state
  const [selectedFilter, setSelectedFilter] = useState<MakeupFilterOption>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Filtered makeup showcases
  const filteredShowcases = useMemo(() => {
    return allMakeupShowcases.filter((item) => {
      const eventType = item.makeupEventType || 'Wedding Event';
      const makeupTarget = item.makeupTo || 'Bride';

      if (selectedFilter === 'Public Event' || selectedFilter === 'Wedding Event') {
        if (eventType !== selectedFilter) return false;
      } else if (
        selectedFilter === 'Model' ||
        selectedFilter === 'Bride' ||
        selectedFilter === 'Groom'
      ) {
        if (makeupTarget !== selectedFilter) return false;
      }

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = (item.title || '').toLowerCase().includes(q);
        const matchArtist = (item.makeupArtistName || creator.artistName || creator.name || '')
          .toLowerCase()
          .includes(q);
        const matchEventType = eventType.toLowerCase().includes(q);
        const matchMonthYear = (item.makeupEventMonthYear || '').toLowerCase().includes(q);
        const matchTo = makeupTarget.toLowerCase().includes(q);
        const matchDesc = (item.makeupDescription || item.description || '')
          .toLowerCase()
          .includes(q);
        return (
          matchTitle ||
          matchArtist ||
          matchEventType ||
          matchMonthYear ||
          matchTo ||
          matchDesc
        );
      }

      return true;
    });
  }, [allMakeupShowcases, selectedFilter, searchQuery, creator.artistName, creator.name]);

  // Total stats
  const totalStats = useMemo(() => {
    const totalShowcases = allMakeupShowcases.length;
    const totalUploads = allMakeupShowcases.reduce(
      (acc, item) => acc + (item.makeupPhotos?.length || 1),
      0
    );
    const totalLikes = allMakeupShowcases.reduce((acc, item) => acc + (item.likesCount || 0), 0);
    return { totalShowcases, totalUploads, totalLikes };
  }, [allMakeupShowcases]);

  // =========================================================================
  // POST NEW MAKEUP ARTIST SHOWCASE MODAL STATE
  // =========================================================================
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postArtistName, setPostArtistName] = useState(creator.artistName || creator.name);
  const [postEventType, setPostEventType] = useState<'Public Event' | 'Wedding Event'>(
    'Wedding Event'
  );
  const [postEventMonth, setPostEventMonth] = useState<string>(
    MONTHS_LIST[new Date().getMonth()] || 'November'
  );
  const [postEventYear, setPostEventYear] = useState<string>(
    new Date().getFullYear().toString()
  );
  const [postMakeupTo, setPostMakeupTo] = useState<'Model' | 'Bride' | 'Groom'>('Bride');
  const [postMakeupPhotos, setPostMakeupPhotos] = useState<string[]>([]);
  const [postDescription, setPostDescription] = useState('');
  const [postTitle, setPostTitle] = useState('');
  const [additionalImageUrlInput, setAdditionalImageUrlInput] = useState('');

  const multiImagesFileInputRef = useRef<HTMLInputElement>(null);
  const editMultiImagesFileInputRef = useRef<HTMLInputElement>(null);

  // =========================================================================
  // EDIT MAKEUP SHOWCASE MODAL STATE
  // =========================================================================
  const [editingItem, setEditingItem] = useState<Creation | null>(null);
  const [editArtistName, setEditArtistName] = useState('');
  const [editEventType, setEditEventType] = useState<'Public Event' | 'Wedding Event'>(
    'Wedding Event'
  );
  const [editEventMonth, setEditEventMonth] = useState('November');
  const [editEventYear, setEditEventYear] = useState('2024');
  const [editMakeupTo, setEditMakeupTo] = useState<'Model' | 'Bride' | 'Groom'>('Bride');
  const [editMakeupPhotos, setEditMakeupPhotos] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editImageUrlInput, setEditImageUrlInput] = useState('');

  // =========================================================================
  // LIGHTBOX GALLERY VIEWER STATE
  // =========================================================================
  const [lightboxItem, setLightboxItem] = useState<Creation | null>(null);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState<number>(0);

  // =========================================================================
  // DELETE CONFIRMATION & SHARE STATE
  // =========================================================================
  const [itemToDelete, setItemToDelete] = useState<Creation | null>(null);
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null);
  const [isCopiedFolio, setIsCopiedFolio] = useState(false);

  // Lightbox helpers
  const openLightbox = (item: Creation, index = 0) => {
    setLightboxItem(item);
    setLightboxPhotoIndex(index);
  };

  const closeLightbox = () => {
    setLightboxItem(null);
    setLightboxPhotoIndex(0);
  };

  const nextLightboxPhoto = () => {
    if (!lightboxItem) return;
    const photos =
      lightboxItem.makeupPhotos && lightboxItem.makeupPhotos.length > 0
        ? lightboxItem.makeupPhotos
        : [lightboxItem.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevLightboxPhoto = () => {
    if (!lightboxItem) return;
    const photos =
      lightboxItem.makeupPhotos && lightboxItem.makeupPhotos.length > 0
        ? lightboxItem.makeupPhotos
        : [lightboxItem.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // Handle One or More Image Uploads (Post Modal)
  const handleImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validExtensions = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!validExtensions.includes(file.type)) {
        showToast(`Skipped "${file.name}": Please upload .jpg, .jpeg, .png, or .webp files.`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        showToast(`Skipped "${file.name}": File exceeds 10MB limit.`);
        continue;
      }
      try {
        const compressedDataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        uploadedUrls.push(compressedDataUrl);
      } catch {
        showToast(`Could not process "${file.name}".`);
      }
    }

    if (uploadedUrls.length > 0) {
      setPostMakeupPhotos((prev) => [...prev, ...uploadedUrls]);
      showToast(
        `Uploaded ${uploadedUrls.length} makeup look image${uploadedUrls.length > 1 ? 's' : ''}!`
      );
    }

    if (multiImagesFileInputRef.current) {
      multiImagesFileInputRef.current.value = '';
    }
  };

  // Handle Add Image URL (Post Modal)
  const handleAddImageUrl = () => {
    const trimmed = additionalImageUrlInput.trim();
    if (!trimmed) return;
    setPostMakeupPhotos((prev) => [...prev, trimmed]);
    setAdditionalImageUrlInput('');
  };

  const handleRemoveUploadedImage = (idx: number) => {
    setPostMakeupPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  // Handle One or More Image Uploads (Edit Modal)
  const handleEditImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validExtensions = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const uploadedUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!validExtensions.includes(file.type)) continue;
      try {
        const compressedDataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        uploadedUrls.push(compressedDataUrl);
      } catch {
        // skip
      }
    }

    if (uploadedUrls.length > 0) {
      setEditMakeupPhotos((prev) => [...prev, ...uploadedUrls]);
      showToast(
        `Added ${uploadedUrls.length} image${uploadedUrls.length > 1 ? 's' : ''} to showcase!`
      );
    }

    if (editMultiImagesFileInputRef.current) {
      editMultiImagesFileInputRef.current.value = '';
    }
  };

  const handleAddEditImageUrl = () => {
    const trimmed = editImageUrlInput.trim();
    if (!trimmed) return;
    setEditMakeupPhotos((prev) => [...prev, trimmed]);
    setEditImageUrlInput('');
  };

  const handleRemoveEditImage = (idx: number) => {
    setEditMakeupPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  // Publish New Makeup Artist Showcase Entry
  const handlePublishMakeupShowcase = (e: React.FormEvent) => {
    e.preventDefault();

    const finalArtistName = postArtistName.trim() || creator.artistName || creator.name;
    if (!finalArtistName) {
      showToast('Please enter the Artist Name.');
      return;
    }

    if (postMakeupPhotos.length === 0) {
      showToast('Please upload at least one image for your Makup Showcase.');
      return;
    }

    const trimmedDesc = postDescription.trim().slice(0, 600);
    if (!trimmedDesc) {
      showToast('Please enter a Makup Description (up to 600 letters).');
      return;
    }

    const combinedMonthYear = `${postEventMonth} ${postEventYear}`;
    const generatedTitle =
      postTitle.trim() ||
      `${postMakeupTo} Look — ${postEventType} (${combinedMonthYear})`;
    const primaryImage = postMakeupPhotos[0];
    const primaryCircle = primaryCircles[0];

    const savedCreation = addCreation({
      creatorId: creator.id,
      title: generatedTitle,
      isMakeupShowcase: true,
      makeupArtistName: finalArtistName,
      makeupEventType: postEventType,
      makeupEventMonth: postEventMonth,
      makeupEventYear: postEventYear,
      makeupEventMonthYear: combinedMonthYear,
      makeupTo: postMakeupTo,
      mediaUrl: primaryImage,
      makeupPhotos: postMakeupPhotos,
      makeupDescription: trimmedDesc,
      description: trimmedDesc,
      year: parseInt(postEventYear, 10) || new Date().getFullYear(),
      mediaType: 'image',
      category: 'Makup Artist',
      style: `${postEventType} · ${postMakeupTo}`,
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // Broadcast to pre-seeded regional Circles
    const targetCircles =
      primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `💄 New Makup Artist Showcase by ${finalArtistName}: ${postMakeupTo} Look for ${postEventType} (${combinedMonthYear}). "${trimmedDesc.slice(
          0,
          140
        )}${trimmedDesc.length > 140 ? '...' : ''}"`,
        primaryImage,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Makup Artist',
        'creation'
      );
    });

    showToast(
      `💄 Makup Showcase (${postMakeupTo} · ${postEventType}) published and shared to your Circles!`
    );
    setIsPostModalOpen(false);

    // Reset form
    setPostArtistName(creator.artistName || creator.name);
    setPostEventType('Wedding Event');
    setPostEventMonth(MONTHS_LIST[new Date().getMonth()] || 'November');
    setPostEventYear(new Date().getFullYear().toString());
    setPostMakeupTo('Bride');
    setPostMakeupPhotos([]);
    setPostDescription('');
    setPostTitle('');
    setAdditionalImageUrlInput('');
  };

  // Open Edit Modal
  const handleOpenEditModal = (item: Creation) => {
    setEditingItem(item);
    setEditArtistName(item.makeupArtistName || creator.artistName || creator.name);
    setEditEventType(item.makeupEventType || 'Wedding Event');

    // Parse month and year if stored combined
    let m = item.makeupEventMonth || '';
    let y = item.makeupEventYear || '';
    if ((!m || !y) && item.makeupEventMonthYear) {
      const parts = item.makeupEventMonthYear.trim().split(/\s+/);
      if (parts.length >= 2) {
        m = parts[0];
        y = parts[1];
      }
    }
    setEditEventMonth(m && MONTHS_LIST.includes(m) ? m : 'November');
    setEditEventYear(y || (item.year ? item.year.toString() : new Date().getFullYear().toString()));
    setEditMakeupTo(item.makeupTo || 'Bride');
    setEditMakeupPhotos(
      item.makeupPhotos && item.makeupPhotos.length > 0 ? item.makeupPhotos : [item.mediaUrl]
    );
    setEditDescription((item.makeupDescription || item.description || '').slice(0, 600));
    setEditTitle(item.title || '');
    setEditImageUrlInput('');
  };

  // Save Edited Makeup Showcase
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const finalArtistName = editArtistName.trim() || creator.artistName || creator.name;
    const finalPhotos =
      editMakeupPhotos.length > 0 ? editMakeupPhotos : [editingItem.mediaUrl];
    const trimmedDesc = editDescription.trim().slice(0, 600);
    const combinedMonthYear = `${editEventMonth} ${editEventYear}`;
    const finalTitle =
      editTitle.trim() || `${editMakeupTo} Look — ${editEventType} (${combinedMonthYear})`;

    updateCreation(editingItem.id, {
      title: finalTitle,
      isMakeupShowcase: true,
      makeupArtistName: finalArtistName,
      makeupEventType: editEventType,
      makeupEventMonth: editEventMonth,
      makeupEventYear: editEventYear,
      makeupEventMonthYear: combinedMonthYear,
      makeupTo: editMakeupTo,
      mediaUrl: finalPhotos[0],
      makeupPhotos: finalPhotos,
      makeupDescription: trimmedDesc,
      description: trimmedDesc,
      year: parseInt(editEventYear, 10) || editingItem.year,
      style: `${editEventType} · ${editMakeupTo}`,
    });

    showToast('Saved changes to Makup Artist Showcase.');
    setEditingItem(null);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    const targetId = itemToDelete.id;
    const targetTitle = itemToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (lightboxItem?.id === targetId) {
      closeLightbox();
    }
    if (editingItem?.id === targetId) {
      setEditingItem(null);
    }
    setItemToDelete(null);
    showToast(`Deleted "${targetTitle}" from Makup Showcase.`);
  };

  // Share helpers
  const handleCopyItemLink = (item: Creation) => {
    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/makeup/${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedItemId(item.id);
      showToast('Makup Showcase link copied to clipboard!');
      setTimeout(() => setCopiedItemId(null), 2500);
    }
  };

  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyFolioLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopiedFolio(true);
      showToast('Makup Artist portfolio link copied to clipboard!');
      setTimeout(() => setIsCopiedFolio(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Makup Artist Showcase`,
          text: `Explore Bridal, Model & Groom makeup looks by ${
            creator.artistName || creator.name
          } on Artistocean!`,
          url: portfolioShareUrl,
        });
      } catch {
        // user cancelled
      }
    } else {
      handleCopyFolioLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. MAKUP ARTIST HERO SHOWCASE BANNER                                      */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800 group">
            <img
              src={
                allMakeupShowcases[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Makup Artist'] ||
                'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Makup Artist Showcase Cover"
              className="h-full w-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <span className="text-[11px] font-mono font-medium text-pink-200/95 flex items-center gap-1.5 backdrop-blur-xs px-2 py-0.5 rounded-md bg-black/45">
                <Sparkles className="h-3 w-3 text-pink-400" />
                Featured Makup Artistry
              </span>
            </div>
          </div>

          {/* Folio Information & Metadata */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Makup Artist Showcase
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: persona?.badgeBg || 'rgba(236, 72, 153, 0.15)',
                  color: persona?.badgeText || '#f472b6',
                  borderColor: persona?.badgeBorder || 'rgba(236, 72, 153, 0.3)',
                }}
              >
                {isStudent
                  ? 'Cosmetology & Makup Scholar'
                  : isExplorer
                  ? 'Curated Beauty & Bridal Anthology'
                  : 'Master Makup Artist Portfolio'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px] font-semibold">
                <Sparkles className="h-3 w-3 text-pink-400" />
                <span>Public Event · Wedding Event · Model · Bride · Groom</span>
              </span>
            </div>

            {/* Showcase Title */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Bridal, Editorial & Stage Makup Lookbook'
                  : isExplorer
                  ? 'Curated Makup Artistry & Bridal Styling Portfolio'
                  : 'Master Makup Artist Lookbook & Event Showcase'}
              </h1>
            </div>

            {/* Creator Byline, Location & Stats */}
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-200">
                Artist Name: {creator.artistName || creator.name}
              </span>
              <span>•</span>
              <span className="text-slate-300">{creatorLocation}</span>
              <span>•</span>
              <span className="text-pink-300/95 font-bold">
                {totalStats.totalShowcases} Makup Showcases
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalUploads} Lookbook Uploads
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalLikes} Appreciations
              </span>
            </div>

            {/* Pre-seeded Circles Attribution Bar */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Globe2 className="h-3.5 w-3.5 text-pink-400" />
                Pre-seeded to Regional Circles:
              </span>
              {primaryCircles.map((circle, idx) => (
                <span
                  key={circle.id || idx}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/80 text-[11px] font-mono"
                >
                  {circle.name}
                </span>
              ))}
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-center md:justify-start gap-3 flex-wrap">
              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setPostArtistName(creator.artistName || creator.name);
                    setIsPostModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display bg-gradient-to-r from-pink-600 to-rose-600 text-white border border-pink-500/40 hover:from-pink-500 hover:to-rose-500"
                >
                  <Plus className="h-4 w-4" />
                  Add Makup Showcase
                </button>
              )}

              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
              >
                {isCopiedFolio ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
                {isCopiedFolio ? 'Link Copied!' : 'Share Makup Folio'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. FILTER CHIPS (EVENT TYPE & MAKUP TO) + SEARCH BAR                      */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(
              [
                'All',
                'Public Event',
                'Wedding Event',
                'Model',
                'Bride',
                'Groom',
              ] as MakeupFilterOption[]
            ).map((filterKey) => {
              const count =
                filterKey === 'All'
                  ? allMakeupShowcases.length
                  : allMakeupShowcases.filter((item) => {
                      const evType = item.makeupEventType || 'Wedding Event';
                      const targetTo = item.makeupTo || 'Bride';
                      if (filterKey === 'Public Event' || filterKey === 'Wedding Event') {
                        return evType === filterKey;
                      }
                      return targetTo === filterKey;
                    }).length;

              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setSelectedFilter(filterKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedFilter === filterKey
                      ? 'bg-pink-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {filterKey === 'Model' || filterKey === 'Bride' || filterKey === 'Groom'
                    ? `Makup To: ${filterKey} (${count})`
                    : `${filterKey} (${count})`}
                </button>
              );
            })}
          </div>

          {/* Search bar & layout toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artist, bride, model, groom, month..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500 bg-slate-50/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('cards')}
                title="Lookbook Card View"
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  layoutMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Grid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('table')}
                title="Table Catalog View"
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  layoutMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs font-bold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAKUP ARTIST SHOWCASE CARDS / CATALOG                                  */}
      {/* ========================================================================= */}
      {filteredShowcases.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-pink-50 text-pink-600 flex items-center justify-center border border-pink-100">
            <Sparkles className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">No Makup Showcase entries found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? `No makeup showcase entries matching "${searchQuery}".`
                : 'No makeup showcase entries published yet for this filter.'}
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              Add First Makup Showcase
            </button>
          )}
        </div>
      ) : layoutMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredShowcases.map((item) => {
            const isLiked = likedCreationIds.includes(item.id);
            const photos =
              item.makeupPhotos && item.makeupPhotos.length > 0
                ? item.makeupPhotos
                : [item.mediaUrl];
            const artistNameDisplay =
              item.makeupArtistName || creator.artistName || creator.name;
            const eventTypeDisplay = item.makeupEventType || 'Wedding Event';
            const eventMonthYearDisplay =
              item.makeupEventMonthYear ||
              (item.makeupEventMonth && item.makeupEventYear
                ? `${item.makeupEventMonth} ${item.makeupEventYear}`
                : `November ${item.year || 2024}`);
            const makeupToDisplay = item.makeupTo || 'Bride';
            const makeupDescDisplay = (
              item.makeupDescription ||
              item.description ||
              ''
            ).slice(0, 600);

            return (
              <div
                key={item.id}
                className="group relative bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Primary Look Image Banner */}
                  <div
                    className="relative h-64 w-full overflow-hidden bg-slate-950 cursor-pointer"
                    onClick={() => openLightbox(item, 0)}
                  >
                    <img
                      src={
                        item.mediaUrl ||
                        photos[0] ||
                        DISCIPLINE_COVERS['Makup Artist']
                      }
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                    {/* Top Overlay Badges: Event Type & Upload Count */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md text-white shadow-xs flex items-center gap-1.5 ${
                          eventTypeDisplay === 'Wedding Event'
                            ? 'bg-pink-600/90'
                            : 'bg-purple-600/90'
                        }`}
                      >
                        <Sparkles className="h-3 w-3 text-pink-200" />
                        {eventTypeDisplay}
                      </span>

                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-1">
                        <Images className="h-3.5 w-3.5 text-pink-300" />
                        {photos.length} Upload{photos.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Bottom Overlay: Event Month & Year + Makup To */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-medium">
                      <span className="bg-black/65 backdrop-blur-xs px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-mono text-[11px] text-pink-200 border border-white/10">
                        <Calendar className="h-3 w-3 text-pink-400" />
                        Event: {eventMonthYearDisplay}
                      </span>

                      <span className="bg-pink-500/90 backdrop-blur-xs px-2.5 py-1 rounded-lg font-bold text-[11px] text-white shadow-xs">
                        Makup To: {makeupToDisplay}
                      </span>
                    </div>
                  </div>

                  {/* Multi-Image Uploads Strip */}
                  {photos.length > 1 && (
                    <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <Images className="h-3 w-3 text-pink-500" /> Uploads ({photos.length}):
                      </span>
                      {photos.map((photoUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => openLightbox(item, idx)}
                          className="relative h-12 w-16 rounded-lg overflow-hidden border border-slate-200 hover:border-pink-500 transition-all shrink-0 cursor-pointer shadow-2xs group/thumb"
                        >
                          <img
                            src={photoUrl}
                            alt={`Upload ${idx + 1}`}
                            className="h-full w-full object-cover group-hover/thumb:scale-110 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/15 group-hover/thumb:bg-transparent" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Structured Spec Grid (Artist Name, Event type, Event Month & Year, Makup To, Makup Description) */}
                  <div className="p-5 space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-pink-50/50 border border-pink-100/90 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Artist Name
                        </span>
                        <span className="font-bold text-slate-900 flex items-center gap-1 truncate">
                          <User className="h-3 w-3 text-pink-600 shrink-0" />
                          <span className="truncate">{artistNameDisplay}</span>
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Event Type
                        </span>
                        <span className="font-bold text-pink-700 block truncate">
                          {eventTypeDisplay}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Event (Month & Year)
                        </span>
                        <span className="font-semibold text-slate-800 font-mono block">
                          {eventMonthYearDisplay}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Makup To
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-rose-700">
                          <Crown className="h-3 w-3 text-rose-500 shrink-0" />
                          {makeupToDisplay}
                        </span>
                      </div>
                    </div>

                    {/* Look Title */}
                    <h3
                      className="text-base font-bold text-slate-900 group-hover:text-pink-700 transition-colors line-clamp-1 cursor-pointer"
                      onClick={() => openLightbox(item, 0)}
                    >
                      {item.title}
                    </h3>

                    {/* Makup Description (600 letters max) */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                        <span>Makup Description</span>
                        <span>{makeupDescDisplay.length}/600 letters</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-serif bg-slate-50/80 p-3 rounded-xl border border-slate-100 whitespace-pre-line">
                        {makeupDescDisplay}
                      </p>
                    </div>

                    {/* Pre-seeded Circle Tag */}
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <Globe2 className="h-3 w-3 text-pink-600 shrink-0" />
                      <span className="truncate font-mono">
                        Showcased in: {item.circleName || primaryCircles[0]?.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => openLightbox(item, 0)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View Images ({photos.length})
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyItemLink(item)}
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                      title="Copy Showcase Link"
                    >
                      {copiedItemId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLikeCreation(item.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        isLiked
                          ? 'bg-rose-50 text-rose-600 border border-rose-200'
                          : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                      title={isLiked ? 'Unlike' : 'Like'}
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isLiked ? 'fill-rose-500 text-rose-500' : ''
                        }`}
                      />
                      <span>{(item.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                    </button>

                    {isOwnProfile && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                          title="Edit Makup Showcase"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(item)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                          title="Delete Makup Showcase"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE CATALOG VIEW */
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Artist Name</th>
                  <th className="py-3 px-3">Event Type</th>
                  <th className="py-3 px-3">Event (Month & Year)</th>
                  <th className="py-3 px-3">Makup To</th>
                  <th className="py-3 px-3">Images</th>
                  <th className="py-3 px-3">Makup Description</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredShowcases.map((item) => {
                  const photos =
                    item.makeupPhotos && item.makeupPhotos.length > 0
                      ? item.makeupPhotos
                      : [item.mediaUrl];
                  const eventMonthYearDisplay =
                    item.makeupEventMonthYear ||
                    (item.makeupEventMonth && item.makeupEventYear
                      ? `${item.makeupEventMonth} ${item.makeupEventYear}`
                      : `November ${item.year || 2024}`);
                  return (
                    <tr key={item.id} className="hover:bg-pink-50/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {item.makeupArtistName || creator.artistName || creator.name}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-100/80 text-pink-900 border border-pink-200">
                          {item.makeupEventType || 'Wedding Event'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700">
                        {eventMonthYearDisplay}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          {item.makeupTo || 'Bride'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => openLightbox(item, 0)}
                          className="text-pink-700 font-mono font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Images className="h-3 w-3" />
                          {photos.length} upload{photos.length > 1 ? 's' : ''}
                        </button>
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <p className="text-slate-600 line-clamp-2 font-serif">
                          {item.makeupDescription || item.description}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openLightbox(item, 0)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white cursor-pointer shadow-xs"
                          >
                            View
                          </button>
                          {isOwnProfile && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(item)}
                                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                                title="Edit"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setItemToDelete(item)}
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. FULL-SCREEN LIGHTBOX FOR UPLOADED IMAGES                               */}
      {/* ========================================================================= */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-950 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-800 text-white">
            {/* Top Bar */}
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-600 text-white">
                  {lightboxItem.makeupEventType || 'Wedding Event'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  Makup To: {lightboxItem.makeupTo || 'Bride'}
                </span>
                <span className="text-xs text-slate-300 font-bold truncate max-w-xs sm:max-w-md">
                  Artist: {lightboxItem.makeupArtistName || creator.artistName || creator.name}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  • {lightboxItem.makeupEventMonthYear || 'November 2024'}
                </span>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Main Image Viewer */}
            {(() => {
              const photos =
                lightboxItem.makeupPhotos && lightboxItem.makeupPhotos.length > 0
                  ? lightboxItem.makeupPhotos
                  : [lightboxItem.mediaUrl];
              const currentPhoto = photos[lightboxPhotoIndex] || photos[0];

              return (
                <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[450px] overflow-hidden group/stage">
                  <img
                    src={currentPhoto}
                    alt={`Makup look upload ${lightboxPhotoIndex + 1}`}
                    className="max-h-[60vh] max-w-full object-contain select-none transition-all duration-300"
                  />

                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevLightboxPhoto}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={nextLightboxPhoto}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-mono bg-black/70 backdrop-blur-xs text-white border border-white/20">
                    Image {lightboxPhotoIndex + 1} of {photos.length}
                  </div>
                </div>
              );
            })()}

            {/* Thumbnail Strip */}
            {(() => {
              const photos =
                lightboxItem.makeupPhotos && lightboxItem.makeupPhotos.length > 0
                  ? lightboxItem.makeupPhotos
                  : [lightboxItem.mediaUrl];
              if (photos.length <= 1) return null;

              return (
                <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none justify-center">
                  {photos.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxPhotoIndex(idx)}
                      className={`relative h-12 w-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                        idx === lightboxPhotoIndex
                          ? 'border-pink-500 ring-2 ring-pink-500/40'
                          : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              );
            })()}

            {/* Bottom Description & Actions */}
            <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <p className="text-slate-300 font-serif max-w-2xl leading-relaxed">
                {lightboxItem.makeupDescription || lightboxItem.description}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleLikeCreation(lightboxItem.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 cursor-pointer"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      likedCreationIds.includes(lightboxItem.id)
                        ? 'fill-rose-500 text-rose-500'
                        : ''
                    }`}
                  />
                  <span>
                    {(lightboxItem.likesCount || 0) +
                      (likedCreationIds.includes(lightboxItem.id) ? 1 : 0)}{' '}
                    Likes
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white cursor-pointer"
                >
                  Close Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ADD MAKUP SHOWCASE MODAL (EXACT USER SPEC FIELDS)                      */}
      {/*    - Artist Name                                                          */}
      {/*    - Event type: Public Event or Wedding Event                            */}
      {/*    - Event: Month and Year                                                */}
      {/*    - Makup To: Model or Bride or Groom                                    */}
      {/*    - Images: one or more uploads                                          */}
      {/*    - Makup Description: 600 letters                                       */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-pink-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-pink-900/40">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-400 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    Add Makup Artist Showcase
                  </h3>
                  <p className="text-xs text-pink-200/80">
                    Artist Name · Event Type · Month & Year · Makup To · Images · 600-Letter Description
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPostModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handlePublishMakeupShowcase}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {/* 1. Artist Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-pink-600" />
                  Artist Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={postArtistName}
                  onChange={(e) => setPostArtistName(e.target.value)}
                  placeholder="Enter Makup Artist Name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* 2. Event type: Public Event or Wedding Event */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-pink-600" />
                  Event type <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Public Event', 'Wedding Event'] as const).map((evOption) => (
                    <button
                      key={evOption}
                      type="button"
                      onClick={() => setPostEventType(evOption)}
                      className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        postEventType === evOption
                          ? 'bg-pink-600 text-white border-pink-600 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          postEventType === evOption ? 'text-white' : 'text-slate-300'
                        }`}
                      />
                      {evOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Event: Month and Year */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-pink-600" />
                  Event (Month and Year) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                      Month
                    </span>
                    <select
                      value={postEventMonth}
                      onChange={(e) => setPostEventMonth(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500 bg-white"
                    >
                      {MONTHS_LIST.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                      Year
                    </span>
                    <select
                      value={postEventYear}
                      onChange={(e) => setPostEventYear(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500 bg-white font-mono"
                    >
                      {YEARS_LIST.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 4. Makup To: Model or Bride or Groom */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-pink-600" />
                  Makup To <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Model', 'Bride', 'Groom'] as const).map((targetOption) => (
                    <button
                      key={targetOption}
                      type="button"
                      onClick={() => setPostMakeupTo(targetOption)}
                      className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                        postMakeupTo === targetOption
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          postMakeupTo === targetOption ? 'text-white' : 'text-slate-300'
                        }`}
                      />
                      {targetOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Images: one or more uploads */}
              <div className="space-y-3 p-4 rounded-2xl bg-pink-50/50 border border-pink-200/80">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Images className="h-3.5 w-3.5 text-pink-600" />
                    Images (One or more uploads) <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-pink-700 font-semibold">
                    {postMakeupPhotos.length} image{postMakeupPhotos.length === 1 ? '' : 's'} uploaded
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={multiImagesFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleImagesUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => multiImagesFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-pink-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-pink-600" />
                    Upload One or More Images
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <input
                      type="url"
                      value={additionalImageUrlInput}
                      onChange={(e) => setAdditionalImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {postMakeupPhotos.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 pt-2">
                    {postMakeupPhotos.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group/slot h-16 rounded-xl overflow-hidden border border-pink-300 bg-white shadow-2xs"
                      >
                        <img
                          src={imgUrl}
                          alt={`Upload ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveUploadedImage(idx)}
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity cursor-pointer"
                          title="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] font-mono bg-black/65 text-white">
                          {idx === 0 ? 'Cover' : `#${idx + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 6. Makup Description: 600 letters */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-pink-600" />
                    Makup Description (Max 600 letters) <span className="text-rose-500">*</span>
                  </label>
                  <span
                    className={`text-[11px] font-mono font-bold ${
                      postDescription.length >= 580
                        ? 'text-rose-600'
                        : postDescription.length >= 450
                        ? 'text-amber-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {postDescription.length} / 600 letters
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  maxLength={600}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value.slice(0, 600))}
                  placeholder="Describe the makeup technique, skin prep, eye & lip styling, products used, and lighting finish (up to 600 letters)..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500 font-serif"
                />
              </div>

              {/* Optional Look Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Showcase Title (Optional — auto-generated if left blank)
                </label>
                <input
                  type="text"
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder={`e.g. Royal ${postMakeupTo} Look — ${postEventType} (${postEventMonth} ${postEventYear})`}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Pre-seeded Regional Circles Notice */}
              <div className="p-3.5 rounded-2xl bg-pink-50/70 border border-pink-200/80 text-xs text-pink-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-pink-900">
                  <Globe2 className="h-4 w-4 text-pink-600" />
                  Automatic Pre-seeded Circles Distribution
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-pink-950 text-[10px] font-mono border border-pink-200 shadow-xs"
                    >
                      {circle.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsPostModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-pink-600 hover:bg-pink-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Publish Makup Showcase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. EDIT MAKUP SHOWCASE MODAL                                              */}
      {/* ========================================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-pink-400" />
                <h3 className="text-sm font-bold">Edit Makup Artist Showcase</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Artist Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Artist Name</label>
                <input
                  type="text"
                  required
                  value={editArtistName}
                  onChange={(e) => setEditArtistName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-pink-500"
                />
              </div>

              {/* Event type */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Event type</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Public Event', 'Wedding Event'] as const).map((evOption) => (
                    <button
                      key={evOption}
                      type="button"
                      onClick={() => setEditEventType(evOption)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        editEventType === evOption
                          ? 'bg-pink-600 text-white border-pink-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {evOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Event: Month and Year */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Event Month</label>
                  <select
                    value={editEventMonth}
                    onChange={(e) => setEditEventMonth(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    {MONTHS_LIST.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Event Year</label>
                  <select
                    value={editEventYear}
                    onChange={(e) => setEditEventYear(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-mono"
                  >
                    {YEARS_LIST.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Makup To */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Makup To</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Model', 'Bride', 'Groom'] as const).map((targetOption) => (
                    <button
                      key={targetOption}
                      type="button"
                      onClick={() => setEditMakeupTo(targetOption)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        editMakeupTo === targetOption
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {targetOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Images: one or more uploads */}
              <div className="space-y-2 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Images ({editMakeupPhotos.length} uploads)
                  </label>
                  <input
                    ref={editMultiImagesFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleEditImagesUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => editMultiImagesFileInputRef.current?.click()}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-pink-600 text-white hover:bg-pink-700 cursor-pointer flex items-center gap-1"
                  >
                    <Upload className="h-3 w-3" /> Upload More
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={editImageUrlInput}
                    onChange={(e) => setEditImageUrlInput(e.target.value)}
                    placeholder="Add image URL..."
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddEditImageUrl}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-white"
                  >
                    Add
                  </button>
                </div>

                {editMakeupPhotos.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {editMakeupPhotos.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative group/editimg h-14 rounded-lg overflow-hidden border border-slate-300"
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveEditImage(idx)}
                          className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-rose-600 text-white flex items-center justify-center"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Makup Description: 600 letters */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Makup Description (Max 600 letters)
                  </label>
                  <span className="text-[11px] font-mono text-slate-500">
                    {editDescription.length} / 600 letters
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  maxLength={600}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value.slice(0, 600))}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 font-serif"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-pink-600 hover:bg-pink-700 text-white cursor-pointer shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DELETE CONFIRMATION DIALOG                                             */}
      {/* ========================================================================= */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <Trash2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">Delete Makup Showcase</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">"{itemToDelete.title}"</span>?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs"
              >
                Delete Showcase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
