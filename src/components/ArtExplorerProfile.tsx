import React, { Suspense, useState, useRef, useEffect } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useApp, PRIME_ANNUAL_PRICE, PRIME_DISPLAY_PRICE, PRIME_DISCOUNT_PERCENT } from '../context/AppContext';
import { launchRazorpayCheckout } from '../services/razorpayCheckout';
import { CreatorProfile, Creation, Post, ArtEvent, Circle, CreativeCategory, UserType, ProfileType, PrimeCouponValidationResult } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import {
  MembershipSeal,
  VerifiedUserBadge,
  VERIFICATION_IN_PROGRESS_SEAL_SVG,
  VERIFIED_USER_SEAL_SVG,
  getVerificationSealSrc,
  getIndividualTierSealSrc,
  getSealRoleLabel,
  isIndividualProfileForSeal,
} from './seals/MembershipSeal';
import { getUserPersona } from '../utils/userPersona';
import { MySocialTab, SocialIconsStrip } from './MySocialTab';
import { getArtistOceanId } from '../utils/artistOceanId';
import { getPublicProfileDisplayUrl } from '../utils/publicProfileUrl';
import {
  formatNextPrimeExpiryForYears,
  getPrimeSubscriptionStatus,
  MAX_PRIME_RENEWAL_YEARS,
} from '../utils/primeSubscription';
import { getDefaultAwardsForCreator } from '../utils/awardsUtils';
import { extractAboutSchoolPreview } from '../utils/aboutSchoolRichText';
import { ProfileMainCardTitle } from './ProfileMainCardTitle';
import { resolveRegisteredAccountType } from '../utils/profileMainCardTitle';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { getSchoolCourses } from '../utils/schoolCourses';
import { getSchoolGalleryImages } from '../utils/schoolGallery';
import { ART_DISCIPLINES } from '../data/artDisciplines';
import { compressImageFile } from '../utils/imageUtils';
import { ArtistAutobiographyPage } from './ArtistAutobiographyPage';
import { AutoBiographyWorkspace } from './AutoBiographyWorkspace';
import { isIndividualMusicArtist } from '../utils/bandEligibility';
import { aoAuthApi } from '../services/aoAuthApi';

const ProfilePhotoCropModal = lazyWithRetry(() =>
  import('./ProfilePhotoCropModal').then((m) => ({ default: m.ProfilePhotoCropModal }))
);
const DigitalVisitingCardTool = lazyWithRetry(() =>
  import('./DigitalVisitingCardTool').then((m) => ({ default: m.DigitalVisitingCardTool }))
);
const MusicAlbumShowcase = lazyWithRetry(() =>
  import('./MusicAlbumShowcase').then((m) => ({ default: m.MusicAlbumShowcase }))
);
const VisualArtShowcase = lazyWithRetry(() =>
  import('./VisualArtShowcase').then((m) => ({ default: m.VisualArtShowcase }))
);
const PhotographyShowcase = lazyWithRetry(() =>
  import('./PhotographyShowcase').then((m) => ({ default: m.PhotographyShowcase }))
);
const WritingShowcase = lazyWithRetry(() =>
  import('./WritingShowcase').then((m) => ({ default: m.WritingShowcase }))
);
const DanceShowcase = lazyWithRetry(() =>
  import('./DanceShowcase').then((m) => ({ default: m.DanceShowcase }))
);
const FilmShowcase = lazyWithRetry(() =>
  import('./FilmShowcase').then((m) => ({ default: m.FilmShowcase }))
);
const MakeupArtistShowcase = lazyWithRetry(() =>
  import('./MakeupArtistShowcase').then((m) => ({ default: m.MakeupArtistShowcase }))
);
const CheffShowcase = lazyWithRetry(() =>
  import('./CheffShowcase').then((m) => ({ default: m.CheffShowcase }))
);
const DigitalITShowcase = lazyWithRetry(() =>
  import('./DigitalITShowcase').then((m) => ({ default: m.DigitalITShowcase }))
);
const ContentCreatorShowcase = lazyWithRetry(() =>
  import('./ContentCreatorShowcase').then((m) => ({ default: m.ContentCreatorShowcase }))
);
const TheatreShowcase = lazyWithRetry(() =>
  import('./TheatreShowcase').then((m) => ({ default: m.TheatreShowcase }))
);
const CraftShowcase = lazyWithRetry(() =>
  import('./CraftShowcase').then((m) => ({ default: m.CraftShowcase }))
);
const DesignShowcase = lazyWithRetry(() =>
  import('./DesignShowcase').then((m) => ({ default: m.DesignShowcase }))
);
const OtherShowcase = lazyWithRetry(() =>
  import('./OtherShowcase').then((m) => ({ default: m.OtherShowcase }))
);
const UnifiedShowcase = lazyWithRetry(() =>
  import('./UnifiedShowcase').then((m) => ({ default: m.UnifiedShowcase }))
);
const MyAwardsTab = lazyWithRetry(() =>
  import('./MyAwardsTab').then((m) => ({ default: m.MyAwardsTab }))
);
const PublicProfileView = lazyWithRetry(() =>
  import('./PublicProfileView').then((m) => ({ default: m.PublicProfileView }))
);
const ArtistMartManager = lazyWithRetry(() =>
  import('./ArtistMartManager').then((m) => ({ default: m.ArtistMartManager }))
);
const HeroBannerManagerTab = lazyWithRetry(() =>
  import('./HeroBannerManagerTab').then((m) => ({ default: m.HeroBannerManagerTab }))
);
const SchoolCircleManagerTab = lazyWithRetry(() =>
  import('./SchoolCircleManagerTab').then((m) => ({ default: m.SchoolCircleManagerTab }))
);
const SchoolCoursesManagerTab = lazyWithRetry(() =>
  import('./SchoolCoursesManagerTab').then((m) => ({ default: m.SchoolCoursesManagerTab }))
);
const SchoolGalleryManagerTab = lazyWithRetry(() =>
  import('./SchoolGalleryManagerTab').then((m) => ({ default: m.SchoolGalleryManagerTab }))
);
const ArtSchoolEventCalendar = lazyWithRetry(() =>
  import('./ArtSchoolEventCalendar').then((m) => ({ default: m.ArtSchoolEventCalendar }))
);
const AboutSchoolManagerTab = lazyWithRetry(() =>
  import('./AboutSchoolManagerTab').then((m) => ({ default: m.AboutSchoolManagerTab }))
);
const SchoolWallTab = lazyWithRetry(() =>
  import('./SchoolWallTab').then((m) => ({ default: m.SchoolWallTab }))
);
const MyCirclesExperience = lazyWithRetry(() =>
  import('./MyCirclesExperience').then((m) => ({ default: m.MyCirclesExperience }))
);

// Curated 1:1 artist & explorer avatar presets for quick portrait changes
const SAMPLE_AVATAR_PRESETS = [
  {
    label: 'Contemporary Fine Artist',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'Folk Crafts Practitioner',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'Classical Dancer & Musician',
    url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'Art Historian & Collector',
    url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'Ceramics & Sculptor',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
  },
  {
    label: 'Digital & Spatial Creator',
    url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=500&q=80',
  },
];

