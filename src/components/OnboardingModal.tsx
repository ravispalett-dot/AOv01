import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory, UserType, ProfileType } from '../types';
import { INDIA_STATES_DATA, ALL_INDIAN_STATES } from '../data/indiaLocations';
import { ProfilePhotoCropModal } from './ProfilePhotoCropModal';
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  User,
  Users,
  Building2,
  GraduationCap,
  Star,
  Compass,
  Award,
  Music,
  Palette,
  Camera,
  PenTool,
  Activity,
  Film,
  Utensils,
  Scissors,
  Layers,
  HelpCircle,
  Phone,
  MapPin,
  Globe2,
  Mail,
  CheckCircle2,
  Laptop,
  Video,
  ShieldCheck,
  KeyRound,
  RotateCw,
  Upload,
  Crop,
  Copy,
  Share2,
  Plus,
  ExternalLink,
  CheckCheck,
  AlertTriangle,
  Calendar,
  Radio,
  Mic2,
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { MembershipSeal } from './seals/MembershipSeal';
import { getUserPersona } from '../utils/userPersona';
import { compressImageFile } from '../utils/imageUtils';

// User Type Options
export const USER_TYPES: { type: UserType; title: string; desc: string; icon: any; circlesBadge: string }[] = [
  {
    type: 'Art Explorer',
    title: 'Art Explorer',
    desc: 'Multi-discipline collector & curator. Auto-enrolled into 3 regional circles per discipline (1 disc = 3 circles, 3 discs = 9 circles).',
    circlesBadge: 'Multi-Discipline · 3 Circles per Discipline',
    icon: Compass,
  },
  {
    type: 'Art Student',
    title: 'Art Student',
    desc: 'Apprentice developing craft in a single discipline. Auto-enrolled into 3 regional circles by default.',
    circlesBadge: 'Single Discipline · 3 Default Circles',
    icon: GraduationCap,
  },
  {
    type: 'Professional Artist',
    title: 'Professional Artist',
    desc: 'Active creator & performer in a single discipline. Auto-enrolled into 3 regional circles by default.',
    circlesBadge: 'Single Discipline · 3 Default Circles',
    icon: Award,
  },
];

// Profile Type Options
export const PROFILE_TYPES: { type: ProfileType; title: string; desc: string; emoji: string; icon: any }[] = [
  {
    type: 'Individual',
    title: 'Individual',
    desc: 'Solo creator, student, collector, or practitioner',
    emoji: '👤',
    icon: User,
  },
  {
    type: 'Music Band / Ensemble',
    title: 'Music Band / Ensemble',
    desc: 'Band, choir, orchestra, or musical collective',
    emoji: '🎵',
    icon: Music,
  },
  {
    type: 'Collective / Troupe',
    title: 'Collective / Troupe',
    desc: 'Dance group, theatre troupe, artist collective',
    emoji: '🎭',
    icon: Sparkles,
  },
  {
    type: 'Art School',
    title: 'Art School',
    desc: 'Academy, college, or training institution',
    emoji: '🏫',
    icon: GraduationCap,
  },
  {
    type: 'Organization',
    title: 'Organization',
    desc: 'Trust, NGO, foundation, cultural institution',
    emoji: '🏢',
    icon: Building2,
  },
  {
    type: 'Public Figure',
    title: 'Public Figure',
    desc: 'Recognized artist, maestro, celebrity, influencer',
    emoji: '⭐',
    icon: Star,
  },
];

// Art Discipline Options requested by user in Signup application onboarding process:
export const ART_DISCIPLINES: {
  category: CreativeCategory;
  name: string;
  subtitle: string;
  icon: any;
  accentBg: string;
  accentText: string;
}[] = [
  { category: 'Music', name: 'Music', subtitle: 'Vocals, instruments, scoring', icon: Music, accentBg: 'bg-violet-50', accentText: 'text-violet-600' },
  { category: 'Visual Art', name: 'Visual Art', subtitle: 'Painting, sculpture, sketching', icon: Palette, accentBg: 'bg-rose-50', accentText: 'text-rose-600' },
  { category: 'Photography', name: 'Photography', subtitle: 'Portraits, documentary, aerial', icon: Camera, accentBg: 'bg-cyan-50', accentText: 'text-cyan-600' },
  { category: 'Writing', name: 'Writing', subtitle: 'Poetry, fiction, literature', icon: PenTool, accentBg: 'bg-amber-50', accentText: 'text-amber-600' },
  { category: 'Dance', name: 'Dance', subtitle: 'Classical, contemporary, street', icon: Activity, accentBg: 'bg-fuchsia-50', accentText: 'text-fuchsia-600' },
  { category: 'Film', name: 'Film', subtitle: 'Cinema, directing, cinematography', icon: Film, accentBg: 'bg-orange-50', accentText: 'text-orange-600' },
  { category: 'Makup Artist', name: 'Makup Artist', subtitle: 'Bridal, editorial, SFX & stage', icon: Sparkles, accentBg: 'bg-pink-50', accentText: 'text-pink-600' },
  { category: 'Cheff', name: 'Cheff', subtitle: 'Culinary arts, gastronomy, pastry', icon: Utensils, accentBg: 'bg-emerald-50', accentText: 'text-emerald-600' },
  { category: 'Digital/IT', name: 'Digital/IT', subtitle: 'Creative tech, GenAI, Web3, code', icon: Laptop, accentBg: 'bg-sky-50', accentText: 'text-sky-600' },
  { category: 'Content Creator', name: 'Content Creator', subtitle: 'Vlogs, podcasts, live streams', icon: Video, accentBg: 'bg-red-50', accentText: 'text-red-600' },
  { category: 'Theatre', name: 'Theatre', subtitle: 'Acting, stagecraft, dramatics', icon: Users, accentBg: 'bg-indigo-50', accentText: 'text-indigo-600' },
  { category: 'Craft', name: 'Craft', subtitle: 'Handicraft, pottery, weaving', icon: Scissors, accentBg: 'bg-yellow-50', accentText: 'text-yellow-700' },
  { category: 'Design', name: 'Design', subtitle: 'Fashion, graphic, industrial', icon: Layers, accentBg: 'bg-teal-50', accentText: 'text-teal-600' },
  { category: 'Other', name: 'Other', subtitle: 'Custom or multidisciplinary art', icon: HelpCircle, accentBg: 'bg-slate-100', accentText: 'text-slate-600' },
];

// Clean empty profile avatar placeholder (neutral SVG silhouette thumbnail)
const EMPTY_PROFILE_THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160' width='160' height='160'%3E%3Crect width='160' height='160' fill='%23f1f5f9' rx='32'/%3E%3Ccircle cx='80' cy='62' r='28' fill='%2394a3b8'/%3E%3Cpath d='M36 136c0-24.3 19.7-44 44-44s44 19.7 44 44' fill='%2394a3b8'/%3E%3C/svg%3E";

const INDIVIDUAL_STAGES = [
  { number: 1, label: 'Identity', title: 'Creative Identity' },
  { number: 2, label: 'Discipline', title: 'Art Discipline' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'Creator Pass & Launch' },
];

const BAND_STAGES = [
  { number: 1, label: 'Identity', title: 'Creative Identity' },
  { number: 2, label: 'Artist Profile', title: 'Professional Artist Profile' },
  { number: 3, label: 'Music Band Page', title: 'Music Band Page & Brand' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'Band Pass & Launch' },
];

// Helper to count words for minimum requirement enforcement
export const countWords = (text: string): number => {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
};

// 318-word production-ready musical biography template for bands and ensembles
const SAMPLE_BAND_BIO =
  "Formed with a shared passion for genre-defying sonic exploration and artistic unity, our ensemble weaves together traditional melodic sensibilities with contemporary progressive rock, jazz improvisation, and ambient electronic soundscapes. Grounded in years of dedicated musicianship, collective songwriting, and studio experimentation, our sound is characterized by dynamic polyrhythms, rich acoustic and electric instrumentation, layered multi-part vocal harmonies, and evocative storytelling that resonates deeply across diverse audiences, cultural venues, and concert halls nationwide.\n\nOur lineup brings together seasoned vocalists, instrumentalists, sound designers, and arrangers who draw deep inspiration from timeless classical roots while fearlessly pushing modern production boundaries. Over our creative journey, we have performed extensively across premier national music festivals, cultural auditoriums, university amphitheaters, and intimate club gigs, building a vibrant and devoted community of music lovers who appreciate authentic artistic expression and sonic craft.\n\nOur core creative philosophy centers on artistic honesty, spontaneous live energy, and continuous auditory experimentation. We believe that live music is a transformative shared human experience that dissolves barriers, heals spirits, and bridges cultural divides. Every single live performance is approached with meticulous attention to detail, organic arrangements, and heartfelt spontaneity, ensuring an immersive, powerful, and unforgettable auditory journey for every listener in attendance.\n\nAs we embark on this exciting chapter on ArtistOcean, we are actively collaborating with multidisciplinary visual creators, poets, choreographers, and audio producers to craft unique multimedia live experiences. We are preparing to release our upcoming full-length original studio album, alongside intimate acoustic live session recordings, official music videos, and behind-the-scenes rehearsal documentaries. We look forward to connecting with regional music chapters, booking agents, festival curators, and passionate listeners across India and around the globe. We are fully equipped, rehearsed, and open for live concert tours, festival bookings, college cultural events, and private showcases. We warmly invite you to join our musical voyage and immerse yourself in our living sonic universe.";

