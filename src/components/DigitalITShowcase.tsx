import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Cpu,
  Calendar,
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
  Award,
  Layers,
  Sparkles,
  FileText,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface DigitalITShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const DIGITAL_IT_TYPES = [
  'Digital Illustration & Painting',
  'AI Art & Generative Art',
  '3D Art & CGI',
  'Animation, Motion Graphics & VFX',
  'Creative Coding & Computational Art',
  'UI/UX & Interface Design',
  'AR/VR & Immersive Art',
  'Game Art & Virtual Worlds',
  'Digital Photography & Photo Manipulation',
  'Digital Music & Sound Design',
  'Web-Based & Interactive Art',
] as const;

export type DigitalITCategoryType = (typeof DIGITAL_IT_TYPES)[number];

const CREATION_YEARS = Array.from({ length: 33 }, (_, i) => String(2027 - i));

const RECOGNITION_PRESETS = [
  'Awwwards Site of the Day',
  'Featured on Behance',
  'ArtStation Staff Pick',
  'Red Dot Design Award',
  'SIGGRAPH Official Selection',
  'IndieCade Finalist',
];

const CURATED_DIGITAL_FALLBACKS: Array<{
  title: string;
  digitalITType: DigitalITCategoryType;
  digitalDescription: string;
  digitalYear: string;
  digitalRecognition: string;
  digitalImages: string[];
}> = [
  {
    title: 'Neo-Dravidian Cyber Temple — Real-Time Unreal Engine 5 Environment',
    digitalITType: '3D Art & CGI',
    digitalDescription:
      'Procedural 3D architectural reconstruction blending Chola granite temple mandapas with volumetric neon shaders, Nanite displacement meshes, and real-time Lumen global illumination.',
    digitalYear: '2025',
    digitalRecognition: 'ArtStation Staff Pick · Unreal Engine Spotlight 2025',
    digitalImages: [
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1614729939124-032f0b56c9ce?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    title: 'Raga Synth — Generative Audio-Reactive Shader System',
    digitalITType: 'Creative Coding & Computational Art',
    digitalDescription:
      'Interactive WebGL / GLSL particle topography driven by live Carnatic and Hindustani pitch-tracking frequencies, translating microtonal gamakas into fluid sacred geometry.',
    digitalYear: '2025',
    digitalRecognition: 'Awwwards Honorable Mention · Creative Applications Featured',
    digitalImages: [
      'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    title: 'KalaKosh — Multilingual Craft Heritage Design System & Spatial UI',
    digitalITType: 'UI/UX & Interface Design',
    digitalDescription:
      'Comprehensive tactile interface and variable Devanagari-Tamil typographic design system built for archiving indigenous Indian handloom weaves with interactive 3D yarn inspection.',
    digitalYear: '2024',
    digitalRecognition: 'Featured on Behance · India Design Mark Nominee',
    digitalImages: [
      'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1559028012-481c04fa702d?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

export const DigitalITShowcase: React.FC<DigitalITShowcaseProps> = ({ creator, isOwnProfile, hideTopCard = false }) => {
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

  // Filter state
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [circlePostToast, setCirclePostToast] = useState<string | null>(null);

  // Create Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [digitalTypeInput, setDigitalTypeInput] = useState<string>(DIGITAL_IT_TYPES[0]);
  const [descriptionInput, setDescriptionInput] = useState('');
  const [yearInput, setYearInput] = useState('2025');
  const [recognitionInput, setRecognitionInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [postToCircles, setPostToCircles] = useState(true);

  // Edit Modal State
  const [editingCreation, setEditingCreation] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDigitalType, setEditDigitalType] = useState<string>(DIGITAL_IT_TYPES[0]);
  const [editDescription, setEditDescription] = useState('');
  const [editYear, setEditYear] = useState('2025');
  const [editRecognition, setEditRecognition] = useState('');
  const [editImageUrlInput, setEditImageUrlInput] = useState('');
  const [editImages, setEditImages] = useState<string[]>([]);
  const [isEditUploading, setIsEditUploading] = useState(false);

  // Lightbox State
  const [lightboxState, setLightboxState] = useState<{
    creationTitle: string;
    digitalITType: string;
    year: string;
    recognition?: string;
    description: string;
    photos: string[];
    currentIndex: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Primary regional Digital/IT circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    const stateName = creator.state || 'Karnataka';
    const locName = creator.locality || creator.cityVillage || creator.district || stateName;
    return [
      { id: 'c-ind-digital', name: 'India → Digital/IT & Generative Art Circle' },
      { id: 'c-reg-digital', name: `${stateName} → 3D, CGI & Creative Coding Guild` },
      { id: 'c-city-digital', name: `${locName} → UI/UX & Interactive Media Collective` },
    ];
  }, [creator.state, creator.locality, creator.cityVillage, creator.district]);

  // Gather creator's Digital/IT showcase items
  const rawCreatorCreations = useMemo(
    () => creations.filter((c) => c.creatorId === creator.id),
    [creations, creator.id]
  );

  const digitalCreations: Creation[] = useMemo(() => {
    const explicitDigital = rawCreatorCreations.filter(
      (c) =>
        c.isDigitalITShowcase ||
        c.category === 'Digital/IT' ||
        Boolean(c.digitalITType) ||
        (c.digitalImages && c.digitalImages.length > 0)
    );

    if (explicitDigital.length > 0) {
      return explicitDigital.map((c, idx) => {
        const fallback = CURATED_DIGITAL_FALLBACKS[idx % CURATED_DIGITAL_FALLBACKS.length];
        const photos =
          c.digitalImages && c.digitalImages.length > 0
            ? c.digitalImages
            : c.mediaUrl
            ? [c.mediaUrl, ...fallback.digitalImages.slice(1, 3)]
            : fallback.digitalImages;

        return {
          ...c,
          isDigitalITShowcase: true,
          digitalITType: c.digitalITType || c.style || fallback.digitalITType,
          digitalDescription: c.digitalDescription || c.description || fallback.digitalDescription,
          digitalYear: c.digitalYear || (c.year ? String(c.year) : fallback.digitalYear),
          digitalRecognition:
            c.digitalRecognition !== undefined ? c.digitalRecognition : fallback.digitalRecognition,
          digitalImages: photos,
          mediaUrl: c.mediaUrl || photos[0],
        };
      });
    }

    if (rawCreatorCreations.length > 0) {
      return rawCreatorCreations.map((c, idx) => {
        const fallback = CURATED_DIGITAL_FALLBACKS[idx % CURATED_DIGITAL_FALLBACKS.length];
        const photos =
          c.digitalImages && c.digitalImages.length > 0
            ? c.digitalImages
            : c.mediaUrl
            ? [c.mediaUrl, ...fallback.digitalImages.slice(1, 3)]
            : fallback.digitalImages;

        return {
          ...c,
          isDigitalITShowcase: true,
          digitalITType: c.digitalITType || fallback.digitalITType,
          digitalDescription: c.digitalDescription || c.description || fallback.digitalDescription,
          digitalYear: c.digitalYear || (c.year ? String(c.year) : fallback.digitalYear),
          digitalRecognition:
            c.digitalRecognition !== undefined ? c.digitalRecognition : fallback.digitalRecognition,
          digitalImages: photos,
          mediaUrl: c.mediaUrl || photos[0],
        };
      });
    }

    // Curated fallback items for Digital/IT profiles without custom creations yet
    return CURATED_DIGITAL_FALLBACKS.map((fb, idx) => ({
      id: `digital-it-showcase-${creator.id}-${idx + 1}`,
      creatorId: creator.id,
      title: fb.title,
      description: fb.digitalDescription,
      mediaUrl: fb.digitalImages[0],
      mediaType: 'image',
      category: 'Digital/IT',
      style: fb.digitalITType,
      year: Number(fb.digitalYear) || 2025,
      likesCount: 145 + idx * 42,
      createdAt: '2025-02-14',
      featured: idx === 0,
      isDigitalITShowcase: true,
      digitalITType: fb.digitalITType,
      digitalDescription: fb.digitalDescription,
      digitalYear: fb.digitalYear,
      digitalRecognition: fb.digitalRecognition,
      digitalImages: fb.digitalImages,
    }));
  }, [rawCreatorCreations, creator]);

  const filteredCreations = useMemo(() => {
    if (selectedTypeFilter === 'All') return digitalCreations;
    return digitalCreations.filter(
      (c) => (c.digitalITType || '').toLowerCase() === selectedTypeFilter.toLowerCase()
    );
  }, [digitalCreations, selectedTypeFilter]);

  // Helper to broadcast Digital/IT Showcase to Circles
  const broadcastDigitalShowcaseToCircles = (
    item: {
      title: string;
      digitalITType: string;
      digitalDescription: string;
      digitalYear: string;
      digitalRecognition?: string;
      digitalImages: string[];
    },
    creationId?: string
  ) => {
    const coverImg = item.digitalImages[0] || '';
    const recognitionLine = item.digitalRecognition
      ? ` · 🏆 Recognition: ${item.digitalRecognition}`
      : '';

    primaryCircles.forEach((circle) => {
      addPost(
        `💻 New Digital/IT Showcase by ${creator.artistName || creator.name}: "${item.title}" (${item.digitalITType} · Year: ${item.digitalYear}${recognitionLine}) with ${item.digitalImages.length} uploaded image${
          item.digitalImages.length > 1 ? 's' : ''
        }. ${item.digitalDescription}`,
        coverImg,
        creationId,
        circle.id,
        circle.name,
        'Digital/IT',
        'creation'
      );
    });

    const circleNames = primaryCircles.map((c) => c.name).join(', ');
    setCirclePostToast(`Posted to Circles: ${circleNames}`);
    showToast(`💻 "${item.title}" broadcast across your Digital/IT Circles!`);
    setTimeout(() => setCirclePostToast(null), 4000);
  };

  // Multi-image upload handler (Create Modal)
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadError('');
    setIsUploading(true);
    try {
      const processed: string[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const compressedDataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        processed.push(compressedDataUrl);
      }
      if (processed.length > 0) {
        setUploadedImages((prev) => [...prev, ...processed]);
      }
    } catch {
      setUploadError('Could not process one or more images. Please try standard JPG/PNG/WebP files.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Multi-image upload handler (Edit Modal)
  const handleEditFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setIsEditUploading(true);
    try {
      const processed: string[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const compressedDataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        processed.push(compressedDataUrl);
      }
      if (processed.length > 0) {
        setEditImages((prev) => [...prev, ...processed]);
      }
    } finally {
      setIsEditUploading(false);
      if (editFileInputRef.current) editFileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setUploadedImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setUploadError('');
  };

  const handleAddEditImageUrl = () => {
    const trimmed = editImageUrlInput.trim();
    if (!trimmed) return;
    setEditImages((prev) => [...prev, trimmed]);
    setEditImageUrlInput('');
  };

  // Create Digital/IT Showcase submission
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError('');

    const finalDescription = descriptionInput.trim();
    if (!finalDescription) {
      setUploadError('Please enter a Description for your Digital/IT showcase.');
      return;
    }

    const finalImages =
      uploadedImages.length > 0
        ? uploadedImages
        : imageUrlInput.trim()
        ? [imageUrlInput.trim()]
        : [];

    if (finalImages.length === 0) {
      setUploadError('Please upload at least one image (or add an image URL).');
      return;
    }

    const finalYear = yearInput.trim() || String(new Date().getFullYear());
    const finalRecognition = recognitionInput.trim();
    const finalTitle =
      titleInput.trim() || `${digitalTypeInput} (${finalYear})`;

    addCreation({
      creatorId: creator.id,
      title: finalTitle,
      description: finalDescription,
      mediaUrl: finalImages[0],
      mediaType: 'image',
      category: 'Digital/IT',
      style: digitalTypeInput,
      year: Number(finalYear) || new Date().getFullYear(),
      featured: true,
      isDigitalITShowcase: true,
      digitalITType: digitalTypeInput,
      digitalDescription: finalDescription,
      digitalImages: finalImages,
      digitalYear: finalYear,
      digitalRecognition: finalRecognition,
    });

    if (postToCircles) {
      broadcastDigitalShowcaseToCircles({
        title: finalTitle,
        digitalITType: digitalTypeInput,
        digitalDescription: finalDescription,
        digitalYear: finalYear,
        digitalRecognition: finalRecognition,
        digitalImages: finalImages,
      });
    }

    // Reset & close
    setTitleInput('');
    setDigitalTypeInput(DIGITAL_IT_TYPES[0]);
    setDescriptionInput('');
    setYearInput('2025');
    setRecognitionInput('');
    setImageUrlInput('');
    setUploadedImages([]);
    setShowPostModal(false);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: Creation) => {
    setEditingCreation(item);
    setEditTitle(item.title || '');
    setEditDigitalType(item.digitalITType || DIGITAL_IT_TYPES[0]);
    setEditDescription(item.digitalDescription || item.description || '');
    setEditYear(item.digitalYear || (item.year ? String(item.year) : '2025'));
    setEditRecognition(item.digitalRecognition || '');
    setEditImages(
      item.digitalImages && item.digitalImages.length > 0
        ? item.digitalImages
        : item.mediaUrl
        ? [item.mediaUrl]
        : []
    );
    setEditImageUrlInput('');
  };

  // Save Edit Modal
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCreation) return;

    const finalDescription = editDescription.trim();
    const finalImages =
      editImages.length > 0
        ? editImages
        : editImageUrlInput.trim()
        ? [editImageUrlInput.trim()]
        : editingCreation.digitalImages || [editingCreation.mediaUrl];
    const finalYear = editYear.trim() || '2025';
    const finalRecognition = editRecognition.trim();
    const finalTitle =
      editTitle.trim() || `${editDigitalType} (${finalYear})`;

    updateCreation(editingCreation.id, {
      title: finalTitle,
      description: finalDescription,
      mediaUrl: finalImages[0],
      category: 'Digital/IT',
      style: editDigitalType,
      year: Number(finalYear) || 2025,
      isDigitalITShowcase: true,
      digitalITType: editDigitalType,
      digitalDescription: finalDescription,
      digitalImages: finalImages,
      digitalYear: finalYear,
      digitalRecognition: finalRecognition,
    });

    setEditingCreation(null);
  };

  // Copy shareable link
  const handleCopyShareLink = (item: Creation) => {
    const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?creator=${creator.id}&showcase=${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const totalImagesCount = useMemo(
    () =>
      digitalCreations.reduce(
        (acc, item) => acc + (item.digitalImages ? item.digitalImages.length : 1),
        0
      ),
    [digitalCreations]
  );

  const recognizedCount = useMemo(
    () =>
      digitalCreations.filter(
        (item) => item.digitalRecognition && item.digitalRecognition.trim().length > 0
      ).length,
    [digitalCreations]
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification for Circle Posting */}
      {circlePostToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 border border-cyan-500/40 text-cyan-200 shadow-2xl backdrop-blur-xl animate-fade-in">
          <Globe2 className="w-5 h-5 text-cyan-400 shrink-0" />
          <span className="text-sm font-semibold">{circlePostToast}</span>
        </div>
      )}

      {/* Digital/IT Discipline Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-slate-900/95 via-cyan-950/35 to-indigo-950/50 p-6 sm:p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-semibold tracking-wide uppercase">
              <Cpu className="w-3.5 h-3.5" />
              <span>Digital / IT Discipline Showcase</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {creator.artistName || creator.name} — Digital &amp; Computational Portfolio
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore curated works across Digital Illustration &amp; Painting, AI &amp; Generative Art,
              3D Art &amp; CGI, Animation &amp; VFX, Creative Coding, UI/UX Design, AR/VR, Game Art,
              Digital Photography, Digital Music &amp; Sound Design, and Web-Based Interactive Art.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-2.5 bg-slate-900/75 border border-white/10 rounded-2xl p-3">
              <div className="px-2.5 text-center">
                <div className="text-lg font-extrabold text-white">{digitalCreations.length}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Projects</div>
              </div>
              <div className="px-2.5 text-center border-x border-white/10">
                <div className="text-lg font-extrabold text-cyan-400">{totalImagesCount}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Renders</div>
              </div>
              <div className="px-2.5 text-center">
                <div className="text-lg font-extrabold text-amber-400">{recognizedCount}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Recognized</div>
              </div>
            </div>

            {isOwnProfile && (
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Digital/IT Showcase</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills (All + 11 Digital/IT Types) */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedTypeFilter('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedTypeFilter === 'All'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
              }`}
            >
              All Types ({digitalCreations.length})
            </button>
            {DIGITAL_IT_TYPES.map((typeOption) => {
              const count = digitalCreations.filter(
                (c) => (c.digitalITType || '').toLowerCase() === typeOption.toLowerCase()
              ).length;
              return (
                <button
                  key={typeOption}
                  onClick={() => setSelectedTypeFilter(typeOption)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTypeFilter === typeOption
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/25'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
                  }`}
                >
                  {typeOption}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Digital/IT Showcase Cards Grid */}
      {filteredCreations.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-12 text-center space-y-4">
          <Cpu className="w-12 h-12 text-cyan-400 mx-auto opacity-80" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">
              No Digital/IT works in &ldquo;{selectedTypeFilter}&rdquo; yet
            </h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Switch the filter above or publish a new Digital/IT creation with images, year of creation,
              and recognition details.
            </p>
          </div>
          {isOwnProfile && (
            <button
              onClick={() => {
                if (selectedTypeFilter !== 'All') {
                  setDigitalTypeInput(selectedTypeFilter);
                }
                setShowPostModal(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Digital/IT Creation</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCreations.map((item) => {
            const photos =
              item.digitalImages && item.digitalImages.length > 0
                ? item.digitalImages
                : [item.mediaUrl];
            const isLiked = likedCreationIds.includes(item.id);
            const isCustomItem = rawCreatorCreations.some((rc) => rc.id === item.id);
            const digitalType = item.digitalITType || item.style || DIGITAL_IT_TYPES[0];
            const creationYear = item.digitalYear || (item.year ? String(item.year) : '2025');
            const recognition = item.digitalRecognition || '';
            const descriptionText = item.digitalDescription || item.description || '';

            return (
              <div
                key={item.id}
                className="group rounded-3xl border border-white/10 bg-slate-900/80 hover:border-cyan-500/40 overflow-hidden shadow-xl transition-all flex flex-col"
              >
                {/* Cover Image & Badges */}
                <div
                  onClick={() =>
                    setLightboxState({
                      creationTitle: item.title,
                      digitalITType: digitalType,
                      year: creationYear,
                      recognition,
                      description: descriptionText,
                      photos,
                      currentIndex: 0,
                    })
                  }
                  className="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden cursor-pointer"
                >
                  <img
                    src={resolveSafeImageUrl(photos[0])}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="
                    absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent
                  " />

                  {/* Top Left: Select Type Badge */}
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 border border-cyan-400/40 text-cyan-300 text-xs font-bold backdrop-blur-md">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      {digitalType}
                    </span>
                  </div>

                  {/* Top Right: Year & Multi-Image Count */}
                  <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/85 border border-white/15 text-slate-200 text-xs font-bold backdrop-blur-md">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                      {creationYear}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/85 border border-white/15 text-slate-200 text-xs font-bold backdrop-blur-md">
                      <Images className="w-3.5 h-3.5 text-indigo-400" />
                      {photos.length} {photos.length === 1 ? 'Image' : 'Images'}
                    </span>
                  </div>

                  {/* Bottom Title Overlay */}
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-white leading-snug line-clamp-1">
                        {item.title}
                      </h3>
                      {recognition && (
                        <div className="mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                          <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="line-clamp-1">{recognition}</span>
                        </div>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md shrink-0">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </span>
                  </div>
                </div>

                {/* Card Body: Structured Specification Grid + Description + Multi-image Strip */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    {/* 4-Field Specification Grid */}
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-slate-950/70 border border-white/10 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Select Type
                        </span>
                        <span className="font-bold text-cyan-300 line-clamp-1" title={digitalType}>
                          {digitalType}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Year of Creation
                        </span>
                        <span className="font-bold text-white">{creationYear}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Uploaded Images
                        </span>
                        <span className="font-bold text-indigo-300">
                          {photos.length} High-Res {photos.length === 1 ? 'Visual' : 'Visuals'}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Recognition (if any)
                        </span>
                        <span
                          className={`font-bold line-clamp-1 ${
                            recognition ? 'text-amber-300' : 'text-slate-500'
                          }`}
                          title={recognition || 'None specified'}
                        >
                          {recognition || '—'}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-cyan-400" />
                          Description
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                        {descriptionText}
                      </p>
                    </div>

                    {/* Multi-Image Thumbnail Strip */}
                    {photos.length > 1 && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                          Project Gallery ({photos.length} Images)
                        </span>
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {photos.map((imgUrl, idx) => (
                            <button
                              key={`${item.id}-thumb-${idx}`}
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  creationTitle: item.title,
                                  digitalITType: digitalType,
                                  year: creationYear,
                                  recognition,
                                  description: descriptionText,
                                  photos,
                                  currentIndex: idx,
                                })
                              }
                              className="relative h-14 w-20 rounded-xl overflow-hidden border border-white/15 hover:border-cyan-400 shrink-0 transition-all cursor-pointer group/thumb"
                            >
                              <img
                                src={resolveSafeImageUrl(imgUrl)}
                                alt={`${item.title} ${idx + 1}`}
                                className="w-full h-full object-cover group-hover/thumb:scale-110 transition-transform"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleLikeCreation(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isLiked
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                            : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-white/10'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`} />
                        <span>{item.likesCount + (isLiked ? 1 : 0)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyShareLink(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-white/10 transition-all cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-300">Link Copied</span>
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Share</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          broadcastDigitalShowcaseToCircles({
                            title: item.title,
                            digitalITType: digitalType,
                            digitalDescription: descriptionText,
                            digitalYear: creationYear,
                            digitalRecognition: recognition,
                            digitalImages: photos,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 text-xs font-semibold border border-cyan-500/30 transition-all cursor-pointer"
                        title="Broadcast this Digital/IT work to regional Circles"
                      >
                        <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Post in Circles</span>
                      </button>
                    </div>

                    {isOwnProfile && isCustomItem && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all cursor-pointer"
                          title="Edit Digital/IT Showcase"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCreation(item.id)}
                          className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-all cursor-pointer"
                          title="Delete Digital/IT Showcase"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* CREATE DIGITAL/IT SHOWCASE MODAL                                      */}
      {/* ===================================================================== */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-cyan-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    New Digital/IT Discipline Showcase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Select type, add description, upload images, year of creation, and recognition if any
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
              {uploadError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-medium">
                  {uploadError}
                </div>
              )}

              {/* 1. Select Type (11 Digital/IT Categories) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                  1. Select Type *
                </label>
                <select
                  value={digitalTypeInput}
                  onChange={(e) => setDigitalTypeInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-cyan-400"
                >
                  {DIGITAL_IT_TYPES.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-48 overflow-y-auto pr-1">
                  {DIGITAL_IT_TYPES.map((typeOption) => {
                    const active = digitalTypeInput === typeOption;
                    return (
                      <button
                        key={typeOption}
                        type="button"
                        onClick={() => setDigitalTypeInput(typeOption)}
                        className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-sm'
                            : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="truncate">{typeOption}</span>
                        {active && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Project / Artwork Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project / Artwork Title (Optional)
                </label>
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  placeholder={`e.g., ${digitalTypeInput} Study`}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* 2. Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                  2. Description *
                </label>
                <textarea
                  rows={4}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  placeholder="Describe your concept, creative process, software/tools used, shaders, interactive mechanics, or design architecture..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              {/* 3. Upload Images (Multiple Images) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                    3. Upload Images (One or More Visuals) *
                  </label>
                  <span className="text-xs text-slate-400">
                    {uploadedImages.length} {uploadedImages.length === 1 ? 'image' : 'images'} attached
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFilesSelected}
                  className="hidden"
                />

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-cyan-400/50 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-cyan-400" />
                    <span>
                      {isUploading ? 'Processing Images...' : 'Upload Images from Device'}
                    </span>
                  </button>

                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-xs focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-bold border border-white/10 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {uploadedImages.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-2">
                    {uploadedImages.map((img, idx) => (
                      <div
                        key={`upload-preview-${idx}`}
                        className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-slate-950 group"
                      >
                        <img src={resolveSafeImageUrl(img)} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-slate-950/85 text-rose-400 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-cyan-500 text-slate-950 text-xs font-extrabold uppercase">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Year of Creation & 5. Recognition if any */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                    4. Year of Creation *
                  </label>
                  <select
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-cyan-400"
                  >
                    {CREATION_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                    5. Recognition (if any)
                  </label>
                  <input
                    type="text"
                    value={recognitionInput}
                    onChange={(e) => setRecognitionInput(e.target.value)}
                    placeholder="e.g., Awwwards SOTD, Behance Featured, Festival Official Selection..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Quick Recognition Presets */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-400 block">
                  Quick Recognition tags (click to append):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {RECOGNITION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setRecognitionInput((prev) =>
                          prev ? (prev.includes(preset) ? prev : `${prev} · ${preset}`) : preset
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-amber-300 text-xs font-medium border border-amber-500/25 cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto-Broadcast to Circles Toggle */}
              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-cyan-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Post in Regional &amp; Digital/IT Circles
                    </span>
                    <span className="text-xs text-slate-400">
                      Automatically share this Digital/IT showcase with community Circles
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postToCircles}
                  onChange={(e) => setPostToCircles(e.target.checked)}
                  className="h-4 w-4 accent-cyan-400 rounded"
                />
              </label>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Publish Digital/IT Showcase</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* EDIT DIGITAL/IT SHOWCASE MODAL                                        */}
      {/* ===================================================================== */}
      {editingCreation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-cyan-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    Edit Digital/IT Showcase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Update type, description, images, year of creation, or recognition
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCreation(null)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-5">
              {/* 1. Select Type */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                  1. Select Type *
                </label>
                <select
                  value={editDigitalType}
                  onChange={(e) => setEditDigitalType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-cyan-400"
                >
                  {DIGITAL_IT_TYPES.map((typeOption) => (
                    <option key={typeOption} value={typeOption}>
                      {typeOption}
                    </option>
                  ))}
                </select>
              </div>

              {/* Project Title */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                  Project / Artwork Title
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* 2. Description */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                  2. Description *
                </label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-cyan-400"
                  required
                />
              </div>

              {/* 3. Upload Images */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                  3. Upload Images ({editImages.length})
                </label>
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleEditFilesSelected}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => editFileInputRef.current?.click()}
                    disabled={isEditUploading}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed border-cyan-400/50 bg-cyan-500/10 text-cyan-200 text-xs font-bold cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isEditUploading ? 'Uploading...' : 'Add More Images'}</span>
                  </button>
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="url"
                      value={editImageUrlInput}
                      onChange={(e) => setEditImageUrlInput(e.target.value)}
                      placeholder="Paste image URL..."
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddEditImageUrl}
                      className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {editImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {editImages.map((img, idx) => (
                      <div
                        key={`edit-img-${idx}`}
                        className="relative aspect-video rounded-xl overflow-hidden border border-white/15"
                      >
                        <img src={resolveSafeImageUrl(img)} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-slate-950/85 text-rose-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 4. Year of Creation & 5. Recognition if any */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                    4. Year of Creation
                  </label>
                  <select
                    value={editYear}
                    onChange={(e) => setEditYear(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                  >
                    {CREATION_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                    5. Recognition (if any)
                  </label>
                  <input
                    type="text"
                    value={editRecognition}
                    onChange={(e) => setEditRecognition(e.target.value)}
                    placeholder="Awards, selections, honors..."
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingCreation(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FULL-SCREEN INTERACTIVE LIGHTBOX                                      */}
      {/* ===================================================================== */}
      {lightboxState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 backdrop-blur-xl p-4">
          <button
            type="button"
            onClick={() => setLightboxState(null)}
            className="absolute top-5 right-5 p-3 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-white/15 cursor-pointer z-20"
          >
            <X className="w-5 h-5" />
          </button>

          {lightboxState.photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          currentIndex:
                            (prev.currentIndex - 1 + prev.photos.length) % prev.photos.length,
                        }
                      : null
                  )
                }
                className="absolute left-4 sm:left-8 p-3 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-white/15 cursor-pointer z-20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxState((prev) =>
                    prev
                      ? {
                          ...prev,
                          currentIndex: (prev.currentIndex + 1) % prev.photos.length,
                        }
                      : null
                  )
                }
                className="absolute right-4 sm:right-8 p-3 rounded-full bg-slate-900/90 hover:bg-slate-800 text-white border border-white/15 cursor-pointer z-20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full flex flex-col items-center gap-4">
            <div className="relative max-h-[70vh] w-full flex items-center justify-center rounded-2xl overflow-hidden bg-slate-900/50 border border-white/10">
              <img
                src={resolveSafeImageUrl(lightboxState.photos[lightboxState.currentIndex])}
                alt={lightboxState.creationTitle}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            <div className="w-full max-w-3xl rounded-2xl bg-slate-900/90 border border-white/10 p-4 text-center space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-bold">
                  {lightboxState.digitalITType}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 text-xs font-semibold">
                  Year: {lightboxState.year}
                </span>
                {lightboxState.recognition && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-semibold">
                    🏆 {lightboxState.recognition}
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  Image {lightboxState.currentIndex + 1} of {lightboxState.photos.length}
                </span>
              </div>
              <h4 className="text-base font-bold text-white">{lightboxState.creationTitle}</h4>
              <p className="text-xs text-slate-300 max-w-2xl mx-auto">
                {lightboxState.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
