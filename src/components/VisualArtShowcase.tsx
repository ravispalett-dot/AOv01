import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Palette,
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
  Image as ImageIcon,
  Copy,
  ExternalLink,
  Eye,
  Grid,
  List,
  Search,
  Sparkles,
  Layers,
  Brush,
  AlertCircle,
  Clock,
  Compass,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type VisualArtType = 'All' | 'Painting' | 'Sculpture' | 'Sketching';

interface VisualArtShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
}

// Preset visual art demo items when creator hasn't published yet
const PRESET_VISUAL_ART_ITEMS = [
  {
    id: 'demo-va-1',
    title: 'Whispers of the Malabar Monsoon',
    artworkType: 'Painting' as const,
    medium: 'Oil on Raw Belgian Linen',
    dimensions: '48 × 60 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80',
    description: 'Layered botanical oil glazing with earth mineral pigments and damar varnish, capturing torrential monsoon rhythms over the Western Ghats canopy.',
    circleName: 'India → Visual Art Circle',
    likesCount: 142,
  },
  {
    id: 'demo-va-2',
    title: 'Nandi Sentinel (Chola Lost-Wax Study)',
    artworkType: 'Sculpture' as const,
    medium: 'Panchaloha Lost-Wax Cast Bronze',
    dimensions: '24 × 18 × 14 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80',
    description: 'Traditional solid lost-wax bronze casting hand-chiseled with antique verdigris patina, honoring Thanjavur sacred architectural traditions.',
    circleName: 'Karnataka → Visual Art Circle',
    likesCount: 189,
  },
  {
    id: 'demo-va-3',
    title: 'Ghats at Twilight (Tempera Study)',
    artworkType: 'Painting' as const,
    medium: 'Egg Tempera & 24kt Gold Leaf on Paper',
    dimensions: '32 × 40 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1582561121160-c9710f4dc793?auto=format&fit=crop&w=1200&q=80',
    description: 'Heritage gold leaf gesso embossed panel depicting twilight river reflections with crushed lapis and cinnabar pigments.',
    circleName: 'Bengaluru Urban → Visual Art Circle',
    likesCount: 96,
  },
  {
    id: 'demo-va-4',
    title: 'Botanical Rhythms of Lalbagh',
    artworkType: 'Sketching' as const,
    medium: 'Charcoal & Raw Umber on Handmade Rag Paper',
    dimensions: '22 × 30 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80',
    description: 'Plein-air gestural charcoal study capturing the ancient Ficus and aerial root tapestries in Bangalore historic glasshouse gardens.',
    circleName: 'Bengaluru Urban → Visual Art Circle',
    likesCount: 115,
  },
  {
    id: 'demo-va-5',
    title: 'Terracotta Earth Reverence',
    artworkType: 'Sculpture' as const,
    medium: 'River Silt Terracotta with Smoked Firings',
    dimensions: '18 × 12 × 12 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=1200&q=80',
    description: 'Hand-coiled organic terracotta form inspired by Bankura horse motifs and Karnataka village protective deities.',
    circleName: 'Karnataka → Visual Art Circle',
    likesCount: 84,
  },
  {
    id: 'demo-va-6',
    title: 'Hampi Monolith Architectural Sketch',
    artworkType: 'Sketching' as const,
    medium: 'Graphite & Sepia Wash on Khadi Paper',
    dimensions: '18 × 24 inches',
    year: 2024,
    mediaUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80',
    description: 'Detailed study of granite boulder balancing and Vijayanagara carved pillared pavilions under blazing Deccan light.',
    circleName: 'India → Visual Art Circle',
    likesCount: 108,
  },
];

