import React, { useState, useEffect } from 'react';
import {
  User,
  MapPin,
  Share2,
  Copy,
  Printer,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Award,
  Users,
  MessageSquare,
  MessageCircle,
  FileText,
  Play,
  Pause,
  ArrowLeft,
  Lock,
  Mail,
  Phone,
  Heart,
  Eye,
  Compass,
  ArrowUpRight,
  SlidersHorizontal,
  UserPlus,
  UserCheck,
  Send,
  Check,
  BadgeCheck,
  X,
  Maximize2,
  Crown,
  LogIn,
  Layers,
  Calendar,
  Edit3,
} from 'lucide-react';
import {
  CreatorProfile,
  Creation,
  Post,
  ArtEvent,
  Circle,
  SocialLink,
  CreativeCategory,
} from '../types';
import { UserPersonaConfig } from '../utils/userPersona';
import { useApp } from '../context/AppContext';
import { getArtistOceanId } from '../utils/artistOceanId';
import { getDefaultAwardsForCreator } from './MyAwardsTab';
import { SocialIconsStrip, PlatformBrandIcon, getPlatformConfig } from './MySocialTab';
import { OceanWavesCanvas } from './OceanWavesCanvas';

import {
  getIndividualTierSealSrc,
  getVerificationSealSrc,
  isIndividualProfileForSeal,
} from './seals/MembershipSeal';

