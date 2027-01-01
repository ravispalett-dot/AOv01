import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Hammer,
  Share2,
  Images,
  Plus,
  Heart,
  X,
  Globe2,
  Check,
  Edit3,
  Trash2,
  Upload,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
  Layers,
  FileText,
  Palette,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface CraftShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const CRAFT_CATEGORIES = [
  'Handmade & Artisan Crafts',
  'Pottery & Ceramics',
  'Woodworking & Woodcraft',
  'Metalwork & Jewellery Making',
  'Textile Arts & Weaving',
  'Embroidery & Needlework',
  'Paper Crafts & Origami',
  'Glass Art & Glassmaking',
  'Sculpture & Carving',
  'Traditional & Folk Crafts',
  'Recycled & Upcycled Crafts',
  'Decorative & Home Crafts',
] as const;

export type CraftCategoryOption = (typeof CRAFT_CATEGORIES)[number];

const CURATED_CRAFT_FALLBACKS: Array<{
  craftName: string;
  craftCategory: CraftCategoryOption;
  craftMaterial: string;
  craftDescription: string;
  craftImages: string[];
}> = [
  {
    craftName: 'Jaipur Blue Pottery Lotus Kalash & Floral Urn Set',
    craftCategory: 'Pottery & Ceramics',
    craftMaterial: 'Quartz Stone Powder, Raw Glaze, Fuller’s Earth (Multani Mitti), Cobalt Oxide & Natural Mineral Pigments',
    craftDescription:
      'Hand-moulded and low-fired traditional Jaipur Blue Pottery urns crafted without clay using ground quartz stone dough, hand-painted with Persian-inspired cobalt blue and turquoise lotus vines.',
    craftImages: [
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    craftName: 'Bastar Dhokra Lost-Wax Tribal Procession Bell Metal Sculpture',
    craftCategory: 'Metalwork & Jewellery Making',
    craftMaterial: 'Recycled Brass, Bell Metal (Kansa), Natural Beeswax, Riverbed Clay & Charcoal',
    craftDescription:
      'Ancient 4,000-year-old cire perdue (lost-wax casting) figurine series hand-coiled with fine beeswax threads and cast in molten brass by master Bastar metal artisans.',
    craftImages: [
      'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    craftName: 'Patan Patola Double Ikat Handwoven Heritage Silk Textile',
    craftCategory: 'Textile Arts & Weaving',
    craftMaterial: 'Pure Mulberry Silk Warp & Weft, Madder Root, Indigofera, Pomegranate Rind & Turmeric Natural Dyes',
    craftDescription:
      'Precision resist-dyed double ikat handloom weaving where both warp and weft threads are tied and dyed prior to weaving, creating reversible geometric motifs with razor-sharp alignment.',
    craftImages: [
      'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584992236310-6edddc08a2f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const SAMPLE_CRAFT_IMAGE_PACKS = [
  {
    label: 'Pottery, Ceramics & Glaze Studio Pack (4 Images)',
    images: [
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Handloom Textile, Weaving & Embroidery Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1584992236310-6edddc08a2f7?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Woodcarving, Metalwork & Folk Sculpture Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const QUICK_CRAFT_NAMES = [
  'Jaipur Blue Pottery Lotus Kalash & Urn Set',
  'Bastar Dhokra Lost-Wax Bell Metal Sculpture',
  'Saharanpur Sheesham Wood Jali Carved Screen',
  'Kutch Rogan & Mirror-Work Embroidered Wall Tapestry',
  'Channapatna Natural Lacquerware Wooden Artisan Set',
  'Bidriware Silver-Inlaid Blackened Alloy Vase',
];

const QUICK_CRAFT_MATERIALS = [
  'Terracotta, Red River Clay & Natural Mineral Glaze',
  'Brass, Bell Metal (Kansa) & Natural Beeswax',
  'Seasoned Teak, Indian Rosewood (Sheesham) & Lacquer',
  'Handspun Khadi Cotton, Mulberry Silk & Natural Indigo',
  'Zardozi Metallic Bullion Thread, Raw Silk & Mirror Discs',
  'Handmade Lokta/Cotton Rag Paper & Natural Bamboo Pulp',
  'Hand-Blown Borosilicate Glass & Mineral Oxides',
  'Upcycled Reclaimed Teak, Copper Wire & Recycled Brass',
];

export const CraftShowcase: React.FC<CraftShowcaseProps> = ({ creator, isOwnProfile, hideTopCard = false }) => {
  const {
    creations,
    likedCreationIds,
    toggleLikeCreation,
    addCreation,
    updateCreation,
    deleteCreation,
    addPost,
    showToast,
  } = useApp();

  // Filter creations belonging to this creator
  const rawCreations = useMemo(
    () => creations.filter((c) => c.creatorId === creator.id),
    [creations, creator.id]
  );

  // Normalize existing or fallback creations into rich Craft Showcase items
  const craftItems: Creation[] = useMemo(() => {
    if (rawCreations.length === 0) {
      return CURATED_CRAFT_FALLBACKS.map((f, idx) => ({
        id: `fallback-craft-${creator.id}-${idx}`,
        creatorId: creator.id,
        title: f.craftName,
        description: f.craftDescription,
        mediaUrl: f.craftImages[0],
        mediaType: 'image',
        category: 'Craft',
        style: f.craftCategory,
        year: 2025,
        likesCount: 64 + idx * 29,
        createdAt: '2025-02-14',
        featured: idx === 0,
        isCraftShowcase: true,
        craftCategory: f.craftCategory,
        craftName: f.craftName,
        craftImages: f.craftImages,
        craftMaterial: f.craftMaterial,
        craftDescription: f.craftDescription,
      }));
    }

    return rawCreations.map((item, idx) => {
      const fallback = CURATED_CRAFT_FALLBACKS[idx % CURATED_CRAFT_FALLBACKS.length];
      const images =
        item.craftImages && item.craftImages.length > 0
          ? item.craftImages
          : item.mediaUrl
          ? [item.mediaUrl, ...fallback.craftImages.slice(1, 3)]
          : fallback.craftImages;

      const resolvedCategory = item.craftCategory || fallback.craftCategory;
      const resolvedCraftName = item.craftName || item.title || fallback.craftName;
      const resolvedMaterial =
        item.craftMaterial || item.medium || fallback.craftMaterial;
      const resolvedDesc =
        item.craftDescription || item.description || fallback.craftDescription;

      return {
        ...item,
        mediaUrl: item.mediaUrl || images[0],
        isCraftShowcase: true,
        craftCategory: resolvedCategory,
        craftName: resolvedCraftName,
        craftImages: images,
        craftMaterial: resolvedMaterial,
        craftDescription: resolvedDesc,
      };
    });
  }, [rawCreations, creator]);

  // Category filter state
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL');

  const filteredItems = useMemo(() => {
    if (selectedCategoryFilter === 'ALL') return craftItems;
    return craftItems.filter((item) => item.craftCategory === selectedCategoryFilter);
  }, [craftItems, selectedCategoryFilter]);

  // Modal State for Add / Edit Craft Showcase
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCreationId, setEditingCreationId] = useState<string | null>(null);

  // Form Fields matching exact prompt specs:
  // 1. Main Craft Category (12 options)
  // 2. Craft Name
  // 3. Craft Images (multiple uploads)
  // 4. Craft Material
  // 5. Craft Discription
  const [craftCategory, setCraftCategory] = useState<string>(CRAFT_CATEGORIES[0]);
  const [craftName, setCraftName] = useState<string>('');
  const [craftImages, setCraftImages] = useState<string[]>([]);
  const [craftMaterial, setCraftMaterial] = useState<string>('');
  const [craftDescription, setCraftDescription] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [postInCircles, setPostInCircles] = useState<boolean>(true);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);

  // Lightbox viewer state
  const [lightboxItem, setLightboxItem] = useState<(typeof craftItems)[0] | null>(null);
  const [lightboxImageIndex, setLightboxImageIndex] = useState<number>(0);

  // Track recently shared in Circles
  const [sharedCircleIds, setSharedCircleIds] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreateModal = () => {
    setEditingCreationId(null);
    setCraftCategory(CRAFT_CATEGORIES[0]);
    setCraftName('');
    setCraftImages([]);
    setCraftMaterial('');
    setCraftDescription('');
    setImageUrlInput('');
    setPostInCircles(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Creation) => {
    setEditingCreationId(item.id);
    setCraftCategory(item.craftCategory || CRAFT_CATEGORIES[0]);
    setCraftName(item.craftName || item.title || '');
    setCraftImages(item.craftImages || (item.mediaUrl ? [item.mediaUrl] : []));
    setCraftMaterial(item.craftMaterial || '');
    setCraftDescription(item.craftDescription || item.description || '');
    setImageUrlInput('');
    setPostInCircles(false);
    setIsModalOpen(true);
  };

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsUploadingImage(true);
    try {
      const compressedList: string[] = [];
      for (const file of files) {
        const dataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        compressedList.push(dataUrl);
      }
      setCraftImages((prev) => [...prev, ...compressedList]);
    } catch {
      // ignore compression error
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setCraftImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setCraftImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const broadcastCraftToCircles = (payload: {
    craftCategory: string;
    craftName: string;
    craftMaterial: string;
    craftDescription: string;
    images: string[];
    itemId?: string;
  }) => {
    const regionName = creator.locality || creator.state || creator.country || 'Regional';
    const contentText = `🏺 Craft Showcase in Circles (${regionName} & Craft Circle)\n• Main Craft Category: ${payload.craftCategory}\n• Craft Name: ${payload.craftName}\n• Craft Material: ${payload.craftMaterial || 'Handcrafted Artisan Materials'}\n• Craft Images: ${payload.images.length} photo${payload.images.length === 1 ? '' : 's'}\n\n${payload.craftDescription}`;

    addPost(
      contentText,
      payload.images[0] || '',
      payload.itemId,
      'c-ind-craft',
      `${regionName} → Artisan & Craft Guild Circle`,
      'Craft',
      'creation'
    );

    if (payload.itemId) {
      setSharedCircleIds((prev) =>
        prev.includes(payload.itemId!) ? prev : [...prev, payload.itemId!]
      );
    }
    showToast(`🏺 Craft "${payload.craftName}" posted in ${regionName} & Craft Circles!`);
  };

  const handleSaveShowcase = (e: React.FormEvent) => {
    e.preventDefault();
    const finalCraftName = craftName.trim() || `${craftCategory} Showcase`;
    const finalMaterial = craftMaterial.trim() || 'Natural & Handcrafted Artisan Materials';
    const finalDesc =
      craftDescription.trim() ||
      `${finalCraftName} (${craftCategory}) — crafted using ${finalMaterial} by ${creator.artistName || creator.name}.`;
    const finalImages =
      craftImages.length > 0
        ? craftImages
        : [
            'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
          ];

    const creationData: Omit<Creation, 'id' | 'likesCount' | 'createdAt'> = {
      creatorId: creator.id,
      title: finalCraftName,
      description: finalDesc,
      mediaUrl: finalImages[0],
      mediaType: 'image',
      category: 'Craft',
      style: craftCategory,
      year: 2025,
      featured: true,
      medium: finalMaterial,
      isCraftShowcase: true,
      craftCategory,
      craftName: finalCraftName,
      craftImages: finalImages,
      craftMaterial: finalMaterial,
      craftDescription: finalDesc,
    };

    if (editingCreationId && !editingCreationId.startsWith('fallback-craft-')) {
      updateCreation(editingCreationId, creationData);
    } else {
      addCreation(creationData);
    }

    if (postInCircles) {
      broadcastCraftToCircles({
        craftCategory,
        craftName: finalCraftName,
        craftMaterial: finalMaterial,
        craftDescription: finalDesc,
        images: finalImages,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Showcase Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-gradient-to-br from-stone-950 via-amber-950/25 to-stone-900 p-6 shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-amber-300 uppercase">
              <Hammer className="h-3.5 w-3.5 text-amber-400" />
              Craft Discipline Showcase
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {creator.artistName || creator.name} — Artisan & Craft Works
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-stone-300">
              Explore handcrafted works across all 12 Main Craft Categories with complete Craft Name, multi-photo Craft Images, Craft Material specifications, and Craft Discription.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center">
              <div className="text-lg font-bold text-amber-300">{craftItems.length}</div>
              <div className="text-xs font-medium tracking-wider text-stone-400 uppercase">
                Craft Works
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-900/40 transition hover:from-amber-500 hover:to-orange-500"
              >
                <Plus className="h-4 w-4" />
                Add Craft Showcase
              </button>
            )}
          </div>
        </div>

        {/* Main Craft Category Filter Bar (12 Categories) */}
        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
              Filter by Main Craft Category ({CRAFT_CATEGORIES.length} Categories)
            </span>
            {selectedCategoryFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('ALL')}
                className="text-xs font-medium text-amber-400 hover:text-amber-300"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategoryFilter('ALL')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedCategoryFilter === 'ALL'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white/5 text-stone-300 hover:bg-white/10'
              }`}
            >
              All Craft Categories ({craftItems.length})
            </button>
            {CRAFT_CATEGORIES.map((cat, idx) => {
              const count = craftItems.filter((item) => item.craftCategory === cat).length;
              const isSelected = selectedCategoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-amber-600 text-white shadow-sm'
                      : count > 0
                      ? 'border border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                      : 'bg-white/5 text-stone-400 hover:bg-white/10 hover:text-stone-200'
                  }`}
                >
                  <span>
                    {idx + 1}. {cat}
                  </span>
                  {count > 0 && (
                    <span className="rounded bg-black/30 px-1.5 py-0.2 text-xs font-bold">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Craft Showcase Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-stone-900/60 p-12 text-center">
          <Hammer className="mx-auto h-10 w-10 text-amber-400/60" />
          <h3 className="mt-3 text-lg font-semibold text-white">
            No Craft Works in &ldquo;{selectedCategoryFilter}&rdquo; Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-stone-400">
            Select another Main Craft Category filter above or add a new Craft Showcase work.
          </p>
          {isOwnProfile && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500"
            >
              <Plus className="h-4 w-4" />
              Add Craft Showcase
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const images =
              item.craftImages && item.craftImages.length > 0
                ? item.craftImages
                : [item.mediaUrl];
            const isLiked = likedCreationIds.includes(item.id);
            const isShared = sharedCircleIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-stone-900/90 shadow-lg transition hover:border-amber-500/40"
              >
                {/* Hero Image with Gallery Counter & Category Badge */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-950">
                  <img
                    src={resolveSafeImageUrl(images[0])}
                    alt={item.craftName || item.title}
                    className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                    onClick={() => {
                      setLightboxItem(item);
                      setLightboxImageIndex(0);
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/30 to-transparent" />

                  {/* Top Badges: Main Craft Category */}
                  <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-stone-950/85 px-2.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md">
                      <Hammer className="h-3.5 w-3.5 text-amber-400" />
                      {item.craftCategory}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxItem(item);
                          setLightboxImageIndex(0);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-stone-950/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md hover:bg-stone-900"
                      >
                        <Images className="h-3.5 w-3.5 text-amber-400" />
                        {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Title overlay */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-xs font-semibold tracking-wider text-amber-300 uppercase">
                      Craft Name
                    </div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {item.craftName || item.title}
                    </h3>
                  </div>
                </div>

                {/* Multi-Photo Thumbnail Strip */}
                {images.length > 1 && (
                  <div className="flex items-center gap-2 border-b border-white/10 bg-stone-950/60 px-4 py-2.5 overflow-x-auto">
                    {images.map((imgUrl: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setLightboxItem(item);
                          setLightboxImageIndex(idx);
                        }}
                        className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-white/15 transition hover:border-amber-400"
                      >
                        <img
                          src={resolveSafeImageUrl(imgUrl)}
                          alt={`${item.craftName} view ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxItem(item);
                        setLightboxImageIndex(0);
                      }}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 whitespace-nowrap px-2"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect Craft
                    </button>
                  </div>
                )}

                {/* Structured Craft Specifications & Discription */}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    {/* Structured Spec Grid */}
                    <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-stone-950/70 p-3.5 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-400 uppercase">
                          <Palette className="h-3 w-3 text-amber-400" />
                          Main Craft Category
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-amber-200">
                          {item.craftCategory}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-400 uppercase">
                          <Sparkles className="h-3 w-3 text-orange-400" />
                          Craft Name
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-white">
                          {item.craftName || item.title}
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-stone-400 uppercase">
                          <Layers className="h-3 w-3 text-emerald-400" />
                          Craft Material
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-stone-200">
                          {item.craftMaterial || 'Natural & Handcrafted Artisan Materials'}
                        </div>
                      </div>
                    </div>

                    {/* Craft Discription */}
                    <div className="rounded-xl border border-white/5 bg-stone-950/40 p-3.5">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-stone-400 uppercase">
                        <FileText className="h-3 w-3 text-amber-400" />
                        Craft Discription
                      </div>
                      <p className="text-sm leading-relaxed text-stone-300">
                        {item.craftDescription || item.description}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLikeCreation(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isLiked
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-white/5 text-stone-300 hover:bg-white/10'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                        {item.likesCount + (isLiked ? 1 : 0)}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          broadcastCraftToCircles({
                            craftCategory: item.craftCategory || CRAFT_CATEGORIES[0],
                            craftName: item.craftName || item.title,
                            craftMaterial: item.craftMaterial || 'Handcrafted Artisan Materials',
                            craftDescription: item.craftDescription || item.description,
                            images,
                            itemId: item.id,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isShared
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                        }`}
                      >
                        {isShared ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Posted in Circles
                          </>
                        ) : (
                          <>
                            <Share2 className="h-3.5 w-3.5 text-amber-400" />
                            Post in Circles
                          </>
                        )}
                      </button>
                    </div>

                    {isOwnProfile && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:bg-white/10 hover:text-white"
                          title="Edit Craft Showcase"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {!item.id.startsWith('fallback-craft-') && (
                          <button
                            type="button"
                            onClick={() => deleteCreation(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                            title="Delete Craft Showcase"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Craft Showcase Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-8 w-full max-w-2xl rounded-2xl border border-amber-500/30 bg-stone-900 p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/30">
                  <Hammer className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {editingCreationId ? 'Edit Craft Showcase' : 'Add Craft Discipline Showcase'}
                  </h3>
                  <p className="text-xs text-stone-400">
                    Main Craft Category • Craft Name • Craft Images • Craft Material • Craft Discription
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShowcase} className="mt-5 space-y-5">
              {/* 1. Main Craft Categories (12 Options) */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-amber-300 uppercase">
                  1. Main Craft Category (Select 1 of 12 Categories) *
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {CRAFT_CATEGORIES.map((option, idx) => {
                    const active = craftCategory === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setCraftCategory(option)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                          active
                            ? 'border-amber-500 bg-amber-500/20 text-white shadow-sm'
                            : 'border-white/10 bg-stone-950/60 text-stone-300 hover:border-white/20 hover:bg-stone-950'
                        }`}
                      >
                        <span className="truncate">
                          {idx + 1}. {option}
                        </span>
                        {active && <Check className="h-4 w-4 flex-shrink-0 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Craft Name */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-stone-300 uppercase">
                  2. Craft Name *
                </label>
                <input
                  type="text"
                  required
                  value={craftName}
                  onChange={(e) => setCraftName(e.target.value)}
                  placeholder="e.g., Jaipur Blue Pottery Lotus Kalash, Bastar Dhokra Brass Figurine..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-stone-950 px-3.5 py-2.5 text-sm text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_CRAFT_NAMES.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setCraftName(sample)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-stone-300 hover:border-amber-500/40 hover:text-amber-200"
                    >
                      + {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Craft Images (Multi-image Upload + Sample Packs) */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold tracking-wider text-stone-300 uppercase">
                    3. Craft Images (Upload One or More Photos) *
                  </label>
                  <span className="text-xs text-amber-400 font-medium">
                    {craftImages.length} {craftImages.length === 1 ? 'image' : 'images'} selected
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMultiFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                  >
                    <Upload className="h-4 w-4 text-amber-400" />
                    {isUploadingImage ? 'Processing Images...' : 'Upload Craft Images'}
                  </button>

                  <div className="flex flex-1 items-center gap-1.5 min-w-[220px]">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste an image URL..."
                      className="w-full rounded-xl border border-white/15 bg-stone-950 px-3 py-2 text-xs text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Quick Curated Craft Photo Packs */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SAMPLE_CRAFT_IMAGE_PACKS.map((pack) => (
                    <button
                      key={pack.label}
                      type="button"
                      onClick={() =>
                        setCraftImages((prev) =>
                          Array.from(new Set([...prev, ...pack.images]))
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-200 hover:bg-amber-500/20"
                    >
                      <Sparkles className="h-3 w-3 text-amber-400" />
                      {pack.label}
                    </button>
                  ))}
                </div>

                {/* Preview Selected Craft Images */}
                {craftImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {craftImages.map((img, i) => (
                      <div
                        key={i}
                        className="group relative aspect-video overflow-hidden rounded-xl border border-white/15 bg-stone-950"
                      >
                        <img
                          src={resolveSafeImageUrl(img)}
                          alt={`Craft upload ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(i)}
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/80 p-1 text-white hover:bg-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Craft Material */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-stone-300 uppercase">
                  4. Craft Material *
                </label>
                <input
                  type="text"
                  required
                  value={craftMaterial}
                  onChange={(e) => setCraftMaterial(e.target.value)}
                  placeholder="e.g., Terracotta & Mineral Glaze, Bell Metal (Kansa) & Beeswax, Handspun Silk & Indigo..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-stone-950 px-3.5 py-2.5 text-sm text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_CRAFT_MATERIALS.map((mat) => (
                    <button
                      key={mat}
                      type="button"
                      onClick={() => setCraftMaterial(mat)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-stone-300 hover:border-amber-500/40 hover:text-amber-200"
                    >
                      + {mat}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Craft Discription */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-stone-300 uppercase">
                  5. Craft Discription *
                </label>
                <textarea
                  rows={4}
                  required
                  value={craftDescription}
                  onChange={(e) => setCraftDescription(e.target.value)}
                  placeholder="Describe the craftsmanship process, heritage technique, dimensions, motifs, tools used, and story behind this craft piece..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-stone-950 px-3.5 py-2.5 text-sm text-white placeholder-stone-500 focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Post in Circles Option */}
              <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-5 w-5 text-amber-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">
                      Post Craft Showcase in Circles
                    </div>
                    <div className="text-xs text-stone-300">
                      Automatically share this craft work with regional & Craft Circles
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postInCircles}
                  onChange={(e) => setPostInCircles(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-stone-900 text-amber-600 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-stone-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-amber-900/40 hover:from-amber-500 hover:to-orange-500"
                >
                  <Check className="h-4 w-4" />
                  {editingCreationId ? 'Save Craft Changes' : 'Publish Craft Showcase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox for Craft Images */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md">
          <div className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-stone-950 shadow-2xl lg:flex-row">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute right-4 top-4 z-20 rounded-full bg-black/70 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Left Image Carousel */}
            <div className="relative flex flex-1 items-center justify-center bg-black min-h-[340px] lg:min-h-[500px]">
              {(() => {
                const imgs =
                  lightboxItem.craftImages && lightboxItem.craftImages.length > 0
                    ? lightboxItem.craftImages
                    : [lightboxItem.mediaUrl];
                const currentImg = imgs[lightboxImageIndex % imgs.length];
                return (
                  <>
                    <img
                      src={resolveSafeImageUrl(currentImg)}
                      alt={lightboxItem.craftName || lightboxItem.title}
                      className="max-h-[75vh] w-full object-contain"
                    />
                    {imgs.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImageIndex(
                              (prev) => (prev - 1 + imgs.length) % imgs.length
                            )
                          }
                          className="absolute left-3 rounded-full bg-black/70 p-2 text-white hover:bg-white/20"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImageIndex((prev) => (prev + 1) % imgs.length)
                          }
                          className="absolute right-3 rounded-full bg-black/70 p-2 text-white hover:bg-white/20"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/75 px-3 py-1 text-xs font-medium text-white">
                          Photo {(lightboxImageIndex % imgs.length) + 1} of {imgs.length}
                        </div>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Right Craft Details Sidebar */}
            <div className="flex w-full flex-col justify-between border-t border-white/10 bg-stone-900 p-6 lg:w-96 lg:border-l lg:border-t-0">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  <Hammer className="h-3.5 w-3.5 text-amber-400" />
                  {lightboxItem.craftCategory}
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                    Craft Name
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {lightboxItem.craftName || lightboxItem.title}
                  </h3>
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-stone-950/80 p-3.5 text-xs">
                  <div>
                    <span className="text-stone-400 block">Main Craft Category:</span>
                    <span className="font-semibold text-amber-300">
                      {lightboxItem.craftCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Craft Material:</span>
                    <span className="font-semibold text-white">
                      {lightboxItem.craftMaterial || 'Natural & Handcrafted Artisan Materials'}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-stone-400 uppercase">
                    Craft Discription
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-stone-300">
                    {lightboxItem.craftDescription || lightboxItem.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    broadcastCraftToCircles({
                      craftCategory: lightboxItem.craftCategory || CRAFT_CATEGORIES[0],
                      craftName: lightboxItem.craftName || lightboxItem.title,
                      craftMaterial:
                        lightboxItem.craftMaterial || 'Handcrafted Artisan Materials',
                      craftDescription:
                        lightboxItem.craftDescription || lightboxItem.description,
                      images:
                        lightboxItem.craftImages && lightboxItem.craftImages.length > 0
                          ? lightboxItem.craftImages
                          : [lightboxItem.mediaUrl],
                      itemId: lightboxItem.id,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:from-amber-500 hover:to-orange-500"
                >
                  <Share2 className="h-4 w-4" />
                  Post Craft in Circles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
