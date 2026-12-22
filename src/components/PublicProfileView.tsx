import React, { useEffect, useMemo, useState } from 'react';
import { resolveSafeImageUrl } from '../utils/resolveSafeImageUrl';
import { createPortal } from 'react-dom';
import {
  User,
  MapPin,
  Copy,
  Printer,
  Globe,
  ShieldCheck,
  CheckCircle2,
  Award,
  MessageCircle,
  Play,
  Pause,
  ArrowLeft,
  Lock,
  Mail,
  Phone,
  Heart,
  ArrowUpRight,
  UserPlus,
  UserCheck,
  Send,
  Check,
  X,
  Maximize2,
  Crown,
  LogIn,
  Calendar,
  Briefcase,
  Compass,
  Sparkles,
  Music,
  ShoppingBag,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Images,
  Bookmark,
  CalendarPlus,
  Clock,
  MessageSquare,
  Menu,
  Share2,
  Megaphone,
  BookOpen,
  Package,
  Users,
  Video,
} from 'lucide-react';
import {
  CreatorProfile,
  Creation,
  Post,
  ArtEvent,
  Circle,
  SocialLink,
  CreativeCategory,
  ArtSchoolCourse,
} from '../types';
import { UserPersonaConfig } from '../utils/userPersona';
import { useApp } from '../context/AppContext';
import { trackAoEvent } from '../utils/aoAnalyticsTracker';
import { getArtistOceanId } from '../utils/artistOceanId';
import {
  getPublicProfileDisplayUrl,
  getPublicProfileUrl,
} from '../utils/publicProfileUrl';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { resolveArtSchoolTheme } from '../utils/schoolThemeColor';
import {
  formatCourseAgeRange,
  getCourseShortDescription,
  getPublishedSchoolCourses,
} from '../utils/schoolCourses';
import { ArtSchoolHeroBanner } from './ArtSchoolHeroBanner';
import { SchoolCourseDetailsView } from './SchoolCourseDetailsView';
import { SchoolPublicGalleryView } from './SchoolPublicGalleryView';
import { SchoolGalleryLightbox } from './SchoolGalleryLightbox';
import { ArtSchoolEventCalendar } from './ArtSchoolEventCalendar';
import { AboutSchoolReadMoreModal } from './AboutSchoolReadMoreModal';
import { ArtistAutobiographyPage } from './ArtistAutobiographyPage';
import { ArtistFollowersPage } from './ArtistFollowersPage';
import { extractAboutSchoolPreview } from '../utils/aboutSchoolRichText';
import { getPublishedSchoolGalleryImages } from '../utils/schoolGallery';
import { getPrimeSubscriptionStatus } from '../utils/primeSubscription';
import { getDefaultAwardsForCreator } from '../utils/awardsUtils';
import { PlatformBrandIcon, getPlatformConfig } from './MySocialTab';
import {
  getIndividualTierSealSrc,
  getSealRoleLabel,
  getVerificationSealSrc,
  isIndividualProfileForSeal,
} from './seals/MembershipSeal';
import { MusicAlbumShowcase } from './MusicAlbumShowcase';
import { VisualArtShowcase } from './VisualArtShowcase';
import { PhotographyShowcase } from './PhotographyShowcase';
import { WritingShowcase } from './WritingShowcase';
import { DanceShowcase } from './DanceShowcase';
import { FilmShowcase } from './FilmShowcase';
import { MakeupArtistShowcase } from './MakeupArtistShowcase';
import { CheffShowcase } from './CheffShowcase';
import { DigitalITShowcase } from './DigitalITShowcase';
import { ContentCreatorShowcase } from './ContentCreatorShowcase';
import { TheatreShowcase } from './TheatreShowcase';
import { CraftShowcase } from './CraftShowcase';
import { DesignShowcase } from './DesignShowcase';
import { OtherShowcase } from './OtherShowcase';
import { UniversalPublicShowcase } from './showcase-renderers/UniversalPublicShowcase';
import { getUserPersona } from '../utils/userPersona';

