import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation, Post, ArtEvent, Circle, CreativeCategory } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { MembershipSeal } from './seals/MembershipSeal';
import {
  Compass,
  Heart,
  MessageSquare,
  Share2,
  Calendar,
  MapPin,
  Clock,
  Sparkles,
  Users,
  CheckCircle2,
  BookmarkCheck,
  Plus,
  Play,
  Pause,
  ExternalLink,
  Ticket,
  FolderPlus,
  Trash2,
  Eye,
  ArrowRight,
  ArrowLeft,
  Activity,
  Award,
  Music,
  Palette,
  Search,
  MessageCircle,
  Check,
  X,
  Volume2,
  Send,
  Filter,
  Globe2,
  Flame,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  User,
  Mail,
  Crop,
  Building2,
  ShieldCheck,
  LayoutGrid,
  Phone,
  Lock,
  Crown,
  Copy,
  Edit3,
  Save,
  RotateCcw,
} from 'lucide-react';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

interface ArtExplorerProfileProps {
  creator: CreatorProfile;
}

export const ArtExplorerProfile: React.FC<ArtExplorerProfileProps> = ({ creator }) => {
  const {
    activeProfile,
    currentUser,
    creators,
    creations,
    posts,
    events,
    attendingEventIds,
    toggleAttendEvent,
    isAttendingEvent,
    savedCreationIds,
    toggleSaveCreation,
    userCollections,
    createCollection,
    deleteCollection,
    isFollowing,
    toggleFollow,
    likedPostIds,
    likedCreationIds,
    toggleLikePost,
    toggleLikeCreation,
    addComment,
    getRegionalCirclesForCreator,
    navigateToCircle,
    navigateToProfile,
    setSelectedCreation,
    setSelectedCircleId,
    openChatWithCreator,
    setActiveModal,
    showToast,
    setCurrentView,
    upgradeToPrime,
    updateCreatorProfile,
  } = useApp();

  const isLoggedOut = !currentUser;

  // Direct Phone & WhatsApp Prime Gate state
  const [explorerPrimeModalOpen, setExplorerPrimeModalOpen] = useState(false);
  const [explorerPrimeTrigger, setExplorerPrimeTrigger] = useState<'whatsapp' | 'phone'>('whatsapp');
  const [explorerCopiedPhone, setExplorerCopiedPhone] = useState(false);

  const explorerMobile = creator.mobileNumber?.replace(/\D/g, '').slice(-10) || (creator.id === 'creator-ashwini' ? '9980154321' : '9845012345');
  const isPrime = creator.tier === 'prime';

  const handleWhatsAppClick = () => {
    if (!isPrime) {
      setExplorerPrimeTrigger('whatsapp');
      setExplorerPrimeModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading to Prime.');
      return;
    }
    const text = encodeURIComponent(`Hi ${creator.name}, I saw your art explorer profile on Artistocean and would love to connect!`);
    window.open(`https://wa.me/91${explorerMobile}?text=${text}`, '_blank');
  };

  const handlePhoneClick = () => {
    if (!isPrime) {
      setExplorerPrimeTrigger('phone');
      setExplorerPrimeModalOpen(true);
      showToast('Prime Feature: Direct phone contact requires upgrading to Prime.');
      return;
    }
    navigator.clipboard?.writeText(`+91 ${explorerMobile}`);
    setExplorerCopiedPhone(true);
    setTimeout(() => setExplorerCopiedPhone(false), 2500);
    showToast(`Phone number copied: +91 ${explorerMobile.slice(0, 5)} ${explorerMobile.slice(5)}`);
  };

  const handleUpgradeFromExplorerGate = () => {
    upgradeToPrime(creator.id);
    setExplorerPrimeModalOpen(false);
    showToast(`🎉 Congratulations! ${creator.name} upgraded to Prime! Direct WhatsApp & Phone contacts are now unlocked.`);
  };

  const handleUpgradeFromGate = handleUpgradeFromExplorerGate;

  const handleOpenFullPrimeModal = () => {
    setExplorerPrimeModalOpen(false);
    setActiveModal('prime');
  };

  // Onboarding credentials display mode: 'table' | 'text' (simple table or simple alt text method)
  const [credentialsViewMode, setCredentialsViewMode] = useState<'table' | 'text'>('table');

  // Additional Art Discipline & Regional Circles management
  const [addDisciplineModalOpen, setAddDisciplineModalOpen] = useState(false);
  const [activeDisciplineFilter, setActiveDisciplineFilter] = useState<string>('all');

  const ALL_CULTURAL_DISCIPLINES: CreativeCategory[] = [
    'Visual Art',
    'Music',
    'Dance',
    'Writing',
    'Theatre',
    'Film',
    'Photography',
    'Craft',
    'Design',
    'Digital/IT',
    'Content Creator',
    'Makup Artist',
    'Cheff',
  ];

  const currentDisciplines = (creator.categories && creator.categories.length > 0
    ? creator.categories
    : [creator.primaryCategory || 'Visual Art']) as CreativeCategory[];

  const handleAddDiscipline = (discipline: CreativeCategory) => {
    if (currentDisciplines.includes(discipline)) {
      showToast(`${discipline} is already added to your profile!`);
      return;
    }
    const updated = [...currentDisciplines, discipline];
    updateCreatorProfile(creator.id, {
      categories: updated,
    });
    setAddDisciplineModalOpen(false);
    showToast(`✨ Added ${discipline}! 3 new regional circles assigned.`);
  };

  const handleRemoveDiscipline = (discipline: CreativeCategory) => {
    if (currentDisciplines.length <= 1) {
      showToast('You must maintain at least one primary art discipline.');
      return;
    }
    const updated = currentDisciplines.filter((c) => c !== discipline);
    updateCreatorProfile(creator.id, {
      categories: updated,
    });
    if (activeDisciplineFilter === discipline) {
      setActiveDisciplineFilter('all');
    }
    showToast(`Removed ${discipline}.`);
  };

  // Regional circles for this explorer (can have multiple disciplines e.g. 3, 6, or 9 circles)
  const explorerCircles = getRegionalCirclesForCreator(creator);
  const filteredCircles = activeDisciplineFilter === 'all'
    ? explorerCircles
    : explorerCircles.filter((c) => c.category === activeDisciplineFilter);

  // Top card: show only 3 circles by default with a "Read More" button to see all cards
  const [showAllCircles, setShowAllCircles] = useState<boolean>(false);
  const hasMoreCircles = filteredCircles.length > 3;
  const displayedCircles = showAllCircles ? filteredCircles : filteredCircles.slice(0, 3);

  // AO Wall Circle filter: 'all' | circle-1 (India) | circle-2 (Karnataka) | circle-3 (District)
  const [selectedCircleFilter, setSelectedCircleFilter] = useState<string>('all');

  // AO Wall Content type filter: 'all' | 'posts' | 'creations'
  const [feedContentType, setFeedContentType] = useState<'all' | 'posts' | 'creations'>('all');

  // Active main area view: 'curatorial' (Profile Information Ledger) | 'wall' (AO Wall feed)
  const [activeMainView, setActiveMainView] = useState<'curatorial' | 'wall'>('curatorial');
  const [curatorialTab, setCuratorialTab] = useState<'favorites' | 'following' | 'events' | 'collections'>('favorites');

  // Selected event to display in the main Event Showcase Card below profile
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || 'event-1');
  const [showEventShowcase, setShowEventShowcase] = useState<boolean>(true);

  // Audio preview state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Comments input state
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // New Collection modal state
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  const isOwnProfile = activeProfile?.id === creator.id || currentUser?.profileId === creator.id || currentUser?.id === creator.userId;
  const canEditCard1 = !isLoggedOut && (isOwnProfile || Boolean(currentUser?.isAdmin) || Boolean(currentUser));

  const [isEditingCard1, setIsEditingCard1] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: creator.name || '',
    artistName: creator.artistName || creator.name || '',
    bio: creator.bio || '',
    gender: creator.gender || 'Female',
    email: creator.email || '',
    mobileNumber: creator.mobileNumber || '',
    userType: creator.userType || 'Art Explorer',
    profileType: creator.profileType || 'Individual',
    locality: creator.locality || '',
    district: creator.district || '',
    state: creator.state || '',
    country: creator.country || 'India',
  });

  const handleStartEditCard1 = () => {
    setEditFormData({
      name: creator.name || '',
      artistName: creator.artistName || creator.name || '',
      bio: creator.bio || '',
      gender: creator.gender || 'Female',
      email: creator.email || '',
      mobileNumber: creator.mobileNumber || '',
      userType: creator.userType || 'Art Explorer',
      profileType: creator.profileType || 'Individual',
      locality: creator.locality || '',
      district: creator.district || '',
      state: creator.state || '',
      country: creator.country || 'India',
    });
    setIsEditingCard1(true);
  };

  const handleSaveCard1Edits = (e: React.FormEvent) => {
    e.preventDefault();
    updateCreatorProfile(creator.id, editFormData);
    setIsEditingCard1(false);
  };

  const scrollToWorkspace = () => {
    const el = document.getElementById('main-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Active selected event object
  const activeEvent: ArtEvent | undefined = events.find((e) => e.id === selectedEventId) || events[0];

  // Followed creators categorization
  const followedCreators = creators.filter((c) => isFollowing(c.id));
  const followedBands = followedCreators.filter(
    (c) => c.profileType === 'Music Band / Ensemble' || c.profileType === 'Band / Group'
  );
  const followedTroupes = followedCreators.filter(
    (c) => c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group'
  );

  // Filter creators strictly by the 3 Regional Circles (Country, State, District)
  const countryCircle = explorerCircles.find((c) => c.hierarchyLevel === 'country') || explorerCircles[0];
  const stateCircle = explorerCircles.find((c) => c.hierarchyLevel === 'state') || explorerCircles[1];
  const districtCircle = explorerCircles.find((c) => c.hierarchyLevel === 'district') || explorerCircles[2];

  const countryCircleCreators = creators.filter((c) => {
    return !c.country || c.country.toLowerCase() === (creator.country || 'india').toLowerCase();
  });

  const stateCircleCreators = creators.filter((c) => {
    const targetState = (creator.state || creator.region || 'karnataka').toLowerCase();
    const cState = (c.state || c.region || '').toLowerCase();
    return cState.includes(targetState) || targetState.includes(cState);
  });

  const districtCircleCreators = creators.filter((c) => {
    const targetDistrict = (creator.district || creator.locality || creator.cityVillage || 'bengaluru').toLowerCase();
    const cLoc = `${c.district || ''} ${c.locality || ''} ${c.cityVillage || ''}`.toLowerCase();
    return cLoc.includes(targetDistrict) || targetDistrict.includes((c.district || c.locality || 'bengaluru').toLowerCase());
  });

  // Strict set of creators belonging to these 3 Regional Circles
  const all3RegionalCreators = Array.from(
    new Map(
      [...countryCircleCreators, ...stateCircleCreators, ...districtCircleCreators].map((c) => [c.id, c])
    ).values()
  );

  const getCreatorsForCircle = (filterId: string): CreatorProfile[] => {
    if (districtCircle && filterId === districtCircle.id) return districtCircleCreators;
    if (stateCircle && filterId === stateCircle.id) return stateCircleCreators;
    if (countryCircle && filterId === countryCircle.id) return countryCircleCreators;
    return all3RegionalCreators;
  };

  const currentCircleCreators = getCreatorsForCircle(selectedCircleFilter);
  const currentCircleCreatorIds = new Set(currentCircleCreators.map((c) => c.id));

  // Filter posts STRICTLY from the 3 Regional Circles
  const circlePosts = posts.filter((p) => currentCircleCreatorIds.has(p.creatorId));

  // Filter creations STRICTLY from the 3 Regional Circles
  const circleCreations = creations.filter((cr) => currentCircleCreatorIds.has(cr.creatorId));

  const handleAudioToggle = (creationId: string) => {
    if (playingAudioId === creationId) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(creationId);
      showToast('Playing preview audio track');
    }
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  const handleCreateCollectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    createCollection({
      name: newColName.trim(),
      description: newColDesc.trim() || 'Curated art exploration collection',
      creationIds: savedCreationIds.slice(0, 2),
    });
    setNewColName('');
    setNewColDesc('');
    setIsNewCollectionOpen(false);
  };

  const copyProfileLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Explorer Profile link copied to clipboard!');
  };

  const scrollToWall = () => {
    const el = document.getElementById('circles-wall');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Onboarding Page 1 verified details:
  const registeredEmail =
    creator.email ||
    (currentUser?.profileId === creator.id ? currentUser?.email : null) ||
    'ashwini@artistocean.com';
  const registeredGender = creator.gender || 'Female';
  const registeredUserType = creator.userType || 'Art Explorer';
  const registeredProfileType = creator.profileType || 'Individual';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-28 transition-colors">
      {/* ========================================================================= */}
      {/* 1. HERO & UPPER PROFILE CARD (Compact 3-Section Layout)                   */}
      {/* ========================================================================= */}
      <header className="relative overflow-hidden pt-5 pb-6 md:pt-7 md:pb-8 border-b border-slate-200/90 bg-white">
        {/* Ocean Reflection Background Image Container with Live Animated Waves */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=2000&q=80"
            alt="Ocean reflection surface"
            className="h-full w-full object-cover object-center scale-105 opacity-20 mix-blend-multiply transition-opacity duration-300"
          />

          {/* Real Fluid Animated Waves Canvas */}
          <OceanWavesCanvas />

          {/* Depth Scrims for text contrast and seamless fade into background */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'linear-gradient(to bottom, rgba(255, 255, 255, 0.35) 0%, rgba(255, 255, 255, 0.8) 60%, #ffffff 100%)',
            }}
          />
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.14), transparent, rgba(255, 255, 255, 0.95))',
            }}
          />
        </div>

        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] rounded-full blur-[130px] pointer-events-none z-0 bg-sky-400/20" />

        {/* Top Cards: Split into 2 Separate Standalone Cards */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* ================================================================= */}
            {/* CARD 1: PROFILE DETAILS (Onboarding Page 1 Creative Identity)    */}
            {/* ================================================================= */}
            <div className="order-1 lg:col-span-7 rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xl shadow-slate-200/60 p-6 sm:p-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                {/* 1. Header Identity & Portrait Row */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
                  {/* Onboarding Page 1: 1:1 Cropped Profile Portrait with Badges */}
                  <div className="relative shrink-0 mx-auto sm:mx-0">
                    <div className="relative">
                      <img
                        src={creator.avatar}
                        alt={creator.name}
                        className="h-32 w-32 sm:h-36 sm:w-36 md:h-40 md:w-40 aspect-square rounded-3xl object-cover ring-4 ring-white shadow-xl shadow-slate-300/50 border border-slate-200/80"
                      />
                      {/* Visual Membership Seal Badge */}
                      <div
                        className="absolute -bottom-2.5 -right-2.5 cursor-pointer transition-transform hover:scale-110 active:scale-95 drop-shadow-lg"
                        onClick={() => setActiveModal('prime')}
                        title={
                          isPrime
                            ? 'Verified Prime Seal Active · Click to view benefits'
                            : 'Basic Seal (Initial registered plan) · Click to Upgrade to Prime'
                        }
                      >
                        <MembershipSeal tier={creator.tier} size="sm" interactive={false} />
                      </div>
                      {/* 1:1 Verified Photo Tag */}
                      <div
                        className="absolute -top-2 -left-2 flex items-center gap-1 bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md ring-2 ring-white"
                        title="Onboarding Page 1: 1:1 Square Crop Verified"
                      >
                        <Crop className="h-3 w-3" />
                        <span>1:1 Square Crop</span>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1 text-center sm:text-left space-y-1.5">
                    {/* Editorial Kicker & Card 1 Action */}
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs font-semibold text-cyan-800 tracking-wide">
                      <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
                      <span className="font-mono uppercase tracking-wider text-[11px] font-bold">Card 1 · Creative Identity & Credentials</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.2 rounded-md border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        <span>Authenticated Member</span>
                      </span>

                      {canEditCard1 && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingCard1) {
                              setIsEditingCard1(false);
                            } else {
                              handleStartEditCard1();
                            }
                          }}
                          className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 hover:text-cyan-800 bg-cyan-50 hover:bg-cyan-100 px-2.5 py-1 rounded-xl border border-cyan-200 shadow-2xs transition-all ml-auto cursor-pointer active:scale-95"
                          title="Edit Profile Information on Card 1"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>{isEditingCard1 ? 'Close Editor' : 'Edit Profile (Card 1)'}</span>
                        </button>
                      )}
                    </div>

                    {/* Moniker & Full Name with Very Prominent Readable Seal & Tier Badge */}
                    <div className="pt-1">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
                        <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
                          <span className="bg-gradient-to-r from-slate-900 via-slate-800 to-cyan-950 bg-clip-text text-transparent">
                            {creator.artistName || creator.name}
                          </span>
                        </h1>

                        {/* Official Prime / Basic Seal Medallion: Prominent, Bigger, and Readable (84px size="md") */}
                        <div
                          className="inline-flex items-center cursor-pointer transition-transform hover:scale-105 active:scale-95 drop-shadow-md"
                          onClick={() => setActiveModal('prime')}
                          title={
                            isPrime
                              ? 'Artistocean Prime Seal · Verified Prime Plan (Click to view privileges)'
                              : 'Artistocean Basic Seal · Initial Registered Plan (Click to Upgrade to Prime)'
                          }
                        >
                          <MembershipSeal tier={creator.tier} size="md" interactive={false} />
                        </div>

                        {/* Prominent High-Contrast Tier Pill Badge */}
                        <button
                          type="button"
                          onClick={() => setActiveModal('prime')}
                          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-black uppercase tracking-wider transition-all shadow-xs cursor-pointer hover:scale-105 active:scale-95 ${
                            isPrime
                              ? 'border-amber-400 bg-amber-100/90 hover:bg-amber-200/90 text-amber-950 shadow-amber-200'
                              : 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 shadow-emerald-100'
                          }`}
                          title="Click to view plan details or upgrade"
                        >
                          <span className={`h-2.5 w-2.5 rounded-full ${isPrime ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
                          <span>{isPrime ? '🔵 PRIME SEAL · ACTIVE' : '🟢 BASIC SEAL · UPGRADE'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1 text-xs text-slate-500 font-medium mt-1">
                        <span className="font-semibold text-slate-700">Full Name: {creator.name}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-cyan-800 font-bold">{registeredUserType}</span>
                        <span aria-hidden="true" className="text-slate-300">·</span>
                        <span className="text-slate-600">{registeredProfileType} Entity</span>
                      </div>
                    </div>

                    {/* Location & Membership Metadata */}
                    <div className="pt-0.5 flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                        <span>
                          {[creator.locality, creator.district, creator.state, creator.country]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="flex items-center gap-1.5 text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>Patron since {creator.joinedAt || '2024'}</span>
                      </span>
                    </div>

                    {/* Bio */}
                    <p className="pt-0.5 text-xs text-slate-600 line-clamp-2 leading-relaxed italic border-l-2 border-cyan-400 pl-2.5 my-1 text-left sm:text-left">
                      "{creator.bio ||
                        'Art enthusiast, gallery patron & heritage collector exploring contemporary Indian visual arts, acoustic folk rhythms, and local stagecraft.'}"
                    </p>
                  </div>
                </div>

                {/* 2. Card 1 Editing Mode OR Onboarding Page 1 Credentials Matrix */}
                {isEditingCard1 ? (
                  <form onSubmit={handleSaveCard1Edits} className="p-4 rounded-2xl border border-cyan-300 bg-cyan-50/40 space-y-3.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between pb-2 border-b border-cyan-200">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-900">
                        <Edit3 className="h-4 w-4 text-cyan-600" />
                        <span>Edit Card 1 Profile Details</span>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-700 bg-cyan-100 px-2 py-0.5 rounded-full">
                        Logged-In Member
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Display / Moniker Name</label>
                        <input
                          type="text"
                          value={editFormData.artistName}
                          onChange={(e) => setEditFormData({ ...editFormData, artistName: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Legal Full Name</label>
                        <input
                          type="text"
                          value={editFormData.name}
                          onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Gender</label>
                        <select
                          value={editFormData.gender}
                          onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        >
                          <option value="Female">Female</option>
                          <option value="Male">Male</option>
                          <option value="Non-Binary">Non-Binary</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Email ID</label>
                        <input
                          type="email"
                          value={editFormData.email}
                          onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Mobile / WhatsApp (+91)</label>
                        <input
                          type="tel"
                          maxLength={10}
                          value={editFormData.mobileNumber}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              mobileNumber: e.target.value.replace(/\D/g, ''),
                            })
                          }
                          placeholder="9980154321"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">User Role</label>
                        <select
                          value={editFormData.userType}
                          onChange={(e) => setEditFormData({ ...editFormData, userType: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        >
                          <option value="Art Explorer">Art Explorer</option>
                          <option value="Professional Artist">Professional Artist</option>
                          <option value="Art Student">Art Student</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Profile Entity Type</label>
                        <select
                          value={editFormData.profileType}
                          onChange={(e) => setEditFormData({ ...editFormData, profileType: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        >
                          <option value="Individual">Individual</option>
                          <option value="Music Band / Ensemble">Music Band / Ensemble</option>
                          <option value="Collective / Troupe">Collective / Troupe</option>
                          <option value="Art School">Art School</option>
                          <option value="Organization">Organization</option>
                          <option value="Institution">Institution</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">City / Locality</label>
                        <input
                          type="text"
                          value={editFormData.locality}
                          onChange={(e) => setEditFormData({ ...editFormData, locality: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">District</label>
                        <input
                          type="text"
                          value={editFormData.district}
                          onChange={(e) => setEditFormData({ ...editFormData, district: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">State</label>
                        <input
                          type="text"
                          value={editFormData.state}
                          onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Curatorial Statement & Bio</label>
                      <textarea
                        rows={2}
                        value={editFormData.bio}
                        onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-cyan-200">
                      <button
                        type="button"
                        onClick={() => setIsEditingCard1(false)}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-600/20 transition-all flex items-center gap-1.5"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Changes to Card 1</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* 2. ONBOARDING CREDENTIALS IN CLEAN TABLE OR SIMPLE ALT TEXT METHOD */
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-100 text-cyan-800 shadow-2xs">
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-display font-bold text-slate-900 text-xs sm:text-sm">
                          Onboarding Credentials
                        </span>
                        <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 font-semibold hidden sm:inline-block">
                          ✓ All Fields Authenticated
                        </span>
                      </div>

                      {/* View mode toggle: Simple Table vs Alt Text Summary */}
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setCredentialsViewMode('table')}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                            credentialsViewMode === 'table'
                              ? 'bg-white text-slate-900 shadow-2xs font-bold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Table View
                        </button>
                        <button
                          type="button"
                          onClick={() => setCredentialsViewMode('text')}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                            credentialsViewMode === 'text'
                              ? 'bg-white text-slate-900 shadow-2xs font-bold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Simple Text
                        </button>
                      </div>
                    </div>

                    {/* TABLE VIEW */}
                    {credentialsViewMode === 'table' ? (
                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-100/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                              <th className="py-2 px-3 sm:px-4 font-semibold">Credential Field</th>
                              <th className="py-2 px-3 sm:px-4 font-semibold">Registered Value</th>
                              <th className="py-2 px-3 sm:px-4 font-semibold text-right">Verification</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-[11px] sm:text-xs">
                            <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Full Name / Moniker</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900 font-semibold">
                                {creator.name} {creator.artistName && creator.artistName !== creator.name ? `(Moniker: ${creator.artistName})` : ''}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-emerald-700 font-bold">
                                ✓ Verified
                              </td>
                            </tr>
                            <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <Compass className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>User Persona & Entity</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900">
                                {registeredUserType} · {registeredProfileType}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-cyan-700 font-bold">
                                ✓ Enrolled
                              </td>
                            </tr>
                            <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Registered Email ID</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900 font-mono text-[11px]">
                                {registeredEmail}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-emerald-700 font-bold">
                                ✓ OTP Verified
                              </td>
                            </tr>
                            <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Mobile (+91)</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900 font-mono text-[11px]">
                                +91 {explorerMobile.slice(0, 5)} {isPrime ? explorerMobile.slice(5) : '•••••'}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-emerald-700 font-bold">
                                ✓ OTP Verified
                              </td>
                            </tr>
                            <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Regional Jurisdiction</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900">
                                {[creator.locality, creator.district, creator.state, 'India'].filter(Boolean).join(', ')}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-indigo-700 font-bold">
                                ✓ Geo-Mapped
                              </td>
                            </tr>
                            <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <Palette className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Art Disciplines</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900">
                                {currentDisciplines.join(', ')}
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-violet-700 font-bold">
                                ✓ {currentDisciplines.length} Active
                              </td>
                            </tr>
                            <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                              <td className="py-2 px-3 sm:px-4 font-bold text-slate-700 flex items-center gap-1.5">
                                <Crop className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                                <span>Portrait Photo Ratio</span>
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-slate-900">
                                1:1 Square Ratio Crop
                              </td>
                              <td className="py-2 px-3 sm:px-4 text-right font-mono text-[10px] text-emerald-700 font-bold">
                                ✓ Approved
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      /* SIMPLE TEXT / ALT VIEW METHOD */
                      <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 font-mono text-xs text-slate-700 space-y-1.5 shadow-2xs">
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">Legal Name / Moniker:</span>
                          <span className="text-slate-900 font-semibold">{creator.name} ({creator.artistName || creator.name})</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">User Role & Entity:</span>
                          <span className="text-slate-900">{registeredUserType} · {registeredProfileType}</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">Email ID (OTP Verified):</span>
                          <span className="text-slate-900">{registeredEmail}</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">Mobile / WhatsApp:</span>
                          <span className="text-slate-900">+91 {explorerMobile.slice(0, 5)} {isPrime ? explorerMobile.slice(5) : '•••••'}</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">Regional Location:</span>
                          <span className="text-slate-900">{[creator.locality, creator.district, creator.state, 'India'].filter(Boolean).join(', ')}</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                          <span className="font-bold text-slate-500">Art Disciplines:</span>
                          <span className="text-slate-900">{currentDisciplines.join(', ')}</span>
                        </div>
                        <div className="flex flex-wrap justify-between py-1">
                          <span className="font-bold text-slate-500">Portrait Ratio:</span>
                          <span className="text-slate-900">1:1 Square Crop (Verified)</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 3. CONSOLIDATED ACTION BUTTONS BAR */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  {/* WhatsApp Message Trigger */}
                  <button
                    type="button"
                    onClick={handleWhatsAppClick}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shadow-2xs active:scale-[0.98] cursor-pointer ${
                      isPrime
                        ? 'border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                        : 'border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100 text-emerald-800'
                    }`}
                    title={isPrime ? 'Message via WhatsApp' : 'Message on WhatsApp (Prime Feature)'}
                  >
                    <WhatsAppIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>WhatsApp</span>
                    {!isPrime && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                        <Lock className="h-2.5 w-2.5" />
                        Prime
                      </span>
                    )}
                  </button>

                  {/* Phone Number Trigger */}
                  <button
                    type="button"
                    onClick={handlePhoneClick}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                      isPrime
                        ? 'border-cyan-300 bg-cyan-50/60 hover:bg-cyan-100 text-cyan-900'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                    title={isPrime ? 'Click to copy phone number' : 'Phone Number (Prime Feature)'}
                  >
                    <Phone className={`h-3.5 w-3.5 ${isPrime ? 'text-cyan-600' : 'text-slate-400'}`} />
                    <span className="font-mono text-xs font-bold">
                      {isPrime
                        ? `+91 ${explorerMobile.slice(0, 5)} ${explorerMobile.slice(5)}`
                        : `+91 ${explorerMobile.slice(0, 5)} •••••`}
                    </span>
                    {isPrime ? (
                      explorerCopiedPhone ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3 text-slate-400 opacity-70" />
                      )
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                        <Lock className="h-2.5 w-2.5" />
                        Prime
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => setCurrentView('discover')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-3.5 py-2 text-xs font-bold text-neutral-950 transition-all hover:shadow-md hover:shadow-cyan-500/20 active:scale-[0.98] cursor-pointer"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>Directory</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveMainView('curatorial');
                      scrollToWorkspace();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
                    title="Open Curatorial Ledger"
                  >
                    <Activity className="h-3.5 w-3.5 text-cyan-700" />
                    <span>Ledger</span>
                  </button>

                  <button
                    onClick={copyProfileLink}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
                    title="Share Explorer Card"
                  >
                    <Share2 className="h-3.5 w-3.5 text-slate-500" />
                    <span>Share</span>
                  </button>

                  {!isOwnProfile && (
                    <button
                      onClick={() => {
                        if (isLoggedOut) {
                          setActiveModal('login');
                        } else {
                          openChatWithCreator(creator.id);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50/80 hover:bg-cyan-100 px-3 py-2 text-xs font-semibold text-cyan-900 shadow-2xs transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-cyan-700" />
                      <span>Message</span>
                    </button>
                  )}
                </div>

                {/* 4. PROMINENT PRIME MEMBERSHIP DETAILS & PRIVILEGES SECTION */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="p-4 sm:p-5 rounded-3xl border border-slate-300/80 bg-gradient-to-br from-white via-slate-50 to-amber-50/40 shadow-sm space-y-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                      <div className="flex items-center gap-3.5">
                        {/* Prominent Showcase Seal */}
                        <div
                          className="cursor-pointer transition-transform hover:scale-105 active:scale-95 shrink-0 drop-shadow-md"
                          onClick={() => setActiveModal('prime')}
                          title={isPrime ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal · Click to Upgrade'}
                        >
                          <MembershipSeal tier={creator.tier} size="lg" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm sm:text-base font-display font-extrabold uppercase tracking-wider text-slate-900">
                              Prime Membership Details & Privileges
                            </h3>
                            {isPrime ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                                <Sparkles className="h-3 w-3 text-amber-600 fill-amber-500" />
                                <span>🔵 Prime Seal Active</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                                <span>🟢 Basic Seal Active</span>
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                            {isPrime
                              ? `Verified Prime Plan is active for ${creator.name}. Direct WhatsApp inquiries, unmasked calling, 0% platform commission, priority directory ranking, and your verified Prime Seal are unlocked.`
                              : `Your profile is registered in the Basic Plan. Upgrade to Prime to unlock direct WhatsApp patron inquiries, unmasked phone calling, priority ranking in city & national feeds, and the verified Prime Seal.`}
                          </p>
                        </div>
                      </div>

                      {/* Prominent Prime CTA Button (No duplicate buttons) */}
                      <div className="shrink-0 flex items-center gap-2">
                        {isPrime ? (
                          <button
                            type="button"
                            onClick={() => setActiveModal('prime')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-all shadow-2xs"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                            <span>Prime Active</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveModal('prime')}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 px-4 py-2.5 text-xs font-black shadow-md shadow-amber-300/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                          >
                            <Crown className="h-4 w-4 fill-slate-950" />
                            <span>Upgrade to Prime · ₹1,499/yr</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 6 Prime Feature Highlights Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-600" />
                            <span>WhatsApp Chat</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-emerald-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Direct messaging with creators and performers.
                        </p>
                      </div>

                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-cyan-300 bg-cyan-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <Phone className="h-3.5 w-3.5 text-cyan-600" />
                            <span>Unmasked Phone</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-cyan-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Direct verified phone calling without masking.
                        </p>
                      </div>

                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-cyan-300 bg-cyan-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                            <span>🔵 Prime Seal</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-cyan-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Verified patron seal displayed on your card & profile.
                        </p>
                      </div>

                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-amber-300 bg-amber-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <Compass className="h-3.5 w-3.5 text-amber-600" />
                            <span>Priority Ranking</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-amber-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Top placement across national and state discovery.
                        </p>
                      </div>

                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-emerald-300 bg-emerald-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                            <span>0% Commission</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-emerald-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Zero fees on all patron contributions & commissions.
                        </p>
                      </div>

                      <div className={`p-2.5 rounded-2xl border transition-colors ${isPrime ? 'border-violet-300 bg-violet-50/70' : 'border-slate-200/90 bg-white/90'}`}>
                        <div className="flex items-center justify-between font-bold text-slate-800 mb-1">
                          <span className="flex items-center gap-1 text-[11px]">
                            <FolderPlus className="h-3.5 w-3.5 text-violet-600" />
                            <span>Unlimited Media</span>
                          </span>
                          {isPrime ? <Check className="h-3 w-3 text-violet-600 stroke-[3]" /> : <Lock className="h-3 w-3 text-amber-500" />}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-tight">
                          Unlimited high-resolution galleries and albums.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ================================================================= */}
            {/* CARD 2: CURATORIAL VITAL METRICS & PRE-ASSIGNED REGIONAL CIRCLES   */}
            {/* Curatorial Vital Metrics + Pre-Assigned 3 Cards + Read More       */}
            {/* ================================================================= */}
            <div className="order-2 lg:col-span-5 rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xl shadow-slate-200/60 p-6 sm:p-7 flex flex-col justify-between space-y-5">
              {/* Curatorial Vital Metrics Block (Clickable container & header) */}
              <div
                onClick={() => {
                  setActiveMainView('curatorial');
                  setCuratorialTab('favorites');
                  scrollToWorkspace();
                }}
                className={`cursor-pointer group p-3.5 sm:p-4 rounded-2xl border transition-all ${
                  activeMainView === 'curatorial'
                    ? 'border-cyan-400 bg-cyan-50/50 ring-2 ring-cyan-400/20'
                    : 'border-slate-200/90 bg-slate-50/50 hover:bg-slate-100/70 hover:border-cyan-300'
                }`}
                title="Click to load Curatorial Information Ledger in separate page"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-600 text-white shadow-xs">
                      <Activity className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-cyan-700 transition-colors">
                          Curatorial Vital Metrics
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 border border-cyan-200">
                          {activeMainView === 'curatorial' ? 'Ledger Open' : 'Click to View'}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">Live patron ledger & cultural engagement</p>
                    </div>
                  </div>

                  <div className="text-[11px] font-bold text-cyan-700 group-hover:text-cyan-800 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>{activeMainView === 'curatorial' ? 'Ledger Open' : 'Open Ledger'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </div>
                </div>

                {/* 4 Clickable Curatorial Metric Tiles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMainView('curatorial');
                      setCuratorialTab('favorites');
                      scrollToWorkspace();
                    }}
                    className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border transition-all text-left group/tile ${
                      activeMainView === 'curatorial' && curatorialTab === 'favorites'
                        ? 'border-rose-400 bg-rose-50/90 ring-2 ring-rose-400/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-rose-50/50 hover:border-rose-300'
                    }`}
                    title="Click to view all saved favorites"
                  >
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Favorites</span>
                      <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500/20 group-hover/tile:scale-110 transition-transform" />
                    </div>
                    <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                      {savedCreationIds.length}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                      <span>Saved works</span>
                      <ChevronRight className="h-2.5 w-2.5 text-rose-400 opacity-0 group-hover/tile:opacity-100 transition-opacity" />
                    </div>
                  </div>

                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMainView('curatorial');
                      setCuratorialTab('following');
                      scrollToWorkspace();
                    }}
                    className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border transition-all text-left group/tile ${
                      activeMainView === 'curatorial' && curatorialTab === 'following'
                        ? 'border-indigo-400 bg-indigo-50/90 ring-2 ring-indigo-400/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-indigo-50/50 hover:border-indigo-300'
                    }`}
                    title="Click to view all followed practitioners"
                  >
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Following</span>
                      <Users className="h-3.5 w-3.5 text-indigo-500 group-hover/tile:scale-110 transition-transform" />
                    </div>
                    <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                      {followedCreators.length}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                      <span>Practitioners</span>
                      <ChevronRight className="h-2.5 w-2.5 text-indigo-400 opacity-0 group-hover/tile:opacity-100 transition-opacity" />
                    </div>
                  </div>

                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMainView('curatorial');
                      setCuratorialTab('events');
                      scrollToWorkspace();
                    }}
                    className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border transition-all text-left group/tile ${
                      activeMainView === 'curatorial' && curatorialTab === 'events'
                        ? 'border-amber-400 bg-amber-50/90 ring-2 ring-amber-400/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-amber-50/50 hover:border-amber-300'
                    }`}
                    title="Click to view attending event RSVPs"
                  >
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">RSVPs</span>
                      <Ticket className="h-3.5 w-3.5 text-amber-500 group-hover/tile:scale-110 transition-transform" />
                    </div>
                    <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                      {attendingEventIds.length}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                      <span>Event RSVPs</span>
                      <ChevronRight className="h-2.5 w-2.5 text-amber-400 opacity-0 group-hover/tile:opacity-100 transition-opacity" />
                    </div>
                  </div>

                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMainView('curatorial');
                      setCuratorialTab('collections');
                      scrollToWorkspace();
                    }}
                    className={`cursor-pointer p-2.5 sm:p-3 rounded-xl border transition-all text-left group/tile ${
                      activeMainView === 'curatorial' && curatorialTab === 'collections'
                        ? 'border-emerald-400 bg-emerald-50/90 ring-2 ring-emerald-400/30 shadow-xs'
                        : 'border-slate-200 bg-white hover:bg-emerald-50/50 hover:border-emerald-300'
                    }`}
                    title="Click to view curated collections"
                  >
                    <div className="flex items-center justify-between text-slate-400 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Collections</span>
                      <FolderPlus className="h-3.5 w-3.5 text-emerald-500 group-hover/tile:scale-110 transition-transform" />
                    </div>
                    <div className="text-lg sm:text-xl font-display font-black text-slate-900">
                      {userCollections.length}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-0.5">
                      <span>Galleries</span>
                      <ChevronRight className="h-2.5 w-2.5 text-emerald-400 opacity-0 group-hover/tile:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Regional Circles with Art Discipline Manager & Add Discipline option */}
              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-100 text-violet-700 shadow-2xs">
                      <i className="fa-etch fa-solid fa-flower text-xs" />
                    </span>
                    <div>
                      <span className="font-display font-bold text-slate-800 block text-xs sm:text-sm">
                        Assigned Regional Circles ({explorerCircles.length})
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        3 circles per discipline (Country · State · District)
                      </span>
                    </div>
                  </div>

                  {/* + Add Additional Art Discipline Button */}
                  <button
                    type="button"
                    onClick={() => setAddDisciplineModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900 text-xs font-bold transition-all shadow-2xs cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                    title="Add another Art Discipline to receive 3 new regional circles"
                  >
                    <Plus className="h-3.5 w-3.5 text-violet-700 stroke-[3]" />
                    <span>+ Add Discipline</span>
                  </button>
                </div>

                {/* Art Disciplines Filter & Management Bar */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveDisciplineFilter('all')}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                      activeDisciplineFilter === 'all'
                        ? 'bg-violet-900 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    All Circles ({explorerCircles.length})
                  </button>

                  {currentDisciplines.map((cat) => {
                    const isSelected = activeDisciplineFilter === cat;
                    const count = explorerCircles.filter((c) => c.category === cat).length || 3;
                    return (
                      <div
                        key={cat}
                        className={`inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl text-[11px] font-semibold transition-all border ${
                          isSelected
                            ? 'border-violet-600 bg-violet-50 text-violet-900 font-bold shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300'
                        }`}
                      >
                        <span
                          onClick={() => setActiveDisciplineFilter(cat)}
                          className="cursor-pointer hover:underline"
                        >
                          {cat} ({count})
                        </span>
                        {currentDisciplines.length > 1 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveDiscipline(cat);
                            }}
                            className="h-3.5 w-3.5 rounded-full hover:bg-red-100 hover:text-red-700 text-slate-400 flex items-center justify-center text-[9px] cursor-pointer"
                            title={`Remove ${cat} discipline`}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* The Circle Cards (Filtered by Discipline or All) */}
                <div className={`space-y-2 ${showAllCircles && filteredCircles.length > 4 ? 'max-h-[380px] overflow-y-auto pr-1' : ''}`}>
                  {displayedCircles.map((circle) => {
                    const isCountry = circle.hierarchyLevel === 'country';
                    const isState = circle.hierarchyLevel === 'state';

                    const tierBadge = isCountry
                      ? { label: 'India · Pan-National', bg: 'bg-amber-50 text-amber-800 border-amber-200/90', dot: 'bg-amber-500' }
                      : isState
                      ? { label: 'State · Regional Guild', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200/90', dot: 'bg-emerald-500' }
                      : { label: 'District · Hyperlocal', bg: 'bg-violet-50 text-violet-800 border-violet-200/90', dot: 'bg-violet-500' };

                    return (
                      <div
                        key={circle.id}
                        onClick={() => navigateToCircle(circle.id, circle)}
                        className="group cursor-pointer p-2.5 sm:p-3 rounded-2xl border border-slate-200/90 bg-white hover:bg-slate-50/90 hover:border-violet-300 hover:shadow-md transition-all shadow-xs flex items-center gap-3 active:scale-[0.99]"
                        title={`Enter ${circle.name}`}
                      >
                        {/* Artwork Thumbnail with Cultural Emblem */}
                        <div className="relative h-13 w-13 sm:h-14 sm:w-14 shrink-0 rounded-xl overflow-hidden shadow-xs border border-slate-200/80 bg-slate-100">
                          <img
                            src={circle.coverImage}
                            alt={circle.name}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                          <span className="absolute bottom-1 left-1 flex items-center justify-center h-4.5 w-4.5 rounded-md bg-white/95 backdrop-blur-xs text-violet-700 shadow-2xs">
                            <i className="fa-etch fa-solid fa-flower text-[9px]" />
                          </span>
                        </div>

                        {/* Content Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className={`inline-flex items-center gap-1 font-bold px-1.5 py-0.2 rounded-md border ${tierBadge.bg}`}>
                              <span className={`h-1.5 w-1.5 rounded-full ${tierBadge.dot}`} />
                              <span>{tierBadge.label}</span>
                            </span>
                            {circle.category && (
                              <span className="text-slate-500 font-semibold truncate hidden sm:inline-block">
                                {circle.category}
                              </span>
                            )}
                          </div>

                          <h4 className="font-display font-bold text-xs sm:text-sm text-slate-900 group-hover:text-violet-900 truncate mt-0.5">
                            {circle.name}
                          </h4>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span className="truncate text-slate-600 font-medium">
                              {circle.creatorName}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-mono text-slate-500 font-medium shrink-0 flex items-center gap-1">
                              <Users className="h-3 w-3 text-slate-400" />
                              <span>{circle.memberCount.toLocaleString()} members</span>
                            </span>
                          </div>
                        </div>

                        {/* Interactive Arrow Button */}
                        <div className="shrink-0 flex items-center justify-center h-7 w-7 sm:h-8 sm:w-8 rounded-xl bg-slate-100 group-hover:bg-violet-100 group-hover:text-violet-700 text-slate-400 transition-colors">
                          <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Read More Button (to toggle showing all cards vs top 3) */}
                {hasMoreCircles ? (
                  <div className="space-y-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowAllCircles(!showAllCircles)}
                      className="w-full py-2 px-3.5 rounded-xl border border-violet-200 bg-violet-50/80 hover:bg-violet-100/90 text-violet-900 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-2xs group cursor-pointer active:scale-[0.99]"
                      title={showAllCircles ? 'Collapse back to 3 cards' : `Expand to see all ${filteredCircles.length} circle cards`}
                    >
                      <i className="fa-etch fa-solid fa-flower text-xs text-violet-600 group-hover:rotate-45 transition-transform" />
                      <span>
                        {showAllCircles
                          ? 'Show Less · Top 3 Cards Only'
                          : `Show All ${filteredCircles.length} Circles (+${filteredCircles.length - 3} More)`}
                      </span>
                      {showAllCircles ? (
                        <ChevronUp className="h-3.5 w-3.5 text-violet-700 group-hover:-translate-y-0.5 transition-transform" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-violet-700 group-hover:translate-y-0.5 transition-transform" />
                      )}
                    </button>

                    <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
                      <span>
                        {showAllCircles
                          ? `Showing all ${filteredCircles.length} cards`
                          : `+${filteredCircles.length - 3} more assigned regional circles`}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCircleId(null);
                          setCurrentView('circles');
                        }}
                        className="font-semibold text-violet-700 hover:text-violet-900 hover:underline flex items-center gap-1 transition-colors"
                      >
                        <span>Explore All Circles Hub</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setAddDisciplineModalOpen(true)}
                      className="font-semibold text-violet-700 hover:text-violet-900 hover:underline flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>+ Add Art Discipline</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCircleId(null);
                        setCurrentView('circles');
                      }}
                      className="font-semibold text-slate-500 hover:text-slate-800 hover:underline flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Browse Network</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
            </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. MAIN WORKSPACE: AO WALL / CURATORIAL PAGE (Left) + SIDE PANEL (Right)   */}
      {/* ========================================================================= */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ===================================================================== */}
          {/* LEFT COLUMN (8 COLS): CURATORIAL PAGE OR AO WALL FEED                 */}
          {/* ===================================================================== */}
          <main id="main-workspace" className="lg:col-span-8 space-y-8">
            {/* Featured Event Showcase Card (selected from Eventable Hub on this Profile page) */}
            {showEventShowcase && activeEvent && (
              <section className="rounded-3xl border border-slate-200/90 bg-white shadow-sm hover:shadow-md transition-all overflow-hidden animate-in fade-in duration-200">
                {/* Event Card Header Bar */}
                <div className="px-6 py-3.5 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-cyan-400" />
                    <span className="font-bold text-xs tracking-wide">Featured Cultural Event Showcase</span>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-[11px] text-cyan-300">Selected from Eventable Hub</span>
                  </div>
                  <button
                    onClick={() => setShowEventShowcase(false)}
                    className="text-slate-400 hover:text-white transition-colors"
                    title="Minimize showcase"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Event Content Grid */}
                <div className="p-6 sm:p-7">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Event Banner */}
                    <div className="relative aspect-video md:w-72 rounded-2xl overflow-hidden bg-slate-950 shrink-0 shadow-sm">
                      <img
                        src={activeEvent.coverImage}
                        alt={activeEvent.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

                      {/* Date Badge */}
                      <div className="absolute top-3 left-3 flex flex-col items-center justify-center rounded-xl bg-white px-2.5 py-1 text-slate-950 shadow-md">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-rose-600">
                          {new Date(activeEvent.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-base font-extrabold leading-none mt-0.5">
                          {new Date(activeEvent.date).getDate()}
                        </span>
                      </div>

                      {/* Category */}
                      <div className="absolute top-3 right-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-black/70 text-white backdrop-blur-sm">
                          {activeEvent.category}
                        </span>
                      </div>

                      {/* Ticket price */}
                      <div className="absolute bottom-3 left-3 text-xs font-bold text-white">
                        <span>{activeEvent.price}</span>
                      </div>
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mb-1">
                          <span>Organized by {activeEvent.organizerName}</span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="text-cyan-700 font-semibold">{activeEvent.city}</span>
                        </div>

                        <h2 className="font-display font-bold text-slate-900 text-xl leading-snug">
                          {activeEvent.title}
                        </h2>

                        <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {activeEvent.description}
                        </p>

                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            <span>{activeEvent.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            <span className="truncate">{activeEvent.venue}</span>
                          </div>
                          <div className="flex items-center gap-2 text-cyan-800 font-semibold sm:col-span-2">
                            <Users className="h-3.5 w-3.5 text-cyan-600" />
                            <span>{activeEvent.attendeesCount} cultural explorers confirmed attending</span>
                          </div>
                        </div>
                      </div>

                      {/* RSVP Buttons */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <button
                          onClick={() => toggleAttendEvent(activeEvent.id)}
                          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-sm ${
                            isAttendingEvent(activeEvent.id)
                              ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700'
                              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                          }`}
                        >
                          {isAttendingEvent(activeEvent.id) ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              <span>Attending (RSVP Confirmed)</span>
                            </>
                          ) : (
                            <>
                              <Ticket className="h-4 w-4" />
                              <span>Confirm RSVP / Attend Event</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => {
                            navigator.clipboard?.writeText(window.location.origin);
                            showToast('Event link copied!');
                          }}
                          className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors shadow-2xs"
                          title="Share Event"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {activeMainView === 'curatorial' ? (
              /* DEDICATED CURATORIAL INFORMATION PAGE */
              <section className="space-y-6 animate-in fade-in duration-200">
                {/* Header with Back Button */}
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-700 mb-1">
                        <Activity className="h-4 w-4" />
                        <span>Curatorial Information Ledger</span>
                      </div>
                      <h2 className="font-display text-2xl font-extrabold text-slate-900">
                        {curatorialTab === 'favorites' && 'Saved Favorites & Bookmarked Works'}
                        {curatorialTab === 'following' && 'Following Artists, Bands & Guilds'}
                        {curatorialTab === 'events' && 'Attending Cultural Events & RSVPs'}
                        {curatorialTab === 'collections' && 'Curated Collections & Thematic Boards'}
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Detailed curatorial records for your Art Explorer profile
                      </p>
                    </div>

                    <button
                      onClick={() => setCurrentView('home')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
                      title="Navigate to AO Wall"
                    >
                      <LayoutGrid className="h-4 w-4 text-cyan-400" />
                      <span>Go to AO Wall</span>
                    </button>
                  </div>

                  {/* Curatorial Segmented Navigation */}
                  <div className="pt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setCuratorialTab('favorites')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        curatorialTab === 'favorites'
                          ? 'bg-rose-50 border border-rose-300 text-rose-800 shadow-xs'
                          : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Heart className={`h-3.5 w-3.5 ${curatorialTab === 'favorites' ? 'fill-rose-600 text-rose-600' : ''}`} />
                      <span>Saved Favorites ({savedCreationIds.length})</span>
                    </button>

                    <button
                      onClick={() => setCuratorialTab('following')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        curatorialTab === 'following'
                          ? 'bg-indigo-50 border border-indigo-300 text-indigo-800 shadow-xs'
                          : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>Following ({followedCreators.length})</span>
                    </button>

                    <button
                      onClick={() => setCuratorialTab('events')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        curatorialTab === 'events'
                          ? 'bg-amber-50 border border-amber-300 text-amber-800 shadow-xs'
                          : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      <span>Event RSVPs ({attendingEventIds.length})</span>
                    </button>

                    <button
                      onClick={() => setCuratorialTab('collections')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        curatorialTab === 'collections'
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 shadow-xs'
                          : 'border border-slate-200 hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      <span>Collections ({userCollections.length})</span>
                    </button>
                  </div>
                </div>

                {/* TAB 1: SAVED FAVORITES */}
                {curatorialTab === 'favorites' && (
                  <div className="space-y-4">
                    {creations.filter((c) => savedCreationIds.includes(c.id)).length === 0 ? (
                      <div className="p-12 text-center rounded-3xl border border-slate-200 bg-white">
                        <Heart className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="font-bold text-slate-700 text-sm">No Saved Favorites Yet</h3>
                        <p className="text-xs text-slate-500 mt-1">Explore the AO Wall or Directory to bookmark creations</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {creations
                          .filter((c) => savedCreationIds.includes(c.id))
                          .map((cr) => {
                            const author = creators.find((c) => c.id === cr.creatorId);
                            const isPlaying = playingAudioId === cr.id;

                            return (
                              <div
                                key={cr.id}
                                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                              >
                                <div>
                                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 mb-3">
                                    <img src={cr.mediaUrl} alt={cr.title} className="h-full w-full object-cover" />
                                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-semibold backdrop-blur-sm">
                                      {cr.category}
                                    </div>
                                    {cr.category === 'Music' && (
                                      <button
                                        onClick={() => handleAudioToggle(cr.id)}
                                        className="absolute inset-0 m-auto h-11 w-11 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                                      >
                                        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5 fill-current" />}
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                    <span
                                      onClick={() => author && navigateToProfile(author.id)}
                                      className="font-bold text-cyan-700 hover:underline cursor-pointer truncate"
                                    >
                                      {author?.artistName || 'Creator'}
                                    </span>
                                    <span>{cr.year}</span>
                                  </div>

                                  <h4
                                    onClick={() => setSelectedCreation(cr)}
                                    className="font-display font-bold text-slate-900 text-sm hover:text-cyan-700 cursor-pointer truncate"
                                  >
                                    {cr.title}
                                  </h4>
                                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                    {cr.description}
                                  </p>
                                </div>

                                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                                  <span className="text-xs text-slate-400 font-medium">Style: {cr.style}</span>
                                  <button
                                    onClick={() => toggleSaveCreation(cr.id)}
                                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                                  >
                                    <BookmarkCheck className="h-3.5 w-3.5" />
                                    <span>Saved</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: FOLLOWING */}
                {curatorialTab === 'following' && (
                  <div className="space-y-3">
                    {followedCreators.length === 0 ? (
                      <div className="p-12 text-center rounded-3xl border border-slate-200 bg-white">
                        <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="font-bold text-slate-700 text-sm">Not Following Anyone Yet</h3>
                        <p className="text-xs text-slate-500 mt-1">Discover artists on the AO Wall or in the Directory</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {followedCreators.map((fc) => (
                          <div
                            key={fc.id}
                            className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between shadow-2xs hover:shadow-sm transition-all"
                          >
                            <div
                              onClick={() => navigateToProfile(fc.id)}
                              className="flex items-center gap-3 cursor-pointer group min-w-0"
                            >
                              <img
                                src={fc.avatar}
                                alt={fc.name}
                                className="h-12 w-12 rounded-xl object-cover border border-slate-200 group-hover:scale-105 transition-transform shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-display font-bold text-slate-900 text-xs group-hover:text-cyan-700 truncate">
                                  {fc.artistName || fc.name}
                                </div>
                                <div className="text-[10px] text-cyan-700 font-semibold uppercase tracking-wider truncate">
                                  {fc.primaryCategory} · {fc.profileType}
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  📍 {fc.locality || fc.cityVillage}, {fc.state}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 ml-2">
                              <button
                                onClick={() => openChatWithCreator(fc.id)}
                                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-cyan-700 transition-colors"
                                title="Message artist"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => toggleFollow(fc.id)}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition-colors"
                              >
                                Following
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: ATTENDING EVENTS */}
                {curatorialTab === 'events' && (
                  <div className="space-y-3">
                    {events.filter((e) => isAttendingEvent(e.id)).length === 0 ? (
                      <div className="p-12 text-center rounded-3xl border border-slate-200 bg-white">
                        <Ticket className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                        <h3 className="font-bold text-slate-700 text-sm">No Event RSVPs Yet</h3>
                        <p className="text-xs text-slate-500 mt-1">RSVP to events from the Eventable Hub on the right</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {events
                          .filter((e) => isAttendingEvent(e.id))
                          .map((evt) => (
                            <div
                              key={evt.id}
                              className="p-5 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
                            >
                              <div className="flex items-start gap-4 min-w-0">
                                <div className="flex flex-col items-center justify-center rounded-xl bg-slate-900 text-white px-3 py-1.5 shrink-0">
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-rose-400">
                                    {new Date(evt.date).toLocaleString('default', { month: 'short' })}
                                  </span>
                                  <span className="text-lg font-black leading-none mt-0.5">
                                    {new Date(evt.date).getDate()}
                                  </span>
                                </div>

                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-cyan-700">
                                    <span>{evt.category}</span>
                                    <span>·</span>
                                    <span className="text-slate-500 font-semibold">{evt.price}</span>
                                  </div>
                                  <h4 className="font-display font-bold text-sm text-slate-900 mt-0.5">
                                    {evt.title}
                                  </h4>
                                  <div className="text-xs text-slate-500 mt-1">
                                    📍 {evt.venue}, {evt.city} · ⏰ {evt.time}
                                  </div>
                                </div>
                              </div>

                              <button
                                onClick={() => toggleAttendEvent(evt.id)}
                                className="px-4 py-2 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-xs font-bold transition-colors"
                              >
                                Confirmed RSVP ✓ (Cancel)
                              </button>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: COLLECTIONS */}
                {curatorialTab === 'collections' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Your Curated Thematic Boards
                      </h3>
                      <button
                        onClick={() => setIsNewCollectionOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Create New Collection</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {userCollections.map((col) => (
                        <div
                          key={col.id}
                          className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                              <span className="font-bold text-emerald-700">Thematic Collection</span>
                              <span>{col.creationIds.length} Works</span>
                            </div>
                            <h4 className="font-display font-bold text-slate-900 text-base">
                              {col.name}
                            </h4>
                            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
                              {col.description}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400">Created {col.createdAt}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  navigator.clipboard?.writeText(window.location.origin);
                                  showToast('Collection link copied!');
                                }}
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600"
                                title="Share"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => deleteCollection(col.id)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ) : (
              /* AO 3 CIRCLES WALL FEED */
              <>
            {/* ------------------------------------------------------------------- */}
            {/* AO WALL SECTION: Explore All 3 Regional Circles Walls Data & Posts   */}
            {/* ------------------------------------------------------------------- */}
            <section id="circles-wall" className="space-y-6">
              {/* AO Wall Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
                <div>
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-cyan-600" />
                    <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                      AO Wall · 3 Circles Explorer Feed
                    </h2>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Chronological posts, audio releases, discussions, and artworks from all 3 of your regional circles
                  </p>
                </div>

                {/* Content Type Filter: All / Posts / Creations */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start sm:self-auto">
                  <button
                    onClick={() => setFeedContentType('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    All Stream
                  </button>
                  <button
                    onClick={() => setFeedContentType('posts')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'posts'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Posts ({circlePosts.length})
                  </button>
                  <button
                    onClick={() => setFeedContentType('creations')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                      feedContentType === 'creations'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Creations ({circleCreations.length})
                  </button>
                </div>
              </div>

              {/* REGIONAL CIRCLES SELECTOR BAR */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button
                  onClick={() => setSelectedCircleFilter('all')}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                    selectedCircleFilter === 'all'
                      ? 'border-cyan-500 bg-white ring-2 ring-cyan-500/20 shadow-md'
                      : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-700">Combined</div>
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {explorerCircles.length > 3 ? `All ${explorerCircles.length} Circles Wall` : 'All 3 Circles Wall'}
                    </div>
                  </div>
                  <Globe2 className="h-4 w-4 text-cyan-600 shrink-0 ml-2" />
                </button>

                {explorerCircles.map((circle) => (
                  <button
                    key={circle.id}
                    onClick={() => setSelectedCircleFilter(circle.id)}
                    className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      selectedCircleFilter === circle.id
                        ? 'border-cyan-500 bg-white ring-2 ring-cyan-500/20 shadow-md'
                        : 'border-slate-200 bg-white/70 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {circle.hierarchyLevel === 'country'
                          ? 'India'
                          : circle.hierarchyLevel === 'state'
                          ? 'State Circle'
                          : 'District Circle'}
                        {circle.category ? ` · ${circle.category}` : ''}
                      </div>
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {circle.name.replace(/Regional Circle|Circle/gi, '').trim()}
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 shrink-0 ml-1">
                      {circle.memberCount}
                    </span>
                  </button>
                ))}
              </div>

              {/* Circle Scope Info Banner */}
              {selectedCircleFilter !== 'all' && (
                <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200/80 flex items-center justify-between text-xs text-cyan-950">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-cyan-600" />
                    <span>
                      Viewing Wall for{' '}
                      <strong>{explorerCircles.find((c) => c.id === selectedCircleFilter)?.name}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      const circle = explorerCircles.find((c) => c.id === selectedCircleFilter);
                      if (circle) navigateToCircle(circle.id, circle);
                    }}
                    className="font-bold text-cyan-700 hover:underline flex items-center gap-1"
                  >
                    <span>Full Circle Page</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              )}

              {/* FEED STREAM */}
              <div className="space-y-6">
                {/* 1. CREATIONS STREAM (If viewing Creations or All) */}
                {(feedContentType === 'all' || feedContentType === 'creations') && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Recent Artwork & Music Releases
                      </h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {circleCreations.length} works
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {circleCreations.slice(0, 4).map((cr) => {
                        const author = creators.find((c) => c.id === cr.creatorId);
                        const isLiked = likedCreationIds.includes(cr.id);
                        const isPlaying = playingAudioId === cr.id;

                        return (
                          <div
                            key={cr.id}
                            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                          >
                            <div>
                              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 mb-3">
                                <img
                                  src={cr.mediaUrl}
                                  alt={cr.title}
                                  className="h-full w-full object-cover"
                                />
                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 text-white text-[10px] font-semibold backdrop-blur-sm">
                                  {cr.category}
                                </div>

                                {cr.category === 'Music' && (
                                  <button
                                    onClick={() => handleAudioToggle(cr.id)}
                                    className="absolute inset-0 m-auto h-11 w-11 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center justify-center shadow-lg transition-transform hover:scale-105"
                                  >
                                    {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5 fill-current" />}
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                                <span
                                  onClick={() => author && navigateToProfile(author.id)}
                                  className="font-bold text-cyan-700 hover:underline cursor-pointer truncate"
                                >
                                  {author?.artistName || 'Creator'}
                                </span>
                                <span>{cr.year}</span>
                              </div>

                              <h4
                                onClick={() => setSelectedCreation(cr)}
                                className="font-display font-bold text-slate-900 text-sm hover:text-cyan-700 cursor-pointer truncate"
                              >
                                {cr.title}
                              </h4>
                              <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {cr.description}
                              </p>
                            </div>

                            <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                              <button
                                onClick={() => toggleLikeCreation(cr.id)}
                                className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
                                  isLiked ? 'text-rose-600 font-bold' : 'text-slate-500 hover:text-rose-600'
                                }`}
                              >
                                <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                                <span>{cr.likesCount + (isLiked ? 1 : 0)}</span>
                              </button>

                              <button
                                onClick={() => toggleSaveCreation(cr.id)}
                                className={`text-xs font-semibold flex items-center gap-1 ${
                                  savedCreationIds.includes(cr.id) ? 'text-rose-600' : 'text-slate-500 hover:text-rose-600'
                                }`}
                              >
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                <span>{savedCreationIds.includes(cr.id) ? 'Saved' : 'Save'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. CIRCLE POSTS STREAM */}
                {(feedContentType === 'all' || feedContentType === 'posts') && (
                  <div className="space-y-5 pt-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Discussions, Field Notes & Live Drops
                      </h3>
                      <span className="text-xs text-slate-400 font-mono">
                        {circlePosts.length} posts
                      </span>
                    </div>

                    {circlePosts.map((post) => {
                      const author = creators.find((c) => c.id === post.creatorId);
                      const isLiked = likedPostIds.includes(post.id);

                      return (
                        <article
                          key={post.id}
                          className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm hover:shadow-md transition-all space-y-4"
                        >
                          {/* Post Author Header */}
                          <div className="flex items-center justify-between">
                            <div
                              onClick={() => author && navigateToProfile(author.id)}
                              className="flex items-center gap-3.5 cursor-pointer group"
                            >
                              <img
                                src={author?.avatar}
                                alt={author?.name}
                                className="h-12 w-12 rounded-2xl object-cover border border-slate-200 group-hover:border-cyan-500 transition-colors"
                              />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <h4 className="font-display font-bold text-slate-900 text-sm group-hover:text-cyan-700 transition-colors">
                                    {author?.artistName || author?.name}
                                  </h4>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.2 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200">
                                    {author?.primaryCategory}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="h-3 w-3 text-slate-400" />
                                  <span>{author?.locality || author?.district}, {author?.state}</span>
                                  <span>·</span>
                                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => author && openChatWithCreator(author.id)}
                              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-cyan-700 transition-colors shadow-2xs"
                              title="Message Artist"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Post Text */}
                          <p className="text-sm text-slate-700 leading-relaxed font-normal">
                            {post.text}
                          </p>

                          {/* Post Media Attachment */}
                          {post.mediaUrl && (
                            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 max-h-[460px]">
                              <img
                                src={post.mediaUrl}
                                alt="Post media"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          )}

                          {/* Post Engagement Bar */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <div className="flex items-center gap-4">
                              <button
                                onClick={() => toggleLikePost(post.id)}
                                className={`flex items-center gap-1.5 font-semibold transition-colors ${
                                  isLiked ? 'text-rose-600 font-bold' : 'hover:text-rose-600'
                                }`}
                              >
                                <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-600 text-rose-600' : ''}`} />
                                <span>{post.likesCount + (isLiked ? 1 : 0)} Likes</span>
                              </button>

                              <div className="flex items-center gap-1.5 font-semibold text-slate-600">
                                <MessageSquare className="h-4 w-4" />
                                <span>{(post.comments || []).length} Comments</span>
                              </div>
                            </div>

                            <button
                              onClick={() => {
                                navigator.clipboard?.writeText(window.location.origin);
                                showToast('Post link copied to clipboard!');
                              }}
                              className="flex items-center gap-1 text-slate-500 hover:text-slate-800 font-semibold"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                              <span>Share</span>
                            </button>
                          </div>

                          {/* Comment Thread & Composer */}
                          <div className="pt-3 border-t border-slate-100 space-y-3">
                            {(post.comments || []).slice(0, 2).map((comm) => (
                              <div key={comm.id} className="flex items-start gap-2.5 text-xs">
                                <img
                                  src={comm.userAvatar}
                                  alt={comm.userName}
                                  className="h-7 w-7 rounded-xl object-cover shrink-0 mt-0.5 border border-slate-200"
                                />
                                <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex-1">
                                  <div className="font-bold text-slate-900 text-[11px]">
                                    {comm.userName}
                                  </div>
                                  <div className="text-slate-600 mt-0.5">{comm.text}</div>
                                </div>
                              </div>
                            ))}

                            <div className="flex items-center gap-2 pt-1">
                              <input
                                type="text"
                                placeholder="Add appreciation or art discussion note..."
                                value={commentInputs[post.id] || ''}
                                onChange={(e) =>
                                  setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleCommentSubmit(post.id);
                                }}
                                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors"
                              />
                              <button
                                onClick={() => handleCommentSubmit(post.id)}
                                className="p-2 rounded-xl bg-slate-900 hover:bg-cyan-500 hover:text-slate-950 text-white transition-colors"
                                title="Send Comment"
                              >
                                <Send className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

          {/* ===================================================================== */}
          {/* RIGHT COLUMN (4 COLS): TECHNICALLY RICH & EVENTABLE SIDE PANEL        */}
          {/* ===================================================================== */}
          <aside className="lg:col-span-4 space-y-6">
            {/* ------------------------------------------------------------------- */}
            {/* 1. EVENTABLE HUB: Event Calendar & RSVP Selector (3 Cards + Scroll) */}
            {/* ------------------------------------------------------------------- */}
            <div id="eventable-hud" className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm scroll-mt-24">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                    <Ticket className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-slate-900">
                      Eventable Hub
                    </h3>
                    <div className="text-[10px] text-slate-500">
                      Showing 3 of {Math.min(events.length, 12)} · Scroll for more
                    </div>
                  </div>
                </div>

                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {Math.min(events.length, 12)} Events
                </span>
              </div>

              {/* Event items list: Exactly 3 cards visible, remaining scrollable up to 12 items */}
              <div className="mt-4 max-h-[300px] overflow-y-auto pr-1.5 space-y-2.5 scroll-smooth overscroll-contain">
                {events.slice(0, 12).map((evt) => {
                  const isSelected = activeEvent?.id === evt.id && showEventShowcase;
                  const isAttending = isAttendingEvent(evt.id);

                  return (
                    <div
                      key={evt.id}
                      onClick={() => {
                        setSelectedEventId(evt.id);
                        setShowEventShowcase(true);
                      }}
                      className={`cursor-pointer p-3 rounded-2xl border transition-all flex items-start gap-3 text-left ${
                        isSelected
                          ? 'border-amber-400 bg-amber-50/50 ring-2 ring-amber-400/20 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {/* Date Chip */}
                      <div className="flex flex-col items-center justify-center rounded-xl bg-white border border-slate-200 px-2 py-1 text-slate-900 shrink-0 shadow-2xs">
                        <span className="text-[8px] font-bold uppercase tracking-wider text-rose-600">
                          {new Date(evt.date).toLocaleString('default', { month: 'short' })}
                        </span>
                        <span className="text-sm font-black leading-none mt-0.5">
                          {new Date(evt.date).getDate()}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                            {evt.category}
                          </span>
                          {isAttending && (
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                              RSVP'd ✓
                            </span>
                          )}
                        </div>

                        <h4 className="font-display font-bold text-xs text-slate-900 truncate mt-0.5">
                          {evt.title}
                        </h4>

                        <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                          📍 {evt.venue}, {evt.city}
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[10px]">
                          <span className="font-semibold text-slate-700">{evt.price}</span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAttendEvent(evt.id);
                              }}
                              className={`px-2 py-0.5 rounded-lg text-[9px] font-bold transition-all ${
                                isAttending
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-rose-50 hover:text-rose-700'
                                  : 'bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-2xs active:scale-95'
                              }`}
                            >
                              {isAttending ? 'RSVP ✓' : '+ RSVP'}
                            </button>
                            <span className="text-cyan-700 font-bold hover:underline flex items-center gap-0.5">
                              <span>Details</span>
                              <ChevronRight className="h-3 w-3" />
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 3. EXPLORER CURATORIAL METRICS GRID                                 */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <h3 className="font-display font-bold text-sm text-slate-900 mb-3">
                Curatorial Vital Metrics
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Favorites</span>
                    <Heart className="h-3 w-3 text-rose-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {savedCreationIds.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Saved works</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Following</span>
                    <Users className="h-3 w-3 text-indigo-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {followedCreators.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Artists & bands</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Attending</span>
                    <Ticket className="h-3 w-3 text-amber-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {attendingEventIds.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Event RSVPs</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-[10px] font-semibold">Collections</span>
                    <FolderPlus className="h-3 w-3 text-emerald-500" />
                  </div>
                  <div className="text-xl font-display font-black text-slate-900 mt-1">
                    {userCollections.length}
                  </div>
                  <div className="text-[10px] text-slate-400">Curated boards</div>
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 4. QUICK SAVED CREATIONS & AUDIO PREVIEWS TRAY                      */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-100 text-rose-800">
                    <Heart className="h-4 w-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Saved Favorites Tray
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  {savedCreationIds.length}
                </span>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {creations
                  .filter((c) => savedCreationIds.includes(c.id))
                  .slice(0, 3)
                  .map((cr) => (
                    <div
                      key={cr.id}
                      className="p-2.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={cr.mediaUrl}
                          alt={cr.title}
                          className="h-10 w-10 rounded-xl object-cover shrink-0 border border-slate-200"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {cr.title}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">
                            {cr.category} · {cr.style}
                          </div>
                        </div>
                      </div>

                      {cr.category === 'Music' && (
                        <button
                          onClick={() => handleAudioToggle(cr.id)}
                          className="p-1.5 rounded-lg bg-cyan-100 hover:bg-cyan-200 text-cyan-900 transition-colors"
                          title="Play preview"
                        >
                          {playingAudioId === cr.id ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 5. CURATED COLLECTIONS TRAY                                         */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">
                    <FolderPlus className="h-4 w-4" />
                  </div>
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    Curated Collections
                  </h3>
                </div>

                <button
                  onClick={() => setIsNewCollectionOpen(true)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors"
                  title="Create new collection"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 space-y-2.5">
                {userCollections.map((col) => (
                  <div
                    key={col.id}
                    className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-200 transition-all flex items-center justify-between"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {col.name}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {col.creationIds.length} items · Created {col.createdAt}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.origin);
                        showToast('Collection link copied!');
                      }}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* ------------------------------------------------------------------- */}
            {/* 6. PATRON SUPPORT & DIRECT APPRECIATION SHORTCUT                     */}
            {/* ------------------------------------------------------------------- */}
            <div className="rounded-3xl border border-slate-200/90 bg-gradient-to-br from-cyan-50/60 to-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 text-cyan-800 font-bold text-xs mb-2">
                <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                <span>Patron Appreciation</span>
              </div>
              <h4 className="font-display font-bold text-sm text-slate-900">
                Support Independent Indian Creators
              </h4>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Directly chat with followed practitioners in Bengaluru, RSVP to local events, or share portfolios to help artists thrive.
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                {followedCreators.slice(0, 4).map((cr) => (
                  <img
                    key={cr.id}
                    src={cr.avatar}
                    alt={cr.name}
                    onClick={() => openChatWithCreator(cr.id)}
                    className="h-8 w-8 rounded-xl object-cover border border-slate-200 cursor-pointer hover:scale-110 transition-transform shadow-2xs"
                    title={`Chat with ${cr.artistName}`}
                  />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MODALS (Create Collection)                                              */}
      {/* ========================================================================= */}
      {isNewCollectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <h3 className="font-display font-bold text-lg text-slate-900">
                Create New Art Collection
              </h3>
              <button
                onClick={() => setIsNewCollectionOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCollectionSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Collection Name <span className="text-cyan-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Monsoon Melodies, Contemporary Watercolours"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the aesthetic, mood or curatorial purpose of this collection..."
                  value={newColDesc}
                  onChange={(e) => setNewColDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-cyan-500 focus:outline-none text-xs text-slate-900 transition-colors resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsNewCollectionOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md shadow-cyan-500/20"
                >
                  Create Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* PRIME UPGRADE GATE MODAL (WhatsApp & Phone Block)              */}
      {/* ============================================================== */}
      {explorerPrimeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExplorerPrimeModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-amber-300 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 my-6 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/20">
                  <Crown className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                      Upgrade to Prime to Unlock Direct Contact
                    </h3>
                  </div>
                  <p className="text-xs text-amber-700 font-medium">
                    {explorerPrimeTrigger === 'whatsapp'
                      ? 'Direct WhatsApp Messaging is locked on Basic Tier'
                      : 'Verified Direct Phone Number is locked on Basic Tier'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setExplorerPrimeModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Explanation Banner */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Prime Exclusive Feature</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Direct WhatsApp messaging and unmasked verified phone lines are exclusive to <strong>Artistocean Prime</strong>.
                This maintains creator and patron privacy, prevents spam, and guarantees high-intent commission & booking discussions.
              </p>
            </div>

            {/* Feature Perks Grid */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                What Prime Unlocks:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <WhatsAppIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct WhatsApp</strong>
                    <span className="text-[11px] text-slate-500">1-on-1 instant mobile messaging with the creator</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-700 shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct Phone Calls</strong>
                    <span className="text-[11px] text-slate-500">Unmasked verified phone number for direct contact</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                    <Crown className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct Bookings</strong>
                    <span className="text-[11px] text-slate-500">0% platform commission on direct contracts</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Verified Patron Seal</strong>
                    <span className="text-[11px] text-slate-500">Priority inbox routing and trust verification</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleUpgradeFromExplorerGate}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 px-5 py-3 text-xs sm:text-sm font-bold text-neutral-950 transition-all shadow-lg shadow-amber-500/25 active:scale-[0.98] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 fill-neutral-950" />
                <span>Upgrade Profile to Prime for ₹499/year</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExplorerPrimeModalOpen(false);
                    setActiveModal('prime');
                  }}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  View All Prime Benefits
                </button>
                <button
                  type="button"
                  onClick={() => setExplorerPrimeModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Additional Art Discipline */}
      {addDisciplineModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-100 text-violet-700 shadow-2xs">
                  <Palette className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Add Art Discipline
                  </h3>
                  <p className="text-xs text-slate-500">
                    Select an Indian cultural discipline to automatically assign 3 new regional circles
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddDisciplineModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Available Indian Cultural Disciplines
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                {ALL_CULTURAL_DISCIPLINES.map((discipline) => {
                  const alreadyAdded = currentDisciplines.includes(discipline);
                  return (
                    <button
                      key={discipline}
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handleAddDiscipline(discipline)}
                      className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all ${
                        alreadyAdded
                          ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60'
                          : 'border-slate-200 hover:border-violet-500 hover:bg-violet-50/50 hover:shadow-xs text-slate-800 cursor-pointer active:scale-[0.98]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs block text-slate-900">
                          {discipline}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          +3 Regional Circles
                        </span>
                      </div>
                      {alreadyAdded ? (
                        <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          Added
                        </span>
                      ) : (
                        <div className="flex items-center justify-center h-6 w-6 rounded-lg bg-violet-100 text-violet-700 shadow-2xs">
                          <Plus className="h-3.5 w-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Currently assigned: <strong>{currentDisciplines.length} disciplines</strong> ({explorerCircles.length} circles)
              </span>
              <button
                type="button"
                onClick={() => setAddDisciplineModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
