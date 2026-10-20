import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Film,
  Clapperboard,
  Video,
  Play,
  Share2,
  Copy,
  ExternalLink,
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
  Maximize2,
  Sparkles,
  Search,
  Grid,
  List,
  CheckCircle2,
  Info,
  Clock,
  Award,
  User,
  Camera,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type FilmTypeFilter =
  | 'All'
  | 'Feature Film'
  | 'Short Film'
  | 'Documentary'
  | 'Web Series'
  | 'Indie Film'
  | 'Student Film'
  | 'Other';

interface FilmShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
}

// Preset museum-grade cinema projects with multiple production stills & BTS photos
const PRESET_FILM_PROJECTS: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    projectName: string;
    projectType: string;
    artistType: string;
    artistNameCredit: string;
    runtime: string;
    language: string;
    concept: string;
    description: string;
    mediaUrl: string;
    projectPhotos: string[];
    trailerUrl?: string;
    laurels?: string;
    circleName: string;
    likesCount: number;
    year: number;
  }
> = [
  {
    id: 'demo-film-1',
    title: 'The River That Remembers',
    projectName: 'The River That Remembers',
    projectType: 'Feature Film',
    artistType: 'Director & Cinematographer',
    artistNameCredit: 'Vikram Sengupta',
    runtime: '108 min',
    language: 'Bengali / English',
    concept: 'Colonial Celluloid Archives, Riverine Memory & Atmospheric Realism',
    description:
      'A retired lock-keeper on the lower Hooghly unearths an oxidized zinc trunk containing sixty years of forgotten 16mm nitrate film reels. As he repairs an antique hand-cranked projector, the archival footage begins to merge with the living river, confronting his family with submerged truths from the 1943 Bengal famine.',
    mediaUrl:
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
    projectPhotos: [
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80',
    ],
    trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    laurels: 'Official Selection · MAMI Mumbai Film Festival 2024',
    circleName: 'India → Cinema & Film Guild',
    likesCount: 342,
    year: 2024,
  },
  {
    id: 'demo-film-2',
    title: 'Monsoon Chiaroscuro',
    projectName: 'Monsoon Chiaroscuro',
    projectType: 'Short Film',
    artistType: 'Director of Photography (DoP)',
    artistNameCredit: 'Aarav Sen',
    runtime: '22 min',
    language: 'Hindi / Urdu',
    concept: 'High-Contrast B&W Neo-Noir, Old Delhi Downpour & Anamorphic Glass',
    description:
      'A relentless 48-hour cloudburst over Chandni Chowk traps a counterfeit watchmaker and an estranged Urdu calligrapher inside an abandoned haveli. Shot entirely in monochrome with vintage anamorphic lenses, capturing the tactile poetry of wet sandstone, neon reflections, and monsoon melancholy.',
    mediaUrl:
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80',
    projectPhotos: [
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=1200&q=80',
    ],
    trailerUrl: 'https://vimeo.com',
    laurels: 'Best Cinematography · Dharamshala International Film Festival',
    circleName: 'Delhi → Filmmakers Society',
    likesCount: 289,
    year: 2024,
  },
  {
    id: 'demo-film-3',
    title: 'Keepers of the Loom',
    projectName: 'Keepers of the Loom',
    projectType: 'Documentary',
    artistType: 'Documentary Director',
    artistNameCredit: 'Nandita Dasgupta',
    runtime: '54 min',
    language: 'Hindi / Bhojpuri',
    concept: 'Verité Ethnography, Varanasi Pit-Looms & Dying Textile Heritage',
    description:
      'An intimate verité document tracking three generations of artisanal silk handloom weavers in Varanasi’s Madanpura neighborhood as automated Chinese jacquard machines threaten to silence a five-hundred-year-old wooden shuttle tradition.',
    mediaUrl:
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80',
    projectPhotos: [
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1200&q=80',
    ],
    trailerUrl: 'https://www.youtube.com',
    laurels: 'National Film Award Nominee · Indian Panorama IFFI Goa',
    circleName: 'Uttar Pradesh → Independent Cinema Guild',
    likesCount: 215,
    year: 2023,
  },
];

