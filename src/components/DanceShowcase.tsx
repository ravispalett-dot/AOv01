import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation } from '../types';
import {
  Calendar,
  Clock,
  MapPin,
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
  Ticket,
  Search,
  Grid,
  List,
  CheckCircle2,
  Info,
  Layers,
  ArrowRight,
  Music,
} from 'lucide-react';
import { DISCIPLINE_COVERS } from '../utils/circleUtils';
import { compressImageFile } from '../utils/imageUtils';

export type DanceStyleFilter =
  | 'All'
  | 'Bharatanatyam'
  | 'Kathak'
  | 'Odissi'
  | 'Contemporary'
  | 'Kuchipudi'
  | 'Kathakali'
  | 'Folk / Chhau'
  | 'Other';

interface DanceShowcaseProps {
  creator: CreatorProfile;
  isOwnProfile: boolean;
  persona: any;
  isStudent?: boolean;
  isArtist?: boolean;
  isExplorer?: boolean;
  explorerCircles?: any[];
  hideTopCard?: boolean;
}

// Preset museum-grade dance event items with multiple stage images
const PRESET_DANCE_EVENTS: Array<
  Partial<Creation> & {
    id: string;
    title: string;
    eventName: string;
    danceStyle: string;
    eventDate: string;
    eventTime: string;
    venue: string;
    location: string;
    concept: string;
    description: string;
    mediaUrl: string;
    eventPhotos: string[];
    shareableLink: string;
    ticketLink?: string;
    circleName: string;
    likesCount: number;
    year: number;
  }
> = [
  {
    id: 'demo-dance-1',
    title: 'Ritu Samhara: Six Seasons in Motion',
    eventName: 'Ritu Samhara: Six Seasons in Motion',
    danceStyle: 'Kathak',
    eventDate: 'Nov 24, 2024',
    eventTime: '6:30 PM IST',
    venue: 'Kamani Auditorium, Copernicus Marg',
    location: 'New Delhi',
    concept: 'Classical Kalidasa Verse, Rapid Tatkar & Monsoon Abhinaya',
    description:
      'A choreographic adaptation of Kalidasa’s lyric cycle exploring the emotional landscape of six Indian seasons through the Jaipur and Lucknow Gharana idioms. Featuring live sarangi, pakhawaj, and vocal thumris, highlighting brisk 108-count chakkars, intricate footwork, and evocative monsoon abhinaya.',
    mediaUrl:
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
    eventPhotos: [
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80',
    ],
    shareableLink: 'https://artistocean.com/events/ritu-samhara-delhi',
    ticketLink: 'https://in.bookmyshow.com/events/ritu-samhara',
    circleName: 'India → Dance & Choreography Circle',
    likesCount: 248,
    year: 2024,
  },
  {
    id: 'demo-dance-2',
    title: 'Ardhanarishwara: Tandava & Lasya Divine Symmetry',
    eventName: 'Ardhanarishwara: Tandava & Lasya Divine Symmetry',
    danceStyle: 'Bharatanatyam',
    eventDate: 'Dec 18, 2024',
    eventTime: '7:00 PM IST',
    venue: 'The Music Academy, TTK Road',
    location: 'Chennai, Tamil Nadu',
    concept: 'Kalakshetra Margam, Cosmic Polarity & Sculptural Aramandi',
    description:
      'An exploration of the philosophical union of Shiva and Shakti through pristine Kalakshetra geometric precision. The production moves from vigorous Shiva Tandava jathis into the fluid, compassionate Lasya of Parvati, accompanied by live nattuvangam, mridangam, and violin.',
    mediaUrl:
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
    eventPhotos: [
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80',
    ],
    shareableLink: 'https://artistocean.com/events/ardhanarishwara-chennai',
    ticketLink: 'https://musicacademymadras.in/events',
    circleName: 'Tamil Nadu → Dance Academy Guild',
    likesCount: 312,
    year: 2024,
  },
  {
    id: 'demo-dance-3',
    title: 'Maya: Kinetic Fluidity & Chhau Martial Leaps',
    eventName: 'Maya: Kinetic Fluidity & Chhau Martial Leaps',
    danceStyle: 'Contemporary',
    eventDate: 'Jan 12, 2025',
    eventTime: '7:30 PM IST',
    venue: 'Ranga Shankara, J.P. Nagar',
    location: 'Bangalore, Karnataka',
    concept: 'Contemporary Contact Improvisation & Mayurbhanj Chhau Acrobatics',
    description:
      'A cross-genre choreographic laboratory fusing traditional Mayurbhanj Chhau martial jumps with contemporary floorwork and contact improvisation. Accompanied by ambient electronic soundscapes and indigenous dhol drums, the ensemble interrogates illusion and identity in post-modern urban existence.',
    mediaUrl:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80',
    eventPhotos: [
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1200&q=80',
    ],
    shareableLink: 'https://artistocean.com/events/maya-contemporary-blr',
    ticketLink: 'https://rangashankara.org/events',
    circleName: 'Karnataka → Dancers Collective',
    likesCount: 195,
    year: 2025,
  },
];

