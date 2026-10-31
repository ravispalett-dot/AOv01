import React, { useState, useEffect } from 'react';
import {
  User,
  Music,
  MapPin,
  Calendar,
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
  FileText,
  ExternalLink,
  Play,
  Pause,
  ArrowLeft,
  CalendarDays,
  Lock,
  ChevronDown,
  Mail,
  Phone,
  Bookmark,
  Heart,
  Eye,
  Compass,
  ArrowUpRight,
  SlidersHorizontal,
  Layers,
  UserPlus,
  UserCheck,
  Send,
  Check,
  BadgeCheck,
  Hash,
  Flame,
  Volume2,
  X,
  Maximize2,
  Crown,
  LogIn,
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

// Authentic Seal JPG assets
import verifiedJpg from '../assets/seals/verified.jpg';
import primeSealJpg from '../assets/seals/art-explorer-prime.jpg';
import basicSealJpg from '../assets/seals/art-explorer-basic.jpg';
import basicArtExplorerJpg from '../assets/seals/basic-art-explorer.jpg';
import verifiedBadgeGenericJpg from '../assets/seals/verified.jpg';
import primeSealGenericJpg from '../assets/seals/art-explorer-prime.jpg';
import basicSealGenericJpg from '../assets/seals/art-explorer-basic.jpg';

const getSealUrl = (src: string) => {
  if (!src) return '';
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
  persona,
  registeredUserType,
  isArtist,
  isStudent,
  isExplorer,
  isPrime,
  isOwnProfile = false,
  creations,
  posts,
  events,
  socialLinks,
  explorerCircles,
  districtCircle,
  stateCircle,
  countryCircle,
  createdBand,
  onReturnToDetails,
  onReturnToExplore,
  onNavigateToCircle,
  onNavigateToProfile,
  onGoToMusicBand,
  showToast,
}) => {
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [selectedShowcaseFilter, setSelectedShowcaseFilter] = useState<string>('All');
  const [scrollY, setScrollY] = useState(0);
  const [lightboxMedia, setLightboxMedia] = useState<{ url: string; title: string; subtitle?: string } | null>(null);

  // Interactive Social Media Engagement States
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(() => creator.stats?.followersCount || 420);
  const [likedCreations, setLikedCreations] = useState<{ [id: string]: boolean }>({});
  const [creationLikeCounts, setCreationLikeCounts] = useState<{ [id: string]: number }>({});
  const [likedPosts, setLikedPosts] = useState<{ [id: string]: boolean }>({});
  const [postLikeCounts, setPostLikeCounts] = useState<{ [id: string]: number }>({});

  // Context for logged-in user level & auth modals
  const { activeProfile, currentUser, socialLinks: appSocialLinks, setActiveModal, upgradeToPrime } = useApp();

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

  // Profile Login & Contact Viewing Restrictions (matching earlier restrictions in ArtExplorerProfile)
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

  // Social media links resolved based on "My Profile" of the logged-in user level:
  const loggedInUserSocials = React.useMemo(() => {
    if (!activeProfile?.id) return [];
    return appSocialLinks.filter((s) => s.creatorId === activeProfile.id);
  }, [appSocialLinks, activeProfile?.id]);

  const profileCreatorSocials = React.useMemo(() => {
    if (socialLinks && socialLinks.length > 0) return socialLinks;
    return appSocialLinks.filter((s) => s.creatorId === creator.id);
  }, [socialLinks, appSocialLinks, creator.id]);

  // If viewing own profile or activeProfile matches creator, strictly use logged in user's "My Profile" social links.
  // When viewing another profile, use creator's registered socials or fallback to loggedInUserSocials.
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

  const basicSealToUse = isExplorer ? basicArtExplorerJpg : basicSealGenericJpg;
  const primeSealToUse = isExplorer ? primeSealJpg : primeSealGenericJpg;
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

  // Gather rich visual pool for Parallax Galleries & Backdrops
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
    // Ensure at least 6 items by cycling if needed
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
  const tertiaryParallaxImage = visualGalleryPool[2]?.url || visualGalleryPool[0]?.url || creator.avatar;

  // Smooth Parallax Offset Tracker
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  return (
    <div id="public-profile-landing" className="w-full text-slate-900 overflow-x-hidden animate-in fade-in duration-300">
      {/* ========================================================================= */}
      {/* 0. PROFILE LOGIN GATE BANNER FOR NON-LOGGED-IN VISITORS                   */}
      {/* ========================================================================= */}
      {isLoggedOut && (
        <div className="w-full bg-gradient-to-r from-indigo-950 via-purple-900 to-slate-950 text-white border-b border-purple-500/30 px-4 sm:px-8 lg:px-12 py-3 shadow-md">
          <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="h-8 w-8 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-white flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span>Guest Visitor Mode — Profile Login Required for Direct Contact & Interactive Actions</span>
                  <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Protected Contact
                  </span>
                </p>
                <p className="text-[11px] text-purple-200">
                  Log in with your Mobile OTP to follow {creator.artistName || creator.name}, send direct studio inquiries, and unlock verified contact channels.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal('login')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Profile Login (Mobile OTP)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveModal('onboarding')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5 text-cyan-300" />
                <span>Create Account</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. FULL-BLEED CINEMATIC HERO BANNER WITH PARALLAX ART MOSAIC              */}
      {/* ========================================================================= */}
      <section className="relative w-full overflow-hidden bg-slate-950 text-white pt-6 pb-8 sm:pt-8 sm:pb-10 border-b border-slate-800 shadow-xl">
        {/* Layer 1: Parallax Fixed Image Backdrop */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed opacity-25 scale-105 pointer-events-none"
          style={{
            backgroundImage: `url(${primaryParallaxImage})`,
            transform: `translate3d(0, ${scrollY * 0.18}px, 0) scale(1.08)`,
          }}
        />

        {/* Layer 2: Floating Diagonal Parallax Art Tiles in Background */}
        <div
          className="hidden xl:flex absolute -right-12 -top-10 bottom-0 w-1/2 gap-4 opacity-20 pointer-events-none select-none overflow-hidden"
          style={{
            transform: `translate3d(0, ${-scrollY * 0.12}px, 0) rotate(-6deg)`,
          }}
        >
          <div className="flex flex-col gap-4 w-48">
            {visualGalleryPool.slice(0, 3).map((item, idx) => (
              <img
                key={`hero-p1-${idx}`}
                src={item.url}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover rounded-2xl border border-white/20 shadow-2xl"
              />
            ))}
          </div>
          <div
            className="flex flex-col gap-4 w-48 pt-8"
            style={{ transform: `translate3d(0, ${scrollY * 0.2}px, 0)` }}
          >
            {visualGalleryPool.slice(2, 5).map((item, idx) => (
              <img
                key={`hero-p2-${idx}`}
                src={item.url}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-36 object-cover rounded-2xl border border-white/20 shadow-2xl"
              />
            ))}
          </div>
        </div>

        {/* Layer 3: Dynamic Canvas Ambient Waves + Scrim Gradient */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/75 pointer-events-none" />
        <div className="absolute inset-0 opacity-20 pointer-events-none mix-blend-screen">
          <OceanWavesCanvas />
        </div>

        {/* Ambient Color Glows */}
        <div
          className="absolute -top-20 right-1/4 w-96 h-96 rounded-full blur-3xl opacity-35 pointer-events-none"
          style={{ backgroundColor: persona.mainColor }}
        />
        <div className="absolute -bottom-20 left-10 w-80 h-80 rounded-full blur-3xl opacity-25 pointer-events-none bg-cyan-500" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
          {/* Top Identity Status Line */}
          <div className="flex flex-wrap items-center gap-2.5 mb-3 text-xs">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider shadow-sm border"
              style={{
                backgroundColor: persona.badgeBg,
                borderColor: persona.badgeBorder,
                color: persona.badgeText,
              }}
            >
              <CheckCircle2 className="h-3 w-3" />
              <span>Verified {registeredUserType}</span>
            </span>

            <span className="text-slate-500">·</span>
            <span className="text-slate-300 font-semibold">{creator.profileType || 'Individual Practitioner'}</span>
            <span className="text-slate-500">·</span>

            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-mono font-bold text-xs cursor-pointer transition-colors"
              title="Click to copy permanent Artist Ocean ID"
            >
              <span className="text-slate-400 font-sans">AO ID:</span>
              <span>{artistOceanId}</span>
              {copiedId ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 text-amber-400" />}
            </button>
          </div>

          {/* Hero Grid: Left Social Branded Identity + Right Compact Visual Avatar Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left Content (8 cols) */}
            <div className="lg:col-span-8 space-y-3.5">
              <div className="space-y-1">
                <h1
                  className="fredericka-the-great-regular hero-banner-title hero-banner-font font-fredericka text-3xl sm:text-4xl md:text-5xl tracking-wide text-cyan-300 leading-tight drop-shadow-[0_4px_24px_rgba(6,182,212,0.45)]"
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
                    {creator.artistName || creator.name}
                  </span>
                </h1>

                {creator.artistName && creator.name !== creator.artistName && (
                  <p className="text-xs sm:text-sm text-slate-400 font-medium">
                    Legal Identity: <span className="text-slate-200">{creator.name}</span>
                  </p>
                )}
              </div>

              {/* Unboxed Metadata Line */}
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-300">
                <span className="font-bold text-amber-300">
                  {creator.artStyle || `${creator.primaryCategory} Creative Practitioner`}
                </span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="inline-flex items-center gap-1 text-slate-200 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                  <span>{[creator.locality || creator.district, creator.state, creator.country].filter(Boolean).join(', ')}</span>
                </span>
                {creator.experienceYears ? (
                  <>
                    <span aria-hidden="true" className="text-slate-600">·</span>
                    <span className="text-slate-300 font-mono text-xs tabular-nums">
                      {creator.experienceYears} Years Practice
                    </span>
                  </>
                ) : null}
              </div>

              {/* Bio Excerpt */}
              <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-3xl italic font-serif line-clamp-2">
                "{creator.bio ||
                  (isStudent
                    ? 'Fine Arts scholar exploring contemporary Indian aesthetics, traditional craft preservation, and modern regional studio experimentation.'
                    : isArtist
                    ? 'Master acoustic practitioner, composer, and multi-instrumentalist blending timeless heritage folk instruments with modern modular soundscapes.'
                    : 'Cultural patron and acoustic enthusiast fostering community connection and celebrating regional Indian art forms.')}"
              </p>

              {/* Disciplines Line */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span className="text-slate-400 font-semibold">Disciplines:</span>
                {currentDisciplines.map((cat, idx) => (
                  <React.Fragment key={cat}>
                    <span className="text-cyan-300 font-bold">{cat}</span>
                    {idx < currentDisciplines.length - 1 && <span aria-hidden="true" className="text-slate-600">·</span>}
                  </React.Fragment>
                ))}
              </div>

              {/* Social CTA & Quick Interaction Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isLoggedOut && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('login')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-lg shadow-amber-400/25 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                    title="Log in via Mobile OTP to unlock full profile & contact access"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Profile Login</span>
                  </button>
                )}

                {!isOwnProfile && (
                  <button
                    type="button"
                    onClick={handleToggleFollow}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black shadow-lg transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0 ${
                      isFollowing
                        ? 'bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700'
                        : 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 shadow-cyan-400/25'
                    }`}
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Follow Artist</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyPublicLink}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                  title="Copy public profile link"
                >
                  <Copy className="h-3.5 w-3.5 text-cyan-300" />
                  <span>{copiedLink ? 'Copied Link!' : 'Share Profile'}</span>
                </button>

                {createdBand && onGoToMusicBand && (
                  <button
                    type="button"
                    onClick={onGoToMusicBand}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-cyan-500/25 transition-all cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                  >
                    <Music className="h-3.5 w-3.5" />
                    <span>View Music Band: {createdBand.name}</span>
                  </button>
                )}

                {isOwnProfile && onReturnToDetails && (
                  <button
                    type="button"
                    onClick={onReturnToDetails}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                    title="Go to private profile management"
                  >
                    <span>Edit Studio</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('landing-section-contact');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500/30 to-rose-500/30 hover:from-purple-500/40 hover:to-rose-500/40 text-purple-200 border border-purple-400/30 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
                  title="Jump to direct contact section"
                >
                  <Mail className="h-3.5 w-3.5 text-purple-300" />
                  <span>Contact & Socials</span>
                </button>
              </div>
            </div>

            {/* Right Visual Card (4 cols) - Compact Parallax Frame */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-end">
              <div className="relative group w-full max-w-[290px] rounded-3xl p-2.5 bg-gradient-to-b from-white/15 via-white/5 to-transparent border border-white/20 backdrop-blur-xl shadow-2xl">
                <div
                  onClick={() =>
                    setLightboxMedia({
                      url: creator.avatar,
                      title: creator.artistName || creator.name,
                      subtitle: `${registeredUserType} · ${creator.state || 'India'}`,
                    })
                  }
                  className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-900 border border-white/20 cursor-pointer"
                >
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />

                  <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 bg-slate-950/90 border border-white/20 p-1.5 rounded-2xl backdrop-blur-md shadow-xl">
                    <img
                      src={activeSealImg}
                      alt="Seal"
                      referrerPolicy="no-referrer"
                      className="h-8 w-8 object-contain rounded-full bg-white ring-2 ring-white/50"
                    />
                    <div className="pr-1.5">
                      <span className="text-[10px] font-bold block text-white leading-tight">
                        {isPrime ? 'Prime Seal' : 'Basic Seal'}
                      </span>
                      <span className="text-[9px] font-semibold text-emerald-400 block leading-tight">
                        Verified Authenticity
                      </span>
                    </div>
                  </div>
                </div>

                {/* Social Media Metrics Counters */}
                <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2.5 border-t border-white/10 text-center">
                  <div>
                    <div className="font-mono font-black text-sm text-white tabular-nums">
                      {followersCount.toLocaleString()}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">
                      Followers
                    </div>
                  </div>
                  <div>
                    <div className="font-mono font-black text-sm text-cyan-300 tabular-nums">
                      {myCreations.length}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">
                      Creations
                    </div>
                  </div>
                  <div>
                    <div className="font-mono font-black text-sm text-amber-300 tabular-nums">
                      {explorerCircles.length}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400">
                      Guilds
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FULL-BLEED ALTERNATING COLORFUL LIGHT SECTIONS & PARALLAX GALLERIES   */}
      {/* ========================================================================= */}
      <main className="w-full">

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 01: CREATIVE SHOWCASE (Full-Bleed Luminous Aqua & Sky Tint)     */}
        {/* ----------------------------------------------------------------------- */}
        {!isExplorer && myCreations.length > 0 && (
          <section
            id="landing-section-showcase"
            className="relative w-full py-8 sm:py-10 overflow-hidden bg-gradient-to-br from-cyan-50/95 via-sky-50/85 to-indigo-50/90 border-b border-cyan-200/70"
          >
            {/* Parallax Background Art Wash */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.07] pointer-events-none mix-blend-multiply"
              style={{
                backgroundImage: `url(${secondaryParallaxImage})`,
              }}
            />

            {/* Floating Parallax Side Art Accents */}
            <div
              className="hidden 2xl:block absolute -left-16 top-20 w-56 h-72 rounded-3xl overflow-hidden shadow-2xl border-4 border-white/80 opacity-35 pointer-events-none"
              style={{
                transform: `translate3d(0, ${(scrollY - 300) * -0.1}px, 0) rotate(-6deg)`,
              }}
            >
              <img
                src={primaryParallaxImage}
                alt=""
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Soft Ambient Orbs */}
            <div className="absolute -top-24 right-10 w-96 h-96 rounded-full bg-cyan-300/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 left-1/4 w-96 h-96 rounded-full bg-indigo-300/20 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
              {/* Section Header */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-cyan-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-cyan-800">
                    <span className="font-mono font-black text-cyan-600">01.</span>
                    <span>Showcase & Portfolio Catalog</span>
                    <span aria-hidden="true">·</span>
                    <span>{myCreations.length} Works</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Creative Showcase & Original Works
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
                    Original productions, acoustic recordings, and studio artifacts published by {creator.artistName || creator.name}. Click any work to inspect in fullscreen.
                  </p>
                </div>

                {/* Interactive Category Filter Segmented Controls */}
                {showcaseCategories.length > 1 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none p-1.5 rounded-2xl bg-white/80 backdrop-blur-md border border-cyan-200/80 shadow-xs shrink-0">
                    {showcaseCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedShowcaseFilter(cat)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                          selectedShowcaseFilter === cat
                            ? 'bg-cyan-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-950 hover:bg-cyan-50/70'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Showcase Bento & Parallax Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredCreations.map((creation, idx) => {
                  const isAudioPlaying = playingAudioId === creation.id;
                  const isLiked = likedCreations[creation.id] || false;
                  const likes = creationLikeCounts[creation.id] ?? (creation.likesCount || 42);
                  const isFeaturedWide = idx === 0 && filteredCreations.length >= 3;

                  return (
                    <article
                      key={creation.id}
                      className={`group rounded-3xl border border-white/90 bg-white/90 backdrop-blur-md hover:bg-white overflow-hidden transition-all duration-300 shadow-md hover:shadow-2xl flex flex-col justify-between ${
                        isFeaturedWide ? 'md:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      <div>
                        {/* Parallax Media Viewport */}
                        <div
                          className={`relative w-full overflow-hidden bg-slate-950 ${
                            isFeaturedWide ? 'aspect-[16/9] sm:aspect-[21/9]' : 'aspect-[4/3]'
                          }`}
                        >
                          <img
                            src={creation.mediaUrl}
                            alt={creation.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/15 to-transparent" />

                          {/* Top Metadata Overlay */}
                          <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between text-xs text-white font-semibold">
                            <span className="px-3 py-1 rounded-xl bg-slate-950/75 backdrop-blur-md">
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
                              className="p-2 rounded-xl bg-slate-950/75 hover:bg-cyan-500 hover:text-slate-950 text-white backdrop-blur-md transition-colors cursor-pointer"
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

                          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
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

                      {/* Card Footer: Social Media Interaction Bar */}
                      <div className="px-6 py-3.5 bg-cyan-50/50 border-t border-cyan-100/80 flex items-center justify-between text-xs text-slate-600 font-medium">
                        <button
                          type="button"
                          onClick={() => handleToggleLikeCreation(creation.id, creation.likesCount || 42)}
                          className={`flex items-center gap-1.5 font-bold transition-all cursor-pointer active:scale-95 ${
                            isLiked ? 'text-rose-600' : 'text-slate-700 hover:text-slate-950'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                          <span className="tabular-nums">{likes} Likes</span>
                        </button>

                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 text-slate-500 text-xs font-mono tabular-nums">
                            <Eye className="h-3.5 w-3.5" />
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
        {/* PARALLAX VISUAL INTERLUDE 01: Full-Bleed Floating Art Ribbon            */}
        {/* ----------------------------------------------------------------------- */}
        <div className="relative w-full py-8 sm:py-10 min-h-[190px] overflow-hidden bg-slate-950 border-b border-amber-200/60 select-none">
          {/* Deep Fixed Parallax Image Layer */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed opacity-45 scale-110"
            style={{
              backgroundImage: `url(${primaryParallaxImage})`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/60 to-slate-950/90" />

          {/* Multi-Speed Horizontal Parallax Image Strip */}
          <div
            className="relative z-10 h-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 flex items-center justify-between gap-8"
          >
            <div className="max-w-lg space-y-2 text-white">
              <div className="text-xs font-bold text-cyan-300">
                Visual Panorama · {creator.artistName || creator.name}
              </div>
              <p className="font-serif italic text-base sm:text-xl text-white leading-snug">
                "Every creation is a living bridge between regional cultural memory and contemporary artistic expression."
              </p>
              <div className="text-xs text-slate-300">
                {creator.artStyle || creator.primaryCategory} · {creator.state || 'Karnataka'}, India
              </div>
            </div>

            {/* Parallax Floating Frames */}
            <div className="hidden md:flex items-center gap-4">
              {visualGalleryPool.slice(0, 3).map((img, i) => (
                <div
                  key={`interlude-1-${i}`}
                  onClick={() => setLightboxMedia({ url: img.url, title: img.title, subtitle: img.category })}
                  className="relative w-40 lg:w-48 aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white/30 shadow-2xl cursor-pointer group"
                  style={{
                    transform: `translate3d(0, ${((scrollY - 600) * (i % 2 === 0 ? -0.08 : 0.08))}px, 0) rotate(${i === 1 ? '3deg' : '-3deg'})`,
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2.5 right-2.5 text-[10px] font-bold text-white truncate">
                    {img.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 02: BIOGRAPHY & STATEMENT (Full-Bleed Warm Amber, Peach & Rose) */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-bio"
          className="relative w-full py-8 sm:py-10 overflow-hidden bg-gradient-to-br from-amber-50/95 via-orange-50/85 to-rose-50/90 border-b border-amber-200/70"
        >
          {/* Parallax Background Texture */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.06] pointer-events-none mix-blend-multiply"
            style={{
              backgroundImage: `url(${tertiaryParallaxImage})`,
            }}
          />

          {/* Soft Warm Radial Glows */}
          <div className="absolute -top-24 left-10 w-96 h-96 rounded-full bg-amber-300/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 right-10 w-96 h-96 rounded-full bg-rose-300/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-amber-200/80">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                  <span className="font-mono font-black text-amber-700">02.</span>
                  <span>Curatorial Statement & Studio Practice</span>
                  <span aria-hidden="true">·</span>
                  <span>Archived Record</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Biography & Artistic Philosophy
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 max-w-2xl">
                  Verified artistic background, philosophical editorial statement, and studio credentials.
                </p>
              </div>
            </div>

            {/* 12-Col Split: Left Parallax Image Collage + Center Editorial Statement + Right Fact Sheet */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left 4 cols: Interactive Multi-Layer Parallax Visual Stack */}
              <div className="lg:col-span-4 relative min-h-[320px] flex items-center justify-center">
                {/* Back Parallax Frame */}
                <div
                  onClick={() =>
                    setLightboxMedia({
                      url: secondaryParallaxImage,
                      title: `${creator.artistName || creator.name} · Studio Archive`,
                    })
                  }
                  className="w-4/5 aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border-4 border-white cursor-pointer"
                  style={{
                    transform: `translate3d(-12px, ${Math.max(-25, Math.min(25, (scrollY - 900) * -0.06))}px, 0) rotate(-3deg)`,
                  }}
                >
                  <img
                    src={secondaryParallaxImage}
                    alt={creator.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>

                {/* Front Overlapping Parallax Portrait Frame */}
                <div
                  onClick={() =>
                    setLightboxMedia({
                      url: creator.avatar,
                      title: creator.artistName || creator.name,
                    })
                  }
                  className="absolute bottom-2 right-2 w-3/5 aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white cursor-pointer bg-slate-900"
                  style={{
                    transform: `translate3d(0, ${Math.max(-30, Math.min(30, (scrollY - 900) * 0.08))}px, 0) rotate(2deg)`,
                  }}
                >
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-bold text-white truncate">
                    {creator.artistName || creator.name}
                  </span>
                </div>
              </div>

              {/* Center 5 cols: Editorial Biography Card */}
              <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-white/90 backdrop-blur-md border border-white p-6 sm:p-8 shadow-md space-y-6">
                <div className="space-y-4">
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed italic font-serif">
                    "{creator.bio ||
                      (isStudent
                        ? 'Visual Arts apprentice and fine arts scholar. Focused on botanical printmaking, traditional tempera layering on handmade bark paper, and natural pigment extraction from regional flora.'
                        : isArtist
                        ? 'Professional composer, acoustic multi-instrumentalist, and sonic archivist with years of dedicated practice in Bengaluru, India. Blends vintage acoustic sitar, tanpura, and rustic Kannada folk traditions with modular ambient soundscapes.'
                        : 'Dedicated cultural patron, gallery collector, and acoustic enthusiast exploring contemporary Indian visual arts, acoustic folk traditions, and regional theatre craft across India.')}"
                  </p>

                  <div className="pt-4 border-t border-amber-100 space-y-1.5 text-xs sm:text-sm">
                    <div className="font-bold text-amber-950">Artistic Philosophy</div>
                    <p className="text-slate-700 italic leading-relaxed">
                      {isStudent
                        ? 'Rooted in heritage craft preservation through contemporary studio experimentation.'
                        : isArtist
                        ? 'Preserving indigenous acoustics through modern experimental recordings and folk collaboration.'
                        : 'Celebrating indigenous creativity and fostering sustainable patronage for regional grassroots artists.'}
                    </p>
                  </div>
                </div>

                {creator.professionalServices && (
                  <div className="p-4 rounded-2xl bg-amber-100/60 border border-amber-200/80 text-xs sm:text-sm">
                    <span className="font-bold text-amber-950 block mb-1">
                      Professional Services & Studio Practice
                    </span>
                    <p className="text-amber-900 font-medium leading-relaxed">
                      {creator.professionalServices}
                    </p>
                  </div>
                )}
              </div>

              {/* Right 3 cols: Studio Fact Sheet */}
              <div className="lg:col-span-3 rounded-3xl border border-white bg-white/90 backdrop-blur-md p-6 flex flex-col justify-between shadow-md text-xs space-y-4">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between pb-3 border-b border-amber-100">
                    <span className="font-bold text-slate-900 text-sm">
                      Studio Fact Sheet
                    </span>
                    <BadgeCheck className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>Practitioner Tier</span>
                    <strong className="text-slate-900 font-bold text-right">{registeredUserType}</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>Primary Category</span>
                    <strong className="text-slate-900 font-bold text-right">{creator.primaryCategory || 'Visual Art'}</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>Experience</span>
                    <strong className="text-slate-900 font-bold font-mono tabular-nums">{creator.experienceYears || 5} Years</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>Base Location</span>
                    <strong className="text-slate-900 font-bold text-right">{creator.state || 'Karnataka'}, India</strong>
                  </div>
                  <div className="flex justify-between gap-2 text-slate-600">
                    <span>Seal Status</span>
                    <strong className="text-emerald-700 font-bold text-right">{isPrime ? 'Prime Verified' : 'Standard Seal'}</strong>
                  </div>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Ocean ID</span>
                  <span className="font-mono font-black text-amber-800">{artistOceanId}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 03: STUDIO DISPATCHES (Full-Bleed Lavender, Violet & Rose Bloom)*/}
        {/* ----------------------------------------------------------------------- */}
        {myPosts.length > 0 && (
          <section
            id="landing-section-posts"
            className="relative w-full py-8 sm:py-10 overflow-hidden bg-gradient-to-br from-indigo-50/95 via-purple-50/85 to-pink-50/90 border-b border-indigo-200/70"
          >
            {/* Parallax Background Art Wash */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.06] pointer-events-none mix-blend-multiply"
              style={{
                backgroundImage: `url(${primaryParallaxImage})`,
              }}
            />

            {/* Soft Lavender & Pink Orbs */}
            <div className="absolute -top-24 right-16 w-96 h-96 rounded-full bg-purple-300/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 left-16 w-96 h-96 rounded-full bg-pink-300/25 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-indigo-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-900">
                    <span className="font-mono font-black text-indigo-600">03.</span>
                    <span>Public Broadcast Stream</span>
                    <span aria-hidden="true">·</span>
                    <span>{myPosts.length} Dispatches</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Studio Updates & Reflections
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                    Recent dispatches, community reflections, and studio announcements shared by {creator.artistName || creator.name}.
                  </p>
                </div>
              </div>

              {/* Social Media Post Stream Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {myPosts.map((post) => {
                  const isLiked = likedPosts[post.id] || false;
                  const likes = postLikeCounts[post.id] ?? (post.likesCount || 0);

                  return (
                    <article
                      key={post.id}
                      className="rounded-3xl border border-white bg-white/90 backdrop-blur-md hover:bg-white p-6 sm:p-7 space-y-4 shadow-md hover:shadow-xl transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        {/* Post Author Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img
                              src={creator.avatar}
                              alt={creator.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-xl object-cover border border-indigo-100"
                            />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-display font-bold text-sm text-slate-900 leading-tight">
                                  {creator.artistName || creator.name}
                                </span>
                                <BadgeCheck className="h-3.5 w-3.5 text-indigo-600" />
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
                            className="group relative rounded-2xl overflow-hidden border border-indigo-100 aspect-video bg-slate-900 cursor-pointer"
                          >
                            <img
                              src={post.mediaUrl}
                              alt="Post attachment"
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700"
                            />
                            <div className="absolute top-3 right-3 p-2 rounded-xl bg-slate-950/70 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <Maximize2 className="h-3.5 w-3.5" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Social Post Engagement Row */}
                      <div className="pt-3.5 border-t border-indigo-100/80 flex items-center justify-between text-xs text-slate-600 font-semibold">
                        <button
                          type="button"
                          onClick={() => handleToggleLikePost(post.id, post.likesCount || 0)}
                          className={`flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                            isLiked ? 'text-rose-600 font-bold' : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                          <span className="tabular-nums">{likes} Likes</span>
                        </button>

                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1 text-slate-500 tabular-nums">
                            <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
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
                            className="hover:text-indigo-700 cursor-pointer"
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
        {/* PARALLAX VISUAL INTERLUDE 02: Full-Bleed Multi-Image Filmstrip          */}
        {/* ----------------------------------------------------------------------- */}
        {visualGalleryPool.length > 1 && (
          <div className="relative w-full py-6 sm:py-8 overflow-hidden bg-slate-950 border-b border-emerald-200/60">
            <div
              className="absolute inset-0 bg-cover bg-center bg-fixed opacity-30"
              style={{
                backgroundImage: `url(${secondaryParallaxImage})`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/75 to-slate-950/90" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="font-bold text-emerald-300">
                  Parallax Studio Reel · Curated Visual Highlights
                </span>
                <span>Click any frame to enlarge</span>
              </div>

              <div
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
                style={{
                  transform: `translate3d(${Math.max(-24, Math.min(24, (scrollY - 1400) * -0.04))}px, 0, 0)`,
                }}
              >
                {visualGalleryPool.slice(0, 6).map((item, idx) => (
                  <div
                    key={`reel-${idx}`}
                    onClick={() => setLightboxMedia({ url: item.url, title: item.title, subtitle: item.category })}
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 shadow-lg cursor-pointer bg-slate-900"
                  >
                    <img
                      src={item.url}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                    <div className="absolute bottom-2 left-2.5 right-2.5">
                      <span className="text-[10px] font-bold text-white truncate block">
                        {item.title}
                      </span>
                      <span className="text-[9px] text-emerald-300 truncate block">
                        {item.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 04: REGIONAL CIRCLES & GUILDS (Compact, Minimal & Low-Emphasis) */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-circles"
          className="relative w-full py-5 sm:py-6 overflow-hidden bg-gradient-to-r from-emerald-50/60 via-teal-50/40 to-slate-50/60 border-b border-emerald-100/70"
        >
          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-3.5">
            {/* Minimal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-emerald-100/80">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-black text-emerald-700">04.</span>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-base sm:text-lg text-slate-800 tracking-wide"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Regional Circles & Guilds
                </h2>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500 text-[11px]">Present geographic collectives</span>
              </div>
              <span className="text-[11px] font-mono text-emerald-800 font-semibold">
                {explorerCircles.length} Regional Networks
              </span>
            </div>

            {/* Simple Minimal List: Compact Guild Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {explorerCircles.map((circle) => {
                const isDistrict = districtCircle && circle.id === districtCircle.id;
                const isState = stateCircle && circle.id === stateCircle.id;
                const tierName = isDistrict ? 'District Hub' : isState ? 'State Guild' : 'National Guild';

                return (
                  <div
                    key={circle.id}
                    onClick={() => onNavigateToCircle(circle.id, circle)}
                    className="flex items-center justify-between gap-3 p-2.5 sm:p-3 rounded-2xl bg-white/80 hover:bg-white border border-emerald-100 hover:border-emerald-300 transition-all cursor-pointer group shadow-2xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={circle.coverImage}
                        alt={circle.name}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-xl object-cover shrink-0 border border-emerald-100 group-hover:scale-105 transition-transform"
                      />
                      <div className="min-w-0">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800 inline-block">
                          {tierName}
                        </span>
                        <h3 className="font-display font-bold text-xs text-slate-900 group-hover:text-emerald-700 truncate transition-colors leading-snug">
                          {circle.name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 shrink-0">
                      <Users className="h-3 w-3 text-emerald-600" />
                      <span>{circle.memberCount.toLocaleString()}</span>
                      <ArrowUpRight className="h-3 w-3 text-slate-400 group-hover:text-emerald-700 transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 05: HONORS & ACCOLADES (Full-Bleed Golden Honey & Coral Tint)   */}
        {/* ----------------------------------------------------------------------- */}
        {creatorAwards.length > 0 && (
          <section
            id="landing-section-awards"
            className="relative w-full py-8 sm:py-10 overflow-hidden bg-gradient-to-br from-yellow-50/95 via-amber-50/85 to-rose-50/85 border-b border-amber-200/70"
          >
            {/* Parallax Background Wash */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.05] pointer-events-none mix-blend-multiply"
              style={{
                backgroundImage: `url(${primaryParallaxImage})`,
              }}
            />

            <div className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-amber-300/25 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
              {/* Section Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-amber-200/80">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <span className="font-mono font-black text-amber-700">05.</span>
                    <span>Cultural Accolades</span>
                    <span aria-hidden="true">·</span>
                    <span>{creatorAwards.length} Documented Honors</span>
                  </div>
                  <h2
                    className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                    style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                  >
                    Honors, Citations & Recognitions
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                    Documented artistic honors, prizes, and institutional recognitions conferred upon {creator.artistName || creator.name}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                {creatorAwards.map((award) => (
                  <div
                    key={award.id}
                    className="rounded-3xl border border-white bg-white/90 backdrop-blur-md p-6 sm:p-8 space-y-4 shadow-md hover:shadow-xl transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="text-xs font-mono font-bold text-amber-700">
                          Conferred {award.awardedYear}
                        </div>
                        <h3 className="font-display font-bold text-lg text-slate-900">
                          {award.awardName}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {award.awardDescription}
                        </p>
                      </div>
                      <Award className="h-7 w-7 text-amber-500 shrink-0" />
                    </div>

                    {award.awardPhotos && award.awardPhotos.length > 0 && (
                      <div className="flex items-center gap-3 overflow-x-auto pt-3">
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
                            className="h-24 w-36 object-cover rounded-2xl border border-amber-200 shrink-0 shadow-xs hover:scale-105 transition-transform cursor-pointer"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 06: OFFICIAL REGISTRY (Full-Bleed Glacier Blue & Mint Pearl)    */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-credentials"
          className="relative w-full py-8 sm:py-10 overflow-hidden bg-gradient-to-br from-sky-50/95 via-teal-50/85 to-emerald-50/90 border-b border-teal-200/70"
        >
          {/* Parallax Background Wash */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.05] pointer-events-none mix-blend-multiply"
            style={{
              backgroundImage: `url(${tertiaryParallaxImage})`,
            }}
          />

          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6 sm:space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-teal-200/80">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-teal-900">
                  <span className="font-mono font-black text-teal-700">06.</span>
                  <span>Central Ledger Record</span>
                  <span aria-hidden="true">·</span>
                  <span>Tamper-Evident Identity</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Official Verification Registry Record
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Cryptographically registered immutable identity record on the Artistocean Central Ledger.
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-white bg-white/90 backdrop-blur-md shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <tbody className="divide-y divide-teal-100/80">
                    <tr className="bg-teal-50/40">
                      <td className="py-4 px-6 font-semibold text-slate-600 w-1/3">Permanent Artist Ocean ID</td>
                      <td className="py-4 px-6 font-mono font-black text-amber-800 tabular-nums">
                        <span className="inline-flex items-center gap-2">
                          <span>{artistOceanId}</span>
                          <button
                            type="button"
                            onClick={handleCopyId}
                            className="p-1 rounded-md hover:bg-teal-100 text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Copy AO ID"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-4 px-6 font-semibold text-slate-600">Registered Artist Name</td>
                      <td className="py-4 px-6 font-bold text-slate-900">{creator.artistName || creator.name}</td>
                    </tr>
                    <tr className="bg-teal-50/40">
                      <td className="py-4 px-6 font-semibold text-slate-600">Authorized User Persona</td>
                      <td className="py-4 px-6 font-bold text-slate-900">{registeredUserType}</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-6 font-semibold text-slate-600">Primary Discipline</td>
                      <td className="py-4 px-6 text-slate-800 font-semibold">{creator.primaryCategory || 'Visual Art'}</td>
                    </tr>
                    <tr className="bg-teal-50/40">
                      <td className="py-4 px-6 font-semibold text-slate-600">Regional Affiliation</td>
                      <td className="py-4 px-6 text-slate-800 font-medium">{creator.state || 'Karnataka'}, India</td>
                    </tr>
                    <tr>
                      <td className="py-4 px-6 font-semibold text-slate-600">Membership Tier & Seal</td>
                      <td className="py-4 px-6 font-bold text-emerald-700">
                        {isPrime ? 'Prime Verified Tier (★ Gold Star Seal)' : 'Art Explorer Basic Standard Seal'}
                      </td>
                    </tr>
                    <tr className="bg-teal-50/40">
                      <td className="py-4 px-6 font-semibold text-slate-600">Registry System Guarantee</td>
                      <td className="py-4 px-6 text-slate-600">
                        Officially audited, locked against third-party tampering, and visible to verified cultural patrons.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION 07: DIRECT STUDIO CONTACT & INQUIRIES (2-Column Grid Layout)    */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="landing-section-contact"
          className="relative w-full pt-8 sm:pt-10 pb-0 overflow-hidden bg-gradient-to-br from-rose-50/90 via-purple-50/80 to-indigo-50/90 border-b border-purple-200/70"
        >
          {/* Subtle Parallax Background Wash */}
          <div
            className="absolute inset-0 bg-cover bg-center bg-fixed opacity-[0.04] pointer-events-none mix-blend-multiply"
            style={{
              backgroundImage: `url(${secondaryParallaxImage})`,
            }}
          />

          <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-6">
            {/* Unified Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-purple-200/80">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-900">
                  <span className="font-mono font-black text-purple-700">07.</span>
                  <span>Direct Communication Hub</span>
                  <span aria-hidden="true">·</span>
                  <span>Verified Creator Channels</span>
                </div>
                <h2
                  className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl text-slate-900 tracking-wide leading-tight"
                  style={{ fontFamily: '"Fredericka the Great", cursive, serif' }}
                >
                  Studio Contact & Direct Inquiries
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  Reach out directly to {creator.artistName || creator.name} for studio collaborations, commissions, bookings, or inquiries.
                </p>
              </div>
            </div>

            {/* 2-Column Responsive Layout: Left = Simple One-Section CTAs & Socials, Right = Clean Direct Form (No Boxed Cards) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-2">
              {/* ================================================================= */}
              {/* LEFT COLUMN (lg:col-span-5): Simple One-Section Unified Content   */}
              {/* ================================================================= */}
              <div className="lg:col-span-5 space-y-4 text-left lg:pr-8 lg:border-r lg:border-purple-200/80">
                {/* 1. Header / Intro Note */}
                <div className="space-y-1 pb-3 border-b border-purple-200/80">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-900 font-mono">
                    07.A · Direct Hotlines & Location
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Studio Hotlines & In-Person Visits
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Connect directly with {creator.artistName || creator.name} via verified direct lines, WhatsApp, or arrange in-person studio visits.
                  </p>
                </div>

                {/* 2. Primary WhatsApp Hotline Action (Restricted by Login & Prime) */}
                <button
                  type="button"
                  onClick={handleWhatsAppClick}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs active:scale-[0.98] cursor-pointer"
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
                      <span className="text-[11px] font-mono opacity-90 font-normal">
                        {canDirectContactWhatsApp
                          ? 'Direct studio hotline'
                          : isLoggedOut
                          ? 'Log in via Mobile OTP to unlock contact'
                          : 'Upgrade to Prime to message directly'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <span>{canDirectContactWhatsApp ? fullPhoneDisplay : maskedPhoneDisplay}</span>
                    {canDirectContactWhatsApp ? (
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-emerald-200" />
                    )}
                  </div>
                </button>

                {/* 3. Direct Phone & Email Hotlines (With earlier Contact Viewing Restrictions) */}
                <div className="space-y-2">
                  {/* Phone Hotline */}
                  <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/60 hover:bg-white/90 border border-purple-200/60 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-cyan-100 text-cyan-800 flex items-center justify-center shrink-0">
                        <Phone className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block leading-tight">
                            Mobile Hotline
                          </span>
                          {!canViewFullPhone && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              <Lock className="h-2.5 w-2.5" />
                              {isLoggedOut ? 'Login' : 'Prime'}
                            </span>
                          )}
                        </div>
                        {canViewFullPhone ? (
                          <a
                            href={`tel:+91${rawDigits}`}
                            className="font-mono font-bold text-xs text-slate-900 hover:text-cyan-700 transition-colors truncate block"
                          >
                            {fullPhoneDisplay}
                          </a>
                        ) : (
                          <span className="font-mono font-bold text-xs text-slate-700 select-none truncate block">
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
                            className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] transition-colors"
                          >
                            Call
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyPhone}
                            className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-[11px] transition-colors cursor-pointer"
                          title="Log in to view phone number"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Login to View</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPrimeGateTrigger('phone');
                            setPrimeGateModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] transition-colors cursor-pointer shadow-2xs"
                          title="Upgrade to Prime to view full mobile number"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Upgrade to View</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Studio Email Hotline */}
                  <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-white/60 hover:bg-white/90 border border-purple-200/60 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
                        <Mail className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] uppercase font-bold text-slate-500 block leading-tight">
                            Studio Email
                          </span>
                          {!canViewFullEmail && (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-purple-100 text-purple-800 border border-purple-300">
                              <Lock className="h-2.5 w-2.5" />
                              Login
                            </span>
                          )}
                        </div>
                        {canViewFullEmail ? (
                          <a
                            href={`mailto:${creatorEmail}`}
                            className="font-mono font-bold text-xs text-slate-900 hover:text-purple-700 transition-colors truncate block max-w-[200px]"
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
                            className="px-2.5 py-1 rounded-lg bg-purple-700 hover:bg-purple-600 text-white font-bold text-[11px] transition-colors"
                          >
                            Email
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="p-1 rounded-lg hover:bg-slate-200/60 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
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
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold text-[11px] transition-colors cursor-pointer"
                          title="Log in to view email address"
                        >
                          <Lock className="h-3 w-3" />
                          <span>Login to View</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4. Contact Viewing Restriction Info Note when masked */}
                {(!canViewFullPhone || isLoggedOut) && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center justify-between gap-2 text-left">
                    <div className="flex items-center gap-2 min-w-0">
                      <Lock className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                      <span className="text-[11px] text-amber-900 font-medium leading-snug">
                        {isLoggedOut
                          ? 'Contact numbers & direct messaging are protected. Log in to view verified studio access.'
                          : 'Basic Tier Restriction: Upgrade to Prime to unlock full mobile number & direct WhatsApp hotline.'}
                      </span>
                    </div>
                    {isLoggedOut ? (
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
                      >
                        Login
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPrimeGateTrigger('phone');
                          setPrimeGateModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-black uppercase tracking-wider shrink-0 cursor-pointer"
                      >
                        Go Prime
                      </button>
                    )}
                  </div>
                )}

                {/* 5. Studio Base Location */}
                <div className="pt-3 border-t border-purple-200/80 flex items-center justify-between text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-purple-700 shrink-0" />
                    <span>
                      <strong>Studio Base:</strong> {[creator.locality, creator.district, creator.state || 'Karnataka', 'India'].filter(Boolean).join(', ')}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                    ✓ Verified Studio
                  </span>
                </div>
              </div>

              {/* ================================================================= */}
              {/* RIGHT COLUMN (lg:col-span-7): Direct Studio Message / Inquiry Form*/}
              {/* ================================================================= */}
              <div className="lg:col-span-7 space-y-4 text-left lg:pl-2">
                <div className="space-y-1 pb-3 border-b border-purple-200/80">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-purple-900 font-mono">
                        Direct Inquiry
                      </span>
                      {isLoggedOut && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                          <Lock className="h-2.5 w-2.5" />
                          Profile Login Required
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      * Required fields
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Send a Direct Message to Studio
                  </h3>
                  <p className="text-xs text-slate-600">
                    Inquiries and commission briefs are logged directly into {creator.artistName || creator.name}'s verified studio inbox.
                  </p>
                </div>

                {isLoggedOut ? (
                  <div className="p-6 rounded-2xl bg-white/75 border border-purple-200/90 text-center space-y-4 shadow-2xs">
                    <div className="h-11 w-11 mx-auto rounded-2xl bg-purple-100 text-purple-800 border border-purple-200 flex items-center justify-center">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h4 className="font-display font-bold text-base text-slate-900">
                        Profile Login Required to Send Studio Inquiries
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        To protect {creator.artistName || creator.name}&apos;s studio from spam and verify sender authenticity, please log in with your registered Mobile OTP before sending a direct inquiry or commission brief.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>Profile Login via Mobile OTP</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModal('onboarding')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-purple-50 text-purple-900 border border-purple-300 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>Create Free Account</span>
                      </button>
                    </div>
                  </div>
                ) : contactSubmitted ? (
                  <div className="p-6 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-center space-y-3 animate-in fade-in duration-300">
                    <div className="h-11 w-11 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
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
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                    >
                      <span>Send Another Inquiry</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitContact} className="space-y-3.5">
                    {/* Row 1: Name & Email */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          <User className="h-3 w-3 text-purple-600" />
                          <span>Name / Organization *</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="Your name or organization"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-purple-200/80 focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          <Mail className="h-3 w-3 text-purple-600" />
                          <span>Email Address *</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="you@domain.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-purple-200/80 focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Row 2: Mobile / WhatsApp & Category */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          <Phone className="h-3 w-3 text-purple-600" />
                          <span>Mobile / WhatsApp</span>
                        </label>
                        <input
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-purple-200/80 focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-500/20 text-xs text-slate-900 outline-none transition-colors"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                          <SlidersHorizontal className="h-3 w-3 text-purple-600" />
                          <span>Inquiry Category</span>
                        </label>
                        <select
                          value={contactForm.inquiryType}
                          onChange={(e) => setContactForm({ ...contactForm, inquiryType: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-purple-200/80 focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-500/20 text-xs text-slate-900 outline-none transition-colors cursor-pointer"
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

                    {/* Message Textarea */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <FileText className="h-3 w-3 text-purple-600" />
                        <span>Inquiry Message *</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder={`Describe your project, commission details, timeline, or message for ${creator.artistName || creator.name}...`}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white/80 border border-purple-200/80 focus:bg-white focus:border-purple-600 focus:ring-1 focus:ring-purple-500/20 text-xs text-slate-900 outline-none transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    {/* Submit Row */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>Delivered straight to verified creator ledger inbox</span>
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmittingContact}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                      >
                        {isSubmittingContact ? (
                          <>
                            <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Sending Message...</span>
                          </>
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

          {/* ========================================================================= */}
          {/* SUB-SECTION 07.B: FULL-BLEED SOCIAL MEDIA CHANNELS (Synced from My Profile) */}
          {/* ========================================================================= */}
          <div className="relative z-10 w-full mt-10 pt-7 pb-10 border-t border-purple-200/80 bg-white/50 backdrop-blur-xs">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-purple-200/70">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-purple-700" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-900 font-mono">
                      07.B · Connected Social Media Channels
                    </span>
                    <span className="text-[10px] text-purple-800 font-semibold bg-purple-100/80 px-2.5 py-0.5 rounded-full border border-purple-200">
                      Synced from My Profile
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                    Official Social Networks & Creative Portfolios
                  </h3>
                  <p className="text-xs text-slate-600">
                    Follow and explore {creator.artistName || creator.name}&apos;s verified public profiles across social media platforms.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono font-bold text-purple-900 bg-purple-100/80 px-3 py-1 rounded-full border border-purple-200">
                    {effectiveSocialLinks.length} Active {effectiveSocialLinks.length === 1 ? 'Channel' : 'Channels'}
                  </span>
                  {effectiveSocialLinks.length > 0 && !isLoggedOut && (
                    <SocialIconsStrip creatorSocials={effectiveSocialLinks} />
                  )}
                </div>
              </div>

              {/* Full Bleed Multi-Column Responsive Grid */}
              {effectiveSocialLinks.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 pt-1">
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
                        className="group flex flex-col justify-between p-3.5 rounded-2xl bg-white/80 hover:bg-white border border-purple-200/70 hover:border-purple-400 hover:shadow-sm transition-all duration-200 cursor-pointer text-slate-800 active:scale-[0.98] text-left"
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
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl shadow-2xs"
                            style={{ backgroundColor: config.brandBg, color: config.brandColor }}
                          >
                            <PlatformBrandIcon platform={item.platform} className="h-4 w-4" />
                          </span>
                          {!canViewSocials ? (
                            <Lock className="h-3.5 w-3.5 text-amber-600" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs font-bold block truncate group-hover:text-purple-700">
                            {config.name}
                          </span>
                          <span className="text-[11px] text-slate-500 font-mono block truncate">
                            {!canViewSocials ? maskedHandle : item.handle || item.label || config.shortName}
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-slate-500 italic bg-white/40 rounded-xl border border-dashed border-purple-200">
                  No social media channels linked in My Profile yet. Add links in the My Profile tab to display them here.
                </div>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* ========================================================================= */}
      {/* 4. FULL-BLEED PARALLAX LANDING FOOTER                                     */}
      {/* ========================================================================= */}
      <footer className="relative w-full overflow-hidden bg-slate-950 text-white py-14 sm:py-20">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed opacity-20 pointer-events-none"
          style={{
            backgroundImage: `url(${primaryParallaxImage})`,
          }}
        />
        <div className="absolute inset-0 bg-slate-950/85 pointer-events-none" />
        <div className="absolute inset-0 opacity-15 pointer-events-none mix-blend-screen">
          <OceanWavesCanvas />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 text-center space-y-5">
          <div className="flex items-center justify-center gap-2 font-display font-bold text-base sm:text-lg text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <span>Official Artist Ocean Verified Public Profile</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
            This public landing page provides full verified transparency into {creator.artistName || creator.name}'s creative practice, registered catalog, and regional guild memberships.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {onReturnToExplore && (
              <button
                type="button"
                onClick={onReturnToExplore}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-black transition-all shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Return to Explore Artists Directory</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-bold transition-all active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span>Back to Top ↑</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ========================================================================= */}
      {/* 5. FULLSCREEN HIGH-RESOLUTION PARALLAX IMAGE LIGHTBOX MODAL               */}
      {/* ========================================================================= */}
      {lightboxMedia && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-200"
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
            <div className="rounded-3xl overflow-hidden border border-white/20 bg-slate-900 shadow-2xl max-h-[78vh] flex items-center justify-center">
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
                <p className="text-xs text-slate-400 max-w-2xl mx-auto line-clamp-2">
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl bg-white border-2 border-amber-300 shadow-2xl overflow-hidden">
            {/* Top Amber Gradient Banner */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-6 py-5 text-white relative">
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
                  <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-md">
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

            {/* Modal Content */}
            <div className="p-6 space-y-5 text-left">
              <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900">Creator Contact</span>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-md border border-amber-200">
                    {maskedPhoneDisplay}
                  </span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  To protect creator privacy and ensure high-trust studio collaborations, viewing full 10-digit mobile numbers and initiating direct WhatsApp messages is reserved for{' '}
                  <strong className="font-bold">Artistocean Prime</strong> members.
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  What You Unlock with Prime (₹100 / month)
                </p>
                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>View unmasked mobile numbers across all verified creators</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>One-click direct WhatsApp messaging with artists & bands</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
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
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold shadow-md shadow-amber-500/20 transition-all cursor-pointer"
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