export const FilmShowcase: React.FC<FilmShowcaseProps> = ({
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

  // Filter creator's film creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Film' ||
          cr.isFilmProject ||
          cr.projectType ||
          cr.artistType ||
          (cr.style &&
            (cr.style.toLowerCase().includes('film') ||
              cr.style.toLowerCase().includes('cinema') ||
              cr.style.toLowerCase().includes('movie') ||
              cr.style.toLowerCase().includes('documentary') ||
              cr.style.toLowerCase().includes('short') ||
              cr.style.toLowerCase().includes('director') ||
              cr.style.toLowerCase().includes('cinematograph'))))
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
      { id: 'c-ind-film', name: 'India → Cinema & Film Guild' },
      { id: 'c-reg-film', name: `${stateName} → Filmmakers Society` },
      { id: 'c-city-film', name: `${locName} → Independent Cinema Collective` },
    ];
  }, [explorerCircles, creator.state, creatorLocation]);

  // Combine live creations with preset demo items if empty
  const allFilmProjects = useMemo(() => {
    const liveList = creatorCreations.filter((c) => !removedItemIds.includes(c.id));
    if (liveList.length > 0) {
      return liveList;
    }
    return PRESET_FILM_PROJECTS.filter(
      (p) => !removedItemIds.includes(p.id)
    ) as unknown as Creation[];
  }, [creatorCreations, removedItemIds]);

  // Filter & Search state
  const [selectedFilter, setSelectedFilter] = useState<FilmTypeFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Filtered film projects
  const filteredProjects = useMemo(() => {
    return allFilmProjects.filter((item) => {
      // 1. Project Type Filter
      if (selectedFilter !== 'All') {
        const typeText = (item.projectType || item.style || '').toLowerCase();
        if (selectedFilter === 'Other') {
          const knownTypes = ['feature film', 'short film', 'documentary', 'web series', 'indie film', 'student film'];
          if (knownTypes.some((t) => typeText.includes(t))) return false;
        } else {
          if (!typeText.includes(selectedFilter.toLowerCase())) return false;
        }
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = (item.projectName || item.title || '').toLowerCase().includes(query);
        const matchType = (item.projectType || '').toLowerCase().includes(query);
        const matchArtistType = (item.artistType || '').toLowerCase().includes(query);
        const matchArtistName = (item.artistNameCredit || '').toLowerCase().includes(query);
        const matchConcept = (item.concept || '').toLowerCase().includes(query);
        const matchDesc = (item.description || '').toLowerCase().includes(query);
        const matchLaurels = (item.laurels || '').toLowerCase().includes(query);
        return (
          matchTitle ||
          matchType ||
          matchArtistType ||
          matchArtistName ||
          matchConcept ||
          matchDesc ||
          matchLaurels
        );
      }

      return true;
    });
  }, [allFilmProjects, selectedFilter, searchQuery]);

  // Total statistics
  const totalStats = useMemo(() => {
    const totalProjects = allFilmProjects.length;
    const totalStills = allFilmProjects.reduce(
      (acc, curr) => acc + (curr.projectPhotos?.length || (curr.mediaUrl ? 1 : 0)),
      0
    );
    const totalLikes = allFilmProjects.reduce((acc, curr) => acc + (curr.likesCount || 0), 0);
    return {
      totalProjects,
      totalStills,
      totalLikes,
    };
  }, [allFilmProjects]);

  // Interactive Lightbox Modal (for multi-image viewing)
  const [lightboxProject, setLightboxProject] = useState<Creation | null>(null);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState(0);

  const openLightbox = (project: Creation, index: number = 0) => {
    setLightboxProject(project);
    setLightboxPhotoIndex(index);
  };

  const closeLightbox = () => {
    setLightboxProject(null);
    setLightboxPhotoIndex(0);
  };

  const nextLightboxPhoto = () => {
    if (!lightboxProject) return;
    const photos = lightboxProject.projectPhotos?.length
      ? lightboxProject.projectPhotos
      : [lightboxProject.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevLightboxPhoto = () => {
    if (!lightboxProject) return;
    const photos = lightboxProject.projectPhotos?.length
      ? lightboxProject.projectPhotos
      : [lightboxProject.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // =========================================================================
  // POST FILM PROJECT MODAL STATE
  // USER REQ: Artist Type, Artist Name, Project Type, Project Name, Project Images multiple images. Post should go in circles.
  // =========================================================================
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postProjectName, setPostProjectName] = useState('');
  const [postProjectType, setPostProjectType] = useState('Feature Film');
  const [postArtistType, setPostArtistType] = useState('Director');
  const [postArtistName, setPostArtistName] = useState(creator.artistName || creator.name);
  const [postPrimaryImage, setPostPrimaryImage] = useState('');
  const [postProjectPhotos, setPostProjectPhotos] = useState<string[]>([]);
  const [additionalImageUrlInput, setAdditionalImageUrlInput] = useState('');
  const [postConcept, setPostConcept] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postRuntime, setPostRuntime] = useState('90 min');
  const [postLanguage, setPostLanguage] = useState('Hindi / English');
  const [postYear, setPostYear] = useState(new Date().getFullYear().toString());
  const [postTrailerUrl, setPostTrailerUrl] = useState('');
  const [postLaurels, setPostLaurels] = useState('');

  const primaryPosterFileInputRef = useRef<HTMLInputElement>(null);
  const multiStillsFileInputRef = useRef<HTMLInputElement>(null);

  // Edit Project Modal State
  const [editingProject, setEditingProject] = useState<Creation | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [editProjectType, setEditProjectType] = useState('');
  const [editArtistType, setEditArtistType] = useState('');
  const [editArtistName, setEditArtistName] = useState('');
  const [editConcept, setEditConcept] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrimaryImage, setEditPrimaryImage] = useState('');
  const [editProjectPhotos, setEditProjectPhotos] = useState<string[]>([]);
  const [editRuntime, setEditRuntime] = useState('');
  const [editLanguage, setEditLanguage] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editTrailerUrl, setEditTrailerUrl] = useState('');
  const [editLaurels, setEditLaurels] = useState('');

  // Delete Confirmation Modal State
  const [projectToDelete, setProjectToDelete] = useState<Creation | null>(null);

  // Share link feedback
  const [isCopiedFolio, setIsCopiedFolio] = useState(false);
  const [copiedProjectId, setCopiedProjectId] = useState<string | null>(null);

  // Handle Primary Poster Image Upload (.jpg, .jpeg, .png)
  const handlePrimaryPosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Please upload a .jpg, .jpeg, or .png image file.');
      return;
    }

    compressImageFile(file, 1200, 1200, 0.78).then((dataUrl) => {
      if (!dataUrl) return;
      setPostPrimaryImage(dataUrl);
      if (postProjectPhotos.length === 0) {
        setPostProjectPhotos([dataUrl]);
      }
      showToast('Main key art poster attached!');
    });
  };

  // USER REQ: "Project Images multiple images" upload handler
  const handleMultipleStillsUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const validFiles = Array.from(files).filter((file) => allowedTypes.includes(file.type));
    if (validFiles.length === 0) return;

    Promise.all(validFiles.map((file) => compressImageFile(file, 1200, 1200, 0.78))).then(
      (compressedUrls) => {
        const valid = compressedUrls.filter(Boolean);
        if (valid.length > 0) {
          setPostProjectPhotos((prev) => [...prev, ...valid]);
          showToast(`${valid.length} production still(s) added to project gallery!`);
        }
      }
    );
  };

  // Add individual image URL
  const handleAddImageUrl = () => {
    if (!additionalImageUrlInput.trim()) return;
    setPostProjectPhotos((prev) => [...prev, additionalImageUrlInput.trim()]);
    setAdditionalImageUrlInput('');
    showToast('Production still URL added!');
  };

  // Remove photo from gallery
  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setPostProjectPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Post Film Project
  const handlePublishFilmProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postProjectName.trim()) {
      showToast('Please enter a film project name.');
      return;
    }

    const defaultImage =
      postPrimaryImage.trim() ||
      postProjectPhotos[0] ||
      PRESET_FILM_PROJECTS[0].mediaUrl;

    const finalPhotos =
      postProjectPhotos.length > 0 ? postProjectPhotos : [defaultImage];

    const primaryCircle = primaryCircles[0];

    // 1. Add Creation with user requested fields
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: postProjectName.trim(),
      projectName: postProjectName.trim(),
      projectType: postProjectType.trim() || 'Feature Film',
      artistType: postArtistType.trim() || 'Director',
      artistNameCredit: postArtistName.trim() || creator.artistName || creator.name,
      isFilmProject: true,
      mediaUrl: defaultImage,
      projectPhotos: finalPhotos,
      concept: postConcept.trim() || 'Cinematic Production',
      description:
        postDescription.trim() ||
        `${postProjectType} (${postArtistType}: ${postArtistName.trim()}) showcasing cinematic storytelling.`,
      runtime: postRuntime.trim() || 'Feature',
      language: postLanguage.trim() || 'English / Hindi',
      year: parseInt(postYear) || new Date().getFullYear(),
      trailerUrl: postTrailerUrl.trim() || undefined,
      laurels: postLaurels.trim() || undefined,
      mediaType: 'image',
      category: 'Film',
      style: postProjectType.trim() || 'Cinema',
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // 2. USER REQ: "Post should go in circles."
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `🎬 New ${postProjectType}: "${postProjectName.trim()}" (${postArtistType}: ${
          postArtistName.trim() || creator.artistName || creator.name
        }). Showcased across ${circle.name}!`,
        defaultImage,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Film',
        'creation'
      );
    });

    showToast(
      `🎬 "${postProjectName.trim()}" published and broadcast across your pre-seeded Circles!`
    );
    setIsPostModalOpen(false);

    // Reset Form
    setPostProjectName('');
    setPostConcept('');
    setPostDescription('');
    setPostPrimaryImage('');
    setPostProjectPhotos([]);
    setPostTrailerUrl('');
    setPostLaurels('');
  };

  // Open Edit Project Modal
  const handleOpenEditProject = (project: Creation) => {
    setEditingProject(project);
    setEditProjectName(project.projectName || project.title);
    setEditProjectType(project.projectType || project.style || 'Feature Film');
    setEditArtistType(project.artistType || 'Director');
    setEditArtistName(project.artistNameCredit || creator.artistName || creator.name);
    setEditConcept(project.concept || '');
    setEditDescription(project.description || '');
    setEditPrimaryImage(project.mediaUrl);
    setEditProjectPhotos(project.projectPhotos || [project.mediaUrl]);
    setEditRuntime(project.runtime || '');
    setEditLanguage(project.language || '');
    setEditYear((project.year || new Date().getFullYear()).toString());
    setEditTrailerUrl(project.trailerUrl || '');
    setEditLaurels(project.laurels || '');
  };

  // Save Edit Project
  const handleSaveEditProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editProjectName.trim()) return;

    updateCreation(editingProject.id, {
      title: editProjectName.trim(),
      projectName: editProjectName.trim(),
      projectType: editProjectType.trim(),
      artistType: editArtistType.trim(),
      artistNameCredit: editArtistName.trim(),
      concept: editConcept.trim() || editingProject.concept,
      description: editDescription.trim(),
      mediaUrl: editPrimaryImage.trim() || editingProject.mediaUrl,
      projectPhotos: editProjectPhotos.length > 0 ? editProjectPhotos : editingProject.projectPhotos,
      runtime: editRuntime.trim() || editingProject.runtime,
      language: editLanguage.trim() || editingProject.language,
      year: parseInt(editYear) || editingProject.year,
      trailerUrl: editTrailerUrl.trim() || undefined,
      laurels: editLaurels.trim() || undefined,
    });

    showToast(`Saved modifications to "${editProjectName.trim()}".`);
    setEditingProject(null);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = () => {
    if (!projectToDelete) return;
    const targetId = projectToDelete.id;
    const targetTitle = projectToDelete.projectName || projectToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (lightboxProject?.id === targetId) {
      closeLightbox();
    }
    if (editingProject?.id === targetId) {
      setEditingProject(null);
    }
    setProjectToDelete(null);
    showToast(`Permanently deleted "${targetTitle}" from showcase & Circles.`);
  };

  // Copy Project Sharable Link
  const handleCopyProjectLink = (project: Creation) => {
    const link =
      project.trailerUrl ||
      `${typeof window !== 'undefined' ? window.location.origin : ''}/films/${project.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedProjectId(project.id);
      showToast('Film project link copied to clipboard!');
      setTimeout(() => setCopiedProjectId(null), 2500);
    }
  };

  // Broadcast / Post Film Project directly to pre-seeded Circles
  const handlePostProjectInCircles = (project: Creation) => {
    const pName = project.projectName || project.title;
    const pType = project.projectType || project.style || 'Feature Film';
    const aType = project.artistType || 'Director';
    const aName = project.artistNameCredit || creator.artistName || creator.name;
    const photos =
      project.projectPhotos && project.projectPhotos.length > 0
        ? project.projectPhotos
        : [project.mediaUrl];
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [];

    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `🎬 Film Showcase: "${pName}" (${pType} · ${aType}: ${aName}) with ${photos.length} project image${
          photos.length > 1 ? 's' : ''
        } shared in ${circle.name}!`,
        project.mediaUrl || photos[0],
        project.id,
        circle.id,
        circle.name,
        'Film',
        'creation'
      );
    });

    showToast(`🎬 "${pName}" posted across your pre-seeded Film Circles!`);
  };

  // Share Folio link
  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyFolioLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopiedFolio(true);
      showToast('Film portfolio link copied to clipboard!');
      setTimeout(() => setIsCopiedFolio(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Film Showcase`,
          text: `Explore cinematic projects and films by ${
            creator.artistName || creator.name
          } on Artistocean!`,
          url: portfolioShareUrl,
        });
      } catch {
        // closed
      }
    } else {
      handleCopyFolioLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. FILM HERO SHOWCASE CARD (Standardized with Grey Text)                  */}
      {/* ========================================================================= */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Cinema Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800 group">
            <img
              src={
                allFilmProjects[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Film'] ||
                'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Film Showcase Featured Cover"
              className="h-full w-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <span className="text-[11px] font-mono font-medium text-orange-200/90 flex items-center gap-1.5 backdrop-blur-xs px-2 py-0.5 rounded-md bg-black/40">
                <Clapperboard className="h-3 w-3 text-orange-400" />
                Featured Cinema Production
              </span>
            </div>
          </div>

          {/* Folio Information & Metadata in Grey */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Film Showcase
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
                  ? 'Film Student & Repertoire'
                  : isExplorer
                  ? 'Curated Cinema Anthology'
                  : 'Master Filmmaker & Director Showcase'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-[11px] font-semibold">
                <Film className="h-3 w-3 text-orange-400" />
                <span>Feature Films · Short Films · Documentaries · Stills</span>
              </span>
            </div>

            {/* Showcase Title Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Cinema & Student Film Repertoire'
                  : isExplorer
                  ? 'Curated Film Anthology & Independent Cinema'
                  : 'Master Film Showcase & Cinematic Productions'}
              </h1>
            </div>

            {/* Creator Byline, Location & Attribution in Grey */}
            <div className="flex items-center justify-center md:justify-start gap-2 text-xs sm:text-sm text-slate-400 flex-wrap">
              <span className="font-semibold text-slate-200">
                By {creator.artistName || creator.name}
              </span>
              <span>•</span>
              <span className="text-slate-300">{creatorLocation}</span>
              <span>•</span>
              <span className="text-orange-300/90 font-bold">
                {totalStats.totalProjects} Film Projects
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalStills} Production Stills
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalLikes} Appreciations
              </span>
            </div>

            {/* Pre-seeded Circles Attribution Bar in Grey */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Globe2 className="h-3.5 w-3.5 text-orange-400" />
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
                  onClick={() => setIsPostModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display bg-gradient-to-r from-orange-600 to-amber-600 text-white border border-orange-500/40 hover:from-orange-500 hover:to-amber-500"
                >
                  <Plus className="h-4 w-4" />
                  Post Film Project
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
                {isCopiedFolio ? 'Link Copied!' : 'Share Film Folio'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PROJECT TYPE FILTER TABS & SEARCH BAR                                  */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Project Type Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(
              [
                'All',
                'Feature Film',
                'Short Film',
                'Documentary',
                'Web Series',
                'Indie Film',
                'Student Film',
                'Other',
              ] as FilmTypeFilter[]
            ).map((filterKey) => {
              const count =
                filterKey === 'All'
                  ? allFilmProjects.length
                  : allFilmProjects.filter((item) => {
                      const t = (item.projectType || item.style || '').toLowerCase();
                      if (filterKey === 'Other') {
                        return !['feature film', 'short film', 'documentary', 'web series', 'indie film', 'student film'].some(
                          (x) => t.includes(x)
                        );
                      }
                      return t.includes(filterKey.toLowerCase());
                    }).length;

              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setSelectedFilter(filterKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedFilter === filterKey
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700'
                  }`}
                >
                  {filterKey} ({count})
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
                placeholder="Search film title, director, DoP, genre..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 bg-slate-50/50"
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

            {/* Layout switch */}
            <div className="flex items-center bg-slate-100 rounded-xl p-0.5 border border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setLayoutMode('cards')}
                title="Poster Card View"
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
                title="Film Catalog View"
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
      {/* 3. FILM PROJECTS FEED (POSTER, MULTIPLE IMAGES, ARTIST TYPE & NAME)        */}
      {/* ========================================================================= */}
      {filteredProjects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center border border-orange-100">
            <Film className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">No film projects found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? `No film projects matching "${searchQuery}". Try a different keyword.`
                : 'No film projects published yet in this category.'}
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              Post First Film Project
            </button>
          )}
        </div>
      ) : layoutMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => {
            const isLiked = likedCreationIds.includes(project.id);
            const photos =
              project.projectPhotos && project.projectPhotos.length > 0
                ? project.projectPhotos
                : [project.mediaUrl];
            const pName = project.projectName || project.title;
            const pType = project.projectType || project.style || 'Film Project';
            const aType = project.artistType || 'Director';
            const aName = project.artistNameCredit || creator.artistName || creator.name;
            const hasMultiplePhotos = photos.length > 1;

            return (
              <div
                key={project.id}
                className="group relative bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Primary Key Art / Poster Banner */}
                  <div
                    className="relative h-60 w-full overflow-hidden bg-slate-950 cursor-pointer"
                    onClick={() => openLightbox(project, 0)}
                  >
                    <img
                      src={
                        project.mediaUrl ||
                        photos[0] ||
                        DISCIPLINE_COVERS['Film']
                      }
                      alt={pName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

                    {/* Top Chips */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-600/90 backdrop-blur-md text-white shadow-xs flex items-center gap-1.5">
                        <Clapperboard className="h-3 w-3 text-orange-200" />
                        {pType}
                      </span>

                      {/* Multiple Stills Badge */}
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-medium bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-1">
                        <Images className="h-3.5 w-3.5 text-orange-300" />
                        {photos.length} Still{photos.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Bottom overlay: Runtime, Language & Year */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-orange-200 font-medium">
                      <div className="flex items-center gap-2">
                        {project.runtime && (
                          <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md flex items-center gap-1 font-mono text-[11px]">
                            <Clock className="h-3 w-3 text-orange-300" />
                            {project.runtime}
                          </span>
                        )}
                        {project.language && (
                          <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md text-[11px]">
                            {project.language}
                          </span>
                        )}
                      </div>

                      {project.year && (
                        <span className="bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded-md font-mono text-[11px] text-white">
                          {project.year}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* USER REQUIREMENT: Multiple Images Thumbnail Strip */}
                  {hasMultiplePhotos && (
                    <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <Images className="h-3 w-3 text-orange-500" /> Stills:
                      </span>
                      {photos.map((photoUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => openLightbox(project, idx)}
                          className="relative h-12 w-20 rounded-lg overflow-hidden border border-slate-200 hover:border-orange-500 transition-all shrink-0 cursor-pointer shadow-2xs group/thumb"
                        >
                          <img
                            src={photoUrl}
                            alt={`${pName} production still ${idx + 1}`}
                            className="h-full w-full object-cover group-hover/thumb:scale-110 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover/thumb:bg-transparent" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Project Details Content */}
                  <div className="p-5 space-y-3">
                    {/* USER REQUIREMENT: Artist Type, Artist Name, Project Type, Project Name Spec Grid */}
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-orange-50/60 border border-orange-100 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Artist Type
                        </span>
                        <span className="font-bold text-orange-800 flex items-center gap-1 truncate">
                          <User className="h-3 w-3 text-orange-600 shrink-0" />
                          <span className="truncate">{aType}</span>
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Artist Name
                        </span>
                        <span className="font-bold text-slate-900 block truncate">
                          {aName}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Project Type
                        </span>
                        <span className="font-semibold text-orange-700 block truncate">
                          {pType}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                          Project Name
                        </span>
                        <span className="font-bold text-slate-900 block truncate">
                          {pName}
                        </span>
                      </div>
                    </div>

                    {/* USER REQUIREMENT: Project Name */}
                    <h3
                      className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-orange-800 transition-colors line-clamp-2 cursor-pointer"
                      onClick={() => openLightbox(project, 0)}
                    >
                      {pName}
                    </h3>

                    {/* Laurels / Awards Banner */}
                    {project.laurels && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 text-[11px] font-semibold border border-amber-200/80">
                        <Award className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <span className="line-clamp-1">{project.laurels}</span>
                      </div>
                    )}

                    {/* Concept / Logline */}
                    {project.concept && (
                      <div className="text-[11px] font-medium text-slate-600 line-clamp-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="font-bold text-slate-800">Concept:</span> {project.concept}
                      </div>
                    )}

                    {/* Description / Synopsis */}
                    {project.description && (
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed font-serif">
                        {project.description}
                      </p>
                    )}

                    {/* Pre-seeded Circle Tag */}
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <Globe2 className="h-3 w-3 text-orange-600 shrink-0" />
                      <span className="truncate font-mono">
                        Showcased in: {project.circleName || primaryCircles[0]?.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* USER REQUIREMENT: Action Footer with Stills Lightbox, Trailer Link, Post in Circles */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  {/* Left: View Stills Gallery, Post in Circles & Trailer link */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => openLightbox(project, 0)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Project Images ({photos.length})
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePostProjectInCircles(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200 transition-all active:scale-95 cursor-pointer"
                      title="Broadcast this Film Project to your pre-seeded Circles"
                    >
                      <Globe2 className="h-3.5 w-3.5 text-orange-600" />
                      Post in Circles
                    </button>

                    {project.trailerUrl && (
                      <a
                        href={
                          project.trailerUrl.startsWith('http')
                            ? project.trailerUrl
                            : `https://${project.trailerUrl}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-orange-300 border border-slate-700 shadow-2xs transition-all cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                        <span>Watch Trailer</span>
                        <ExternalLink className="h-3 w-3 opacity-70 ml-0.5" />
                      </a>
                    )}
                  </div>

                  {/* Right: Copy Share Link, Like & Author Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyProjectLink(project)}
                      className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 transition-all cursor-pointer"
                      title="Copy Project Link"
                    >
                      {copiedProjectId === project.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleLikeCreation(project.id)}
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
                      <span>{(project.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                    </button>

                    {isOwnProfile && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditProject(project)}
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                          title="Edit project"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setProjectToDelete(project)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                          title="Delete project"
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
                  <th className="py-3 px-4">Project Name & Concept</th>
                  <th className="py-3 px-3">Project Type</th>
                  <th className="py-3 px-3">Artist Role & Name</th>
                  <th className="py-3 px-3">Runtime & Year</th>
                  <th className="py-3 px-3">Stills</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const photos =
                    project.projectPhotos && project.projectPhotos.length > 0
                      ? project.projectPhotos
                      : [project.mediaUrl];
                  return (
                    <tr key={project.id} className="hover:bg-orange-50/40 transition-colors">
                      <td className="py-3 px-4">
                        <div
                          className="font-bold text-slate-900 text-sm hover:text-orange-800 transition-colors cursor-pointer"
                          onClick={() => openLightbox(project, 0)}
                        >
                          {project.projectName || project.title}
                        </div>
                        {project.laurels && (
                          <div className="text-[11px] text-amber-700 line-clamp-1 font-medium">
                            🏆 {project.laurels}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100/80 text-orange-900 border border-orange-200">
                          {project.projectType || 'Film'}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">
                          {project.artistNameCredit || creator.artistName || creator.name}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {project.artistType || 'Director'}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">
                        {project.runtime || 'Feature'} · {project.year || 2024}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => openLightbox(project, 0)}
                          className="text-orange-700 font-mono font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Images className="h-3 w-3" />
                          {photos.length} stills
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {project.trailerUrl && (
                            <a
                              href={project.trailerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1 rounded-lg text-xs font-bold bg-slate-900 text-orange-300 hover:bg-slate-800"
                            >
                              Trailer
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openLightbox(project, 0)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-xs"
                          >
                            Stills
                          </button>
                          {isOwnProfile && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEditProject(project)}
                                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                                title="Edit"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setProjectToDelete(project)}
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
      {/* 4. INTERACTIVE STILLS LIGHTBOX & PRODUCTION GALLERY                       */}
      {/* ========================================================================= */}
      {lightboxProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-5xl max-h-[92vh] bg-slate-950 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-800 text-white">
            {/* Top Bar */}
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-600 text-white">
                  {lightboxProject.projectType || 'Film'}
                </span>
                <span className="text-xs text-slate-300 font-bold truncate max-w-xs sm:max-w-md">
                  {lightboxProject.projectName || lightboxProject.title}
                </span>
                <span className="text-xs text-slate-500 hidden sm:inline">
                  • {lightboxProject.artistType}: {lightboxProject.artistNameCredit || creator.artistName || creator.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {lightboxProject.trailerUrl && (
                  <a
                    href={lightboxProject.trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-white text-white" />
                    <span>Watch Trailer</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Main Stage Image with Prev/Next Controls */}
            {(() => {
              const photos =
                lightboxProject.projectPhotos?.length
                  ? lightboxProject.projectPhotos
                  : [lightboxProject.mediaUrl];
              const currentPhoto = photos[lightboxPhotoIndex] || photos[0];

              return (
                <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[460px] overflow-hidden group/stage">
                  <img
                    src={currentPhoto}
                    alt={`${lightboxProject.projectName || lightboxProject.title} production still`}
                    className="max-h-[62vh] max-w-full object-contain select-none transition-all duration-300"
                  />

                  {photos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevLightboxPhoto}
                        className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer opacity-80 group-hover/stage:opacity-100"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={nextLightboxPhoto}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer opacity-80 group-hover/stage:opacity-100"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}

                  {/* Photo Index indicator */}
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-mono bg-black/70 backdrop-blur-xs text-white border border-white/20">
                    Still {lightboxPhotoIndex + 1} of {photos.length}
                  </div>
                </div>
              );
            })()}

            {/* Thumbnail Strip */}
            {(() => {
              const photos =
                lightboxProject.projectPhotos?.length
                  ? lightboxProject.projectPhotos
                  : [lightboxProject.mediaUrl];

              if (photos.length <= 1) return null;

              return (
                <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2 overflow-x-auto scrollbar-none justify-center">
                  {photos.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setLightboxPhotoIndex(idx)}
                      className={`relative h-12 w-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                        idx === lightboxPhotoIndex
                          ? 'border-orange-500 ring-2 ring-orange-500/40'
                          : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Still thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              );
            })()}

            {/* Bottom Metadata Sheet */}
            <div className="p-4 sm:p-5 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-400">
                  <User className="h-3.5 w-3.5 text-orange-400" />
                  <span className="font-semibold text-slate-200">
                    {lightboxProject.artistType}:{' '}
                    {lightboxProject.artistNameCredit || creator.artistName || creator.name}
                  </span>
                  <span>•</span>
                  <span>{lightboxProject.runtime || 'Feature'}</span>
                  <span>•</span>
                  <span>{lightboxProject.language || 'Hindi / English'}</span>
                </div>
                {lightboxProject.laurels && (
                  <p className="text-amber-300 font-medium flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" /> {lightboxProject.laurels}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLikeCreation(lightboxProject.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 cursor-pointer"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      likedCreationIds.includes(lightboxProject.id)
                        ? 'fill-rose-500 text-rose-500'
                        : ''
                    }`}
                  />
                  <span>
                    {(lightboxProject.likesCount || 0) +
                      (likedCreationIds.includes(lightboxProject.id) ? 1 : 0)}{' '}
                    Likes
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer"
                >
                  Close Stills Viewer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. POST FILM PROJECT MODAL (USER REQ: ARTIST TYPE, ARTIST NAME,           */}
      {/*    PROJECT TYPE, PROJECT NAME, PROJECT IMAGES MULTIPLE IMAGES, CIRCLES)   */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-orange-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-orange-900/40">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400 flex items-center justify-center">
                  <Film className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Post Film Project</h3>
                  <p className="text-xs text-orange-200/80">
                    Showcase key art, artist role, production stills, and broadcast to circles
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
            <form onSubmit={handlePublishFilmProject} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* USER REQ 1 & 2: Artist Type & Artist Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Artist Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={postArtistType}
                    onChange={(e) => setPostArtistType(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 bg-white"
                  >
                    <option value="Director">Director</option>
                    <option value="Director of Photography (DoP)">Director of Photography (DoP)</option>
                    <option value="Screenwriter / Writer">Screenwriter / Writer</option>
                    <option value="Film Editor">Film Editor</option>
                    <option value="Actor / Lead Performer">Actor / Lead Performer</option>
                    <option value="Producer">Producer</option>
                    <option value="Sound Designer">Sound Designer</option>
                    <option value="Production Designer">Production Designer</option>
                    <option value="Colorist">Colorist</option>
                    <option value="VFX Artist">VFX Artist</option>
                    <option value="Indie Filmmaker">Indie Filmmaker</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Artist Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postArtistName}
                    onChange={(e) => setPostArtistName(e.target.value)}
                    placeholder="e.g. Vikram Sengupta"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* USER REQ 3 & 4: Project Type & Project Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Project Type <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={postProjectType}
                    onChange={(e) => setPostProjectType(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 bg-white"
                  >
                    <option value="Feature Film">Feature Film</option>
                    <option value="Short Film">Short Film</option>
                    <option value="Documentary">Documentary</option>
                    <option value="Web Series">Web Series</option>
                    <option value="Indie Film">Indie Film</option>
                    <option value="Student Film">Student Film / Graduation Project</option>
                    <option value="Music Video">Cinematic Music Video</option>
                    <option value="Animation">Animation Film</option>
                    <option value="Experimental Film">Experimental / Video Art</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Project Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postProjectName}
                    onChange={(e) => setPostProjectName(e.target.value)}
                    placeholder="e.g. The River That Remembers"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>

              {/* Primary Poster / Key Art Image */}
              <div className="space-y-2 p-4 rounded-2xl bg-orange-50/50 border border-orange-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-orange-700" />
                    Primary Film Poster / Key Art <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">
                    .jpg, .jpeg, .png (Max 10MB)
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={primaryPosterFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={handlePrimaryPosterUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => primaryPosterFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-orange-700" />
                    Upload Poster Image
                  </button>

                  <span className="text-xs text-slate-400">or enter image URL:</span>
                </div>

                <input
                  type="url"
                  value={postPrimaryImage}
                  onChange={(e) => {
                    setPostPrimaryImage(e.target.value);
                    if (postProjectPhotos.length === 0 && e.target.value) {
                      setPostProjectPhotos([e.target.value]);
                    }
                  }}
                  placeholder="https://... direct poster image URL"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 bg-white"
                />

                {postPrimaryImage && (
                  <div className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-200 pt-2">
                    <img
                      src={postPrimaryImage}
                      alt="Primary Poster Preview"
                      className="h-14 w-20 object-cover rounded-md shadow-xs border border-slate-300"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Main Key Art Attached
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Will be featured as the primary cover
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* USER REQ: "Project Images multiple images" upload manager */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Images className="h-3.5 w-3.5 text-orange-600" />
                    Project Images ({postProjectPhotos.length} production stills & BTS)
                  </label>
                  <span className="text-[10px] text-slate-500">
                    Add set photos, frame grabs, and behind-the-scenes
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={multiStillsFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png"
                    onChange={handleMultipleStillsUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => multiStillsFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="h-3.5 w-3.5 text-orange-600" />
                    Upload Multiple Stills
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <input
                      type="url"
                      value={additionalImageUrlInput}
                      onChange={(e) => setAdditionalImageUrlInput(e.target.value)}
                      placeholder="https://... still image URL"
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Multiple Images Grid Preview */}
                {postProjectPhotos.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 pt-2">
                    {postProjectPhotos.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="relative group/slot h-16 rounded-xl overflow-hidden border border-slate-300 bg-slate-100 shadow-2xs"
                      >
                        <img
                          src={imgUrl}
                          alt={`Slot ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveGalleryImage(idx)}
                          className="absolute top-1 right-1 h-5 w-5 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover/slot:opacity-100 transition-opacity"
                          title="Remove still"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1 rounded text-[9px] font-mono bg-black/60 text-white">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Runtime, Language, Year & Trailer */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Runtime / Duration</label>
                  <input
                    type="text"
                    value={postRuntime}
                    onChange={(e) => setPostRuntime(e.target.value)}
                    placeholder="e.g. 108 min or 22 min"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Language</label>
                  <input
                    type="text"
                    value={postLanguage}
                    onChange={(e) => setPostLanguage(e.target.value)}
                    placeholder="e.g. Hindi / English"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Year</label>
                  <input
                    type="number"
                    value={postYear}
                    onChange={(e) => setPostYear(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-mono"
                  />
                </div>
              </div>

              {/* Trailer / Video URL */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Play className="h-3.5 w-3.5 text-orange-600 fill-orange-600" />
                  Trailer / Screening Video Link (YouTube, Vimeo, IMDb)
                </label>
                <input
                  type="url"
                  value={postTrailerUrl}
                  onChange={(e) => setPostTrailerUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or Vimeo"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Laurels / Screenings */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-600" />
                  Festival Laurels & Awards (Optional)
                </label>
                <input
                  type="text"
                  value={postLaurels}
                  onChange={(e) => setPostLaurels(e.target.value)}
                  placeholder="e.g. Official Selection · MAMI Mumbai Film Festival 2024"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              {/* Concept & Synopsis */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Concept / Visual Premise
                </label>
                <input
                  type="text"
                  value={postConcept}
                  onChange={(e) => setPostConcept(e.target.value)}
                  placeholder="e.g. Colonial Celluloid Archives & Atmospheric Realism"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Logline & Project Synopsis
                </label>
                <textarea
                  rows={4}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Enter the film logline, narrative synopsis, aesthetic notes, and key cast/crew..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-serif"
                />
              </div>

              {/* USER REQ: "Post should go in circles." */}
              <div className="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200/80 text-xs text-orange-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-orange-900">
                  <Globe2 className="h-4 w-4 text-orange-600" />
                  Automatic Pre-seeded Circles Distribution
                </div>
                <p className="text-[11px] text-orange-900/90 leading-relaxed">
                  Every film project post will automatically be announced and showcased across
                  your 3 pre-seeded regional cinema circles:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-orange-950 text-[10px] font-mono border border-orange-200 shadow-xs"
                    >
                      {circle.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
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
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Clapperboard className="h-4 w-4" />
                  Publish Film Project & Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. EDIT FILM PROJECT MODAL                                                */}
      {/* ========================================================================= */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-orange-400" />
                <h3 className="text-sm font-bold">Edit Film Project</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProject} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Project Name</label>
                <input
                  type="text"
                  required
                  value={editProjectName}
                  onChange={(e) => setEditProjectName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Project Type</label>
                  <input
                    type="text"
                    value={editProjectType}
                    onChange={(e) => setEditProjectType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Artist Role</label>
                  <input
                    type="text"
                    value={editArtistType}
                    onChange={(e) => setEditArtistType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Artist Name</label>
                <input
                  type="text"
                  value={editArtistName}
                  onChange={(e) => setEditArtistName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Poster Image URL</label>
                <input
                  type="url"
                  value={editPrimaryImage}
                  onChange={(e) => setEditPrimaryImage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Trailer URL</label>
                <input
                  type="url"
                  value={editTrailerUrl}
                  onChange={(e) => setEditTrailerUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Description</label>
                <textarea
                  rows={4}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-xs"
                >
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. DELETE CONFIRMATION DIALOG                                             */}
      {/* ========================================================================= */}
      {projectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <Trash2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">Delete Film Project</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  "{projectToDelete.projectName || projectToDelete.title}"
                </span>
                ? This will remove all production stills and announcements from your showcase and
                pre-seeded circles.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
