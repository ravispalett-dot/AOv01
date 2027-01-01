import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, BandMember, BandRelease, BandPerformance } from '../types';
import { MembershipSeal, VerifiedUserBadge } from './seals/MembershipSeal';
import { ProfileMainCardTitle } from './ProfileMainCardTitle';
import { DigitalVisitingCardTool } from './DigitalVisitingCardTool';
import { MyAwardsTab } from './MyAwardsTab';
import { getArtistOceanId } from '../utils/artistOceanId';
import { getUserPersona } from '../utils/userPersona';
import { compressImageFile } from '../utils/imageUtils';
import {
  Music,
  Users,
  Globe2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
  Share2,
  Copy,
  Check,
  Edit3,
  Plus,
  Trash2,
  Play,
  Pause,
  ExternalLink,
  Award,
  Compass,
  ArrowLeft,
  Heart,
  Eye,
  Send,
  X,
  Search,
  Images,
  MessageSquare,
  RefreshCw,
  PhoneCall,
  CreditCard,
  Save,
  ChevronDown,
  ChevronUp,
  Disc3,
  Radio,
  Sliders,
} from 'lucide-react';

interface BandProfileLandingProps {
  creator: CreatorProfile;
}

const countWords = (text: string): number => {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
};

const DEFAULT_BANNER_PRESETS = [
  {
    name: 'Concert Amphitheatre Stage',
    url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=2000&q=80',
  },
  {
    name: 'Festival Crowd & Golden Lights',
    url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=2000&q=80',
  },
  {
    name: 'Acoustic Soundstage & Spotlights',
    url: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=2000&q=80',
  },
  {
    name: 'Recording Studio & Console',
    url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=2000&q=80',
  },
];