export const OnboardingModal: React.FC = () => {
  const {
    setActiveModal,
    completeOnboarding,
    activeModal,
    currentUser,
    showToast,
    setCurrentView,
    setSelectedCreatorId,
    getMusicBandId,
    returnToPreviousPage,
    previousPageBeforeAuth,
  } = useApp();

  // Step link copied state
  const [copiedLink, setCopiedLink] = useState(false);

  // Steps:
  // 1: Name, Gender, Profile Photo (Empty thumbnail / Upload with 1:1 Crop), User Type, Profile Type & Email ID
  // Individual Flow:
  // 2: Art Discipline
  // 3: Location Details (India, State, District, City)
  // 4: Mobile & OTP Verification
  // 5: Creator Pass & Launch Studio
  // Band / Ensemble Flow:
  // 2: Group Identity (Band Name, Band Email, Band Website, Logo with 1:1 Crop, Type, Intro min 300 words, Year)
  // 3: Musical Identity (Genres, Subgenres, Languages, Styles, Live shows)
  // 4: Location & Circle Adding (India, State, District, City + 3 Pre-seeded Circles)
  // 5: Mobile & OTP Verification
  // 6: Band Creator Pass & Launch Studio
  const [step, setStep] = useState<number>(1);

  // Field: Name, Gender & Email ID (Registrant details on Step 1)
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Non-Binary' | 'Prefer not to say' | ''>('');
  const [email, setEmail] = useState('');

  // Field: Profile Photo Upload & 1:1 Cropping (Stage 1) - starts with empty profile thumbnail
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState('');

  // Dedicated file input ref for Band Logo
  const bandLogoInputRef = useRef<HTMLInputElement>(null);
  const [targetCropType, setTargetCropType] = useState<'avatar' | 'bandLogo'>('avatar');

  // Field: User Type (Art Explorer, Art Student, Professional Artist)
  const [userType, setUserType] = useState<UserType>('Professional Artist');
  const persona = getUserPersona(userType);

  // Field: Profile Type (Individual, Music Band / Ensemble, Art School, Organization, Public Figure, Art Group)
  const [profileType, setProfileType] = useState<ProfileType>('Individual');

  // Field: Art Discipline - Multiple selections allowed for Art Explorer, single selection for Artists/Students
  const [selectedDisciplines, setSelectedDisciplines] = useState<CreativeCategory[]>(['Music']);
  const [selectedDiscipline, setSelectedDiscipline] = useState<CreativeCategory>('Music');
  const [otherDiscipline, setOtherDiscipline] = useState('');

  // Field: Location Details
  const country = 'India'; // Country is always selected to India
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [cityVillage, setCityVillage] = useState('');

  // Field: Mobile & OTP Verification
  const countryCode = '+91';
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [isMobileVerified, setIsMobileVerified] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [otpError, setOtpError] = useState('');

  // Optional Bio
  const [bio, setBio] = useState('');

  // Available districts based on selected state
  const availableDistricts = INDIA_STATES_DATA[state] || ['Default District'];

  // Dedicated Music Band / Ensemble Onboarding State
  const [inBandFlow, setInBandFlow] = useState(false);
  const [pendingBandCreationAfterOnboarding, setPendingBandCreationAfterOnboarding] = useState(false);
  const [bandName, setBandName] = useState('');
  const [bandEmail, setBandEmail] = useState('');
  const [bandWebsite, setBandWebsite] = useState('');
  const [bandLogo, setBandLogo] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomBandLogo, setIsCustomBandLogo] = useState(false);
  const [bandType, setBandType] = useState<'Band' | 'Choir' | 'Orchestra' | 'Instrumental Ensemble' | 'Other'>('Band');
  const [bandTypeOther, setBandTypeOther] = useState('');
  const [bandIntro, setBandIntro] = useState('');
  const [bandYearEstablished, setBandYearEstablished] = useState('');

  // Step 3 Musical Identity state
  const [bandPrimaryGenre, setBandPrimaryGenre] = useState('Rock / Alternative');
  const [bandSubgenre, setBandSubgenre] = useState('');
  const [bandLanguages, setBandLanguages] = useState<string[]>(['English', 'Hindi']);
  const [customLanguageInput, setCustomLanguageInput] = useState('');
  const [bandStyles, setBandStyles] = useState<string[]>(['Original Compositions', 'Live Improvisation']);
  const [customStyleInput, setCustomStyleInput] = useState('');
  const [bandAvailableForLive, setBandAvailableForLive] = useState<boolean>(true);

  // Active stages list adapting to Band vs Individual
  const STAGES = inBandFlow ? BAND_STAGES : INDIVIDUAL_STAGES;

  // Discipline change warning modal state during band onboarding
  const [showDisciplineChangeModal, setShowDisciplineChangeModal] = useState(false);
  const [targetDiscipline, setTargetDiscipline] = useState<CreativeCategory | null>(null);
  const [showArtistPrerequisitePopup, setShowArtistPrerequisitePopup] = useState(false);

  // Update district when state changes
  const handleStateChange = (newState: string) => {
    setState(newState);
    const districts = INDIA_STATES_DATA[newState];
    if (districts && districts.length > 0) {
      setDistrict(districts[0]);
    } else {
      setDistrict('');
    }
  };

  // Handle Profile Photo Browse & Upload -> Opens 1:1 Crop Modal
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      showToast('Image file size should be less than 12MB');
      return;
    }

    compressImageFile(file, 800, 800, 0.85).then((result) => {
      if (result) {
        setTargetCropType('avatar');
        setImageToCrop(result);
        setCropModalOpen(true);
      }
    }).catch(() => {
      showToast('Could not process this image. Please try another file.');
    });
    e.target.value = '';
  };

  // Dedicated Band Logo Browse & Upload -> Opens 1:1 Crop Modal
  const handleBandLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP)');
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      showToast('Image file size should be less than 12MB');
      return;
    }

    compressImageFile(file, 800, 800, 0.85).then((result) => {
      if (result) {
        setTargetCropType('bandLogo');
        setImageToCrop(result);
        setCropModalOpen(true);
      }
    }).catch(() => {
      showToast('Could not process this band logo image. Please try another.');
    });
    e.target.value = '';
  };

  const handleOpenCropForCurrent = () => {
    if (!isCustomPhoto) {
      showToast('Please browse and upload a photo first');
      fileInputRef.current?.click();
      return;
    }
    setTargetCropType('avatar');
    setImageToCrop(avatar);
    setCropModalOpen(true);
  };

  const handleOpenCropForBand = () => {
    if (!isCustomBandLogo || bandLogo === EMPTY_PROFILE_THUMBNAIL) {
      showToast('Please browse and select a band logo first');
      bandLogoInputRef.current?.click();
      return;
    }
    setTargetCropType('bandLogo');
    setImageToCrop(bandLogo);
    setCropModalOpen(true);
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    if (targetCropType === 'bandLogo') {
      setBandLogo(croppedDataUrl);
      setIsCustomBandLogo(true);
      showToast('Band logo cropped to 1:1 square ratio!');
    } else {
      setAvatar(croppedDataUrl);
      setIsCustomPhoto(true);
      showToast('Profile photo cropped to 1:1 square ratio!');
    }
  };

  // Timer countdown for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Whenever the onboarding flow is opened, always reset to Stage 1 and clear exit confirmation
  useEffect(() => {
    if (activeModal === 'onboarding') {
      setShowExitConfirm(false);
      setInBandFlow(false);
      setStep(1);
      setName('');
      setGender('');
      setEmail('');
      setAvatar(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomPhoto(false);
      setUserType('Professional Artist');
      setProfileType('Individual');
      setSelectedDiscipline('Music');
      setOtherDiscipline('');
      setState('Karnataka');
      setDistrict('Bengaluru Urban');
      setCityVillage('');
      setMobileNumber('');
      setOtpSent(false);
      setOtpCode('');
      setGeneratedOtp('');
      setIsMobileVerified(false);
      setCountdown(0);
      setOtpError('');
      // Reset band fields
      setBandName('');
      setBandLogo(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomBandLogo(false);
      setBandType('Band');
      setBandTypeOther('');
      setBandIntro('');
      setBandYearEstablished('');
      setBandPrimaryGenre('Rock / Alternative');
      setBandSubgenre('');
      setBandLanguages(['English', 'Hindi']);
      setCustomLanguageInput('');
      setBandStyles(['Original Compositions', 'Live Improvisation']);
      setCustomStyleInput('');
      setBandAvailableForLive(true);
    }
  }, [activeModal]);

  // Listen for institutional onboarding intent from Academia landing page
  useEffect(() => {
    const handleInstitutionalOnboarding = (e: Event) => {
      const customEvent = e as CustomEvent<{ profileType?: ProfileType; userType?: UserType }>;
      if (customEvent.detail?.profileType) {
        setProfileType(customEvent.detail.profileType);
      }
      if (customEvent.detail?.userType) {
        setUserType(customEvent.detail.userType);
      }
    };
    window.addEventListener('artistocean:open-institutional-onboarding', handleInstitutionalOnboarding);
    return () => {
      window.removeEventListener('artistocean:open-institutional-onboarding', handleInstitutionalOnboarding);
    };
  }, []);

  const getPreviousPageName = () => {
    switch (previousPageBeforeAuth?.view) {
      case 'landing':
        return 'Home Screen';
      case 'academia':
        return 'Academia';
      case 'discover':
        return 'Explore Artists';
      case 'home':
        return 'AO Wall';
      case 'circles':
      case 'circle-detail':
        return 'Circles';
      case 'profile':
        return 'Artist Profile';
      case 'admin':
        return 'Admin Panel';
      default:
        return 'Previous Page';
    }
  };

  const handleCloseModal = () => {
    returnToPreviousPage();
    setStep(1);
  };

  // Intercept exit action to show confirmation during active onboarding
  const handleExitClick = () => {
    const finalStep = 5;
    if (step === finalStep) {
      handleLaunchProfile();
    } else {
      setShowExitConfirm(true);
    }
  };

  const handleConfirmExit = () => {
    setShowExitConfirm(false);
    handleCloseModal();
    showToast(`Returned to ${getPreviousPageName()}`);
  };

  const handleCancelExit = () => {
    setShowExitConfirm(false);
  };

  // Close & return to previous page on Escape key, prompting confirmation if in active onboarding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const finalStep = 5;
      if (e.key === 'Escape' && activeModal === 'onboarding' && !cropModalOpen) {
        if (showExitConfirm) {
          setShowExitConfirm(false);
        } else if (step < finalStep) {
          setShowExitConfirm(true);
        } else {
          handleCloseModal();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, cropModalOpen, showExitConfirm, step, inBandFlow, returnToPreviousPage]);

  const handleLaunchProfile = () => {
    if (pendingBandCreationAfterOnboarding) {
      setPendingBandCreationAfterOnboarding(false);
      setInBandFlow(true);
      setProfileType('Music Band / Ensemble');
      setStep(2);
      showToast('Professional Artist profile created! Now, let\'s create your Music Band / Ensemble profile.');
      return;
    }

    const isBand = profileType === 'Music Band / Ensemble' || inBandFlow;
    const displayName = isBand && bandName.trim() ? bandName.trim() : (name || 'Creator');
    setActiveModal(null);
    setCurrentView('profile');
    if (isBand) {
      const bandId = getMusicBandId();
      if (bandId) {
        setSelectedCreatorId(bandId);
      }
    } else if (currentUser?.profileId) {
      setSelectedCreatorId(currentUser.profileId);
    }
    showToast(
      isBand
        ? `Welcome to your Music Band Page, ${displayName}!`
        : `Welcome to your artist studio, ${displayName}!`
    );
  };

  const handlePublishFirstCreation = () => {
    setActiveModal('create-creation');
    setCurrentView('profile');
    if (currentUser?.profileId) {
      setSelectedCreatorId(currentUser.profileId);
    }
    showToast('Upload your first masterpiece to your portfolio!');
  };

  const handleExploreCircles = () => {
    setActiveModal(null);
    setCurrentView('circles');
    showToast(`Exploring circles in ${state}, India!`);
  };

  const handleExploreWall = () => {
    setActiveModal(null);
    setCurrentView('home');
    showToast('Browsing creative works on the AO Wall!');
  };

  const handleCopyProfileLink = () => {
    const isBand = profileType === 'Music Band / Ensemble' || inBandFlow;
    const targetName = isBand && bandName.trim() ? bandName.trim() : (name || 'creator');
    const handleName = targetName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const url = `${window.location.origin}/#${isBand ? 'band-profile' : 'profile'}-${handleName}`;
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedLink(true);
      showToast(`${isBand ? 'Music Band Page' : 'Artist profile'} link copied to clipboard!`);
      setTimeout(() => setCopiedLink(false), 2500);
    }).catch(() => {
      setCopiedLink(true);
      showToast('Link: ' + url);
      setTimeout(() => setCopiedLink(false), 2500);
    });
  };

  const handleSharePass = () => {
    const isBand = profileType === 'Music Band / Ensemble' || inBandFlow;
    const targetName = isBand && bandName.trim() ? bandName.trim() : (name || 'creator');
    const handleName = targetName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const url = `${window.location.origin}/#${isBand ? 'band-profile' : 'profile'}-${handleName}`;
    if (navigator.share) {
      navigator.share({
        title: `${targetName} · ArtistOcean ${isBand ? 'Music Band Page & Pass' : 'Digital Creator Pass'}`,
        text: `Check out ${targetName}'s verified ${isBand ? 'Music Band Page' : 'creator profile'} on ArtistOcean!`,
        url,
      }).catch(() => {});
    } else {
      handleCopyProfileLink();
    }
  };

  if (activeModal !== 'onboarding') return null;

  // Handle Send Mobile OTP
  const handleSendOtp = () => {
    const cleanNumber = mobileNumber.replace(/\D/g, '');
    if (!cleanNumber || cleanNumber.length < 10) {
      showToast('Please enter a valid 10-digit mobile number');
      return;
    }

    const demoCode = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(demoCode);
    setOtpSent(true);
    setOtpError('');
    setCountdown(30);
    showToast(`Verification code sent to +91 ${mobileNumber}`);
  };

  // Handle Verify Mobile OTP
  const handleVerifyOtp = (codeToVerify?: string) => {
    const code = (codeToVerify || otpCode).trim();
    if (!code) {
      setOtpError('Please enter the 4-digit verification code');
      return;
    }

    if (code === generatedOtp || code === '1234') {
      setIsMobileVerified(true);
      setOtpError('');
      showToast('Mobile number verified successfully!');
    } else {
      setOtpError('Invalid code. Please enter the correct 4-digit OTP.');
    }
  };

  const handleFinishSignup = () => {
    if (!isMobileVerified) {
      showToast('Please verify your mobile number with OTP first');
      return;
    }

    const isBand = profileType === 'Music Band / Ensemble' || inBandFlow;
    const effectiveName = isBand && bandName.trim() ? bandName.trim() : (name.trim() || 'Independent Artist');

    const isMultipleDisciplines = userType === 'Art Explorer' && !isBand;
    const finalCategories: CreativeCategory[] = isBand
      ? ['Music']
      : isMultipleDisciplines
      ? selectedDisciplines
      : [selectedDiscipline];

    const effectiveDisciplineName = isBand
      ? `Music · ${bandType}${bandPrimaryGenre ? ` (${bandPrimaryGenre})` : ''}`
      : selectedDiscipline === 'Other' && otherDiscipline.trim()
      ? otherDiscipline.trim()
      : isMultipleDisciplines
      ? selectedDisciplines.join(', ')
      : selectedDiscipline;

    const finalBio = isBand
      ? (bandIntro.trim() || `${bandType} based in ${cityVillage || 'Bengaluru'}, ${district || 'Bengaluru Urban'}, ${state || 'Karnataka'}. Genre: ${bandPrimaryGenre}${bandSubgenre ? ` (${bandSubgenre})` : ''}. Available for live shows: ${bandAvailableForLive ? 'Yes' : 'No'}`)
      : (bio.trim() || `${userType} in ${effectiveDisciplineName} · Based in ${cityVillage}, ${district}, ${state}, India`);

    const finalEmail = isBand
      ? (bandEmail.trim() || email.trim() || `band-${Date.now()}@artistocean.com`)
      : (email.trim() || `artist-${Date.now()}@artistocean.com`);

    const resolvedBandLogo =
      isBand && (isCustomBandLogo || isCustomPhoto)
        ? bandLogo !== EMPTY_PROFILE_THUMBNAIL
          ? bandLogo
          : avatar
        : avatar;

    completeOnboarding({
      name: effectiveName,
      artistName: effectiveName,
      email: finalEmail,
      userType: isBand ? 'Professional Artist' : userType,
      profileType,
      gender: gender || 'Prefer not to say',
      categories: finalCategories,
      primaryCategory: isBand ? 'Music' : (finalCategories[0] || 'Visual Art'),
      mobileNumber: `${countryCode} ${mobileNumber.trim()}`,
      country: 'India',
      state: state.trim() || 'Karnataka',
      district: district.trim() || 'Bengaluru Urban',
      cityVillage: cityVillage.trim() || 'Bengaluru',
      avatar: resolvedBandLogo,
      bio: finalBio,
      artStyle: isBand ? `${bandType} · ${bandPrimaryGenre}${bandSubgenre ? ` (${bandSubgenre})` : ''}` : effectiveDisciplineName,
      creatorType: isBand ? 'group' : 'independent',
      groupName: isBand ? bandName.trim() : undefined,
      socials: isBand && bandWebsite.trim() ? [{ platform: 'website', url: bandWebsite.trim() }] : undefined,
      bandDetails: isBand
        ? {
            registrantName: name.trim() || 'Authorized Band Registrant',
            registrantEmail: email.trim() || finalEmail,
            registrantAvatar: isCustomPhoto ? avatar : undefined,
            registrantGender: gender || 'Prefer not to say',
            bandName: bandName.trim() || effectiveName,
            bandEmail: bandEmail.trim() || finalEmail,
            bandWebsite: bandWebsite.trim() || 'https://artistocean.art',
            bandLogo: resolvedBandLogo,
            bandType,
            bandTypeOther: bandType === 'Other' ? bandTypeOther.trim() : undefined,
            shortIntro: bandIntro.trim() || finalBio,
            yearEstablished: bandYearEstablished.trim() || '2022',
            primaryGenre: bandPrimaryGenre,
            subgenre: bandSubgenre.trim() || undefined,
            languagesPerformed: bandLanguages,
            musicStyles: bandStyles,
            availableForLive: bandAvailableForLive,
          }
        : undefined,
    });

    setStep(5);
    showToast(
      isBand
        ? `Band Pass issued for ${effectiveName}! Your Music Band Page & Professional Artist Profile are ready.`
        : `Welcome to ArtistOcean, ${effectiveName}! Your profile is ready.`
    );
  };

  // Computed meta values for discipline and pass details
  const disciplineMeta = ART_DISCIPLINES.find((d) => d.name === selectedDiscipline) || ART_DISCIPLINES[0];
  const DisciplineIcon = profileType === 'Music Band / Ensemble' ? Music : (disciplineMeta?.icon || Palette);
  const cleanMobileSuffix = mobileNumber.replace(/\D/g, '').slice(-4) || '2026';
  const stateCode = (state.slice(0, 2) || 'IN').toUpperCase();
  const memberId = `AO-${stateCode}-2026-${cleanMobileSuffix}`;
  const displayDiscipline =
    profileType === 'Music Band / Ensemble'
      ? `Music · ${bandType} (${bandPrimaryGenre})`
      : userType === 'Art Explorer'
      ? selectedDisciplines.join(', ')
      : selectedDiscipline === 'Other' && otherDiscipline.trim()
      ? `${otherDiscipline} (Other)`
      : selectedDiscipline;

  const isConfirmationStep = step === 5;

  const currentStageTitle = inBandFlow
    ? step === 1
      ? 'Stage 01 · Creative Identity'
      : step === 2
      ? 'Stage 02 · Professional Artist Profile'
      : step === 3
      ? 'Stage 03 · Music Band Page & Brand'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Stage 05 · Band Pass & Studio Launch'
    : step === 1
    ? 'Stage 01 · Creative Identity'
    : step === 2
    ? 'Stage 02 · Art Discipline'
    : step === 3
    ? 'Stage 03 · Regional Location'
    : step === 4
    ? 'Stage 04 · Mobile Verification'
    : 'Stage 05 · Official Creator Pass & Studio Launch';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white text-slate-900 min-h-screen flex flex-col font-sans selection:bg-cyan-100 selection:text-cyan-950 animate-in fade-in duration-300">
      {/* ================= LIVE OCEAN BACKGROUND (Logged-Out State Aesthetics) ================= */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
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
            background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.85) 60%, #ffffff 100%)',
          }}
        />
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.12), transparent, rgba(255, 255, 255, 0.95))',
          }}
        />

        {/* Luminous Ambient Light Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[380px] rounded-full blur-[140px] pointer-events-none z-0 bg-sky-400/20" />
      </div>

      {/* ================= FULL-BLEED STICKY TOP NAVIGATION BAR ================= */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="w-full px-4 sm:px-8 lg:px-10 py-3.5 flex items-center justify-between gap-3">
          {/* Zone 1: Brand & Kicker */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ArtistOceanLogo isDark={false} size="sm" showText={true} />
            <span className="hidden xl:inline-block text-slate-300">·</span>
            <span className="hidden xl:inline-block text-xs font-semibold uppercase tracking-wider text-cyan-800 font-mono">
              {isConfirmationStep ? 'Registration Confirmed' : inBandFlow ? 'Band Registration' : 'Creator Registration'}
            </span>
          </div>

          {/* Zone 2: Desktop Dynamic Progress Indicator */}
          <nav
            aria-label="Onboarding progress"
            className="hidden lg:flex items-center gap-1.5 text-xs"
          >
            {STAGES.map((s, idx) => {
              const isCurrent = step === s.number;
              const isPast = step > s.number;
              return (
                <React.Fragment key={s.number}>
                  <button
                    type="button"
                    onClick={() => {
                      if (isPast) setStep(s.number);
                    }}
                    disabled={!isPast && !isCurrent}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-1 ${
                      isCurrent
                        ? 'bg-slate-900 border-slate-900 text-white onboarding-white-text font-bold shadow-xs ring-2 ring-cyan-500/25'
                        : isPast
                        ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950 font-semibold hover:bg-emerald-100/80 hover:border-emerald-300 cursor-pointer'
                        : 'bg-slate-50 border-slate-200/90 text-slate-700 font-semibold cursor-default'
                    }`}
                    style={isCurrent ? { color: '#ffffff' } : undefined}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold leading-none ${
                        isPast
                          ? 'bg-emerald-600 text-white onboarding-white-text'
                          : isCurrent
                          ? 'bg-cyan-500 text-white onboarding-white-text shadow-2xs'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                      style={isPast || isCurrent ? { color: '#ffffff' } : undefined}
                    >
                      {isPast ? (
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      ) : (
                        s.number
                      )}
                    </span>
                    <span
                      className={`whitespace-nowrap tracking-tight ${
                        isCurrent
                          ? 'text-white onboarding-white-text font-bold'
                          : isPast
                          ? 'text-emerald-950 font-semibold'
                          : 'text-slate-700 font-semibold'
                      }`}
                      style={isCurrent ? { color: '#ffffff' } : undefined}
                    >
                      {s.label}
                    </span>
                  </button>
                  {idx < STAGES.length - 1 && (
                    <span
                      className={`h-px w-2.5 shrink-0 transition-colors ${
                        isPast ? 'bg-emerald-400' : 'bg-slate-300'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          {/* Zone 3: Step Count & Exit Affordance */}
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200/80 px-2.5 py-1 rounded-lg">
              {isConfirmationStep ? `Step ${STAGES.length} of ${STAGES.length} · Ready` : `Step ${step} of ${STAGES.length}`}
            </span>
            <button
              type="button"
              onClick={handleExitClick}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 transition-all cursor-pointer shadow-2xs active:scale-95"
              title={
                isConfirmationStep
                  ? 'Launch profile'
                  : `Exit and return to ${getPreviousPageName()}`
              }
              aria-label={`Exit and return to ${getPreviousPageName()}`}
            >
              {!isConfirmationStep && <ArrowLeft className="h-3.5 w-3.5 text-slate-500" />}
              <span>{isConfirmationStep ? 'Launch' : 'Exit'}</span>
              <X className="h-4 w-4 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Dynamic Stage Progress Bar (Adapts cleanly without crowding) */}
        <nav
          aria-label="Mobile onboarding progress"
          className="lg:hidden px-3 sm:px-6 pb-3 pt-1 border-t border-slate-100 bg-slate-50/60"
        >
          <div
            className="grid gap-1 sm:gap-1.5"
            style={{ gridTemplateColumns: `repeat(${STAGES.length}, minmax(0, 1fr))` }}
          >
            {STAGES.map((s) => {
              const isCurrent = step === s.number;
              const isPast = step > s.number;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => {
                    if (isPast) setStep(s.number);
                  }}
                  disabled={!isPast && !isCurrent}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-1 py-1.5 rounded-xl border text-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    isCurrent
                      ? 'bg-slate-900 border-slate-900 text-white onboarding-white-text font-bold shadow-xs ring-1 ring-cyan-500/30'
                      : isPast
                      ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950 font-semibold cursor-pointer'
                      : 'bg-white border-slate-200/90 text-slate-700 font-semibold cursor-default'
                  }`}
                  style={isCurrent ? { color: '#ffffff' } : undefined}
                >
                  <span
                    className={`flex h-4 w-4 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold leading-none ${
                      isPast
                        ? 'bg-emerald-600 text-white onboarding-white-text'
                        : isCurrent
                        ? 'bg-cyan-500 text-white onboarding-white-text'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                    style={isPast || isCurrent ? { color: '#ffffff' } : undefined}
                  >
                    {isPast ? (
                      <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                    ) : (
                      s.number
                    )}
                  </span>
                  <span
                    className={`text-[9px] sm:text-[11px] leading-tight truncate max-w-full ${
                      isCurrent
                        ? 'text-white onboarding-white-text font-bold'
                        : isPast
                        ? 'text-emerald-950 font-semibold'
                        : 'text-slate-700 font-semibold'
                    }`}
                    style={isCurrent ? { color: '#ffffff' } : undefined}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Full-Bleed Progress Bar Fill */}
        <div className="w-full h-1 bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 transition-all duration-300 ease-out"
            style={{ width: `${(step / STAGES.length) * 100}%` }}
          />
        </div>
      </header>

      {/* ================= STAGES 1 TO 5 CONTENT WRAPPER ================= */}
      {!isConfirmationStep && (
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8 relative z-10">
          {/* Section Header with Logged-Out Aesthetics */}
          <div className="border-b border-slate-200/80 pb-6 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs mb-3 border border-cyan-300/80 bg-white/90 text-cyan-900 shadow-md shadow-cyan-100/60 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full animate-pulse bg-cyan-600" />
              <span className="font-semibold">{currentStageTitle}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
              {inBandFlow ? (
                <>
                  {step === 1 && (
                    <>
                      Your Creative Identity.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Band Registrant.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Professional Artist Profile.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Artist & Circles.
                      </span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      Music Band Page & Brand.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Ensemble & Musical Identity.
                      </span>
                    </>
                  )}
                  {step === 4 && (
                    <>
                      Mobile Authentication.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Activate your band pass.
                      </span>
                    </>
                  )}
                </>
              ) : (
                <>
                  {step === 1 && (
                    <>
                      Your Creative Identity.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Begin in the ocean.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Select Your Discipline.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Define your craft.
                      </span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      Specify Your Location.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Connect across India.
                      </span>
                    </>
                  )}
                  {step === 4 && (
                    <>
                      Mobile Authentication.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Activate your pass.
                      </span>
                    </>
                  )}
                </>
              )}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 mt-2 font-normal leading-relaxed">
              {inBandFlow ? (
                <>
                  {step === 1 && 'Confirm your personal identity as the authorized registrant and representative for the ensemble.'}
                  {step === 2 && 'Complete your Professional Artist profile details, portrait, and home territory to unlock 3 regional music circles.'}
                  {step === 3 && 'Set up your ensemble name, 1:1 band logo, classification, primary genres, languages performed, and live show availability.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your Professional Artist & Music Band profiles.'}
                </>
              ) : (
                <>
                  {step === 1 && 'Upload your portrait, choose your art persona, and set your profile details.'}
                  {step === 2 && 'Pick the discipline that defines your creations. (Art Explorers may select multiple)'}
                  {step === 3 && 'Your territory connects you automatically with local and state creative circles.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your creator pass.'}
                </>
              )}
            </p>
          </div>

        {/* ================= STAGE 1: Identity ================= */}
        {step === 1 && !inBandFlow && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* 1. Role & Profile Structure (Who is this profile for?) */}
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Who is this profile for? <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PROFILE_TYPES.map((p) => {
                    const isSelected = profileType === p.type;
                    return (
                      <button
                        key={p.type}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          if (p.type === 'Music Band / Ensemble') {
                            setUserType('Professional Artist');
                            showToast('Prerequisite: First sign up as a Professional Artist, then register as a Band.');
                          }
                          setProfileType(p.type);
                          if (p.type !== 'Individual' && userType === 'Art Explorer') {
                            setUserType('Professional Artist');
                            setSelectedDisciplines([selectedDiscipline]);
                          }
                        }}
                        className={`relative p-3.5 pr-8 rounded-xl border text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                          isSelected
                            ? 'border-cyan-600 bg-cyan-50/60 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25 hover:bg-cyan-50/85'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {isSelected && (
                          <span
                            className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-600 text-white shadow-2xs"
                            aria-hidden="true"
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </span>
                        )}
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-sm">{p.emoji}</span>
                          <span
                            className={`text-xs ${
                              isSelected ? 'font-bold text-cyan-950' : 'font-semibold text-slate-800'
                            }`}
                          >
                            {p.title}
                          </span>
                        </div>
                        <p
                          className={`text-[10px] line-clamp-1 ${
                            isSelected ? 'text-slate-700 font-normal' : 'text-slate-500'
                          }`}
                        >
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {profileType === 'Music Band / Ensemble' && (
                <div className="p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs space-y-3 animate-in fade-in duration-200">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-purple-700 shrink-0" />
                    <span>
                      <strong>Professional Artist Prerequisite:</strong> You are first signing up as a Professional Artist with your art discipline by default set to <strong>Music</strong>. If you wish to change art discipline, then the band creation will not be possible. If you are already our member as Professional Artist then login and create a Music Band Page.
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal('login');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-white border border-purple-300 text-purple-950 font-bold hover:bg-purple-100 transition-all text-xs cursor-pointer shadow-2xs active:scale-95"
                    >
                      Login to Artist Profile
                    </button>
                  </div>
                </div>
              )}

              {profileType === 'Individual' && (
                <div className="space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Your Creative Journey / Artist Role <span className="text-rose-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {USER_TYPES.map((u) => {
                      const isSelected = userType === u.type;
                      const Icon = u.icon;
                      return (
                        <button
                          key={u.type}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setUserType(u.type);
                            if (u.type !== 'Art Explorer') {
                              setSelectedDisciplines([selectedDiscipline]);
                            }
                          }}
                          className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                            isSelected
                              ? 'border-cyan-600 bg-cyan-50/60 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25 hover:bg-cyan-50/85'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          {isSelected && (
                            <span
                              className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-600 text-white shadow-2xs"
                              aria-hidden="true"
                            >
                              <Check className="h-3 w-3 stroke-[3]" />
                            </span>
                          )}
                          <div className="pr-6">
                            <div className="flex items-center gap-2 mb-1.5">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  isSelected ? 'text-cyan-700' : 'text-slate-500'
                                }`}
                              />
                              <span
                                className={`text-xs font-bold ${
                                  isSelected ? 'text-cyan-950' : 'text-slate-800'
                                }`}
                              >
                                {u.title}
                              </span>
                            </div>
                            <p
                              className={`text-[11px] leading-snug ${
                                isSelected ? 'text-slate-700 font-normal' : 'text-slate-500'
                              }`}
                            >
                              {u.desc}
                            </p>
                          </div>
                          <div
                            className={`mt-2.5 pt-2 border-t flex items-center gap-1.5 text-[10px] font-semibold ${
                              isSelected
                                ? 'border-cyan-200/80 text-cyan-800'
                                : 'border-slate-200/60 text-slate-600'
                            }`}
                          >
                            <Users
                              className={`h-3 w-3 shrink-0 ${
                                isSelected ? 'text-cyan-700' : 'text-slate-400'
                              }`}
                            />
                            <span>{u.circlesBadge}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* If Individual Profile Type, show Profile Portrait and Name & Email */}
            {profileType !== 'Music Band / Ensemble' && (
              <>
                {/* 2. Profile Photo Upload & 1:1 Cropping Card */}
                <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Profile Portrait (Fixed 1:1 Square Ratio)
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                      {isCustomPhoto ? (
                        <>
                          <img
                            src={avatar}
                            alt="Profile preview"
                            className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForCurrent}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-[9px] font-bold px-1.5 py-0.2 rounded-full shadow-xs">
                            1:1
                          </span>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="h-20 w-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                          title="Click to browse and upload photo"
                        >
                          <User className="h-7 w-7 opacity-60" />
                          <span className="text-[9px] font-bold uppercase tracking-wider">
                            Upload
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Browse & Upload</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForCurrent}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomPhoto && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            1:1 Photo Ready
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] leading-relaxed text-slate-500">
                        {isCustomPhoto
                          ? 'Custom photo uploaded. Click Crop (1:1 Ratio) anytime to adjust the zoom or rotation.'
                          : 'Upload your portrait photo and crop it into a clean 1:1 square for your artist credentials.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. Personal Information Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Full Name / Artist Moniker <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Maya Shankar / The Ocean Trio"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {profileType === 'Individual' && (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                        Gender <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { value: 'Female', label: 'Female' },
                          { value: 'Male', label: 'Male' },
                          { value: 'Non-Binary', label: 'Non-Binary' },
                          { value: 'Prefer not to say', label: 'Prefer not to say' },
                        ].map((item) => {
                          const isSelected = gender === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => setGender(item.value as any)}
                              className={`relative py-3 px-3.5 pr-8 rounded-xl border text-xs transition-all text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                                isSelected
                                  ? 'border-cyan-600 bg-cyan-50/60 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25 hover:bg-cyan-50/85'
                                  : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <span className="block truncate">{item.label}</span>
                              {isSelected && (
                                <span
                                  className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white shadow-2xs"
                                  aria-hidden="true"
                                >
                                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Email Address */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="artist@artistocean.com"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Stage 1 Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={handleExitClick}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer py-1.5 px-3 rounded-xl hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                title={`Cancel and return to ${getPreviousPageName()}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Cancel & Return</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (profileType === 'Music Band / Ensemble') {
                    setUserType('Professional Artist');
                    setSelectedDiscipline('Music');
                    setInBandFlow(true);
                    setStep(2);
                    showToast('Proceeding to Professional Artist profile creation!');
                    return;
                  }

                  if (!name.trim()) {
                    showToast('Please enter your full name / moniker');
                    return;
                  }
                  if (!email.trim() || !email.includes('@') || !email.includes('.')) {
                    showToast('Please enter a valid email address');
                    return;
                  }
                  if (!gender && profileType === 'Individual') {
                    showToast('Please specify your gender');
                    return;
                  }

                  setStep(2);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 px-7 py-2.5 text-xs font-bold text-white transition-all shadow-sm shadow-cyan-600/20 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                <span>
                  {profileType === 'Music Band / Ensemble'
                    ? 'Signup as Professional Artist'
                    : 'Next: Art Discipline'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= DEDICATED BAND / ENSEMBLE ONBOARDING FLOW ================= */}

        {/* STEP 2 · PROFESSIONAL ARTIST PROFILE: Create your professional artist profile */}
        {inBandFlow && step === 2 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Notice Banner */}
            <div className="p-4 sm:p-5 rounded-2xl border border-purple-200 bg-purple-50/80 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-purple-950 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="h-4 w-4 text-purple-700" />
                <span>Professional Artist Profile (Art Discipline fixed to Music)</span>
              </div>
              <p className="text-xs text-purple-900 leading-relaxed">
                Your art discipline is by default set to <strong>Music</strong> for band creation. If you wish to change art discipline, then the band creation will not be possible.
              </p>
            </div>

            {/* 1. Profile Portrait Upload & 1:1 Cropping Card */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Profile Portrait (Fixed 1:1 Square Ratio)
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative group shrink-0">
                  {isCustomPhoto ? (
                    <>
                      <img
                        src={avatar}
                        alt="Profile preview"
                        className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleOpenCropForCurrent}
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold gap-1 cursor-pointer"
                        title="Crop / Adjust 1:1"
                      >
                        <Crop className="h-4 w-4 text-cyan-400" />
                        <span>Crop 1:1</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-20 w-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                      title="Click to browse and upload photo"
                    >
                      <User className="h-7 w-7 opacity-60" />
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        Upload
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Browse & Upload</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCropForCurrent}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                      title="Open 1:1 Crop Tool"
                    >
                      <Crop className="h-3.5 w-3.5 text-cyan-600" />
                      <span>Crop (1:1 Ratio)</span>
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Upload your portrait photo and crop it into a clean 1:1 square for your professional artist credentials.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Personal Information Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Full Name / Artist Moniker <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya Shankar"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Gender <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { value: 'Female', label: 'Female' },
                    { value: 'Male', label: 'Male' },
                    { value: 'Non-Binary', label: 'Non-Binary' },
                    { value: 'Prefer not to say', label: 'Prefer not to say' },
                  ].map((item) => {
                    const isSelected = gender === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setGender(item.value as any)}
                        className={`relative py-3 px-3.5 pr-8 rounded-xl border text-xs transition-all text-left cursor-pointer ${
                          isSelected
                            ? 'border-cyan-600 bg-cyan-50/60 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25'
                            : 'border-slate-200 bg-white text-slate-700 font-semibold'
                        }`}
                      >
                        <span className="block truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="artist@artistocean.com"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              </div>

              {/* 3. Art Discipline Selector (Music required for Band Creation) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                  Art Discipline (Music is required for Band Creation) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ART_DISCIPLINES.map((d) => {
                    const isSelected = selectedDiscipline === d.name;
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => {
                          if (d.name !== 'Music') {
                            setTargetDiscipline(d.name as CreativeCategory);
                            setShowDisciplineChangeModal(true);
                          } else {
                            setSelectedDiscipline('Music');
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                          isSelected
                            ? 'bg-cyan-50/70 border-cyan-600 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/30'
                            : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className={`p-1.5 rounded-lg ${d.accentBg}`}>
                            <Icon className={`h-4 w-4 ${d.accentText}`} />
                          </div>
                          {isSelected && (
                            <div className="h-5 w-5 rounded-full bg-cyan-600 text-white flex items-center justify-center text-xs font-bold">
                              ✓
                            </div>
                          )}
                        </div>
                        <div className="text-sm font-bold text-slate-900">{d.name}</div>
                        <p className="text-[11px] text-slate-600 font-normal mt-0.5">{d.subtitle}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Location Details */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Country
                  </label>
                  <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-medium">
                    <span>🇮🇳</span>
                    <span>India (Fixed Territory for Cultural Registry)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      State / Union Territory <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    >
                      {ALL_INDIAN_STATES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      District <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                    >
                      {availableDistricts.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    City / Village / Neighborhood <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={cityVillage}
                      onChange={(e) => setCityVillage(e.target.value)}
                      placeholder="e.g. Indiranagar, Bengaluru"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>

              {/* Regional Circle Auto-Enrollment Preview */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/90 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex items-center gap-2 text-cyan-900 text-xs font-bold uppercase tracking-wider">
                    <Users className="h-4 w-4 text-cyan-700" />
                    <span>3 Pre-Seeded Music Circles Automatically Unlocked</span>
                  </div>
                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                    <Check className="h-3 w-3 text-emerald-600 stroke-[3]" />
                    Auto-Enrolled Default
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700 pt-1">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">National Level</div>
                    <div className="text-slate-900 font-semibold truncate">India → Music Circle</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">State Level</div>
                    <div className="text-slate-900 font-semibold truncate">{state} → Music Circle</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-[10px] font-bold uppercase text-slate-400">District Level</div>
                    <div className="text-slate-900 font-semibold truncate">{district} → Music Chapter</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setInBandFlow(false);
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-1.5 px-3 rounded-xl hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!name.trim()) {
                    showToast('Please enter your full name / moniker');
                    return;
                  }
                  if (!email.trim() || !email.includes('@')) {
                    showToast('Please enter a valid email address');
                    return;
                  }
                  if (!cityVillage.trim()) {
                    showToast('Please enter your city/neighborhood');
                    return;
                  }
                  setStep(3);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 px-7 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Music Band Page & Brand</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3 · BAND PROFILE & BRAND: Group Identity & Musical Identity */}
        {inBandFlow && step === 3 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Band / Ensemble Logo (Fixed 1:1 Square Ratio) */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Band / Ensemble Logo (Fixed 1:1 Square Ratio)
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5">
                <div className="relative group shrink-0">
                  {isCustomBandLogo && bandLogo !== EMPTY_PROFILE_THUMBNAIL ? (
                    <>
                      <img
                        src={bandLogo}
                        alt="Band logo preview"
                        className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleOpenCropForBand}
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold gap-1 cursor-pointer"
                        title="Crop / Adjust 1:1"
                      >
                        <Crop className="h-4 w-4 text-cyan-400" />
                        <span>Crop 1:1</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => bandLogoInputRef.current?.click()}
                      className="h-20 w-20 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                      title="Click to browse and upload band logo"
                    >
                      <Music className="h-7 w-7 opacity-60" />
                      <span className="text-[9px] font-bold uppercase tracking-wider">
                        Band Logo
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                    <input
                      type="file"
                      ref={bandLogoInputRef}
                      accept="image/*"
                      onChange={handleBandLogoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => bandLogoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>Upload Band Logo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCropForBand}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                    >
                      <Crop className="h-3.5 w-3.5 text-cyan-600" />
                      <span>Crop (1:1 Ratio)</span>
                    </button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-500">
                    Upload your official band emblem, album cover, or ensemble photograph in a 1:1 square ratio.
                  </p>
                </div>
              </div>
            </div>

            {/* Band Name, Classification, Year, Email & Website */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Band / Ensemble Brand Details
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Band / Ensemble Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={bandName}
                    onChange={(e) => setBandName(e.target.value)}
                    placeholder="e.g. The Deccan Resonance Collective"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Ensemble Classification <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={bandType}
                    onChange={(e) => setBandType(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Band">Band</option>
                    <option value="Choir">Choir</option>
                    <option value="Orchestra">Orchestra</option>
                    <option value="Instrumental Ensemble">Instrumental Ensemble</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Year Established
                  </label>
                  <input
                    type="text"
                    value={bandYearEstablished}
                    onChange={(e) => setBandYearEstablished(e.target.value)}
                    placeholder="e.g. 2022"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Official Band Email
                  </label>
                  <input
                    type="email"
                    value={bandEmail}
                    onChange={(e) => setBandEmail(e.target.value)}
                    placeholder={email || 'bookings@yourband.com'}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Official Website / Press Kit URL
                  </label>
                  <input
                    type="url"
                    value={bandWebsite}
                    onChange={(e) => setBandWebsite(e.target.value)}
                    placeholder="https://yourband.art"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* Short Introduction (Max 300 characters) */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Short Introduction <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-semibold text-slate-500 font-mono">
                  {bandIntro.length}/300 characters
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={300}
                value={bandIntro}
                onChange={(e) => setBandIntro(e.target.value)}
                placeholder="Briefly describe your ensemble, acoustic style, and artistic vision (max 300 characters)..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 leading-relaxed"
              />
            </div>

            {/* 1. Primary genre and subgenre */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Genre & Subgenre <span className="text-rose-500">*</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  'Rock / Alternative',
                  'Classical / Carnatic / Hindustani',
                  'Indie / Folk Fusion',
                  'Jazz / Blues / Soul',
                  'Pop / Electronic',
                  'Metal / Heavy Rock',
                  'Acoustic / Instrumental',
                  'Devotional / Sufi / Ghazal',
                  'World Music / Experimental',
                ].map((genre) => {
                  const isSelected = bandPrimaryGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setBandPrimaryGenre(genre)}
                      className={`p-3 rounded-xl border text-xs text-left transition-all cursor-pointer font-medium ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-50/80 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/30'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Specific Subgenre
                </label>
                <input
                  type="text"
                  value={bandSubgenre}
                  onChange={(e) => setBandSubgenre(e.target.value)}
                  placeholder="e.g. Progressive Rock, Carnatic Metal, Post-Punk, Lo-Fi Indie, Folk-Roots"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>
            </div>

            {/* 2. Languages performed */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center justify-between">
                <span>Languages Performed <span className="text-rose-500">*</span></span>
                <span className="text-[11px] text-slate-500 font-normal">Select all that apply</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'English',
                  'Hindi',
                  'Kannada',
                  'Tamil',
                  'Telugu',
                  'Malayalam',
                  'Bengali',
                  'Marathi',
                  'Punjabi',
                  'Sanskrit',
                  'Instrumental (No Vocals)',
                  'Multi-Lingual',
                ].map((lang) => {
                  const isSelected = bandLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          if (bandLanguages.length > 1) {
                            setBandLanguages(bandLanguages.filter((l) => l !== lang));
                          } else {
                            showToast('Select at least one performance language or Instrumental');
                          }
                        } else {
                          setBandLanguages([...bandLanguages, lang]);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-600 text-white shadow-xs'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      <span>{lang}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1 max-w-sm">
                <input
                  type="text"
                  value={customLanguageInput}
                  onChange={(e) => setCustomLanguageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customLanguageInput.trim()) {
                      e.preventDefault();
                      if (!bandLanguages.includes(customLanguageInput.trim())) {
                        setBandLanguages([...bandLanguages, customLanguageInput.trim()]);
                      }
                      setCustomLanguageInput('');
                    }
                  }}
                  placeholder="Add custom language..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customLanguageInput.trim() && !bandLanguages.includes(customLanguageInput.trim())) {
                      setBandLanguages([...bandLanguages, customLanguageInput.trim()]);
                      setCustomLanguageInput('');
                      showToast(`Added language: ${customLanguageInput.trim()}`);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Add
                </button>
              </div>

              {/* Added Languages Display List / Chips */}
              {bandLanguages.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2">
                  <span className="text-[11px] font-bold text-slate-500 mr-1">Added Languages:</span>
                  {bandLanguages.map((l) => (
                    <span
                      key={l}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-900 border border-cyan-200 text-xs font-semibold shadow-2xs"
                    >
                      <span>{l}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (bandLanguages.length > 1) {
                            setBandLanguages(bandLanguages.filter((item) => item !== l));
                          } else {
                            showToast('Select at least one performance language');
                          }
                        }}
                        className="text-cyan-700 hover:text-rose-600 transition-colors ml-0.5 cursor-pointer"
                        title={`Remove ${l}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Music styles or specialties */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-3.5">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Music Styles or Specialties
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Original Compositions',
                  'Live Improvisation',
                  'Classical Re-interpretations',
                  'Film & Cinema Soundtracks',
                  'A cappella & Polyphonic',
                  'Acoustic Unplugged',
                  'Traditional Folk Grooves',
                  'Heavy Percussion',
                  'Brass Section',
                ].map((style) => {
                  const isSelected = bandStyles.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => {
                        if (isSelected) {
                          setBandStyles(bandStyles.filter((s) => s !== style));
                        } else {
                          setBandStyles([...bandStyles, style]);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                      <span>{style}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2 pt-1 max-w-sm">
                <input
                  type="text"
                  value={customStyleInput}
                  onChange={(e) => setCustomStyleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && customStyleInput.trim()) {
                      e.preventDefault();
                      if (!bandStyles.includes(customStyleInput.trim())) {
                        setBandStyles([...bandStyles, customStyleInput.trim()]);
                      }
                      setCustomStyleInput('');
                    }
                  }}
                  placeholder="Add custom style (e.g. Sitar Ambient)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customStyleInput.trim() && !bandStyles.includes(customStyleInput.trim())) {
                      setBandStyles([...bandStyles, customStyleInput.trim()]);
                      setCustomStyleInput('');
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-xs font-semibold text-slate-800 cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            {/* 4. Available for live performances? Yes / No */}
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Available for Live Performances? <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  aria-pressed={bandAvailableForLive}
                  onClick={() => setBandAvailableForLive(true)}
                  className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    bandAvailableForLive
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs ring-1 ring-emerald-600/30'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Radio className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">Yes — Open for Live Shows</span>
                      <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    </div>
                    <p className="text-xs text-slate-600 font-normal leading-relaxed">
                      Open to festival bookings, club gigs, college fests, and live concerts.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={!bandAvailableForLive}
                  onClick={() => setBandAvailableForLive(false)}
                  className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
                    !bandAvailableForLive
                      ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/30'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="h-10 w-10 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">
                    <Mic2 className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold">No — Studio / Recording Only</div>
                    <p className="text-xs text-slate-600 font-normal leading-relaxed">
                      Focused on recording, digital streaming, songwriting, and online releases.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Step 3 Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-1.5 px-3 rounded-xl hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Artist Profile</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!bandName.trim()) {
                    showToast('Please enter your Band / Ensemble Name');
                    return;
                  }
                  if (!bandPrimaryGenre) {
                    showToast('Please select your primary genre');
                    return;
                  }
                  if (bandLanguages.length === 0) {
                    showToast('Please select at least one language');
                    return;
                  }
                  setStep(4);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 px-7 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Mobile Verification</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= INDIVIDUAL STAGE 2: Art Discipline ================= */}
        {step === 2 && !inBandFlow && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Live Discipline & Circle Calculation Rule Banner */}
            <div
              className="p-4 sm:p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs"
              style={
                userType === 'Art Explorer'
                  ? {
                      backgroundColor: persona.badgeBg,
                      borderColor: persona.badgeBorder,
                      color: persona.badgeText,
                    }
                  : {
                      backgroundColor: '#f8fafc',
                      borderColor: '#e2e8f0',
                      color: '#1e293b',
                    }
              }
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  {userType === 'Art Explorer' ? (
                    <>
                      <Sparkles className="h-4 w-4" style={{ color: persona.mainColor }} />
                      <span className="font-extrabold" style={{ color: persona.mainColor }}>Art Explorer · Multi-Discipline Capabilities Enabled</span>
                    </>
                  ) : (
                    <>
                      <Award className="h-4 w-4 text-slate-600" />
                      <span className="text-slate-900 font-extrabold">{userType} · Single Discipline Focus Only</span>
                    </>
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
                  {userType === 'Art Explorer' ? (
                    <>
                      As an <strong>Art Explorer</strong>, you can select multiple disciplines. For each discipline you choose, <strong>3 circles</strong> (National, State, and District) will be automatically added. Selecting <strong>1 discipline adds 3 circles</strong>; selecting <strong>3 disciplines adds 9 circles</strong>.
                    </>
                  ) : userType === 'Professional Artist' ? (
                    <>
                      As a <strong>Professional Artist</strong>, you can select <strong>one discipline</strong>. For <strong>Band / Ensemble</strong> creation, discipline must be <strong>Music</strong> (other disciplines will not have the option to create a Band Page). You will have <strong>exactly 3 circles added by default</strong>.
                    </>
                  ) : (
                    <>
                      As an <strong>{userType}</strong>, you can only select <strong>one discipline</strong>. You will have <strong>exactly 3 circles added by default</strong> (National, State, and District).
                    </>
                  )}
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-2.5">
                <div className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-2xs text-center min-w-[90px]">
                  <div className="text-[10px] uppercase font-bold text-slate-500">Disciplines</div>
                  <div className="text-sm font-black text-slate-900">
                    {userType === 'Art Explorer' ? selectedDisciplines.length : 1}
                  </div>
                </div>
                <div
                  className="px-4 py-2 rounded-xl shadow-xs text-center font-bold min-w-[100px] text-white"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <div className="text-[10px] uppercase opacity-90">Default Circles</div>
                  <div className="text-sm font-black">
                    {userType === 'Art Explorer' ? selectedDisciplines.length * 3 : 3} Circles
                  </div>
                </div>
              </div>
            </div>

            {/* Disciplines Selection Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {ART_DISCIPLINES.map((d) => {
                const categoryName = d.name as CreativeCategory;
                const isSelected =
                  userType === 'Art Explorer'
                    ? selectedDisciplines.includes(categoryName)
                    : selectedDiscipline === categoryName;
                const Icon = d.icon;
                const selectionOrder = userType === 'Art Explorer' ? selectedDisciplines.indexOf(categoryName) + 1 : 0;

                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => {
                      if (userType === 'Art Explorer') {
                        if (selectedDisciplines.includes(categoryName)) {
                          if (selectedDisciplines.length > 1) {
                            const updated = selectedDisciplines.filter((item) => item !== categoryName);
                            setSelectedDisciplines(updated);
                            setSelectedDiscipline(updated[0]);
                          } else {
                            showToast('Art Explorers must keep at least 1 discipline selected');
                          }
                        } else {
                          const updated = [...selectedDisciplines, categoryName];
                          setSelectedDisciplines(updated);
                          setSelectedDiscipline(categoryName);
                        }
                      } else {
                        // Art Student or Professional Artist: Strictly 1 discipline
                        setSelectedDiscipline(categoryName);
                        setSelectedDisciplines([categoryName]);
                      }
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer relative ${
                      isSelected
                        ? 'shadow-xs font-bold'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: persona.badgeBg,
                            borderColor: persona.mainColor,
                            color: persona.badgeText,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-2 rounded-xl ${d.accentBg}`}>
                        <Icon className={`h-4 w-4 ${d.accentText}`} />
                      </div>
                      {isSelected && (
                        <div className="flex items-center gap-1">
                          {userType === 'Art Explorer' && selectedDisciplines.length > 1 && (
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded-md border"
                              style={{
                                backgroundColor: '#ffffff',
                                color: persona.mainColor,
                                borderColor: persona.badgeBorder,
                              }}
                            >
                              #{selectionOrder}
                            </span>
                          )}
                          <div
                            className="h-5 w-5 rounded-full flex items-center justify-center text-white"
                            style={{ backgroundColor: persona.mainColor }}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">{d.name}</div>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{d.subtitle}</p>
                    <div className="mt-2 text-[10px] font-semibold" style={{ color: persona.mainColor }}>
                      +3 Circles (Country, State, District)
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Custom Other Discipline Input */}
            {selectedDiscipline === 'Other' && (
              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 animate-in fade-in">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Please specify your art discipline <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={otherDiscipline}
                  onChange={(e) => setOtherDiscipline(e.target.value)}
                  placeholder="e.g. Calligraphy, Sound Art, Performance Art"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>
            )}

            {/* Visual Art Showcase Feature Callout for Art Explorer & Professional Artist */}
            {(selectedDiscipline === 'Visual Art' || (userType === 'Art Explorer' && selectedDisciplines.includes('Visual Art'))) && (
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-rose-50/80 border border-rose-200/80 text-rose-950 text-xs animate-in fade-in">
                <span className="p-2 rounded-xl bg-white text-rose-600 shadow-2xs shrink-0">
                  <Palette className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold flex items-center gap-1.5 text-rose-900">
                    <span>Visual Art Showcase Activated</span>
                    <span className="text-[10px] font-mono uppercase bg-rose-200/70 text-rose-900 px-1.5 py-0.2 rounded font-bold">
                      .jpg · .jpeg · .png
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-800/90 mt-0.5 leading-relaxed">
                    Your "My Showcase" tab will be equipped to post and view Paintings, Sculptures, and Sketches with automated reflection in your pre-seeded cultural Circles.
                  </p>
                </div>
              </div>
            )}

            {/* Optional Art Style */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                Specific Creative Sub-Style or Genre (Optional)
              </label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. Contemporary Indian Folk, Carnatic Fusion, Documentary Street"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            {/* Stage 2 Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (selectedDiscipline === 'Other' && !otherDiscipline.trim()) {
                    showToast('Please specify your creative discipline');
                    return;
                  }
                  setStep(3);
                }}
                className="inline-flex items-center gap-2 rounded-xl px-7 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 2px 8px ${persona.glow}`,
                }}
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 3: Location Details (India) ================= */}
        {step === 3 && !inBandFlow && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="space-y-4">
              {/* Country Field (Fixed to India) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Country
                </label>
                <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm font-medium">
                  <span className="text-base">🇮🇳</span>
                  <span>India (Fixed Territory for Cultural Registry)</span>
                </div>
              </div>

              {/* State & District Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    State / Union Territory <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  >
                    {ALL_INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    District <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  >
                    {availableDistricts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* City or Village Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  City / Village / Neighborhood <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={cityVillage}
                    onChange={(e) => setCityVillage(e.target.value)}
                    placeholder="e.g. Indiranagar, Bengaluru / Bandra, Mumbai"
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                  />
                </div>
              </div>
            </div>

            {/* Regional Circle Auto-Enrollment Preview */}
            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/90 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2 text-cyan-900 text-xs font-bold uppercase tracking-wider">
                  <Users className="h-4 w-4 text-cyan-700" />
                  <span>
                    {userType === 'Art Explorer'
                      ? `${selectedDisciplines.length * 3} Circles Automatically Unlocked (${selectedDisciplines.length} Disciplines × 3 Regional Levels)`
                      : `3 Circles Automatically Unlocked for ${selectedDiscipline}`}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                  <Check className="h-3 w-3 text-emerald-600 stroke-[3]" />
                  Auto-Enrolled Default
                </span>
              </div>

              {userType === 'Art Explorer' ? (
                <>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    As an <strong>Art Explorer</strong> with <strong>{selectedDisciplines.length} discipline{selectedDisciplines.length > 1 ? 's' : ''}</strong> selected ({selectedDisciplines.join(', ')}), you will be enrolled into <strong>{selectedDisciplines.length * 3} regional circles</strong> (3 per discipline: National, State, and District):
                  </p>

                  <div className="space-y-3 pt-1 max-h-72 overflow-y-auto pr-1">
                    {selectedDisciplines.map((discName) => {
                      const discMeta = ART_DISCIPLINES.find((d) => d.name === discName) || ART_DISCIPLINES[0];
                      const DiscIcon = discMeta.icon;
                      return (
                        <div key={discName} className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <div className={`p-1 rounded-lg ${discMeta.accentBg}`}>
                                <DiscIcon className={`h-3.5 w-3.5 ${discMeta.accentText}`} />
                              </div>
                              <span>{discName}</span>
                            </div>
                            <span className="text-[11px] text-cyan-700 font-semibold font-mono">+3 Circles</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400">1.</span>
                              <span className="truncate">India → {discName} Circle</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400">2.</span>
                              <span className="truncate">{state} → {discName} Circle</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400">3.</span>
                              <span className="truncate">{district} → {discName} Chapter</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    As an <strong>{userType}</strong> focusing on <strong>{selectedDiscipline}</strong>, you have exactly 3 circles added by default:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700 pt-1">
                    <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                      <div className="text-[10px] font-bold uppercase text-slate-400">National Level</div>
                      <div className="text-slate-900 font-semibold truncate">India → {selectedDiscipline} Circle</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                      <div className="text-[10px] font-bold uppercase text-slate-400">State Level</div>
                      <div className="text-slate-900 font-semibold truncate">{state} → {selectedDiscipline} Circle</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                      <div className="text-[10px] font-bold uppercase text-slate-400">District Level</div>
                      <div className="text-slate-900 font-semibold truncate">{district} → {selectedDiscipline} Chapter</div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Stage 3 Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Discipline</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!cityVillage.trim()) {
                    showToast('Please enter your city, village, or neighborhood');
                    return;
                  }
                  setStep(4);
                }}
                className="inline-flex items-center gap-2 rounded-xl px-7 py-2.5 text-xs font-bold text-white transition-all shadow-sm active:scale-95 cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 2px 8px ${persona.glow}`,
                }}
              >
                <span>Next: Mobile Verification</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 4 (Individual & Band): Mobile Verification (OTP) ================= */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-5">
              <div className="flex items-center gap-2.5 text-slate-800 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>10-Digit Mobile Number Verification</span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Mobile Number (India) <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <span className="inline-flex items-center px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-100 text-slate-700 text-sm font-semibold">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={mobileNumber}
                    onChange={(e) => {
                      setMobileNumber(e.target.value.replace(/\D/g, ''));
                      setIsMobileVerified(false);
                      setOtpSent(false);
                    }}
                    placeholder="9876543210"
                    disabled={isMobileVerified}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:text-slate-500"
                  />
                  {!isMobileVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={countdown > 0}
                      className="rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-all shadow-xs disabled:opacity-60 cursor-pointer"
                      style={{ backgroundColor: persona.mainColor }}
                    >
                      {otpSent ? (countdown > 0 ? `Resend (${countdown}s)` : 'Resend OTP') : 'Send OTP'}
                    </button>
                  )}
                </div>
              </div>

              {/* OTP Input Block */}
              {otpSent && !isMobileVerified && (
                <div
                  className="p-4 rounded-xl border space-y-3 animate-in fade-in"
                  style={{
                    backgroundColor: persona.badgeBg,
                    borderColor: persona.badgeBorder,
                  }}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-900">
                      Enter 4-Digit Code sent to +91 {mobileNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const code = generatedOtp || '1234';
                        setOtpCode(code);
                        handleVerifyOtp(code);
                      }}
                      className="text-[11px] font-bold hover:underline cursor-pointer"
                      style={{ color: persona.mainColor }}
                    >
                      Auto-fill Demo Code
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={otpCode}
                      onChange={(e) => {
                        setOtpCode(e.target.value.replace(/\D/g, ''));
                        setOtpError('');
                      }}
                      placeholder="e.g. 5832"
                      className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-center text-sm font-mono tracking-widest font-bold text-slate-900 focus:outline-none focus:border-slate-500"
                    />

                    <button
                      type="button"
                      onClick={() => handleVerifyOtp()}
                      className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white transition-all shadow-xs active:scale-95 cursor-pointer"
                      style={{ backgroundColor: persona.mainColor }}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      <span>Verify Code</span>
                    </button>
                  </div>

                  {otpError && <p className="text-xs text-rose-600 font-medium">{otpError}</p>}
                </div>
              )}

              {/* Verified Success State */}
              {isMobileVerified && (
                <div className="flex items-center justify-between text-xs text-emerald-800 bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-200 font-medium">
                  <span className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Mobile number verified successfully (+91 {mobileNumber})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileVerified(false);
                      setOtpSent(false);
                    }}
                    className="text-[11px] text-slate-500 hover:underline cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>
              )}
            </div>

            {/* Stage Verification Actions */}
            <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{inBandFlow ? 'Back to Music Band Page & Brand' : 'Back to Location'}</span>
              </button>

              <button
                type="button"
                onClick={handleFinishSignup}
                disabled={!isMobileVerified}
                className={`inline-flex items-center gap-2 rounded-xl px-7 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer ${
                  isMobileVerified
                    ? 'text-white hover:opacity-95'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                }`}
                style={
                  isMobileVerified
                    ? {
                        backgroundColor: persona.mainColor,
                        boxShadow: `0 2px 8px ${persona.glow}`,
                      }
                    : undefined
                }
              >
                <span>
                  {isMobileVerified
                    ? inBandFlow
                      ? 'Complete Band Registration & Issue Pass'
                      : 'Complete Registration & Issue Pass'
                    : 'Verify Mobile OTP to Complete'}
                </span>
                <CheckCircle2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>
      )}

      {/* ================= FINAL STAGE: CONFIRMATION & STUDIO LAUNCH PAGE ================= */}
      {/* Follows Frontend-Design standards & Logged-out state aesthetics:
          Zero-pill discipline for metadata, museum-grade credential card,
          single dominant visual focal anchor, authentic unboxed separators,
          and clear launch pathways. */}
      {isConfirmationStep && (
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-10 relative z-10 animate-in fade-in duration-300">
          {/* Hero Welcome & Celebration Herald */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs border border-emerald-300/80 bg-white/95 text-emerald-900 shadow-md shadow-emerald-100/60 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full animate-pulse bg-emerald-600" />
              <span className="font-semibold uppercase tracking-wider text-[11px]">
                {profileType === 'Music Band / Ensemble'
                  ? 'Band Registration Confirmed · Official Band Pass & Landing Page Ready'
                  : 'Registration Confirmed · Official Artist Pass Issued'}
              </span>
            </div>

            <h1
              className="fredericka-the-great-regular hero-banner-title font-fredericka text-3xl sm:text-5xl md:text-6xl tracking-wide text-slate-900 leading-[1.15]"
              style={{ fontFamily: '"Fredericka the Great", serif' }}
            >
              Welcome to the Ocean,{' '}
              <span
                className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent inline-block"
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                {profileType === 'Music Band / Ensemble' && bandName ? bandName : (name || 'Creator')}
              </span>
              .
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
              {profileType === 'Music Band / Ensemble'
                ? `Your Official Band Pass is authenticated and your dedicated Music Band Page & Command Dashboard is now live across India's cultural arts network.`
                : `Your creator credentials are authenticated and your regional presence is activated. You are now officially enrolled in India's dedicated cultural arts network.`}
            </p>

            {/* Verification Milestone Ribbon (Unboxed zero-pill text with separators) */}
            {profileType === 'Music Band / Ensemble' ? (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>01. Registrant ({name || 'Authorized Rep'})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>02. Group Identity ({bandName || 'Ensemble'})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>03. Musical Identity ({bandPrimaryGenre})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>04. Territory ({cityVillage ? `${cityVillage}, ` : ''}{district}, {state})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>05. Mobile OTP (+91 {cleanMobileSuffix})</span>
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>01. Creative Identity ({name})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>02. Art Discipline ({displayDiscipline})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>03. Territory ({cityVillage ? `${cityVillage}, ` : ''}{district}, {state})</span>
                </span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[2.5]" />
                  <span>04. Mobile OTP (+91 {cleanMobileSuffix})</span>
                </span>
              </div>
            )}
          </div>

          {/* Two-Column Master Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Digital Creator Pass & Verification Record (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* THE DIGITAL CREATOR PASS (Prestigious Alabaster / Ink Credential Card) */}
              <div className="relative overflow-hidden rounded-3xl border-2 border-slate-200/90 bg-gradient-to-br from-slate-50 via-white to-slate-50 p-6 sm:p-7 shadow-lg shadow-slate-200/60 text-slate-900 ring-1 ring-slate-900/[0.04]">
                {/* Ambient Watermark Wave Patterning */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-20"
                  style={{
                    backgroundImage: 'radial-gradient(#0891b2 1.2px, transparent 1.2px)',
                    backgroundSize: '16px 16px',
                  }}
                />

                {/* Pass Card Top Bar */}
                <div className="relative z-10 flex items-center justify-between pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-2.5">
                    <ArtistOceanLogo isDark={false} size="sm" showText={false} />
                    <div>
                      <div className="text-[10px] uppercase font-bold tracking-widest text-cyan-700">
                        ArtistOcean
                      </div>
                      <div className="text-xs font-semibold text-slate-800">
                        {profileType === 'Music Band / Ensemble' ? 'Official Band Pass' : 'Digital Creator Pass'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-wider text-slate-700 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-300 shadow-2xs">
                      {memberId}
                    </span>
                    <MembershipSeal tier="basic" size="sm" title="Artistocean Basic Seal · Initial Registered Plan" />
                  </div>
                </div>

                {/* Pass Main Content */}
                <div className="relative z-10 pt-5 pb-4 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      <img
                        src={profileType === 'Music Band / Ensemble' && isCustomBandLogo && bandLogo !== EMPTY_PROFILE_THUMBNAIL ? bandLogo : avatar}
                        alt={profileType === 'Music Band / Ensemble' && bandName ? bandName : (name || 'Independent Artist')}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-slate-300 shadow-md aspect-square bg-slate-100"
                      />
                      <div className="absolute -bottom-2 -right-1 drop-shadow-md">
                        <MembershipSeal tier="basic" size="xs" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          <ShieldCheck className="h-3 w-3 text-emerald-600" />
                          <span>OTP AUTHENTICATED</span>
                        </div>
                        <div className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                          <span>🟢 BASIC SEAL</span>
                        </div>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                        {profileType === 'Music Band / Ensemble' && bandName ? bandName : (name || 'Independent Artist')}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <span
                          className="font-bold text-[11px] px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs"
                          style={{
                            backgroundColor: persona.badgeBg,
                            color: persona.badgeText,
                            borderColor: persona.badgeBorder,
                          }}
                        >
                          <span>{persona.icon}</span>
                          <span>{profileType === 'Music Band / Ensemble' ? bandType : userType}</span>
                        </span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-600">{profileType}</span>
                      </div>
                      {profileType === 'Music Band / Ensemble' ? (
                        <div className="text-[11px] text-slate-500">
                          Live Status: {bandAvailableForLive ? 'Open for Shows' : 'Studio Only'}
                          {bandYearEstablished ? ` · Est. ${bandYearEstablished}` : ''}
                        </div>
                      ) : (
                        gender && (
                          <div className="text-[11px] text-slate-500">
                            Gender: {gender}
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Core Details Grid */}
                  <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-700">
                      <DisciplineIcon className="h-4 w-4 text-cyan-600 shrink-0" />
                      <span className="truncate">
                        <strong className="text-slate-900 font-semibold">Discipline:</strong> {displayDiscipline}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-700">
                      <MapPin className="h-4 w-4 text-rose-500 shrink-0" />
                      <span className="truncate">
                        <strong className="text-slate-900 font-semibold">Territory:</strong> {cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        <strong className="text-slate-900 font-semibold">Mobile:</strong> +91 {mobileNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-700">
                      <Mail className="h-4 w-4 text-amber-600 shrink-0" />
                      <span className="truncate">
                        <strong className="text-slate-900 font-semibold">
                          {profileType === 'Music Band / Ensemble' ? 'Band Email:' : 'Email:'}
                        </strong>{' '}
                        {profileType === 'Music Band / Ensemble'
                          ? bandEmail || email || 'band@artistocean.com'
                          : email || 'artist@artistocean.com'}
                      </span>
                    </div>

                    {profileType === 'Music Band / Ensemble' && bandWebsite && (
                      <div className="flex items-center gap-2 text-slate-700">
                        <Globe2 className="h-4 w-4 text-indigo-600 shrink-0" />
                        <span className="truncate">
                          <strong className="text-slate-900 font-semibold">Website:</strong> {bandWebsite}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pass Card Footer & Quick Affordances */}
                <div className="relative z-10 pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                  <div className="text-[11px] text-slate-500 font-mono">
                    VALID · LIFETIME ID
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyProfileLink}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 transition-all active:scale-95 cursor-pointer"
                    >
                      {copiedLink ? <CheckCheck className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5 text-cyan-700" />}
                      <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSharePass}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 border border-cyan-300 text-cyan-900 transition-all active:scale-95 cursor-pointer"
                    >
                      <Share2 className="h-3.5 w-3.5" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Certificate of Membership Record */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-md space-y-3 text-xs shadow-xs">
                <div className="flex items-center justify-between text-slate-600 border-b border-slate-200 pb-2">
                  <span className="font-semibold uppercase tracking-wider text-[11px] text-slate-800">Official Cultural Record</span>
                  <span className="font-mono text-[11px] text-cyan-700 font-bold">AO-REG-IN</span>
                </div>
                <div className="space-y-1.5 text-slate-700">
                  {profileType === 'Music Band / Ensemble' && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Band / Ensemble:</span>
                      <span className="font-bold text-slate-900">{bandName || 'Registered Ensemble'}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">
                      {profileType === 'Music Band / Ensemble' ? 'Authorized Registrant:' : 'Registry Member:'}
                    </span>
                    <span className="font-semibold text-slate-900">{name || 'Independent Artist'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Classification:</span>
                    <span className="font-medium text-slate-900">
                      {profileType === 'Music Band / Ensemble' ? `${bandType} · Music Band / Ensemble` : userType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Territory Jurisdiction:</span>
                    <span className="font-medium text-slate-900">{state}, India</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Issuing Authority:</span>
                    <span className="font-medium text-slate-900">Artistocean Cultural Registry</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Authentication:</span>
                    <span className="font-bold text-emerald-700">OTP Verified · Active</span>
                  </div>
                  <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                    <span className="text-slate-500">Initial Membership Plan:</span>
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <MembershipSeal tier="basic" size="xs" />
                      <span>BASIC Plan (₹0 / forever)</span>
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Prime Upgrade:</span>
                    <span className="text-cyan-800 font-semibold text-[11px]">
                      Eligible on pay (₹499/yr) for Prime Seal
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Platform Unlocks & Launch Pathways (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Platform Unlocks Box */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-800">
                    {profileType === 'Music Band / Ensemble' ? 'Music Band Page & Platform Unlocks Active' : 'Platform Unlocks Active'}
                  </span>
                  <span className="text-emerald-700 font-semibold">3 of 3 Provisioned</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Unlock 1 */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white/85 backdrop-blur-md space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-cyan-700">
                      <Users className="h-4 w-4" />
                      <span className="text-[11px] font-bold uppercase">3 Music Circles</span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {state} & {district}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Enrolled in National, State, and District creative chapters.
                    </p>
                  </div>

                  {/* Unlock 2 */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white/85 backdrop-blur-md space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-amber-700">
                      <Compass className="h-4 w-4" />
                      <span className="text-[11px] font-bold uppercase">
                        {profileType === 'Music Band / Ensemble' ? 'Music Band Page' : 'AO Wall'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {profileType === 'Music Band / Ensemble' ? 'Public & Press Ready' : 'Live for Discovery'}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      {profileType === 'Music Band / Ensemble'
                        ? 'Full Music Band Page with press bio, lineup, discography & live status.'
                        : 'Indexed for art explorers and curators across India.'}
                    </p>
                  </div>

                  {/* Unlock 3 */}
                  <div className="p-4 rounded-2xl border border-slate-200 bg-white/85 backdrop-blur-md space-y-1.5 shadow-2xs">
                    <div className="flex items-center gap-2 text-emerald-700">
                      <Sparkles className="h-4 w-4" />
                      <span className="text-[11px] font-bold uppercase">
                        {profileType === 'Music Band / Ensemble' ? 'Band Dashboard' : 'Studio Hub'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {profileType === 'Music Band / Ensemble' ? 'Command Center' : 'Portfolio Space'}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      {profileType === 'Music Band / Ensemble'
                        ? 'Manage members, releases, technical rider, bookings & metrics.'
                        : 'Ready to host artworks, soundscapes, and creative posts.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dedicated Band Landing Page Preview Summary Card (when Music Band / Ensemble) */}
              {profileType === 'Music Band / Ensemble' && (
                <div className="p-5 rounded-3xl border border-cyan-200/90 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white shadow-xl space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                        Music Band Page · Landing Page & Dashboard Generated
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white border border-white/15">
                      Navigation: “Music Band Page”
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase block">Genre & Style</span>
                      <span className="font-bold text-white truncate block">{bandPrimaryGenre}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase block">Languages</span>
                      <span className="font-bold text-white truncate block">{bandLanguages.join(', ')}</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase block">Editorial Bio</span>
                      <span className="font-bold text-emerald-300 truncate block">{bandIntro.length} Chars</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <span className="text-[10px] text-slate-400 uppercase block">Live Booking</span>
                      <span className="font-bold text-cyan-300 truncate block">
                        {bandAvailableForLive ? 'Open for Shows' : 'Studio Only'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Launch Pathways Section */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                    Launch Pathways — Choose Where to Begin
                  </h3>
                  <span className="text-xs text-slate-500">Next Action</span>
                </div>

                {/* Primary Hero CTA: Enter Music Band Page / Artist Profile */}
                <button
                  type="button"
                  onClick={handleLaunchProfile}
                  className="w-full flex items-center justify-between p-6 sm:p-7 rounded-3xl text-white font-bold transition-all shadow-xl active:scale-[0.99] text-left group cursor-pointer"
                  style={{
                    backgroundColor: persona.mainColor,
                    boxShadow: `0 12px 28px ${persona.glow}`,
                  }}
                >
                  <div className="space-y-1 pr-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                      {profileType === 'Music Band / Ensemble'
                        ? 'Band Pass Onboarding Complete · Launch Music Band Page'
                        : 'Recommended First Step'}
                    </div>
                    <h4 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
                      {profileType === 'Music Band / Ensemble'
                        ? 'Open Music Band Page'
                        : 'Enter My Artist Studio & Profile'}
                    </h4>
                    <p className="text-xs sm:text-sm text-white/85 font-medium">
                      {profileType === 'Music Band / Ensemble'
                        ? 'Explore your live Band Landing Page, executive Band Dashboard, member lineup, discography, technical rider, and regional music circles.'
                        : 'Review your live profile, customize your portfolio banner, and explore your creator settings.'}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform">
                    <ArrowRight className="h-6 w-6 text-white group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>

                {/* Secondary Pathways Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Secondary 1: Publish First Creation */}
                  <button
                    type="button"
                    onClick={handlePublishFirstCreation}
                    className="p-5 rounded-3xl border border-slate-200 bg-white/90 hover:bg-slate-50 hover:border-slate-300 transition-all text-left group active:scale-[0.99] cursor-pointer space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className="p-2 rounded-xl"
                        style={{
                          backgroundColor: persona.badgeBg,
                          color: persona.mainColor,
                        }}
                      >
                        <Plus className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-1 transition-all" />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">Publish First Creation</div>
                      <p className="text-xs text-slate-500 mt-1 leading-snug">
                        Upload an artwork, audio track, or visual craft directly to your portfolio.
                      </p>
                    </div>
                  </button>

                  {/* Secondary 2: Explore Circles */}
                  <button
                    type="button"
                    onClick={handleExploreCircles}
                    className="p-5 rounded-3xl border border-slate-200 bg-white/90 hover:bg-slate-50 hover:border-slate-300 transition-all text-left group active:scale-[0.99] cursor-pointer space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                        <Compass className="h-5 w-5" />
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
                    </div>
                    <div>
                      <div className="text-base font-bold text-slate-900">Explore {state} Circles</div>
                      <p className="text-xs text-slate-500 mt-1 leading-snug">
                        Connect with fellow creators, discussions, and cultural happenings in your region.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Bottom Safety Valve & Navigation Utilities */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Review or adjust registration details</span>
                </button>

                <button
                  type="button"
                  onClick={handleExploreWall}
                  className="inline-flex items-center gap-1.5 text-cyan-700 hover:text-cyan-800 font-semibold transition-colors cursor-pointer"
                >
                  <span>Browse All-India AO Wall</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ================= CONFIRMATION POPUP BEFORE EXITING ONBOARDING ================= */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-onboarding-title"
        >
          {/* Backdrop click dismisses confirmation */}
          <div
            className="absolute inset-0"
            onClick={handleCancelExit}
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden p-6 sm:p-7 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Header with icon and close button */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 border border-amber-200/80 shadow-xs">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="exit-onboarding-title"
                    className="font-display text-lg font-bold text-slate-900 tracking-tight"
                  >
                    Exit On-boarding Process?
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Step {step} of 4 · {currentStageTitle.replace('Stage 0', 'Stage ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCancelExit}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Explanation & Data Warning */}
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                Are you sure you want to exit the on-boarding process? Any registration details you have filled in will be lost.
              </p>

              {/* Destination preview banner */}
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600">
                <ArrowLeft className="h-4 w-4 text-cyan-600 shrink-0" />
                <div className="min-w-0">
                  <span className="text-slate-400">Returning to: </span>
                  <span className="font-semibold text-slate-800">{getPreviousPageName()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={handleConfirmExit}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:scale-95 transition-all cursor-pointer"
              >
                Yes, Exit & Return
              </button>
              <button
                type="button"
                onClick={handleCancelExit}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-white shadow-xs active:scale-95 transition-all cursor-pointer"
                style={{ backgroundColor: persona.mainColor }}
              >
                Continue Onboarding
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Artist Prerequisite Modal Popup */}
      {showArtistPrerequisitePopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-500/10 text-purple-600 border border-purple-500/20">
              <Sparkles className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                Professional Artist Prerequisite
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You are first signing up as a Professional Artist, then registering your Music Band / Ensemble. Your art discipline is by default set to <strong>"Music"</strong>. If you wish to change art discipline, then the band creation will not be possible. If you are already our member as Professional Artist then login and create a Music Band Page.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowArtistPrerequisitePopup(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowArtistPrerequisitePopup(false);
                  setProfileType('Music Band / Ensemble');
                  setUserType('Professional Artist');
                  setInBandFlow(true);
                  setStep(2);
                  showToast('Professional Artist Prerequisite accepted. Proceeding to Professional Artist profile creation!');
                }}
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Proceed to Sign up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discipline Change Warning Modal during Band Onboarding */}
      {showDisciplineChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white shadow-2xl p-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-base sm:text-lg text-slate-900">
                Change Discipline & Exit Band Flow?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                You will not be allowed to create a Music Band Page if you change your art discipline from <strong>Music</strong> to <strong>{targetDiscipline}</strong>. Band creation requires Music discipline.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowDisciplineChangeModal(false);
                  setTargetDiscipline(null);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Cancel (Keep Music)
              </button>
              <button
                type="button"
                onClick={() => {
                  if (targetDiscipline) {
                    setSelectedDiscipline(targetDiscipline);
                    setInBandFlow(false);
                    setStep(3); // move to location stage for individual artist
                    showToast(`Discipline changed to ${targetDiscipline}. Continuing as Professional Artist.`);
                  }
                  setShowDisciplineChangeModal(false);
                  setTargetDiscipline(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Continue & Change
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1:1 Fixed Aspect Ratio Profile Photo Cropper Modal */}
      <ProfilePhotoCropModal
        isOpen={cropModalOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCropComplete}
        onClose={() => setCropModalOpen(false)}
      />
    </div>
  );
};
