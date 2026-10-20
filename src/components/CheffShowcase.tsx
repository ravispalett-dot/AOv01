import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Utensils,
  Calendar,
  Share2,
  Images,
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
  Building2,
  Sparkles,
  FileText,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type CheffFilterOption = 'All' | 'Restaurant' | 'Event';

interface CheffShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
}

// Preset museum-grade Cheff showcase items with Restaurant & Event types, Special Recipes Name, Recipes Images, and Event Images
const PRESET_CHEFF_SHOWCASES: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    cheffName: string;
    cheffShowcaseType: 'Restaurant' | 'Event';
    restaurantName?: string;
    hasCheffEvent: boolean;
    cheffEventName?: string;
    specialRecipesName: string;
    mediaUrl: string;
    recipesImages: string[];
    cheffEventImages: string[];
    description: string;
    circleName: string;
    likesCount: number;
    year: number;
  }
> = [
  {
    id: 'demo-cheff-1',
    title: 'Smoked Malabar Black Pepper Crab & Fermented Hopper Mille-Feuille',
    cheffName: 'Chef Vikramaditya Nair',
    cheffShowcaseType: 'Event',
    restaurantName: 'Dakshin Coastal Table',
    hasCheffEvent: true,
    cheffEventName: 'Monsoon Spice Route Chef’s Table & Tasting Banquet 2024',
    specialRecipesName: 'Smoked Malabar Black Pepper Crab & Fermented Hopper Mille-Feuille',
    mediaUrl:
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    recipesImages: [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80',
    ],
    cheffEventImages: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80',
    ],
    description:
      'A 7-course coastal gastronomy tasting menu celebrating heirloom Wayanad Tellicherry peppercorns, cold-pressed virgin coconut oil emulsion, and wood-smoked mud crab served over crisp laced palappam.',
    circleName: 'India → Cheff & Culinary Arts Circle',
    likesCount: 342,
    year: 2024,
  },
  {
    id: 'demo-cheff-2',
    title: '24-Hour Slow-Braised Kashmiri Rogan Josh & Saffron Sheermal',
    cheffName: 'Chef Vikramaditya Nair',
    cheffShowcaseType: 'Restaurant',
    restaurantName: 'Zaffran Heritage Kitchen & Conservatory',
    hasCheffEvent: false,
    cheffEventName: '',
    specialRecipesName: '24-Hour Slow-Braised Kashmiri Rogan Josh & Saffron Sheermal',
    mediaUrl:
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    recipesImages: [
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    ],
    cheffEventImages: [],
    description:
      'Signature restaurant tasting plate infused with Pampore mongra saffron, ratan jot alkanet root infusion, and charred heirloom shallots, paired with warm flaky saffron-milk sheermal flatbread.',
    circleName: 'Karnataka → Gastronomy & Cheff Guild',
    likesCount: 276,
    year: 2024,
  },
  {
    id: 'demo-cheff-3',
    title: 'Wild Forest Mahua Flower Tart & Smoked Jaggery Gelato',
    cheffName: 'Chef Vikramaditya Nair',
    cheffShowcaseType: 'Event',
    restaurantName: 'Indigenous Flavors Collective',
    hasCheffEvent: true,
    cheffEventName: 'Artisanal Patisserie & Indigenous Foraged Harvest Festival 2025',
    specialRecipesName: 'Wild Forest Mahua Flower Tart & Smoked Jaggery Gelato',
    mediaUrl:
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=80',
    recipesImages: [
      'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=1200&q=80',
    ],
    cheffEventImages: [
      'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    ],
    description:
      'Contemporary Indian patisserie creation spotlighting sun-dried central Indian mahua blossoms caramelized in palm jaggery, nestled in a toasted ragi-almond sable crust.',
    circleName: 'Bangalore → Culinary & Patisserie Collective',
    likesCount: 219,
    year: 2025,
  },
];

