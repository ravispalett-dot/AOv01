import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Sparkles,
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
  FileText,
  Palette,
  Layers,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface OtherShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const PROFILE_ART_STYLE_PRESETS = [
  'Interdisciplinary & Experimental Art',
  'Shadow Puppetry & Kinetic Storytelling (Tholu Bommalata)',
  'Calligraphy, Illumination & Manuscript Art',
  'Botanical, Floral & Natural Land Art',
  'Sound Sculpture & Acoustic Installation',
  'Heritage Conservation & Archival Curation',
  'Performance Art & Ritual Practice',
  'Origami, Paper Engineering & Book Arts',
  'Culinary & Olfactory Sensory Art',
  'Community & Social Practice Art',
] as const;

const CURATED_OTHER_FALLBACKS: Array<{
  profileArtStyle: string;
  otherCreationName: string;
  otherDescription: string;
  otherImages: string[];
}> = [
  {
    profileArtStyle: 'Shadow Puppetry & Kinetic Storytelling (Tholu Bommalata)',
    otherCreationName: 'Aranya Kanda — Translucent Leather & Bamboo Shadow Lanterns',
    otherDescription:
      'Hand-perforated and vegetable-dyed parchment shadow puppets illuminated by warm oil lamps, blending Andhra Tholu Bommalata craftsmanship with kinetic contemporary stage mechanics.',
    otherImages: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    profileArtStyle: 'Calligraphy, Illumination & Manuscript Art',
    otherCreationName: 'Devanagari & Modi Script Gold-Leaf Palm-Leaf Folio Series',
    otherDescription:
      'Hand-incised palmyra palm-leaf manuscripts and cotton rag folios inked with lampblack kajal, natural cinnabar vermilion, and burnished 24kt gold leaf borders.',
    otherImages: [
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    profileArtStyle: 'Botanical, Floral & Natural Land Art',
    otherCreationName: 'Monsoon Herbarium & Pressed Himalayan Flora Installation',
    otherDescription:
      'Site-responsive botanical tapestry created from pressed wild rhododendrons, Himalayan ferns, natural indigo-stained lokta paper, and raw beeswax.',
    otherImages: [
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const SAMPLE_OTHER_IMAGE_PACKS = [
  {
    label: 'Experimental, Kinetic & Shadow Art Pack (4 Images)',
    images: [
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Calligraphy, Manuscript & Archival Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    label: 'Botanical, Land Art & Acoustic Installation Pack (3 Images)',
    images: [
      'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

const QUICK_CREATION_NAMES = [
  'Aranya Kanda — Translucent Shadow Puppetry Installation',
  'Devanagari & Modi Script Gold-Leaf Manuscript Folio',
  'Monsoon Herbarium & Pressed Flora Tapestry',
  'Wind-Driven Copper & Bamboo Acoustic Sound Sculpture',
  'Sacred Geometry Natural Earth & Mineral Floor Mandala',
];

export const OtherShowcase: React.FC<OtherShowcaseProps> = ({ creator, isOwnProfile, hideTopCard = false }) => {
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

  const defaultCreatorArtStyle =
    creator.artStyle || PROFILE_ART_STYLE_PRESETS[0];

  // Filter creations belonging to this creator
  const rawCreations = useMemo(
    () => creations.filter((c) => c.creatorId === creator.id),
    [creations, creator.id]
  );

  // Normalize existing or fallback creations into rich Other Showcase items
  const otherItems: Creation[] = useMemo(() => {
    if (rawCreations.length === 0) {
      return CURATED_OTHER_FALLBACKS.map((f, idx) => ({
        id: `fallback-other-${creator.id}-${idx}`,
        creatorId: creator.id,
        title: f.otherCreationName,
        description: f.otherDescription,
        mediaUrl: f.otherImages[0],
        mediaType: 'image',
        category: 'Other',
        style: idx === 0 && creator.artStyle ? creator.artStyle : f.profileArtStyle,
        year: 2025,
        likesCount: 72 + idx * 31,
        createdAt: '2025-02-19',
        featured: idx === 0,
        isOtherShowcase: true,
        profileArtStyle:
          idx === 0 && creator.artStyle ? creator.artStyle : f.profileArtStyle,
        otherCreationName: f.otherCreationName,
        otherImages: f.otherImages,
        otherDescription: f.otherDescription,
      }));
    }

    return rawCreations.map((item, idx) => {
      const fallback = CURATED_OTHER_FALLBACKS[idx % CURATED_OTHER_FALLBACKS.length];
      const images =
        item.otherImages && item.otherImages.length > 0
          ? item.otherImages
          : item.mediaUrl
          ? [item.mediaUrl, ...fallback.otherImages.slice(1, 3)]
          : fallback.otherImages;

      const resolvedArtStyle =
        item.profileArtStyle ||
        creator.artStyle ||
        item.style ||
        fallback.profileArtStyle;
      const resolvedCreationName =
        item.otherCreationName || item.title || fallback.otherCreationName;
      const resolvedDesc =
        item.otherDescription || item.description || fallback.otherDescription;

      return {
        ...item,
        mediaUrl: item.mediaUrl || images[0],
        isOtherShowcase: true,
        profileArtStyle: resolvedArtStyle,
        otherCreationName: resolvedCreationName,
        otherImages: images,
        otherDescription: resolvedDesc,
      };
    });
  }, [rawCreations, creator]);

  // Collect distinct Profile Art Styles for filter bar
  const availableArtStyles = useMemo(() => {
    const set = new Set<string>();
    if (creator.artStyle) set.add(creator.artStyle);
    otherItems.forEach((item) => {
      if (item.profileArtStyle) set.add(item.profileArtStyle);
    });
    PROFILE_ART_STYLE_PRESETS.slice(0, 5).forEach((s) => set.add(s));
    return Array.from(set);
  }, [otherItems, creator.artStyle]);

  const [selectedStyleFilter, setSelectedStyleFilter] = useState<string>('ALL');

  const filteredItems = useMemo(() => {
    if (selectedStyleFilter === 'ALL') return otherItems;
    return otherItems.filter((item) => item.profileArtStyle === selectedStyleFilter);
  }, [otherItems, selectedStyleFilter]);

  // Modal State for Add / Edit Other Showcase
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCreationId, setEditingCreationId] = useState<string | null>(null);

  // Form Fields matching exact prompt specs:
  // 1. Profile Art Style
  // 2. Artwork /Creation Name
  // 3. Images to upload
  // 4. Creation Discription
  const [profileArtStyle, setProfileArtStyle] = useState<string>(defaultCreatorArtStyle);
  const [otherCreationName, setOtherCreationName] = useState<string>('');
  const [otherImages, setOtherImages] = useState<string[]>([]);
  const [otherDescription, setOtherDescription] = useState<string>('');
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
    setProfileArtStyle(defaultCreatorArtStyle);
    setOtherCreationName('');
    setOtherImages([]);
    setOtherDescription('');
    setImageUrlInput('');
    setPostInCircles(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item: Creation) => {
    setEditingCreationId(item.id);
    setProfileArtStyle(item.profileArtStyle || defaultCreatorArtStyle);
    setOtherCreationName(item.otherCreationName || item.title || '');
    setOtherImages(item.otherImages || (item.mediaUrl ? [item.mediaUrl] : []));
    setOtherDescription(item.otherDescription || item.description || '');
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
      setOtherImages((prev) => [...prev, ...compressedList]);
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
    setOtherImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (idx: number) => {
    setOtherImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const broadcastOtherToCircles = (payload: {
    profileArtStyle: string;
    otherCreationName: string;
    otherDescription: string;
    images: string[];
    itemId?: string;
  }) => {
    const regionName = creator.locality || creator.state || creator.country || 'Regional';
    const contentText = `🌟 Special Art & Creation Showcase in Circles (${regionName} & Interdisciplinary Circle)\n• Profile Art Style: ${payload.profileArtStyle}\n• Artwork /Creation Name: ${payload.otherCreationName}\n• Uploaded Images: ${payload.images.length} image${payload.images.length === 1 ? '' : 's'}\n\n${payload.otherDescription}`;

    addPost(
      contentText,
      payload.images[0] || '',
      payload.itemId,
      'c-ind-other',
      `${regionName} → Interdisciplinary & Special Arts Circle`,
      'Other',
      'creation'
    );

    if (payload.itemId) {
      setSharedCircleIds((prev) =>
        prev.includes(payload.itemId!) ? prev : [...prev, payload.itemId!]
      );
    }
    showToast(
      `🌟 Creation "${payload.otherCreationName}" posted in ${regionName} & Interdisciplinary Circles!`
    );
  };

  const handleSaveShowcase = (e: React.FormEvent) => {
    e.preventDefault();
    const finalArtStyle = profileArtStyle.trim() || defaultCreatorArtStyle;
    const finalCreationName =
      otherCreationName.trim() || `${finalArtStyle} Creation`;
    const finalDesc =
      otherDescription.trim() ||
      `${finalCreationName} (${finalArtStyle}) — created by ${creator.artistName || creator.name}.`;
    const finalImages =
      otherImages.length > 0
        ? otherImages
        : [
            'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
          ];

    const creationData: Omit<Creation, 'id' | 'likesCount' | 'createdAt'> = {
      creatorId: creator.id,
      title: finalCreationName,
      description: finalDesc,
      mediaUrl: finalImages[0],
      mediaType: 'image',
      category: 'Other',
      style: finalArtStyle,
      year: 2025,
      featured: true,
      isOtherShowcase: true,
      profileArtStyle: finalArtStyle,
      otherCreationName: finalCreationName,
      otherImages: finalImages,
      otherDescription: finalDesc,
    };

    if (editingCreationId && !editingCreationId.startsWith('fallback-other-')) {
      updateCreation(editingCreationId, creationData);
    } else {
      addCreation(creationData);
    }

    if (postInCircles) {
      broadcastOtherToCircles({
        profileArtStyle: finalArtStyle,
        otherCreationName: finalCreationName,
        otherDescription: finalDesc,
        images: finalImages,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Showcase Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-2xl border border-teal-500/25 bg-gradient-to-br from-slate-950 via-teal-950/25 to-slate-900 p-6 shadow-xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-teal-300 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-teal-400" />
              Other Discipline Showcase • {defaultCreatorArtStyle}
            </div>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {creator.artistName || creator.name} — Special & Interdisciplinary Creations
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Featuring Profile Art Style, Artwork /Creation Name, multi-image galleries, and Creation Discription.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-center">
              <div className="text-lg font-bold text-teal-300">{otherItems.length}</div>
              <div className="text-xs font-medium tracking-wider text-slate-400 uppercase">
                Creations
              </div>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-900/40 transition hover:from-teal-500 hover:to-emerald-500"
              >
                <Plus className="h-4 w-4" />
                Add Creation Showcase
              </button>
            )}
          </div>
        </div>

        {/* Profile Art Style Filter Bar */}
        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Filter by Profile Art Style
            </span>
            {selectedStyleFilter !== 'ALL' && (
              <button
                type="button"
                onClick={() => setSelectedStyleFilter('ALL')}
                className="text-xs font-medium text-teal-400 hover:text-teal-300"
              >
                Reset Filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedStyleFilter('ALL')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                selectedStyleFilter === 'ALL'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              All Art Styles ({otherItems.length})
            </button>
            {availableArtStyles.map((styleName) => {
              const count = otherItems.filter(
                (item) => item.profileArtStyle === styleName
              ).length;
              const isSelected = selectedStyleFilter === styleName;
              return (
                <button
                  key={styleName}
                  type="button"
                  onClick={() => setSelectedStyleFilter(styleName)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? 'bg-teal-600 text-white shadow-sm'
                      : count > 0
                      ? 'border border-teal-500/30 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  <span>{styleName}</span>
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

      {/* Other Discipline Showcase Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-12 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-teal-400/60" />
          <h3 className="mt-3 text-lg font-semibold text-white">
            No Creations in &ldquo;{selectedStyleFilter}&rdquo; Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-400">
            Select another Profile Art Style filter above or add a new Creation Showcase.
          </p>
          {isOwnProfile && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500"
            >
              <Plus className="h-4 w-4" />
              Add Creation Showcase
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const images =
              item.otherImages && item.otherImages.length > 0
                ? item.otherImages
                : [item.mediaUrl];
            const isLiked = likedCreationIds.includes(item.id);
            const isShared = sharedCircleIds.includes(item.id);

            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/90 shadow-lg transition hover:border-teal-500/40"
              >
                {/* Hero Image with Gallery Counter & Profile Art Style Badge */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
                  <img
                    src={resolveSafeImageUrl(images[0])}
                    alt={item.otherCreationName || item.title}
                    className="h-full w-full cursor-pointer object-cover transition duration-500 group-hover:scale-105"
                    onClick={() => {
                      setLightboxItem(item);
                      setLightboxImageIndex(0);
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                  {/* Top Badges: Profile Art Style */}
                  <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-teal-400/40 bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-teal-300 backdrop-blur-md">
                      <Palette className="h-3.5 w-3.5 text-teal-400" />
                      {item.profileArtStyle}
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
                        <Images className="h-3.5 w-3.5 text-teal-400" />
                        {images.length} {images.length === 1 ? 'Image' : 'Images'}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Title overlay */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="text-xs font-semibold tracking-wider text-teal-300 uppercase">
                      Artwork /Creation Name
                    </div>
                    <h3 className="text-lg font-bold text-white sm:text-xl">
                      {item.otherCreationName || item.title}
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
                        className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-white/15 transition hover:border-teal-400"
                      >
                        <img
                          src={resolveSafeImageUrl(imgUrl)}
                          alt={`${item.otherCreationName} view ${idx + 1}`}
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
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-teal-400 hover:text-teal-300 whitespace-nowrap px-2"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Inspect Creation
                    </button>
                  </div>
                )}

                {/* Structured Details & Creation Discription */}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    {/* Structured Spec Grid */}
                    <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-white/10 bg-slate-950/70 p-3.5 sm:grid-cols-2">
                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                          <Palette className="h-3 w-3 text-teal-400" />
                          Profile Art Style
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-teal-200">
                          {item.profileArtStyle}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-1 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                          <Layers className="h-3 w-3 text-emerald-400" />
                          Artwork /Creation Name
                        </div>
                        <div className="mt-0.5 text-xs font-semibold text-white">
                          {item.otherCreationName || item.title}
                        </div>
                      </div>
                    </div>

                    {/* Creation Discription */}
                    <div className="rounded-xl border border-white/5 bg-slate-950/40 p-3.5">
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-400 uppercase">
                        <FileText className="h-3 w-3 text-teal-400" />
                        Creation Discription
                      </div>
                      <p className="text-sm leading-relaxed text-slate-300">
                        {item.otherDescription || item.description}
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
                          broadcastOtherToCircles({
                            profileArtStyle:
                              item.profileArtStyle || defaultCreatorArtStyle,
                            otherCreationName: item.otherCreationName || item.title,
                            otherDescription: item.otherDescription || item.description,
                            images,
                            itemId: item.id,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          isShared
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                            : 'border border-teal-500/30 bg-teal-500/10 text-teal-200 hover:bg-teal-500/20'
                        }`}
                      >
                        {isShared ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                            Posted in Circles
                          </>
                        ) : (
                          <>
                            <Share2 className="h-3.5 w-3.5 text-teal-400" />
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
                          title="Edit Creation Showcase"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        {!item.id.startsWith('fallback-other-') && (
                          <button
                            type="button"
                            onClick={() => deleteCreation(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                            title="Delete Creation Showcase"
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

      {/* Add / Edit Other Discipline Showcase Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-8 w-full max-w-2xl rounded-2xl border border-teal-500/30 bg-slate-900 p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/20 border border-teal-500/30">
                  <Sparkles className="h-5 w-5 text-teal-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {editingCreationId
                      ? 'Edit Other Discipline Creation'
                      : 'Add Other Discipline Showcase'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Profile Art Style • Artwork /Creation Name • Images to upload • Creation Discription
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
              {/* 1. Profile Art Style */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-teal-300 uppercase">
                  1. Profile Art Style *
                </label>
                <input
                  type="text"
                  required
                  value={profileArtStyle}
                  onChange={(e) => setProfileArtStyle(e.target.value)}
                  placeholder="Enter your Profile Art Style (e.g., Shadow Puppetry, Calligraphy, Botanical Land Art...)"
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {creator.artStyle && (
                    <button
                      type="button"
                      onClick={() => setProfileArtStyle(creator.artStyle!)}
                      className="rounded-md border border-teal-500/40 bg-teal-500/15 px-2.5 py-0.5 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                    >
                      ★ My Profile Style: {creator.artStyle}
                    </button>
                  )}
                  {PROFILE_ART_STYLE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setProfileArtStyle(preset)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300 hover:border-teal-500/40 hover:text-teal-200"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Artwork /Creation Name */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  2. Artwork /Creation Name *
                </label>
                <input
                  type="text"
                  required
                  value={otherCreationName}
                  onChange={(e) => setOtherCreationName(e.target.value)}
                  placeholder="e.g., Aranya Kanda Shadow Lanterns, Devanagari Gold-Leaf Folio..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_CREATION_NAMES.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setOtherCreationName(sample)}
                      className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300 hover:border-teal-500/40 hover:text-teal-200"
                    >
                      + {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Images to upload */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                    3. Images to Upload (One or More Images) *
                  </label>
                  <span className="text-xs text-teal-400 font-medium">
                    {otherImages.length} {otherImages.length === 1 ? 'image' : 'images'} selected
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
                    className="inline-flex items-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-3.5 py-2 text-xs font-semibold text-teal-200 hover:bg-teal-500/25"
                  >
                    <Upload className="h-4 w-4 text-teal-400" />
                    {isUploadingImage ? 'Processing Images...' : 'Upload Creation Images'}
                  </button>

                  <div className="flex flex-1 items-center gap-1.5 min-w-[220px]">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste an image URL..."
                      className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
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

                {/* Quick Curated Photo Packs */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SAMPLE_OTHER_IMAGE_PACKS.map((pack) => (
                    <button
                      key={pack.label}
                      type="button"
                      onClick={() =>
                        setOtherImages((prev) =>
                          Array.from(new Set([...prev, ...pack.images]))
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-500/25 bg-teal-500/10 px-2.5 py-1 text-xs font-medium text-teal-200 hover:bg-teal-500/20"
                    >
                      <Sparkles className="h-3 w-3 text-teal-400" />
                      {pack.label}
                    </button>
                  ))}
                </div>

                {/* Preview Selected Images */}
                {otherImages.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                    {otherImages.map((img, i) => (
                      <div
                        key={i}
                        className="group relative aspect-video overflow-hidden rounded-xl border border-white/15 bg-slate-950"
                      >
                        <img
                          src={resolveSafeImageUrl(img)}
                          alt={`Creation upload ${i + 1}`}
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

              {/* 4. Creation Discription */}
              <div>
                <label className="block text-xs font-semibold tracking-wider text-slate-300 uppercase">
                  4. Creation Discription *
                </label>
                <textarea
                  rows={4}
                  required
                  value={otherDescription}
                  onChange={(e) => setOtherDescription(e.target.value)}
                  placeholder="Describe the concept, artistic process, materials or mediums used, and cultural or personal story behind this creation..."
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-teal-500 focus:outline-none"
                />
              </div>

              {/* Post in Circles Option */}
              <div className="flex items-center justify-between rounded-xl border border-teal-500/30 bg-teal-500/10 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="h-5 w-5 text-teal-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">
                      Post Creation Showcase in Circles
                    </div>
                    <div className="text-xs text-slate-300">
                      Automatically share this creation with regional & Interdisciplinary Circles
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postInCircles}
                  onChange={(e) => setPostInCircles(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-slate-900 text-teal-600 focus:ring-teal-500"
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
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-teal-900/40 hover:from-teal-500 hover:to-emerald-500"
                >
                  <Check className="h-4 w-4" />
                  {editingCreationId ? 'Save Creation Changes' : 'Publish Creation Showcase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox for Other Creation Images */}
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
                  lightboxItem.otherImages && lightboxItem.otherImages.length > 0
                    ? lightboxItem.otherImages
                    : [lightboxItem.mediaUrl];
                const currentImg = imgs[lightboxImageIndex % imgs.length];
                return (
                  <>
                    <img
                      src={resolveSafeImageUrl(currentImg)}
                      alt={lightboxItem.otherCreationName || lightboxItem.title}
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

            {/* Right Creation Details Sidebar */}
            <div className="flex w-full flex-col justify-between border-t border-white/10 bg-slate-900 p-6 lg:w-96 lg:border-l lg:border-t-0">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-md border border-teal-400/30 bg-teal-500/10 px-2.5 py-1 text-xs font-semibold text-teal-300">
                  <Palette className="h-3.5 w-3.5 text-teal-400" />
                  {lightboxItem.profileArtStyle}
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Artwork /Creation Name
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {lightboxItem.otherCreationName || lightboxItem.title}
                  </h3>
                </div>

                <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-950/80 p-3.5 text-xs">
                  <div>
                    <span className="text-slate-400 block">Profile Art Style:</span>
                    <span className="font-semibold text-teal-300">
                      {lightboxItem.profileArtStyle}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Uploaded Images:</span>
                    <span className="font-semibold text-white">
                      {lightboxItem.otherImages?.length || 1} Creation Image
                      {(lightboxItem.otherImages?.length || 1) === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                    Creation Discription
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-300">
                    {lightboxItem.otherDescription || lightboxItem.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    broadcastOtherToCircles({
                      profileArtStyle:
                        lightboxItem.profileArtStyle || defaultCreatorArtStyle,
                      otherCreationName:
                        lightboxItem.otherCreationName || lightboxItem.title,
                      otherDescription:
                        lightboxItem.otherDescription || lightboxItem.description,
                      images:
                        lightboxItem.otherImages && lightboxItem.otherImages.length > 0
                          ? lightboxItem.otherImages
                          : [lightboxItem.mediaUrl],
                      itemId: lightboxItem.id,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg hover:from-teal-500 hover:to-emerald-500"
                >
                  <Share2 className="h-4 w-4" />
                  Post Creation in Circles
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
