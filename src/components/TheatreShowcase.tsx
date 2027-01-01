import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Drama,
  Calendar,
  MapPin,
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
  Users,
  Ticket,
  FileText,
} from 'lucide-react';
import { compressImageFile } from '../utils/imageUtils';

interface TheatreShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  hideTopCard?: boolean;
}

export const THEATRE_CREW_TYPES = [
  'Actors & Performers',
  'Directors',
  'Playwrights & Scriptwriters',
  'Theatre Producers',
  'Stage & Set Designers',
  'Technical Crew & Stage Management',
  'Musical Theatre Artists',
  'Traditional & Folk Theatre',
  'Experimental & Street Theatre',
  'Theatre Companies & Groups',
] as const;

export type TheatreCrewTypeOption = (typeof THEATRE_CREW_TYPES)[number];

const MONTHS = [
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

const YEARS = Array.from({ length: 33 }, (_, i) => String(2027 - i));

const CURATED_THEATRE_FALLBACKS: Array<{
  dramaName: string;
  theatreEventName: string;
  crewType: TheatreCrewTypeOption;
  dramaDescription: string;
  heldLocation: string;
  heldMonth: string;
  heldYear: string;
  heldMonthYear: string;
  dramaImages: string[];
}> = [
  {
    dramaName: 'Hayavadana — Masks of Identity & Folk Chorus',
    theatreEventName: 'Bharat Rang Mahotsav — National School of Drama',
    crewType: 'Actors & Performers',
    dramaDescription:
      'A contemporary Yakshagana-inspired staging of Girish Karnad’s classic Hayavadana featuring live Dollu Kunitha percussion, hand-carved wooden half-masks, and a 14-member physical theatre chorus exploring completeness and human identity.',
    heldLocation: 'Kamani Auditorium, Mandi House, New Delhi',
    heldMonth: 'February',
    heldYear: '2025',
    heldMonthYear: 'February 2025',
    dramaImages: [
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    dramaName: 'Andha Yug — Echoes Across the Ruined Ramparts',
    theatreEventName: 'Prithvi Theatre Annual Festival',
    crewType: 'Directors',
    dramaDescription:
      'Site-responsive ensemble staging of Dharamvir Bharati’s verse play set in the aftermath of war, designed with chiaroscuro bamboo scaffolding, live sarangi underscores, and minimalist shadow choreography.',
    heldLocation: 'Prithvi Theatre, Juhu, Mumbai',
    heldMonth: 'November',
    heldYear: '2024',
    heldMonthYear: 'November 2024',
    dramaImages: [
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    dramaName: 'Chakravyuha — Koodiyattam & Street Nukkad Natak Confluence',
    theatreEventName: 'Ranga Shankara National Theatre Showcase',
    crewType: 'Traditional & Folk Theatre',
    dramaDescription:
      'Cross-disciplinary production uniting traditional Sanskrit Koodiyattam abhinaya mudras with urgent contemporary street theatre narratives performed in the round.',
    heldLocation: 'Ranga Shankara, JP Nagar, Bengaluru',
    heldMonth: 'October',
    heldYear: '2024',
    heldMonthYear: 'October 2024',
    dramaImages: [
      'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

export const TheatreShowcase: React.FC<TheatreShowcaseProps> = ({ creator, isOwnProfile, hideTopCard = false }) => {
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
  const [selectedCrewFilter, setSelectedCrewFilter] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [circlePostToast, setCirclePostToast] = useState<string | null>(null);

  // Create Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [crewTypeInput, setCrewTypeInput] = useState<string>(THEATRE_CREW_TYPES[0]);
  const [eventNameInput, setEventNameInput] = useState('');
  const [dramaNameInput, setDramaNameInput] = useState('');
  const [dramaDescriptionInput, setDramaDescriptionInput] = useState('');
  const [heldLocationInput, setHeldLocationInput] = useState(
    creator.locality && creator.state
      ? `${creator.locality}, ${creator.state}`
      : creator.state || 'Mumbai, Maharashtra'
  );
  const [heldMonthInput, setHeldMonthInput] = useState('February');
  const [heldYearInput, setHeldYearInput] = useState('2025');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedDramaImages, setUploadedDramaImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [postToCircles, setPostToCircles] = useState(true);

  // Edit Modal State
  const [editingCreation, setEditingCreation] = useState<Creation | null>(null);
  const [editCrewType, setEditCrewType] = useState<string>(THEATRE_CREW_TYPES[0]);
  const [editEventName, setEditEventName] = useState('');
  const [editDramaName, setEditDramaName] = useState('');
  const [editDramaDescription, setEditDramaDescription] = useState('');
  const [editHeldLocation, setEditHeldLocation] = useState('');
  const [editHeldMonth, setEditHeldMonth] = useState('February');
  const [editHeldYear, setEditHeldYear] = useState('2025');
  const [editImageUrlInput, setEditImageUrlInput] = useState('');
  const [editDramaImages, setEditDramaImages] = useState<string[]>([]);
  const [isEditUploading, setIsEditUploading] = useState(false);

  // Full-Screen Lightbox State
  const [lightboxState, setLightboxState] = useState<{
    dramaName: string;
    theatreEventName: string;
    crewType: string;
    heldLocation: string;
    heldMonthYear: string;
    dramaDescription: string;
    photos: string[];
    currentIndex: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Primary regional Theatre circles for pre-seeded distribution
  const primaryCircles = useMemo(() => {
    const stateName = creator.state || 'Maharashtra';
    const locName = creator.locality || creator.cityVillage || creator.district || stateName;
    return [
      { id: 'c-ind-theatre', name: 'India → Theatre, Drama & Stagecraft Circle' },
      { id: 'c-reg-theatre', name: `${stateName} → Repertory & Performing Arts Guild` },
      { id: 'c-city-theatre', name: `${locName} → Playwrights, Actors & Stage Collective` },
    ];
  }, [creator.state, creator.locality, creator.cityVillage, creator.district]);

  // Gather creator's Theatre showcase items
  const rawCreatorCreations = useMemo(
    () => creations.filter((c) => c.creatorId === creator.id),
    [creations, creator.id]
  );

  const theatreCreations: Creation[] = useMemo(() => {
    const explicitTheatre = rawCreatorCreations.filter(
      (c) =>
        c.isTheatreShowcase ||
        c.category === 'Theatre' ||
        Boolean(c.crewType) ||
        Boolean(c.dramaName) ||
        (c.dramaImages && c.dramaImages.length > 0)
    );

    if (explicitTheatre.length > 0) {
      return explicitTheatre.map((c, idx) => {
        const fb = CURATED_THEATRE_FALLBACKS[idx % CURATED_THEATRE_FALLBACKS.length];
        const photos =
          c.dramaImages && c.dramaImages.length > 0
            ? c.dramaImages
            : c.mediaUrl
            ? [c.mediaUrl, ...fb.dramaImages.slice(1, 3)]
            : fb.dramaImages;
        const m = c.heldMonth || fb.heldMonth;
        const y = c.heldYear || (c.year ? String(c.year) : fb.heldYear);
        const my = c.heldMonthYear || `${m} ${y}`;

        return {
          ...c,
          isTheatreShowcase: true,
          crewType: c.crewType || c.style || fb.crewType,
          theatreEventName: c.theatreEventName || c.eventName || fb.theatreEventName,
          dramaName: c.dramaName || c.title || fb.dramaName,
          dramaDescription: c.dramaDescription || c.description || fb.dramaDescription,
          heldLocation: c.heldLocation || c.venue || fb.heldLocation,
          heldMonth: m,
          heldYear: y,
          heldMonthYear: my,
          dramaImages: photos,
          mediaUrl: c.mediaUrl || photos[0],
        };
      });
    }

    if (rawCreatorCreations.length > 0) {
      return rawCreatorCreations.map((c, idx) => {
        const fb = CURATED_THEATRE_FALLBACKS[idx % CURATED_THEATRE_FALLBACKS.length];
        const photos =
          c.dramaImages && c.dramaImages.length > 0
            ? c.dramaImages
            : c.mediaUrl
            ? [c.mediaUrl, ...fb.dramaImages.slice(1, 3)]
            : fb.dramaImages;

        return {
          ...c,
          isTheatreShowcase: true,
          crewType: c.crewType || fb.crewType,
          theatreEventName: c.theatreEventName || fb.theatreEventName,
          dramaName: c.dramaName || c.title || fb.dramaName,
          dramaDescription: c.dramaDescription || c.description || fb.dramaDescription,
          heldLocation: c.heldLocation || fb.heldLocation,
          heldMonth: c.heldMonth || fb.heldMonth,
          heldYear: c.heldYear || fb.heldYear,
          heldMonthYear: c.heldMonthYear || fb.heldMonthYear,
          dramaImages: photos,
          mediaUrl: c.mediaUrl || photos[0],
        };
      });
    }

    return CURATED_THEATRE_FALLBACKS.map((fb, idx) => ({
      id: `theatre-showcase-${creator.id}-${idx + 1}`,
      creatorId: creator.id,
      title: fb.dramaName,
      description: fb.dramaDescription,
      mediaUrl: fb.dramaImages[0],
      mediaType: 'image',
      category: 'Theatre',
      style: fb.crewType,
      year: Number(fb.heldYear) || 2025,
      likesCount: 195 + idx * 54,
      createdAt: '2025-02-15',
      featured: idx === 0,
      isTheatreShowcase: true,
      crewType: fb.crewType,
      theatreEventName: fb.theatreEventName,
      dramaName: fb.dramaName,
      dramaDescription: fb.dramaDescription,
      heldLocation: fb.heldLocation,
      heldMonth: fb.heldMonth,
      heldYear: fb.heldYear,
      heldMonthYear: fb.heldMonthYear,
      dramaImages: fb.dramaImages,
    }));
  }, [rawCreatorCreations, creator.id]);

  const filteredCreations = useMemo(() => {
    if (selectedCrewFilter === 'All') return theatreCreations;
    return theatreCreations.filter(
      (c) => (c.crewType || '').toLowerCase() === selectedCrewFilter.toLowerCase()
    );
  }, [theatreCreations, selectedCrewFilter]);

  // Broadcast Theatre Showcase to Circles
  const broadcastTheatreShowcaseToCircles = (
    item: {
      crewType: string;
      theatreEventName: string;
      dramaName: string;
      dramaDescription: string;
      heldLocation: string;
      heldMonthYear: string;
      dramaImages: string[];
    },
    creationId?: string
  ) => {
    const coverImg = item.dramaImages[0] || '';
    primaryCircles.forEach((circle) => {
      addPost(
        `🎭 New Theatre Showcase by ${creator.artistName || creator.name}:\n• Drama Name: "${item.dramaName}"\n• Event Name: ${item.theatreEventName}\n• Crew Type: ${item.crewType}\n• Held Location: ${item.heldLocation}\n• Held Month & Year: ${item.heldMonthYear}\n• Drama Images: ${item.dramaImages.length} stage still${
          item.dramaImages.length > 1 ? 's' : ''
        }\n\n${item.dramaDescription}`,
        coverImg,
        creationId,
        circle.id,
        circle.name,
        'Theatre',
        'creation'
      );
    });

    const circleNames = primaryCircles.map((c) => c.name).join(', ');
    setCirclePostToast(`Posted to Circles: ${circleNames}`);
    showToast(`🎭 "${item.dramaName}" broadcast across your Theatre Circles!`);
    setTimeout(() => setCirclePostToast(null), 4000);
  };

  // Multi-image upload handler (Create Modal)
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setFormError('');
    setIsUploading(true);
    try {
      const processed: string[] = [];
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const compressedDataUrl = await compressImageFile(file, 1200, 1200, 0.82);
        processed.push(compressedDataUrl);
      }
      if (processed.length > 0) {
        setUploadedDramaImages((prev) => [...prev, ...processed]);
      }
    } catch {
      setFormError('Failed to process one or more Drama Images. Please use JPG/PNG/WebP files.');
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
        setEditDramaImages((prev) => [...prev, ...processed]);
      }
    } finally {
      setIsEditUploading(false);
      if (editFileInputRef.current) editFileInputRef.current.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setUploadedDramaImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
    setFormError('');
  };

  const handleAddEditImageUrl = () => {
    const trimmed = editImageUrlInput.trim();
    if (!trimmed) return;
    setEditDramaImages((prev) => [...prev, trimmed]);
    setEditImageUrlInput('');
  };

  // Create Theatre Showcase Submit
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const finalEventName = eventNameInput.trim();
    const finalDramaName = dramaNameInput.trim();
    const finalDramaDescription = dramaDescriptionInput.trim();
    const finalHeldLocation = heldLocationInput.trim();
    const finalMonthYear = `${heldMonthInput} ${heldYearInput}`;

    if (!finalEventName) {
      setFormError('Please enter the Event Name.');
      return;
    }
    if (!finalDramaName) {
      setFormError('Please enter the Drama Name.');
      return;
    }
    if (!finalDramaDescription) {
      setFormError('Please enter the Drama Discription.');
      return;
    }
    if (!finalHeldLocation) {
      setFormError('Please enter the Held Location.');
      return;
    }

    const finalImages =
      uploadedDramaImages.length > 0
        ? uploadedDramaImages
        : imageUrlInput.trim()
        ? [imageUrlInput.trim()]
        : [];

    if (finalImages.length === 0) {
      setFormError('Please upload at least one Drama Image (or paste an image URL).');
      return;
    }

    const created = addCreation({
      creatorId: creator.id,
      title: finalDramaName,
      description: finalDramaDescription,
      mediaUrl: finalImages[0],
      mediaType: 'image',
      category: 'Theatre',
      style: crewTypeInput,
      year: Number(heldYearInput) || 2025,
      featured: true,
      isTheatreShowcase: true,
      crewType: crewTypeInput,
      theatreEventName: finalEventName,
      dramaName: finalDramaName,
      dramaImages: finalImages,
      dramaDescription: finalDramaDescription,
      heldLocation: finalHeldLocation,
      heldMonth: heldMonthInput,
      heldYear: heldYearInput,
      heldMonthYear: finalMonthYear,
    });

    if (postToCircles) {
      broadcastTheatreShowcaseToCircles(
        {
          crewType: crewTypeInput,
          theatreEventName: finalEventName,
          dramaName: finalDramaName,
          dramaDescription: finalDramaDescription,
          heldLocation: finalHeldLocation,
          heldMonthYear: finalMonthYear,
          dramaImages: finalImages,
        },
        created?.id
      );
    }

    // Reset form
    setCrewTypeInput(THEATRE_CREW_TYPES[0]);
    setEventNameInput('');
    setDramaNameInput('');
    setDramaDescriptionInput('');
    setImageUrlInput('');
    setUploadedDramaImages([]);
    setShowPostModal(false);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: Creation) => {
    setEditingCreation(item);
    setEditCrewType(item.crewType || THEATRE_CREW_TYPES[0]);
    setEditEventName(item.theatreEventName || item.eventName || '');
    setEditDramaName(item.dramaName || item.title || '');
    setEditDramaDescription(item.dramaDescription || item.description || '');
    setEditHeldLocation(item.heldLocation || item.venue || '');
    setEditHeldMonth(item.heldMonth || 'February');
    setEditHeldYear(item.heldYear || (item.year ? String(item.year) : '2025'));
    setEditDramaImages(
      item.dramaImages && item.dramaImages.length > 0
        ? item.dramaImages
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

    const finalDramaName = editDramaName.trim() || editingCreation.title;
    const finalEventName = editEventName.trim();
    const finalDescription = editDramaDescription.trim();
    const finalLocation = editHeldLocation.trim();
    const finalMonthYear = `${editHeldMonth} ${editHeldYear}`;
    const finalImages =
      editDramaImages.length > 0
        ? editDramaImages
        : editImageUrlInput.trim()
        ? [editImageUrlInput.trim()]
        : editingCreation.dramaImages || [editingCreation.mediaUrl];

    updateCreation(editingCreation.id, {
      title: finalDramaName,
      description: finalDescription,
      mediaUrl: finalImages[0],
      category: 'Theatre',
      style: editCrewType,
      year: Number(editHeldYear) || 2025,
      isTheatreShowcase: true,
      crewType: editCrewType,
      theatreEventName: finalEventName,
      dramaName: finalDramaName,
      dramaImages: finalImages,
      dramaDescription: finalDescription,
      heldLocation: finalLocation,
      heldMonth: editHeldMonth,
      heldYear: editHeldYear,
      heldMonthYear: finalMonthYear,
    });

    setEditingCreation(null);
    showToast('Theatre showcase updated!');
  };

  const handleCopyShareLink = (item: Creation) => {
    const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?creator=${creator.id}&showcase=${item.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).catch(() => {});
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const totalStageImages = useMemo(
    () =>
      theatreCreations.reduce(
        (acc, item) => acc + (item.dramaImages ? item.dramaImages.length : 1),
        0
      ),
    [theatreCreations]
  );

  return (
    <div className="space-y-6">
      {/* Toast Notification for Circle Posting */}
      {circlePostToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-900/95 border border-amber-500/40 text-amber-200 shadow-2xl backdrop-blur-xl animate-fade-in">
          <Globe2 className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-sm font-semibold">{circlePostToast}</span>
        </div>
      )}

      {/* Theatre Discipline Header Banner */}
      {!hideTopCard && (
      <div className="relative overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-br from-slate-900/95 via-red-950/40 to-amber-950/45 p-6 sm:p-8 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-red-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wide uppercase">
              <Drama className="w-3.5 h-3.5" />
              <span>Theatre Discipline Showcase</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {creator.artistName || creator.name} — Stage Productions &amp; Repertory Archive
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore stage dramas, festivals, and theatrical productions across Acting, Direction,
              Playwriting, Production, Stage &amp; Set Design, Technical Stage Management, Musical
              Theatre, Folk &amp; Street Theatre, and Repertory Ensembles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-2 gap-2.5 bg-slate-900/75 border border-white/10 rounded-2xl p-3">
              <div className="px-3 text-center">
                <div className="text-lg font-extrabold text-white">{theatreCreations.length}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Dramas</div>
              </div>
              <div className="px-3 text-center border-l border-white/10">
                <div className="text-lg font-extrabold text-amber-400">{totalStageImages}</div>
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Stage Stills
                </div>
              </div>
            </div>

            {isOwnProfile && (
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white font-bold text-sm shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Theatre Showcase</span>
              </button>
            )}
          </div>
        </div>

        {/* Crew Type Filter Pills (All + 10 Crew Types) */}
        <div className="relative z-10 mt-6 pt-5 border-t border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedCrewFilter('All')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCrewFilter === 'All'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
              }`}
            >
              All Crew Types ({theatreCreations.length})
            </button>
            {THEATRE_CREW_TYPES.map((crewOption) => {
              const count = theatreCreations.filter(
                (c) => (c.crewType || '').toLowerCase() === crewOption.toLowerCase()
              ).length;
              return (
                <button
                  key={crewOption}
                  onClick={() => setSelectedCrewFilter(crewOption)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCrewFilter === crewOption
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/70 border border-white/10'
                  }`}
                >
                  {crewOption}
                  {count > 0 ? ` (${count})` : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      )}

      {/* Theatre Showcase Cards Grid */}
      {filteredCreations.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-12 text-center space-y-4">
          <Drama className="w-12 h-12 text-amber-400 mx-auto opacity-80" />
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">
              No Theatre works in &ldquo;{selectedCrewFilter}&rdquo; yet
            </h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Switch the Crew Type filter above or publish a new Theatre showcase with Event Name,
              Drama Name, Drama Images, Drama Discription, Held Location, and Held Month &amp; Year.
            </p>
          </div>
          {isOwnProfile && (
            <button
              onClick={() => {
                if (selectedCrewFilter !== 'All') {
                  setCrewTypeInput(selectedCrewFilter);
                }
                setShowPostModal(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Theatre Showcase</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCreations.map((item) => {
            const photos =
              item.dramaImages && item.dramaImages.length > 0
                ? item.dramaImages
                : [item.mediaUrl];
            const isLiked = likedCreationIds.includes(item.id);
            const isCustomItem = rawCreatorCreations.some((rc) => rc.id === item.id);
            const crewType = item.crewType || item.style || THEATRE_CREW_TYPES[0];
            const eventName = item.theatreEventName || item.eventName || 'Theatre Festival Showcase';
            const dramaName = item.dramaName || item.title;
            const heldLocation = item.heldLocation || item.venue || 'Auditorium Stage';
            const heldMonthYear =
              item.heldMonthYear ||
              `${item.heldMonth || 'February'} ${item.heldYear || item.year || '2025'}`;
            const dramaDesc = item.dramaDescription || item.description || '';

            return (
              <div
                key={item.id}
                className="group rounded-3xl border border-white/10 bg-slate-900/80 hover:border-amber-500/40 overflow-hidden shadow-xl transition-all flex flex-col"
              >
                {/* Cover Image & Stage Badges */}
                <div
                  onClick={() =>
                    setLightboxState({
                      dramaName,
                      theatreEventName: eventName,
                      crewType,
                      heldLocation,
                      heldMonthYear,
                      dramaDescription: dramaDesc,
                      photos,
                      currentIndex: 0,
                    })
                  }
                  className="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden cursor-pointer"
                >
                  <img
                    src={resolveSafeImageUrl(photos[0])}
                    alt={dramaName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />

                  {/* Top Left: Crew Type Badge */}
                  <div className="absolute top-3.5 left-3.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/85 border border-amber-400/40 text-amber-300 text-xs font-bold backdrop-blur-md">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      {crewType}
                    </span>
                  </div>

                  {/* Top Right: Held Month & Year + Drama Images Count */}
                  <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/85 border border-white/15 text-slate-200 text-xs font-bold backdrop-blur-md">
                      <Calendar className="w-3.5 h-3.5 text-amber-400" />
                      {heldMonthYear}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/85 border border-white/15 text-slate-200 text-xs font-bold backdrop-blur-md">
                      <Images className="w-3.5 h-3.5 text-red-400" />
                      {photos.length} {photos.length === 1 ? 'Image' : 'Images'}
                    </span>
                  </div>

                  {/* Bottom Drama Name & Event Name Overlay */}
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-semibold">
                        <Ticket className="w-3.5 h-3.5 shrink-0" />
                        <span className="line-clamp-1">{eventName}</span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-extrabold text-white leading-snug line-clamp-1">
                        {dramaName}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md shrink-0">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Stage Stills</span>
                    </span>
                  </div>
                </div>

                {/* Card Body: Structured 6-Field Spec Grid + Drama Discription + Drama Images Strip */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    {/* Specification Grid */}
                    <div className="grid grid-cols-2 gap-2.5 p-3.5 rounded-2xl bg-slate-950/75 border border-white/10 text-xs">
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Crew Type
                        </span>
                        <span className="font-bold text-amber-300 line-clamp-1" title={crewType}>
                          {crewType}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Event Name
                        </span>
                        <span className="font-bold text-white line-clamp-1" title={eventName}>
                          {eventName}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Drama Name
                        </span>
                        <span className="font-bold text-red-300 line-clamp-1" title={dramaName}>
                          {dramaName}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs uppercase tracking-wider text-slate-400 block">
                          Held Month &amp; Year
                        </span>
                        <span className="font-bold text-white">{heldMonthYear}</span>
                      </div>
                      <div className="col-span-2 pt-1 border-t border-white/5 flex items-center justify-between gap-2">
                        <div className="space-y-0.5 min-w-0">
                          <span className="text-xs uppercase tracking-wider text-slate-400 block">
                            Held Location
                          </span>
                          <span
                            className="font-bold text-slate-200 inline-flex items-center gap-1 truncate"
                            title={heldLocation}
                          >
                            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span className="truncate">{heldLocation}</span>
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-xs font-semibold text-amber-300 shrink-0">
                          {photos.length} Drama {photos.length === 1 ? 'Image' : 'Images'}
                        </span>
                      </div>
                    </div>

                    {/* Drama Discription */}
                    <div className="space-y-1">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        Drama Discription
                      </span>
                      <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                        {dramaDesc}
                      </p>
                    </div>

                    {/* Drama Images Thumbnail Strip */}
                    {photos.length > 1 && (
                      <div className="space-y-1.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block">
                          Drama Images ({photos.length} Stage Stills)
                        </span>
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {photos.map((imgUrl, idx) => (
                            <button
                              key={`${item.id}-drama-img-${idx}`}
                              type="button"
                              onClick={() =>
                                setLightboxState({
                                  dramaName,
                                  theatreEventName: eventName,
                                  crewType,
                                  heldLocation,
                                  heldMonthYear,
                                  dramaDescription: dramaDesc,
                                  photos,
                                  currentIndex: idx,
                                })
                              }
                              className="relative h-14 w-20 rounded-xl overflow-hidden border border-white/15 hover:border-amber-400 shrink-0 transition-all cursor-pointer group/thumb"
                            >
                              <img
                                src={resolveSafeImageUrl(imgUrl)}
                                alt={`${dramaName} still ${idx + 1}`}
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
                        <Heart
                          className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-400 text-rose-400' : ''}`}
                        />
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
                            <Share2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Share</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          broadcastTheatreShowcaseToCircles(
                            {
                              crewType,
                              theatreEventName: eventName,
                              dramaName,
                              dramaDescription: dramaDesc,
                              heldLocation,
                              heldMonthYear,
                              dramaImages: photos,
                            },
                            item.id
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold border border-amber-500/30 transition-all cursor-pointer"
                      >
                        <Globe2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Post in Circles</span>
                      </button>
                    </div>

                    {isOwnProfile && isCustomItem && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 transition-all cursor-pointer"
                          title="Edit Theatre Showcase"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCreation(item.id)}
                          className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 transition-all cursor-pointer"
                          title="Delete Theatre Showcase"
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
      {/* CREATE THEATRE SHOWCASE MODAL                                         */}
      {/* ===================================================================== */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-amber-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-300">
                  <Drama className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    New Theatre Discipline Showcase
                  </h3>
                  <p className="text-xs text-slate-400">
                    Crew Type, Event Name, Drama Name, Drama Images, Drama Discription, Held Location &amp;
                    Held Month and Year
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
              {formError && (
                <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-medium">
                  {formError}
                </div>
              )}

              {/* 1. Crew Type (10 Options) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  1. Crew Type *
                </label>
                <select
                  value={crewTypeInput}
                  onChange={(e) => setCrewTypeInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-amber-400"
                >
                  {THEATRE_CREW_TYPES.map((crewOption) => (
                    <option key={crewOption} value={crewOption}>
                      {crewOption}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-44 overflow-y-auto pr-1">
                  {THEATRE_CREW_TYPES.map((crewOption) => {
                    const active = crewTypeInput === crewOption;
                    return (
                      <button
                        key={crewOption}
                        type="button"
                        onClick={() => setCrewTypeInput(crewOption)}
                        className={`text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-sm'
                            : 'bg-slate-950/70 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <span className="truncate">{crewOption}</span>
                        {active && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Event Name & 3. Drama Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    2. Event Name *
                  </label>
                  <input
                    type="text"
                    value={eventNameInput}
                    onChange={(e) => setEventNameInput(e.target.value)}
                    placeholder="e.g., Bharat Rang Mahotsav / Prithvi Festival"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    3. Drama Name *
                  </label>
                  <input
                    type="text"
                    value={dramaNameInput}
                    onChange={(e) => setDramaNameInput(e.target.value)}
                    placeholder="e.g., Hayavadana / Tughlaq / Andha Yug"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
              </div>

              {/* 4. Drama Images (Multiple Uploads) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    4. Drama Images (One or More Stage Stills) *
                  </label>
                  <span className="text-xs text-slate-400">
                    {uploadedDramaImages.length}{' '}
                    {uploadedDramaImages.length === 1 ? 'image' : 'images'} attached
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
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-amber-400/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <Upload className="w-4 h-4 text-amber-400" />
                    <span>
                      {isUploading ? 'Uploading Drama Images...' : 'Upload Drama Images from Device'}
                    </span>
                  </button>

                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste stage image URL..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-xs focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-white/10 cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {uploadedDramaImages.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-2">
                    {uploadedDramaImages.map((img, idx) => (
                      <div
                        key={`drama-upload-${idx}`}
                        className="relative aspect-video rounded-xl overflow-hidden border border-white/15 bg-slate-950"
                      >
                        <img
                          src={resolveSafeImageUrl(img)}
                          alt={`Drama upload ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedDramaImages((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="absolute top-1 right-1 p-1 rounded-full bg-slate-950/85 text-rose-400 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        {idx === 0 && (
                          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-xs font-extrabold uppercase">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 5. Drama Discription */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  5. Drama Discription *
                </label>
                <textarea
                  rows={4}
                  value={dramaDescriptionInput}
                  onChange={(e) => setDramaDescriptionInput(e.target.value)}
                  placeholder="Describe the drama storyline, staging concept, your crew role, ensemble cast, and audience reception..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
                  required
                />
              </div>

              {/* 6. Held Location & 7. Held Month and Year */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    6. Held Location *
                  </label>
                  <input
                    type="text"
                    value={heldLocationInput}
                    onChange={(e) => setHeldLocationInput(e.target.value)}
                    placeholder="e.g., Prithvi Theatre, Mumbai / Ranga Shankara, Bengaluru"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    7. Held Month and Year *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={heldMonthInput}
                      onChange={(e) => setHeldMonthInput(e.target.value)}
                      className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-amber-400"
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select
                      value={heldYearInput}
                      onChange={(e) => setHeldYearInput(e.target.value)}
                      className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold focus:outline-none focus:border-amber-400"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Auto-Broadcast to Circles Toggle */}
              <label className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-4 h-4 text-amber-400" />
                  <div>
                    <span className="text-xs font-bold text-white block">
                      Post in Regional &amp; Theatre Circles
                    </span>
                    <span className="text-xs text-slate-400">
                      Automatically share this Theatre showcase across your pre-seeded Circles
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={postToCircles}
                  onChange={(e) => setPostToCircles(e.target.checked)}
                  className="h-4 w-4 accent-amber-500 rounded"
                />
              </label>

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
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:from-amber-400 hover:to-red-500 text-white text-xs font-bold shadow-lg shadow-amber-500/25 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Publish Theatre Showcase</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* EDIT THEATRE SHOWCASE MODAL                                           */}
      {/* ===================================================================== */}
      {editingCreation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-3xl border border-amber-500/30 bg-slate-900 p-6 sm:p-8 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-300">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Edit Theatre Showcase</h3>
                  <p className="text-xs text-slate-400">
                    Update Crew Type, Event Name, Drama Name, Drama Images, Discription, Held Location &amp;
                    Date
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

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  1. Crew Type
                </label>
                <select
                  value={editCrewType}
                  onChange={(e) => setEditCrewType(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                >
                  {THEATRE_CREW_TYPES.map((crew) => (
                    <option key={crew} value={crew}>
                      {crew}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    2. Event Name
                  </label>
                  <input
                    type="text"
                    value={editEventName}
                    onChange={(e) => setEditEventName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    3. Drama Name
                  </label>
                  <input
                    type="text"
                    value={editDramaName}
                    onChange={(e) => setEditDramaName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  4. Drama Images ({editDramaImages.length})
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
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-dashed border-amber-400/50 bg-amber-500/10 text-amber-200 text-xs font-bold cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{isEditUploading ? 'Uploading...' : 'Add More Drama Images'}</span>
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
                      className="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {editDramaImages.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {editDramaImages.map((img, idx) => (
                      <div
                        key={`edit-drama-img-${idx}`}
                        className="relative aspect-video rounded-xl overflow-hidden border border-white/15"
                      >
                        <img src={resolveSafeImageUrl(img)} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditDramaImages((prev) => prev.filter((_, i) => i !== idx))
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

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                  5. Drama Discription
                </label>
                <textarea
                  rows={4}
                  value={editDramaDescription}
                  onChange={(e) => setEditDramaDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    6. Held Location
                  </label>
                  <input
                    type="text"
                    value={editHeldLocation}
                    onChange={(e) => setEditHeldLocation(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-300">
                    7. Held Month and Year
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={editHeldMonth}
                      onChange={(e) => setEditHeldMonth(e.target.value)}
                      className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                    >
                      {MONTHS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editHeldYear}
                      onChange={(e) => setEditHeldYear(e.target.value)}
                      className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-white/15 text-white text-sm font-semibold"
                    >
                      {YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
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
                  className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FULL-SCREEN INTERACTIVE DRAMA LIGHTBOX                                */}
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
            <div className="relative max-h-[68vh] w-full flex items-center justify-center rounded-2xl overflow-hidden bg-slate-900/50 border border-white/10">
              <img
                src={resolveSafeImageUrl(lightboxState.photos[lightboxState.currentIndex])}
                alt={lightboxState.dramaName}
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>

            <div className="w-full max-w-3xl rounded-2xl bg-slate-900/90 border border-white/10 p-4 text-center space-y-2">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold">
                  {lightboxState.crewType}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 text-xs font-semibold">
                  Event: {lightboxState.theatreEventName}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-amber-200 text-xs font-semibold">
                  📍 {lightboxState.heldLocation} · {lightboxState.heldMonthYear}
                </span>
                <span className="text-xs text-slate-400">
                  Image {lightboxState.currentIndex + 1} of {lightboxState.photos.length}
                </span>
              </div>
              <h4 className="text-base font-bold text-white">{lightboxState.dramaName}</h4>
              <p className="text-xs text-slate-300 max-w-2xl mx-auto">
                {lightboxState.dramaDescription}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