export const DanceShowcase: React.FC<DanceShowcaseProps> = ({
  creator,
  isOwnProfile,
  persona,
  isStudent = false,
  isArtist = false,
  isExplorer = false,
  explorerCircles = [],
  hideTopCard = false,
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

  // Filter creator's dance event creations
  const creatorCreations = useMemo(() => {
    return creations.filter(
      (cr) =>
        cr.creatorId === creator.id &&
        (cr.category === 'Dance' ||
          cr.isDanceEvent ||
          cr.danceStyle ||
          (cr.style &&
            (cr.style.toLowerCase().includes('dance') ||
              cr.style.toLowerCase().includes('kathak') ||
              cr.style.toLowerCase().includes('bharat') ||
              cr.style.toLowerCase().includes('odissi') ||
              cr.style.toLowerCase().includes('contemporary') ||
              cr.style.toLowerCase().includes('recital') ||
              cr.style.toLowerCase().includes('choreograph'))))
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
      { id: 'c-ind-dance', name: 'India → Dance & Choreography Circle' },
      { id: 'c-reg-dance', name: `${stateName} → Dance Academy Guild` },
      { id: 'c-city-dance', name: `${locName} → Dancers Collective` },
    ];
  }, [explorerCircles, creator.state, creatorLocation]);

  // Combine live creations with preset demo items if empty
  const allDanceEvents = useMemo(() => {
    const liveList = creatorCreations.filter((c) => !removedItemIds.includes(c.id));
    if (liveList.length > 0) {
      return liveList;
    }
    return PRESET_DANCE_EVENTS.filter(
      (p) => !removedItemIds.includes(p.id)
    ) as unknown as Creation[];
  }, [creatorCreations, removedItemIds]);

  // Filter & Search state
  const [selectedFilter, setSelectedFilter] = useState<DanceStyleFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'table'>('cards');

  // Filtered dance events
  const filteredEvents = useMemo(() => {
    return allDanceEvents.filter((item) => {
      // 1. Dance Style Filter
      if (selectedFilter !== 'All') {
        const styleText = (item.danceStyle || item.style || '').toLowerCase();
        if (selectedFilter === 'Folk / Chhau') {
          if (!styleText.includes('folk') && !styleText.includes('chhau')) return false;
        } else if (selectedFilter === 'Other') {
          const knownStyles = ['bharatanatyam', 'kathak', 'odissi', 'contemporary', 'kuchipudi', 'kathakali'];
          if (knownStyles.some((s) => styleText.includes(s))) return false;
        } else {
          if (!styleText.includes(selectedFilter.toLowerCase())) return false;
        }
      }

      // 2. Search query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchTitle = (item.eventName || item.title || '').toLowerCase().includes(query);
        const matchStyle = (item.danceStyle || item.style || '').toLowerCase().includes(query);
        const matchVenue = (item.venue || '').toLowerCase().includes(query);
        const matchLocation = (item.location || '').toLowerCase().includes(query);
        const matchConcept = (item.concept || '').toLowerCase().includes(query);
        const matchDesc = (item.description || '').toLowerCase().includes(query);
        return matchTitle || matchStyle || matchVenue || matchLocation || matchConcept || matchDesc;
      }

      return true;
    });
  }, [allDanceEvents, selectedFilter, searchQuery]);

  // Total statistics
  const totalStats = useMemo(() => {
    const totalEvents = allDanceEvents.length;
    const totalPhotos = allDanceEvents.reduce(
      (acc, curr) => acc + (curr.eventPhotos?.length || (curr.mediaUrl ? 1 : 0)),
      0
    );
    const totalLikes = allDanceEvents.reduce((acc, curr) => acc + (curr.likesCount || 0), 0);
    return {
      totalEvents,
      totalPhotos,
      totalLikes,
    };
  }, [allDanceEvents]);

  // Interactive Lightbox Modal (for multi-image viewing)
  const [lightboxEvent, setLightboxEvent] = useState<Creation | null>(null);
  const [lightboxPhotoIndex, setLightboxPhotoIndex] = useState(0);

  const openLightbox = (event: Creation, index: number = 0) => {
    setLightboxEvent(event);
    setLightboxPhotoIndex(index);
  };

  const closeLightbox = () => {
    setLightboxEvent(null);
    setLightboxPhotoIndex(0);
  };

  const nextLightboxPhoto = () => {
    if (!lightboxEvent) return;
    const photos = lightboxEvent.eventPhotos?.length
      ? lightboxEvent.eventPhotos
      : [lightboxEvent.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevLightboxPhoto = () => {
    if (!lightboxEvent) return;
    const photos = lightboxEvent.eventPhotos?.length
      ? lightboxEvent.eventPhotos
      : [lightboxEvent.mediaUrl];
    setLightboxPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  // =========================================================================
  // POST DANCE EVENT MODAL STATE
  // =========================================================================
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postEventName, setPostEventName] = useState('');
  const [postDanceStyle, setPostDanceStyle] = useState('Bharatanatyam');
  const [postEventDate, setPostEventDate] = useState('');
  const [postEventTime, setPostEventTime] = useState('7:00 PM IST');
  const [postVenue, setPostVenue] = useState('');
  const [postCity, setPostCity] = useState(creatorLocation);
  const [postConcept, setPostConcept] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postPrimaryImage, setPostPrimaryImage] = useState('');
  const [postGalleryImages, setPostGalleryImages] = useState<string[]>([]);
  const [additionalImageUrlInput, setAdditionalImageUrlInput] = useState('');
  const [postShareableLink, setPostShareableLink] = useState('');
  const [postTicketLink, setPostTicketLink] = useState('');

  const primaryFileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);

  // Edit Event Modal State
  const [editingEvent, setEditingEvent] = useState<Creation | null>(null);
  const [editEventName, setEditEventName] = useState('');
  const [editDanceStyle, setEditDanceStyle] = useState('');
  const [editEventDate, setEditEventDate] = useState('');
  const [editEventTime, setEditEventTime] = useState('');
  const [editVenue, setEditVenue] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editConcept, setEditConcept] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPrimaryImage, setEditPrimaryImage] = useState('');
  const [editGalleryImages, setEditGalleryImages] = useState<string[]>([]);
  const [editShareableLink, setEditShareableLink] = useState('');
  const [editTicketLink, setEditTicketLink] = useState('');

  // Delete Confirmation Modal State
  const [eventToDelete, setEventToDelete] = useState<Creation | null>(null);

  // Share link feedback
  const [isCopiedFolio, setIsCopiedFolio] = useState(false);
  const [copiedEventId, setCopiedEventId] = useState<string | null>(null);

  // Handle Primary Event Poster File Upload (.jpg, .jpeg, .png)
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
      // Auto-include in gallery if empty
      if (postGalleryImages.length === 0) {
        setPostGalleryImages([dataUrl]);
      }
      showToast('Event poster image attached!');
    });
  };

  // Handle Multiple Images File Upload for Stage Photo Gallery
  const handleMultipleImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    const validFiles = Array.from(files).filter((file) => allowedTypes.includes(file.type));
    if (validFiles.length === 0) return;

    Promise.all(validFiles.map((file) => compressImageFile(file, 1200, 1200, 0.78))).then(
      (compressedUrls) => {
        const valid = compressedUrls.filter(Boolean);
        if (valid.length > 0) {
          setPostGalleryImages((prev) => [...prev, ...valid]);
          showToast(`${valid.length} stage photo(s) added to event gallery!`);
        }
      }
    );
  };

  // Add individual gallery URL
  const handleAddGalleryUrl = () => {
    if (!additionalImageUrlInput.trim()) return;
    setPostGalleryImages((prev) => [...prev, additionalImageUrlInput.trim()]);
    setAdditionalImageUrlInput('');
    showToast('Photo URL added to gallery!');
  };

  // Remove photo from gallery
  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setPostGalleryImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Submit Post Dance Event
  const handlePublishDanceEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postEventName.trim()) {
      showToast('Please enter a dance event name.');
      return;
    }

    const defaultImage =
      postPrimaryImage.trim() ||
      postGalleryImages[0] ||
      PRESET_DANCE_EVENTS[0].mediaUrl;

    const finalPhotos =
      postGalleryImages.length > 0 ? postGalleryImages : [defaultImage];

    const primaryCircle = primaryCircles[0];
    const generatedShareLink =
      postShareableLink.trim() ||
      `${typeof window !== 'undefined' ? window.location.origin : ''}/events/${encodeURIComponent(
        postEventName.trim().toLowerCase().replace(/\s+/g, '-')
      )}`;

    // 1. Add Creation
    const savedCreation = addCreation({
      creatorId: creator.id,
      title: postEventName.trim(),
      eventName: postEventName.trim(),
      danceStyle: postDanceStyle.trim() || 'Bharatanatyam',
      isDanceEvent: true,
      eventDate: postEventDate.trim() || 'Upcoming Season 2024-2025',
      eventTime: postEventTime.trim() || '7:00 PM IST',
      venue: postVenue.trim() || 'Main Auditorium',
      location: postCity.trim() || creatorLocation,
      concept: postConcept.trim() || 'Classical Choreography & Stage Production',
      description:
        postDescription.trim() ||
        `${postDanceStyle} stage performance featuring choreography by ${
          creator.artistName || creator.name
        }.`,
      mediaUrl: defaultImage,
      eventPhotos: finalPhotos,
      shareableLink: generatedShareLink,
      ticketLink: postTicketLink.trim() || undefined,
      mediaType: 'image',
      category: 'Dance',
      style: postDanceStyle.trim() || 'Dance',
      year: new Date().getFullYear(),
      circleId: primaryCircle?.id,
      circleName: primaryCircle?.name,
      featured: true,
    });

    // 2. Automatically broadcast to pre-seeded Circles (USER REQ: "every post will be in their pre-seeded circles.")
    const targetCircles = primaryCircles.length > 0 ? primaryCircles : [primaryCircle].filter(Boolean);
    targetCircles.forEach((circle) => {
      if (!circle) return;
      addPost(
        `💃 New Dance Event: "${postEventName.trim()}" (${postDanceStyle}${
          postVenue.trim() ? ` at ${postVenue.trim()}` : ''
        }). Showcased across ${circle.name}!`,
        defaultImage,
        savedCreation?.id,
        circle.id,
        circle.name,
        'Dance',
        'event'
      );
    });

    showToast(
      `💃 "${postEventName.trim()}" published and showcased across your pre-seeded Circles!`
    );
    setIsPostModalOpen(false);

    // Reset Form
    setPostEventName('');
    setPostVenue('');
    setPostConcept('');
    setPostDescription('');
    setPostPrimaryImage('');
    setPostGalleryImages([]);
    setPostShareableLink('');
    setPostTicketLink('');
  };

  // Open Edit Event Modal
  const handleOpenEditEvent = (event: Creation) => {
    setEditingEvent(event);
    setEditEventName(event.eventName || event.title);
    setEditDanceStyle(event.danceStyle || event.style || 'Bharatanatyam');
    setEditEventDate(event.eventDate || '');
    setEditEventTime(event.eventTime || '');
    setEditVenue(event.venue || '');
    setEditCity(event.location || creatorLocation);
    setEditConcept(event.concept || '');
    setEditDescription(event.description || '');
    setEditPrimaryImage(event.mediaUrl);
    setEditGalleryImages(event.eventPhotos || [event.mediaUrl]);
    setEditShareableLink(event.shareableLink || '');
    setEditTicketLink(event.ticketLink || '');
  };

  // Save Edit Event
  const handleSaveEditEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent || !editEventName.trim()) return;

    updateCreation(editingEvent.id, {
      title: editEventName.trim(),
      eventName: editEventName.trim(),
      danceStyle: editDanceStyle.trim(),
      eventDate: editEventDate.trim(),
      eventTime: editEventTime.trim(),
      venue: editVenue.trim(),
      location: editCity.trim(),
      concept: editConcept.trim() || editingEvent.concept,
      description: editDescription.trim(),
      mediaUrl: editPrimaryImage.trim() || editingEvent.mediaUrl,
      eventPhotos: editGalleryImages.length > 0 ? editGalleryImages : editingEvent.eventPhotos,
      shareableLink: editShareableLink.trim() || editingEvent.shareableLink,
      ticketLink: editTicketLink.trim() || undefined,
    });

    showToast(`Saved modifications to "${editEventName.trim()}".`);
    setEditingEvent(null);
  };

  // Confirm Delete Handler
  const handleConfirmDelete = () => {
    if (!eventToDelete) return;
    const targetId = eventToDelete.id;
    const targetTitle = eventToDelete.eventName || eventToDelete.title;

    deleteCreation(targetId);
    setRemovedItemIds((prev) => [...prev, targetId]);

    if (lightboxEvent?.id === targetId) {
      closeLightbox();
    }
    if (editingEvent?.id === targetId) {
      setEditingEvent(null);
    }
    setEventToDelete(null);
    showToast(`Permanently deleted "${targetTitle}" from showcase & Circles.`);
  };

  // Copy Event Sharable Link
  const handleCopyEventShareLink = (event: Creation) => {
    const link =
      event.shareableLink ||
      `${typeof window !== 'undefined' ? window.location.origin : ''}/events/${event.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(link);
      setCopiedEventId(event.id);
      showToast('Event shareable link copied to clipboard!');
      setTimeout(() => setCopiedEventId(null), 2500);
    }
  };

  // Share Folio link
  const portfolioShareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyFolioLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(portfolioShareUrl);
      setIsCopiedFolio(true);
      showToast('Dance folio link copied to clipboard!');
      setTimeout(() => setIsCopiedFolio(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${creator.artistName || creator.name} - Dance Events Showcase`,
          text: `Explore classical dance recitals and stage productions by ${
            creator.artistName || creator.name
          } on Artistocean!`,
          url: portfolioShareUrl,
        });
      } catch {
        // user closed
      }
    } else {
      handleCopyFolioLink();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* ========================================================================= */}
      {/* 1. DANCE HERO SHOWCASE CARD (Standardized with Grey Text)                  */}
      {/* ========================================================================= */}
      {!hideTopCard && (
      <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-slate-300 shadow-xl">
        <div className="relative p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center md:items-end gap-6 sm:gap-8">
          {/* Square Featured Stage Cover (1:1 Standard) */}
          <div className="relative shrink-0 h-48 w-48 sm:h-56 sm:w-56 md:h-60 md:w-60 rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700/80 bg-slate-800 group">
            <img
              src={
                allDanceEvents[0]?.mediaUrl ||
                DISCIPLINE_COVERS['Dance'] ||
                'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80'
              }
              alt="Dance Showcase Featured Cover"
              className="h-full w-full object-cover rounded-2xl transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
              <span className="text-xs font-mono font-medium text-fuchsia-200/90 flex items-center gap-1.5 backdrop-blur-xs px-2 py-0.5 rounded-md bg-black/40">
                <Sparkles className="h-3 w-3 text-fuchsia-400" />
                Featured Production
              </span>
            </div>
          </div>

          {/* Folio Information & Metadata in Grey */}
          <div className="flex-1 text-center md:text-left space-y-3 min-w-0">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-white/10 text-slate-300 border border-white/15">
                ● Official Dance Showcase
              </span>
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-bold border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {isStudent
                  ? 'Art Student Dance Portfolio'
                  : isExplorer
                  ? 'Curated Dance Productions'
                  : 'Master Dance Performer & Choreographer'}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 font-mono text-xs font-semibold">
                <Images className="h-3 w-3 text-fuchsia-400" />
                <span>Stage Events · Recitals · Multi-Image Galleries</span>
              </span>
            </div>

            {/* Showcase Title Styled in Hero Banner Font & Light Grey for High Readability */}
            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <h1
                className="fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl lg:text-4xl text-slate-300 tracking-wide leading-tight drop-shadow-sm"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {isStudent
                  ? 'Apprentice Dance Recitals & Stage Repertoire'
                  : isExplorer
                  ? 'Classical Dance Productions & Festival Recitals'
                  : 'Master Dance Productions & Choreographic Events'}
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
              <span className="text-fuchsia-300/90 font-bold">
                {totalStats.totalEvents} Dance Events
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalPhotos} Stage Photos
              </span>
              <span>•</span>
              <span className="text-slate-300 font-mono">
                {totalStats.totalLikes} Audience Appreciations
              </span>
            </div>

            {/* Pre-seeded Circles Attribution Bar in Grey */}
            <div className="pt-1 flex items-center justify-center md:justify-start gap-2 text-xs text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
                <Globe2 className="h-3.5 w-3.5 text-fuchsia-400" />
                Pre-seeded to Regional Circles:
              </span>
              {primaryCircles.map((circle, idx) => (
                <span
                  key={circle.id || idx}
                  className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/80 text-xs font-mono"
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 hover:opacity-95 cursor-pointer font-display bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white border border-fuchsia-500/40 hover:from-fuchsia-500 hover:to-pink-500"
                >
                  <Plus className="h-4 w-4" />
                  Post Dance Event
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
                {isCopiedFolio ? 'Link Copied!' : 'Share Dance Folio'}
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* ========================================================================= */}
      {/* 2. DANCE STYLE FILTER TABS & SEARCH BAR                                   */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Style Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {(
              [
                'All',
                'Bharatanatyam',
                'Kathak',
                'Odissi',
                'Contemporary',
                'Kuchipudi',
                'Folk / Chhau',
                'Other',
              ] as DanceStyleFilter[]
            ).map((filterKey) => {
              const count =
                filterKey === 'All'
                  ? allDanceEvents.length
                  : allDanceEvents.filter((item) => {
                      const st = (item.danceStyle || item.style || '').toLowerCase();
                      if (filterKey === 'Folk / Chhau') {
                        return st.includes('folk') || st.includes('chhau');
                      }
                      if (filterKey === 'Other') {
                        return !['bharatanatyam', 'kathak', 'odissi', 'contemporary', 'kuchipudi'].some(
                          (x) => st.includes(x)
                        );
                      }
                      return st.includes(filterKey.toLowerCase());
                    }).length;

              return (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setSelectedFilter(filterKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedFilter === filterKey
                      ? 'bg-fuchsia-600 text-white shadow-xs'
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
                placeholder="Search events, dance style, venue..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500 bg-slate-50/50"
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
                title="Event Card View"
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
                title="Table Schedule View"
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
      {/* 3. DANCE EVENTS FEED (EVENT POSTER, MULTIPLE IMAGES, SHARABLE LINK)        */}
      {/* ========================================================================= */}
      {filteredEvents.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-fuchsia-50 text-fuchsia-600 flex items-center justify-center border border-fuchsia-100">
            <Calendar className="h-8 w-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">No dance events found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery
                ? `No events matching "${searchQuery}". Try a different term or style.`
                : 'No dance events or recitals published yet.'}
            </p>
          </div>
          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-700 text-white cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              Post First Dance Event
            </button>
          )}
        </div>
      ) : layoutMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredEvents.map((event) => {
            const isLiked = likedCreationIds.includes(event.id);
            const photos =
              event.eventPhotos && event.eventPhotos.length > 0
                ? event.eventPhotos
                : [event.mediaUrl];
            const eventName = event.eventName || event.title;
            const style = event.danceStyle || event.style || 'Dance Recital';
            const hasMultiplePhotos = photos.length > 1;

            return (
              <div
                key={event.id}
                className="group relative bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Primary Event Banner Image */}
                  <div
                    className="relative h-56 w-full overflow-hidden bg-slate-900 cursor-pointer"
                    onClick={() => openLightbox(event, 0)}
                  >
                    <img
                      src={
                        event.mediaUrl ||
                        photos[0] ||
                        DISCIPLINE_COVERS['Dance']
                      }
                      alt={eventName}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

                    {/* Top Chips */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-fuchsia-600/90 backdrop-blur-md text-white shadow-xs flex items-center gap-1.5">
                        <Sparkles className="h-3 w-3 text-fuchsia-200" />
                        {style}
                      </span>

                      {/* Multiple Images Indicator */}
                      <span className="px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-1">
                        <Images className="h-3.5 w-3.5 text-fuchsia-300" />
                        {photos.length} Stage Photo{photos.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Bottom overlay: Event Date & Venue */}
                    <div className="absolute bottom-3 left-3 right-3 space-y-1 text-white">
                      <div className="flex items-center gap-3 text-xs text-fuchsia-200 font-medium">
                        {(event.eventDate || event.eventTime) && (
                          <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-md">
                            <Calendar className="h-3.5 w-3.5 text-fuchsia-300" />
                            {event.eventDate} {event.eventTime ? `· ${event.eventTime}` : ''}
                          </span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-1 bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-md">
                            <MapPin className="h-3.5 w-3.5 text-fuchsia-300" />
                            {event.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* USER REQUIREMENT: Able to upload & browse MULTIPLE IMAGES thumbnail strip */}
                  {hasMultiplePhotos && (
                    <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto scrollbar-none">
                      <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1">
                        <Images className="h-3 w-3 text-fuchsia-500" /> Gallery:
                      </span>
                      {photos.map((photoUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => openLightbox(event, idx)}
                          className="relative h-12 w-16 rounded-lg overflow-hidden border border-slate-200 hover:border-fuchsia-500 transition-all shrink-0 cursor-pointer shadow-2xs group/thumb"
                        >
                          <img
                            src={photoUrl}
                            alt={`${eventName} stage photo ${idx + 1}`}
                            className="h-full w-full object-cover group-hover/thumb:scale-110 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/20 group-hover/thumb:bg-transparent" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Event Details Content */}
                  <div className="p-5 space-y-3">
                    {/* Venue & Stage Location */}
                    {event.venue && (
                      <div className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                        <MapPin className="h-3.5 w-3.5 text-fuchsia-600 shrink-0" />
                        <span className="font-semibold text-slate-800">{event.venue}</span>
                        {event.location && (
                          <span className="text-slate-400">({event.location})</span>
                        )}
                      </div>
                    )}

                    {/* Event Name */}
                    <h3
                      className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-fuchsia-800 transition-colors line-clamp-2 cursor-pointer"
                      onClick={() => openLightbox(event, 0)}
                    >
                      {eventName}
                    </h3>

                    {/* Concept / Choreography Notes */}
                    {event.concept && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-fuchsia-50/80 text-fuchsia-900 text-xs font-medium border border-fuchsia-200/70">
                        <Sparkles className="h-3 w-3 text-fuchsia-600 shrink-0" />
                        <span className="line-clamp-1 font-semibold">
                          Choreography: {event.concept}
                        </span>
                      </div>
                    )}

                    {/* Description */}
                    {event.description && (
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {event.description}
                      </p>
                    )}

                    {/* Pre-seeded Circle Tag */}
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1 border-t border-slate-100">
                      <Globe2 className="h-3 w-3 text-fuchsia-600 shrink-0" />
                      <span className="truncate font-mono">
                        Showcased in: {event.circleName || primaryCircles[0]?.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* USER REQUIREMENT: SHARABLE LINK & ACTION FOOTER */}
                <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  {/* Left: Gallery viewer trigger & Sharable Link */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openLightbox(event, 0)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-700 text-white shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Stage Photos ({photos.length})
                    </button>

                    {/* USER REQ: "sharable link." */}
                    <button
                      type="button"
                      onClick={() => handleCopyEventShareLink(event)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition-all cursor-pointer"
                      title="Copy sharable event link"
                    >
                      {copiedEventId === event.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5 text-fuchsia-600" />
                      )}
                      <span>{copiedEventId === event.id ? 'Link Copied!' : 'Share Event'}</span>
                    </button>
                  </div>

                  {/* Right: Like & Edit / Delete */}
                  <div className="flex items-center gap-1.5">
                    {event.ticketLink && (
                      <a
                        href={
                          event.ticketLink.startsWith('http')
                            ? event.ticketLink
                            : `https://${event.ticketLink}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                        title="Tickets / Registration"
                      >
                        <Ticket className="h-3 w-3" />
                        <span>Passes</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleLikeCreation(event.id)}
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
                      <span>{(event.likesCount || 0) + (isLiked ? 1 : 0)}</span>
                    </button>

                    {isOwnProfile && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleOpenEditEvent(event)}
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition-all cursor-pointer"
                          title="Edit event"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEventToDelete(event)}
                          className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer"
                          title="Delete event"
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
        /* TABLE SCHEDULE VIEW */
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Event Name & Choreography</th>
                  <th className="py-3 px-3">Dance Style</th>
                  <th className="py-3 px-3">Date & Time</th>
                  <th className="py-3 px-3">Venue & City</th>
                  <th className="py-3 px-3">Stage Photos</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => {
                  const photos =
                    event.eventPhotos && event.eventPhotos.length > 0
                      ? event.eventPhotos
                      : [event.mediaUrl];
                  return (
                    <tr key={event.id} className="hover:bg-fuchsia-50/40 transition-colors">
                      <td className="py-3 px-4">
                        <div
                          className="font-bold text-slate-900 text-sm hover:text-fuchsia-800 transition-colors cursor-pointer"
                          onClick={() => openLightbox(event, 0)}
                        >
                          {event.eventName || event.title}
                        </div>
                        {event.concept && (
                          <div className="text-xs text-fuchsia-700/90 line-clamp-1 font-mono">
                            {event.concept}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-fuchsia-100/70 text-fuchsia-800 border border-fuchsia-200">
                          {event.danceStyle || event.style || 'Dance'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">
                        {event.eventDate || 'Season 2024'}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {event.venue || event.location || 'Auditorium'}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => openLightbox(event, 0)}
                          className="text-fuchsia-700 font-mono font-bold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Images className="h-3 w-3" />
                          {photos.length} photos
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyEventShareLink(event)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200 hover:bg-fuchsia-100 cursor-pointer shadow-2xs"
                          >
                            Share Link
                          </button>
                          {isOwnProfile && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEditEvent(event)}
                                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                                title="Edit"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEventToDelete(event)}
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
      {/* 4. INTERACTIVE LIGHTBOX & STAGE PHOTO CAROUSEL                            */}
      {/* ========================================================================= */}
      {lightboxEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl max-h-[92vh] bg-slate-950 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-slate-800 text-white">
            {/* Top Bar */}
            <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-fuchsia-600 text-white">
                  {lightboxEvent.danceStyle || lightboxEvent.style || 'Dance Event'}
                </span>
                <span className="text-xs text-slate-300 font-bold truncate max-w-xs sm:max-w-md">
                  {lightboxEvent.eventName || lightboxEvent.title}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyEventShareLink(lightboxEvent)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-fuchsia-300 border border-slate-700 cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Event</span>
                </button>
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
                lightboxEvent.eventPhotos?.length
                  ? lightboxEvent.eventPhotos
                  : [lightboxEvent.mediaUrl];
              const currentPhoto = photos[lightboxPhotoIndex] || photos[0];

              return (
                <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] sm:min-h-[440px] overflow-hidden group/stage">
                  <img
                    src={currentPhoto}
                    alt={`${lightboxEvent.eventName || lightboxEvent.title} stage photo`}
                    className="max-h-[60vh] max-w-full object-contain select-none transition-all duration-300"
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
                    Photo {lightboxPhotoIndex + 1} of {photos.length}
                  </div>
                </div>
              );
            })()}

            {/* Thumbnail Strip (if multiple photos) */}
            {(() => {
              const photos =
                lightboxEvent.eventPhotos?.length
                  ? lightboxEvent.eventPhotos
                  : [lightboxEvent.mediaUrl];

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
                          ? 'border-fuchsia-500 ring-2 ring-fuchsia-500/40'
                          : 'border-slate-700 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Thumbnail ${idx + 1}`}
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
                  <Calendar className="h-3.5 w-3.5 text-fuchsia-400" />
                  <span>
                    {lightboxEvent.eventDate} · {lightboxEvent.eventTime}
                  </span>
                  <span>•</span>
                  <MapPin className="h-3.5 w-3.5 text-fuchsia-400" />
                  <span>
                    {lightboxEvent.venue}, {lightboxEvent.location}
                  </span>
                </div>
                {lightboxEvent.concept && (
                  <p className="text-fuchsia-200 font-medium">
                    Concept: {lightboxEvent.concept}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLikeCreation(lightboxEvent.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900 border border-slate-700 cursor-pointer"
                >
                  <Heart
                    className={`h-3.5 w-3.5 ${
                      likedCreationIds.includes(lightboxEvent.id)
                        ? 'fill-rose-500 text-rose-500'
                        : ''
                    }`}
                  />
                  <span>
                    {(lightboxEvent.likesCount || 0) +
                      (likedCreationIds.includes(lightboxEvent.id) ? 1 : 0)}{' '}
                    Likes
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="px-4 py-1.5 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-700 text-white cursor-pointer"
                >
                  Close Lightbox
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. POST DANCE EVENT MODAL (USER REQ: EVENT IMAGE, EVENT NAME, DANCE STYLE, */}
      {/*    ABLE TO UPLOAD MULTIPLE IMAGES, SHARABLE LINK, PRE-SEEDED CIRCLES)      */}
      {/* ========================================================================= */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-fuchsia-950 via-slate-900 to-slate-950 text-white flex items-center justify-between border-b border-fuchsia-900/40">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/40 text-fuchsia-400 flex items-center justify-center">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-100">Post Dance Event</h3>
                  <p className="text-xs text-fuchsia-200/80">
                    Showcase event poster, dance style, stage photos, and shareable link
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
            <form onSubmit={handlePublishDanceEvent} className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* USER REQ: Event Name & Dance Style */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Event Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={postEventName}
                    onChange={(e) => setPostEventName(e.target.value)}
                    placeholder="e.g. Natyanjali Classical Recital 2024"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    Dance Style <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={postDanceStyle}
                    onChange={(e) => setPostDanceStyle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500 bg-white"
                  >
                    <option value="Bharatanatyam">Bharatanatyam</option>
                    <option value="Kathak">Kathak</option>
                    <option value="Odissi">Odissi</option>
                    <option value="Contemporary">Contemporary Dance</option>
                    <option value="Kuchipudi">Kuchipudi</option>
                    <option value="Kathakali">Kathakali</option>
                    <option value="Mohiniyattam">Mohiniyattam</option>
                    <option value="Manipuri">Manipuri</option>
                    <option value="Chhau">Chhau (Mayurbhanj / Seraikella)</option>
                    <option value="Folk Dance">Folk Dance (Garba, Lavani, Bhangra)</option>
                    <option value="Semi-Classical">Semi-Classical & Fusion</option>
                    <option value="Street / Hip-hop">Street / Urban / Hip-hop</option>
                  </select>
                </div>
              </div>

              {/* Date, Time & Venue */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Event Date</label>
                  <input
                    type="text"
                    value={postEventDate}
                    onChange={(e) => setPostEventDate(e.target.value)}
                    placeholder="e.g. Nov 28, 2024"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Time</label>
                  <input
                    type="text"
                    value={postEventTime}
                    onChange={(e) => setPostEventTime(e.target.value)}
                    placeholder="e.g. 6:30 PM IST"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">City / Location</label>
                  <input
                    type="text"
                    value={postCity}
                    onChange={(e) => setPostCity(e.target.value)}
                    placeholder="e.g. Bangalore"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Venue / Auditorium</label>
                <input
                  type="text"
                  value={postVenue}
                  onChange={(e) => setPostVenue(e.target.value)}
                  placeholder="e.g. Kamani Auditorium or Ravindra Kalakshetra"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              {/* USER REQ: 1. Post Dance Event Image (Primary Poster) */}
              <div className="space-y-2 p-4 rounded-2xl bg-fuchsia-50/50 border border-fuchsia-200/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-fuchsia-700" />
                    Primary Event Poster / Image <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-slate-500 font-mono">
                    .jpg, .jpeg, .png (Max 10MB)
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={primaryFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    onChange={handlePrimaryPosterUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => primaryFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 transition-all cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-fuchsia-700" />
                    Upload Event Poster Image
                  </button>

                  <span className="text-xs text-slate-400">or enter image URL:</span>
                </div>

                <input
                  type="url"
                  value={postPrimaryImage}
                  onChange={(e) => {
                    setPostPrimaryImage(e.target.value);
                    if (postGalleryImages.length === 0 && e.target.value) {
                      setPostGalleryImages([e.target.value]);
                    }
                  }}
                  placeholder="https://... direct poster image URL"
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500 bg-white"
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
                        <CheckCircle2 className="h-3.5 w-3.5" /> Event Poster Attached
                      </div>
                      <div className="text-xs text-slate-500">
                        Will be featured as the main stage cover
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* USER REQ: 2. "able to upload multiple images." (Stage Photo Gallery) */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Images className="h-3.5 w-3.5 text-fuchsia-600" />
                    Upload Multiple Stage Images ({postGalleryImages.length} in gallery)
                  </label>
                  <span className="text-xs text-slate-500">
                    Add performance photos, costumes & moments
                  </span>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  <input
                    ref={multiFileInputRef}
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png"
                    onChange={handleMultipleImagesUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => multiFileInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                  >
                    <Plus className="h-3.5 w-3.5 text-fuchsia-600" />
                    Upload Additional Photos
                  </button>

                  <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                    <input
                      type="url"
                      value={additionalImageUrlInput}
                      onChange={(e) => setAdditionalImageUrlInput(e.target.value)}
                      placeholder="https://... stage photo URL"
                      className="flex-1 px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                    <button
                      type="button"
                      onClick={handleAddGalleryUrl}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
                    >
                      Add URL
                    </button>
                  </div>
                </div>

                {/* Multiple Images Grid Preview */}
                {postGalleryImages.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 pt-2">
                    {postGalleryImages.map((imgUrl, idx) => (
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
                          title="Remove photo"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        <span className="absolute bottom-1 left-1 px-1 rounded text-xs font-mono bg-black/60 text-white">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* USER REQ: 3. "sharable link." */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Share2 className="h-3.5 w-3.5 text-fuchsia-600" />
                    Custom Sharable Link (Optional)
                  </label>
                  <span className="text-xs text-slate-400">
                    Auto-generated if left blank
                  </span>
                </div>
                <input
                  type="url"
                  value={postShareableLink}
                  onChange={(e) => setPostShareableLink(e.target.value)}
                  placeholder="https://artistocean.com/events/your-event-name"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              {/* Passes / Ticket Link */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Ticket className="h-3.5 w-3.5 text-emerald-600" />
                  Passes / Registration Link (Optional)
                </label>
                <input
                  type="url"
                  value={postTicketLink}
                  onChange={(e) => setPostTicketLink(e.target.value)}
                  placeholder="https://in.bookmyshow.com/... or auditorium box office"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              {/* Concept & Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Choreography Concept / Theme
                </label>
                <input
                  type="text"
                  value={postConcept}
                  onChange={(e) => setPostConcept(e.target.value)}
                  placeholder="e.g. Cosmic Tandava & Lasya Divine Symmetry"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Event Description & Program Notes
                </label>
                <textarea
                  rows={4}
                  value={postDescription}
                  onChange={(e) => setPostDescription(e.target.value)}
                  placeholder="Share details about the repertoire, accompanying musicians (mridangam, flute, vocal), and thematic arc..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              {/* USER REQ: 4. "every post will be in their pre-seeded circles." */}
              <div className="p-3.5 rounded-2xl bg-fuchsia-50/70 border border-fuchsia-200/80 text-xs text-fuchsia-950 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-fuchsia-900">
                  <Globe2 className="h-4 w-4 text-fuchsia-600" />
                  Automatic Pre-seeded Circles Distribution
                </div>
                <p className="text-xs text-fuchsia-900/90 leading-relaxed">
                  Every dance event post will automatically be published and announced in your 3
                  pre-seeded regional circles:
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryCircles.map((circle, idx) => (
                    <span
                      key={circle.id || idx}
                      className="px-2 py-0.5 rounded-md bg-white text-fuchsia-950 text-xs font-mono border border-fuchsia-200 shadow-xs"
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
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-fuchsia-600 hover:bg-fuchsia-700 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Publish Dance Event & Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. EDIT DANCE EVENT MODAL                                                 */}
      {/* ========================================================================= */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl max-h-[90vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Pencil className="h-4 w-4 text-fuchsia-400" />
                <h3 className="text-sm font-bold">Edit Dance Event</h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingEvent(null)}
                className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditEvent} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Event Name</label>
                <input
                  type="text"
                  required
                  value={editEventName}
                  onChange={(e) => setEditEventName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-fuchsia-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Dance Style</label>
                  <input
                    type="text"
                    value={editDanceStyle}
                    onChange={(e) => setEditDanceStyle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Venue</label>
                  <input
                    type="text"
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Primary Image URL</label>
                <input
                  type="url"
                  value={editPrimaryImage}
                  onChange={(e) => setEditPrimaryImage(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Sharable Link</label>
                <input
                  type="url"
                  value={editShareableLink}
                  onChange={(e) => setEditShareableLink(e.target.value)}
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
                  onClick={() => setEditingEvent(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-700 text-white cursor-pointer shadow-xs"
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
      {eventToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100">
              <Trash2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-900">Delete Dance Event</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-slate-800">
                  "{eventToDelete.eventName || eventToDelete.title}"
                </span>
                ? This will remove all stage photos and announcements from your showcase and
                pre-seeded circles.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEventToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-xs"
              >
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
