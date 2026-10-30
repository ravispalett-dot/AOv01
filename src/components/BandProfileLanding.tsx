import React, { useState, useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, BandMember, BandRelease, BandPerformance, Post } from '../types';
import { MembershipSeal } from './seals/MembershipSeal';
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
  Radio,
  Mic2,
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
  ShieldCheck,
  Award,
  Compass,
  ArrowRight,
  ArrowLeft,
  User,
  Volume2,
  CheckCircle2,
  Crown,
  Heart,
  LayoutDashboard,
  Eye,
  Send,
  X,
  Search,
  UserCheck,
  Images,
  Upload,
  Clock,
  Building2,
  Flame,
  MessageSquare,
  FileText,
  RefreshCw,
  PhoneCall,
  Activity,
  Layers,
  FileCheck,
} from 'lucide-react';

interface BandProfileLandingProps {
  creator: CreatorProfile;
}

export type BandSectionId =
  | 'about'
  | 'basic-info'
  | 'dashboard'
  | 'artists'
  | 'wall'
  | 'contact';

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
    date: 'October 14, 2025',
    place: 'Chowdiah Memorial Hall & Amphitheatre, Bengaluru, Karnataka',
    description:
      'A sold-out 90-minute headline performance blending contemporary progressive rock with Carnatic rhythmic percussion and quadraphonic stage projection. Featured 8 original compositions and a collaborative encore with guest classical soloists.',
    images: [
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    id: 'perf-default-2',
    eventName: 'Monsoon Acoustic & Brass Courtyard Session',
    date: 'August 02, 2025',
    place: 'Sabha Cultural Courtyard, Kamaraj Road, Bengaluru',
    description:
      'An intimate unplugged evening showcasing multilingual ballads in Kannada, Hindi, and English alongside live string and brass arrangements recorded in front of 450 patrons and art explorers.',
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
    creations,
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

  // All existing "Professional Artist" pages in the application (excluding Music Band profiles)
  const allProfessionalArtists = useMemo(() => {
    return creators.filter(
      (c) =>
        c.userType === 'Professional Artist' &&
        c.id !== liveCreator.id &&
        c.profileType !== 'Music Band / Ensemble' &&
        !c.bandDetails
    );
  }, [creators, liveCreator.id]);

  // Resolve the Professional Artist who created this Band Profile via "My Profile" card button
  const creatorProfessionalArtist = useMemo(() => {
    return (
      creators.find(
        (c) =>
          c.id !== liveCreator.id &&
          c.profileType !== 'Music Band / Ensemble' &&
          !c.bandDetails &&
          (
            (liveCreator.bandDetails?.registrantId && c.id === liveCreator.bandDetails.registrantId) ||
            (c.createdBandId && c.createdBandId === liveCreator.id) ||
            (liveCreator.bandDetails?.registrantEmail &&
              c.email &&
              c.email.toLowerCase() === liveCreator.bandDetails.registrantEmail.toLowerCase()) ||
            (activeProfile &&
              activeProfile.id === c.id &&
              activeProfile.userType === 'Professional Artist')
          )
      ) ||
      allProfessionalArtists.find((c) => c.id === 'creator-ravi') ||
      allProfessionalArtists[0] ||
      null
    );
  }, [creators, liveCreator, activeProfile, allProfessionalArtists]);

  const handleReturnToArtistProfile = () => {
    if (creatorProfessionalArtist) {
      navigateToProfile(creatorProfessionalArtist.id);
      showToast(
        `Returned to ${creatorProfessionalArtist.artistName || creatorProfessionalArtist.name} (My Profile)`
      );
    }
  };

  const isOwnProfile =
    !currentUser ||
    activeProfile?.id === liveCreator.id ||
    currentUser?.profileId === liveCreator.id ||
    currentUser?.id === liveCreator.userId ||
    Boolean(
      creatorProfessionalArtist &&
        (activeProfile?.id === creatorProfessionalArtist.id ||
          currentUser?.profileId === creatorProfessionalArtist.id)
    ) ||
    Boolean(currentUser?.isAdmin);

  // Visitor Preview toggle
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const canManage = isOwnProfile && !isVisitorPreview;

  // Active side panel section (6 sections as requested)
  const [activeSection, setActiveSection] = useState<BandSectionId>('about');

  const artistOceanId = getArtistOceanId(liveCreator);
  const isPrime = liveCreator.tier === 'prime';
  const following = currentUser ? isFollowing(liveCreator.id) : false;
  const persona = getUserPersona(liveCreator.userType || 'Professional Artist');

  // Default Band Artist IDs (pulls Professional Artists from the app)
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

  // Resolve BandProfileDetails with fallbacks from CreatorProfile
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
        coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
        streamUrl: 'https://artistocean.art',
        featured: true,
      },
      {
        id: 'rel-default-2',
        title: 'Horizon Chronicles — Live Anthology',
        releaseType: 'EP' as const,
        year: '2025',
        duration: '22:15',
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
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
      backlineNotes: '5-piece pro drum kit, 2x Guitar tube combo amps, 1x Bass rig, 4x vocal condenser mics',
      hospitalityNotes: 'Green room for 4–6 artists, bottled water, warm beverages & soundcheck 2 hours prior',
    },
  };

  // Linked Band Artists (Professional Artists from platform)
  const linkedArtistIds = band.bandArtistIds || defaultBandArtistIds;
  const linkedBandArtists = useMemo(() => {
    return linkedArtistIds
      .map((id) => allProfessionalArtists.find((artist) => artist.id === id))
      .filter((a): a is CreatorProfile => Boolean(a));
  }, [linkedArtistIds, allProfessionalArtists]);

  // Resolved lists
  const regionalCircles = getRegionalCirclesForCreator(liveCreator);
  const membersList = band.members || [];
  const releasesList = band.releases || [];
  const performancesList =
    band.performances && band.performances.length > 0 ? band.performances : DEFAULT_PERFORMANCES;
  const showsList = band.upcomingShows || [];
  const bioText = band.shortIntro || liveCreator.bio || '';
  const bioWordCount = countWords(bioText);

  // Band posts: authored by this band creator or containing band name
  const bandPosts = useMemo(() => {
    const direct = posts.filter((p) => p.creatorId === liveCreator.id);
    if (direct.length > 0) return direct;
    // Fallback: relevant posts matching band category or music
    return posts.filter((p) => p.category === 'Music' || p.category === liveCreator.primaryCategory).slice(0, 4);
  }, [posts, liveCreator.id, liveCreator.primaryCategory]);

  // Player & UI states
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Section 3: Studio Tools sub-panel ('visiting-card' | 'tech-rider' | 'awards')
  const [activeStudioTool, setActiveStudioTool] = useState<'visiting-card' | 'tech-rider' | 'awards'>('visiting-card');

  // Modals & Forms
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

  // AI Description Generator Modal & state
  const [showAiBioModal, setShowAiBioModal] = useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [aiGeneratedBio, setAiGeneratedBio] = useState('');
  const [aiTone, setAiTone] = useState<'prestige' | 'cultural' | 'contemporary'>('prestige');
  const [isEditingBioManual, setIsEditingBioManual] = useState(false);
  const [manualBioDraft, setManualBioDraft] = useState(bioText);

  // New post composer on Wall
  const [showNewPostComposer, setShowNewPostComposer] = useState(false);
  const [newPostText, setNewPostText] = useState('');
  const [newPostMediaUrl, setNewPostMediaUrl] = useState('');
  const [postCommentInputs, setPostCommentInputs] = useState<Record<string, string>>({});

  // Performance image carousel indexing
  const [activePerfImageIdx, setActivePerfImageIdx] = useState<Record<string, number>>({});
  const perfFileInputRef = useRef<HTMLInputElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const bannerFileInputRef = useRef<HTMLInputElement | null>(null);

  // Edit Band Profile Form state
  const [editBandForm, setEditBandForm] = useState({
    bandName: band.bandName,
    bandEmail: band.bandEmail,
    bandWebsite: band.bandWebsite,
    bandType: band.bandType,
    yearEstablished: band.yearEstablished || '2021',
    primaryGenre: band.primaryGenre,
    subgenre: band.subgenre || '',
    shortIntro: band.shortIntro || liveCreator.bio || '',
    availableForLive: band.availableForLive,
  });

  // Publish Performance Form State
  const [newPerformance, setNewPerformance] = useState({
    eventName: '',
    date: '',
    place: '',
    description: '',
    images: [] as string[],
    imageUrlInput: '',
  });

  // Publish Upcoming Performance Form State
  const [newShow, setNewShow] = useState({
    title: '',
    date: '',
    time: '7:30 PM IST',
    venue: '',
    city: `${liveCreator.locality || 'Bengaluru'}, ${liveCreator.state || 'Karnataka'}`,
    description: '',
    status: 'Confirmed' as 'Confirmed' | 'Open Booking' | 'Sold Out',
  });

  // New Member state
  const [newMember, setNewMember] = useState({
    name: '',
    role: '',
    instrument: '',
    isFounder: false,
  });

  // New Release state
  const [newRelease, setNewRelease] = useState({
    title: '',
    releaseType: 'Single' as BandRelease['releaseType'],
    year: '2026',
    duration: '04:15',
    streamUrl: band.bandWebsite || 'https://artistocean.art',
  });

  // Direct Contact Section Form & Booking Modal Form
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

  // Filtered Professional Artists for the Search & Browse Modal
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

  // Actions
  const handleCopyBandLink = () => {
    const slug = (band.bandName || 'band').toLowerCase().replace(/[^a-z0-9]/g, '-');
    const url = `${window.location.origin}/#band-profile-${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedUrl(true);
    showToast('Band Profile URL copied to clipboard!');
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
        ? `${band.bandName} is now marked as Open for Live Shows & Bookings!`
        : `${band.bandName} is now set to Studio / Recording Only.`
    );
  };

  // Toggle Professional Artist in Band Artists Showcase
  const handleToggleBandArtist = (artist: CreatorProfile) => {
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
        ? `Removed ${artist.artistName || artist.name} from Band Artists showcase`
        : `✨ Linked ${artist.artistName || artist.name} to ${band.bandName}!`
    );
  };

  // AI Description Generator Handler
  const handleGenerateAiBio = async () => {
    setIsGeneratingBio(true);
    try {
      const response = await fetch('/api/generate-band-bio', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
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
        showToast('✨ AI generated an authentic 300+ word band press biography!');
      } else {
        showToast('Could not generate biography. Please check server connection.');
      }
    } catch (err) {
      console.error('Error generating AI bio:', err);
      showToast('Error generating AI biography. Please try again.');
    } finally {
      setIsGeneratingBio(false);
    }
  };

  const handleApplyAiBio = () => {
    if (!aiGeneratedBio.trim()) return;
    updateCreatorProfile(liveCreator.id, {
      bio: aiGeneratedBio.trim(),
      bandDetails: {
        ...band,
        shortIntro: aiGeneratedBio.trim(),
      },
    });
    setManualBioDraft(aiGeneratedBio.trim());
    setShowAiBioModal(false);
    showToast('✨ Successfully applied AI Band Description to profile!');
  };

  const handleSaveManualBio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualBioDraft.trim()) {
      showToast('Description cannot be empty');
      return;
    }
    updateCreatorProfile(liveCreator.id, {
      bio: manualBioDraft.trim(),
      bandDetails: {
        ...band,
        shortIntro: manualBioDraft.trim(),
      },
    });
    setIsEditingBioManual(false);
    showToast('Band description updated successfully!');
  };

  // Change Banner
  const handleSelectBannerPreset = (url: string) => {
    updateCreatorProfile(liveCreator.id, {
      coverPhoto: url,
      bandDetails: {
        ...band,
        bandBanner: url,
      },
    });
    setShowBannerModal(false);
    showToast('Band hero banner updated!');
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      showToast('Custom banner uploaded successfully!');
    } catch {
      showToast('Failed to process image');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      showToast('Band logo updated!');
    } catch {
      showToast('Failed to process logo');
    }
  };

  // Save basic info edits
  const handleSaveBandEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBandForm.bandName.trim()) {
      showToast('Band / Ensemble name is required');
      return;
    }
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
        shortIntro: editBandForm.shortIntro.trim(),
        availableForLive: editBandForm.availableForLive,
      },
    });
    setIsEditingBand(false);
    showToast('Band Profile Basic Information updated!');
  };

  // Performance Publishing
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
    showToast('Image URL added to performance gallery');
  };

  const handlePublishPerformanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    showToast(`Published performance "${created.eventName}"!`);
  };

  const handleDeletePerformance = (id: string) => {
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        performances: performancesList.filter((p) => p.id !== id),
      },
    });
    showToast('Performance removed');
  };

  // Upcoming Shows
  const handlePublishUpcomingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
    showToast(`Published upcoming performance "${created.title}"!`);
  };

  const handleDeleteUpcomingShow = (id: string) => {
    updateCreatorProfile(liveCreator.id, {
      bandDetails: {
        ...band,
        upcomingShows: showsList.filter((s) => s.id !== id),
      },
    });
    showToast('Upcoming performance removed');
  };

  // Lineup Members
  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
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
    showToast(`Added ${created.name} to ${band.bandName}'s lineup!`);
  };

  const handleRemoveMember = (id: string) => {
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

  // Releases
  const handleAddRelease = (e: React.FormEvent) => {
    e.preventDefault();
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
    showToast(`Published "${created.title}" to Band Discography!`);
  };

  // Wall post composer submit
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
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
    showToast('🎉 Band post published to AO Wall!');
  };

  // Contact form submission
  const handleContactFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.senderName.trim() || !contactForm.senderEmail.trim() || !contactForm.message.trim()) {
      showToast('Please enter your name, email, and message');
      return;
    }
    showToast(`Message sent directly to ${band.bandName} (${band.bandEmail})!`);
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
    showToast(`Booking inquiry sent to ${band.bandName} (${band.bandEmail})!`);
    setBookingInquiry({
      organizerName: '',
      organizerEmail: '',
      eventDate: '',
      venueCity: '',
      eventType: 'Music Festival / Concert',
      notes: '',
    });
  };

  // Definition of the 6 Navigation Sections
  const SECTIONS = [
    {
      id: 'about' as const,
      label: 'About Band',
      subtitle: 'Description & AI Storycraft',
      icon: Sparkles,
      badge: `${bioWordCount} words`,
      badgeColor: bioWordCount >= 300 ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    },
    {
      id: 'basic-info' as const,
      label: 'Basic Information',
      subtitle: 'Onboarding Info, Logo & Banner',
      icon: Building2,
      badge: band.bandType,
      badgeColor: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    },
    {
      id: 'dashboard' as const,
      label: 'Dashboard',
      subtitle: 'Command Center & Stats',
      icon: LayoutDashboard,
      badge: `${performancesList.length + showsList.length} Events`,
      badgeColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    },
    {
      id: 'artists' as const,
      label: 'Brand Artists',
      subtitle: 'Platform Profiles & Lineup',
      icon: Users,
      badge: `${linkedBandArtists.length} Artists`,
      badgeColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    },
    {
      id: 'wall' as const,
      label: 'Wall of Posts',
      subtitle: 'Band Community & Updates',
      icon: MessageSquare,
      badge: `${bandPosts.length} Posts`,
      badgeColor: 'text-teal-400 bg-teal-500/10 border-teal-500/30',
    },
    {
      id: 'contact' as const,
      label: 'Contact Details',
      subtitle: 'Bookings & Studio Desk',
      icon: Mail,
      badge: band.availableForLive ? 'Open for Live' : 'Studio',
      badgeColor: band.availableForLive ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' : 'text-slate-400 bg-slate-500/10 border-slate-500/30',
    },
  ];

  return (
    <div
      id="band-overview"
      className="min-h-screen bg-slate-950 text-slate-100 pb-28 selection:bg-cyan-500 selection:text-slate-950"
    >
      {/* ================= A. HERO BANNER: LARGE & BEAUTIFUL BAND NAME ================= */}
      <section
        id="band-hero"
        className="relative overflow-hidden border-b border-white/15 pt-10 pb-12 sm:pt-14 sm:pb-16"
      >
        {/* Wide Hero Backdrop Banner Image with Rich Dark Gradient for Guaranteed Text Readability */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src={band.bandBanner || liveCreator.coverPhoto || DEFAULT_BANNER_PRESETS[0].url}
            alt={band.bandName}
            className="w-full h-full object-cover object-center opacity-35 scale-105 transition-transform duration-700"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(2, 6, 23, 0.78) 0%, rgba(2, 6, 23, 0.94) 75%, #020617 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 30%, rgba(6, 182, 212, 0.35), transparent 55%), radial-gradient(circle at 80% 20%, rgba(99, 102, 241, 0.28), transparent 50%)',
            }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-8">
            {/* Left: 1:1 Band Logo & Headline Identity */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8 flex-1 min-w-0">
              <div className="relative shrink-0 group">
                <img
                  src={band.bandLogo || liveCreator.avatar}
                  alt={band.bandName}
                  className="h-32 w-32 sm:h-40 sm:w-40 rounded-3xl object-cover border-2 border-cyan-400/60 shadow-2xl shadow-cyan-950/90 aspect-square bg-slate-900 ring-2 ring-white/10"
                />
                <div
                  className="absolute -bottom-3 -right-2 drop-shadow-2xl cursor-pointer transition-transform hover:scale-110"
                  onClick={() => setActiveModal('prime')}
                  title={isPrime ? 'Verified Prime Band Seal' : 'Basic Band Seal · Click to upgrade to Prime'}
                >
                  <MembershipSeal tier={liveCreator.tier} size="sm" interactive={false} />
                </div>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => logoFileInputRef.current?.click()}
                    className="absolute inset-0 bg-slate-950/75 opacity-0 group-hover:opacity-100 rounded-3xl flex flex-col items-center justify-center gap-1 transition-opacity text-white text-xs font-bold cursor-pointer"
                  >
                    <Upload className="h-4 w-4 text-cyan-400" />
                    <span>Change Logo</span>
                  </button>
                )}
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </div>

              {/* Band Title, Classification & Badges */}
              <div className="space-y-4 min-w-0 flex-1">
                {/* Category & Status Line */}
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-400">
                  <span className="text-cyan-400 font-bold uppercase tracking-wider">
                    {band.bandType === 'Other' && band.bandTypeOther ? band.bandTypeOther : band.bandType} · Music Band / Ensemble
                  </span>
                  {band.yearEstablished && (
                    <>
                      <span className="text-gray-600">·</span>
                      <span className="text-gray-400 font-mono">Est. {band.yearEstablished}</span>
                    </>
                  )}
                  <span className="text-gray-600">·</span>
                  <button
                    type="button"
                    onClick={handleToggleLiveStatus}
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      canManage ? 'cursor-pointer hover:underline' : 'cursor-default'
                    } ${band.availableForLive ? 'text-emerald-400 font-semibold' : 'text-sky-400 font-semibold'}`}
                    title={canManage ? 'Click to toggle Live Performance Availability' : undefined}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        band.availableForLive ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400'
                      }`}
                    />
                    <span>
                      {band.availableForLive ? 'Available for Live Performances' : 'Studio / Recording Only'}
                    </span>
                  </button>
                </div>

                {/* Hero Band Name: Fredericka the Great hero banner font from home screen */}
                <h1
                  className="fredericka-the-great-regular hero-banner-title hero-banner-font font-fredericka text-3xl sm:text-4xl md:text-5xl lg:text-6xl tracking-wide text-cyan-300 leading-tight drop-shadow-[0_4px_24px_rgba(6,182,212,0.45)]"
                  style={{
                    fontFamily: '"Fredericka the Great", cursive, serif',
                    letterSpacing: '0.03em',
                    color: '#22d3ee',
                  }}
                >
                  <span
                    className="fredericka-the-great-regular text-cyan-300"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif', color: '#22d3ee' }}
                  >
                    {band.bandName}
                  </span>
                </h1>

                {/* Simple & Clean Body Info Content Presentation */}
                <div className="space-y-2 text-sm text-gray-300 pt-0.5">
                  {/* Primary Genre & Subgenre */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <span className="font-semibold text-white">
                      {band.primaryGenre}
                      {band.subgenre ? ` · ${band.subgenre}` : ''}
                    </span>
                    {band.musicStyles && band.musicStyles.length > 0 && (
                      <>
                        <span className="text-gray-500">·</span>
                        <span className="text-gray-400 text-xs">
                          {band.musicStyles.slice(0, 3).join(', ')}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Languages & Location */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-gray-300">
                    <div className="flex items-center gap-1.5">
                      <span className="text-gray-400">Languages:</span>
                      <strong className="text-gray-200 font-semibold">
                        {band.languagesPerformed.join(', ')}
                      </strong>
                    </div>
                    <span className="text-gray-500">·</span>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                      <span className="text-gray-300">
                        {liveCreator.cityVillage || liveCreator.locality || 'Bengaluru'}, {liveCreator.district || 'Bengaluru Urban'}, {liveCreator.state || liveCreator.region}, India
                      </span>
                    </div>
                  </div>

                  {/* Band ID, Official Website & Contact Line */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-gray-400">
                    <span className="font-mono">
                      Band ID: <strong className="text-cyan-300 font-bold">{artistOceanId}</strong>
                    </span>
                    {band.bandWebsite && (
                      <>
                        <span className="text-gray-600">·</span>
                        <a
                          href={band.bandWebsite.startsWith('http') ? band.bandWebsite : `https://${band.bandWebsite}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium hover:underline transition-colors"
                        >
                          <Globe2 className="h-3 w-3" />
                          <span>{band.bandWebsite.replace(/^https?:\/\//, '')}</span>
                          <ExternalLink className="h-2.5 w-2.5 opacity-70" />
                        </a>
                      </>
                    )}
                    <span className="text-gray-600">·</span>
                    <span className="inline-flex items-center gap-1 text-gray-300">
                      <Mail className="h-3 w-3 text-gray-400" />
                      <span className="font-mono text-gray-300">{band.bandEmail}</span>
                    </span>
                    {canManage && (
                      <>
                        <span className="text-gray-600">·</span>
                        <button
                          type="button"
                          onClick={() => setShowBannerModal(true)}
                          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium hover:underline cursor-pointer transition-colors"
                        >
                          <Images className="h-3 w-3" />
                          <span>Customize Banner</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Quick Action CTAs + Profile Switch inside Card */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-2.5 w-full sm:w-auto shrink-0">
              {creatorProfessionalArtist && (
                <div
                  className="inline-flex items-center p-1 rounded-xl bg-slate-900/95 border border-cyan-500/40 shadow-lg backdrop-blur-md"
                  role="group"
                  aria-label="Switch between My Profile and Band Profile"
                >
                  <button
                    type="button"
                    onClick={handleReturnToArtistProfile}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer active:scale-95"
                    title={`Switch to ${creatorProfessionalArtist.artistName || creatorProfessionalArtist.name} (My Profile)`}
                  >
                    <User className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span>My Profile</span>
                  </button>
                  <button
                    type="button"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-black bg-cyan-400 text-slate-950 shadow-sm cursor-default"
                    title="Currently viewing Band Profile"
                  >
                    <Music className="h-3.5 w-3.5 shrink-0" />
                    <span>Band Profile</span>
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveSection('contact');
                  setShowBookingModal(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 hover:from-cyan-300 hover:to-indigo-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-xl shadow-cyan-500/25 active:scale-95 cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
                <span>Book Band / Inquiry</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !isVisitorPreview;
                    setIsVisitorPreview(next);
                    showToast(
                      next
                        ? 'Visitors Preview enabled — viewing page as a public visitor'
                        : 'Exited Visitors Preview — management controls restored'
                    );
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    isVisitorPreview
                      ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-md font-black'
                      : 'bg-slate-900/90 hover:bg-slate-800 border-2 border-gray-600/60 text-gray-300 hover:text-white shadow-md'
                  }`}
                  title={
                    isVisitorPreview
                      ? 'Click to exit Visitors Preview'
                      : 'Preview Band Profile as a Public Visitor'
                  }
                >
                  <Eye className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{isVisitorPreview ? 'Visitors Preview (Active)' : 'Visitors Preview'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyBandLink}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-gray-600/60 text-gray-300 hover:text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                  title="Copy public link to Band Profile"
                >
                  {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gray-400" />}
                  <span>{copiedUrl ? 'Link Copied' : 'Share Profile'}</span>
                </button>

                {canManage && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditBandForm({
                        bandName: band.bandName,
                        bandEmail: band.bandEmail,
                        bandWebsite: band.bandWebsite,
                        bandType: band.bandType,
                        yearEstablished: band.yearEstablished || '2021',
                        primaryGenre: band.primaryGenre,
                        subgenre: band.subgenre || '',
                        shortIntro: bioText,
                        availableForLive: band.availableForLive,
                      });
                      setIsEditingBand(true);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border-2 border-gray-600/60 text-gray-300 hover:text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                    title="Edit Band Onboarding Basic Info"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-gray-400" />
                    <span>Edit Profile</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= DESIGN FLOW: SIDE PANEL INTERACTION SIMILAR TO MY PROFILE ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* MOBILE HORIZONTAL NAVIGATION TABS */}
        <div className="md:hidden mb-6 overflow-x-auto scrollbar-none pb-2">
          <div className="flex items-center gap-2 min-w-max">
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-white/5 text-cyan-400 border-white/10 hover:bg-white/10 hover:text-cyan-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{sec.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-COLUMN GRID: LEFT SIDE PANEL (3 Cols) + RIGHT CONTENT AREA (9 Cols) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* ================= LEFT SIDE PANEL ================= */}
          <aside
            aria-label="Band Profile Sections Side Panel"
            className="hidden md:block md:col-span-4 lg:col-span-3 md:sticky md:top-28 space-y-4"
          >
            <div className="rounded-2xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-4 sm:p-5 shadow-xl space-y-4">
              {/* Compact Band Identity Card */}
              <div className="p-3.5 rounded-xl border border-cyan-500/40 bg-cyan-950/40 flex items-center gap-3">
                <img
                  src={band.bandLogo || liveCreator.avatar}
                  alt={band.bandName}
                  className="h-11 w-11 rounded-xl object-cover border border-cyan-400/50 shrink-0 bg-slate-900 aspect-square"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <p className="font-bold text-sm text-cyan-300 truncate leading-tight">
                      {band.bandName}
                    </p>
                    <span className="font-mono text-[9px] text-gray-400 bg-slate-900/90 px-1.5 py-0.5 rounded border border-gray-700/60 shrink-0">
                      ID: {artistOceanId}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-cyan-400 truncate mt-0.5">
                    {band.bandType} · {band.primaryGenre}
                  </p>
                  <p className="text-[10px] text-slate-200 truncate mt-0.5 flex items-center gap-1 font-medium">
                    <MapPin className="h-2.5 w-2.5 text-rose-400 shrink-0" />
                    <span className="truncate">{liveCreator.locality || 'Bengaluru'}, {liveCreator.state || 'Karnataka'}</span>
                  </p>
                </div>
              </div>

              {/* Side Navigation Heading */}
              <div className="flex items-center justify-between pt-1 pb-1 border-b border-cyan-500/20">
                <span className="font-bold text-[10px] uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Profile Sections
                </span>
                <span className="text-[10px] font-mono font-bold text-cyan-300 bg-cyan-500/20 px-2 py-0.5 rounded-full border border-cyan-400/40">
                  Public View
                </span>
              </div>

              {/* Vertical Side Panel Navigation List */}
              <nav aria-label="Band Sections Navigation" className="space-y-1.5">
                {SECTIONS.map((sec) => {
                  const Icon = sec.icon;
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(sec.id);
                        window.scrollTo({ top: 400, behavior: 'smooth' });
                      }}
                      className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all cursor-pointer border group ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/25 to-indigo-500/20 border-cyan-400 shadow-md ring-1 ring-cyan-400/40'
                          : 'bg-white/5 border-transparent hover:bg-white/10 hover:border-cyan-500/30'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            isActive
                              ? 'bg-cyan-500 text-slate-950 shadow-xs'
                              : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className={`text-xs font-bold truncate leading-tight ${isActive ? 'text-cyan-200 font-extrabold' : 'text-cyan-400 group-hover:text-cyan-300'}`}>
                            {sec.label}
                          </p>
                          <p className="text-[10px] text-slate-300 truncate mt-0.5 font-medium">
                            {sec.subtitle}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 ml-2 ${sec.badgeColor}`}
                      >
                        {sec.badge}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* ================= RIGHT MAIN CONTENT AREA ================= */}
          <main className="md:col-span-8 lg:col-span-9 min-w-0 space-y-8">
            {/* ========================================================================= */}
            {/* 1ST SECTION: ABOUT BAND DESCRIPTION (WITH AI GENERATION)                  */}
            {/* ========================================================================= */}
            {activeSection === 'about' && (
              <section className="space-y-6 animate-fadeIn">
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  {/* Header & AI Trigger Bar */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-400/30">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <h2
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          About the Band / Ensemble
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 font-medium">
                        Official Press Biography, Artistic Roots & Sonic Identity
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                          bioWordCount >= 300
                            ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                            : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                        }`}
                        title="Artistocean recommends minimum 300 words for complete festival & press coverage"
                      >
                        <FileCheck className="h-3.5 w-3.5" />
                        <span>{bioWordCount} Words</span>
                        <span className="text-[10px] opacity-90">
                          {bioWordCount >= 300 ? '(300+ Standard Met)' : '(Minimum 300 Recommended)'}
                        </span>
                      </span>

                      {/* AI Bio Generator Button */}
                      <button
                        type="button"
                        onClick={handleGenerateAiBio}
                        disabled={isGeneratingBio}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20 active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>{isGeneratingBio ? 'Generating...' : '✨ Generate with AI'}</span>
                      </button>

                      {canManage && (
                        <button
                          type="button"
                          onClick={() => {
                            setManualBioDraft(bioText);
                            setIsEditingBioManual(!isEditingBioManual);
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-gray-600/60 text-gray-300 hover:text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
                        >
                          <Edit3 className="h-3.5 w-3.5 text-gray-400" />
                          <span>{isEditingBioManual ? 'Close Editor' : 'Edit Manually'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Wide Top Banner Image in About Band Text Area */}
                  <div className="relative w-full h-56 sm:h-72 md:h-80 rounded-2xl overflow-hidden border border-white/15 shadow-2xl group">
                    <img
                      src={band.bandBanner || DEFAULT_BANNER_PRESETS[0].url}
                      alt={`${band.bandName} Live Stage & Sonic Atmosphere`}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                    <div className="absolute inset-0 bg-radial-gradient pointer-events-none opacity-40" />

                    {/* Banner Overlay Details */}
                    <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
                      <div className="space-y-1.5">
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/90 backdrop-blur-md border border-cyan-400/50 text-cyan-300 font-bold text-xs uppercase tracking-wider shadow-md">
                            <Music className="h-3.5 w-3.5 text-cyan-400" />
                            <span>{band.bandName} · Live & Acoustic Atmosphere</span>
                          </span>
                        </div>
                        <div>
                          <p className="inline-block px-3 py-1 rounded-xl bg-slate-950/90 backdrop-blur-md border border-gray-600/60 text-gray-300 font-bold text-xs sm:text-sm shadow-md shadow-black/60">
                            {band.primaryGenre} {band.subgenre ? `· ${band.subgenre}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-slate-300 bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/15">
                          {liveCreator.cityVillage || liveCreator.locality || 'Bengaluru'}, {liveCreator.state || 'Karnataka'}
                        </span>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => setShowBannerModal(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/90 hover:bg-cyan-900 border border-cyan-400/50 text-cyan-200 text-xs font-bold transition-all cursor-pointer backdrop-blur-md shadow-md"
                            title="Change banner image"
                          >
                            <Images className="h-3.5 w-3.5 text-cyan-400" />
                            <span>Change Image</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Manual Inline Editor when active */}
                  {isEditingBioManual && (
                    <form onSubmit={handleSaveManualBio} className="p-4 rounded-2xl bg-slate-950/70 border border-cyan-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-cyan-300">
                          Edit Band Biography (Target: 300+ Words)
                        </label>
                        <span className="text-xs font-mono text-slate-300 font-semibold">
                          Current: {countWords(manualBioDraft)} words
                        </span>
                      </div>
                      <textarea
                        rows={8}
                        value={manualBioDraft}
                        onChange={(e) => setManualBioDraft(e.target.value)}
                        className="w-full rounded-xl bg-slate-900 border border-white/20 p-3 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                        placeholder="Write or refine the band's official biography..."
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingBioManual(false)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-slate-200 hover:bg-white/15 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-sm cursor-pointer"
                        >
                          Save Changes
                        </button>
                      </div>
                    </form>
                  )}

                  {/* High-Impact Biography Presentation */}
                  <div className="prose prose-invert max-w-none space-y-4 text-slate-100 text-sm sm:text-base leading-relaxed font-normal">
                    {bioText ? (
                      bioText.split('\n\n').map((paragraph, idx) => (
                        <p key={idx} className="first-letter:text-2xl first-letter:font-bold first-letter:text-cyan-300">
                          {paragraph}
                        </p>
                      ))
                    ) : (
                      <p className="text-slate-300 italic">
                        No description added yet. Click &quot;✨ Generate with AI&quot; above to instantly craft a 300+ word professional band press biography using Gemini.
                      </p>
                    )}
                  </div>

                  {/* Highlights / Musical DNA Strip */}
                  <div className="pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        Sonic Identity
                      </span>
                      <p className="text-sm font-bold text-white">
                        {band.primaryGenre}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">{band.subgenre || 'Contemporary live ensemble'}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                        Languages Performed
                      </span>
                      <p className="text-sm font-bold text-white">
                        {band.languagesPerformed.join(' · ')}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">Multilingual live repertoire</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
                        Performance Readiness
                      </span>
                      <p className="text-sm font-bold text-white">
                        {band.availableForLive ? 'Touring & Festivals' : 'Studio Ensemble'}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        {band.technicalRider?.stageSize || 'Pro sound system verified'}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 2ND SECTION: BASIC INFORMATION (MAIN CARD WITH ONBOARDING INFO & BANNER)  */}
            {/* ========================================================================= */}
            {activeSection === 'basic-info' && (
              <section className="space-y-6 animate-fadeIn">
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-8 shadow-2xl">
                  {/* Section Title */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-400/30">
                          <Building2 className="h-4 w-4" />
                        </span>
                        <h2
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Basic Information & Onboarding Profile
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 font-medium">
                        Core Identity, Hero Banner, Brand Logo, Authorized Registrant & Regional Circles
                      </p>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditBandForm({
                            bandName: band.bandName,
                            bandEmail: band.bandEmail,
                            bandWebsite: band.bandWebsite,
                            bandType: band.bandType,
                            yearEstablished: band.yearEstablished || '2021',
                            primaryGenre: band.primaryGenre,
                            subgenre: band.subgenre || '',
                            shortIntro: bioText,
                            availableForLive: band.availableForLive,
                          });
                          setIsEditingBand(true);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-gray-600/60 text-gray-300 hover:text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-gray-400" />
                        <span>Edit Basic Information</span>
                      </button>
                    )}
                  </div>

                  {/* 1. Large Hero Banner Display */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                        <Images className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Large Hero Banner Image</span>
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => setShowBannerModal(true)}
                          className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 underline underline-offset-2 cursor-pointer"
                        >
                          Change Banner Image
                        </button>
                      )}
                    </div>

                    <div className="relative rounded-2xl overflow-hidden border border-white/15 h-48 sm:h-64 w-full shadow-lg group">
                      <img
                        src={band.bandBanner || liveCreator.coverPhoto || DEFAULT_BANNER_PRESETS[0].url}
                        alt="Band Hero Banner"
                        className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold px-3 py-1 rounded-lg bg-slate-900/90 text-white border border-white/20">
                            Active Live Stage Banner
                          </span>
                          <span className="text-xs text-slate-300 font-mono">
                            Aspect Ratio: 16:9 / Ultra-Wide
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Brand Logo & Seals Display */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative shrink-0">
                      <img
                        src={band.bandLogo || liveCreator.avatar}
                        alt={band.bandName}
                        className="h-28 w-28 rounded-2xl object-cover border-2 border-cyan-400/50 shadow-xl aspect-square bg-slate-900"
                      />
                      <div className="absolute -bottom-2 -right-2">
                        <MembershipSeal tier={liveCreator.tier} size="sm" interactive={false} />
                      </div>
                    </div>

                    <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                          Official Band Logo
                        </span>
                        <span className="text-xs font-mono text-slate-300 font-semibold">1:1 Square Standard</span>
                      </div>
                      <h3
                        className="fredericka-the-great-regular hero-banner-title hero-banner-font font-fredericka text-2xl sm:text-3xl text-gray-300 tracking-wide leading-tight drop-shadow-md"
                        style={{ fontFamily: '"Fredericka the Great", serif' }}
                      >
                        {band.bandName}
                      </h3>
                      <p className="text-xs text-slate-200 font-medium">
                        Official visual insignia showcased across ArtistOcean, event passes, visiting cards, and search discovery.
                      </p>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => logoFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white pt-1 cursor-pointer transition-colors"
                        >
                          <Upload className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Upload / Replace Band Logo</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 3. Onboarding Details Grid: Clear distinction between Registrant & Band Name */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Authorized Band Registrant (Step 1) */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                        Authorized Band Registrant (Step 1)
                      </span>
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        <UserCheck className="h-4 w-4 text-indigo-400" />
                        <span>{band.registrantName || liveCreator.name}</span>
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        Registrant Email: <span className="font-mono text-white font-bold">{band.registrantEmail || liveCreator.email}</span>
                      </p>
                      <p className="text-[11px] text-slate-300 font-medium">
                        Authorized individual acting as the legal and operational band manager.
                      </p>
                    </div>

                    {/* Band / Ensemble Name (Step 2) */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                          Band / Ensemble Name (Step 2)
                        </span>
                        <span className="font-mono text-xs text-cyan-300 bg-slate-900 px-2 py-0.5 rounded border border-cyan-400/40 font-bold">
                          Band ID: {artistOceanId}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-white flex items-center gap-2">
                        <Music className="h-4 w-4 text-cyan-400" />
                        <span>{band.bandName}</span>
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        Official Band Email: <span className="font-mono text-cyan-200 font-bold">{band.bandEmail}</span>
                      </p>
                      <p className="text-[11px] text-slate-300 font-medium">
                        Public stage title and direct booking contact for event organizers.
                      </p>
                    </div>

                    {/* Band Type & Year Established */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                        Band Classification & History
                      </span>
                      <p className="text-sm font-bold text-white">
                        {band.bandType} {band.yearEstablished ? `· Established ${band.yearEstablished}` : ''}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        Official Group Profile Type: Music Band / Ensemble
                      </p>
                    </div>

                    {/* Official Website */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                        Official Band Website
                      </span>
                      <p className="text-sm font-bold text-cyan-300">
                        {band.bandWebsite ? (
                          <a
                            href={band.bandWebsite.startsWith('http') ? band.bandWebsite : `https://${band.bandWebsite}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 hover:underline font-semibold"
                          >
                            <span>{band.bandWebsite}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          'https://artistocean.art'
                        )}
                      </p>
                      <p className="text-xs text-slate-200 font-medium">
                        Verified web portal and digital electronic press kit (EPK).
                      </p>
                    </div>

                    {/* Genre & Subgenre */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
                        Musical Disciplines & Genres
                      </span>
                      <p className="text-sm font-bold text-white">
                        {band.primaryGenre} {band.subgenre ? `(${band.subgenre})` : ''}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {band.musicStyles.map((style, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-800 border border-white/20 text-white"
                          >
                            {style}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Languages Performed */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Vocal & Lyric Languages
                      </span>
                      <p className="text-sm font-bold text-gray-300">
                        {band.languagesPerformed.join(', ')}
                      </p>
                      <p className="text-xs text-gray-400 font-medium">
                        Enables multilingual concert programming and cultural festival bookings.
                      </p>
                    </div>

                    {/* Live Performance Availability */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Live Show Availability
                      </span>
                      <div className="flex items-center gap-2 pt-0.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            band.availableForLive ? 'bg-emerald-400 animate-pulse' : 'bg-sky-400'
                          }`}
                        />
                        <span className="text-sm font-bold text-white">
                          {band.availableForLive ? 'Open for Live Bookings & Concerts' : 'Studio / Recording Only'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 font-medium">
                        Prominently visible to event organizers searching for touring ensembles.
                      </p>
                    </div>

                    {/* Geographic Origin */}
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Studio Base & Location
                      </span>
                      <p className="text-sm font-bold text-gray-300 flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>
                          {liveCreator.cityVillage || liveCreator.locality || 'Bengaluru'}, {liveCreator.district || 'Bengaluru Urban'}, {liveCreator.state || 'Karnataka'}, India
                        </span>
                      </p>
                      <p className="text-xs text-gray-400 font-medium">
                        Assigned base for cultural arts circles and state music bodies.
                      </p>
                    </div>
                  </div>

                  {/* 4. Pre-seeded Regional Circles */}
                  <div className="pt-4 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                        <Compass className="h-3.5 w-3.5 text-cyan-400" />
                        <span>Assigned Regional Circles (Pre-seeded Onboarding)</span>
                      </span>
                      <span className="text-xs text-slate-200 font-medium">3 Regional Collectives</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {regionalCircles.slice(0, 3).map((circle) => (
                        <div
                          key={circle.id}
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="p-3.5 rounded-xl bg-white/5 hover:bg-cyan-500/10 border border-white/10 hover:border-cyan-400/40 transition-all cursor-pointer group space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                              {circle.hierarchyLevel} Circle
                            </span>
                            <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                          </div>
                          <p className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                            {circle.name}
                          </p>
                          <p className="text-[10px] text-slate-200 font-medium truncate">
                            {circle.memberCount} Artists & Explorers
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 3RD SECTION: DASHBOARD (BRAND ARTISTS, PERFORMANCES, SHOWS, RELEASES)     */}
            {/* ========================================================================= */}
            {activeSection === 'dashboard' && (
              <section className="space-y-8 animate-fadeIn">
                {/* Dashboard Section Page Headline */}
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-400/30">
                          <LayoutDashboard className="h-4 w-4" />
                        </span>
                        <h2
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Command Dashboard & Production
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 font-medium">
                        Live Performance Showcase, Tour Dates, Studio Releases & Tech Rider
                      </p>
                    </div>
                  </div>
                </div>

                {/* 4 Top KPI Command Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* KPI 1: Brand Artists */}
                  <div
                    onClick={() => setActiveSection('artists')}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-rose-500/30 hover:border-rose-400/60 shadow-lg space-y-2 cursor-pointer group transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="p-2 rounded-xl bg-rose-500/15 text-rose-400 border border-rose-500/20">
                        <Users className="h-4 w-4" />
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500 group-hover:text-rose-400 transition-colors" />
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-black text-white">
                        {linkedBandArtists.length}
                      </p>
                      <p className="text-xs font-bold text-rose-300">Brand Artists</p>
                      <p className="text-[10px] text-slate-200 font-medium mt-0.5">Linked Platform Profiles</p>
                    </div>
                  </div>

                  {/* KPI 2: Performances */}
                  <div
                    onClick={() => {
                      const el = document.getElementById('perf-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 hover:border-cyan-400/60 shadow-lg space-y-2 cursor-pointer group transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="p-2 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
                        <Sparkles className="h-4 w-4" />
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowPublishPerformance(true);
                          }}
                          className="text-[10px] font-bold text-cyan-300 hover:text-white"
                        >
                          + Publish
                        </button>
                      )}
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-black text-white">
                        {performancesList.length}
                      </p>
                      <p className="text-xs font-bold text-cyan-300">Live Performances</p>
                      <p className="text-[10px] text-slate-200 font-medium mt-0.5">Archived Headline Shows</p>
                    </div>
                  </div>

                  {/* KPI 3: Upcoming Shows */}
                  <div
                    onClick={() => {
                      const el = document.getElementById('upcoming-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-amber-500/30 hover:border-amber-400/60 shadow-lg space-y-2 cursor-pointer group transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/20">
                        <Calendar className="h-4 w-4" />
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowPublishUpcoming(true);
                          }}
                          className="text-[10px] font-bold text-amber-300 hover:text-white"
                        >
                          + Announce
                        </button>
                      )}
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-black text-white">
                        {showsList.length}
                      </p>
                      <p className="text-xs font-bold text-amber-300">Upcoming Shows</p>
                      <p className="text-[10px] text-slate-200 font-medium mt-0.5">Confirmed Tour Dates</p>
                    </div>
                  </div>

                  {/* KPI 4: Releases */}
                  <div
                    onClick={() => {
                      const el = document.getElementById('releases-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="p-5 rounded-2xl bg-slate-900/90 border border-indigo-500/30 hover:border-indigo-400/60 shadow-lg space-y-2 cursor-pointer group transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <span className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                        <Radio className="h-4 w-4" />
                      </span>
                      {canManage && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAddRelease(true);
                          }}
                          className="text-[10px] font-bold text-indigo-300 hover:text-white"
                        >
                          + Release
                        </button>
                      )}
                    </div>
                    <div>
                      <p className="text-2xl sm:text-3xl font-black text-white">
                        {releasesList.length}
                      </p>
                      <p className="text-xs font-bold text-indigo-300">Discography Releases</p>
                      <p className="text-[10px] text-slate-200 font-medium mt-0.5">Singles, EPs & Live Tracks</p>
                    </div>
                  </div>
                </div>

                {/* Sub-Section A: Showcase of Performances */}
                <div id="perf-section" className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-400/30">
                          <Images className="h-4 w-4" />
                        </span>
                        <h3
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-xl sm:text-2xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Concert & Performance Showcase
                        </h3>
                      </div>
                      <p className="text-xs text-gray-300 font-medium">
                        Images, Event Name, Date of Performance, Place & Description
                      </p>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => setShowPublishPerformance(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20 active:scale-95 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Publish Performance</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {performancesList.map((perf) => {
                      const currentImgIdx = activePerfImageIdx[perf.id] || 0;
                      const activeImg = perf.images[currentImgIdx] || perf.images[0];
                      return (
                        <article
                          key={perf.id}
                          className="rounded-2xl border border-white/10 bg-white/5 overflow-hidden flex flex-col group hover:border-cyan-400/40 transition-all shadow-md"
                        >
                          {/* Image Viewer with multi-image thumbnails */}
                          <div className="relative h-56 sm:h-64 w-full bg-slate-950 overflow-hidden">
                            <img
                              src={activeImg}
                              alt={perf.eventName}
                              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                            <div className="absolute top-3 left-3 flex items-center gap-2">
                              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-900/90 text-cyan-300 border border-cyan-400/40 backdrop-blur-md">
                                {perf.date}
                              </span>
                            </div>

                            {canManage && (
                              <button
                                type="button"
                                onClick={() => handleDeletePerformance(perf.id)}
                                className="absolute top-3 right-3 p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                                title="Remove Performance"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}

                            {perf.images.length > 1 && (
                              <div className="absolute bottom-3 left-3 right-3 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                                {perf.images.map((imgUrl, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() =>
                                      setActivePerfImageIdx({ ...activePerfImageIdx, [perf.id]: idx })
                                    }
                                    className={`h-8 w-12 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer transition-all ${
                                      idx === currentImgIdx
                                        ? 'border-cyan-400 scale-105'
                                        : 'border-white/30 opacity-60 hover:opacity-100'
                                    }`}
                                  >
                                    <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Content */}
                          <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                            <div className="space-y-1.5">
                              <h4 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors">
                                {perf.eventName}
                              </h4>
                              <p className="text-xs text-rose-300 flex items-center gap-1">
                                <MapPin className="h-3 w-3 shrink-0" />
                                <span>{perf.place}</span>
                              </p>
                              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                                {perf.description}
                              </p>
                            </div>

                            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-200 font-medium">
                              <span>{perf.images.length} verified stage photos</span>
                              <span className="font-bold text-cyan-300">Live Headline Set</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Section B: Upcoming Shows */}
                <div id="upcoming-section" className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-400/30">
                          <Calendar className="h-4 w-4" />
                        </span>
                        <h3
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-xl sm:text-2xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Upcoming Performances & Tour Dates
                        </h3>
                      </div>
                      <p className="text-xs text-gray-300 font-medium">
                        Confirmed concert dates, venues, timings, and ticket booking status
                      </p>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => setShowPublishUpcoming(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Announce Show</span>
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {showsList.map((show) => (
                      <div
                        key={show.id}
                        className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-400/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                      >
                        <div className="flex items-start sm:items-center gap-4 min-w-0">
                          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-center shrink-0">
                            <span className="block text-[10px] font-bold uppercase text-amber-300">
                              {show.date.split(' ')[0] || 'TBA'}
                            </span>
                            <span className="block text-lg font-black text-white">
                              {show.date.split(' ')[1]?.replace(',', '') || '15'}
                            </span>
                          </div>

                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-bold text-sm sm:text-base text-white group-hover:text-amber-300 transition-colors">
                                {show.title}
                              </h4>
                              <span
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                                  show.status === 'Confirmed'
                                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                                    : show.status === 'Sold Out'
                                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                                    : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                                }`}
                              >
                                {show.status}
                              </span>
                            </div>

                            <p className="text-xs text-slate-200 flex flex-wrap items-center gap-x-3 gap-y-1 font-medium">
                              <span className="inline-flex items-center gap-1 text-amber-300">
                                <Clock className="h-3 w-3" />
                                {show.time || '7:30 PM IST'}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="inline-flex items-center gap-1 text-slate-100">
                                <MapPin className="h-3 w-3 text-rose-400" />
                                {show.venue}, {show.city}
                              </span>
                            </p>
                            {show.description && (
                              <p className="text-[11px] text-slate-300 pt-0.5">{show.description}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveSection('contact');
                              setBookingInquiry((prev) => ({
                                ...prev,
                                notes: `Inquiry regarding show: ${show.title} on ${show.date}`,
                              }));
                              setShowBookingModal(true);
                            }}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-bold text-white transition-all cursor-pointer shadow-sm"
                          >
                            Inquire Tickets
                          </button>

                          {canManage && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUpcomingShow(show.id)}
                              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                              title="Delete Show"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub-Section C: Discography Releases */}
                <div id="releases-section" className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-400/30">
                          <Radio className="h-4 w-4" />
                        </span>
                        <h3
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-xl sm:text-2xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Releases & Recorded Works
                        </h3>
                      </div>
                      <p className="text-xs text-gray-300 font-medium">
                        Official studio recordings, streaming singles, and concert recordings
                      </p>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => setShowAddRelease(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-indigo-500/20 active:scale-95 cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Release</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {releasesList.map((rel) => {
                      const isPlaying = playingTrackId === rel.id;
                      return (
                        <div
                          key={rel.id}
                          className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-4 hover:border-indigo-400/40 transition-all group"
                        >
                          <div className="relative shrink-0">
                            <img
                              src={rel.coverUrl}
                              alt={rel.title}
                              className="h-16 w-16 rounded-xl object-cover border border-white/20 aspect-square"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (isPlaying) {
                                  setPlayingTrackId(null);
                                } else {
                                  setPlayingTrackId(rel.id);
                                  showToast(`Playing sample audio for "${rel.title}"`);
                                }
                              }}
                              className="absolute inset-0 bg-slate-950/60 rounded-xl flex items-center justify-center text-cyan-300 opacity-90 group-hover:opacity-100 hover:scale-105 transition-all cursor-pointer"
                            >
                              {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 fill-current" />}
                            </button>
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                                {rel.releaseType}
                              </span>
                              <span className="text-xs text-slate-400 font-mono">{rel.year}</span>
                            </div>
                            <h4 className="font-bold text-sm text-white truncate">{rel.title}</h4>
                            <p className="text-xs text-slate-400 flex items-center gap-2">
                              <span>Duration: {rel.duration}</span>
                              {isPlaying && (
                                <span className="text-[10px] text-cyan-400 font-bold animate-pulse">
                                  ● Playing preview
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Section D: Studio Tools Integration */}
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-400/30">
                          <Activity className="h-4 w-4" />
                        </span>
                        <h3
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-xl sm:text-2xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Studio Tools & Operations
                        </h3>
                      </div>
                      <p className="text-xs text-gray-300 font-medium">
                        Digital Visiting Card, Technical Stage Rider & Band Honors
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/10">
                      <button
                        type="button"
                        onClick={() => setActiveStudioTool('visiting-card')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activeStudioTool === 'visiting-card'
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Visiting Card
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStudioTool('tech-rider')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activeStudioTool === 'tech-rider'
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Tech Rider
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveStudioTool('awards')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          activeStudioTool === 'awards'
                            ? 'bg-cyan-500 text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Awards
                      </button>
                    </div>
                  </div>

                  {activeStudioTool === 'visiting-card' && (
                    <div className="p-4 rounded-2xl bg-white text-slate-900 shadow-xl">
                      <DigitalVisitingCardTool
                        creator={liveCreator}
                        isOwnProfile={canManage}
                        persona={persona}
                        registeredUserType="Music Band / Ensemble"
                        isArtist={true}
                        isStudent={false}
                        isExplorer={false}
                        isPrime={isPrime}
                        currentDisciplines={['Music']}
                        creatorSocials={creatorSocials}
                        explorerMobile={liveCreator.mobileNumber || '9845012345'}
                        showToast={showToast}
                      />
                    </div>
                  )}

                  {activeStudioTool === 'tech-rider' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                          Stage & Elevation Requirements
                        </span>
                        <p className="text-sm font-semibold text-white">
                          {band.technicalRider?.stageSize || '24ft x 18ft with drum riser'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                          Sound System & Monitors
                        </span>
                        <p className="text-sm font-semibold text-white">
                          {band.technicalRider?.soundSystem || 'Stereo Line Array + 4 monitor mixes'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                          Backline Instruments
                        </span>
                        <p className="text-sm font-semibold text-white">
                          {band.technicalRider?.backlineNotes || '5-piece pro drum kit, 2x guitar amps, 1x bass rig'}
                        </p>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                          Hospitality & Green Room
                        </span>
                        <p className="text-sm font-semibold text-white">
                          {band.technicalRider?.hospitalityNotes || 'Green room for 4-6 artists, soundcheck 2h prior'}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeStudioTool === 'awards' && (
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                      <MyAwardsTab
                        creator={liveCreator}
                        isOwnProfile={canManage}
                        canEdit={canManage}
                        persona={persona}
                        registeredUserType="Music Band / Ensemble"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 4TH SECTION: BRAND ARTISTS PROFILES FROM PLATFORM                         */}
            {/* ========================================================================= */}
            {activeSection === 'artists' && (
              <section className="space-y-8 animate-fadeIn">
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  {/* Header & Browse Action */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-400/30">
                          <Users className="h-4 w-4" />
                        </span>
                        <h2
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Brand Artists on Artistocean
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 font-medium">
                        Professional Artist platform profiles associated and performing with {band.bandName}
                      </p>
                    </div>

                    {canManage && (
                      <button
                        type="button"
                        onClick={() => setShowArtistBrowserModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-400 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-rose-500/20 active:scale-95 cursor-pointer"
                      >
                        <Search className="h-4 w-4" />
                        <span>Search & Add Platform Artists</span>
                      </button>
                    )}
                  </div>

                  {/* Grid of Linked Professional Artists from Platform */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {linkedBandArtists.map((artist) => (
                      <div
                        key={artist.id}
                        className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-400/40 transition-all flex flex-col justify-between space-y-4 group shadow-md"
                      >
                        <div className="flex items-center gap-3.5">
                          <div className="relative shrink-0">
                            <img
                              src={artist.avatar}
                              alt={artist.name}
                              className="h-14 w-14 rounded-2xl object-cover border-2 border-rose-400/40 aspect-square bg-slate-900 group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute -bottom-1 -right-1">
                              <MembershipSeal tier={artist.tier} size="sm" interactive={false} />
                            </div>
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="font-bold text-sm text-white truncate group-hover:text-rose-300 transition-colors">
                              {artist.artistName || artist.name}
                            </h4>
                            <p className="text-xs text-rose-300 font-semibold truncate">
                              {artist.primaryCategory} · {artist.artStyle || 'Artist'}
                            </p>
                            <p className="text-[11px] text-slate-200 font-medium truncate flex items-center gap-1 mt-0.5">
                              <MapPin className="h-2.5 w-2.5 text-rose-400" />
                              <span>{artist.locality || artist.cityVillage || 'Bengaluru'}, {artist.state || 'Karnataka'}</span>
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-slate-200 font-normal line-clamp-2 leading-relaxed">
                          {artist.bio || 'Accomplished professional artist contributing specialized musicianship and stage presence.'}
                        </p>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigateToProfile(artist.id)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                          >
                            <span>View Platform Profile</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>

                          {canManage && (
                            <button
                              type="button"
                              onClick={() => handleToggleBandArtist(artist)}
                              className="text-[11px] font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
                            >
                              Unlink
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {linkedBandArtists.length === 0 && (
                    <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <Users className="h-8 w-8 text-slate-500 mx-auto" />
                      <p className="text-sm text-slate-300 font-semibold">
                        No platform artists linked yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowArtistBrowserModal(true)}
                        className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase"
                      >
                        Search & Add Professional Artists
                      </button>
                    </div>
                  )}

                  {/* Core Member Lineup Roster */}
                  <div className="pt-6 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base sm:text-lg font-bold text-white">
                        Band Lineup & Stage Roles
                      </h3>
                      {canManage && (
                        <button
                          type="button"
                          onClick={() => setShowAddMember(true)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add Lineup Member</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {membersList.map((member) => (
                        <div
                          key={member.id}
                          className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1 relative group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">
                              {member.isFounder ? 'Band Founder' : 'Member'}
                            </span>
                            {canManage && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(member.id)}
                                className="text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer"
                                title="Remove member"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                          <p className="text-xs font-bold text-white truncate">{member.name}</p>
                          <p className="text-[11px] text-slate-300 truncate">{member.role}</p>
                          <p className="text-[10px] text-slate-400 truncate">{member.instrument}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 5TH SECTION: WALL OF POSTS                                                */}
            {/* ========================================================================= */}
            {activeSection === 'wall' && (
              <section className="space-y-6 animate-fadeIn">
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                  {/* Header & New Post Composer Trigger */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-teal-500/20 text-teal-400 border border-teal-400/30">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                        <h2
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          Wall of Posts & Band Activity
                        </h2>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-300 font-medium">
                        Live concert drops, rehearsal thoughts, tour announcements, and fan interactions
                      </p>
                    </div>
                  </div>

                  {/* Inline Composer */}
                  {showNewPostComposer && (
                    <form onSubmit={handleCreatePost} className="p-5 rounded-2xl bg-white/5 border border-teal-400/40 space-y-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-300">
                        Publish to {band.bandName}&apos;s Wall
                      </h4>
                      <textarea
                        rows={4}
                        value={newPostText}
                        onChange={(e) => setNewPostText(e.target.value)}
                        placeholder="What's happening? Share a rehearsal update, stage thought, or music drop..."
                        className="w-full rounded-xl bg-slate-950 border border-white/15 p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                      />
                      <input
                        type="url"
                        value={newPostMediaUrl}
                        onChange={(e) => setNewPostMediaUrl(e.target.value)}
                        placeholder="Optional Photo / Media URL (https://...)"
                        className="w-full rounded-xl bg-slate-950 border border-white/15 p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowNewPostComposer(false)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                        >
                          Publish Post
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Posts List */}
                  <div className="space-y-6">
                    {bandPosts.map((post) => {
                      const isLiked = likedPostIds.includes(post.id);
                      return (
                        <article
                          key={post.id}
                          className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 shadow-lg hover:border-white/20 transition-all"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={band.bandLogo || liveCreator.avatar}
                                alt={band.bandName}
                                className="h-10 w-10 rounded-xl object-cover border border-cyan-400/40"
                              />
                              <div>
                                <h4 className="font-bold text-sm text-white">{band.bandName}</h4>
                                <p className="text-[11px] text-cyan-400">
                                  {post.circleName || 'Band Official Wall'} · {post.createdAt}
                                </p>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
                              Music Band
                            </span>
                          </div>

                          <p className="text-sm text-slate-200 leading-relaxed">{post.text}</p>

                          {post.mediaUrl && (
                            <div className="rounded-xl overflow-hidden border border-white/10 max-h-96">
                              <img src={post.mediaUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                          )}

                          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
                            <div className="flex items-center gap-4">
                              <button
                                type="button"
                                onClick={() => toggleLikePost(post.id)}
                                className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                                  isLiked ? 'text-rose-400 font-bold' : 'hover:text-white'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                                <span>{post.likesCount + (isLiked ? 1 : 0)}</span>
                              </button>

                              <span className="inline-flex items-center gap-1.5">
                                <MessageSquare className="h-4 w-4" />
                                <span>{post.commentsCount || (post.comments ? post.comments.length : 0)}</span>
                              </span>

                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(window.location.href);
                                  showToast('Post link copied to clipboard!');
                                }}
                                className="hover:text-white inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Share2 className="h-4 w-4" />
                                <span>Share</span>
                              </button>
                            </div>

                            <span className="text-[11px] font-mono text-slate-500">Public Wall</span>
                          </div>

                          {/* Quick Comment Input */}
                          <div className="pt-2 flex items-center gap-2">
                            <input
                              type="text"
                              value={postCommentInputs[post.id] || ''}
                              onChange={(e) =>
                                setPostCommentInputs({ ...postCommentInputs, [post.id]: e.target.value })
                              }
                              placeholder="Write a comment..."
                              className="flex-1 rounded-xl bg-slate-950 border border-white/15 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const text = postCommentInputs[post.id];
                                  if (text && text.trim()) {
                                    addComment(post.id, text.trim());
                                    setPostCommentInputs({ ...postCommentInputs, [post.id]: '' });
                                    showToast('Comment posted!');
                                  }
                                }
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const text = postCommentInputs[post.id];
                                if (text && text.trim()) {
                                  addComment(post.id, text.trim());
                                  setPostCommentInputs({ ...postCommentInputs, [post.id]: '' });
                                  showToast('Comment posted!');
                                }
                              }}
                              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                            >
                              Send
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* ========================================================================= */}
            {/* 6TH SECTION: CONTACT DETAILS                                              */}
            {/* ========================================================================= */}
            {activeSection === 'contact' && (
              <section className="space-y-6 animate-fadeIn">
                <div className="rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl p-6 sm:p-8 space-y-8 shadow-2xl">
                  {/* Header */}
                  <div className="pb-6 border-b border-white/10 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-400/30">
                        <Mail className="h-4 w-4" />
                      </span>
                      <h2
                        className="band-section-page-headline font-fredericka fredericka-the-great-regular text-2xl sm:text-3xl font-normal text-cyan-400 tracking-wide drop-shadow-sm"
                        style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                      >
                        Contact Details & Booking Desk
                      </h2>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-300 font-medium">
                      Reach {band.bandName} for festival headlining, private concerts, collaborations, and media press
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* Left Col: Direct Performance & Booking Inquiry Form */}
                    <div className="lg:col-span-7 p-6 rounded-2xl bg-white/5 border border-white/10 space-y-5">
                      <div className="space-y-1">
                        <h3
                          className="band-section-page-headline font-fredericka fredericka-the-great-regular text-xl sm:text-2xl font-normal text-cyan-400 tracking-wide drop-shadow-sm flex items-center gap-2"
                          style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                        >
                          <Calendar className="h-4 w-4 text-cyan-400" />
                          <span>Direct Concert / Performance Inquiry</span>
                        </h3>
                        <p className="text-xs text-slate-200 font-medium">
                          Submit an inquiry directly to the band&apos;s management desk.
                        </p>
                      </div>

                      <form onSubmit={handleContactFormSubmit} className="space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                              Your Name / Promoter *
                            </label>
                            <input
                              type="text"
                              required
                              value={contactForm.senderName}
                              onChange={(e) => setContactForm({ ...contactForm, senderName: e.target.value })}
                              placeholder="e.g. Vikram Chandra"
                              className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                              Contact Email *
                            </label>
                            <input
                              type="email"
                              required
                              value={contactForm.senderEmail}
                              onChange={(e) => setContactForm({ ...contactForm, senderEmail: e.target.value })}
                              placeholder="organizer@festival.com"
                              className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-medium"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                              Phone / WhatsApp (Optional)
                            </label>
                            <input
                              type="tel"
                              value={contactForm.senderPhone}
                              onChange={(e) => setContactForm({ ...contactForm, senderPhone: e.target.value })}
                              placeholder="+91 98765 43210"
                              className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-medium"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                              Event Date & Place
                            </label>
                            <input
                              type="text"
                              value={contactForm.eventDatePlace}
                              onChange={(e) => setContactForm({ ...contactForm, eventDatePlace: e.target.value })}
                              placeholder="e.g. Dec 20, 2026 · Bengaluru"
                              className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-medium"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                            Inquiry Type
                          </label>
                          <select
                            value={contactForm.subject}
                            onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                            className="w-full rounded-xl bg-slate-950 border border-white/20 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-medium"
                          >
                            <option value="Live Performance / Concert Booking">Music Festival / Headline Concert</option>
                            <option value="Corporate / College Event">College Fest / Cultural Showcase</option>
                            <option value="Private Event / Wedding">Private Event / Exclusive Performance</option>
                            <option value="Media & Press / Interview">Media & Press / Interview</option>
                            <option value="Artistic Collaboration">Collaboration with Platform Artist</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-200 uppercase mb-1">
                            Message & Technical Details *
                          </label>
                          <textarea
                            rows={4}
                            required
                            value={contactForm.message}
                            onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                            placeholder="Tell us about the venue, audience size, and performance duration..."
                            className="w-full rounded-xl bg-slate-950 border border-white/20 p-3 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 font-medium"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20 active:scale-95 cursor-pointer"
                        >
                          Send Booking Inquiry to Band
                        </button>
                      </form>
                    </div>

                    {/* Right Col: Official Coordinates & Direct Actions */}
                    <div className="lg:col-span-5 space-y-4">
                      {/* Email Card */}
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                          Official Band Email
                        </span>
                        <div className="flex items-center justify-between">
                          <p className="font-mono text-sm text-cyan-200 font-bold truncate">{band.bandEmail}</p>
                          <button
                            type="button"
                            onClick={handleCopyBandEmail}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 hover:text-white cursor-pointer"
                            title="Copy Band Email"
                          >
                            {copiedEmail ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-cyan-400" />}
                          </button>
                        </div>
                        <p className="text-[11px] text-slate-200 font-medium">
                          Authorized Registrant: <span className="text-white font-bold">{band.registrantName}</span> ({band.registrantEmail})
                        </p>
                      </div>

                      {/* Phone & WhatsApp Card */}
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                          Direct Communication
                        </span>
                        <div className="flex items-center gap-2">
                          <a
                            href={`https://wa.me/919845012345?text=${encodeURIComponent(
                              `Hello ${band.bandName}, I am reaching out through your Artistocean Band Profile regarding a concert booking.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition-all cursor-pointer"
                          >
                            <PhoneCall className="h-3.5 w-3.5" />
                            <span>WhatsApp Chat</span>
                          </a>

                          <a
                            href="tel:+919845012345"
                            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 text-xs font-bold transition-all cursor-pointer"
                          >
                            <Phone className="h-3.5 w-3.5" />
                            <span>Direct Call</span>
                          </a>
                        </div>
                      </div>

                      {/* Studio Address Card */}
                      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">
                          Rehearsal Base & Studio Address
                        </span>
                        <p className="text-xs text-white leading-relaxed flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
                          <span>
                            {band.bandName} Sonic Studios, {liveCreator.locality || 'Indiranagar'}, {liveCreator.district || 'Bengaluru Urban'}, {liveCreator.state || 'Karnataka'} 560038, India
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Official Headquarters registered under the Karnataka Cultural Circles Network.
                        </p>
                      </div>

                      {/* Official Website */}
                      {band.bandWebsite && (
                        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Digital Electronic Press Kit
                          </span>
                          <p className="text-xs text-cyan-400">
                            <a
                              href={band.bandWebsite.startsWith('http') ? band.bandWebsite : `https://${band.bandWebsite}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 underline underline-offset-4 font-semibold"
                            >
                              <span>{band.bandWebsite}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      {/* ================= MODAL: AI BAND DESCRIPTION GENERATOR ================= */}
      {showAiBioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl border border-cyan-400/40 bg-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                    AI Band Press Biography (Gemini 3.8 Flash)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Generated from band identity, genre, instruments, and regional roots
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAiBioModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                <span>Target Met: {countWords(aiGeneratedBio)} words</span>
              </span>
              <button
                type="button"
                onClick={handleGenerateAiBio}
                disabled={isGeneratingBio}
                className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingBio ? 'animate-spin' : ''}`} />
                <span>Regenerate Fresh Story</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 max-h-72 overflow-y-auto scrollbar-thin text-xs sm:text-sm text-slate-200 leading-relaxed space-y-3">
              {aiGeneratedBio.split('\n\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAiBioModal(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleApplyAiBio}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-cyan-500/20 active:scale-95 cursor-pointer"
              >
                Apply to Band Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDIT BASIC INFORMATION ================= */}
      {isEditingBand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  <Edit3 className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-white">
                  Edit Band Onboarding Basic Information
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingBand(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBandEdits} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Band / Ensemble Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editBandForm.bandName}
                    onChange={(e) => setEditBandForm({ ...editBandForm, bandName: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Band Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editBandForm.bandEmail}
                    onChange={(e) => setEditBandForm({ ...editBandForm, bandEmail: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Band Website (Required) *
                  </label>
                  <input
                    type="url"
                    required
                    value={editBandForm.bandWebsite}
                    onChange={(e) => setEditBandForm({ ...editBandForm, bandWebsite: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Band Type
                  </label>
                  <select
                    value={editBandForm.bandType}
                    onChange={(e) =>
                      setEditBandForm({
                        ...editBandForm,
                        bandType: e.target.value as any,
                      })
                    }
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  >
                    <option value="Band">Band</option>
                    <option value="Choir">Choir</option>
                    <option value="Orchestra">Orchestra</option>
                    <option value="Instrumental Ensemble">Instrumental Ensemble</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Primary Genre
                  </label>
                  <input
                    type="text"
                    value={editBandForm.primaryGenre}
                    onChange={(e) => setEditBandForm({ ...editBandForm, primaryGenre: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Year Established
                  </label>
                  <input
                    type="text"
                    value={editBandForm.yearEstablished}
                    onChange={(e) => setEditBandForm({ ...editBandForm, yearEstablished: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="availLive"
                  checked={editBandForm.availableForLive}
                  onChange={(e) => setEditBandForm({ ...editBandForm, availableForLive: e.target.checked })}
                  className="rounded border-white/20 bg-slate-950 text-cyan-500"
                />
                <label htmlFor="availLive" className="text-xs font-bold text-slate-200">
                  Available for Live Performances & Concert Bookings
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditingBand(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Save Basic Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: SEARCH, BROWSE & ADD PROFESSIONAL ARTISTS ================= */}
      {showArtistBrowserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-3xl rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-400/30">
                  <Search className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Search & Add Professional Artists
                  </h3>
                  <p className="text-xs text-slate-400">
                    Browse all Professional Artists on Artistocean to link with {band.bandName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArtistBrowserModal(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Search Input & Discipline Filter */}
            <div className="space-y-3 shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={artistSearchQuery}
                  onChange={(e) => setArtistSearchQuery(e.target.value)}
                  placeholder="Search by artist moniker, name, discipline, instrument, or city..."
                  className="w-full rounded-xl bg-slate-950 border border-white/15 pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
                {availableDisciplines.map((disc) => (
                  <button
                    key={disc}
                    type="button"
                    onClick={() => setArtistDisciplineFilter(disc)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      artistDisciplineFilter === disc
                        ? 'bg-rose-500 text-white'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {disc}
                  </button>
                ))}
              </div>
            </div>

            {/* List of Artists */}
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3 pr-1">
              {filteredProfessionalArtists.map((artist) => {
                const isLinked = linkedArtistIds.includes(artist.id);
                return (
                  <div
                    key={artist.id}
                    className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-4 hover:border-white/20 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={artist.avatar}
                        alt={artist.name}
                        className="h-12 w-12 rounded-xl object-cover border border-white/20 shrink-0 aspect-square"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-white truncate">
                          {artist.artistName || artist.name}
                        </p>
                        <p className="text-xs text-rose-300 font-semibold truncate">
                          {artist.primaryCategory} · {artist.artStyle || 'Artist'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {artist.locality || artist.cityVillage}, {artist.state}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleBandArtist(artist)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                        isLinked
                          ? 'bg-rose-500/20 border border-rose-400/40 text-rose-300 hover:bg-rose-500/30'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-sm'
                      }`}
                    >
                      {isLinked ? '✓ Linked (Remove)' : '+ Link to Band'}
                    </button>
                  </div>
                );
              })}

              {filteredProfessionalArtists.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">
                  No professional artists found matching your search.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setShowArtistBrowserModal(false)}
                className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: PUBLISH PERFORMANCE ================= */}
      {showPublishPerformance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto scrollbar-thin">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  <Images className="h-5 w-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-white">
                  Publish Performance Showcase
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPublishPerformance(false)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishPerformanceSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Event Name *
                </label>
                <input
                  type="text"
                  required
                  value={newPerformance.eventName}
                  onChange={(e) => setNewPerformance({ ...newPerformance, eventName: e.target.value })}
                  placeholder="e.g. Bangalore Open Air Headline Set"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Date of Performance *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPerformance.date}
                    onChange={(e) => setNewPerformance({ ...newPerformance, date: e.target.value })}
                    placeholder="e.g. October 24, 2025"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Place Information *
                  </label>
                  <input
                    type="text"
                    required
                    value={newPerformance.place}
                    onChange={(e) => setNewPerformance({ ...newPerformance, place: e.target.value })}
                    placeholder="e.g. Chowdiah Memorial Hall, Bengaluru"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Performance Description
                </label>
                <textarea
                  rows={3}
                  value={newPerformance.description}
                  onChange={(e) => setNewPerformance({ ...newPerformance, description: e.target.value })}
                  placeholder="Describe the concert repertoire, sound arrangement, audience reception..."
                  className="w-full rounded-xl bg-slate-950 border border-white/15 p-3 text-xs text-white"
                />
              </div>

              {/* Photos upload & URL input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  Performance Photos (Multi-Image Gallery)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={newPerformance.imageUrlInput}
                    onChange={(e) => setNewPerformance({ ...newPerformance, imageUrlInput: e.target.value })}
                    placeholder="Paste image URL..."
                    className="flex-1 rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddPerformanceImageByUrl}
                    className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white"
                  >
                    Add URL
                  </button>
                  <button
                    type="button"
                    onClick={() => perfFileInputRef.current?.click()}
                    className="px-3 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 text-xs font-bold"
                  >
                    Upload File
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
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-2">
                    {newPerformance.images.map((imgUrl, i) => (
                      <div key={i} className="relative h-14 w-14 rounded-lg overflow-hidden border border-white/20 shrink-0">
                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setNewPerformance({
                              ...newPerformance,
                              images: newPerformance.images.filter((_, idx) => idx !== i),
                            })
                          }
                          className="absolute top-0 right-0 bg-rose-600 text-white p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPublishPerformance(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Publish Performance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: PUBLISH UPCOMING PERFORMANCE ================= */}
      {showPublishUpcoming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">
                Publish Upcoming Performance
              </h3>
              <button
                type="button"
                onClick={() => setShowPublishUpcoming(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePublishUpcomingSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Concert / Festival Title *
                </label>
                <input
                  type="text"
                  required
                  value={newShow.title}
                  onChange={(e) => setNewShow({ ...newShow, title: e.target.value })}
                  placeholder="e.g. Winter Indie & Fusion Stage"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Date *</label>
                  <input
                    type="text"
                    required
                    value={newShow.date}
                    onChange={(e) => setNewShow({ ...newShow, date: e.target.value })}
                    placeholder="e.g. Dec 18, 2026"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Time</label>
                  <input
                    type="text"
                    value={newShow.time}
                    onChange={(e) => setNewShow({ ...newShow, time: e.target.value })}
                    placeholder="7:30 PM IST"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Venue *</label>
                  <input
                    type="text"
                    required
                    value={newShow.venue}
                    onChange={(e) => setNewShow({ ...newShow, venue: e.target.value })}
                    placeholder="e.g. Jayamahal Palace Grounds"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">City, State</label>
                  <input
                    type="text"
                    value={newShow.city}
                    onChange={(e) => setNewShow({ ...newShow, city: e.target.value })}
                    placeholder="Bengaluru, Karnataka"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Status</label>
                <select
                  value={newShow.status}
                  onChange={(e) => setNewShow({ ...newShow, status: e.target.value as any })}
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Open Booking">Open Booking</option>
                  <option value="Sold Out">Sold Out</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowPublishUpcoming(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                >
                  Announce Show
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD RELEASE ================= */}
      {showAddRelease && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">Add Release</h3>
              <button
                type="button"
                onClick={() => setShowAddRelease(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddRelease} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Track / Album Title *
                </label>
                <input
                  type="text"
                  required
                  value={newRelease.title}
                  onChange={(e) => setNewRelease({ ...newRelease, title: e.target.value })}
                  placeholder="e.g. Sonic Awakening (Live Session)"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Type</label>
                  <select
                    value={newRelease.releaseType}
                    onChange={(e) => setNewRelease({ ...newRelease, releaseType: e.target.value as any })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  >
                    <option value="Single">Single</option>
                    <option value="EP">EP</option>
                    <option value="Album">Album</option>
                    <option value="Live Session">Live Session</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Year</label>
                  <input
                    type="text"
                    value={newRelease.year}
                    onChange={(e) => setNewRelease({ ...newRelease, year: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Duration</label>
                <input
                  type="text"
                  value={newRelease.duration}
                  onChange={(e) => setNewRelease({ ...newRelease, duration: e.target.value })}
                  placeholder="04:20"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddRelease(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-500 text-white font-bold text-xs"
                >
                  Publish Release
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD MEMBER ================= */}
      {showAddMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/20 bg-slate-900 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">Add Lineup Member</h3>
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Member Name *</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g. Sreya Narayanan"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Stage Role *</label>
                <input
                  type="text"
                  required
                  value={newMember.role}
                  onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
                  placeholder="e.g. Lead Violinist & Solos"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Instrument</label>
                <input
                  type="text"
                  value={newMember.instrument}
                  onChange={(e) => setNewMember({ ...newMember, instrument: e.target.value })}
                  placeholder="e.g. Acoustic 5-String Violin"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddMember(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CUSTOMIZE HERO BANNER ================= */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display text-lg font-bold text-white">
                Customize Large Hero Banner Image
              </h3>
              <button
                type="button"
                onClick={() => setShowBannerModal(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              Choose from curated live performance presets or upload your band&apos;s stage photograph.
            </p>

            <div className="grid grid-cols-2 gap-3">
              {DEFAULT_BANNER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectBannerPreset(preset.url)}
                  className="group relative rounded-xl overflow-hidden border border-white/15 h-28 text-left cursor-pointer hover:border-cyan-400 transition-all"
                >
                  <img src={preset.url} alt={preset.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 bg-slate-950/60 p-2 flex items-end">
                    <span className="text-[11px] font-bold text-white leading-tight">
                      {preset.name}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => bannerFileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 text-xs font-bold uppercase cursor-pointer"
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
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: DIRECT BOOKING INQUIRY ================= */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-lg rounded-3xl border border-white/20 bg-slate-900 p-6 sm:p-8 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Book {band.bandName}
                </h3>
                <p className="text-xs text-slate-400">Direct Live Concert Booking Inquiry</p>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="p-1.5 rounded-lg bg-white/10 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleBookingSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Organizer / Promoter Name *
                </label>
                <input
                  type="text"
                  required
                  value={bookingInquiry.organizerName}
                  onChange={(e) => setBookingInquiry({ ...bookingInquiry, organizerName: e.target.value })}
                  placeholder="e.g. Sunburn Festivals Ltd."
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Official Email *
                </label>
                <input
                  type="email"
                  required
                  value={bookingInquiry.organizerEmail}
                  onChange={(e) => setBookingInquiry({ ...bookingInquiry, organizerEmail: e.target.value })}
                  placeholder="bookings@organizer.com"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Event Date</label>
                  <input
                    type="text"
                    value={bookingInquiry.eventDate}
                    onChange={(e) => setBookingInquiry({ ...bookingInquiry, eventDate: e.target.value })}
                    placeholder="Dec 24, 2026"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">City / Venue</label>
                  <input
                    type="text"
                    value={bookingInquiry.venueCity}
                    onChange={(e) => setBookingInquiry({ ...bookingInquiry, venueCity: e.target.value })}
                    placeholder="Bengaluru"
                    className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Event Type</label>
                <select
                  value={bookingInquiry.eventType}
                  onChange={(e) => setBookingInquiry({ ...bookingInquiry, eventType: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-xs text-white"
                >
                  <option value="Music Festival / Concert">Music Festival / Main Stage</option>
                  <option value="Cultural Auditorium">Cultural Amphitheatre / Auditorium</option>
                  <option value="College Cultural Fest">College Cultural Fest</option>
                  <option value="Private Showcase">Private Showcase</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Notes / Repertoire</label>
                <textarea
                  rows={3}
                  value={bookingInquiry.notes}
                  onChange={(e) => setBookingInquiry({ ...bookingInquiry, notes: e.target.value })}
                  placeholder="Expected audience, acoustic setup, specific songs..."
                  className="w-full rounded-xl bg-slate-950 border border-white/15 p-2.5 text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs uppercase cursor-pointer"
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