export const VisualArtShowcase: React.FC<VisualArtShowcaseProps> = ({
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

  // Filter creator's visual art creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Visual Art' ||
          cr.artworkType ||
          (cr.style && (cr.style.includes('Painting') || cr.style.includes('Sculpture') || cr.style.includes('Sketch'))))
    );
  }, [creations, creator.id]);

  // Track deletion state for confirmation modal
  const [artworkToDelete, setArtworkToDelete] = useState<Creation | null>(null);
  const [removedArtworkIds, setRemovedArtworkIds] = useState<string[]>([]);

  // Resolve pre-seeded circles
  const primaryCircles = useMemo(() => {
    if (explorerCircles && explorerCircles.length > 0) {
      return explorerCircles;
    }
    return [
      { id: 'circle-va-india', name: 'India → Visual Art Circle', category: 'Visual Art' },
      { id: 'circle-va-karnataka', name: 'Karnataka → Visual Art Circle', category: 'Visual Art' },
      { id: 'circle-va-bengaluru', name: 'Bengaluru Urban → Visual Art Circle', category: 'Visual Art' },
    ];
  }, [explorerCircles]);

  // Derive all available artworks (persisted + seed fallbacks)
  const allArtworks: Creation[] = useMemo(() => {
    if (creatorCreations.length > 0) {
      return creatorCreations
        .filter((cr) => !removedArtworkIds.includes(cr.id))
        .map((cr) => ({
          ...cr,
          artworkType:
            cr.artworkType ||
            (cr.medium?.toLowerCase().includes('sculpt') || cr.style?.toLowerCase().includes('sculpt')
              ? 'Sculpture'
              : cr.medium?.toLowerCase().includes('sketch') || cr.style?.toLowerCase().includes('sketch')
              ? 'Sketching'
              : 'Painting'),
          medium: cr.medium || cr.style || 'Oil / Mixed Media',
          dimensions: cr.dimensions || 'Custom Size',
          circleName: cr.circleName || primaryCircles[0]?.name || 'India → Visual Art Circle',
          circleId: cr.circleId || primaryCircles[0]?.id || 'circle-va-india',
        }));
    }

    // Default authentic demo visual art items
    const demoArtworks: Creation[] = PRESET_VISUAL_ART_ITEMS.map((item, idx) => ({
      id: `demo-va-${creator.id}-${idx + 1}`,
      creatorId: creator.id,
      title: item.title,
      description: item.description,
      mediaUrl: item.mediaUrl,
      mediaType: 'image' as const,
      category: 'Visual Art' as const,
      style: item.medium,
      year: item.year,
      likesCount: item.likesCount,
      createdAt: '2024-04-12',
      featured: true,
      medium: item.medium,
      dimensions: item.dimensions,
      artworkType: item.artworkType,
      circleId: primaryCircles[idx % primaryCircles.length]?.id || 'circle-va-india',
      circleName: primaryCircles[idx % primaryCircles.length]?.name || 'India → Visual Art Circle',
    }));

    return demoArtworks.filter((a) => !removedArtworkIds.includes(a.id));
  }, [creatorCreations, creator.id, primaryCircles, removedArtworkIds]);

  // Filter & Search states
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<VisualArtType>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Filtered artworks
  const filteredArtworks = useMemo(() => {
    return allArtworks.filter((art) => {
      const matchesType =
        selectedTypeFilter === 'All' || art.artworkType === selectedTypeFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        (art.medium && art.medium.toLowerCase().includes(q)) ||
        (art.style && art.style.toLowerCase().includes(q)) ||
        (art.description && art.description.toLowerCase().includes(q)) ||
        (art.dimensions && art.dimensions.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });
  }, [allArtworks, selectedTypeFilter, searchQuery]);

  // Counts for filters
  const paintingsCount = useMemo(
    () => allArtworks.filter((a) => a.artworkType === 'Painting').length,
    [allArtworks]
  );
  const sculpturesCount = useMemo(
    () => allArtworks.filter((a) => a.artworkType === 'Sculpture').length,
    [allArtworks]
  );
  const sketchesCount = useMemo(
    () => allArtworks.filter((a) => a.artworkType === 'Sketching').length,
    [allArtworks]
  );

  // Active Lightbox view
  const [selectedLightboxArtwork, setSelectedLightboxArtwork] = useState<Creation | null>(null);

  // Dedicated "Post New Artwork" Modal State (Standardized per Music Showcase Popup)
  // Does not inherit any stale data on opening
  const [isPostArtworkModalOpen, setIsPostArtworkModalOpen] = useState(false);
  const [artworkTitle, setArtworkTitle] = useState('');
  const [artworkType, setArtworkType] = useState<'Painting' | 'Sculpture' | 'Sketching' | 'Other'>('Painting');
  const [artworkMedium, setArtworkMedium] = useState('');
  const [artworkDimensions, setArtworkDimensions] = useState('');
  const [artworkYear, setArtworkYear] = useState(new Date().getFullYear().toString());
  const [artworkImageUrl, setArtworkImageUrl] = useState('');
  const [uploadedArtworkFileName, setUploadedArtworkFileName] = useState('');
  const [artworkDescription, setArtworkDescription] = useState('');
  const [fileError, setFileError] = useState<string | null>(null);

  const artworkFileInputRef = useRef<HTMLInputElement>(null);

  // Dedicated "Edit Artwork" Modal State
  const [editingArtwork, setEditingArtwork] = useState<Creation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<'Painting' | 'Sculpture' | 'Sketching' | 'Other'>('Painting');
  const [editMedium, setEditMedium] = useState('');
  const [editDimensions, setEditDimensions] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Dedicated "Share Gallery" Modal State
  const [isShareGalleryModalOpen, setIsShareGalleryModalOpen] = useState(false);
  const [isGalleryLinkCopied, setIsGalleryLinkCopied] = useState(false);

  // Clean opener for Post New Artwork (No inheritance)
  const handleOpenPostArtworkModal = () => {
    setArtworkTitle('');
    setArtworkType('Painting');
    setArtworkMedium('');
    setArtworkDimensions('');
    setArtworkYear(new Date().getFullYear().toString());
    setArtworkImageUrl('');
    setUploadedArtworkFileName('');
    setArtworkDescription('');
    setFileError(null);
    setIsPostArtworkModalOpen(true);
  };

  // Strict file format validator: Only .jpg, .jpeg, and .png allowed
  const validateAndProcessImageFile = (file: File, isEdit = false) => {
    const fileName = file.name.toLowerCase();
    const isJpg = fileName.endsWith('.jpg') || fileName.endsWith('.jpeg');
    const isPng = fileName.endsWith('.png');
    const isAllowedMime = file.type === 'image/jpeg' || file.type === 'image/png' || file.type === 'image/jpg';

    if (!((isJpg || isPng) && (isAllowedMime || !file.type))) {
      const errorMsg = 'Invalid format. Only .jpg, .jpeg, and .png files are allowed.';
      if (isEdit) {
        showToast(errorMsg);
      } else {
        setFileError(errorMsg);
        showToast(errorMsg);
      }
      return;
    }

    if (!isEdit) setFileError(null);

    compressImageFile(file, 1600, 1600, 0.8).then((dataUrl) => {
      if (!dataUrl) return;
      if (isEdit) {
        setEditImageUrl(dataUrl);
      } else {
        setArtworkImageUrl(dataUrl);
        setUploadedArtworkFileName(file.name);
      }
      showToast(`Selected "${file.name}" (.${isPng ? 'png' : 'jpg'})`);
    });
  };

  // Upload handler for Post Artwork
  const handleArtworkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    validateAndProcessImageFile(file, false);
    e.target.value = '';
  };

  // Upload handler for Edit Artwork
  const handleEditArtworkFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    validateAndProcessImageFile(file, true);
    e.target.value = '';
  };

  // Submit Post New Artwork
  const handlePublishArtwork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artworkTitle.trim()) {
      showToast('Please enter an artwork title.');
      return;
    }

    const imageToUse =
      artworkImageUrl.trim() ||
      (artworkType === 'Sculpture'
        ? PRESET_VISUAL_ART_ITEMS[1].mediaUrl
        : artworkType === 'Sketching'
        ? PRESET_VISUAL_ART_ITEMS[3].mediaUrl
        : PRESET_VISUAL_ART_ITEMS[0].mediaUrl);

    const primaryCircle = primaryCircles[0];

    // 1. Add Creation
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: artworkTitle.trim(),
      description:
        artworkDescription.trim() ||
        `${artworkType} artwork created by ${creator.artistName || creator.name} in ${artworkMedium.trim() || artworkType}.`,
      mediaUrl: imageToUse,
      mediaType: 'image',
      category: 'Visual Art',
      style: artworkMedium.trim() || artworkType,
      year: parseInt(artworkYear) || new Date().getFullYear(),
      dimensions: artworkDimensions.trim() || undefined,
      medium: artworkMedium.trim() || artworkType,
      artworkType: artworkType as any,
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // 2. Automatically reflect in pre-seeded Circles and Circles AO Wall
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `🎨 New ${artworkType}: "${artworkTitle.trim()}" (${artworkMedium.trim() || artworkType}${
          artworkDimensions.trim() ? ` · ${artworkDimensions.trim()}` : ''
        }). Showcased in ${circle.name}.`,
        imageToUse,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Visual Art',
        'creation'
      );
    });

    showToast(`Artwork "${artworkTitle.trim()}" published & showcased in your Circles!`);
    setIsPostArtworkModalOpen(false);
  };

  // Open Edit Artwork Modal
  const handleOpenEdit = (art: Creation) => {
    setEditingArtwork(art);
    setEditTitle(art.title);
    setEditType((art.artworkType as any) || 'Painting');
    setEditMedium(art.medium || art.style || '');
    setEditDimensions(art.dimensions || '');
    setEditYear(art.year?.toString() || new Date().getFullYear().toString());
    setEditImageUrl(art.mediaUrl);
    setEditDescription(art.description || '');
  };

  // Save Edit Artwork
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArtwork || !editTitle.trim()) return;

    updateCreation(editingArtwork.id, {
      title: editTitle.trim(),
      artworkType: editType as any,
      medium: editMedium.trim() || editType,
      style: editMedium.trim() || editType,
      dimensions: editDimensions.trim(),
      year: parseInt(editYear) || new Date().getFullYear(),
      mediaUrl: editImageUrl.trim() || editingArtwork.mediaUrl,
      description: editDescription.trim(),
    });

    showToast(`Saved changes for "${editTitle.trim()}".`);
    setEditingArtwork(null);
  };

  // Confirm and Execute Deletion (Requirement 7 standard)
  const handleConfirmDelete = () => {
    if (!artworkToDelete) return;
    const targetId = artworkToDelete.id;
    const targetTitle = artworkToDelete.title;

    deleteCreation(targetId);
    setRemovedArtworkIds((prev) => [...prev, targetId]);

    if (selectedLightboxArtwork?.id === targetId) {
      setSelectedLightboxArtwork(null);
    }
    if (editingArtwork?.id === targetId) {
      setEditingArtwork(null);
    }

    setArtworkToDelete(null);
    showToast(`Artwork "${targetTitle}" deleted from showcase.`);
  };

  // Copy Gallery Share Link
  const handleCopyGalleryLink = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    setIsGalleryLinkCopied(true);
    showToast('Gallery showcase link copied to clipboard!');
    setTimeout(() => setIsGalleryLinkCopied(false), 2500);
  };

  // Copy Catalog Text
  const handleCopyCatalogText = () => {
    const lines = [
      `🎨 ${creator.artistName || creator.name} · Visual Art Gallery Showcase`,
      `Art Discipline: Visual Art (Paintings, Sculptures & Sketches)`,
      `Location: ${creator.locality || creator.region || 'India'}`,
      `Total Showcased Artworks: ${allArtworks.length}`,
      '',
      ...allArtworks.map(
        (a, i) =>
          `${i + 1}. "${a.title}" — ${a.artworkType || 'Visual Art'} (${a.medium || a.style || 'Original Medium'}, ${
            a.dimensions || 'Custom'
          }, ${a.year || 2024}) [⭕ ${a.circleName || 'Visual Art Circle'}]`
      ),
      '',
      `View Full Gallery & Original Portfolios on Artistocean: ${window.location.href}`,
    ];
    navigator.clipboard?.writeText?.(lines.join('\n'));
    showToast('Visual Art catalog copied to clipboard!');
  };

  // Native Share Gallery
  const handleNativeShareGallery = async () => {
    const shareData = {
      title: `${creator.artistName || creator.name} - Visual Art Showcase`,
      text: `Explore ${allArtworks.length} original paintings, sculptures, and sketches by ${
        creator.artistName || creator.name
      } on Artistocean.`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        handleCopyGalleryLink();
      }
    } else {
      handleCopyGalleryLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. VISUAL ART HERO SHOWCASE CARD (Standardized per Music Showcase Standard) */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* ONLY Square Visual Art Featured Cover (Standard 1:1 per Music Showcase) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800">
            <img
              src={
                allArtworks[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Visual Art'] ||
                'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Visual Art Showcase Cover"
              className="h-full w-full object-cover rounded-2xl"
            />
          </div>

          {/* Gallery Information & Metadata in Grey */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Visual Art Gallery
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
                  ? 'Apprentice Studio & Visual Art Portfolio'
                  : isExplorer
                  ? 'Art Explorer Collections'
                  : 'Master Studio Gallery & Visual Art Showcase'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px] font-semibold">
                <Palette className="h-3 w-3 text-rose-400" />
                <span>Paintings · Sculptures · Sketching</span>
              </span>
            </div>

            {/* Showcase Title Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Studio & Visual Art Portfolio'
                  : isExplorer
                  ? 'Curated Visual Art Collections & Masterworks'
                  : 'Master Studio Gallery & Visual Art Showcase'}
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
                {creator.artStyle || 'Visual Art · Paintings & Sculptures'}
              </span>
              <span className="text-slate-500">•</span>
              <span className="font-mono text-slate-200 font-semibold">{allArtworks.length} Works</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{new Date().getFullYear()}</span>
            </div>

            {/* Pre-seeded Circles Attribution Bar in Grey */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 flex-wrap text-xs">
              <span className="text-slate-400 text-[11px] flex items-center gap-1 font-display">
                <Globe2 className="h-3.5 w-3.5 text-rose-400" />
                <span>Showcased In:</span>
              </span>
              {primaryCircles.slice(0, 3).map((circle) => (
                <span
                  key={circle.id}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700 text-[10px] font-bold shadow-2xs font-display"
                  title={`Showcased in pre-seeded circle: ${circle.name}`}
                >
                  <span className="text-rose-400">⭕</span>
                  <span className="truncate max-w-[150px]">{circle.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Toolbar with Counts & Share / Post Artwork Actions */}
        <div className="px-6 py-4 sm:px-8 sm:py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="px-3 py-1 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-200 font-bold font-mono shadow-2xs">
              {allArtworks.length} Total Works
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-rose-950/50 border border-rose-800/60 text-rose-300 font-semibold font-display text-[11px]">
              🎨 {paintingsCount} Paintings
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-amber-950/50 border border-amber-800/60 text-amber-300 font-semibold font-display text-[11px]">
              🗿 {sculpturesCount} Sculptures
            </span>
            <span className="px-2.5 py-1 rounded-xl bg-indigo-950/50 border border-indigo-800/60 text-indigo-300 font-semibold font-display text-[11px]">
              ✏️ {sketchesCount} Sketches
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Share Gallery Button */}
            <button
              type="button"
              onClick={() => setIsShareGalleryModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 text-slate-200 text-xs font-bold transition-all shadow-2xs hover:shadow-xs active:scale-95 cursor-pointer font-display"
              title="Share entire visual art collection"
            >
              <Share2 className="h-3.5 w-3.5 text-slate-300" />
              <span>Share Gallery</span>
            </button>

            {/* Post New Artwork Button for Owner */}
            {isOwnProfile && (
              <button
                type="button"
                onClick={handleOpenPostArtworkModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-md active:scale-95 hover:opacity-95 cursor-pointer font-display"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 4px 12px ${persona.glow}`,
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Post New Artwork</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ARTWORK FILTER & SEARCH TOOLBAR                                        */}
      {/* ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 text-xs font-semibold">
          {[
            { type: 'All', label: 'All Works', count: allArtworks.length, icon: Layers },
            { type: 'Painting', label: 'Paintings', count: paintingsCount, icon: Brush },
            { type: 'Sculpture', label: 'Sculptures', count: sculpturesCount, icon: Sparkles },
            { type: 'Sketching', label: 'Sketching', count: sketchesCount, icon: Pencil },
          ].map((tab) => {
            const isSelected = selectedTypeFilter === tab.type;
            const Icon = tab.icon;
            return (
              <button
                key={tab.type}
                type="button"
                onClick={() => setSelectedTypeFilter(tab.type as VisualArtType)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white font-bold shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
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
              placeholder="Search title, medium, dimensions..."
              className="w-full h-8.5 pl-8 pr-7 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white focus:bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition-colors"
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
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <Grid className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'
              }`}
              title="List / Table View"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. ARTWORKS DISPLAY: GRID OR TABLE VIEW                                   */}
      {/* ========================================================================= */}
      {filteredArtworks.length === 0 ? (
        <div className="p-12 text-center rounded-3xl border border-dashed border-slate-200 bg-slate-50/50 space-y-3">
          <Palette className="h-10 w-10 text-slate-300 mx-auto" />
          <h3 className="font-display font-bold text-slate-700 text-sm">No artworks found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? `No artworks match "${searchQuery}". Try clearing search filters.`
              : 'Start posting your paintings, sculptures, and sketches to showcase in your pre-seeded Circles!'}
          </p>
          {isOwnProfile && (
            <button
              type="button"
              onClick={handleOpenPostArtworkModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer"
              style={{ backgroundColor: persona.mainColor }}
            >
              <Plus className="h-4 w-4" />
              <span>Post New Artwork</span>
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW: Museum-grade visual art cards */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredArtworks.map((art) => {
            const isLiked = likedCreationIds.includes(art.id);
            const badgeColor =
              art.artworkType === 'Sculpture'
                ? 'bg-amber-100/90 text-amber-900 border-amber-300'
                : art.artworkType === 'Sketching'
                ? 'bg-indigo-100/90 text-indigo-900 border-indigo-300'
                : 'bg-rose-100/90 text-rose-900 border-rose-300';

            return (
              <div
                key={art.id}
                onClick={() => setSelectedLightboxArtwork(art)}
                className="group relative rounded-2xl border border-slate-200 bg-white shadow-2xs hover:shadow-md transition-all overflow-hidden flex flex-col cursor-pointer"
              >
                {/* Artwork Image Container with Aspect Ratio */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={art.mediaUrl}
                    alt={art.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs text-white font-semibold">
                      <Eye className="h-4 w-4" />
                      <span>View in Fullscreen</span>
                    </span>
                  </div>

                  {/* Artwork Category Badge */}
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md shadow-2xs font-mono uppercase ${badgeColor}`}
                  >
                    {art.artworkType || 'Painting'}
                  </span>

                  {/* Pre-seeded Circle Tag */}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-900/80 text-white backdrop-blur-md border border-white/20">
                    <span className="text-rose-400">⭕</span>
                    <span className="truncate max-w-[120px]">{art.circleName || 'Visual Art Circle'}</span>
                  </span>
                </div>

                {/* Card Meta Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-rose-600 transition-colors line-clamp-1">
                      {art.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-display line-clamp-1 mt-0.5">
                      <span className="font-semibold text-slate-700">{art.medium || art.style}</span>
                      {art.dimensions ? ` · ${art.dimensions}` : ''}
                      {art.year ? ` · ${art.year}` : ''}
                    </p>
                  </div>

                  {art.description && (
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {art.description}
                    </p>
                  )}

                  {/* Card Bottom Actions */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLikeCreation(art.id);
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg transition-colors cursor-pointer text-xs font-semibold ${
                          isLiked
                            ? 'text-rose-600 bg-rose-50 border border-rose-200'
                            : 'text-slate-500 hover:text-rose-600 hover:bg-slate-50 border border-transparent'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
                        <span>{art.likesCount + (isLiked ? 1 : 0)}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {isOwnProfile && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEdit(art);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Edit Artwork Details"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setArtworkToDelete(art);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                            title="Delete Artwork"
                          >
                            <Trash2 className="h-3 w-3 text-rose-500" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLightboxArtwork(art);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Eye className="h-3 w-3" />
                        <span>View</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE / LIST VIEW: Analogous to Music tracklist table */
        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-3 px-4 py-2.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 font-display bg-slate-50/50">
            <div className="col-span-1 text-center">#</div>
            <div className="col-span-4">Artwork & Medium</div>
            <div className="col-span-2">Discipline Type</div>
            <div className="col-span-2">Pre-seeded Circle</div>
            <div className="col-span-2">Dimensions & Year</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          <div className="divide-y divide-slate-100">
            {filteredArtworks.map((art, idx) => {
              const isLiked = likedCreationIds.includes(art.id);
              return (
                <div
                  key={art.id}
                  onClick={() => setSelectedLightboxArtwork(art)}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 sm:px-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <div className="hidden md:flex col-span-1 items-center justify-center font-mono text-xs font-bold text-slate-400">
                    {String(idx + 1).padStart(2, '0')}
                  </div>

                  {/* Artwork & Medium */}
                  <div className="col-span-1 md:col-span-4 flex items-center gap-3 min-w-0">
                    <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-200">
                      <img src={art.mediaUrl} alt={art.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {art.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-display truncate">
                        {art.medium || art.style}
                      </p>
                    </div>
                  </div>

                  {/* Discipline Type */}
                  <div className="col-span-1 md:col-span-2 text-xs">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                      {art.artworkType || 'Painting'}
                    </span>
                  </div>

                  {/* Pre-seeded Circle */}
                  <div className="col-span-1 md:col-span-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-600 font-medium truncate max-w-full">
                      <span className="text-rose-500">⭕</span>
                      <span className="truncate">{art.circleName || 'Visual Art Circle'}</span>
                    </span>
                  </div>

                  {/* Dimensions & Year */}
                  <div className="col-span-1 md:col-span-2 text-xs text-slate-600 font-display">
                    <span>{art.dimensions || 'Custom'}</span>
                    {art.year ? <span className="text-slate-400 ml-1">({art.year})</span> : null}
                  </div>

                  {/* Actions: Edit, Delete, View, Like */}
                  <div className="col-span-1 flex items-center justify-end gap-1.5 text-xs">
                    {isOwnProfile && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(art);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setArtworkToDelete(art);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3 w-3 text-rose-500" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeCreation(art.id);
                      }}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        isLiked ? 'text-rose-500 bg-rose-50/50' : 'text-slate-400 hover:text-rose-500'
                      }`}
                      title="Like"
                    >
                      <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DEDICATED "POST NEW ARTWORK" MODAL                                      */}
      {/* Follows present Music Profile Showcase Popup as standard                  */}
      {/* Formats allowed: strictly .jpg, .jpeg, and .png                           */}
      {/* ========================================================================= */}
      {isPostArtworkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-2 max-h-[94vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Palette className="h-4.5 w-4.5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display font-bold text-slate-900 text-base leading-tight">
                      Post New Artwork
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200/60 text-rose-800 text-[10px] font-bold font-mono tracking-wider">
                      VISUAL ART
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-display">
                    Paintings, Sculptures, Sketching & pre-seeded Circles reflection
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPostArtworkModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handlePublishArtwork} className="space-y-3">
              {/* Artwork Title & Medium Type Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Artwork Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={artworkTitle}
                    onChange={(e) => setArtworkTitle(e.target.value)}
                    placeholder="e.g. Whispers of Monsoon"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition-all shadow-2xs font-display"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Art Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={artworkType}
                    onChange={(e) => setArtworkType(e.target.value as any)}
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none transition-all shadow-2xs font-display font-semibold"
                  >
                    <option value="Painting">🎨 Painting</option>
                    <option value="Sculpture">🗿 Sculpture</option>
                    <option value="Sketching">✏️ Sketching</option>
                    <option value="Other">✨ Mixed / Other</option>
                  </select>
                </div>
              </div>

              {/* Specific Medium & Dimensions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Specific Medium
                  </label>
                  <input
                    type="text"
                    value={artworkMedium}
                    onChange={(e) => setArtworkMedium(e.target.value)}
                    placeholder={
                      artworkType === 'Sculpture'
                        ? 'e.g. Cast Bronze, Terracotta'
                        : artworkType === 'Sketching'
                        ? 'e.g. Charcoal on Rag Paper'
                        : 'e.g. Oil on Canvas, Tempera'
                    }
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition-all shadow-2xs font-display"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Dimensions <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={artworkDimensions}
                    onChange={(e) => setArtworkDimensions(e.target.value)}
                    placeholder="e.g. 36 × 48 in or 60 × 90 cm"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none transition-all shadow-2xs font-display"
                  />
                </div>
              </div>

              {/* Artwork Image Upload: Strictly .jpg, .jpeg, and .png (Modern Ultra-Compact Row) */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 flex items-center gap-2.5">
                <input
                  type="file"
                  ref={artworkFileInputRef}
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleArtworkFileChange}
                  className="hidden"
                />

                {/* Thumbnail / Upload Trigger */}
                <div
                  onClick={() => artworkFileInputRef.current?.click()}
                  className="relative h-12 w-12 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs group cursor-pointer flex items-center justify-center transition-all hover:border-rose-500"
                  title="Browse image (.jpg, .jpeg, .png only)"
                >
                  {artworkImageUrl ? (
                    <img src={artworkImageUrl} alt="Artwork preview" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-rose-600 transition-colors">
                      <ImageIcon className="h-4.5 w-4.5" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                    <Upload className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-700 font-display flex items-center gap-1.5">
                      <span>Artwork Image (.jpg, .jpeg, .png)</span>
                      {artworkImageUrl ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-mono">
                          <Check className="h-2.5 w-2.5" /> Selected
                        </span>
                      ) : (
                        <span className="text-[10px] font-normal text-slate-400">Allowed: .jpg, .jpeg, .png</span>
                      )}
                    </span>
                    {artworkImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setArtworkImageUrl('');
                          setUploadedArtworkFileName('');
                        }}
                        className="text-[10px] text-rose-600 hover:text-rose-700 font-medium cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => artworkFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer shrink-0"
                    >
                      <Upload className="h-3 w-3 text-rose-600" />
                      <span>{artworkImageUrl ? 'Change' : 'Browse File'}</span>
                    </button>
                    <input
                      type="url"
                      value={artworkImageUrl}
                      onChange={(e) => {
                        setArtworkImageUrl(e.target.value);
                        setUploadedArtworkFileName('URL Image');
                      }}
                      placeholder="Or paste .jpg/.png image URL..."
                      className="flex-1 min-w-0 h-7 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] text-slate-800 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              {fileError && (
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}

              {/* Creation Year & Artistic Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Creation Year
                  </label>
                  <input
                    type="text"
                    value={artworkYear}
                    onChange={(e) => setArtworkYear(e.target.value)}
                    placeholder="e.g. 2026"
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none shadow-2xs font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Artistic Notes / Concept
                  </label>
                  <input
                    type="text"
                    value={artworkDescription}
                    onChange={(e) => setArtworkDescription(e.target.value)}
                    placeholder="Inspiration, pigment techniques, or studio story..."
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white focus:bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none shadow-2xs font-display"
                  />
                </div>
              </div>

              {/* Simplified Pre-seeded Circles Note (Clean Modernism Strip - Low Height) */}
              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200/70 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0 text-slate-600">
                  <Globe2 className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                  <span className="truncate">
                    Reflected in Circles:{' '}
                    <strong className="text-slate-800 font-semibold">
                      {primaryCircles.length > 0
                        ? primaryCircles.map((c) => c.name.replace(' → Visual Art Circle', '')).join(', ')
                        : 'India, Karnataka, Bengaluru'}
                    </strong>
                  </span>
                </div>
                <span className="shrink-0 text-[10px] font-bold text-rose-800 bg-rose-100/70 border border-rose-200 px-2 py-0.5 rounded-full font-mono">
                  AO Wall
                </span>
              </div>

              {/* Modal Actions */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPostArtworkModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!artworkTitle.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-md hover:opacity-95 active:scale-95 disabled:opacity-50 cursor-pointer font-display"
                  style={{
                    backgroundColor: persona.mainColor,
                    boxShadow: `0 3px 10px ${persona.glow}`,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Post Artwork</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. DEDICATED "EDIT ARTWORK" MODAL                                         */}
      {/* ========================================================================= */}
      {editingArtwork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-2 max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Pencil className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base leading-tight">
                    Edit Artwork Details
                  </h2>
                  <p className="text-[11px] text-slate-500 font-display">
                    Update title, medium, dimensions, or artwork image
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingArtwork(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Artwork Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Art Category
                  </label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as any)}
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none font-semibold"
                  >
                    <option value="Painting">🎨 Painting</option>
                    <option value="Sculpture">🗿 Sculpture</option>
                    <option value="Sketching">✏️ Sketching</option>
                    <option value="Other">✨ Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Specific Medium
                  </label>
                  <input
                    type="text"
                    value={editMedium}
                    onChange={(e) => setEditMedium(e.target.value)}
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                    Dimensions
                  </label>
                  <input
                    type="text"
                    value={editDimensions}
                    onChange={(e) => setEditDimensions(e.target.value)}
                    className="w-full h-8.5 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Image update */}
              <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 flex items-center gap-2.5">
                <input
                  type="file"
                  ref={editFileInputRef}
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  onChange={handleEditArtworkFileChange}
                  className="hidden"
                />
                <div className="relative h-12 w-12 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <img src={editImageUrl} alt="Artwork" className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer shrink-0"
                    >
                      <Upload className="h-3 w-3 text-rose-600" />
                      <span>Change File (.jpg/.png)</span>
                    </button>
                    <input
                      type="url"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="Or paste image URL..."
                      className="flex-1 min-w-0 h-7 rounded-lg border border-slate-200 bg-white px-2.5 text-[11px] text-slate-800 focus:border-rose-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1 font-display">
                  Description / Artistic Notes
                </label>
                <textarea
                  rows={2}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setArtworkToDelete(editingArtwork);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingArtwork(null)}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition-all shadow-md hover:opacity-95 active:scale-95 cursor-pointer font-display"
                    style={{ backgroundColor: persona.mainColor }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. DEDICATED "LIGHTBOX / ARTWORK DETAIL" MODAL                             */}
      {/* ========================================================================= */}
      {selectedLightboxArtwork && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-3xl rounded-3xl border border-slate-200/40 bg-slate-900 text-white shadow-2xl overflow-hidden my-4">
            {/* Top Bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 bg-slate-950/60">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500/90 text-white text-[10px] font-bold font-mono uppercase tracking-wider">
                  {selectedLightboxArtwork.artworkType || 'Visual Art'}
                </span>
                <span className="text-xs text-slate-300 font-display">
                  {creator.artistName || creator.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLightboxArtwork(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* High-res Image Display */}
            <div className="relative w-full max-h-[58vh] bg-black flex items-center justify-center overflow-hidden">
              <img
                src={selectedLightboxArtwork.mediaUrl}
                alt={selectedLightboxArtwork.title}
                className="max-h-[58vh] w-auto max-w-full object-contain"
              />
            </div>

            {/* Bottom Meta Bar */}
            <div className="p-5 sm:p-6 space-y-3 bg-slate-950/90 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg sm:text-xl text-white">
                    {selectedLightboxArtwork.title}
                  </h2>
                  <p className="text-xs text-slate-300 font-display mt-0.5">
                    <span className="text-rose-400 font-semibold">
                      {selectedLightboxArtwork.medium || selectedLightboxArtwork.style}
                    </span>
                    {selectedLightboxArtwork.dimensions
                      ? ` · ${selectedLightboxArtwork.dimensions}`
                      : ''}
                    {selectedLightboxArtwork.year ? ` · ${selectedLightboxArtwork.year}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-white/10 text-slate-200 border border-white/10">
                    <span className="text-rose-400">⭕</span>
                    <span>{selectedLightboxArtwork.circleName || 'Visual Art Circle'}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleLikeCreation(selectedLightboxArtwork.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${
                        likedCreationIds.includes(selectedLightboxArtwork.id)
                          ? 'fill-rose-500 text-rose-500'
                          : ''
                      }`}
                    />
                    <span>
                      {selectedLightboxArtwork.likesCount +
                        (likedCreationIds.includes(selectedLightboxArtwork.id) ? 1 : 0)}
                    </span>
                  </button>
                </div>
              </div>

              {selectedLightboxArtwork.description && (
                <p className="text-xs text-slate-300 font-display leading-relaxed border-t border-white/10 pt-2.5">
                  {selectedLightboxArtwork.description}
                </p>
              )}

              {/* Lightbox Footer Actions */}
              <div className="pt-2 flex items-center justify-between gap-2 border-t border-white/10">
                <div className="text-[11px] text-slate-400 font-mono">
                  Reflected across Pan-India Visual Art Circles
                </div>

                <div className="flex items-center gap-2">
                  {isOwnProfile && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedLightboxArtwork;
                          setSelectedLightboxArtwork(null);
                          handleOpenEdit(target);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const target = selectedLightboxArtwork;
                          setSelectedLightboxArtwork(null);
                          setArtworkToDelete(target);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-600/30 hover:bg-rose-600/60 border border-rose-500/50 text-xs font-semibold text-rose-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyGalleryLink}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white text-slate-950 text-xs font-bold transition-all shadow-xs cursor-pointer hover:bg-slate-100"
                  >
                    <Share2 className="h-3 w-3" />
                    <span>Share Artwork</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DEDICATED "SHARE GALLERY" MODAL                                        */}
      {/* ========================================================================= */}
      {isShareGalleryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl text-slate-900 animate-in fade-in zoom-in-95 duration-150 my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-xs shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <Palette className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                    Share Visual Art Showcase
                  </h2>
                  <p className="text-xs text-slate-500 font-display">
                    Share {allArtworks.length} paintings, sculptures, and sketches with your network
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsShareGalleryModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Showcase Overview Card */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-3.5 mb-4">
              <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                <img
                  src={allArtworks[0]?.mediaUrl || PRESET_VISUAL_ART_ITEMS[0].mediaUrl}
                  alt="Gallery cover"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-bold text-sm text-slate-900 truncate">
                  {creator.artistName || creator.name} · Visual Art Portfolio
                </h3>
                <p className="text-xs text-slate-500 font-display truncate">
                  {paintingsCount} Paintings · {sculpturesCount} Sculptures · {sketchesCount} Sketches
                </p>
                <p className="text-[11px] text-rose-600 font-semibold font-mono mt-0.5">
                  ⭕ Reflected in {primaryCircles[0]?.name || 'India Visual Art Circle'}
                </p>
              </div>
            </div>

            {/* Quick Share Buttons */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={window.location.href}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 font-mono select-all focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyGalleryLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95 shrink-0"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  {isGalleryLinkCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{isGalleryLinkCopied ? 'Copied' : 'Copy Link'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleNativeShareGallery}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-slate-600" />
                  <span>Share Everywhere</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyCatalogText}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5 text-slate-600" />
                  <span>Copy Catalog Text</span>
                </button>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setIsShareGalleryModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. DELETE ARTWORK CONFIRMATION MODAL (Requirement 7 standard)             */}
      {/* ========================================================================= */}
      {artworkToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-6 shadow-2xl text-slate-900 animate-in zoom-in-95 duration-150">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/60 shadow-2xs">
                <Trash2 className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="font-display font-bold text-slate-900 text-base leading-tight">
                  Delete Artwork from Showcase?
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 font-display leading-relaxed">
                  Are you sure you want to delete <strong className="text-slate-900 font-semibold">"{artworkToDelete.title}"</strong>? This will permanently remove it from your gallery showcase, pre-seeded Circles, and Circles AO Wall.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setArtworkToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:scale-95 transition-all shadow-sm hover:shadow-md cursor-pointer font-display"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Artwork</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