const getSealUrl = (src: string) => {
  if (!src) return '';
  if (src.endsWith('.svg')) {
    return `${src}${src.includes('?') ? '&' : '?'}v=transparent_seal_20261123`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}v=immut_seal_20261009`;
};

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.11 7.44C8.95 7.44 8.68 7.5 8.46 7.74C8.24 7.97 7.62 8.56 7.62 9.75C7.62 10.95 8.49 12.1 8.61 12.26C8.73 12.43 10.33 14.9 12.8 15.96C14.85 16.85 15.27 16.67 15.72 16.63C16.17 16.59 17.17 16.03 17.38 15.45C17.58 14.86 17.58 14.36 17.52 14.26C17.46 14.15 17.3 14.09 17.06 13.97C16.82 13.85 15.65 13.27 15.43 13.19C15.21 13.11 15.05 13.07 14.89 13.31C14.73 13.55 14.27 14.09 14.13 14.25C13.99 14.41 13.85 14.43 13.61 14.31C13.37 14.19 12.6 13.94 11.68 13.12C10.96 12.48 10.48 11.69 10.34 11.45C10.2 11.21 10.33 11.08 10.45 10.96C10.56 10.85 10.7 10.67 10.82 10.53C10.94 10.39 10.98 10.29 11.06 10.13C11.14 9.97 11.1 9.83 11.04 9.71C10.98 9.59 10.52 8.46 10.33 7.99C10.14 7.54 9.95 7.6 9.8 7.59C9.66 7.59 9.5 7.58 9.34 7.58L9.11 7.44Z" />
  </svg>
);

interface PublicProfileViewProps {
  creator: CreatorProfile;
  persona: UserPersonaConfig;
  registeredUserType: string;
  isArtist: boolean;
  isStudent: boolean;
  isExplorer: boolean;
  isPrime: boolean;
  isOwnProfile?: boolean;
  creations: Creation[];
  posts: Post[];
  events: ArtEvent[];
  socialLinks: SocialLink[];
  explorerCircles: Circle[];
  districtCircle?: Circle;
  stateCircle?: Circle;
  countryCircle?: Circle;
  createdBand?: CreatorProfile;
  onReturnToDetails?: () => void;
  onReturnToExplore?: () => void;
  onNavigateToCircle: (id: string, circle: Circle) => void;
  onNavigateToProfile: (id: string) => void;
  onGoToMusicBand?: () => void;
  showToast: (msg: string) => void;
}

export const PublicProfileView: React.FC<PublicProfileViewProps> = ({
  creator,
  registeredUserType,
  isArtist,
  isStudent,
  isExplorer,
  isPrime,
  isOwnProfile = false,
  creations,
  posts,
  socialLinks,
  explorerCircles,
  districtCircle,
  stateCircle,
  onReturnToDetails,
  onReturnToExplore,
  onNavigateToCircle,
  showToast,
}) => {
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [selectedShowcaseFilter, setSelectedShowcaseFilter] = useState<string>('All');
  const [activeSectionJump, setActiveSectionJump] = useState<string>('hero');
  const [lightboxMedia, setLightboxMedia] = useState<{ url: string; title: string; subtitle?: string } | null>(null);

  // Interactive Social Media Engagement States
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(() => creator.stats?.followersCount || 420);
  const [likedCreations, setLikedCreations] = useState<{ [id: string]: boolean }>({});
  const [creationLikeCounts, setCreationLikeCounts] = useState<{ [id: string]: number }>({});
  const [likedPosts, setLikedPosts] = useState<{ [id: string]: boolean }>({});
  const [postLikeCounts, setPostLikeCounts] = useState<{ [id: string]: number }>({});

  // Context for logged-in user level & auth modals
  const {
    activeProfile,
    currentUser,
    socialLinks: appSocialLinks,
    setActiveModal,
    upgradeToPrime,
    isViewerPrimeForChat,
    openDirectChatInbox,
    openDirectChatWithUser,
  } = useApp();

  // Direct Studio Contact & Communication State
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: 'Studio Collaboration & Commissions',
    message: '',
  });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [primeGateModalOpen, setPrimeGateModalOpen] = useState(false);
  const [primeGateTrigger, setPrimeGateTrigger] = useState<'phone' | 'whatsapp'>('phone');

  // Profile Login & Contact Viewing Restrictions
  const isLoggedOut = !currentUser;
  const viewerIsPrime = activeProfile?.tier === 'prime' || Boolean(currentUser?.isAdmin);
  const isTargetArtistOrStudent = creator.userType === 'Professional Artist' || creator.userType === 'Art Student';
  const canViewFullPhone = Boolean(currentUser) && (
    Boolean(isOwnProfile) ||
    viewerIsPrime ||
    (!isTargetArtistOrStudent)
  );
  const canDirectContactWhatsApp = canViewFullPhone;
  const canViewFullEmail = canViewFullPhone;
  const canViewSocials = canViewFullPhone;

  // Social media links resolved based on "My Profile" of the logged-in user level
  const loggedInUserSocials = React.useMemo(() => {
    if (!activeProfile?.id) return [];
    return appSocialLinks.filter((s) => s.creatorId === activeProfile.id);
  }, [appSocialLinks, activeProfile?.id]);

  const profileCreatorSocials = React.useMemo(() => {
    if (socialLinks && socialLinks.length > 0) return socialLinks;
    return appSocialLinks.filter((s) => s.creatorId === creator.id);
  }, [socialLinks, appSocialLinks, creator.id]);

  const effectiveSocialLinks = React.useMemo(() => {
    if (isOwnProfile || activeProfile?.id === creator.id) {
      return loggedInUserSocials.length > 0 ? loggedInUserSocials : profileCreatorSocials;
    }
    return profileCreatorSocials.length > 0 ? profileCreatorSocials : loggedInUserSocials;
  }, [isOwnProfile, activeProfile?.id, creator.id, loggedInUserSocials, profileCreatorSocials]);

  const rawDigits =
    (creator.mobileNumber || '').replace(/\D/g, '').slice(-10) ||
    (creator.id === 'creator-ashwini' ? '9980154321' : '9845012345');
  const fullPhoneDisplay = `+91 ${rawDigits.slice(0, 5)} ${rawDigits.slice(5)}`;
  const maskedPhoneDisplay = `+91 ${rawDigits.slice(0, 5)} •••••`;
  const creatorMobile = fullPhoneDisplay;
  const normalizedWhatsApp = `91${rawDigits}`;
  const creatorEmail = creator.email || `${(creator.artistName || creator.name).toLowerCase().replace(/[^a-z0-9]/g, '') || 'studio'}@artistocean.com`;
  const maskedEmailDisplay = `${creatorEmail.slice(0, 3)}••••@${creatorEmail.split('@')[1] || 'artistocean.com'}`;
  const whatsappUrl = `https://wa.me/${normalizedWhatsApp}?text=${encodeURIComponent(
    `Hello ${creator.artistName || creator.name}, I found your verified public profile on Artistocean and would like to connect!`
  )}`;

  const artistOceanId = getArtistOceanId(creator);
  const myCreations = creations.filter((cr) => cr.creatorId === creator.id);
  const myPosts = posts.filter((p) => p.creatorId === creator.id);
  const creatorAwards = getDefaultAwardsForCreator(creator);

  const isIndividualSealProfile = isIndividualProfileForSeal(creator.profileType, creator.userType);
  const isVerifiedAccount = creator.verificationStatus === 'verified';
  const verificationSealToUse = getVerificationSealSrc(creator.verificationStatus);
  const basicSealToUse = getIndividualTierSealSrc('basic', creator.userType, isExplorer);
  const primeSealToUse = getIndividualTierSealSrc('prime', creator.userType, isExplorer);
  const activeSealImg = getSealUrl(isPrime ? primeSealToUse : basicSealToUse);

  const currentDisciplines = Array.from(
    new Set(
      (creator.categories && creator.categories.length > 0
        ? creator.categories
        : [creator.primaryCategory || 'Visual Art']
      ).filter(Boolean)
    )
  ) as CreativeCategory[];

  const showcaseCategories = ['All', ...Array.from(new Set(myCreations.map((c) => c.category).filter(Boolean)))];

  const filteredCreations = selectedShowcaseFilter === 'All'
    ? myCreations
    : myCreations.filter((c) => c.category === selectedShowcaseFilter);

  const visualGalleryPool = React.useMemo(() => {
    const urls: { url: string; title: string; category: string }[] = [];
    myCreations.forEach((c) => {
      if (c.mediaUrl) {
        urls.push({ url: c.mediaUrl, title: c.title, category: c.category });
      }
      if (c.galleryPhotos) {
        c.galleryPhotos.forEach((gp, idx) => {
          urls.push({ url: gp, title: `${c.title} · Frame ${idx + 1}`, category: c.category });
        });
      }
    });
    myPosts.forEach((p) => {
      if (p.mediaUrl) {
        urls.push({ url: p.mediaUrl, title: 'Studio Dispatch', category: p.category || 'Dispatch' });
      }
    });
    explorerCircles.forEach((cir) => {
      if (cir.coverImage) {
        urls.push({ url: cir.coverImage, title: cir.name, category: 'Regional Guild' });
      }
    });
    if (creator.coverPhoto) {
      urls.push({ url: creator.coverPhoto, title: `${creator.artistName || creator.name} Studio`, category: 'Cover' });
    }
    if (creator.avatar) {
      urls.push({ url: creator.avatar, title: creator.artistName || creator.name, category: 'Portrait' });
    }
    if (urls.length > 0 && urls.length < 6) {
      const base = [...urls];
      while (urls.length < 6) {
        urls.push(...base);
      }
    }
    return urls.slice(0, 12);
  }, [myCreations, myPosts, explorerCircles, creator]);

  const primaryParallaxImage = visualGalleryPool[0]?.url || creator.coverPhoto || creator.avatar;
  const secondaryParallaxImage = visualGalleryPool[1]?.url || visualGalleryPool[0]?.url || creator.avatar;

  // Close Lightbox on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxMedia) {
        setLightboxMedia(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMedia]);

  const handleCopyPublicLink = () => {
    const url = `${window.location.origin}/#public-profile-${creator.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopiedLink(true);
    showToast('Public Profile link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(artistOceanId);
    }
    setCopiedId(true);
    showToast(`Permanent Artist Ocean ID copied: ${artistOceanId}`);
    setTimeout(() => setCopiedId(false), 2500);
  };

  const handlePrintProfile = () => {
    window.print();
  };

  const handleJumpToSection = (sectionId: string, navKey: string) => {
    setActiveSectionJump(navKey);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleFollow = () => {
    if (isLoggedOut) {
      showToast('Please log in to follow this creator.');
      setActiveModal('login');
      return;
    }
    if (isFollowing) {
      setIsFollowing(false);
      setFollowersCount((prev) => Math.max(0, prev - 1));
      showToast(`Unfollowed ${creator.artistName || creator.name}`);
    } else {
      setIsFollowing(true);
      setFollowersCount((prev) => prev + 1);
      showToast(`Now following ${creator.artistName || creator.name}!`);
    }
  };

  const handleToggleLikeCreation = (creationId: string, initialLikes: number) => {
    if (isLoggedOut) {
      showToast('Please log in to like creations.');
      setActiveModal('login');
      return;
    }
    const currentlyLiked = likedCreations[creationId] || false;
    const currentCount = creationLikeCounts[creationId] ?? initialLikes;

    if (currentlyLiked) {
      setLikedCreations((prev) => ({ ...prev, [creationId]: false }));
      setCreationLikeCounts((prev) => ({ ...prev, [creationId]: currentCount - 1 }));
    } else {
      setLikedCreations((prev) => ({ ...prev, [creationId]: true }));
      setCreationLikeCounts((prev) => ({ ...prev, [creationId]: currentCount + 1 }));
      showToast('Liked creation!');
    }
  };

  const handleToggleLikePost = (postId: string, initialLikes: number) => {
    if (isLoggedOut) {
      showToast('Please log in to like studio dispatches.');
      setActiveModal('login');
      return;
    }
    const currentlyLiked = likedPosts[postId] || false;
    const currentCount = postLikeCounts[postId] ?? initialLikes;

    if (currentlyLiked) {
      setLikedPosts((prev) => ({ ...prev, [postId]: false }));
      setPostLikeCounts((prev) => ({ ...prev, [postId]: currentCount - 1 }));
    } else {
      setLikedPosts((prev) => ({ ...prev, [postId]: true }));
      setPostLikeCounts((prev) => ({ ...prev, [postId]: currentCount + 1 }));
      showToast('Liked dispatch!');
    }
  };

  const handleToggleAudio = (creationId: string) => {
    if (playingAudioId === creationId) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(creationId);
      showToast('Playing audio track preview');
    }
  };

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggedOut) {
      showToast('Please log in to send a direct message to the studio.');
      setActiveModal('login');
      return;
    }
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      showToast('Please fill in your name, email, and message.');
      return;
    }
    setIsSubmittingContact(true);
    setTimeout(() => {
      setIsSubmittingContact(false);
      setContactSubmitted(true);
      showToast(`Inquiry sent directly to ${creator.artistName || creator.name}'s studio!`);
    }, 600);
  };

  const handleResetContact = () => {
    setContactForm({
      name: '',
      email: '',
      phone: '',
      inquiryType: 'Studio Collaboration & Commissions',
      message: '',
    });
    setContactSubmitted(false);
  };

  const handleWhatsAppClick = () => {
    if (isLoggedOut) {
      showToast('Please log in to connect with this creator on WhatsApp.');
      setActiveModal('login');
      return;
    }
    if (!canDirectContactWhatsApp) {
      setPrimeGateTrigger('whatsapp');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading to Prime.');
      return;
    }
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyPhone = () => {
    if (isLoggedOut) {
      showToast('Please log in to view and copy contact details.');
      setActiveModal('login');
      return;
    }
    if (!canViewFullPhone) {
      setPrimeGateTrigger('phone');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Full mobile number access requires upgrading to Prime.');
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(creatorMobile);
    }
    setCopiedPhone(true);
    showToast(`Phone number copied: ${creatorMobile}`);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleCopyEmail = () => {
    if (isLoggedOut) {
      showToast('Please log in to view and copy studio email.');
      setActiveModal('login');
      return;
    }
    if (!canViewFullEmail) {
      setPrimeGateTrigger('phone');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Viewing studio email requires upgrading to Prime.');
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(creatorEmail);
    }
    setCopiedEmail(true);
    showToast(`Email address copied: ${creatorEmail}`);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const locationString = [
    creator.locality || creator.cityVillage || creator.district,
    creator.state || 'Karnataka',
    creator.country || 'India',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      id="public-profile-landing"
      className="w-full min-h-screen bg-[#F8F6F1] text-slate-900 overflow-x-hidden animate-in fade-in duration-200"
    >
      {/* ========================================================================= */}
      {/* 1. HERO STAGE & MAIN IDENTITY CARD                                        */}
      {/* ========================================================================= */}
      <section
        id="landing-section-hero"
        className="relative w-full overflow-hidden bg-gradient-to-b from-[#F4F0E8] via-[#F8F6F1] to-[#F8F6F1] pt-6 pb-8 sm:pt-8 sm:pb-10 border-b border-stone-200/80"
      >
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
          {/* Top Utility Breadcrumb & Quick Actions Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 font-medium">
              {onReturnToDetails && isOwnProfile ? (
                <button
                  type="button"
                  onClick={onReturnToDetails}
                  className="ao-btn-stone inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Back to My Studio</span>
                </button>
              ) : onReturnToExplore ? (
                <button
                  type="button"
                  onClick={onReturnToExplore}
                  className="ao-btn-stone inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Explore Artists</span>
                </button>
              ) : null}

              <span className="hidden sm:inline text-stone-300" aria-hidden="true">|</span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[#0B556A] font-semibold">
                <Globe className="h-3.5 w-3.5 text-[#0B556A]" />
                <span>Official Public Portfolio</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPublicLink}
                className="ao-btn-stone inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Copy public profile link"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-[#0B556A]" />}
                <span>{copiedLink ? 'Link Copied' : 'Copy Link'}</span>
              </button>

              <button
                type="button"
                onClick={handlePrintProfile}
                className="ao-btn-stone hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Print or export Public Profile as PDF"
              >
                <Printer className="h-3.5 w-3.5 text-[#0B556A]" />
                <span>Print Profile</span>
              </button>
            </div>
          </div>

          {/* ===================================================================== */}
          {/* MAIN PUBLIC PROFILE CARD (Maritime Ocean Editorial Stage)             */}
          {/* ===================================================================== */}
          <div className="relative rounded-[24px] overflow-hidden bg-gradient-to-br from-[#0B1E38] via-[#0B3A54] to-[#0B556A] text-white onboarding-white-text border border-stone-200/30 shadow-2xl shadow-[#0B1E38]/15">
            <div className="ao-card-ribbon relative z-20" />
            {/* Subtle Ambient Wave Canvas */}
            <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-screen">
              <OceanWavesCanvas />
            </div>

            {/* Top Card Header Bar: Unboxed Identity Metadata & Permanent AO ID */}
            <div className="relative z-10 px-6 sm:px-8 lg:px-10 py-4 bg-cyan-900/35 border-b border-cyan-400/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2 text-cyan-50 font-medium">
                <span className="inline-flex items-center gap-1.5 font-bold text-white">
                  <CheckCircle2 className="h-4 w-4 text-cyan-200" />
                  <span>Verified {registeredUserType}</span>
                </span>
                <span aria-hidden="true" className="text-cyan-300/70">·</span>
                <span className="text-cyan-100">{creator.profileType || 'Individual Practitioner'}</span>
                <span aria-hidden="true" className="text-cyan-300/70">·</span>
                <span className="inline-flex items-center gap-1 text-cyan-100">
                  <MapPin className="h-3.5 w-3.5 text-cyan-200" />
                  <span>{locationString}</span>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-cyan-950/50 hover:bg-cyan-950/70 border border-cyan-300/40 text-white font-mono text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  title="Click to copy permanent Artist Ocean ID"
                >
                  <span className="text-cyan-200 font-sans font-semibold">AO ID:</span>
                  <span className="tracking-wider text-cyan-100">{artistOceanId}</span>
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-cyan-200" />
                  )}
                </button>
              </div>
            </div>

            {/* Main Card Body: 2-Column Split-Screen Editorial Layout */}
            <div className="relative z-10 p-6 sm:p-8 lg:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Left Column (7 cols): Typographic Hierarchy, Bio & Primary CTAs */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    {/* Discipline & Style Kicker (Unboxed with separators) */}
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-cyan-100 font-semibold">
                      <span className="text-white font-bold">
                        {creator.primaryCategory || 'Visual Art'}
                      </span>
                      {creator.artStyle && (
                        <>
                          <span aria-hidden="true" className="text-cyan-300">·</span>
                          <span>{creator.artStyle}</span>
                        </>
                      )}
                      {creator.joinedAt && (
                        <>
                          <span aria-hidden="true" className="text-cyan-300">·</span>
                          <span>Member since {creator.joinedAt}</span>
                        </>
                      )}
                    </div>

                    {/* Artist Moniker / Display Headline */}
                    <div className="space-y-1.5">
                      <h1
                        className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-4xl lg:text-5xl text-white tracking-wide leading-[1.12] drop-shadow-sm"
                        style={{
                          fontFamily: '"Fredericka the Great", cursive, serif',
                          textWrap: 'balance',
                        }}
                      >
                        {creator.artistName || creator.name}
                      </h1>

                      {creator.artistName && creator.name !== creator.artistName && (
                        <p className="text-xs sm:text-sm text-cyan-100 font-medium">
                          Registered Legal Name: <span className="text-white font-bold">{creator.name}</span>
                        </p>
                      )}
                    </div>

                    {/* Curatorial Lead Statement */}
                    <p className="text-sm sm:text-base text-cyan-50/95 leading-relaxed max-w-2xl font-normal">
                      {creator.bio ||
                        (isStudent
                          ? 'Fine Arts scholar exploring contemporary Indian aesthetics, traditional craft preservation, and modern regional studio experimentation.'
                          : isArtist
                          ? 'Master acoustic practitioner, composer, and multi-instrumentalist blending timeless heritage folk instruments with modern modular soundscapes.'
                          : 'Cultural patron and acoustic enthusiast fostering community connection and celebrating regional Indian art forms.')}
                    </p>

                    {/* Active Disciplines (Unboxed clean typography with separators) */}
                    <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-cyan-100">
                      <span className="text-cyan-200 font-semibold">Practice Areas:</span>
                      {currentDisciplines.map((cat, idx) => (
                        <React.Fragment key={cat}>
                          <span className="text-white font-bold">{cat}</span>
                          {idx < currentDisciplines.length - 1 && (
                            <span aria-hidden="true" className="text-cyan-300">·</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Primary Action Row */}
                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    {isLoggedOut && (
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-cyan-50 text-cyan-950 text-xs font-extrabold shadow-lg transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                        title="Log in via Mobile OTP to unlock full profile & contact access"
                      >
                        <LogIn className="h-4 w-4 text-cyan-700" />
                        <span>Profile Login</span>
                      </button>
                    )}

                    {!isOwnProfile && (
                      <button
                        type="button"
                        onClick={handleToggleFollow}
                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold shadow-lg transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                          isFollowing
                            ? 'bg-cyan-900/80 text-white border border-cyan-300/50 hover:bg-cyan-900'
                            : 'bg-white hover:bg-cyan-50 text-cyan-950'
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserCheck className="h-4 w-4 text-cyan-300" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-4 w-4 text-cyan-700" />
                            <span>Follow Artist</span>
                          </>
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleJumpToSection('landing-section-contact', 'contact')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-900/50 hover:bg-cyan-900/75 text-white border border-cyan-300/40 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Mail className="h-4 w-4 text-cyan-200" />
                      <span>Contact & Commissions</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleWhatsAppClick}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                      <span>WhatsApp Studio</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (isOwnProfile) {
                          openDirectChatInbox();
                        } else {
                          openDirectChatWithUser(creator.id);
                        }
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold shadow-md transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
                        isViewerPrimeForChat
                          ? 'bg-sky-400 hover:bg-sky-300 text-slate-950'
                          : 'bg-white/15 hover:bg-white/25 text-white onboarding-white-text border border-white/30'
                      }`}
                      title={
                        isViewerPrimeForChat
                          ? isOwnProfile
                            ? 'Open your Direct Chat Inbox'
                            : `Chat directly with ${creator.artistName || creator.name}`
                          : 'Prime Feature: Upgrade to Prime to initiate or participate in Direct Chat'
                      }
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>{isOwnProfile ? 'Chat Inbox' : 'Chat'}</span>
                      {!isViewerPrimeForChat && <Lock className="h-3.5 w-3.5 shrink-0 opacity-85" />}
                    </button>

                    {isOwnProfile && onReturnToDetails && (
                      <button
                        type="button"
                        onClick={onReturnToDetails}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit Studio Profile</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Column (5 cols): Portrait Showcase & Official Seal Medallion */}
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div
                    onClick={() =>
                      setLightboxMedia({
                        url: creator.avatar,
                        title: creator.artistName || creator.name,
                        subtitle: `${registeredUserType} · ${locationString}`,
                      })
                    }
                    className="group relative w-full h-full min-h-[260px] sm:min-h-[300px] rounded-2xl overflow-hidden bg-cyan-950 border-2 border-cyan-300/50 shadow-xl cursor-pointer"
                  >
                    <img
                      src={creator.avatar}
                      alt={creator.artistName || creator.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/85 via-cyan-950/20 to-transparent" />

                    {/* Top-right Lightbox Expand Affordance */}
                    <div className="absolute top-3.5 right-3.5 p-2 rounded-xl bg-cyan-950/70 text-cyan-100 border border-cyan-400/30 backdrop-blur-md opacity-90 group-hover:bg-white group-hover:text-cyan-950 transition-colors">
                      <Maximize2 className="h-4 w-4" />
                    </div>

                    {/* Bottom Overlay: Official Individual Seals (Tier + Verification) */}
                    {isIndividualSealProfile && (
                      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-3 p-3 rounded-xl bg-cyan-950/85 border border-cyan-400/40 backdrop-blur-md">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={activeSealImg}
                            alt={`${registeredUserType} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 object-contain rounded-full bg-white p-0.5 ring-2 ring-cyan-300 shrink-0"
                          />
                          <img
                            src={getSealUrl(verificationSealToUse)}
                            alt={isVerifiedAccount ? 'Artist Ocean Verified Seal' : 'Verification in Progress Seal'}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 object-contain rounded-full bg-white p-0.5 ring-2 ring-emerald-300 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-extrabold text-white block truncate">
                              {registeredUserType} {isPrime ? 'Prime Seal' : 'Basic Seal'}
                            </span>
                            <span className="text-xs text-cyan-200 block truncate">
                              {isVerifiedAccount ? 'Verified Member · ArtistOcean' : 'Verification in Progress'}
                            </span>
                          </div>
                        </div>
                        <BadgeCheck className="h-5 w-5 text-cyan-300 shrink-0" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Quantitative KPI Strip Below the Hero Split */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-cyan-400/30 bg-cyan-900/45 border-t border-cyan-400/30 backdrop-blur-md">
              <div className="px-6 py-4 text-center sm:text-left">
                <div className="text-xs text-cyan-200 font-medium">Followers & Patrons</div>
                <div className="font-mono font-extrabold text-xl sm:text-2xl text-white tabular-nums mt-0.5">
                  {followersCount.toLocaleString()}
                </div>
              </div>
              <div className="px-6 py-4 text-center sm:text-left">
                <div className="text-xs text-cyan-200 font-medium">Published Creations</div>
                <div className="font-mono font-extrabold text-xl sm:text-2xl text-white tabular-nums mt-0.5">
                  {myCreations.length}
                </div>
              </div>
              <div className="px-6 py-4 text-center sm:text-left">
                <div className="text-xs text-cyan-200 font-medium">Regional Guilds</div>
                <div className="font-mono font-extrabold text-xl sm:text-2xl text-white tabular-nums mt-0.5">
                  {explorerCircles.length}
                </div>
              </div>
              <div className="px-6 py-4 text-center sm:text-left">
                <div className="text-xs text-cyan-200 font-medium">Creative Practice</div>
                <div className="font-mono font-extrabold text-xl sm:text-2xl text-white tabular-nums mt-0.5">
                  {creator.experienceYears || 5} Years
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. STICKY CYAN SECTION QUICK-JUMP BAR                                     */}
      {/* ========================================================================= */}
      <div className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-cyan-200/80 shadow-2xs">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 py-2.5 flex items-center justify-between gap-4 overflow-x-auto scrollbar-none">
          <div className="flex items-center gap-1.5">
            {!isExplorer && myCreations.length > 0 && (
              <button
                type="button"
                onClick={() => handleJumpToSection('landing-section-showcase', 'showcase')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSectionJump === 'showcase'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
                }`}
              >
                01. Showcase ({myCreations.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => handleJumpToSection('landing-section-bio', 'bio')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeSectionJump === 'bio'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
              }`}
            >
              02. Biography & Fact Sheet
            </button>
            {myPosts.length > 0 && (
              <button
                type="button"
                onClick={() => handleJumpToSection('landing-section-posts', 'posts')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeSectionJump === 'posts'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
                }`}
              >
                03. Studio Dispatches ({myPosts.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => handleJumpToSection('landing-section-circles', 'circles')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeSectionJump === 'circles'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
              }`}
            >
              04. Circles & Honors
            </button>
            <button
              type="button"
              onClick={() => handleJumpToSection('landing-section-credentials', 'credentials')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeSectionJump === 'credentials'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
              }`}
            >
              05. Official Registry
            </button>
            <button
              type="button"
              onClick={() => handleJumpToSection('landing-section-contact', 'contact')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeSectionJump === 'contact'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-700 hover:bg-cyan-50 hover:text-cyan-800'
              }`}
            >
              06. Contact & Socials
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-cyan-800 font-mono font-bold shrink-0">
            <span>{artistOceanId}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN PUBLIC PROFILE CONTENT SECTIONS (Cohesive Cyan & Crisp White)     */}
      {/* ========================================================================= */}
      <main className="w-full">
        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 01: CREATIVE SHOWCASE & PORTFOLIO CATALOG                       */}
        {/* ----------------------------------------------------------------------- */}
        {!isExplorer && myCreations.length > 0 && (
          <section
            id="landing-section-showcase"
            className="w-full py-10 sm:py-14 bg-white border-b border-cyan-100"
          >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
              {/* Section Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-cyan-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700">
                    <span className="font-mono">01.</span>
                    <span>Selected Works & Portfolio Catalog</span>
                    <span aria-hidden="true">·</span>
                    <span>{myCreations.length} Published Works</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide leading-tight"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Creative Showcase & Original Works
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                    Original productions, acoustic recordings, and studio works published by {creator.artistName || creator.name}. Click any work to inspect in fullscreen.
                  </p>
                </div>

                {/* Interactive Category Filter Segmented Controls */}
                {showcaseCategories.length > 1 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none p-1.5 rounded-2xl bg-cyan-50/90 border border-cyan-200/80 shrink-0">
                    {showcaseCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedShowcaseFilter(cat)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedShowcaseFilter === cat
                            ? 'bg-cyan-600 text-white shadow-xs'
                            : 'text-cyan-900 hover:bg-cyan-100/70'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Media-First Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredCreations.map((creation, idx) => {
                  const isAudioPlaying = playingAudioId === creation.id;
                  const isLiked = likedCreations[creation.id] || false;
                  const likes = creationLikeCounts[creation.id] ?? (creation.likesCount || 42);
                  const isFeaturedWide = idx === 0 && filteredCreations.length >= 3;

                  return (
                    <article
                      key={creation.id}
                      className={`group rounded-2xl border border-cyan-200/80 bg-white hover:border-cyan-400 overflow-hidden transition-all duration-200 shadow-xs hover:shadow-xl flex flex-col justify-between ${
                        isFeaturedWide ? 'md:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      <div>
                        {/* Media Viewport */}
                        <div
                          className={`relative w-full overflow-hidden bg-cyan-950 ${
                            isFeaturedWide ? 'aspect-[16/9] sm:aspect-[21/9]' : 'aspect-[4/3]'
                          }`}
                        >
                          <img
                            src={creation.mediaUrl}
                            alt={creation.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />

                          {/* Top Metadata Overlay */}
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-white font-semibold">
                            <span className="px-3 py-1 rounded-lg bg-cyan-950/80 border border-cyan-400/30 backdrop-blur-md">
                              {creation.category}
                              {creation.year ? ` · ${creation.year}` : ''}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                setLightboxMedia({
                                  url: creation.mediaUrl,
                                  title: creation.title,
                                  subtitle: `${creation.category} · ${creation.style || ''} · ${creation.year || ''}`,
                                })
                              }
                              className="p-2 rounded-lg bg-cyan-950/80 hover:bg-cyan-500 hover:text-slate-950 text-white border border-cyan-400/30 backdrop-blur-md transition-colors cursor-pointer"
                              title="Open Fullscreen Lightbox"
                            >
                              <Maximize2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {/* Audio Play Overlay if Audio Creation */}
                          {(creation.mediaType === 'audio' || creation.audioUrl) && (
                            <button
                              type="button"
                              onClick={() => handleToggleAudio(creation.id)}
                              className="absolute inset-0 bg-slate-950/35 hover:bg-slate-950/20 flex items-center justify-center text-white transition-all cursor-pointer"
                              title={isAudioPlaying ? 'Pause Audio Preview' : 'Play Audio Preview'}
                            >
                              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-400 text-slate-950 shadow-2xl group-hover:scale-110 transition-transform">
                                {isAudioPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-0.5" />}
                              </span>
                            </button>
                          )}
                        </div>

                        {/* Content Body */}
                        <div className="p-6 space-y-2.5">
                          <h3 className="font-display font-bold text-lg text-slate-900 group-hover:text-cyan-700 transition-colors">
                            {creation.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                            {creation.description}
                          </p>

                          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-cyan-800 font-medium">
                            {creation.style && <span>{creation.style}</span>}
                            {creation.dimensions && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{creation.dimensions}</span>
                              </>
                            )}
                            {creation.duration && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{creation.duration}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="px-6 py-3.5 bg-cyan-50/60 border-t border-cyan-100 flex items-center justify-between text-xs text-slate-600 font-medium">
                        <button
                          type="button"
                          onClick={() => handleToggleLikeCreation(creation.id, creation.likesCount || 42)}
                          className={`flex items-center gap-1.5 font-bold transition-all cursor-pointer active:scale-95 ${
                            isLiked ? 'text-rose-600' : 'text-cyan-900 hover:text-cyan-700'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-cyan-600'}`} />
                          <span className="tabular-nums">{likes} Likes</span>
                        </button>

                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-slate-500 text-xs font-mono tabular-nums">
                            <Eye className="h-3.5 w-3.5 text-cyan-600" />
                            <span>{((creation.likesCount || 30) * 12).toLocaleString()} views</span>
                          </span>

                          {creation.externalUrl && (
                            <a
                              href={creation.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-cyan-700 hover:text-cyan-900 transition-colors"
                            >
                              <span>Explore</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 02: BIOGRAPHY, CURATORIAL STATEMENT & CYAN STUDIO FACT SHEET    */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-bio"
          className="w-full py-10 sm:py-14 bg-gradient-to-br from-cyan-50/90 via-sky-50/75 to-teal-50/80 border-b border-cyan-200/80"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-cyan-200/80">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                  <span className="font-mono">02.</span>
                  <span>Curatorial Statement & Studio Practice</span>
                  <span aria-hidden="true">·</span>
                  <span>Verified Record</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Biography & Artistic Philosophy
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Verified artistic background, philosophical editorial statement, and studio credentials.
                </p>
              </div>
            </div>

            {/* 12-Col Split: Left Visual Stack + Center Editorial Statement + Right Cyan Studio Fact Sheet */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left 4 cols: Clean Dual-Frame Visual Gallery Card */}
              <div className="lg:col-span-4 flex flex-col gap-4 justify-between">
                <div
                  onClick={() =>
                    setLightboxMedia({
                      url: secondaryParallaxImage,
                      title: `${creator.artistName || creator.name} · Studio Archive`,
                    })
                  }
                  className="group relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-cyan-200 bg-cyan-950 shadow-md cursor-pointer"
                >
                  <img
                    src={secondaryParallaxImage}
                    alt={creator.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-cyan-950/75 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-3.5 right-3.5 text-xs font-bold text-white truncate">
                    Studio Practice & Archive
                  </span>
                </div>

                {visualGalleryPool.length > 2 && (
                  <div className="grid grid-cols-3 gap-3">
                    {visualGalleryPool.slice(0, 3).map((item, idx) => (
                      <div
                        key={`bio-thumb-${idx}`}
                        onClick={() =>
                          setLightboxMedia({
                            url: item.url,
                            title: item.title,
                            subtitle: item.category,
                          })
                        }
                        className="group relative aspect-square rounded-xl overflow-hidden border border-cyan-200 bg-cyan-950 cursor-pointer shadow-2xs"
                      >
                        <img
                          src={item.url}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Center 5 cols: Editorial Biography Card */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-white border border-cyan-200/90 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="space-y-4">
                  <div className="text-xs font-bold text-cyan-700">
                    Artist Statement & Monograph
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                    {creator.bio ||
                      (isStudent
                        ? 'Visual Arts apprentice and fine arts scholar. Focused on botanical printmaking, traditional tempera layering on handmade bark paper, and natural pigment extraction from regional flora.'
                        : isArtist
                        ? 'Professional composer, acoustic multi-instrumentalist, and sonic archivist with years of dedicated practice in Bengaluru, India. Blends vintage acoustic sitar, tanpura, and rustic Kannada folk traditions with modular ambient soundscapes.'
                        : 'Dedicated cultural patron, gallery collector, and acoustic enthusiast exploring contemporary Indian visual arts, acoustic folk traditions, and regional theatre craft across India.')}
                  </p>

                  <div className="pt-4 border-t border-cyan-100 space-y-1.5 text-xs sm:text-sm">
                    <div className="font-bold text-cyan-900">Artistic Philosophy</div>
                    <p className="text-slate-600 leading-relaxed">
                      {isStudent
                        ? 'Rooted in heritage craft preservation through contemporary studio experimentation.'
                        : isArtist
                        ? 'Preserving indigenous acoustics through modern experimental recordings and folk collaboration.'
                        : 'Celebrating indigenous creativity and fostering sustainable patronage for regional grassroots artists.'}
                    </p>
                  </div>
                </div>

                {creator.professionalServices && (
                  <div className="p-4 rounded-xl bg-cyan-50/90 border border-cyan-200/80 text-xs sm:text-sm">
                    <span className="font-bold text-cyan-950 block mb-1">
                      Professional Services & Commissions
                    </span>
                    <p className="text-cyan-900 leading-relaxed">
                      {creator.professionalServices}
                    </p>
                  </div>
                )}
              </div>

              {/* Right 3 cols: Cyan Studio Fact Sheet */}
              <div className="lg:col-span-3 rounded-2xl bg-gradient-to-br from-cyan-700 via-cyan-600 to-teal-700 text-white p-6 flex flex-col justify-between shadow-lg border border-cyan-400/40 text-xs space-y-5">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-cyan-400/30">
                    <span className="font-display font-bold text-white text-sm">
                      Studio Fact Sheet
                    </span>
                    <BadgeCheck className="h-4 w-4 text-cyan-200" />
                  </div>
                  <div className="flex justify-between gap-2 text-cyan-100">
                    <span>Persona</span>
                    <strong className="text-white font-bold text-right">{registeredUserType}</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-cyan-100">
                    <span>Primary Discipline</span>
                    <strong className="text-white font-bold text-right">{creator.primaryCategory || 'Visual Art'}</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-cyan-100">
                    <span>Experience</span>
                    <strong className="text-white font-bold font-mono tabular-nums">{creator.experienceYears || 5} Years</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-cyan-100">
                    <span>Base Territory</span>
                    <strong className="text-white font-bold text-right">{creator.state || 'Karnataka'}, India</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-cyan-100">
                    <span>Seal Status</span>
                    <strong className="text-cyan-100 font-bold text-right">{isPrime ? 'Prime Verified' : 'Basic Verified'}</strong>
                  </div>
                </div>

                <div className="pt-3 border-t border-cyan-400/30 flex items-center justify-between text-xs text-cyan-100">
                  <span>Ocean ID</span>
                  <span className="font-mono font-black text-white">{artistOceanId}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 03: STUDIO DISPATCHES & BROADCAST STREAM                        */}
        {/* ----------------------------------------------------------------------- */}
        {myPosts.length > 0 && (
          <section
            id="landing-section-posts"
            className="w-full py-10 sm:py-14 bg-white border-b border-cyan-100"
          >
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-cyan-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-700">
                    <span className="font-mono">03.</span>
                    <span>Public Broadcast Stream</span>
                    <span aria-hidden="true">·</span>
                    <span>{myPosts.length} Dispatches</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide leading-tight"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Studio Updates & Reflections
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                    Recent dispatches, community reflections, and studio announcements shared by {creator.artistName || creator.name}.
                  </p>
                </div>
              </div>

              {/* Post Stream Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {myPosts.map((post) => {
                  const isLiked = likedPosts[post.id] || false;
                  const likes = postLikeCounts[post.id] ?? (post.likesCount || 0);

                  return (
                    <article
                      key={post.id}
                      className="rounded-2xl border border-cyan-200/80 bg-cyan-50/25 hover:bg-white hover:border-cyan-400 p-6 sm:p-7 space-y-4 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Post Author Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              src={creator.avatar}
                              alt={creator.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-xl object-cover border border-cyan-200"
                            />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-display font-bold text-sm text-slate-900 leading-tight">
                                  {creator.artistName || creator.name}
                                </span>
                                <BadgeCheck className="h-3.5 w-3.5 text-cyan-600" />
                              </div>
                              <div className="text-xs text-slate-500">
                                <span>{post.postType ? post.postType : 'Studio Update'}</span>
                                <span aria-hidden="true"> · </span>
                                <span className="font-mono">{post.createdAt || 'Recent'}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                          {post.text}
                        </p>

                        {post.mediaUrl && (
                          <div
                            onClick={() =>
                              setLightboxMedia({
                                url: post.mediaUrl!,
                                title: `${creator.artistName || creator.name} · Dispatch`,
                                subtitle: post.text,
                              })
                            }
                            className="group relative rounded-xl overflow-hidden border border-cyan-200 aspect-video bg-cyan-950 cursor-pointer"
                          >
                            <img
                              src={post.mediaUrl}
                              alt="Post attachment"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-3 right-3 p-2 rounded-lg bg-cyan-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <Maximize2 className="h-3.5 w-3.5" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Social Post Engagement Row */}
                      <div className="pt-3.5 border-t border-cyan-100 flex items-center justify-between text-xs text-slate-600 font-semibold">
                        <button
                          type="button"
                          onClick={() => handleToggleLikePost(post.id, post.likesCount || 0)}
                          className={`flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                            isLiked ? 'text-rose-600 font-bold' : 'text-cyan-900 hover:text-cyan-700'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-cyan-600'}`} />
                          <span className="tabular-nums">{likes} Likes</span>
                        </button>

                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1 text-slate-500 tabular-nums">
                            <MessageSquare className="h-3.5 w-3.5 text-cyan-600" />
                            <span>{post.commentsCount ?? post.comments?.length ?? 0} Comments</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              if (navigator.clipboard) {
                                navigator.clipboard.writeText(`${window.location.origin}/#post-${post.id}`);
                              }
                              showToast('Copied link to dispatch!');
                            }}
                            className="text-cyan-700 hover:text-cyan-900 cursor-pointer"
                            title="Share post"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 04: REGIONAL CIRCLES, CULTURAL GUILDS & HONORS                  */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-circles"
          className="w-full py-10 sm:py-14 bg-gradient-to-br from-cyan-50/80 via-sky-50/60 to-teal-50/70 border-b border-cyan-200/80"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10">
            {/* Sub-block A: Regional Circles */}
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-cyan-200/80">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                    <span className="font-mono">04.</span>
                    <span>Regional Chapters & Collectives</span>
                    <span aria-hidden="true">·</span>
                    <span>{explorerCircles.length} Active Guilds</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Regional Circles & Cultural Guilds
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {explorerCircles.map((circle) => {
                  const isDistrict = districtCircle && circle.id === districtCircle.id;
                  const isState = stateCircle && circle.id === stateCircle.id;
                  const tierName = isDistrict ? 'District Chapter' : isState ? 'State Guild' : 'National Guild';

                  return (
                    <div
                      key={circle.id}
                      onClick={() => onNavigateToCircle(circle.id, circle)}
                      className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-white hover:bg-cyan-50/60 border border-cyan-200/90 hover:border-cyan-400 transition-all cursor-pointer group shadow-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={circle.coverImage}
                          alt={circle.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 rounded-xl object-cover shrink-0 border border-cyan-200 group-hover:scale-105 transition-transform"
                        />
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-semibold text-cyan-700">
                            {tierName} · {circle.category}
                          </div>
                          <h3 className="font-display font-bold text-sm text-slate-900 group-hover:text-cyan-700 truncate transition-colors">
                            {circle.name}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-xs font-mono text-cyan-800 font-bold tabular-nums shrink-0">
                        <Users className="h-3.5 w-3.5 text-cyan-600" />
                        <span>{circle.memberCount.toLocaleString()}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-cyan-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sub-block B: Honors & Citations */}
            {creatorAwards.length > 0 && (
              <div id="landing-section-awards" className="space-y-5 pt-4">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-cyan-200/80">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                      <span>Cultural Accolades</span>
                      <span aria-hidden="true">·</span>
                      <span>{creatorAwards.length} Documented Honors</span>
                    </div>
                    <h3
                      className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide"
                      style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                    >
                      Honors, Citations & Recognitions
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {creatorAwards.map((award) => (
                    <div
                      key={award.id}
                      className="rounded-2xl border border-cyan-200/90 bg-white p-6 space-y-4 shadow-xs hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="text-xs font-mono font-bold text-cyan-700 tabular-nums">
                            Conferred {award.awardedYear}
                          </div>
                          <h4 className="font-display font-bold text-lg text-slate-900">
                            {award.awardName}
                          </h4>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {award.awardDescription}
                          </p>
                        </div>
                        <Award className="h-6 w-6 text-cyan-600 shrink-0" />
                      </div>

                      {award.awardPhotos && award.awardPhotos.length > 0 && (
                        <div className="flex items-center gap-3 overflow-x-auto pt-2">
                          {award.awardPhotos.map((photo, pIdx) => (
                            <img
                              key={pIdx}
                              src={photo}
                              alt={award.awardName}
                              referrerPolicy="no-referrer"
                              onClick={() =>
                                setLightboxMedia({
                                  url: photo,
                                  title: award.awardName,
                                  subtitle: `Awarded ${award.awardedYear}`,
                                })
                              }
                              className="h-20 w-32 object-cover rounded-xl border border-cyan-200 shrink-0 shadow-2xs hover:scale-105 transition-transform cursor-pointer"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 05: OFFICIAL VERIFICATION REGISTRY RECORD                       */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-credentials"
          className="w-full py-10 sm:py-14 bg-white border-b border-cyan-100"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-cyan-100">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-700">
                  <span className="font-mono">05.</span>
                  <span>Central Ledger Record</span>
                  <span aria-hidden="true">·</span>
                  <span>Authenticated Identity</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Official Verification Registry Record
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Registered identity credentials verified on the ArtistOcean cultural network.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-cyan-200/90 bg-white shadow-xs overflow-hidden">
              <div className="px-6 py-3.5 bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-700 text-white flex items-center justify-between text-xs font-bold">
                <span>Verified Identity Specification</span>
                <span className="font-mono">{artistOceanId}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <tbody className="divide-y divide-cyan-100">
                    <tr className="bg-cyan-50/40">
                      <td className="py-3.5 px-6 font-semibold text-slate-600 w-1/3">Permanent Artist Ocean ID</td>
                      <td className="py-3.5 px-6 font-mono font-black text-cyan-800 tabular-nums">
                        <span className="inline-flex items-center gap-2">
                          <span>{artistOceanId}</span>
                          <button
                            type="button"
                            onClick={handleCopyId}
                            className="p-1 rounded-md hover:bg-cyan-100 text-cyan-700 transition-colors cursor-pointer"
                            title="Copy AO ID"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-semibold text-slate-600">Registered Artist Name</td>
                      <td className="py-3.5 px-6 font-bold text-slate-900">{creator.artistName || creator.name}</td>
                    </tr>
                    <tr className="bg-cyan-50/40">
                      <td className="py-3.5 px-6 font-semibold text-slate-600">Authorized User Persona</td>
                      <td className="py-3.5 px-6 font-bold text-slate-900">{registeredUserType}</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-semibold text-slate-600">Primary Discipline</td>
                      <td className="py-3.5 px-6 text-cyan-900 font-semibold">{creator.primaryCategory || 'Visual Art'}</td>
                    </tr>
                    <tr className="bg-cyan-50/40">
                      <td className="py-3.5 px-6 font-semibold text-slate-600">Regional Affiliation</td>
                      <td className="py-3.5 px-6 text-slate-800 font-medium">{locationString}</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-6 font-semibold text-slate-600">Membership Tier & Seal</td>
                      <td className="py-3.5 px-6 font-bold text-cyan-800">
                        {isPrime ? 'Prime Verified Tier (Gold Star Seal)' : 'Verified Standard Seal'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 06: DIRECT STUDIO CONTACT, HOTLINES & SOCIAL CHANNELS (Cyan)    */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-contact"
          className="w-full pt-10 sm:pt-14 pb-0 bg-gradient-to-br from-cyan-50/90 via-sky-50/80 to-teal-50/90 border-b border-cyan-200/80"
        >
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-cyan-200/80">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                  <span className="font-mono">06.</span>
                  <span>Direct Communication Hub</span>
                  <span aria-hidden="true">·</span>
                  <span>Verified Creator Channels</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Studio Contact & Direct Inquiries
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Reach out directly to {creator.artistName || creator.name} for studio collaborations, commissions, bookings, or inquiries.
                </p>
              </div>
            </div>

            {/* 2-Column Layout: Left = Studio Hotlines, Right = Direct Message Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* LEFT COLUMN (5 cols): Direct Hotlines & Location */}
              <div className="lg:col-span-5 rounded-2xl bg-white border border-cyan-200/90 p-6 shadow-xs space-y-4 text-left">
                <div className="space-y-1 pb-3 border-b border-cyan-100">
                  <span className="text-xs font-bold text-cyan-700 font-mono">
                    06.A · Direct Hotlines & Location
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Studio Hotlines & In-Person Visits
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Connect directly with {creator.artistName || creator.name} via verified direct lines, WhatsApp, or arrange studio visits.
                  </p>
                </div>

                {/* Primary WhatsApp Hotline Action */}
                <button
                  type="button"
                  onClick={handleWhatsAppClick}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-sm active:scale-[0.99] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <WhatsAppIcon className="h-5 w-5 shrink-0" />
                    <div className="text-left">
                      <span className="block leading-tight font-extrabold">
                        {canDirectContactWhatsApp
                          ? 'Chat on WhatsApp'
                          : isLoggedOut
                          ? 'Chat on WhatsApp (Login Required)'
                          : 'Chat on WhatsApp (Prime Feature)'}
                      </span>
                      <span className="text-xs text-cyan-100 font-normal">
                        {canDirectContactWhatsApp
                          ? 'Direct studio hotline'
                          : isLoggedOut
                          ? 'Log in via Mobile OTP to unlock contact'
                          : 'Upgrade to Prime to message directly'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums">
                    <span>{canDirectContactWhatsApp ? fullPhoneDisplay : maskedPhoneDisplay}</span>
                    {canDirectContactWhatsApp ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-cyan-200" />
                    )}
                  </div>
                </button>

                {/* Direct Phone & Email Hotlines */}
                <div className="space-y-2.5">
                  {/* Phone Hotline */}
                  <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-cyan-50/60 border border-cyan-200/70">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-cyan-600 text-white flex items-center justify-center shrink-0">
                        <Phone className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-cyan-900">
                            Mobile Hotline
                          </span>
                          {!canViewFullPhone && (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-800">
                              · {isLoggedOut ? 'Login Required' : 'Prime'}
                            </span>
                          )}
                        </div>
                        {canViewFullPhone ? (
                          <a
                            href={`tel:+91${rawDigits}`}
                            className="font-mono font-bold text-xs text-slate-900 hover:text-cyan-700 transition-colors truncate block tabular-nums"
                          >
                            {fullPhoneDisplay}
                          </a>
                        ) : (
                          <span className="font-mono font-bold text-xs text-slate-700 select-none truncate block tabular-nums">
                            {maskedPhoneDisplay}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {canViewFullPhone ? (
                        <>
                          <a
                            href={`tel:+91${rawDigits}`}
                            className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs transition-colors"
                          >
                            Call
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyPhone}
                            className="p-1.5 rounded-lg hover:bg-cyan-100 text-cyan-700 transition-colors cursor-pointer"
                            title="Copy mobile number"
                          >
                            {copiedPhone ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </>
                      ) : isLoggedOut ? (
                        <button
                          type="button"
                          onClick={() => {
                            showToast('Please log in to view contact details.');
                            setActiveModal('login');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Login</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPrimeGateTrigger('phone');
                            setPrimeGateModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Upgrade</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Studio Email Hotline */}
                  <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-cyan-50/60 border border-cyan-200/70">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0">
                        <Mail className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-cyan-900">
                            Studio Email
                          </span>
                          {!canViewFullEmail && (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-800">
                              · {isLoggedOut ? 'Login Required' : 'Prime'}
                            </span>
                          )}
                        </div>
                        {canViewFullEmail ? (
                          <a
                            href={`mailto:${creatorEmail}`}
                            className="font-mono font-bold text-xs text-slate-900 hover:text-cyan-700 transition-colors truncate block max-w-[200px]"
                            title={creatorEmail}
                          >
                            {creatorEmail}
                          </a>
                        ) : (
                          <span className="font-mono font-bold text-xs text-slate-700 select-none truncate block max-w-[200px]">
                            {maskedEmailDisplay}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {canViewFullEmail ? (
                        <>
                          <a
                            href={`mailto:${creatorEmail}`}
                            className="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors"
                          >
                            Email
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="p-1.5 rounded-lg hover:bg-cyan-100 text-cyan-700 transition-colors cursor-pointer"
                            title="Copy email address"
                          >
                            {copiedEmail ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            showToast('Please log in to view studio email.');
                            setActiveModal('login');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white font-bold text-xs transition-colors cursor-pointer"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Login</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Studio Base Location */}
                <div className="pt-3 border-t border-cyan-100 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                    <span>
                      <strong>Studio Base:</strong> {locationString}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-cyan-800">
                    Verified Studio
                  </span>
                </div>
              </div>

              {/* RIGHT COLUMN (7 cols): Direct Studio Message / Inquiry Form */}
              <div className="lg:col-span-7 rounded-2xl bg-white border border-cyan-200/90 p-6 sm:p-8 shadow-xs space-y-4 text-left">
                <div className="space-y-1 pb-3 border-b border-cyan-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-700 font-mono">
                      06.B · Direct Studio Inquiry
                    </span>
                    <span className="text-xs text-slate-400">
                      * Required fields
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Send a Direct Message to Studio
                  </h3>
                  <p className="text-xs text-slate-600">
                    Inquiries and commission briefs are delivered straight to {creator.artistName || creator.name}&apos;s verified studio inbox.
                  </p>
                </div>

                {isLoggedOut ? (
                  <div className="p-6 rounded-xl bg-cyan-50/70 border border-cyan-200 text-center space-y-4">
                    <div className="h-11 w-11 mx-auto rounded-xl bg-cyan-600 text-white flex items-center justify-center">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h4 className="font-display font-bold text-base text-slate-900">
                        Profile Login Required to Send Studio Inquiries
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        To protect {creator.artistName || creator.name}&apos;s studio from spam and verify sender authenticity, please log in with your registered Mobile OTP before sending a direct inquiry.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>Profile Login via Mobile OTP</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModal('onboarding')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-cyan-50 text-cyan-900 border border-cyan-300 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Create Free Account</span>
                      </button>
                    </div>
                  </div>
                ) : contactSubmitted ? (
                  <div className="p-6 rounded-xl bg-cyan-50/80 border border-cyan-200 text-center space-y-3 animate-in fade-in duration-200">
                    <div className="h-11 w-11 mx-auto rounded-full bg-cyan-600 text-white flex items-center justify-center">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-base text-slate-900">
                        Inquiry Delivered Directly to {creator.artistName || creator.name}
                      </h3>
                      <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                        Your inquiry regarding <strong>{contactForm.inquiryType}</strong> has been logged in the studio ledger. {creator.artistName || creator.name} will respond to <strong>{contactForm.email}</strong> shortly.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetContact}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-95"
                    >
                      <span>Send Another Inquiry</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitContact} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <User className="h-3 w-3 text-cyan-600" />
                          <span>Name / Organization *</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="Your name or organization"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-50/40 border border-cyan-200 focus:bg-white focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <Mail className="h-3 w-3 text-cyan-600" />
                          <span>Email Address *</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="you@domain.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-50/40 border border-cyan-200 focus:bg-white focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <Phone className="h-3 w-3 text-cyan-600" />
                          <span>Mobile / WhatsApp</span>
                        </label>
                        <input
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-50/40 border border-cyan-200 focus:bg-white focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                          <SlidersHorizontal className="h-3 w-3 text-cyan-600" />
                          <span>Inquiry Category</span>
                        </label>
                        <select
                          value={contactForm.inquiryType}
                          onChange={(e) => setContactForm({ ...contactForm, inquiryType: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-50/40 border border-cyan-200 focus:bg-white focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 text-xs text-slate-900 outline-none transition-colors cursor-pointer"
                        >
                          <option value="Studio Collaboration & Commissions">Studio Collaboration & Commissions</option>
                          <option value="Exhibition & Performance Booking">Exhibition & Performance Booking</option>
                          <option value="Art Acquisition & Purchase">Art Acquisition & Purchase</option>
                          <option value="Media, Press & Interview Inquiries">Media, Press & Interview Inquiries</option>
                          <option value="Regional Guild / Collective Collaboration">Regional Guild / Collective Collaboration</option>
                          <option value="General Inquiries & Patrons">General Inquiries & Patrons</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                        <FileText className="h-3 w-3 text-cyan-600" />
                        <span>Inquiry Message *</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder={`Describe your project, commission details, timeline, or message for ${creator.artistName || creator.name}...`}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-cyan-50/40 border border-cyan-200 focus:bg-white focus:border-cyan-600 focus:ring-2 focus:ring-cyan-500/20 text-xs text-slate-900 outline-none transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                      <span className="text-xs text-slate-500 flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-cyan-600 shrink-0" />
                        <span>Delivered straight to verified creator ledger inbox</span>
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmittingContact}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmittingContact ? (
                          <span>Sending Message...</span>
                        ) : (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Send Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* SUB-SECTION 06.C: CONNECTED SOCIAL MEDIA CHANNELS */}
          <div className="w-full mt-10 pt-8 pb-12 border-t border-cyan-200/80 bg-white/70">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cyan-100">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                    <Globe className="h-4 w-4 text-cyan-600" />
                    <span>06.C · Connected Social Media Channels</span>
                    <span aria-hidden="true">·</span>
                    <span>{effectiveSocialLinks.length} Active</span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Official Social Networks & External Portfolios
                  </h3>
                </div>
                {effectiveSocialLinks.length > 0 && !isLoggedOut && (
                  <SocialIconsStrip creatorSocials={effectiveSocialLinks} />
                )}
              </div>

              {effectiveSocialLinks.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
                  {effectiveSocialLinks.map((item) => {
                    const config = getPlatformConfig(item.platform);
                    const maskedHandle = item.handle
                      ? `${item.handle.slice(0, 3)}••••`
                      : `••••`;
                    return (
                      <a
                        key={item.id}
                        href={!canViewSocials ? '#upgrade-required' : item.url}
                        target={!canViewSocials ? undefined : '_blank'}
                        rel={!canViewSocials ? undefined : 'noopener noreferrer'}
                        onClick={(e) => {
                          if (isLoggedOut) {
                            e.preventDefault();
                            showToast('Please log in to connect with this creator on social channels.');
                            setActiveModal('login');
                          } else if (!canViewSocials) {
                            e.preventDefault();
                            setPrimeGateTrigger('phone');
                            setPrimeGateModalOpen(true);
                            showToast('Prime Feature: Viewing direct creator social links requires upgrading to Prime.');
                          }
                        }}
                        className="group flex flex-col justify-between p-3.5 rounded-xl bg-white hover:bg-cyan-50/50 border border-cyan-200/80 hover:border-cyan-400 hover:shadow-xs transition-all duration-150 cursor-pointer text-slate-800 text-left"
                        title={
                          isLoggedOut
                            ? `Log in to open ${config.name}`
                            : !canViewSocials
                            ? `Prime Feature: Viewing social links requires upgrading to Prime`
                            : `Open ${config.name} (${item.handle || item.url})`
                        }
                      >
                        <div className="flex items-center justify-between mb-2.5">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-2xs"
                            style={{ backgroundColor: config.brandBg, color: config.brandColor }}
                          >
                            <PlatformBrandIcon platform={item.platform} className="h-4 w-4" />
                          </span>
                          {!canViewSocials ? (
                            <Lock className="h-3.5 w-3.5 text-amber-600" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 text-cyan-500 group-hover:text-cyan-700 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold block truncate group-hover:text-cyan-800">
                            {config.name}
                          </span>
                          <span className="text-xs text-slate-500 font-mono block truncate">
                            {!canViewSocials ? maskedHandle : item.handle || item.label || config.shortName}
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-500 bg-cyan-50/40 rounded-xl border border-dashed border-cyan-200">
                  No social media channels linked in My Profile yet.
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ========================================================================= */}
      {/* 4. CYAN OCEANIC LANDING FOOTER                                            */}
      {/* ========================================================================= */}
      <footer className="relative w-full overflow-hidden bg-gradient-to-r from-cyan-950 via-cyan-900 to-teal-950 text-white py-12 sm:py-16 border-t border-cyan-800">
        <div className="absolute inset-0 opacity-15 pointer-events-none mix-blend-screen">
          <OceanWavesCanvas />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 font-display font-bold text-base sm:text-lg text-white">
            <ShieldCheck className="h-5 w-5 text-cyan-300" />
            <span>Official ArtistOcean Verified Public Profile</span>
          </div>
          <p className="text-xs sm:text-sm text-cyan-100/80 max-w-xl mx-auto leading-relaxed">
            This public portfolio provides verified transparency into {creator.artistName || creator.name}&apos;s creative practice, catalog, and regional guild memberships.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {onReturnToExplore && (
              <button
                type="button"
                onClick={onReturnToExplore}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-extrabold transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Explore Artists Directory</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-cyan-400/30 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span>Back to Top ↑</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 5. FULLSCREEN HIGH-RESOLUTION IMAGE LIGHTBOX MODAL                        */}
      {/* ========================================================================= */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-150"
          onClick={() => setLightboxMedia(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxMedia(null)}
            className="fixed top-6 right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
            title="Close Lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            className="max-w-5xl w-full space-y-4 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rounded-2xl overflow-hidden border border-cyan-400/30 bg-slate-900 shadow-2xl max-h-[78vh] flex items-center justify-center">
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.title}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
            <div className="space-y-1 text-white">
              <h3 className="font-display font-bold text-lg">{lightboxMedia.title}</h3>
              {lightboxMedia.subtitle && (
                <p className="text-xs text-cyan-200 max-w-2xl mx-auto line-clamp-2">
                  {lightboxMedia.subtitle}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. PRIME UPGRADE GATE MODAL FOR PROTECTED PHONE & WHATSAPP CONTACT        */}
      {/* ========================================================================= */}
      {primeGateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-md rounded-3xl bg-white border-2 border-cyan-300 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-700 via-cyan-600 to-teal-600 px-6 py-5 text-white relative">
              <button
                type="button"
                onClick={() => setPrimeGateModalOpen(false)}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner shrink-0">
                  <Crown className="h-6 w-6 text-white" />
                </div>
                <div className="text-left">
                  <span className="text-xs font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-md">
                    Prime Exclusive Access
                  </span>
                  <h3 className="text-lg font-display font-bold mt-1">
                    {primeGateTrigger === 'whatsapp'
                      ? 'Unlock Direct WhatsApp Contact'
                      : 'Unlock Full Phone Number'}
                  </h3>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5 text-left">
              <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-900">Creator Contact</span>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-md border border-cyan-200 tabular-nums">
                    {maskedPhoneDisplay}
                  </span>
                </div>
                <p className="text-xs text-cyan-900 leading-relaxed">
                  To protect creator privacy and ensure high-trust studio collaborations, viewing full 10-digit mobile numbers and initiating direct WhatsApp messages is reserved for{' '}
                  <strong className="font-bold">Artistocean Prime</strong> members.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-slate-500">
                  What You Unlock with Prime (₹100 / month)
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                    <span>View unmasked mobile numbers across all verified creators</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                    <span>One-click direct WhatsApp messaging with artists & bands</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-cyan-600 shrink-0" />
                    <span>Official Prime Seal Badge & unlimited portfolio showcases</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    upgradeToPrime(activeProfile?.id || creator.id);
                    setPrimeGateModalOpen(false);
                    showToast('Congratulations! Upgraded to Prime — Full contact details unlocked!');
                  }}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Upgrade to Prime Now (₹100/mo)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrimeGateModalOpen(false);
                    setActiveModal('prime');
                  }}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold transition-colors cursor-pointer"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
