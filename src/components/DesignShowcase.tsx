import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Compass,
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
  FileText,
  Layers,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface DesignShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const DESIGN_SUB_CATEGORIES = [
  'Fashion',
  'Product',
  'Digital & Spatial Design',
  'Industrial',
  'Graphic Design',
  'Interior Design',
  'Rangoli Design',
] as const;

export type DesignSubCategoryOption = (typeof DESIGN_SUB_CATEGORIES)[number];

const CURATED_DESIGN_FALLBACKS: Array<{
  designName: string;
  designSubCategory: DesignSubCategoryOption;
  designDescription: string;
  designImages: string[];
}> = [
  {
    designName: 'Chanderi & Zari Handloom Couture Drape — Autumn/Winter Collection',
    designSubCategory: 'Fashion',
    designDescription:
      'Contemporary zero-waste architectural silhouette woven from sheer Chanderi silk-cotton and antique metallic tissue, uniting traditional Indian handloom Borders with modern structured tailoring.',
    designImages: [
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    designName: 'Chettinad Courtyard & Laterite Vernacular Living Pavilion',
    designSubCategory: 'Interior Design',
    designDescription:
      'Biophilic residential courtyard interior featuring hand-poured Athangudi cement tiles, reclaimed Burmese teak colonnades, lime-plastered breathable walls, and custom brass pendant luminaires.',
    designImages: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    designName: 'Utsav Mandala — Natural Mineral & Marigold Sanskar Bharti Rangoli',
    designSubCategory: 'Rangoli Design',
    designDescription:
      'Large-scale 12-foot festival courtyard Rangoli composed with hand-sifted marble dust, natural turmeric, kumkum, indigo pigments, and concentric lotus petal geometry.',
    designImages: [
      'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const SAMPLE_DESIGN_IMAGE_PACKS = [
  {
    label: 'Fashion & Couture Lookbook Pack (4 Images)',
    images: [
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Interior, Product & Industrial Design Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Graphic, Digital & Rangoli Design Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const QUICK_DESIGN_NAMES = [
  'Chanderi & Zari Handloom Couture Drape',
  'Kansa & Teak Modular Acoustic Table Lamp',
  'Navaratri Sanskar Bharti Mandala Rangoli',
  'Devanagari Variable Typeface & Editorial Identity',
  'Chettinad Courtyard Vernacular Living Pavilion',
  'Immersive Museum Spatial Wayfinding System',
];

export const DesignShowcase: React.FC<DesignShowcaseProps> = ({ creator, isOwnProfile, hideTopCard = false }) => {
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

  // Normalize existing or fallback creations into rich Design Showcase items
  const designItems: Creation[] = useMemo(() => {
    if (rawCreations.length === 0) {
      return CURATED_DESIGN_FALLBACKS.map((f, idx) => ({
        id: `fallback-design-${creator.id}-${idx}`,
        creatorId: creator.id,
        title: f.designName,
        description: f.designDescription,
        mediaUrl: f.designImages[0],
        mediaType: 'image',
        category: 'Design',
        style: f.designSubCategory,
        year: 2025,
        likesCount: 78 + idx * 34,
        createdAt: '2025-02-18',
        featured: idx === 0,
        isDesignShowcase: true,
        designSubCategory: f.designSubCategory,
        designName: f.designName,
        designImages: f.designImages,
        designDescription: f.designDescription,
      }));
    }

    return rawCreations.map((item, idx) => {
      const fallback = CURATED_DESIGN_FALLBACKS[idx % CURATED_DESIGN_FALLBACKS.length];
      const images =
        item.designImages && item.designImages.length > 0
          ? item.designImages
          : item.mediaUrl
          ? [item.mediaUrl, ...fallback.designImages.slice(1, 3)]
          : fallback.designImages;

      const resolvedSubCategory = item.designSubCategory || fallback.designSubCategory;
      const resolvedDesignName = item.designName || item.title || fallback.designName;
      const resolvedDesc =
        item.designDescription || item.description || fallback.designDescription;

      return {
        ...item,
        mediaUrl: item.mediaUrl || images[0],
        isDesignShowcase: true,
        designSubCategory: resolvedSubCategory,
        designName: resolvedDesignName,
        designImages: images,
        designDescription: resolvedDesc,
      };
    });
  }, [rawCreations, creator]);

  // Sub Category filter state
  const [selectedSubCategoryFilter, setSelectedSubCategoryFilter] = useState<string>('ALL');

  const filteredItems = useMemo(() => {
    if (selectedSubCategoryFilter === 'ALL') return designItems;
    return designItems.filter((item) => item.designSubCategory === selectedSubCategoryFilter);
  }, [designItems, selectedSubCategoryFilter]);

  // Modal State for Add / Edit Design Showcase
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCreationId, setEditingCreationId] = useState<string | null>(null);

  // Form Fields matching exact prompt specs:
  // 1. Design Sub Category (Fashion, Product, Digital & Spatial Design, Industrial, Graphic Design, Interior Design, Rangoli Design)
  // 2. Upload one or more images
  // 3. Name of Design
  // 4. Design Discription
  const [designSubCategory, setDesignSubCategory] = useState<string>(DESIGN_SUB_CATEGORIES[0]);
  const [designImages, setDesignImages] = useState<string[]>([]);
  const [designName, setDesignName] = useState<string>('');
  const [designDescription, setDesignDescription] = useState<string>('');
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [postInCircles, setPostInCircles] = useState<boolean>(true);
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);

  // Lightbox viewer state
  const [lightboxItem, setLightboxItem] = useState<Creation | null>(null);
  const [lightboxImageIndex, setLightboxImageIndex] = useState<number>(0);

  // Track recently shared in Circles
  const [sharedCircleIds, setSharedCircleIds] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openCreateModal = () => {
    setEditingCreationId(null);
    setDesignSubCategory(DESIGN_SUB_CATEGORIES[0]);
    setDesignImages([]);
    setDesignName('');
    setDesignDescription('');
    setImageUrlInput('');
    setPostInCircles(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Creation) => {
    setEditingCreationId(item.id);
    setDesignSubCategory(item.designSubCategory || DESIGN_SUB_CATEGORIES[0]);
    setDesignImages(item.designImages || (item.mediaUrl ? [item.mediaUrl] : []));
    setDesignName(item.designName || item.title || '');
    setDesignDescription(item.designDescription || item.description || '');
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
      setDesignImages((prev) => [...prev, ...compressedList]);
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
    setDesignImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setDesignImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const broadcastDesignToCircles = (payload: {
    designSubCategory: string;
    designName: string;
    designDescription: string;
    images: string[];
    itemId?: string;
  }) => {
    const regionName = creator.locality || creator.state || creator.country || 'Regional';
    const contentText = `✨ Design Showcase in Circles (${regionName} & Design Circle)\n• Design Sub Category: ${payload.designSubCategory}\n• Name of Design: ${payload.designName}\n• Design Images: ${payload.images.length} image${payload.images.length === 1 ? '' : 's'}\n\n${payload.designDescription}`;

    addPost(
      contentText,
      payload.images[0] || '',
      payload.itemId,
      'c-ind-design',
      `${regionName} → Design & Creative Studio Circle`,
      'Design',
      'creation'
    );

    if (payload.itemId) {
      setSharedCircleIds((prev) =>
        prev.includes(payload.itemId!) ? prev : [...prev, payload.itemId!]
      );
    }
    showToast(`✨ Design "${payload.designName}" posted in ${regionName} & Design Circles!`);
  };

  const handleSaveShowcase = (e: React.FormEvent) => {
    e.preventDefault();
    const finalDesignName = designName.trim() || `${designSubCategory} Showcase`;
    const finalDesc =
      designDescription.trim() ||
      `${finalDesignName} (${designSubCategory}) — created by ${creator.artistName || creator.name}.`;
    const finalImages =
      designImages.length > 0
        ? designImages
        : [
            'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80',
          ];

    const creationData: Omit<Creation, 'id' | 'likesCount' | 'createdAt'> = {
      creatorId: creator.id,
      title: finalDesignName,
      description: finalDesc,
      mediaUrl: finalImages[0],
      mediaType: 'image',
      category: 'Design',
      style: designSubCategory,
      year: 2025,
      featured: true,
      isDesignShowcase: true,
      designSubCategory,
      designImages: finalImages,
      designName: finalDesignName,
      designDescription: finalDesc,
    };

    if (editingCreationId && !editingCreationId.startsWith('fallback-design-')) {
      updateCreation(editingCreationId, creationData);
    } else {
      addCreation(creationData);
    }

    if (postInCircles) {
      broadcastDesignToCircles({
        designSubCategory,
        designName: finalDesignName,
        designDescription: finalDesc,
        images: finalImages,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Showcase Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-2xl border border-fuchsia-500/25 bg-gradient-to-br from-slate-950 via-fuchsia-950/25 to-slate-900 p-6 shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-fuchsia-500/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-fuchsia-300 uppercase">
              <Compass className="h-3.5 w-3.5 text-fuchsia-400" />
              Design Discipline Showcase
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {creator.artistName || creator.name} — Design Portfolio & Works
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Showcasing original works across Fashion, Product, Digital & Spatial Design, Industrial, Graphic Design, Interior Design, and Rangoli Design with multi-image galleries, Name of Design, and Design Discription.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center">
              <div className="text-lg font-bold text-fuchsia-300">{designItems.length}</div>
              <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                Design Works
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-900/40 transition hover:from-fuchsia-500 hover:to-indigo-500"
              >
                <Plus className="h-4 w-4" />
                Add Design Showcase
              </button>
            )}
          </div>
        </div>

        {/* Design Sub Category Filter Bar (7 Sub Categories) */}
        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Filter by Design Sub Category ({DESIGN_SUB_CATEGORIES.length} Categories)
            </span>
            {selectedSubCategoryFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedSubCategoryFilter('ALL')}
                className="text-xs font-medium text-fuchsia-400 hover:text-fuchsia-300"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubCategoryFilter('ALL')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedSubCategoryFilter === 'ALL'
                  ? 'bg-fuchsia-600 text-white shadow-sm'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              All Design Sub Categories ({designItems.length})
            </button>
            {DESIGN_SUB_CATEGORIES.map((subCat) => {
              const count = designItems.filter(
                (item) => item.designSubCategory === subCat
              ).length;
              const isSelected = selectedSubCategoryFilter === subCat;
              return (
                <button
                  key={subCat}
                  type="button"
                  onClick={() => setSelectedSubCategoryFilter(subCat)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-fuchsia-600 text-white shadow-sm'
                      : count > 0
                      ? 'border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-200 hover:bg-fuchsia-500/20'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span>{subCat}</span>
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

      {/* Design Showcase Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-12 text-center">
          <Compass className="mx-auto h-10 w-10 text-fuchsia-400/60" />
          <h3 className="mt-3 text-lg font-semibold text-white">
            No Designs in &ldquo;{selectedSubCategoryFilter}&rdquo; Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
            Select another Design Sub Category filter above or upload a new Design Showcase work.
          </p>
          {isOwnProfile && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500"
            >
              <Plus className="h-4 w-4" />
              Add Design Showcase
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const images =
              item.designImages && item.designImages.length > 0
                ? item.designImages
                : [item.mediaUrl];
            const isLiked = likedCreationIds.includes(item.id);
            const isShared = sharedCircleIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-lg transition hover:border-fuchsia-500/40"
              >
                {/* Hero Image with Gallery Counter & Sub Category Badge */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                  <img
                    src={resolveSafeImageUrl(images[0])}
                    alt={item.designName || item.title}
                    className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                    onClick={() => {
                      setLightboxItem(item);
                      setLightboxImageIndex(0);
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  {/* Top Badges: Design Sub Category */}
                  <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-fuchsia-400/40 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-fuchsia-300 backdrop-blur-md">
                      <Compass className="h-3.5 w-3.5 text-fuchsia-400" />
                      {item.designSubCategory}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxItem(item);
                          setLightboxImageIndex(0);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-slate-950/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-md hover:bg-slate-900"
                      >
                        <Images className="h-3.5 w-3.5 text-fuchsia-400" />
                        {images.length} {images.length === 1 ? 'Image' : 'Images'}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Title overlay */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-xs font-semibold tracking-wider text-fuchsia-300 uppercase">
                      Name of Design
                    </div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {item.designName || item.title}
                    </h3>
                  </div>
                </div>

                {/* Multi-Image Thumbnail Strip */}
                {images.length > 1 && (
                  <div className="flex items-center gap-2 border-b border-white/10 bg-slate-950/60 px-4 py-2.5 overflow-x-auto">
                    {images.map((imgUrl: string, idx: number) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setLightboxItem(item);
                          setLightboxImageIndex(idx);
                        }}
                        className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-white/15 transition hover:border-fuchsia-400"
                      >
                        <img
                          src={resolveSafeImageUrl(imgUrl)}
                          alt={`${item.designName} view ${idx + 1}`}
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
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-fuchsia-400 hover:text-fuchsia-300 whitespace-nowrap px-2"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect Design
                    </button>
                  </div>
                )}

                {/* Structured Design Details & Discription */}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    {/* Structured Spec Grid */}
                    <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-slate-950/70 p-3.5 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                          <Layers className="h-3 w-3 text-fuchsia-400" />
                          Design Sub Category
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-fuchsia-200">
                          {item.designSubCategory}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                          <Sparkles className="h-3 w-3 text-indigo-400" />
                          Name of Design
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-white">
                          {item.designName || item.title}
                        </div>
                      </div>
                    </div>

                    {/* Design Discription */}
                    <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3.5">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        <FileText className="h-3 w-3 text-fuchsia-400" />
                        Design Discription
                      </div>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {item.designDescription || item.description}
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
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                        {item.likesCount + (isLiked ? 1 : 0)}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          broadcastDesignToCircles({
                            designSubCategory:
                              item.designSubCategory || DESIGN_SUB_CATEGORIES[0],
                            designName: item.designName || item.title,
                            designDescription: item.designDescription || item.description,
                            images,
                            itemId: item.id,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isShared
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-200 hover:bg-fuchsia-500/20'
                        }`}
                      >
                        {isShared ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Posted in Circles
                          </>
                        ) : (
                          <>
                            <Share2 className="h-3.5 w-3.5 text-fuchsia-400" />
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
                          className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
                          title="Edit Design Showcase"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {!item.id.startsWith('fallback-design-') && (
                          <button
                            type="button"
                            onClick={() => deleteCreation(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                            title="Delete Design Showcase"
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

      {/* Add / Edit Design Showcase Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-8 w-full max-w-2xl rounded-2xl border border-fuchsia-500/30 bg-slate-900 p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30">
                  <Compass className="h-5 w-5 text-fuchsia-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {editingCreationId ? 'Edit Design Showcase' : 'Add Design Discipline Showcase'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Design Sub Category • Upload one or more images • Name of Design • Design Discription
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShowcase} className="mt-5 space-y-5">
              {/* 1. Design Sub Category (7 Options) */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-fuchsia-300 uppercase">
                  1. Design Sub Category *
                </label>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {DESIGN_SUB_CATEGORIES.map((option) => {
                    const active = designSubCategory === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setDesignSubCategory(option)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                          active
                            ? 'border-fuchsia-500 bg-fuchsia-500/20 text-white shadow-sm'
                            : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-white/20 hover:bg-slate-950'
                        }`}
                      >
                        <span className="truncate">{option}</span>
                        {active && <Check className="h-4 w-4 flex-shrink-0 text-fuchsia-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Upload one or more images */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                    2. Upload One or More Images *
                  </label>
                  <span className="text-xs text-fuchsia-400 font-medium">
                    {designImages.length} {designImages.length === 1 ? 'image' : 'images'} selected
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
                    className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-500/40 bg-fuchsia-500/15 px-3.5 py-2 text-xs font-semibold text-fuchsia-200 hover:bg-fuchsia-500/25"
                  >
                    <Upload className="h-4 w-4 text-fuchsia-400" />
                    {isUploadingImage ? 'Processing Images...' : 'Upload Design Images'}
                  </button>

                  <div className="flex flex-1 items-center gap-1.5 min-w-[220px]">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste an image URL..."
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-fuchsia-500 focus:outline-none"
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

                {/* Quick Curated Design Photo Packs */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SAMPLE_DESIGN_IMAGE_PACKS.map((pack) => (
                    <button
                      key={pack.label}
                      type="button"
                      onClick={() =>
                        setDesignImages((prev) =>
                          Array.from(new Set([...prev, ...pack.images]))
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-fuchsia-500/25 bg-fuchsia-500/10 px-2.5 py-1 text-xs font-medium text-fuchsia-200 hover:bg-fuchsia-500/20"
                    >
                      <Sparkles className="h-3 w-3 text-fuchsia-400" />
                      {pack.label}
                    </button>
                  ))}
                </div>

                {/* Preview Selected Design Images */}
                {designImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {designImages.map((img, i) => (
                      <div
                        key={i}
                        className="group relative aspect-video overflow-hidden rounded-xl border border-white/15 bg-slate-950"
                      >
                        <img
                          src={resolveSafeImageUrl(img)}
                          alt={`Design upload ${i + 1}`}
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

              {/* 3. Name of Design */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  3. Name of Design *
                </label>
                <input
                  type="text"
                  required
                  value={designName}
                  onChange={(e) => setDesignName(e.target.value)}
                  placeholder="e.g., Chanderi Handloom Couture Drape, Utsav Mandala Rangoli, Vernacular Courtyard Pavilion..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-fuchsia-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_DESIGN_NAMES.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setDesignName(sample)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300 hover:border-fuchsia-500/40 hover:text-fuchsia-200"
                    >
                      + {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Design Discription */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  4. Design Discription *
                </label>
                <textarea
                  rows={4}
                  required
                  value={designDescription}
                  onChange={(e) => setDesignDescription(e.target.value)}
                  placeholder="Describe the design concept, form language, materials, spatial or visual execution, and creative inspiration..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-fuchsia-500 focus:outline-none"
                />
              </div>

              {/* Post in Circles Option */}
              <div className="flex items-center justify-between rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-5 w-5 text-fuchsia-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">
                      Post Design Showcase in Circles
                    </div>
                    <div className="text-xs text-slate-300">
                      Automatically share this design work with regional & Design Circles
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postInCircles}
                  onChange={(e) => setPostInCircles(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 text-fuchsia-600 focus:ring-fuchsia-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-fuchsia-900/40 hover:from-fuchsia-500 hover:to-indigo-500"
                >
                  <Check className="h-4 w-4" />
                  {editingCreationId ? 'Save Design Changes' : 'Publish Design Showcase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox for Design Images */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-md">
          <div className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl lg:flex-row">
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
                  lightboxItem.designImages && lightboxItem.designImages.length > 0
                    ? lightboxItem.designImages
                    : [lightboxItem.mediaUrl];
                const currentImg = imgs[lightboxImageIndex % imgs.length];
                return (
                  <>
                    <img
                      src={resolveSafeImageUrl(currentImg)}
                      alt={lightboxItem.designName || lightboxItem.title}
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
                          Image {(lightboxImageIndex % imgs.length) + 1} of {imgs.length}
                        </div>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Right Design Details Sidebar */}
            <div className="flex w-full flex-col justify-between border-t border-white/10 bg-slate-900 p-6 lg:w-96 lg:border-l lg:border-t-0">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-fuchsia-400/30 bg-fuchsia-500/10 px-2.5 py-1 text-xs font-semibold text-fuchsia-300">
                  <Compass className="h-3.5 w-3.5 text-fuchsia-400" />
                  {lightboxItem.designSubCategory}
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Name of Design
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {lightboxItem.designName || lightboxItem.title}
                  </h3>
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-950/80 p-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Design Sub Category:</span>
                    <span className="font-semibold text-fuchsia-300">
                      {lightboxItem.designSubCategory}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Total Uploaded Images:</span>
                    <span className="font-semibold text-white">
                      {lightboxItem.designImages?.length || 1} Design Image
                      {(lightboxItem.designImages?.length || 1) === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Design Discription
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {lightboxItem.designDescription || lightboxItem.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    broadcastDesignToCircles({
                      designSubCategory:
                        lightboxItem.designSubCategory || DESIGN_SUB_CATEGORIES[0],
                      designName: lightboxItem.designName || lightboxItem.title,
                      designDescription:
                        lightboxItem.designDescription || lightboxItem.description,
                      images:
                        lightboxItem.designImages && lightboxItem.designImages.length > 0
                          ? lightboxItem.designImages
                          : [lightboxItem.mediaUrl],
                      itemId: lightboxItem.id,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:from-fuchsia-500 hover:to-indigo-500"
                >
                  <Share2 className="h-4 w-4" />
                  Post Design in Circles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