const getSealUrl = (src: string) => {
  if (!src) return '';
  if (src.endsWith('.svg')) {
    return `${src}${src.includes('?') ? '&' : '?'}v=transparent_seal_20261123`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}v=immut_seal_20261009`;
};

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19.01L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.11 7.44C8.95 7.44 8.68 7.5 8.46 7.74C8.24 7.97 7.62 8.56 7.62 9.75C7.62 10.95 8.49 12.1 8.61 12.26C8.73 12.43 10.33 14.9 12.8 15.96C14.85 16.85 15.27 16.67 15.72 16.63C16.17 16.59 17.17 16.03 17.38 15.45C17.58 14.86 17.58 14.36 17.52 14.26C17.46 14.15 17.3 14.09 17.06 13.97C16.82 13.85 15.65 13.27 15.43 13.19C15.21 13.11 15.05 13.07 14.89 13.31C14.73 13.55 14.27 14.09 14.13 14.25C13.99 14.41 13.85 14.43 13.61 14.31C13.37 14.19 12.6 13.94 11.68 13.12C10.96 12.48 10.48 11.69 10.34 11.45C10.2 11.21 10.33 11.08 10.45 10.96C10.56 10.85 10.7 10.67 10.82 10.53C10.94 10.39 10.98 10.29 11.06 10.13C11.14 9.97 11.1 9.83 11.04 9.71C10.98 9.59 10.52 8.46 10.33 7.99C10.14 7.54 9.95 7.6 9.8 7.59C9.66 7.59 9.5 7.58 9.34 7.58L9.11 7.44Z" />
  </svg>
);

const SERIF_FONT = '"Playfair Display", Georgia, serif';
const SANS_FONT = '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

// Specular brushed metallic-gold & deep royal-navy framing palette (from design reference)
const GOLD_FOIL_FRAME =
  'linear-gradient(135deg, #8F5B10 0%, #D99B2B 18%, #FFF4B8 43%, #F2C14B 60%, #B37414 80%, #FCE28F 100%)';
const GOLD_CARD_RIM =
  'linear-gradient(135deg, #C7922E 0%, #F7DF92 28%, #D49B32 54%, #FFF4C2 78%, #B27A1C 100%)';
const GOLD_CTA_GRADIENT =
  'linear-gradient(135deg, #B67714 0%, #E7B23B 24%, #FFF3B2 49%, #E6AE35 74%, #A4670E 100%)';
const GOLD_DIVIDER_BAR =
  'linear-gradient(90deg, #8A540E 0%, #DF9F2B 18%, #FFF4B8 48%, #E5AC38 72%, #8A540E 100%)';
const GOLD_TEXT_GRADIENT =
  'linear-gradient(180deg, #FFF8D2 0%, #F7CF65 48%, #D49428 100%)';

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
  autoBiographyTitle?: string;
  autoBiographyFullText?: string;
  autoBiographyPhilosophy?: string;
  onReturnToDetails?: () => void;
  onReturnToExplore?: () => void;
  onEditHeroBanner?: () => void;
  onOpenSchoolCircle?: () => void;
  onOpenMyShowcase?: () => void;
  onOpenOurCourses?: () => void;
  onOpenImageGallery?: () => void;
  onOpenAOMart?: () => void;
  onOpenMyEvents?: () => void;
  onOpenAboutSchool?: () => void;
  onNavigateToCircle: (id: string, circle: Circle) => void;
  onNavigateToProfile: (id: string) => void;
  onGoToMusicBand?: () => void;
  showToast: (msg: string) => void;
}

interface LightboxState {
  url: string;
  title: string;
  subtitle?: string;
  gallery?: string[];
  index?: number;
}

const getCreationPhotos = (item: Creation): string[] => {
  const candidates: Array<string | undefined> = [
    item.mediaUrl,
    ...(item.galleryPhotos || []),
    ...(item.eventPhotos || []),
    ...(item.projectPhotos || []),
    ...(item.makeupPhotos || []),
    ...(item.recipesImages || []),
    ...(item.cheffEventImages || []),
    ...(item.digitalImages || []),
    ...(item.dramaImages || []),
    ...(item.craftImages || []),
    ...(item.designImages || []),
    ...(item.otherImages || []),
  ];
  return Array.from(new Set(candidates.filter((u): u is string => Boolean(u && u.trim()))));
};

const getCreationSpecLine = (item: Creation): string => {
  const parts: string[] = [];
  if (item.artworkType) parts.push(item.artworkType);
  if (item.medium) parts.push(item.medium);
  if (item.dimensions) parts.push(item.dimensions);
  if (item.albumName) parts.push(`Album: ${item.albumName}`);
  if (item.duration) parts.push(item.duration);
  if (item.camera) parts.push(item.camera);
  if (item.lens) parts.push(item.lens);
  if (item.writingType) parts.push(item.writingType);
  if (item.readingTimeMinutes) parts.push(`${item.readingTimeMinutes} min read`);
  if (item.publisher) parts.push(item.publisher);
  if (item.danceStyle) parts.push(item.danceStyle);
  if (item.venue) parts.push(item.venue);
  if (item.projectType) parts.push(item.projectType);
  if (item.runtime) parts.push(item.runtime);
  if (item.laurels) parts.push(item.laurels);
  if (item.dramaName) parts.push(item.dramaName);
  if (item.heldLocation) parts.push(item.heldLocation);
  if (item.craftCategory) parts.push(item.craftCategory);
  if (item.craftMaterial) parts.push(item.craftMaterial);
  if (item.designSubCategory) parts.push(item.designSubCategory);
  if (item.cuisineStyle) parts.push(item.cuisineStyle);
  if (item.restaurantName) parts.push(item.restaurantName);
  if (item.digitalITType) parts.push(item.digitalITType);
  if (item.primaryPlatform) parts.push(item.primaryPlatform);
  if (item.makeupEventType) parts.push(item.makeupEventType);
  return Array.from(new Set(parts.filter(Boolean))).slice(0, 3).join(' · ');
};

const getCreationActionLink = (item: Creation): { url: string; label: string } | null => {
  if (item.spotifyUrl) return { url: item.spotifyUrl, label: 'Listen on Spotify' };
  if (item.youtubeUrl) return { url: item.youtubeUrl, label: 'Watch on YouTube' };
  if (item.trailerUrl) return { url: item.trailerUrl, label: 'Watch Trailer' };
  if (item.purchaseLink1) return { url: item.purchaseLink1, label: item.purchaseLabel1 || 'Buy Publication' };
  if (item.ticketLink) return { url: item.ticketLink, label: 'Event Tickets' };
  if (item.manuscriptUrl) return { url: item.manuscriptUrl, label: 'Read Manuscript' };
  if (item.contentLink) return { url: item.contentLink, label: 'View Release' };
  if (item.channelLink) return { url: item.channelLink, label: 'Open Channel' };
  if (item.externalUrl) return { url: item.externalUrl, label: 'View External' };
  return null;
};

const downloadEventIcs = (ev: ArtEvent) => {
  const safe = (v: string) => v.replace(/[,;\n]/g, ' ').trim();
  const parsedDate = new Date(ev.date);
  const dtStamp = isNaN(parsedDate.getTime())
    ? '20261201T100000Z'
    : `${parsedDate.getUTCFullYear()}${String(parsedDate.getUTCMonth() + 1).padStart(2, '0')}${String(
        parsedDate.getUTCDate()
      ).padStart(2, '0')}T100000Z`;
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ArtistOcean//Public Profile Event//EN',
    'BEGIN:VEVENT',
    `UID:${ev.id}@artistocean.com`,
    `DTSTART:${dtStamp}`,
    `SUMMARY:${safe(ev.title)}`,
    `LOCATION:${safe([ev.venue, ev.location].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${safe(ev.description || ev.title)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'event'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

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
  events,
  socialLinks,
  explorerCircles,
  createdBand,
  autoBiographyTitle,
  autoBiographyFullText,
  autoBiographyPhilosophy,
  onReturnToDetails,
  onReturnToExplore,
  onEditHeroBanner,
  onOpenSchoolCircle,
  onOpenMyShowcase,
  onOpenOurCourses,
  onOpenImageGallery,
  onOpenAOMart,
  onOpenMyEvents,
  onOpenAboutSchool,
  onNavigateToCircle,
  onNavigateToProfile,
  onGoToMusicBand,
  showToast,
}) => {
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [calendarHubTab, setCalendarHubTab] = useState<'calendar' | 'announcements' | 'events'>('calendar');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [selectedShowcaseFilter, setSelectedShowcaseFilter] = useState<string>('All');
  const [showAllPosts, setShowAllPosts] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<LightboxState | null>(null);
  const [activeAnnouncement, setActiveAnnouncement] = useState<Post | null>(null);
  const [announcementShared, setAnnouncementShared] = useState(false);
  const [activeCourseDetails, setActiveCourseDetails] = useState<ArtSchoolCourse | null>(null);
  const [isViewingAllGallery, setIsViewingAllGallery] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('gallery') === '1';
    } catch {
      return false;
    }
  });
  const [initialGalleryPhotoId, setInitialGalleryPhotoId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('photo');
    } catch {
      return null;
    }
  });
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('All');
  const [schoolGalleryLightboxIndex, setSchoolGalleryLightboxIndex] = useState<number | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [failedMediaIds, setFailedMediaIds] = useState<Record<string, boolean>>({});
  const [recentlyAddedMartIds, setRecentlyAddedMartIds] = useState<Record<string, boolean>>({});
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(() => (isExplorer ? 'pp-seals' : 'pp-about'));
  const [schoolWallFilter, setSchoolWallFilter] = useState<'All' | 'Self' | 'School' | 'Students'>('All');
  const [isViewingSchoolWall, setIsViewingSchoolWall] = useState(false);
  const [showAllFollowing, setShowAllFollowing] = useState(false);
  const [isViewingAutobiography, setIsViewingAutobiography] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('bio') === '1';
    } catch {
      return false;
    }
  });
  const [isViewingFollowersPage, setIsViewingFollowersPage] = useState(false);

  // Context for viewer auth, Prime permissions & live Studio Hub data (AO Mart, Collections, Events, Follow)
  const {
    creators,
    activeProfile,
    currentUser,
    socialLinks: appSocialLinks,
    martItems,
    martCart,
    martCartCount,
    addToMartCart,
    openAOMartCart,
    openAOMartProduct,
    openAOMartStorefront,
    setCurrentView,
    setActiveProfileTab,
    navigateToProfileTab,
    navigateToPublicProfile,
    goBack,
    userCollections,
    toggleAttendEvent,
    isAttendingEvent,
    followedCreatorIds,
    toggleFollow,
    isFollowing: isFollowingInApp,
    getSchoolCircleForSchool,
    addStudentToSchoolCircle,
    setActiveModal,
    upgradeToPrime,
    isViewerPrimeForChat,
    openDirectChatInbox,
    openDirectChatWithUser,
  } = useApp();

  // Strictly Art School Public Page custom theme resolution & school circle resolution
  const isArtSchool = isArtSchoolProfile(creator);
  const isProfessionalArtist = isArtist && !isArtSchool && !isExplorer && !isStudent;
  const persona = getUserPersona(registeredUserType);

  const explicitPrimary = creator.primaryCategory;
  const hasExplicitPrimary = Boolean(explicitPrimary);

  const isPhotographyDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Photography'
    : Boolean(
        (creator.categories && creator.categories.includes('Photography')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('photo')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('camera'))
      );
  const isVisualArtDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Visual Art'
    : !isPhotographyDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Visual Art')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('visual')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('painting')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('sculpture')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('sketch'))
      );
  const isWritingDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Writing'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Writing')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('writ')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('poet')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('author')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('liter'))
      );
  const isDanceDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Dance'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Dance')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('dance')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('bharat')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('kathak')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('odissi')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('choreograph'))
      );
  const isFilmDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Film'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Film')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('film')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('cinema')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('movie')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('director')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('documentary')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('cinematograph'))
      );
  const isMakeupDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Makup Artist'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Makup Artist')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('makeup')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('makup')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('bridal')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('cosmet'))
      );
  const isCheffDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Cheff'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Cheff')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('cheff')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('chef')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('culinary')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('gastronomy')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('pastry'))
      );
  const isDigitalITDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Digital/IT'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Digital/IT')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('digital')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('3d')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('cgi')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('ui/ux')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('generative')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('ar/vr')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('creative coding'))
      );
  const isContentCreatorDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Content Creator'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Content Creator')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('content creator')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('podcast')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('youtuber')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('vlogger')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('influencer')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('streamer'))
      );
  const isTheatreDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Theatre'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      !isContentCreatorDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Theatre')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('theatre')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('drama')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('playwright')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('stage'))
      );
  const isCraftDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Craft'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      !isContentCreatorDiscipline &&
      !isTheatreDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Craft')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('craft')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('pottery')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('ceramic')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('weaving')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('handloom')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('artisan'))
      );
  const isDesignDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Design'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      !isContentCreatorDiscipline &&
      !isTheatreDiscipline &&
      !isCraftDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Design')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('design')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('fashion')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('interior')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('rangoli')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('graphic')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('industrial'))
      );
  const isOtherDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Other'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      !isContentCreatorDiscipline &&
      !isTheatreDiscipline &&
      !isCraftDiscipline &&
      !isDesignDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Other')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('interdisciplinary')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('puppetry')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('calligraphy'))
      );
  const isMusicDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Music'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      !isMakeupDiscipline &&
      !isCheffDiscipline &&
      !isDigitalITDiscipline &&
      !isContentCreatorDiscipline &&
      !isTheatreDiscipline &&
      !isCraftDiscipline &&
      !isDesignDiscipline &&
      !isOtherDiscipline &&
      Boolean(
        (creator.categories && creator.categories.includes('Music')) ||
          (creator.artStyle && creator.artStyle.toLowerCase().includes('music'))
      );

  const schoolCircle = useMemo(
    () => (isArtSchool ? getSchoolCircleForSchool(creator.id) : undefined),
    [isArtSchool, getSchoolCircleForSchool, creator.id]
  );

  const schoolStudentIds = useMemo(() => {
    return schoolCircle?.studentProfileIds || [];
  }, [schoolCircle?.studentProfileIds]);

  const schoolWallFeedPosts = useMemo(() => {
    if (!isArtSchool) return [];
    const studentSet = new Set(schoolStudentIds);
    const expectedSchoolCircleId = `school-circle-${creator.id}`;
    return posts.filter((p) => {
      const isThisSchool = p.creatorId === creator.id;
      const isStudentInSchool = studentSet.has(p.creatorId);
      const isSchoolCirclePost = p.circleId === expectedSchoolCircleId || (schoolCircle?.id && p.circleId === schoolCircle.id);
      return isThisSchool || isStudentInSchool || isSchoolCirclePost;
    });
  }, [isArtSchool, posts, creator.id, schoolStudentIds, schoolCircle?.id]);

  const filteredSchoolWallPosts = useMemo(() => {
    const studentSet = new Set(schoolStudentIds);
    if (schoolWallFilter === 'Self') {
      return schoolWallFeedPosts.filter((p) => p.creatorId === creator.id);
    }
    if (schoolWallFilter === 'School') {
      return schoolWallFeedPosts.filter((p) => p.creatorId === creator.id || p.circleId === schoolCircle?.id);
    }
    if (schoolWallFilter === 'Students') {
      return schoolWallFeedPosts.filter((p) => studentSet.has(p.creatorId));
    }
    return schoolWallFeedPosts;
  }, [schoolWallFeedPosts, schoolWallFilter, creator.id, schoolCircle?.id, schoolStudentIds]);

  const isCelebrity =
    (creator as any).artistTypeLabel === 'Celebrity' ||
    (creator as any).creatorType === 'celebrity' ||
    (creator as any).isCelebrity ||
    (creator as any).role === 'Celebrity' ||
    (creator as any).profileType === 'Public Figure';
  const publishedSchoolCourses = useMemo(
    () => (isArtSchool ? getPublishedSchoolCourses(creator) : []),
    [isArtSchool, creator]
  );
  const publishedSchoolGallery = useMemo(
    () => (isArtSchool ? getPublishedSchoolGalleryImages(creator) : []),
    [isArtSchool, creator]
  );
  const schoolGalleryCategoriesWithCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const img of publishedSchoolGallery) {
      const cat = img.category || 'General';
      map.set(cat, (map.get(cat) || 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [publishedSchoolGallery]);
  const filteredPublicGallery = useMemo(() => {
    if (galleryCategoryFilter === 'All') return publishedSchoolGallery;
    return publishedSchoolGallery.filter((img) => img.category === galleryCategoryFilter);
  }, [publishedSchoolGallery, galleryCategoryFilter]);
  const INITIAL_GALLERY_PREVIEW_COUNT = 6;
  const previewSchoolGallery = useMemo(
    () => filteredPublicGallery.slice(0, INITIAL_GALLERY_PREVIEW_COUNT),
    [filteredPublicGallery]
  );
  const artSchoolTheme = useMemo(
    () => (isArtSchool ? resolveArtSchoolTheme(creator) : null),
    [isArtSchool, creator]
  );
  const hasCustomSchoolTheme = Boolean(isArtSchool && artSchoolTheme?.isCustom);
  const themeBtnWhiteText = !hasCustomSchoolTheme || artSchoolTheme?.onPrimary === '#FFFFFF';

  // Interactive engagement states
  const [followersCount, setFollowersCount] = useState(() => creator.stats?.followersCount || 420);
  const [likedCreations, setLikedCreations] = useState<Record<string, boolean>>({});
  const [creationLikeCounts, setCreationLikeCounts] = useState<Record<string, number>>({});
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [postLikeCounts, setPostLikeCounts] = useState<Record<string, number>>({});
  const [isAboutSchoolModalOpen, setIsAboutSchoolModalOpen] = useState(false);

  useEffect(() => {
    setFollowersCount(creator.stats?.followersCount || 420);
    setSelectedShowcaseFilter('All');
    setShowAllPosts(false);
    setAvatarFailed(false);
    setActiveCourseDetails(null);
    setGalleryCategoryFilter('All');
    setSchoolGalleryLightboxIndex(null);
    setIsAboutSchoolModalOpen(false);
    setShowAllFollowing(false);
    setIsViewingAutobiography(false);
    setIsViewingFollowersPage(false);
    setActiveSection(isExplorer ? 'pp-seals' : 'pp-about');
    if (typeof window !== 'undefined') {
      try {
        const params = new URLSearchParams(window.location.search);
        setIsViewingAllGallery(params.get('gallery') === '1');
        setInitialGalleryPhotoId(params.get('photo'));
      } catch {
        setIsViewingAllGallery(false);
        setInitialGalleryPhotoId(null);
      }
    } else {
      setIsViewingAllGallery(false);
      setInitialGalleryPhotoId(null);
    }
  }, [creator.id, creator.stats?.followersCount, isExplorer]);

  // Lightweight scroll spy to keep Public Page menu active indicator in sync
  useEffect(() => {
    const sectionIds = isArtSchool
      ? [
          'pp-about',
          'pp-courses',
          'pp-works',
          'pp-gallery-honors',
          'pp-calendar',
          'pp-mart',
          'pp-connect',
        ]
      : [
          ...(isExplorer ? ['pp-seals', 'pp-ao-zones'] : []),
          ...(isExplorer ? ['pp-following'] : []),
          'pp-about',
          'pp-mart',
          ...(!isExplorer ? ['pp-works'] : []),
          'pp-collections',
          ...(isProfessionalArtist ? ['pp-certification'] : []),
          ...(isProfessionalArtist ? ['pp-calendar'] : []),
          ...(isProfessionalArtist ? ['pp-highlights', 'pp-followers'] : ['pp-highlights']),
          'pp-connect',
        ];
    const handleScroll = () => {
      const offset = 150;
      let current = isExplorer ? 'pp-seals' : 'pp-about';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offset) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [creator.id, isArtSchool, isExplorer, isProfessionalArtist]);

  const enrolledStudentIdSet = useMemo(
    () => new Set(schoolCircle?.studentProfileIds || []),
    [schoolCircle]
  );

  const isViewerArtStudent = Boolean(
    currentUser && activeProfile && activeProfile.userType === 'Art Student'
  );
  const isViewerInThisSchoolCircle = Boolean(
    isViewerArtStudent && activeProfile && enrolledStudentIdSet.has(activeProfile.id)
  );

  // Strictly only Art Students added to THIS Art School's School Circle (most recently added first)
  const artStudentPortraits = useMemo(() => {
    if (!isArtSchool) return [];
    const enrolledIds = Array.isArray(schoolCircle?.studentProfileIds)
      ? [...schoolCircle.studentProfileIds].reverse()
      : [];
    if (enrolledIds.length === 0) return [];
    const creatorById = new Map(creators.map((c) => [c.id, c]));
    return enrolledIds
      .map((id) => creatorById.get(id))
      .filter(
        (c): c is CreatorProfile =>
          Boolean(
            c &&
              !c.isSuspended &&
              c.avatar &&
              c.avatar.trim() &&
              !failedMediaIds[`student-collage-${c.id}`]
          )
      );
  }, [isArtSchool, schoolCircle, creators, failedMediaIds]);

  const handleAddStudentToSchoolCircle = () => {
    if (isOwnProfile && onOpenSchoolCircle) {
      onOpenSchoolCircle();
      return;
    }
    if (isViewerArtStudent && activeProfile) {
      if (isViewerInThisSchoolCircle) {
        navigateToProfileTab('school-wall', activeProfile.id);
        showToast(`Opened your School Wall for ${displayName}`);
      } else {
        addStudentToSchoolCircle(creator.id, activeProfile.id);
      }
      return;
    }
    window.dispatchEvent(
      new CustomEvent('artistocean:open-institutional-onboarding', {
        detail: {
          profileType: 'Individual',
          userType: 'Art Student',
          schoolProfileId: creator.id,
          schoolName: displayName,
        },
      })
    );
    setActiveModal('onboarding');
  };

  const isFollowing = isFollowingInApp(creator.id);

  // Art Explorer: Resolve the other users/creators this Art Explorer follows (synced with My Profile -> Following Artists)
  const explorerFollowedPeople = useMemo(() => {
    if (!isExplorer) return [];
    const activeCreators = creators.filter((c) => c.id !== creator.id && !c.isSuspended);
    const explicitlyFollowed = activeCreators.filter((c) => followedCreatorIds.includes(c.id));
    if (explicitlyFollowed.length > 0) {
      return explicitlyFollowed;
    }
    return activeCreators
      .filter((c) => c.userType === 'Professional Artist' || c.userType === 'Art Student' || isArtSchoolProfile(c))
      .slice(0, 12);
  }, [isExplorer, creators, creator.id, followedCreatorIds]);

  // Professional Artist: Resolve people who follow this artist (puts logged-in viewer first if following)
  const artistFollowersList = useMemo(() => {
    if (!isProfessionalArtist) return [];
    const pool = creators.filter((c) => c.id !== creator.id && !c.isSuspended);
    let seed = 0;
    for (let i = 0; i < creator.id.length; i++) {
      seed = (seed * 31 + creator.id.charCodeAt(i)) % 100000;
    }
    const rotated =
      pool.length > 0
        ? [...pool.slice(seed % pool.length), ...pool.slice(0, seed % pool.length)]
        : [];
    const ordered: CreatorProfile[] = [];
    const seen = new Set<string>();
    if (isFollowing && activeProfile && activeProfile.id !== creator.id) {
      ordered.push(activeProfile);
      seen.add(activeProfile.id);
    }
    for (const member of rotated) {
      if (!seen.has(member.id)) {
        ordered.push(member);
        seen.add(member.id);
      }
    }
    return ordered;
  }, [isProfessionalArtist, creators, creator.id, isFollowing, activeProfile]);

  const totalArtistFollowersCount = Math.max(followersCount, artistFollowersList.length);

  const defaultInquiryType = isArtSchool
    ? 'Course Admissions & Enrollment'
    : 'Commissions & Collaborations';

  // Direct Studio Inquiry Form state
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    inquiryType: defaultInquiryType,
    message: '',
  });

  useEffect(() => {
    setContactForm((prev) => ({
      ...prev,
      inquiryType: defaultInquiryType,
    }));
  }, [creator.id, defaultInquiryType]);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [primeGateModalOpen, setPrimeGateModalOpen] = useState(false);
  const [primeGateTrigger, setPrimeGateTrigger] = useState<'phone' | 'whatsapp'>('phone');

  // Viewer Contact Visibility Permissions
  const isLoggedOut = !currentUser;
  const viewerIsPrime = activeProfile?.tier === 'prime' || Boolean(currentUser?.isAdmin);
  const isTargetArtistOrStudent =
    creator.userType === 'Professional Artist' || creator.userType === 'Art Student';
  const canViewFullPhone =
    Boolean(currentUser) &&
    (Boolean(isOwnProfile) || viewerIsPrime || (!isTargetArtistOrStudent && !isArtSchool));
  const canDirectContactWhatsApp = canViewFullPhone;
  const canViewFullEmail = canViewFullPhone;
  const canViewSocials = canViewFullPhone;

  // Social links resolved for profile
  const loggedInUserSocials = useMemo(() => {
    if (!activeProfile?.id) return [];
    return appSocialLinks.filter((s) => s.creatorId === activeProfile.id);
  }, [appSocialLinks, activeProfile?.id]);

  const profileCreatorSocials = useMemo(() => {
    if (socialLinks && socialLinks.length > 0) return socialLinks;
    return appSocialLinks.filter((s) => s.creatorId === creator.id);
  }, [socialLinks, appSocialLinks, creator.id]);

  const effectiveSocialLinks = useMemo(() => {
    if (isOwnProfile || activeProfile?.id === creator.id) {
      return loggedInUserSocials.length > 0 ? loggedInUserSocials : profileCreatorSocials;
    }
    return profileCreatorSocials.length > 0 ? profileCreatorSocials : loggedInUserSocials;
  }, [isOwnProfile, activeProfile?.id, creator.id, loggedInUserSocials, profileCreatorSocials]);

  const displayName = creator.artistName || creator.name;
  const monogram = (displayName || 'A').trim().charAt(0).toUpperCase();

  const rawDigits =
    (creator.mobileNumber || '').replace(/\D/g, '').slice(-10) ||
    (creator.id === 'creator-ashwini' ? '9980154321' : '9845012345');
  const fullPhoneDisplay = `+91 ${rawDigits.slice(0, 5)} ${rawDigits.slice(5)}`;
  const maskedPhoneDisplay = `+91 ${rawDigits.slice(0, 5)} •••••`;
  const normalizedWhatsApp = `91${rawDigits}`;
  const creatorEmail =
    creator.email ||
    `${(creator.artistName || creator.name).toLowerCase().replace(/[^a-z0-9]/g, '') || 'studio'}@artistocean.com`;
  const maskedEmailDisplay = `${creatorEmail.slice(0, 3)}••••@${creatorEmail.split('@')[1] || 'artistocean.com'}`;
  const whatsappUrl = `https://wa.me/${normalizedWhatsApp}?text=${encodeURIComponent(
    `Hello ${displayName}, I visited your ArtistOcean portfolio and would love to connect.`
  )}`;

  const artistOceanId = getArtistOceanId(creator);
  const myCreations = useMemo(
    () => creations.filter((cr) => cr.creatorId === creator.id),
    [creations, creator.id]
  );
  const myPosts = useMemo(
    () => posts.filter((p) => p.creatorId === creator.id),
    [posts, creator.id]
  );
  // For Art Schools: "Campus Notice Board / School Announcements" pulls strictly from
  // posts published via "School Circle" -> "Publish to School Circle & Student School Wall"
  const schoolCircleAnnouncements = useMemo(() => {
    if (!isArtSchool) return [];
    const expectedSchoolCircleId = `school-circle-${creator.id}`;
    const activeSchoolCircleId = schoolCircle?.id;
    return posts.filter((p) => {
      if (p.creatorId !== creator.id) return false;
      if (
        p.circleId &&
        (p.circleId === expectedSchoolCircleId ||
          (activeSchoolCircleId && p.circleId === activeSchoolCircleId))
      ) {
        return true;
      }
      return p.id.startsWith('demo-post-school-');
    });
  }, [isArtSchool, posts, creator.id, schoolCircle?.id]);
  const creatorAwards = useMemo(() => getDefaultAwardsForCreator(creator), [creator]);
  const primeStatus = useMemo(() => getPrimeSubscriptionStatus(creator), [creator]);

  // Active AO Mart studio listings for this creator (from Studio Hub AO Mart)
  const creatorMartItems = useMemo(
    () => martItems.filter((m) => m.sellerProfileId === creator.id && m.isActive),
    [martItems, creator.id]
  );

  // Public curated collections for Art Explorers (from Studio Hub My Collections)
  const publicCollections = useMemo(
    () => userCollections.filter((col) => col.creatorId === creator.id && !col.isPrivate),
    [userCollections, creator.id]
  );

  const creatorEvents = useMemo(() => {
    const cityKey = (creator.cityVillage || creator.district || '').toLowerCase();
    const stateKey = (creator.state || '').toLowerCase();
    const catKey = (creator.primaryCategory || '').toLowerCase();
    return events
      .filter((ev) => {
        const hostMatch =
          ev.organizerId === creator.id ||
          (ev.organizerName || '').toLowerCase().includes((displayName || '').toLowerCase());
        const regionMatch =
          (cityKey && (ev.location || '').toLowerCase().includes(cityKey)) ||
          (stateKey && (ev.state || '').toLowerCase().includes(stateKey));
        const catMatch = catKey && (ev.category || '').toLowerCase() === catKey;
        return hostMatch || (regionMatch && catMatch);
      })
      .slice(0, 4);
  }, [events, creator.id, creator.cityVillage, creator.district, creator.state, creator.primaryCategory, displayName]);

  const schoolPublicEvents = useMemo(() => {
    const schoolNameLower = (creator.artistName || creator.name || '').trim().toLowerCase();
    return events
      .filter((ev) => {
        const belongs =
          ev.organizerId === creator.id ||
          (schoolNameLower &&
            (ev.organizerName || '').trim().toLowerCase() === schoolNameLower);
        if (!belongs) return false;
        return ev.visibility !== 'Private' && ev.status !== 'Draft';
      })
      .sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  }, [events, creator.id, creator.artistName, creator.name]);

  const isIndividualSealProfile = isIndividualProfileForSeal(creator.profileType, creator.userType);
  const isVerifiedAccount = creator.verificationStatus === 'verified';
  const sealRoleLabel = getSealRoleLabel(creator.profileType, creator.userType, isExplorer);
  const verificationSealToUse = getVerificationSealSrc(creator.verificationStatus);
  const basicSealToUse = getIndividualTierSealSrc('basic', creator.userType, isExplorer, creator.profileType);
  const primeSealToUse = getIndividualTierSealSrc('prime', creator.userType, isExplorer, creator.profileType);
  const activeSealImg = getSealUrl(isPrime ? primeSealToUse : basicSealToUse);
  const activeVerificationSealImg = getSealUrl(verificationSealToUse);

  const currentDisciplines = Array.from(
    new Set(
      (creator.categories && creator.categories.length > 0
        ? creator.categories
        : [creator.primaryCategory || 'Visual Art']
      ).filter(Boolean)
    )
  ) as CreativeCategory[];

  const showcaseCategories = [
    'All',
    ...Array.from(new Set(myCreations.map((c) => c.category).filter(Boolean))),
  ];
  const filteredCreations =
    selectedShowcaseFilter === 'All'
      ? myCreations
      : myCreations.filter((c) => c.category === selectedShowcaseFilter);

  const cityRegion = [creator.cityVillage || creator.district, creator.state].filter(Boolean).join(', ');
  const locationString = [
    creator.locality || creator.cityVillage || creator.district,
    creator.state || 'Karnataka',
    creator.country || 'India',
  ]
    .filter(Boolean)
    .join(', ');

  const aboutSchoolRawContent = useMemo(
    () => (autoBiographyFullText !== undefined ? autoBiographyFullText : creator.bio || '').trim(),
    [autoBiographyFullText, creator.bio]
  );

  const aboutSchoolPreview = useMemo(
    () => extractAboutSchoolPreview(aboutSchoolRawContent, 300),
    [aboutSchoolRawContent]
  );

  const leadBio = isArtSchool
    ? aboutSchoolPreview.previewText
    : (autoBiographyFullText && autoBiographyFullText.trim()) ||
      creator.bio ||
      (isStudent
        ? 'Fine Arts scholar exploring contemporary Indian aesthetics, heritage craft preservation, and modern studio practice.'
        : isArtist
        ? 'Independent creative practitioner dedicated to original studio work, live presentations, and cross-regional artistic collaborations.'
        : 'Cultural patron and arts enthusiast curating meaningful connections across regional Indian creative communities.');

  const bioHeadingLabel = isArtSchool
    ? 'About School'
    : autoBiographyTitle ||
      (isStudent
        ? 'Artist Apprentice & Fine Arts Scholar Auto Biography'
        : isArtist
        ? 'Professional Master Practitioner Auto Biography'
        : 'Cultural Patron & Art Explorer Auto Biography');

  const bioPhilosophyQuote = isArtSchool ? '' : (autoBiographyPhilosophy || '').trim();

  const heroSubtitle = useMemo(() => {
    const sourceText = isArtSchool
      ? aboutSchoolPreview.previewText ||
        creator.schoolDetails?.aboutInstitution ||
        `${displayName} — Art School on ArtistOcean.`
      : leadBio;
    const firstSentence = sourceText.split(/(?<=[.!?])\s+/)[0] || sourceText;
    return firstSentence.length > 160 ? `${firstSentence.slice(0, 157).trim()}…` : firstSentence;
  }, [isArtSchool, aboutSchoolPreview.previewText, creator.schoolDetails?.aboutInstitution, displayName, leadBio]);

  const visiblePosts = showAllPosts ? myPosts : myPosts.slice(0, 3);
  const visibleSchoolAnnouncements = showAllPosts
    ? schoolCircleAnnouncements
    : schoolCircleAnnouncements.slice(0, 5);

  const formatAnnouncementDate = (rawDate: string) => {
    if (!rawDate) return '';
    const parsed = Date.parse(rawDate);
    if (Number.isNaN(parsed)) return rawDate;
    return new Date(parsed).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Close modals on Escape and navigate lightbox gallery with Arrow keys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxMedia) setLightboxMedia(null);
        if (activeAnnouncement) setActiveAnnouncement(null);
        if (primeGateModalOpen) setPrimeGateModalOpen(false);
      } else if (lightboxMedia?.gallery && lightboxMedia.gallery.length > 1) {
        const len = lightboxMedia.gallery.length;
        const curr = lightboxMedia.index ?? 0;
        if (e.key === 'ArrowRight') {
          const nextIdx = (curr + 1) % len;
          setLightboxMedia({ ...lightboxMedia, url: lightboxMedia.gallery[nextIdx], index: nextIdx });
        } else if (e.key === 'ArrowLeft') {
          const prevIdx = (curr - 1 + len) % len;
          setLightboxMedia({ ...lightboxMedia, url: lightboxMedia.gallery[prevIdx], index: prevIdx });
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxMedia, activeAnnouncement, primeGateModalOpen]);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    if (activeCourseDetails) {
      setActiveCourseDetails(null);
      window.setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenCourseDetails = (course: ArtSchoolCourse) => {
    setActiveCourseDetails(course);
    setActiveSection('pp-courses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInquireAboutCourse = (course: ArtSchoolCourse) => {
    const ageLabel = formatCourseAgeRange(course.minAge, course.maxAge);
    setContactForm((prev) => ({
      ...prev,
      inquiryType: 'Course Admissions & Enrollment',
      message: `Hello ${displayName}, I would like to inquire about enrolling in "${course.title}" (Eligible Age: ${ageLabel}). Please share upcoming batch schedules and admission details.`,
    }));
    setActiveCourseDetails(null);
    window.setTimeout(() => {
      const el = document.getElementById('pp-connect');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const publicProfileDisplayUrl = getPublicProfileDisplayUrl(creator);
  const publicProfileCanonicalUrl = getPublicProfileUrl(creator);

  const handleShareAnnouncement = async (announcement: Post) => {
    const shareTitle = `${displayName} — ${announcement.eventDetails?.title || 'School Announcement'}`;
    const shareText = `${shareTitle}\n\n${announcement.text}\n\n${publicProfileCanonicalUrl}`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: shareTitle,
          text: announcement.text,
          url: publicProfileCanonicalUrl,
        });
        showToast('School announcement shared.');
        return;
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Clipboard fallback ignored
    }
    setAnnouncementShared(true);
    showToast('School announcement & link copied to clipboard.');
    window.setTimeout(() => setAnnouncementShared(false), 2200);
  };

  const handleCopyPublicLink = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(publicProfileCanonicalUrl);
    setCopiedLink(true);
    showToast(`Public profile URL copied: ${publicProfileDisplayUrl}`);
    setTimeout(() => setCopiedLink(false), 2400);
  };

  const handleCopyId = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(artistOceanId);
    setCopiedId(true);
    showToast(`Artist Ocean ID copied: ${artistOceanId}`);
    setTimeout(() => setCopiedId(false), 2400);
  };

  const handleToggleFollow = () => {
    if (isLoggedOut) {
      showToast('Please log in to follow this creator.');
      setActiveModal('login');
      return;
    }
    const wasFollowing = isFollowing;
    toggleFollow(creator.id);
    setFollowersCount((prev) => (wasFollowing ? Math.max(0, prev - 1) : prev + 1));
    showToast(wasFollowing ? `Unfollowed ${displayName}` : `Now following ${displayName}`);
  };

  const handleAddMartItem = (itemId: string, itemTitle: string) => {
    addToMartCart(itemId, 1);
    setRecentlyAddedMartIds((prev) => ({ ...prev, [itemId]: true }));
    showToast(`Added "${itemTitle}" to your AO Mart cart.`);
    setTimeout(() => {
      setRecentlyAddedMartIds((prev) => ({ ...prev, [itemId]: false }));
    }, 2200);
  };

  const handleToggleLikeCreation = (creationId: string, initialLikes: number) => {
    if (isLoggedOut) {
      showToast('Please log in to appreciate creations.');
      setActiveModal('login');
      return;
    }
    const currentlyLiked = Boolean(likedCreations[creationId]);
    const currentCount = creationLikeCounts[creationId] ?? initialLikes;
    setLikedCreations((prev) => ({ ...prev, [creationId]: !currentlyLiked }));
    setCreationLikeCounts((prev) => ({
      ...prev,
      [creationId]: currentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1,
    }));
  };

  const handleToggleLikePost = (postId: string, initialLikes: number) => {
    if (isLoggedOut) {
      showToast('Please log in to like studio notes.');
      setActiveModal('login');
      return;
    }
    const currentlyLiked = Boolean(likedPosts[postId]);
    const currentCount = postLikeCounts[postId] ?? initialLikes;
    setLikedPosts((prev) => ({ ...prev, [postId]: !currentlyLiked }));
    setPostLikeCounts((prev) => ({
      ...prev,
      [postId]: currentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1,
    }));
  };

  const handleToggleAudio = (creationId: string) => {
    if (playingAudioId === creationId) {
      setPlayingAudioId(null);
    } else {
      setPlayingAudioId(creationId);
      showToast('Playing audio preview');
    }
  };

  const handleWhatsAppClick = () => {
    if (isLoggedOut) {
      showToast('Please log in to connect on WhatsApp.');
      setActiveModal('login');
      return;
    }
    if (!canDirectContactWhatsApp) {
      setPrimeGateTrigger('whatsapp');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires Prime membership.');
      return;
    }
    trackAoEvent('whatsapp_contact_clicked', {
      module: 'profiles',
      entityId: creator?.id,
    });
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopyPhone = () => {
    if (isLoggedOut) {
      showToast('Please log in to view contact details.');
      setActiveModal('login');
      return;
    }
    if (!canViewFullPhone) {
      setPrimeGateTrigger('phone');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Full phone access requires Prime membership.');
      return;
    }
    if (navigator.clipboard) navigator.clipboard.writeText(fullPhoneDisplay);
    setCopiedPhone(true);
    showToast(`Phone copied: ${fullPhoneDisplay}`);
    setTimeout(() => setCopiedPhone(false), 2400);
  };

  const handleCopyEmail = () => {
    if (isLoggedOut) {
      showToast('Please log in to view studio email.');
      setActiveModal('login');
      return;
    }
    if (!canViewFullEmail) {
      setPrimeGateTrigger('phone');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Studio email requires Prime membership.');
      return;
    }
    if (navigator.clipboard) navigator.clipboard.writeText(creatorEmail);
    setCopiedEmail(true);
    showToast(`Email copied: ${creatorEmail}`);
    setTimeout(() => setCopiedEmail(false), 2400);
  };

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggedOut) {
      showToast('Please log in to send a studio inquiry.');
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
      showToast(`Inquiry sent to ${displayName}.`);
    }, 450);
  };

  const handleResetContact = () => {
    setContactForm({
      name: '',
      email: '',
      phone: '',
      inquiryType: defaultInquiryType,
      message: '',
    });
    setContactSubmitted(false);
  };

  const servicesList = useMemo(() => {
    const rawServices = creator.professionalServices || creator.artProfessionalServices;
    if (!rawServices) return [];
    return rawServices
      .split(/[·•\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }, [creator.professionalServices, creator.artProfessionalServices]);

  const directChannelsContent = (
    <div className="flex flex-col justify-between gap-6 w-full h-full">
      <div className="space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
            {isArtSchool ? 'Admissions & Campus Desk' : 'Direct Channels'}
          </div>
          <h2
            style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
            className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading leading-snug ${
              isArtSchool
                ? 'fredericka-the-great-regular font-fredericka font-normal'
                : 'font-bold'
            }`}
          >
            {isArtSchool ? `Visit or Call ${displayName.split(/\s+/)[0]}` : `Connect with ${displayName.split(/\s+/)[0]}`}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {isArtSchool
              ? 'Reach the admissions desk directly for course enrollment, studio visits, scholarships, or institutional partnerships.'
              : 'Reach the studio directly for bookings, commissions, exhibitions, or collaborations.'}
          </p>
        </div>

        {/* Primary WhatsApp Action */}
        <button
          type="button"
          onClick={handleWhatsAppClick}
          className={`w-full flex items-center justify-between gap-3 rounded-xl border border-[#DFC686]/80 bg-[#192868] hover:bg-[#131F54] text-white ao-theme-btn ${
            themeBtnWhiteText ? 'onboarding-white-text' : ''
          } px-4 py-3.5 text-sm font-semibold transition-colors cursor-pointer`}
        >
          <span className="inline-flex items-center gap-2.5">
            <WhatsAppIcon className={`h-4 w-4 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
            <span>
              {canDirectContactWhatsApp
                ? 'Message on WhatsApp'
                : isLoggedOut
                ? 'WhatsApp (Sign In Required)'
                : 'WhatsApp (Prime Access)'}
            </span>
          </span>
          {canDirectContactWhatsApp ? (
            <ArrowUpRight className={`h-4 w-4 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
          ) : (
            <Lock className={`h-4 w-4 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
          )}
        </button>

        {/* Clean Contact Lines */}
        <div className="divide-y divide-[#F1EBD9]">
          {/* Phone */}
          <div className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Telephone {!canViewFullPhone && `· ${isLoggedOut ? 'Sign In' : 'Prime'}`}
              </div>
              <div className="font-mono text-sm font-semibold text-[#192868] ao-theme-heading mt-0.5 tabular-nums truncate">
                {canViewFullPhone ? fullPhoneDisplay : maskedPhoneDisplay}
              </div>
            </div>
            {canViewFullPhone ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`tel:+91${rawDigits}`}
                  className="rounded-lg border border-[#DFD4BC] hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-3 py-1.5 text-xs font-semibold transition-colors"
                >
                  Call
                </a>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="rounded-lg p-1.5 text-slate-500 hover:text-[#192868] hover:bg-[#FAF6EA] ao-theme-nav-link transition-colors cursor-pointer"
                  title="Copy phone number"
                >
                  {copiedPhone ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCopyPhone}
                className="rounded-lg border border-[#E5C97B] bg-[#FBF4DF] hover:bg-[#F7E8BE] text-[#7A5710] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                {isLoggedOut ? 'Sign In' : 'Unlock'}
              </button>
            )}
          </div>

          {/* Email */}
          <div className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Studio Email {!canViewFullEmail && `· ${isLoggedOut ? 'Sign In' : 'Prime'}`}
              </div>
              <div className="font-mono text-sm font-semibold text-[#192868] ao-theme-heading mt-0.5 truncate">
                {canViewFullEmail ? creatorEmail : maskedEmailDisplay}
              </div>
            </div>
            {canViewFullEmail ? (
              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`mailto:${creatorEmail}`}
                  className="rounded-lg border border-[#DFD4BC] hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-3 py-1.5 text-xs font-semibold transition-colors"
                >
                  Email
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="rounded-lg p-1.5 text-slate-500 hover:text-[#192868] hover:bg-[#FAF6EA] ao-theme-nav-link transition-colors cursor-pointer"
                  title="Copy studio email"
                >
                  {copiedEmail ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleCopyEmail}
                className="rounded-lg border border-[#E5C97B] bg-[#FBF4DF] hover:bg-[#F7E8BE] text-[#7A5710] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                {isLoggedOut ? 'Sign In' : 'Unlock'}
              </button>
            )}
          </div>

          {/* Location */}
          <div className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Location {!canViewFullPhone && `· ${isLoggedOut ? 'Sign In' : 'Prime'}`}
              </div>
              <div className="text-sm font-semibold text-[#192868] ao-theme-heading mt-0.5 truncate">
                {canViewFullPhone ? locationString : '••••••••••••••••••••••••'}
              </div>
            </div>
            {!canViewFullPhone && (
              <button
                type="button"
                onClick={() => {
                  if (isLoggedOut) {
                    setActiveModal('login');
                  } else {
                    setPrimeGateTrigger('phone');
                    setPrimeGateModalOpen(true);
                  }
                }}
                className="rounded-lg border border-[#E5C97B] bg-[#FBF4DF] hover:bg-[#F7E8BE] text-[#7A5710] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                {isLoggedOut ? 'Sign In' : 'Unlock'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Official Social Links (Clean quiet grid) */}
      {effectiveSocialLinks.length > 0 && (
        <div className="pt-4 border-t border-[#EFE8D8] space-y-2.5">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
            Online Presence
          </div>
          <div className="flex flex-wrap gap-2">
            {effectiveSocialLinks.map((item) => {
              const config = getPlatformConfig(item.platform);
              return (
                <a
                  key={item.id}
                  href={canViewSocials ? item.url : '#unlock-social'}
                  target={canViewSocials ? '_blank' : undefined}
                  rel={canViewSocials ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (isLoggedOut) {
                      e.preventDefault();
                      showToast('Please log in to open social channels.');
                      setActiveModal('login');
                    } else if (!canViewSocials) {
                      e.preventDefault();
                      setPrimeGateTrigger('phone');
                      setPrimeGateModalOpen(true);
                      showToast('Prime Feature: Direct social links require Prime membership.');
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#E7DEC8] bg-[#FCFBF7] hover:bg-[#FAF3E0] hover:border-[#D4BE8C] px-3 py-2 text-xs font-semibold text-[#192868] ao-theme-btn-outline transition-colors"
                >
                  <PlatformBrandIcon platform={item.platform} className="h-3.5 w-3.5" />
                  <span>{config.name}</span>
                  {!canViewSocials && <Lock className="h-3 w-3 text-[#9E7422]" />}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  if (isProfessionalArtist && isViewingAutobiography) {
    const canOwnerEditBio = Boolean(
      currentUser && (currentUser.profileId === creator.id || currentUser.id === creator.userId)
    );
    return (
      <ArtistAutobiographyPage
        creator={creator}
        registeredUserType={registeredUserType}
        isStudent={isStudent}
        isExplorer={isExplorer}
        isPrime={isPrime}
        explorerCircles={explorerCircles}
        autoBiographyTitle={bioHeadingLabel}
        autoBiographyFullText={leadBio}
        autoBiographyPhilosophy={bioPhilosophyQuote}
        publicProfileUrl={publicProfileCanonicalUrl}
        onBackToPublicProfile={() => {
          setIsViewingAutobiography(false);
          try {
            const url = new URL(window.location.href);
            if (url.searchParams.has('bio')) {
              url.searchParams.delete('bio');
              window.history.replaceState({}, '', url.toString());
            }
          } catch {
            // ignore URL errors
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        backButtonLabel="Back to Public Profile"
        onEditInMyProfile={
          canOwnerEditBio
            ? () => {
                setIsViewingAutobiography(false);
                navigateToProfileTab('biography', creator.id);
              }
            : undefined
        }
        onNavigateToCircle={(circleId, circle) => {
          setIsViewingAutobiography(false);
          onNavigateToCircle(circleId, circle);
        }}
        showToast={showToast}
        isLoggedIn={Boolean(currentUser)}
        isOwnProfile={canOwnerEditBio}
      />
    );
  }

  if (isProfessionalArtist && isViewingFollowersPage) {
    return (
      <ArtistFollowersPage
        creator={creator}
        followers={artistFollowersList}
        totalFollowersCount={totalArtistFollowersCount}
        isFollowingInApp={isFollowingInApp}
        onToggleFollow={(targetId) => toggleFollow(targetId)}
        onOpenFollowerProfile={(targetId) => {
          setIsViewingFollowersPage(false);
          navigateToPublicProfile(targetId);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBackToPublicProfile={() => {
          setIsViewingFollowersPage(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        activeProfileId={activeProfile?.id}
      />
    );
  }

  return (
    <div
      id="public-profile-landing"
      style={{
        fontFamily: isArtSchool ? undefined : SANS_FONT,
        ...(hasCustomSchoolTheme && artSchoolTheme ? artSchoolTheme.cssVars : {}),
      }}
      className={`w-full min-h-screen ${
        isExplorer ? 'bg-white text-slate-900' : 'bg-[#FAF3E0] text-[#1A2238]'
      } overflow-x-hidden antialiased ${
        hasCustomSchoolTheme ? 'ao-school-custom-theme' : ''
      }`}
    >
      {/* ========================================================================= */}
      {/* 1. STANDALONE PUBLIC PROFILE HEADER BAR (Sole Top Navigation Menu)        */}
      {/* ========================================================================= */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#E4D5B2] shadow-[0_8px_28px_-18px_rgba(9,20,52,0.22)]">
        {/* Brushed Metallic-Gold Top Trim Hairline */}
        <div
          className="h-[2.5px] w-full"
          style={{ backgroundImage: GOLD_DIVIDER_BAR }}
          aria-hidden="true"
        />
        <div
          className={`${
            isArtSchool
              ? 'w-full px-4 sm:px-6 lg:px-10 xl:px-12'
              : 'max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8'
          } h-16 flex items-center justify-between gap-4 sm:gap-6`}
        >
          {/* Zone 1: Artist Monogram & Identity */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
          >
            <div
              className="h-9 w-9 rounded-full p-[1.5px] shrink-0 shadow-[0_4px_12px_-4px_rgba(143,91,16,0.45)]"
              style={{ backgroundImage: GOLD_FOIL_FRAME }}
            >
              <div className="h-full w-full rounded-full bg-gradient-to-br from-[#0A1E5E] to-[#051032] text-[#FCE28E] flex items-center justify-center font-semibold text-sm overflow-hidden">
                {!avatarFailed && creator.avatar ? (
                  <img
                    src={creator.avatar}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span style={{ fontFamily: SERIF_FONT }}>{monogram}</span>
                )}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-[#1B2B65] ao-theme-heading truncate leading-tight group-hover:text-[#9E7422] transition-colors">
                {displayName}
              </div>
              <div className="text-xs text-slate-500 truncate leading-tight mt-0.5">
                {creator.primaryCategory || 'Visual Art'}
                {cityRegion ? ` · ${cityRegion}` : ''}
              </div>
            </div>
          </button>

          {/* Zone 2: Public Profile Section Links + Branded Artist Ocean Link Pill */}
          {!isViewingSchoolWall && (
            <nav
              aria-label="Portfolio sections"
              className="hidden md:flex items-center gap-3 lg:gap-4 text-[13px] font-medium text-slate-600 shrink-0"
            >
              {[
                {
                  id: 'pp-seals',
                  label: 'Seals',
                  visible: isExplorer,
                },
                {
                  id: 'pp-ao-zones',
                  label: 'AO Zones',
                  visible: isExplorer,
                },
                {
                  id: 'pp-following',
                  label: 'People I Follow',
                  visible: isExplorer,
                },
                { id: 'pp-about', label: 'About', visible: true },
                {
                  id: 'pp-courses',
                  label: 'Courses',
                  visible: isArtSchool,
                },
                {
                  id: 'pp-mart',
                  label: isArtSchool ? 'School Store' : (isProfessionalArtist ? 'AO Mart' : 'Shop'),
                  visible: isArtSchool || isProfessionalArtist || creatorMartItems.length > 0,
                },
                {
                  id: 'pp-works',
                  label: isArtSchool ? 'Showcase' : 'Selected Works',
                  visible: !isExplorer && (isProfessionalArtist || isArtSchool || isStudent || myCreations.length > 0),
                },
                {
                  id: 'pp-gallery-honors',
                  label: 'Campus',
                  visible: isArtSchool,
                },
                { id: 'pp-collections', label: 'Collections', visible: isExplorer && publicCollections.length > 0 },
                {
                  id: 'pp-certification',
                  label: 'Seals',
                  visible: isProfessionalArtist,
                },
                {
                  id: 'pp-calendar',
                  label: isArtSchool ? 'Events & Honors' : 'Events & Calendar',
                  visible: isArtSchool || isProfessionalArtist,
                },
                {
                  id: 'pp-highlights',
                  label: isProfessionalArtist ? 'Honors & Notes' : 'Honors & Events',
                  visible: !isArtSchool && !isExplorer && (creatorAwards.length > 0 || myPosts.length > 0 || (!isProfessionalArtist && creatorEvents.length > 0)),
                },
                {
                  id: 'pp-followers',
                  label: 'Followers',
                  visible: isProfessionalArtist,
                },
                { id: 'pp-connect', label: isArtSchool ? 'Admissions' : 'Contact', visible: true },
              ]
                .filter((navItem) => navItem.visible)
                .map((navItem) => {
                  const isNavActive =
                    (isViewingAllGallery && navItem.id === 'pp-gallery') ||
                    (!isViewingAllGallery && activeSection === navItem.id);
                  return (
                    <button
                      key={navItem.id}
                      type="button"
                      onClick={() => {
                        if (isViewingAllGallery || activeCourseDetails) {
                          setIsViewingAllGallery(false);
                          setActiveCourseDetails(null);
                          window.setTimeout(() => scrollToSection(navItem.id), 60);
                        } else {
                          scrollToSection(navItem.id);
                        }
                      }}
                      title={undefined}
                      aria-current={isNavActive ? 'location' : undefined}
                      className={`relative px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        isNavActive
                          ? hasCustomSchoolTheme
                            ? 'font-bold ao-theme-nav-active'
                            : 'font-bold text-[#1B2B65] bg-[#FAF6EA]'
                          : 'text-slate-600 hover:text-[#1B2B65] ao-theme-nav-link'
                      }`}
                    >
                      <span>{navItem.label}</span>
                      {isNavActive && (
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-2 -bottom-0.5 h-[2px] rounded-full ${
                            hasCustomSchoolTheme ? 'ao-theme-nav-indicator' : 'bg-[#C78C20]'
                          }`}
                        />
                      )}
                    </button>
                  );
                })}

              {/* Compact Branded AO Mart Storefront Link (Matches AO Main Menu Style) */}
              <span className="h-4 w-px bg-stone-200/95 shrink-0" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  if (isArtSchool || isProfessionalArtist) {
                    openAOMartStorefront(creator.id);
                  } else {
                    setCurrentView('mart');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
                className="group inline-flex items-center gap-1.5 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white hover:border-[#D4BE8C] px-2.5 py-1 shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95"
                title={
                  isArtSchool || isProfessionalArtist
                    ? `Open ${displayName} AO Mart Storefront`
                    : 'Enter AO Mart Shopping Storefront'
                }
                aria-label={isArtSchool || isProfessionalArtist ? `Open ${displayName} AO Mart Storefront` : 'AO Mart'}
              >
                <img
                  src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                  alt="AO Mart"
                  className="h-[18px] w-auto object-contain block transition-opacity group-hover:opacity-90"
                />
              </button>

              {/* Conditional AO Mart Cart Icon Button (Shown Once User Adds an Item to Cart) */}
              {martCartCount > 0 && (
                <button
                  type="button"
                  onClick={openAOMartCart}
                  className={`group relative inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#192868] hover:bg-[#101C4D] text-[#FFFFFF] ao-theme-btn ${
                    themeBtnWhiteText ? 'onboarding-white-text' : ''
                  } px-2.5 py-1.5 shadow-[0_6px_16px_-6px_rgba(9,20,52,0.45)] transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-95`}
                  title="Open AO Mart Cart"
                  aria-label={`Open AO Mart Cart (${martCartCount} ${martCartCount === 1 ? 'item' : 'items'})`}
                >
                  <ShoppingCart
                    className={`h-4 w-4 stroke-[2.2] ${
                      themeBtnWhiteText ? 'text-[#FCE28E]' : 'text-[#091434]'
                    }`}
                  />
                  <span className="text-xs font-bold">Cart</span>
                  <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2C14B] px-1 text-[10px] font-extrabold text-[#091434] tabular-nums">
                    {martCartCount > 99 ? '99+' : martCartCount}
                  </span>
                </button>
              )}
            </nav>
          )}

          {/* Zone 3: Quiet Utility Actions (+ Compact AO Mart Pill, Cart Icon & Menu Toggle on Mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Mobile Compact AO Mart Storefront Link */}
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                if (isArtSchool || isProfessionalArtist) {
                  openAOMartStorefront(creator.id);
                } else {
                  setCurrentView('mart');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className="md:hidden inline-flex items-center gap-1 h-10 rounded-xl border border-stone-200/95 bg-[#FAF8F4] hover:bg-white px-2.5 shadow-[0_1px_2px_rgba(11,30,56,0.04)] transition-all shrink-0 cursor-pointer active:scale-95"
              title={
                isArtSchool || isProfessionalArtist
                  ? `Open ${displayName} AO Mart Storefront`
                  : 'Enter AO Mart Shopping Storefront'
              }
              aria-label={isArtSchool || isProfessionalArtist ? `Open ${displayName} AO Mart Storefront` : 'AO Mart'}
            >
              <img
                src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                alt="AO Mart"
                className="h-4 w-auto object-contain block"
              />
            </button>

            {/* Mobile Conditional AO Mart Cart Icon Button */}
            {martCartCount > 0 && (
              <button
                type="button"
                onClick={openAOMartCart}
                className={`md:hidden relative inline-flex items-center justify-center h-10 w-10 rounded-xl border border-[#DFC686] bg-[#192868] hover:bg-[#101C4D] ao-theme-btn ${
                  themeBtnWhiteText ? 'text-[#FCE28E]' : 'text-[#091434]'
                } shadow-sm transition-all shrink-0 cursor-pointer active:scale-95`}
                title="Open AO Mart Cart"
                aria-label={`Open AO Mart Cart (${martCartCount} ${martCartCount === 1 ? 'item' : 'items'})`}
              >
                <ShoppingCart className="h-4 w-4 stroke-[2.2]" />
                <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2C14B] border border-white px-1 text-[9px] font-extrabold text-[#091434] tabular-nums">
                  {martCartCount > 99 ? '99+' : martCartCount}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyPublicLink}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-[#1B2B65] ao-theme-btn-outline px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              title="Copy link to this public website"
            >
              {copiedLink ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#9E7422]" />
              )}
              <span>{copiedLink ? 'Copied' : 'Share'}</span>
            </button>

            {!isOwnProfile && onReturnToExplore ? (
              <button
                type="button"
                onClick={onReturnToExplore}
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-slate-700 ao-theme-btn-outline px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Directory</span>
              </button>
            ) : null}

            {/* Mobile Public Profile Menu Drawer Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileNavOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center h-10 w-10 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-[#1B2B65] ao-theme-heading transition-colors active:scale-95 cursor-pointer"
              aria-label={isMobileNavOpen ? 'Close menu' : 'Open portfolio menu'}
              aria-expanded={isMobileNavOpen}
            >
              {isMobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Extreme Right-End Proportional Exit "X" Button to Return to Artist Ocean */}
            <span className="hidden sm:block h-5 w-px bg-[#E5DAC0] mx-0.5 shrink-0" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                setIsMobileNavOpen(false);
                setActiveProfileTab('details');
                goBack();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center justify-center h-10 w-10 rounded-xl border border-[#D8CBB0] bg-[#FAF6EA] hover:bg-[#1B2B65] hover:border-[#1B2B65] text-[#1B2B65] hover:text-[#FFFFFF] ao-theme-exit-btn shadow-[0_1px_3px_rgba(11,30,56,0.08)] transition-all active:scale-95 cursor-pointer shrink-0"
              title="Exit Public Profile & Return to Artist Ocean"
              aria-label="Exit Public Profile and return to Artist Ocean"
            >
              <X className="h-5 w-5 stroke-[2.25] text-[#1B2B65] group-hover:text-[#FFFFFF] transition-colors" />
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu for Public Profile Sections */}
        {isMobileNavOpen && (
          <div className="md:hidden border-t border-[#EFE8D8] bg-white px-4 py-3 space-y-1.5 shadow-lg">
            <div className="flex flex-col text-sm font-medium text-slate-700 space-y-0.5">
              {[
                {
                  id: 'pp-seals',
                  label: 'Seals',
                  visible: isExplorer,
                },
                {
                  id: 'pp-ao-zones',
                  label: 'AO Zones',
                  visible: isExplorer,
                },
                {
                  id: 'pp-following',
                  label: 'People I Follow',
                  visible: isExplorer,
                },
                { id: 'pp-about', label: 'About', visible: true },
                {
                  id: 'pp-courses',
                  label: 'Courses',
                  visible: isArtSchool,
                },
                {
                  id: 'pp-mart',
                  label: isArtSchool ? 'School Store' : (isProfessionalArtist ? 'AO Mart' : 'Shop'),
                  visible: isArtSchool || isProfessionalArtist || creatorMartItems.length > 0,
                },
                {
                  id: 'pp-works',
                  label: isArtSchool ? 'Showcase' : 'Selected Works',
                  visible: !isExplorer && (isProfessionalArtist || isArtSchool || isStudent || myCreations.length > 0),
                },
                {
                  id: 'pp-gallery-honors',
                  label: 'Campus',
                  visible: isArtSchool,
                },
                { id: 'pp-collections', label: 'Collections', visible: isExplorer && publicCollections.length > 0 },
                {
                  id: 'pp-certification',
                  label: 'Seals',
                  visible: isProfessionalArtist,
                },
                {
                  id: 'pp-calendar',
                  label: isArtSchool ? 'Events & Honors' : 'Events & Calendar',
                  visible: isArtSchool || isProfessionalArtist,
                },
                {
                  id: 'pp-highlights',
                  label: isProfessionalArtist ? 'Honors & Notes' : 'Honors & Events',
                  visible: !isArtSchool && !isExplorer && (creatorAwards.length > 0 || myPosts.length > 0 || (!isProfessionalArtist && creatorEvents.length > 0)),
                },
                {
                  id: 'pp-followers',
                  label: 'Followers',
                  visible: isProfessionalArtist,
                },
                { id: 'pp-connect', label: isArtSchool ? 'Admissions' : 'Contact', visible: true },
              ]
                .filter((navItem) => navItem.visible)
                .map((navItem) => {
                  const isNavActive =
                    (isViewingAllGallery && navItem.id === 'pp-gallery') ||
                    (!isViewingAllGallery && activeSection === navItem.id);
                  return (
                    <button
                      key={`mob-${navItem.id}`}
                      type="button"
                      onClick={() => {
                        setIsMobileNavOpen(false);
                        if (isViewingAllGallery || activeCourseDetails) {
                          setIsViewingAllGallery(false);
                          setActiveCourseDetails(null);
                          window.setTimeout(() => scrollToSection(navItem.id), 60);
                        } else {
                          scrollToSection(navItem.id);
                        }
                      }}
                      className={`text-left min-h-[44px] flex items-center px-3.5 py-2.5 rounded-xl transition-colors cursor-pointer ${
                        isNavActive
                          ? hasCustomSchoolTheme
                            ? 'font-bold ao-theme-nav-active'
                            : 'font-bold bg-[#FAF6EA] text-[#1B2B65]'
                          : 'hover:bg-[#FAF6EA] hover:text-[#1B2B65] ao-theme-nav-link'
                      }`}
                    >
                      {navItem.label}
                    </button>
                  );
                })}
            </div>

            <div className="pt-2 border-t border-[#EFE8D8] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMobileNavOpen(false);
                  handleCopyPublicLink();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD4BC] bg-white text-[#1B2B65] ao-theme-btn-outline px-3.5 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5 text-[#9E7422]" />
                <span>{copiedLink ? 'Copied' : 'Share Portfolio'}</span>
              </button>

              {isArtSchool && artistOceanId && (
                <button
                  type="button"
                  onClick={handleCopyId}
                  title={`Copy Artist Ocean ID (${artistOceanId})`}
                  aria-label={`Copy AO ID ${artistOceanId}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#1B2B65] ao-theme-btn-outline px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap max-w-full"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9E7422] shrink-0">
                    AO ID
                  </span>
                  <span className="font-mono font-bold text-[#1B2B65] tabular-nums truncate">
                    {artistOceanId}
                  </span>
                  {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#9E7422] shrink-0" />
                  )}
                </button>
              )}

              {!isOwnProfile && onReturnToExplore ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileNavOpen(false);
                    onReturnToExplore();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DFD4BC] bg-white text-slate-700 ao-theme-btn-outline px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Directory</span>
                </button>
              ) : null}
            </div>
          </div>
        )}
      </header>
      <div className="pt-16">

      {/* ========================================================================= */}
      {/* DEDICATED ART SCHOOL VIEW ALL GALLERY PAGE (Public & Logged-Out Accessible) */}
      {/* ========================================================================= */}
      {isArtSchool && isViewingSchoolWall ? (
        <main className="w-full px-4 sm:px-6 lg:px-12 py-10 bg-[#FAF3E0] min-h-screen space-y-8">
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5DAC0]">
              <button
                type="button"
                onClick={() => {
                  setIsViewingSchoolWall(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DFC686] bg-white text-[#192868] text-xs font-bold hover:bg-[#FAF6EA] cursor-pointer shadow-xs"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Profile</span>
              </button>
              <div className="text-xs font-mono font-bold text-[#9E7422]">
                Certified School Wall · {displayName}
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E5DAC0]">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                    Direct Broadcasts &amp; Student Updates
                  </div>
                  <h1 className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868]">
                    School Wall
                  </h1>
                  <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                    Explore official dispatches, notices, and creative project posts published by <span className="font-semibold text-[#192868]">{displayName}</span> and all enrolled students.
                  </p>
                </div>

                {currentUser && (
                  <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-[#DFC686]/80 shrink-0 shadow-xs">
                    {(['All', 'Self', 'School', 'Students'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setSchoolWallFilter(tab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          schoolWallFilter === tab
                            ? 'bg-[#192868] text-white shadow-xs'
                            : 'text-slate-600 hover:text-[#192868] hover:bg-[#FAF6EA]'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!currentUser ? (
                <div className="rounded-2xl border border-dashed border-[#DFC686] bg-white px-6 py-16 text-center space-y-4 max-w-xl mx-auto shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E7DEC8] bg-[#FAF6EA] text-[#9E7422]">
                    <MessageSquare className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="fredericka-the-great-regular font-fredericka text-2xl text-[#192868]">
                      Login Required to View School Wall
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Please log in with your ArtistOcean account to view campus dispatches, announcements, and student works from <span className="font-semibold text-[#192868]">{displayName}</span>.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal('login')}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <LogIn className="h-4 w-4 text-[#F5CE67]" />
                      <span>Login to School Wall</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal('onboarding')}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF3E0] px-5 py-2.5 text-xs font-bold text-[#192868] transition-colors cursor-pointer"
                    >
                      <UserPlus className="h-4 w-4 text-[#9E7422]" />
                      <span>Create Account</span>
                    </button>
                  </div>
                </div>
              ) : filteredSchoolWallPosts.length > 0 ? (
                <div className="space-y-6 max-w-3xl mx-auto">
                  {filteredSchoolWallPosts.map((post) => {
                    const authorCreator = creators.find((c) => c.id === post.creatorId) || creator;
                    const authorName = authorCreator.artistName || authorCreator.name;
                    const liked = Boolean(likedPosts[post.id]);
                    const likes = postLikeCounts[post.id] ?? post.likesCount ?? 0;
                    const isSchoolPost = post.creatorId === creator.id;

                    return (
                      <article key={post.id} className="bg-white rounded-2xl border border-[#DFC686]/85 p-6 space-y-4 shadow-sm">
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3">
                            <img
                              src={authorCreator.avatar || creator.avatar}
                              alt={authorName}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-full object-cover border border-[#DFC686]"
                            />
                            <div>
                              <div className="font-bold text-[#192868] ao-theme-heading text-sm">
                                {authorName}
                              </div>
                              <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
                                <span className="font-semibold text-[#9E7422]">
                                  {isSchoolPost ? 'School Official' : 'Enrolled Student'}
                                </span>
                                <span>·</span>
                                <span className="tabular-nums">{formatAnnouncementDate(post.createdAt)}</span>
                              </div>
                            </div>
                          </div>

                          <span className="rounded-full bg-[#FAF6EA] border border-[#DFC686]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#9E7422]">
                            {post.category || 'School Update'}
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {post.text}
                        </p>

                        {post.mediaUrl && !failedMediaIds[`schoolwall-${post.id}`] && (
                          <div
                            onClick={() =>
                              setLightboxMedia({
                                url: post.mediaUrl!,
                                title: `${authorName} · School Wall Post`,
                                subtitle: post.text,
                              })
                            }
                            className="rounded-xl overflow-hidden max-h-96 bg-[#FAF6EA] cursor-pointer"
                          >
                            <img
                              src={post.mediaUrl}
                              alt="School wall media"
                              referrerPolicy="no-referrer"
                              onError={() => setFailedMediaIds((prev) => ({ ...prev, [`schoolwall-${post.id}`]: true }))}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#EFE8D8] text-xs">
                          <button
                            type="button"
                            onClick={() => handleToggleLikePost(post.id, likes)}
                            className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                              liked ? 'text-rose-600' : 'text-slate-600 hover:text-rose-600'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${liked ? 'fill-rose-600' : ''}`} />
                            <span className="tabular-nums">{likes}</span>
                            <span>Appreciate</span>
                          </button>

                          <span className="text-[11px] text-slate-400 font-mono">
                            ArtistOcean Certified School Wall
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#DFC686] bg-white px-6 py-12 text-center space-y-3 max-w-md mx-auto shadow-sm">
                  <MessageSquare className="mx-auto h-8 w-8 text-[#9E7422]" />
                  <h3 className="font-display text-xl font-bold text-[#192868]">No posts found</h3>
                  <p className="text-xs text-slate-600">
                    No posts match the "{schoolWallFilter}" filter for this school.
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      ) : isArtSchool && isViewingAllGallery ? (
        <main className="w-full px-0 py-0">
          <SchoolPublicGalleryView
            school={creator}
            initialCategory={galleryCategoryFilter}
            initialPhotoId={initialGalleryPhotoId}
            isOwnProfile={isOwnProfile}
            themeBtnWhiteText={themeBtnWhiteText}
            shareBaseUrl={publicProfileCanonicalUrl}
            onBackToProfile={() => {
              setIsViewingAllGallery(false);
              setInitialGalleryPhotoId(null);
              if (typeof window !== 'undefined' && window.location.search.includes('gallery=')) {
                try {
                  const cleanUrl = new URL(window.location.href);
                  cleanUrl.searchParams.delete('gallery');
                  cleanUrl.searchParams.delete('photo');
                  window.history.replaceState(window.history.state, '', cleanUrl.pathname + cleanUrl.search);
                } catch {}
              }
              window.setTimeout(() => {
                const el = document.getElementById('pp-gallery');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }, 40);
            }}
            onOpenManageGallery={onOpenImageGallery}
            onToast={showToast}
          />
        </main>
      ) : isArtSchool && activeCourseDetails ? (
        <main className="w-full px-0 py-0">
          <SchoolCourseDetailsView
            course={activeCourseDetails}
            school={creator}
            variant="public"
            accentColor={artSchoolTheme?.primary || '#192868'}
            themeBtnWhiteText={themeBtnWhiteText}
            onBack={() => {
              setActiveCourseDetails(null);
              window.setTimeout(() => {
                const el = document.getElementById('pp-courses');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                } else {
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }, 40);
            }}
            onInquire={handleInquireAboutCourse}
          />
        </main>
      ) : (
      <>
      {/* ========================================================================= */}
      {/* 2. HERO BANNER: ART SCHOOL EDITORIAL SPLIT COLLAGE OR INDIVIDUAL HERO     */}
      {/* ========================================================================= */}
      {isArtSchoolProfile(creator) ? (
        <div className="w-full">
          {/* Business Name Center Banner just below the Menu */}
          <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pt-8 pb-5 text-center bg-[#EFEFED] border-b border-[#E8DFC8]">
            <h1
              style={{ textWrap: 'balance' }}
              className="fredericka-the-great-regular font-fredericka font-normal text-3xl sm:text-4xl lg:text-5xl text-[#192868] ao-theme-heading tracking-wide"
            >
              {creator.schoolDetails?.institutionName || displayName}
            </h1>
            <p className="mt-2 text-xs sm:text-sm font-semibold tracking-[0.15em] uppercase text-[#9E7422]">
              {[
                creator.schoolDetails?.yearEstablished ? `Est. ${creator.schoolDetails.yearEstablished}` : '',
                cityRegion,
                creator.schoolDetails?.artFormsTaught || creator.schoolDetails?.institutionType || creator.primaryCategory || 'Fine Arts Academy',
              ]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>

          <ArtSchoolHeroBanner
            creator={creator}
            creations={creations}
            displayName={displayName}
            cityRegion={cityRegion}
            isOwnProfile={isOwnProfile}
            isLoggedOut={isLoggedOut}
            isFollowing={isFollowing}
            followersCount={followersCount}
            isVerifiedAccount={isVerifiedAccount}
            isPrime={isPrime}
            activeSealImg={activeSealImg}
            verificationSealImg={activeVerificationSealImg}
            sealRoleLabel={sealRoleLabel}
            onInspectSeal={(which) =>
              setLightboxMedia(
                which === 'tier'
                  ? {
                      url: activeSealImg,
                      title: `${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`,
                      subtitle: `${displayName} · Official ArtistOcean Membership Seal`,
                    }
                  : {
                      url: activeVerificationSealImg,
                      title: isVerifiedAccount
                        ? `ArtistOcean Verified ${sealRoleLabel} Seal`
                        : 'Verification in Progress',
                      subtitle: `${displayName} · ${artistOceanId}`,
                    }
              )
            }
            isViewerPrimeForChat={isViewerPrimeForChat}
            onToggleFollow={handleToggleFollow}
            onOpenChat={() => {
              if (isOwnProfile) {
                openDirectChatInbox();
              } else {
                openDirectChatWithUser(creator.id);
              }
            }}
            onInquire={() => scrollToSection('pp-connect')}
            onJoinStudent={handleAddStudentToSchoolCircle}
            isStudentInSchoolCircle={isViewerInThisSchoolCircle}
            onOpenSchoolCircle={onOpenSchoolCircle}
            onSignIn={() => setActiveModal('login')}
            onEditHeroBanner={onEditHeroBanner}
            onOpenImage={(item, allImages, idx) =>
              setLightboxMedia({
                url: item.url,
                title: item.title,
                subtitle: `${displayName} · ${item.sourceLabel}`,
                gallery: allImages.length > 1 ? allImages.map((g) => g.url) : undefined,
                index: idx,
              })
            }
          />

          {/* Archival 4-Column Conservatory Operational Utility Ribbon */}
          <div className="bg-white border-b border-[#E8DFC8]">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EFE8D8]">
                <div className="py-4 sm:px-5 first:sm:pl-0 text-left">
                  <div className="text-[11px] font-medium text-[#8C7A5B]">
                    Heritage &amp; Discipline
                  </div>
                  <div className="text-sm font-bold text-[#192868] ao-theme-heading mt-0.5 truncate">
                    {creator.schoolDetails?.yearEstablished
                      ? `Est. ${creator.schoolDetails.yearEstablished} · `
                      : ''}
                    {creator.schoolDetails?.primaryDiscipline || creator.primaryCategory || 'Visual Art'}
                  </div>
                </div>

                <div className="py-4 sm:px-5 text-left">
                  <div className="text-[11px] font-medium text-[#8C7A5B]">
                    Faculty &amp; Community
                  </div>
                  <div className="text-sm font-bold text-[#192868] ao-theme-heading mt-0.5 truncate tabular-nums">
                    {creator.schoolDetails?.totalInstructors
                      ? `${creator.schoolDetails.totalInstructors} Mentors`
                      : `${publishedSchoolCourses.length} Programs`}
                    {creator.schoolDetails?.totalStudents
                      ? ` · ${creator.schoolDetails.totalStudents}`
                      : ''}
                  </div>
                </div>

                <div className="py-4 sm:px-5 text-left">
                  <div className="text-[11px] font-medium text-[#8C7A5B]">
                    Training &amp; Certification
                  </div>
                  <div className="text-sm font-bold text-[#192868] ao-theme-heading mt-0.5 truncate">
                    {creator.schoolDetails?.courseFormats && creator.schoolDetails.courseFormats.length > 0
                      ? creator.schoolDetails.courseFormats.slice(0, 2).join(' · ')
                      : creator.schoolDetails?.courseDuration || 'Studio Programs'}
                    {creator.schoolDetails?.certificationOffered ? ' · Certified' : ''}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyId}
                  className="py-4 sm:px-5 last:sm:pr-0 text-left hover:bg-[#FAF8F3] transition-colors cursor-pointer group"
                  title="Click to copy ArtistOcean Institution ID"
                >
                  <div className="text-[11px] font-medium text-[#8C7A5B]">
                    Campus Base &amp; Registry ID
                  </div>
                  <div className="text-sm font-bold text-[#192868] ao-theme-heading mt-0.5 flex items-center gap-2">
                    <span className="truncate">{cityRegion || creator.state || 'India'}</span>
                    <span aria-hidden="true" className="text-[#D4C4A0]">·</span>
                    <span className="font-mono text-xs text-[#9E7422] shrink-0">{artistOceanId}</span>
                    {copiedId ? (
                      <Check className="h-3 w-3 text-emerald-700 shrink-0" />
                    ) : (
                      <Copy className="h-3 w-3 text-slate-400 group-hover:text-[#192868] shrink-0 transition-colors" />
                    )}
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : isCelebrity ? (
        <div className="w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Column: Chitti-style Celebrity Hero Content */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#E74C3C]/10 text-[#E74C3C] border border-[#E74C3C]/20">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Verified Celebrity Masterclass</span>
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-stone-200 text-stone-700">
                    All Ages · Beginners Welcome
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B1E38] leading-[1.15]">
                  Master the Art of <span className="bg-[#E74C3C] text-white px-2.5 py-1 rounded-xl inline-block shadow-sm my-1">Fine Arts &amp; Expression</span> at Home — with {displayName}'s Personal Mentorship.
                </h1>

                <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                  Get the exclusive celebrity masterkit delivered straight to your home, plus a live online masterclass session just for your artistic growth — all for ₹299.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-slate-700 shadow-xs">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Grades / Levels 2–Adult</span>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-slate-700 shadow-xs">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>No prior experience needed</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-4 border-t border-stone-200">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
                      <span>Offer ends in 8:32</span>
                      <span className="opacity-40">·</span>
                      <span className="text-amber-900">Last few slots this week</span>
                    </div>
                    <div className="text-xs text-slate-500">
                      Next: your details, then ₹299 payment — takes 1 minute.
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenAOMart) onOpenAOMart();
                      else scrollToSection('pp-mart');
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E74C3C] hover:bg-[#D63031] text-white px-7 py-3.5 text-base font-bold shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                  >
                    <span>Book Masterclass</span>
                    <span className="opacity-70 line-through text-xs font-normal">₹1,200</span>
                    <span className="bg-black/20 px-2 py-0.5 rounded-lg text-sm">₹299</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-2 text-xs font-semibold text-slate-500">
                  <Users className="h-4 w-4 text-[#E74C3C]" />
                  <span>20,000+ students learn with {displayName} in India</span>
                </div>
              </div>

              {/* Right Column: Video Preview Card */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-black group">
                  <img
                    src={creator.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80'}
                    alt={displayName}
                    className="h-72 sm:h-88 w-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                  
                  {/* Play Button Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setLightboxMedia({
                          url: creator.avatar,
                          title: `${displayName} · Masterclass Trailer`,
                          subtitle: 'Watch 44 sec — see the master kit and how the ₹299 class works',
                        });
                      }}
                      className="h-16 w-16 rounded-full bg-[#E74C3C] hover:bg-[#D63031] text-white flex items-center justify-center shadow-xl transition-transform hover:scale-110 cursor-pointer"
                      aria-label="Play masterclass preview video"
                    >
                      <Play className="h-7 w-7 fill-current ml-0.5" />
                    </button>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Exclusive Preview</div>
                    <div className="text-sm font-bold mt-0.5">Watch 44 sec — see the master kit and how the ₹299 class works</div>
                  </div>
                </div>
              </div>
            </div>

            {/* What Arrives at Your Studio Box (Chitti 4-card feature) */}
            <div className="mt-16 pt-12 border-t border-stone-200">
              <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
                <div className="text-xs font-bold uppercase tracking-widest text-[#E74C3C]">What's in the Box</div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B1E38]">What Arrives at Your Door</h3>
                <p className="text-sm text-slate-600">One box. Everything needed. Nothing else to buy.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3 hover:shadow-md transition-shadow">
                  <div className="h-10 w-10 rounded-xl bg-red-50 text-[#E74C3C] flex items-center justify-center">
                    <Package className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-bold text-[#0B1E38]">The Master Art Kit</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">Archival canvas, professional brushes, mineral pigments — every part included.</p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3 hover:shadow-md transition-shadow">
                  <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-bold text-[#0B1E38]">Illustrated Build Guide</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">Step-by-step master monograph, designed for a 7-year-old to a master student to follow.</p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3 hover:shadow-md transition-shadow">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                    <Video className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-bold text-[#0B1E38]">Live 1-on-1 Session</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">A certified mentor on video, guiding your child or student through every brushstroke.</p>
                </div>

                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm space-y-3 hover:shadow-md transition-shadow">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <Award className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-bold text-[#0B1E38]">Progress Report</h4>
                  <p className="text-xs text-slate-600 leading-relaxed">What your student learned, evaluated and sent to you after the session.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : isExplorer ? (
        <section
          id="pp-hero"
          className="relative w-full bg-white text-slate-900 border-b border-stone-200/80 px-4 sm:px-6 lg:px-12 py-14 sm:py-20"
        >
          <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Clean Artwork / Patron Illustration Card */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-3xl overflow-hidden border border-stone-200 bg-[#F8F6F1] p-3 shadow-xl">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-stone-900">
                  {creator.avatar && !avatarFailed ? (
                    <img
                      src={creator.avatar}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-white text-2xl font-bold">
                      {monogram}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <div className="text-xs font-semibold text-cyan-300 uppercase tracking-widest">Cultural Patron</div>
                    <div className="text-base font-bold mt-0.5">{displayName}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Bold Typography & CTAs */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-6 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold tracking-widest uppercase">
                <Compass className="h-3.5 w-3.5 text-cyan-700" />
                <span>Art Explorer &amp; Cultural Patron</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                <span className="block">{displayName}</span>
                <span className="block text-xl sm:text-2xl lg:text-[28px] font-bold text-slate-700 mt-2 tracking-normal">
                  Curating &amp; Patronizing <span className="text-[#0B556A]">Living Arts</span> Across India.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {leadBio}
              </p>

              {/* Trust / Patronage stats bar */}
              <div className="pt-6 border-t border-stone-200 grid grid-cols-3 gap-4 text-left">
                <div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                    {publicCollections.length}
                  </div>
                  <div className="text-xs font-medium text-slate-500">Curated Collections</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                    {explorerFollowedPeople.length}
                  </div>
                  <div className="text-xs font-medium text-slate-500">Number of People I follow</div>
                </div>
                <div>
                  <div className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                    {cityRegion || 'India'}
                  </div>
                  <div className="text-xs font-medium text-slate-500">Studio Base</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
      <section
        id="pp-hero"
        className="relative w-full overflow-hidden bg-[#040D2B] text-[#FFFFFF] onboarding-white-text"
        style={{
          backgroundImage:
            'radial-gradient(rgba(2, 6, 22, 0.62) 1.3px, transparent 1.3px), radial-gradient(ellipse 68% 64% at 50% 44%, #1138A6 0%, #091E5E 48%, #040D2B 100%)',
          backgroundSize: '14px 14px, 100% 100%',
        }}
      >
        {/* Top-Left Diagonal Royal-Navy & Brushed Metallic-Gold Corner Ribbons */}
        <svg
          aria-hidden="true"
          viewBox="0 0 560 280"
          fill="none"
          className="pointer-events-none select-none absolute top-0 left-0 w-[230px] sm:w-[340px] lg:w-[460px] h-auto z-0 opacity-95"
        >
          <defs>
            <linearGradient id="ppGoldBladeTL1" x1="0" y1="210" x2="410" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9B6210" />
              <stop offset="22%" stopColor="#E6AE35" />
              <stop offset="46%" stopColor="#FFF5BE" />
              <stop offset="68%" stopColor="#F0BC43" />
              <stop offset="86%" stopColor="#B87A14" />
              <stop offset="100%" stopColor="#FCE494" />
            </linearGradient>
            <linearGradient id="ppGoldBladeTL2" x1="25" y1="125" x2="295" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8F570D" />
              <stop offset="35%" stopColor="#E9B43B" />
              <stop offset="62%" stopColor="#FFF6C4" />
              <stop offset="100%" stopColor="#C4841A" />
            </linearGradient>
            <linearGradient id="ppNavyFacetTL" x1="0" y1="0" x2="520" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0C236B" />
              <stop offset="55%" stopColor="#071645" />
              <stop offset="100%" stopColor="#040D2B" />
            </linearGradient>
          </defs>
          {/* Deep navy beveled corner base */}
          <polygon points="0,0 540,0 0,248" fill="url(#ppNavyFacetTL)" />
          <polygon points="0,0 415,0 0,192" fill="#0B2063" opacity="0.92" />
          {/* Secondary upper metallic-gold blade */}
          <polygon points="48,0 245,0 0,136 0,98" fill="url(#ppGoldBladeTL2)" opacity="0.95" />
          {/* Dark navy separator slice */}
          <polygon points="0,118 320,0 385,0 0,168" fill="#06143E" />
          {/* Primary sweeping specular metallic-gold ribbon */}
          <polygon points="0,168 388,0 330,0 0,214" fill="url(#ppGoldBladeTL1)" />
          {/* Crisp dark underside bevel */}
          <polygon points="0,214 388,0 402,0 0,224" fill="#030A22" opacity="0.7" />
        </svg>

        {/* Bottom-Right Diagonal Royal-Navy & Brushed Metallic-Gold Corner Ribbons */}
        <svg
          aria-hidden="true"
          viewBox="0 0 560 280"
          fill="none"
          className="pointer-events-none select-none absolute bottom-0 right-0 w-[230px] sm:w-[340px] lg:w-[460px] h-auto z-0 opacity-95"
        >
          <defs>
            <linearGradient id="ppGoldBladeBR1" x1="150" y1="280" x2="560" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9B6210" />
              <stop offset="25%" stopColor="#E6AE35" />
              <stop offset="50%" stopColor="#FFF5BE" />
              <stop offset="72%" stopColor="#F0BC43" />
              <stop offset="90%" stopColor="#B87A14" />
              <stop offset="100%" stopColor="#FCE494" />
            </linearGradient>
            <linearGradient id="ppGoldBladeBR2" x1="270" y1="280" x2="560" y2="145" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8F570D" />
              <stop offset="38%" stopColor="#EBB73E" />
              <stop offset="68%" stopColor="#FFF6C4" />
              <stop offset="100%" stopColor="#C4841A" />
            </linearGradient>
            <linearGradient id="ppNavyFacetBR" x1="560" y1="280" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0C236B" />
              <stop offset="55%" stopColor="#071645" />
              <stop offset="100%" stopColor="#040D2B" />
            </linearGradient>
          </defs>
          {/* Deep navy beveled corner base */}
          <polygon points="560,280 20,280 560,32" fill="url(#ppNavyFacetBR)" />
          <polygon points="560,280 145,280 560,88" fill="#0B2063" opacity="0.92" />
          {/* Primary sweeping specular metallic-gold ribbon */}
          <polygon points="560,64 172,280 232,280 560,112" fill="url(#ppGoldBladeBR1)" />
          {/* Dark navy separator slice */}
          <polygon points="560,112 232,280 302,280 560,152" fill="#06143E" />
          {/* Secondary lower metallic-gold blade */}
          <polygon points="560,150 320,280 392,280 560,184" fill="url(#ppGoldBladeBR2)" opacity="0.95" />
        </svg>

        <div className="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10 sm:pb-12">
          {/* Top Framed Role / Presenting Kicker */}
          <div className="flex justify-center mb-7 sm:mb-9">
            <div className="inline-block max-w-2xl rounded-2xl border border-[#E8B844]/45 bg-[#051238]/70 backdrop-blur-xs px-6 sm:px-8 py-2.5 text-center shadow-[0_8px_24px_-12px_rgba(242,193,75,0.38)]">
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#FCE28E] leading-relaxed">
                {isVerifiedAccount ? 'Verified ' : ''}
                {registeredUserType}
                {creator.profileType && creator.profileType !== 'Individual'
                  ? ` · ${creator.profileType}`
                  : ''}
                {creator.artStyle ? ` · ${creator.artStyle}` : ''}
              </p>
            </div>
          </div>

          {/* Balanced 3-Column Hero Stage: 1:1 Portrait (Left) | Editorial Name & CTAs (Center) | Large Official Seals (Right) */}
          <div className="flex flex-col lg:flex-row items-center lg:items-center justify-between gap-7 lg:gap-8">
            {/* Left: Standard 1:1 Square Profile Picture with Brushed Metallic-Gold Frame (Matches My Profile Main Card: 184px / 192px) */}
            <div className="w-[184px] xl:w-[192px] shrink-0">
              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  creator.avatar &&
                  !avatarFailed &&
                  setLightboxMedia({
                    url: creator.avatar,
                    title: displayName,
                    subtitle: `${registeredUserType} · ${locationString}`,
                  })
                }
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && creator.avatar && !avatarFailed) {
                    e.preventDefault();
                    setLightboxMedia({
                      url: creator.avatar,
                      title: displayName,
                      subtitle: `${registeredUserType} · ${locationString}`,
                    });
                  }
                }}
                style={{ backgroundImage: GOLD_FOIL_FRAME }}
                className="group relative w-full aspect-square rounded-[20px] p-[3px] shadow-[0_22px_48px_-12px_rgba(0,0,0,0.72),0_0_32px_-10px_rgba(242,193,75,0.42)] cursor-pointer transition-transform duration-200 hover:scale-[1.018]"
                title="View profile photo"
              >
                <div className="w-full h-full rounded-[17px] p-[2px] bg-[#06133B]">
                  <div className="relative w-full h-full rounded-[15px] overflow-hidden bg-[#0A1D5A]">
                    {!avatarFailed && creator.avatar ? (
                      <img
                        src={creator.avatar}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full aspect-square object-cover object-center block transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#123292] to-[#06133B] text-[#FCE28E]">
                        <span style={{ fontFamily: SERIF_FONT }} className="text-5xl font-bold">
                          {monogram}
                        </span>
                      </div>
                    )}
                    <div className="absolute top-2 right-2 h-7 w-7 rounded-full bg-[#06133B]/85 border border-[#E8B844]/40 text-[#FFFFFF] onboarding-white-text flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 className="h-3.5 w-3.5 text-[#FCE28E]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Center: Luminous Metallic-Gold Editorial Serif Name, Subtitle & Primary Actions */}
            <div className="flex-1 min-w-0 text-center">
              <h1
                style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                className="text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.12] tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.42)]"
              >
                <span
                  style={{
                    backgroundImage: GOLD_TEXT_GRADIENT,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    color: '#F7CF65',
                  }}
                >
                  {displayName}
                </span>
                {cityRegion && (
                  <span className="block italic font-semibold text-xl sm:text-2xl lg:text-[31px] text-[#F7CE68] mt-1.5">
                    {creator.primaryCategory || 'Visual Art'}, {cityRegion}
                  </span>
                )}
              </h1>

              <p className="mt-4 text-sm sm:text-[15px] text-[#D7E2FF] max-w-xl mx-auto leading-relaxed font-normal">
                {heroSubtitle}
              </p>

              {/* Action Cluster: 1 Brushed Metallic-Gold Primary CTA + Gold-Rimmed Royal Glass Secondary CTAs */}
              <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                {!isOwnProfile ? (
                  <button
                    type="button"
                    onClick={handleToggleFollow}
                    style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFF4B8]/65 text-[#091434] px-5 py-2.5 text-sm font-bold shadow-[0_12px_28px_-8px_rgba(242,193,75,0.52)] hover:brightness-105 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    {isFollowing ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>Following · {followersCount.toLocaleString()}</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Follow Artist</span>
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => scrollToSection('pp-connect')}
                    style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFF4B8]/65 text-[#091434] px-5 py-2.5 text-sm font-bold shadow-[0_12px_28px_-8px_rgba(242,193,75,0.52)] hover:brightness-105 transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Studio Contact</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isOwnProfile) {
                      openDirectChatInbox();
                    } else {
                      openDirectChatWithUser(creator.id);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091C57]/60 hover:bg-[#102B82]/80 border border-[#E8B844]/35 hover:border-[#F7CF65]/70 text-[#FFFFFF] onboarding-white-text px-4 py-2.5 text-sm font-semibold backdrop-blur-xs transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  title={
                    isViewerPrimeForChat
                      ? isOwnProfile
                        ? 'Open your Direct Chat Inbox'
                        : `Start a direct chat with ${displayName}`
                      : 'Prime Feature: Direct Chat requires Prime membership'
                  }
                >
                  <MessageCircle className="h-4 w-4 text-[#FCE28E]" />
                  <span>{isOwnProfile ? 'Chat Inbox' : 'Direct Chat'}</span>
                  {!isViewerPrimeForChat && <Lock className="h-3.5 w-3.5 opacity-75" />}
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('pp-connect')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#091C57]/60 hover:bg-[#102B82]/80 border border-[#E8B844]/35 hover:border-[#F7CF65]/70 text-[#FFFFFF] onboarding-white-text px-4 py-2.5 text-sm font-semibold backdrop-blur-xs transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  <Mail className="h-4 w-4 text-[#FCE28E]" />
                  <span>Book / Inquire</span>
                </button>

                {isLoggedOut && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('login')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#06133B]/65 hover:bg-[#102B82]/75 border border-[#E8B844]/35 hover:border-[#F7CF65]/70 text-[#FFFFFF] onboarding-white-text px-4 py-2.5 text-sm font-semibold backdrop-blur-xs transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    <LogIn className="h-4 w-4 text-[#FCE28E]" />
                    <span>Sign In</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right: Prominent Official ArtistOcean Seals in Main Hero Banner */}
            {isIndividualSealProfile && (
              <div className="shrink-0 flex flex-col items-center gap-3">
                <div className="flex items-center justify-center gap-3.5 sm:gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxMedia({
                        url: activeSealImg,
                        title: `${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`,
                        subtitle: `${displayName} · Official ArtistOcean Membership Seal`,
                      })
                    }
                    className="group relative flex items-center justify-center rounded-full p-1 transition-transform duration-200 hover:scale-105 cursor-pointer"
                    title={`${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'} (Click to inspect)`}
                  >
                    <img
                      src={activeSealImg}
                      alt={`${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                      referrerPolicy="no-referrer"
                      className="h-24 w-24 sm:h-28 sm:w-28 lg:h-[116px] lg:w-[116px] object-contain drop-shadow-[0_14px_26px_rgba(2,7,28,0.68)]"
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setLightboxMedia({
                        url: activeVerificationSealImg,
                        title: isVerifiedAccount
                          ? `ArtistOcean Verified ${sealRoleLabel} Seal`
                          : 'Verification in Progress',
                        subtitle: `${displayName} · ${artistOceanId}`,
                      })
                    }
                    className="group relative flex items-center justify-center rounded-full p-1 transition-transform duration-200 hover:scale-105 cursor-pointer"
                    title={
                      isVerifiedAccount
                        ? 'ArtistOcean Verified Seal (Click to inspect)'
                        : 'Verification in Progress (Click to inspect)'
                    }
                  >
                    <img
                      src={getSealUrl(verificationSealToUse)}
                      alt={
                        isVerifiedAccount
                          ? 'ArtistOcean Verified Member Seal'
                          : 'Verification in Progress Seal'
                      }
                      referrerPolicy="no-referrer"
                      className="h-24 w-24 sm:h-28 sm:w-28 lg:h-[116px] lg:w-[116px] object-contain drop-shadow-[0_14px_26px_rgba(2,7,28,0.68)]"
                    />
                  </button>
                </div>

                <div className="text-center">
                  <div className="text-xs font-semibold text-[#FCE28E] tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]">
                    {isPrime ? 'Prime Seal' : 'Basic Seal'} ·{' '}
                    {isVerifiedAccount ? 'Verified Member' : 'Verification Pending'}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating White 4-Column Information Strip Anchored cleanly to Hero Base with Metallic-Gold Rim */}
        <div className="relative z-10 max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className="rounded-t-[18px] p-[1.5px] pb-0 shadow-[0_-8px_36px_rgba(3,10,36,0.45)]"
            style={{ backgroundImage: GOLD_FOIL_FRAME }}
          >
            <div className="bg-white text-[#1A2238] rounded-t-[16.5px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECE2C8]">
              {/* Item 1: Discipline */}
              <div className="flex items-start gap-3.5 p-5 sm:p-6">
                <div className="h-10 w-10 rounded-xl border border-[#E5C46E]/80 bg-gradient-to-br from-[#FFF9E6] to-[#F7E5B2] text-[#8F5B10] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <Briefcase className="h-5 w-5" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Discipline
                  </div>
                  <div className="text-[15px] font-bold text-[#132257] mt-0.5 truncate">
                    {creator.primaryCategory || 'Visual Art'}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {creator.artStyle || currentDisciplines.join(' · ')}
                  </div>
                </div>
              </div>

              {/* Item 2: Practice & Catalog */}
              <div className="flex items-start gap-3.5 p-5 sm:p-6">
                <div className="h-10 w-10 rounded-xl border border-[#E5C46E]/80 bg-gradient-to-br from-[#FFF9E6] to-[#F7E5B2] text-[#8F5B10] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <Award className="h-5 w-5" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    {isExplorer ? 'Patronage' : 'Practice'}
                  </div>
                  <div className="text-[15px] font-bold text-[#132257] mt-0.5 tabular-nums">
                    {isExplorer
                      ? `${publicCollections.length} Curated ${publicCollections.length === 1 ? 'Collection' : 'Collections'}`
                      : `${creator.experienceYears || 5} Years Experience`}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {isExplorer
                      ? `${explorerCircles.slice(0, 3).length} Circles · ${followersCount.toLocaleString()} Followers`
                      : `${myCreations.length} Published ${myCreations.length === 1 ? 'Work' : 'Works'}${
                          creatorMartItems.length > 0 ? ` · ${creatorMartItems.length} in Mart` : ''
                        } · ${followersCount.toLocaleString()} Followers`}
                  </div>
                </div>
              </div>

              {/* Item 3: Studio Base */}
              <div className="flex items-start gap-3.5 p-5 sm:p-6">
                <div className="h-10 w-10 rounded-xl border border-[#E5C46E]/80 bg-gradient-to-br from-[#FFF9E6] to-[#F7E5B2] text-[#8F5B10] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                    Studio Base
                  </div>
                  <div className="text-[15px] font-bold text-[#132257] mt-0.5 truncate">
                    {cityRegion || creator.state || 'India'}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {creator.locality || creator.country || 'India'}
                  </div>
                </div>
              </div>

              {/* Item 4: Official Credential / AO ID */}
              <button
                type="button"
                onClick={handleCopyId}
                className="flex items-start gap-3.5 p-5 sm:p-6 text-left hover:bg-[#FCF9F0] transition-colors cursor-pointer group rounded-tr-[16.5px]"
                title="Click to copy Artist Ocean ID"
              >
                <div className="h-10 w-10 rounded-xl border border-[#E5C46E]/80 bg-gradient-to-br from-[#FFF9E6] to-[#F7E5B2] text-[#8F5B10] flex items-center justify-center shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 flex items-center gap-1.5">
                    <span>{isPrime ? 'Prime Seal' : 'Membership'}</span>
                  </div>
                  <div className="text-[15px] font-bold text-[#132257] mt-0.5 flex items-center gap-1.5">
                    <span>{isPrime ? 'Verified Prime' : isVerifiedAccount ? 'Verified Artist' : 'Member'}</span>
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5 flex items-center gap-1.5 group-hover:text-[#132257]">
                    <span className="truncate">{artistOceanId}</span>
                    {copiedId ? (
                      <Check className="h-3 w-3 text-emerald-700 shrink-0" />
                    ) : (
                      <Copy className="h-3 w-3 opacity-60 shrink-0" />
                    )}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Signature Brushed Metallic-Gold Foil Divider Separating Hero From Ivory Canvas */}
        <div
          className="relative z-10 h-[3.5px] w-full"
          style={{ backgroundImage: GOLD_DIVIDER_BAR }}
          aria-hidden="true"
        />
      </section>
      )}

      {/* ========================================================================= */}
      {/* 3. MAIN EDITORIAL BODY ON WARM IVORY CANVAS                               */}
      {/* ========================================================================= */}
      <main
        className={
          isArtSchool
            ? 'w-full px-0 py-0 flex flex-col'
            : 'max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14 sm:space-y-16'
        }
      >
        {/* ----------------------------------------------------------------------- */}
        {/* ART EXPLORER: ARTIST OCEAN SEALS SECTION (Synced from My Profile -> My Details) */}
        {/* ----------------------------------------------------------------------- */}
        {isExplorer && (
          <section id="pp-seals" className="scroll-mt-24">
            <div
              className="rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]"
              style={{ backgroundImage: GOLD_CARD_RIM }}
            >
              <div className="bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#EFE8D8]">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                      Official Membership &amp; Verification
                    </div>
                    <h2
                      style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                      className="text-2xl sm:text-3xl font-bold text-[#192868] ao-theme-heading"
                    >
                      Artist Ocean Seals
                    </h2>
                    <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                      <span className="font-semibold text-[#192868]">{displayName}</span> holds official ArtistOcean membership credentials, reflecting verified registry status, authentic cultural patronage, and active participation across regional art circles.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: Official Seals Showcase Pedestal (Mirrors My Profile -> My Details top card) */}
                  <div className="lg:col-span-5 rounded-2xl border border-[#DFC686] bg-gradient-to-br from-[#FCFBF7] via-[#FAF6EA]/60 to-[#F5EED8]/40 p-6 flex flex-col items-center justify-between text-center shadow-sm">
                    <div className="space-y-1">
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                        Verified Registry Credentials
                      </span>
                      <div className="text-sm font-semibold text-[#192868] ao-theme-heading">
                        Official Member Seals
                      </div>
                      <div className="text-xs text-slate-500 pt-0.5">
                        {isPrime && primeStatus.formattedValidThrough ? (
                          <>
                            Prime Seal Valid Through:{' '}
                            <span className="font-semibold text-slate-800 tabular-nums">
                              {primeStatus.formattedValidThrough}
                            </span>
                          </>
                        ) : primeStatus.isExpiredPrime ? (
                          <>
                            Prime Expired:{' '}
                            <span className="font-semibold text-rose-700 tabular-nums">
                              {primeStatus.formattedExpiredOn}
                            </span>{' '}
                            · Basic Seal Active
                          </>
                        ) : (
                          <>
                            Expiry Date:{' '}
                            <span className="font-semibold text-slate-700">
                              No Expiry (Basic Seal)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="my-6 grid grid-cols-2 gap-4 sm:gap-6 w-full items-end">
                      {/* Left Seal: AO Verified / Verification in Progress */}
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            url: activeVerificationSealImg,
                            title: isVerifiedAccount
                              ? `${displayName} · AO Verified Seal`
                              : `${displayName} · Verification in Progress`,
                            subtitle: isVerifiedAccount
                              ? 'Official ArtistOcean Verified Member Registry Seal'
                              : 'Member identity verification currently under review by ArtistOcean',
                          })
                        }
                        className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                        title={
                          isVerifiedAccount
                            ? 'Click to inspect AO Verified Seal'
                            : 'Click to inspect Verification in Progress Seal'
                        }
                      >
                        <img
                          src={activeVerificationSealImg}
                          alt={isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress Seal'}
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                          className="h-28 w-28 sm:h-32 sm:w-32 object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105 pointer-events-none select-none"
                        />
                        <span className="mt-2.5 text-[11px] font-bold text-[#192868] bg-white/95 border border-[#DFC686] rounded-full px-3 py-0.5 shadow-2xs leading-tight">
                          {isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress'}
                        </span>
                      </button>

                      {/* Right Seal: Art Explorer Basic / Prime Seal */}
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            url: activeSealImg,
                            title: `${displayName} · ${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`,
                            subtitle: `Official ArtistOcean ${sealRoleLabel} Membership Seal`,
                          })
                        }
                        className="group flex flex-col items-center text-center cursor-pointer focus:outline-none"
                        title={`Click to inspect ${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                      >
                        <div className="relative h-28 w-28 sm:h-32 sm:w-32 flex items-center justify-center">
                          <img
                            src={activeSealImg}
                            alt={`${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105 pointer-events-none select-none"
                          />
                          {isPrime && (
                            <span className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow-xs ring-2 ring-white">
                              ★
                            </span>
                          )}
                        </div>
                        <span className="mt-2.5 text-[11px] font-bold text-[#192868] bg-white/95 border border-[#DFC686] rounded-full px-3 py-0.5 shadow-2xs leading-tight">
                          {isPrime ? `${sealRoleLabel} Prime` : `${sealRoleLabel} Basic`}
                        </span>
                      </button>
                    </div>

                    <div className="w-full pt-4 border-t border-[#DFC686]/60 flex items-center justify-between gap-2 text-xs font-mono text-slate-600">
                      <span className="truncate">AO ID: {artistOceanId}</span>
                      <span
                        className={`font-semibold shrink-0 ${
                          isVerifiedAccount ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isVerifiedAccount ? 'Active & Verified' : 'Verification Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Right: Seal Registry Details & Patronage Trust Pillars */}
                  <div className="lg:col-span-7 rounded-2xl border border-[#DFC686]/80 bg-white p-6 space-y-5 shadow-sm flex flex-col justify-between">
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-[#192868] ao-theme-heading">
                        Why Artist Ocean Seals Matter for Art Explorers
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">
                            {isVerifiedAccount ? 'Verified Member Identity' : 'Verification in Progress'}
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            {isVerifiedAccount
                              ? `Identity and registry credentials for ${displayName} are officially verified under Artist Ocean ID ${artistOceanId}.`
                              : `Registered under Artist Ocean ID ${artistOceanId} with identity verification currently in progress.`}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">
                            {isPrime ? 'ArtistOcean Prime Patron' : 'Standard Basic Member'}
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            {isPrime && primeStatus.formattedValidThrough
                              ? `Active Prime Patron status valid through ${primeStatus.formattedValidThrough} with priority studio messaging and collector privileges.`
                              : 'Permanent Basic Art Explorer membership with no expiry date and open access to Indian art communities.'}
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">
                            Trusted Cultural Patronage
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            Enables authenticated inquiries, direct commissions, curated art collections, and verified AO Mart collector orders.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">
                            Regional Art Circles
                          </div>
                          <p className="text-slate-600 leading-relaxed">
                            Connected member across local, state, and national regional guilds supporting emerging and master artists.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFE8D8] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        Official ArtistOcean Member Registry · Click any seal to inspect
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(publicProfileCanonicalUrl);
                            showToast('Verified Art Explorer profile link copied.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-[#9E7422]" />
                        <span>Copy Verified Profile Link</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* ART EXPLORER: EXPLORE ARTIST OCEAN ZONES (CREATIVE COLORFUL BENTO HUB)  */}
        {/* ----------------------------------------------------------------------- */}
        {isExplorer && (() => {
          const greetingUserName =
            activeProfile?.artistName ||
            activeProfile?.name ||
            currentUser?.name ||
            displayName;

          const navigateToZone = (view: Parameters<typeof setCurrentView>[0]) => {
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };

          const aoZones: Array<{
            id: string;
            kicker: string;
            label: string;
            subtitle: string;
            cta: string;
            colSpan: string;
            gradient: string;
            shadowHover: string;
            motif: 'waves' | 'sunburst' | 'rings' | 'frames' | 'laurel' | 'arches' | 'steps' | 'crown';
            icon: React.FC<{ className?: string }>;
            featured?: boolean;
            onClick: () => void;
          }> = [
            {
              id: 'ao-wall',
              kicker: 'Live Community Feed',
              label: 'Explore AO Wall',
              subtitle: 'Step into live studio drops, creative works-in-progress, and daily stories from artists across India.',
              cta: 'Open AO Wall',
              colSpan: 'sm:col-span-2 lg:col-span-5',
              gradient: 'linear-gradient(135deg, #0B3B8C 0%, #0284C7 52%, #06B6D4 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(2,132,199,0.58)]',
              motif: 'waves',
              icon: Globe,
              onClick: () => navigateToZone('home'),
            },
            {
              id: 'explore-artists',
              kicker: '14+ Creative Disciplines',
              label: 'Explore Artists',
              subtitle: 'Discover painters, classical musicians, filmmakers, and heritage craftspeople.',
              cta: 'Browse Directory',
              colSpan: 'sm:col-span-1 lg:col-span-4',
              gradient: 'linear-gradient(135deg, #BE123C 0%, #EA580C 58%, #F59E0B 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(234,88,12,0.55)]',
              motif: 'sunburst',
              icon: Compass,
              onClick: () => navigateToZone('discover'),
            },
            {
              id: 'my-circles',
              kicker: 'Regional Guilds',
              label: 'Explore My Circles',
              subtitle: 'Join city, state & national circles built around your favourite art forms.',
              cta: 'View Circles',
              colSpan: 'sm:col-span-1 lg:col-span-3',
              gradient: 'linear-gradient(135deg, #312E81 0%, #4F46E5 55%, #8B5CF6 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(79,70,229,0.55)]',
              motif: 'rings',
              icon: Users,
              onClick: () => navigateToZone('circles'),
            },
            {
              id: 'ao-mart',
              kicker: 'Curated Marketplace',
              label: 'Explore AO Mart',
              subtitle: 'Acquire original paintings, numbered prints, ceramics & studio editions directly from makers.',
              cta: 'Shop AO Mart',
              colSpan: 'sm:col-span-1 lg:col-span-4',
              gradient: 'linear-gradient(135deg, #065F46 0%, #0D9488 55%, #10B981 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(13,148,136,0.52)]',
              motif: 'frames',
              icon: ShoppingBag,
              onClick: () => navigateToZone('mart'),
            },
            {
              id: 'amar-ramesh-awards',
              kicker: 'Annual Honours',
              label: 'Explore Amar Ramesh Awards',
              subtitle: 'Celebrate laureates, juried showcases, and lifetime cultural excellence.',
              cta: 'View Awards',
              colSpan: 'sm:col-span-1 lg:col-span-4',
              gradient: 'linear-gradient(135deg, #5B0B24 0%, #9F1239 54%, #D97706 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(159,18,57,0.55)]',
              motif: 'laurel',
              icon: Award,
              onClick: () => navigateToZone('awards'),
            },
            {
              id: 'artopedia',
              kicker: 'Living Encyclopedia',
              label: 'Explore Artopedia',
              subtitle: 'Read richly illustrated chronicles of regional traditions, styles & global heritage art.',
              cta: 'Read Artopedia',
              colSpan: 'sm:col-span-2 lg:col-span-4',
              gradient: 'linear-gradient(135deg, #14532D 0%, #16A34A 58%, #0D9488 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(22,163,74,0.50)]',
              motif: 'arches',
              icon: BookOpen,
              onClick: () => navigateToZone('art-encyclopedia'),
            },
            {
              id: 'ao-opportunities',
              kicker: 'Careers & Commissions',
              label: 'Explore AO Opportunities',
              subtitle: 'Explore open calls, cultural residencies, stage invitations, and creative commissions across India.',
              cta: 'Explore Openings',
              colSpan: 'sm:col-span-1 lg:col-span-6',
              gradient: 'linear-gradient(135deg, #581C87 0%, #A21CAF 52%, #EC4899 100%)',
              shadowHover: 'hover:shadow-[0_22px_42px_-16px_rgba(192,38,211,0.52)]',
              motif: 'steps',
              icon: Briefcase,
              onClick: () => navigateToZone('opportunities'),
            },
            {
              id: 'ao-prime',
              kicker: 'Official Patron Tier',
              label: 'Upgrade to AO Prime',
              subtitle: 'Unlock the golden Prime Patron Seal, direct studio messaging, priority event passes & collector benefits.',
              cta: 'Upgrade to AO Prime',
              colSpan: 'sm:col-span-1 lg:col-span-6',
              gradient: 'linear-gradient(135deg, #1E1405 0%, #78350F 48%, #D97706 100%)',
              shadowHover: 'hover:shadow-[0_22px_46px_-14px_rgba(217,119,6,0.62)]',
              motif: 'crown',
              icon: Crown,
              featured: true,
              onClick: () => setActiveModal('prime'),
            },
          ];

          const renderZoneMotif = (motif: (typeof aoZones)[number]['motif']) => {
            switch (motif) {
              case 'waves':
                return (
                  <svg viewBox="0 0 220 140" fill="none" className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-52 opacity-20" aria-hidden="true">
                    <path d="M0 40 C40 10, 80 70, 120 40 C160 10, 190 60, 220 35" stroke="#FFFFFF" strokeWidth="2.5" />
                    <path d="M0 72 C40 42, 80 102, 120 72 C160 42, 190 92, 220 67" stroke="#FFFFFF" strokeWidth="2" />
                    <path d="M0 104 C40 74, 80 134, 120 104 C160 74, 190 124, 220 99" stroke="#FFFFFF" strokeWidth="1.5" />
                  </svg>
                );
              case 'sunburst':
                return (
                  <svg viewBox="0 0 180 180" fill="none" className="pointer-events-none absolute -right-8 -bottom-8 h-44 w-44 opacity-20" aria-hidden="true">
                    <circle cx="110" cy="110" r="32" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="110" cy="110" r="58" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="6 6" />
                    <path d="M110 18 V44 M110 176 V150 M18 110 H44 M45 45 L64 64 M156 64 L175 45 M45 175 L64 156" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                );
              case 'rings':
                return (
                  <svg viewBox="0 0 160 160" fill="none" className="pointer-events-none absolute -right-6 -bottom-6 h-40 w-40 opacity-20" aria-hidden="true">
                    <circle cx="105" cy="105" r="24" stroke="#FFFFFF" strokeWidth="2" />
                    <circle cx="105" cy="105" r="46" stroke="#FFFFFF" strokeWidth="1.8" />
                    <circle cx="105" cy="105" r="68" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="5 7" />
                  </svg>
                );
              case 'frames':
                return (
                  <svg viewBox="0 0 180 160" fill="none" className="pointer-events-none absolute -right-4 -bottom-4 h-40 w-44 opacity-20" aria-hidden="true">
                    <rect x="64" y="34" width="88" height="104" rx="14" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x="80" y="50" width="56" height="72" rx="8" stroke="#FFFFFF" strokeWidth="1.5" />
                    <circle cx="108" cy="78" r="10" stroke="#FFFFFF" strokeWidth="1.5" />
                  </svg>
                );
              case 'laurel':
                return (
                  <svg viewBox="0 0 180 160" fill="none" className="pointer-events-none absolute -right-5 -bottom-5 h-40 w-44 opacity-20" aria-hidden="true">
                    <path d="M90 140 C58 118, 54 70, 86 38" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
                    <path d="M118 140 C150 118, 154 70, 122 38" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="104" cy="76" r="18" stroke="#FDE68A" strokeWidth="1.8" />
                  </svg>
                );
              case 'arches':
                return (
                  <svg viewBox="0 0 180 160" fill="none" className="pointer-events-none absolute -right-4 -bottom-4 h-40 w-44 opacity-20" aria-hidden="true">
                    <path d="M56 150 V78 C56 46, 136 46, 136 78 V150" stroke="#FFFFFF" strokeWidth="2" />
                    <path d="M74 150 V86 C74 64, 118 64, 118 86 V150" stroke="#FFFFFF" strokeWidth="1.6" />
                  </svg>
                );
              case 'steps':
                return (
                  <svg viewBox="0 0 220 140" fill="none" className="pointer-events-none absolute -right-4 -bottom-4 h-36 w-52 opacity-20" aria-hidden="true">
                    <path d="M30 120 H80 V90 H130 V60 H180 V30 H220" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M50 135 H100 V105 H150 V75 H200 V45" stroke="#FFFFFF" strokeWidth="1.4" strokeDasharray="4 6" />
                  </svg>
                );
              case 'crown':
                return (
                  <svg viewBox="0 0 220 150" fill="none" className="pointer-events-none absolute -right-4 -bottom-4 h-40 w-56 opacity-25" aria-hidden="true">
                    <polygon points="110,20 150,70 190,42 174,116 46,116 30,42 70,70" stroke="#FDE68A" strokeWidth="2.2" strokeLinejoin="round" />
                    <line x1="46" y1="130" x2="174" y2="130" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                );
            }
          };

          return (
            <section id="pp-ao-zones" className="scroll-mt-24">
              <div className="rounded-[24px] overflow-hidden border border-slate-200/90 bg-white shadow-[0_24px_64px_-26px_rgba(11,30,56,0.34)]">
                {/* 1. Colorful Creative Ocean Horizon Banner Header */}
                <div
                  className="relative overflow-hidden px-6 sm:px-9 lg:px-11 pt-8 sm:pt-10 pb-9 sm:pb-11 text-[#FFFFFF]"
                  style={{
                    backgroundImage:
                      'linear-gradient(122deg, #071638 0%, #0E3572 38%, #0E6B7E 74%, #C2410C 118%)',
                  }}
                >
                  {/* Soft Painted Ambient Light Washes */}
                  <div
                    className="pointer-events-none absolute -top-20 -right-12 h-64 w-64 rounded-full bg-[#F59E0B]/30 blur-3xl"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-72 rounded-full bg-[#EC4899]/22 blur-3xl"
                    aria-hidden="true"
                  />
                  <svg
                    viewBox="0 0 1200 90"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-12 w-full opacity-20"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 55 Q200 10 420 50 T840 44 T1200 32 L1200 90 L0 90 Z"
                      fill="#FFFFFF"
                    />
                  </svg>

                  <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-5">
                    <div className="space-y-2 max-w-2xl">
                      <p className="text-sm sm:text-base font-bold tracking-wide text-[#FDE68A]">
                        Hi {greetingUserName}
                      </p>
                      <h2
                        style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                        className="text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#FFFFFF] onboarding-white-text leading-[1.12] tracking-tight"
                      >
                        Explore Artist Ocean Zones.
                      </h2>
                      <p className="text-sm sm:text-[15px] text-[#E0F2FE] leading-relaxed">
                        Every vibrant destination across the Artist Ocean universe — jump straight into live art walls, creator directories, regional circles, curated markets, honours, and living heritage.
                      </p>
                    </div>

                    <div className="shrink-0 text-left md:text-right">
                      <div className="font-mono text-xs font-semibold text-[#FDE68A] tabular-nums">
                        8 Connected Creative Zones
                      </div>
                      <div className="text-xs text-[#E0F2FE]/90 mt-0.5">
                        Tap any canvas card to explore instantly
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Vibrant 12-Column Asymmetric Bento Grid (5+4+3, 4+4+4, 6+6) */}
                <div className="p-5 sm:p-8 lg:p-10 bg-gradient-to-b from-[#FAF8F4] via-[#FFFFFF] to-[#FDFBF7]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-5">
                    {aoZones.map((zone) => {
                      const ZoneIcon = zone.icon;
                      return (
                        <button
                          key={zone.id}
                          type="button"
                          onClick={zone.onClick}
                          style={{ backgroundImage: zone.gradient }}
                          className={`group relative overflow-hidden flex flex-col justify-between text-left rounded-2xl p-5 sm:p-6 min-h-[198px] text-[#FFFFFF] transition-all duration-200 hover:-translate-y-1 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B556A] ${zone.colSpan} ${zone.shadowHover} ${
                            zone.featured
                              ? 'ring-2 ring-[#FDE68A]/80 shadow-[0_18px_38px_-16px_rgba(180,83,9,0.5)]'
                              : 'shadow-[0_14px_30px_-16px_rgba(15,23,42,0.35)]'
                          }`}
                        >
                          {/* Subtle top sheen + bespoke geometric SVG art motif */}
                          <div
                            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/15 opacity-90 transition-opacity duration-200 group-hover:opacity-100"
                            aria-hidden="true"
                          />
                          {renderZoneMotif(zone.motif)}

                          {/* Top Row: Icon Medallion + Quiet Kicker */}
                          <div className="relative z-10 flex items-start justify-between gap-3">
                            <span
                              className={`inline-flex h-11 w-11 items-center justify-center rounded-xl backdrop-blur-md border transition-transform duration-200 group-hover:scale-105 ${
                                zone.featured
                                  ? 'bg-[#FDE68A]/20 border-[#FDE68A]/60 text-[#FDE68A]'
                                  : 'bg-white/18 border-white/30 text-[#FFFFFF]'
                              }`}
                            >
                              <ZoneIcon className="h-5 w-5" />
                            </span>

                            <span
                              className={`text-[11px] font-semibold tracking-wide text-right ${
                                zone.featured ? 'text-[#FDE68A]' : 'text-white/85'
                              }`}
                            >
                              {zone.kicker}
                            </span>
                          </div>

                          {/* Middle: Expressive Title & Description */}
                          <div className="relative z-10 mt-5 space-y-1.5">
                            <h3 className="text-lg sm:text-[19px] font-extrabold text-[#FFFFFF] onboarding-white-text leading-snug tracking-tight">
                              {zone.label}
                            </h3>
                            <p className="text-xs sm:text-[13px] text-white/90 leading-relaxed line-clamp-2 max-w-md">
                              {zone.subtitle}
                            </p>
                          </div>

                          {/* Bottom Action Row */}
                          <div className="relative z-10 mt-5 pt-3.5 border-t border-white/20 flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wide whitespace-nowrap ${
                                zone.featured
                                  ? 'text-[#FDE68A]'
                                  : 'text-[#FFFFFF] onboarding-white-text'
                              }`}
                            >
                              <span>{zone.cta}</span>
                            </span>
                            <span
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                                zone.featured
                                  ? 'bg-[#FDE68A] text-[#451A03]'
                                  : 'bg-white/20 text-[#FFFFFF] group-hover:bg-white group-hover:text-slate-900'
                              }`}
                            >
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Sunlit Colorful Action Footer Strip: Share Profile */}
                <div
                  className="px-6 sm:px-9 lg:px-11 py-6 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{
                    backgroundImage:
                      'linear-gradient(95deg, #FFF7ED 0%, #FDF2F8 48%, #ECFEFF 100%)',
                  }}
                >
                  <div className="space-y-1">
                    <div className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                      Share This Art Explorer Profile
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600">
                      Invite friends and fellow patrons to explore {displayName}&apos;s profile on Artist Ocean.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActiveModal('share-profile')}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-[#FFFFFF] onboarding-white-text px-5 py-2.5 text-xs sm:text-sm font-bold shadow-[0_10px_22px_-8px_rgba(15,23,42,0.45)] transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap"
                    >
                      <Share2 className="h-4 w-4 text-[#38BDF8]" />
                      <span>Share Profile</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })()}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION A: AUTO BIOGRAPHY, VERIFIED REGISTRY, OFFERINGS & CIRCLES       */}
        {/* (Sourced from Studio Hub: Auto Biography, My Details, My Credentials, My Circles) */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="pp-about"
          className={`scroll-mt-24 ${
            isArtSchool
              ? 'order-1 w-full bg-white border-b border-[#E8DFC8]'
              : isCelebrity
              ? 'w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200/80 py-12 sm:py-16 px-4 sm:px-6 lg:px-12'
              : ''
          }`}
        >
          <div
            className={
              isArtSchool
                ? 'max-w-[1360px] mx-auto'
                : isCelebrity
                ? 'w-full bg-transparent px-0 py-0'
                : 'rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]'
            }
            style={isArtSchool || isCelebrity ? undefined : { backgroundImage: GOLD_CARD_RIM }}
          >
            <div
              className={
                isArtSchool
                  ? 'w-full px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16'
                  : isCelebrity
                  ? 'w-full bg-transparent px-0 py-0 space-y-8'
                  : 'bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10'
              }
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left 7 Cols: Editorial Introduction, Academic Profile & Regional Circles */}
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                    {isArtSchool ? '01 · Institutional Prospectus' : bioHeadingLabel}
                  </div>
                  <h2
                    style={
                      isArtSchool
                        ? { textWrap: 'balance' }
                        : { fontFamily: SERIF_FONT, textWrap: 'balance' }
                    }
                    className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading leading-snug ${
                      isArtSchool
                        ? 'fredericka-the-great-regular font-fredericka font-normal'
                        : 'font-bold'
                    }`}
                  >
                    {isArtSchool ? 'About Us' : `About ${displayName}`}
                  </h2>
                  {!isArtSchool && creator.artistName && creator.name !== creator.artistName && (
                    <div className="text-xs text-slate-500">
                      Registered Legal Name · <span className="text-slate-700 font-medium">{creator.name}</span>
                    </div>
                  )}
                </div>

                {/* Unboxed quiet metadata line */}
                {isArtSchool ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pb-2 border-b border-[#EFE8D8]">
                    {creator.schoolDetails?.contactPersonName && (
                      <>
                        <span className="font-semibold text-[#192868] ao-theme-heading">
                          {creator.schoolDetails.contactPersonName}
                        </span>
                        {creator.schoolDetails.designation && (
                          <span>({creator.schoolDetails.designation})</span>
                        )}
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{currentDisciplines.join(' / ')}</span>
                    {creator.schoolDetails?.courseDuration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{creator.schoolDetails.courseDuration}</span>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pb-2 border-b border-[#EFE8D8]">
                    <span className="font-semibold text-[#192868] ao-theme-heading">{registeredUserType}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentDisciplines.join(' / ')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{locationString}</span>
                    {creator.joinedAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Member since {creator.joinedAt.slice(0, 4)}</span>
                      </>
                    )}
                  </div>
                )}

                {/* About School Preview (Art Schools) or Auto Biography Body Prose (Individual Profiles) */}
                {isArtSchool ? (
                  aboutSchoolPreview.isEmpty ? (
                    <div className="rounded-xl border border-dashed border-[#DFD4BC] bg-[#FAF8F3] px-4 py-4 space-y-2.5 max-w-2xl">
                      <p className="text-sm text-slate-500">
                        School introduction coming soon.
                      </p>
                      {isOwnProfile && onOpenAboutSchool && (
                        <button
                          type="button"
                          onClick={onOpenAboutSchool}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#F5CE67]" />
                          <span>Add About School</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-2xl">
                      <p className="text-[15.5px] text-slate-700 leading-[1.82] line-clamp-5">
                        {aboutSchoolPreview.previewText}
                      </p>

                      {aboutSchoolPreview.hasMoreContent && (
                        <div className="flex flex-wrap items-center gap-3 pt-0.5">
                          <button
                            type="button"
                            onClick={() => setIsAboutSchoolModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#DFD4BC] bg-[#FAF8F3] hover:bg-[#192868] hover:border-[#192868] text-[#192868] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer group"
                          >
                            <span>Read Full Prospectus</span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#9E7422] group-hover:text-[#F5CE67] transition-colors" />
                          </button>
                          {isOwnProfile && onOpenAboutSchool && (
                            <button
                              type="button"
                              onClick={onOpenAboutSchool}
                              className="text-xs font-semibold text-slate-500 hover:text-[#192868] underline underline-offset-2 transition-colors cursor-pointer"
                            >
                              Edit About School
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )
                ) : (
                  <div className="space-y-4 max-w-2xl">
                    <p className="text-[15px] text-slate-700 leading-[1.85] whitespace-pre-line">
                      {leadBio}
                    </p>
                    {isProfessionalArtist && (
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setIsViewingAutobiography(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#192868] hover:border-[#192868] text-[#192868] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer group shadow-2xs"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#9E7422] group-hover:text-[#F5CE67] transition-colors" />
                          <span>Auto-biography</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#9E7422] group-hover:text-[#F5CE67] transition-colors" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Artistic Philosophy Quote (Live from Studio Hub Auto Biography - Non-Art-School) */}
                {bioPhilosophyQuote && (
                  <blockquote className="pt-4 border-t border-[#EFE8D8] space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                      Artistic Philosophy
                    </div>
                    <p
                      style={{ fontFamily: SERIF_FONT }}
                      className="italic text-[16px] sm:text-[17px] text-[#192868] ao-theme-heading leading-relaxed"
                    >
                      &ldquo;{bioPhilosophyQuote}&rdquo;
                    </p>
                  </blockquote>
                )}

                {/* Art School: Authentic Conservatory Academic Profile & Accreditation (zero duplication) */}
                {isArtSchool ? (
                  <div className="pt-6 border-t border-[#EFE8D8] space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-xs font-semibold text-[#9E7422] tracking-wide">
                        Academic Profile &amp; Accreditation
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(publicProfileCanonicalUrl);
                            showToast('Certified school profile link copied.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#192868] hover:text-[#9E7422] transition-colors cursor-pointer"
                      >
                        <Copy className="h-3 w-3 text-[#9E7422]" />
                        <span>Copy Certified Link</span>
                      </button>
                    </div>

                    <dl className="divide-y divide-[#F1EBD9] text-sm">
                      {creator.schoolDetails?.artFormsTaught && creator.schoolDetails.artFormsTaught.length > 0 && (
                        <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Art Forms Taught</dt>
                          <dd className="sm:col-span-8 text-xs sm:text-[13px] font-medium text-[#192868] ao-theme-heading leading-relaxed">
                            {creator.schoolDetails.artFormsTaught.join(' · ')}
                          </dd>
                        </div>
                      )}
                      {creator.schoolDetails?.educationLevels && creator.schoolDetails.educationLevels.length > 0 && (
                        <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Study Levels</dt>
                          <dd className="sm:col-span-8 text-xs sm:text-[13px] text-slate-700">
                            {creator.schoolDetails.educationLevels.join(' · ')}
                          </dd>
                        </div>
                      )}
                      {creator.schoolDetails?.ageGroups && creator.schoolDetails.ageGroups.length > 0 && (
                        <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Age Cohorts</dt>
                          <dd className="sm:col-span-8 text-xs sm:text-[13px] text-slate-700">
                            {creator.schoolDetails.ageGroups.join(' · ')}
                          </dd>
                        </div>
                      )}
                      {creator.schoolDetails?.courseFormats && creator.schoolDetails.courseFormats.length > 0 && (
                        <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                          <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Learning Modes</dt>
                          <dd className="sm:col-span-8 text-xs sm:text-[13px] text-slate-700">
                            {creator.schoolDetails.courseFormats.join(' · ')}
                            {creator.schoolDetails.courseDuration ? ` · ${creator.schoolDetails.courseDuration}` : ''}
                          </dd>
                        </div>
                      )}
                      <div className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-center">
                        <dt className="sm:col-span-4 text-xs font-medium text-slate-500">Accreditation</dt>
                        <dd className="sm:col-span-8 flex flex-wrap items-center gap-3 text-xs text-slate-700">
                          <span className="font-semibold text-[#192868] ao-theme-heading">
                            {isVerifiedAccount ? 'ArtistOcean Certified Institution' : 'Registry Review in Progress'}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono text-slate-600">{artistOceanId}</span>
                          {creator.schoolDetails?.certificationOffered && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">·</span>
                              <span className="text-emerald-800 font-medium">Diploma / Certificate Awarded</span>
                            </>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  /* Concise Official Credentials Summary (Non-Art-School Profiles) */
                  <div className="pt-5 border-t border-[#EFE8D8]">
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422] mb-3">
                      Verified Registry &amp; Credentials
                    </div>
                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-xs">
                      <div>
                        <dt className="text-slate-400">Artist Ocean ID</dt>
                        <dd className="font-mono font-semibold text-[#192868] ao-theme-heading mt-0.5 truncate">
                          {artistOceanId}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Profile Type</dt>
                        <dd className="font-semibold text-slate-700 mt-0.5">
                          {creator.profileType || 'Individual'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Verification</dt>
                        <dd className="font-semibold text-slate-700 mt-0.5">
                          {isVerifiedAccount ? 'Verified Member' : 'In Review'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Primary Style</dt>
                        <dd className="font-semibold text-slate-700 mt-0.5 truncate">
                          {creator.artStyle || creator.primaryCategory}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-400">Membership Tier</dt>
                        <dd className="font-semibold text-slate-700 mt-0.5">
                          {isPrime ? 'ArtistOcean Prime' : 'Standard Basic'}
                        </dd>
                      </div>
                      {isPrime && primeStatus.formattedValidThrough && (
                        <div>
                          <dt className="text-slate-400">Prime Valid Through</dt>
                          <dd className="font-semibold text-slate-700 mt-0.5 tabular-nums">
                            {primeStatus.formattedValidThrough}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}

                {/* Art School: Regional Circles cleanly below Academic Profile */}
                {isArtSchool && explorerCircles.length > 0 && (
                  <div className="pt-5 border-t border-[#EFE8D8] space-y-3">
                    <h3 className="text-xs font-semibold text-[#9E7422] tracking-wide">
                      Regional Art Circles
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {explorerCircles.slice(0, 3).map((circle) => (
                        <button
                          key={circle.id}
                          type="button"
                          onClick={() => onNavigateToCircle(circle.id, circle)}
                          className="w-full rounded-xl border border-[#ECE2C8] bg-[#FAF8F3] hover:bg-[#FAF3E0] hover:border-[#D4BE8C] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#192868] ao-theme-heading truncate group-hover:text-[#9E7422] transition-colors">
                              {circle.name}
                            </div>
                            <div className="text-[11px] text-slate-500 tabular-nums truncate mt-0.5">
                              {circle.category} · {(circle.memberCount || 0).toLocaleString()} Members
                            </div>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#9E7422] opacity-70 group-hover:opacity-100 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right 5 Cols: For Art Schools merges Direct Channels with Offerings & Band; non-schools keep Offerings, Band & Regional Circles */}
              <div className="lg:col-span-5 lg:border-l lg:border-[#EFE8D8] lg:pl-8 space-y-6">
                {isArtSchool && (
                  <div
                    className={
                      servicesList.length > 0 || Boolean(createdBand)
                        ? 'pb-6 border-b border-[#EFE8D8]'
                        : ''
                    }
                  >
                    <div className="space-y-5 w-full flex flex-col">
                      <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#EFE8D8]">
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-[#9E7422]">
                            Campus Notice Board
                          </div>
                          <h2 className="fredericka-the-great-regular font-fredericka font-normal text-2xl text-[#192868] ao-theme-heading">
                            School Announcements
                          </h2>
                        </div>
                        {schoolCircleAnnouncements.length > 5 && (
                          <button
                            type="button"
                            onClick={() => setShowAllPosts((prev) => !prev)}
                            className="text-xs font-semibold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {showAllPosts ? 'Show fewer' : `View all (${schoolCircleAnnouncements.length})`}
                          </button>
                        )}
                      </div>

                      {visibleSchoolAnnouncements.length > 0 ? (
                        <div className="space-y-2.5 flex-1">
                          {visibleSchoolAnnouncements.map((post) => {
                            const postMediaFailed = Boolean(failedMediaIds[`post-${post.id}`]);
                            const dateLabel = formatAnnouncementDate(post.createdAt);
                            const stripHeadline =
                              post.eventDetails?.title ||
                              post.text.split(/\n/)[0]?.trim() ||
                              'School Announcement';

                            return (
                              <article
                                key={post.id}
                                className="group flex items-center gap-3 sm:gap-3.5 rounded-xl border border-[#ECE2C8] bg-[#FCFBF7] hover:bg-[#FAF3E0]/80 hover:border-[#D4BE8C] p-2.5 sm:p-3 transition-colors"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAnnouncementShared(false);
                                    setActiveAnnouncement(post);
                                  }}
                                  className="h-12 w-12 sm:h-14 sm:w-14 rounded-lg overflow-hidden border border-[#E5DAC0] bg-[#FAF6EA] flex items-center justify-center shrink-0 cursor-pointer"
                                  aria-label={`Open announcement: ${stripHeadline}`}
                                >
                                  {post.mediaUrl && !postMediaFailed ? (
                                    <img
                                      src={post.mediaUrl}
                                      alt={stripHeadline}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setFailedMediaIds((prev) => ({
                                          ...prev,
                                          [`post-${post.id}`]: true,
                                        }))
                                      }
                                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                  ) : (
                                    <Megaphone className="h-4 w-4 text-[#9E7422]" />
                                  )}
                                </button>

                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-500">
                                    <span className="font-bold text-[#9E7422] uppercase tracking-wider">
                                      {post.category || 'Announcement'}
                                    </span>
                                    {dateLabel && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="tabular-nums">{dateLabel}</span>
                                      </>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setAnnouncementShared(false);
                                      setActiveAnnouncement(post);
                                    }}
                                    className="block w-full text-left cursor-pointer"
                                  >
                                    {post.eventDetails?.title && (
                                      <div className="text-xs sm:text-[13px] font-bold text-[#192868] ao-theme-heading truncate group-hover:text-[#9E7422] transition-colors">
                                        {post.eventDetails.title}
                                      </div>
                                    )}
                                    <p
                                      className={`text-xs sm:text-[13px] text-slate-700 leading-snug ${
                                        post.eventDetails?.title
                                          ? 'line-clamp-1'
                                          : 'line-clamp-2 font-medium text-[#192868]'
                                      }`}
                                    >
                                      {post.text}
                                    </p>
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setAnnouncementShared(false);
                                    setActiveAnnouncement(post);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#DFC686] bg-white hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] ao-theme-btn-outline px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                                >
                                  <span>Read More</span>
                                  <ArrowUpRight className="h-3 w-3 shrink-0" />
                                </button>
                              </article>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-[#DFC686] bg-[#FAF6EA]/50 px-5 py-7 text-center space-y-3">
                          <p className="text-sm text-slate-600">
                            {isOwnProfile
                              ? 'No school announcements published yet. Posts published from School Circle ("Publish to School Circle & Student School Wall") appear here automatically.'
                              : 'No school announcements published yet.'}
                          </p>
                          {isOwnProfile && onOpenSchoolCircle && (
                            <button
                              type="button"
                              onClick={onOpenSchoolCircle}
                              className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                                themeBtnWhiteText ? 'onboarding-white-text' : ''
                              } px-4 py-2 text-xs font-semibold transition-colors cursor-pointer`}
                            >
                              <span>Open School Circle</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {servicesList.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                      Bookings &amp; Offerings
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                      {servicesList.map((service, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="text-[#C89B3C] font-bold leading-5" aria-hidden="true">
                            ·
                          </span>
                          <span>{service}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {createdBand && (
                  <div className="pt-4 first:pt-0 border-t first:border-t-0 border-[#EFE8D8]">
                    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF6EA] border border-[#EAE0C8] px-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-[#192868] text-[#F5CE67] ao-theme-badge-surface flex items-center justify-center shrink-0">
                          <Music className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-slate-500">
                            Associated Ensemble
                            {createdBand.bandDetails?.availableForLive ? ' · Live Bookings Open' : ''}
                          </div>
                          <div className="text-sm font-bold text-[#192868] ao-theme-heading truncate">
                            {createdBand.artistName || createdBand.name}
                          </div>
                          {createdBand.bandDetails?.primaryGenre && (
                            <div className="text-xs text-slate-500 truncate">
                              {createdBand.bandDetails.primaryGenre}
                              {createdBand.bandDetails.members?.length
                                ? ` · ${createdBand.bandDetails.members.length} Members`
                                : ''}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onGoToMusicBand
                            ? onGoToMusicBand()
                            : onNavigateToProfile(createdBand.id)
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>View Band</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {!isArtSchool && explorerCircles.length > 0 && (
                  <div className="pt-4 first:pt-0 border-t first:border-t-0 border-[#EFE8D8] space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                      Regional Circles
                    </h3>
                    <div className="divide-y divide-[#F3ECDC]">
                      {explorerCircles.slice(0, 3).map((circle) => (
                        <button
                          key={circle.id}
                          type="button"
                          onClick={() => onNavigateToCircle(circle.id, circle)}
                          className="w-full py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#192868] ao-theme-heading truncate group-hover:text-[#9E7422] transition-colors">
                              {circle.name}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {circle.category} · {(circle.memberCount || 0).toLocaleString()} Members
                            </div>
                          </div>
                          <ArrowUpRight className="h-4 w-4 text-[#9E7422] opacity-70 group-hover:opacity-100 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* ART EXPLORER: PEOPLE I FOLLOW (USER CARDS SHOWCASE)                     */}
        {/* ----------------------------------------------------------------------- */}
        {isExplorer && (
          <section id="pp-following" className="scroll-mt-24">
            <div
              className="rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]"
              style={{ backgroundImage: GOLD_CARD_RIM }}
            >
              <div className="bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10 space-y-7">
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#EFE8D8]">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422] tabular-nums">
                      Curated Network · Following {explorerFollowedPeople.length}{' '}
                      {explorerFollowedPeople.length === 1 ? 'Creator' : 'Creators'}
                    </div>
                    <h2
                      style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                      className="text-2xl sm:text-3xl font-bold text-[#192868] ao-theme-heading"
                    >
                      People I Follow
                    </h2>
                    <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                      Artists, performers, cultural schools, and creators that{' '}
                      <span className="font-semibold text-[#192868]">{displayName}</span> follows across Artist Ocean.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('discover');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#192868] hover:border-[#192868] text-[#192868] hover:text-white px-4 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap group"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#9E7422] group-hover:text-[#F5CE67] transition-colors" />
                      <span>Explore Artists</span>
                    </button>
                  </div>
                </div>

                {/* User Cards Grid */}
                {explorerFollowedPeople.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {(showAllFollowing
                        ? explorerFollowedPeople
                        : explorerFollowedPeople.slice(0, 6)
                      ).map((person) => {
                        const personDisplayName = person.artistName || person.name;
                        const personInitial = (personDisplayName || 'A').trim().charAt(0).toUpperCase();
                        const personLocation = [
                          person.cityVillage || person.locality,
                          person.state || person.region,
                        ]
                          .filter(Boolean)
                          .join(', ');
                        const personAoId = getArtistOceanId(person);
                        const personAvatarFailed = Boolean(failedMediaIds[`follow-avatar-${person.id}`]);
                        const personIsFollowedByViewer = isFollowingInApp(person.id);
                        const personIsVerified = person.verificationStatus === 'verified';
                        const personIsPrime = person.tier === 'prime';

                        return (
                          <article
                            key={person.id}
                            className="group flex flex-col justify-between rounded-2xl border border-[#ECE2C8] bg-[#FCFBF7] hover:bg-white hover:border-[#D4BE8C] hover:shadow-[0_14px_30px_-18px_rgba(9,20,52,0.28)] p-4 sm:p-5 transition-all duration-200"
                          >
                            <div className="space-y-3.5">
                              {/* Top Row: Avatar + Identity */}
                              <div className="flex items-start gap-3.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigateToPublicProfile(person.id);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="relative h-14 w-14 rounded-2xl overflow-hidden border border-[#DFC686] bg-[#FAF6EA] shrink-0 flex items-center justify-center cursor-pointer"
                                  aria-label={`View ${personDisplayName}'s public profile`}
                                >
                                  {person.avatar && !personAvatarFailed ? (
                                    <img
                                      src={resolveSafeImageUrl(person.avatar)}
                                      alt={personDisplayName}
                                      referrerPolicy="no-referrer"
                                      onError={() =>
                                        setFailedMediaIds((prev) => ({
                                          ...prev,
                                          [`follow-avatar-${person.id}`]: true,
                                        }))
                                      }
                                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                  ) : (
                                    <span
                                      style={{ fontFamily: SERIF_FONT }}
                                      className="text-lg font-bold text-[#192868]"
                                    >
                                      {personInitial}
                                    </span>
                                  )}
                                  {personIsPrime && (
                                    <span
                                      title="ArtistOcean Prime Member"
                                      className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[#091434] text-[10px] font-black ring-2 ring-white"
                                    >
                                      ★
                                    </span>
                                  )}
                                </button>

                                <div className="min-w-0 flex-1 space-y-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigateToPublicProfile(person.id);
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="flex items-center gap-1.5 text-left w-full cursor-pointer group/name"
                                  >
                                    <h3 className="text-sm sm:text-[15px] font-bold text-[#192868] group-hover/name:text-[#9E7422] transition-colors truncate">
                                      {personDisplayName}
                                    </h3>
                                    {personIsVerified && (
                                      <CheckCircle2
                                        className="h-3.5 w-3.5 text-[#0284C7] shrink-0"
                                        aria-label="Verified Member"
                                      />
                                    )}
                                  </button>

                                  <div className="text-xs font-semibold text-[#9E7422] truncate">
                                    {person.primaryCategory || 'Artist'}
                                    {person.artStyle ? ` · ${person.artStyle}` : ''}
                                  </div>

                                  <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                    <span className="truncate">
                                      {personLocation || person.country || 'India'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Short Bio */}
                              {person.bio && (
                                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                                  {person.bio}
                                </p>
                              )}
                            </div>

                            {/* Footer Meta & Actions */}
                            <div className="mt-4 pt-3.5 border-t border-[#EFE8D8] flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="text-[11px] font-semibold text-slate-700 tabular-nums">
                                  {(person.stats?.followersCount || 0).toLocaleString()} Followers
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 truncate">
                                  {person.userType || 'Artist'} · {personAoId}
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {currentUser && (
                                  <button
                                    type="button"
                                    onClick={() => toggleFollow(person.id)}
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                      personIsFollowedByViewer
                                        ? 'border border-[#DFC686] bg-[#FAF6EA] text-[#192868] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                                        : 'border border-stone-200 bg-white text-slate-700 hover:border-[#192868] hover:text-[#192868]'
                                    }`}
                                    title={personIsFollowedByViewer ? 'Following' : 'Follow'}
                                  >
                                    {personIsFollowedByViewer ? (
                                      <>
                                        <UserCheck className="h-3 w-3 text-[#9E7422]" />
                                        <span>Following</span>
                                      </>
                                    ) : (
                                      <>
                                        <UserPlus className="h-3 w-3" />
                                        <span>Follow</span>
                                      </>
                                    )}
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => {
                                    navigateToPublicProfile(person.id);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#192868] hover:bg-[#101C4D] text-[#FFFFFF] onboarding-white-text px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <span>Profile</span>
                                  <ArrowUpRight className="h-3 w-3 text-[#F5CE67]" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Show More / Fewer Toggle */}
                    {explorerFollowedPeople.length > 6 && (
                      <div className="pt-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => setShowAllFollowing((prev) => !prev)}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Users className="h-3.5 w-3.5 text-[#9E7422]" />
                          <span>
                            {showAllFollowing
                              ? 'Show Fewer'
                              : `View All ${explorerFollowedPeople.length} People I Follow`}
                          </span>
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#DFC686] bg-[#FCFBF7] px-6 py-10 text-center space-y-3">
                    <p className="text-sm text-slate-600">
                      {displayName} hasn&apos;t followed any artists yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentView('discover');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white onboarding-white-text px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5 text-[#F5CE67]" />
                      <span>Discover Artists to Follow</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}



        {/* ----------------------------------------------------------------------- */}
        {/* SECTION B2: AO MART PRODUCT SHOWCASE (Synced live from My Profile -> AO Mart) */}
        {/* ----------------------------------------------------------------------- */}
        {(isArtSchool || isProfessionalArtist || creatorMartItems.length > 0) && (
          <section
            id="pp-mart"
            className={`scroll-mt-24 ${
              isArtSchool
                ? 'order-6 w-full bg-[#FAF8F3] border-b border-[#E8DFC8]'
                : isCelebrity
                ? 'w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200/80 px-4 sm:px-6 lg:px-12 py-12 sm:py-16 space-y-7'
                : 'space-y-7'
            }`}
          >
            <div className={isArtSchool ? 'max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-7' : 'space-y-7'}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8DFC8]">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                  {isArtSchool
                    ? `06 · School Storefront · ${creatorMartItems.length} ${
                        creatorMartItems.length === 1 ? 'Edition' : 'Editions'
                      }`
                    : isProfessionalArtist
                    ? `Official Artist Storefront · ${creatorMartItems.length} ${
                        creatorMartItems.length === 1 ? 'Product' : 'Products'
                      }`
                    : `Studio Shop · AO Mart · ${creatorMartItems.length} ${
                        creatorMartItems.length === 1 ? 'Listing' : 'Listings'
                      }`}
                </div>
                <h2
                  style={
                    isArtSchool
                      ? { textWrap: 'balance' }
                      : { fontFamily: SERIF_FONT, textWrap: 'balance' }
                  }
                  className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading ${
                    isArtSchool
                      ? 'fredericka-the-great-regular font-fredericka font-normal'
                      : 'font-bold'
                  }`}
                >
                  {isArtSchool ? 'School Stores & AO Mart' : isProfessionalArtist ? 'AO Mart' : 'Available Works for Acquisition'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
                {martCartCount > 0 && (
                  <button
                    type="button"
                    onClick={openAOMartCart}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#192868] hover:bg-[#101C4D] text-[#FFFFFF] ao-theme-btn ${
                      themeBtnWhiteText ? 'onboarding-white-text' : ''
                    } px-3 py-1.5 text-xs font-bold shadow-xs transition-colors cursor-pointer`}
                  >
                    <ShoppingCart className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#FCE28E]' : ''}`} />
                    <span>View Cart ({martCartCount})</span>
                  </button>
                )}

                {(isArtSchool || isProfessionalArtist) && isOwnProfile && onOpenAOMart && (
                  <button
                    type="button"
                    onClick={onOpenAOMart}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FCFBF7] hover:bg-[#FAF3E0] px-3 py-1.5 text-xs font-bold text-[#192868] ao-theme-btn-outline transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="h-3.5 w-3.5 text-[#9E7422]" />
                    <span>Manage in AO Mart</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (isArtSchool || isProfessionalArtist) {
                      openAOMartStorefront(creator.id);
                    } else {
                      setCurrentView('mart');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer"
                >
                  <span>{isArtSchool || isProfessionalArtist ? 'View All Products' : 'Explore Full AO Mart'}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {creatorMartItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFC686] bg-[#FCFBF7] px-6 py-12 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[#E7DEC8] bg-white text-[#9E7422]">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div className="space-y-1 max-w-md mx-auto">
                  <h3
                    style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                    className={`text-xl font-bold text-[#192868] ao-theme-heading ${
                      isArtSchool ? 'font-display' : ''
                    }`}
                  >
                    {isProfessionalArtist
                      ? 'Explore upcoming studio works & editions.'
                      : 'Explore our upcoming collection.'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {isOwnProfile
                      ? isProfessionalArtist
                        ? 'Add and publish your original artworks, prints, or studio editions in My Profile → AO Mart to sell them here automatically.'
                        : 'Add and publish your school editions, monographs, or studio artifacts in My Profile → AO Mart to showcase them here automatically.'
                      : isProfessionalArtist
                      ? `${displayName} is curating original works and studio products for AO Mart.`
                      : `${displayName} is preparing curated editions and school artifacts for AO Mart.`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {isOwnProfile && onOpenAOMart && (
                    <button
                      type="button"
                      onClick={onOpenAOMart}
                      className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686]/80 bg-[#192868] hover:bg-[#131F54] text-[#FFFFFF] ao-theme-btn ${
                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                      } px-4 py-2 text-xs font-bold transition-colors cursor-pointer`}
                    >
                      <ShoppingBag className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                      <span>Manage AO Mart Listings</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (isArtSchool || isProfessionalArtist) {
                        openAOMartStorefront(creator.id);
                      } else {
                        setCurrentView('mart');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF3E0] px-4 py-2 text-xs font-bold text-[#192868] ao-theme-btn-outline transition-colors cursor-pointer"
                  >
                    <span>
                      {isArtSchool
                        ? 'Visit School Storefront'
                        : isProfessionalArtist
                        ? 'Visit Artist Storefront'
                        : 'Browse AO Mart'}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${
                  isArtSchool ? 'xl:grid-cols-4' : ''
                } gap-6`}
              >
                {creatorMartItems.map((item) => {
                  const primaryImage = item.images?.[0];
                  const isImageBroken = Boolean(failedMediaIds[`mart-${item.id}`]);
                  const isAdded = Boolean(recentlyAddedMartIds[item.id]);
                  const outOfStock = item.stock <= 0;
                  const inCartQty =
                    martCart.find((entry) => entry.itemId === item.id)?.quantity || 0;
                  const hasValidPrice = typeof item.price === 'number' && item.price > 0;

                  const handleOpenMartProduct = () => {
                    openAOMartProduct(item.id, creator.id);
                  };

                  return (
                    <article
                      key={item.id}
                      className="group bg-white rounded-2xl border border-[#DFC686]/85 hover:border-[#C78C20] overflow-hidden shadow-[0_12px_30px_-22px_rgba(9,20,52,0.2)] hover:shadow-[0_18px_38px_-20px_rgba(143,91,16,0.28)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <div>
                        <div
                          className="h-[2px] w-full"
                          style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                          aria-hidden="true"
                        />
                        <div
                          onClick={() => {
                            if (isArtSchool || isProfessionalArtist) {
                              handleOpenMartProduct();
                            } else if (primaryImage && !isImageBroken) {
                              setLightboxMedia({
                                url: primaryImage,
                                title: item.title,
                                subtitle: `${item.editionType} · ${item.medium}${
                                  item.dimensions ? ` · ${item.dimensions}` : ''
                                }`,
                                gallery: item.images?.length > 1 ? item.images : undefined,
                                index: 0,
                              });
                            }
                          }}
                          className="relative aspect-[4/3] w-full overflow-hidden bg-[#172566] cursor-pointer"
                        >
                          {primaryImage && !isImageBroken ? (
                            <img
                              src={primaryImage}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedMediaIds((prev) => ({ ...prev, [`mart-${item.id}`]: true }))
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67]">
                              <ShoppingBag className="h-7 w-7 opacity-80" />
                            </div>
                          )}

                          {/* Quick Cart Icon Button on AO Mart Card */}
                          {!outOfStock && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddMartItem(item.id, item.title);
                              }}
                              title={
                                inCartQty > 0
                                  ? `Add another "${item.title}" to AO Mart Cart (${inCartQty} in cart)`
                                  : `Add "${item.title}" to AO Mart Cart`
                              }
                              aria-label={`Add ${item.title} to AO Mart Cart`}
                              className={`absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-[0_6px_16px_-4px_rgba(4,13,43,0.55)] backdrop-blur-sm transition-all cursor-pointer active:scale-95 ${
                                isAdded
                                  ? 'border-emerald-300 bg-emerald-700 text-[#FFFFFF] onboarding-white-text'
                                  : `border-[#F2C14B]/80 bg-[#0B1E4E]/90 hover:bg-[#192868] ao-theme-btn ${
                                      themeBtnWhiteText ? 'text-[#FCE28E] hover:text-[#FFFFFF]' : 'text-[#091434]'
                                    }`
                              }`}
                            >
                              {isAdded ? (
                                <Check className="h-4 w-4 stroke-[2.5]" />
                              ) : (
                                <ShoppingCart className="h-4 w-4 stroke-[2.2]" />
                              )}
                              {inCartQty > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F2C14B] border border-[#091434] px-1 text-[9px] font-extrabold text-[#091434] tabular-nums">
                                  {inCartQty > 99 ? '99+' : inCartQty}
                                </span>
                              )}
                            </button>
                          )}

                          {item.images && item.images.length > 1 && (
                            <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#121D52]/85 text-[#FFFFFF] onboarding-white-text px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                              <Images className="h-3 w-3 text-[#F5CE67]" />
                              <span className="tabular-nums">{item.images.length}</span>
                            </div>
                          )}
                        </div>

                        <div className="p-5 space-y-2">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-semibold text-[#9E7422]">{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.editionType}</span>
                          </div>

                          <h3
                            style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                            onClick={isArtSchool || isProfessionalArtist ? handleOpenMartProduct : undefined}
                            className={`text-lg font-bold text-[#192868] ao-theme-heading leading-snug line-clamp-1 ${
                              isArtSchool
                                ? 'font-display cursor-pointer hover:text-[#9E7422] transition-colors'
                                : isProfessionalArtist
                                ? 'cursor-pointer hover:text-[#9E7422] transition-colors'
                                : ''
                            }`}
                          >
                            {item.title}
                          </h3>

                          <div className="text-xs text-slate-500 line-clamp-1">
                            {[item.medium, item.dimensions, item.yearCreated].filter(Boolean).join(' · ')}
                          </div>

                          {item.description && (
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 py-4 border-t border-[#F1EBD9] flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-bold text-[#192868] ao-theme-heading tabular-nums">
                              {hasValidPrice ? `₹${item.price.toLocaleString('en-IN')}` : 'Price on request'}
                            </span>
                            {hasValidPrice && item.compareAtPrice && item.compareAtPrice > item.price && (
                              <span className="text-xs text-slate-400 line-through tabular-nums">
                                ₹{item.compareAtPrice.toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {outOfStock
                              ? 'Sold Out'
                              : `${item.deliveryCoverage} · ${item.shippingFee === 0 ? 'Free Shipping' : `₹${item.shippingFee} shipping`}`}
                          </div>
                        </div>

                        {isArtSchool || isProfessionalArtist ? (
                          <button
                            type="button"
                            onClick={handleOpenMartProduct}
                            className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686]/80 px-3.5 py-2 text-xs font-bold transition-all shrink-0 cursor-pointer bg-[#192868] hover:bg-[#131F54] text-[#FFFFFF] ao-theme-btn ${
                              themeBtnWhiteText ? 'onboarding-white-text' : ''
                            }`}
                          >
                            <span>{outOfStock ? 'View Product' : 'Shop Now'}</span>
                            <ArrowUpRight className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => handleAddMartItem(item.id, item.title)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686]/80 px-3.5 py-2 text-xs font-bold transition-all shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                              isAdded
                                ? 'bg-emerald-700 border-emerald-600 text-[#FFFFFF] onboarding-white-text'
                                : `bg-[#192868] hover:bg-[#131F54] text-[#FFFFFF] ao-theme-btn ${
                                    themeBtnWhiteText ? 'onboarding-white-text' : ''
                                  }`
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                                <span>{outOfStock ? 'Sold Out' : 'Add to Cart'}</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* ART SCHOOL ONLY: 02 · DEDICATED PUBLISHED COURSES CATALOG               */}
        {/* ----------------------------------------------------------------------- */}
        {isArtSchool && (
          <section
            id="pp-courses"
            className="order-2 scroll-mt-24 w-full bg-[#FAF8F3] border-b border-[#E8DFC8]"
          >
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8DFC8]">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                    02 · Academic Programs · {publishedSchoolCourses.length}{' '}
                    {publishedSchoolCourses.length === 1 ? 'Course' : 'Courses'}
                  </div>
                  <h2
                    style={{ textWrap: 'balance' }}
                    className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] ao-theme-heading"
                  >
                    Courses &amp; Studio Programs
                  </h2>
                </div>

                {isOwnProfile && onOpenOurCourses && (
                  <button
                    type="button"
                    onClick={onOpenOurCourses}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-white hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] ao-theme-btn-outline px-4 py-2 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                  >
                    <span>Manage Our Courses</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {publishedSchoolCourses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DFC686] bg-white/85 px-6 py-10 text-center space-y-3">
                  <div className="h-11 w-11 mx-auto rounded-xl border border-[#E5DAC0] bg-[#FAF6EA] flex items-center justify-center text-[#9E7422]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-700 max-w-lg mx-auto">
                    {isOwnProfile
                      ? 'You have not published any courses yet. Add and publish courses from your Our Courses dashboard to display them here.'
                      : `${displayName} has not published any courses yet. Please check back soon or send an inquiry below.`}
                  </p>
                  {isOwnProfile && onOpenOurCourses && (
                    <button
                      type="button"
                      onClick={onOpenOurCourses}
                      className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                      } px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer`}
                    >
                      <span>Open Our Courses</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {publishedSchoolCourses.map((course) => {
                    const courseImgFailed = Boolean(failedMediaIds[`course-${course.id}`]);
                    const ageRange = formatCourseAgeRange(course.minAge, course.maxAge);
                    const shortDescription = getCourseShortDescription(course.content, 145);

                    return (
                      <article
                        key={course.id}
                        className="group bg-white rounded-2xl border border-[#DFC686]/85 hover:border-[#C78C20] overflow-hidden shadow-[0_12px_30px_-22px_rgba(9,20,52,0.2)] hover:shadow-[0_18px_38px_-20px_rgba(143,91,16,0.28)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                      >
                        <div>
                          <div
                            className="h-[2px] w-full"
                            style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                            aria-hidden="true"
                          />
                          <button
                            type="button"
                            onClick={() => handleOpenCourseDetails(course)}
                            className="relative block aspect-[16/10] w-full overflow-hidden bg-[#172566] text-left cursor-pointer"
                            aria-label={`View course details: ${course.title}`}
                          >
                            {course.imageUrl && !courseImgFailed ? (
                              <img
                                src={course.imageUrl}
                                alt={course.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedMediaIds((prev) => ({
                                    ...prev,
                                    [`course-${course.id}`]: true,
                                  }))
                                }
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                            ) : (
                              <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67] p-6 text-center">
                                <BookOpen className="h-7 w-7 opacity-80" />
                                <span className="mt-2 text-xs text-white/85 font-medium line-clamp-2">
                                  {course.title}
                                </span>
                              </div>
                            )}
                          </button>

                          <div className="p-5 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <span className="font-semibold text-[#9E7422] tabular-nums">
                                Ages {ageRange}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleOpenCourseDetails(course)}
                              className="block w-full text-left cursor-pointer"
                            >
                              <h3
                                className="font-display text-lg font-bold text-[#192868] ao-theme-heading group-hover:text-[#9E7422] transition-colors leading-snug line-clamp-2"
                              >
                                {course.title}
                              </h3>
                            </button>

                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3">
                              {shortDescription}
                            </p>
                          </div>
                        </div>

                        <div className="px-5 py-3.5 border-t border-[#F1EBD9] flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 font-medium truncate">
                            {creator.schoolDetails?.courseFormats?.[0] || 'Admissions Open'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleOpenCourseDetails(course)}
                            className="inline-flex items-center gap-1 font-semibold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <span>View Syllabus</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* ART SCHOOL: 04 · CAMPUS GALLERY & STUDENT COMMUNITY (Unified Band)      */}
        {/* ----------------------------------------------------------------------- */}
        {isArtSchool && (
          <section
            id="pp-gallery-honors"
            className="order-4 scroll-mt-24 w-full bg-[#FAF8F3] border-b border-[#E8DFC8]"
          >
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-12">
              {/* Part 1: Campus Gallery (Editorial 4:3 Frames with Measured Caption Scrim) */}
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8DFC8]">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                      04 · Campus Life &amp; Studios
                      {publishedSchoolGallery.length > 0 ? ` · ${publishedSchoolGallery.length} Photographs` : ''}
                    </div>
                    <h2
                      style={{ textWrap: 'balance' }}
                      className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] ao-theme-heading"
                    >
                      Campus Gallery
                    </h2>
                  </div>
                  {publishedSchoolGallery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsViewingAllGallery(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#192868] hover:text-[#9E7422] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                    >
                      <span>View Full Gallery ({publishedSchoolGallery.length})</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {publishedSchoolGallery.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                    {publishedSchoolGallery.slice(0, 6).map((photo, idx) => {
                      const imgFailed = Boolean(failedMediaIds[`school-gal-${photo.id}`]);
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => setSchoolGalleryLightboxIndex(idx)}
                          className="group aspect-[4/3] rounded-2xl overflow-hidden border border-[#E5DAC0] bg-white cursor-pointer relative text-left"
                        >
                          {photo.imageUrl && !imgFailed ? (
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              referrerPolicy="no-referrer"
                              onError={() => setFailedMediaIds((prev) => ({ ...prev, [`school-gal-${photo.id}`]: true }))}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center bg-[#192868] text-[#F5CE67] text-xs p-3 text-center">
                              {photo.title}
                            </div>
                          )}
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-4 pt-8 pb-3.5 text-white">
                            {photo.category && (
                              <div className="text-[11px] font-medium text-[#FCE28E] truncate">
                                {photo.category}
                              </div>
                            )}
                            <div className="text-sm font-semibold leading-snug line-clamp-1">
                              {photo.title}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-4">No gallery photos published yet.</p>
                )}
              </div>

              {/* Part 2: Our Art Students (Merged cleanly under Campus Life) */}
              <div id="pp-art-students" className="pt-10 border-t border-[#E8DFC8] space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                      School Circle Community
                      {artStudentPortraits.length > 0
                        ? ` · ${artStudentPortraits.length} ${
                            artStudentPortraits.length === 1 ? 'Student' : 'Students'
                          }`
                        : ''}
                    </div>
                    <h3
                      style={{ textWrap: 'balance' }}
                      className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] ao-theme-heading leading-snug"
                    >
                      Our Art Students
                    </h3>
                    <p className="text-sm text-slate-600 max-w-xl">
                      Emerging artists and learners enrolled in {displayName}&apos;s School Circle.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddStudentToSchoolCircle}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                      themeBtnWhiteText ? 'onboarding-white-text' : ''
                    } text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto`}
                  >
                    {isViewerInThisSchoolCircle ? (
                      <>
                        <UserCheck className="h-4 w-4 shrink-0" />
                        <span>In School Circle</span>
                      </>
                    ) : isOwnProfile ? (
                      <>
                        <UserPlus className="h-4 w-4 shrink-0" />
                        <span>Add Student to Circle</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 shrink-0" />
                        <span>{isViewerArtStudent ? 'Add to School Circle' : 'Join as Student'}</span>
                      </>
                    )}
                  </button>
                </div>

                {artStudentPortraits.length > 0 ? (
                  <div
                    className={
                      artStudentPortraits.length >= 6
                        ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-12 gap-3 auto-rows-[136px] sm:auto-rows-[156px] md:auto-rows-[146px]'
                        : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4'
                    }
                  >
                    {artStudentPortraits.map((student, index) => {
                      const studentDisplayName = student.artistName || student.name;
                      const mosaicSpanClass =
                        artStudentPortraits.length >= 6
                          ? index === 0
                            ? 'col-span-2 row-span-2 sm:col-span-2 sm:row-span-2 md:col-span-4 md:row-span-2'
                            : index === 1
                            ? 'col-span-1 row-span-1 md:col-span-2 md:row-span-1'
                            : index === 2
                            ? 'col-span-1 row-span-1 md:col-span-3 md:row-span-1'
                            : index === 3
                            ? 'col-span-1 row-span-1 md:col-span-3 md:row-span-2'
                            : index === 4
                            ? 'col-span-1 row-span-1 md:col-span-3 md:row-span-1'
                            : index === 5
                            ? 'col-span-2 row-span-1 sm:col-span-1 md:col-span-2 md:row-span-1'
                            : 'col-span-1 row-span-1 md:col-span-3 md:row-span-1'
                          : 'aspect-square';

                      return (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() => onNavigateToProfile(student.id)}
                          aria-label={studentDisplayName}
                          className={`group relative overflow-hidden rounded-2xl border border-[#E5DAC0] bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B3C] cursor-pointer text-left ${mosaicSpanClass}`}
                        >
                          <img
                            src={student.avatar}
                            alt={studentDisplayName}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            onError={() =>
                              setFailedMediaIds((prev) => ({
                                ...prev,
                                [`student-collage-${student.id}`]: true,
                              }))
                            }
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3 pt-7 pb-2.5 text-white opacity-95 group-hover:opacity-100 transition-opacity">
                            <div className="text-xs font-semibold truncate">{studentDisplayName}</div>
                            {student.primaryCategory && (
                              <div className="text-[10px] text-[#FCE28E] truncate">
                                {student.primaryCategory}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#E8DFC8] bg-white px-6 py-9 text-center space-y-3">
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Students enrolled in {displayName}&apos;s School Circle are featured here with direct links to their student portfolios.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddStudentToSchoolCircle}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#192868] text-white ao-theme-btn ${
                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                      } text-xs font-semibold cursor-pointer whitespace-nowrap`}
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>
                        {isOwnProfile
                          ? 'Add Student to Circle'
                          : isViewerArtStudent
                          ? 'Add to School Circle'
                          : 'Join as Student'}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION B: MY SHOWCASE · PORTFOLIO — SELECTED WORKS                     */}
        {/* ----------------------------------------------------------------------- */}
        {!isExplorer && (isProfessionalArtist || isArtSchool || isStudent || myCreations.length > 0) && (
          <section
            id="pp-works"
            className={`scroll-mt-24 ${
              isArtSchool
                ? 'order-3 w-full bg-white border-b border-[#E8DFC8]'
                : isCelebrity
                ? 'w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200/80 px-4 sm:px-6 lg:px-12 py-12 sm:py-16 space-y-7'
                : 'space-y-7'
            }`}
          >
            {isProfessionalArtist || isArtSchool || isStudent ? (
              <div
                className={
                  isArtSchool
                    ? 'max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-7'
                    : 'space-y-6'
                }
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8DFC8]">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                      {isArtSchool
                        ? '03 · My Showcase · Art School Portfolio'
                        : isStudent
                        ? 'My Showcase · Art Student Portfolio'
                        : 'My Showcase · Professional Portfolio'}
                    </div>
                    <h2
                      style={
                        isArtSchool
                          ? { textWrap: 'balance' }
                          : { fontFamily: SERIF_FONT, textWrap: 'balance' }
                      }
                      className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading ${
                        isArtSchool
                          ? 'fredericka-the-great-regular font-fredericka font-normal'
                          : 'font-bold'
                      }`}
                    >
                      Selected Works
                    </h2>
                  </div>

                  {onOpenMyShowcase && (
                    <button
                      type="button"
                      onClick={onOpenMyShowcase}
                      className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                      } px-4 py-2 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap`}
                    >
                      <span>Manage My Showcase</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {isArtSchool ? (
                  <div>
                    <UniversalPublicShowcase creator={creator} />
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-[#DFC686]/80 p-5 sm:p-7 shadow-sm">
                    <UniversalPublicShowcase creator={creator} />
                  </div>
                )}
              </div>
            ) : (
              <>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5DAC0]">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                  {isArtSchool
                    ? `My Showcase · ${myCreations.length} ${myCreations.length === 1 ? 'Event' : 'Events'}`
                    : `Portfolio Catalog · ${myCreations.length} ${myCreations.length === 1 ? 'Work' : 'Works'}`}
                </div>
                <h2
                  style={
                    isArtSchool
                      ? { textWrap: 'balance' }
                      : { fontFamily: SERIF_FONT, textWrap: 'balance' }
                  }
                  className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading ${
                    isArtSchool
                      ? 'fredericka-the-great-regular font-fredericka font-normal'
                      : 'font-bold'
                  }`}
                >
                  {isArtSchool ? 'School Events' : 'Selected Works'}
                </h2>
              </div>

              {showcaseCategories.length > 2 && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E7DEC8] overflow-x-auto max-w-full">
                  {showcaseCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedShowcaseFilter(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedShowcaseFilter === cat
                          ? `bg-[#192868] text-white ao-theme-tab-active ${
                              themeBtnWhiteText ? 'onboarding-white-text' : ''
                            }`
                          : 'text-slate-600 hover:text-[#192868] hover:bg-[#FAF6EA] ao-theme-nav-link'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredCreations.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DFC686] bg-[#FAF6EA]/50 px-6 py-10 text-center space-y-3">
                <p className="text-sm font-medium text-slate-700">
                  No school events published yet. Content in this section is pulled exclusively from your{' '}
                  <span className="font-semibold text-[#192868] ao-theme-heading">My Showcase</span> page in My Profile.
                </p>
                {onOpenMyShowcase && (
                  <button
                    type="button"
                    onClick={onOpenMyShowcase}
                    className={`inline-flex items-center gap-1.5 rounded-xl bg-[#192868] hover:bg-[#121D52] text-white ao-theme-btn ${
                      themeBtnWhiteText ? 'onboarding-white-text' : ''
                    } px-4 py-2 text-xs font-semibold transition-colors cursor-pointer`}
                  >
                    <span>Open My Showcase</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : (
            <div
              className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${
                isArtSchool ? 'xl:grid-cols-4' : ''
              } gap-6`}
            >
              {filteredCreations.map((item) => {
                const isLiked = Boolean(likedCreations[item.id]);
                const likeCount = creationLikeCounts[item.id] ?? item.likesCount ?? 0;
                const isAudio = item.mediaType === 'audio';
                const isPlaying = playingAudioId === item.id;
                const mediaFailed = Boolean(failedMediaIds[item.id]);
                const photos = getCreationPhotos(item);
                const primaryPhoto = photos[0] || item.mediaUrl;
                const specLine = getCreationSpecLine(item);
                const actionLink = getCreationActionLink(item);
                const summaryCopy =
                  item.description ||
                  item.excerpt ||
                  item.concept ||
                  item.makeupDescription ||
                  item.dramaDescription ||
                  item.craftDescription ||
                  item.designDescription ||
                  item.digitalDescription ||
                  item.contentDescription ||
                  item.otherDescription;

                return (
                  <article
                    key={item.id}
                    className="group bg-white rounded-2xl border border-[#DFC686]/85 hover:border-[#C78C20] overflow-hidden shadow-[0_12px_30px_-22px_rgba(9,20,52,0.2)] hover:shadow-[0_18px_38px_-20px_rgba(143,91,16,0.28)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div
                        className="h-[2px] w-full"
                        style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                        aria-hidden="true"
                      />
                      <div
                        onClick={() =>
                          primaryPhoto &&
                          !mediaFailed &&
                          setLightboxMedia({
                            url: primaryPhoto,
                            title: item.title,
                            subtitle: [item.category, item.style, specLine, item.year]
                              .filter(Boolean)
                              .join(' · '),
                            gallery: photos.length > 1 ? photos : undefined,
                            index: 0,
                          })
                        }
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#172566] cursor-pointer"
                      >
                        {primaryPhoto && !mediaFailed ? (
                          <img
                            src={primaryPhoto}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedMediaIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67] p-6 text-center">
                            <Compass className="h-7 w-7 opacity-80" />
                            <span className="mt-2 text-xs text-white/80 font-medium line-clamp-2">
                              {item.title}
                            </span>
                          </div>
                        )}

                        {photos.length > 1 && (
                          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#121D52]/85 text-white onboarding-white-text px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm">
                            <Images className="h-3 w-3 text-[#F5CE67]" />
                            <span className="tabular-nums">{photos.length}</span>
                          </div>
                        )}

                        {isAudio && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleAudio(item.id);
                            }}
                            className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#DFC686]/80 bg-[#192868]/90 hover:bg-[#192868] text-white ao-theme-btn ${
                              themeBtnWhiteText ? 'onboarding-white-text' : ''
                            } px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm transition-colors cursor-pointer`}
                          >
                            {isPlaying ? (
                              <>
                                <Pause className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className={`h-3.5 w-3.5 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                                <span>Listen</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <div className="p-5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <span className="font-semibold text-[#9E7422]">{item.category}</span>
                          {item.year && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{item.year}</span>
                            </>
                          )}
                          {item.style && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{item.style}</span>
                            </>
                          )}
                        </div>

                        <h3
                          style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                          className={`text-lg font-bold text-[#192868] ao-theme-heading leading-snug line-clamp-1 ${
                            isArtSchool ? 'font-display' : ''
                          }`}
                        >
                          {item.title}
                        </h3>

                        {specLine && (
                          <div className="text-xs font-medium text-slate-500 line-clamp-1">
                            {specLine}
                          </div>
                        )}

                        {summaryCopy && (
                          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                            {summaryCopy}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-[#F1EBD9] flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleLikeCreation(item.id, item.likesCount || 0)}
                        className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                          isLiked ? 'text-rose-600' : 'text-slate-500 hover:text-[#192868] ao-theme-nav-link'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-rose-600' : ''}`} />
                        <span className="tabular-nums">{likeCount}</span>
                      </button>

                      {actionLink ? (
                        <a
                          href={actionLink.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors"
                        >
                          <span>{actionLink.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            primaryPhoto &&
                            !mediaFailed &&
                            setLightboxMedia({
                              url: primaryPhoto,
                              title: item.title,
                              subtitle: summaryCopy || specLine,
                              gallery: photos.length > 1 ? photos : undefined,
                              index: 0,
                            })
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer"
                        >
                          <span>{photos.length > 1 ? `View Gallery (${photos.length})` : 'Inspect'}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            )}
              </>
            )}
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION B-ALT: CURATED COLLECTIONS (Art Explorer Studio Hub)            */}
        {/* ----------------------------------------------------------------------- */}
        {isExplorer && publicCollections.length > 0 && (
          <section id="pp-collections" className="scroll-mt-24 space-y-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E5DAC0]">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                  Patron Curation · {publicCollections.length}{' '}
                  {publicCollections.length === 1 ? 'Collection' : 'Collections'}
                </div>
                <h2
                  style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                  className="text-2xl sm:text-3xl font-bold text-[#192868]"
                >
                  Curated Collections
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publicCollections.map((col) => {
                const matchedWorks = creations.filter((cr) => col.creationIds.includes(cr.id));
                const coverUrl = col.coverImage || matchedWorks[0]?.mediaUrl;
                return (
                  <article
                    key={col.id}
                    className="bg-white rounded-2xl border border-[#DFC686]/85 hover:border-[#C78C20] overflow-hidden shadow-[0_12px_30px_-22px_rgba(9,20,52,0.2)] hover:shadow-[0_18px_38px_-20px_rgba(143,91,16,0.28)] flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div
                        className="h-[2px] w-full"
                        style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                        aria-hidden="true"
                      />
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#172566]">
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={col.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-[#1D2D78] to-[#121D52] text-[#F5CE67]">
                            <Bookmark className="h-7 w-7 opacity-80" />
                          </div>
                        )}
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="text-xs font-semibold text-[#9E7422] tabular-nums">
                          {col.creationIds.length} Curated {col.creationIds.length === 1 ? 'Work' : 'Works'}
                        </div>
                        <h3
                          style={{ fontFamily: SERIF_FONT }}
                          className="text-lg font-bold text-[#192868] leading-snug"
                        >
                          {col.name}
                        </h3>
                        {col.description && (
                          <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-2">
                            {col.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}



        {/* ----------------------------------------------------------------------- */}
        {/* PROFESSIONAL ARTIST: OFFICIAL SEALS & CERTIFICATION SECTION             */}
        {/* (Mirrors Art School Public Page Certification & Official Seal Section)  */}
        {/* ----------------------------------------------------------------------- */}
        {isProfessionalArtist && (
          <section id="pp-certification" className="scroll-mt-24">
            <div
              className="rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]"
              style={{ backgroundImage: GOLD_CARD_RIM }}
            >
              <div className="bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10 space-y-8">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#EFE8D8]">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                      Official Accreditation &amp; Registry
                    </div>
                    <h2
                      style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                      className="text-2xl sm:text-3xl font-bold text-[#192868] ao-theme-heading"
                    >
                      ArtistOcean Certified Professional Artist
                    </h2>
                    <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
                      <span className="font-semibold text-[#192868]">{displayName}</span> holds official ArtistOcean Professional Artist credentials, reflecting verified registry identity, authentic studio catalog authorship, AO Mart fulfillment readiness, and active regional circle standing.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: Official Seals Showcase Pedestal */}
                  <div className="lg:col-span-5 rounded-2xl border border-[#DFC686] bg-gradient-to-br from-[#FCFBF7] via-[#FAF6EA]/60 to-[#F5EED8]/40 p-6 flex flex-col items-center justify-between text-center shadow-sm">
                    <div className="space-y-1">
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                        Verified Artist Credentials
                      </span>
                      <div className="text-sm font-semibold text-[#192868] ao-theme-heading">
                        Official Certification Seals
                      </div>
                      <div className="text-xs text-slate-500 pt-0.5">
                        {isPrime && primeStatus.formattedValidThrough ? (
                          <>
                            Prime Seal Valid Through:{' '}
                            <span className="font-semibold text-slate-800 tabular-nums">
                              {primeStatus.formattedValidThrough}
                            </span>
                          </>
                        ) : primeStatus.isExpiredPrime ? (
                          <>
                            Prime Expired:{' '}
                            <span className="font-semibold text-rose-700 tabular-nums">
                              {primeStatus.formattedExpiredOn}
                            </span>{' '}
                            · Basic Seal Active
                          </>
                        ) : (
                          <>
                            Expiry Date:{' '}
                            <span className="font-semibold text-slate-700">
                              No Expiry (Basic Seal)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="my-5 flex items-center justify-center gap-6">
                      {/* Membership Seal */}
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            url: activeSealImg,
                            title: `${displayName} · ${sealRoleLabel} ${isPrime ? 'Prime Seal' : 'Basic Seal'}`,
                            subtitle: `ArtistOcean Official ${sealRoleLabel} Membership Credential`,
                          })
                        }
                        className="group relative cursor-pointer focus:outline-none"
                        title={`Click to inspect ${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                      >
                        <img
                          src={activeSealImg}
                          alt={`${sealRoleLabel} ${isPrime ? 'Prime' : 'Basic'} Seal`}
                          draggable={false}
                          className="h-28 w-28 sm:h-32 sm:w-32 object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105 pointer-events-none select-none"
                        />
                        <span className="absolute -bottom-2 inset-x-0 text-[10px] font-bold text-[#192868] bg-white/95 border border-[#DFC686] rounded-full px-2 py-0.5 shadow-2xs whitespace-nowrap">
                          {isPrime ? 'Prime Seal' : 'Basic Seal'}
                        </span>
                      </button>

                      {/* Verification Seal */}
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxMedia({
                            url: activeVerificationSealImg,
                            title: isVerifiedAccount
                              ? `${displayName} · AO Verified Seal`
                              : `${displayName} · Verification in Progress`,
                            subtitle: isVerifiedAccount
                              ? 'ArtistOcean Verified Professional Artist Registry Seal'
                              : 'Artist identity verification currently under review by ArtistOcean',
                          })
                        }
                        className="group relative cursor-pointer focus:outline-none"
                        title={
                          isVerifiedAccount
                            ? 'Click to inspect official verification seal'
                            : 'Click to inspect verification in progress seal'
                        }
                      >
                        <img
                          src={activeVerificationSealImg}
                          alt={isVerifiedAccount ? 'Verified Artist Seal' : 'Verification in Progress Seal'}
                          draggable={false}
                          className="h-28 w-28 sm:h-32 sm:w-32 object-contain drop-shadow-md transition-transform duration-200 group-hover:scale-105 pointer-events-none select-none"
                        />
                        <span className="absolute -bottom-2 inset-x-0 text-[10px] font-bold text-[#192868] bg-white/95 border border-[#DFC686] rounded-full px-2 py-0.5 shadow-2xs whitespace-nowrap">
                          {isVerifiedAccount ? 'Verified Seal' : 'In Review'}
                        </span>
                      </button>
                    </div>

                    <div className="w-full pt-4 border-t border-[#DFC686]/60 flex items-center justify-between gap-2 text-xs font-mono text-slate-600">
                      <span className="truncate">AO ID: {artistOceanId}</span>
                      <span
                        className={`font-semibold shrink-0 ${
                          isVerifiedAccount ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isVerifiedAccount ? 'Active & Certified' : 'Verification Pending'}
                      </span>
                    </div>
                  </div>

                  {/* Right: Certification Pillars & Importance */}
                  <div className="lg:col-span-7 rounded-2xl border border-[#DFC686]/80 bg-white p-6 space-y-5 shadow-sm flex flex-col justify-between">
                    <div className="space-y-4">
                      <h3 className="text-base font-bold text-[#192868] ao-theme-heading">
                        Why Artist Certification Matters on ArtistOcean
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">Verified Authorship</div>
                          <p className="text-slate-600 leading-relaxed">
                            Portfolio works, exhibitions, and recordings are indexed under an authenticated ArtistOcean registry ID.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">AO Mart Studio Storefront</div>
                          <p className="text-slate-600 leading-relaxed">
                            Collectors acquire original artworks and limited editions directly from the artist with trusted fulfillment.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">Direct Commission Trust</div>
                          <p className="text-slate-600 leading-relaxed">
                            Patrons, curators, and cultural organizers connect directly for live bookings and bespoke studio commissions.
                          </p>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[#EFE8D8] bg-[#FCFBF7] space-y-1">
                          <div className="font-bold text-[#192868] ao-theme-heading">Event &amp; Guild Standing</div>
                          <p className="text-slate-600 leading-relaxed">
                            Shows, workshops, and regional circle participation are officially recognized across India&apos;s arts community.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#EFE8D8] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        Official ArtistOcean Professional Artist Registry
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(publicProfileCanonicalUrl);
                            showToast('Certified artist profile link copied.');
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5 text-[#9E7422]" />
                        <span>Copy Certified Artist Link</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* ART SCHOOL: 05 · SCHOOL EVENTS LIST + RECOGNITION / HONORS & MILESTONES */}
        {/* (Accreditation seals are unified in Hero & Academic Profile to avoid duplication) */}
        {/* ----------------------------------------------------------------------- */}
        {isArtSchool && (
          <section
            id="pp-calendar"
            className="order-5 scroll-mt-24 w-full bg-white border-b border-[#E8DFC8]"
          >
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E8DFC8]">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                    05 · Campus Schedule &amp; Recognition
                  </div>
                  <h2
                    style={{ textWrap: 'balance' }}
                    className="fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl text-[#192868] ao-theme-heading"
                  >
                    School Events &amp; Honors
                  </h2>
                </div>
                {isOwnProfile && onOpenMyEvents && (
                  <button
                    type="button"
                    onClick={onOpenMyEvents}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF8F3] hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Manage School Events</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                {/* Left Column: School Events & Workshops List */}
                <div className="bg-[#FAF8F3] rounded-2xl border border-[#E8DFC8] p-5 sm:p-6 space-y-4">
                  <div className="flex items-end justify-between pb-3 border-b border-[#E8DFC8]">
                    <div>
                      <div className="text-[11px] font-semibold text-[#9E7422]">Upcoming Schedule</div>
                      <h3 className="fredericka-the-great-regular font-fredericka text-xl text-[#192868] ao-theme-heading">
                        School Events &amp; Workshops
                      </h3>
                    </div>
                    <span className="text-xs font-semibold text-[#9E7422] tabular-nums">
                      {schoolPublicEvents.length} {schoolPublicEvents.length === 1 ? 'Event' : 'Events'}
                    </span>
                  </div>

                  {schoolPublicEvents.length > 0 ? (
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {schoolPublicEvents.map((ev) => {
                        const attending = isAttendingEvent(ev.id);
                        return (
                          <div
                            key={ev.id}
                            className="p-3.5 rounded-xl border border-[#E8DFC8] bg-white hover:border-[#C78C20]/60 transition-colors space-y-2.5"
                          >
                            <div className="flex items-start gap-3.5">
                              {ev.coverImage ? (
                                <img
                                  src={ev.coverImage}
                                  alt={ev.title}
                                  referrerPolicy="no-referrer"
                                  className="h-14 w-14 rounded-lg object-cover shrink-0 border border-[#EFE8D8]"
                                />
                              ) : (
                                <div className="h-14 w-14 rounded-lg bg-[#FAF8F3] border border-[#E5DAC0] text-[#9E7422] flex items-center justify-center shrink-0">
                                  <Calendar className="h-5 w-5" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="text-[11px] font-medium text-[#9E7422] tabular-nums truncate">
                                  {ev.eventCategory ? `${ev.eventCategory} · ` : ''}
                                  {ev.date}
                                  {ev.time ? ` · ${ev.time}` : ''}
                                </div>
                                <h4 className="text-sm font-bold text-[#192868] ao-theme-heading leading-snug line-clamp-2">
                                  {ev.title}
                                </h4>
                                {(ev.venue || ev.location) && (
                                  <p className="text-xs text-slate-500 truncate">
                                    {[ev.venue, ev.location].filter(Boolean).join(', ')}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => toggleAttendEvent(ev.id)}
                                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                                  attending
                                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                    : 'bg-[#FAF8F3] border border-[#DFC686] text-[#192868] hover:bg-[#192868] hover:text-white'
                                }`}
                              >
                                <Check className="h-3 w-3" />
                                <span>{attending ? 'Attending' : 'RSVP'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  downloadEventIcs(ev);
                                  showToast(`Calendar invite downloaded for ${ev.title}`);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E7DEC8] hover:bg-[#FAF8F3] text-slate-600 hover:text-[#192868] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <CalendarPlus className="h-3 w-3 text-[#9E7422]" />
                                <span>Add to Calendar</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-8 text-center">No school events listed yet.</p>
                  )}
                </div>

                {/* Right Column: Recognition · Honors & Milestones */}
                <div className="bg-[#FAF8F3] rounded-2xl border border-[#E8DFC8] p-5 sm:p-6 space-y-4">
                  <div className="flex items-end justify-between pb-3 border-b border-[#E8DFC8]">
                    <div>
                      <div className="text-[11px] font-semibold text-[#9E7422]">Recognition</div>
                      <h3 className="fredericka-the-great-regular font-fredericka text-xl text-[#192868] ao-theme-heading">
                        Honors &amp; Milestones
                      </h3>
                    </div>
                    {creatorAwards.length > 0 && (
                      <span className="text-xs font-semibold text-[#9E7422] tabular-nums">
                        {creatorAwards.length} {creatorAwards.length === 1 ? 'Honor' : 'Honors'}
                      </span>
                    )}
                  </div>

                  {creatorAwards.length > 0 ? (
                    <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                      {creatorAwards.map((award) => (
                        <div key={award.id} className="p-4 rounded-xl border border-[#E8DFC8] bg-white space-y-1.5">
                          <div className="flex items-baseline justify-between gap-3">
                            <h4 className="text-sm font-bold text-[#192868] ao-theme-heading">{award.awardName}</h4>
                            {(award.awardedYear || award.awardGrantedYear) && (
                              <span className="text-xs font-mono font-semibold text-[#9E7422] tabular-nums shrink-0">
                                {award.awardedYear || award.awardGrantedYear}
                              </span>
                            )}
                          </div>
                          {award.awardDescription && (
                            <p className="text-xs text-slate-600 leading-relaxed">{award.awardDescription}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 py-8 text-center">No honors recorded yet.</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* PROFESSIONAL ARTIST: EVENTS & EVENT CALENDAR (Mirrors Art School Layout) */}
        {/* ----------------------------------------------------------------------- */}
        {isProfessionalArtist && (
          <section id="pp-calendar" className="scroll-mt-24">
            <div
              className="rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]"
              style={{ backgroundImage: GOLD_CARD_RIM }}
            >
              <div className="bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#EFE8D8]">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                      Studio Schedule &amp; Appearances
                    </div>
                    <h2
                      style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                      className="text-2xl sm:text-3xl font-bold text-[#192868] ao-theme-heading"
                    >
                      Events &amp; Event Calendar
                    </h2>
                  </div>

                  {isOwnProfile && onOpenMyEvents && (
                    <button
                      type="button"
                      onClick={onOpenMyEvents}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#192868] hover:text-white hover:border-[#192868] text-[#192868] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Manage My Events</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left Column: Artist Events & Appearances (~33% -> lg:col-span-4) */}
                  <div className="lg:col-span-4 bg-[#FCFBF7] rounded-2xl border border-[#DFC686]/80 p-5 space-y-4 shadow-2xs">
                    <div className="flex items-center justify-between pb-3 border-b border-[#EFE8D8]">
                      <h3 className="text-sm font-bold text-[#192868] ao-theme-heading">
                        Upcoming Events &amp; Shows
                      </h3>
                      <span className="text-xs font-semibold text-[#9E7422] tabular-nums">
                        {creatorEvents.length} {creatorEvents.length === 1 ? 'Event' : 'Events'}
                      </span>
                    </div>

                    {creatorEvents.length > 0 ? (
                      <div className="space-y-3">
                        {creatorEvents.slice(0, 4).map((ev) => {
                          const attending = isAttendingEvent(ev.id);
                          return (
                            <div
                              key={ev.id}
                              className="p-3 rounded-xl border border-[#EFE8D8] bg-white hover:border-[#DFC686] transition-colors space-y-2.5"
                            >
                              <div className="flex items-start gap-3">
                                {ev.coverImage ? (
                                  <img
                                    src={ev.coverImage}
                                    alt={ev.title}
                                    referrerPolicy="no-referrer"
                                    className="h-12 w-12 rounded-lg object-cover shrink-0 border border-[#EFE8D8]"
                                  />
                                ) : (
                                  <div className="h-12 w-12 rounded-lg bg-[#FAF6EA] border border-[#E5DAC0] text-[#9E7422] flex items-center justify-center shrink-0">
                                    <Calendar className="h-5 w-5" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <h4 className="text-xs font-bold text-[#192868] leading-snug line-clamp-2">
                                    {ev.title}
                                  </h4>
                                  <p className="text-[11px] text-slate-600 tabular-nums truncate">
                                    {ev.date}
                                    {ev.time ? ` · ${ev.time}` : ''}
                                  </p>
                                  {(ev.venue || ev.location) && (
                                    <p className="text-[11px] text-slate-500 truncate">
                                      {[ev.venue, ev.location].filter(Boolean).join(', ')}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => toggleAttendEvent(ev.id)}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                    attending
                                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                                      : 'bg-[#FAF6EA] border border-[#DFC686] text-[#192868] hover:bg-[#192868] hover:text-white'
                                  }`}
                                >
                                  <Check className="h-3 w-3" />
                                  <span>{attending ? 'Attending' : 'RSVP'}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    downloadEventIcs(ev);
                                    showToast(`Calendar invite downloaded for ${ev.title}`);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E7DEC8] hover:bg-[#FAF6EA] text-slate-600 hover:text-[#192868] px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                                >
                                  <CalendarPlus className="h-3 w-3 text-[#9E7422]" />
                                  <span>Add to Calendar</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 py-6 text-center">
                        No upcoming exhibitions or performances listed yet.
                      </p>
                    )}
                  </div>

                  {/* Right Column: Interactive Event Calendar (~67% -> lg:col-span-8) */}
                  <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DFC686]/80 p-4 sm:p-5 shadow-2xs">
                    <ArtSchoolEventCalendar
                      school={creator}
                      mode="public"
                      compact={true}
                      canManage={false}
                      entityType="artist"
                      fallbackEvents={creatorEvents}
                      onManageEvents={isOwnProfile ? onOpenMyEvents : undefined}
                      showToast={showToast}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION C: HONORS, EVENTS & STUDIO NOTES                                */}
        {/* (Studio Hub: My Awards, My Events & My Social / AO Wall Dispatches)     */}
        {/* ----------------------------------------------------------------------- */}
        {!isArtSchool && !isExplorer &&
          (creatorAwards.length > 0 || myPosts.length > 0 || (!isProfessionalArtist && creatorEvents.length > 0)) && (
          <section
            id="pp-highlights"
            className={`scroll-mt-24 ${
              isArtSchool
                ? 'w-full bg-white border-b border-[#E5DAC0] px-4 sm:px-6 lg:px-10 xl:px-12 py-10 sm:py-14'
                : isCelebrity
                ? 'w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200/80 px-4 sm:px-6 lg:px-12 py-12 sm:py-16'
                : ''
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
              {/* Left Column: Honors & Events */}
              <div
                className={`${
                  isArtSchool ? 'lg:col-span-12' : isCelebrity ? 'lg:col-span-12 bg-transparent p-0 shadow-none' : 'lg:col-span-5 rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.2)]'
                }`}
                style={isArtSchool || isCelebrity ? undefined : { backgroundImage: GOLD_CARD_RIM }}
              >
                <div className={isCelebrity ? 'bg-transparent p-0 space-y-6 h-full' : 'bg-white rounded-[16.5px] p-6 sm:p-8 space-y-6 h-full'}>
                <div className="space-y-1 pb-4 border-b border-[#EFE8D8]">
                  <div className="text-xs font-semibold text-[#9E7422]">Recognition</div>
                  <h2
                    style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                    className={`text-[#192868] ao-theme-heading ${
                      isArtSchool
                        ? 'fredericka-the-great-regular font-fredericka font-normal text-2xl sm:text-3xl'
                        : 'text-2xl font-bold'
                    }`}
                  >
                    Honors &amp; Milestones
                  </h2>
                </div>

                {creatorAwards.length > 0 ? (
                  <ol className="space-y-5">
                    {creatorAwards.slice(0, 6).map((award) => (
                      <li
                        key={award.id}
                        className="pb-5 last:pb-0 border-b last:border-b-0 border-[#F3ECDC] space-y-2"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-sm font-bold text-[#192868] ao-theme-heading leading-snug">
                            {award.awardName}
                          </h3>
                          {(award.awardedYear || award.awardGrantedYear) && (
                            <span className="text-xs font-mono font-semibold text-[#9E7422] tabular-nums shrink-0">
                              {award.awardedYear || award.awardGrantedYear}
                            </span>
                          )}
                        </div>
                        {award.awardGrantedYear && award.awardGrantedYear !== award.awardedYear && (
                          <div className="text-xs text-slate-500">
                            Conferred {award.awardGrantedYear}
                          </div>
                        )}
                        {award.awardDescription && (
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {award.awardDescription}
                          </p>
                        )}
                        {award.awardPhotos && award.awardPhotos.length > 0 && (
                          <div className="flex items-center gap-2 pt-1.5">
                            {award.awardPhotos.slice(0, 3).map((photoUrl, idx) => (
                              <button
                                key={`${award.id}-photo-${idx}`}
                                type="button"
                                onClick={() =>
                                  setLightboxMedia({
                                    url: photoUrl,
                                    title: award.awardName,
                                    subtitle: `${award.awardedYear || award.awardGrantedYear || ''}${
                                      award.awardDescription ? ` · ${award.awardDescription}` : ''
                                    }`,
                                    gallery: award.awardPhotos,
                                    index: idx,
                                  })
                                }
                                className="h-14 w-20 rounded-lg overflow-hidden border border-[#E7DEC8] bg-[#FAF6EA] hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                                title="Inspect award photograph"
                              >
                                <img
                                  src={photoUrl}
                                  alt={`${award.awardName} photo ${idx + 1}`}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-sm text-slate-500">
                    Active practitioner on ArtistOcean building a verified portfolio of works.
                  </p>
                )}

                {!isArtSchool && !isProfessionalArtist && creatorEvents.length > 0 && (
                  <div className="pt-5 border-t border-[#EFE8D8] space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                      Upcoming &amp; Regional Events
                    </h3>
                    <div className="divide-y divide-[#F3ECDC]">
                      {creatorEvents.map((ev) => {
                        const attending = isAttendingEvent(ev.id);
                        return (
                          <div key={ev.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5 text-xs">
                            <div className="flex items-start gap-3">
                              <div className="h-8 w-8 rounded-lg bg-[#FBF2DA] text-[#A2751B] flex items-center justify-center shrink-0 mt-0.5">
                                <Calendar className="h-4 w-4" />
                              </div>
                              <div className="min-w-0 space-y-0.5">
                                <div className="font-bold text-[#192868] ao-theme-heading text-[13px] leading-snug">
                                  {ev.title}
                                </div>
                                <div className="text-slate-600 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span>{ev.date}</span>
                                  {ev.time && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{ev.time}</span>
                                    </>
                                  )}
                                </div>
                                <div className="text-slate-500">
                                  {[ev.venue, ev.location].filter(Boolean).join(', ')}
                                  {ev.price || ev.ticketInfo ? ` · ${ev.price || ev.ticketInfo}` : ''}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pl-11">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isLoggedOut) {
                                    showToast('Please log in to RSVP for events.');
                                    setActiveModal('login');
                                    return;
                                  }
                                  toggleAttendEvent(ev.id);
                                  showToast(
                                    attending
                                      ? `Removed RSVP for ${ev.title}`
                                      : `RSVP confirmed for ${ev.title}`
                                  );
                                }}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  attending
                                    ? `bg-[#192868] text-white ao-theme-tab-active ${
                                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                                      }`
                                    : 'border border-[#DFD4BC] bg-[#FAF6EA] hover:bg-[#F3E9CE] text-[#192868] ao-theme-btn-outline'
                                }`}
                              >
                                {attending ? (
                                  <Check className={`h-3 w-3 ${themeBtnWhiteText ? 'text-[#F5CE67]' : ''}`} />
                                ) : null}
                                <span>{attending ? 'Attending' : 'RSVP'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  downloadEventIcs(ev);
                                  showToast(`Calendar invite downloaded for ${ev.title}`);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#E7DEC8] hover:bg-[#FAF6EA] text-slate-600 hover:text-[#192868] ao-theme-btn-outline px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                              >
                                <CalendarPlus className="h-3 w-3 text-[#9E7422]" />
                                <span>Add to Calendar</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                </div>
              </div>

              {/* Right Column: Recent Studio Notes / Dispatches (Non-Art-School; Art Schools merge Campus Notice Board with Studio Inquiry below) */}
              {!isArtSchool && (
                <div
                  className="lg:col-span-7 rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.2)]"
                  style={{ backgroundImage: GOLD_CARD_RIM }}
                >
                  <div className="bg-white rounded-[16.5px] p-6 sm:p-8 space-y-5 h-full">
                  <div className="flex items-end justify-between gap-4 pb-4 border-b border-[#EFE8D8]">
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-[#9E7422]">
                        Journal &amp; Dispatches
                      </div>
                      <h2
                        style={{ fontFamily: SERIF_FONT }}
                        className="text-2xl font-bold text-[#192868] ao-theme-heading"
                      >
                        Studio Notes
                      </h2>
                    </div>
                    {myPosts.length > 3 && (
                      <button
                        type="button"
                        onClick={() => setShowAllPosts((prev) => !prev)}
                        className="text-xs font-semibold text-[#192868] hover:text-[#9E7422] ao-theme-link transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {showAllPosts ? 'Show fewer' : `View all (${myPosts.length})`}
                      </button>
                    )}
                  </div>

                  {visiblePosts.length > 0 ? (
                    <div className="divide-y divide-[#F1EBD9]">
                      {visiblePosts.map((post) => {
                        const liked = Boolean(likedPosts[post.id]);
                        const likes = postLikeCounts[post.id] ?? post.likesCount ?? 0;
                        const commentsTotal = post.commentsCount || post.comments?.length || 0;
                        const postMediaFailed = Boolean(failedMediaIds[`post-${post.id}`]);

                        return (
                          <article key={post.id} className="py-5 first:pt-0 last:pb-0 space-y-3">
                            <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-[#9E7422] shrink-0">
                                  {post.category || 'Studio Note'}
                                </span>
                                {post.circleName && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="truncate">{post.circleName}</span>
                                  </>
                                )}
                              </div>
                              <span className="tabular-nums shrink-0">
                                {formatAnnouncementDate(post.createdAt)}
                              </span>
                            </div>

                            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                              {post.text}
                            </p>

                            {post.eventDetails && (
                              <div className="rounded-xl bg-[#FAF6EA] border border-[#EAE0C8] px-4 py-3 text-xs space-y-1">
                                <div className="font-bold text-[#192868] ao-theme-heading">{post.eventDetails.title}</div>
                                <div className="text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3 w-3 text-[#9E7422]" />
                                    {post.eventDetails.date}
                                    {post.eventDetails.time ? ` · ${post.eventDetails.time}` : ''}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {post.eventDetails.venue}, {post.eventDetails.city}
                                  </span>
                                </div>
                              </div>
                            )}

                            {post.mediaUrl && !postMediaFailed && (
                              <div
                                onClick={() =>
                                  setLightboxMedia({
                                    url: post.mediaUrl!,
                                    title: `${displayName} · Studio Note`,
                                    subtitle: post.text,
                                  })
                                }
                                className="rounded-xl overflow-hidden max-h-64 bg-[#FAF6EA] cursor-pointer"
                              >
                                <img
                                  src={post.mediaUrl}
                                  alt="Studio note attachment"
                                  referrerPolicy="no-referrer"
                                  onError={() =>
                                    setFailedMediaIds((prev) => ({
                                      ...prev,
                                      [`post-${post.id}`]: true,
                                    }))
                                  }
                                  className="w-full max-h-64 object-cover hover:scale-[1.01] transition-transform duration-300"
                                />
                              </div>
                            )}

                            <div className="pt-1 flex items-center gap-5 text-xs">
                              <button
                                type="button"
                                onClick={() => handleToggleLikePost(post.id, post.likesCount || 0)}
                                className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                                  liked ? 'text-rose-600' : 'text-slate-500 hover:text-[#192868]'
                                }`}
                              >
                                <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-rose-600' : ''}`} />
                                <span className="tabular-nums">{likes}</span>
                              </button>
                              {commentsTotal > 0 && (
                                <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium tabular-nums">
                                  <MessageSquare className="h-3.5 w-3.5" />
                                  <span>{commentsTotal}</span>
                                </span>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">
                      No studio notes published yet.
                    </p>
                  )}
                </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* PROFESSIONAL ARTIST: FOLLOWERS SHOWCASE (Total Count + 4 Cards -> Page) */}
        {/* ----------------------------------------------------------------------- */}
        {isProfessionalArtist && (
          <section id="pp-followers" className="scroll-mt-24">
            <div
              className="rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)]"
              style={{ backgroundImage: GOLD_CARD_RIM }}
            >
              <div className="bg-white rounded-[16.5px] p-6 sm:p-9 lg:p-10 space-y-7">
                {/* Section Header with Total Followers Count & Redirect CTA */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#EFE8D8]">
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#9E7422]">
                      Community &amp; Patronage
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h2
                        style={{ fontFamily: SERIF_FONT, textWrap: 'balance' }}
                        className="text-2xl sm:text-3xl font-bold text-[#192868] ao-theme-heading"
                      >
                        Followers
                      </h2>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC686] bg-[#FAF6EA] px-3 py-0.5 text-xs font-bold text-[#192868] tabular-nums">
                        <Users className="h-3.5 w-3.5 text-[#9E7422]" />
                        <span>{totalArtistFollowersCount.toLocaleString()} Total Followers</span>
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                      <span className="font-semibold text-[#192868] tabular-nums">
                        {totalArtistFollowersCount.toLocaleString()}
                      </span>{' '}
                      art lovers, patrons, fellow artists, and institutions follow{' '}
                      <span className="font-semibold text-[#192868]">{displayName}</span> on Artist Ocean.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsViewingFollowersPage(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#DFC686] bg-[#FAF6EA] hover:bg-[#192868] hover:border-[#192868] text-[#192868] hover:text-white px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto group"
                  >
                    <span>View All Followers</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#9E7422] group-hover:text-[#F5CE67] transition-colors" />
                  </button>
                </div>

                {/* 4 Follower Preview Cards */}
                {artistFollowersList.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {artistFollowersList.slice(0, 4).map((person) => {
                      const personDisplayName = person.artistName || person.name;
                      const personInitial = (personDisplayName || 'A').trim().charAt(0).toUpperCase();
                      const personLocation = [
                        person.cityVillage || person.locality,
                        person.state || person.region,
                      ]
                        .filter(Boolean)
                        .join(', ');
                      const personAvatarFailed = Boolean(failedMediaIds[`artist-follower-${person.id}`]);
                      const personIsVerified = person.verificationStatus === 'verified';
                      const personIsPrime = person.tier === 'prime';
                      const personRoleLabel = isArtSchoolProfile(person)
                        ? 'Art School'
                        : person.userType || 'Art Explorer';

                      return (
                        <article
                          key={person.id}
                          className="group flex flex-col justify-between rounded-2xl border border-[#ECE2C8] bg-[#FCFBF7] hover:bg-white hover:border-[#C78C20] hover:shadow-[0_14px_30px_-18px_rgba(9,20,52,0.24)] p-4 transition-all duration-200"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => {
                                  navigateToPublicProfile(person.id);
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="relative h-12 w-12 rounded-xl overflow-hidden border border-[#DFC686] bg-[#FAF6EA] shrink-0 flex items-center justify-center cursor-pointer"
                                aria-label={`View ${personDisplayName}'s public profile`}
                              >
                                {person.avatar && !personAvatarFailed ? (
                                  <img
                                    src={resolveSafeImageUrl(person.avatar)}
                                    alt={personDisplayName}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setFailedMediaIds((prev) => ({
                                        ...prev,
                                        [`artist-follower-${person.id}`]: true,
                                      }))
                                    }
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                ) : (
                                  <span
                                    style={{ fontFamily: SERIF_FONT }}
                                    className="text-base font-bold text-[#192868]"
                                  >
                                    {personInitial}
                                  </span>
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigateToPublicProfile(person.id);
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="text-sm font-bold text-[#192868] hover:text-[#9E7422] truncate text-left transition-colors cursor-pointer"
                                  >
                                    {personDisplayName}
                                  </button>
                                  {personIsVerified && (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                  )}
                                  {personIsPrime && (
                                    <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                                  )}
                                </div>
                                <div className="text-[11px] font-semibold text-[#9E7422] truncate">
                                  {personRoleLabel}
                                </div>
                              </div>
                            </div>

                            <div className="space-y-1 text-xs text-slate-600">
                              {person.primaryCategory && (
                                <div className="truncate font-medium text-slate-700">
                                  {person.primaryCategory}
                                </div>
                              )}
                              {personLocation && (
                                <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                                  <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                  <span className="truncate">{personLocation}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="pt-3 mt-3 border-t border-[#EFE8D8] flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                navigateToPublicProfile(person.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#192868] hover:text-[#9E7422] transition-colors cursor-pointer"
                            >
                              <span>View Profile</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 text-center py-6">
                    Be the first to follow {displayName} on Artist Ocean.
                  </p>
                )}

                {/* Bottom Redirect Banner to Full Followers Page */}
                <div className="pt-2 flex justify-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsViewingFollowersPage(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#192868] hover:bg-[#101C4D] text-white onboarding-white-text px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
                  >
                    <Users className="h-4 w-4 text-[#F5CE67]" />
                    <span>See All {totalArtistFollowersCount.toLocaleString()} Followers</span>
                    <ArrowUpRight className="h-4 w-4 text-[#F5CE67]" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ----------------------------------------------------------------------- */}
        {/* SECTION D: STUDIO CONTACT & DIRECT INQUIRY                              */}
        {/* (Art School merges Campus Notice Board / School Announcements here)     */}
        {/* ----------------------------------------------------------------------- */}
        <section
          id="pp-connect"
          className={`scroll-mt-24 ${
            isArtSchool
              ? 'order-7 w-full bg-white'
              : isCelebrity
              ? 'w-full bg-[#FAF9F6] text-slate-900 border-b border-stone-200/80 px-4 sm:px-6 lg:px-12 py-12 sm:py-16'
              : ''
          }`}
        >
          <div className={isArtSchool ? 'max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-16' : ''}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-stretch">
            {/* Left Card: Direct Channels */}
            <div
              className={
                isArtSchool
                  ? 'lg:col-span-5 rounded-2xl border border-[#E8DFC8] bg-[#FAF8F3] p-6 sm:p-8 flex'
                  : 'lg:col-span-5 rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)] flex'
              }
              style={isArtSchool ? undefined : { backgroundImage: GOLD_CARD_RIM }}
            >
              <div className={isArtSchool ? 'flex w-full' : 'bg-white rounded-[16.5px] p-6 sm:p-8 flex w-full'}>
                {directChannelsContent}
              </div>
            </div>

            {/* Right Card: Clean Inquiry Form */}
            <div
              className={
                isArtSchool
                  ? 'lg:col-span-7 rounded-2xl border border-[#E8DFC8] bg-white p-6 sm:p-9 flex'
                  : 'lg:col-span-7 rounded-[18px] p-[1.5px] shadow-[0_14px_38px_-22px_rgba(9,20,52,0.22)] flex'
              }
              style={isArtSchool ? undefined : { backgroundImage: GOLD_CARD_RIM }}
            >
              <div className={isArtSchool ? 'flex flex-col justify-between w-full' : 'bg-white rounded-[16.5px] p-6 sm:p-9 flex flex-col justify-between w-full'}>
              <div className="space-y-6">
                <div className="space-y-1.5">
                  {isArtSchool && (
                    <div className="text-xs font-semibold text-[#9E7422] tracking-wide">
                      07 · Admissions &amp; Enrollment
                    </div>
                  )}
                  <h2
                    style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                    className={`text-2xl sm:text-3xl text-[#192868] ao-theme-heading ${
                      isArtSchool
                        ? 'fredericka-the-great-regular font-fredericka font-normal'
                        : 'font-bold'
                    }`}
                  >
                    {isArtSchool ? 'Admissions & Campus Inquiry' : 'Send a Studio Inquiry'}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {isArtSchool
                      ? `Inquire about course admissions, studio tours, workshops, scholarships, or collaborations with ${displayName}.`
                      : `Share your project brief, commission idea, or event booking request directly with ${displayName}.`}
                  </p>
                </div>

                {isLoggedOut ? (
                  <div className="rounded-xl bg-[#FAF6EA] border border-[#E7DEC8] p-7 text-center space-y-4">
                    <div className="h-11 w-11 mx-auto rounded-full bg-[#192868] text-[#F5CE67] ao-theme-badge-surface flex items-center justify-center">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 max-w-md mx-auto">
                      <h3
                        style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                        className={`text-lg font-bold text-[#192868] ao-theme-heading ${
                          isArtSchool ? 'font-display' : ''
                        }`}
                      >
                        Sign in to message this studio
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Sign in with your ArtistOcean account to send verified inquiries directly to {displayName}.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveModal('login')}
                        style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#FFF4B8]/65 text-[#091434] px-5 py-2.5 text-xs font-bold shadow-[0_8px_20px_-6px_rgba(184,122,20,0.45)] hover:brightness-105 transition-all cursor-pointer"
                      >
                        <LogIn className="h-4 w-4" />
                        <span>Sign In</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModal('onboarding')}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF6EA] text-[#192868] ao-theme-btn-outline px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>Create Free Account</span>
                      </button>
                    </div>
                  </div>
                ) : contactSubmitted ? (
                  <div className="rounded-xl bg-[#FAF6EA] border border-[#E7DEC8] p-7 text-center space-y-4">
                    <div className="h-11 w-11 mx-auto rounded-full bg-emerald-700 text-white flex items-center justify-center">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 max-w-md mx-auto">
                      <h3
                        style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                        className={`text-lg font-bold text-[#192868] ao-theme-heading ${
                          isArtSchool ? 'font-display' : ''
                        }`}
                      >
                        Inquiry Sent to {displayName}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        Your message regarding <strong>{contactForm.inquiryType}</strong> has been delivered. Expect a reply at <strong>{contactForm.email}</strong>.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetContact}
                      className={`inline-flex items-center gap-2 rounded-xl border border-[#DFC686]/80 bg-[#192868] hover:bg-[#131F54] text-white ao-theme-btn ${
                        themeBtnWhiteText ? 'onboarding-white-text' : ''
                      } px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer`}
                    >
                      <span>Send Another Message</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitContact} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#192868] ao-theme-heading block">
                          Your name <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          placeholder="Full name or organization"
                          className="w-full rounded-xl border border-[#DDD4BF] bg-[#FFFEFB] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#192868] focus:outline-none focus:ring-2 focus:ring-[#192868]/10 ao-theme-input transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#192868] ao-theme-heading block">
                          Email address <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          placeholder="you@domain.com"
                          className="w-full rounded-xl border border-[#DDD4BF] bg-[#FFFEFB] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#192868] focus:outline-none focus:ring-2 focus:ring-[#192868]/10 ao-theme-input transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#192868] ao-theme-heading block">
                          Phone / WhatsApp
                        </label>
                        <input
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                          placeholder="+91 98765 43210"
                          className="w-full rounded-xl border border-[#DDD4BF] bg-[#FFFEFB] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#192868] focus:outline-none focus:ring-2 focus:ring-[#192868]/10 ao-theme-input transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-[#192868] ao-theme-heading block">
                          Subject
                        </label>
                        <select
                          value={contactForm.inquiryType}
                          onChange={(e) =>
                            setContactForm({ ...contactForm, inquiryType: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#DDD4BF] bg-[#FFFEFB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#192868] focus:outline-none focus:ring-2 focus:ring-[#192868]/10 ao-theme-input transition-colors cursor-pointer"
                        >
                          {isArtSchool ? (
                            <>
                              <option value="Course Admissions & Enrollment">Course Admissions &amp; Enrollment</option>
                              <option value="Campus Tour & Open Studio">Campus Tour &amp; Open Studio</option>
                              <option value="Workshops & Residencies">Workshops &amp; Residencies</option>
                              <option value="Scholarships & Fellowships">Scholarships &amp; Fellowships</option>
                              <option value="Institutional Collaboration">Institutional Collaboration</option>
                            </>
                          ) : (
                            <>
                              <option value="Commissions & Collaborations">Commissions &amp; Collaborations</option>
                              <option value="Live Performance & Booking">Live Performance &amp; Booking</option>
                              <option value="Artwork Acquisition">Artwork Acquisition</option>
                              <option value="Workshops & Mentorship">Workshops &amp; Mentorship</option>
                              <option value="Press & Curatorial Inquiry">Press &amp; Curatorial Inquiry</option>
                            </>
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-[#192868] ao-theme-heading block">
                        Message <span className="text-rose-600">*</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        placeholder={
                          isArtSchool
                            ? `Share the course, age group, preferred batch, or campus visit dates for ${displayName}...`
                            : `Write your message, dates, or commission details for ${displayName}...`
                        }
                        className="w-full rounded-xl border border-[#DDD4BF] bg-[#FFFEFB] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#192868] focus:outline-none focus:ring-2 focus:ring-[#192868]/10 ao-theme-input transition-colors resize-none leading-relaxed"
                      />
                    </div>

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <span className="text-xs text-slate-500">
                        {isArtSchool
                          ? `Delivered directly to ${displayName}'s admissions desk.`
                          : `Delivered directly to ${displayName}'s verified studio inbox.`}
                      </span>
                      <button
                        type="submit"
                        disabled={isSubmittingContact}
                        style={{ backgroundImage: GOLD_CTA_GRADIENT }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#FFF4B8]/65 text-[#091434] px-6 py-2.5 text-sm font-bold shadow-[0_10px_24px_-8px_rgba(184,122,20,0.48)] hover:brightness-105 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                      >
                        <Send className="h-4 w-4" />
                        <span>{isSubmittingContact ? 'Sending…' : isArtSchool ? 'Submit Inquiry' : 'Send Inquiry'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
              </div>
            </div>
          </div>
          </div>
        </section>
      </main>
      </>
      )}

      {/* ========================================================================= */}
      {/* 4. ROYAL-NAVY & METALLIC-GOLD EDITORIAL COLOPHON BAR                      */}
      {/* ========================================================================= */}
      <div className="w-full">
        <div
          className="h-[2.5px] w-full"
          style={{ backgroundImage: GOLD_DIVIDER_BAR }}
          aria-hidden="true"
        />
        <div className="w-full bg-gradient-to-r from-[#040E2E] via-[#0B2266] to-[#040E2E] ao-theme-colophon onboarding-white-text py-6">
          <div
            className={`${
              isArtSchool
                ? 'max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12'
                : 'max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8'
            } flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#D7E2FF]`}
          >
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-bold text-[#FCE28E]">{displayName}</span>
              <span className="text-[#E8B844]/60" aria-hidden="true">·</span>
              <span>Official ArtistOcean Portfolio</span>
              <span className="text-[#E8B844]/60" aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleCopyPublicLink}
                title={`Copy ${publicProfileCanonicalUrl}`}
                className="inline-flex items-center gap-1.5 font-mono text-[#FCE28E] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <span>{publicProfileDisplayUrl}</span>
                {copiedLink ? (
                  <Check className="h-3 w-3 text-emerald-300" />
                ) : (
                  <Copy className="h-3 w-3 opacity-80" />
                )}
              </button>
              <span className="text-[#E8B844]/60" aria-hidden="true">·</span>
              <span className="font-mono text-[#B7C7F5]">{artistOceanId}</span>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 font-semibold text-[#FCE28E] hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print / PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. FULLSCREEN LIGHTBOX MODAL WITH MULTI-PHOTO GALLERY (Portal at z-[120]) */}
      {/* ========================================================================= */}
      {lightboxMedia &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-[#0B122B]/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-in fade-in duration-150"
            onClick={() => setLightboxMedia(null)}
          >
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              className="fixed top-5 right-5 z-[125] p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors cursor-pointer"
              aria-label="Close image viewer"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className="max-w-5xl w-full space-y-4 text-center relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#121D52] shadow-2xl max-h-[76vh] flex items-center justify-center">
                <img
                  src={lightboxMedia.url}
                  alt={lightboxMedia.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[76vh] w-auto object-contain"
                />

                {lightboxMedia.gallery && lightboxMedia.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const gallery = lightboxMedia.gallery!;
                        const prevIdx = ((lightboxMedia.index ?? 0) - 1 + gallery.length) % gallery.length;
                        setLightboxMedia({ ...lightboxMedia, url: gallery[prevIdx], index: prevIdx });
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#0B122B]/75 hover:bg-[#0B122B] text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const gallery = lightboxMedia.gallery!;
                        const nextIdx = ((lightboxMedia.index ?? 0) + 1) % gallery.length;
                        setLightboxMedia({ ...lightboxMedia, url: gallery[nextIdx], index: nextIdx });
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-[#0B122B]/75 hover:bg-[#0B122B] text-white border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-[#0B122B]/80 text-white px-3 py-1 text-xs font-semibold tabular-nums border border-white/15">
                      {(lightboxMedia.index ?? 0) + 1} / {lightboxMedia.gallery.length}
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-1 text-white">
                <h3 style={{ fontFamily: SERIF_FONT }} className="text-xl font-bold">
                  {lightboxMedia.title}
                </h3>
                {lightboxMedia.subtitle && (
                  <p className="text-xs sm:text-sm text-[#D7E0FA] max-w-2xl mx-auto line-clamp-2">
                    {lightboxMedia.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 5B. CENTERED SCHOOL ANNOUNCEMENT LIGHTBOX MODAL (Close & Share Actions)   */}
      {/* ========================================================================= */}
      {activeAnnouncement &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] bg-[#0B122B]/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-150"
            onClick={() => setActiveAnnouncement(null)}
            role="dialog"
            aria-modal="true"
            aria-label="School Announcement"
          >
            <div
              className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-[#DFC686] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Metallic Gold Top Bar */}
              <div
                className="h-[3px] w-full shrink-0"
                style={{ backgroundImage: GOLD_DIVIDER_BAR }}
                aria-hidden="true"
              />

              {/* Lightbox Header */}
              <div className="px-5 sm:px-7 py-4 border-b border-[#EFE8D8] flex items-start justify-between gap-4 shrink-0 bg-[#FCFBF7]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#FAF3E0] border border-[#E5C46E]/80 text-[#9E7422] flex items-center justify-center shrink-0">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#9E7422]">
                      <span>School Announcement</span>
                      {activeAnnouncement.category && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{activeAnnouncement.category}</span>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                      <span className="font-bold text-[#192868] truncate">{displayName}</span>
                      {formatAnnouncementDate(activeAnnouncement.createdAt) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatAnnouncementDate(activeAnnouncement.createdAt)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Top-Right Share & Close Controls */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleShareAnnouncement(activeAnnouncement)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-white hover:bg-[#FAF3E0] text-[#192868] px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
                    aria-label="Share school announcement"
                  >
                    {announcementShared ? (
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5 text-[#9E7422]" />
                    )}
                    <span>{announcementShared ? 'Shared' : 'Share'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAnnouncement(null)}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-[#E7DEC8] bg-white hover:bg-[#192868] hover:text-white text-slate-600 transition-colors cursor-pointer"
                    aria-label="Close school announcement"
                    title="Close"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Lightbox Content */}
              <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
                {activeAnnouncement.eventDetails && (
                  <div className="space-y-1.5 pb-4 border-b border-[#EFE8D8]">
                    <h3
                      style={isArtSchool ? undefined : { fontFamily: SERIF_FONT }}
                      className={`text-xl sm:text-2xl text-[#192868] leading-snug ${
                        isArtSchool
                          ? 'fredericka-the-great-regular font-fredericka font-normal'
                          : 'font-bold'
                      }`}
                    >
                      {activeAnnouncement.eventDetails.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#192868]">
                        <Clock className="h-3.5 w-3.5 text-[#9E7422]" />
                        {activeAnnouncement.eventDetails.date}
                        {activeAnnouncement.eventDetails.time
                          ? ` · ${activeAnnouncement.eventDetails.time}`
                          : ''}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#9E7422]" />
                        {activeAnnouncement.eventDetails.venue}, {activeAnnouncement.eventDetails.city}
                      </span>
                    </div>
                  </div>
                )}

                {activeAnnouncement.mediaUrl && !failedMediaIds[`post-${activeAnnouncement.id}`] && (
                  <div className="rounded-xl overflow-hidden border border-[#EAE0C8] bg-[#FAF6EA]">
                    <img
                      src={activeAnnouncement.mediaUrl}
                      alt={activeAnnouncement.eventDetails?.title || 'School announcement visual'}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-80 object-cover"
                    />
                  </div>
                )}

                <p className="text-[15px] sm:text-base text-slate-800 leading-[1.85] whitespace-pre-line">
                  {activeAnnouncement.text}
                </p>

                {activeAnnouncement.circleName && (
                  <div className="text-xs text-slate-500 pt-2 border-t border-[#F3ECDC]">
                    Published in <span className="font-semibold text-[#192868]">{activeAnnouncement.circleName}</span>
                  </div>
                )}
              </div>

              {/* Lightbox Footer with Engagement, Share & Close */}
              <div className="px-5 sm:px-7 py-3.5 border-t border-[#EFE8D8] bg-[#FAF6EA]/75 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleLikePost(activeAnnouncement.id, activeAnnouncement.likesCount || 0)
                    }
                    className={`inline-flex items-center gap-1.5 font-semibold transition-colors cursor-pointer ${
                      likedPosts[activeAnnouncement.id]
                        ? 'text-rose-600'
                        : 'text-slate-600 hover:text-[#192868]'
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        likedPosts[activeAnnouncement.id] ? 'fill-rose-600' : ''
                      }`}
                    />
                    <span className="tabular-nums">
                      {postLikeCounts[activeAnnouncement.id] ?? activeAnnouncement.likesCount ?? 0}
                    </span>
                  </button>
                  {(activeAnnouncement.commentsCount || activeAnnouncement.comments?.length || 0) > 0 && (
                    <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium tabular-nums">
                      <MessageSquare className="h-4 w-4" />
                      <span>
                        {activeAnnouncement.commentsCount || activeAnnouncement.comments?.length || 0}
                      </span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareAnnouncement(activeAnnouncement)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-[#DFC686] bg-[#192868] hover:bg-[#131F54] text-white ao-theme-btn ${
                      themeBtnWhiteText ? 'onboarding-white-text' : ''
                    } px-4 py-2 text-xs font-bold transition-colors cursor-pointer`}
                  >
                    {announcementShared ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Share2 className="h-3.5 w-3.5" />
                    )}
                    <span>{announcementShared ? 'Copied Link' : 'Share Announcement'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveAnnouncement(null)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFD4BC] bg-white hover:bg-[#FAF3E0] text-[#192868] px-4 py-2 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Close</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* ========================================================================= */}
      {/* 6. PRIME ACCESS GATE MODAL (Portal at z-[120])                            */}
      {/* ========================================================================= */}
      {primeGateModalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B122B]/75 backdrop-blur-sm p-4 animate-in fade-in duration-150"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPrimeGateModalOpen(false);
            }}
          >
            <div className="relative w-full max-w-md rounded-2xl bg-white border border-[#E7DEC8] shadow-2xl overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#1D2D78] to-[#121D52] px-6 py-5 text-white onboarding-white-text relative"
                style={
                  hasCustomSchoolTheme && artSchoolTheme
                    ? {
                        backgroundImage: `linear-gradient(90deg, ${artSchoolTheme.deep} 0%, ${artSchoolTheme.primary} 100%)`,
                      }
                    : undefined
                }
              >
                <button
                  type="button"
                  onClick={() => setPrimeGateModalOpen(false)}
                  className="absolute top-4 right-4 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
                    <Crown className="h-5 w-5 text-[#F5CE67]" />
                  </div>
                  <div className="text-left">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F5CE67]">
                      Prime Membership
                    </div>
                    <h3 style={{ fontFamily: SERIF_FONT }} className="text-lg font-bold mt-0.5">
                      {primeGateTrigger === 'whatsapp'
                        ? 'Unlock Direct WhatsApp'
                        : 'Unlock Studio Contact Details'}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-5 text-left">
                <div className="p-4 rounded-xl bg-[#FAF6EA] border border-[#E7DEC8] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#192868]">Protected Contact</span>
                    <span className="text-xs font-mono font-bold text-slate-700 tabular-nums">
                      {maskedPhoneDisplay}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Direct phone numbers, WhatsApp hotlines, and social links for verified artists are reserved for{' '}
                    <strong className="text-[#192868]">ArtistOcean Prime</strong> members.
                  </p>
                </div>

                <ul className="space-y-2 text-xs text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#9E7422] shrink-0" />
                    <span>Unmasked phone &amp; studio email across all verified creators</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#9E7422] shrink-0" />
                    <span>Direct WhatsApp &amp; real-time in-app chat messaging</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#9E7422] shrink-0" />
                    <span>Official Prime Seal &amp; expanded portfolio showcase</span>
                  </li>
                </ul>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      upgradeToPrime(activeProfile?.id || creator.id);
                      setPrimeGateModalOpen(false);
                      showToast('Upgraded to Prime — Direct contact details unlocked.');
                    }}
                    className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#F5CE67] to-[#E2B142] hover:from-[#F8D87D] hover:to-[#E8BC52] text-[#141E46] text-xs font-bold shadow-xs transition-all cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Upgrade to Prime</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPrimeGateModalOpen(false);
                      setActiveModal('prime');
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-[#DFD4BC] hover:bg-[#FAF6EA] text-[#192868] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    View Plans
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
      </div>
      {isArtSchool &&
        isAboutSchoolModalOpen &&
        !aboutSchoolPreview.isEmpty &&
        typeof document !== 'undefined' &&
        createPortal(
          <AboutSchoolReadMoreModal
            isOpen={isAboutSchoolModalOpen}
            onClose={() => setIsAboutSchoolModalOpen(false)}
            schoolName={displayName}
            schoolSubtitle={currentDisciplines.join(' · ')}
            locationLabel={locationString}
            content={aboutSchoolRawContent}
            profileUrl={publicProfileCanonicalUrl}
            showToast={showToast}
          />,
          document.body
        )}
      {isArtSchool &&
        schoolGalleryLightboxIndex !== null &&
        filteredPublicGallery[schoolGalleryLightboxIndex] &&
        typeof document !== 'undefined' &&
        createPortal(
          <SchoolGalleryLightbox
            images={filteredPublicGallery}
            activeIndex={schoolGalleryLightboxIndex}
            schoolName={displayName}
            shareBaseUrl={publicProfileCanonicalUrl}
            onClose={() => setSchoolGalleryLightboxIndex(null)}
            onChangeIndex={(nextIdx) => setSchoolGalleryLightboxIndex(nextIdx)}
            onToast={showToast}
          />,
          document.body
        )}
    </div>
  );
};