export const CheffShowcase: React.FC<CheffShowcaseProps> = ({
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

  // Filter creator's Cheff creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Cheff' ||
          cr.isCheffShowcase ||
          cr.cheffShowcaseType ||
          cr.specialRecipesName ||
          (cr.style &&
            (cr.style.toLowerCase().includes('cheff') ||
              cr.style.toLowerCase().includes('chef') ||
              cr.style.toLowerCase().includes('culinary') ||
              cr.style.toLowerCase().includes('gastronomy') ||
              cr.style.toLowerCase().includes('recipe') ||
              cr.style.toLowerCase().includes('restaurant'))))
    );
  }, [creations, creator.id]);

  // Track deleted items locally for immediate feedback
  const [removedItemIds, setRemovedItemIds] = useState<string[]>([]);

  // Primary regional circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    if (explorerCircles && explorerCircles.length > 0) {
      return explorerCircles.slice(0, 3);
    }
    const stateName = creator.state || 'Karnataka';
    const locName = creatorLocation;
    return [
      { id: 'c-ind-cheff', name: 'India → Cheff & Culinary Arts Circle' },
      { id: 'c-reg-cheff', name: `${stateName} → Gastronomy & Cheff Guild` },
      { id: 'c-city-cheff', name: `${locName} → Culinary & Patisserie Collective` },
    ];
  }, [explorerCircles, creator.state, creatorLocation]);

  // Combine live creations with preset demo items if empty
  const allCheffShowcases = useMemo(() => {
    const liveList = creatorCreations.filter((c) => !removedItemIds.includes(c.id));
    if (liveList.length > 0) {
      return liveList;
    }
    return PRESET_CHEFF_SHOWCASES.filter((p) => !removedItemIds.includes(p.id)).map((preset) => ({
      ...preset,
      cheffName: creator.artistName || creator.name || preset.cheffName,
    })) as unknown as Creation[];
  }, [creatorCreations, removedItemIds, creator.artistName, creator.name]);

  // Filter & Search state
  const [selectedFilter, setSelectedFilter] = useState<CheffFilterOption>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Filtered showcases
  const filteredShowcases = useMemo(() => {
    return allCheffShowcases.filter((item) => {
      const sType = item.cheffShowcaseType || 'Restaurant';
      if (selectedFilter !== 'All' && sType !== selectedFilter) {
        return false;
      }

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchCheff = (item.cheffName || creator.artistName || creator.name || '')
          .toLowerCase()
          .includes(q);
        const matchType = sType.toLowerCase().includes(q);
        const matchEvent = (item.cheffEventName || '').toLowerCase().includes(q);
        const matchRestaurant = (item.restaurantName || '').toLowerCase().includes(q);
        const matchRecipe = (item.specialRecipesName || item.title || '')
          .toLowerCase()
          .includes(q);
        const matchDesc = (item.description || '').toLowerCase().includes(q);
        return (
          matchCheff ||
          matchType ||
          matchEvent ||
          matchRestaurant ||
          matchRecipe ||
          matchDesc
        );
      }

      return true;
    });
  }, [allCheffShowcases, selectedFilter, searchQuery, creator.artistName, creator.name]);

  // Total stats
  const totalStats = useMemo(() => {
    const totalShowcases = allCheffShowcases.length;
    const totalRecipePhotos = allCheffShowcases.reduce(
      (acc, item) => acc + (item.recipesImages?.length || 1),
      0
    );
    const totalEventPhotos = allCheffShowcases.reduce(
      (acc, item) => acc + (item.cheffEventImages?.length || 0),
      0
    );
    const totalLikes = allCheffShowcases.reduce((acc, item) => acc + (item.likesCount || 0), 0);
    return { totalShowcases, totalRecipePhotos, totalEventPhotos, totalLikes };
  }, [allCheffShowcases]);

  // =========================================================================
  // POST NEW CHEFF SHOWCASE MODAL STATE
  // =========================================================================
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postCheffName, setPostCheffName] = useState(creator.artistName || creator.name);
  const [postSelectType, setPostSelectType] = useState<'Restaurant' | 'Event'>('Restaurant');
  const [postRestaurantName, setPostRestaurantName] = useState('');
  const [postHasEventIfAny, setPostHasEventIfAny] = useState(false);
  const [postEventName, setPostEventName] = useState('');
  const [postSpecialRecipesName, setPostSpecialRecipesName] = useState('');
  const [postRecipesImages, setPostRecipesImages] = useState<string[]>([]);
  const [postEventImages, setPostEventImages] = useState<string[]>([]);
  const [postDescription, setPostDescription] = useState('');
  const [recipeImageUrlInput, setRecipeImageUrlInput] = useState('');
  const [eventImageUrlInput, setEventImageUrlInput] = useState('');

  const recipesFileInputRef = useRef<HTMLInputElement>(null);
  const eventImagesFileInputRef = useRef<HTMLInputElement>(null);
  const editRecipesFileInputRef = useRef<HTMLInputElement>(null);
  const editEventImagesFileInputRef = useRef<HTMLInputElement>(null);

  // =========================================================================
  // EDIT CHEFF SHOWCASE MODAL STATE
  // =========================================================================
  const [editingItem, setEditingItem] = useState<Creation | null>(null);
  const [editCheffName, setEditCheffName] = useState('');
  const [editSelectType, setEditSelectType] = useState<'Restaurant' | 'Event'>('Restaurant');
  const [editRestaurantName, setEditRestaurantName] = useState('');
  const [editHasEventIfAny, setEditHasEventIfAny] = useState(false);
  const [editEventName, setEditEventName] = useState('');
  const [editSpecialRecipesName, setEditSpecialRecipesName] = useState('');
  const [editRecipesImages, setEditRecipesImages] = useState<string[]>([]);
  const [editEventImages, setEditEventImages] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState('');
  const [editRecipeUrlInput, setEditRecipeUrlInput] = useState('');
  const [editEventUrlInput, setEditEventUrlInput] = useState('');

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

  // Helper to get combined labeled photos for lightbox
  const getCombinedPhotosForItem = (
    item: Creation
  ): Array<{ url: string; kind: 'Recipe Image' | 'Event Image' }> => {
    const rImgs =
      item.recipesImages && item.recipesImages.length > 0
        ? item.recipesImages
        : [item.mediaUrl].filter(Boolean);
    const eImgs = item.cheffEventImages && item.cheffEventImages.length > 0 ? item.cheffEventImages : [];
    return [
      ...rImgs.map((url) => ({ url, kind: 'Recipe Image' as const })),
      ...eImgs.map((url) => ({ url, kind: 'Event Image' as const })),
    ];
  };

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
    const all = getCombinedPhotosForItem(lightboxItem);
    setLightboxPhotoIndex((prev) => (prev + 1) % all.length);
  };

  const prevLightboxPhoto = () => {
    if (!lightboxItem) return;
    const all = getCombinedPhotosForItem(lightboxItem);
    setLightboxPhotoIndex((prev) => (prev - 1 + all.length) % all.length);
  };

  // Multi-image upload helper
  const processMultipleFiles = async (files: FileList | null): Promise<string[]> => {
    if (!files || files.length === 0) return [];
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
        if (compressedDataUrl) uploadedUrls.push(compressedDataUrl);
      } catch {
        showToast(`Could not process "${file.name}".`);
      }
    }
    return uploadedUrls;
  };

  // Post Modal: Upload Recipes Images
  const handleUploadRecipesImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const urls = await processMultipleFiles(e.target.files);
    if (urls.length > 0) {
      setPostRecipesImages((prev) => [...prev, ...urls]);
      showToast(`Uploaded ${urls.length} Special Recipe image${urls.length > 1 ? 's' : ''}!`);
    }
    if (recipesFileInputRef.current) recipesFileInputRef.current.value = '';
  };

  // Post Modal: Upload Event Images
  const handleUploadEventImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const urls = await processMultipleFiles(e.target.files);
    if (urls.length > 0) {
      setPostEventImages((prev) => [...prev, ...urls]);
      showToast(`Uploaded ${urls.length} Event image${urls.length > 1 ? 's' : ''}!`);
    }
    if (eventImagesFileInputRef.current) eventImagesFileInputRef.current.value = '';
  };

  // Edit Modal: Upload Recipes Images
  const handleEditUploadRecipesImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const urls = await processMultipleFiles(e.target.files);
    if (urls.length > 0) {
      setEditRecipesImages((prev) => [...prev, ...urls]);
      showToast(`Added ${urls.length} Recipe image${urls.length > 1 ? 's' : ''}!`);
    }
    if (editRecipesFileInputRef.current) editRecipesFileInputRef.current.value = '';
  };

  // Edit Modal: Upload Event Images
  const handleEditUploadEventImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const urls = await processMultipleFiles(e.target.files);
    if (urls.length > 0) {
      setEditEventImages((prev) => [...prev, ...urls]);
      showToast(`Added ${urls.length} Event image${urls.length > 1 ? 's' : ''}!`);
    }
    if (editEventImagesFileInputRef.current) editEventImagesFileInputRef.current.value = '';
  };

  // Publish New Cheff Showcase Entry
  const handlePublishCheffShowcase = (e: React.FormEvent) => {
    e.preventDefault();

    const finalCheffName = postCheffName.trim() || creator.artistName || creator.name;
    if (!finalCheffName) {
      showToast('Please enter the Cheff Name.');
      return;
    }

    if (!postSpecialRecipesName.trim()) {
      showToast('Please enter the Special Recipes Name.');
      return;
    }

    const isEventActive = postSelectType === 'Event' || postHasEventIfAny;
    if (postSelectType === 'Event' && !postEventName.trim()) {
      showToast('Please enter the Event Name.');
      return;
    }

    if (postRecipesImages.length === 0) {
      showToast('Please upload at least one Recipe Image.');
      return;
    }

    if (postSelectType === 'Event' && postEventImages.length === 0) {
      showToast('Please upload at least one Image of the Event.');
      return;
    }

    const primaryImage = postRecipesImages[0] || postEventImages[0] || DISCIPLINE_COVERS['Cheff'];
    const primaryCircle = primaryCircles[0];
    const finalEventName = isEventActive ? postEventName.trim() : '';

    const savedCreation = addCreation({
      creatorId: creator.id,
      title: postSpecialRecipesName.trim(),
      isCheffShowcase: true,
      cheffName: finalCheffName,
      cheffShowcaseType: postSelectType,
      restaurantName: postRestaurantName.trim() || undefined,
      hasCheffEvent: isEventActive && Boolean(finalEventName || postEventImages.length > 0),
      cheffEventName: finalEventName || undefined,
      specialRecipesName: postSpecialRecipesName.trim(),
      mediaUrl: primaryImage,
      recipesImages: postRecipesImages,
      cheffEventImages: isEventActive ? postEventImages : [],
      description:
        postDescription.trim() ||
        `Special Recipe "${postSpecialRecipesName.trim()}" by ${finalCheffName} (${postSelectType}${
          finalEventName ? ` · Event: ${finalEventName}` : ''
        }).`,
      year: new Date().getFullYear(),
      mediaType: 'image',
      category: 'Cheff',
      style: `${postSelectType}${finalEventName ? ` · ${finalEventName}` : ''}`,
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // USER REQ: "Post should go in circles."
    const targetCircles =
      primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `👨‍🍳 New Cheff Showcase by ${finalCheffName}: Special Recipe "${postSpecialRecipesName.trim()}" (${postSelectType}${
          finalEventName ? ` — Event: ${finalEventName}` : ''
        }${
          postRestaurantName.trim() ? ` @ ${postRestaurantName.trim()}` : ''
        }) with ${postRecipesImages.length} recipe image${
          postRecipesImages.length > 1 ? 's' : ''
        }${
          isEventActive && postEventImages.length > 0
            ? ` & ${postEventImages.length} event image${postEventImages.length > 1 ? 's' : ''}`
            : ''
        }. Showcased in ${circle.name}!`,
        primaryImage,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Cheff',
        'creation'
      );
    });

    showToast(
      `👨‍🍳 "${postSpecialRecipesName.trim()}" published and broadcast across your pre-seeded Circles!`
    );
    setIsPostModalOpen(false);

    // Reset form
    setPostCheffName(creator.artistName || creator.name);
    setPostSelectType('Restaurant');
    setPostRestaurantName('');
    setPostHasEventIfAny(false);
    setPostEventName('');
    setPostSpecialRecipesName('');
    setPostRecipesImages([]);
    setPostEventImages([]);
    setPostDescription('');
    setRecipeImageUrlInput('');
    setEventImageUrlInput('');
  };

  // Broadcast existing Cheff Showcase card to Circles
  const handlePostInCircles = (item: Creation) => {
    const cName = item.cheffName || creator.artistName || creator.name;
    const sType = item.cheffShowcaseType || 'Restaurant';
    const rName = item.specialRecipesName || item.title;
    const evName = item.cheffEventName;
    const rPhotos = item.recipesImages?.length ? item.recipesImages : [item.mediaUrl];
    const ePhotos = item.cheffEventImages || [];

    primaryCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `👨‍🍳 Cheff Showcase by ${cName}: Special Recipe "${rName}" (${sType}${
          evName ? ` · Event: ${evName}` : ''
        }) — ${rPhotos.length} Recipe Image${rPhotos.length > 1 ? 's' : ''}${
          ePhotos.length > 0 ? ` & ${ePhotos.length} Event Image${ePhotos.length > 1 ? 's' : ''}` : ''
        } shared in ${circle.name}!`,
        item.mediaUrl || rPhotos[0],
        item.id,
        circle.id,
        circle.name,
        'Cheff',
        'creation'
      );
    });

    showToast(`👨‍🍳 "${rName}" posted to your pre-seeded Culinary Circles!`);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item: Creation) => {
    setEditingItem(item);
    setEditCheffName(item.cheffName || creator.artistName || creator.name);
    setEditSelectType(item.cheffShowcaseType || 'Restaurant');
    setEditRestaurantName(item.restaurantName || '');
    setEditHasEventIfAny(
      Boolean(
        item.cheffShowcaseType === 'Event' ||
          item.hasCheffEvent ||
          item.cheffEventName ||
          (item.cheffEventImages && item.cheffEventImages.length > 0)
      )
    );
    setEditEventName(item.cheffEventName || '');
    setEditSpecialRecipesName(item.specialRecipesName || item.title || '');
    setEditRecipesImages(
      item.recipesImages && item.recipesImages.length > 0 ? item.recipesImages : [item.mediaUrl]
    );
    setEditEventImages(item.cheffEventImages || []);
    setEditDescription(item.description || '');
    setEditRecipeUrlInput('');
    setEditEventUrlInput('');
  };

  // Save Edit
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editSpecialRecipesName.trim()) return;

    const finalCheffName = editCheffName.trim() || creator.artistName || creator.name;
    const isEventActive = editSelectType === 'Event' || editHasEventIfAny;
    const finalRecipesPhotos =
      editRecipesImages.length > 0 ? editRecipesImages : [editingItem.mediaUrl];
    const finalEventPhotos = isEventActive ? editEventImages : [];

    updateCreation(editingItem.id, {
      title: editSpecialRecipesName.trim(),
      isCheffShowcase: true,
      cheffName: finalCheffName,
      cheffShowcaseType: editSelectType,
      restaurantName: editRestaurantName.trim() || undefined,
      hasCheffEvent: isEventActive,
      cheffEventName: isEventActive ? editEventName.trim() || undefined : undefined,
      specialRecipesName: editSpecialRecipesName.trim(),
      mediaUrl: finalRecipesPhotos[0],
      recipesImages: finalRecipesPhotos,
      cheffEventImages: finalEventPhotos,
      description: editDescription.trim(),
      style: `${editSelectType}${
        isEventActive && editEventName.trim() ? ` · ${editEventName.trim()}` : ''
      }`,
    });

    showToast(`Saved changes to "${editSpecialRecipesName.trim()}".`);
    setEditingItem(null);
  };

  // Confirm Delete
  const handleConfirmDelete = () => {
    if (!itemToDelete) return;
    const targetId = itemToDelete.id;
    const targetTitle = itemToDelete.specialRecipesName || itemToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (lightboxItem?.id === targetId) {
      closeLightbox();
    }
    if (editingItem?.id === targetId) {
      setEditingItem(null);
    }
    setItemToDelete(null);
    showToast(`Deleted "${targetTitle}" from Cheff Showcase.`);
  };

  // Share helpers
  const handleCopyItemLink = (item: Creation) => {
    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/cheff/${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedItemId(item.id);
      showToast('Cheff Showcase link copied to clipboard!');
      setTimeout(() => setCopiedItemId(null), 2500);
    }
  };

  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyFolioLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopiedFolio(true);
      showToast('Cheff portfolio link copied to clipboard!');
      setTimeout(() => setIsCopiedFolio(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Cheff Showcase`,
          text: `Explore Special Recipes, Restaurant & Culinary Event Showcases by ${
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
      {/* 1. CHEFF HERO SHOWCASE BANNER                                             */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800 group">
            <img
              src={
                allCheffShowcases[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Cheff'] ||
                'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Cheff Showcase Cover"
              className="h-full w-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <span className="text-[11px] font-mono font-medium text-emerald-200/95 flex items-center gap-1.5 backdrop-blur-xs px-2 py-0.5 rounded-md bg-black/45">
                <Utensils className="h-3 w-3 text-emerald-400" />
                Featured Culinary & Recipe Artistry
              </span>
            </div>
          </div>

          {/* Folio Information & Metadata */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Cheff Showcase
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
                style={{
                  backgroundColor: persona?.badgeBg || 'rgba(16, 185, 129, 0.15)',
                  color: persona?.badgeText || '#34d399',
                  borderColor: persona?.badgeBorder || 'rgba(16, 185, 129, 0.3)',
                }}
              >
                {isStudent
                  ? 'Culinary & Patisserie Scholar'
                  : isExplorer
                  ? 'Curated Gastronomy Anthology'
                  : 'Master Cheff & Gastronomy Showcase'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px] font-semibold">
                <Utensils className="h-3 w-3 text-emerald-400" />
                <span>Restaurant · Culinary Events · Special Recipes · Gallery</span>
              </span>
            </div>

            {/* Showcase Title */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Gastronomy, Special Recipes & Culinary Repertoire'
                  : isExplorer
                  ? 'Curated Culinary Creations & Tasting Events'
                  : 'Master Cheff Special Recipes, Restaurant & Event Showcase'}
              </h1>
            </div>

            {/* Creator Byline, Location & Stats */}
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-200">
                Cheff Name: {creator.artistName || creator.name}
              </span>
              <span>•</span>
              <span className="text-slate-300">{creatorLocation}</span>
              <span>•</span>
              <span className="text-emerald-300/95 font-bold">
                {totalStats.totalShowcases} Special Recipes
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalRecipePhotos} Recipe Images
              </span>
              {totalStats.totalEventPhotos > 0 && (
                <>
                  <span>•</span>
                  <span className="text-amber-300/95 font-mono">
                    {totalStats.totalEventPhotos} Event Images
                  </span>
                </>
              )}
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalLikes} Appreciations
              </span>
            </div>

            {/* Pre-seeded Circles Attribution Bar */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Globe2 className="h-3.5 w-3.5 text-emerald-400" />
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
                    setPostCheffName(creator.artistName || creator.name);
                    setIsPostModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display bg-gradient-to-r from-emerald-600 to-teal-600 text-white border border-emerald-500/40 hover:from-emerald-500 hover:to-teal-500"
                >
                  <Plus className="h-4 w-4" />
                  Post Cheff Showcase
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
                {isCopiedFolio ? 'Link Copied!' : 'Share Cheff Folio'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. FILTER TABS (ALL / RESTAURANT / EVENT) & SEARCH BAR                    */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Type Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(['All', 'Restaurant', 'Event'] as CheffFilterOption[]).map((filterKey) => {
              const count =
                filterKey === 'All'
                  ? allCheffShowcases.length
                  : allCheffShowcases.filter(
                      (item) => (item.cheffShowcaseType || 'Restaurant') === filterKey
                    ).length;

              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setSelectedFilter(filterKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedFilter === filterKey
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {filterKey === 'All' ? `All Showcases (${count})` : `Type: ${filterKey} (${count})`}
                </button>
              );
            })}
          </div>

          {/* Search bar & view toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cheff, special recipe, event, restaurant..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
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
                title="Recipe & Event Card View"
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
                title="Catalog Table View"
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
      {/* 3. CHEFF SHOWCASE CARDS & CATALOG TABLE                                   */}
      {/* ========================================================================= */}
      {filteredShowcases.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
            <Utensils className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">No Cheff Showcases found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? `No culinary showcases matching "${searchQuery}".`
                : 'No special recipes or culinary events published yet in this category.'}
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              Post First Cheff Showcase
            </button>
          )}
        </div>
      ) : layoutMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredShowcases.map((item) => {
            const isLiked = likedCreationIds.includes(item.id);
            const cheffNameDisplay = item.cheffName || creator.artistName || creator.name;
            const selectTypeDisplay = item.cheffShowcaseType || 'Restaurant';
            const specialRecipeDisplay = item.specialRecipesName || item.title;
            const eventNameDisplay = item.cheffEventName || '';
            const hasEventDisplay = Boolean(
              selectTypeDisplay === 'Event' || item.hasCheffEvent || eventNameDisplay
            );
            const recipePhotos =
              item.recipesImages && item.recipesImages.length > 0
                ? item.recipesImages
                : [item.mediaUrl].filter(Boolean);
            const eventPhotos =
              item.cheffEventImages && item.cheffEventImages.length > 0
                ? item.cheffEventImages
                : [];

            return (
              <div
                key={item.id}
                className="group relative bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Primary Cover Image */}
                  <div
                    className="relative h-64 w-full overflow-hidden bg-slate-950 cursor-pointer"
                    onClick={() => openLightbox(item, 0)}
                  >
                    <img
                      src={
                        item.mediaUrl ||
                        recipePhotos[0] ||
                        DISCIPLINE_COVERS['Cheff']
                      }
                      alt={specialRecipeDisplay}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

                    {/* Top Overlay Badges: Select Type (Restaurant or Event) & Image Counts */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md text-white shadow-xs flex items-center gap-1.5 ${
                          selectTypeDisplay === 'Event'
                            ? 'bg-amber-600/95'
                            : 'bg-emerald-600/95'
                        }`}
                      >
                        {selectTypeDisplay === 'Event' ? (
                          <Calendar className="h-3 w-3 text-amber-200" />
                        ) : (
                          <Building2 className="h-3 w-3 text-emerald-200" />
                        )}
                        Type: {selectTypeDisplay}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-black/65 backdrop-blur-md text-emerald-200 border border-white/20 flex items-center gap-1">
                          <Images className="h-3 w-3 text-emerald-400" />
                          {recipePhotos.length} Recipe Img{recipePhotos.length > 1 ? 's' : ''}
                        </span>
                        {eventPhotos.length > 0 && (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-amber-950/80 backdrop-blur-md text-amber-200 border border-amber-400/30 flex items-center gap-1">
                            <Sparkles className="h-3 w-3 text-amber-400" />
                            {eventPhotos.length} Event Img{eventPhotos.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Overlay: Special Recipes Name & Event Name if any */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-xs">
                      <span className="bg-black/65 backdrop-blur-xs px-2.5 py-1 rounded-lg font-bold text-white truncate max-w-[70%]">
                        🍽️ {specialRecipeDisplay}
                      </span>
                      {hasEventDisplay && eventNameDisplay && (
                        <span className="bg-amber-500/90 backdrop-blur-xs px-2.5 py-1 rounded-lg font-bold text-[11px] text-white truncate max-w-[45%]">
                          🎉 Event
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Multi-Image Thumbnail Strip 1: Recipes Images */}
                  <div className="px-5 pt-3 space-y-2">
                    <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
                      <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <Utensils className="h-3 w-3 text-emerald-600" /> Recipes Images (
                        {recipePhotos.length}):
                      </span>
                      {recipePhotos.map((photoUrl, idx) => (
                        <button
                          key={`recipe-${idx}`}
                          type="button"
                          onClick={() => openLightbox(item, idx)}
                          className="relative h-12 w-16 rounded-lg overflow-hidden border border-emerald-200 hover:border-emerald-600 transition-all shrink-0 cursor-pointer shadow-2xs group/thumb"
                        >
                          <img
                            src={photoUrl}
                            alt={`Recipe ${idx + 1}`}
                            className="h-full w-full object-cover group-hover/thumb:scale-110 transition-transform"
                          />
                        </button>
                      ))}
                    </div>

                    {/* Multi-Image Thumbnail Strip 2: If Event then Images of Event */}
                    {eventPhotos.length > 0 && (
                      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-1 border-t border-slate-100">
                        <span className="text-[10px] font-mono font-bold text-amber-700 uppercase tracking-wider shrink-0 flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-amber-600" /> Event Images (
                          {eventPhotos.length}):
                        </span>
                        {eventPhotos.map((photoUrl, idx) => (
                          <button
                            key={`event-${idx}`}
                            type="button"
                            onClick={() => openLightbox(item, recipePhotos.length + idx)}
                            className="relative h-12 w-16 rounded-lg overflow-hidden border border-amber-300 hover:border-amber-600 transition-all shrink-0 cursor-pointer shadow-2xs group/thumb"
                          >
                            <img
                              src={photoUrl}
                              alt={`Event ${idx + 1}`}
                              className="h-full w-full object-cover group-hover/thumb:scale-110 transition-transform"
                            />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Structured Spec Grid (Cheff Name, Select type, Event if any / Event Name, Special Recipes Name) */}
                  <div className="p-5 space-y-3">
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-emerald-50/50 border border-emerald-100 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Cheff Name
                        </span>
                        <span className="font-bold text-slate-900 flex items-center gap-1 truncate">
                          <User className="h-3 w-3 text-emerald-600 shrink-0" />
                          <span className="truncate">{cheffNameDisplay}</span>
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Select Type
                        </span>
                        <span className="font-bold text-emerald-800 block truncate">
                          {selectTypeDisplay}
                          {item.restaurantName ? ` · ${item.restaurantName}` : ''}
                        </span>
                      </div>

                      <div className="space-y-0.5 col-span-2">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Special Recipes Name
                        </span>
                        <span className="font-bold text-slate-900 block">
                          {specialRecipeDisplay}
                        </span>
                      </div>

                      <div className="space-y-0.5 col-span-2 pt-1 border-t border-emerald-100/80">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Event (if any) — Event Name
                        </span>
                        {hasEventDisplay && eventNameDisplay ? (
                          <span className="font-bold text-amber-800 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            <span>{eventNameDisplay}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">
                            Signature Restaurant Creation (No Separate Event)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    {item.description && (
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-serif">
                        {item.description}
                      </p>
                    )}

                    {/* Pre-seeded Circle Tag */}
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <Globe2 className="h-3 w-3 text-emerald-600 shrink-0" />
                      <span className="truncate font-mono">
                        Showcased in: {item.circleName || primaryCircles[0]?.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openLightbox(item, 0)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Gallery ({recipePhotos.length + eventPhotos.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePostInCircles(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-all active:scale-95 cursor-pointer"
                      title="Broadcast this Cheff Showcase to your pre-seeded Circles"
                    >
                      <Globe2 className="h-3.5 w-3.5 text-emerald-600" />
                      Post in Circles
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyItemLink(item)}
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                      title="Copy Link"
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
                          title="Edit Cheff Showcase"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setItemToDelete(item)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                          title="Delete Cheff Showcase"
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
                  <th className="py-3 px-4">Cheff Name</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Event Name (if any)</th>
                  <th className="py-3 px-3">Special Recipes Name</th>
                  <th className="py-3 px-3">Recipes & Event Images</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredShowcases.map((item) => {
                  const rPhotos =
                    item.recipesImages && item.recipesImages.length > 0
                      ? item.recipesImages
                      : [item.mediaUrl].filter(Boolean);
                  const ePhotos = item.cheffEventImages || [];
                  return (
                    <tr key={item.id} className="hover:bg-emerald-50/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {item.cheffName || creator.artistName || creator.name}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            item.cheffShowcaseType === 'Event'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          }`}
                        >
                          {item.cheffShowcaseType || 'Restaurant'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {item.cheffEventName ? (
                          <span className="font-semibold text-amber-900">
                            {item.cheffEventName}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {item.specialRecipesName || item.title}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => openLightbox(item, 0)}
                          className="text-emerald-700 font-mono font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Images className="h-3 w-3" />
                          {rPhotos.length} recipe
                          {ePhotos.length > 0 ? ` + ${ePhotos.length} event` : ''}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handlePostInCircles(item)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                          >
                            Post in Circles
                          </button>
                          <button
                            type="button"
                            onClick={() => openLightbox(item, 0)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                          >
                            Gallery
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
      {/* 4. FULL-SCREEN LIGHTBOX FOR RECIPES IMAGES & EVENT IMAGES                 */}
      {/* ========================================================================= */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-950 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-800 text-white">
            {(() => {
              const allPhotos = getCombinedPhotosForItem(lightboxItem);
              const currentEntry = allPhotos[lightboxPhotoIndex] || allPhotos[0];

              return (
                <>
                  {/* Top Bar */}
                  <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
                        {lightboxItem.cheffShowcaseType || 'Restaurant'}
                      </span>
                      {currentEntry && (
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            currentEntry.kind === 'Event Image'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }`}
                        >
                          {currentEntry.kind}
                        </span>
                      )}
                      <span className="text-xs text-slate-200 font-bold truncate max-w-xs sm:max-w-md">
                        {lightboxItem.specialRecipesName || lightboxItem.title}
                      </span>
                      {lightboxItem.cheffEventName && (
                        <span className="text-xs text-amber-300 font-mono">
                          • Event: {lightboxItem.cheffEventName}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={closeLightbox}
                      className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Main Stage Image */}
                  <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[450px] overflow-hidden group/stage">
                    {currentEntry && (
                      <img
                        src={currentEntry.url}
                        alt={currentEntry.kind}
                        className="max-h-[60vh] max-w-full object-contain select-none transition-all duration-300"
                      />
                    )}

                    {allPhotos.length > 1 && (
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
                      {currentEntry?.kind} ({lightboxPhotoIndex + 1} of {allPhotos.length})
                    </div>
                  </div>

                  {/* Thumbnail Strip */}
                  {allPhotos.length > 1 && (
                    <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none justify-center">
                      {allPhotos.map((entry, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLightboxPhotoIndex(idx)}
                          className={`relative h-12 w-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                            idx === lightboxPhotoIndex
                              ? entry.kind === 'Event Image'
                                ? 'border-amber-400 ring-2 ring-amber-400/40'
                                : 'border-emerald-500 ring-2 ring-emerald-500/40'
                              : 'border-slate-700 opacity-60 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={entry.url}
                            alt={`${entry.kind} ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <span
                            className={`absolute bottom-0.5 right-0.5 px-1 rounded text-[8px] font-mono ${
                              entry.kind === 'Event Image'
                                ? 'bg-amber-600 text-white'
                                : 'bg-emerald-700 text-white'
                            }`}
                          >
                            {entry.kind === 'Event Image' ? 'Event' : 'Recipe'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Bottom Bar */}
                  <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="text-slate-300 font-bold">
                        Cheff Name: {lightboxItem.cheffName || creator.artistName || creator.name}
                      </div>
                      {lightboxItem.description && (
                        <p className="text-slate-400 font-serif max-w-2xl">
                          {lightboxItem.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handlePostInCircles(lightboxItem)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 hover:bg-emerald-900 cursor-pointer flex items-center gap-1.5"
                      >
                        <Globe2 className="h-3.5 w-3.5" />
                        Post in Circles
                      </button>
                      <button
                        type="button"
                        onClick={closeLightbox}
                        className="px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      >
                        Close Viewer
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. POST CHEFF SHOWCASE MODAL (EXACT USER SPEC FIELDS)                     */}
      {/*    - Cheff Name                                                           */}
      {/*    - Select type: Restaurant or Event                                     */}
      {/*    - Event if any, Event Name                                             */}
      {/*    - Special Recipes Name                                                 */}
      {/*    - Recipes Images multiple images to upload                             */}
      {/*    - If event then images of event                                        */}
      {/*    - Post should go in circles                                            */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-emerald-900/40">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                  <Utensils className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Post Cheff Showcase</h3>
                  <p className="text-xs text-emerald-200/80">
                    Cheff Name · Restaurant or Event · Special Recipes Name · Recipes & Event Images · Circles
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
              onSubmit={handlePublishCheffShowcase}
              className="flex-1 overflow-y-auto p-6 space-y-5"
            >
              {/* 1. Cheff Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-emerald-600" />
                  Cheff Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={postCheffName}
                  onChange={(e) => setPostCheffName(e.target.value)}
                  placeholder="Enter Cheff Name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* 2. Select type: Restaurant or Event */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                  Select type: Restaurant or Event <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Restaurant', 'Event'] as const).map((typeOption) => (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => {
                        setPostSelectType(typeOption);
                        if (typeOption === 'Event') {
                          setPostHasEventIfAny(true);
                        }
                      }}
                      className={`py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        postSelectType === typeOption
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`h-4 w-4 ${
                          postSelectType === typeOption ? 'text-white' : 'text-slate-300'
                        }`}
                      />
                      {typeOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Restaurant Name when Restaurant is selected */}
              {postSelectType === 'Restaurant' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-emerald-600" />
                    Restaurant Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={postRestaurantName}
                    onChange={(e) => setPostRestaurantName(e.target.value)}
                    placeholder="e.g. Zaffran Heritage Kitchen & Conservatory"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* 3. Event if any & Event Name */}
              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-amber-600" />
                    Event if any & Event Name
                    {postSelectType === 'Event' && <span className="text-rose-500">*</span>}
                  </label>

                  {postSelectType === 'Restaurant' && (
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={postHasEventIfAny}
                        onChange={(e) => setPostHasEventIfAny(e.target.checked)}
                        className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                      />
                      Include Culinary Event / Pop-Up?
                    </label>
                  )}
                </div>

                {(postSelectType === 'Event' || postHasEventIfAny) && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">
                      Event Name {postSelectType === 'Event' && <span className="text-rose-500">*</span>}
                    </label>
                    <input
                      type="text"
                      required={postSelectType === 'Event'}
                      value={postEventName}
                      onChange={(e) => setPostEventName(e.target.value)}
                      placeholder="e.g. Monsoon Spice Route Chef’s Table & Tasting Banquet 2024"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-amber-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* 4. Special Recipes Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-emerald-600" />
                  Special Recipes Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={postSpecialRecipesName}
                  onChange={(e) => setPostSpecialRecipesName(e.target.value)}
                  placeholder="e.g. Smoked Malabar Black Pepper Crab & Fermented Hopper Mille-Feuille"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* 5. Recipes Images (multiple images to upload) */}
              <div className="space-y-3 p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/80">
                <div className="flex items-center justify-between flex-wrap gap-1">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Images className="h-3.5 w-3.5 text-emerald-600" />
                    Recipes Images (Multiple images to upload) <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-emerald-700 font-semibold">
                    {postRecipesImages.length} recipe image{postRecipesImages.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={recipesFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleUploadRecipesImages}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => recipesFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-emerald-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-emerald-600" />
                    Upload Multiple Recipes Images
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <input
                      type="url"
                      value={recipeImageUrlInput}
                      onChange={(e) => setRecipeImageUrlInput(e.target.value)}
                      placeholder="Or paste recipe image URL..."
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!recipeImageUrlInput.trim()) return;
                        setPostRecipesImages((prev) => [...prev, recipeImageUrlInput.trim()]);
                        setRecipeImageUrlInput('');
                      }}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {postRecipesImages.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 pt-2">
                    {postRecipesImages.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group/slot h-16 rounded-xl overflow-hidden border border-emerald-300 bg-white shadow-2xs"
                      >
                        <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setPostRecipesImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] font-mono bg-emerald-900/80 text-white">
                          {idx === 0 ? 'Cover' : `Recipe #${idx + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 6. If event then images of event */}
              {(postSelectType === 'Event' || postHasEventIfAny) && (
                <div className="space-y-3 p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                      Images of Event (Multiple images to upload)
                      {postSelectType === 'Event' && <span className="text-rose-500">*</span>}
                    </label>
                    <span className="text-[10px] font-mono text-amber-800 font-semibold">
                      {postEventImages.length} event image{postEventImages.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    <input
                      ref={eventImagesFileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleUploadEventImages}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => eventImagesFileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-amber-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                    >
                      <Upload className="h-3.5 w-3.5 text-amber-600" />
                      Upload Images of Event
                    </button>

                    <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                      <input
                        type="url"
                        value={eventImageUrlInput}
                        onChange={(e) => setEventImageUrlInput(e.target.value)}
                        placeholder="Or paste event photo URL..."
                        className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!eventImageUrlInput.trim()) return;
                          setPostEventImages((prev) => [...prev, eventImageUrlInput.trim()]);
                          setEventImageUrlInput('');
                        }}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {postEventImages.length > 0 && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 pt-2">
                      {postEventImages.map((imgUrl, idx) => (
                        <div
                          key={idx}
                          className="relative group/slot h-16 rounded-xl overflow-hidden border border-amber-300 bg-white shadow-2xs"
                        >
                          <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setPostEventImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] font-mono bg-amber-900/80 text-white">
                            Event #{idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Culinary Notes / Recipe Story */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-emerald-600" />
                  Culinary Notes & Tasting Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Describe the ingredients, cooking technique, plating inspiration, and tasting notes..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-serif"
                />
              </div>

              {/* 7. Post should go in circles */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                  <Globe2 className="h-4 w-4 text-emerald-600" />
                  Automatic Pre-seeded Circles Distribution
                </div>
                <p className="text-[11px] text-emerald-900/90 leading-relaxed">
                  Publishing this Cheff Showcase automatically broadcasts your Special Recipe and
                  Event photos across your pre-seeded regional Circles:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-emerald-950 text-[10px] font-mono border border-emerald-200 shadow-xs"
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
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Utensils className="h-4 w-4" />
                  Publish Cheff Showcase & Post in Circles
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. EDIT CHEFF SHOWCASE MODAL                                              */}
      {/* ========================================================================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold">Edit Cheff Showcase</h3>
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
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Cheff Name</label>
                <input
                  type="text"
                  required
                  value={editCheffName}
                  onChange={(e) => setEditCheffName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Select type: Restaurant or Event
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Restaurant', 'Event'] as const).map((typeOpt) => (
                    <button
                      key={typeOpt}
                      type="button"
                      onClick={() => {
                        setEditSelectType(typeOpt);
                        if (typeOpt === 'Event') setEditHasEventIfAny(true);
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        editSelectType === typeOpt
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {typeOpt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  Event Name (if Event or Pop-Up)
                </label>
                <input
                  type="text"
                  value={editEventName}
                  onChange={(e) => {
                    setEditEventName(e.target.value);
                    if (e.target.value.trim()) setEditHasEventIfAny(true);
                  }}
                  placeholder="Enter Event Name if any..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Special Recipes Name</label>
                <input
                  type="text"
                  required
                  value={editSpecialRecipesName}
                  onChange={(e) => setEditSpecialRecipesName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
                />
              </div>

              {/* Edit Recipes Images */}
              <div className="space-y-2 p-3 rounded-2xl bg-emerald-50/50 border border-emerald-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    Recipes Images ({editRecipesImages.length})
                  </label>
                  <input
                    ref={editRecipesFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.webp"
                    onChange={handleEditUploadRecipesImages}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => editRecipesFileInputRef.current?.click()}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white cursor-pointer flex items-center gap-1"
                  >
                    <Upload className="h-3 w-3" /> Upload Recipes Images
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={editRecipeUrlInput}
                    onChange={(e) => setEditRecipeUrlInput(e.target.value)}
                    placeholder="Add recipe image URL..."
                    className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!editRecipeUrlInput.trim()) return;
                      setEditRecipesImages((prev) => [...prev, editRecipeUrlInput.trim()]);
                      setEditRecipeUrlInput('');
                    }}
                    className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-800 text-white"
                  >
                    Add
                  </button>
                </div>

                {editRecipesImages.length > 0 && (
                  <div className="grid grid-cols-5 gap-2 pt-1">
                    {editRecipesImages.map((url, idx) => (
                      <div
                        key={idx}
                        className="relative h-14 rounded-lg overflow-hidden border border-emerald-300"
                      >
                        <img src={url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditRecipesImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-rose-600 text-white flex items-center justify-center"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Edit Event Images */}
              {(editSelectType === 'Event' || editHasEventIfAny) && (
                <div className="space-y-2 p-3 rounded-2xl bg-amber-50/60 border border-amber-200">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700">
                      Images of Event ({editEventImages.length})
                    </label>
                    <input
                      ref={editEventImagesFileInputRef}
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleEditUploadEventImages}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editEventImagesFileInputRef.current?.click()}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-600 text-white cursor-pointer flex items-center gap-1"
                    >
                      <Upload className="h-3 w-3" /> Upload Event Images
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={editEventUrlInput}
                      onChange={(e) => setEditEventUrlInput(e.target.value)}
                      placeholder="Add event image URL..."
                      className="flex-1 px-2.5 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!editEventUrlInput.trim()) return;
                        setEditEventImages((prev) => [...prev, editEventUrlInput.trim()]);
                        setEditEventUrlInput('');
                      }}
                      className="px-3 py-1 rounded-lg text-xs font-bold bg-slate-800 text-white"
                    >
                      Add
                    </button>
                  </div>

                  {editEventImages.length > 0 && (
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {editEventImages.map((url, idx) => (
                        <div
                          key={idx}
                          className="relative h-14 rounded-lg overflow-hidden border border-amber-300"
                        >
                          <img src={url} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditEventImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-rose-600 text-white flex items-center justify-center"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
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
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs"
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
              <h3 className="text-base font-bold text-slate-900">Delete Cheff Showcase</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  "{itemToDelete.specialRecipesName || itemToDelete.title}"
                </span>
                ?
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