const DEFAULT_PERFORMANCES: BandPerformance[] = [
  {
    id: 'perf-default-1',
    eventName: 'Deccan Sonic Confluence — Headline Amphitheatre Concert',
    date: 'Oct 14, 2025',
    place: 'Chowdiah Memorial Hall, Bengaluru',
    description:
      'Sold-out 90-minute headline set blending contemporary progressive rock with Carnatic rhythmic percussion and quadraphonic stage projection.',
    images: [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: 'perf-default-2',
    eventName: 'Monsoon Acoustic & Brass Courtyard Session',
    date: 'Aug 02, 2025',
    place: 'Sabha Cultural Courtyard, Bengaluru',
    description:
      'Intimate unplugged showcase featuring multilingual ballads in Kannada, Hindi, and English with live string and brass arrangements.',
    images: [
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

export const BandProfileLanding: React.FC<BandProfileLandingProps> = ({ creator }) => {
  const {
    creators,
    activeProfile,
    currentUser,
    posts,
    addPost,
    toggleLikePost,
    likedPostIds,
    addComment,
    isFollowing,
    toggleFollow,
    getRegionalCirclesForCreator,
    navigateToCircle,
    navigateToProfile,
    updateCreatorProfile,
    setActiveModal,
    showToast,
  } = useApp();

  const liveCreator = creators.find((c) => c.id === creator.id) || creator;

  const allProfessionalArtists = useMemo(() => {
    return creators.filter(
      (c) =>
        c.userType === 'Professional Artist' &&
        c.id !== liveCreator.id &&
        c.profileType !== 'Music Band / Ensemble' &&
        !c.bandDetails
    );
  }, [creators, liveCreator.id]);

  // Strict lookup of the Professional Artist who registered this Band Page (no arbitrary fallback)
  const bandOwnerArtist = useMemo(() => {
    return (
      creators.find(
        (c) =>
          c.id !== liveCreator.id &&
          c.profileType !== 'Music Band / Ensemble' &&
          !c.bandDetails &&
          Boolean(
            (liveCreator.bandDetails?.registrantId &&
              c.id === liveCreator.bandDetails.registrantId) ||
              (c.createdBandId && c.createdBandId === liveCreator.id) ||
              (liveCreator.bandDetails?.registrantEmail &&
                c.email &&
                c.email.toLowerCase() === liveCreator.bandDetails.registrantEmail.toLowerCase()) ||
              (liveCreator.userId && c.userId === liveCreator.userId)
          )
      ) || null
    );
  }, [creators, liveCreator]);

  // Strict ownership check: logged-out users and unrelated users cannot edit
  const isOwnProfile = Boolean(
    currentUser &&
      (activeProfile?.id === liveCreator.id ||
        currentUser.profileId === liveCreator.id ||
        (liveCreator.userId && currentUser.id === liveCreator.userId) ||
        (bandOwnerArtist &&
          (activeProfile?.id === bandOwnerArtist.id ||
            currentUser.profileId === bandOwnerArtist.id ||
            (bandOwnerArtist.userId && currentUser.id === bandOwnerArtist.userId))) ||
        currentUser.isAdmin)
  );

  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const canManage = isOwnProfile && !isVisitorPreview;

  useEffect(() => {
    if (!isOwnProfile && isVisitorPreview) {
      setIsVisitorPreview(false);
    }
  }, [isOwnProfile, isVisitorPreview]);

  // Hardware-accelerated scroll-driven Parallax state
  const [heroParallaxY, setHeroParallaxY] = useState(0);
  const [midParallaxY, setMidParallaxY] = useState(0);
  const midParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frameId = 0;
    const updateParallax = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      setHeroParallaxY(Math.min(scrollY * 0.28, 120));

      if (midParallaxRef.current) {
        const rect = midParallaxRef.current.getBoundingClientRect();
        const viewportMid = window.innerHeight * 0.5;
        const delta = (viewportMid - (rect.top + rect.height * 0.5)) * 0.14;
        setMidParallaxY(Math.max(-48, Math.min(48, delta)));
      }
    };

    const handleScroll = () => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  const artistOceanId = getArtistOceanId(liveCreator);
  const isPrime = liveCreator.tier === 'prime';
  const following = currentUser ? isFollowing(liveCreator.id) : false;
  const persona = getUserPersona(liveCreator.userType || 'Professional Artist');

  const defaultBandArtistIds = useMemo(() => {
    const musicFirst = [
      ...allProfessionalArtists.filter((c) => c.primaryCategory === 'Music'),
      ...allProfessionalArtists.filter((c) => c.primaryCategory !== 'Music'),
    ];
    return musicFirst.slice(0, 4).map((c) => c.id);
  }, [allProfessionalArtists]);

  const creatorSocials = useMemo(
    () => [
      {
        id: 'soc-band-web',
        creatorId: liveCreator.id,
        platform: 'website' as const,
        handle: liveCreator.bandDetails?.bandName || liveCreator.artistName,
        url: liveCreator.bandDetails?.bandWebsite || 'https://artistocean.art',
        followers: 'Official Website',
      },
    ],
    [liveCreator]
  );

  const band = liveCreator.bandDetails || {
    registrantName: liveCreator.name || 'Authorized Band Registrant',
    registrantEmail: liveCreator.email || 'registrant@artistocean.com',
    registrantGender: liveCreator.gender || 'Prefer not to say',
    bandName: liveCreator.groupName || liveCreator.artistName || liveCreator.name,
    bandEmail: liveCreator.email || 'bookings@artistocean.art',
    bandWebsite: 'https://artistocean.art',
    bandLogo: liveCreator.avatar,
    bandBanner: DEFAULT_BANNER_PRESETS[0].url,
    bandType: 'Band' as const,
    shortIntro: liveCreator.bio || '',
    yearEstablished: '2021',
    primaryGenre: liveCreator.artStyle?.split('·')[1]?.trim() || 'Progressive Fusion',
    subgenre: 'Carnatic Contemporary Rock',
    languagesPerformed: ['English', 'Hindi', 'Kannada'],
    musicStyles: ['Original Compositions', 'Live Improvisation', 'Fusion Melodies'],
    availableForLive: true,
    bandArtistIds: defaultBandArtistIds,
    performances: DEFAULT_PERFORMANCES,
    members: [
      {
        id: 'm-default-1',
        name: liveCreator.name || 'Lead Founder',
        role: 'Band Registrant · Lead Vocals & Rhythm',
        instrument: 'Vocals & Acoustic Guitar',
        isFounder: true,
      },
      {
        id: 'm-default-2',
        name: 'Aarav Menon',
        role: 'Lead Guitarist & Synths',
        instrument: 'Electric Guitar & Synthesizers',
        isFounder: false,
      },
      {
        id: 'm-default-3',
        name: 'Nandini Rao',
        role: 'Bassist & Carnatic Harmony',
        instrument: '5-String Bass & Classical Vocals',
        isFounder: false,
      },
      {
        id: 'm-default-4',
        name: 'Kabir Deshmukh',
        role: 'Drummer & Konnakol Rhythm',
        instrument: 'Acoustic Drums & Mridangam',
        isFounder: false,
      },
    ],
    releases: [
      {
        id: 'rel-default-1',
        title: `Echoes of ${liveCreator.locality || 'Bengaluru'} (Studio Single)`,
        releaseType: 'Single' as const,
        year: '2026',
        duration: '04:38',
        coverUrl:
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
        streamUrl: 'https://artistocean.art',
        featured: true,
      },
      {
        id: 'rel-default-2',
        title: 'Horizon Chronicles — Live Anthology',
        releaseType: 'EP' as const,
        year: '2025',
        duration: '22:15',
        coverUrl:
          'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
        streamUrl: 'https://artistocean.art',
        featured: true,
      },
    ],
    upcomingShows: [
      {
        id: 'show-default-1',
        title: `${liveCreator.state || 'Karnataka'} Cultural Amphitheatre Headline Set`,
        date: 'Nov 18, 2026',
        time: '7:30 PM IST',
        venue: `${liveCreator.locality || 'Bengaluru'} Center for Performing Arts`,
        city: `${liveCreator.locality || 'Bengaluru'}, ${liveCreator.state || 'Karnataka'}`,
        description:
          'Full 90-minute sonic showcase featuring our new anthology release and guest collaborations.',
        status: 'Confirmed' as const,
      },
      {
        id: 'show-default-2',
        title: 'Winter Indie & Fusion Festival — Main Stage',
        date: 'Dec 12, 2026',
        time: '8:00 PM IST',
        venue: 'Jayamahal Palace Grounds',
        city: 'Bengaluru, Karnataka',
        description: 'Open-air festival performance with full brass and percussion ensemble.',
        status: 'Open Booking' as const,
      },
    ],
    technicalRider: {
      stageSize: 'Minimum 24ft × 18ft covered stage with drum riser',
      soundSystem: 'Stereo Line Array PA + 4 independent stage monitor mixes (or IEMs)',
      backlineNotes:
        '5-piece pro drum kit, 2x Guitar tube combo amps, 1x Bass rig, 4x vocal condenser mics',
      hospitalityNotes:
        'Green room for 4–6 artists, bottled water, warm beverages & soundcheck 2 hours prior',
    },
  };

  const techRider = band.technicalRider || {
    stageSize: 'Minimum 24ft × 18ft covered stage with drum riser',
    soundSystem: 'Stereo Line Array PA + 4 monitor mixes',
    backlineNotes: '5-piece pro drum kit, guitar/bass amps, 4x vocal mics',
    hospitalityNotes: 'Green room for 4–6 artists & soundcheck 2 hours prior',
  };

  const linkedArtistIds = band.bandArtistIds || defaultBandArtistIds;
  const linkedBandArtists = useMemo(() => {
    return linkedArtistIds
      .map((id) => allProfessionalArtists.find((artist) => artist.id === id))
      .filter((a): a is CreatorProfile => Boolean(a));
  }, [linkedArtistIds, allProfessionalArtists]);

  const regionalCircles = getRegionalCirclesForCreator(liveCreator);
  const membersList = band.members || [];
  const releasesList = band.releases || [];
  const performancesList =
    band.performances && band.performances.length > 0 ? band.performances : DEFAULT_PERFORMANCES;
  const showsList = band.upcomingShows || [];
  const awardsList = liveCreator.awards || [];
  const bioText = band.shortIntro || liveCreator.bio || '';
  const bioWordCount = countWords(bioText);

  // Curated stage photography gallery built dynamically from performances + presets
  const stageGalleryPhotos = useMemo(() => {
    const items: { url: string; caption: string }[] = [];
    performancesList.forEach((p) => {
      (p.images || []).forEach((imgUrl) => {
        if (!items.some((x) => x.url === imgUrl)) {
          items.push({ url: imgUrl, caption: `${p.eventName} · ${p.date}` });
        }
      });
    });
    if (items.length < 4) {
      DEFAULT_BANNER_PRESETS.forEach((preset) => {
        if (!items.some((x) => x.url === preset.url)) {
          items.push({ url: preset.url, caption: `${band.bandName} — ${preset.name}` });
        }
      });
    }
    return items.slice(0, 6);
  }, [performancesList, band.bandName]);

  const bandPosts = useMemo(() => {
    const direct = posts.filter((p) => p.creatorId === liveCreator.id);
    if (direct.length > 0) return direct;
    return posts
      .filter((p) => p.category === 'Music' || p.category === liveCreator.primaryCategory)
      .slice(0, 4);
  }, [posts, liveCreator.id, liveCreator.primaryCategory]);

  // UI states
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [expandBio, setExpandBio] = useState(false);
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [showAwardsManager, setShowAwardsManager] = useState(false);
  const [showVisitingCardModal, setShowVisitingCardModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);

  const activeTrack =
    releasesList.find((r) => r.id === playingTrackId) || releasesList[0] || null;

  // Below-card Inline Edit Mode
  const [isEditingInline, setIsEditingInline] = useState(false);
  const [inlineDraft, setInlineDraft] = useState({
    bandName: band.bandName,
    bandType: band.bandType,
    yearEstablished: band.yearEstablished || '2021',
    primaryGenre: band.primaryGenre,
    subgenre: band.subgenre || '',
    languagesText: (band.languagesPerformed || []).join(', '),
    stylesText: (band.musicStyles || []).join(', '),
    bandEmail: band.bandEmail,
    bandWebsite: band.bandWebsite,
    availableForLive: band.availableForLive,
    shortIntro: bioText,
    stageSize: techRider.stageSize,
    soundSystem: techRider.soundSystem,
    backlineNotes: techRider.backlineNotes,
    hospitalityNotes: techRider.hospitalityNotes,
  });

  // Top-card Edit Modal & sub-modals
  const [isEditingBand, setIsEditingBand] = useState(false);
  const [showArtistBrowserModal, setShowArtistBrowserModal] = useState(false);
  const [artistSearchQuery, setArtistSearchQuery] = useState('');
  const [artistDisciplineFilter, setArtistDisciplineFilter] = useState<string>('All');
  const [showPublishPerformance, setShowPublishPerformance] = useState(false);
  const [showPublishUpcoming, setShowPublishUpcoming] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showAddRelease, setShowAddRelease] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showBannerModal, setShowBannerModal] = useState(false);

  // AI Bio Modal
  const [showAiBioModal, setShowAiBioModal] = useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [aiGeneratedBio, setAiGeneratedBio] = useState('');

  // Wall post & comment state
  const [showNewPostComposer, setShowNewPostComposer] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [newPostMediaUrl, setNewPostMediaUrl] = useState('');
  const [expandedPostCommentsId, setExpandedPostCommentsId] = useState<string | null>(null);
  const [postCommentInputs, setPostCommentInputs] = useState<Record<string, string>>({});

  const perfFileInputRef = useRef<HTMLInputElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  const [editBandForm, setEditBandForm] = useState({
    bandName: band.bandName,
    bandEmail: band.bandEmail,
    bandWebsite: band.bandWebsite,
    bandType: band.bandType,
    yearEstablished: band.yearEstablished || '2021',
    primaryGenre: band.primaryGenre,
    subgenre: band.subgenre || '',
    languagesText: (band.languagesPerformed || []).join(', '),
    stylesText: (band.musicStyles || []).join(', '),
    shortIntro: band.shortIntro || liveCreator.bio || '',
    availableForLive: band.availableForLive,
  });

  const [newPerformance, setNewPerformance] = useState({
    eventName: '',
    date: '',
    place: '',
    description: '',
    images: [] as string[],
    imageUrlInput: '',
  });

  const [newShow, setNewShow] = useState({
    title: '',
    date: '',
    time: '7:30 PM IST',
    venue: '',
    city: `${liveCreator.locality || 'Bengaluru'}, ${liveCreator.state || 'Karnataka'}`,
    description: '',
    status: 'Confirmed' as 'Confirmed' | 'Open Booking' | 'Sold Out',
  });

  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    instrument: '',
    isFounder: false,
  });

  const [newRelease, setNewRelease] = useState({
    title: '',
    releaseType: 'Single' as BandRelease['releaseType'],
    year: '2026',
    duration: '04:15',
    streamUrl: band.bandWebsite || 'https://artistocean.art',
  });

  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: 'Live Performance / Concert Booking',
    eventDatePlace: '',
    message: '',
  });

  const [bookingInquiry, setBookingInquiry] = useState({
    organizerName: '',
    organizerEmail: '',
    eventDate: '',
    venueCity: '',
    eventType: 'Music Festival / Concert',
    notes: '',
  });

  const openInlineEdit = () => {
    if (!canManage) return;
    setInlineDraft({
      bandName: band.bandName,
      bandType: band.bandType,
      yearEstablished: band.yearEstablished || '2021',
      primaryGenre: band.primaryGenre,
      subgenre: band.subgenre || '',
      languagesText: (band.languagesPerformed || []).join(', '),
      stylesText: (band.musicStyles || []).join(', '),
      bandEmail: band.bandEmail,
      bandWebsite: band.bandWebsite,
      availableForLive: band.availableForLive,
      shortIntro: bioText,
      stageSize: techRider.stageSize,
      soundSystem: techRider.soundSystem,
      backlineNotes: techRider.backlineNotes,
      hospitalityNotes: techRider.hospitalityNotes,
    });
    setIsEditingInline(true);
  };

  const openTopEditModal = () => {
    if (!canManage) return;
    setEditBandForm({
      bandName: band.bandName,
      bandEmail: band.bandEmail,
      bandWebsite: band.bandWebsite,
      bandType: band.bandType,
      yearEstablished: band.yearEstablished || '2021',
      primaryGenre: band.primaryGenre,
      subgenre: band.subgenre || '',
      languagesText: (band.languagesPerformed || []).join(', '),
      stylesText: (band.musicStyles || []).join(', '),
      shortIntro: bioText,
      availableForLive: band.availableForLive,
    });
    setIsEditingBand(true);
  };

  const handleSaveInlineEdits = () => {
    if (!canManage) return;
    if (!inlineDraft.bandName.trim()) {
      showToast('Band / Ensemble name is required');
      return;
    }
    const parsedLanguages = inlineDraft.languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedStyles = inlineDraft.stylesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    updateCreatorProfile(liveCreator.id, {
      name: inlineDraft.bandName.trim(),
      artistName: inlineDraft.bandName.trim(),
      groupName: inlineDraft.bandName.trim(),
      email: inlineDraft.bandEmail.trim(),
      bio: inlineDraft.shortIntro.trim(),
      artStyle: `${inlineDraft.bandType} · ${inlineDraft.primaryGenre}${
        inlineDraft.subgenre.trim() ? ` (${inlineDraft.subgenre.trim()})` : ''
      }`,
      bandDetails: {
        ...band,
        bandName: inlineDraft.bandName.trim(),
        bandType: inlineDraft.bandType,
        yearEstablished: inlineDraft.yearEstablished.trim(),
        primaryGenre: inlineDraft.primaryGenre.trim(),
        subgenre: inlineDraft.subgenre.trim(),
        languagesPerformed:
          parsedLanguages.length > 0 ? parsedLanguages : band.languagesPerformed,
        musicStyles: parsedStyles.length > 0 ? parsedStyles : band.musicStyles,
        bandEmail: inlineDraft.bandEmail.trim(),
        bandWebsite: inlineDraft.bandWebsite.trim(),
        availableForLive: inlineDraft.availableForLive,
        shortIntro: inlineDraft.shortIntro.trim(),
        technicalRider: {
          stageSize: inlineDraft.stageSize.trim(),
          soundSystem: inlineDraft.soundSystem.trim(),
          backlineNotes: inlineDraft.backlineNotes.trim(),
          hospitalityNotes: inlineDraft.hospitalityNotes.trim(),
        },
      },
    });
    setIsEditingInline(false);
    showToast('Band details & technical rider saved.');
  };

  const handleReturnToArtistProfile = () => {
    if (bandOwnerArtist) {
      navigateToProfile(bandOwnerArtist.id);
      showToast(
        `Returned to ${bandOwnerArtist.artistName || bandOwnerArtist.name} (My Profile)`
      );
    }
  };

  const handleCopyBandLink = () => {
    const slug = (band.bandName || 'band').toLowerCase().replace(/[^a-z0-9]/g, '-');
    const url = `${window.location.origin}/#band-profile-${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedUrl(true);
    showToast('Music Band Page URL copied to clipboard!');
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleCopyPressBio = () => {
    navigator.clipboard?.writeText(bioText).catch(() => {});
    setCopiedBio(true);
    showToast('Official Band Press Bio copied!');
    setTimeout(() => setCopiedBio(false), 2500);
  };

  const handleCopyBandEmail = () => {
    navigator.clipboard?.writeText(band.bandEmail).catch(() => {});
    setCopiedEmail(true);
    showToast(`Copied official band email: ${band.bandEmail}`);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const handleToggleLiveStatus = () => {
    if (!canManage) return;
    const nextStatus = !band.availableForLive;
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        availableForLive: nextStatus,
      },
    });
    showToast(
      nextStatus
        ? `${band.bandName} is now Open for Live Shows & Bookings.`
        : `${band.bandName} is now set to Studio / Recording Only.`
    );
  };

  const handleToggleBandArtist = (artist: CreatorProfile) => {
    if (!canManage) return;
    const exists = linkedArtistIds.includes(artist.id);
    const updatedIds = exists
      ? linkedArtistIds.filter((id) => id !== artist.id)
      : [...linkedArtistIds, artist.id];

    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        bandArtistIds: updatedIds,
      },
    });

    showToast(
      exists
        ? `Removed ${artist.artistName || artist.name} from Band Artists`
        : `Linked ${artist.artistName || artist.name} to ${band.bandName}`
    );
  };

  const handleGenerateAiBio = async () => {
    if (!canManage) return;
    setIsGeneratingBio(true);
    try {
      const response = await fetch('/api/generate-band-bio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bandName: band.bandName,
          bandType: band.bandType,
          primaryGenre: band.primaryGenre,
          subgenre: band.subgenre,
          languagesPerformed: band.languagesPerformed,
          musicStyles: band.musicStyles,
          yearEstablished: band.yearEstablished,
          city: liveCreator.cityVillage || liveCreator.locality || 'Bengaluru',
          state: liveCreator.state || 'Karnataka',
          currentIntro: bioText,
        }),
      });

      const data = await response.json();
      if (data && data.bio) {
        setAiGeneratedBio(data.bio);
        setShowAiBioModal(true);
        showToast('Generated band press biography.');
      } else {
        showToast('Could not generate biography. Please check server connection.');
      }
    } catch {
      showToast('Error generating biography. Please try again.');
    } finally {
      setIsGeneratingBio(false);
    }
  };

  const handleApplyAiBio = () => {
    if (!canManage || !aiGeneratedBio.trim()) return;
    updateCreatorProfile(liveCreator.id, {
      bio: aiGeneratedBio.trim(),
      bandDetails: {
        ...band,
        shortIntro: aiGeneratedBio.trim(),
      },
    });
    setShowAiBioModal(false);
    showToast('Applied Band Description to profile.');
  };

  const handleSelectBannerPreset = (url: string) => {
    if (!canManage) return;
    updateCreatorProfile(liveCreator.id, {
      coverPhoto: url,
      bandDetails: {
        ...band,
        bandBanner: url,
      },
    });
    setShowBannerModal(false);
    showToast('Band hero banner updated.');
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canManage) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      updateCreatorProfile(liveCreator.id, {
        coverPhoto: compressed,
        bandDetails: {
          ...band,
          bandBanner: compressed,
        },
      });
      setShowBannerModal(false);
      showToast('Custom banner uploaded.');
    } catch {
      showToast('Failed to process image');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!canManage) return;
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      updateCreatorProfile(liveCreator.id, {
        avatar: compressed,
        bandDetails: {
          ...band,
          bandLogo: compressed,
        },
      });
      showToast('Band logo updated.');
    } catch {
      showToast('Failed to process logo');
    }
  };

  const handleSaveBandEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!editBandForm.bandName.trim()) {
      showToast('Band / Ensemble name is required');
      return;
    }
    const parsedLanguages = editBandForm.languagesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedStyles = editBandForm.stylesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    updateCreatorProfile(liveCreator.id, {
      name: editBandForm.bandName.trim(),
      artistName: editBandForm.bandName.trim(),
      groupName: editBandForm.bandName.trim(),
      email: editBandForm.bandEmail.trim(),
      bio: editBandForm.shortIntro.trim(),
      artStyle: `${editBandForm.bandType} · ${editBandForm.primaryGenre}${
        editBandForm.subgenre ? ` (${editBandForm.subgenre})` : ''
      }`,
      bandDetails: {
        ...band,
        bandName: editBandForm.bandName.trim(),
        bandEmail: editBandForm.bandEmail.trim(),
        bandWebsite: editBandForm.bandWebsite.trim(),
        bandType: editBandForm.bandType,
        yearEstablished: editBandForm.yearEstablished.trim(),
        primaryGenre: editBandForm.primaryGenre.trim(),
        subgenre: editBandForm.subgenre.trim(),
        languagesPerformed:
          parsedLanguages.length > 0 ? parsedLanguages : band.languagesPerformed,
        musicStyles: parsedStyles.length > 0 ? parsedStyles : band.musicStyles,
        shortIntro: editBandForm.shortIntro.trim(),
        availableForLive: editBandForm.availableForLive,
      },
    });
    setIsEditingBand(false);
    showToast('Music Band Page Basic Information updated.');
  };

  const handlePerformanceUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const compressedList: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const c = await compressImageFile(files[i]);
        compressedList.push(c);
      }
      setNewPerformance((prev) => ({
        ...prev,
        images: [...prev.images, ...compressedList],
      }));
      showToast(`Added ${compressedList.length} performance photo(s)`);
    } catch {
      showToast('Error uploading images');
    }
  };

  const handleAddPerformanceImageByUrl = () => {
    if (!newPerformance.imageUrlInput.trim()) return;
    setNewPerformance((prev) => ({
      ...prev,
      images: [...prev.images, prev.imageUrlInput.trim()],
      imageUrlInput: '',
    }));
    showToast('Image URL added');
  };

  const handlePublishPerformanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!newPerformance.eventName.trim() || !newPerformance.date.trim() || !newPerformance.place.trim()) {
      showToast('Please fill in Event Name, Date, and Place');
      return;
    }
    const finalImages =
      newPerformance.images.length > 0
        ? newPerformance.images
        : [
            'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
          ];

    const created: BandPerformance = {
      id: `perf-${Date.now()}`,
      eventName: newPerformance.eventName.trim(),
      date: newPerformance.date.trim(),
      place: newPerformance.place.trim(),
      description:
        newPerformance.description.trim() ||
        'Live headline concert featuring original compositions and collaborative guest artists.',
      images: finalImages,
    };

    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        performances: [created, ...performancesList],
      },
    });

    setNewPerformance({
      eventName: '',
      date: '',
      place: '',
      description: '',
      images: [],
      imageUrlInput: '',
    });
    setShowPublishPerformance(false);
    showToast(`Published "${created.eventName}".`);
  };

  const handleDeletePerformance = (id: string) => {
    if (!canManage) return;
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        performances: performancesList.filter((p) => p.id !== id),
      },
    });
    showToast('Performance removed');
  };

  const handlePublishUpcomingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!newShow.title.trim() || !newShow.date.trim() || !newShow.venue.trim()) {
      showToast('Please fill in Concert Title, Date, and Venue');
      return;
    }
    const created = {
      id: `show-${Date.now()}`,
      title: newShow.title.trim(),
      date: newShow.date.trim(),
      time: newShow.time.trim() || '7:30 PM IST',
      venue: newShow.venue.trim(),
      city: newShow.city.trim() || `${liveCreator.locality}, ${liveCreator.state}`,
      description:
        newShow.description.trim() ||
        'Live concert performance featuring original repertoire and ensemble arrangements.',
      status: newShow.status,
    };
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        upcomingShows: [created, ...showsList],
      },
    });
    setNewShow({
      title: '',
      date: '',
      time: '7:30 PM IST',
      venue: '',
      city: `${liveCreator.locality || 'Bengaluru'}, ${liveCreator.state || 'Karnataka'}`,
      description: '',
      status: 'Confirmed',
    });
    setShowPublishUpcoming(false);
    showToast(`Announced "${created.title}".`);
  };

  const handleDeleteUpcomingShow = (id: string) => {
    if (!canManage) return;
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        upcomingShows: showsList.filter((s) => s.id !== id),
      },
    });
    showToast('Upcoming show removed');
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!newMember.name.trim() || !newMember.role.trim()) {
      showToast('Please enter member name and role');
      return;
    }
    const created: BandMember = {
      id: `member-${Date.now()}`,
      name: newMember.name.trim(),
      role: newMember.role.trim(),
      instrument: newMember.instrument.trim() || 'Multi-Instrumentalist',
      isFounder: newMember.isFounder,
    };
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        members: [...membersList, created],
      },
    });
    setNewMember({ name: '', role: '', instrument: '', isFounder: false });
    setShowAddMember(false);
    showToast(`Added ${created.name} to lineup.`);
  };

  const handleRemoveMember = (id: string) => {
    if (!canManage) return;
    if (membersList.length <= 1) {
      showToast('Band roster must have at least one member');
      return;
    }
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        members: membersList.filter((m) => m.id !== id),
      },
    });
    showToast('Member removed from lineup');
  };

  const handleAddRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!newRelease.title.trim()) {
      showToast('Please enter a release or track title');
      return;
    }
    const created: BandRelease = {
      id: `rel-${Date.now()}`,
      title: newRelease.title.trim(),
      releaseType: newRelease.releaseType,
      year: newRelease.year || '2026',
      duration: newRelease.duration || '04:12',
      coverUrl:
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      streamUrl: newRelease.streamUrl || band.bandWebsite,
      featured: true,
    };
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        releases: [created, ...releasesList],
      },
    });
    setNewRelease({
      title: '',
      releaseType: 'Single',
      year: '2026',
      duration: '04:15',
      streamUrl: band.bandWebsite || 'https://artistocean.art',
    });
    setShowAddRelease(false);
    showToast(`Published "${created.title}".`);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (!newPostText.trim()) {
      showToast('Please enter text for your post');
      return;
    }
    addPost(
      newPostText.trim(),
      newPostMediaUrl.trim() || undefined,
      undefined,
      undefined,
      'Band Updates',
      'Music',
      'collective'
    );
    setNewPostText('');
    setNewPostMediaUrl('');
    setShowNewPostComposer(false);
    showToast('Band post published to Wall.');
  };

  const handleContactFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.senderName.trim() || !contactForm.senderEmail.trim() || !contactForm.message.trim()) {
      showToast('Please enter your name, email, and message');
      return;
    }
    showToast(`Inquiry sent to ${band.bandName} (${band.bandEmail}).`);
    setContactForm({
      senderName: '',
      senderEmail: '',
      senderPhone: '',
      subject: 'Live Performance / Concert Booking',
      eventDatePlace: '',
      message: '',
    });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingInquiry.organizerName.trim() || !bookingInquiry.organizerEmail.trim()) {
      showToast('Please fill in your name and contact email');
      return;
    }
    setShowBookingModal(false);
    showToast(`Booking inquiry sent to ${band.bandName} (${band.bandEmail}).`);
    setBookingInquiry({
      organizerName: '',
      organizerEmail: '',
      eventDate: '',
      venueCity: '',
      eventType: 'Music Festival / Concert',
      notes: '',
    });
  };

  const filteredProfessionalArtists = useMemo(() => {
    const q = artistSearchQuery.trim().toLowerCase();
    return allProfessionalArtists.filter((artist) => {
      const matchesDiscipline =
        artistDisciplineFilter === 'All' || artist.primaryCategory === artistDisciplineFilter;
      const matchesQuery =
        !q ||
        artist.name.toLowerCase().includes(q) ||
        artist.artistName.toLowerCase().includes(q) ||
        artist.primaryCategory.toLowerCase().includes(q) ||
        artist.artStyle.toLowerCase().includes(q) ||
        (artist.locality || '').toLowerCase().includes(q) ||
        (artist.state || '').toLowerCase().includes(q);
      return matchesDiscipline && matchesQuery;
    });
  }, [allProfessionalArtists, artistSearchQuery, artistDisciplineFilter]);

  const availableDisciplines = useMemo(() => {
    const set = new Set<string>(allProfessionalArtists.map((a) => a.primaryCategory));
    return ['All', ...Array.from(set)];
  }, [allProfessionalArtists]);

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const visiblePosts = showAllPosts ? bandPosts : bandPosts.slice(0, 4);
  const locationSummary = `${liveCreator.cityVillage || liveCreator.locality || 'Bengaluru'}, ${
    liveCreator.state || 'Karnataka'
  }, ${liveCreator.country || 'India'}`;

  return (
    <div id="band-overview" className="min-h-screen bg-slate-100 text-slate-900 pb-16">
      {/* ================= FULL-BLEED MODERN PARALLAX STAGE HERO ================= */}
      <section
        id="band-hero"
        className="relative overflow-hidden bg-slate-950 text-white onboarding-white-text pt-5 pb-12 sm:pt-7 sm:pb-14"
      >
        {/* Scroll-Driven Parallax Stage Image Layer */}
        <div
          className="absolute inset-0 z-0 pointer-events-none will-change-transform"
          style={{
            transform: `translate3d(0, ${heroParallaxY}px, 0) scale(1.16)`,
          }}
        >
          <img
            src={band.bandBanner || liveCreator.coverPhoto || DEFAULT_BANNER_PRESETS[0].url}
            alt={band.bandName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-55"
          />
        </div>

        {/* Modern Sleek Gradient Veil */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(2,6,23,0.72) 0%, rgba(15,23,42,0.68) 45%, rgba(2,6,23,0.96) 100%)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
          {/* Top-of-Card Glass Control Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/15">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {canManage && bandOwnerArtist && (
                <button
                  type="button"
                  onClick={handleReturnToArtistProfile}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>My Profile</span>
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 font-bold text-cyan-300 uppercase tracking-widest text-xs">
                <Radio className="h-3.5 w-3.5 text-cyan-400" />
                <span>Music Band / Ensemble</span>
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-200 font-medium">
                {band.bandType}
                {band.yearEstablished ? ` · Est. ${band.yearEstablished}` : ''}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {canManage && (
                <>
                  <button
                    type="button"
                    onClick={openTopEditModal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBannerModal(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold text-xs border border-white/20 transition-colors cursor-pointer"
                  >
                    <Images className="h-3.5 w-3.5" />
                    <span>Banner</span>
                  </button>
                </>
              )}

              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => setIsVisitorPreview((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border backdrop-blur-md transition-colors cursor-pointer ${
                    isVisitorPreview
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                      : 'bg-white/15 hover:bg-white/25 text-white border-white/20'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{isVisitorPreview ? 'Exit Visitor View' : 'Visitor View'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyBandLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white font-semibold text-xs border border-white/20 transition-colors cursor-pointer"
              >
                {copiedUrl ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Share2 className="h-3.5 w-3.5" />
                )}
                <span>{copiedUrl ? 'Copied' : 'Share'}</span>
              </button>
            </div>
          </div>

          {/* Center Hero Stage Profile Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4 sm:gap-5 min-w-0">
              {/* 1:1 Framed Artist / Band Cover Image */}
              <div className="relative shrink-0">
                <img
                  src={band.bandLogo || liveCreator.avatar}
                  alt={band.bandName}
                  referrerPolicy="no-referrer"
                  className="h-24 w-24 sm:h-28 sm:w-28 aspect-square rounded-2xl object-cover border-2 border-white/30 bg-slate-900 shadow-2xl"
                />
                {canManage && (
                  <>
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      title="Update Band Cover Logo"
                      className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 border border-slate-900 shadow-lg cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </>
                )}
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <ProfileMainCardTitle
                    creator={{
                      ...liveCreator,
                      artistName: band.bandName || liveCreator.artistName || liveCreator.name,
                      profileType: liveCreator.profileType || 'Music Band / Ensemble',
                    }}
                    fallbackCreator={creator}
                    variant="dark"
                  />
                  <div className="flex items-center gap-1.5">
                    <MembershipSeal
                      tier={isPrime ? 'prime' : 'basic'}
                      profileType={creator.profileType || 'Music Band / Ensemble'}
                      userType={creator.userType}
                      size="sm"
                    />
                    <VerifiedUserBadge
                      verificationStatus={creator.verificationStatus}
                      profileType={creator.profileType || 'Music Band / Ensemble'}
                      userType={creator.userType}
                      size="sm"
                    />
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-cyan-200 font-semibold">
                  {band.primaryGenre}
                  {band.subgenre ? ` · ${band.subgenre}` : ''}
                  <span className="text-slate-400 mx-2">|</span>
                  <span className="text-slate-100 font-normal">
                    {(band.languagesPerformed || []).join(' · ')}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-rose-400" />
                    {locationSummary}
                  </span>
                  <span className="font-mono text-cyan-200/90 tabular-nums">{artistOceanId}</span>
                  {canManage ? (
                    <button
                      type="button"
                      onClick={handleToggleLiveStatus}
                      className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 hover:text-emerald-200 underline underline-offset-2 cursor-pointer"
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          band.availableForLive ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      {band.availableForLive
                        ? 'Open for Live Shows (Toggle)'
                        : 'Studio Only (Toggle)'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-300">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          band.availableForLive ? 'bg-emerald-400' : 'bg-amber-400'
                        }`}
                      />
                      {band.availableForLive ? 'Open for Live Bookings' : 'Studio / Recording'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right Metrics & Booking CTA */}
            <div className="flex flex-wrap md:flex-col md:items-end justify-between gap-3 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-white/15">
              <div className="flex items-center gap-5 text-center tabular-nums">
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    {linkedBandArtists.length + membersList.length}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">Artists</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    {performancesList.length}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">Shows</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    {releasesList.length}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">Releases</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-white leading-none">
                    {liveCreator.stats.followersCount}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">Followers</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!currentUser) {
                      setActiveModal('login');
                      return;
                    }
                    toggleFollow(liveCreator.id);
                  }}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    following
                      ? 'bg-white/20 text-white border border-white/25'
                      : 'bg-white text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  {following ? 'Following' : '+ Follow Band'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookingModal(true)}
                  className="px-4 py-1.5 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                >
                  Book Band
                </button>
              </div>
            </div>
          </div>

          {/* Modern Frosted Glass Featured Release Soundstrip */}
          {activeTrack && (
            <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={resolveSafeImageUrl(activeTrack.coverUrl)}
                  alt={activeTrack.title}
                  referrerPolicy="no-referrer"
                  className="h-9 w-9 rounded-lg object-cover aspect-square border border-white/25 shrink-0"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPlayingTrackId((prev) =>
                      prev === activeTrack.id ? null : activeTrack.id
                    )
                  }
                  className="h-8 w-8 rounded-full bg-cyan-400 hover:bg-cyan-300 text-slate-950 flex items-center justify-center shrink-0 cursor-pointer"
                  title={playingTrackId === activeTrack.id ? 'Pause preview' : 'Play preview'}
                >
                  {playingTrackId === activeTrack.id ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 ml-0.5" />
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Disc3
                      className={`h-3.5 w-3.5 text-cyan-300 shrink-0 ${
                        playingTrackId === activeTrack.id ? 'animate-spin' : ''
                      }`}
                    />
                    <span className="text-xs uppercase tracking-widest font-bold text-cyan-300">
                      {playingTrackId === activeTrack.id ? 'Playing Track Preview' : 'Featured Release'}
                    </span>
                  </div>
                  <p className="font-semibold text-white truncate">
                    {activeTrack.title} · {activeTrack.releaseType} ({activeTrack.year})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-slate-200 tabular-nums">
                {playingTrackId === activeTrack.id && (
                  <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                    <span className="w-0.5 h-2 bg-cyan-300 animate-pulse" />
                    <span className="w-0.5 h-3.5 bg-white animate-pulse" />
                    <span className="w-0.5 h-2 bg-cyan-300 animate-pulse" />
                    <span className="w-0.5 h-3 bg-white animate-pulse" />
                  </span>
                )}
                <span className="font-mono text-slate-100">{activeTrack.duration}</span>
                {activeTrack.streamUrl && (
                  <a
                    href={
                      activeTrack.streamUrl.startsWith('http')
                        ? activeTrack.streamUrl
                        : `https://${activeTrack.streamUrl}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 font-semibold underline underline-offset-2"
                  >
                    <span>Stream</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= MODERN UNIFIED DATA INNER SHEET (OVERLAPPING HERO) ================= */}
      <div className="relative z-10 -mt-6 max-w-6xl mx-auto px-4 sm:px-6">
        <main className="rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-xl overflow-hidden divide-y divide-slate-200">
          {/* Modern Toolbar Header + Below-Card Edit Trigger */}
          <div className="px-5 py-3 bg-slate-50/90 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-xs">
                Band Data & Media Sheet
              </span>
              <nav className="flex flex-wrap items-center gap-3 text-slate-600 font-semibold">
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-overview')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-gallery')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Stage Photos
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-artists')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Lineup
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-shows')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Concerts
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-discography')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Discography
                </button>
                <button
                  type="button"
                  onClick={() => scrollToAnchor('section-wall')}
                  className="hover:text-slate-950 underline-offset-4 hover:underline cursor-pointer"
                >
                  Posts & Booking
                </button>
              </nav>
            </div>

            {canManage && (
              <div className="flex items-center gap-2">
                {!isEditingInline ? (
                  <button
                    type="button"
                    onClick={openInlineEdit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Edit Details</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsEditingInline(false)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveInlineEdits}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save All Changes</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* ================= 1. BAND STORY + IMAGE + SPECIFICATIONS TABLE ================= */}
          <section
            id="section-overview"
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
          >
            {/* Left 5 Cols: Visual Snapshot + Press Bio */}
            <div className="lg:col-span-5 p-5 space-y-3 bg-slate-50/50">
              <div className="relative h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
                <img
                  src={stageGalleryPhotos[0]?.url || DEFAULT_BANNER_PRESETS[1].url}
                  alt={`${band.bandName} live showcase`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent p-3 flex items-end justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                      Ensemble Spotlight
                    </p>
                    <p className="text-xs font-bold text-white truncate">
                      {band.primaryGenre} · {liveCreator.locality || 'India'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        url: stageGalleryPhotos[0]?.url || DEFAULT_BANNER_PRESETS[1].url,
                        caption: `${band.bandName} — Stage Feature`,
                      })
                    }
                    className="px-2 py-1 rounded bg-white/20 backdrop-blur-md text-xs font-semibold text-white hover:bg-white/30 cursor-pointer"
                  >
                    Zoom
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                  <span>About {band.bandName} ({bioWordCount}w)</span>
                </h2>
                <div className="flex items-center gap-1.5">
                  {canManage && (
                    <button
                      type="button"
                      onClick={handleGenerateAiBio}
                      disabled={isGeneratingBio}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles
                        className={`h-3 w-3 text-cyan-600 ${isGeneratingBio ? 'animate-spin' : ''}`}
                      />
                      <span>{isGeneratingBio ? 'Drafting...' : 'AI Bio'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyPressBio}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium cursor-pointer"
                  >
                    {copiedBio ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    <span>{copiedBio ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {isEditingInline ? (
                <textarea
                  rows={5}
                  value={inlineDraft.shortIntro}
                  onChange={(e) =>
                    setInlineDraft({ ...inlineDraft, shortIntro: e.target.value })
                  }
                  placeholder="Write band biography, sound story, influences, and touring highlights..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 leading-relaxed"
                />
              ) : (
                <div>
                  <p
                    className={`text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line ${
                      !expandBio ? 'line-clamp-4' : ''
                    }`}
                  >
                    {bioText ||
                      `${band.bandName} is an active ${band.bandType.toLowerCase()} specializing in ${band.primaryGenre}, blending live acoustic craftsmanship with modern stage production.`}
                  </p>
                  {bioWordCount > 35 && (
                    <button
                      type="button"
                      onClick={() => setExpandBio((prev) => !prev)}
                      className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-900 cursor-pointer"
                    >
                      <span>{expandBio ? 'Show less' : 'Read full biography'}</span>
                      {expandBio ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              )}

              {regionalCircles.length > 0 && (
                <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-bold text-slate-500 uppercase text-xs tracking-wider">
                    Regional Circles:
                  </span>
                  {regionalCircles.map((circle) => (
                    <button
                      key={circle.id}
                      type="button"
                      onClick={() => navigateToCircle(circle.id)}
                      className="inline-flex items-center gap-1 text-cyan-700 hover:text-cyan-900 font-semibold underline underline-offset-2 cursor-pointer"
                    >
                      <Compass className="h-3 w-3" />
                      <span>{circle.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right 7 Cols: Structured Specification Table */}
            <div className="lg:col-span-7 p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Band Specifications & Directory</span>
                </h2>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  {artistOceanId}
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <th className="w-36 bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Band / Ensemble
                      </th>
                      <td className="px-3 py-2 font-semibold text-slate-950">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.bandName}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, bandName: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          band.bandName
                        )}
                      </td>
                      <th className="w-32 bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Type & Est.
                      </th>
                      <td className="px-3 py-2 text-slate-800 tabular-nums">
                        {isEditingInline ? (
                          <div className="flex items-center gap-1.5">
                            <select
                              value={inlineDraft.bandType}
                              onChange={(e) =>
                                setInlineDraft({
                                  ...inlineDraft,
                                  bandType: e.target.value as typeof band.bandType,
                                })
                              }
                              className="rounded border border-slate-300 px-1.5 py-1 text-xs bg-white text-slate-900"
                            >
                              <option value="Band">Band</option>
                              <option value="Choir">Choir</option>
                              <option value="Orchestra">Orchestra</option>
                              <option value="Instrumental Ensemble">Instrumental Ensemble</option>
                              <option value="Other">Other</option>
                            </select>
                            <input
                              type="text"
                              value={inlineDraft.yearEstablished}
                              onChange={(e) =>
                                setInlineDraft({
                                  ...inlineDraft,
                                  yearEstablished: e.target.value,
                                })
                              }
                              className="w-16 rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                            />
                          </div>
                        ) : (
                          `${band.bandType} · Est. ${band.yearEstablished || '2021'}`
                        )}
                      </td>
                    </tr>

                    <tr>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Genre & Subgenre
                      </th>
                      <td className="px-3 py-2 text-slate-900">
                        {isEditingInline ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={inlineDraft.primaryGenre}
                              onChange={(e) =>
                                setInlineDraft({ ...inlineDraft, primaryGenre: e.target.value })
                              }
                              className="w-1/2 rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                            />
                            <input
                              type="text"
                              value={inlineDraft.subgenre}
                              onChange={(e) =>
                                setInlineDraft({ ...inlineDraft, subgenre: e.target.value })
                              }
                              className="w-1/2 rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                            />
                          </div>
                        ) : (
                          `${band.primaryGenre}${band.subgenre ? ` · ${band.subgenre}` : ''}`
                        )}
                      </td>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Live Status
                      </th>
                      <td className="px-3 py-2">
                        {isEditingInline ? (
                          <label className="inline-flex items-center gap-1.5 font-semibold text-slate-800 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={inlineDraft.availableForLive}
                              onChange={(e) =>
                                setInlineDraft({
                                  ...inlineDraft,
                                  availableForLive: e.target.checked,
                                })
                              }
                              className="rounded border-slate-300"
                            />
                            <span>Available for Live Shows</span>
                          </label>
                        ) : (
                          <span
                            className={`font-semibold ${
                              band.availableForLive ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            {band.availableForLive ? 'Open for Live Bookings' : 'Studio Only'}
                          </span>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Languages
                      </th>
                      <td className="px-3 py-2 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.languagesText}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, languagesText: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          (band.languagesPerformed || []).join(', ') || 'Instrumental'
                        )}
                      </td>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Music Styles
                      </th>
                      <td className="px-3 py-2 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.stylesText}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, stylesText: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          (band.musicStyles || []).join(', ')
                        )}
                      </td>
                    </tr>

                    <tr>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Official Email
                      </th>
                      <td className="px-3 py-2">
                        {isEditingInline ? (
                          <input
                            type="email"
                            value={inlineDraft.bandEmail}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, bandEmail: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-slate-900">{band.bandEmail}</span>
                            <button
                              type="button"
                              onClick={handleCopyBandEmail}
                              className="text-slate-500 hover:text-cyan-700 cursor-pointer"
                              title="Copy email"
                            >
                              {copiedEmail ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        )}
                      </td>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Website / EPK
                      </th>
                      <td className="px-3 py-2">
                        {isEditingInline ? (
                          <input
                            type="url"
                            value={inlineDraft.bandWebsite}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, bandWebsite: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-1 text-xs bg-white"
                          />
                        ) : (
                          <a
                            href={
                              band.bandWebsite.startsWith('http')
                                ? band.bandWebsite
                                : `https://${band.bandWebsite}`
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-cyan-700 hover:text-cyan-900 underline underline-offset-2 font-semibold"
                          >
                            <Globe2 className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[180px]">{band.bandWebsite}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Registrant
                      </th>
                      <td className="px-3 py-2 text-slate-800">
                        {band.registrantName}
                        <span className="text-slate-500 ml-1 font-mono text-xs">
                          ({band.registrantEmail})
                        </span>
                      </td>
                      <th className="bg-slate-50 px-3 py-2 font-semibold text-slate-600">
                        Studio Base
                      </th>
                      <td className="px-3 py-2 text-slate-800">{locationSummary}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ================= 2. PARALLAX LIVE STAGE PHOTOGRAPHY INTERLUDE ================= */}
          <section
            id="section-gallery"
            ref={midParallaxRef}
            className="relative overflow-hidden bg-slate-950 text-white onboarding-white-text px-5 py-5"
          >
            {/* Mid-Page Scroll Parallax Background */}
            <div
              className="absolute inset-0 z-0 pointer-events-none will-change-transform"
              style={{
                transform: `translate3d(0, ${midParallaxY}px, 0) scale(1.25)`,
              }}
            >
              <img
                src={DEFAULT_BANNER_PRESETS[2].url}
                alt="Stage spotlight parallax backdrop"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center opacity-40"
              />
            </div>
            <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-950/90" />

            <div className="relative z-10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Images className="h-4 w-4 text-cyan-300" />
                  <h2 className="text-xs font-bold uppercase tracking-widest text-white">
                    Live Stage Gallery & Visual Moments
                  </h2>
                </div>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setShowPublishPerformance(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-cyan-300" />
                    <span>Add Stage Photos</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                {stageGalleryPhotos.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxImage(item)}
                    className="group relative aspect-[16/10] rounded-lg overflow-hidden border border-white/20 bg-slate-900 text-left cursor-pointer shadow-md"
                  >
                    <img
                      src={resolveSafeImageUrl(item.url)}
                      alt={item.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex items-end">
                      <p className="text-xs font-semibold text-white line-clamp-1">
                        {item.caption}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* ================= 3. BAND ARTISTS & STAGE LINEUP ROSTER TABLE ================= */}
          <section id="section-artists" className="p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Users className="h-4 w-4 text-cyan-600" />
                <span>
                  Band Artists & Stage Lineup ({linkedBandArtists.length + membersList.length})
                </span>
              </h2>
              {canManage && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowArtistBrowserModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Search className="h-3.5 w-3.5 text-cyan-600" />
                    <span>+ Link Platform Artist</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddMember(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-cyan-300" />
                    <span>Add Member</span>
                  </button>
                </div>
              )}
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Artist / Member</th>
                    <th className="px-3 py-2 font-semibold">Affiliation</th>
                    <th className="px-3 py-2 font-semibold">Role / Craft</th>
                    <th className="px-3 py-2 font-semibold">Instrument / Base</th>
                    <th className="px-3 py-2 font-semibold text-right">Profile / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {linkedBandArtists.map((artist) => (
                    <tr key={`linked-${artist.id}`} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={resolveSafeImageUrl(artist.avatar)}
                            alt={artist.artistName || artist.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-lg object-cover aspect-square bg-slate-100 border border-slate-200 shrink-0"
                          />
                          <div>
                            <p className="font-semibold text-slate-950">
                              {artist.artistName || artist.name}
                            </p>
                            <p className="text-xs text-slate-500">{artist.primaryCategory}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 font-semibold text-cyan-700">Platform Profile</td>
                      <td className="px-3 py-2 text-slate-800">
                        {artist.artStyle || 'Featured Collaborator'}
                      </td>
                      <td className="px-3 py-2 text-slate-600">
                        {artist.locality || artist.cityVillage || 'India'}
                        {artist.state ? `, ${artist.state}` : ''}
                      </td>
                      <td className="px-3 py-2 text-right whitespace-nowrap space-x-2.5">
                        <button
                          type="button"
                          onClick={() => navigateToProfile(artist.id)}
                          className="text-cyan-700 hover:text-cyan-900 font-semibold underline underline-offset-2 cursor-pointer"
                        >
                          View Profile
                        </button>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleToggleBandArtist(artist)}
                            className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                          >
                            Unlink
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {membersList.map((member) => (
                    <tr key={`member-${member.id}`} className="hover:bg-slate-50/80">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 rounded-lg bg-slate-900 text-cyan-300 font-bold flex items-center justify-center shrink-0 text-xs">
                            {member.name.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-950">{member.name}</p>
                            {member.isFounder && (
                              <p className="text-xs text-amber-700 font-semibold">Founder</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-slate-600 font-medium">Stage Lineup</td>
                      <td className="px-3 py-2 text-slate-800">{member.role}</td>
                      <td className="px-3 py-2 text-slate-700">{member.instrument}</td>
                      <td className="px-3 py-2 text-right">
                        {canManage ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveMember(member.id)}
                            className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Remove</span>
                          </button>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= 4. UPCOMING SHOWS & PAST PERFORMANCES (DUAL SPREAD) ================= */}
          <section
            id="section-shows"
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
          >
            {/* Left 5 Cols: Upcoming Tour Dates Table */}
            <div className="lg:col-span-5 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Upcoming Shows ({showsList.length})</span>
                </h2>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setShowPublishUpcoming(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-cyan-300" />
                    <span>Announce</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-2.5 py-2 font-semibold">Date</th>
                      <th className="px-2.5 py-2 font-semibold">Concert & Venue</th>
                      <th className="px-2.5 py-2 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {showsList.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-3 py-4 text-center text-slate-500">
                          No upcoming shows listed.
                        </td>
                      </tr>
                    ) : (
                      showsList.map((show) => (
                        <tr key={show.id} className="hover:bg-slate-50/80">
                          <td className="px-2.5 py-2 whitespace-nowrap tabular-nums align-top">
                            <p className="font-semibold text-slate-950">{show.date}</p>
                            <p
                              className={`text-xs font-bold uppercase ${
                                show.status === 'Confirmed'
                                  ? 'text-emerald-700'
                                  : show.status === 'Open Booking'
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {show.status}
                            </p>
                          </td>
                          <td className="px-2.5 py-2 align-top">
                            <p className="font-semibold text-slate-900 leading-snug">{show.title}</p>
                            <p className="text-xs text-slate-500">
                              {show.venue} · {show.city}
                            </p>
                          </td>
                          <td className="px-2.5 py-2 text-right whitespace-nowrap align-top space-x-2">
                            {show.status !== 'Sold Out' && (
                              <button
                                type="button"
                                onClick={() => setShowBookingModal(true)}
                                className="text-cyan-700 hover:text-cyan-900 font-semibold underline underline-offset-2 cursor-pointer"
                              >
                                Inquire
                              </button>
                            )}
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => handleDeleteUpcomingShow(show.id)}
                                className="text-rose-600 hover:text-rose-800 font-bold cursor-pointer"
                              >
                                ×
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 7 Cols: Past Performances Archive Table */}
            <div className="lg:col-span-7 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Images className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Past Performances Archive ({performancesList.length})</span>
                </h3>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setShowPublishPerformance(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-cyan-600" />
                    <span>Publish Performance</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-2.5 py-2 font-semibold">Date</th>
                      <th className="px-2.5 py-2 font-semibold">Event & Repertoire</th>
                      <th className="px-2.5 py-2 font-semibold">Photos</th>
                      {canManage && <th className="px-2.5 py-2 font-semibold text-right">×</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {performancesList.map((perf) => (
                      <tr key={perf.id} className="hover:bg-slate-50/80">
                        <td className="px-2.5 py-2 whitespace-nowrap font-semibold text-slate-900 tabular-nums align-top">
                          {perf.date}
                        </td>
                        <td className="px-2.5 py-2 align-top">
                          <p className="font-semibold text-slate-950 leading-snug">
                            {perf.eventName}
                          </p>
                          <p className="text-xs text-slate-500">{perf.place}</p>
                          <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                            {perf.description}
                          </p>
                        </td>
                        <td className="px-2.5 py-2 align-top">
                          <div className="flex items-center gap-1">
                            {(perf.images || []).slice(0, 3).map((imgUrl, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setLightboxImage({
                                    url: imgUrl,
                                    caption: `${perf.eventName} (${perf.date})`,
                                  })
                                }
                                className="h-8 w-11 rounded overflow-hidden border border-slate-200 bg-slate-100 shrink-0 hover:opacity-85 cursor-pointer"
                                title="View full photo"
                              >
                                <img
                                  src={resolveSafeImageUrl(imgUrl)}
                                  alt={perf.eventName}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </button>
                            ))}
                            {(perf.images || []).length > 3 && (
                              <span className="text-xs text-slate-500 font-semibold tabular-nums">
                                +{(perf.images || []).length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        {canManage && (
                          <td className="px-2.5 py-2 text-right align-top">
                            <button
                              type="button"
                              onClick={() => handleDeletePerformance(perf.id)}
                              className="text-rose-600 hover:text-rose-800 font-bold cursor-pointer"
                            >
                              ×
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ================= 5. DISCOGRAPHY & STAGE RIDER / HONOURS (DUAL SPREAD) ================= */}
          <section
            id="section-discography"
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
          >
            {/* Left 7 Cols: Discography Tracklist Table */}
            <div className="lg:col-span-7 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Music className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Discography & Releases ({releasesList.length})</span>
                </h2>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setShowAddRelease(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-cyan-300" />
                    <span>Add Release</span>
                  </button>
                )}
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-2.5 py-2 font-semibold w-10">Play</th>
                      <th className="px-2.5 py-2 font-semibold">Release / Album</th>
                      <th className="px-2.5 py-2 font-semibold">Format</th>
                      <th className="px-2.5 py-2 font-semibold">Year</th>
                      <th className="px-2.5 py-2 font-semibold">Time</th>
                      <th className="px-2.5 py-2 font-semibold text-right">Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {releasesList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-4 text-center text-slate-500">
                          No releases cataloged yet.
                        </td>
                      </tr>
                    ) : (
                      releasesList.map((rel) => {
                        const isPlaying = playingTrackId === rel.id;
                        return (
                          <tr
                            key={rel.id}
                            className={isPlaying ? 'bg-cyan-50/60' : 'hover:bg-slate-50/80'}
                          >
                            <td className="px-2.5 py-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setPlayingTrackId((prev) => (prev === rel.id ? null : rel.id))
                                }
                                className={`h-7 w-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                                  isPlaying
                                    ? 'bg-cyan-600 text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                                }`}
                                title={isPlaying ? 'Pause' : 'Play preview'}
                              >
                                {isPlaying ? (
                                  <Pause className="h-3 w-3" />
                                ) : (
                                  <Play className="h-3 w-3 ml-0.5" />
                                )}
                              </button>
                            </td>
                            <td className="px-2.5 py-2 font-semibold text-slate-950">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={resolveSafeImageUrl(rel.coverUrl)}
                                  alt={rel.title}
                                  referrerPolicy="no-referrer"
                                  className="h-8 w-8 rounded-lg object-cover aspect-square bg-slate-100 border border-slate-200 shrink-0"
                                />
                                <span className="truncate max-w-[200px]">{rel.title}</span>
                              </div>
                            </td>
                            <td className="px-2.5 py-2 text-slate-700">{rel.releaseType}</td>
                            <td className="px-2.5 py-2 text-slate-700 tabular-nums">{rel.year}</td>
                            <td className="px-2.5 py-2 font-mono text-slate-700 tabular-nums">
                              {rel.duration}
                            </td>
                            <td className="px-2.5 py-2 text-right">
                              {rel.streamUrl ? (
                                <a
                                  href={
                                    rel.streamUrl.startsWith('http')
                                      ? rel.streamUrl
                                      : `https://${rel.streamUrl}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-0.5 text-cyan-700 hover:text-cyan-900 font-semibold underline underline-offset-2"
                                >
                                  <span>Listen</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right 5 Cols: Technical Stage Rider + Honours & Visiting Card */}
            <div className="lg:col-span-5 p-5 space-y-3 bg-slate-50/50">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Stage Rider & Honours</span>
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowVisitingCardModal(true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <CreditCard className="h-3 w-3 text-cyan-600" />
                    <span>Visiting Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAwardsManager((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold cursor-pointer"
                  >
                    <Award className="h-3 w-3 text-amber-600" />
                    <span>
                      {showAwardsManager ? 'Hide Awards' : `Awards (${awardsList.length})`}
                    </span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <th className="w-24 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        Stage Size
                      </th>
                      <td className="px-2.5 py-1.5 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.stageSize}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, stageSize: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                          />
                        ) : (
                          techRider.stageSize
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        PA / Mix
                      </th>
                      <td className="px-2.5 py-1.5 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.soundSystem}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, soundSystem: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                          />
                        ) : (
                          techRider.soundSystem
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        Backline
                      </th>
                      <td className="px-2.5 py-1.5 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.backlineNotes}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, backlineNotes: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                          />
                        ) : (
                          techRider.backlineNotes
                        )}
                      </td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        Hospitality
                      </th>
                      <td className="px-2.5 py-1.5 text-slate-800">
                        {isEditingInline ? (
                          <input
                            type="text"
                            value={inlineDraft.hospitalityNotes}
                            onChange={(e) =>
                              setInlineDraft({ ...inlineDraft, hospitalityNotes: e.target.value })
                            }
                            className="w-full rounded border border-slate-300 px-2 py-0.5 text-xs"
                          />
                        ) : (
                          techRider.hospitalityNotes
                        )}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {awardsList.length > 0 && (
                <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                  <table className="w-full text-left border-collapse text-xs">
                    <tbody className="divide-y divide-slate-200">
                      {awardsList.slice(0, 3).map((award) => (
                        <tr key={award.id}>
                          <td className="px-2.5 py-1.5 font-semibold text-slate-900">
                            {award.awardName}
                          </td>
                          <td className="px-2.5 py-1.5 text-right font-bold text-cyan-700 tabular-nums w-16">
                            {award.awardedYear}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Optional Expandable Full Awards Archive */}
          {showAwardsManager && (
            <section className="p-5 bg-slate-950 text-white onboarding-white-text">
              <MyAwardsTab
                creator={liveCreator}
                isOwnProfile={isOwnProfile}
                canEdit={canManage}
                persona={persona}
                registeredUserType={liveCreator.userType || 'Professional Artist'}
              />
            </section>
          )}

          {/* ================= 6. WALL OF POSTS & DIRECT BOOKING DESK (DUAL SPREAD) ================= */}
          <section
            id="section-wall"
            className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200"
          >
            {/* Left 7 Cols: Wall of Posts Table */}
            <div className="lg:col-span-7 p-5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Wall of Posts & Updates ({bandPosts.length})</span>
                </h2>
                {canManage && (
                  <button
                    type="button"
                    onClick={() => setShowNewPostComposer((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3 w-3 text-cyan-300" />
                    <span>{showNewPostComposer ? 'Close' : 'New Post'}</span>
                  </button>
                )}
              </div>

              {canManage && showNewPostComposer && (
                <form
                  onSubmit={handleCreatePost}
                  className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                >
                  <textarea
                    rows={2}
                    required
                    value={newPostText}
                    onChange={(e) => setNewPostText(e.target.value)}
                    placeholder={`Share a tour note or studio update from ${band.bandName}...`}
                    className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="url"
                      value={newPostMediaUrl}
                      onChange={(e) => setNewPostMediaUrl(e.target.value)}
                      placeholder="Optional photo URL..."
                      className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                    >
                      <Send className="h-3 w-3" />
                      <span>Publish</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-2.5 py-2 font-semibold w-24">Date</th>
                      <th className="px-2.5 py-2 font-semibold">Announcement / Update</th>
                      <th className="px-2.5 py-2 font-semibold w-14">Photo</th>
                      <th className="px-2.5 py-2 font-semibold w-28 text-right">Engage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {visiblePosts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-4 text-center text-slate-500">
                          No posts published yet.
                        </td>
                      </tr>
                    ) : (
                      visiblePosts.map((post) => {
                        const liked = likedPostIds.includes(post.id);
                        const isCommentsOpen = expandedPostCommentsId === post.id;
                        return (
                          <React.Fragment key={post.id}>
                            <tr className="hover:bg-slate-50/80">
                              <td className="px-2.5 py-2 text-slate-500 whitespace-nowrap tabular-nums align-top">
                                {post.createdAt}
                              </td>
                              <td className="px-2.5 py-2 text-slate-800 align-top">
                                <p className="line-clamp-2 leading-relaxed">{post.text}</p>
                              </td>
                              <td className="px-2.5 py-2 align-top">
                                {post.mediaUrl ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setLightboxImage({
                                        url: post.mediaUrl!,
                                        caption: `${band.bandName} — ${post.createdAt}`,
                                      })
                                    }
                                    className="h-8 w-11 rounded overflow-hidden border border-slate-200 bg-slate-100 block cursor-pointer"
                                  >
                                    <img
                                      src={resolveSafeImageUrl(post.mediaUrl)}
                                      alt="Post media"
                                      referrerPolicy="no-referrer"
                                      className="w-full h-full object-cover"
                                    />
                                  </button>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </td>
                              <td className="px-2.5 py-2 text-right whitespace-nowrap space-x-2.5 tabular-nums align-top">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!currentUser) {
                                      setActiveModal('login');
                                      return;
                                    }
                                    toggleLikePost(post.id);
                                  }}
                                  className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                                    liked
                                      ? 'text-rose-600'
                                      : 'text-slate-600 hover:text-slate-950'
                                  }`}
                                >
                                  <Heart className={`h-3 w-3 ${liked ? 'fill-current' : ''}`} />
                                  <span>{post.likesCount}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedPostCommentsId((prev) =>
                                      prev === post.id ? null : post.id
                                    )
                                  }
                                  className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
                                >
                                  <MessageSquare className="h-3 w-3" />
                                  <span>{post.commentsCount}</span>
                                </button>
                              </td>
                            </tr>
                            {isCommentsOpen && (
                              <tr className="bg-slate-50">
                                <td colSpan={4} className="px-3 py-2 space-y-1.5">
                                  {(post.comments || []).length > 0 && (
                                    <div className="space-y-1 text-xs">
                                      {(post.comments || []).map((c) => (
                                        <p key={c.id} className="text-slate-700">
                                          <span className="font-semibold text-slate-950">
                                            {c.userName}:
                                          </span>{' '}
                                          {c.text}
                                        </p>
                                      ))}
                                    </div>
                                  )}
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={postCommentInputs[post.id] || ''}
                                      onChange={(e) =>
                                        setPostCommentInputs({
                                          ...postCommentInputs,
                                          [post.id]: e.target.value,
                                        })
                                      }
                                      placeholder={
                                        currentUser
                                          ? 'Write a comment...'
                                          : 'Sign in to add a comment'
                                      }
                                      className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (!currentUser) {
                                          setActiveModal('login');
                                          return;
                                        }
                                        const text = (postCommentInputs[post.id] || '').trim();
                                        if (!text) return;
                                        addComment(post.id, text);
                                        setPostCommentInputs({
                                          ...postCommentInputs,
                                          [post.id]: '',
                                        });
                                      }}
                                      className="px-2.5 py-1 rounded bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                                    >
                                      Send
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {bandPosts.length > 4 && (
                <button
                  type="button"
                  onClick={() => setShowAllPosts((prev) => !prev)}
                  className="text-xs font-semibold text-cyan-700 hover:text-cyan-900 cursor-pointer"
                >
                  {showAllPosts ? 'Show fewer posts' : `Show all ${bandPosts.length} posts`}
                </button>
              )}
            </div>

            {/* Right 5 Cols: Official Booking Desk & Contact Form */}
            <div id="section-contact" className="lg:col-span-5 p-5 space-y-3 bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-cyan-600" />
                <span>Booking & Contact Desk</span>
              </h3>

              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white">
                <table className="w-full text-left border-collapse text-xs">
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <th className="w-24 bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        Email
                      </th>
                      <td className="px-2.5 py-1.5 font-mono text-slate-900">{band.bandEmail}</td>
                    </tr>
                    <tr>
                      <th className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                        Studio
                      </th>
                      <td className="px-2.5 py-1.5 text-slate-800">{locationSummary}</td>
                    </tr>
                    {creator.mobileNumber && creator.mobileNumber.replace(/\D/g, '').length >= 10 && (() => {
                      const bandDigits = creator.mobileNumber.replace(/\D/g, '').slice(-10);
                      return (
                        <tr>
                          <th className="bg-slate-50 px-2.5 py-1.5 font-semibold text-slate-600">
                            Direct
                          </th>
                          <td className="px-2.5 py-1.5 flex items-center gap-3">
                            <a
                              href={`https://wa.me/91${bandDigits}?text=${encodeURIComponent(
                                `Hello ${band.bandName}, reaching out via Artistocean regarding a booking.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900 font-semibold"
                            >
                              <PhoneCall className="h-3 w-3" />
                              <span>WhatsApp</span>
                            </a>
                            <a
                              href={`tel:+91${bandDigits}`}
                              className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-950 font-semibold"
                            >
                              <Phone className="h-3 w-3" />
                              <span>Call</span>
                            </a>
                          </td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleContactFormSubmit} className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={contactForm.senderName}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, senderName: e.target.value })
                    }
                    placeholder="Your Name *"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  <input
                    type="email"
                    required
                    value={contactForm.senderEmail}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, senderEmail: e.target.value })
                    }
                    placeholder="Email *"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={contactForm.eventDatePlace}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, eventDatePlace: e.target.value })
                    }
                    placeholder="Event Date & City"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  <select
                    value={contactForm.subject}
                    onChange={(e) =>
                      setContactForm({ ...contactForm, subject: e.target.value })
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    <option value="Live Performance / Concert Booking">Festival / Concert</option>
                    <option value="Corporate / College Event">College / Cultural</option>
                    <option value="Private Event / Wedding">Private Showcase</option>
                    <option value="Media & Press / Interview">Press / Media</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  placeholder="Venue, audience capacity & set notes *"
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-900"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-wide cursor-pointer"
                >
                  Send Booking Inquiry
                </button>
              </form>
            </div>
          </section>
        </main>
      </div>

      {/* ================= MODAL: DIGITAL VISITING CARD ================= */}
      {showVisitingCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-white onboarding-white-text">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-cyan-300" />
                <span>{band.bandName} — Digital Visiting Card & Press ID</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowVisitingCardModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <DigitalVisitingCardTool
              creator={liveCreator}
              isOwnProfile={isOwnProfile}
              persona={persona}
              registeredUserType={liveCreator.userType || 'Professional Artist'}
              isArtist={true}
              isStudent={false}
              isExplorer={false}
              isPrime={isPrime}
              currentDisciplines={liveCreator.categories}
              creatorSocials={creatorSocials}
              explorerMobile=""
              showToast={showToast}
            />
          </div>
        </div>
      )}

      {/* ================= MODAL: PHOTO LIGHTBOX ================= */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl bg-slate-900 border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
              <p className="text-xs font-semibold truncate">{lightboxImage.caption}</p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 rounded bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={resolveSafeImageUrl(lightboxImage.url)}
              alt={lightboxImage.caption}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain bg-black"
            />
          </div>
        </div>
      )}

      {/* ================= MODAL: AI BIO GENERATOR ================= */}
      {canManage && showAiBioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-cyan-400/40 bg-slate-900 p-6 space-y-4 shadow-2xl text-white onboarding-white-text">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-300" />
                <h3 className="text-base font-bold text-white">AI Band Press Biography</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAiBioModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-semibold tabular-nums">
                {countWords(aiGeneratedBio)} words
              </span>
              <button
                type="button"
                onClick={handleGenerateAiBio}
                disabled={isGeneratingBio}
                className="text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingBio ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-white/10 max-h-72 overflow-y-auto text-xs sm:text-sm text-slate-200 leading-relaxed space-y-3">
              {aiGeneratedBio.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAiBioModal(false)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleApplyAiBio}
                className="px-4 py-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Apply to Band Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT BAND INFO (FROM TOP-OF-CARD BUTTON) ================= */}
      {canManage && isEditingBand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-cyan-600" />
                <span>Edit Music Band Details</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditingBand(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBandEdits} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Band / Ensemble Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editBandForm.bandName}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, bandName: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Band Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editBandForm.bandEmail}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, bandEmail: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Band Website *
                  </label>
                  <input
                    type="url"
                    required
                    value={editBandForm.bandWebsite}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, bandWebsite: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ensemble Classification
                  </label>
                  <select
                    value={editBandForm.bandType}
                    onChange={(e) =>
                      setEditBandForm({
                        ...editBandForm,
                        bandType: e.target.value as typeof band.bandType,
                      })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="Band">Band</option>
                    <option value="Choir">Choir</option>
                    <option value="Orchestra">Orchestra</option>
                    <option value="Instrumental Ensemble">Instrumental Ensemble</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary Genre
                  </label>
                  <input
                    type="text"
                    value={editBandForm.primaryGenre}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, primaryGenre: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Subgenre
                  </label>
                  <input
                    type="text"
                    value={editBandForm.subgenre}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, subgenre: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Year Established
                  </label>
                  <input
                    type="text"
                    value={editBandForm.yearEstablished}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, yearEstablished: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Languages Performed (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editBandForm.languagesText}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, languagesText: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Performance Styles (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={editBandForm.stylesText}
                    onChange={(e) =>
                      setEditBandForm({ ...editBandForm, stylesText: e.target.value })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Band Biography & Summary
                </label>
                <textarea
                  rows={3}
                  value={editBandForm.shortIntro}
                  onChange={(e) =>
                    setEditBandForm({ ...editBandForm, shortIntro: e.target.value })
                  }
                  className="w-full rounded-lg bg-white border border-slate-300 p-2.5 text-xs text-slate-900"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editBandForm.availableForLive}
                  onChange={(e) =>
                    setEditBandForm({ ...editBandForm, availableForLive: e.target.checked })
                  }
                  className="rounded border-slate-300"
                />
                <span>Available for Live Performances & Concert Bookings</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsEditingBand(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
                >
                  Save Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: SEARCH & LINK PLATFORM ARTISTS ================= */}
      {canManage && showArtistBrowserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl max-h-[85vh] flex flex-col text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 shrink-0">
              <div>
                <h3 className="text-base font-bold text-slate-950">
                  Link Platform Professional Artists
                </h3>
                <p className="text-xs text-slate-500">
                  Associate registered artists with {band.bandName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowArtistBrowserModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={artistSearchQuery}
                  onChange={(e) => setArtistSearchQuery(e.target.value)}
                  placeholder="Search by artist name, discipline, or city..."
                  className="w-full rounded-lg bg-white border border-slate-300 pl-9 pr-4 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {availableDisciplines.map((disc) => (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => setArtistDisciplineFilter(disc)}
                    className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      artistDisciplineFilter === disc
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    {disc}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredProfessionalArtists.map((artist) => {
                const isLinked = linkedArtistIds.includes(artist.id);
                return (
                  <div
                    key={artist.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={resolveSafeImageUrl(artist.avatar)}
                        alt={artist.name}
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0 aspect-square bg-slate-100"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-slate-950 truncate">
                          {artist.artistName || artist.name}
                        </p>
                        <p className="text-xs text-cyan-700 font-semibold truncate">
                          {artist.primaryCategory} · {artist.artStyle || 'Artist'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {artist.locality || artist.cityVillage}, {artist.state}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleBandArtist(artist)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 ${
                        isLinked
                          ? 'bg-rose-50 border border-rose-300 text-rose-700'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isLinked ? 'Unlink' : '+ Link'}
                    </button>
                  </div>
                );
              })}

              {filteredProfessionalArtists.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-500">
                  No professional artists match your query.
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-200 shrink-0">
              <button
                type="button"
                onClick={() => setShowArtistBrowserModal(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: PUBLISH PERFORMANCE ================= */}
      {canManage && showPublishPerformance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-950">Publish Past Performance</h3>
              <button
                type="button"
                onClick={() => setShowPublishPerformance(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishPerformanceSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPerformance.eventName}
                  onChange={(e) =>
                    setNewPerformance({ ...newPerformance, eventName: e.target.value })
                  }
                  placeholder="e.g. Bangalore Open Air Headline Set"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
                  <input
                    type="text"
                    required
                    value={newPerformance.date}
                    onChange={(e) =>
                      setNewPerformance({ ...newPerformance, date: e.target.value })
                    }
                    placeholder="e.g. Oct 24, 2025"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Venue / City *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPerformance.place}
                    onChange={(e) =>
                      setNewPerformance({ ...newPerformance, place: e.target.value })
                    }
                    placeholder="e.g. Chowdiah Memorial Hall, Bengaluru"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newPerformance.description}
                  onChange={(e) =>
                    setNewPerformance({ ...newPerformance, description: e.target.value })
                  }
                  placeholder="Repertoire and stage highlights..."
                  className="w-full rounded-lg bg-white border border-slate-300 p-2.5 text-xs text-slate-900"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Performance Photos
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newPerformance.imageUrlInput}
                    onChange={(e) =>
                      setNewPerformance({ ...newPerformance, imageUrlInput: e.target.value })
                    }
                    placeholder="Paste image URL..."
                    className="flex-1 rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddPerformanceImageByUrl}
                    className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                  >
                    Add URL
                  </button>
                  <button
                    type="button"
                    onClick={() => perfFileInputRef.current?.click()}
                    className="px-3 py-2 rounded-lg bg-cyan-50 text-cyan-800 border border-cyan-200 text-xs font-semibold cursor-pointer"
                  >
                    Upload
                  </button>
                  <input
                    ref={perfFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handlePerformanceUploadImage}
                  />
                </div>

                {newPerformance.images.length > 0 && (
                  <div className="flex items-center gap-2 overflow-x-auto pt-1">
                    {newPerformance.images.map((imgUrl, i) => (
                      <div
                        key={i}
                        className="relative h-12 w-12 rounded overflow-hidden border border-slate-300 shrink-0"
                      >
                        <img
                          src={resolveSafeImageUrl(imgUrl)}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setNewPerformance({
                              ...newPerformance,
                              images: newPerformance.images.filter((_, idx) => idx !== i),
                            })
                          }
                          className="absolute top-0 right-0 bg-rose-600 text-white p-0.5 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowPublishPerformance(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Publish Performance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ANNOUNCE UPCOMING SHOW ================= */}
      {canManage && showPublishUpcoming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-950">Announce Upcoming Show</h3>
              <button
                type="button"
                onClick={() => setShowPublishUpcoming(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishUpcomingSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Concert / Festival Title *
                </label>
                <input
                  type="text"
                  required
                  value={newShow.title}
                  onChange={(e) => setNewShow({ ...newShow, title: e.target.value })}
                  placeholder="e.g. Winter Indie & Fusion Stage"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date *</label>
                  <input
                    type="text"
                    required
                    value={newShow.date}
                    onChange={(e) => setNewShow({ ...newShow, date: e.target.value })}
                    placeholder="Dec 18, 2026"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={newShow.time}
                    onChange={(e) => setNewShow({ ...newShow, time: e.target.value })}
                    placeholder="7:30 PM IST"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Venue *
                  </label>
                  <input
                    type="text"
                    required
                    value={newShow.venue}
                    onChange={(e) => setNewShow({ ...newShow, venue: e.target.value })}
                    placeholder="Jayamahal Palace Grounds"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City, State
                  </label>
                  <input
                    type="text"
                    value={newShow.city}
                    onChange={(e) => setNewShow({ ...newShow, city: e.target.value })}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={newShow.status}
                  onChange={(e) =>
                    setNewShow({
                      ...newShow,
                      status: e.target.value as 'Confirmed' | 'Open Booking' | 'Sold Out',
                    })
                  }
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Open Booking">Open Booking</option>
                  <option value="Sold Out">Sold Out</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowPublishUpcoming(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Announce Show
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD RELEASE ================= */}
      {canManage && showAddRelease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-950">Add Release</h3>
              <button
                type="button"
                onClick={() => setShowAddRelease(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddRelease} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Track / Album Title *
                </label>
                <input
                  type="text"
                  required
                  value={newRelease.title}
                  onChange={(e) => setNewRelease({ ...newRelease, title: e.target.value })}
                  placeholder="e.g. Sonic Awakening (Live Session)"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                  <select
                    value={newRelease.releaseType}
                    onChange={(e) =>
                      setNewRelease({
                        ...newRelease,
                        releaseType: e.target.value as BandRelease['releaseType'],
                      })
                    }
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  >
                    <option value="Single">Single</option>
                    <option value="EP">EP</option>
                    <option value="Album">Album</option>
                    <option value="Live Session">Live Session</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Year</label>
                  <input
                    type="text"
                    value={newRelease.year}
                    onChange={(e) => setNewRelease({ ...newRelease, year: e.target.value })}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={newRelease.duration}
                    onChange={(e) => setNewRelease({ ...newRelease, duration: e.target.value })}
                    placeholder="04:20"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stream Link
                  </label>
                  <input
                    type="url"
                    value={newRelease.streamUrl}
                    onChange={(e) => setNewRelease({ ...newRelease, streamUrl: e.target.value })}
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddRelease(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Publish Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD LINEUP MEMBER ================= */}
      {canManage && showAddMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-950">Add Lineup Member</h3>
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Member Name *
                </label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g. Sreya Narayanan"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stage Role *
                </label>
                <input
                  type="text"
                  required
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  placeholder="e.g. Lead Violinist & Solos"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instrument
                </label>
                <input
                  type="text"
                  value={newMember.instrument}
                  onChange={(e) => setNewMember({ ...newMember, instrument: e.target.value })}
                  placeholder="e.g. Acoustic 5-String Violin"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newMember.isFounder}
                  onChange={(e) => setNewMember({ ...newMember, isFounder: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <span>Founding Member</span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CUSTOMIZE HERO BANNER ================= */}
      {canManage && showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-slate-900 p-6 space-y-4 shadow-2xl text-white onboarding-white-text">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-bold text-white">Customize Hero Banner Image</h3>
              <button
                type="button"
                onClick={() => setShowBannerModal(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {DEFAULT_BANNER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectBannerPreset(preset.url)}
                  className="group relative rounded-xl overflow-hidden border border-white/15 h-28 text-left cursor-pointer hover:border-cyan-400 transition-colors"
                >
                  <img
                    src={resolveSafeImageUrl(preset.url)}
                    alt={preset.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-slate-950/60 p-2.5 flex items-end">
                    <span className="text-xs font-bold text-white">{preset.name}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => bannerFileInputRef.current?.click()}
                className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                Upload Custom Banner Image
              </button>
              <input
                ref={bannerFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBannerUpload}
              />
              <button
                type="button"
                onClick={() => setShowBannerModal(false)}
                className="px-4 py-2 rounded-lg bg-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DIRECT BOOKING INQUIRY ================= */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-base font-bold text-slate-950">Book {band.bandName}</h3>
                <p className="text-xs text-slate-500">Direct Live Concert Booking Inquiry</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Organizer / Promoter Name *
                </label>
                <input
                  type="text"
                  required
                  value={bookingInquiry.organizerName}
                  onChange={(e) =>
                    setBookingInquiry({ ...bookingInquiry, organizerName: e.target.value })
                  }
                  placeholder="e.g. Sunburn Festivals Ltd."
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Official Email *
                </label>
                <input
                  type="email"
                  required
                  value={bookingInquiry.organizerEmail}
                  onChange={(e) =>
                    setBookingInquiry({ ...bookingInquiry, organizerEmail: e.target.value })
                  }
                  placeholder="bookings@organizer.com"
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Event Date
                  </label>
                  <input
                    type="text"
                    value={bookingInquiry.eventDate}
                    onChange={(e) =>
                      setBookingInquiry({ ...bookingInquiry, eventDate: e.target.value })
                    }
                    placeholder="Dec 24, 2026"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    City / Venue
                  </label>
                  <input
                    type="text"
                    value={bookingInquiry.venueCity}
                    onChange={(e) =>
                      setBookingInquiry({ ...bookingInquiry, venueCity: e.target.value })
                    }
                    placeholder="Bengaluru"
                    className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Event Type
                </label>
                <select
                  value={bookingInquiry.eventType}
                  onChange={(e) =>
                    setBookingInquiry({ ...bookingInquiry, eventType: e.target.value })
                  }
                  className="w-full rounded-lg bg-white border border-slate-300 px-3 py-2 text-xs text-slate-900"
                >
                  <option value="Music Festival / Concert">Music Festival / Main Stage</option>
                  <option value="Cultural Auditorium">Cultural Amphitheatre / Auditorium</option>
                  <option value="College Cultural Fest">College Cultural Fest</option>
                  <option value="Private Showcase">Private Showcase</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notes / Repertoire
                </label>
                <textarea
                  rows={3}
                  value={bookingInquiry.notes}
                  onChange={(e) =>
                    setBookingInquiry({ ...bookingInquiry, notes: e.target.value })
                  }
                  placeholder="Expected audience, acoustic setup, set duration..."
                  className="w-full rounded-lg bg-white border border-slate-300 p-2.5 text-xs text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white font-bold text-xs cursor-pointer"
                >
                  Send Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