// Cache-busting helper to ensure browsers immediately fetch transparent seal SVG assets
const getSealUrl = (src: string): string => {
  if (!src) return '';
  if (src.endsWith('.svg')) {
    return `${src}${src.includes('?') ? '&' : '?'}v=transparent_seal_20261123`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}v=immut_seal_20261009`;
};
import {
  Compass,
  Heart,
  MessageSquare,
  MessageCircle,
  Share2,
  Calendar,
  MapPin,
  Sparkles,
  Users,
  UserPlus,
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
  ArrowUpRight,
  Activity,
  Award,
  Music,
  Palette,
  Search,
  Check,
  X,
  Volume2,
  Send,
  Filter,
  Globe,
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
  List,
  Phone,
  Lock,
  Crown,
  Copy,
  Edit3,
  Save,
  RotateCcw,
  Clock,
  CheckCircle2,
  QrCode,
  Download,
  Printer,
  Radio,
  Video,
  CalendarDays,
  CalendarPlus,
  Tag,
  CreditCard,
  Smartphone,
  Building,
  RefreshCw,
  GraduationCap,
  School,
  Briefcase,
  BookOpen,
  Star,
  FileText,
  Camera,
  Upload,
  UserCheck,
  Image as ImageIcon,
  Images,
  PenTool,
  Film,
  Utensils,
  Cpu,
  Drama,
  Hammer,
  AlertTriangle,
  ShieldAlert,
  AlertCircle,
  Store,
  KeyRound,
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
    isAdmin,
    creators,
    creations,
    posts,
    socialLinks,
    events,
    attendingEventIds,
    toggleAttendEvent,
    isAttendingEvent,
    savedCreationIds,
    toggleSaveCreation,
    userCollections,
    createCollection,
    followedCreatorIds,
    isFollowing,
    toggleFollow,
    likedPostIds,
    likedCreationIds,
    toggleLikePost,
    toggleLikeCreation,
    addComment,
    getRegionalCirclesForCreator,
    getSchoolCircleForSchool,
    getSchoolCirclesForStudent,
    navigateToCircle,
    navigateToProfile,
    setSelectedCreation,
    setSelectedCircleId,
    setActiveModal,
    showToast,
    setCurrentView,
    upgradeToPrime,
    downgradeToBasic,
    updateCreatorProfile,
    switchArtStudentToProfessionalArtist,
    switchCreatorDiscipline,
    deleteBand,
    deleteUserProfile,
    verifications,
    activeProfileTab,
    setActiveProfileTab,
    martItems,
    primeCoupons,
    validatePrimeCoupon,
    isViewerPrimeForChat,
    directChatUnreadTotal,
    openDirectChatInbox,
    openDirectChatWithUser,
    openAOMartStorefront,
  } = useApp();

  const isLoggedOut = !currentUser;

  // Direct Phone & WhatsApp Prime Gate state
  const [explorerPrimeModalOpen, setExplorerPrimeModalOpen] = useState(false);
  const [switchProModalOpen, setSwitchProModalOpen] = useState(false);
  const [deleteBandModalOpen, setDeleteBandModalOpen] = useState(false);
  const [deleteProfileConfirmOpen, setDeleteProfileConfirmOpen] = useState(false);
  const [deleteProfileReason, setDeleteProfileReason] = useState('');
  const [explorerPrimeTrigger, setExplorerPrimeTrigger] = useState<'whatsapp' | 'phone'>('whatsapp');
  const [explorerCopiedPhone, setExplorerCopiedPhone] = useState(false);

  // Switch Art Discipline Modal state (Art Student & Professional Artist)
  const [disciplineSwitchModalOpen, setDisciplineSwitchModalOpen] = useState(false);
  const [selectedNewDiscipline, setSelectedNewDiscipline] = useState<CreativeCategory>(
    creator.primaryCategory || 'Music'
  );

  // High-Resolution Seal & Verified Badge Inspector Modal (Exclusively JPEG)
  const [sealInspectorModal, setSealInspectorModal] = useState<'basic' | 'prime' | 'verified-user' | null>(null);

  // Dynamically resolve live creator state from context so upgrades instantly reflect in seal change
  const liveCreator = creators.find((c) => c.id === creator.id) || creator;
  const artistOceanId = getArtistOceanId(liveCreator);
  const explorerMobile = liveCreator.mobileNumber?.replace(/\D/g, '').slice(-10) || '';
  const primeStatus = getPrimeSubscriptionStatus(liveCreator);
  const isPrime = primeStatus.isEffectivePrime;
  const isExpiredPrime = primeStatus.isExpiredPrime;
  const isRenewingPrime = isPrime || isExpiredPrime;
  const isOwnProfile = activeProfile?.id === creator.id || currentUser?.profileId === creator.id || currentUser?.id === creator.userId;
  const isExplorer = (liveCreator.userType || creator.userType) === 'Art Explorer';
  const isStudent = (liveCreator.userType || creator.userType) === 'Art Student';
  const isArtist =
    (liveCreator.userType || creator.userType) === 'Professional Artist' ||
    ((liveCreator.userType || creator.userType) as string) === 'Art Professional';
  const isArtProfessionalOrStudent = isArtist || isStudent;
  const isArtSchool = isArtSchoolProfile(liveCreator);
  const ownSchoolCircle = isArtSchool ? getSchoolCircleForSchool(liveCreator.id) : undefined;
  const ownSchoolStudentsCount = ownSchoolCircle?.studentProfileIds?.length || 0;
  const ownSchoolCoursesCount = isArtSchool ? getSchoolCourses(liveCreator).length : 0;
  const ownSchoolGalleryCount = isArtSchool ? getSchoolGalleryImages(liveCreator).length : 0;
  const studentSchoolCircles = isStudent ? getSchoolCirclesForStudent(liveCreator.id) : [];
  const studentSchoolIdsSet = new Set(
    studentSchoolCircles.map((c) => c.schoolProfileId || c.creatorId)
  );
  const studentSchoolCircleIdsSet = new Set(studentSchoolCircles.map((c) => c.id));
  const studentSchoolWallPostsCount = isStudent
    ? posts.filter(
        (p) =>
          studentSchoolIdsSet.has(p.creatorId) ||
          (p.circleId && studentSchoolCircleIdsSet.has(p.circleId))
      ).length
    : 0;
  const myMartListings = martItems.filter((item) => item.sellerProfileId === liveCreator.id);
  const myMartListingsCount = myMartListings.length;
  const myLiveMartItemsCount = myMartListings.filter((item) => item.isActive && item.stock > 0).length;

  const viewerIsPrime =
    Boolean(activeProfile && getPrimeSubscriptionStatus(activeProfile).isEffectivePrime) ||
    Boolean(currentUser?.isAdmin);
  const canViewFullPhone = Boolean(currentUser) && (
    isOwnProfile ||
    viewerIsPrime ||
    (!isArtProfessionalOrStudent)
  );
  const canDirectContactWhatsApp = canViewFullPhone;

  // Music Band / Ensemble created by or associated with this creator (strictly ONLY Individual with Music discipline)
  const isEligibleForBandProfile = isIndividualMusicArtist(liveCreator);
  const createdBand = React.useMemo(() => {
    if (!isEligibleForBandProfile) return undefined;
    return creators.find(
      (c) =>
        (c.profileType === 'Music Band / Ensemble' || Boolean(c.bandDetails)) &&
        c.id !== liveCreator.id &&
        (
          (liveCreator.createdBandId && liveCreator.createdBandId === c.id) ||
          (c.bandDetails?.registrantId && c.bandDetails.registrantId === liveCreator.id) ||
          (isOwnProfile && currentUser?.id && c.userId === currentUser.id) ||
          (Boolean(liveCreator.email) &&
            c.bandDetails?.registrantEmail &&
            c.bandDetails.registrantEmail.toLowerCase() === liveCreator.email!.toLowerCase())
        )
    );
  }, [creators, isEligibleForBandProfile, liveCreator, isOwnProfile, currentUser]);

  const hasCreatedBand = Boolean(createdBand);

  const handleGoToMusicBand = () => {
    if (createdBand) {
      navigateToProfile(createdBand.id);
      showToast(`🎸 Viewing ${createdBand.name} (Music Band Page)`);
    }
  };

  const handleOpenCreateBandModal = () => {
    setActiveModal('create-band');
  };
  const explicitPrimary = liveCreator.primaryCategory;
  const hasExplicitPrimary = Boolean(explicitPrimary);



  const isPhotographyDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Photography'
    : Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Photography')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('photo')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('camera'))
      );
  const isVisualArtDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Visual Art'
    : !isPhotographyDiscipline &&
      Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Visual Art')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('visual')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('painting')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('sculpture')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('sketch'))
      );
  const isWritingDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Writing'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Writing')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('writ')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('poet')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('author')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('liter'))
      );
  const isDanceDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Dance'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Dance')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('dance')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('bharat')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('kathak')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('odissi')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('choreograph'))
      );
  const isFilmDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Film'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Film')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('film')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('cinema')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('movie')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('director')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('documentary')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('cinematograph'))
      );
  const isMakeupDiscipline = hasExplicitPrimary
    ? explicitPrimary === 'Makup Artist'
    : !isPhotographyDiscipline &&
      !isVisualArtDiscipline &&
      !isWritingDiscipline &&
      !isDanceDiscipline &&
      !isFilmDiscipline &&
      Boolean(
        (liveCreator.categories && liveCreator.categories.includes('Makup Artist')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('makeup')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('makup')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('bridal')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('cosmet'))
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
        (liveCreator.categories && liveCreator.categories.includes('Cheff')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('cheff')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('chef')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('culinary')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('gastronomy')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('pastry'))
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
        (liveCreator.categories && liveCreator.categories.includes('Digital/IT')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('digital')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('3d')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('cgi')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('ui/ux')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('generative')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('ar/vr')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('creative coding'))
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
        (liveCreator.categories && liveCreator.categories.includes('Content Creator')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('content creator')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('podcast')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('youtuber')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('vlogger')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('influencer')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('streamer'))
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
        (liveCreator.categories && liveCreator.categories.includes('Theatre')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('theatre')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('drama')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('playwright')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('stage'))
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
        (liveCreator.categories && liveCreator.categories.includes('Craft')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('craft')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('pottery')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('ceramic')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('weaving')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('handloom')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('artisan'))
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
        (liveCreator.categories && liveCreator.categories.includes('Design')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('design')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('fashion')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('interior')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('rangoli')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('graphic')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('industrial'))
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
        (liveCreator.categories && liveCreator.categories.includes('Other')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('interdisciplinary')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('puppetry')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('calligraphy'))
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
        (liveCreator.categories && liveCreator.categories.includes('Music')) ||
          (liveCreator.artStyle && liveCreator.artStyle.toLowerCase().includes('music'))
      );
  const canCreateBand = isEligibleForBandProfile;
  const followersCount = liveCreator.stats?.followersCount ?? creator.stats?.followersCount ?? 0;
  const rawFollowedCreators = creators.filter((c) => c.id !== creator.id && isFollowing(c.id));
  const followedCreators =
    rawFollowedCreators.length > 0
      ? rawFollowedCreators
      : creators.filter((c) => c.id !== creator.id && c.userType === 'Professional Artist').slice(0, 14);
  const followingCount = followedCreators.length;

  const isIndividualSealProfile = isIndividualProfileForSeal(liveCreator.profileType, liveCreator.userType);
  const isVerifiedAccount = liveCreator.verificationStatus === 'verified';
  const sealRoleLabel = getSealRoleLabel(liveCreator.profileType, liveCreator.userType, isExplorer);
  const verificationSealToUse = getVerificationSealSrc(liveCreator.verificationStatus);
  const basicSealToUse = getIndividualTierSealSrc('basic', liveCreator.userType, isExplorer, liveCreator.profileType);
  const primeSealToUse = getIndividualTierSealSrc('prime', liveCreator.userType, isExplorer, liveCreator.profileType);

  const myCreations = creations.filter((cr) => cr.creatorId === creator.id);
  const myPosts = posts.filter((p) => p.creatorId === creator.id);
  const creatorSocials = socialLinks.filter((s) => s.creatorId === creator.id || s.creatorId === liveCreator.id);

  const [isFollowingPageOpen, setIsFollowingPageOpen] = useState<boolean>(false);
  const [showcaseCategoryFilter, setShowcaseCategoryFilter] = useState<string>('all');
  const [showcaseSearchQuery, setShowcaseSearchQuery] = useState<string>('');
  const [showcaseViewMode, setShowcaseViewMode] = useState<'grid' | 'table'>('grid');

  const handleWhatsAppClick = () => {
    if (!canDirectContactWhatsApp) {
      setExplorerPrimeTrigger('whatsapp');
      setExplorerPrimeModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading to Prime.');
      return;
    }
    const text = encodeURIComponent(`Hi ${creator.name}, I saw your art profile on Artistocean and would love to connect!`);
    window.open(`https://wa.me/91${explorerMobile}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handlePhoneClick = () => {
    if (!canViewFullPhone) {
      setExplorerPrimeTrigger('phone');
      setExplorerPrimeModalOpen(true);
      showToast('Prime Feature: Viewing other creators’ direct phone numbers requires upgrading to Prime.');
      return;
    }
    navigator.clipboard?.writeText(`+91 ${explorerMobile}`);
    setExplorerCopiedPhone(true);
    setTimeout(() => setExplorerCopiedPhone(false), 2500);
    showToast(`Phone number copied: +91 ${explorerMobile.slice(0, 5)} ${explorerMobile.slice(5)}`);
  };

  // Dedicated Prime Payment & Coupon Upgrade Modal state
  const [explorerPaymentModalOpen, setExplorerPaymentModalOpen] = useState(false);
  const [explorerPaymentMethod, setExplorerPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [explorerUpiId, setExplorerUpiId] = useState('patron@okhdfcbank');
  const [explorerCardNumber, setExplorerCardNumber] = useState('4242 •••• •••• 4242');
  const [explorerCardExpiry, setExplorerCardExpiry] = useState('12/28');
  const [explorerCardCvv, setExplorerCardCvv] = useState('888');
  const [explorerBank, setExplorerBank] = useState('HDFC Bank');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Coupon code checkout state
  const [primeCouponInput, setPrimeCouponInput] = useState('');
  const [primeCouponResult, setPrimeCouponResult] = useState<PrimeCouponValidationResult | null>(null);
  const [completedPrimeSummary, setCompletedPrimeSummary] = useState<{
    basePrice: number;
    discountAmount: number;
    finalPrice: number;
    couponCode?: string;
    durationYears: number;
    validThrough: string;
  } | null>(null);

  // Multi-year renewal / upgrade duration selector (1 year, 2 years, or custom years)
  const [renewalDurationMode, setRenewalDurationMode] = useState<'1' | '2' | 'custom'>('1');
  const [customRenewalYears, setCustomRenewalYears] = useState<string>('3');

  const parsedCustomRenewalYears = parseInt(customRenewalYears, 10);
  const selectedRenewalYears =
    renewalDurationMode === '1'
      ? 1
      : renewalDurationMode === '2'
      ? 2
      : Number.isFinite(parsedCustomRenewalYears)
      ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parsedCustomRenewalYears))
      : 1;
  const selectedYearsLabel = `${selectedRenewalYears} ${selectedRenewalYears === 1 ? 'Year' : 'Years'}`;
  const isCouponAllowedForDuration = selectedRenewalYears === 1;
  const previewValidThroughFormatted = formatNextPrimeExpiryForYears(
    liveCreator.primeExpiresAt,
    isPrime,
    selectedRenewalYears
  );

  const todayIsoDate = new Date().toISOString().split('T')[0];
  const personalPrimeCoupons = primeCoupons.filter((c) => {
    if (!c.isActive || c.scope !== 'individual') return false;
    if (c.expiresAt && c.expiresAt < todayIsoDate) return false;
    if (typeof c.maxUses === 'number' && c.maxUses > 0 && c.usedCount >= c.maxUses) return false;
    if (c.usedByProfileIds.includes(liveCreator.id)) return false;
    const matchesProfile = Boolean(c.targetProfileId && c.targetProfileId === liveCreator.id);
    const matchesAoId = Boolean(
      c.targetAoId && artistOceanId && c.targetAoId.toUpperCase() === artistOceanId.toUpperCase()
    );
    return matchesProfile || matchesAoId;
  });

  const checkoutBasePrice = PRIME_ANNUAL_PRICE * selectedRenewalYears;
  const appliedPrimeCoupon =
    isCouponAllowedForDuration && primeCouponResult?.valid && primeCouponResult.coupon
      ? primeCouponResult.coupon
      : null;
  const checkoutDiscountAmount =
    isCouponAllowedForDuration && primeCouponResult?.valid ? primeCouponResult.discountAmount : 0;
  const checkoutFinalPrice = Math.max(0, checkoutBasePrice - checkoutDiscountAmount);

  const handleSelectRenewalDuration = (mode: '1' | '2' | 'custom') => {
    setRenewalDurationMode(mode);
    const nextYears =
      mode === '1'
        ? 1
        : mode === '2'
        ? 2
        : Number.isFinite(parseInt(customRenewalYears, 10))
        ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parseInt(customRenewalYears, 10)))
        : 3;
    if (nextYears > 1 && (primeCouponResult || primeCouponInput)) {
      setPrimeCouponResult(null);
      if (primeCouponResult?.valid) {
        showToast('Coupon removed: coupon codes apply only to the 1-Year plan.');
      }
    }
  };

  const handleCustomRenewalYearsChange = (rawValue: string) => {
    const digitsOnly = rawValue.replace(/\D/g, '').slice(0, 2);
    setCustomRenewalYears(digitsOnly);
    const parsed = parseInt(digitsOnly, 10);
    if (Number.isFinite(parsed) && parsed > 1 && primeCouponResult) {
      setPrimeCouponResult(null);
      if (primeCouponResult.valid) {
        showToast('Coupon removed: coupon codes apply only to the 1-Year plan.');
      }
    }
  };

  const openPrimeCheckoutModal = (prefillCode?: string) => {
    setExplorerPrimeModalOpen(false);
    setPaymentSuccess(false);
    setCompletedPrimeSummary(null);
    setRenewalDurationMode('1');
    if (prefillCode) {
      const normalized = prefillCode.trim().toUpperCase();
      setPrimeCouponInput(normalized);
      setPrimeCouponResult(validatePrimeCoupon(normalized, liveCreator.id, PRIME_ANNUAL_PRICE));
    } else {
      setPrimeCouponInput('');
      setPrimeCouponResult(null);
    }
    setExplorerPaymentModalOpen(true);
  };

  const handleApplyPrimeCoupon = (codeOverride?: string) => {
    if (!isCouponAllowedForDuration) {
      showToast('Coupon codes apply only to the 1-Year plan. Switch to 1 Year to redeem.');
      return;
    }
    const raw = (codeOverride ?? primeCouponInput).trim().toUpperCase();
    setPrimeCouponInput(raw);
    const result = validatePrimeCoupon(raw, liveCreator.id, PRIME_ANNUAL_PRICE);
    setPrimeCouponResult(result);
    if (result.valid) {
      showToast(result.message);
    }
  };

  const handleRemovePrimeCoupon = () => {
    setPrimeCouponInput('');
    setPrimeCouponResult(null);
  };

  const [primePaymentError, setPrimePaymentError] = useState<string | null>(null);

  const handleProcessPayment = async () => {
    setPrimePaymentError(null);
    setIsProcessingPayment(true);
    const couponPayload =
      isCouponAllowedForDuration && appliedPrimeCoupon
        ? {
            id: appliedPrimeCoupon.id,
            code: appliedPrimeCoupon.code,
            discountAmount: checkoutDiscountAmount,
            finalPrice: checkoutFinalPrice,
          }
        : undefined;

    // 100% coupon discount activates immediately without calling Razorpay
    if (checkoutFinalPrice === 0) {
      const receiptSnapshot = {
        basePrice: checkoutBasePrice,
        discountAmount: checkoutDiscountAmount,
        finalPrice: 0,
        couponCode: couponPayload?.code,
        durationYears: selectedRenewalYears,
        validThrough: previewValidThroughFormatted,
      };
      setTimeout(() => {
        setIsProcessingPayment(false);
        upgradeToPrime(liveCreator.id, couponPayload, selectedRenewalYears);
        setCompletedPrimeSummary(receiptSnapshot);
        setPaymentSuccess(true);
      }, 500);
      return;
    }

    const result = await launchRazorpayCheckout({
      purpose: isPrime || isExpiredPrime ? 'prime_renewal' : 'prime_subscription',
      profileId: liveCreator.id,
      durationYears: selectedRenewalYears,
      couponCode: couponPayload?.code,
      title: 'Artistocean Prime',
      description: `${registeredUserType} Prime Seal · ${selectedYearsLabel}`,
      customerName: liveCreator.artistName || liveCreator.name,
      customerEmail: liveCreator.email,
      customerPhone: liveCreator.mobileNumber,
    });

    setIsProcessingPayment(false);
    if (!result.ok || !result.verified) {
      setPrimePaymentError(
        result.error || 'Payment could not be completed. Please try again.'
      );
      if (result.error && !result.cancelled) {
        showToast(result.error);
      }
      return;
    }

    const receiptSnapshot = {
      basePrice: checkoutBasePrice,
      discountAmount: checkoutDiscountAmount,
      finalPrice: result.amountINR ?? checkoutFinalPrice,
      couponCode: couponPayload?.code,
      durationYears: selectedRenewalYears,
      validThrough: previewValidThroughFormatted,
    };
    upgradeToPrime(liveCreator.id, couponPayload, selectedRenewalYears);
    setCompletedPrimeSummary(receiptSnapshot);
    setPaymentSuccess(true);
  };

  const handleUpgradeFromExplorerGate = () => {
    openPrimeCheckoutModal();
  };

  const handleUpgradeFromGate = handleUpgradeFromExplorerGate;

  const handleOpenFullPrimeModal = () => {
    openPrimeCheckoutModal();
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

  const currentDisciplines = Array.from(
    new Set(
      (liveCreator.categories && liveCreator.categories.length > 0
        ? liveCreator.categories
        : [liveCreator.primaryCategory || creator.primaryCategory || 'Visual Art']
      ).filter(Boolean)
    )
  ) as CreativeCategory[];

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

  // Regional circles for this profile (3 per discipline for Explorers; 3 for primary discipline for others)
  const explorerCircles = getRegionalCirclesForCreator(liveCreator);

  // Secondary Navigation Tabs State
  // 'details' ("My Details") holds the content moved from the Top Card of My Profile
  type ExplorerSecondaryTab =
    | 'public-profile'
    | 'details'
    | 'hero-banner'
    | 'school-circle'
    | 'school-courses'
    | 'school-gallery'
    | 'school-wall'
    | 'artists'
    | 'ao-mart'
    | 'circles'
    | 'prime'
    | 'social'
    | 'events'
    | 'tools'
    | 'profile'
    | 'password-reset'
    | 'biography'
    | 'awards'
    | 'following'
    | 'delete-profile';
  const [activeSecondaryTab, setActiveSecondaryTabState] = useState<ExplorerSecondaryTab>(() => {
    if (!currentUser) return 'public-profile';
    if (activeProfileTab) {
      if (activeProfileTab === 'artists' && isExplorer) return 'details';
      return activeProfileTab;
    }
    return 'details';
  });

  const setActiveSecondaryTab = (tab: ExplorerSecondaryTab) => {
    if (!currentUser && tab !== 'public-profile') {
      setActiveModal('login');
      return;
    }
    setActiveSecondaryTabState(tab);
    setActiveProfileTab(tab);
  };

  // Sync external tab changes (e.g. from Main Menu tabs)
  useEffect(() => {
    if (!currentUser) {
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState('public-profile');
      return;
    }
    if (activeProfileTab === 'following') {
      setIsFollowingPageOpen(true);
      setActiveSecondaryTabState('following');
    } else if (activeProfileTab) {
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState(activeProfileTab === 'artists' && isExplorer ? 'details' : activeProfileTab);
    } else {
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState('details');
    }
  }, [activeProfileTab, isExplorer, currentUser]);

  // Sync default tab when switching between profiles/personas
  useEffect(() => {
    if (!currentUser) {
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState('public-profile');
      return;
    }
    if (!activeProfileTab) {
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState('details');
    }
  }, [creator.id, isExplorer, activeProfileTab, currentUser]);

  useEffect(() => {
    const handleResetSubpage = () => {
      const nextTab: ExplorerSecondaryTab = !currentUser ? 'public-profile' : 'details';
      setIsFollowingPageOpen(false);
      setActiveSecondaryTabState(nextTab);
      setActiveProfileTab(nextTab);
    };
    const handleSetProfileTab = (e: any) => {
      const tab = e.detail?.tab as ExplorerSecondaryTab;
      if (!currentUser && tab && tab !== 'public-profile') {
        setActiveModal('login');
        return;
      }
      if (tab) {
        if (tab === 'following') {
          setIsFollowingPageOpen(true);
          setActiveSecondaryTabState('following');
        } else {
          setIsFollowingPageOpen(false);
          setActiveSecondaryTabState(tab);
        }
        setActiveProfileTab(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    const handleOpenSwitchPro = () => {
      setSwitchProModalOpen(true);
    };
    window.addEventListener('artistocean:reset-profile-subpage', handleResetSubpage);
    window.addEventListener('artistocean:set-profile-tab', handleSetProfileTab);
    window.addEventListener('artistocean:open-switch-pro', handleOpenSwitchPro);
    return () => {
      window.removeEventListener('artistocean:reset-profile-subpage', handleResetSubpage);
      window.removeEventListener('artistocean:set-profile-tab', handleSetProfileTab);
      window.removeEventListener('artistocean:open-switch-pro', handleOpenSwitchPro);
    };
  }, [isExplorer, currentUser, setActiveModal, setActiveProfileTab]);

  useEffect(() => {
    if (!switchProModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSwitchProModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switchProModalOpen]);

  // "My Prime" is private to the logged-in owner; "My Showcase" is hidden for Art Explorer; "My Awards" is strictly only for Art Student & Professional Artist
  useEffect(() => {
    if (!currentUser && activeSecondaryTab !== 'public-profile') {
      setActiveSecondaryTabState('public-profile');
      return;
    }
    if (!isOwnProfile && activeSecondaryTab === 'prime') {
      setActiveSecondaryTab('details');
    }
    if (isExplorer && activeSecondaryTab === 'artists') {
      setActiveSecondaryTab('circles');
    }
    if (!isArtProfessionalOrStudent && activeSecondaryTab === 'awards') {
      setActiveSecondaryTab('details');
    }
    if (!isStudent && activeSecondaryTab === 'school-wall') {
      setActiveSecondaryTab('details');
    }
    if ((!(isArtist || isArtSchool) || !isOwnProfile) && activeSecondaryTab === 'ao-mart') {
      setActiveSecondaryTab('details');
    }
    if (
      (!isArtSchool || !isOwnProfile) &&
      (activeSecondaryTab === 'hero-banner' ||
        activeSecondaryTab === 'school-circle' ||
        activeSecondaryTab === 'school-courses' ||
        activeSecondaryTab === 'school-gallery')
    ) {
      setActiveSecondaryTab('details');
    }
    if (!canEditCard1 && activeSecondaryTab === 'delete-profile') {
      setActiveSecondaryTab('details');
    }
  }, [isOwnProfile, isExplorer, isStudent, isArtist, isArtSchool, isArtProfessionalOrStudent, activeSecondaryTab, currentUser]);

  const defaultAutoBiographySample = isStudent
    ? 'Visual Arts apprentice and BFA scholar at Karnataka Chitrakala Parishath, Bangalore. Focused on botanical printmaking, traditional tempera layering on handmade bark paper, and natural pigment extraction from regional flora. Actively collaborating in academic workshops, peer critique circles, and open studio collectives across Karnataka.'
    : isArtist
    ? 'Professional composer, acoustic multi-instrumentalist, and sonic archivist with over 8 years of dedicated practice in Bengaluru, India. Blends vintage acoustic sitar, tanpura, and rustic Kannada folk traditions with modular ambient soundscapes. Works extensively with regional theatre productions, indie film scoring, and national collaborative artist circles.'
    : 'Dedicated cultural patron, gallery collector, and acoustic enthusiast exploring contemporary Indian visual arts, acoustic folk traditions, and regional theatre craft across India.';

  // Auto Biography / About School Tab dedicated editable state (source of truth for Top Card sample)
  const [isEditingBiography, setIsEditingBiography] = useState(false);
  const [isViewingFullAutoBio, setIsViewingFullAutoBio] = useState(false);
  const [bioEditContent, setBioEditContent] = useState(
    isArtSchool
      ? liveCreator.bio || creator.bio || ''
      : liveCreator.bio || creator.bio || defaultAutoBiographySample
  );
  const [bioEditTitle, setBioEditTitle] = useState(
    isArtSchool
      ? 'About School'
      : isStudent
      ? 'Artist Apprentice & Fine Arts Scholar Auto Biography'
      : isArtist
      ? 'Professional Master Practitioner Auto Biography'
      : 'Cultural Patron & Art Explorer Auto Biography'
  );
  const [bioEditPhilosophy, setBioEditPhilosophy] = useState(
    isArtSchool
      ? ''
      : isStudent
      ? 'Rooted in heritage craft preservation through contemporary studio experimentation and material sustainability.'
      : isArtist
      ? 'Preserving indigenous acoustics through modern experimental recordings, respectful folk collaborations, and authentic regional instrumentation.'
      : 'Celebrating indigenous creativity and fostering sustainable patronage for grassroots artists across regional guilds.'
  );

  useEffect(() => {
    setBioEditContent(
      isArtSchool
        ? liveCreator.bio || creator.bio || ''
        : liveCreator.bio || creator.bio || defaultAutoBiographySample
    );
  }, [creator.id, liveCreator.bio, creator.bio, defaultAutoBiographySample, isArtSchool]);

  useEffect(() => {
    const nextDefaultTitle = isArtSchool
      ? 'About School'
      : isStudent
      ? 'Artist Apprentice & Fine Arts Scholar Auto Biography'
      : isArtist
      ? 'Professional Master Practitioner Auto Biography'
      : 'Cultural Patron & Art Explorer Auto Biography';
    setBioEditTitle((prev) => {
      const knownDefaults = new Set([
        'About School',
        'Artist Apprentice & Fine Arts Scholar Auto Biography',
        'Professional Master Practitioner Auto Biography',
        'Cultural Patron & Art Explorer Auto Biography',
      ]);
      return !prev || knownDefaults.has(prev) ? nextDefaultTitle : prev;
    });

    const nextDefaultPhilosophy = isArtSchool
      ? ''
      : isStudent
      ? 'Rooted in heritage craft preservation through contemporary studio experimentation and material sustainability.'
      : isArtist
      ? 'Preserving indigenous acoustics through modern experimental recordings, respectful folk collaborations, and authentic regional instrumentation.'
      : 'Celebrating indigenous creativity and fostering sustainable patronage for grassroots artists across regional guilds.';
    setBioEditPhilosophy((prev) => {
      const knownDefaultPhilosophies = new Set([
        '',
        'Rooted in heritage craft preservation through contemporary studio experimentation and material sustainability.',
        'Preserving indigenous acoustics through modern experimental recordings, respectful folk collaborations, and authentic regional instrumentation.',
        'Celebrating indigenous creativity and fostering sustainable patronage for grassroots artists across regional guilds.',
      ]);
      return knownDefaultPhilosophies.has(prev) ? nextDefaultPhilosophy : prev;
    });
  }, [creator.id, isArtSchool, isStudent, isArtist]);

  const handleTriggerSwitchToProfessional = () => {
    setSwitchProModalOpen(true);
  };

  const handleConfirmSwitchToProfessional = (openPublicPageAfter = false) => {
    const didSwitch = switchArtStudentToProfessionalArtist(liveCreator.id);
    if (!didSwitch) {
      return;
    }
    setSwitchProModalOpen(false);
    setExplorerPaymentModalOpen(false);
    setIsEditingCard1(false);
    setIsFollowingPageOpen(false);
    if (openPublicPageAfter) {
      setActiveSecondaryTab('public-profile');
    } else if (activeSecondaryTab === 'school-wall') {
      setActiveSecondaryTab('details');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const autoBiographyFullText = (
    isArtSchool
      ? liveCreator.bio ?? creator.bio ?? ''
      : bioEditContent || liveCreator.bio || creator.bio || defaultAutoBiographySample
  ).trim();

  const autoBiographySampleText = (() => {
    const maxChars = 132;
    if (isArtSchool) {
      const schoolPreview = extractAboutSchoolPreview(autoBiographyFullText, maxChars);
      return schoolPreview.previewText;
    }
    if (autoBiographyFullText.length <= maxChars) return autoBiographyFullText;
    const sliced = autoBiographyFullText.slice(0, maxChars);
    const lastSpace = sliced.lastIndexOf(' ');
    return `${(lastSpace > 65 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\s]+$/, '')}…`;
  })();

  const handleOpenAutoBiography = () => {
    setIsFollowingPageOpen(false);
    setActiveSecondaryTab('biography');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenDisciplineSwitchModal = () => {
    setSelectedNewDiscipline(liveCreator.primaryCategory || creator.primaryCategory || 'Music');
    setDisciplineSwitchModalOpen(true);
  };

  const handleConfirmDisciplineSwitch = () => {
    const currentDiscipline = liveCreator.primaryCategory || creator.primaryCategory || 'Music';
    if (!selectedNewDiscipline || selectedNewDiscipline === currentDiscipline) {
      showToast('Please select a different Art Discipline to switch.');
      return;
    }
    switchCreatorDiscipline(liveCreator.id, selectedNewDiscipline);
    setShowcaseCategoryFilter('all');
    setIsEditingCard1(false);
    setDisciplineSwitchModalOpen(false);
  };

  const handleSaveBiography = () => {
    updateCreatorProfile(creator.id, {
      bio: bioEditContent,
    });
    setIsEditingBiography(false);
    showToast('✨ Auto Biography updated successfully!');
  };

  const handleResetBiographyToSample = () => {
    setBioEditContent(defaultAutoBiographySample);
    showToast('Sample Auto Biography format loaded. Click Save Auto Biography to apply.');
  };

  // My Artists Tab State
  const [artistsSearchQuery, setArtistsSearchQuery] = useState('');
  const [artistsCategoryFilter, setArtistsCategoryFilter] = useState<string>('all');
  const [artistsTierFilter, setArtistsTierFilter] = useState<'all' | 'prime' | 'basic'>('all');
  const [artistsViewMode, setArtistsViewMode] = useState<'grid' | 'table'>('grid');

  // My Events Tab State
  const [eventsSearchQuery, setEventsSearchQuery] = useState('');
  const [eventsCategoryFilter, setEventsCategoryFilter] = useState<string>('all');
  const [eventsScopeFilter, setEventsScopeFilter] = useState<'all' | 'attending' | 'this-month' | 'free' | 'virtual'>('all');
  const [eventsCityFilter, setEventsCityFilter] = useState<string>('all');
  const [calendarMonthDate, setCalendarMonthDate] = useState<Date>(() => new Date(2025, 3, 1)); // Default to April 2025
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [eventsViewMode, setEventsViewMode] = useState<'calendar' | 'grid' | 'passes'>('calendar');
  const [selectedEventModal, setSelectedEventModal] = useState<ArtEvent | null>(null);
  const [selectedTicketPassModal, setSelectedTicketPassModal] = useState<ArtEvent | null>(null);



  // Audio preview state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  // Comments input state
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // New Collection modal state
  const [isNewCollectionOpen, setIsNewCollectionOpen] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');

  const canEditCard1 = !isLoggedOut && (isOwnProfile || Boolean(isAdmin && currentUser?.isAdmin));

  const [isEditingCard1, setIsEditingCard1] = useState(false);
  const [photoCropModalOpen, setPhotoCropModalOpen] = useState(false);
  const [tempPhotoSrc, setTempPhotoSrc] = useState<string>('');
  const [isCustomUrlOpen, setIsCustomUrlOpen] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [passwordResetCurrent, setPasswordResetCurrent] = useState('');
  const [passwordResetNew, setPasswordResetNew] = useState('');
  const [passwordResetConfirm, setPasswordResetConfirm] = useState('');
  const [passwordResetLoading, setPasswordResetLoading] = useState(false);
  const [passwordResetError, setPasswordResetError] = useState<string | null>(null);
  const [passwordResetSuccess, setPasswordResetSuccess] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      compressImageFile(file, 900, 900, 0.82).then((result) => {
        if (result) {
          setTempPhotoSrc(result);
          setPhotoCropModalOpen(true);
        }
      });
      e.target.value = '';
    }
  };

  const handleOpenCropOnCurrent = () => {
    const currentAvatar = editFormData.avatar || liveCreator.avatar || creator.avatar;
    if (currentAvatar) {
      setTempPhotoSrc(currentAvatar);
      setPhotoCropModalOpen(true);
    }
  };

  const [editFormData, setEditFormData] = useState<{
    name: string;
    artistName: string;
    bio: string;
    gender: string;
    email: string;
    mobileNumber: string;
    userType: UserType;
    profileType: ProfileType;
    locality: string;
    district: string;
    state: string;
    country: string;
    categories: CreativeCategory[];
    primaryCategory: CreativeCategory;
    artStyle: string;
    experienceYears: number;
    avatar?: string;
    professionalServices?: string;
  }>({
    name: liveCreator.name || '',
    artistName: liveCreator.artistName || liveCreator.name || '',
    bio: liveCreator.bio || '',
    gender: liveCreator.gender || 'Female',
    email: liveCreator.email || '',
    mobileNumber: liveCreator.mobileNumber || '',
    userType: liveCreator.userType || 'Art Explorer',
    profileType: liveCreator.profileType || 'Individual',
    locality: liveCreator.locality || '',
    district: liveCreator.district || '',
    state: liveCreator.state || '',
    country: liveCreator.country || 'India',
    categories: (liveCreator.categories && liveCreator.categories.length > 0
      ? [...liveCreator.categories]
      : [liveCreator.primaryCategory || 'Visual Art']) as CreativeCategory[],
    primaryCategory: (liveCreator.primaryCategory || 'Visual Art') as CreativeCategory,
    artStyle: liveCreator.artStyle || '',
    experienceYears: liveCreator.experienceYears || 1,
    avatar: liveCreator.avatar || creator.avatar || '',
    professionalServices: liveCreator.professionalServices || liveCreator.artProfessionalServices || '',
  });

  const handleStartEditCard1 = () => {
    const existingCats = (liveCreator.categories && liveCreator.categories.length > 0
      ? [...liveCreator.categories]
      : [liveCreator.primaryCategory || 'Visual Art']) as CreativeCategory[];
    setEditFormData({
      name: liveCreator.name || '',
      artistName: liveCreator.artistName || liveCreator.name || '',
      bio: liveCreator.bio || '',
      gender: liveCreator.gender || 'Female',
      email: liveCreator.email || '',
      mobileNumber: liveCreator.mobileNumber || '',
      userType: liveCreator.userType || 'Art Explorer',
      profileType: liveCreator.profileType || 'Individual',
      locality: liveCreator.locality || '',
      district: liveCreator.district || '',
      state: liveCreator.state || '',
      country: liveCreator.country || 'India',
      categories: existingCats,
      primaryCategory: (liveCreator.primaryCategory || existingCats[0] || 'Visual Art') as CreativeCategory,
      artStyle: liveCreator.artStyle || '',
      experienceYears: liveCreator.experienceYears || 1,
      avatar: liveCreator.avatar || creator.avatar || '',
      professionalServices: liveCreator.professionalServices || liveCreator.artProfessionalServices || '',
    });
    setIsEditingCard1(true);
    setTimeout(() => {
      const el = document.getElementById('unified-profile-editor');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const handleSaveCard1Edits = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      liveCreator.userType === 'Art Student' &&
      editFormData.userType === 'Professional Artist' &&
      !isPrime
    ) {
      setEditFormData((prev) => ({ ...prev, userType: 'Art Student' }));
      setSwitchProModalOpen(true);
      return;
    }

    const isTargetExplorer = (editFormData.userType || liveCreator.userType) === 'Art Explorer';
    const finalCategories = isTargetExplorer
      ? (editFormData.categories && editFormData.categories.length > 0
          ? editFormData.categories
          : [editFormData.primaryCategory || 'Visual Art'])
      : [liveCreator.primaryCategory || editFormData.categories?.[0] || 'Visual Art'];

    const finalPrimaryCategory = finalCategories[0] || 'Visual Art';
    const finalAvatar = editFormData.avatar || liveCreator.avatar || creator.avatar;
    const finalServices = (editFormData.professionalServices || '').trim().slice(0, 150);

    if (
      liveCreator.userType === 'Art Student' &&
      editFormData.userType === 'Professional Artist'
    ) {
      const migrated = switchArtStudentToProfessionalArtist(creator.id, {
        ...editFormData,
        professionalServices: finalServices || undefined,
        artProfessionalServices: finalServices || undefined,
        avatar: finalAvatar,
        categories: finalCategories,
        primaryCategory: finalPrimaryCategory,
      });
      if (migrated) {
        setIsEditingCard1(false);
      }
      return;
    }

    updateCreatorProfile(creator.id, {
      ...editFormData,
      professionalServices: finalServices,
      artProfessionalServices: finalServices,
      avatar: finalAvatar,
      categories: finalCategories,
      primaryCategory: finalPrimaryCategory,
    });
    setIsEditingCard1(false);
    showToast('✨ All profile details, credentials & photo saved!');
  };

  const scrollToWorkspace = () => {
    const el = document.getElementById('main-workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };


  // Followed creators categorization
  const followedBands = followedCreators.filter(
    (c) => c.profileType === 'Music Band / Ensemble' || c.profileType === 'Band / Group'
  );
  const followedTroupes = followedCreators.filter(
    (c) => c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group'
  );

  // Filtered list of followed artists for My Artists Tab
  const filteredFollowedCreators = followedCreators.filter((artist) => {
    const query = artistsSearchQuery.trim().toLowerCase();
    const matchesSearch =
      !query ||
      artist.name.toLowerCase().includes(query) ||
      (artist.artistName && artist.artistName.toLowerCase().includes(query)) ||
      (artist.primaryCategory && artist.primaryCategory.toLowerCase().includes(query)) ||
      (artist.artStyle && artist.artStyle.toLowerCase().includes(query)) ||
      (artist.locality && artist.locality.toLowerCase().includes(query)) ||
      (artist.state && artist.state.toLowerCase().includes(query)) ||
      (artist.district && artist.district.toLowerCase().includes(query)) ||
      (artist.bio && artist.bio.toLowerCase().includes(query));

    const matchesCategory =
      artistsCategoryFilter === 'all' ||
      artist.primaryCategory === artistsCategoryFilter ||
      (artist.categories && artist.categories.includes(artistsCategoryFilter as any));

    const matchesTier =
      artistsTierFilter === 'all' || artist.tier === artistsTierFilter;

    return matchesSearch && matchesCategory && matchesTier;
  });

  // Recommended artists that are not followed yet
  const recommendedUnfollowedArtists = creators.filter(
    (c) => c.id !== creator.id && !isFollowing(c.id)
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
  const registeredUserType = liveCreator.userType || creator.userType || 'Art Explorer';
  const registeredProfileType = liveCreator.profileType || creator.profileType || 'Individual';
  const displayAccountType =
    resolveRegisteredAccountType(liveCreator, creator) || registeredUserType;
  const persona = getUserPersona(registeredUserType);

  const unifiedProfileEditorCard = (
    <div
      id="unified-profile-editor"
      className="rounded-3xl border-2 bg-white p-5 sm:p-7 shadow-md animate-in fade-in duration-200 space-y-6"
      style={{ borderColor: persona.mainColor }}
    >
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
            style={{ backgroundColor: persona.mainColor }}
          >
            <Edit3 className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
              Edit Profile Details
            </h3>
            <p className="text-xs text-slate-500">
              Update photo, identity, specialization, location, and bio in one place
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsEditingCard1(false)}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Cancel editing"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <form onSubmit={handleSaveCard1Edits} className="space-y-6">
        {/* A. Profile Photo */}
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="relative shrink-0 group/avatar cursor-pointer"
                onClick={() => photoInputRef.current?.click()}
                title="Click to choose a new photo from device"
              >
                <img
                  src={editFormData.avatar || liveCreator.avatar || creator.avatar}
                  alt="Profile preview"
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl object-cover border-2 shadow-xs"
                  style={{ borderColor: persona.mainColor }}
                />
                <div className="absolute inset-0 rounded-2xl bg-slate-950/45 opacity-0 group-hover/avatar:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-xs font-bold">
                  <Camera className="h-4 w-4 mb-0.5" />
                  <span>Change</span>
                </div>
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900">Profile Picture</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recommended 1:1 square photo (PNG, JPG, or WebP)
                </p>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white shadow-2xs transition-all hover:opacity-90 active:scale-95 cursor-pointer"
                    style={{ backgroundColor: persona.mainColor }}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenCropOnCurrent}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer active:scale-95"
                  >
                    <Crop className="h-3.5 w-3.5 text-slate-500" />
                    <span>Adjust Crop & Zoom</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCustomUrlOpen(!isCustomUrlOpen)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs cursor-pointer"
                  >
                    <ImageIcon className="h-3.5 w-3.5 text-slate-500" />
                    <span>{isCustomUrlOpen ? 'Close URL Box' : 'Image URL'}</span>
                  </button>
                  {editFormData.avatar && editFormData.avatar !== (liveCreator.avatar || creator.avatar) && (
                    <button
                      type="button"
                      onClick={() => setEditFormData({ ...editFormData, avatar: liveCreator.avatar || creator.avatar })}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                    >
                      Reset Photo
                    </button>
                  )}
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {isCustomUrlOpen && (
            <div className="p-3 rounded-xl border border-slate-200 bg-white space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Direct Image Link (URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  placeholder="https://..."
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = customUrlInput.trim();
                      if (!trimmed) return;
                      setEditFormData((prev) => ({ ...prev, avatar: trimmed }));
                      setIsCustomUrlOpen(false);
                      setCustomUrlInput('');
                      showToast('✅ Profile photo updated from URL!');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white cursor-pointer"
                    style={{ backgroundColor: persona.mainColor }}
                  >
                    Apply URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = customUrlInput.trim();
                      if (!trimmed) return;
                      setTempPhotoSrc(trimmed);
                      setPhotoCropModalOpen(true);
                      setIsCustomUrlOpen(false);
                      setCustomUrlInput('');
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
                  >
                    Crop This URL
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200/80">
            <span className="text-xs font-semibold text-slate-600 block mb-1.5">
              Or select a curated portrait preset:
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {SAMPLE_AVATAR_PRESETS.map((preset, idx) => {
                const isSelected = editFormData.avatar === preset.url;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEditFormData({ ...editFormData, avatar: preset.url })}
                    className={`group relative rounded-xl overflow-hidden border-2 p-0.5 text-left transition-all cursor-pointer ${
                      isSelected ? 'scale-105 shadow-sm' : 'border-slate-200 hover:border-slate-300'
                    }`}
                    style={isSelected ? { borderColor: persona.mainColor } : undefined}
                    title={preset.label}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-10 w-full object-cover rounded-lg"
                    />
                    <span className="text-xs font-semibold text-slate-600 truncate block mt-0.5 px-0.5">
                      {preset.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* B. Personal, Account & Location Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Display / Moniker Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={editFormData.artistName}
              onChange={(e) => setEditFormData({ ...editFormData, artistName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
              required
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Legal Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={editFormData.name}
              onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
              required
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Gender</label>
            <select
              value={editFormData.gender}
              onChange={(e) => setEditFormData({ ...editFormData, gender: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-Binary">Non-Binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Email Address</label>
            <input
              type="email"
              value={editFormData.email}
              onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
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
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">User Role</label>
            <select
              value={editFormData.userType}
              onChange={(e) => {
                const nextRole = e.target.value as UserType;
                if (isStudent && nextRole === 'Professional Artist' && !isPrime) {
                  setSwitchProModalOpen(true);
                  return;
                }
                setEditFormData({ ...editFormData, userType: nextRole });
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            >
              <option value="Art Explorer">Art Explorer</option>
              <option value="Professional Artist">
                {isStudent && !isPrime
                  ? 'Professional Artist (Requires Prime Seal First)'
                  : 'Professional Artist'}
              </option>
              <option value="Art Student">Art Student</option>
            </select>
            {isStudent && (
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                {isPrime
                  ? 'Prime Seal active: switching to Professional Artist retains your Prime Seal by default.'
                  : 'Upgrade to Art Student Prime Seal first to switch to Professional Artist.'}
              </p>
            )}
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Profile Entity Type</label>
            <select
              value={editFormData.profileType}
              onChange={(e) => setEditFormData({ ...editFormData, profileType: e.target.value as ProfileType })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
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
            <label className="font-bold text-slate-700 block mb-1">Creative Style / Genre</label>
            <input
              type="text"
              value={editFormData.artStyle}
              onChange={(e) => setEditFormData({ ...editFormData, artStyle: e.target.value })}
              placeholder="e.g. Contemporary & Heritage Folk"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          {isArtProfessionalOrStudent && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">Primary Art Discipline</label>
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50">
                <span className="font-semibold text-slate-900 truncate">
                  {liveCreator.primaryCategory || creator.primaryCategory || 'Music'}
                </span>
                <button
                  type="button"
                  onClick={handleOpenDisciplineSwitchModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-xs font-bold text-[#0E7490] transition-colors cursor-pointer shrink-0"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Switch Discipline</span>
                </button>
              </div>
            </div>
          )}

          {editFormData.userType === 'Professional Artist' && (
            <div>
              <label className="font-bold text-slate-700 block mb-1">Years of Practice</label>
              <input
                type="number"
                min={0}
                max={80}
                value={editFormData.experienceYears}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    experienceYears: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
            </div>
          )}

          <div>
            <label className="font-bold text-slate-700 block mb-1">City / Locality</label>
            <input
              type="text"
              value={editFormData.locality}
              onChange={(e) => setEditFormData({ ...editFormData, locality: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">District</label>
            <input
              type="text"
              value={editFormData.district}
              onChange={(e) => setEditFormData({ ...editFormData, district: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">State</label>
            <input
              type="text"
              value={editFormData.state}
              onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Country</label>
            <input
              type="text"
              value={editFormData.country}
              onChange={(e) => setEditFormData({ ...editFormData, country: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
            />
          </div>
        </div>

        {/* C. Bio Statement */}
        <div>
          <label className="font-bold text-slate-700 block mb-1 text-xs">
            {editFormData.userType === 'Art Explorer'
              ? 'About & Creative Journey Statement'
              : 'Short Bio / Artist Statement'}
          </label>
          <textarea
            rows={3}
            value={editFormData.bio}
            onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 resize-none"
          />
        </div>

        {/* D. Art Professional Services */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-bold text-slate-800">
              Art Professional Services (Commissions, workshops, performances)
            </label>
            <span className="font-mono text-slate-500 text-xs">
              {(editFormData.professionalServices || '').length} / 150 chars
            </span>
          </div>
          <textarea
            rows={2}
            maxLength={150}
            value={editFormData.professionalServices || ''}
            onChange={(e) =>
              setEditFormData({
                ...editFormData,
                professionalServices: e.target.value.slice(0, 150),
              })
            }
            placeholder="e.g. Custom Mural Commissions · Masterclasses · Indie Scoring"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 resize-none"
          />
        </div>

        {/* E. Art Disciplines */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
          <div className="flex items-center justify-between text-xs flex-wrap gap-2">
            <label className="font-bold text-slate-800">
              Art Disciplines {editFormData.userType === 'Art Explorer' ? `(${editFormData.categories?.length || 1} Selected)` : '(Single Core Discipline)'}
            </label>
            <span className="text-xs text-slate-500">
              {editFormData.userType === 'Art Explorer'
                ? 'Each discipline assigns 3 regional circles'
                : 'Bound to verified artist credentials'}
            </span>
          </div>

          {editFormData.userType === 'Art Explorer' ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                {(editFormData.categories || ['Visual Art']).map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold border bg-white text-slate-800 shadow-2xs"
                  >
                    <span>{cat}</span>
                    {(editFormData.categories || []).length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = (editFormData.categories || []).filter((c) => c !== cat);
                          setEditFormData({
                            ...editFormData,
                            categories: updated,
                            primaryCategory: updated[0] || 'Visual Art',
                          });
                        }}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        title={`Remove ${cat}`}
                      >
                        ✕
                      </button>
                    )}
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  + Click to Add More Disciplines:
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {ALL_CULTURAL_DISCIPLINES.map((discipline) => {
                    const isSelected = (editFormData.categories || []).includes(discipline);
                    return (
                      <button
                        key={discipline}
                        type="button"
                        disabled={isSelected}
                        onClick={() => {
                          const current = editFormData.categories || [];
                          if (!current.includes(discipline)) {
                            setEditFormData({
                              ...editFormData,
                              categories: [...current, discipline],
                            });
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                          isSelected
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer'
                        }`}
                      >
                        {isSelected ? `✓ ${discipline}` : `+ ${discipline}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-slate-400 shrink-0" />
                <div>
                  <span className="font-bold text-slate-800 block">
                    {creator.primaryCategory || 'Visual Art'}
                  </span>
                  <span className="text-xs text-slate-500">
                    Multi-discipline selection is exclusively available for Art Explorers.
                  </span>
                </div>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                Single Discipline
              </span>
            </div>
          )}
        </div>

        {/* Single Unified Save / Cancel Bar */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setIsEditingCard1(false)}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer hover:opacity-95 active:scale-95"
            style={{ backgroundColor: persona.mainColor }}
          >
            <Save className="h-4 w-4" />
            <span>Save Profile Changes</span>
          </button>
        </div>
      </form>
    </div>
  );

  if (isViewingFullAutoBio) {
    return (
      <ArtistAutobiographyPage
        creator={liveCreator || creator}
        registeredUserType={displayAccountType}
        isStudent={isStudent}
        isExplorer={isExplorer}
        isPrime={isPrime}
        explorerCircles={explorerCircles}
        autoBiographyTitle={bioEditTitle}
        autoBiographyFullText={bioEditContent}
        autoBiographyPhilosophy={bioEditPhilosophy}
        publicProfileUrl={window.location.origin + getPublicProfileDisplayUrl(liveCreator)}
        onBackToPublicProfile={() => setIsViewingFullAutoBio(false)}
        backButtonLabel="Back to Auto Biography"
        isLoggedIn={Boolean(currentUser)}
        isOwnProfile={Boolean(currentUser && isOwnProfile)}
        showToast={showToast}
      />
    );
  }

  return (
    <div
      className={
        activeSecondaryTab === 'public-profile'
          ? 'min-h-screen w-full text-slate-900 p-0 transition-colors'
          : 'min-h-screen text-slate-900 pb-28 transition-colors'
      }
      style={{ backgroundColor: activeSecondaryTab === 'public-profile' ? '#FAF3E0' : persona.pageBg }}
    >
      {/* ========================================================================= */}
      {/* DESKTOP 2-COLUMN LAYOUT: LEFT SIDE PANEL (Sub-Pages) + RIGHT CONTENT AREA */}
      {/* (When public-profile is selected, displays as a full edge-to-edge landing page) */}
      {/* ========================================================================= */}
      <div className={activeSecondaryTab === 'public-profile' ? 'w-full p-0' : 'w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 sm:py-8'}>
        {/* On mobile: Show current profile page header & quick return to My Details (only for sub-pages, not public-profile) */}
        {activeSecondaryTab !== 'public-profile' && (
          <div className="md:hidden flex items-center justify-between p-3 mb-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={liveCreator.avatar || creator.avatar}
                alt={liveCreator.name || creator.name}
                className="h-8 w-8 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate leading-tight">
                  {liveCreator.artistName || creator.artistName || liveCreator.name || creator.name}
                </p>
                <p className="text-xs font-semibold truncate" style={{ color: persona.mainColor }}>
                  {displayAccountType}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsFollowingPageOpen(false);
                  setActiveSecondaryTab('public-profile');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-[#FFFFFF] onboarding-white-text text-xs font-bold shadow-xs active:scale-95 cursor-pointer"
                title="View complete non-editable Public Profile"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Public Profile</span>
              </button>
              <span
                className="text-xs font-bold px-2.5 py-1 rounded-lg border"
                style={{
                  backgroundColor: persona.badgeBg,
                  borderColor: persona.badgeBorder,
                  color: persona.badgeText,
                }}
              >
                {activeSecondaryTab === 'details'
                  ? 'My Details'
                  : activeSecondaryTab === 'hero-banner'
                  ? 'Hero Banner'
                  : activeSecondaryTab === 'school-circle'
                  ? 'School Circle'
                  : activeSecondaryTab === 'school-courses'
                  ? 'Our Courses'
                  : activeSecondaryTab === 'school-gallery'
                  ? 'Image Gallery'
                  : activeSecondaryTab === 'school-wall'
                  ? 'School Wall'
                  : activeSecondaryTab === 'artists'
                  ? 'My Showcase'
                  : activeSecondaryTab === 'ao-mart'
                  ? 'AO Mart'
                  : activeSecondaryTab === 'circles'
                  ? 'My Circles'
                  : activeSecondaryTab === 'prime'
                  ? 'My Prime'
                  : activeSecondaryTab === 'social'
                  ? 'My Social'
                  : activeSecondaryTab === 'events'
                  ? 'My Events'
                  : activeSecondaryTab === 'tools'
                  ? 'My Tools'
                  : activeSecondaryTab === 'profile'
                  ? 'My Credentials'
                  : activeSecondaryTab === 'password-reset'
                  ? 'Password Reset'
                  : activeSecondaryTab === 'biography'
                  ? isArtSchool
                    ? 'About School'
                    : 'Auto Biography'
                  : activeSecondaryTab === 'awards'
                  ? 'My Awards'
                  : activeSecondaryTab === 'following'
                  ? 'Following'
                  : activeSecondaryTab === 'delete-profile'
                  ? 'Delete My Profile'
                  : activeSecondaryTab}
              </span>
            </div>
          </div>
        )}

        {/* Master Layout: Full Page for Public Profile (12 cols), or 2-Column Side Panel + Main for sub-pages */}
        <div className={activeSecondaryTab === 'public-profile' ? 'w-full' : 'grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-start'}>
          {/* ===================================================================== */}
          {/* DESKTOP LEFT SIDE PANEL: All My Profile Sub-Pages (Hidden on Public Profile) */}
          {/* ===================================================================== */}
          {activeSecondaryTab !== 'public-profile' && (
            <aside
              aria-label="My Profile Sub-Pages Side Panel"
              className="hidden md:block md:col-span-4 lg:col-span-3 md:sticky md:top-20 md:max-h-[calc(100vh-6rem)] md:overflow-y-auto pr-1 scrollbar-thin space-y-4"
            >
            <div className="ao-main-card text-slate-800 transition-all">
              <div className="ao-card-ribbon" />
              <div className="p-4 sm:p-5 space-y-4">
              {/* Compact Profile Identity Header */}
              <div className="ao-sub-panel p-3.5 flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={liveCreator.avatar || creator.avatar}
                    alt={liveCreator.name || creator.name}
                    className="h-12 w-12 rounded-xl object-cover border-2 border-stone-200 bg-white shadow-2xs aspect-square"
                  />
                  {isIndividualSealProfile && (
                    <img
                      src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)}
                      alt=""
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="absolute -bottom-1.5 -right-1.5 h-6 w-6 bg-transparent object-contain drop-shadow-xs select-none pointer-events-none"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold text-sm text-[#0B1E38] truncate leading-tight">
                    {liveCreator.artistName || creator.artistName || liveCreator.name || creator.name}
                  </p>
                  <p
                    className="text-xs font-bold truncate mt-0.5"
                    style={{ color: persona.mainColor }}
                  >
                    {displayAccountType}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5 flex items-center gap-1">
                    <MapPin className="h-2.5 w-2.5 shrink-0 text-[#0B556A]" />
                    <span className="truncate">
                      {[creator.locality || creator.district, creator.state].filter(Boolean).join(', ')}
                    </span>
                  </p>
                </div>
              </div>

              {/* Sub-Pages Directory Header */}
              <div className="flex items-center justify-between pt-1 pb-2 border-b border-stone-200/80">
                <span className="font-display font-bold text-xs uppercase tracking-[0.16em] text-[#A14B0C]">
                  My Profile Sub-Pages
                </span>
                <span className="text-xs font-mono font-bold text-[#0B556A]">
                  {isOwnProfile ? 'Studio Hub' : 'Artist Profile'}
                </span>
              </div>


              {/* Vertical Sub-Page Navigation Items */}
              <nav aria-label="My Profile Navigation" className="space-y-1.5">
                {[
                  {
                    id: 'details' as const,
                    label: 'My Details',
                    subtitle: 'Identity, Seals & Contact',
                    icon: User,
                  },
                  ...(isOwnProfile
                    ? [
                        {
                          id: 'prime' as const,
                          label: 'My Prime',
                          subtitle: 'Membership & Privileges',
                          icon: Crown,
                          badge: isPrime ? 'Prime Seal' : 'Basic Seal',
                        },
                      ]
                    : []),
                  ...(isArtSchool && isOwnProfile
                    ? [
                        {
                          id: 'hero-banner' as const,
                          label: 'Hero Banner',
                          subtitle: 'Gallery, Heading & School Info',
                          icon: ImageIcon,
                        },
                        {
                          id: 'school-circle' as const,
                          label: 'School Circle',
                          subtitle: 'Link Students & Publish Updates',
                          icon: GraduationCap,
                          count: ownSchoolStudentsCount,
                        },
                        {
                          id: 'school-courses' as const,
                          label: 'Our Courses',
                          subtitle: 'Create, Manage & Publish Courses',
                          icon: BookOpen,
                          count: ownSchoolCoursesCount,
                        },
                        {
                          id: 'school-gallery' as const,
                          label: 'Image Gallery',
                          subtitle: 'Upload, Organise & Publish Photos',
                          icon: Images,
                          count: ownSchoolGalleryCount,
                        },
                      ]
                    : []),
                  ...(!isExplorer
                    ? [
                        {
                          id: 'artists' as const,
                          label: 'My Showcase',
                          subtitle: isArtSchool
                            ? 'School Portfolio & Selected Works'
                            : isStudent
                            ? 'Student Portfolio & Selected Works'
                            : 'Portfolio & Original Works',
                          icon: isOtherDiscipline
                            ? Sparkles
                            : isDesignDiscipline
                            ? Compass
                            : isCraftDiscipline
                            ? Hammer
                            : isTheatreDiscipline
                            ? Drama
                            : isContentCreatorDiscipline
                            ? Video
                            : isDigitalITDiscipline
                            ? Cpu
                            : isCheffDiscipline
                            ? Utensils
                            : isMakeupDiscipline
                            ? Sparkles
                            : isFilmDiscipline
                            ? Film
                            : isDanceDiscipline
                            ? Activity
                            : isWritingDiscipline
                            ? PenTool
                            : isPhotographyDiscipline
                            ? Camera
                            : isVisualArtDiscipline
                            ? Palette
                            : Music,
                          count: myCreations.length,
                        },
                      ]
                    : []),
                  ...((isArtist || isArtSchool) && isOwnProfile
                    ? [
                        {
                          id: 'ao-mart' as const,
                          label: 'AO Mart',
                          subtitle: isArtSchool ? 'School Storefront & Products' : 'Sell Artworks & Deliveries',
                          icon: Store,
                          count: myMartListingsCount,
                        },
                      ]
                    : []),
                  {
                    id: 'circles' as const,
                    label: 'My Circles',
                    subtitle: 'Community Hub & Regional Circles',
                    icon: Users,
                    count: explorerCircles.length,
                  },
                  {
                    id: 'social' as const,
                    label: 'My Social',
                    subtitle: 'AO Wall Drops & Handles',
                    icon: MessageSquare,
                    count: myPosts.length || posts.length,
                  },
                  {
                    id: 'events' as const,
                    label: 'My Events',
                    subtitle: isArtSchool
                      ? 'Event Calendar & Scheduling'
                      : 'Exhibitions & Cultural Passes',
                    icon: CalendarDays,
                    count: isArtSchool
                      ? events.filter(
                          (ev) =>
                            ev.organizerId === liveCreator.id ||
                            (ev.organizerName || '').trim().toLowerCase() ===
                              (liveCreator.artistName || liveCreator.name || '').trim().toLowerCase()
                        ).length
                      : events.length,
                  },
                  {
                    id: 'tools' as const,
                    label: 'My Tools',
                    subtitle: 'Visiting Card & Studio Kit',
                    icon: Sparkles,
                  },
                  {
                    id: 'profile' as const,
                    label: 'My Credentials',
                    subtitle: 'Verified Registry Record',
                    icon: ShieldCheck,
                  },
                  {
                    id: 'password-reset' as const,
                    label: 'Password Reset',
                    subtitle: 'Update Account Password',
                    icon: KeyRound,
                  },
                  ...(!isExplorer
                    ? [
                        {
                          id: 'biography' as const,
                          label: isArtSchool ? 'About School' : 'Auto Biography',
                          subtitle: isArtSchool
                            ? 'School Identity, Vision & Story'
                            : 'Artistic Journey & Statement',
                          icon: FileText,
                        },
                      ]
                    : []),
                  ...(isArtProfessionalOrStudent
                    ? [
                        {
                          id: 'awards' as const,
                          label: 'My Awards',
                          subtitle: 'Honors & Recognitions',
                          icon: Award,
                          count: getDefaultAwardsForCreator(liveCreator).length,
                        },
                      ]
                    : []),
                  {
                    id: 'following' as const,
                    label: 'Following Artists',
                    subtitle: 'Subscribed Creators Directory',
                    icon: UserCheck,
                    count: followedCreators.length,
                  },
                  ...(isStudent
                    ? [
                        {
                          id: 'school-wall' as const,
                          label: 'School Wall',
                          subtitle: 'Updates From Your Art Schools',
                          icon: GraduationCap,
                          count: studentSchoolWallPostsCount,
                        },
                      ]
                    : []),
                ].map((tab) => {
                  const isActive = activeSecondaryTab === tab.id;
                  const Icon = tab.icon;
                  const handleSelectTab = () => {
                    setIsFollowingPageOpen(tab.id === 'following');
                    setActiveSecondaryTab(tab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  };
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={handleSelectTab}
                      className={`group w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer select-none ${
                        isActive
                          ? 'text-white onboarding-white-text font-bold shadow-xs'
                          : 'bg-slate-50/70 hover:bg-slate-100/90 text-slate-700 hover:text-slate-900 border-slate-200/80 font-semibold'
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: persona.mainColor,
                              borderColor: persona.mainColor,
                              color: '#ffffff',
                              boxShadow: `0 2px 8px ${persona.glow}`,
                            }
                          : undefined
                      }
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        {tab.id === 'ao-mart' ? (
                          <div className="min-w-0 flex-1">
                            <img
                              src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                              alt="AO Mart"
                              className={`h-6 w-auto object-contain block transition-all ${
                                isActive ? 'brightness-0 invert' : ''
                              }`}
                            />
                            <div
                              className={`mt-0.5 text-xs truncate leading-tight ${
                                isActive ? 'text-white/85 onboarding-white-text font-normal' : 'text-slate-500 font-normal'
                              }`}
                              style={isActive ? { color: 'rgba(255,255,255,0.85)' } : undefined}
                            >
                              {tab.subtitle}
                            </div>
                          </div>
                        ) : (
                          <>
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                isActive
                                  ? 'bg-white/20 text-white onboarding-white-text'
                                  : 'bg-white border border-slate-200/80 text-slate-600 group-hover:border-slate-300'
                              }`}
                              style={!isActive ? { color: persona.mainColor } : { color: '#ffffff' }}
                            >
                              <Icon className="h-4 w-4 shrink-0 stroke-[2]" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div
                                className={`text-xs truncate leading-snug ${
                                  isActive ? 'text-white onboarding-white-text font-bold' : 'text-slate-900 font-semibold'
                                }`}
                                style={isActive ? { color: '#ffffff' } : undefined}
                              >
                                {tab.label}
                              </div>
                              <div
                                className={`text-xs truncate leading-tight ${
                                  isActive ? 'text-white/85 onboarding-white-text font-normal' : 'text-slate-500 font-normal'
                                }`}
                                style={isActive ? { color: 'rgba(255,255,255,0.85)' } : undefined}
                              >
                                {tab.subtitle}
                              </div>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {tab.count !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold font-mono ${
                              isActive
                                ? 'bg-white/20 text-white onboarding-white-text'
                                : 'bg-slate-200/80 text-slate-700'
                            }`}
                            style={isActive ? { color: '#ffffff' } : undefined}
                          >
                            {tab.count}
                          </span>
                        )}
                        {tab.badge && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider font-mono ${
                              isActive
                                ? 'bg-white/20 text-white onboarding-white-text'
                                : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}
                            style={isActive ? { color: '#ffffff' } : undefined}
                          >
                            {tab.badge}
                          </span>
                        )}
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform ${
                            isActive
                              ? 'text-white onboarding-white-text translate-x-0.5'
                              : 'text-slate-400 group-hover:text-slate-600'
                          }`}
                          style={isActive ? { color: '#ffffff' } : undefined}
                        />
                      </div>
                    </button>
                  );
                })}
              </nav>

              {/* Quick Summary Footer inside Side Panel */}
              <div className="pt-3 border-t border-stone-200/80 space-y-2.5">
                <div className="grid grid-cols-2 gap-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('circles');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="ao-sub-panel p-2 hover:bg-white hover:border-[#0B556A]/35 transition-colors cursor-pointer"
                  >
                    <div className="font-mono tabular-nums font-bold text-xs text-[#0B1E38]">
                      {explorerCircles.length}
                    </div>
                    <div className="text-xs text-slate-500 font-semibold">My Circles</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFollowingPageOpen(true);
                      setActiveSecondaryTab('following');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="ao-sub-panel p-2 hover:bg-white hover:border-[#0B556A]/35 transition-colors cursor-pointer"
                  >
                    <div className="font-mono tabular-nums font-bold text-xs text-[#0B1E38]">
                      {followingCount}
                    </div>
                    <div className="text-xs text-slate-500 font-semibold">Following</div>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('discover')}
                  className="ao-btn-stone w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-[#0B556A]" />
                  <span>Explore Artists Directory</span>
                </button>
              </div>
              </div>
            </div>

            {/* Last Card in Side Panel: Delete My Profile Card (Red Background) */}
            {canEditCard1 && (
              <button
                type="button"
                onClick={() => {
                  setIsFollowingPageOpen(false);
                  setActiveSecondaryTab('delete-profile');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`w-full rounded-2xl p-4 sm:p-5 text-left transition-all cursor-pointer shadow-sm border-2 group text-white onboarding-white-text ${
                  activeSecondaryTab === 'delete-profile'
                    ? 'bg-red-700 border-red-900 ring-2 ring-red-400/60 shadow-lg shadow-red-900/25'
                    : 'bg-red-600 hover:bg-red-700 border-red-700 hover:shadow-md'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 border border-white/25 text-white">
                      <Trash2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-white leading-tight">
                        Delete My Profile
                      </div>
                      <div className="text-xs text-red-100 mt-0.5 leading-snug">
                        Permanently remove profile &amp; all user data
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-red-100 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            )}
          </aside>
          )}

          {/* ===================================================================== */}
          {/* MAIN CONTENT AREA: Full-page (w-full / col-span-12) for Public Profile */}
          {/* or col-span-8/9 beside side panel for sub-pages                        */}
          {/* ===================================================================== */}
          <main className={activeSecondaryTab === 'public-profile' ? 'w-full min-w-0 transition-all duration-300 ease-in-out' : 'col-span-1 md:col-span-8 lg:col-span-9 min-w-0 transition-all duration-300 ease-in-out'}>
          <Suspense
            fallback={
              <div className="min-h-[40vh] flex items-center justify-center p-8 text-xs font-medium text-slate-500">
                Loading section...
              </div>
            }
          >
          {/* ========================================================================= */}
          {/* TAB: PUBLIC PROFILE (Complete System-Generated Non-Editable View)         */}
          {/* ========================================================================= */}
          {activeSecondaryTab === 'public-profile' && (
            <PublicProfileView
              creator={liveCreator}
              persona={persona}
              registeredUserType={registeredUserType}
              isArtist={isArtist}
              isStudent={isStudent}
              isExplorer={isExplorer}
              isPrime={isPrime}
              isOwnProfile={isOwnProfile}
              creations={creations}
              posts={posts}
              events={events}
              socialLinks={creatorSocials}
              explorerCircles={explorerCircles}
              districtCircle={districtCircle}
              stateCircle={stateCircle}
              countryCircle={countryCircle}
              createdBand={createdBand}
              autoBiographyTitle={bioEditTitle}
              autoBiographyFullText={autoBiographyFullText}
              autoBiographyPhilosophy={bioEditPhilosophy}
              onGoToMusicBand={
                createdBand
                  ? () => {
                      navigateToProfile(createdBand.id);
                      showToast(`Viewing ${createdBand.artistName || createdBand.name}`);
                    }
                  : undefined
              }
              onReturnToDetails={() => {
                setActiveSecondaryTab('details');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onReturnToExplore={() => {
                setCurrentView('discover');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onEditHeroBanner={
                isArtSchool && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('hero-banner');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenSchoolCircle={
                isArtSchool && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('school-circle');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenMyShowcase={
                !isExplorer && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('artists');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenOurCourses={
                isArtSchool && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('school-courses');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenImageGallery={
                isArtSchool && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('school-gallery');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenAOMart={
                (isArtSchool || isArtist) && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('ao-mart');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenMyEvents={
                (isArtSchool || isArtist) && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('events');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onOpenAboutSchool={
                isArtSchool && isOwnProfile
                  ? () => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('biography');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  : undefined
              }
              onNavigateToCircle={navigateToCircle}
              onNavigateToProfile={navigateToProfile}
              showToast={showToast}
            />
          )}

          {/* ========================================================================= */}
          {/* TAB 0: MY DETAILS PAGE (Standard Structured Profile Presentation)         */}
          {/* ========================================================================= */}
          {activeSecondaryTab === 'details' && (
            <div id="my-details-page-section" className="space-y-4 animate-in fade-in duration-300">


              {/* 1. EXECUTIVE IDENTITY HERO BANNER — AUTHENTIC CURATORIAL ARTIST DOSSIER */}
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] via-[#FDFCFA] to-[#F7F4EE] shadow-[0_14px_38px_-22px_rgba(11,30,56,0.22),0_2px_8px_-2px_rgba(11,30,56,0.05)]">
                {/* Signature Atelier Top Accent Ribbon */}
                <div
                  className="h-[3px] w-full bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
                  aria-hidden="true"
                />

                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  {/* Full-Width Editorial Masthead Row: Standardized Main Card Title (User Name | User Type | Art Discipline) + Edit Profile & Share */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-stone-200/80">
                    <ProfileMainCardTitle
                      creator={liveCreator}
                      fallbackCreator={creator}
                      variant="light"
                      verificationStatus={isVerifiedAccount ? 'verified' : 'pending'}
                    />

                    <div className="flex items-center gap-2 shrink-0">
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
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer select-none active:scale-[0.98] whitespace-nowrap ${
                            isEditingCard1
                              ? 'bg-rose-50 border border-rose-200/90 text-rose-700 hover:bg-rose-100/80'
                              : 'bg-white/95 hover:bg-stone-50 text-slate-800 border border-stone-200/95 hover:border-stone-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
                          }`}
                          title={isEditingCard1 ? 'Close profile editor' : 'Edit profile information & photo'}
                        >
                          <Edit3 className="h-3.5 w-3.5 opacity-75 shrink-0" />
                          <span>{isEditingCard1 ? 'Close Editor' : 'Edit Profile'}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={copyProfileLink}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/95 hover:bg-sky-50/70 text-slate-800 hover:text-[#0B556A] border border-stone-200/95 hover:border-[#93C5D8] shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 cursor-pointer select-none active:scale-[0.98] whitespace-nowrap"
                        title="Share profile link"
                      >
                        <Share2 className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                        <span>Share</span>
                      </button>
                    </div>
                  </div>

                  {/* Main Content Row: Left (Gallery-Matted 1:1 Portrait + AO ID Bar aligned to Seals height) | Right (3 Curated Panels) */}
                  <div className="flex flex-col lg:flex-row items-stretch gap-4">
                    {/* Left Column: Gallery-Matted 1:1 Square Portrait & Maritime Navy AO ID Bar */}
                    <div className="w-full max-w-[228px] lg:w-[204px] xl:w-[216px] shrink-0 flex flex-col gap-2.5 mx-auto lg:mx-0">
                      <div className="relative w-full aspect-square rounded-[18px] p-1 bg-white ring-1 ring-stone-200/95 shadow-[0_8px_22px_-10px_rgba(11,30,56,0.22)] group/avatar shrink-0">
                        <div className="relative w-full h-full rounded-[14px] overflow-hidden bg-stone-100">
                          <img
                            src={liveCreator.avatar || creator.avatar}
                            alt={liveCreator.name || creator.name}
                            className="w-full h-full object-cover aspect-square block transition-transform duration-300 ease-out group-hover/avatar:scale-[1.03]"
                          />
                          {canEditCard1 && (
                            <button
                              type="button"
                              onClick={handleStartEditCard1}
                              className="absolute inset-0 bg-[#0B1E38]/55 backdrop-blur-[2px] opacity-0 group-hover/avatar:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-[#FFFFFF] onboarding-white-text text-xs font-bold cursor-pointer z-20"
                              title="Update profile picture"
                            >
                              <Camera className="h-5 w-5 mb-1" />
                              <span>Change Photo</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* AO ID Credential Bar directly underneath Portrait matching exact width */}
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(artistOceanId);
                            showToast(`📋 Copied Artist Ocean ID: ${artistOceanId}`);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(artistOceanId);
                              showToast(`📋 Copied Artist Ocean ID: ${artistOceanId}`);
                            }
                          }
                        }}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#09182E] via-[#0E2442] to-[#0B1E38] hover:from-[#0D213D] hover:to-[#132E52] text-[#FFFFFF] onboarding-white-text ring-1 ring-inset ring-white/10 shadow-[0_6px_14px_-6px_rgba(11,30,56,0.4)] select-none cursor-pointer transition-all duration-150 active:scale-[0.98] group/aoid"
                        title="Unique 8-Character Artist Ocean ID (Click to copy)"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Check className="h-3.5 w-3.5 text-[#38BDF8] shrink-0 stroke-[2.5]" />
                          <span className="text-[11px] font-medium text-[#94A3B8] shrink-0 tracking-wide">
                            AO ID:
                          </span>
                          <span className="text-[13.5px] sm:text-[14px] font-mono tabular-nums font-bold text-[#7DD3FC] tracking-[0.06em] whitespace-nowrap">
                            {artistOceanId}
                          </span>
                        </div>
                        <Copy className="h-3.5 w-3.5 text-[#7DD3FC]/80 group-hover/aoid:text-[#FFFFFF] transition-colors shrink-0" />
                      </div>
                    </div>

                    {/* 3-Panel Curated Grid: (1) Role & Seals Pedestal | (2) Auto Biography & Provenance | (3) Folio Quick Actions */}
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1.42fr)_minmax(0,0.92fr)_minmax(216px,0.88fr)] gap-3.5 items-stretch">
                      {/* Panel 1: Role, Art Discipline & Official Seals Pedestal */}
                      <div className="rounded-2xl border border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/85 px-4 py-3 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                        <div className="pb-2.5 border-b border-stone-200/75">
                          <div className="text-[17px] sm:text-[18.5px] font-bold text-[#9A4A10] tracking-[-0.015em] leading-snug">
                            Artist Ocean Seals
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2 flex-wrap">
                            <div className="text-[12px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              {isPrime && primeStatus.formattedValidThrough ? (
                                <>
                                  <span>
                                    Prime Seal Valid Through:{' '}
                                    <span className="font-semibold text-slate-800 tabular-nums">
                                      {primeStatus.formattedValidThrough}
                                    </span>
                                  </span>
                                  {primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null && (
                                    <span
                                      className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                                        primeStatus.daysRemaining <= 5
                                          ? 'text-rose-700'
                                          : 'text-[#B45309]'
                                      }`}
                                    >
                                      <span aria-hidden="true" className="text-stone-300">
                                        •
                                      </span>
                                      {primeStatus.daysRemaining === 0 ? (
                                        <span>Expires today</span>
                                      ) : (
                                        <span>
                                          {primeStatus.daysRemaining}{' '}
                                          {primeStatus.daysRemaining === 1 ? 'day' : 'days'} left to renew
                                        </span>
                                      )}
                                      {canEditCard1 && (
                                        <button
                                          type="button"
                                          onClick={() => openPrimeCheckoutModal()}
                                          className="ml-0.5 underline underline-offset-2 font-bold text-[#0B556A] hover:text-[#0E7490] cursor-pointer"
                                        >
                                          Renew
                                        </button>
                                      )}
                                    </span>
                                  )}
                                </>
                              ) : isExpiredPrime ? (
                                <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                  <span className="font-semibold text-rose-700 tabular-nums">
                                    Prime Expired: {primeStatus.formattedExpiredOn}
                                  </span>
                                  <span aria-hidden="true" className="text-stone-300">
                                    •
                                  </span>
                                  <span className="text-slate-600 font-medium">Basic Seal Active</span>
                                  {canEditCard1 && (
                                    <button
                                      type="button"
                                      onClick={() => openPrimeCheckoutModal()}
                                      className="ml-0.5 underline underline-offset-2 font-bold text-[#0B556A] hover:text-[#0E7490] cursor-pointer"
                                    >
                                      Renew Prime
                                    </button>
                                  )}
                                </span>
                              ) : (
                                <span>
                                  Expiry Date:{' '}
                                  <span className="font-semibold text-slate-700">
                                    No Expiry (Basic Seal)
                                  </span>
                                </span>
                              )}
                            </div>
                            {canEditCard1 && isArtProfessionalOrStudent && (
                              <button
                                type="button"
                                onClick={handleOpenDisciplineSwitchModal}
                                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border border-stone-300/85 bg-white hover:bg-sky-50/80 hover:border-[#0E7490]/50 text-xs font-semibold text-[#0B556A] shadow-[0_1px_1px_rgba(15,23,42,0.03)] transition-all duration-150 cursor-pointer shrink-0"
                                title="Switch Art Discipline"
                              >
                                <RefreshCw className="h-2.5 w-2.5" />
                                <span>Switch</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isIndividualSealProfile ? (
                          <div className="grid grid-cols-2 gap-3 pt-2.5 items-end">
                            {/* Left Seal: AO Verified / Verification in Progress */}
                            <button
                              type="button"
                              onClick={() => setSealInspectorModal('verified-user')}
                              className="group w-full flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]/40 rounded-xl py-0.5"
                              title={
                                isVerifiedAccount
                                  ? 'Official AO Verified Seal · Click to inspect'
                                  : 'Verification in Progress · Click to inspect'
                              }
                            >
                              <img
                                src={getSealUrl(verificationSealToUse)}
                                alt={isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress Seal'}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                                className="w-full max-w-[132px] sm:max-w-[140px] xl:max-w-[146px] aspect-square object-contain bg-transparent drop-shadow-[0_6px_12px_rgba(11,30,56,0.12)] transition-transform duration-200 ease-out group-hover:scale-[1.045] group-hover:drop-shadow-[0_10px_18px_rgba(11,30,56,0.18)] select-none pointer-events-none"
                              />
                              <span className="mt-1.5 text-xs font-semibold text-slate-700 group-hover:text-[#0B1E38] leading-tight transition-colors">
                                {isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress'}
                              </span>
                            </button>

                            {/* Right Seal: Basic Profile / Prime Profile (swaps back to Basic Seal when 1-yr Prime expires) */}
                            <div className="w-full flex flex-col items-center text-center">
                              <button
                                type="button"
                                onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                                onContextMenu={(e) => e.preventDefault()}
                                className="group w-full flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 rounded-xl py-0.5"
                                title={
                                  isPrime
                                    ? `${sealRoleLabel} Prime Seal (Valid through ${primeStatus.formattedValidThrough}) · Click to inspect`
                                    : isExpiredPrime
                                    ? `${sealRoleLabel} Basic Seal (Prime expired on ${primeStatus.formattedExpiredOn}) · Renew to restore Prime Seal`
                                    : `${sealRoleLabel} Basic Seal · Click to inspect or upgrade`
                                }
                              >
                                <div className="relative w-full max-w-[132px] sm:max-w-[140px] xl:max-w-[146px] aspect-square flex items-center justify-center bg-transparent">
                                  <img
                                    src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)}
                                    alt={isPrime ? 'Prime Profile Seal' : 'Basic Profile Seal'}
                                    draggable={false}
                                    onContextMenu={(e) => e.preventDefault()}
                                    className="w-full h-full object-contain bg-transparent drop-shadow-[0_6px_12px_rgba(11,30,56,0.12)] transition-transform duration-200 ease-out group-hover:scale-[1.045] group-hover:drop-shadow-[0_10px_18px_rgba(11,30,56,0.18)] select-none pointer-events-none"
                                  />
                                  {isPrime && (
                                    <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow-xs ring-2 ring-white">
                                      ★
                                    </span>
                                  )}
                                </div>
                                {!isExpiredPrime && !(isPrime && primeStatus.isExpiringSoon && canEditCard1) && (
                                  <span
                                    className={`mt-1.5 text-xs leading-tight transition-all duration-150 ${
                                      isPrime
                                        ? 'font-semibold text-[#92400E]'
                                        : 'inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#F59E0B]/45 px-2.5 py-0.5 font-bold text-[#92400E] shadow-[0_1px_3px_rgba(180,83,9,0.1)] group-hover:border-[#D97706] group-hover:from-[#FEF3C7] group-hover:to-[#FDE68A]'
                                    }`}
                                  >
                                    {isPrime ? (
                                      'Prime Profile'
                                    ) : (
                                      <>
                                        <Crown className="h-3 w-3 text-[#D97706] shrink-0" />
                                        <span>Upgrade to Prime</span>
                                      </>
                                    )}
                                  </span>
                                )}
                              </button>

                              {/* Renew Prime button when expired (showing Basic Seal) or expiring within 15 days */}
                              {isExpiredPrime && (
                                canEditCard1 ? (
                                  <button
                                    type="button"
                                    onClick={() => openPrimeCheckoutModal()}
                                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#D97706]/60 px-2.5 py-0.5 text-xs font-bold text-[#92400E] shadow-[0_1px_3px_rgba(180,83,9,0.12)] hover:border-[#B45309] hover:from-[#FEF3C7] hover:to-[#FDE68A] transition-all cursor-pointer"
                                    title={`Prime expired on ${primeStatus.formattedExpiredOn}. Renew for 1 year to restore Prime Seal.`}
                                  >
                                    <RefreshCw className="h-3 w-3 text-[#B45309] shrink-0" />
                                    <span>Renew Prime</span>
                                  </button>
                                ) : (
                                  <span className="mt-1.5 text-xs font-semibold text-slate-700 leading-tight">
                                    Basic Profile
                                  </span>
                                )
                              )}

                              {isPrime && primeStatus.isExpiringSoon && canEditCard1 && (
                                <button
                                  type="button"
                                  onClick={() => openPrimeCheckoutModal()}
                                  className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] border border-[#D97706]/60 px-2.5 py-0.5 text-xs font-bold text-[#92400E] shadow-[0_1px_3px_rgba(180,83,9,0.12)] hover:border-[#B45309] hover:from-[#FEF3C7] hover:to-[#FDE68A] transition-all cursor-pointer"
                                  title={`Renew Prime for 1 more year before ${primeStatus.formattedValidThrough}`}
                                >
                                  <RefreshCw className="h-3 w-3 text-[#B45309] shrink-0" />
                                  <span>Renew Prime</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 pt-2.5 border-t border-stone-200/75 text-xs text-slate-600">
                            Registered as <strong className="text-slate-900">{registeredProfileType}</strong> on Artistocean.
                          </div>
                        )}
                      </div>

                      {/* Panel 2: Editorial About School / Auto Biography Excerpt, Location & Member Since */}
                      <div className="rounded-2xl border border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/85 px-4 py-3 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.95)]">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-[13px] font-bold text-[#065F46] tracking-[-0.01em] leading-snug">
                              {isArtSchool ? 'About School' : 'Auto Biography'}
                            </h2>
                          </div>
                          <div className="mt-1.5 mb-2 h-px w-8 bg-emerald-700/25" aria-hidden="true" />
                          <p
                            onClick={handleOpenAutoBiography}
                            className="text-[12.5px] text-slate-600 leading-[1.6] line-clamp-3 cursor-pointer hover:text-slate-900 transition-colors"
                            title={isArtSchool ? 'Open About School page' : 'Open full Auto Biography page'}
                          >
                            {autoBiographySampleText
                              ? isArtSchool
                                ? autoBiographySampleText
                                : `“${autoBiographySampleText}”`
                              : isArtSchool
                              ? 'Add your Art School introduction, vision, disciplines, and teaching approach.'
                              : ''}
                          </p>
                          <button
                            type="button"
                            onClick={handleOpenAutoBiography}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold italic text-[#0B6E8C] hover:text-[#084F66] hover:underline underline-offset-2 cursor-pointer transition-colors"
                            title={isArtSchool ? 'Open About School' : 'Continue reading full Auto Biography'}
                          >
                            <span>{isArtSchool && !autoBiographySampleText ? 'Add About School' : '-Read More'}</span>
                          </button>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-stone-200/75 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-start gap-2">
                            <MapPin className="h-3.5 w-3.5 text-[#B45309] shrink-0 mt-0.5" />
                            <span className="leading-snug line-clamp-1 font-medium text-slate-700">
                              {[
                                liveCreator.locality || creator.locality,
                                liveCreator.district || creator.district,
                                liveCreator.state || creator.state,
                              ]
                                .filter(Boolean)
                                .join(', ') || 'Bengaluru Urban, Karnataka'}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                            <span className="tabular-nums text-slate-500">
                              Member since {creator.joinedAt || '2026-11-14'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Panel 3: Harmonized Stacked Folio Action Cards (Public Profile -> Music Band -> AO Mart) */}
                      <div className="md:col-span-2 xl:col-span-1 flex flex-col justify-between gap-2.5">
                        {/* 1. Public Profile Card */}
                        <button
                          type="button"
                          onClick={() => {
                            setIsFollowingPageOpen(false);
                            setActiveSecondaryTab('public-profile');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full group text-left rounded-xl px-3 py-2.5 border border-[#C7E3EC] bg-gradient-to-br from-[#F4FAFC] to-[#EBF6FA]/75 hover:border-[#7CC0D6] hover:shadow-[0_6px_16px_-8px_rgba(14,116,144,0.28)] hover:-translate-y-[1px] text-slate-900 transition-all duration-150 cursor-pointer"
                          title="Open complete non-editable system-generated Public Profile"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-[#D4EAF2] text-[#0B6E8C] shrink-0 shadow-[0_1px_2px_rgba(14,116,144,0.08)]">
                                <Globe className="h-3.5 w-3.5" />
                              </div>
                              <div className="min-w-0">
                                <span className="font-display font-bold text-[12px] text-slate-900 block leading-tight truncate">
                                  Public Profile
                                </span>
                                <span className="text-xs font-mono block leading-tight truncate text-[#0B6E8C] mt-0.5">
                                  {getPublicProfileDisplayUrl(creator)}
                                </span>
                              </div>
                            </div>
                            <span className="text-xs font-bold px-1.5 py-0.5 rounded-md uppercase tracking-[0.12em] shrink-0 bg-white/90 border border-[#C7E3EC] text-[#0B6E8C]">
                              PUBLIC
                            </span>
                          </div>
                          <div className="mt-2 pt-1.5 border-t border-[#D4EAF2]/70 flex items-center justify-between text-xs text-slate-600">
                            <span className="flex items-center gap-1 truncate">
                              <Check className="h-3 w-3 text-emerald-600 shrink-0" />
                              <span className="truncate">Non-editable · All pages unified</span>
                            </span>
                            <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 text-[#0B6E8C]" />
                          </div>
                        </button>

                        {/* 2. Music Band Card (Active Band or Create Band CTA) */}
                        {isArtist && hasCreatedBand && createdBand && (
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={handleGoToMusicBand}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') handleGoToMusicBand();
                            }}
                            className="w-full group text-left rounded-xl px-3 py-2.5 border border-[#1B355C] bg-gradient-to-br from-[#0B1E38] via-[#10294B] to-[#0D2340] hover:from-[#10294C] hover:to-[#163663] hover:shadow-[0_8px_18px_-8px_rgba(11,30,56,0.5)] hover:-translate-y-[1px] text-[#FFFFFF] onboarding-white-text ring-1 ring-inset ring-white/10 transition-all duration-150 cursor-pointer"
                            title={`Open Music Band Page for ${createdBand.name || 'Ensemble'}`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B6E8C] shrink-0 overflow-hidden shadow-xs">
                                  {createdBand.bandDetails?.bandLogo ? (
                                    <img
                                      src={createdBand.bandDetails.bandLogo}
                                      alt={createdBand.name}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    <Globe className="h-3.5 w-3.5" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-display font-bold text-[12px] text-[#FFFFFF] onboarding-white-text truncate leading-tight">
                                    {createdBand.name || 'Music Band'}
                                  </p>
                                  <p className="text-xs text-[#B8D0F2] truncate leading-tight mt-0.5">
                                    Complete System View
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-bold px-1.5 py-0.5 rounded-md uppercase tracking-[0.12em] shrink-0 bg-white/10 border border-white/15 text-[#BAE6FD]">
                                PUBLIC
                              </span>
                            </div>
                            <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between gap-1.5 text-xs">
                              <span className="flex items-center gap-1 font-medium text-[#7DD3FC] truncate">
                                <Check className="h-3 w-3 text-[#34D399] shrink-0" />
                                <span className="truncate">Official Band Pass Active</span>
                              </span>
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteBandModalOpen(true);
                                  }}
                                  className="p-0.5 rounded-md bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 transition-colors cursor-pointer"
                                  title="Delete Music Band / Ensemble"
                                  aria-label="Delete Music Band"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                                <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 text-[#7DD3FC]" />
                              </div>
                            </div>
                          </div>
                        )}

                        {canCreateBand && !hasCreatedBand && isOwnProfile && (
                          <button
                            type="button"
                            onClick={handleOpenCreateBandModal}
                            className="w-full group text-left rounded-xl px-3 py-2.5 border border-[#1B355C] bg-gradient-to-br from-[#0B1E38] via-[#10294B] to-[#0D2340] hover:from-[#10294C] hover:to-[#163663] hover:shadow-[0_8px_18px_-8px_rgba(11,30,56,0.5)] hover:-translate-y-[1px] text-[#FFFFFF] onboarding-white-text ring-1 ring-inset ring-white/10 transition-all duration-150 cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#0B6E8C] shrink-0 shadow-xs">
                                  <Music className="h-3.5 w-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-display font-bold text-[12px] text-[#FFFFFF] onboarding-white-text truncate leading-tight">
                                    Create Music Band
                                  </p>
                                  <p className="text-xs text-[#B8D0F2] truncate leading-tight mt-0.5">
                                    Launch official band pass
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#7DD3FC] group-hover:translate-x-0.5 transition-transform duration-150" />
                            </div>
                          </button>
                        )}

                        {/* 3. AO Mart Store Card */}
                        {isArtist && (isOwnProfile || myLiveMartItemsCount > 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isOwnProfile) {
                                setIsFollowingPageOpen(false);
                                setActiveSecondaryTab('ao-mart');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              } else {
                                openAOMartStorefront(liveCreator.id);
                              }
                            }}
                            className="w-full group flex items-center justify-between gap-2.5 rounded-xl border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] to-[#FAF8F4] hover:border-amber-300/90 hover:shadow-[0_6px_16px_-8px_rgba(180,83,9,0.18)] hover:-translate-y-[1px] px-3 py-2.5 text-left transition-all duration-150 cursor-pointer"
                            title={
                              isOwnProfile
                                ? myLiveMartItemsCount > 0
                                  ? `Manage your ${myLiveMartItemsCount} live AO Mart ${myLiveMartItemsCount === 1 ? 'item' : 'items'}`
                                  : 'Open My AO Mart tab to add your first artwork'
                                : `Explore ${myLiveMartItemsCount} live ${myLiveMartItemsCount === 1 ? 'item' : 'items'} on AO Mart`
                            }
                          >
                            <div className="space-y-0.5 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <img
                                  src="/assets/aistudio/ao-mart-logo_c9fdd1bb.svg"
                                  alt="AO Mart"
                                  className="h-4 w-auto object-contain block shrink-0"
                                />
                                <span
                                  className={`text-xs font-bold tabular-nums ${
                                    myLiveMartItemsCount > 0 ? 'text-[#047857]' : 'text-[#A14B0C]'
                                  }`}
                                >
                                  {myLiveMartItemsCount > 0
                                    ? `${myLiveMartItemsCount} ${myLiveMartItemsCount === 1 ? 'Item' : 'Items'} Live`
                                    : 'No Items Live'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 leading-tight line-clamp-1">
                                {isOwnProfile
                                  ? myLiveMartItemsCount > 0
                                    ? 'Manage live artworks & studio orders'
                                    : myMartListingsCount === 0
                                    ? 'Add your first artwork to sell on AO Mart'
                                    : 'Activate a listing or add artwork'
                                  : 'Curated marketplace for original artworks'}
                              </p>
                            </div>
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-stone-200/90 bg-stone-50 group-hover:bg-amber-50 group-hover:border-amber-300 text-slate-700 group-hover:text-[#9A4A10] shrink-0 transition-all duration-150 group-hover:scale-105">
                              {isOwnProfile && myLiveMartItemsCount === 0 ? (
                                <Plus className="h-3 w-3" />
                              ) : (
                                <ArrowUpRight className="h-3 w-3" />
                              )}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Editorial Utility & Social Bar */}
                  <div className="mt-4 pt-3.5 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                      {/* Clean Unboxed Archival Metric Pairs */}
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="px-1 py-0.5 text-left">
                          <span className="block text-[15px] font-bold text-[#0B1E38] leading-tight tabular-nums">
                            {followersCount.toLocaleString()}
                          </span>
                          <span className="block text-xs font-medium text-slate-500 whitespace-nowrap mt-0.5">
                            Audience / Followers
                          </span>
                        </div>

                        <div className="h-7 w-px bg-stone-200/90" aria-hidden="true" />

                        <button
                          type="button"
                          onClick={() => {
                            setIsFollowingPageOpen(true);
                            setActiveSecondaryTab('following');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="rounded-xl px-2 py-1 -my-1 hover:bg-stone-100/85 text-left transition-colors duration-150 cursor-pointer group"
                        >
                          <span className="block text-[15px] font-bold text-[#0B1E38] group-hover:text-[#0B556A] leading-tight tabular-nums transition-colors">
                            {followingCount.toLocaleString()}
                          </span>
                          <span className="block text-xs font-medium text-slate-500 group-hover:text-slate-700 whitespace-nowrap mt-0.5 transition-colors">
                            Following Artists
                          </span>
                        </button>
                      </div>

                      {/* Vertical Hairline Divider */}
                      <div className="hidden sm:block h-7 w-px bg-stone-200/90" aria-hidden="true" />

                      {/* WhatsApp Contact Button */}
                      <button
                        type="button"
                        onClick={handleWhatsAppClick}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] text-[#065F46] shadow-[0_1px_2px_rgba(5,150,105,0.06)] transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap"
                        title={canDirectContactWhatsApp ? `WhatsApp: +91 ${explorerMobile}` : 'WhatsApp Contact'}
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 text-[#059669] shrink-0" />
                        <span>WhatsApp</span>
                      </button>

                      {/* Direct User-to-User Chat Button (Prime Feature) */}
                      <button
                        type="button"
                        onClick={() => {
                          if (isOwnProfile) {
                            openDirectChatInbox();
                          } else {
                            openDirectChatWithUser(liveCreator.id);
                          }
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border shadow-[0_1px_2px_rgba(14,116,144,0.06)] transition-all duration-150 active:scale-[0.98] cursor-pointer whitespace-nowrap ${
                          isViewerPrimeForChat
                            ? 'bg-[#F0F9FF] hover:bg-[#E0F2FE] border-[#BAE6FD] text-[#0B556A]'
                            : 'bg-[#FAF8F4] hover:bg-amber-50/80 border-stone-200/95 hover:border-amber-300 text-slate-600 hover:text-[#A14B0C]'
                        }`}
                        title={
                          !currentUser
                            ? 'Sign in to use Direct Chat (Prime Feature)'
                            : !isViewerPrimeForChat
                            ? 'Prime Feature: Upgrade to Prime to initiate or participate in Direct Chat'
                            : isOwnProfile
                            ? 'Open your Direct Messages inbox'
                            : `Chat directly with ${liveCreator.artistName || creator.name}`
                        }
                        aria-label={isOwnProfile ? 'Open Direct Chat Inbox' : `Chat with ${liveCreator.artistName || creator.name}`}
                      >
                        <MessageCircle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isViewerPrimeForChat ? 'text-[#0E7490]' : 'text-slate-500'
                          }`}
                        />
                        <span>Chat</span>
                        {isViewerPrimeForChat ? (
                          isOwnProfile && directChatUnreadTotal > 0 && (
                            <span className="ml-0.5 px-1.5 py-0.2 rounded-md bg-[#0B1E38] text-[#FFFFFF] onboarding-white-text text-xs font-mono font-bold tabular-nums">
                              {directChatUnreadTotal}
                            </span>
                          )
                        ) : (
                          <Lock className="h-3 w-3 text-[#A14B0C] shrink-0" />
                        )}
                      </button>

                      {/* Social Media Icons Strip (strictly reflects channels added via My Social) */}
                      {(creatorSocials.length > 0 || isOwnProfile) && (
                        <>
                          {/* Vertical Hairline Divider */}
                          <div className="hidden sm:block h-7 w-px bg-stone-200/90" aria-hidden="true" />

                          <div className="flex items-center gap-2 flex-wrap">
                            {creatorSocials.length > 0 && (
                              <SocialIconsStrip
                                creatorSocials={creatorSocials}
                                onNavigateToSocialTab={() => {
                                  setActiveSecondaryTab('social');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                              />
                            )}
                            {isOwnProfile && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveSecondaryTab('social');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-dashed border-stone-300 bg-white/75 text-xs font-semibold text-slate-600 hover:border-[#0E7490] hover:text-[#0B556A] hover:bg-sky-50/50 transition-all duration-150 cursor-pointer whitespace-nowrap"
                                title="Choose and manage social media channels in My Social"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                <span>My Social</span>
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Far-Right Discreet Delete Profile Action */}
                    {canEditCard1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsFollowingPageOpen(false);
                          setActiveSecondaryTab('delete-profile');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="ml-auto flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-rose-600 text-slate-400 hover:text-[#FFFFFF] border border-stone-200/90 hover:border-rose-600 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 cursor-pointer shrink-0"
                        title="Delete My Profile"
                        aria-label="Delete My Profile"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Delete Music Band Confirmation Modal */}
              {deleteBandModalOpen && createdBand && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
                  <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-200 space-y-5 text-slate-900">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                          <Trash2 className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-base text-slate-900">
                            Delete Music Band / Ensemble?
                          </h3>
                          <p className="text-xs text-slate-500 truncate max-w-[220px]">
                            {createdBand.name}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDeleteBandModalOpen(false)}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Cancel and return"
                      >
                        <X className="h-5 w-5" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Are you sure you want to delete <strong className="text-slate-900">{createdBand.name}</strong>? This will permanently remove the band profile, official band pass, and associated records from your artist account. This action cannot be undone.
                    </p>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setDeleteBandModalOpen(false)}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
                      >
                        Cancel / Return
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteBand(createdBand.id);
                          setDeleteBandModalOpen(false);
                          navigateToProfile(creator.id);
                        }}
                        className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-sm transition-all cursor-pointer active:scale-95"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. SINGLE UNIFIED PROFILE EDITOR (Revealed when user clicks 'Edit Profile') */}
              {isEditingCard1 && unifiedProfileEditorCard}

              {/* 3. UNIFIED MASTER SECTION: MERGED 4 SECTIONS INTO 1 SECTION (Hidden while editing) */}
              {!isEditingCard1 && (
              <div className="rounded-[28px] border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm space-y-8">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                      style={{ backgroundColor: persona.mainColor }}
                    >
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                        Profile & Credentials Overview
                      </h2>
                      <p className="text-xs text-slate-500">
                        Unified record of personal information, art specialization, location, and verified membership credentials
                      </p>
                    </div>
                  </div>
                  {canEditCard1 && (
                    <button
                      type="button"
                      onClick={handleStartEditCard1}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 transition-colors cursor-pointer shadow-2xs shrink-0 active:scale-95"
                      title="Edit profile details"
                    >
                      <Edit3 className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
                      <span>Edit Profile</span>
                    </button>
                  )}
                </div>

                <div className="space-y-6 divide-y divide-slate-100">
                  
                  {/* SUBSECTION 1: PERSONAL & ACCOUNT INFORMATION */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: persona.mainColor }}
                        >
                          <User className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            Personal & Account Information
                          </h3>
                          <p className="text-xs text-slate-500">
                            Identity and primary contact registered on Artistocean
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs">
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Full Legal Name</span>
                        <span className="font-semibold text-slate-900">{creator.name}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Display / Moniker Name</span>
                        <span className="font-semibold text-slate-900">{creator.artistName || creator.name}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Gender</span>
                        <span className="text-slate-700">{creator.gender || 'Female'}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Entity Type</span>
                        <span className="text-slate-700">{registeredProfileType}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Email Address</span>
                        <div className="flex items-center gap-1.5 font-mono text-slate-900">
                          <span>{registeredEmail}</span>
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                            ✓ Verified
                          </span>
                        </div>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Mobile / WhatsApp</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-slate-900">
                            {canViewFullPhone
                              ? `+91 ${explorerMobile.slice(0, 5)} ${explorerMobile.slice(5)}`
                              : '+91 ••••• •••' + explorerMobile.slice(-2)}
                          </span>
                          <button
                            type="button"
                            onClick={handlePhoneClick}
                            className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                            title="Copy phone"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 text-xs text-slate-500 flex items-center justify-between">
                      <span>Account Security: Phone & Email OTP</span>
                      <span className="font-semibold text-emerald-700">● Active</span>
                    </div>
                  </div>

                  {/* SUBSECTION 2: ART SPECIALIZATION & DISCIPLINES */}
                  <div className="space-y-4 pt-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: persona.mainColor }}
                        >
                          <Palette className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            Art Specialization & Disciplines
                          </h3>
                          <p className="text-xs text-slate-500">
                            Creative practice, styles, and commissioned services
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs">
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Primary Discipline</span>
                        <span
                          className="font-bold px-2.5 py-0.5 rounded-full border text-xs"
                          style={{
                            backgroundColor: persona.badgeBg,
                            color: persona.badgeText,
                            borderColor: persona.badgeBorder,
                          }}
                        >
                          {liveCreator.primaryCategory || creator.primaryCategory || 'Visual Art'}
                        </span>
                      </div>

                      <div className="py-2.5">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-slate-500 font-medium">
                            {currentDisciplines.length > 1 ? 'All Selected Disciplines' : 'Active Discipline'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {currentDisciplines.length} discipline{currentDisciplines.length === 1 ? '' : 's'}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {currentDisciplines.map((cat) => (
                            <span
                              key={cat}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-800 text-xs font-semibold shadow-2xs"
                            >
                              <span>{cat}</span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Creative Style / Genre</span>
                        <span className="font-semibold text-slate-800">
                          {liveCreator.artStyle || creator.artStyle || 'Contemporary & Heritage Folk'}
                        </span>
                      </div>

                      {isStudent && (
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-slate-500 font-medium">Institution & Apprenticeship</span>
                          <span className="font-semibold text-slate-800">
                            Chitrakala Parishath · BFA Scholar
                          </span>
                        </div>
                      )}

                      {isArtist && (
                        <div className="py-2.5 flex items-center justify-between">
                          <span className="text-slate-500 font-medium">Professional Experience</span>
                          <span className="font-semibold text-slate-800 font-mono">
                            {liveCreator.experienceYears || creator.experienceYears || 8}+ Years
                          </span>
                        </div>
                      )}

                      <div className="py-2.5">
                        <span className="text-slate-500 font-medium block mb-1">Professional Services</span>
                        <p className="text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs leading-relaxed">
                          {liveCreator.professionalServices ||
                            creator.professionalServices ||
                            'Original studio commissions, exhibition showcases, acoustic performances, and creative advisory.'}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 text-xs text-slate-500 flex items-center justify-between">
                      <span>Inherited by Digital Visiting Card</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSecondaryTab('tools');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="font-bold hover:underline cursor-pointer"
                        style={{ color: persona.mainColor }}
                      >
                        View Visiting Card →
                      </button>
                    </div>
                  </div>

                  {/* SUBSECTION 3: LOCATION & REGIONAL CIRCLES */}
                  <div className="space-y-4 pt-6">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: persona.mainColor }}
                        >
                          <MapPin className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            Location & Regional Circles
                          </h3>
                          <p className="text-xs text-slate-500">
                            Geographic jurisdiction and assigned cultural circles
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveSecondaryTab('circles');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Globe2 className="h-3 w-3" style={{ color: persona.mainColor }} />
                        <span>View Circles</span>
                      </button>
                    </div>

                    <div className="divide-y divide-slate-100 text-xs">
                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">City / Locality</span>
                        <span className="font-semibold text-slate-900">{creator.locality || 'Indiranagar'}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">District</span>
                        <span className="font-semibold text-slate-900">{creator.district || 'Bengaluru'}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">State / Province</span>
                        <span className="font-semibold text-slate-900">{creator.state || 'Karnataka'}</span>
                      </div>

                      <div className="py-2.5 flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Country</span>
                        <span className="font-semibold text-slate-900">{creator.country || 'India'}</span>
                      </div>

                      <div className="py-2.5">
                        <span className="text-slate-500 font-medium block mb-1.5">Assigned Regional Tiers</span>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold">
                            Pan-India
                            <span className="block text-xs font-normal text-amber-700">National Guild</span>
                          </div>
                          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold">
                            State Guild
                            <span className="block text-xs font-normal text-emerald-700">Regional Arts</span>
                          </div>
                          <div
                            className="p-2 rounded-xl border font-bold"
                            style={{
                              backgroundColor: persona.badgeBg,
                              borderColor: persona.badgeBorder,
                              color: persona.badgeText,
                            }}
                          >
                            Hyperlocal
                            <span className="block text-xs font-normal opacity-85">District Hub</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-2 text-xs text-slate-500 flex items-center justify-between">
                      <span>{explorerCircles.length} Circles automatically mapped to your location</span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSecondaryTab('circles');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="font-bold hover:underline cursor-pointer"
                        style={{ color: persona.mainColor }}
                      >
                        Open Circles Hub →
                      </button>
                    </div>
                  </div>

                  {/* SUBSECTION 4: MEMBERSHIP & VERIFIED CREDENTIALS */}
                  <div className="space-y-4 pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{ backgroundColor: persona.mainColor }}
                        >
                          <ShieldCheck className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            Membership & Verified Credentials
                          </h3>
                          <p className="text-xs text-slate-500">
                            Official seals, authentication, and platform privileges
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Seal Inspection Box */}
                    <div
                      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        isPrime
                          ? 'bg-gradient-to-r from-amber-50/90 via-amber-100/50 to-amber-50/90 border-amber-300 shadow-sm'
                          : 'bg-slate-50/80 border-slate-200/90'
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="flex items-center gap-3 shrink-0">
                          {/* Primary Seal */}
                          <div
                            onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                            className="cursor-pointer transition-transform hover:scale-105 active:scale-95 relative group"
                            title={isPrime ? 'Prime Seal Active · Click to inspect' : 'Basic Seal Active · Click to inspect'}
                          >
                            <img
                              src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)}
                              alt={isPrime ? 'Prime Seal' : 'Basic Seal'}
                              className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-sm select-none"
                            />
                            {isPrime && (
                              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow-xs ring-1 ring-white">
                                ★
                              </span>
                            )}
                          </div>

                          {/* Type 1 Verification Seal (Verification in Progress / Verified) */}
                          <div
                            onClick={() => setSealInspectorModal('verified-user')}
                            className="cursor-pointer transition-transform hover:scale-105 active:scale-95 relative group"
                            title={
                              isVerifiedAccount
                                ? 'Verified User Seal · Click to inspect'
                                : 'Verification in Progress Seal · Click to inspect'
                            }
                          >
                            <img
                              src={getSealUrl(verificationSealToUse)}
                              alt={isVerifiedAccount ? 'Verified User Seal' : 'Verification in Progress Seal'}
                              className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-sm select-none"
                            />
                            <span
                              className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-white text-xs font-bold shadow-xs ring-1 ring-white ${
                                isVerifiedAccount ? 'bg-emerald-600' : 'bg-amber-500'
                              }`}
                            >
                              {isVerifiedAccount ? '✓' : '⏳'}
                            </span>
                          </div>
                        </div>

                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm sm:text-base text-slate-900">
                            {isPrime ? 'Art Explorer Prime Seal' : 'Art Explorer Basic Seal'}
                          </div>
                          <div className="text-xs text-slate-600 mt-0.5">
                            {isPrime
                              ? 'Full 1-on-1 contact & 0% booking commission active'
                              : 'Standard community access plan with basic privileges'}
                          </div>
                        </div>
                      </div>

                      {isOwnProfile && (
                        <div className="shrink-0 w-full sm:w-auto text-right">
                          {isPrime ? (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSecondaryTab('prime');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs shadow-xs transition-all cursor-pointer whitespace-nowrap"
                            >
                              <Crown className="h-3.5 w-3.5" />
                              <span>View Prime Perks</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSecondaryTab('prime');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95 whitespace-nowrap"
                            >
                              <Sparkles className="h-3.5 w-3.5" />
                              <span>Upgrade to Prime Seal (₹{PRIME_ANNUAL_PRICE})</span>
                              <span className="line-through opacity-75 font-normal">₹{PRIME_DISPLAY_PRICE}</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
              )}
            </div>
          )}
          {/* TAB 1: MY CIRCLES - REDESIGNED AO CIRCLES COMMUNITY EXPERIENCE */}
          {activeSecondaryTab === 'circles' && (
            <MyCirclesExperience
              creator={liveCreator}
              persona={persona}
              isOwnProfile={isOwnProfile}
              isExplorer={isExplorer}
              isArtSchool={isArtSchool}
              isStudent={isStudent}
              explorerCircles={explorerCircles}
              currentDisciplines={currentDisciplines}
              activeDisciplineFilter={activeDisciplineFilter}
              onChangeDisciplineFilter={setActiveDisciplineFilter}
              onRemoveDiscipline={handleRemoveDiscipline}
              onOpenAddDiscipline={() => setAddDisciplineModalOpen(true)}
              onOpenCircleFullView={navigateToCircle}
              onOpenCirclesHub={() => {
                setSelectedCircleId(null);
                setCurrentView('circles');
              }}
            />
          )}

          {/* TAB 1 (Non-Explorer): MY SHOWCASE & PORTFOLIO (Pure Showcase - No "Artists I Follow" sub-tab) */}
          {activeSecondaryTab === 'artists' && !isExplorer && (
            <div id="my-artists-section" className="space-y-8 animate-in fade-in duration-300">
              {/* UNIFIED MY SHOWCASE FOR PROFESSIONAL ARTIST, ART SCHOOL, AND ART STUDENT PROFILES */}
              {isArtist || isArtSchool || isStudent ? (
                <UnifiedShowcase
                  creator={liveCreator}
                  isOwnProfile={Boolean(currentUser && isOwnProfile)}
                />
              ) : isOtherDiscipline ? (
                <OtherShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isDesignDiscipline ? (
                <DesignShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isCraftDiscipline ? (
                <CraftShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isTheatreDiscipline ? (
                <TheatreShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isContentCreatorDiscipline ? (
                <ContentCreatorShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isDigitalITDiscipline ? (
                <DigitalITShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                />
              ) : isCheffDiscipline ? (
                <CheffShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isMakeupDiscipline ? (
                <MakeupArtistShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isFilmDiscipline ? (
                <FilmShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isDanceDiscipline ? (
                <DanceShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isWritingDiscipline ? (
                <WritingShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isPhotographyDiscipline ? (
                <PhotographyShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isVisualArtDiscipline ? (
                <VisualArtShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  isExplorer={isExplorer}
                  explorerCircles={explorerCircles}
                />
              ) : isMusicDiscipline ? (
                <MusicAlbumShowcase
                  creator={liveCreator}
                  isOwnProfile={isOwnProfile}
                  persona={persona}
                  isStudent={isStudent}
                  isArtist={isArtist}
                  explorerCircles={explorerCircles}
                />
              ) : (
                <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                        style={{
                          background: `linear-gradient(135deg, ${persona.mainColor}, ${persona.hoverColor})`,
                          boxShadow: `0 4px 12px ${persona.glow}`,
                        }}
                      >
                        <Palette className="h-6 w-6" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 tracking-tight">
                            {isStudent ? 'Studio Showcase & Apprentice Portfolio' : 'Master Portfolio & Original Works'}
                          </h2>
                          <span
                            className="text-xs font-bold px-2.5 py-0.5 rounded-full border shadow-2xs"
                            style={{
                              backgroundColor: persona.badgeBg,
                              color: persona.badgeText,
                              borderColor: persona.badgeBorder,
                            }}
                          >
                            {myCreations.length} {myCreations.length === 1 ? 'Work' : 'Works'}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                          {isStudent
                            ? 'BFA studio experiments, tempera murals, printmaking on bark paper, and botanical pigment studies'
                            : 'Original musical compositions, acoustic recordings, commissioned works, and gallery exhibitions'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      {isOwnProfile && (
                        <button
                          type="button"
                          onClick={() => setActiveModal('create-creation')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-bold transition-all shadow-md cursor-pointer active:scale-95 hover:opacity-90"
                          style={{
                            backgroundColor: persona.mainColor,
                            boxShadow: `0 4px 12px ${persona.glow}`,
                          }}
                        >
                          <Plus className="h-4 w-4" />
                          <span>Add New Creation</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveSecondaryTab('circles')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                      >
                        <Globe2 className="h-3.5 w-3.5 text-slate-600" />
                        <span>Regional Circles</span>
                      </button>
                    </div>
                  </div>

                  {/* Filter Toolbar */}
                  <div className="space-y-3.5 pt-1">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      {/* Search */}
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Search works by title, style, or medium..."
                          value={showcaseSearchQuery}
                          onChange={(e) => setShowcaseSearchQuery(e.target.value)}
                          className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/80 focus:bg-white focus:border-[#0078B8] focus:ring-2 focus:ring-[#0078B8]/10 text-xs text-slate-900 transition-all placeholder:text-slate-400"
                        />
                        {showcaseSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setShowcaseSearchQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      {/* View Mode Toggle */}
                      <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setShowcaseViewMode('grid')}
                          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                            showcaseViewMode === 'grid'
                              ? 'bg-white text-slate-900 shadow-2xs font-bold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>Grid</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowcaseViewMode('table')}
                          className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                            showcaseViewMode === 'table'
                              ? 'bg-white text-slate-900 shadow-2xs font-bold'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <List className="h-3.5 w-3.5" />
                          <span>Table</span>
                        </button>
                      </div>
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                      {['all', 'Music', 'Visual Art', 'Photography', 'Film', 'Craft', 'Dance', 'Theatre'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setShowcaseCategoryFilter(cat)}
                          className={`px-3 py-1 rounded-xl text-xs font-semibold shrink-0 transition-all cursor-pointer ${
                            showcaseCategoryFilter === cat
                              ? 'bg-cyan-600 text-white font-bold shadow-xs'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat === 'all' ? 'All Disciplines' : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Creations Display */}
                  {myCreations.filter((cr) => {
                    const matchesCategory = showcaseCategoryFilter === 'all' || cr.category === showcaseCategoryFilter;
                    const matchesQuery = !showcaseSearchQuery || cr.title.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.style.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.description.toLowerCase().includes(showcaseSearchQuery.toLowerCase());
                    return matchesCategory && matchesQuery;
                  }).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-10 text-center space-y-3">
                      <Palette className="h-10 w-10 text-slate-400 mx-auto" />
                      <h3 className="font-bold text-slate-800 text-sm">No creations found</h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        {myCreations.length === 0
                          ? 'This creator has not uploaded any creations yet. Upload your first studio artwork or composition!'
                          : 'No creations matching your current category and search filter.'}
                      </p>
                      {isOwnProfile && (
                        <button
                          type="button"
                          onClick={() => setActiveModal('create-creation')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 text-white text-xs font-bold shadow-xs hover:bg-cyan-500 transition-all cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Upload First Work</span>
                        </button>
                      )}
                    </div>
                  ) : showcaseViewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {myCreations
                        .filter((cr) => {
                          const matchesCategory = showcaseCategoryFilter === 'all' || cr.category === showcaseCategoryFilter;
                          const matchesQuery = !showcaseSearchQuery || cr.title.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.style.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.description.toLowerCase().includes(showcaseSearchQuery.toLowerCase());
                          return matchesCategory && matchesQuery;
                        })
                        .map((cr) => (
                          <div
                            key={cr.id}
                            className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-cyan-300 transition-all flex flex-col"
                          >
                            {/* Thumbnail */}
                            <div className="relative aspect-video sm:aspect-4/3 w-full overflow-hidden bg-slate-100">
                              <img
                                src={cr.mediaUrl}
                                alt={cr.title}
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                                onClick={() => setSelectedCreation(cr)}
                              />
                              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-xs font-bold">
                                {cr.mediaType === 'audio' ? '🎵 Audio' : cr.mediaType === 'video' ? '🎬 Video' : '🖼️ Visual'}
                              </span>
                              <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-cyan-600 text-white text-xs font-bold">
                                {cr.category}
                              </span>
                              {cr.mediaType === 'audio' && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleAudioToggle(cr.id);
                                  }}
                                  className="absolute bottom-2.5 right-2.5 h-9 w-9 rounded-full bg-cyan-600 text-white flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all cursor-pointer"
                                  title="Play preview track"
                                >
                                  {playingAudioId === cr.id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                                </button>
                              )}
                            </div>

                            {/* Info */}
                            <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                              <div>
                                <div className="text-xs font-mono font-bold text-cyan-700 uppercase tracking-wider">
                                  {cr.style}
                                </div>
                                <h3
                                  onClick={() => setSelectedCreation(cr)}
                                  className="font-bold text-sm text-slate-900 group-hover:text-cyan-700 transition-colors line-clamp-1 cursor-pointer mt-0.5"
                                >
                                  {cr.title}
                                </h3>
                                <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                                  {cr.description}
                                </p>
                              </div>

                              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                                <button
                                  type="button"
                                  onClick={() => toggleLikeCreation(cr.id)}
                                  className={`flex items-center gap-1.5 transition-colors cursor-pointer ${
                                    likedCreationIds.includes(cr.id)
                                      ? 'text-rose-600 font-bold'
                                      : 'text-slate-500 hover:text-rose-600'
                                  }`}
                                >
                                  <Heart className={`h-3.5 w-3.5 ${likedCreationIds.includes(cr.id) ? 'fill-rose-600' : ''}`} />
                                  <span>{(cr.likesCount || 0) + (likedCreationIds.includes(cr.id) ? 1 : 0)}</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setSelectedCreation(cr)}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-cyan-700 hover:text-cyan-800 cursor-pointer"
                                >
                                  <span>Inspect</span>
                                  <ExternalLink className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    /* Table View */
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-100/80 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                            <th className="py-2.5 px-4">Artwork / Title</th>
                            <th className="py-2.5 px-4">Category & Style</th>
                            <th className="py-2.5 px-4">Type</th>
                            <th className="py-2.5 px-4 text-center">Likes</th>
                            <th className="py-2.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {myCreations
                            .filter((cr) => {
                              const matchesCategory = showcaseCategoryFilter === 'all' || cr.category === showcaseCategoryFilter;
                              const matchesQuery = !showcaseSearchQuery || cr.title.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.style.toLowerCase().includes(showcaseSearchQuery.toLowerCase()) || cr.description.toLowerCase().includes(showcaseSearchQuery.toLowerCase());
                              return matchesCategory && matchesQuery;
                            })
                            .map((cr) => (
                              <tr key={cr.id} className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-3 px-4 flex items-center gap-3">
                                  <img
                                    src={cr.mediaUrl}
                                    alt={cr.title}
                                    className="h-10 w-10 rounded-lg object-cover shrink-0 cursor-pointer"
                                    onClick={() => setSelectedCreation(cr)}
                                  />
                                  <div className="min-w-0">
                                    <div
                                      onClick={() => setSelectedCreation(cr)}
                                      className="font-bold text-slate-900 truncate hover:text-cyan-700 cursor-pointer"
                                    >
                                      {cr.title}
                                    </div>
                                    <div className="text-xs text-slate-400 line-clamp-1">{cr.description}</div>
                                  </div>
                                </td>
                                <td className="py-3 px-4">
                                  <span className="font-semibold text-slate-800">{cr.category}</span>
                                  <span className="text-xs text-slate-400 block">{cr.style}</span>
                                </td>
                                <td className="py-3 px-4 font-mono text-xs text-slate-600">
                                  {cr.mediaType}
                                </td>
                                <td className="py-3 px-4 text-center font-bold text-slate-700">
                                  {(cr.likesCount || 0) + (likedCreationIds.includes(cr.id) ? 1 : 0)}
                                </td>
                                <td className="py-3 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedCreation(cr)}
                                    className="px-2.5 py-1 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-800 text-xs font-bold cursor-pointer"
                                  >
                                    Inspect
                                  </button>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* DEDICATED FOLLOWING ARTISTS DIRECTORY (Opened via Following snippet on Main Card) */}
          {activeSecondaryTab === 'following' && (
            <div id="following-artists-section" className="space-y-8 animate-in fade-in duration-300">
              {/* SECTION B: ARTISTS I FOLLOW */}
              <div className="ao-main-card">
                <div className="ao-card-ribbon" />
                <div className="p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200/80">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1">
                      Curated Subscriptions · Directory
                    </p>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h2
                        className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] tracking-wide"
                        style={{ fontFamily: '"Fredericka the Great", serif' }}
                      >
                        Artists I Follow
                      </h2>
                      <span className="text-stone-300 font-light">|</span>
                      <span className="text-xs font-mono tabular-nums font-bold text-[#0B1E38]">
                        {followedCreators.length} {followedCreators.length === 1 ? 'Artist' : 'Artists'}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Practitioners, troupes, and guild masters you follow for artworks, gallery exhibitions &amp; direct chats
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    {isFollowingPageOpen && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsFollowingPageOpen(false);
                          setActiveSecondaryTab(isExplorer ? 'circles' : 'artists');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="ao-btn-navy onboarding-white-text inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>Back to My Profile</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setCurrentView('discover')}
                      className="ao-btn-stone inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95"
                    >
                      <Compass className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
                      <span>Browse Directory</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsFollowingPageOpen(false);
                        setActiveSecondaryTab('circles');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                    >
                      <Globe2 className="h-3.5 w-3.5 text-slate-600" />
                      <span>Regional Circles</span>
                    </button>
                  </div>
                </div>

                {/* Search & Filter Toolbar */}
                <div className="space-y-3.5 pt-1">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    {/* Search Bar */}
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search followed artists by name, art style, category, or city..."
                        value={artistsSearchQuery}
                        onChange={(e) => setArtistsSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/80 focus:bg-white focus:border-[#0078B8] focus:ring-2 focus:ring-[#0078B8]/10 text-xs text-slate-900 transition-all placeholder:text-slate-400"
                      />
                      {artistsSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setArtistsSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                          title="Clear search"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* View Mode & Tier Filter */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Tier Filter Pills */}
                      <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setArtistsTierFilter('all')}
                          className={`px-2.5 py-1 rounded-lg transition-all ${
                            artistsTierFilter === 'all'
                              ? 'bg-white text-slate-900 font-bold shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          All ({followedCreators.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setArtistsTierFilter('prime')}
                          className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                            artistsTierFilter === 'prime'
                              ? 'bg-white text-amber-950 font-bold shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span>🔵 Prime</span>
                          <span className="text-xs text-amber-700 font-bold">
                            ({followedCreators.filter((c) => c.tier === 'prime').length})
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setArtistsTierFilter('basic')}
                          className={`px-2.5 py-1 rounded-lg transition-all flex items-center gap-1 ${
                            artistsTierFilter === 'basic'
                              ? 'bg-white text-emerald-950 font-bold shadow-2xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <span>🟢 Basic</span>
                          <span className="text-xs text-emerald-700 font-bold">
                            ({followedCreators.filter((c) => c.tier === 'basic').length})
                          </span>
                        </button>
                      </div>

                      {/* View Mode Toggle Buttons */}
                      <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => setArtistsViewMode('grid')}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                            artistsViewMode === 'grid'
                              ? 'bg-white shadow-2xs font-bold'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                          style={artistsViewMode === 'grid' ? { color: persona.mainColor } : undefined}
                          title="Grid View"
                        >
                          <LayoutGrid className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setArtistsViewMode('table')}
                          className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                            artistsViewMode === 'table'
                              ? 'bg-white shadow-2xs font-bold'
                              : 'text-slate-400 hover:text-slate-700'
                          }`}
                          style={artistsViewMode === 'table' ? { color: persona.mainColor } : undefined}
                          title="List View"
                        >
                          <List className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Discipline / Category Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
                      <Filter className="h-3 w-3" />
                      <span>Category:</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setArtistsCategoryFilter('all')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        artistsCategoryFilter === 'all'
                          ? 'text-white shadow-2xs'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      style={artistsCategoryFilter === 'all' ? { backgroundColor: persona.mainColor, color: '#ffffff' } : undefined}
                    >
                      All Disciplines ({followedCreators.length})
                    </button>
                    {Array.from(new Set(followedCreators.map((c) => c.primaryCategory))).map((cat) => {
                      const count = followedCreators.filter((c) => c.primaryCategory === cat).length;
                      const isCatActive = artistsCategoryFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setArtistsCategoryFilter(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                            isCatActive
                              ? 'text-white shadow-2xs'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                          style={isCatActive ? { backgroundColor: persona.mainColor, color: '#ffffff' } : undefined}
                        >
                          <span>{cat}</span>
                          <span
                            className={`text-xs px-1.5 py-0.2 rounded-full font-bold ${
                              isCatActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Artists Showcase Grid / List */}
                {filteredFollowedCreators.length > 0 ? (
                  artistsViewMode === 'grid' ? (
                    /* GRID VIEW */
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5 pt-2">
                      {filteredFollowedCreators.map((artist) => {
                        const artistCreations = creations.filter((cr) => cr.creatorId === artist.id);
                        const isArtistPrime = artist.tier === 'prime';
                        const aPersona = getUserPersona(artist.userType);

                        return (
                          <div
                            key={artist.id}
                            className="group rounded-2xl border border-slate-200/90 bg-white hover:shadow-lg transition-all duration-200 flex flex-col justify-between overflow-hidden"
                            style={{
                              borderTop: `3px solid ${aPersona.mainColor}`,
                            }}
                          >
                            {/* Card Body */}
                            <div className="p-5 space-y-4">
                              {/* Top Row: Avatar with Seal, Name, Moniker & Actions */}
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                                  {/* Avatar with Interactive Seal */}
                                  <div
                                    className="relative shrink-0 cursor-pointer group/avatar"
                                    onClick={() => navigateToProfile(artist.id)}
                                  >
                                    <img
                                      src={artist.avatar}
                                      alt={artist.name}
                                      className="h-20 w-20 sm:h-22 sm:w-22 rounded-2xl object-cover border-2 shadow-md group-hover/avatar:scale-[1.02] transition-all duration-200"
                                      style={{ borderColor: aPersona.cardBorder }}
                                    />
                                    {/* Visual Membership Seal Badge */}
                                    <div
                                      className="absolute -bottom-2 -right-1 cursor-pointer transition-transform hover:scale-110 active:scale-95 drop-shadow-md"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSealInspectorModal(isArtistPrime ? 'prime' : 'basic');
                                      }}
                                      title={
                                        isArtistPrime
                                          ? 'Artistocean Prime Seal · Click to inspect full 1200×1200 JPEG'
                                          : 'Artistocean Basic Seal · Click to inspect full 1200×1200 JPEG'
                                      }
                                    >
                                      <MembershipSeal
                                        tier={artist.tier}
                                        profileType={artist.profileType}
                                        userType={artist.userType}
                                        size="xs"
                                        title={isArtistPrime ? 'Prime Seal' : 'Basic Seal'}
                                      />
                                    </div>
                                  </div>

                                  {/* Identity Details */}
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <div
                                      onClick={() => navigateToProfile(artist.id)}
                                      className="cursor-pointer"
                                    >
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <h3 className="font-display font-bold text-base text-slate-900 group-hover:underline transition-colors line-clamp-1">
                                          {artist.artistName || artist.name}
                                        </h3>
                                        {artist.verificationStatus === 'verified' && (
                                          <span
                                            className="text-xs shrink-0"
                                            style={{ color: aPersona.mainColor }}
                                            title="Verified Artist"
                                          >
                                            🔵
                                          </span>
                                        )}
                                      </div>

                                      {artist.artistName && artist.name !== artist.artistName && (
                                        <p className="text-xs text-slate-500 font-medium line-clamp-1">
                                          {artist.name}
                                        </p>
                                      )}
                                    </div>

                                    {/* Category & Discipline Badge */}
                                    <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
                                      <span
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border shadow-2xs"
                                        style={{
                                          backgroundColor: aPersona.badgeBg,
                                          color: aPersona.badgeText,
                                          borderColor: aPersona.badgeBorder,
                                        }}
                                      >
                                        <span>{aPersona.icon}</span>
                                        <span>{aPersona.title}</span>
                                      </span>

                                      <span className="text-xs font-medium text-slate-500">
                                        {artist.profileType || 'Individual'}
                                      </span>
                                    </div>

                                    {/* Art Style */}
                                    <p
                                      className="text-xs font-semibold line-clamp-1 pt-0.5"
                                      style={{ color: aPersona.accentText }}
                                    >
                                      {artist.artStyle || 'Contemporary Practice'}
                                    </p>

                                    {/* Location */}
                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                      <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                                      <span className="truncate">
                                        {[artist.locality || artist.cityVillage, artist.district, artist.state]
                                          .filter(Boolean)
                                          .join(', ')}
                                      </span>
                                    </p>
                                  </div>
                                </div>

                              </div>

                              {/* Bio Excerpt */}
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {artist.bio ||
                                  'Accomplished creative practitioner blending traditional folklore with contemporary regional expressions.'}
                              </p>

                              {/* Vital Statistics Row */}
                              <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
                                <div>
                                  <span className="block text-xs font-bold text-slate-900 font-mono">
                                    {artist.stats.followersCount}
                                  </span>
                                  <span className="text-xs text-slate-500">Followers</span>
                                </div>
                                <div>
                                  <span className="block text-xs font-bold text-slate-900 font-mono">
                                    {artist.stats.creationsCount}
                                  </span>
                                  <span className="text-xs text-slate-500">Creations</span>
                                </div>
                                <div>
                                  <span className="block text-xs font-bold text-slate-900 font-mono">
                                    {artist.experienceYears ? `${artist.experienceYears}y` : 'Active'}
                                  </span>
                                  <span className="text-xs text-slate-500">Experience</span>
                                </div>
                              </div>

                              {/* Latest Artwork Thumbnails Showcase */}
                              {artistCreations.length > 0 && (
                                <div className="space-y-1.5 pt-0.5">
                                  <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
                                    <span>Latest Original Works ({artistCreations.length})</span>
                                    <span className="text-xs text-cyan-700 font-bold">Featured Drops</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    {artistCreations.slice(0, 2).map((cr) => (
                                      <div
                                        key={cr.id}
                                        onClick={() => setSelectedCreation(cr)}
                                        className="group/art relative rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100 cursor-pointer aspect-video"
                                        title={`${cr.title} · Click to view`}
                                      >
                                        <img
                                          src={cr.mediaUrl}
                                          alt={cr.title}
                                          className="h-full w-full object-cover group-hover/art:scale-105 transition-transform duration-200"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-1.5">
                                          <span className="text-xs font-bold text-white line-clamp-1 drop-shadow-sm">
                                            {cr.title}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Card Footer Actions */}
                            <div className="p-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                              {/* Following Toggle Button */}
                              <button
                                type="button"
                                onClick={() => toggleFollow(artist.id)}
                                className="group/unfollow inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-700 text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                                title="Click to manage subscription"
                              >
                                <Check className="h-3.5 w-3.5 text-emerald-600 group-hover/unfollow:hidden" />
                                <X className="h-3.5 w-3.5 text-rose-600 hidden group-hover/unfollow:inline-block" />
                                <span className="group-hover/unfollow:hidden">Following</span>
                                <span className="hidden group-hover/unfollow:inline">Unfollow</span>
                              </button>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => navigateToProfile(artist.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0078B8] hover:bg-[#00669c] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                                >
                                  <span>Profile</span>
                                  <ArrowRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    /* COMPACT TABLE / LIST VIEW */
                    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-2xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-xs">
                              <th className="py-3 px-4">Artist & Seal</th>
                              <th className="py-3 px-4">Discipline & Style</th>
                              <th className="py-3 px-4">Location</th>
                              <th className="py-3 px-4 text-center">Followers</th>
                              <th className="py-3 px-4 text-center">Creations</th>
                              <th className="py-3 px-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {filteredFollowedCreators.map((artist) => {
                              const isArtistPrime = artist.tier === 'prime';
                              const aPersona = getUserPersona(artist.userType);
                              return (
                                <tr
                                  key={artist.id}
                                  className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                                  onClick={() => navigateToProfile(artist.id)}
                                >
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center gap-3">
                                      <div className="relative shrink-0">
                                        <img
                                          src={artist.avatar}
                                          alt={artist.name}
                                          className="h-11 w-11 rounded-xl object-cover border"
                                          style={{ borderColor: aPersona.cardBorder }}
                                        />
                                        <div className="absolute -bottom-1 -right-1">
                                          <MembershipSeal
                                            tier={artist.tier}
                                            profileType={artist.profileType}
                                            userType={artist.userType}
                                            size="xs"
                                          />
                                        </div>
                                      </div>
                                      <div>
                                        <div className="flex items-center gap-1.5 font-bold text-slate-900 text-sm">
                                          <span className="hover:underline">{artist.artistName || artist.name}</span>
                                          {artist.verificationStatus === 'verified' && (
                                            <span className="text-xs" style={{ color: aPersona.mainColor }}>🔵</span>
                                          )}
                                        </div>
                                        <p className="text-xs text-slate-500 font-medium">
                                          {artist.name}
                                        </p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <span
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border mb-0.5"
                                      style={{
                                        backgroundColor: aPersona.badgeBg,
                                        color: aPersona.badgeText,
                                        borderColor: aPersona.badgeBorder,
                                      }}
                                    >
                                      <span>{aPersona.icon}</span>
                                      <span>{artist.primaryCategory}</span>
                                    </span>
                                    <div className="text-xs font-semibold line-clamp-1" style={{ color: aPersona.accentText }}>
                                      {artist.artStyle}
                                    </div>
                                  </td>
                                  <td className="py-3.5 px-4 text-slate-600 text-xs">
                                    📍 {[artist.locality, artist.state].filter(Boolean).join(', ')}
                                  </td>
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                                    {artist.stats.followersCount}
                                  </td>
                                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                                    {artist.stats.creationsCount}
                                  </td>
                                  <td
                                    className="py-3.5 px-4 text-right"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="inline-flex items-center gap-1.5 justify-end">
                                      <button
                                        type="button"
                                        onClick={() => toggleFollow(artist.id)}
                                        className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-semibold transition-all"
                                      >
                                        Following
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => navigateToProfile(artist.id)}
                                        className="px-2.5 py-1 rounded-lg text-white text-xs font-bold transition-all shadow-2xs hover:opacity-95"
                                        style={{ backgroundColor: aPersona.mainColor }}
                                      >
                                        Profile →
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                ) : followedCreators.length > 0 ? (
                  /* NO FILTER MATCHES STATE */
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 sm:p-12 text-center space-y-3">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                      <Search className="h-6 w-6" />
                    </div>
                    <h3 className="font-display font-bold text-base text-slate-800">
                      No followed artists found
                    </h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      No artists match your current search query "{artistsSearchQuery}" or category filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setArtistsSearchQuery('');
                        setArtistsCategoryFilter('all');
                        setArtistsTierFilter('all');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset Filters</span>
                    </button>
                  </div>
                ) : (
                  /* NO FOLLOWED ARTISTS EMPTY STATE */
                  <div className="rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-8 sm:p-14 text-center space-y-4">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-800 shadow-xs">
                      <Users className="h-7 w-7" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900">
                        You Haven't Followed Any Artists Yet
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                        Follow creators from your regional circles below to receive live artwork drops, event invitations, and direct messaging.
                      </p>
                    </div>
                    {recommendedUnfollowedArtists.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          recommendedUnfollowedArtists.slice(0, 5).forEach((c) => toggleFollow(c.id));
                          showToast('✨ Followed recommended regional artists!');
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0078B8] hover:bg-[#00669c] text-white text-xs font-bold transition-all shadow-md shadow-[#0078B8]/20 cursor-pointer"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Follow All Recommended Artists</span>
                      </button>
                    )}
                  </div>
                )}

                {/* RECOMMENDED REGIONAL ARTISTS TO FOLLOW SECTION */}
                {recommendedUnfollowedArtists.length > 0 && (
                  <div className="pt-6 border-t border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                          <Sparkles className="h-4 w-4" />
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-sm sm:text-base text-slate-900">
                            Discover More Regional Artists
                          </h3>
                          <p className="text-xs text-slate-500">
                            Creators and collectives from Karnataka & your assigned regional circles
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentView('discover')}
                        className="text-xs font-bold text-[#0078B8] hover:underline flex items-center gap-1"
                      >
                        <span>Explore All</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {recommendedUnfollowedArtists.slice(0, 4).map((recArtist) => (
                        <div
                          key={recArtist.id}
                          className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:border-cyan-300 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className="relative shrink-0 cursor-pointer"
                              onClick={() => navigateToProfile(recArtist.id)}
                            >
                              <img
                                src={recArtist.avatar}
                                alt={recArtist.name}
                                className="h-12 w-12 rounded-xl object-cover border border-slate-200"
                              />
                              <div className="absolute -bottom-1 -right-1">
                                <MembershipSeal
                                  tier={recArtist.tier}
                                  profileType={recArtist.profileType}
                                  userType={recArtist.userType}
                                  size="xs"
                                />
                              </div>
                            </div>
                            <div className="min-w-0 flex-1">
                              <h4
                                onClick={() => navigateToProfile(recArtist.id)}
                                className="font-display font-bold text-xs text-slate-900 hover:text-cyan-700 transition-colors truncate cursor-pointer"
                              >
                                {recArtist.artistName || recArtist.name}
                              </h4>
                              <p className="text-xs text-cyan-800 font-semibold truncate">
                                {recArtist.primaryCategory}
                              </p>
                              <p className="text-xs text-slate-400 truncate">
                                📍 {recArtist.locality || recArtist.state}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60">
                            <span className="text-xs text-slate-500 font-mono">
                              {recArtist.stats.followersCount} followers
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleFollow(recArtist.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95"
                            >
                              <Plus className="h-3 w-3 stroke-[3]" />
                              <span>Follow</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: MY PRIME (Owner only) — STANDARD MAIN CARD DESIGN SYSTEM */}
          {activeSecondaryTab === 'prime' && isOwnProfile && (
            <div id="prime-membership-section" className="space-y-5 animate-in fade-in duration-300">
              {/* 1. EXECUTIVE PRIME HERO CARD (STANDARD MAIN CARD DESIGN CSS) */}
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] via-[#FDFCFA] to-[#F7F4EE] shadow-[0_14px_38px_-22px_rgba(11,30,56,0.22),0_2px_8px_-2px_rgba(11,30,56,0.05)]">
                {/* Signature Atelier Top Accent Ribbon */}
                <div
                  className="h-[3px] w-full bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
                  aria-hidden="true"
                />

                <div className="px-4 py-4 sm:px-6 sm:py-5">
                  {/* Editorial Masthead Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-stone-200/80">
                    <h1 className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 min-w-0 leading-none">
                      <span className="fredericka-the-great-regular font-fredericka text-[26px] sm:text-[32px] xl:text-[36px] font-normal text-[#0B556A] tracking-[0.02em]">
                        My Prime
                      </span>
                      <span className="font-sans text-lg sm:text-xl font-extralight text-stone-300 select-none" aria-hidden="true">
                        |
                      </span>
                      <span className="font-sans text-sm sm:text-[15.5px] xl:text-[17px] font-semibold text-[#A14B0C] tracking-[-0.01em]">
                        {displayAccountType}
                      </span>
                      <span className="font-sans text-lg sm:text-xl font-extralight text-stone-300 select-none" aria-hidden="true">
                        |
                      </span>
                      <span
                        className={`font-sans text-sm sm:text-[15.5px] xl:text-[17px] font-medium tracking-[-0.01em] ${
                          isPrime
                            ? 'text-[#065F46]'
                            : isExpiredPrime
                            ? 'text-rose-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {isPrime
                          ? 'Prime Plan Active'
                          : isExpiredPrime
                          ? 'Prime Expired · Basic Seal Active'
                          : 'Basic Plan'}
                      </span>
                    </h1>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/95 hover:bg-stone-50 text-slate-800 border border-stone-200/95 hover:border-stone-300 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-150 cursor-pointer whitespace-nowrap"
                      >
                        <Eye className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                        <span>Inspect {isPrime ? 'Prime Seal' : 'Basic Seal'}</span>
                      </button>

                      {isPrime ? (
                        <>
                          {primeStatus.isExpiringSoon && (
                            <button
                              type="button"
                              onClick={() => openPrimeCheckoutModal()}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950 text-xs font-bold shadow-[0_6px_16px_-6px_rgba(217,119,6,0.55)] transition-all duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                            >
                              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                              <span>Renew Prime · ₹{PRIME_ANNUAL_PRICE}/yr</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openPrimeCheckoutModal()}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950 text-xs font-bold shadow-[0_6px_16px_-6px_rgba(217,119,6,0.55)] transition-all duration-150 cursor-pointer active:scale-[0.98] whitespace-nowrap"
                        >
                          {isExpiredPrime ? (
                            <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <Crown className="h-3.5 w-3.5 fill-slate-950 shrink-0" />
                          )}
                          <span>
                            {isExpiredPrime
                              ? `Renew Prime · ₹${PRIME_ANNUAL_PRICE}/yr`
                              : `Upgrade to Prime · ₹${PRIME_ANNUAL_PRICE}/yr`}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Art Student -> Professional Artist Prime Progression Banner */}
                  {isStudent && (
                    <div
                      className={`mb-4 rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isPrime
                          ? 'border-emerald-300/90 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/70'
                          : 'border-amber-300/85 bg-gradient-to-r from-amber-50/85 via-white to-stone-50/80'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                            isPrime ? 'bg-[#0B556A]' : 'bg-amber-600'
                          }`}
                        >
                          {isPrime ? <Sparkles className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-[#0B1E38]">
                            {isPrime
                              ? 'Prime Art Student Ready to Switch to Professional Artist'
                              : 'Prime Seal Required Before Switching to Professional Artist'}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                            {isPrime
                              ? 'Your Art Student Prime Seal is active. Switch to Professional Artist anytime — your migrated profile keeps its Prime Seal by default and unlocks AO Mart, Auto Biography, Official AO ID, and the complete Professional Artist Public Page.'
                              : 'Art Students with a Basic Seal cannot upgrade directly to Professional Artist. Upgrade to Art Student Prime Seal first, then switch to Professional Artist with your Prime Seal carried over automatically.'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          isPrime ? handleTriggerSwitchToProfessional() : openPrimeCheckoutModal()
                        }
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                          isPrime
                            ? 'bg-[#0B556A] hover:bg-[#084252] text-white'
                            : 'bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950'
                        }`}
                      >
                        {isPrime ? <Sparkles className="h-3.5 w-3.5" /> : <Crown className="h-3.5 w-3.5" />}
                        <span>
                          {isPrime ? 'Switch to Professional Artist' : 'Upgrade to Prime Seal'}
                        </span>
                      </button>
                    </div>
                  )}

                  {/* 3-Panel Curated Membership Overview Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-[210px_minmax(0,1.25fr)_minmax(240px,0.92fr)] gap-3.5 items-stretch">
                    {/* Panel 1: Active Seal Pedestal */}
                    <button
                      type="button"
                      onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                      onContextMenu={(e) => e.preventDefault()}
                      className="group rounded-2xl border border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/85 px-4 py-4 flex flex-col items-center justify-between text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]/40"
                      title={
                        isPrime
                          ? `${registeredUserType} Prime Seal · Valid through ${primeStatus.formattedValidThrough}`
                          : isExpiredPrime
                          ? `${registeredUserType} Basic Seal · Reverted after Prime expiry on ${primeStatus.formattedExpiredOn}`
                          : `${registeredUserType} Basic Seal · Click to inspect official credential`
                      }
                    >
                      <span className="text-xs font-semibold text-slate-500">
                        Active Tier Credential
                      </span>
                      <div className="my-2.5 flex items-center justify-center bg-transparent">
                        <img
                          src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)}
                          alt={isPrime ? `${registeredUserType} Prime Seal` : `${registeredUserType} Basic Seal`}
                          draggable={false}
                          onContextMenu={(e) => e.preventDefault()}
                          className="h-28 w-28 sm:h-32 sm:w-32 object-contain bg-transparent drop-shadow-[0_8px_16px_rgba(11,30,56,0.14)] transition-transform duration-200 ease-out group-hover:scale-[1.045] select-none pointer-events-none"
                        />
                      </div>
                      <div className="w-full pt-2.5 border-t border-stone-200/75 space-y-0.5">
                        <div className="text-xs font-bold text-[#0B1E38] leading-snug">
                          {registeredUserType} {isPrime ? 'Prime' : 'Basic'}
                        </div>
                        <div className="text-xs font-mono tabular-nums text-slate-500">
                          AO ID: {artistOceanId}
                        </div>
                      </div>
                    </button>

                    {/* Panel 2: Editorial Membership Summary & Account Provenance */}
                    <div className="rounded-2xl border border-stone-200/85 bg-white/95 px-4 py-4 sm:px-5 flex flex-col justify-between shadow-[0_1px_3px_rgba(15,23,42,0.02)]">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-[14px] font-bold text-[#0B556A] tracking-[-0.01em]">
                            Membership Overview
                          </h2>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              isPrime
                                ? 'text-[#065F46]'
                                : isExpiredPrime
                                ? 'text-rose-700'
                                : 'text-[#A14B0C]'
                            }`}
                          >
                            {isPrime ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                <span>Prime Active</span>
                              </>
                            ) : isExpiredPrime ? (
                              <>
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                                <span>Prime Expired · Basic Seal</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="h-3.5 w-3.5 text-[#A14B0C] shrink-0" />
                                <span>Standard Basic</span>
                              </>
                            )}
                          </span>
                        </div>
                        <div className="mt-1.5 mb-3 h-px w-9 bg-[#0E7490]/30" aria-hidden="true" />
                        <p className="text-[13px] text-slate-600 leading-[1.65]">
                          {isPrime
                            ? `Verified 1-year Prime membership is active for ${liveCreator.artistName || creator.name} through ${primeStatus.formattedValidThrough}. Direct Chat, WhatsApp inquiries, unmasked phone contact, 0% commission, and your official ${registeredUserType} Prime Seal remain active until annual renewal.`
                            : isExpiredPrime
                            ? `Your 1-year Prime membership expired on ${primeStatus.formattedExpiredOn}. Your account has been automatically downgraded to the Basic Plan and swapped back to the ${registeredUserType} Basic Seal. Renew for 1 year to immediately restore your Prime Seal and benefits.`
                            : `Your profile is currently active on the Basic Plan with the ${registeredUserType} Basic Seal. Every Basic to Prime upgrade is valid for 1 year (subject to annual renewal; unrenewed profiles revert to Basic along with the Basic Seal).`}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-stone-100 grid grid-cols-3 gap-3 text-left">
                        <div>
                          <span className="block text-xs font-medium text-slate-500">
                            {isPrime
                              ? 'Prime Valid Through'
                              : isExpiredPrime
                              ? 'Prime Expired On'
                              : 'Prime Validity'}
                          </span>
                          <span
                            className={`block text-xs font-bold mt-0.5 tabular-nums ${
                              isExpiredPrime
                                ? 'text-rose-700'
                                : primeStatus.isExpiringSoon
                                ? 'text-[#B45309]'
                                : 'text-[#0B1E38]'
                            }`}
                          >
                            {isPrime
                              ? primeStatus.formattedValidThrough
                              : isExpiredPrime
                              ? primeStatus.formattedExpiredOn
                              : '1 Year (Annual)'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-xs font-medium text-slate-500">
                            Platform Fee
                          </span>
                          <span className="block text-xs font-bold text-[#065F46] mt-0.5 tabular-nums">
                            {isPrime ? '0% Commission' : 'Standard'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-xs font-medium text-slate-500">
                            Verification
                          </span>
                          <span className="block text-xs font-bold text-slate-800 mt-0.5 truncate">
                            {isVerifiedAccount ? 'AO Verified' : 'In Progress'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Panel 3: Maritime Navy Annual Prime Folio Card */}
                    <div className="rounded-2xl border border-[#1B355C] bg-gradient-to-br from-[#0B1E38] via-[#10294B] to-[#0D2340] p-4 sm:p-5 text-[#FFFFFF] onboarding-white-text ring-1 ring-inset ring-white/10 shadow-[0_10px_24px_-12px_rgba(11,30,56,0.55)] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#7DD3FC]">
                            Artist Ocean Prime
                          </span>
                          <Crown className="h-4 w-4 text-[#FBBF24] shrink-0" />
                        </div>
                        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums text-[#FFFFFF] onboarding-white-text">
                            ₹{PRIME_ANNUAL_PRICE}
                          </span>
                          <span className="text-sm font-mono line-through text-[#94A3B8] tabular-nums">
                            ₹{PRIME_DISPLAY_PRICE}
                          </span>
                          <span className="text-[10px] font-bold text-[#0B1E38] bg-[#FDE68A] px-1.5 py-0.5 rounded">
                            {PRIME_DISCOUNT_PERCENT}% OFF
                          </span>
                          <span className="text-xs text-[#B8D0F2]">/ 1 year</span>
                        </div>
                        <ul className="mt-3 pt-3 border-t border-white/10 space-y-2 text-xs text-[#E2ECF8]">
                          <li className="flex items-start gap-2">
                            <Check className="h-3.5 w-3.5 text-[#34D399] shrink-0 mt-0.5" />
                            <span>Direct Chat, WhatsApp &amp; unmasked phone contact</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-3.5 w-3.5 text-[#34D399] shrink-0 mt-0.5" />
                            <span>0% commission on AO Mart &amp; studio bookings</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <Check className="h-3.5 w-3.5 text-[#34D399] shrink-0 mt-0.5" />
                            <span>Valid 1 year · Reverts to Basic Seal if unrenewed</span>
                          </li>
                        </ul>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/10 space-y-2">
                        {isPrime ? (
                          <>
                            <button
                              type="button"
                              onClick={() => openPrimeCheckoutModal()}
                              className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                                primeStatus.isExpiringSoon
                                  ? 'bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#FBBF24] text-slate-950 shadow-sm'
                                  : 'bg-white/12 hover:bg-white/20 border border-white/15 text-[#FFFFFF] onboarding-white-text'
                              }`}
                            >
                              <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                              <span>
                                {primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null
                                  ? `Renew Now (${primeStatus.daysRemaining === 0 ? 'Expires Today' : `${primeStatus.daysRemaining}d left`})`
                                  : 'Renew Early (+1 Year)'}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setSealInspectorModal('prime')}
                              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7DD3FC] hover:text-[#FFFFFF] transition-colors cursor-pointer pt-0.5"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
                              <span>Valid Through {primeStatus.formattedValidThrough}</span>
                            </button>
                          </>
                        ) : (
                          <>
                            {personalPrimeCoupons.length > 0 && (
                              <div className="rounded-xl border border-amber-300/35 bg-white/10 px-3 py-2 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#FDE68A] font-mono truncate">
                                    {personalPrimeCoupons[0].code}
                                  </div>
                                  <div className="text-xs text-[#D6E4F7]">
                                    Personal offer:{' '}
                                    {personalPrimeCoupons[0].discountType === 'percent'
                                      ? `${personalPrimeCoupons[0].discountValue}% Off`
                                      : `₹${personalPrimeCoupons[0].discountValue} Off`}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openPrimeCheckoutModal(personalPrimeCoupons[0].code)}
                                  className="px-2.5 py-1 rounded-lg bg-[#FBBF24] hover:bg-[#FCD34D] text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                                >
                                  Apply
                                </button>
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => openPrimeCheckoutModal()}
                              className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FBBF24] to-[#F59E0B] hover:from-[#FCD34D] hover:to-[#FBBF24] text-slate-950 text-xs font-bold shadow-sm transition-all duration-150 cursor-pointer active:scale-[0.98]"
                            >
                              {isExpiredPrime ? (
                                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                              ) : (
                                <Crown className="h-3.5 w-3.5 fill-slate-950 shrink-0" />
                              )}
                              <span>{isExpiredPrime ? 'Renew Prime Now (1 Year)' : 'Upgrade to Prime Now'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openPrimeCheckoutModal()}
                              className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#7DD3FC] hover:text-[#FFFFFF] transition-colors cursor-pointer pt-0.5"
                            >
                              <Ticket className="h-3.5 w-3.5 shrink-0" />
                              <span>Have a Coupon Code? Redeem at Checkout</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. SIX CORE PRIME PRIVILEGES (STANDARD MAIN CARD SHELL) */}
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] via-[#FDFCFA] to-[#F7F4EE] shadow-[0_14px_38px_-22px_rgba(11,30,56,0.18),0_2px_8px_-2px_rgba(11,30,56,0.04)]">
                <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-stone-200/80">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1E38] tracking-[-0.01em]">
                        Prime Membership Privileges
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Direct patron communication, studio visibility, and zero-commission publishing benefits
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 tabular-nums">
                      {isPrime ? '6 of 6 Active' : 'Unlock all 6 with Prime'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {[
                      {
                        title: 'Direct WhatsApp Chat',
                        description:
                          'Direct WhatsApp messaging with creators, performers, and patron circles without intermediary delays.',
                        icon: <WhatsAppIcon className="h-4 w-4 text-[#059669]" />,
                        iconBg: 'bg-[#ECFDF5] border-[#A7F3D0]/80',
                      },
                      {
                        title: 'Unmasked Telephone',
                        description:
                          'Direct verified phone calling with artist studios, galleries, and circle curators without number masking.',
                        icon: <Phone className="h-4 w-4 text-[#0B6E8C]" />,
                        iconBg: 'bg-[#F0F9FF] border-[#BAE6FD]/80',
                      },
                      {
                        title: `${registeredUserType} Prime Seal`,
                        description:
                          'Official verified Prime distinction displayed across your public profile, directory listings, and AO Mart.',
                        icon: <Crown className="h-4 w-4 text-[#B45309]" />,
                        iconBg: 'bg-[#FFFBEB] border-[#FDE68A]/90',
                      },
                      {
                        title: 'Priority Directory Ranking',
                        description:
                          'Elevated placement across national, state, and district discovery directories and curated circle feeds.',
                        icon: <Compass className="h-4 w-4 text-[#0B556A]" />,
                        iconBg: 'bg-[#F0F9FF] border-[#BAE6FD]/80',
                      },
                      {
                        title: '0% Platform Commission',
                        description:
                          'Zero transaction commission fees on patron acquisitions, AO Mart sales, and direct studio bookings.',
                        icon: <ShieldCheck className="h-4 w-4 text-[#065F46]" />,
                        iconBg: 'bg-[#ECFDF5] border-[#A7F3D0]/80',
                      },
                      {
                        title: 'Unlimited Media Showcase',
                        description:
                          'Publish unlimited high-resolution galleries, audio tracks, video reels, and curated exhibition albums.',
                        icon: <FolderPlus className="h-4 w-4 text-[#7C3AED]" />,
                        iconBg: 'bg-[#F5F3FF] border-[#DDD6FE]/80',
                      },
                    ].map((feature) => (
                      <div
                        key={feature.title}
                        className={`rounded-2xl border p-4 transition-all duration-150 flex flex-col justify-between ${
                          isPrime
                            ? 'border-emerald-200/90 bg-white/95 shadow-[0_2px_10px_-6px_rgba(6,95,70,0.16)]'
                            : 'border-stone-200/85 bg-white/95 hover:border-stone-300 hover:shadow-[0_6px_16px_-10px_rgba(11,30,56,0.14)]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${feature.iconBg}`}
                              >
                                {feature.icon}
                              </span>
                              <h3 className="text-[13px] font-bold text-[#0B1E38] truncate">
                                {feature.title}
                              </h3>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                                isPrime ? 'text-[#065F46]' : 'text-[#A14B0C]'
                              }`}
                            >
                              {isPrime ? (
                                <>
                                  <Check className="h-3 w-3 stroke-[2.5]" />
                                  <span>Active</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3 w-3" />
                                  <span>Prime</span>
                                </>
                              )}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 leading-[1.6]">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. MEMBERSHIP COMPARISON LEDGER (STANDARD MAIN CARD SHELL) */}
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] via-[#FDFCFA] to-[#F7F4EE] shadow-[0_14px_38px_-22px_rgba(11,30,56,0.18),0_2px_8px_-2px_rgba(11,30,56,0.04)]">
                <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/80">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1E38] tracking-[-0.01em]">
                        Plan Comparison Ledger
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Compare your active tier capabilities against Artist Ocean Prime
                      </p>
                    </div>
                    {!isPrime && (
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentSuccess(false);
                          setExplorerPaymentModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FFFBEB] to-[#FEF3C7] hover:from-[#FEF3C7] hover:to-[#FDE68A] border border-[#F59E0B]/50 text-[#92400E] text-xs font-bold transition-all duration-150 cursor-pointer whitespace-nowrap"
                      >
                        <Crown className="h-3.5 w-3.5 text-[#D97706]" />
                        <span>Unlock Prime · ₹{PRIME_ANNUAL_PRICE}/yr</span>
                        <span className="line-through opacity-60 font-normal">₹{PRIME_DISPLAY_PRICE}</span>
                      </button>
                    )}
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-stone-200/85 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FAF8F4] text-slate-600 font-semibold border-b border-stone-200/85">
                        <tr>
                          <th className="py-3 px-4">Privilege &amp; Feature</th>
                          <th className="py-3 px-4 text-center">Basic Plan (Free)</th>
                          <th className="py-3 px-4 text-center bg-[#FFFBF2] text-[#9A4A10] tabular-nums">
                            Prime Plan (₹{PRIME_ANNUAL_PRICE}/yr{' '}
                            <span className="line-through text-slate-400 font-normal">₹{PRIME_DISPLAY_PRICE}</span>)
                          </th>
                          <th className="py-3 px-4 text-center">Your Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-slate-700">
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Official Membership Seal
                          </td>
                          <td className="py-3 px-4 text-center text-slate-700">
                            <div className="inline-flex items-center gap-1.5 justify-center">
                              <img
                                src={getSealUrl(basicSealToUse)}
                                alt={`${registeredUserType} Basic Seal`}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                                className="h-5 w-5 object-contain bg-transparent inline select-none pointer-events-none"
                              />
                              <span className="font-medium text-slate-700">
                                {registeredUserType} Basic
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-semibold text-[#9A4A10] bg-[#FFFBF2]/60">
                            <div className="inline-flex items-center gap-1.5 justify-center">
                              <img
                                src={getSealUrl(primeSealToUse)}
                                alt={`${registeredUserType} Prime Seal`}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                                className="h-5 w-5 object-contain bg-transparent inline select-none pointer-events-none"
                              />
                              <span>{registeredUserType} Prime</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isPrime ? (
                              <span className="font-semibold text-[#92400E] inline-flex items-center gap-1">
                                <Crown className="h-3.5 w-3.5 text-[#D97706]" />
                                <span>Prime Active</span>
                              </span>
                            ) : (
                              <span className="font-semibold text-[#065F46] inline-flex items-center gap-1">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Basic Active</span>
                              </span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Direct WhatsApp Messaging
                          </td>
                          <td className="py-3 px-4 text-center text-slate-400">Masked</td>
                          <td className="py-3 px-4 text-center font-semibold text-[#9A4A10] bg-[#FFFBF2]/60">
                            Direct 1-Click WhatsApp
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isPrime ? (
                              <span className="font-semibold text-[#065F46]">Active</span>
                            ) : (
                              <span className="text-slate-400">Requires Prime</span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Direct Telephone Calling
                          </td>
                          <td className="py-3 px-4 text-center text-slate-400">Masked Numbers</td>
                          <td className="py-3 px-4 text-center font-semibold text-[#9A4A10] bg-[#FFFBF2]/60">
                            Unmasked Phone Calling
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isPrime ? (
                              <span className="font-semibold text-[#065F46]">Active</span>
                            ) : (
                              <span className="text-slate-400">Requires Prime</span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Platform Commission Fee
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500">Standard fee</td>
                          <td className="py-3 px-4 text-center font-semibold text-[#065F46] bg-[#FFFBF2]/60 tabular-nums">
                            0% Commission
                          </td>
                          <td className="py-3 px-4 text-center tabular-nums">
                            {isPrime ? (
                              <span className="font-semibold text-[#065F46]">0% Active</span>
                            ) : (
                              <span className="text-slate-500">Standard</span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Circle &amp; National Discovery
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500">Standard indexing</td>
                          <td className="py-3 px-4 text-center font-semibold text-[#9A4A10] bg-[#FFFBF2]/60">
                            Top Priority Ranking
                          </td>
                          <td className="py-3 px-4 text-center">
                            {isPrime ? (
                              <span className="font-semibold text-[#065F46]">Priority Active</span>
                            ) : (
                              <span className="text-slate-500">Standard</span>
                            )}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            Portfolio &amp; Media Storage
                          </td>
                          <td className="py-3 px-4 text-center text-slate-500 tabular-nums">
                            Up to 15 works
                          </td>
                          <td className="py-3 px-4 text-center font-semibold text-[#9A4A10] bg-[#FFFBF2]/60">
                            Unlimited Works &amp; Media
                          </td>
                          <td className="py-3 px-4 text-center tabular-nums">
                            {isPrime ? (
                              <span className="font-semibold text-[#065F46]">Unlimited</span>
                            ) : (
                              <span className="text-slate-500">15 Works</span>
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* 4. OFFICIAL CREDENTIALS & SEALS GALLERY (STANDARD MAIN CARD SHELL) */}
              <div className="relative overflow-hidden rounded-[24px] border border-stone-200/90 bg-gradient-to-br from-[#FFFFFF] via-[#FDFCFA] to-[#F7F4EE] shadow-[0_14px_38px_-22px_rgba(11,30,56,0.18),0_2px_8px_-2px_rgba(11,30,56,0.04)]">
                <div className="px-4 py-4 sm:px-6 sm:py-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200/80">
                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-[#0B1E38] tracking-[-0.01em]">
                        Official {registeredUserType} Seals
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Non-transferable credentials displayed on your Artist Ocean profile, directory listings, and AO Mart
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1E38] hover:bg-[#132C50] text-[#FFFFFF] onboarding-white-text text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#7DD3FC]" />
                      <span>Inspect Active Seal</span>
                    </button>
                  </div>

                  {/* 3 Curated Seal Pedestals */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* 1. Prime Seal Pedestal */}
                    <div
                      className={`rounded-2xl border px-5 py-5 flex flex-col justify-between text-center transition-all duration-150 group ${
                        isPrime
                          ? 'border-amber-300/95 bg-gradient-to-b from-[#FFFDF7] via-[#FCFBF8] to-[#F8F1E1]/75 shadow-[0_8px_22px_-12px_rgba(180,83,9,0.28)]'
                          : 'border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/80 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-full flex items-center justify-between text-xs pb-2.5 border-b border-stone-200/75">
                          <span className="font-semibold text-[#9A4A10]">Prime Tier</span>
                          <span className={`font-semibold ${isPrime ? 'text-[#065F46]' : 'text-slate-400'}`}>
                            {isPrime ? 'Active on Profile' : 'Upgrade Tier'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('prime')}
                          onContextMenu={(e) => e.preventDefault()}
                          className="relative h-28 w-28 sm:h-32 sm:w-32 my-4 flex items-center justify-center bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 rounded-xl"
                          title={`Click to inspect ${registeredUserType} Prime Seal`}
                        >
                          <img
                            src={getSealUrl(primeSealToUse)}
                            alt={`${registeredUserType} Prime Seal`}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain bg-transparent drop-shadow-[0_6px_14px_rgba(11,30,56,0.14)] transition-transform duration-200 ease-out group-hover:scale-[1.045] select-none pointer-events-none"
                          />
                        </button>

                        <h3 className="text-sm font-bold text-[#0B1E38]">
                          {registeredUserType} Prime Seal
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          Unlocks direct WhatsApp chat, unmasked calling, 0% platform commission, and top directory ranking.
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-stone-200/75 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('prime')}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-stone-200/95 bg-white hover:bg-stone-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#0E7490]" />
                          <span>Inspect Seal</span>
                        </button>

                        {!isPrime && (
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentSuccess(false);
                              setExplorerPaymentModalOpen(true);
                            }}
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950 text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-[0.98]"
                          >
                            <Crown className="h-3.5 w-3.5 fill-slate-950" />
                            <span>Upgrade to Prime · ₹{PRIME_ANNUAL_PRICE}</span>
                            <span className="line-through opacity-65 font-normal">₹{PRIME_DISPLAY_PRICE}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 2. Basic Seal Pedestal */}
                    <div
                      className={`rounded-2xl border px-5 py-5 flex flex-col justify-between text-center transition-all duration-150 group ${
                        !isPrime
                          ? 'border-emerald-300/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F3F8F5]/70 shadow-[0_8px_22px_-12px_rgba(6,95,70,0.18)]'
                          : 'border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/80 hover:border-stone-300'
                      }`}
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-full flex items-center justify-between text-xs pb-2.5 border-b border-stone-200/75">
                          <span className="font-semibold text-slate-700">Basic Tier</span>
                          <span className={`font-semibold ${!isPrime ? 'text-[#065F46]' : 'text-slate-400'}`}>
                            {!isPrime ? 'Active on Profile' : 'Initial Tier'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('basic')}
                          onContextMenu={(e) => e.preventDefault()}
                          className="relative h-28 w-28 sm:h-32 sm:w-32 my-4 flex items-center justify-center bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]/40 rounded-xl"
                          title={`Click to inspect ${registeredUserType} Basic Seal`}
                        >
                          <img
                            src={getSealUrl(basicSealToUse)}
                            alt={`${registeredUserType} Basic Seal`}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain bg-transparent drop-shadow-[0_6px_14px_rgba(11,30,56,0.14)] transition-transform duration-200 ease-out group-hover:scale-[1.045] select-none pointer-events-none"
                          />
                        </button>

                        <h3 className="text-sm font-bold text-[#0B1E38]">
                          {registeredUserType} Basic Seal
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          Assigned upon registration. Includes Pan-India, State, and District circle memberships and event RSVPs.
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-stone-200/75">
                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('basic')}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-stone-200/95 bg-white hover:bg-stone-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#0E7490]" />
                          <span>Inspect Seal</span>
                        </button>
                      </div>
                    </div>

                    {/* 3. Verification Seal Pedestal */}
                    <div className="rounded-2xl border border-stone-200/85 bg-gradient-to-b from-[#FFFFFF] via-[#FCFBF8] to-[#F6F3EC]/80 hover:border-stone-300 px-5 py-5 flex flex-col justify-between text-center transition-all duration-150 group">
                      <div className="flex flex-col items-center">
                        <div className="w-full flex items-center justify-between text-xs pb-2.5 border-b border-stone-200/75">
                          <span className="font-semibold text-[#0B556A]">Identity Status</span>
                          <span
                            className={`font-semibold ${
                              isVerifiedAccount ? 'text-[#065F46]' : 'text-[#A14B0C]'
                            }`}
                          >
                            {isVerifiedAccount ? 'AO Verified' : 'Under Review'}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('verified-user')}
                          onContextMenu={(e) => e.preventDefault()}
                          className="relative h-28 w-28 sm:h-32 sm:w-32 my-4 flex items-center justify-center bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7490]/40 rounded-xl"
                          title={
                            isVerifiedAccount
                              ? 'Click to inspect AO Verified Seal'
                              : 'Click to inspect Verification in Progress Seal'
                          }
                        >
                          <img
                            src={getSealUrl(verificationSealToUse)}
                            alt={
                              isVerifiedAccount
                                ? 'Artist Ocean Verified User Seal'
                                : 'Artist Ocean Verification in Progress Seal'
                            }
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain bg-transparent drop-shadow-[0_6px_14px_rgba(11,30,56,0.14)] transition-transform duration-200 ease-out group-hover:scale-[1.045] select-none pointer-events-none"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = isVerifiedAccount
                                ? VERIFIED_USER_SEAL_SVG
                                : VERIFICATION_IN_PROGRESS_SEAL_SVG;
                            }}
                          />
                        </button>

                        <h3 className="text-sm font-bold text-[#0B1E38]">
                          {isVerifiedAccount ? 'AO Verified Seal' : 'Verification in Progress'}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {isVerifiedAccount
                            ? 'Authenticated by Artist Ocean Administration. Confirms your verified identity and credentials.'
                            : 'Assigned automatically upon registration while the Artist Ocean team reviews your profile credentials.'}
                        </p>
                      </div>

                      <div className="mt-4 pt-3.5 border-t border-stone-200/75">
                        <button
                          type="button"
                          onClick={() => setSealInspectorModal('verified-user')}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-stone-200/95 bg-white hover:bg-stone-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5 text-[#0E7490]" />
                          <span>Inspect Seal</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MY SOCIAL */}
          {activeSecondaryTab === 'social' && (
            <MySocialTab
              creator={liveCreator}
              isOwnProfile={isOwnProfile}
              persona={persona}
            />
          )}

          {/* TAB 5: MY EVENTS */}
          {activeSecondaryTab === 'events' && isArtSchool && (
            <ArtSchoolEventCalendar
              school={liveCreator}
              mode="manage"
              canManage={canEditCard1}
              showToast={showToast}
            />
          )}

          {activeSecondaryTab === 'events' && !isArtSchool && (() => {
            // Calendar calculation
            const calYear = calendarMonthDate.getFullYear();
            const calMonth = calendarMonthDate.getMonth();
            const monthNames = [
              'January', 'February', 'March', 'April', 'May', 'June',
              'July', 'August', 'September', 'October', 'November', 'December'
            ];
            const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

            const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
            const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
            const daysInPrev = new Date(calYear, calMonth, 0).getDate();

            const handlePrevMonth = () => {
              setCalendarMonthDate(new Date(calYear, calMonth - 1, 1));
            };
            const handleNextMonth = () => {
              setCalendarMonthDate(new Date(calYear, calMonth + 1, 1));
            };
            const handleJumpToApril = () => {
              setCalendarMonthDate(new Date(2025, 3, 1));
              setSelectedCalendarDate(null);
            };

            const getCatBadge = (category: string) => {
              switch (category) {
                case 'Visual Art':
                  return { bg: 'bg-blue-100 text-blue-800 border-blue-200', dot: 'bg-blue-500', text: 'text-blue-700' };
                case 'Music':
                  return { bg: 'bg-purple-100 text-purple-800 border-purple-200', dot: 'bg-purple-500', text: 'text-purple-700' };
                case 'Dance':
                  return { bg: 'bg-pink-100 text-pink-800 border-pink-200', dot: 'bg-pink-500', text: 'text-pink-700' };
                case 'Theatre':
                  return { bg: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500', text: 'text-amber-700' };
                case 'Photography':
                  return { bg: 'bg-cyan-100 text-cyan-800 border-cyan-200', dot: 'bg-cyan-500', text: 'text-cyan-700' };
                case 'Craft':
                  return { bg: 'bg-orange-100 text-orange-800 border-orange-200', dot: 'bg-orange-500', text: 'text-orange-700' };
                case 'Film':
                  return { bg: 'bg-rose-100 text-rose-800 border-rose-200', dot: 'bg-rose-500', text: 'text-rose-700' };
                case 'Writing':
                  return { bg: 'bg-emerald-100 text-emerald-800 border-emerald-200', dot: 'bg-emerald-500', text: 'text-emerald-700' };
                default:
                  return { bg: 'bg-slate-100 text-slate-800 border-slate-200', dot: 'bg-slate-500', text: 'text-slate-700' };
              }
            };

            const downloadICS = (ev: ArtEvent) => {
              try {
                const rawDate = ev.date.replace(/-/g, '');
                const ics = [
                  'BEGIN:VCALENDAR',
                  'VERSION:2.0',
                  'PRODID:-//Artistocean//Art Event//EN',
                  'BEGIN:VEVENT',
                  `SUMMARY:${ev.title}`,
                  `DESCRIPTION:${ev.description.replace(/\n/g, ' ')}`,
                  `LOCATION:${ev.venue}, ${ev.location}`,
                  `DTSTART:${rawDate}T100000Z`,
                  `DTEND:${rawDate}T180000Z`,
                  'END:VEVENT',
                  'END:VCALENDAR',
                ].join('\r\n');
                const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.setAttribute('download', `${ev.title.replace(/[^a-zA-Z0-9]/g, '_')}.ics`);
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                showToast('Event added to calendar (.ics downloaded)');
              } catch {
                showToast('Calendar file generated');
              }
            };

            const getGoogleCalUrl = (ev: ArtEvent) => {
              const rawDate = ev.date.replace(/-/g, '');
              const t = encodeURIComponent(ev.title);
              const d = encodeURIComponent(`${ev.description}\n\nOrganizer: ${ev.organizerName}\nTickets: ${ev.ticketInfo || ev.price || 'Free'}`);
              const l = encodeURIComponent(`${ev.venue}, ${ev.location}`);
              return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${t}&details=${d}&location=${l}&dates=${rawDate}T100000Z/${rawDate}T180000Z`;
            };

            const handleShare = (ev: ArtEvent) => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(`${window.location.origin}/#event-${ev.id}`);
              }
              showToast(`Event link copied: "${ev.title}"`);
            };

            const formatDate = (dateStr: string) => {
              try {
                const [y, m, d] = dateStr.split('-').map(Number);
                const dt = new Date(y, m - 1, d);
                return dt.toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
              } catch {
                return dateStr;
              }
            };

            // Events filter logic
            const filteredEvents = events.filter((ev) => {
              if (eventsSearchQuery.trim()) {
                const q = eventsSearchQuery.toLowerCase();
                const match =
                  ev.title.toLowerCase().includes(q) ||
                  ev.venue.toLowerCase().includes(q) ||
                  ev.city.toLowerCase().includes(q) ||
                  ev.organizerName.toLowerCase().includes(q) ||
                  ev.description.toLowerCase().includes(q) ||
                  ev.tags?.some((t) => t.toLowerCase().includes(q));
                if (!match) return false;
              }

              if (eventsCategoryFilter !== 'all' && ev.category !== eventsCategoryFilter) {
                return false;
              }

              if (eventsCityFilter !== 'all') {
                if (eventsCityFilter === 'Online' && !ev.isVirtual) return false;
                if (eventsCityFilter !== 'Online' && ev.city !== eventsCityFilter) return false;
              }

              if (eventsScopeFilter === 'attending') {
                if (!isAttendingEvent(ev.id)) return false;
              } else if (eventsScopeFilter === 'this-month') {
                const ym = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
                if (!ev.date.startsWith(ym)) return false;
              } else if (eventsScopeFilter === 'free') {
                const isFree = ev.price?.toLowerCase() === 'free' || ev.ticketInfo?.toLowerCase().includes('free');
                if (!isFree) return false;
              } else if (eventsScopeFilter === 'virtual') {
                if (!ev.isVirtual) return false;
              }

              if (selectedCalendarDate) {
                if (ev.date !== selectedCalendarDate) return false;
              }

              return true;
            });

            const attendingEvents = events.filter((e) => isAttendingEvent(e.id));
            const availableCities = ['all', ...Array.from(new Set(events.map((e) => (e.isVirtual ? 'Online' : e.city))))];

            return (
              <div id="my-events-section" className="space-y-8 animate-in fade-in duration-300">
                {/* Main Events Container */}
                <div className="ao-main-card">
                  <div className="ao-card-ribbon" />
                  <div className="p-6 sm:p-8">
                  {/* Header Banner */}
                  <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-6 border-b border-stone-200/80">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1">
                        Exhibitions, Concerts &amp; Cultural Passes
                      </p>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2
                          className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] tracking-wide"
                          style={{ fontFamily: '"Fredericka the Great", serif' }}
                        >
                          Events Calendar &amp; Cultural Schedule
                        </h2>
                        <span className="text-stone-300 font-light">|</span>
                        <span className="text-xs font-mono tabular-nums font-bold text-[#0B1E38]">
                          {events.length} Curated Events
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        Discover regional exhibitions, classical concerts, theatre plays, and collect digital entry passes.
                      </p>
                    </div>

                    {/* View Switcher: Calendar & Schedule / All Grid / My Entry Passes */}
                    <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-[#F3EFE7] border border-stone-200/90 shrink-0 self-start xl:self-auto">
                      <button
                        type="button"
                        onClick={() => setEventsViewMode('calendar')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          eventsViewMode === 'calendar'
                            ? 'bg-[#0B1E38] text-white onboarding-white-text shadow-xs'
                            : 'text-slate-600 hover:text-[#0B1E38] hover:bg-white/70'
                        }`}
                      >
                        <CalendarDays className="h-3.5 w-3.5" />
                        <span>Calendar View</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEventsViewMode('grid')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          eventsViewMode === 'grid'
                            ? 'bg-[#0B1E38] text-white onboarding-white-text shadow-xs'
                            : 'text-slate-600 hover:text-[#0B1E38] hover:bg-white/70'
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>All Events ({events.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEventsViewMode('passes')}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          eventsViewMode === 'passes'
                            ? 'bg-[#A14B0C] text-white onboarding-white-text shadow-xs'
                            : 'text-slate-600 hover:text-[#0B1E38] hover:bg-white/70'
                        }`}
                      >
                        <Ticket className="h-3.5 w-3.5" />
                        <span>My RSVPs &amp; Passes ({attendingEvents.length})</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary Metric Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-slate-100 my-2">
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">Total Curated</span>
                      <span className="text-xl font-display font-extrabold text-slate-900">{events.length}</span>
                      <span className="text-xs text-slate-400 block mt-0.5">Exhibitions & Salons</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/70">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-800 block">Your RSVPs</span>
                      <span className="text-xl font-display font-extrabold text-amber-950">{attendingEvents.length}</span>
                      <span className="text-xs text-amber-700/80 block mt-0.5">Active Entry Passes</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200/70">
                      <span className="text-xs font-bold uppercase tracking-wider text-sky-800 block">This Month</span>
                      <span className="text-xl font-display font-extrabold text-sky-950">
                        {events.filter((e) => e.date.startsWith(`${calYear}-${String(calMonth + 1).padStart(2, '0')}`)).length}
                      </span>
                      <span className="text-xs text-sky-700/80 block mt-0.5">{monthNames[calMonth]} {calYear}</span>
                    </div>

                    <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 block">Free Admissions</span>
                      <span className="text-xl font-display font-extrabold text-emerald-950">
                        {events.filter((e) => e.price?.toLowerCase() === 'free' || e.ticketInfo?.toLowerCase().includes('free')).length}
                      </span>
                      <span className="text-xs text-emerald-700/80 block mt-0.5">Open Cultural Access</span>
                    </div>
                  </div>

                  {/* ========================================================= */}
                  {/* INTERACTIVE CALENDAR SECTION (VISIBLE IN CALENDAR VIEW)   */}
                  {/* ========================================================= */}
                  {eventsViewMode === 'calendar' && (
                    <div className="my-6 rounded-2xl border border-slate-200 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/50 p-4 sm:p-6 shadow-2xs">
                      {/* Calendar Navigation & Month Bar */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handlePrevMonth}
                            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-all cursor-pointer"
                            title="Previous Month"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>

                          <div className="flex items-center gap-2">
                            <span className="font-display font-black text-lg sm:text-xl text-slate-900 tracking-tight">
                              {monthNames[calMonth]} {calYear}
                            </span>
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                              {events.filter((e) => e.date.startsWith(`${calYear}-${String(calMonth + 1).padStart(2, '0')}`)).length} events
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={handleNextMonth}
                            className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-all cursor-pointer"
                            title="Next Month"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Quick Jump Buttons & Status */}
                        <div className="flex items-center gap-2 flex-wrap">
                          {selectedCalendarDate && (
                            <button
                              type="button"
                              onClick={() => setSelectedCalendarDate(null)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition-all cursor-pointer"
                            >
                              <X className="h-3.5 w-3.5" />
                              <span>Clear Date: {formatDate(selectedCalendarDate)}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={handleJumpToApril}
                            className="px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-all cursor-pointer"
                          >
                            Biennale Month (Apr 2025)
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCalendarMonthDate(new Date());
                              setSelectedCalendarDate(null);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-all cursor-pointer"
                          >
                            Today
                          </button>
                        </div>
                      </div>

                      {/* Day of the Week Headers */}
                      <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center">
                        {daysOfWeek.map((dayName, idx) => (
                          <div
                            key={dayName}
                            className={`py-2 text-xs sm:text-xs font-extrabold uppercase tracking-wider ${
                              idx === 0 || idx === 6 ? 'text-amber-700' : 'text-slate-500'
                            }`}
                          >
                            {dayName}
                          </div>
                        ))}
                      </div>

                      {/* Calendar Days 7x5 or 7x6 Grid */}
                      <div className="grid grid-cols-7 gap-1 sm:gap-2">
                        {/* Prev Month Padding Days */}
                        {Array.from({ length: firstDayOfWeek }).map((_, i) => {
                          const dayNum = daysInPrev - firstDayOfWeek + 1 + i;
                          return (
                            <div
                              key={`prev-${i}`}
                              className="min-h-[64px] sm:min-h-[85px] p-1.5 rounded-xl border border-slate-100 bg-slate-50/40 text-slate-300 text-xs select-none pointer-events-none"
                            >
                              <span className="font-semibold">{dayNum}</span>
                            </div>
                          );
                        })}

                        {/* Current Month Days */}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                          const dayNum = i + 1;
                          const dateString = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                          const dayEvents = events.filter((e) => e.date === dateString);
                          const isToday = dateString === new Date().toISOString().split('T')[0];
                          const isSelected = selectedCalendarDate === dateString;
                          const hasAttending = dayEvents.some((e) => isAttendingEvent(e.id));

                          return (
                            <div
                              key={dateString}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedCalendarDate(null);
                                } else {
                                  setSelectedCalendarDate(dateString);
                                }
                              }}
                              className={`group min-h-[64px] sm:min-h-[85px] p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                                isSelected
                                  ? 'border-[#0078B8] bg-sky-50 shadow-md ring-2 ring-[#0078B8]/30 scale-[1.02]'
                                  : dayEvents.length > 0
                                  ? 'border-amber-200/90 bg-white hover:border-amber-400 hover:shadow-xs'
                                  : 'border-slate-100 bg-white hover:border-slate-300'
                              } ${isToday ? 'ring-1 ring-amber-400' : ''}`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  className={`inline-flex items-center justify-center text-xs sm:text-sm font-bold h-5 w-5 sm:h-6 sm:w-6 rounded-full transition-colors ${
                                    isSelected
                                      ? 'bg-[#0078B8] text-white'
                                      : isToday
                                      ? 'bg-amber-500 text-slate-950'
                                      : dayEvents.length > 0
                                      ? 'text-slate-900 font-extrabold'
                                      : 'text-slate-600'
                                  }`}
                                >
                                  {dayNum}
                                </span>

                                {hasAttending && (
                                  <span
                                    className="p-0.5 rounded-full bg-emerald-100 text-emerald-800"
                                    title="You have an active RSVP on this date"
                                  >
                                    <Check className="h-3 w-3 stroke-[3]" />
                                  </span>
                                )}
                              </div>

                              {/* Event Badges on this day */}
                              {dayEvents.length > 0 ? (
                                <div className="mt-1 space-y-1">
                                  {dayEvents.slice(0, 2).map((ev) => {
                                    const catStyle = getCatBadge(ev.category);
                                    return (
                                      <div
                                        key={ev.id}
                                        className={`px-1.5 py-0.5 rounded-md text-xs font-semibold truncate border ${catStyle.bg} flex items-center gap-1`}
                                        title={`${ev.title} (${ev.time})`}
                                      >
                                        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${catStyle.dot}`} />
                                        <span className="truncate">{ev.title}</span>
                                      </div>
                                    );
                                  })}

                                  {dayEvents.length > 2 && (
                                    <div className="text-xs font-bold text-slate-500 pl-1">
                                      +{dayEvents.length - 2} more
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="h-4" />
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* Active Day Filter Notification Banner */}
                      {selectedCalendarDate && (
                        <div className="mt-4 p-3 rounded-xl border border-sky-200 bg-sky-50 flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="p-1 rounded-lg bg-[#0078B8] text-white">
                              <Calendar className="h-3.5 w-3.5" />
                            </span>
                            <span className="text-slate-700">
                              Filtering events for <strong className="text-slate-950 font-bold">{formatDate(selectedCalendarDate)}</strong> ({filteredEvents.length} scheduled).
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedCalendarDate(null)}
                            className="font-bold text-[#0078B8] hover:underline cursor-pointer"
                          >
                            View all month dates
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* DIGITAL TICKETS & ENTRY PASSES SHOWCASE (PASSES VIEW)    */}
                  {/* ========================================================= */}
                  {eventsViewMode === 'passes' && (
                    <div className="my-6 space-y-6">
                      <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50/70 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 shadow-xs">
                            <Ticket className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                              Your Cultural Entry Passes ({attendingEvents.length})
                            </h3>
                            <p className="text-xs text-slate-600">
                              Official Artistocean admission passes with verified patron credential seal & QR entry verification.
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setEventsViewMode('calendar')}
                          className="px-3.5 py-1.5 rounded-xl bg-[#0078B8] text-white text-xs font-bold hover:bg-[#00669c] transition-all cursor-pointer shadow-xs shrink-0"
                        >
                          + RSVP to More Events
                        </button>
                      </div>

                      {attendingEvents.length === 0 ? (
                        <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50">
                          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 mb-3">
                            <Ticket className="h-6 w-6" />
                          </div>
                          <h4 className="font-display font-bold text-base text-slate-800">
                            No Confirmed RSVPs Yet
                          </h4>
                          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                            Browse the exhibition schedule below and click "+ RSVP / Attend Event" to generate your official digital pass.
                          </p>
                          <button
                            type="button"
                            onClick={() => setEventsViewMode('calendar')}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0078B8] text-white text-xs font-bold hover:bg-[#00669c] transition-all cursor-pointer"
                          >
                            <Calendar className="h-4 w-4" />
                            <span>Browse Calendar & Events</span>
                          </button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                          {attendingEvents.map((ev) => {
                            const catStyle = getCatBadge(ev.category);
                            return (
                              <div
                                key={ev.id}
                                className="relative overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-md flex flex-col justify-between"
                              >
                                {/* Ticket Top Strip */}
                                <div className="bg-slate-900 p-3.5 text-white flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="font-display font-black text-xs tracking-wider uppercase text-amber-400">
                                      Artistocean Official Pass
                                    </span>
                                    <span className="text-xs bg-slate-800 px-2 py-0.5 rounded text-slate-300 font-mono">
                                      #AO-2025-{ev.id.slice(-4).toUpperCase()}
                                    </span>
                                  </div>
                                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                                    <Check className="h-3 w-3 stroke-[3]" /> Confirmed
                                  </span>
                                </div>

                                {/* Ticket Body */}
                                <div className="p-4 sm:p-5 space-y-3.5">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md border ${catStyle.bg}`}>
                                        {ev.category}
                                      </span>
                                      <h4 className="font-display font-bold text-base text-slate-900 mt-1 leading-snug">
                                        {ev.title}
                                      </h4>
                                      <span className="text-xs text-slate-500 block mt-0.5">
                                        Organized by <strong>{ev.organizerName}</strong>
                                      </span>
                                    </div>

                                    {/* QR Code Placeholder Graphic */}
                                    <div
                                      onClick={() => setSelectedTicketPassModal(ev)}
                                      className="p-1.5 rounded-xl border border-slate-200 bg-slate-50 shrink-0 text-center cursor-pointer hover:bg-slate-100 transition-colors"
                                      title="Click to view full pass"
                                    >
                                      <QrCode className="h-10 w-10 text-slate-900" />
                                      <span className="text-xs font-mono text-slate-500 block mt-0.5">TAP PASS</span>
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100 text-slate-600">
                                    <div>
                                      <span className="text-xs uppercase font-bold text-slate-400 block">Date & Time</span>
                                      <span className="font-semibold text-slate-800">{formatDate(ev.date)}</span>
                                      <span className="text-xs text-slate-500 block">{ev.time}</span>
                                    </div>
                                    <div>
                                      <span className="text-xs uppercase font-bold text-slate-400 block">Venue</span>
                                      <span className="font-semibold text-slate-800 truncate block">{ev.venue}</span>
                                      <span className="text-xs text-slate-500 block">{ev.city}</span>
                                    </div>
                                  </div>

                                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                      <User className="h-3.5 w-3.5 text-slate-400" />
                                      <span className="font-medium text-slate-700">
                                        Passholder: <strong>{creator.name}</strong> ({creator.userType})
                                      </span>
                                    </div>
                                    <span className="font-bold text-emerald-700">{ev.price || 'Free Entry'}</span>
                                  </div>
                                </div>

                                {/* Ticket Perforated Divider */}
                                <div className="relative border-t-2 border-dashed border-slate-200">
                                  <div className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-slate-50 border border-slate-200" />
                                  <div className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-slate-50 border border-slate-200" />
                                </div>

                                {/* Ticket Bottom Controls */}
                                <div className="p-3.5 bg-slate-50 flex items-center justify-between gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTicketPassModal(ev)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                    <span>Inspect Pass</span>
                                  </button>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => downloadICS(ev)}
                                      className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                                      title="Download .ics Calendar File"
                                    >
                                      <Download className="h-4 w-4" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => toggleAttendEvent(ev.id)}
                                      className="px-2.5 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors cursor-pointer"
                                    >
                                      Cancel RSVP
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ========================================================= */}
                  {/* SEARCH & FILTER TOOLBAR                                   */}
                  {/* ========================================================= */}
                  <div className="space-y-3.5 pt-4 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      {/* Search Bar */}
                      <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                          type="text"
                          value={eventsSearchQuery}
                          onChange={(e) => setEventsSearchQuery(e.target.value)}
                          placeholder="Search exhibitions, concerts, venues, cities or artists..."
                          className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#0078B8] focus:bg-white transition-colors"
                        />
                        {eventsSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setEventsSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {/* City Filter */}
                      <div className="relative shrink-0 sm:w-44">
                        <select
                          value={eventsCityFilter}
                          onChange={(e) => setEventsCityFilter(e.target.value)}
                          aria-label="Filter events by city or location"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#0078B8] focus:bg-white transition-colors cursor-pointer"
                        >
                          <option value="all">📍 All Cities</option>
                          {availableCities
                            .filter((c) => c !== 'all')
                            .map((c) => (
                              <option key={c} value={c}>
                                {c === 'Online' ? '🌐 Online Streams' : `📍 ${c}`}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    {/* Scope Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { id: 'all' as const, label: 'All Events', count: events.length },
                        { id: 'attending' as const, label: 'My RSVPs', count: attendingEvents.length },
                        {
                          id: 'this-month' as const,
                          label: `${monthNames[calMonth]} Events`,
                          count: events.filter((e) => e.date.startsWith(`${calYear}-${String(calMonth + 1).padStart(2, '0')}`)).length,
                        },
                        {
                          id: 'free' as const,
                          label: 'Free Entry',
                          count: events.filter((e) => e.price?.toLowerCase() === 'free' || e.ticketInfo?.toLowerCase().includes('free')).length,
                        },
                        {
                          id: 'virtual' as const,
                          label: 'Online / Virtual',
                          count: events.filter((e) => e.isVirtual).length,
                        },
                      ].map((scope) => {
                        const active = eventsScopeFilter === scope.id;
                        return (
                          <button
                            key={scope.id}
                            type="button"
                            onClick={() => setEventsScopeFilter(scope.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                              active
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                            }`}
                          >
                            <span>{scope.label}</span>
                            <span
                              className={`text-xs px-1.5 py-0.2 rounded-full ${
                                active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {scope.count}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Category Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { id: 'all', label: 'All Disciplines' },
                        { id: 'Visual Art', label: '🎨 Visual Art' },
                        { id: 'Music', label: '🎵 Music' },
                        { id: 'Dance', label: '💃 Dance' },
                        { id: 'Theatre', label: '🎭 Theatre' },
                        { id: 'Photography', label: '📷 Photography' },
                        { id: 'Craft', label: '🏺 Craft' },
                        { id: 'Film', label: '🎬 Film' },
                        { id: 'Writing', label: '✍️ Writing' },
                      ].map((cat) => {
                        const active = eventsCategoryFilter === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setEventsCategoryFilter(cat.id)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0078B8] text-white shadow-xs'
                                : 'bg-slate-50 text-slate-600 border border-slate-200/80 hover:border-slate-300 hover:text-slate-900'
                            }`}
                          >
                            {cat.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active filters summary */}
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 mt-3">
                    <div>
                      Showing <strong className="text-slate-900 font-bold">{filteredEvents.length}</strong> event{filteredEvents.length === 1 ? '' : 's'}
                      {selectedCalendarDate && ` on ${formatDate(selectedCalendarDate)}`}
                      {eventsCategoryFilter !== 'all' && ` · ${eventsCategoryFilter}`}
                      {eventsCityFilter !== 'all' && ` · ${eventsCityFilter}`}
                    </div>

                    {(eventsSearchQuery || eventsCategoryFilter !== 'all' || eventsCityFilter !== 'all' || eventsScopeFilter !== 'all' || selectedCalendarDate) && (
                      <button
                        type="button"
                        onClick={() => {
                          setEventsSearchQuery('');
                          setEventsCategoryFilter('all');
                          setEventsCityFilter('all');
                          setEventsScopeFilter('all');
                          setSelectedCalendarDate(null);
                        }}
                        className="text-[#0078B8] font-bold hover:underline cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    )}
                  </div>
                </div>

                {/* ========================================================= */}
                {/* EVENTS SCHEDULE LIST & CARDS GRID                        */}
                {/* ========================================================= */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                      {selectedCalendarDate
                        ? `Events on ${formatDate(selectedCalendarDate)}`
                        : eventsScopeFilter === 'attending'
                        ? 'Your Attending Event RSVPs'
                        : 'Curated Cultural Schedule'}
                    </h3>

                    <span className="text-xs font-semibold text-slate-500">
                      {filteredEvents.length} events listed
                    </span>
                  </div>

                  {filteredEvents.length === 0 ? (
                    <div className="p-12 text-center rounded-3xl border border-dashed border-slate-300 bg-white shadow-xs">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <h4 className="font-display font-bold text-base text-slate-800">
                        No events found matching your criteria
                      </h4>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
                        Try adjusting your search query, switching months in the calendar, or resetting discipline filters.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEventsSearchQuery('');
                          setEventsCategoryFilter('all');
                          setEventsCityFilter('all');
                          setEventsScopeFilter('all');
                          setSelectedCalendarDate(null);
                          setCalendarMonthDate(new Date(2025, 3, 1));
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Reset Filters & Jump to Biennale
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {filteredEvents.map((ev) => {
                        const isAttending = isAttendingEvent(ev.id);
                        const catStyle = getCatBadge(ev.category);
                        const [y, m, d] = ev.date.split('-');
                        const monthNameShort = monthNames[Number(m) - 1].slice(0, 3).toUpperCase();

                        return (
                          <div
                            key={ev.id}
                            className={`group/card rounded-3xl border transition-all duration-200 bg-white flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-lg ${
                              isAttending ? 'border-emerald-300 ring-1 ring-emerald-300/50' : 'border-slate-200/90 hover:border-slate-300'
                            }`}
                          >
                            {/* Card Media Header */}
                            <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100">
                              <img
                                src={ev.coverImage}
                                alt={ev.title}
                                className="h-full w-full object-cover group-hover/card:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

                              {/* Date Ribbon Badge */}
                              <div className="absolute top-3 left-3 flex flex-col items-center justify-center rounded-2xl bg-white/95 backdrop-blur-md px-2.5 py-1.5 text-center shadow-md border border-white/60">
                                <span className="text-xs font-black uppercase text-rose-600 tracking-wider">
                                  {monthNameShort}
                                </span>
                                <span className="text-lg font-display font-black text-slate-900 leading-none">
                                  {d}
                                </span>
                              </div>

                              {/* Category Badge & Virtual Pill */}
                              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                                {ev.isVirtual ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-violet-900/90 text-white backdrop-blur-md border border-violet-400/40">
                                    <Radio className="h-2.5 w-2.5 animate-pulse" /> Virtual
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-slate-900/80 text-white backdrop-blur-md">
                                    📍 In-Person
                                  </span>
                                )}

                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold backdrop-blur-md shadow-xs ${catStyle.bg}`}>
                                  {ev.category}
                                </span>
                              </div>

                              {/* Organizer Floating Strip */}
                              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
                                <div
                                  onClick={() => ev.organizerId && navigateToProfile(ev.organizerId)}
                                  className="flex items-center gap-2 cursor-pointer hover:underline"
                                  title="View Organizer Profile"
                                >
                                  <img
                                    src={ev.organizerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                                    alt=""
                                    className="h-6 w-6 rounded-full object-cover ring-2 ring-white/60"
                                  />
                                  <span className="font-semibold text-xs drop-shadow-sm truncate max-w-[170px]">
                                    {ev.organizerName}
                                  </span>
                                </div>

                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-black/40 backdrop-blur-md text-amber-300">
                                  {ev.price || 'Free'}
                                </span>
                              </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                              <div>
                                <h4
                                  onClick={() => setSelectedEventModal(ev)}
                                  className="font-display font-extrabold text-base text-slate-900 hover:text-[#0078B8] transition-colors cursor-pointer leading-snug line-clamp-2"
                                >
                                  {ev.title}
                                </h4>

                                <div className="space-y-1 mt-2.5 text-xs text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <Clock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                                    <span>{ev.time}</span>
                                  </div>

                                  <div className="flex items-start gap-2">
                                    <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0 mt-0.5" />
                                    <span className="line-clamp-1">
                                      {ev.venue}, <strong>{ev.city}</strong>
                                    </span>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                                  {ev.description}
                                </p>
                              </div>

                              {/* Tags */}
                              {ev.tags && ev.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1 pt-2 border-t border-slate-100">
                                  {ev.tags.slice(0, 3).map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md"
                                    >
                                      #{tag}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Attendees strip */}
                              <div className="flex items-center justify-between text-xs pt-1 text-slate-500">
                                <div className="flex items-center gap-1.5">
                                  <Users className="h-3.5 w-3.5 text-slate-400" />
                                  <span>{ev.attendeesCount} attending</span>
                                </div>

                                {isAttending && (
                                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    ✓ Attending
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Card Footer Actions */}
                            <div className="p-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                              {/* RSVP Toggle Button */}
                              {isAttending ? (
                                <div className="flex items-center gap-1.5 flex-1">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedTicketPassModal(ev)}
                                    className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                                  >
                                    <Ticket className="h-3.5 w-3.5" />
                                    <span>Entry Pass</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => toggleAttendEvent(ev.id)}
                                    className="p-2 rounded-xl border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-400 transition-colors cursor-pointer"
                                    title="Cancel RSVP"
                                  >
                                    <X className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => toggleAttendEvent(ev.id)}
                                  className="flex-1 py-2 px-3 rounded-xl bg-[#0078B8] hover:bg-[#00669c] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer active:scale-98"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>RSVP / Attend</span>
                                </button>
                              )}

                              {/* Secondary Actions: Details, Add to Calendar, Share */}
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedEventModal(ev)}
                                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                                  title="View full event details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => downloadICS(ev)}
                                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                                  title="Add to iCal / Calendar"
                                >
                                  <CalendarPlus className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleShare(ev)}
                                  className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                                  title="Share event link"
                                >
                                  <Share2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* TAB 6: MY TOOLS */}
          {activeSecondaryTab === 'tools' && (
            <div id="my-tools-section" className="space-y-8 animate-in fade-in duration-300">
              {/* 1. DIGITAL VISITING CARD & BUSINESS CARD STUDIO */}
              <DigitalVisitingCardTool
                creator={liveCreator}
                isOwnProfile={isOwnProfile}
                persona={persona}
                registeredUserType={registeredUserType}
                isArtist={isArtist}
                isStudent={isStudent}
                isExplorer={isExplorer}
                isPrime={isPrime}
                currentDisciplines={currentDisciplines}
                creatorSocials={creatorSocials}
                explorerMobile={explorerMobile}
                showToast={showToast}
              />

              {/* 2. Persona Specialized Suite Tools (For Students & Explorers) */}
              {!isArtist && (
                <div className="ao-main-card">
                  <div className="ao-card-ribbon" />
                  <div className="p-6 sm:p-8 space-y-8">
                  {/* Header */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-stone-200/80">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1">
                        {registeredUserType} Studio Kit
                      </p>
                      <h2
                        className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] tracking-wide"
                        style={{ fontFamily: '"Fredericka the Great", serif' }}
                      >
                        {isStudent
                          ? 'Academic Apprentice Suite & Student Tools'
                          : 'Patron Discovery & Cultural Collector Tools'}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1">
                        {isStudent
                          ? 'Curriculum syllabus trackers, 1-on-1 mentor critiques, studio logbooks, and classical reference studies'
                          : 'Heritage art radar, curation wishlist folders, digital certificate vault, and regional travel logs'}
                      </p>
                    </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSecondaryTab('profile');
                        setTimeout(() => {
                          const el = document.getElementById('onboarding-credentials-section');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }, 100);
                      }}
                      className="ao-btn-stone inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      <User className="h-3.5 w-3.5 text-[#0B556A]" />
                      <span>My Details & KYC</span>
                    </button>
                  </div>
                </div>

                {/* SUITE CONTENT BASED ON USER PERSONA */}
                {isStudent ? (
                  /* ======================================================== */
                  /* ART STUDENT TOOLS: ACADEMIC APPRENTICE SUITE             */
                  /* ======================================================== */
                  <div className="space-y-6">
                    {/* Section 1: Syllabus & Studio Submissions */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-cyan-700" />
                          <span>Curriculum Modules & Studio Submissions (BFA Painting)</span>
                        </h3>
                        <span className="text-xs font-mono text-cyan-800 font-bold bg-cyan-50 px-2 py-0.5 rounded border border-cyan-200">
                          Semester 4 / Year 2
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                          {
                            title: 'Tempera Murals & Binders',
                            credits: '4 Credits',
                            status: 'Approved',
                            statusColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
                            desc: 'Egg yolk emulsion on wild mulberry bark paper with natural gum arabic.',
                          },
                          {
                            title: 'Lithography on Limestone',
                            credits: '3 Credits',
                            status: 'In Review',
                            statusColor: 'bg-amber-50 text-amber-800 border-amber-200',
                            desc: 'Hand-pulled prints analyzing botanical leaf geometry and natural dyes.',
                          },
                          {
                            title: 'Botanical Pigment Extraction',
                            credits: '3 Credits',
                            status: 'Submitted',
                            statusColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
                            desc: 'Testing indigo fermentation, pomegranate rind yellow, and madder root red.',
                          },
                          {
                            title: 'Classical Proportions & Gesso',
                            credits: '2 Credits',
                            status: 'Active Study',
                            statusColor: 'bg-indigo-50 text-indigo-800 border-indigo-200',
                            desc: 'Traditional Mysore gesso relief modeling with 24kt gold foil gilding.',
                          },
                        ].map((mod, i) => (
                          <div key={i} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-cyan-300 transition-all shadow-2xs space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono text-slate-500 font-bold">{mod.credits}</span>
                              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${mod.statusColor}`}>
                                {mod.status}
                              </span>
                            </div>
                            <h4 className="font-bold text-xs text-slate-900 leading-snug">{mod.title}</h4>
                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{mod.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 2: Mentor Consultation Request Desk */}
                    <div className="p-5 sm:p-6 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/40 via-white to-cyan-50/30 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                            <GraduationCap className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-900">
                              Master Mentor Consultation & Critique Desk
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Request 1-on-1 portfolio review and technique critique from senior practitioners
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-800 bg-indigo-100 px-2.5 py-1 rounded-full border border-indigo-200 w-fit">
                          <span>Faculty Mentor: Prof. Anand Murthy</span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Critique Focus Area</label>
                          <select className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-indigo-500">
                            <option>Tempera Pigment Durability & Glazing</option>
                            <option>Limestone Lithography Contrast Balance</option>
                            <option>Portfolio Curation for Gallery Shows</option>
                            <option>Traditional Mysore Gesso Restoration</option>
                          </select>
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Target Consultation Week</label>
                          <select className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-indigo-500">
                            <option>Next Available Session (Friday 4:00 PM)</option>
                            <option>Mid-Term Evaluation (Next Month)</option>
                            <option>Exhibition Pre-Jury Review</option>
                          </select>
                        </div>

                        <div className="flex items-end">
                          <button
                            type="button"
                            onClick={() => showToast('✨ Mentor critique session requested! Notification sent to faculty mentor.')}
                            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all cursor-pointer active:scale-95 text-center"
                          >
                            Book Critique Session
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Studio Practice Logbook */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <h4 className="font-bold text-xs text-slate-900 flex items-center gap-2">
                          <Clock className="h-4 w-4 text-cyan-700" />
                          <span>Weekly Studio Practice Log (18.5 / 24 hrs logged)</span>
                        </h4>
                        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-cyan-600 h-2 rounded-full" style={{ width: '77%' }} />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs pt-1">
                          <div className="p-2 rounded-xl bg-white border border-slate-200">
                            <span className="font-mono font-bold text-slate-900 block">6.5 hrs</span>
                            <span className="text-xs text-slate-500">Tempera Studio</span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-slate-200">
                            <span className="font-mono font-bold text-slate-900 block">7.0 hrs</span>
                            <span className="text-xs text-slate-500">Lithography</span>
                          </div>
                          <div className="p-2 rounded-xl bg-white border border-slate-200">
                            <span className="font-mono font-bold text-slate-900 block">5.0 hrs</span>
                            <span className="text-xs text-slate-500">Natural Dyes</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                        <h4 className="font-bold text-xs text-slate-900 flex items-center gap-2">
                          <Award className="h-4 w-4 text-amber-600" />
                          <span>Student Accomplishments & Awards</span>
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="font-bold text-slate-900 block">CKP Annual Student Showcase 2024</span>
                              <span className="text-xs text-slate-500">First Prize in Lithographic Printmaking</span>
                            </div>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Gold</span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="font-bold text-slate-900 block">Karnataka State Youth Kala Award</span>
                              <span className="text-xs text-slate-500">Special Mention for Heritage Pigment Studies</span>
                            </div>
                            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">Certificate</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* ======================================================== */
                  /* ART EXPLORER TOOLS: PATRON DISCOVERY & COLLECTOR SUITE   */
                  /* ======================================================== */
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-cyan-300 hover:shadow-md transition-all space-y-2.5">
                        <div className="h-10 w-10 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                          <Compass className="h-5 w-5" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-900">Heritage Art Radar</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Discover classical and folk art traditions across Karnataka, India, and verified regional master workshops.
                        </p>
                        <button
                          type="button"
                          onClick={() => setCurrentView('discover')}
                          className="pt-2 text-xs font-bold text-cyan-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Explore Radar</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-cyan-300 hover:shadow-md transition-all space-y-2.5">
                        <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                          <FolderPlus className="h-5 w-5" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-900">Curation Wishlists & Vault</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Curate private inspiration boards, bookmarked creations, and certificates of authenticity for acquired works.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSecondaryTab('artists')}
                          className="pt-2 text-xs font-bold text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>View Vault</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-cyan-300 hover:shadow-md transition-all space-y-2.5">
                        <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                          <Globe2 className="h-5 w-5" />
                        </div>
                        <h4 className="font-bold text-sm text-slate-900">Regional Guild Directory</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          Direct connections to artisan clusters in your 3 regional circles (National, State, and District).
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveSecondaryTab('circles')}
                          className="pt-2 text-xs font-bold text-indigo-700 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <span>Open Guilds</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>
        )}

          {/* TAB 7: MY CREDENTIALS & INLINE PROFILE EDITOR */}
          {activeSecondaryTab === 'profile' && (
            <div
              id="onboarding-credentials-section"
              className="space-y-8 animate-in fade-in duration-300"
            >
              {/* Onboarding Credentials Container (Moved from Top Card) */}
              <div className="ao-main-card">
                <div className="ao-card-ribbon" />
                <div className="p-6 sm:p-8 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-stone-200/80">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C] mb-1">
                      Verified Registry Record · All Fields Authenticated
                    </p>
                    <h2
                      className="fredericka-the-great-regular font-fredericka text-2xl sm:text-3xl text-[#0B556A] tracking-wide"
                      style={{ fontFamily: '"Fredericka the Great", serif' }}
                    >
                      Onboarding Credentials &amp; Verified Identity
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">
                      Official registration parameters, KYC profile data, and platform authorization credentials
                    </p>
                  </div>

                  {/* Actions & View Mode Toggle */}
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {/* View mode toggle: Simple Table vs Alt Text Summary */}
                    <div className="flex items-center gap-1 bg-[#F3EFE7] p-1 rounded-xl border border-stone-200/90 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setCredentialsViewMode('table')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          credentialsViewMode === 'table'
                            ? 'bg-white text-[#0B1E38] shadow-2xs font-bold'
                            : 'text-slate-600 hover:text-[#0B1E38]'
                        }`}
                      >
                        Table View
                      </button>
                      <button
                        type="button"
                        onClick={() => setCredentialsViewMode('text')}
                        className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                          credentialsViewMode === 'text'
                            ? 'bg-white text-[#0B1E38] shadow-2xs font-bold'
                            : 'text-slate-600 hover:text-[#0B1E38]'
                        }`}
                      >
                        Simple Text
                      </button>
                    </div>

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
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs ${
                          isEditingCard1
                            ? 'bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100'
                            : 'text-white hover:opacity-95'
                        }`}
                        style={!isEditingCard1 ? { backgroundColor: persona.mainColor } : undefined}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{isEditingCard1 ? 'Close Editor' : 'Edit Profile'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* UNIFIED IN-TAB PROFILE EDITOR */}
                {isEditingCard1 && unifiedProfileEditorCard}

                {/* TABLE VIEW */}
                {credentialsViewMode === 'table' ? (
                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-100/80 text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                          <th className="py-2.5 px-4 font-semibold">Credential Field</th>
                          <th className="py-2.5 px-4 font-semibold">Registered Value</th>
                          <th className="py-2.5 px-4 font-semibold text-right">Verification Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <User className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Full Name / Moniker</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-semibold">
                            {creator.name} {creator.artistName && creator.artistName !== creator.name ? `(Moniker: ${creator.artistName})` : ''}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-emerald-700 font-bold">
                            ✓ Verified
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Compass className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>User Persona & Entity</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            {registeredUserType} · {registeredProfileType}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold" style={{ color: persona.mainColor }}>
                            ✓ Enrolled
                          </td>
                        </tr>
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Mail className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Registered Email ID</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-mono">
                            {registeredEmail}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-emerald-700 font-bold">
                            ✓ OTP Verified
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Phone className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Mobile (+91)</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-mono">
                            +91 {explorerMobile.slice(0, 5)} {canViewFullPhone ? explorerMobile.slice(5) : '•••••'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs">
                            {canViewFullPhone ? (
                              <span className="text-emerald-700 font-bold">✓ OTP Verified</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setExplorerPrimeTrigger('phone');
                                  setExplorerPrimeModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold cursor-pointer transition-all shadow-2xs"
                                title="Upgrade to Prime to view full contact details"
                              >
                                <Lock className="h-2.5 w-2.5" />
                                <span>Upgrade to View</span>
                              </button>
                            )}
                          </td>
                        </tr>
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <WhatsAppIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>WhatsApp (+91)</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-mono">
                            +91 {explorerMobile.slice(0, 5)} {canDirectContactWhatsApp ? explorerMobile.slice(5) : '•••••'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs">
                            {canDirectContactWhatsApp ? (
                              <span className="text-emerald-700 font-bold">✓ Direct Connect</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setExplorerPrimeTrigger('whatsapp');
                                  setExplorerPrimeModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold cursor-pointer transition-all shadow-2xs"
                                title="Upgrade to Prime to direct message on WhatsApp"
                              >
                                <Lock className="h-2.5 w-2.5" />
                                <span>Upgrade to View</span>
                              </button>
                            )}
                          </td>
                        </tr>
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <MapPin className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Regional Jurisdiction</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            {[creator.locality, creator.district, creator.state, 'India'].filter(Boolean).join(', ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold" style={{ color: persona.mainColor }}>
                            ✓ Geo-Mapped
                          </td>
                        </tr>
                        <tr className="bg-slate-50/50 hover:bg-slate-100/50 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Palette className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Art Disciplines</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            {currentDisciplines.join(', ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold" style={{ color: persona.mainColor }}>
                            ✓ {currentDisciplines.length} Active
                          </td>
                        </tr>
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Briefcase className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Art Professional Services</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900 font-medium max-w-xs sm:max-w-md">
                            {liveCreator.professionalServices || liveCreator.artProfessionalServices || 'Custom Folk Commissions · Acoustic Music Scoring · Live Stagecraft & Cultural Workshops'}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-emerald-700 font-bold">
                            ✓ Active
                          </td>
                        </tr>
                        <tr className="bg-white hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Crop className="h-4 w-4 shrink-0" style={{ color: persona.mainColor }} />
                            <span>Portrait Photo Ratio</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            1:1 Square Ratio Crop
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-emerald-700 font-bold">
                            ✓ Approved
                          </td>
                        </tr>
                        <tr className="bg-emerald-50/50 hover:bg-emerald-50 transition-colors border-t-2 border-emerald-200/80">
                          <td className="py-3 px-4 font-bold text-emerald-950 flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                            <span>Platform Verification</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            <button
                              type="button"
                              onClick={() => setSealInspectorModal('verified-user')}
                              className="inline-flex items-center gap-2 hover:underline cursor-pointer group text-left"
                              title="Click to inspect official Verification Seal"
                            >
                              <img
                                src={getSealUrl(verificationSealToUse)}
                                alt={isVerifiedAccount ? 'Artist Ocean Verified User' : 'Verification in Progress'}
                                className="h-5 w-5 rounded-full object-contain border border-emerald-400 shadow-2xs group-hover:scale-110 transition-transform"
                              />
                              <span className="font-semibold text-emerald-950">
                                {isVerifiedAccount
                                  ? 'Artist Ocean Verified Seal · Authenticated by Admin'
                                  : 'Verification in Progress · Default Individual Signup Seal'}
                              </span>
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs text-emerald-700 font-bold">
                            {isVerifiedAccount ? '✓ Verified' : '⏳ In Progress'}
                          </td>
                        </tr>
                        <tr className="bg-slate-50/70 hover:bg-slate-100/60 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-700 flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-amber-500 shrink-0" />
                            <span>Patron Membership Seal</span>
                          </td>
                          <td className="py-3 px-4 text-slate-900">
                            <button
                              type="button"
                              onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                              className="inline-flex items-center gap-2 hover:underline cursor-pointer group text-left"
                              title={`Click to inspect official ${registeredUserType} seal`}
                            >
                              <img
                                src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)}
                                alt={isPrime ? `${registeredUserType} Prime Seal` : `${registeredUserType} Basic Seal`}
                                className="h-5 w-5 rounded-full object-contain border border-slate-300 shadow-2xs group-hover:scale-110 transition-transform"
                              />
                              <span className="font-semibold text-slate-900">
                                {isPrime ? `${registeredUserType} Prime Seal` : `${registeredUserType} Basic Seal`}
                              </span>
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs font-bold" style={{ color: persona.mainColor }}>
                            ✓ {(isPrime ? primeSealToUse : basicSealToUse).endsWith('.svg') ? 'SVG Loaded' : 'Seal Loaded'}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  /* SIMPLE TEXT / ALT VIEW METHOD */
                  <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/80 font-mono text-xs text-slate-700 space-y-2 shadow-2xs">
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Legal Name / Moniker:</span>
                      <span className="text-slate-900 font-semibold">{creator.name} ({creator.artistName || creator.name})</span>
                    </div>
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">User Role & Entity:</span>
                      <span className="text-slate-900">{registeredUserType} · {registeredProfileType}</span>
                    </div>
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Platform Verification:</span>
                      <button
                        type="button"
                        onClick={() => setSealInspectorModal('verified-user')}
                        className="inline-flex items-center gap-1.5 text-emerald-800 font-bold hover:underline cursor-pointer"
                      >
                        <img src={getSealUrl(verificationSealToUse)} alt="" className="h-4 w-4 rounded-full object-contain" />
                        <span>
                          {isVerifiedAccount
                            ? 'Artist Ocean Verified Seal (Admin Verified)'
                            : 'Verification in Progress (Default Individual Seal)'}
                        </span>
                      </button>
                    </div>
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Active Membership Seal:</span>
                      <button
                        type="button"
                        onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                        className="inline-flex items-center gap-1.5 text-slate-900 font-bold hover:underline cursor-pointer"
                      >
                        <img src={getSealUrl(isPrime ? primeSealToUse : basicSealToUse)} alt="" className="h-4 w-4 rounded-full object-contain" />
                        <span>{isPrime ? `${registeredUserType} Prime Seal` : `${registeredUserType} Basic Seal`}</span>
                      </button>
                    </div>
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Email ID (OTP Verified):</span>
                      <span className="text-slate-900">{registeredEmail}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Mobile / WhatsApp:</span>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-900 font-mono font-medium">
                          +91 {explorerMobile.slice(0, 5)} {canViewFullPhone ? explorerMobile.slice(5) : '•••••'}
                        </span>
                        {!canViewFullPhone && (
                          <button
                            type="button"
                            onClick={() => {
                              setExplorerPrimeTrigger('phone');
                              setExplorerPrimeModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                          >
                            <Lock className="h-2.5 w-2.5" />
                            <span>Prime Upgrade Needed</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Regional Location:</span>
                      <span className="text-slate-900">{[creator.locality, creator.district, creator.state, 'India'].filter(Boolean).join(', ')}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between py-1 border-b border-slate-200/60">
                      <span className="font-bold text-slate-500">Art Disciplines:</span>
                      <span className="text-slate-900">{currentDisciplines.join(', ')}</span>
                    </div>
                    <div className="flex flex-wrap justify-between py-1">
                      <span className="font-bold text-slate-700">Portrait Ratio:</span>
                      <span className="text-slate-900">1:1 Square Crop (Verified)</span>
                    </div>
                  </div>
                )}

                {/* DEDICATED OFFICIAL CREDENTIALS & JPEG SEALS HUB */}
                <div className="p-4 sm:p-5 rounded-2xl border border-emerald-300/80 bg-gradient-to-br from-emerald-50/70 via-white to-cyan-50/50 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-2xs">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-display font-extrabold text-xs sm:text-sm text-emerald-950 uppercase tracking-wide">
                          Official {registeredUserType} Credentials & Seals
                        </h4>
                        <p className="text-xs text-slate-500">
                          Official verified credentials and profile tier seals on Artistocean
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-emerald-800 bg-emerald-100 font-bold px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {basicSealToUse.endsWith('.svg') ? 'Vector SVG' : 'Official Assets'}
                    </span>
                  </div>

                  {/* 3 Authentic Seal Assets Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {/* 1. Official Verification Seal (Verification in Progress -> Verified) */}
                    <div
                      onClick={() => setSealInspectorModal('verified-user')}
                      className="p-4 rounded-2xl border border-emerald-200 bg-white hover:bg-emerald-50/70 hover:border-emerald-400 transition-all cursor-pointer group flex flex-col items-center text-center shadow-2xs"
                      title="Click to inspect Verification Seal"
                    >
                      <div className="relative h-18 w-18 mb-2.5">
                        <img
                          src={getSealUrl(verificationSealToUse)}
                          alt={isVerifiedAccount ? 'Artist Ocean Verified Seal' : 'Verification in Progress Seal'}
                          className="h-full w-full object-contain rounded-full shadow-md group-hover:scale-105 transition-transform"
                        />
                        <span
                          className={`absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full text-white text-xs font-bold ${
                            isVerifiedAccount ? 'bg-emerald-600' : 'bg-amber-500'
                          }`}
                        >
                          {isVerifiedAccount ? '✓' : '⏳'}
                        </span>
                      </div>
                      <span className="text-xs font-extrabold font-display uppercase tracking-wider text-emerald-950 block">
                        {isVerifiedAccount ? 'Verified Seal' : 'Verification in Progress'}
                      </span>
                      <span className="text-xs text-emerald-700 font-semibold block mt-0.5">
                        {isVerifiedAccount ? 'Admin Verified' : 'Default Signup Seal'}
                      </span>
                      <span className="text-xs font-mono text-slate-400 mt-1 block">
                        Official Vector SVG
                      </span>
                      <span className="mt-2 text-xs font-bold text-emerald-800 group-hover:underline flex items-center gap-0.5">
                        <span>Inspect Seal</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>

                    {/* 2. Role Basic Seal */}
                    <div
                      onClick={() => setSealInspectorModal('basic')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer group flex flex-col items-center text-center shadow-2xs ${
                        !isPrime
                          ? 'border-emerald-400 bg-emerald-50/40 ring-1 ring-emerald-400/30'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                      title={`Click to inspect ${registeredUserType} Basic Seal`}
                    >
                      <div className="relative h-18 w-18 mb-2.5">
                        <img
                          src={getSealUrl(basicSealToUse)}
                          alt={`${registeredUserType} Basic Seal`}
                          className="h-full w-full object-contain rounded-full shadow-md group-hover:scale-105 transition-transform"
                        />
                        {!isPrime && (
                          <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold">
                            ✓
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold font-display uppercase tracking-wider text-slate-900 block">
                        Basic Seal
                      </span>
                      <span className="text-xs text-slate-600 font-semibold block mt-0.5">
                        {!isPrime ? 'Currently Active' : 'Registered Plan'}
                      </span>
                      <span className="text-xs font-mono text-slate-400 mt-1 block">
                        {basicSealToUse.endsWith('.svg') ? 'Official Vector SVG' : 'Official Seal Asset'}
                      </span>
                      <span className="mt-2 text-xs font-bold text-cyan-800 group-hover:underline flex items-center gap-0.5">
                        <span>Inspect Seal</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>

                    {/* 3. Role Prime Seal */}
                    <div
                      onClick={() => setSealInspectorModal('prime')}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer group flex flex-col items-center text-center shadow-2xs ${
                        isPrime
                          ? 'border-amber-400 bg-amber-50/40 ring-1 ring-amber-400/30'
                          : 'border-slate-200 bg-white hover:bg-amber-50/40 hover:border-amber-300'
                      }`}
                      title={`Click to inspect ${registeredUserType} Prime Seal`}
                    >
                      <div className="relative h-18 w-18 mb-2.5">
                        <img
                          src={getSealUrl(primeSealToUse)}
                          alt={`${registeredUserType} Prime Seal`}
                          className="h-full w-full object-contain rounded-full shadow-md group-hover:scale-105 transition-transform"
                        />
                        {isPrime ? (
                          <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500 text-white text-xs font-bold">
                            ✓
                          </span>
                        ) : (
                          <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-xs font-bold">
                            ★
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-extrabold font-display uppercase tracking-wider text-slate-900 block">
                        Prime Seal
                      </span>
                      <span className="text-xs text-amber-800 font-semibold block mt-0.5">
                        {isPrime ? 'Currently Active' : 'Prime Upgrade'}
                      </span>
                      <span className="text-xs font-mono text-slate-400 mt-1 block">
                        {primeSealToUse.endsWith('.svg') ? 'Official Vector SVG' : 'Official Seal Asset'}
                      </span>
                      <span className="mt-2 text-xs font-bold text-amber-800 group-hover:underline flex items-center gap-0.5">
                        <span>Inspect Seal</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </div>

                </div>
              </div>
            </div>
          )}

          {/* TAB: PASSWORD RESET */}
          {activeSecondaryTab === 'password-reset' && (
            <div className="ao-main-card">
              <div className="ao-card-ribbon" />
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3 pb-5 border-b border-stone-200/80">
                  <div className="h-10 w-10 rounded-xl bg-[#0A2566]/10 border border-[#0A2566]/20 flex items-center justify-center text-[#0A2566]">
                    <KeyRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Secure Account Password Reset</h2>
                    <p className="text-xs text-slate-500">
                      Update your account password securely. Enter your current password and choose a new secure password.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPasswordResetError(null);
                    setPasswordResetSuccess(null);
                    if (passwordResetNew.length < 8) {
                      setPasswordResetError('New password must be at least 8 characters long.');
                      return;
                    }
                    if (passwordResetNew !== passwordResetConfirm) {
                      setPasswordResetError('New passwords do not match.');
                      return;
                    }
                    setPasswordResetLoading(true);
                    try {
                      const res = await aoAuthApi.changePassword({
                        currentPassword: passwordResetCurrent,
                        newPassword: passwordResetNew,
                      });
                      setPasswordResetSuccess(res.message || 'Password successfully updated.');
                      setPasswordResetCurrent('');
                      setPasswordResetNew('');
                      setPasswordResetConfirm('');
                      showToast('Password successfully updated');
                    } catch (err: any) {
                      setPasswordResetError(err?.message || 'Failed to update password. Please check your current password.');
                    } finally {
                      setPasswordResetLoading(false);
                    }
                  }}
                  className="space-y-4 max-w-md"
                >
                  {passwordResetError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 flex items-start gap-2">
                      <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                      <span>{passwordResetError}</span>
                    </div>
                  )}

                  {passwordResetSuccess && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-700 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                      <span>{passwordResetSuccess}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Current Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        value={passwordResetCurrent}
                        onChange={(e) => setPasswordResetCurrent(e.target.value)}
                        placeholder="Enter current password"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">New Password (min. 8 chars)</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        value={passwordResetNew}
                        onChange={(e) => setPasswordResetNew(e.target.value)}
                        placeholder="Enter new password"
                        required
                        minLength={8}
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="password"
                        value={passwordResetConfirm}
                        onChange={(e) => setPasswordResetConfirm(e.target.value)}
                        placeholder="Re-enter new password"
                        required
                        minLength={8}
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#0A2566]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={passwordResetLoading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0A2566] hover:bg-[#071A48] px-5 py-2.5 text-xs font-bold text-white transition-colors cursor-pointer disabled:opacity-50 shadow-2xs"
                  >
                    <KeyRound className="h-4 w-4" />
                    <span>{passwordResetLoading ? 'Updating Password...' : 'Update Password'}</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 8: ABOUT SCHOOL (Art Schools) / AUTO BIOGRAPHY (Individual Profiles) */}
          {activeSecondaryTab === 'biography' && isArtSchool && (
            <AboutSchoolManagerTab
              school={liveCreator}
              canEdit={canEditCard1}
              onSaveAboutSchool={(nextContent) => {
                setBioEditContent(nextContent);
                updateCreatorProfile(creator.id, { bio: nextContent });
              }}
              showToast={showToast}
            />
          )}

          {activeSecondaryTab === 'biography' && !isArtSchool && (
            <div id="biography-section" className="animate-in fade-in duration-300">
              <AutoBiographyWorkspace
                creator={liveCreator}
                registeredUserType={registeredUserType}
                isLoggedIn={Boolean(currentUser)}
                isOwnProfile={Boolean(currentUser && isOwnProfile)}
                isPrime={isPrime}
                fallbackBioText={autoBiographyFullText}
                fallbackPhilosophy={bioEditPhilosophy}
                publicProfileUrl={window.location.origin + getPublicProfileDisplayUrl(liveCreator)}
                onSyncProfileBio={(shortIntro, philosophy) => {
                  if (shortIntro) {
                    setBioEditContent(shortIntro);
                    updateCreatorProfile(creator.id, { bio: shortIntro });
                  }
                  if (philosophy) {
                    setBioEditPhilosophy(philosophy);
                  }
                }}
                onOpenFullPagePreview={() => {
                  setIsViewingFullAutoBio(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onUpdateUserType={() => handleTriggerSwitchToProfessional()}
                onOpenSwitchToProfessional={handleTriggerSwitchToProfessional}
                onOpenPrimeUpgrade={() => openPrimeCheckoutModal()}
                showToast={showToast}
              />
            </div>
          )}

          {/* TAB 9: MY AWARDS PAGE (Strictly ONLY for Art Student and Professional Artist) */}
          {activeSecondaryTab === 'awards' && isArtProfessionalOrStudent && (
            <MyAwardsTab
              creator={liveCreator}
              isOwnProfile={isOwnProfile}
              canEdit={canEditCard1}
              persona={persona}
              registeredUserType={registeredUserType}
            />
          )}

          {/* TAB: ART SCHOOL HERO BANNER STUDIO (Strictly ONLY for Art School / Institution owners) */}
          {activeSecondaryTab === 'hero-banner' && isArtSchool && isOwnProfile && (
            <HeroBannerManagerTab
              creator={liveCreator}
              creations={creations}
              accentColor={persona.mainColor}
              onOpenPublicProfile={() => {
                setIsFollowingPageOpen(false);
                setActiveSecondaryTab('public-profile');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenShowcase={() => {
                setIsFollowingPageOpen(false);
                setActiveSecondaryTab('artists');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* TAB: ART SCHOOL CIRCLE MANAGER (Strictly ONLY for Art School / Institution owners) */}
          {activeSecondaryTab === 'school-circle' && isArtSchool && isOwnProfile && (
            <SchoolCircleManagerTab
              creator={liveCreator}
              accentColor={persona.mainColor}
              onOpenPublicProfile={() => {
                setIsFollowingPageOpen(false);
                setActiveSecondaryTab('public-profile');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* TAB: ART SCHOOL OUR COURSES MANAGER (Strictly ONLY for Art School / Institution owners) */}
          {activeSecondaryTab === 'school-courses' && isArtSchool && isOwnProfile && (
            <SchoolCoursesManagerTab
              creator={liveCreator}
              accentColor={persona.mainColor}
              onOpenPublicProfile={() => {
                setIsFollowingPageOpen(false);
                setActiveSecondaryTab('public-profile');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* TAB: ART SCHOOL IMAGE GALLERY MANAGER (Strictly ONLY for Art School / Institution owners) */}
          {activeSecondaryTab === 'school-gallery' && isArtSchool && isOwnProfile && (
            <SchoolGalleryManagerTab
              creator={liveCreator}
              accentColor={persona.mainColor}
              onOpenPublicProfile={() => {
                setIsFollowingPageOpen(false);
                setActiveSecondaryTab('public-profile');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* TAB: STUDENT SCHOOL WALL (Strictly ONLY for Art Students) */}
          {activeSecondaryTab === 'school-wall' && isStudent && isOwnProfile && (
            <SchoolWallTab
              student={liveCreator}
              accentColor={persona.mainColor}
            />
          )}

          {/* TAB: AO MART SELLER STUDIO (Professional Artists & Art Schools) */}
          {activeSecondaryTab === 'ao-mart' && (isArtist || isArtSchool) && isOwnProfile && (
            <ArtistMartManager creator={liveCreator} accentColor={persona.mainColor} />
          )}

          {/* TAB 10: DELETE MY PROFILE PAGE (Terms List + Delete Button) */}
          {activeSecondaryTab === 'delete-profile' && canEditCard1 && (
            <div className="rounded-3xl border border-red-200 bg-white shadow-sm overflow-hidden animate-in fade-in duration-200">
              {/* Red Danger Header */}
              <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 px-6 sm:px-8 py-6 text-white">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 border border-white/25 text-white shadow-sm">
                      <ShieldAlert className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-xs font-mono font-bold uppercase tracking-wider text-white mb-1.5">
                        Account Termination &amp; Data Erasure
                      </span>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-tight">
                        Delete My Profile
                      </h2>
                      <p className="text-xs sm:text-sm text-red-100 mt-1">
                        Review the deletion terms below carefully before permanently removing your Artistocean profile and all associated user data.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsFollowingPageOpen(false);
                      setActiveSecondaryTab('details');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-center"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to My Details</span>
                  </button>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6 text-slate-800">
                {/* Profile Summary Being Deleted */}
                <div className="rounded-2xl border border-red-200 bg-red-50/60 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={liveCreator.avatar || creator.avatar}
                      alt={liveCreator.name || creator.name}
                      className="h-14 w-14 rounded-2xl object-cover border-2 border-red-300 bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-base text-slate-900 truncate">
                        {liveCreator.artistName || liveCreator.name}
                      </div>
                      <div className="text-xs text-slate-600 truncate">
                        {liveCreator.name} · <span className="font-semibold text-red-700">{registeredUserType}</span> · {liveCreator.primaryCategory}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs font-mono">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-red-200 text-slate-700 font-bold">
                          AO ID: {artistOceanId}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-red-200 text-slate-700 font-semibold">
                          Plan: {isPrime ? 'PRIME' : 'BASIC'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center shrink-0">
                    <div className="px-3 py-2 rounded-xl bg-white border border-red-200">
                      <div className="font-mono font-bold text-sm text-slate-900">{myCreations.length}</div>
                      <div className="text-xs text-slate-500 font-semibold">Creations</div>
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-white border border-red-200">
                      <div className="font-mono font-bold text-sm text-slate-900">{myPosts.length}</div>
                      <div className="text-xs text-slate-500 font-semibold">Posts</div>
                    </div>
                    <div className="px-3 py-2 rounded-xl bg-white border border-red-200">
                      <div className="font-mono font-bold text-sm text-slate-900">{creatorSocials.length}</div>
                      <div className="text-xs text-slate-500 font-semibold">Social Links</div>
                    </div>
                  </div>
                </div>

                {/* Terms & Conditions List */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                    <h3 className="font-display font-bold text-sm sm:text-base text-slate-900 uppercase tracking-wide">
                      Terms &amp; Conditions of Profile Deletion
                    </h3>
                  </div>

                  <ol className="space-y-3">
                    {[
                      {
                        title: '1. Permanent Profile Removal (Irreversible)',
                        desc: 'Deleting your profile immediately and permanently removes your Artistocean identity card, AO ID, biography, portfolio showcases, membership seals, and public profile page. Deleted profiles cannot be restored.',
                      },
                      {
                        title: '2. Complete User Data Erasure from Database',
                        desc: 'All data owned by your profile—including uploaded creations/artworks, community wall posts, comments, linked social handles, saved bookmarks, curated collections, verification submissions, and direct chat messages—will be completely deleted from the database.',
                      },
                      {
                        title: '3. Regional Circles, Followers & Event Exit',
                        desc: 'You will be automatically removed from all National, State, and District Regional Circles, artist follower directories, and registered cultural event attendance lists.',
                      },
                      {
                        title: '4. Linked Music Band / Ensemble & Collaborations',
                        desc: 'If you have created a Music Band / Ensemble page exclusively under this artist account, that band page and its associated portfolio releases will also be removed upon account deletion.',
                      },
                      {
                        title: '5. Prime Membership & Verified Badges Forfeited',
                        desc: 'Any active Prime membership benefits, verified badge credentials, and digital event passes associated with this profile will immediately expire with no automatic reactivation.',
                      },
                      {
                        title: '6. Administrative Deletion Audit Tracking',
                        desc: 'To maintain platform integrity and prevent impersonation, a minimal deletion record (Profile Name, AO ID, email, discipline, and deletion timestamp) is logged in the Platform Admin Console.',
                      },
                    ].map((term, idx) => (
                      <li
                        key={idx}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 flex items-start gap-3"
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 font-mono text-xs font-bold mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="space-y-1">
                          <div className="font-display font-bold text-xs sm:text-sm text-slate-900">
                            {term.title}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            {term.desc}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Optional Reason Field */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Reason for Deleting Profile <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <select
                    value={deleteProfileReason}
                    onChange={(e) => setDeleteProfileReason(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:outline-none focus:border-red-500"
                  >
                    <option value="">Select a reason (optional)...</option>
                    <option value="Creating a fresh profile">Creating a fresh profile</option>
                    <option value="Taking a creative break">Taking a creative break</option>
                    <option value="Privacy & data cleanup preference">Privacy &amp; data cleanup preference</option>
                    <option value="No longer actively using Artistocean">No longer actively using Artistocean</option>
                    <option value="Other reason">Other reason</option>
                  </select>
                </div>

                {/* Action Footer */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-slate-500">
                    Clicking <strong className="text-red-700">Delete My Profile</strong> will ask for final confirmation in a popup before erasing your data.
                  </p>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setIsFollowingPageOpen(false);
                        setActiveSecondaryTab('details');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Keep My Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteProfileConfirmOpen(true)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-red-600/25 transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete My Profile</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          </Suspense>
          </main>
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
                  placeholder="Describe the aesthetic, mood or purpose of this collection..."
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
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                What Prime Unlocks:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                    <WhatsAppIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct WhatsApp</strong>
                    <span className="text-xs text-slate-500">1-on-1 instant mobile messaging with the creator</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-cyan-100 text-cyan-700 shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct Phone Calls</strong>
                    <span className="text-xs text-slate-500">Unmasked verified phone number for direct contact</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700 shrink-0">
                    <Crown className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Direct Bookings</strong>
                    <span className="text-xs text-slate-500">0% platform commission on direct contracts</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-slate-900">Verified Patron Seal</strong>
                    <span className="text-xs text-slate-500">Priority inbox routing and trust verification</span>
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
                <span>Pay ₹{PRIME_ANNUAL_PRICE} &amp; Upgrade to Prime Seal</span>
                <span className="line-through opacity-70 font-normal text-xs">₹{PRIME_DISPLAY_PRICE}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExplorerPrimeModalOpen(false);
                    setPaymentSuccess(false);
                    setExplorerPaymentModalOpen(true);
                  }}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Pay ₹{PRIME_ANNUAL_PRICE} Online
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

      {/* ============================================================== */}
      {/* PRIME SEAL UPGRADE & COUPON CHECKOUT MODAL (ALL USER ROLES)    */}
      {/* ============================================================== */}
      {explorerPaymentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1E38]/75 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isProcessingPayment) {
              setExplorerPaymentModalOpen(false);
            }
          }}
        >
          <div className="ao-modal-card relative w-full max-w-xl text-slate-900 my-6 animate-in zoom-in-95 duration-150">
            {/* Signature Atelier Top Accent Ribbon */}
            <div className="ao-card-ribbon" aria-hidden="true" />

            <div className="p-5 sm:p-7 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-stone-200/80 pb-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-none">
                    <h3 className="fredericka-the-great-regular font-fredericka text-2xl sm:text-[26px] font-normal text-[#0B556A]">
                      {paymentSuccess
                        ? `Prime Activated (${completedPrimeSummary?.durationYears ?? selectedRenewalYears} ${(completedPrimeSummary?.durationYears ?? selectedRenewalYears) === 1 ? 'Year' : 'Years'})`
                        : isRenewingPrime
                        ? 'Renew Prime Membership'
                        : 'Upgrade to Prime'}
                    </h3>
                    <span className="text-stone-300 font-extralight" aria-hidden="true">|</span>
                    <span className="text-sm font-semibold text-[#A14B0C]">{registeredUserType}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1.5">
                    {paymentSuccess
                      ? `Official ${registeredUserType} Prime Seal is active for ${completedPrimeSummary?.durationYears ?? selectedRenewalYears} ${(completedPrimeSummary?.durationYears ?? selectedRenewalYears) === 1 ? 'year' : 'years'} (valid through ${completedPrimeSummary?.validThrough || primeStatus.formattedValidThrough || previewValidThroughFormatted})`
                      : `${isRenewingPrime ? 'Renew' : 'Upgrade'} for ${selectedYearsLabel.toLowerCase()} (₹${checkoutFinalPrice}) — coupons apply to 1-year plans only`}
                  </p>
                </div>

                {!isProcessingPayment && (
                  <button
                    type="button"
                    onClick={() => setExplorerPaymentModalOpen(false)}
                    className="rounded-xl p-2 text-slate-500 hover:text-[#0B1E38] hover:bg-[#FAF8F4] border border-transparent hover:border-stone-200 transition-colors cursor-pointer shrink-0"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* If Payment / Redemption Succeeded */}
              {paymentSuccess ? (
                <div className="py-5 text-center space-y-4 animate-in zoom-in-95 duration-200">
                  <div className="mx-auto flex justify-center bg-transparent">
                    <img
                      src={getSealUrl(primeSealToUse)}
                      alt={`${registeredUserType} Prime Seal`}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="h-32 w-32 sm:h-36 sm:w-36 object-contain bg-transparent drop-shadow-[0_10px_20px_rgba(11,30,56,0.18)] select-none pointer-events-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>
                        {completedPrimeSummary?.finalPrice === 0
                          ? `100% Free 1-Year Activation via Coupon ${completedPrimeSummary.couponCode}`
                          : `Payment of ₹${(completedPrimeSummary?.finalPrice ?? checkoutBasePrice).toFixed(2)} Confirmed`}
                      </span>
                    </div>
                    <h4 className="fredericka-the-great-regular font-fredericka text-xl sm:text-2xl font-normal text-[#0B556A]">
                      Welcome to Prime {registeredUserType}
                    </h4>
                    <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                      Your profile seal is now the official <strong className="text-[#0B1E38]">{registeredUserType} Prime Seal</strong> for{' '}
                      <strong className="text-[#0B1E38]">
                        {completedPrimeSummary?.durationYears ?? 1}{' '}
                        {(completedPrimeSummary?.durationYears ?? 1) === 1 ? 'year' : 'years'}
                      </strong>{' '}
                      (subject to renewal upon expiry; reverts to Basic Seal if unrenewed).
                    </p>
                  </div>

                  {/* Receipt Details Box */}
                  <div className="ao-sub-panel p-4 text-left text-xs space-y-1.5 font-mono">
                    <div className="flex justify-between text-slate-500">
                      <span>Member Name:</span>
                      <span className="font-bold text-[#0B1E38]">{creator.name}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>AO ID:</span>
                      <span className="font-bold text-[#0B1E38]">{artistOceanId}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Seal Status:</span>
                      <span className="font-bold text-[#A14B0C]">{registeredUserType} Prime Seal (Active)</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>Prime Valid Through:</span>
                      <span className="font-bold text-emerald-700">
                        {completedPrimeSummary?.validThrough || primeStatus.formattedValidThrough || previewValidThroughFormatted}{' '}
                        ({completedPrimeSummary?.durationYears ?? 1}{' '}
                        {(completedPrimeSummary?.durationYears ?? 1) === 1 ? 'Year' : 'Years'})
                      </span>
                    </div>
                    {completedPrimeSummary?.couponCode && (
                      <div className="flex justify-between text-emerald-700">
                        <span>Coupon Redeemed:</span>
                        <span className="font-bold">
                          {completedPrimeSummary.couponCode} (−₹{completedPrimeSummary.discountAmount.toFixed(2)})
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500 pt-1.5 border-t border-stone-200/80">
                      <span>Total Paid:</span>
                      <span className="font-bold text-[#0B1E38]">
                        {completedPrimeSummary?.finalPrice === 0
                          ? '₹0.00 (FREE)'
                          : `₹${(completedPrimeSummary?.finalPrice ?? checkoutBasePrice).toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  {isStudent && (
                    <button
                      type="button"
                      onClick={() => handleConfirmSwitchToProfessional(false)}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#0B556A] to-[#0E7490] hover:from-[#084252] hover:to-[#0B556A] text-white onboarding-white-text text-xs font-bold shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Switch to Professional Artist Now (Prime Seal Included)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExplorerPaymentModalOpen(false)}
                    className={`${
                      isStudent
                        ? 'ao-btn-stone w-full py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer'
                        : 'ao-btn-navy onboarding-white-text w-full py-3 rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer'
                    }`}
                  >
                    {isStudent ? 'Continue as Prime Art Student' : 'View My Profile with Prime Seal'}
                  </button>
                </div>
              ) : (
                /* Checkout & Coupon Step */
                <div className="space-y-4 animate-in fade-in duration-150">
                  {/* Visual Transition: Basic Seal -> Prime Seal (Transparent, unclipped seals) */}
                  <div className="ao-sub-panel p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-slate-500">
                        {isRenewingPrime
                          ? `Prime Seal Renewal (${selectedYearsLabel})`
                          : `Seal Upgrade Preview (${selectedYearsLabel})`}
                      </span>
                      <span className="text-xs font-semibold text-[#0B556A] tabular-nums">
                        Valid Through: {previewValidThroughFormatted}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      {/* Basic Seal */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 flex items-center justify-center bg-transparent">
                          <img
                            src={getSealUrl(basicSealToUse)}
                            alt={`${registeredUserType} Basic Seal`}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain bg-transparent drop-shadow-sm select-none pointer-events-none"
                          />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="text-xs font-semibold text-slate-500">
                            {isExpiredPrime ? 'Reverted' : 'Base Tier'}
                          </div>
                          <div className="text-xs font-bold text-[#0B1E38] truncate">
                            {registeredUserType} Basic
                          </div>
                          <div className="text-xs text-slate-500">Free Plan</div>
                        </div>
                      </div>

                      {/* Arrow */}
                      <div className="flex flex-col items-center justify-center shrink-0 text-[#0E7490] px-1">
                        <ArrowRight className="h-5 w-5" />
                        <span className="text-xs font-bold mt-0.5 tabular-nums">
                          {selectedYearsLabel}
                        </span>
                      </div>

                      {/* Prime Seal */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 flex items-center justify-center bg-transparent">
                          <img
                            src={getSealUrl(primeSealToUse)}
                            alt={`${registeredUserType} Prime Seal`}
                            draggable={false}
                            onContextMenu={(e) => e.preventDefault()}
                            className="h-full w-full object-contain bg-transparent drop-shadow-md select-none pointer-events-none"
                          />
                        </div>
                        <div className="text-left min-w-0">
                          <div className="text-xs font-semibold text-[#A14B0C] tabular-nums">
                            {selectedYearsLabel} Term
                          </div>
                          <div className="text-xs font-bold text-[#0B1E38] truncate">
                            {registeredUserType} Prime
                          </div>
                          <div className="text-xs text-[#0B556A] font-semibold">Subject to Renewal</div>
                        </div>
                      </div>
                    </div>
                    <p className="mt-2.5 pt-2 border-t border-stone-200/75 text-[11px] text-slate-500">
                      Prime membership is subject to renewal upon expiry. If not renewed after the Valid Through date, your profile automatically reverts to the Basic Plan and Basic Seal.
                    </p>
                  </div>

                  {/* Seal Renewal / Plan Duration Selector (1 Year, 2 Years, or Custom Years) */}
                  <div className="ao-sub-panel p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#0E7490] shrink-0" />
                        <span className="text-xs font-bold text-[#0B1E38]">
                          Select Prime Seal Duration
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-[#A14B0C] font-mono tabular-nums">
                        ₹{PRIME_ANNUAL_PRICE} × {selectedRenewalYears} = ₹{checkoutBasePrice}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectRenewalDuration('1')}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          renewalDurationMode === '1'
                            ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] shadow-2xs ring-1 ring-[#0E7490]/25'
                            : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#0B1E38]">1 Year</div>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xs font-mono font-bold text-[#0B556A] tabular-nums">
                            ₹{PRIME_ANNUAL_PRICE}
                          </span>
                          <span className="text-[10px] font-mono line-through text-slate-400 tabular-nums">
                            ₹{PRIME_DISPLAY_PRICE}
                          </span>
                        </div>
                        <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
                          Coupon eligible
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectRenewalDuration('2')}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          renewalDurationMode === '2'
                            ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] shadow-2xs ring-1 ring-[#0E7490]/25'
                            : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#0B1E38]">2 Years</div>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-xs font-mono font-bold text-[#0B556A] tabular-nums">
                            ₹{PRIME_ANNUAL_PRICE * 2}
                          </span>
                          <span className="text-[10px] font-mono line-through text-slate-400 tabular-nums">
                            ₹{PRIME_DISPLAY_PRICE * 2}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          2 × ₹{PRIME_ANNUAL_PRICE}/yr
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectRenewalDuration('custom')}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          renewalDurationMode === 'custom'
                            ? 'border-[#0E7490] bg-sky-50/75 text-[#0B1E38] shadow-2xs ring-1 ring-[#0E7490]/25'
                            : 'border-stone-200 bg-white text-slate-700 hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <div className="text-xs font-bold text-[#0B1E38]">Custom</div>
                        <div className="text-xs font-mono font-bold text-[#0B556A] tabular-nums mt-0.5">
                          {renewalDurationMode === 'custom'
                            ? `₹${checkoutBasePrice}`
                            : `1–${MAX_PRIME_RENEWAL_YEARS} Yrs`}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Choose years
                        </div>
                      </button>
                    </div>

                    {renewalDurationMode === 'custom' && (
                      <div className="rounded-xl border border-sky-200/90 bg-white px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                        <label
                          htmlFor="ao-custom-renewal-years"
                          className="text-xs font-semibold text-slate-700"
                        >
                          Enter Number of Years (1–{MAX_PRIME_RENEWAL_YEARS}):
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            id="ao-custom-renewal-years"
                            type="number"
                            min={1}
                            max={MAX_PRIME_RENEWAL_YEARS}
                            step={1}
                            value={customRenewalYears}
                            onChange={(e) => handleCustomRenewalYearsChange(e.target.value)}
                            onBlur={() => {
                              const clamped = Number.isFinite(parseInt(customRenewalYears, 10))
                                ? Math.max(1, Math.min(MAX_PRIME_RENEWAL_YEARS, parseInt(customRenewalYears, 10)))
                                : 1;
                              setCustomRenewalYears(String(clamped));
                            }}
                            className="w-20 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-mono font-bold text-center text-[#0B1E38] focus:outline-none focus:border-[#0E7490] tabular-nums"
                          />
                          <span className="text-xs font-semibold text-slate-600">
                            {selectedRenewalYears === 1 ? 'Year' : 'Years'} ={' '}
                            <strong className="font-mono text-[#0B556A] tabular-nums">
                              ₹{checkoutBasePrice}
                            </strong>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Prime Coupon Code Application Panel (Strictly 1-Year Plan Only) */}
                  <div className="ao-sub-panel p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Ticket className="h-4 w-4 text-[#0E7490] shrink-0" />
                        <span className="text-xs font-bold text-[#0B1E38]">
                          Apply Event or Personal Coupon Code
                        </span>
                      </div>
                      {appliedPrimeCoupon ? (
                        <span className="text-xs font-bold text-emerald-700">
                          Saved ₹{checkoutDiscountAmount}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-slate-500">
                          1-Year Plan Only
                        </span>
                      )}
                    </div>

                    {!isCouponAllowedForDuration ? (
                      <div className="rounded-xl border border-amber-200 bg-amber-50/85 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                        <div className="flex items-center gap-2 min-w-0">
                          <AlertTriangle className="h-4 w-4 text-[#B45309] shrink-0" />
                          <span>
                            Coupon codes apply only to the <strong>1-Year</strong> plan. Switch to 1 Year to redeem a coupon.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectRenewalDuration('1')}
                          className="px-2.5 py-1 rounded-lg bg-[#0B1E38] hover:bg-[#13325A] text-white onboarding-white-text text-xs font-bold cursor-pointer shrink-0"
                        >
                          Switch to 1 Year
                        </button>
                      </div>
                    ) : (
                      <>
                        {/* Personal coupon quick-apply strip if Admin issued one for this user */}
                        {personalPrimeCoupons.length > 0 && !appliedPrimeCoupon && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Tag className="h-3.5 w-3.5 text-[#A14B0C] shrink-0" />
                              <span className="text-xs text-slate-800">
                                Assigned to you:{' '}
                                <strong className="font-mono text-[#0B1E38]">{personalPrimeCoupons[0].code}</strong>{' '}
                                <span className="text-[#A14B0C] font-semibold">
                                  (
                                  {personalPrimeCoupons[0].discountType === 'percent'
                                    ? `${personalPrimeCoupons[0].discountValue}% Off`
                                    : `₹${personalPrimeCoupons[0].discountValue} Off`}
                                  )
                                </span>
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleApplyPrimeCoupon(personalPrimeCoupons[0].code)}
                              className="px-3 py-1 rounded-lg bg-[#0B1E38] hover:bg-[#13325A] text-white onboarding-white-text text-xs font-bold transition-colors cursor-pointer shrink-0"
                            >
                              Apply Now
                            </button>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={primeCouponInput}
                            onChange={(e) => {
                              setPrimeCouponInput(e.target.value.toUpperCase());
                              if (primeCouponResult) setPrimeCouponResult(null);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyPrimeCoupon();
                              }
                            }}
                            placeholder="Enter coupon code (e.g. AOWELCOME100)"
                            className="flex-1 px-3 py-2 rounded-xl border border-stone-300 bg-white text-xs font-mono uppercase tracking-wider text-slate-900 focus:outline-none focus:border-[#0E7490]"
                          />
                          {appliedPrimeCoupon ? (
                            <button
                              type="button"
                              onClick={handleRemovePrimeCoupon}
                              className="ao-btn-stone px-4 py-2 text-xs font-bold shrink-0"
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleApplyPrimeCoupon()}
                              disabled={!primeCouponInput.trim()}
                              className="ao-btn-navy onboarding-white-text px-4 py-2 text-xs font-bold shrink-0 disabled:opacity-45"
                            >
                              Apply Code
                            </button>
                          )}
                        </div>

                        {primeCouponResult && (
                          <div
                            className={`rounded-xl px-3 py-2 text-xs flex items-start gap-2 border ${
                              primeCouponResult.valid
                                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
                                : 'bg-rose-50/90 border-rose-200 text-rose-800'
                            }`}
                          >
                            {primeCouponResult.valid ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold">{primeCouponResult.message}</div>
                              {primeCouponResult.valid && primeCouponResult.coupon && (
                                <div className="text-xs text-emerald-700 mt-0.5">
                                  {primeCouponResult.coupon.title} ·{' '}
                                  {primeCouponResult.coupon.scope === 'event' ? 'Common Event Coupon' : 'Personal Member Coupon'}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Payment Method Selector — Hidden when 100% Free Coupon applied */}
                  {checkoutFinalPrice === 0 ? (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-emerald-900">
                          100% Discount Applied — No Payment Required
                        </div>
                        <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                          Coupon <strong className="font-mono">{appliedPrimeCoupon?.code}</strong> covers the full ₹{checkoutBasePrice} annual fee. Redeem now to activate your {registeredUserType} Prime Seal instantly at ₹0.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-[#0B1E38]">Choose Payment Method</label>
                        <div className="flex items-center gap-2">
                          {checkoutDiscountAmount > 0 && (
                            <span className="text-xs font-mono line-through text-slate-400">
                              ₹{checkoutBasePrice}
                            </span>
                          )}
                          <span className="text-xs font-mono font-bold text-[#A14B0C]">
                            Payable: ₹{checkoutFinalPrice} / Year
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setExplorerPaymentMethod('upi')}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            explorerPaymentMethod === 'upi'
                              ? 'border-[#0E7490] bg-sky-50/70 text-[#0B1E38] shadow-2xs'
                              : 'border-stone-200 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <Smartphone className="h-4 w-4 mb-1 text-[#0E7490]" />
                          <div className="text-xs font-bold text-[#0B1E38]">UPI / QR</div>
                          <div className="text-xs text-slate-500">GPay, PhonePe, Paytm</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExplorerPaymentMethod('card')}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            explorerPaymentMethod === 'card'
                              ? 'border-[#0E7490] bg-sky-50/70 text-[#0B1E38] shadow-2xs'
                              : 'border-stone-200 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <CreditCard className="h-4 w-4 mb-1 text-[#0E7490]" />
                          <div className="text-xs font-bold text-[#0B1E38]">Card</div>
                          <div className="text-xs text-slate-500">Debit / Credit</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setExplorerPaymentMethod('netbanking')}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            explorerPaymentMethod === 'netbanking'
                              ? 'border-[#0E7490] bg-sky-50/70 text-[#0B1E38] shadow-2xs'
                              : 'border-stone-200 bg-white text-slate-600 hover:bg-[#FAF8F4]'
                          }`}
                        >
                          <Building className="h-4 w-4 mb-1 text-[#0E7490]" />
                          <div className="text-xs font-bold text-[#0B1E38]">Net Banking</div>
                          <div className="text-xs text-slate-500">All Indian Banks</div>
                        </button>
                      </div>

                      {/* Method Details */}
                      {explorerPaymentMethod === 'upi' && (
                        <div className="ao-sub-panel p-3.5 space-y-2 text-xs">
                          <div className="flex items-center justify-between text-slate-700 font-medium">
                            <span>Virtual Payment Address (VPA) / UPI ID:</span>
                            <span className="text-xs text-emerald-700 font-bold">Auto-verified</span>
                          </div>
                          <input
                            type="text"
                            value={explorerUpiId}
                            onChange={(e) => setExplorerUpiId(e.target.value)}
                            placeholder="username@upi"
                            className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                          />
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <QrCode className="h-3.5 w-3.5 text-[#0E7490]" />
                            <span>Instant payment authorization via secure UPI gateway</span>
                          </div>
                        </div>
                      )}

                      {explorerPaymentMethod === 'card' && (
                        <div className="ao-sub-panel p-3.5 space-y-2.5 text-xs">
                          <div>
                            <span className="text-slate-600 text-xs block mb-1">Card Number</span>
                            <input
                              type="text"
                              value={explorerCardNumber}
                              onChange={(e) => setExplorerCardNumber(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-slate-600 text-xs block mb-1">Expiry Date</span>
                              <input
                                type="text"
                                value={explorerCardExpiry}
                                onChange={(e) => setExplorerCardExpiry(e.target.value)}
                                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                              />
                            </div>
                            <div>
                              <span className="text-slate-600 text-xs block mb-1">CVV</span>
                              <input
                                type="password"
                                value={explorerCardCvv}
                                onChange={(e) => setExplorerCardCvv(e.target.value)}
                                maxLength={4}
                                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-mono text-xs text-slate-900 focus:outline-none focus:border-[#0E7490]"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {explorerPaymentMethod === 'netbanking' && (
                        <div className="ao-sub-panel p-3.5 space-y-2 text-xs">
                          <span className="text-slate-600 text-xs block">Select Your Bank:</span>
                          <div className="grid grid-cols-2 gap-2">
                            {['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'].map((bank) => (
                              <button
                                key={bank}
                                type="button"
                                onClick={() => setExplorerBank(bank)}
                                className={`p-2 rounded-xl border text-left text-xs font-semibold cursor-pointer transition-colors ${
                                  explorerBank === bank
                                    ? 'border-[#0E7490] bg-sky-50 text-[#0B1E38] font-bold'
                                    : 'border-stone-200 bg-white text-slate-700'
                                }`}
                              >
                                {bank}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Price Breakdown */}
                  <div className="ao-sub-panel p-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Regular Display Price ({selectedYearsLabel} × ₹{PRIME_DISPLAY_PRICE}):</span>
                      <span className="font-mono line-through tabular-nums">
                        ₹{(PRIME_DISPLAY_PRICE * selectedRenewalYears).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>
                        {registeredUserType} Prime Offer ({selectedYearsLabel} × ₹{PRIME_ANNUAL_PRICE}):
                      </span>
                      <span className="font-mono font-semibold text-emerald-700 tabular-nums">₹{checkoutBasePrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>New Valid Through Date:</span>
                      <span className="font-mono font-semibold text-[#0B556A] tabular-nums">
                        {previewValidThroughFormatted}
                      </span>
                    </div>
                    {appliedPrimeCoupon && checkoutDiscountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Coupon Discount ({appliedPrimeCoupon.code} · 1 Yr):</span>
                        <span className="font-mono tabular-nums">−₹{checkoutDiscountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-500">
                      <span>GST (18% included):</span>
                      <span className="font-mono tabular-nums">₹0.00</span>
                    </div>
                    <div className="pt-2 border-t border-stone-200/80 flex justify-between font-bold text-[#0B1E38] text-sm">
                      <span>Total Due Today:</span>
                      <span className={`font-mono tabular-nums ${checkoutFinalPrice === 0 ? 'text-emerald-700' : 'text-[#A14B0C]'}`}>
                        {checkoutFinalPrice === 0 ? '₹0.00 (FREE)' : `₹${checkoutFinalPrice.toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  {primePaymentError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                      <span>{primePaymentError}</span>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-1 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setExplorerPaymentModalOpen(false)}
                      disabled={isProcessingPayment}
                      className="ao-btn-stone flex-1 py-2.5 text-xs font-semibold disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleProcessPayment}
                      disabled={isProcessingPayment}
                      className="flex-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:brightness-105 text-slate-950 font-extrabold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isProcessingPayment ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
                          <span>
                            {checkoutFinalPrice === 0
                              ? 'Activating Prime Free...'
                              : `Processing ₹${checkoutFinalPrice}...`}
                          </span>
                        </>
                      ) : checkoutFinalPrice === 0 ? (
                        <>
                          <Ticket className="h-4 w-4 text-slate-950" />
                          <span>
                            {isRenewingPrime
                              ? 'Redeem Coupon & Renew Prime (1 Year)'
                              : 'Redeem Coupon & Activate Prime Free'}
                          </span>
                        </>
                      ) : (
                        <>
                          {isRenewingPrime ? (
                            <RefreshCw className="h-4 w-4 text-slate-950" />
                          ) : (
                            <Crown className="h-4 w-4 fill-slate-950" />
                          )}
                          <span>
                            {isRenewingPrime
                              ? `Pay ₹${checkoutFinalPrice} & Renew Prime (${selectedYearsLabel})`
                              : `Pay ₹${checkoutFinalPrice} & Activate Prime (${selectedYearsLabel})`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Add Additional Art Discipline (Only for Art Explorer) */}
      {addDisciplineModalOpen && isExplorer && (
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
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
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
                        <span className="text-xs text-slate-500 block">
                          +3 Regional Circles
                        </span>
                      </div>
                      {alreadyAdded ? (
                        <span className="text-xs font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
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

      {/* ============================================================== */}
      {/* 3B. SWITCH ART DISCIPLINE MODAL (Art Student & Pro Artist)     */}
      {/* ============================================================== */}
      {disciplineSwitchModalOpen && isArtProfessionalOrStudent && (() => {
        const currentDiscipline = liveCreator.primaryCategory || creator.primaryCategory || 'Music';
        const isSameDiscipline = selectedNewDiscipline === currentDiscipline;
        const selectedDisciplineMeta = ART_DISCIPLINES.find((d) => d.category === selectedNewDiscipline);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDisciplineSwitchModalOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ao-switch-discipline-title"
              className="relative w-full max-w-lg rounded-3xl border border-slate-200/90 bg-white shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
            >
              {/* Header */}
              <div className="bg-[#0B1E38] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/40 text-[#7DD3FC]">
                    <RefreshCw className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#7DD3FC]">
                      {registeredUserType} · Profile Discipline
                    </div>
                    <h3
                      id="ao-switch-discipline-title"
                      className="font-display font-bold text-base sm:text-lg text-[#FFFFFF] onboarding-white-text leading-snug"
                    >
                      Switch Art Discipline
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDisciplineSwitchModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-[#E2E8F0] hover:text-[#FFFFFF] transition-colors cursor-pointer shrink-0"
                  aria-label="Close discipline switch dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 sm:p-6 space-y-4 overflow-y-auto">
                {/* Current vs New Discipline Dropdown */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Current Discipline
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{currentDiscipline}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Account Role
                    </span>
                    <span className="font-semibold text-[#B45309]">{registeredUserType}</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ao-new-discipline-select"
                    className="block text-xs font-bold text-slate-800 mb-1.5"
                  >
                    Select New Art Discipline <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="ao-new-discipline-select"
                    value={selectedNewDiscipline}
                    onChange={(e) => setSelectedNewDiscipline(e.target.value as CreativeCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500/25 focus:border-[#0E7490] cursor-pointer"
                  >
                    {ART_DISCIPLINES.map((disc) => (
                      <option key={disc.category} value={disc.category}>
                        {disc.name} — {disc.subtitle}
                        {disc.category === currentDiscipline ? ' (Current)' : ''}
                      </option>
                    ))}
                  </select>
                  {selectedDisciplineMeta && !isSameDiscipline && (
                    <p className="mt-1.5 text-xs text-slate-600">
                      New profile structure:{' '}
                      <strong className="text-slate-900">
                        {registeredUserType} · {selectedDisciplineMeta.name} (Individual)
                      </strong>
                    </p>
                  )}
                </div>

                {/* Red Alert Warning Banner */}
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-red-300 bg-red-50 p-4 space-y-2 text-red-950"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-600 text-[#FFFFFF] onboarding-white-text shadow-xs mt-0.5">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-extrabold text-red-800 leading-snug">
                        Warning: Existing Details Will Be Restructured &amp; May Be Erased
                      </h4>
                      <p className="text-xs text-red-900/90 leading-relaxed">
                        Switching your discipline will restructure this account to create a new{' '}
                        <strong>{selectedNewDiscipline}</strong> discipline profile. Existing
                        discipline-specific showcase works, creations, services, and awards may be
                        erased to match the newly selected discipline.
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-red-200/90 text-xs text-red-900/85">
                    <strong className="text-red-950">Basic details retained:</strong> Your Name,
                    Artist Name, Portrait Photo, Mobile/Email, Location, AO ID, Social Channels,
                    Verification Status, and Membership Tier remain intact.
                  </div>
                </div>
              </div>

              {/* Footer Actions: Cancel & Confirm */}
              <div className="px-5 sm:px-6 py-3.5 bg-slate-50/90 border-t border-slate-200/90 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDisciplineSwitchModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSameDiscipline}
                  onClick={handleConfirmDisciplineSwitch}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all ${
                    isSameDiscipline
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-red-600 hover:bg-red-700 text-[#FFFFFF] onboarding-white-text cursor-pointer active:scale-95'
                  }`}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Confirm Switch</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ============================================================== */}
      {/* 4. STANDARDIZED OFFICIAL SEAL & VERIFICATION CREDENTIAL MODAL  */}
      {/* ============================================================== */}
      {sealInspectorModal && (() => {
        const isVerificationTab = sealInspectorModal === 'verified-user';
        const isBasicTab = sealInspectorModal === 'basic';
        const isPrimeTab = sealInspectorModal === 'prime';
        const activeSealSrc = isVerificationTab
          ? verificationSealToUse
          : isPrimeTab
          ? primeSealToUse
          : basicSealToUse;
        const activeSealTitle = isVerificationTab
          ? isVerifiedAccount
            ? 'AO Verified Seal'
            : 'Verification in Progress'
          : isPrimeTab
          ? `${sealRoleLabel} — Prime Seal`
          : `${sealRoleLabel} — Basic Seal`;
        const activeSealAlt = isVerificationTab
          ? isVerifiedAccount
            ? 'Artist Ocean Verified Seal'
            : 'Artist Ocean Verification in Progress Seal'
          : isPrimeTab
          ? `${sealRoleLabel} Prime Seal`
          : `${sealRoleLabel} Basic Seal`;
        const holderDisplayName =
          liveCreator.artistName || creator.artistName || liveCreator.name || creator.name;

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSealInspectorModal(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ao-seal-modal-title"
              className="relative w-full max-w-[680px] rounded-3xl border border-slate-200/90 bg-white shadow-2xl text-slate-900 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
            >
              {/* Standardized Deep Navy Institutional Header */}
              <div className="bg-[#0B1E38] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isVerificationTab
                        ? isVerifiedAccount
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-[#34D399]'
                          : 'bg-amber-500/20 border-amber-400/40 text-[#FBBF24]'
                        : isPrimeTab
                        ? 'bg-amber-500/20 border-amber-400/40 text-[#FBBF24]'
                        : 'bg-sky-500/20 border-sky-400/40 text-[#7DD3FC]'
                    }`}
                  >
                    {isVerificationTab ? (
                      isVerifiedAccount ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : (
                        <Clock className="h-5 w-5" />
                      )
                    ) : isPrimeTab ? (
                      <Crown className="h-5 w-5" />
                    ) : (
                      <Award className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-[0.16em] text-[#7DD3FC]">
                      Artist Ocean · Official Credential
                    </div>
                    <h3
                      id="ao-seal-modal-title"
                      className="font-display font-bold text-base sm:text-lg text-[#FFFFFF] onboarding-white-text leading-snug truncate"
                    >
                      {activeSealTitle}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(artistOceanId);
                        showToast(`📋 Copied Artist Ocean ID: ${artistOceanId}`);
                      }
                    }}
                    className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#132C50] hover:bg-[#1B3A66] border border-[#254A7C] text-xs font-semibold text-[#BAE6FD] transition-colors cursor-pointer"
                    title="Copy Artist Ocean ID"
                  >
                    <span>AO ID: {artistOceanId}</span>
                    <Copy className="h-3 w-3 text-[#7DD3FC]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSealInspectorModal(null)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-[#E2E8F0] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                    aria-label="Close modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Standardized Underline Tab Navigation */}
              <div className="border-b border-slate-200 bg-slate-50/80 px-5 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setSealInspectorModal('verified-user')}
                  className={`relative py-3 px-3 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    isVerificationTab
                      ? 'text-[#0B1E38]'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full shrink-0 ${
                      isVerifiedAccount ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span>{isVerifiedAccount ? 'AO Verified' : 'Verification Status'}</span>
                  {isVerificationTab && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0B1E38] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSealInspectorModal('basic')}
                  className={`relative py-3 px-3 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    isBasicTab
                      ? 'text-[#0B1E38]'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <span>Basic Seal</span>
                  {!isPrime && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700">
                      Current
                    </span>
                  )}
                  {isBasicTab && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0B1E38] rounded-full" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSealInspectorModal('prime')}
                  className={`relative py-3 px-3 text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                    isPrimeTab
                      ? 'text-[#0B1E38]'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>Prime Seal</span>
                  {isPrime && (
                    <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      Active
                    </span>
                  )}
                  {isPrimeTab && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-amber-500 rounded-full" />
                  )}
                </button>
              </div>

              {/* Standardized Two-Column Body */}
              <div className="p-5 sm:p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-[216px_1fr] gap-5 sm:gap-6 items-start">
                {/* Left Column: Ceremonial Seal Showcase Pedestal */}
                <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-b from-slate-50 via-white to-slate-50/70 p-4 flex flex-col items-center text-center">
                  <div
                    className="w-40 h-40 sm:w-[172px] sm:h-[172px] flex items-center justify-center p-1 select-none"
                    onContextMenu={(e) => e.preventDefault()}
                  >
                    <img
                      src={getSealUrl(activeSealSrc)}
                      alt={activeSealAlt}
                      draggable={false}
                      onContextMenu={(e) => e.preventDefault()}
                      className="h-full w-full object-contain bg-transparent drop-shadow-xs select-none pointer-events-none"
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        const fallback = isVerificationTab
                          ? isVerifiedAccount
                            ? VERIFIED_USER_SEAL_SVG
                            : VERIFICATION_IN_PROGRESS_SEAL_SVG
                          : isPrimeTab
                          ? primeSealToUse
                          : basicSealToUse;
                        (e.target as HTMLImageElement).src = fallback;
                      }}
                    />
                  </div>

                  {/* Standardized Status Indicator */}
                  <div
                    className={`mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      isVerificationTab
                        ? isVerifiedAccount
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                        : isPrimeTab
                        ? isPrime
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                        : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isVerificationTab
                          ? isVerifiedAccount
                            ? 'bg-emerald-600'
                            : 'bg-amber-500'
                          : isPrimeTab
                          ? isPrime
                            ? 'bg-emerald-600'
                            : 'bg-amber-500'
                          : 'bg-slate-500'
                      }`}
                    />
                    <span>
                      {isVerificationTab
                        ? isVerifiedAccount
                          ? 'Verified Member'
                          : 'Under Admin Review'
                        : isPrimeTab
                        ? isPrime
                          ? 'Active Prime Tier'
                          : 'Available Upgrade'
                        : !isPrime
                        ? 'Current Tier'
                        : 'Standard Tier'}
                    </span>
                  </div>

                  {/* Holder Metadata Strip (with Expiry Date) */}
                  <div className="mt-3.5 pt-3 border-t border-slate-200/80 w-full text-left space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 font-medium">Holder</span>
                      <span className="font-semibold text-slate-800 truncate">{holderDisplayName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 font-medium">Role</span>
                      <span className="font-medium text-slate-700 truncate">{sealRoleLabel}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-slate-100">
                      <span className="text-slate-400 font-medium">Expiry Date</span>
                      {isPrimeTab ? (
                        isPrime && primeStatus.formattedValidThrough ? (
                          <span
                            className={`font-bold tabular-nums ${
                              primeStatus.isExpiringSoon ? 'text-[#B45309]' : 'text-[#0B556A]'
                            }`}
                          >
                            {primeStatus.formattedValidThrough}
                          </span>
                        ) : isExpiredPrime && primeStatus.formattedExpiredOn ? (
                          <span className="font-bold text-rose-700 tabular-nums">
                            Expired ({primeStatus.formattedExpiredOn})
                          </span>
                        ) : (
                          <span className="font-medium text-slate-600">Annual Term</span>
                        )
                      ) : isBasicTab ? (
                        isExpiredPrime && primeStatus.formattedExpiredOn ? (
                          <span className="font-semibold text-rose-700 tabular-nums">
                            Prime exp. {primeStatus.formattedExpiredOn}
                          </span>
                        ) : (
                          <span className="font-semibold text-slate-700">No Expiry</span>
                        )
                      ) : (
                        <span className="font-semibold text-slate-700">
                          {isVerifiedAccount ? 'No Expiry' : 'Pending'}
                        </span>
                      )}
                    </div>
                    {isPrimeTab && isPrime && primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null && (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 font-medium">Renewal</span>
                        <span className="font-bold text-rose-700 tabular-nums">
                          {primeStatus.daysRemaining === 0
                            ? 'Expires today'
                            : `${primeStatus.daysRemaining} ${primeStatus.daysRemaining === 1 ? 'day' : 'days'} left`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Credential Description & Standardized 3-Step Checklist */}
                <div className="space-y-4 min-w-0">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {isVerificationTab
                        ? isVerifiedAccount
                          ? 'Verified Artist Ocean Member'
                          : 'Identity Verification in Progress'
                        : isPrimeTab
                        ? `${sealRoleLabel} Prime Distinction`
                        : `${sealRoleLabel} Basic Membership`}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {isVerificationTab
                        ? isVerifiedAccount
                          ? 'Your identity and portfolio credentials have been reviewed and approved by the Artist Ocean team. This official seal appears across your public profile, directory listings, and AO Mart.'
                          : 'Assigned automatically upon registration while the Artist Ocean team reviews your profile and credentials. Once approved, this seal is seamlessly replaced by the green AO Verified Seal.'
                        : isPrimeTab
                        ? 'The Prime Seal recognizes elevated members with direct patron messaging, unmasked contact details, priority discovery placement, and zero-commission studio benefits.'
                        : `Assigned by default to every ${sealRoleLabel} upon registration. It validates your active Artist Ocean membership and can be upgraded to Prime at any time.`}
                    </p>

                    {/* Prominent Expiry Date Strip in Seal Inspector */}
                    {(isPrimeTab || (isBasicTab && isExpiredPrime)) && (
                      <div
                        className={`mt-3 rounded-xl border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          isPrime
                            ? primeStatus.isExpiringSoon
                              ? 'border-amber-300 bg-amber-50/90 text-amber-950'
                              : 'border-sky-200 bg-sky-50/75 text-[#0B1E38]'
                            : isExpiredPrime
                            ? 'border-rose-200 bg-rose-50/90 text-rose-900'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#0E7490]" />
                          {isPrime && primeStatus.formattedValidThrough ? (
                            <span>
                              Prime Seal Valid Through:{' '}
                              <strong className="tabular-nums">{primeStatus.formattedValidThrough}</strong>
                            </span>
                          ) : isExpiredPrime && primeStatus.formattedExpiredOn ? (
                            <span>
                              Prime Expired on{' '}
                              <strong className="tabular-nums">{primeStatus.formattedExpiredOn}</strong> · Swapped to Basic Seal
                            </span>
                          ) : (
                            <span>1-Year, 2-Year, or Custom Year Renewal Available</span>
                          )}
                        </div>
                        {isPrime && primeStatus.isExpiringSoon && primeStatus.daysRemaining !== null && (
                          <span className="font-bold text-rose-700 tabular-nums">
                            {primeStatus.daysRemaining === 0
                              ? 'Expires today'
                              : `${primeStatus.daysRemaining} ${primeStatus.daysRemaining === 1 ? 'day' : 'days'} left to renew`}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Standardized 3-Point Progress / Benefits List */}
                  <div className="rounded-2xl border border-slate-200/90 bg-slate-50/60 p-3.5 space-y-2.5">
                    <div className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
                      {isVerificationTab
                        ? isVerifiedAccount
                          ? 'Verification Summary'
                          : 'Verification Progress'
                        : isPrimeTab
                        ? 'Prime Privileges'
                        : 'Included with Basic'}
                    </div>

                    {isVerificationTab && !isVerifiedAccount && (
                      <div className="space-y-2.5 text-xs">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold text-slate-900">Account Registered</div>
                            <div className="text-xs text-slate-500">
                              Profile created and linked to AO ID {artistOceanId}.
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Clock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-semibold text-slate-900">Admin Identity &amp; Portfolio Review</div>
                            <div className="text-xs text-slate-500">
                              In queue for verification by the Artist Ocean team.
                            </div>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-slate-300" />
                          <div>
                            <div className="font-medium text-slate-500">AO Verified Seal Issued</div>
                            <div className="text-xs text-slate-400">
                              Automatically replaces this seal upon approval.
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {isVerificationTab && isVerifiedAccount && (
                      <div className="space-y-2 text-xs">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Identity Confirmed:</strong> Approved by Artist Ocean Administration.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Public Trust Badge:</strong> Displayed on your Profile, AO Wall &amp; AO Mart.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Permanent Record:</strong> Bound to your unique AO ID ({artistOceanId}).
                          </span>
                        </div>
                      </div>
                    )}

                    {isBasicTab && (
                      <div className="space-y-2 text-xs">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Verified Member Identity:</strong> Official {registeredUserType} Basic credential.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Portfolio &amp; Circles Access:</strong> Showcase creations and engage with regional circles.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-sky-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Upgrade Anytime:</strong> Unlock direct WhatsApp contact &amp; Prime Seal for ₹{PRIME_ANNUAL_PRICE}/yr{' '}
                            <span className="line-through text-slate-400">₹{PRIME_DISPLAY_PRICE}</span>.
                          </span>
                        </div>
                      </div>
                    )}

                    {isPrimeTab && (
                      <div className="space-y-2 text-xs">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Direct Patron Contact:</strong> Unmasked phone &amp; one-tap WhatsApp inquiries.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Priority Discovery:</strong> Elevated visibility in city &amp; national artist feeds.
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 leading-snug">
                            <strong className="text-slate-900">Zero-Commission Studio:</strong> Direct connections &amp; official Prime distinction.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Standardized Action Footer */}
              <div className="px-5 sm:px-6 py-3.5 bg-slate-50/90 border-t border-slate-200/90 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                <div className="flex items-center gap-2">
                  {isVerificationTab && !isVerifiedAccount && isOwnProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setSealInspectorModal(null);
                        setActiveSecondaryTab('profile');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1E38] hover:bg-[#132C50] text-[#FFFFFF] onboarding-white-text text-xs font-semibold shadow-xs transition-all cursor-pointer active:scale-95"
                    >
                      <span>Review My Credentials</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {(isBasicTab || isPrimeTab) && (!isPrime || isOwnProfile) && (
                    <button
                      type="button"
                      onClick={() => {
                        setSealInspectorModal(null);
                        openPrimeCheckoutModal();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
                    >
                      {isRenewingPrime ? (
                        <RefreshCw className="h-3.5 w-3.5" />
                      ) : (
                        <Crown className="h-3.5 w-3.5 fill-slate-950" />
                      )}
                      <span>
                        {isRenewingPrime
                          ? `Renew Prime Seal (1 Yr / 2 Yr / Custom)`
                          : `Upgrade to Prime · ₹${PRIME_ANNUAL_PRICE}/yr`}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setSealInspectorModal(null)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#FFFFFF] onboarding-white-text text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* ========================================================================= */}
      {/* EVENT DETAILS MODAL                                                      */}
      {/* ========================================================================= */}
      {selectedEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Image Header */}
            <div className="relative h-52 sm:h-64 w-full bg-slate-900 shrink-0">
              <img
                src={selectedEventModal.coverImage}
                alt={selectedEventModal.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <button
                type="button"
                onClick={() => setSelectedEventModal(null)}
                className="absolute top-4 right-4 h-9 w-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-white/95 text-slate-900 shadow-md backdrop-blur-md">
                  {selectedEventModal.category}
                </span>

                {selectedEventModal.isVirtual ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-violet-600 text-white shadow-md">
                    <Radio className="h-3 w-3 animate-pulse" /> Virtual Event
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-900/90 text-white backdrop-blur-md">
                    📍 In-Person Exhibition
                  </span>
                )}
              </div>

              <div className="absolute bottom-4 left-4 right-4 text-white">
                <h3 className="font-display font-black text-xl sm:text-2xl drop-shadow-md leading-tight">
                  {selectedEventModal.title}
                </h3>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Organizer strip */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedEventModal.organizerAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80'}
                    alt=""
                    className="h-10 w-10 rounded-full object-cover ring-2 ring-[#0078B8]"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Presented by</span>
                    <span className="font-display font-bold text-sm text-slate-900">
                      {selectedEventModal.organizerName}
                    </span>
                  </div>
                </div>

                {selectedEventModal.organizerId && (
                  <button
                    type="button"
                    onClick={() => {
                      navigateToProfile(selectedEventModal.organizerId!);
                      setSelectedEventModal(null);
                    }}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-white text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                  >
                    View Organizer
                  </button>
                )}
              </div>

              {/* Event Logistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-1">
                  <div className="flex items-center gap-2 text-amber-700 font-bold">
                    <Calendar className="h-4 w-4" />
                    <span>Date & Timing</span>
                  </div>
                  <div className="text-slate-800 font-semibold">{selectedEventModal.date}</div>
                  <div className="text-slate-500">{selectedEventModal.time}</div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 space-y-1">
                  <div className="flex items-center gap-2 text-rose-600 font-bold">
                    <MapPin className="h-4 w-4" />
                    <span>Location & Venue</span>
                  </div>
                  <div className="text-slate-800 font-semibold truncate">{selectedEventModal.venue}</div>
                  <div className="text-slate-500">{selectedEventModal.location}, {selectedEventModal.city}</div>
                </div>
              </div>

              {/* Admission Info */}
              <div className="p-3.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/50 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Ticket className="h-4 w-4 text-emerald-700" />
                  <span className="text-emerald-950 font-bold">
                    Admission: {selectedEventModal.ticketInfo || selectedEventModal.price || 'Free Entry'}
                  </span>
                </div>
                <span className="font-extrabold text-emerald-800">{selectedEventModal.price || 'Free'}</span>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-display font-bold text-sm text-slate-900 mb-2">Curatorial Overview</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {selectedEventModal.description}
                </p>
              </div>

              {/* Tags */}
              {selectedEventModal.tags && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                  {selectedEventModal.tags.map((t) => (
                    <span key={t} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                {isAttendingEvent(selectedEventModal.id) ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTicketPassModal(selectedEventModal);
                      setSelectedEventModal(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Ticket className="h-4 w-4" />
                    <span>View Digital Entry Pass</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      toggleAttendEvent(selectedEventModal.id);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0078B8] hover:bg-[#00669c] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                  >
                    <Plus className="h-4 w-4" />
                    <span>RSVP / Confirm Attendance</span>
                  </button>
                )}

                {isAttendingEvent(selectedEventModal.id) && (
                  <button
                    type="button"
                    onClick={() => toggleAttendEvent(selectedEventModal.id)}
                    className="px-3 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-medium cursor-pointer"
                  >
                    Cancel RSVP
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(selectedEventModal.title)}&details=${encodeURIComponent(selectedEventModal.description)}&location=${encodeURIComponent(selectedEventModal.venue + ', ' + selectedEventModal.location)}&dates=${selectedEventModal.date.replace(/-/g, '')}T100000Z/${selectedEventModal.date.replace(/-/g, '')}T180000Z`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>Google Calendar</span>
                </a>

                <button
                  type="button"
                  onClick={() => setSelectedEventModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* DIGITAL TICKET ENTRY PASS MODAL                                          */}
      {/* ========================================================================= */}
      {selectedTicketPassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg rounded-3xl border-2 border-slate-900 bg-white shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Ticket Strip */}
            <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 rounded-lg bg-amber-400 text-slate-950">
                  <Ticket className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display font-black text-sm tracking-wide uppercase text-amber-400">
                    Official Digital Cultural Pass
                  </h3>
                  <span className="text-xs text-slate-400 font-mono">
                    Artistocean Verified Entry Pass · #AO-2025-{selectedTicketPassModal.id.slice(-4).toUpperCase()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTicketPassModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Pass Body */}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-bold text-amber-700 uppercase tracking-wider block">
                    {selectedTicketPassModal.category}
                  </span>
                  <h4 className="font-display font-black text-lg text-slate-900 leading-snug mt-0.5">
                    {selectedTicketPassModal.title}
                  </h4>
                  <span className="text-xs text-slate-500 block mt-1">
                    Curated by <strong>{selectedTicketPassModal.organizerName}</strong>
                  </span>
                </div>

                <div className="p-2 rounded-2xl border-2 border-slate-900 bg-slate-50 text-center shrink-0">
                  <QrCode className="h-16 w-16 text-slate-900" />
                  <span className="text-xs font-mono font-bold text-slate-600 block mt-0.5">SCAN AT GATE</span>
                </div>
              </div>

              {/* Attendee Credentials Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/80 to-sky-50/80 border border-amber-200/80 flex items-center justify-between text-xs">
                <div>
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Authorized Attendee</span>
                  <strong className="font-display font-black text-sm text-slate-900">{creator.name}</strong>
                  <span className="text-xs text-slate-600 block">{creator.userType} · Verified Patron</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Gate Pass</span>
                  <span className="font-bold text-emerald-800 text-xs bg-emerald-100 px-2 py-0.5 rounded-md inline-block">
                    VIP / Patron Access
                  </span>
                </div>
              </div>

              {/* Date & Location */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-xs uppercase font-bold text-slate-400 block">Date & Time</span>
                  <strong className="text-slate-900 font-bold block">{selectedTicketPassModal.date}</strong>
                  <span className="text-slate-600">{selectedTicketPassModal.time}</span>
                </div>

                <div>
                  <span className="text-xs uppercase font-bold text-slate-400 block">Venue & City</span>
                  <strong className="text-slate-900 font-bold truncate block">{selectedTicketPassModal.venue}</strong>
                  <span className="text-slate-600">{selectedTicketPassModal.city}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-100/80 text-xs text-slate-600 flex items-center justify-between">
                <span>Pass Status: <strong className="text-emerald-700">Active & Valid for Entry</strong></span>
                <span className="font-bold text-slate-900">{selectedTicketPassModal.price || 'Free Admission'}</span>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative border-t-2 border-dashed border-slate-300">
              <div className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-slate-900 border border-slate-700" />
              <div className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-slate-900 border border-slate-700" />
            </div>

            {/* Pass Actions */}
            <div className="p-4 bg-slate-50 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  try {
                    window.print();
                  } catch {
                    showToast('Pass ready for presentation at venue');
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer shadow-xs"
              >
                <Printer className="h-4 w-4" />
                <span>Print / Save Ticket</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedTicketPassModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1:1 Profile Photo Cropper Modal */}
      {photoCropModalOpen && (
        <Suspense fallback={null}>
          <ProfilePhotoCropModal
            isOpen={photoCropModalOpen}
            imageSrc={tempPhotoSrc}
            accentColor={persona.mainColor}
            onCropComplete={(croppedDataUrl) => {
              setEditFormData((prev) => ({ ...prev, avatar: croppedDataUrl }));
              setPhotoCropModalOpen(false);
              showToast('✅ New profile photo cropped and ready to save!');
            }}
            onClose={() => setPhotoCropModalOpen(false)}
          />
        </Suspense>
      )}

      {/* Confirm Permanent Profile Deletion Popup Modal */}
      {deleteProfileConfirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDeleteProfileConfirmOpen(false);
          }}
        >
          <div className="relative w-full max-w-md rounded-3xl border border-red-300 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-md shadow-red-600/25">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900 leading-tight">
                    Confirm Profile Deletion
                  </h3>
                  <p className="text-xs text-red-700 font-semibold mt-0.5">
                    This action is permanent and cannot be undone
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeleteProfileConfirmOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close confirmation dialog"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl border border-red-200 bg-red-50/70 flex items-center gap-3">
              <img
                src={liveCreator.avatar || creator.avatar}
                alt={liveCreator.name || creator.name}
                className="h-11 w-11 rounded-xl object-cover border border-red-300 bg-white shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="font-display font-bold text-sm text-slate-900 truncate">
                  {liveCreator.artistName || liveCreator.name}
                </div>
                <div className="text-xs text-slate-600 truncate">
                  {registeredUserType} · AO ID: {artistOceanId}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-700 leading-relaxed">
              <p>
                Are you sure you want to permanently delete this profile and erase all user data from the database?
              </p>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1 text-xs text-slate-600">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-xs">
                  Data That Will Be Permanently Removed:
                </div>
                <div>• Profile account, AO ID, seals &amp; credentials</div>
                <div>• {myCreations.length} creation(s), {myPosts.length} wall post(s), &amp; {creatorSocials.length} social link(s)</div>
                <div>• Collections, bookmarks, chat history, &amp; {verifications.filter((v) => v.userId === liveCreator.userId || v.userId === liveCreator.id).length} verification record(s)</div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteProfileConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteProfileConfirmOpen(false);
                  deleteUserProfile(liveCreator.id, deleteProfileReason);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md shadow-red-600/25 transition-all cursor-pointer active:scale-[0.98]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Yes, Delete Profile</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Art Student -> Professional Artist Prime-Gated Switch Modal */}
      {switchProModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Switch from Art Student to Professional Artist"
          className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSwitchProModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br from-white via-[#FDFCFA] to-[#F7F4EE] shadow-2xl text-slate-900 animate-in zoom-in-95 duration-150">
            <div
              className="h-1 w-full bg-gradient-to-r from-[#0B1E38] via-[#0E7490] to-[#B45309]"
              aria-hidden="true"
            />
            <div className="p-6 sm:p-7 space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-stone-200/80 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-md ${
                      isPrime ? 'bg-[#0B556A]' : 'bg-amber-600'
                    }`}
                  >
                    {isPrime ? <Sparkles className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-base sm:text-lg text-[#0B1E38] leading-tight">
                      {isPrime
                        ? 'Switch to Professional Artist'
                        : 'Prime Seal Required to Switch'}
                    </h3>
                    <p className="text-xs font-semibold text-[#A14B0C] mt-0.5">
                      {isPrime
                        ? 'Prime Art Student → Professional Artist (Prime Seal Active by Default)'
                        : 'Art Student with Basic Seal must upgrade to Prime Seal first'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSwitchProModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-stone-100 transition-colors cursor-pointer"
                  aria-label="Close dialog"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {!isPrime ? (
                /* ========================================================= */
                /* STATE A: BASIC SEAL ART STUDENT — MUST UPGRADE TO PRIME   */
                /* ========================================================= */
                <>
                  {/* 3-Step Visual Seal Progression */}
                  <div className="rounded-2xl border border-amber-200/90 bg-amber-50/55 p-4">
                    <div className="grid grid-cols-3 items-center gap-2 text-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <img
                          src={getSealUrl(basicSealToUse)}
                          alt="Art Student Basic Seal"
                          className="h-14 w-14 object-contain drop-shadow-xs"
                        />
                        <span className="text-[11px] font-bold text-slate-800 leading-tight">
                          Art Student
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white border border-stone-200 text-slate-600">
                          Current · Basic Seal
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-1.5">
                        <img
                          src={getSealUrl(primeSealToUse)}
                          alt="Art Student Prime Seal"
                          className="h-14 w-14 object-contain drop-shadow-sm ring-2 ring-amber-400/70 rounded-full bg-white/80 p-0.5"
                        />
                        <span className="text-[11px] font-bold text-amber-900 leading-tight">
                          Step 1 · Upgrade
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900">
                          Prime Seal First
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-1.5">
                        <img
                          src={getSealUrl(
                            getIndividualTierSealSrc(
                              'prime',
                              'Professional Artist',
                              false,
                              'Individual'
                            )
                          )}
                          alt="Professional Artist Prime Seal"
                          className="h-14 w-14 object-contain drop-shadow-sm"
                        />
                        <span className="text-[11px] font-bold text-[#0B556A] leading-tight">
                          Step 2 · Switch
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#0B556A]/10 border border-[#0B556A]/25 text-[#0B556A]">
                          Pro · Prime Seal
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <p>
                      An <strong className="text-[#0B1E38]">Art Student with a Basic Seal</strong> cannot switch directly to{' '}
                      <strong className="text-[#0B1E38]">Professional Artist</strong>.
                    </p>
                    <p className="text-xs text-slate-600">
                      Upgrade your Art Student profile to <strong className="text-amber-800">Prime Seal</strong> first. Once your Prime Seal is active, you can immediately switch to{' '}
                      <strong className="text-[#0B556A]">Professional Artist</strong> — and your migrated Professional Artist profile will retain the{' '}
                      <strong className="text-[#0B556A]">Prime Seal by default</strong> along with complete Professional Artist tools and Public Page.
                    </p>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200/80">
                    <button
                      type="button"
                      onClick={() => setSwitchProModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSwitchProModalOpen(false);
                        setIsFollowingPageOpen(false);
                        setActiveSecondaryTab('prime');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 hover:bg-stone-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                    >
                      View My Prime
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSwitchProModalOpen(false);
                        openPrimeCheckoutModal();
                      }}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#D97706] hover:from-[#FBBF24] hover:to-[#F59E0B] text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <Crown className="h-3.5 w-3.5 fill-slate-950" />
                      <span>Upgrade to Prime Seal · ₹{PRIME_ANNUAL_PRICE}/yr</span>
                    </button>
                  </div>
                </>
              ) : (
                /* ========================================================= */
                /* STATE B: PRIME ART STUDENT — CONFIRM FULL PRO MIGRATION   */
                /* ========================================================= */
                <>
                  {/* Visual Seal Carry-Over Banner */}
                  <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-r from-emerald-50/70 via-white to-cyan-50/60 p-4 flex items-center justify-around gap-3">
                    <div className="flex flex-col items-center text-center gap-1">
                      <img
                        src={getSealUrl(primeSealToUse)}
                        alt="Art Student Prime Seal"
                        className="h-16 w-16 object-contain drop-shadow-sm"
                      />
                      <span className="text-xs font-bold text-slate-800">Art Student</span>
                      <span className="text-[11px] font-semibold text-emerald-700">Prime Seal Active</span>
                    </div>

                    <div className="flex flex-col items-center text-[#0B556A]">
                      <ArrowRight className="h-5 w-5" />
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider mt-0.5">
                        Default Prime
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center gap-1">
                      <img
                        src={getSealUrl(
                          getIndividualTierSealSrc(
                            'prime',
                            'Professional Artist',
                            false,
                            'Individual'
                          )
                        )}
                        alt="Professional Artist Prime Seal"
                        className="h-16 w-16 object-contain drop-shadow-md"
                      />
                      <span className="text-xs font-bold text-[#0B1E38]">Professional Artist</span>
                      <span className="text-[11px] font-bold text-[#A14B0C]">
                        Prime Seal by Default
                      </span>
                    </div>
                  </div>

                  {/* Full Professional Artist Infrastructure Checklist */}
                  <div className="rounded-2xl border border-stone-200/90 bg-white p-4 space-y-2 text-xs text-slate-700">
                    <div className="font-bold text-[#0B1E38] uppercase tracking-wider text-[11px]">
                      Complete Professional Artist Infrastructure Unlocked:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Professional Artist Prime Seal</strong> active through{' '}
                          {primeStatus.formattedValidThrough || 'your current term'}
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Complete Public Page</strong> with Showcase, Storefront, Calendar &amp; Direct Inquiry
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Official Permanent AO ID</strong> ({artistOceanId}) &amp; Verified Registry Record
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>AO Mart Storefront</strong> (0% commission direct sales &amp; deliveries)
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>Auto Biography Studio</strong> (4-tab editorial builder &amp; public reader)
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>
                          <strong>AO Awards, Visiting Card</strong> &amp; Regional Artist Circles
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200/80">
                    <button
                      type="button"
                      onClick={() => setSwitchProModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfirmSwitchToProfessional(true)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#0B556A]/30 bg-[#0B556A]/10 hover:bg-[#0B556A]/15 text-[#0B556A] font-bold text-xs transition-colors cursor-pointer"
                    >
                      <Globe className="h-3.5 w-3.5" />
                      <span>Switch &amp; View Public Page</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConfirmSwitchToProfessional(false)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B556A] hover:bg-[#084252] text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-[0.98]"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Confirm Switch to Professional Artist</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
