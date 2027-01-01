import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  CreativeCategory,
  UserType,
  ProfileType,
  PublicFigureAwardEntry,
  PublicFigureNotableWork,
  ArtistAward,
} from '../types';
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
  Trash2,
  ExternalLink,
  CheckCheck,
  AlertTriangle,
  Calendar,
  Radio,
  Mic2,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { ConfirmationResult } from 'firebase/auth';
import { aoAuthApi } from '../services/aoAuthApi';
import {
  auth,
  clearFirebaseRecaptcha,
  confirmFirebasePhoneLinkOtp,
  confirmFirebasePhoneOtp,
  extractFirebaseAuthErrorCode,
  hasLinkedGoogleProvider,
  hasLinkedPhoneProvider,
  isVerifiedFirebaseUser,
  normalizePhoneToE164,
  reloadActiveFirebaseUser,
  sendFirebasePhoneLinkOtp,
  sendFirebasePhoneOtp,
  signOutFromGoogleCloud,
} from '../firebase';
import { ArtistOceanLogo } from './ArtistOceanLogo';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { MembershipSeal } from './seals/MembershipSeal';
import { getUserPersona } from '../utils/userPersona';
import { compressImageFile } from '../utils/imageUtils';

import {
  USER_TYPES,
  PROFILE_TYPES,
  ART_DISCIPLINES,
} from '../data/artDisciplines';

export { USER_TYPES, PROFILE_TYPES, ART_DISCIPLINES };

// Clean empty profile avatar placeholder (neutral SVG silhouette thumbnail)
const EMPTY_PROFILE_THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160' width='160' height='160'%3E%3Crect width='160' height='160' fill='%23e2e8f0' rx='32'/%3E%3Ccircle cx='80' cy='60' r='30' fill='%23475569'/%3E%3Cpath d='M32 136c0-26.5 21.5-48 48-48s48 21.5 48 48' fill='%23475569'/%3E%3C/svg%3E";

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

const COLLECTIVE_STAGES = [
  { number: 1, label: 'Identity', title: 'Collective Identity' },
  { number: 2, label: 'Discipline', title: 'Artistic Classification' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'Collective Pass & Launch' },
];

const COLLECTIVE_CONTACT_ROLES = [
  'Founder',
  'Artistic Director',
  'Group Leader',
  'Manager',
  'Coordinator',
  'Authorized Representative',
];

const COLLECTIVE_PRIMARY_DISCIPLINES = [
  'Dance',
  'Theatre & Drama',
  'Music & Ensemble',
  'Folk & Traditional Arts',
  'Cultural Performance',
  'Performing Arts',
  'Multidisciplinary Arts',
  'Other',
];

const COLLECTIVE_ART_FORMS = [
  'Bharatanatyam',
  'Kathak',
  'Kuchipudi',
  'Odissi',
  'Contemporary Dance',
  'Street Theatre / Nukkad Natak',
  'Proscenium Drama',
  'Yakshagana / Theyyam',
  'Carnatic Ensemble',
  'Hindustani Classical',
  'Folk Music & Ballads',
  'Sufi & Qawwali',
  'Folk Percussion',
  'Puppetry & Shadow Play',
  'Mime & Physical Theatre',
  'Spoken Word & Storytelling',
  'Classical Fusion',
  'Lavani / Garba / Bhangra',
];

const COLLECTIVE_PERFORMANCE_CATEGORIES = [
  'Traditional & Heritage',
  'Contemporary & Experimental',
  'Folk & Regional Storytelling',
  'Theatrical Productions',
  'Musical Concerts',
  'Fusion Collaborations',
  'Street & Community Theatre',
  'Devotional & Spiritual',
  'Youth & Campus Showcases',
  'Interactive & Immersive',
];

const COLLECTIVE_LANGUAGES = [
  'English',
  'Hindi',
  'Kannada',
  'Tamil',
  'Telugu',
  'Malayalam',
  'Bengali',
  'Marathi',
  'Gujarati',
  'Punjabi',
  'Sanskrit',
  'Odia',
  'Assamese',
  'Urdu',
  'Non-Verbal / Instrumental',
  'Multi-Lingual',
];

const COLLECTIVE_PERFORMANCE_FORMATS = [
  'Live stage performance',
  'Street performance',
  'Cultural festivals',
  'Corporate events',
  'Educational workshops',
  'Digital / Recorded performances',
  'Competitions',
];

const COLLECTIVE_GROUP_SIZE_RANGES = [
  '2–5 Members',
  '6–10 Members',
  '11–20 Members',
  '21–50 Members',
  '50+ Members',
];

const COLLECTIVE_EXPERIENCE_RANGES = [
  '< 1 Year (Emerging)',
  '1–3 Years',
  '3–5 Years',
  '5–10 Years',
  '10–20 Years',
  '20+ Years',
];

const ESTABLISHED_YEARS = Array.from(
  { length: new Date().getFullYear() - 1939 },
  (_, idx) => String(new Date().getFullYear() - idx)
);

const mapCollectiveDisciplineToCategory = (disc: string): CreativeCategory => {
  switch (disc) {
    case 'Dance':
      return 'Dance';
    case 'Theatre & Drama':
    case 'Performing Arts':
      return 'Theatre';
    case 'Music & Ensemble':
      return 'Music';
    default:
      return 'Other';
  }
};

const ART_SCHOOL_STAGES = [
  { number: 1, label: 'Identity', title: 'Institution Profile' },
  { number: 2, label: 'Discipline', title: 'Academic Classification' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'School Pass & Launch' },
];

const ART_SCHOOL_TYPES = [
  'Art Academy',
  'Dance Academy',
  'Music School',
  'Theatre School',
  'Fine Arts College',
  'Performing Arts Institute',
  'Cultural Training Centre',
  'Independent Art Training Centre',
  'Other',
];

const ART_SCHOOL_DESIGNATIONS = [
  'Founder',
  'Principal',
  'Director',
  'Head of Institution',
  'Academic Coordinator',
  'Administrator',
  'Authorized Representative',
];

const ART_SCHOOL_EDUCATION_LEVELS = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Professional',
  'Diploma',
  'Degree',
  'Certificate Programs',
  'Workshops / Short-term Courses',
];

const ART_SCHOOL_COURSE_FORMATS = [
  'Offline classroom',
  'Online live classes',
  'Recorded courses',
  'Hybrid learning',
  'One-to-one training',
  'Group training',
  'Weekend programs',
  'Summer / Holiday camps',
];

const ART_SCHOOL_ART_FORMS = [
  'Bharatanatyam',
  'Kathak',
  'Kuchipudi',
  'Odissi',
  'Contemporary Dance',
  'Carnatic Vocal',
  'Hindustani Vocal',
  'Instrumental (Tabla / Mridangam / Flute / Violin)',
  'Western Classical & Acoustic Guitar',
  'Drawing & Sketching',
  'Oil, Acrylic & Watercolor Painting',
  'Sculpture & Clay Modelling',
  'Photography & Darkroom Craft',
  'Acting & Dramatic Arts',
  'Yoga & Body Conditioning for Artists',
  'Calligraphy & Folk Arts (Madhubani / Warli)',
];

const ART_SCHOOL_COURSES = [
  'Foundation in Performing Arts',
  'Junior & Senior Grade Examinations',
  'Arangetram / Solo Debut Mentorship',
  'Carnatic / Hindustani Graded Vocal',
  'Fine Arts Foundation & Portfolio Prep',
  'Diploma in Classical Dance & Rhythm',
  'Certificate in Theatre & Stagecraft',
  'Yoga, Flexibility & Abhinaya Training',
  'Weekend Hobby & Creative Discovery Batch',
  'Teacher Training & Pedagogy Program',
];

const ART_SCHOOL_AGE_GROUPS = [
  'Kids (4–8 yrs)',
  'Juniors (9–13 yrs)',
  'Teens (14–17 yrs)',
  'Adults (18–45 yrs)',
  'Seniors (45+ yrs)',
  'All Age Groups',
];

const ART_SCHOOL_STUDENT_RANGES = [
  '1–25 Students',
  '26–75 Students',
  '76–200 Students',
  '201–500 Students',
  '500+ Students',
];

const ART_SCHOOL_DURATIONS = [
  'Short-term (1–4 Weeks)',
  '1–3 Months',
  '3–6 Months',
  '6–12 Months',
  '1–2 Years',
  '3+ Years (Diploma / Degree)',
  'Flexible / Ongoing',
];

const ORGANIZATION_STAGES = [
  { number: 1, label: 'Identity', title: 'Institutional Identity' },
  { number: 2, label: 'Discipline', title: 'Mission & Activities' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'Organization Pass & Launch' },
];

const ORGANIZATION_TYPES = [
  'Registered Trust',
  'NGO',
  'Non-Governmental Foundation',
  'Registered Society',
  'Cultural Organization',
  'Arts Council',
  'Non-Profit Organization',
  'Government Cultural Institution',
  'Community Organization',
  'Other',
];

const ORGANIZATION_DESIGNATIONS = [
  'Founder',
  'Chairperson',
  'President',
  'Secretary',
  'Managing Trustee',
  'Director',
  'CEO',
  'Program Coordinator',
  'Authorized Representative',
];

const ORG_FOCUS_AREAS = [
  'Arts & Culture',
  'Performing Arts',
  'Music & Dance',
  'Theatre & Drama',
  'Traditional & Folk Arts',
  'Cultural Heritage Preservation',
  'Visual Arts & Crafts',
  'Artist Development',
  'Arts Education',
  'Community Development through Arts',
  'Cultural Research & Documentation',
  'Multidisciplinary Arts',
];

const ORG_ART_FORMS_SUPPORTED = [
  'Classical Music (Carnatic / Hindustani)',
  'Classical & Folk Dance',
  'Theatre & Dramatic Arts',
  'Folk & Tribal Performing Arts',
  'Painting & Fine Arts',
  'Sculpture & Pottery',
  'Traditional Handloom & Crafts',
  'Literature & Poetry',
  'Documentary Film & Photography',
  'Puppetry & Oral Storytelling',
  'Digital & New Media Arts',
  'Architecture & Heritage Restoration',
];

const ORG_ACTIVITIES = [
  'Organizing cultural festivals',
  'Artist promotion and development',
  'Cultural heritage preservation',
  'Art education and training',
  'Artist grants and scholarships',
  'Community cultural programs',
  'Cultural research',
  'Competitions and awards',
  'Exhibitions and performances',
  'Workshops and seminars',
  'Artist welfare and support',
  'International cultural exchange',
];

const ORG_BENEFICIARIES = [
  'Emerging artists',
  'Professional artists',
  'Students',
  'Children',
  'Women artists',
  'Rural communities',
  'Traditional art practitioners',
  'Cultural institutions',
  'General public',
  'Underprivileged communities',
];

const ORG_PROGRAM_TYPES = [
  'Annual festivals',
  'Cultural events',
  'Artist development programs',
  'Scholarships',
  'Training initiatives',
  'Community outreach',
  'Research projects',
  'Heritage preservation projects',
  'Artist recognition and awards',
];

const ORG_OPERATING_MODELS = [
  'Non-profit / Charitable Trust',
  'Grant-making & Fellowships',
  'Cultural Venue / Performing Center',
  'Festival & Event Organizer',
  'Community-led / Volunteer Collective',
  'Educational / Training Wing',
  'Research & Archival Institution',
  'Public-Private Cultural Partnership',
  'Online / Hybrid Cultural Network',
];

const ORG_BENEFICIARY_RANGES = [
  '1–100 Beneficiaries',
  '101–500 Beneficiaries',
  '501–2,000 Beneficiaries',
  '2,001–10,000 Beneficiaries',
  '10,000+ Beneficiaries',
];

const ORG_FUNDING_MODELS = [
  'Philanthropic Grants & Endowments',
  'CSR Partnerships',
  'Government / Cultural Ministry Grants',
  'Public Donations & Crowdfunding',
  'Corporate Sponsorships & Patrons',
  'Ticketed Events & Programs',
  'Membership / Patron Circles',
  'Self-funded / Corpus',
];

const mapOrgFocusToCategory = (focus: string): CreativeCategory => {
  switch (focus) {
    case 'Music & Dance':
    case 'Performing Arts':
      return 'Music';
    case 'Theatre & Drama':
      return 'Theatre';
    case 'Visual Arts & Crafts':
      return 'Visual Art';
    case 'Arts Education':
    case 'Artist Development':
    case 'Cultural Research & Documentation':
      return 'Design';
    default:
      return 'Other';
  }
};

const PUBLIC_FIGURE_STAGES = [
  { number: 1, label: 'Identity', title: 'Personal Identity' },
  { number: 2, label: 'Discipline', title: 'Professional Classification' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
  { number: 5, label: 'Studio Pass', title: 'Public Figure Pass & Launch' },
];

const PUBLIC_FIGURE_REP_DESIGNATIONS = [
  'Self-managed',
  'Personal Manager',
  'Talent Manager',
  'Artist Manager',
  'Public Relations Manager',
  'Agent',
  'Authorized Representative',
];

const PUBLIC_FIGURE_HEADLINE_EXAMPLES = [
  'Award-winning Indian Classical Dancer',
  'Nationally Recognized Playback Singer',
  'International Theatre Artist',
  'Film Director & Producer',
  'Carnatic Music Maestro',
  'Cultural Ambassador',
];

const PUBLIC_FIGURE_PROFESSIONS = [
  'Actor / Actress',
  'Singer / Vocalist',
  'Musician / Instrumentalist',
  'Dancer / Choreographer',
  'Director / Filmmaker',
  'Theatre Artist',
  'Writer / Author / Poet',
  'Composer / Music Producer',
  'Visual Artist / Painter',
  'Photographer',
  'Celebrity / Entertainer',
  'Cultural Ambassador',
  'Influencer / Digital Creator',
  'Television / Media Personality',
  'Other',
];

const PUBLIC_FIGURE_ARTISTIC_DISCIPLINES = [
  'Film & Cinema',
  'Classical Music',
  'Contemporary & Playback Music',
  'Classical Dance',
  'Contemporary & Folk Dance',
  'Theatre & Stage Drama',
  'Fine Arts & Painting',
  'Photography & Visual Storytelling',
  'Literature & Poetry',
  'Television & Broadcast Media',
  'Digital & New Media',
  'Cultural Heritage & Folk Arts',
];

const PUBLIC_FIGURE_CLASSIFICATION_GROUPS: { group: string; items: string[] }[] = [
  {
    group: 'Performance',
    items: [
      'Film',
      'Television',
      'Theatre',
      'Live concerts',
      'Classical performances',
      'Dance performances',
    ],
  },
  {
    group: 'Creative & Production',
    items: [
      'Direction',
      'Music composition',
      'Screenwriting',
      'Choreography',
      'Music production',
      'Art direction',
    ],
  },
  {
    group: 'Recognition & Influence',
    items: [
      'National recognition',
      'International recognition',
      'Cultural contribution',
      'Industry awards',
      'Social influence',
      'Public speaking',
    ],
  },
];

const PUBLIC_FIGURE_EXPERTISE_AREAS = [
  'Live Concert Headlining',
  'Method Acting & Character Craft',
  'Classical Vocal & Raga Mastery',
  'Film Direction & Visual Storytelling',
  'Stage Choreography & Ensemble Direction',
  'Original Composition & Scoring',
  'Screenwriting & Dramatic Adaptation',
  'Media Interviews & Cultural Advocacy',
  'Masterclasses & Keynotes',
  'Brand Endorsements & Cultural Diplomacy',
];

const PUBLIC_FIGURE_EXPERIENCE_RANGES = [
  '1–3 Years',
  '3–5 Years',
  '5–10 Years',
  '10–20 Years',
  '20+ Years',
];

const mapPublicFigureProfessionToCategory = (profession: string): CreativeCategory => {
  switch (profession) {
    case 'Singer / Vocalist':
    case 'Musician / Instrumentalist':
    case 'Composer / Music Producer':
      return 'Music';
    case 'Dancer / Choreographer':
      return 'Dance';
    case 'Actor / Actress':
    case 'Theatre Artist':
    case 'Director / Filmmaker':
      return 'Theatre';
    case 'Visual Artist / Painter':
      return 'Visual Art';
    case 'Photographer':
      return 'Photography';
    case 'Influencer / Digital Creator':
      return 'Content Creator';
    default:
      return 'Other';
  }
};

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
    loadOwnedProfiles,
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

  // Dedicated file input ref for Band Logo, Collective Portrait, Art School Logo & Organization Logo/Cover
  const bandLogoInputRef = useRef<HTMLInputElement>(null);
  const collectivePortraitInputRef = useRef<HTMLInputElement>(null);
  const collectivePortfolioInputRef = useRef<HTMLInputElement>(null);
  const schoolLogoInputRef = useRef<HTMLInputElement>(null);
  const orgLogoInputRef = useRef<HTMLInputElement>(null);
  const orgCoverImageInputRef = useRef<HTMLInputElement>(null);
  const pubFigPortraitInputRef = useRef<HTMLInputElement>(null);
  const pubFigCoverInputRef = useRef<HTMLInputElement>(null);
  const pubFigPressPhotoInputRef = useRef<HTMLInputElement>(null);
  const [targetCropType, setTargetCropType] = useState<
    'avatar' | 'bandLogo' | 'collectivePortrait' | 'schoolLogo' | 'orgLogo' | 'pubFigPortrait'
  >('avatar');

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

  // Field: Mobile & Account Security Credentials (Firebase Native Phone Authentication)
  const SIGNUP_RECAPTCHA_CONTAINER_ID = 'ao-firebase-signup-recaptcha';
  const OTP_SIGNUP_COUNTRY_CODES = [
    { code: '+91', label: 'IN +91' },
    { code: '+1', label: 'US/CA +1' },
    { code: '+44', label: 'UK +44' },
    { code: '+61', label: 'AU +61' },
    { code: '+971', label: 'UAE +971' },
    { code: '+65', label: 'SG +65' },
    { code: '+49', label: 'DE +49' },
    { code: '+33', label: 'FR +33' },
  ];
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpVerifiedPhoneE164, setOtpVerifiedPhoneE164] = useState<string | null>(null);
  const [otpMaskedPhone, setOtpMaskedPhone] = useState<string | null>(null);
  const [otpError, setOtpError] = useState('');
  const [existingRegisteredPhone, setExistingRegisteredPhone] = useState<{
    phoneE164: string;
    countryCode: string;
    localNumber: string;
  } | null>(null);
  const signupConfirmationResultRef = useRef<ConfirmationResult | null>(null);
  const signupMobileInputRef = useRef<HTMLInputElement | null>(null);
  const signupOtpInFlightRef = useRef(false);
  const signupOtpModeRef = useRef<'signIn' | 'link'>('signIn');
  const signupLinkTargetUidRef = useRef<string | null>(null);
  const [accountPassword, setAccountPassword] = useState('');
  const [accountConfirmPassword, setAccountConfirmPassword] = useState('');
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [isRegisteringAccount, setIsRegisteringAccount] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Optional Bio
  const [bio, setBio] = useState('');

  // Available districts based on selected state
  const availableDistricts = INDIA_STATES_DATA[state] || ['Default District'];

  // Dedicated Music Band / Ensemble Onboarding State
  const [inBandFlow, setInBandFlow] = useState(false);
  const [pendingBandCreationAfterOnboarding, setPendingBandCreationAfterOnboarding] = useState(false);
  const [bandName, setBandName] = useState('');
  const [bandTagline, setBandTagline] = useState('');
  const [bandEmail, setBandEmail] = useState('');
  const [bandWebsite, setBandWebsite] = useState('');
  const [bandSpotifyLink, setBandSpotifyLink] = useState('');
  const [bandYoutubeLink, setBandYoutubeLink] = useState('');
  const [bandLogo, setBandLogo] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomBandLogo, setIsCustomBandLogo] = useState(false);
  const [bandType, setBandType] = useState<'Band' | 'Choir' | 'Orchestra' | 'Instrumental Ensemble' | 'Other'>('Band');
  const [bandTypeOther, setBandTypeOther] = useState('');
  const [bandLineupSize, setBandLineupSize] = useState('5 - 7 Member Full Band');
  const [bandIntro, setBandIntro] = useState('');
  const [bandYearEstablished, setBandYearEstablished] = useState('');

  // Step 3 Musical Identity state
  const [bandPrimaryGenre, setBandPrimaryGenre] = useState('Rock / Alternative');
  const [bandSubgenre, setBandSubgenre] = useState('');
  const [bandLanguages, setBandLanguages] = useState<string[]>(['English', 'Hindi', 'Kannada']);
  const [customLanguageInput, setCustomLanguageInput] = useState('');
  const [bandStyles, setBandStyles] = useState<string[]>(['Original Compositions', 'Live Improvisation']);
  const [customStyleInput, setCustomStyleInput] = useState('');
  const [bandVibes, setBandVibes] = useState<string[]>(['Concert Halls & Auditoriums', 'Music Festivals & Arenas']);
  const [bandAvailableForLive, setBandAvailableForLive] = useState<boolean>(true);

  const handleAutoDraftBandBio = () => {
    const name = bandName.trim() || 'Our Ensemble';
    const genre = bandPrimaryGenre || 'Contemporary Music';
    const tag = bandTagline.trim() ? ` "${bandTagline.trim()}"` : '';
    const loc = `${district || 'Bengaluru Urban'}, ${state || 'Karnataka'}`;
    const generatedBio = `Formed with a shared passion for genre-defying sonic exploration and artistic unity, ${name}${tag} weaves together ${genre} with contemporary progressive arrangements, spontaneous live improvisation, and evocative storytelling. Grounded in years of dedicated musicianship, collective songwriting, and studio experimentation, our sound resonates deeply across diverse audiences and concert halls nationwide.\n\nOur lineup (${bandLineupSize}) brings together seasoned vocalists, instrumentalists, sound designers, and arrangers who draw deep inspiration from timeless musical roots while fearlessly pushing modern production boundaries. Over our creative journey based in ${loc}, we have performed across premier festivals, cultural auditoriums, and intimate concert spaces.\n\nOur core philosophy centers on artistic honesty and spontaneous live energy. Every live performance is approached with meticulous attention to detail and organic arrangements, ensuring an immersive auditory journey for every listener.`;
    setBandIntro(generatedBio);
    showToast('✨ Auto-drafted rich band biography with tagline & lineup details!');
  };

  // Collective / Troupe Dedicated Stage 1 & Stage 2 Onboarding State
  const [collectivePortrait, setCollectivePortrait] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomCollectivePortrait, setIsCustomCollectivePortrait] = useState(false);
  const [collectiveName, setCollectiveName] = useState('');
  const [collectiveAltName, setCollectiveAltName] = useState('');
  const [collectivePublicEmail, setCollectivePublicEmail] = useState('');
  const [collectiveContactPerson, setCollectiveContactPerson] = useState('');
  const [collectiveContactRole, setCollectiveContactRole] = useState('Founder');
  const [collectiveContactPhone, setCollectiveContactPhone] = useState('');
  const [collectiveAbout, setCollectiveAbout] = useState('');
  const [collectiveYearEstablished, setCollectiveYearEstablished] = useState('');
  const [collectiveWebsite, setCollectiveWebsite] = useState('');

  // Collective Stage 2: Discipline & Artistic Classification State
  const [collectivePrimaryDiscipline, setCollectivePrimaryDiscipline] = useState('Dance');
  const [collectivePrimaryDisciplineOther, setCollectivePrimaryDisciplineOther] = useState('');
  const [collectiveArtForms, setCollectiveArtForms] = useState<string[]>([]);
  const [customCollectiveArtForm, setCustomCollectiveArtForm] = useState('');
  const [collectivePerformanceCategories, setCollectivePerformanceCategories] = useState<string[]>([]);
  const [customCollectiveCategory, setCustomCollectiveCategory] = useState('');
  const [collectiveLanguages, setCollectiveLanguages] = useState<string[]>(['English', 'Hindi']);
  const [customCollectiveLanguage, setCustomCollectiveLanguage] = useState('');
  const [collectivePerformanceFormats, setCollectivePerformanceFormats] = useState<string[]>(['Live stage performance']);
  const [collectiveGroupSize, setCollectiveGroupSize] = useState('6–10 Members');
  const [collectiveExperience, setCollectiveExperience] = useState('3–5 Years');
  const [collectivePortfolioMedia, setCollectivePortfolioMedia] = useState<
    { id: string; name: string; url: string; mediaType: 'image' | 'video' | 'audio' }[]
  >([]);
  const [collectivePortfolioUrl, setCollectivePortfolioUrl] = useState('');

  // Art School Dedicated Stage 1 & Stage 2 Onboarding State
  const [schoolLogo, setSchoolLogo] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomSchoolLogo, setIsCustomSchoolLogo] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [schoolShortName, setSchoolShortName] = useState('');
  const [schoolType, setSchoolType] = useState('Art Academy');
  const [schoolTypeOther, setSchoolTypeOther] = useState('');
  const [schoolOfficialEmail, setSchoolOfficialEmail] = useState('');
  const [schoolContactPerson, setSchoolContactPerson] = useState('');
  const [schoolDesignation, setSchoolDesignation] = useState('Founder');
  const [schoolContactPhone, setSchoolContactPhone] = useState('');
  const [schoolAbout, setSchoolAbout] = useState('');
  const [schoolYearEstablished, setSchoolYearEstablished] = useState('');
  const [schoolWebsite, setSchoolWebsite] = useState('');

  // Art School Stage 2: Academic Classification State
  const [schoolPrimaryDiscipline, setSchoolPrimaryDiscipline] = useState<CreativeCategory>('Dance');
  const [schoolPrimaryDisciplineOther, setSchoolPrimaryDisciplineOther] = useState('');
  const [schoolSecondaryDisciplines, setSchoolSecondaryDisciplines] = useState<CreativeCategory[]>([]);
  const [schoolArtForms, setSchoolArtForms] = useState<string[]>([]);
  const [customSchoolArtForm, setCustomSchoolArtForm] = useState('');
  const [schoolCourses, setSchoolCourses] = useState<string[]>([]);
  const [customSchoolCourse, setCustomSchoolCourse] = useState('');
  const [schoolEducationLevels, setSchoolEducationLevels] = useState<string[]>(['Beginner', 'Intermediate']);
  const [schoolCourseFormats, setSchoolCourseFormats] = useState<string[]>(['Offline classroom']);
  const [schoolAgeGroups, setSchoolAgeGroups] = useState<string[]>(['Kids (4–8 yrs)', 'Juniors (9–13 yrs)', 'Adults (18–45 yrs)']);
  const [schoolTotalInstructors, setSchoolTotalInstructors] = useState('5');
  const [schoolTotalStudents, setSchoolTotalStudents] = useState('');
  const [schoolCertificationOffered, setSchoolCertificationOffered] = useState<boolean | null>(true);
  const [schoolCourseDuration, setSchoolCourseDuration] = useState('');

  // Organization Dedicated Stage 1 & Stage 2 Onboarding State
  const [orgLogo, setOrgLogo] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomOrgLogo, setIsCustomOrgLogo] = useState(false);
  const [orgCoverImage, setOrgCoverImage] = useState('');
  const [isCustomOrgCover, setIsCustomOrgCover] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [orgShortName, setOrgShortName] = useState('');
  const [orgType, setOrgType] = useState('Registered Trust');
  const [orgTypeOther, setOrgTypeOther] = useState('');
  const [orgOfficialEmail, setOrgOfficialEmail] = useState('');
  const [orgContactPerson, setOrgContactPerson] = useState('');
  const [orgDesignation, setOrgDesignation] = useState('Founder');
  const [orgContactPhone, setOrgContactPhone] = useState('');
  const [orgAbout, setOrgAbout] = useState('');
  const [orgYearEstablished, setOrgYearEstablished] = useState('');
  const [orgWebsite, setOrgWebsite] = useState('');

  // Organization Stage 2: Mission & Activities State
  const [orgPrimaryFocusArea, setOrgPrimaryFocusArea] = useState('Arts & Culture');
  const [orgSecondaryFocusAreas, setOrgSecondaryFocusAreas] = useState<string[]>([]);
  const [orgArtForms, setOrgArtForms] = useState<string[]>([]);
  const [customOrgArtForm, setCustomOrgArtForm] = useState('');
  const [orgActivities, setOrgActivities] = useState<string[]>([]);
  const [customOrgActivity, setCustomOrgActivity] = useState('');
  const [orgBeneficiaries, setOrgBeneficiaries] = useState<string[]>([]);
  const [orgProgramTypes, setOrgProgramTypes] = useState<string[]>([]);
  const [orgOperatingModels, setOrgOperatingModels] = useState<string[]>(['Non-profit / Charitable Trust']);
  const [orgActiveProgramsCount, setOrgActiveProgramsCount] = useState('');
  const [orgBeneficiariesCount, setOrgBeneficiariesCount] = useState('');
  const [orgFundingModels, setOrgFundingModels] = useState<string[]>([]);

  // Public Figure / Celebrity Dedicated Stage 1 & Stage 2 Onboarding State
  const [pubFigPortrait, setPubFigPortrait] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomPubFigPortrait, setIsCustomPubFigPortrait] = useState(false);
  const [pubFigCoverImage, setPubFigCoverImage] = useState('');
  const [isCustomPubFigCover, setIsCustomPubFigCover] = useState(false);
  const [pubFigPressPhoto, setPubFigPressPhoto] = useState('');
  const [isCustomPubFigPressPhoto, setIsCustomPubFigPressPhoto] = useState(false);
  const [pubFigLegalName, setPubFigLegalName] = useState('');
  const [pubFigStageName, setPubFigStageName] = useState('');
  const [pubFigHeadline, setPubFigHeadline] = useState('');
  const [pubFigTitle, setPubFigTitle] = useState('');
  const [pubFigEmail, setPubFigEmail] = useState('');
  const [pubFigContactPerson, setPubFigContactPerson] = useState('');
  const [pubFigRepDesignation, setPubFigRepDesignation] = useState('Self-managed');
  const [pubFigContactPhone, setPubFigContactPhone] = useState('');
  const [pubFigBio, setPubFigBio] = useState('');
  const [pubFigDob, setPubFigDob] = useState('');
  const [pubFigDebutYear, setPubFigDebutYear] = useState('');
  const [pubFigWebsite, setPubFigWebsite] = useState('');

  // Public Figure Stage 2: Professional Classification State
  const [pubFigPrimaryProfession, setPubFigPrimaryProfession] = useState('Actor / Actress');
  const [pubFigPrimaryProfessionOther, setPubFigPrimaryProfessionOther] = useState('');
  const [pubFigSecondaryProfessions, setPubFigSecondaryProfessions] = useState<string[]>([]);
  const [pubFigArtisticDisciplines, setPubFigArtisticDisciplines] = useState<string[]>([]);
  const [customPubFigDiscipline, setCustomPubFigDiscipline] = useState('');
  const [pubFigAreasOfExpertise, setPubFigAreasOfExpertise] = useState<string[]>([]);
  const [customPubFigExpertise, setCustomPubFigExpertise] = useState('');
  const [pubFigCategories, setPubFigCategories] = useState<string[]>([]);
  const [pubFigLanguages, setPubFigLanguages] = useState<string[]>(['English', 'Hindi']);
  const [customPubFigLanguage, setCustomPubFigLanguage] = useState('');
  const [pubFigYearsExperience, setPubFigYearsExperience] = useState('');
  const [pubFigAchievements, setPubFigAchievements] = useState('');
  const [pubFigAwards, setPubFigAwards] = useState<PublicFigureAwardEntry[]>([]);
  const [pubFigNotableWorks, setPubFigNotableWorks] = useState<PublicFigureNotableWork[]>([]);

  // Active stages list adapting to Band vs Collective vs Art School vs Organization vs Public Figure vs Individual
  const STAGES = inBandFlow
    ? BAND_STAGES
    : profileType === 'Collective / Troupe'
    ? COLLECTIVE_STAGES
    : profileType === 'Art School'
    ? ART_SCHOOL_STAGES
    : profileType === 'Organization'
    ? ORGANIZATION_STAGES
    : profileType === 'Public Figure'
    ? PUBLIC_FIGURE_STAGES
    : INDIVIDUAL_STAGES;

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
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82).then((result) => {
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
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82).then((result) => {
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

  const handleCollectivePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82)
      .then((result) => {
        if (result) {
          setTargetCropType('collectivePortrait');
          setImageToCrop(result);
          setCropModalOpen(true);
        }
      })
      .catch(() => {
        showToast('Could not process this group portrait image. Please try another.');
      });
    e.target.value = '';
  };

  const handleOpenCropForCollective = () => {
    if (!isCustomCollectivePortrait || collectivePortrait === EMPTY_PROFILE_THUMBNAIL) {
      showToast('Please browse and upload a Group Portrait first');
      collectivePortraitInputRef.current?.click();
      return;
    }
    setTargetCropType('collectivePortrait');
    setImageToCrop(collectivePortrait);
    setCropModalOpen(true);
  };

  const handleCollectivePortfolioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.slice(0, 6).forEach((file) => {
      if (file.type.startsWith('image/')) {
        compressImageFile(file, 900, 900, 0.82).then((dataUrl) => {
          if (dataUrl) {
            setCollectivePortfolioMedia((prev) => [
              ...prev,
              {
                id: `cmedia-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name,
                url: dataUrl,
                mediaType: 'image',
              },
            ]);
          }
        });
      } else if (file.type.startsWith('video/') || file.type.startsWith('audio/')) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setCollectivePortfolioMedia((prev) => [
              ...prev,
              {
                id: `cmedia-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: file.name,
                url: reader.result as string,
                mediaType: file.type.startsWith('video/') ? 'video' : 'audio',
              },
            ]);
          }
        };
        reader.readAsDataURL(file);
      } else {
        showToast(`Unsupported file format: ${file.name}`);
      }
    });
    e.target.value = '';
  };

  const handleSchoolLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82)
      .then((result) => {
        if (result) {
          setTargetCropType('schoolLogo');
          setImageToCrop(result);
          setCropModalOpen(true);
        }
      })
      .catch(() => {
        showToast('Could not process this institution logo. Please try another.');
      });
    e.target.value = '';
  };

  const handleOpenCropForSchool = () => {
    if (!isCustomSchoolLogo || schoolLogo === EMPTY_PROFILE_THUMBNAIL) {
      showToast('Please browse and upload an Institution Logo first');
      schoolLogoInputRef.current?.click();
      return;
    }
    setTargetCropType('schoolLogo');
    setImageToCrop(schoolLogo);
    setCropModalOpen(true);
  };

  const handleOrgLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82)
      .then((result) => {
        if (result) {
          setTargetCropType('orgLogo');
          setImageToCrop(result);
          setCropModalOpen(true);
        }
      })
      .catch(() => {
        showToast('Could not process this organization logo. Please try another.');
      });
    e.target.value = '';
  };

  const handleOpenCropForOrg = () => {
    if (!isCustomOrgLogo || orgLogo === EMPTY_PROFILE_THUMBNAIL) {
      showToast('Please browse and upload an Organization Logo first');
      orgLogoInputRef.current?.click();
      return;
    }
    setTargetCropType('orgLogo');
    setImageToCrop(orgLogo);
    setCropModalOpen(true);
  };

  const handleOrgCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 1200, 700, 0.8)
      .then((result) => {
        if (result) {
          setOrgCoverImage(result);
          setIsCustomOrgCover(true);
          showToast('Public organization cover image uploaded!');
        }
      })
      .catch(() => {
        showToast('Could not process this cover image. Please try another.');
      });
    e.target.value = '';
  };

  const handlePubFigPortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 800, 800, 0.82)
      .then((result) => {
        if (result) {
          setTargetCropType('pubFigPortrait');
          setImageToCrop(result);
          setCropModalOpen(true);
        }
      })
      .catch(() => {
        showToast('Could not process this portrait image. Please try another.');
      });
    e.target.value = '';
  };

  const handleOpenCropForPubFig = () => {
    if (!isCustomPubFigPortrait || pubFigPortrait === EMPTY_PROFILE_THUMBNAIL) {
      showToast('Please browse and upload a Profile Portrait first');
      pubFigPortraitInputRef.current?.click();
      return;
    }
    setTargetCropType('pubFigPortrait');
    setImageToCrop(pubFigPortrait);
    setCropModalOpen(true);
  };

  const handlePubFigCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 1200, 700, 0.8)
      .then((result) => {
        if (result) {
          setPubFigCoverImage(result);
          setIsCustomPubFigCover(true);
          showToast('Cover / banner image uploaded!');
        }
      })
      .catch(() => {
        showToast('Could not process this cover image. Please try another.');
      });
    e.target.value = '';
  };

  const handlePubFigPressPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file (JPG, PNG, WebP, SVG)');
      return;
    }

    compressImageFile(file, 1000, 1000, 0.82)
      .then((result) => {
        if (result) {
          setPubFigPressPhoto(result);
          setIsCustomPubFigPressPhoto(true);
          showToast('Professional press photograph uploaded!');
        }
      })
      .catch(() => {
        showToast('Could not process this press photograph. Please try another.');
      });
    e.target.value = '';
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
    } else if (targetCropType === 'collectivePortrait') {
      setCollectivePortrait(croppedDataUrl);
      setIsCustomCollectivePortrait(true);
      showToast('Group portrait cropped to 1:1 square ratio!');
    } else if (targetCropType === 'schoolLogo') {
      setSchoolLogo(croppedDataUrl);
      setIsCustomSchoolLogo(true);
      showToast('Institution logo cropped to 1:1 square ratio!');
    } else if (targetCropType === 'orgLogo') {
      setOrgLogo(croppedDataUrl);
      setIsCustomOrgLogo(true);
      showToast('Organization logo cropped to 1:1 square ratio!');
    } else if (targetCropType === 'pubFigPortrait') {
      setPubFigPortrait(croppedDataUrl);
      setIsCustomPubFigPortrait(true);
      showToast('Profile portrait cropped to 1:1 square ratio!');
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
  const pendingInstitutionalPresetRef = useRef<{
    profileType?: ProfileType;
    userType?: UserType;
    schoolProfileId?: string;
    schoolName?: string;
  } | null>(null);
  const pendingOtpHandoffRef = useRef<{
    phoneE164: string;
    countryCode: string;
    localNumber: string;
    firebaseUid: string;
  } | null>(null);
  const [invitedSchoolContext, setInvitedSchoolContext] = useState<{
    id: string;
    name: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      clearFirebaseRecaptcha(SIGNUP_RECAPTCHA_CONTAINER_ID);
    };
  }, []);

  // Whenever the onboarding flow is opened, always reset to Stage 1 and clear exit confirmation
  useEffect(() => {
    if (activeModal === 'onboarding') {
      const preset = pendingInstitutionalPresetRef.current;
      pendingInstitutionalPresetRef.current = null;
      const otpHandoff = pendingOtpHandoffRef.current;
      pendingOtpHandoffRef.current = null;

      if (preset?.schoolProfileId) {
        setInvitedSchoolContext({
          id: preset.schoolProfileId,
          name: preset.schoolName || 'Art School',
        });
      } else {
        setInvitedSchoolContext(null);
      }

      setShowExitConfirm(false);
      setInBandFlow(false);
      setStep(1);
      const fbUser = auth.currentUser;
      setName(fbUser?.displayName || '');
      setGender('');
      setEmail(fbUser?.email || '');
      setAvatar(fbUser?.photoURL || EMPTY_PROFILE_THUMBNAIL);
      setIsCustomPhoto(Boolean(fbUser?.photoURL));
      setUserType(preset?.userType || 'Professional Artist');
      setProfileType(preset?.profileType || 'Individual');
      setSelectedDiscipline('Music');
      setOtherDiscipline('');
      setState('Karnataka');
      setDistrict('Bengaluru Urban');
      setCityVillage('');
      signupConfirmationResultRef.current = null;
      if (otpHandoff?.phoneE164) {
        setCountryCode(otpHandoff.countryCode || '+91');
        setMobileNumber(otpHandoff.localNumber || '');
        setOtpSent(true);
        setOtpCode('');
        setOtpVerified(true);
        setOtpVerifiedPhoneE164(otpHandoff.phoneE164);
        setOtpMaskedPhone(otpHandoff.phoneE164);
      } else if (fbUser?.phoneNumber) {
        const verifiedDigits = fbUser.phoneNumber.replace(/\D/g, '');
        const matchedCc =
          OTP_SIGNUP_COUNTRY_CODES.find((item) =>
            fbUser.phoneNumber!.startsWith(item.code)
          )?.code || '+91';
        const ccDigits = matchedCc.replace(/\D/g, '');
        const localDigits = verifiedDigits.startsWith(ccDigits)
          ? verifiedDigits.slice(ccDigits.length)
          : verifiedDigits;
        setCountryCode(matchedCc);
        setMobileNumber(localDigits);
        setOtpSent(true);
        setOtpCode('');
        setOtpVerified(true);
        setOtpVerifiedPhoneE164(fbUser.phoneNumber);
        setOtpMaskedPhone(fbUser.phoneNumber);
      } else {
        setCountryCode('+91');
        setMobileNumber('');
        setOtpSent(false);
        setOtpCode('');
        setOtpVerified(false);
        setOtpVerifiedPhoneE164(null);
        setOtpMaskedPhone(null);
      }
      setOtpSending(false);
      setOtpVerifying(false);
      setOtpError('');
      setExistingRegisteredPhone(null);
      setAccountPassword('');
      setAccountConfirmPassword('');
      setShowAccountPassword(false);
      setSignupError('');
      setIsRegisteringAccount(false);
      setCountdown(0);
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
      // Reset collective fields
      setCollectivePortrait(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomCollectivePortrait(false);
      setCollectiveName('');
      setCollectiveAltName('');
      setCollectivePublicEmail('');
      setCollectiveContactPerson('');
      setCollectiveContactRole('Founder');
      setCollectiveContactPhone('');
      setCollectiveAbout('');
      setCollectiveYearEstablished('');
      setCollectiveWebsite('');
      setCollectivePrimaryDiscipline('Dance');
      setCollectivePrimaryDisciplineOther('');
      setCollectiveArtForms([]);
      setCustomCollectiveArtForm('');
      setCollectivePerformanceCategories([]);
      setCustomCollectiveCategory('');
      setCollectiveLanguages(['English', 'Hindi']);
      setCustomCollectiveLanguage('');
      setCollectivePerformanceFormats(['Live stage performance']);
      setCollectiveGroupSize('6–10 Members');
      setCollectiveExperience('3–5 Years');
      setCollectivePortfolioMedia([]);
      setCollectivePortfolioUrl('');
      // Reset Art School fields
      setSchoolLogo(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomSchoolLogo(false);
      setSchoolName('');
      setSchoolShortName('');
      setSchoolType('Art Academy');
      setSchoolTypeOther('');
      setSchoolOfficialEmail('');
      setSchoolContactPerson('');
      setSchoolDesignation('Founder');
      setSchoolContactPhone('');
      setSchoolAbout('');
      setSchoolYearEstablished('');
      setSchoolWebsite('');
      setSchoolPrimaryDiscipline('Dance');
      setSchoolPrimaryDisciplineOther('');
      setSchoolSecondaryDisciplines([]);
      setSchoolArtForms([]);
      setCustomSchoolArtForm('');
      setSchoolCourses([]);
      setCustomSchoolCourse('');
      setSchoolEducationLevels(['Beginner', 'Intermediate']);
      setSchoolCourseFormats(['Offline classroom']);
      setSchoolAgeGroups(['Kids (4–8 yrs)', 'Juniors (9–13 yrs)', 'Adults (18–45 yrs)']);
      setSchoolTotalInstructors('5');
      setSchoolTotalStudents('');
      setSchoolCertificationOffered(true);
      setSchoolCourseDuration('');
      // Reset Organization fields
      setOrgLogo(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomOrgLogo(false);
      setOrgCoverImage('');
      setIsCustomOrgCover(false);
      setOrgName('');
      setOrgShortName('');
      setOrgType('Registered Trust');
      setOrgTypeOther('');
      setOrgOfficialEmail('');
      setOrgContactPerson('');
      setOrgDesignation('Founder');
      setOrgContactPhone('');
      setOrgAbout('');
      setOrgYearEstablished('');
      setOrgWebsite('');
      setOrgPrimaryFocusArea('Arts & Culture');
      setOrgSecondaryFocusAreas([]);
      setOrgArtForms([]);
      setCustomOrgArtForm('');
      setOrgActivities([]);
      setCustomOrgActivity('');
      setOrgBeneficiaries([]);
      setOrgProgramTypes([]);
      setOrgOperatingModels(['Non-profit / Charitable Trust']);
      setOrgActiveProgramsCount('');
      setOrgBeneficiariesCount('');
      setOrgFundingModels([]);
      // Reset Public Figure fields
      setPubFigPortrait(EMPTY_PROFILE_THUMBNAIL);
      setIsCustomPubFigPortrait(false);
      setPubFigCoverImage('');
      setIsCustomPubFigCover(false);
      setPubFigPressPhoto('');
      setIsCustomPubFigPressPhoto(false);
      setPubFigLegalName('');
      setPubFigStageName('');
      setPubFigHeadline('');
      setPubFigTitle('');
      setPubFigEmail('');
      setPubFigContactPerson('');
      setPubFigRepDesignation('Self-managed');
      setPubFigContactPhone('');
      setPubFigBio('');
      setPubFigDob('');
      setPubFigDebutYear('');
      setPubFigWebsite('');
      setPubFigPrimaryProfession('Actor / Actress');
      setPubFigPrimaryProfessionOther('');
      setPubFigSecondaryProfessions([]);
      setPubFigArtisticDisciplines([]);
      setCustomPubFigDiscipline('');
      setPubFigAreasOfExpertise([]);
      setCustomPubFigExpertise('');
      setPubFigCategories([]);
      setPubFigLanguages(['English', 'Hindi']);
      setCustomPubFigLanguage('');
      setPubFigYearsExperience('');
      setPubFigAchievements('');
      setPubFigAwards([]);
      setPubFigNotableWorks([]);
    } else {
      clearFirebaseRecaptcha(SIGNUP_RECAPTCHA_CONTAINER_ID);
      signupConfirmationResultRef.current = null;
    }
  }, [activeModal]);

  // Listen for institutional onboarding intent from Art Schools landing page / School Circle invite
  useEffect(() => {
    const handleInstitutionalOnboarding = (e: Event) => {
      const customEvent = e as CustomEvent<{
        profileType?: ProfileType;
        userType?: UserType;
        schoolProfileId?: string;
        schoolName?: string;
      }>;
      pendingInstitutionalPresetRef.current = customEvent.detail || null;
      if (customEvent.detail?.profileType) {
        setProfileType(customEvent.detail.profileType);
      }
      if (customEvent.detail?.userType) {
        setUserType(customEvent.detail.userType);
      }
      if (customEvent.detail?.schoolProfileId) {
        setInvitedSchoolContext({
          id: customEvent.detail.schoolProfileId,
          name: customEvent.detail.schoolName || 'Art School',
        });
      } else {
        setInvitedSchoolContext(null);
      }
    };
    const handleOtpOnboardingHandoff = (e: Event) => {
      const customEvent = e as CustomEvent<{
        phoneE164: string;
        countryCode: string;
        localNumber: string;
        firebaseUid: string;
      }>;
      if (customEvent.detail?.phoneE164) {
        pendingOtpHandoffRef.current = customEvent.detail;
      }
    };
    window.addEventListener('artistocean:open-institutional-onboarding', handleInstitutionalOnboarding);
    window.addEventListener('artistocean:open-otp-onboarding', handleOtpOnboardingHandoff);
    return () => {
      window.removeEventListener('artistocean:open-institutional-onboarding', handleInstitutionalOnboarding);
      window.removeEventListener('artistocean:open-otp-onboarding', handleOtpOnboardingHandoff);
    };
  }, []);

  const getPreviousPageName = () => {
    switch (previousPageBeforeAuth?.view) {
      case 'landing':
        return 'Home Screen';
      case 'academia':
        return 'Art Schools';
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
    const displayName =
      isBand && bandName.trim()
        ? bandName.trim()
        : profileType === 'Public Figure' && pubFigStageName.trim()
        ? pubFigStageName.trim()
        : (name || 'Creator');
    setActiveModal(null);
    const isExplorerAccount = userType === 'Art Explorer' && !isBand;
    setCurrentView(isExplorerAccount ? 'home' : 'profile');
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
        : isExplorerAccount
        ? `Welcome to AO Wall, ${displayName}!`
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

  const cleanMobileForSignup = mobileNumber.replace(/\D/g, '').slice(0, 12);
  const isSignupPhoneValid = Boolean(normalizePhoneToE164(cleanMobileForSignup, countryCode));
  const hasPasswordInput = accountPassword.length > 0 || accountConfirmPassword.length > 0;
  const isOptionalPasswordValid =
    !hasPasswordInput ||
    (accountPassword.length >= 8 && accountPassword === accountConfirmPassword);
  const isAccountSecurityReady = otpVerified && isOptionalPasswordValid;

  const handleSendSignupOtp = async () => {
    if (signupOtpInFlightRef.current) return;
    setOtpError('');
    setSignupError('');
    if (!isSignupPhoneValid) {
      setOtpError(
        countryCode === '+91'
          ? 'Please enter a valid 10-digit Indian mobile number.'
          : 'Please enter a valid mobile number with country code.'
      );
      return;
    }

    const activeFbUser = (await reloadActiveFirebaseUser()) || auth.currentUser;
    const isGoogleSession = Boolean(activeFbUser && hasLinkedGoogleProvider(activeFbUser));
    const shouldLinkToExistingUser = Boolean(
      activeFbUser && (isGoogleSession || !hasLinkedPhoneProvider(activeFbUser))
    );

    if (isGoogleSession && activeFbUser && hasLinkedPhoneProvider(activeFbUser)) {
      const existingLinkedPhone = activeFbUser.phoneNumber || '';
      if (existingLinkedPhone) {
        setOtpVerified(true);
        setOtpVerifiedPhoneE164(existingLinkedPhone);
        setOtpMaskedPhone(existingLinkedPhone);
        setOtpSent(true);
        showToast('Your Google account already has a verified mobile number linked.');
        return;
      }
    }

    signupOtpInFlightRef.current = true;
    setOtpSending(true);
    try {
      if (shouldLinkToExistingUser && activeFbUser) {
        const result = await sendFirebasePhoneLinkOtp(
          cleanMobileForSignup,
          countryCode,
          SIGNUP_RECAPTCHA_CONTAINER_ID
        );
        signupConfirmationResultRef.current = result.confirmationResult;
        signupOtpModeRef.current = 'link';
        signupLinkTargetUidRef.current = result.targetUid;
        setOtpSent(true);
        setOtpVerified(false);
        setOtpVerifiedPhoneE164(null);
        setOtpCode('');
        setOtpMaskedPhone(result.phoneMasked);
        setCountdown(45);
        showToast(`6-digit verification code sent via SMS to ${result.phoneMasked}`);
      } else {
        const result = await sendFirebasePhoneOtp(
          cleanMobileForSignup,
          countryCode,
          SIGNUP_RECAPTCHA_CONTAINER_ID
        );
        signupConfirmationResultRef.current = result.confirmationResult;
        signupOtpModeRef.current = 'signIn';
        signupLinkTargetUidRef.current = null;
        setOtpSent(true);
        setOtpVerified(false);
        setOtpVerifiedPhoneE164(null);
        setOtpCode('');
        setOtpMaskedPhone(result.phoneMasked);
        setCountdown(45);
        showToast(`6-digit verification code sent via SMS to ${result.phoneMasked}`);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to send SMS verification code. Please check your mobile number and try again.';
      setOtpError(msg);
      showToast(msg);
    } finally {
      signupOtpInFlightRef.current = false;
      setOtpSending(false);
    }
  };

  const handleVerifySignupOtp = async () => {
    setOtpError('');
    setSignupError('');
    setExistingRegisteredPhone(null);
    const cleanedCode = otpCode.replace(/\D/g, '');
    if (cleanedCode.length !== 6) {
      setOtpError('Please enter the 6-digit verification code sent to your mobile.');
      return;
    }
    if (!signupConfirmationResultRef.current) {
      setOtpError('Your OTP session expired. Please request a new SMS code.');
      setOtpSent(false);
      return;
    }

    setOtpVerifying(true);
    try {
      const fbUser =
        signupOtpModeRef.current === 'link'
          ? await confirmFirebasePhoneLinkOtp(
              signupConfirmationResultRef.current,
              cleanedCode,
              signupLinkTargetUidRef.current || undefined
            )
          : await confirmFirebasePhoneOtp(signupConfirmationResultRef.current, cleanedCode);

      const verifiedPhone =
        fbUser.phoneNumber ||
        normalizePhoneToE164(cleanMobileForSignup, countryCode) ||
        `${countryCode}${cleanMobileForSignup}`;

      // For phone-first signups, verify after OTP confirmation whether this Firebase UID
      // already owns an existing ArtistOcean account so we never create a duplicate profile.
      if (signupOtpModeRef.current === 'signIn') {
        const { profiles } = await loadOwnedProfiles(fbUser);
        if (profiles.length > 0) {
          signupConfirmationResultRef.current = null;
          clearFirebaseRecaptcha(SIGNUP_RECAPTCHA_CONTAINER_ID);
          // Sign out the temporary local Firebase phone session without mutating any account
          await signOutFromGoogleCloud().catch(() => {});
          setOtpSent(false);
          setOtpVerified(false);
          setOtpVerifiedPhoneE164(null);
          setOtpMaskedPhone(null);
          setOtpCode('');
          setCountdown(0);
          setExistingRegisteredPhone({
            phoneE164: verifiedPhone,
            countryCode,
            localNumber: cleanMobileForSignup,
          });
          return;
        }
      }

      signupConfirmationResultRef.current = null;
      setOtpVerified(true);
      setOtpVerifiedPhoneE164(verifiedPhone);
      setOtpMaskedPhone(verifiedPhone);
      showToast(
        signupOtpModeRef.current === 'link'
          ? 'Mobile number verified and linked to your Google account!'
          : 'Mobile number verified via Firebase SMS OTP!'
      );
    } catch (err) {
      const errorCode = extractFirebaseAuthErrorCode(err).toLowerCase();
      const isAlreadyRegisteredPhoneError =
        errorCode === 'auth/credential-already-in-use' ||
        errorCode === 'credential_already_in_use' ||
        errorCode === 'auth/phone-number-already-exists' ||
        errorCode === 'phone_number_already_exists' ||
        errorCode === 'auth/account-exists-with-different-credential';

      if (isAlreadyRegisteredPhoneError) {
        const attemptedPhone =
          normalizePhoneToE164(cleanMobileForSignup, countryCode) ||
          `${countryCode}${cleanMobileForSignup}`;
        signupConfirmationResultRef.current = null;
        clearFirebaseRecaptcha(SIGNUP_RECAPTCHA_CONTAINER_ID);
        setOtpSent(false);
        setOtpVerified(false);
        setOtpVerifiedPhoneE164(null);
        setOtpMaskedPhone(null);
        setOtpCode('');
        setCountdown(0);
        setOtpError('');
        setExistingRegisteredPhone({
          phoneE164: attemptedPhone,
          countryCode,
          localNumber: cleanMobileForSignup,
        });
        return;
      }

      const msg =
        err instanceof Error ? err.message : 'Invalid or expired OTP code. Please try again.';
      setOtpError(msg);
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleRedirectExistingPhoneToLogin = () => {
    const target = existingRegisteredPhone || {
      phoneE164:
        normalizePhoneToE164(cleanMobileForSignup, countryCode) ||
        `${countryCode}${cleanMobileForSignup}`,
      countryCode,
      localNumber: cleanMobileForSignup,
    };
    window.dispatchEvent(
      new CustomEvent('artistocean:open-phone-login', {
        detail: {
          countryCode: target.countryCode,
          localNumber: target.localNumber,
          phoneE164: target.phoneE164,
        },
      })
    );
    setActiveModal('login');
  };

  const handleResetSignupPhone = (clearNumber = false) => {
    if (
      auth.currentUser &&
      hasLinkedGoogleProvider(auth.currentUser) &&
      hasLinkedPhoneProvider(auth.currentUser)
    ) {
      showToast('This mobile number is already verified and linked to your Google account.');
      return;
    }
    clearFirebaseRecaptcha(SIGNUP_RECAPTCHA_CONTAINER_ID);
    signupConfirmationResultRef.current = null;
    signupOtpModeRef.current = 'signIn';
    signupLinkTargetUidRef.current = null;
    setExistingRegisteredPhone(null);
    if (clearNumber) {
      setMobileNumber('');
      window.requestAnimationFrame(() => {
        signupMobileInputRef.current?.focus();
      });
    }
    setOtpSent(false);
    setOtpVerified(false);
    setOtpVerifiedPhoneE164(null);
    setOtpMaskedPhone(null);
    setOtpCode('');
    setOtpError('');
    setSignupError('');
    setCountdown(0);
  };

  const handleFinishSignup = async () => {
    setSignupError('');
    if (existingRegisteredPhone) {
      return;
    }
    if (!otpVerified) {
      setSignupError('Please verify your mobile number via SMS OTP to complete registration.');
      showToast('Please verify your mobile number via SMS OTP first');
      return;
    }
    if (hasPasswordInput && accountPassword.length < 8) {
      setSignupError('Optional password must be at least 8 characters long.');
      return;
    }
    if (hasPasswordInput && accountPassword !== accountConfirmPassword) {
      setSignupError('Passwords do not match.');
      return;
    }

    const isBand = profileType === 'Music Band / Ensemble' || inBandFlow;
    const isCollective = profileType === 'Collective / Troupe' && !isBand;
    const isSchool = profileType === 'Art School' && !isBand;
    const isOrg = profileType === 'Organization' && !isBand;
    const isPublicFig = profileType === 'Public Figure' && !isBand;

    const effectiveName = isBand && bandName.trim()
      ? bandName.trim()
      : isCollective && collectiveName.trim()
      ? collectiveName.trim()
      : isSchool && schoolName.trim()
      ? schoolName.trim()
      : isOrg && orgName.trim()
      ? orgName.trim()
      : isPublicFig && pubFigStageName.trim()
      ? pubFigStageName.trim()
      : (name.trim() || 'Independent Artist');

    const effectiveCollectiveDiscipline =
      collectivePrimaryDiscipline === 'Other' && collectivePrimaryDisciplineOther.trim()
        ? collectivePrimaryDisciplineOther.trim()
        : collectivePrimaryDiscipline;

    const mappedCollectiveCategory = mapCollectiveDisciplineToCategory(collectivePrimaryDiscipline);

    const effectiveSchoolType =
      schoolType === 'Other' && schoolTypeOther.trim() ? schoolTypeOther.trim() : schoolType;
    const effectiveSchoolPrimaryLabel =
      schoolPrimaryDiscipline === 'Other' && schoolPrimaryDisciplineOther.trim()
        ? schoolPrimaryDisciplineOther.trim()
        : schoolPrimaryDiscipline;
    const schoolCategories: CreativeCategory[] = Array.from(
      new Set<CreativeCategory>([schoolPrimaryDiscipline, ...schoolSecondaryDisciplines])
    );

    const effectiveOrgType =
      orgType === 'Other' && orgTypeOther.trim() ? orgTypeOther.trim() : orgType;
    const mappedOrgCategory = mapOrgFocusToCategory(orgPrimaryFocusArea);

    const effectivePubFigProfession =
      pubFigPrimaryProfession === 'Other' && pubFigPrimaryProfessionOther.trim()
        ? pubFigPrimaryProfessionOther.trim()
        : pubFigPrimaryProfession;
    const mappedPubFigCategory = mapPublicFigureProfessionToCategory(pubFigPrimaryProfession);

    const isMultipleDisciplines =
      userType === 'Art Explorer' && !isBand && !isCollective && !isSchool && !isOrg && !isPublicFig;
    const finalCategories: CreativeCategory[] = isBand
      ? ['Music']
      : isCollective
      ? [mappedCollectiveCategory]
      : isSchool
      ? schoolCategories
      : isOrg
      ? [mappedOrgCategory]
      : isPublicFig
      ? [mappedPubFigCategory]
      : isMultipleDisciplines
      ? selectedDisciplines
      : [selectedDiscipline];

    const effectiveDisciplineName = isBand
      ? `Music · ${bandType}${bandPrimaryGenre ? ` (${bandPrimaryGenre})` : ''}`
      : isCollective
      ? `${effectiveCollectiveDiscipline}${collectiveArtForms.length > 0 ? ` · ${collectiveArtForms.slice(0, 3).join(', ')}` : ''}`
      : isSchool
      ? `${effectiveSchoolType} · ${effectiveSchoolPrimaryLabel}${schoolSecondaryDisciplines.length > 0 ? ` (+${schoolSecondaryDisciplines.length} disciplines)` : ''}`
      : isOrg
      ? `${effectiveOrgType} · ${orgPrimaryFocusArea}${orgSecondaryFocusAreas.length > 0 ? ` (+${orgSecondaryFocusAreas.length} focus areas)` : ''}`
      : isPublicFig
      ? `${effectivePubFigProfession}${pubFigHeadline.trim() ? ` · ${pubFigHeadline.trim()}` : ''}`
      : selectedDiscipline === 'Other' && otherDiscipline.trim()
      ? otherDiscipline.trim()
      : isMultipleDisciplines
      ? selectedDisciplines.join(', ')
      : selectedDiscipline;

    const finalBio = isBand
      ? (bandIntro.trim() || `${bandType} based in ${cityVillage || 'Bengaluru'}, ${district || 'Bengaluru Urban'}, ${state || 'Karnataka'}. Genre: ${bandPrimaryGenre}${bandSubgenre ? ` (${bandSubgenre})` : ''}. Available for live shows: ${bandAvailableForLive ? 'Yes' : 'No'}`)
      : isCollective
      ? collectiveAbout.trim()
      : isSchool
      ? schoolAbout.trim()
      : isOrg
      ? orgAbout.trim()
      : isPublicFig
      ? pubFigBio.trim()
      : (bio.trim() || `${userType} in ${effectiveDisciplineName} · Based in ${cityVillage}, ${district}, ${state}, India`);

    const finalEmail = isBand
      ? (bandEmail.trim() || email.trim() || `band-${Date.now()}@artistocean.com`)
      : isCollective
      ? (collectivePublicEmail.trim() || email.trim() || `collective-${Date.now()}@artistocean.com`)
      : isSchool
      ? (schoolOfficialEmail.trim() || email.trim() || `school-${Date.now()}@artistocean.com`)
      : isOrg
      ? (orgOfficialEmail.trim() || email.trim() || `org-${Date.now()}@artistocean.com`)
      : isPublicFig
      ? (pubFigEmail.trim() || email.trim() || `publicfigure-${Date.now()}@artistocean.com`)
      : (email.trim() || `artist-${Date.now()}@artistocean.com`);

    const resolvedBandLogo =
      isBand && (isCustomBandLogo || isCustomPhoto)
        ? bandLogo !== EMPTY_PROFILE_THUMBNAIL
          ? bandLogo
          : avatar
        : isCollective && isCustomCollectivePortrait && collectivePortrait !== EMPTY_PROFILE_THUMBNAIL
        ? collectivePortrait
        : isSchool && isCustomSchoolLogo && schoolLogo !== EMPTY_PROFILE_THUMBNAIL
        ? schoolLogo
        : isOrg && isCustomOrgLogo && orgLogo !== EMPTY_PROFILE_THUMBNAIL
        ? orgLogo
        : isPublicFig && isCustomPubFigPortrait && pubFigPortrait !== EMPTY_PROFILE_THUMBNAIL
        ? pubFigPortrait
        : avatar;

    const mappedCollectiveExpYears =
      collectiveExperience === '< 1 Year (Emerging)'
        ? 1
        : collectiveExperience === '1–3 Years'
        ? 2
        : collectiveExperience === '3–5 Years'
        ? 4
        : collectiveExperience === '5–10 Years'
        ? 7
        : collectiveExperience === '10–20 Years'
        ? 15
        : collectiveExperience === '20+ Years'
        ? 22
        : 3;

    const schoolExpYears =
      schoolYearEstablished && /^\d{4}$/.test(schoolYearEstablished)
        ? Math.max(1, new Date().getFullYear() - Number(schoolYearEstablished))
        : 5;

    const orgExpYears =
      orgYearEstablished && /^\d{4}$/.test(orgYearEstablished)
        ? Math.max(1, new Date().getFullYear() - Number(orgYearEstablished))
        : 5;

    const pubFigExpYears =
      pubFigDebutYear && /^\d{4}$/.test(pubFigDebutYear)
        ? Math.max(1, new Date().getFullYear() - Number(pubFigDebutYear))
        : pubFigYearsExperience === '20+ Years'
        ? 22
        : pubFigYearsExperience === '10–20 Years'
        ? 15
        : pubFigYearsExperience === '5–10 Years'
        ? 7
        : pubFigYearsExperience === '3–5 Years'
        ? 4
        : /^\d+$/.test(pubFigYearsExperience.trim())
        ? Math.max(1, parseInt(pubFigYearsExperience.trim(), 10))
        : 5;

    const cleanedPubFigAwards = pubFigAwards.filter((item) => item.awardName.trim().length > 0);
    const cleanedPubFigWorks = pubFigNotableWorks.filter((item) => item.title.trim().length > 0);

    const mappedArtistAwards: ArtistAward[] | undefined =
      isPublicFig && cleanedPubFigAwards.length > 0
        ? cleanedPubFigAwards.map((entry) => ({
            id: entry.id,
            awardName: entry.awardName.trim(),
            awardedYear: entry.year.trim() || '2025',
            awardPhotos: [],
            awardGrantedYear: entry.year.trim() || '2025',
            awardDescription: [
              entry.awardingOrganization.trim() && `Presented by ${entry.awardingOrganization.trim()}`,
              entry.category.trim() && `Category: ${entry.category.trim()}`,
              entry.supportingLink?.trim() && `Reference: ${entry.supportingLink.trim()}`,
            ]
              .filter(Boolean)
              .join(' · '),
          }))
        : undefined;

    const collectiveSocials =
      isCollective && collectiveWebsite.trim()
        ? [{ platform: 'website', url: collectiveWebsite.trim() }]
        : isSchool && schoolWebsite.trim()
        ? [{ platform: 'website', url: schoolWebsite.trim() }]
        : isOrg && orgWebsite.trim()
        ? [{ platform: 'website', url: orgWebsite.trim() }]
        : isPublicFig && pubFigWebsite.trim()
        ? [{ platform: 'website', url: pubFigWebsite.trim() }]
        : isBand && bandWebsite.trim()
        ? [{ platform: 'website', url: bandWebsite.trim() }]
        : undefined;

    const plannedProfileId = isBand
      ? `creator-artist-${Date.now()}`
      : `creator-${Date.now()}`;

    // The profile can only be saved online under a verified account, so never finish without one
    if (!isVerifiedFirebaseUser(auth.currentUser)) {
      const msg = 'Your mobile verification has expired. Please verify your number again to finish.';
      handleResetSignupPhone();
      setSignupError(msg);
      showToast(msg);
      return;
    }
    const cloudUid = auth.currentUser.uid;

    setIsRegisteringAccount(true);
    let registeredUser: { id: string; profileId?: string } | null = null;
    // Optional backup password registration for password sign-in alongside Firebase Phone Auth
    if (accountPassword.length >= 8) {
      try {
        const regRes = await aoAuthApi.registerUser({
          name: effectiveName,
          email: finalEmail,
          mobileNumber: otpVerifiedPhoneE164 || cleanMobileForSignup,
          password: accountPassword,
          profileId: plannedProfileId,
        });
        registeredUser = regRes.user;
      } catch {
        // Firebase Phone Auth already authenticated this user; continue creating their live profile
      }
    }
    setIsRegisteringAccount(false);

    completeOnboarding({
      authUserId: cloudUid,
      authProfileId: registeredUser?.profileId || plannedProfileId,
      name: effectiveName,
      artistName: isCollective && collectiveAltName.trim()
        ? `${effectiveName} (${collectiveAltName.trim()})`
        : isSchool && schoolShortName.trim()
        ? `${effectiveName} (${schoolShortName.trim()})`
        : isOrg && orgShortName.trim()
        ? `${effectiveName} (${orgShortName.trim()})`
        : effectiveName,
      email: finalEmail,
      userType: isBand || isCollective || isSchool || isOrg || isPublicFig ? 'Professional Artist' : userType,
      profileType,
      gender: isCollective || isSchool || isOrg || isPublicFig ? undefined : (gender || 'Prefer not to say'),
      categories: finalCategories,
      primaryCategory: isBand
        ? 'Music'
        : isCollective
        ? mappedCollectiveCategory
        : isSchool
        ? schoolPrimaryDiscipline
        : isOrg
        ? mappedOrgCategory
        : isPublicFig
        ? mappedPubFigCategory
        : (finalCategories[0] || 'Visual Art'),
      mobileNumber: otpVerifiedPhoneE164 || `${countryCode} ${cleanMobileForSignup}`,
      country: 'India',
      state: state.trim() || 'Karnataka',
      district: district.trim() || 'Bengaluru Urban',
      cityVillage: cityVillage.trim() || 'Bengaluru',
      avatar: resolvedBandLogo,
      coverPhoto:
        isOrg && isCustomOrgCover && orgCoverImage
          ? orgCoverImage
          : isPublicFig && isCustomPubFigCover && pubFigCoverImage
          ? pubFigCoverImage
          : isPublicFig && isCustomPubFigPressPhoto && pubFigPressPhoto
          ? pubFigPressPhoto
          : undefined,
      bio: finalBio,
      experienceYears: isCollective
        ? mappedCollectiveExpYears
        : isSchool
        ? schoolExpYears
        : isOrg
        ? orgExpYears
        : isPublicFig
        ? pubFigExpYears
        : 3,
      artStyle: isBand
        ? `${bandType} · ${bandPrimaryGenre}${bandSubgenre ? ` (${bandSubgenre})` : ''}`
        : effectiveDisciplineName,
      creatorType: isBand || isCollective || isSchool || isOrg ? 'group' : 'independent',
      groupName: isBand
        ? bandName.trim()
        : isCollective
        ? collectiveName.trim()
        : isSchool
        ? schoolName.trim()
        : isOrg
        ? orgName.trim()
        : undefined,
      socials: collectiveSocials,
      awards: mappedArtistAwards,
      inviteSchoolProfileId:
        !isBand && !isCollective && !isSchool && !isOrg && !isPublicFig && userType === 'Art Student' && invitedSchoolContext
          ? invitedSchoolContext.id
          : undefined,
      schoolDetails: isSchool
        ? {
            institutionName: schoolName.trim(),
            institutionShortName: schoolShortName.trim() || undefined,
            institutionType: effectiveSchoolType,
            institutionTypeOther: schoolType === 'Other' ? schoolTypeOther.trim() : undefined,
            officialEmail: finalEmail,
            contactPersonName: schoolContactPerson.trim(),
            designation: schoolDesignation,
            contactPhone: schoolContactPhone.trim(),
            aboutInstitution: schoolAbout.trim(),
            yearEstablished: schoolYearEstablished || undefined,
            website: schoolWebsite.trim() || undefined,
            institutionLogo: resolvedBandLogo,
            primaryDiscipline: schoolPrimaryDiscipline,
            primaryDisciplineOther:
              schoolPrimaryDiscipline === 'Other' ? schoolPrimaryDisciplineOther.trim() : undefined,
            secondaryDisciplines: schoolSecondaryDisciplines,
            artFormsTaught: schoolArtForms,
            coursesOffered: schoolCourses,
            educationLevels: schoolEducationLevels,
            courseFormats: schoolCourseFormats,
            ageGroups: schoolAgeGroups,
            totalInstructors: Math.max(1, parseInt(schoolTotalInstructors, 10) || 1),
            totalStudents: schoolTotalStudents.trim() || undefined,
            certificationOffered: Boolean(schoolCertificationOffered),
            courseDuration: schoolCourseDuration || undefined,
          }
        : undefined,
      organizationDetails: isOrg
        ? {
            organizationName: orgName.trim(),
            shortName: orgShortName.trim() || undefined,
            organizationType: effectiveOrgType,
            organizationTypeOther: orgType === 'Other' ? orgTypeOther.trim() : undefined,
            officialEmail: finalEmail,
            contactPersonName: orgContactPerson.trim(),
            designation: orgDesignation,
            contactPhone: orgContactPhone.trim(),
            aboutOrganization: orgAbout.trim(),
            yearEstablished: orgYearEstablished || undefined,
            website: orgWebsite.trim() || undefined,
            organizationLogo: resolvedBandLogo,
            coverImage: isCustomOrgCover && orgCoverImage ? orgCoverImage : undefined,
            primaryFocusArea: orgPrimaryFocusArea,
            secondaryFocusAreas: orgSecondaryFocusAreas,
            artFormsSupported: orgArtForms,
            organizationActivities: orgActivities,
            targetBeneficiaries: orgBeneficiaries,
            programTypes: orgProgramTypes,
            operatingModel: orgOperatingModels,
            numberOfActivePrograms: orgActiveProgramsCount.trim() ? Math.max(0, parseInt(orgActiveProgramsCount, 10) || 0) : undefined,
            numberOfBeneficiaries: orgBeneficiariesCount.trim() || undefined,
            fundingModel: orgFundingModels.length > 0 ? orgFundingModels : undefined,
          }
        : undefined,
      publicFigureDetails: isPublicFig
        ? {
            fullLegalName: pubFigLegalName.trim(),
            professionalName: pubFigStageName.trim(),
            profileHeadline: pubFigHeadline.trim() || undefined,
            professionalTitle: pubFigTitle.trim() || undefined,
            email: finalEmail,
            contactPersonName: pubFigContactPerson.trim(),
            representativeDesignation: pubFigRepDesignation,
            contactPhone: pubFigContactPhone.trim(),
            shortBiography: pubFigBio.trim(),
            dateOfBirth: pubFigDob || undefined,
            yearOfDebut: pubFigDebutYear || undefined,
            website: pubFigWebsite.trim() || undefined,
            profilePortrait: resolvedBandLogo,
            coverImage: isCustomPubFigCover && pubFigCoverImage ? pubFigCoverImage : undefined,
            pressPhoto: isCustomPubFigPressPhoto && pubFigPressPhoto ? pubFigPressPhoto : undefined,
            primaryProfession: effectivePubFigProfession,
            primaryProfessionOther:
              pubFigPrimaryProfession === 'Other' ? pubFigPrimaryProfessionOther.trim() : undefined,
            secondaryProfessions: pubFigSecondaryProfessions,
            artisticDisciplines: pubFigArtisticDisciplines,
            areasOfExpertise: pubFigAreasOfExpertise,
            professionalCategories: pubFigCategories,
            languages: pubFigLanguages,
            yearsOfExperience: pubFigYearsExperience.trim() || undefined,
            professionalAchievements: pubFigAchievements.trim() || undefined,
            awards: cleanedPubFigAwards,
            notableWorks: cleanedPubFigWorks,
          }
        : undefined,
      collectiveDetails: isCollective
        ? {
            collectiveName: collectiveName.trim(),
            alternativeName: collectiveAltName.trim() || undefined,
            publicEmail: finalEmail,
            contactPerson: collectiveContactPerson.trim(),
            contactPersonRole: collectiveContactRole,
            contactPhone: collectiveContactPhone.trim(),
            aboutCollective: collectiveAbout.trim(),
            yearEstablished: collectiveYearEstablished || undefined,
            website: collectiveWebsite.trim() || undefined,
            groupPortrait: resolvedBandLogo,
            primaryDiscipline: effectiveCollectiveDiscipline,
            secondaryDisciplines: [],
            artForms: collectiveArtForms,
            performanceCategories: collectivePerformanceCategories,
            languagesPerformed: collectiveLanguages,
            performanceFormats: collectivePerformanceFormats,
            groupSize: collectiveGroupSize,
            experienceRange: collectiveExperience,
            portfolioMedia: collectivePortfolioMedia,
            portfolioUrl: collectivePortfolioUrl.trim() || undefined,
          }
        : undefined,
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
        : isCollective
        ? `Collective Pass issued for ${effectiveName}! Welcome to Artistocean.`
        : isSchool
        ? `Institution Pass issued for ${effectiveName}! Your Art School profile is ready.`
        : isOrg
        ? `Organization Pass issued for ${effectiveName}! Your public organization profile is ready.`
        : isPublicFig
        ? `Public Figure Pass issued for ${effectiveName}! Your official profile is ready.`
        : `Welcome to ArtistOcean, ${effectiveName}! Your profile is ready.`
    );
  };

  // Computed meta values for discipline and pass details
  const disciplineMeta = ART_DISCIPLINES.find((d) => d.name === selectedDiscipline) || ART_DISCIPLINES[0];
  const DisciplineIcon =
    profileType === 'Music Band / Ensemble'
      ? Music
      : profileType === 'Collective / Troupe'
      ? Users
      : profileType === 'Art School'
      ? GraduationCap
      : profileType === 'Organization'
      ? Building2
      : profileType === 'Public Figure'
      ? Star
      : (disciplineMeta?.icon || Palette);
  const cleanMobileSuffix = mobileNumber.replace(/\D/g, '').slice(-4) || '2026';
  const stateCode = (state.slice(0, 2) || 'IN').toUpperCase();
  const memberId = `AO-${stateCode}-2026-${cleanMobileSuffix}`;
  const displayDiscipline =
    profileType === 'Music Band / Ensemble'
      ? `Music · ${bandType} (${bandPrimaryGenre})`
      : profileType === 'Collective / Troupe'
      ? `${collectivePrimaryDiscipline === 'Other' && collectivePrimaryDisciplineOther.trim() ? collectivePrimaryDisciplineOther.trim() : collectivePrimaryDiscipline}${collectiveArtForms.length > 0 ? ` (${collectiveArtForms.slice(0, 2).join(', ')})` : ''}`
      : profileType === 'Art School'
      ? `${schoolPrimaryDiscipline === 'Other' && schoolPrimaryDisciplineOther.trim() ? schoolPrimaryDisciplineOther.trim() : schoolPrimaryDiscipline}${schoolSecondaryDisciplines.length > 0 ? `, ${schoolSecondaryDisciplines.join(', ')}` : ''}`
      : profileType === 'Organization'
      ? `${orgPrimaryFocusArea}${orgSecondaryFocusAreas.length > 0 ? `, ${orgSecondaryFocusAreas.slice(0, 2).join(', ')}` : ''}`
      : profileType === 'Public Figure'
      ? `${pubFigPrimaryProfession === 'Other' && pubFigPrimaryProfessionOther.trim() ? pubFigPrimaryProfessionOther.trim() : pubFigPrimaryProfession}${pubFigArtisticDisciplines.length > 0 ? ` (${pubFigArtisticDisciplines.slice(0, 2).join(', ')})` : ''}`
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
    : profileType === 'Collective / Troupe'
    ? step === 1
      ? 'Stage 01 · Collective Identity'
      : step === 2
      ? 'Stage 02 · Artistic Classification'
      : step === 3
      ? 'Stage 03 · Regional Location'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Stage 05 · Collective Pass & Launch'
    : profileType === 'Art School'
    ? step === 1
      ? 'Stage 01 · Institution Profile'
      : step === 2
      ? 'Stage 02 · Academic Classification'
      : step === 3
      ? 'Stage 03 · Regional Location'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Stage 05 · School Pass & Launch'
    : profileType === 'Organization'
    ? step === 1
      ? 'Stage 01 · Institutional Identity'
      : step === 2
      ? 'Stage 02 · Mission & Activities'
      : step === 3
      ? 'Stage 03 · Regional Location'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Stage 05 · Organization Pass & Launch'
    : profileType === 'Public Figure'
    ? step === 1
      ? 'Stage 01 · Personal Identity'
      : step === 2
      ? 'Stage 02 · Professional Classification'
      : step === 3
      ? 'Stage 03 · Regional Location'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Stage 05 · Public Figure Pass & Launch'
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
    <div className="fixed inset-0 z-[120] h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden overscroll-contain bg-white text-slate-900 flex flex-col font-sans selection:bg-cyan-100 selection:text-cyan-950 animate-in fade-in duration-300">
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
      <header className="sticky top-0 z-40 shrink-0 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="w-full px-4 sm:px-8 lg:px-10 py-3.5 flex items-center justify-between gap-3">
          {/* Zone 1: Brand & Kicker */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ArtistOceanLogo isDark={false} size="sm" showText={true} />
            <span className="hidden xl:inline-block text-slate-300">·</span>
            <span className="hidden xl:inline-block text-xs font-semibold uppercase tracking-wider text-cyan-800 font-mono">
              {isConfirmationStep
                ? 'Registration Confirmed'
                : inBandFlow
                ? 'Band Registration'
                : profileType === 'Collective / Troupe'
                ? 'Collective Registration'
                : profileType === 'Art School'
                ? 'Art School Registration'
                : profileType === 'Organization'
                ? 'Organization Registration'
                : profileType === 'Public Figure'
                ? 'Public Figure Registration'
                : invitedSchoolContext && userType === 'Art Student'
                ? `Joining ${invitedSchoolContext.name} · School Circle`
                : 'Creator Registration'}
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
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none ${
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
                    className={`flex h-4 w-4 sm:h-5 sm:w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold leading-none ${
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
                    className={`text-xs sm:text-xs leading-tight truncate max-w-full ${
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
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:py-12 space-y-8 relative z-10">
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
              ) : profileType === 'Collective / Troupe' ? (
                <>
                  {step === 1 && (
                    <>
                      Foundation Info.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Collective Identity.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Artistic Classification.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        What your troupe creates.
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
                        Activate collective pass.
                      </span>
                    </>
                  )}
                </>
              ) : profileType === 'Art School' ? (
                <>
                  {step === 1 && (
                    <>
                      Institution Profile.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Art School Identity.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Academic Classification.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Programs & Capabilities.
                      </span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      Specify Campus Location.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Connect across India.
                      </span>
                    </>
                  )}
                  {step === 4 && (
                    <>
                      Mobile Authentication.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Activate school pass.
                      </span>
                    </>
                  )}
                </>
              ) : profileType === 'Organization' ? (
                <>
                  {step === 1 && (
                    <>
                      Institutional Identity.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Organization Profile.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Mission &amp; Activities.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Cultural Impact &amp; Programs.
                      </span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      Specify Territory.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Connect across India.
                      </span>
                    </>
                  )}
                  {step === 4 && (
                    <>
                      Mobile Authentication.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Activate organization pass.
                      </span>
                    </>
                  )}
                </>
              ) : profileType === 'Public Figure' ? (
                <>
                  {step === 1 && (
                    <>
                      Personal Identity.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Public Figure Profile.
                      </span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      Professional Classification.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Craft &amp; Recognition.
                      </span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      Specify Base Location.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Connect across India.
                      </span>
                    </>
                  )}
                  {step === 4 && (
                    <>
                      Mobile Authentication.{' '}
                      <span className="bg-gradient-to-r from-cyan-600 via-sky-600 to-indigo-600 bg-clip-text text-transparent">
                        Activate public figure pass.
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
              ) : profileType === 'Collective / Troupe' ? (
                <>
                  {step === 1 && 'Establish the collective\'s public identity, group portrait, and authorized contact representative.'}
                  {step === 2 && 'Objective: Understand what the collective performs and creates across disciplines, art forms, and formats.'}
                  {step === 3 && 'Your territory connects your collective automatically with local and state creative circles.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your Collective / Troupe pass.'}
                </>
              ) : profileType === 'Art School' ? (
                <>
                  {step === 1 && 'Objective: Establish the identity and ownership of the art school.'}
                  {step === 2 && 'Objective: Understand what the institution teaches, its programs and its educational capabilities.'}
                  {step === 3 && 'Your territory connects your institution automatically with local, state, and national creative circles.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your Art School pass.'}
                </>
              ) : profileType === 'Organization' ? (
                <>
                  {step === 1 && 'Objective: Establish the organization\'s identity, legal or operating structure, and authorized representative.'}
                  {step === 2 && 'Objective: Identify the organization\'s mission, artistic focus, activities and contribution to the arts and cultural ecosystem.'}
                  {step === 3 && 'Your territory connects your organization automatically with regional cultural circles across India.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your Organization pass.'}
                </>
              ) : profileType === 'Public Figure' ? (
                <>
                  {step === 1 && 'Objective: Establish the public figure\'s professional identity and official representation.'}
                  {step === 2 && 'Objective: Identify the public figure\'s professional domain, artistic disciplines and areas of expertise.'}
                  {step === 3 && 'Your territory connects your official profile with regional and national audiences across India.'}
                  {step === 4 && 'Authenticate your 10-digit mobile number with SMS OTP to activate your Public Figure pass.'}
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
                          className={`text-xs line-clamp-1 ${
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
                              className={`text-xs leading-snug ${
                                isSelected ? 'text-slate-700 font-normal' : 'text-slate-500'
                              }`}
                            >
                              {u.desc}
                            </p>
                          </div>
                          <div
                            className={`mt-2.5 pt-2 border-t flex items-center gap-1.5 text-xs font-semibold ${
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

            {/* If Collective / Troupe Profile Type, show Dedicated Stage 1 Foundation Info */}
            {profileType === 'Collective / Troupe' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Section 1 Header + Preselected Profile Type */}
                <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                      Section 1 · Foundation Info
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      Establish the collective&apos;s public identity
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-cyan-300 shadow-2xs shrink-0">
                    <span className="text-sm">🎭</span>
                    <div className="text-left">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 leading-none">
                        Profile Type
                      </div>
                      <div className="text-xs font-extrabold text-cyan-950 leading-tight mt-0.5">
                        Collective / Troupe · Preselected
                      </div>
                    </div>
                  </div>
                </div>

                {/* Group Portrait (Required + 1:1 Crop + UX Guideline) */}
                <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Group Portrait (1:1 Square Ratio) <span className="text-rose-500">*</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      Required
                    </span>
                  </div>

                  {/* Important UX Decision Callout */}
                  <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200/90 text-amber-950 text-xs leading-relaxed">
                    <Users className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                    <span>
                      <strong>Important:</strong> The profile portrait should represent the <strong>entire group</strong> (e.g. a stage performance, ensemble photo, or troupe emblem), not just the founder or contact person.
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                      {isCustomCollectivePortrait ? (
                        <>
                          <img
                            src={resolveSafeImageUrl(collectivePortrait)}
                            alt="Collective group portrait preview"
                            className="h-24 w-24 rounded-2xl object-cover border-2 border-cyan-400 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForCollective}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-xs font-bold px-1.5 py-0.2 rounded-full shadow-xs">
                            1:1
                          </span>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => collectivePortraitInputRef.current?.click()}
                          className="h-24 w-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                          title="Click to upload group portrait"
                        >
                          <Users className="h-7 w-7 opacity-60" />
                          <span className="text-xs font-bold uppercase tracking-wider text-center px-1">
                            Group Photo
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="file"
                          ref={collectivePortraitInputRef}
                          accept="image/*"
                          onChange={handleCollectivePortraitUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => collectivePortraitInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Group Portrait</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForCollective}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomCollectivePortrait && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            Group Portrait Ready
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Upload a clear group photograph or stage ensemble image (cropped to 1:1 square).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Foundation Info Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Collective name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Collective Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Users className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={collectiveName}
                        onChange={(e) => setCollectiveName(e.target.value)}
                        placeholder="e.g. Natya Taranga Collective"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Alternative name (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Alternative Name <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={collectiveAltName}
                      onChange={(e) => setCollectiveAltName(e.target.value)}
                      placeholder="Stage name, regional moniker, or acronym"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>

                  {/* Public email (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Public Email <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={collectivePublicEmail}
                        onChange={(e) => setCollectivePublicEmail(e.target.value)}
                        placeholder="bookings@collective.art"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Contact phone (Required · 10 digits max) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Phone <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-xs font-bold text-slate-700">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={collectiveContactPhone}
                          onChange={(e) => setCollectiveContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9876543210"
                          required
                          className="w-full rounded-r-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Contact person (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Person <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={collectiveContactPerson}
                        onChange={(e) => setCollectiveContactPerson(e.target.value)}
                        placeholder="Full name of authorized representative"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Contact person's role Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Person&apos;s Role <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={collectiveContactRole}
                      onChange={(e) => setCollectiveContactRole(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {COLLECTIVE_CONTACT_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Year established (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Year Established <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <select
                      value={collectiveYearEstablished}
                      onChange={(e) => setCollectiveYearEstablished(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      <option value="">Select Year (Optional)</option>
                      {ESTABLISHED_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Website (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Website <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Globe2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="url"
                        value={collectiveWebsite}
                        onChange={(e) => setCollectiveWebsite(e.target.value)}
                        placeholder="https://yourcollective.art"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* About the collective (Required) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    About the Collective <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={collectiveAbout}
                    onChange={(e) => setCollectiveAbout(e.target.value)}
                    placeholder="Share your collective's artistic vision, heritage, repertoire, notable productions, and story..."
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
                  />
                </div>
              </div>
            )}

            {/* If Art School Profile Type, show Dedicated Stage 1 Institution Profile */}
            {profileType === 'Art School' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Section 1 Header + Preselected Profile Type */}
                <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                      Stage 1 · Institution Profile
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      Establish the identity and ownership of the art school
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-cyan-300 shadow-2xs shrink-0">
                    <span className="text-sm">🏫</span>
                    <div className="text-left">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 leading-none">
                        Profile Type
                      </div>
                      <div className="text-xs font-extrabold text-cyan-950 leading-tight mt-0.5">
                        Art School · Preselected
                      </div>
                    </div>
                  </div>
                </div>

                {/* Institution Logo (Required + 1:1 Crop) */}
                <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Institution Logo (1:1 Square Ratio) <span className="text-rose-500">*</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      Required
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                      {isCustomSchoolLogo ? (
                        <>
                          <img
                            src={resolveSafeImageUrl(schoolLogo)}
                            alt="Institution logo preview"
                            className="h-24 w-24 rounded-2xl object-cover border-2 border-cyan-400 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForSchool}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-xs font-bold px-1.5 py-0.2 rounded-full shadow-xs">
                            1:1
                          </span>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => schoolLogoInputRef.current?.click()}
                          className="h-24 w-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                          title="Click to upload institution logo"
                        >
                          <GraduationCap className="h-7 w-7 opacity-60" />
                          <span className="text-xs font-bold uppercase tracking-wider text-center px-1">
                            School Logo
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="file"
                          ref={schoolLogoInputRef}
                          accept="image/*"
                          onChange={handleSchoolLogoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => schoolLogoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Institution Logo</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForSchool}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomSchoolLogo && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            Institution Logo Ready
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Upload your official school emblem, academy crest, or campus insignia (cropped cleanly to 1:1 square).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Institution Profile Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Institution name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Institution Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={schoolName}
                        onChange={(e) => setSchoolName(e.target.value)}
                        placeholder="e.g. Kalakshetra Academy of Fine Arts"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Institution short name (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Institution Short Name <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={schoolShortName}
                      onChange={(e) => setSchoolShortName(e.target.value)}
                      placeholder="e.g. KAFA, Kalarpana"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>

                  {/* Institution type Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Institution Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={schoolType}
                      onChange={(e) => setSchoolType(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {ART_SCHOOL_TYPES.map((typeOption) => (
                        <option key={typeOption} value={typeOption}>
                          {typeOption}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Official email address (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Official Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={schoolOfficialEmail}
                        onChange={(e) => setSchoolOfficialEmail(e.target.value)}
                        placeholder="admissions@artschool.edu"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {schoolType === 'Other' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                        Specify Institution Type <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={schoolTypeOther}
                        onChange={(e) => setSchoolTypeOther(e.target.value)}
                        placeholder="e.g. Gurukul / Heritage Residency"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  )}

                  {/* Contact person's name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Person&apos;s Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={schoolContactPerson}
                        onChange={(e) => setSchoolContactPerson(e.target.value)}
                        placeholder="Full name of authorized owner / head"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Designation Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Designation <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={schoolDesignation}
                      onChange={(e) => setSchoolDesignation(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {ART_SCHOOL_DESIGNATIONS.map((desig) => (
                        <option key={desig} value={desig}>
                          {desig}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Contact phone number (Required · 10 digits) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Phone Number <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-xs font-bold text-slate-700">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={schoolContactPhone}
                          onChange={(e) => setSchoolContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9876543210"
                          required
                          className="w-full rounded-r-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Year established (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Year Established <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <select
                      value={schoolYearEstablished}
                      onChange={(e) => setSchoolYearEstablished(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      <option value="">Select Year (Optional)</option>
                      {ESTABLISHED_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Website (Optional) */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Website <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Globe2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="url"
                        value={schoolWebsite}
                        onChange={(e) => setSchoolWebsite(e.target.value)}
                        placeholder="https://yourartschool.edu.in"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* About the institution (Required) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    About the Institution <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={schoolAbout}
                    onChange={(e) => setSchoolAbout(e.target.value)}
                    placeholder="Describe your institution's heritage, teaching philosophy, faculty credentials, facilities, and alumni milestones..."
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
                  />
                </div>
              </div>
            )}

            {/* If Organization Profile Type, show Dedicated Stage 1 Institutional Identity */}
            {profileType === 'Organization' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Section 1 Banner + Preselected Profile Type */}
                <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                      Section 1 · Institutional Identity
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      Establish the organization&apos;s legal structure &amp; authorized representative
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-cyan-300 shadow-2xs shrink-0">
                    <span className="text-sm">🏢</span>
                    <div className="text-left">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 leading-none">
                        Profile Type
                      </div>
                      <div className="text-xs font-extrabold text-cyan-950 leading-tight mt-0.5">
                        Organization · Preselected
                      </div>
                    </div>
                  </div>
                </div>

                {/* Organization Logo (Profile Portrait · Required + 1:1 Crop) */}
                <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Organization Logo / Profile Portrait (1:1 Square Ratio) <span className="text-rose-500">*</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      Required
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                      {isCustomOrgLogo ? (
                        <>
                          <img
                            src={resolveSafeImageUrl(orgLogo)}
                            alt="Organization logo preview"
                            className="h-24 w-24 rounded-2xl object-cover border-2 border-cyan-400 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForOrg}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-xs font-bold px-1.5 py-0.2 rounded-full shadow-xs">
                            1:1
                          </span>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => orgLogoInputRef.current?.click()}
                          className="h-24 w-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                          title="Click to upload organization logo"
                        >
                          <Building2 className="h-7 w-7 opacity-60" />
                          <span className="text-xs font-bold uppercase tracking-wider text-center px-1">
                            Org Logo
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="file"
                          ref={orgLogoInputRef}
                          accept="image/*"
                          onChange={handleOrgLogoUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => orgLogoInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Organization Logo</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForOrg}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomOrgLogo && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            Organization Logo Ready
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Your official organization logo serves as your profile portrait across ArtistOcean.
                      </p>
                    </div>
                  </div>

                  {/* Separate Cover Image for Public Organization Profile (Optional UX Recommendation) */}
                  <div className="pt-4 border-t border-slate-200/80 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                        Public Profile Cover Image{' '}
                        <span className="text-slate-400 font-normal normal-case">(Optional · Wide Banner)</span>
                      </label>
                      {isCustomOrgCover && (
                        <button
                          type="button"
                          onClick={() => {
                            setOrgCoverImage('');
                            setIsCustomOrgCover(false);
                          }}
                          className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          Remove Cover
                        </button>
                      )}
                    </div>

                    <input
                      type="file"
                      ref={orgCoverImageInputRef}
                      accept="image/*"
                      onChange={handleOrgCoverUpload}
                      className="hidden"
                    />

                    {isCustomOrgCover && orgCoverImage ? (
                      <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-32 sm:h-36">
                        <img
                          src={resolveSafeImageUrl(orgCoverImage)}
                          alt="Organization public profile cover preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => orgCoverImageInputRef.current?.click()}
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-xl bg-white/95 hover:bg-white px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Change Cover</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => orgCoverImageInputRef.current?.click()}
                        className="w-full py-4 px-4 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-cyan-500 hover:bg-cyan-50/30 transition-all flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        <Upload className="h-4 w-4 text-cyan-600" />
                        <span>Upload Separate Cover Image for Public Organization Profile (Optional)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Organization Profile Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Organization name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Organization Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder="e.g. India Heritage & Arts Foundation"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Short name / acronym (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Short Name / Acronym <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={orgShortName}
                      onChange={(e) => setOrgShortName(e.target.value)}
                      placeholder="e.g. IHAF, SPICMACAY"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>

                  {/* Organization type Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Organization Type <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={orgType}
                      onChange={(e) => setOrgType(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {ORGANIZATION_TYPES.map((typeOption) => (
                        <option key={typeOption} value={typeOption}>
                          {typeOption}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Official email address (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Official Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={orgOfficialEmail}
                        onChange={(e) => setOrgOfficialEmail(e.target.value)}
                        placeholder="contact@artsfoundation.org"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {orgType === 'Other' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                        Specify Organization Type <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={orgTypeOther}
                        onChange={(e) => setOrgTypeOther(e.target.value)}
                        placeholder="e.g. Section 8 Non-Profit Arts Collective"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  )}

                  {/* Contact person's name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Person&apos;s Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={orgContactPerson}
                        onChange={(e) => setOrgContactPerson(e.target.value)}
                        placeholder="Full name of authorized representative"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Designation Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Designation <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={orgDesignation}
                      onChange={(e) => setOrgDesignation(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {ORGANIZATION_DESIGNATIONS.map((desig) => (
                        <option key={desig} value={desig}>
                          {desig}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Contact phone (Required · 10 digits) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Phone <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-xs font-bold text-slate-700">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={orgContactPhone}
                          onChange={(e) => setOrgContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9876543210"
                          required
                          className="w-full rounded-r-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Year established (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Year Established <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <select
                      value={orgYearEstablished}
                      onChange={(e) => setOrgYearEstablished(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      <option value="">Select Year (Optional)</option>
                      {ESTABLISHED_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Website (Optional) */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Website <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Globe2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="url"
                        value={orgWebsite}
                        onChange={(e) => setOrgWebsite(e.target.value)}
                        placeholder="https://yourorganization.org"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* About the organization (Required) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    About the Organization <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={orgAbout}
                    onChange={(e) => setOrgAbout(e.target.value)}
                    placeholder="Describe your organization's vision, governance, artistic patronage, festivals, grants, and community impact..."
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
                  />
                </div>
              </div>
            )}

            {/* If Public Figure Profile Type, show Dedicated Stage 1 Personal Identity */}
            {profileType === 'Public Figure' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Section 1 Banner + Preselected Profile Type */}
                <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                      Section 1 · Personal Identity
                    </div>
                    <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                      Establish your public-facing professional identity &amp; official representation
                    </h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-cyan-300 shadow-2xs shrink-0">
                    <span className="text-sm">🌟</span>
                    <div className="text-left">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 leading-none">
                        Profile Type
                      </div>
                      <div className="text-xs font-extrabold text-cyan-950 leading-tight mt-0.5">
                        Public Figure · Preselected
                      </div>
                    </div>
                  </div>
                </div>

                {/* Portrait (1:1), Optional Cover/Banner & Optional Press Photograph */}
                <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      Profile Portrait (Professional Individual Photograph · 1:1 Ratio) <span className="text-rose-500">*</span>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                      Required
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                      {isCustomPubFigPortrait ? (
                        <>
                          <img
                            src={resolveSafeImageUrl(pubFigPortrait)}
                            alt="Public figure portrait preview"
                            className="h-24 w-24 rounded-2xl object-cover border-2 border-cyan-400 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForPubFig}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-xs font-bold px-1.5 py-0.2 rounded-full shadow-xs">
                            1:1
                          </span>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => pubFigPortraitInputRef.current?.click()}
                          className="h-24 w-24 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1.5 transition-all hover:border-cyan-500 hover:text-cyan-700 hover:bg-cyan-50/40 text-slate-400 cursor-pointer shadow-xs"
                          title="Click to upload professional portrait"
                        >
                          <Star className="h-7 w-7 opacity-60" />
                          <span className="text-xs font-bold uppercase tracking-wider text-center px-1">
                            Portrait
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex-1 text-center sm:text-left space-y-2">
                      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                        <input
                          type="file"
                          ref={pubFigPortraitInputRef}
                          accept="image/*"
                          onChange={handlePubFigPortraitUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => pubFigPortraitInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Upload Portrait</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForPubFig}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all active:scale-95 cursor-pointer shadow-xs"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-600" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomPubFigPortrait && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            Portrait Ready
                          </span>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-500">
                        Use a clear, high-resolution individual photograph. Your professional/stage name will serve as the primary display name.
                      </p>
                    </div>
                  </div>

                  {/* Optional Cover / Banner Image & Optional Professional Press Photograph */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200/80">
                    {/* Cover / Banner Image (Optional) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                          Cover / Banner Image <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                        </label>
                        {isCustomPubFigCover && (
                          <button
                            type="button"
                            onClick={() => {
                              setPubFigCoverImage('');
                              setIsCustomPubFigCover(false);
                            }}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={pubFigCoverInputRef}
                        accept="image/*"
                        onChange={handlePubFigCoverUpload}
                        className="hidden"
                      />
                      {isCustomPubFigCover && pubFigCoverImage ? (
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-28">
                          <img
                            src={resolveSafeImageUrl(pubFigCoverImage)}
                            alt="Public figure cover preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => pubFigCoverInputRef.current?.click()}
                            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-white px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm cursor-pointer"
                          >
                            <Upload className="h-3 w-3 text-cyan-600" />
                            <span>Change</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => pubFigCoverInputRef.current?.click()}
                          className="w-full h-28 px-3 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-cyan-500 hover:bg-cyan-50/30 transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer text-center"
                        >
                          <Upload className="h-4 w-4 text-cyan-600" />
                          <span>Upload Cover / Banner Image</span>
                          <span className="text-xs font-normal text-slate-400">Wide hero banner for public profile</span>
                        </button>
                      )}
                    </div>

                    {/* Professional Press Photograph (Optional) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                          Professional Press Photo <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                        </label>
                        {isCustomPubFigPressPhoto && (
                          <button
                            type="button"
                            onClick={() => {
                              setPubFigPressPhoto('');
                              setIsCustomPubFigPressPhoto(false);
                            }}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={pubFigPressPhotoInputRef}
                        accept="image/*"
                        onChange={handlePubFigPressPhotoUpload}
                        className="hidden"
                      />
                      {isCustomPubFigPressPhoto && pubFigPressPhoto ? (
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 h-28">
                          <img
                            src={resolveSafeImageUrl(pubFigPressPhoto)}
                            alt="Public figure press photograph preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => pubFigPressPhotoInputRef.current?.click()}
                            className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-white/95 hover:bg-white px-2.5 py-1 text-xs font-bold text-slate-800 shadow-sm cursor-pointer"
                          >
                            <Upload className="h-3 w-3 text-cyan-600" />
                            <span>Change</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => pubFigPressPhotoInputRef.current?.click()}
                          className="w-full h-28 px-3 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:border-cyan-500 hover:bg-cyan-50/30 transition-all flex flex-col items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer text-center"
                        >
                          <Camera className="h-4 w-4 text-cyan-600" />
                          <span>Upload Press Photograph</span>
                          <span className="text-xs font-normal text-slate-400">Editorial / media kit photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Personal & Representation Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full legal name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Full Legal Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={pubFigLegalName}
                        onChange={(e) => setPubFigLegalName(e.target.value)}
                        placeholder="Official legal name for verification"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Professional name / Stage name (Required · Primary Display Name) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Professional Name / Stage Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Star className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={pubFigStageName}
                        onChange={(e) => setPubFigStageName(e.target.value)}
                        placeholder="Public-facing display name"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Displayed as your primary public profile name.
                    </p>
                  </div>

                  {/* Profile headline (Optional + clickable examples) */}
                  <div className="sm:col-span-2 space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                      Profile Headline <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={pubFigHeadline}
                      onChange={(e) => setPubFigHeadline(e.target.value)}
                      placeholder="e.g. Award-winning Indian Classical Dancer"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
                        Examples:
                      </span>
                      {PUBLIC_FIGURE_HEADLINE_EXAMPLES.map((example) => (
                        <button
                          key={example}
                          type="button"
                          onClick={() => setPubFigHeadline(example)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-cyan-50 hover:border-cyan-300 text-xs font-medium text-slate-600 hover:text-cyan-900 transition-colors cursor-pointer"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Professional title (Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Professional Title <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      value={pubFigTitle}
                      onChange={(e) => setPubFigTitle(e.target.value)}
                      placeholder="e.g. Padma Shri Awardee / Principal Choreographer"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>

                  {/* Email address (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="email"
                        value={pubFigEmail}
                        onChange={(e) => setPubFigEmail(e.target.value)}
                        placeholder="office@publicfigure.com"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Contact person's name (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Person&apos;s Name <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="text"
                        value={pubFigContactPerson}
                        onChange={(e) => setPubFigContactPerson(e.target.value)}
                        placeholder="Self or representative's full name"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>

                  {/* Representative's designation Dropdown (Required) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Representative&apos;s Designation <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={pubFigRepDesignation}
                      onChange={(e) => setPubFigRepDesignation(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      {PUBLIC_FIGURE_REP_DESIGNATIONS.map((desig) => (
                        <option key={desig} value={desig}>
                          {desig}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Contact phone (Required · 10 digits) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Contact Phone <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-300 bg-slate-50 text-xs font-bold text-slate-700">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          value={pubFigContactPhone}
                          onChange={(e) => setPubFigContactPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                          placeholder="9876543210"
                          required
                          className="w-full rounded-r-xl border border-slate-300 bg-white pl-9 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Date of birth (Date · Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Date of Birth <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <input
                      type="date"
                      value={pubFigDob}
                      onChange={(e) => setPubFigDob(e.target.value)}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    />
                  </div>

                  {/* Year of professional debut (Year selector · Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Year of Professional Debut <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <select
                      value={pubFigDebutYear}
                      onChange={(e) => setPubFigDebutYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                    >
                      <option value="">Select Debut Year (Optional)</option>
                      {ESTABLISHED_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Official website (URL · Optional) */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Official Website <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Globe2 className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type="url"
                        value={pubFigWebsite}
                        onChange={(e) => setPubFigWebsite(e.target.value)}
                        placeholder="https://officialwebsite.com"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Short biography (Required) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Short Biography <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    value={pubFigBio}
                    onChange={(e) => setPubFigBio(e.target.value)}
                    placeholder="Share your artistic journey, career milestones, iconic performances, cultural impact, and creative vision..."
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
                  />
                </div>
              </div>
            )}

            {/* If Individual/Other non-Band, non-Collective, non-Art-School, non-Organization & non-Public-Figure Profile Type, show Profile Portrait and Name & Email */}
            {profileType !== 'Music Band / Ensemble' &&
              profileType !== 'Collective / Troupe' &&
              profileType !== 'Art School' &&
              profileType !== 'Organization' &&
              profileType !== 'Public Figure' && (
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
                            src={resolveSafeImageUrl(avatar)}
                            alt="Profile preview"
                            className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForCurrent}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
                            title="Crop / Adjust 1:1"
                          >
                            <Crop className="h-4 w-4 text-cyan-400" />
                            <span>Crop 1:1</span>
                          </button>
                          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-neutral-950 text-xs font-bold px-1.5 py-0.2 rounded-full shadow-xs">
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
                          <span className="text-xs font-bold uppercase tracking-wider">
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
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                            <Check className="h-3 w-3 stroke-[3] text-emerald-600" />
                            1:1 Photo Ready
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-slate-500">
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
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={handleExitClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
                title={`Cancel and return to ${getPreviousPageName()}`}
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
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

                  if (profileType === 'Collective / Troupe') {
                    if (!isCustomCollectivePortrait || collectivePortrait === EMPTY_PROFILE_THUMBNAIL) {
                      showToast('Please upload a Group Portrait representing the entire collective');
                      return;
                    }
                    if (!collectiveName.trim()) {
                      showToast('Please enter your Collective Name');
                      return;
                    }
                    if (!collectivePublicEmail.trim() || !collectivePublicEmail.includes('@') || !collectivePublicEmail.includes('.')) {
                      showToast('Please enter a valid Public Email address');
                      return;
                    }
                    if (!collectiveContactPerson.trim()) {
                      showToast('Please enter the Contact Person name');
                      return;
                    }
                    if (!collectiveContactRole.trim()) {
                      showToast("Please select the Contact Person's Role");
                      return;
                    }
                    const cleanCollectiveDigits = collectiveContactPhone.replace(/\D/g, '');
                    if (cleanCollectiveDigits.length !== 10) {
                      showToast('Please enter a valid 10-digit mobile number');
                      return;
                    }
                    if (!collectiveAbout.trim()) {
                      showToast('Please write a brief description About the Collective');
                      return;
                    }

                    setName(collectiveName.trim());
                    setEmail(collectivePublicEmail.trim());
                    setBio(collectiveAbout.trim());
                    setAvatar(collectivePortrait);
                    if (!mobileNumber.trim()) {
                      setMobileNumber(cleanCollectiveDigits);
                    }
                    setStep(2);
                    return;
                  }

                  if (profileType === 'Art School') {
                    if (!isCustomSchoolLogo || schoolLogo === EMPTY_PROFILE_THUMBNAIL) {
                      showToast('Please upload your Institution Logo');
                      return;
                    }
                    if (!schoolName.trim()) {
                      showToast('Please enter the Institution Name');
                      return;
                    }
                    if (!schoolType.trim()) {
                      showToast('Please select the Institution Type');
                      return;
                    }
                    if (schoolType === 'Other' && !schoolTypeOther.trim()) {
                      showToast('Please specify your Institution Type');
                      return;
                    }
                    if (!schoolOfficialEmail.trim() || !schoolOfficialEmail.includes('@') || !schoolOfficialEmail.includes('.')) {
                      showToast('Please enter a valid Official Email Address');
                      return;
                    }
                    if (!schoolContactPerson.trim()) {
                      showToast("Please enter the Contact Person's Name");
                      return;
                    }
                    if (!schoolDesignation.trim()) {
                      showToast('Please select the Designation');
                      return;
                    }
                    const cleanSchoolDigits = schoolContactPhone.replace(/\D/g, '');
                    if (cleanSchoolDigits.length !== 10) {
                      showToast('Please enter a valid 10-digit Contact Phone Number');
                      return;
                    }
                    if (!schoolAbout.trim()) {
                      showToast('Please write a brief description About the Institution');
                      return;
                    }

                    setName(schoolName.trim());
                    setEmail(schoolOfficialEmail.trim());
                    setBio(schoolAbout.trim());
                    setAvatar(schoolLogo);
                    if (!mobileNumber.trim()) {
                      setMobileNumber(cleanSchoolDigits);
                    }
                    setStep(2);
                    return;
                  }

                  if (profileType === 'Organization') {
                    if (!isCustomOrgLogo || orgLogo === EMPTY_PROFILE_THUMBNAIL) {
                      showToast('Please upload your Organization Logo');
                      return;
                    }
                    if (!orgName.trim()) {
                      showToast('Please enter the Organization Name');
                      return;
                    }
                    if (!orgType.trim()) {
                      showToast('Please select the Organization Type');
                      return;
                    }
                    if (orgType === 'Other' && !orgTypeOther.trim()) {
                      showToast('Please specify your Organization Type');
                      return;
                    }
                    if (!orgOfficialEmail.trim() || !orgOfficialEmail.includes('@') || !orgOfficialEmail.includes('.')) {
                      showToast('Please enter a valid Official Email Address');
                      return;
                    }
                    if (!orgContactPerson.trim()) {
                      showToast("Please enter the Contact Person's Name");
                      return;
                    }
                    if (!orgDesignation.trim()) {
                      showToast('Please select the Designation');
                      return;
                    }
                    const cleanOrgDigits = orgContactPhone.replace(/\D/g, '');
                    if (cleanOrgDigits.length !== 10) {
                      showToast('Please enter a valid 10-digit Contact Phone Number');
                      return;
                    }
                    if (!orgAbout.trim()) {
                      showToast('Please write a brief description About the Organization');
                      return;
                    }

                    setName(orgName.trim());
                    setEmail(orgOfficialEmail.trim());
                    setBio(orgAbout.trim());
                    setAvatar(orgLogo);
                    if (!mobileNumber.trim()) {
                      setMobileNumber(cleanOrgDigits);
                    }
                    setStep(2);
                    return;
                  }

                  if (profileType === 'Public Figure') {
                    if (!isCustomPubFigPortrait || pubFigPortrait === EMPTY_PROFILE_THUMBNAIL) {
                      showToast('Please upload your Profile Portrait');
                      return;
                    }
                    if (!pubFigLegalName.trim()) {
                      showToast('Please enter your Full Legal Name');
                      return;
                    }
                    if (!pubFigStageName.trim()) {
                      showToast('Please enter your Professional Name / Stage Name');
                      return;
                    }
                    if (!pubFigEmail.trim() || !pubFigEmail.includes('@') || !pubFigEmail.includes('.')) {
                      showToast('Please enter a valid Email Address');
                      return;
                    }
                    if (!pubFigContactPerson.trim()) {
                      showToast("Please enter the Contact Person's Name");
                      return;
                    }
                    if (!pubFigRepDesignation.trim()) {
                      showToast("Please select the Representative's Designation");
                      return;
                    }
                    const cleanPubFigDigits = pubFigContactPhone.replace(/\D/g, '');
                    if (cleanPubFigDigits.length !== 10) {
                      showToast('Please enter a valid 10-digit Contact Phone Number');
                      return;
                    }
                    if (!pubFigBio.trim()) {
                      showToast('Please write a Short Biography');
                      return;
                    }

                    setName(pubFigStageName.trim());
                    setEmail(pubFigEmail.trim());
                    setBio(pubFigBio.trim());
                    setAvatar(pubFigPortrait);
                    if (!mobileNumber.trim()) {
                      setMobileNumber(cleanPubFigDigits);
                    }
                    setStep(2);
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm shadow-cyan-600/20 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
              >
                <span>
                  {profileType === 'Music Band / Ensemble'
                    ? 'Signup as Professional Artist'
                    : profileType === 'Collective / Troupe'
                    ? 'Next: Artistic Classification'
                    : profileType === 'Art School'
                    ? 'Next: Academic Classification'
                    : profileType === 'Organization'
                    ? 'Next: Mission & Activities'
                    : profileType === 'Public Figure'
                    ? 'Next: Professional Classification'
                    : 'Next: Art Discipline'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" />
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
                        src={resolveSafeImageUrl(avatar)}
                        alt="Profile preview"
                        className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleOpenCropForCurrent}
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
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
                      <span className="text-xs font-bold uppercase tracking-wider">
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
                  <p className="text-xs leading-relaxed text-slate-500">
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
                        <p className="text-xs text-slate-600 font-normal mt-0.5">{d.subtitle}</p>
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
                  <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                    <Check className="h-3 w-3 text-emerald-600 stroke-[3]" />
                    Auto-Enrolled Default
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700 pt-1">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-xs font-bold uppercase text-slate-400">National Level</div>
                    <div className="text-slate-900 font-semibold truncate">India → Music Circle</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-xs font-bold uppercase text-slate-400">State Level</div>
                    <div className="text-slate-900 font-semibold truncate">{state} → Music Circle</div>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                    <div className="text-xs font-bold uppercase text-slate-400">District Level</div>
                    <div className="text-slate-900 font-semibold truncate">{district} → Music Chapter</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setInBandFlow(false);
                  setStep(1);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Music Band Page & Brand</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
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
                        src={resolveSafeImageUrl(bandLogo)}
                        alt="Band logo preview"
                        className="h-20 w-20 rounded-2xl object-cover border-2 border-slate-300 shadow-sm transition-all group-hover:scale-105 aspect-square bg-white"
                      />
                      <button
                        type="button"
                        onClick={handleOpenCropForBand}
                        className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-bold gap-1 cursor-pointer"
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
                      <span className="text-xs font-bold uppercase tracking-wider">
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
                  <p className="text-xs leading-relaxed text-slate-500">
                    Upload your official band emblem, album cover, or ensemble photograph in a 1:1 square ratio.
                  </p>
                </div>
              </div>
            </div>

            {/* Band Name, Classification, Year, Email & Website */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Band / Ensemble Brand Details & Customization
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

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Band Slogan / Tagline (Customization)
                  </label>
                  <input
                    type="text"
                    value={bandTagline}
                    onChange={(e) => setBandTagline(e.target.value)}
                    placeholder="e.g. Blending Ancient Ragas with Ambient Rock Grooves"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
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
                    Band Lineup Size
                  </label>
                  <select
                    value={bandLineupSize}
                    onChange={(e) => setBandLineupSize(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Solo / Duo Act">Solo / Duo Act</option>
                    <option value="3 - 4 Member Trio / Quartet">3 - 4 Member Trio / Quartet</option>
                    <option value="5 - 7 Member Full Band">5 - 7 Member Full Band</option>
                    <option value="8 - 15 Member Ensemble / Troupe">8 - 15 Member Ensemble / Troupe</option>
                    <option value="Large Orchestra / Choir">Large Orchestra / Choir</option>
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

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                    Spotify / Apple Music Link
                  </label>
                  <input
                    type="url"
                    value={bandSpotifyLink}
                    onChange={(e) => setBandSpotifyLink(e.target.value)}
                    placeholder="https://spotify.com/artist/..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* Short Introduction (Max 300 characters) with Auto-draft */}
            <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Short Introduction <span className="text-rose-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoDraftBandBio}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                    <span>Auto-draft Bio</span>
                  </button>
                  <span className="text-xs font-semibold text-slate-500 font-mono">
                    {bandIntro.length}/300 characters
                  </span>
                </div>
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
                <span className="text-xs text-slate-500 font-normal">Select all that apply</span>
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
                  <span className="text-xs font-bold text-slate-500 mr-1">Added Languages:</span>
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
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Mobile Verification</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= COLLECTIVE / TROUPE STAGE 2: Artistic Classification ================= */}
        {step === 2 && !inBandFlow && profileType === 'Collective / Troupe' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Section Header Banner */}
            <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                  Section 1 · Artistic Classification
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  Understand what the collective performs and creates
                </h2>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white border border-cyan-200 shadow-2xs text-right shrink-0">
                <div className="text-xs font-bold uppercase text-slate-400">Primary Focus</div>
                <div className="text-xs font-extrabold text-cyan-900">
                  {collectivePrimaryDiscipline === 'Other' && collectivePrimaryDisciplineOther.trim()
                    ? collectivePrimaryDisciplineOther.trim()
                    : collectivePrimaryDiscipline}
                </div>
              </div>
            </div>

            {/* 1. Primary Discipline (Single select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Discipline <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Single select)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {COLLECTIVE_PRIMARY_DISCIPLINES.map((disc) => {
                  const isSelected = collectivePrimaryDiscipline === disc;
                  return (
                    <button
                      key={disc}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setCollectivePrimaryDiscipline(disc);
                      }}
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{disc}</span>
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {collectivePrimaryDiscipline === 'Other' && (
                <input
                  type="text"
                  value={collectivePrimaryDisciplineOther}
                  onChange={(e) => setCollectivePrimaryDisciplineOther(e.target.value)}
                  placeholder="Specify primary discipline..."
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              )}
            </div>

            {/* 2. Art Forms (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Art Forms <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">
                  {collectiveArtForms.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...COLLECTIVE_ART_FORMS, ...collectiveArtForms])).map((form) => {
                  const active = collectiveArtForms.includes(form);
                  return (
                    <button
                      key={form}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setCollectiveArtForms((prev) =>
                          prev.includes(form) ? prev.filter((item) => item !== form) : [...prev, form]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{form}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customCollectiveArtForm}
                  onChange={(e) => setCustomCollectiveArtForm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customCollectiveArtForm.trim();
                      if (val && !collectiveArtForms.includes(val)) {
                        setCollectiveArtForms((prev) => [...prev, val]);
                      }
                      setCustomCollectiveArtForm('');
                    }
                  }}
                  placeholder="Add custom art form (e.g. Chhau, Dollu Kunitha, Improv Theatre)"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customCollectiveArtForm.trim();
                    if (!val) return;
                    if (!collectiveArtForms.includes(val)) {
                      setCollectiveArtForms((prev) => [...prev, val]);
                    }
                    setCustomCollectiveArtForm('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 4. Performance Categories (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Performance Categories <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">
                  {collectivePerformanceCategories.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...COLLECTIVE_PERFORMANCE_CATEGORIES, ...collectivePerformanceCategories])).map((cat) => {
                  const active = collectivePerformanceCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setCollectivePerformanceCategories((prev) =>
                          prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customCollectiveCategory}
                  onChange={(e) => setCustomCollectiveCategory(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customCollectiveCategory.trim();
                      if (val && !collectivePerformanceCategories.includes(val)) {
                        setCollectivePerformanceCategories((prev) => [...prev, val]);
                      }
                      setCustomCollectiveCategory('');
                    }
                  }}
                  placeholder="Add custom performance category..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customCollectiveCategory.trim();
                    if (!val) return;
                    if (!collectivePerformanceCategories.includes(val)) {
                      setCollectivePerformanceCategories((prev) => [...prev, val]);
                    }
                    setCustomCollectiveCategory('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 5. Languages Performed (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Languages Performed <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">
                  {collectiveLanguages.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...COLLECTIVE_LANGUAGES, ...collectiveLanguages])).map((lang) => {
                  const active = collectiveLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setCollectiveLanguages((prev) =>
                          prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                      <span>{lang}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customCollectiveLanguage}
                  onChange={(e) => setCustomCollectiveLanguage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customCollectiveLanguage.trim();
                      if (val && !collectiveLanguages.includes(val)) {
                        setCollectiveLanguages((prev) => [...prev, val]);
                      }
                      setCustomCollectiveLanguage('');
                    }
                  }}
                  placeholder="Add another language (e.g. Tulu, Konkani, Bhojpuri)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customCollectiveLanguage.trim();
                    if (!val) return;
                    if (!collectiveLanguages.includes(val)) {
                      setCollectiveLanguages((prev) => [...prev, val]);
                    }
                    setCustomCollectiveLanguage('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 6. Performance Format (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Performance Format <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {COLLECTIVE_PERFORMANCE_FORMATS.map((fmt) => {
                  const active = collectivePerformanceFormats.includes(fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setCollectivePerformanceFormats((prev) =>
                          prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
                        )
                      }
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span>{fmt}</span>
                      {active && (
                        <span className="absolute top-3 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7 & 8. Group Size (Required) & Experience (Optional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Group Size (Number / Range · Required) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Group Size <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Number / Range)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {COLLECTIVE_GROUP_SIZE_RANGES.map((range) => {
                    const active = collectiveGroupSize === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setCollectiveGroupSize(range)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={collectiveGroupSize}
                  onChange={(e) => setCollectiveGroupSize(e.target.value)}
                  placeholder="Or enter exact member count (e.g. 14 Members)"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Experience (Range selector · Optional) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Experience{' '}
                  <span className="text-slate-400 font-normal normal-case">(Range selector · Optional)</span>
                </label>
                <select
                  value={collectiveExperience}
                  onChange={(e) => setCollectiveExperience(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
                >
                  <option value="">Prefer not to specify (Optional)</option>
                  {COLLECTIVE_EXPERIENCE_RANGES.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-slate-500">
                  Combined active performing years of the troupe or collective.
                </p>
              </div>
            </div>

            {/* 9. Portfolio (Media upload · Optional) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Portfolio <span className="text-slate-400 font-normal normal-case">(Media upload · Optional)</span>
                </label>
                <span className="text-xs font-medium text-slate-500">
                  Images, videos, or audio clips (up to 6 files)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  ref={collectivePortfolioInputRef}
                  accept="image/*,video/*,audio/*"
                  multiple
                  onChange={handleCollectivePortfolioUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => collectivePortfolioInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-2xs transition-all cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5 text-cyan-600" />
                  <span>Upload Portfolio Media</span>
                </button>
                <input
                  type="url"
                  value={collectivePortfolioUrl}
                  onChange={(e) => setCollectivePortfolioUrl(e.target.value)}
                  placeholder="Optional YouTube / Vimeo / Drive portfolio reel URL"
                  className="flex-1 min-w-[220px] rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {collectivePortfolioMedia.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                  {collectivePortfolioMedia.map((media) => (
                    <div
                      key={media.id}
                      className="relative group rounded-xl border border-slate-200 bg-white p-2 flex items-center gap-2 shadow-2xs"
                    >
                      {media.mediaType === 'image' ? (
                        <img
                          src={resolveSafeImageUrl(media.url)}
                          alt={media.name}
                          className="h-11 w-11 rounded-lg object-cover shrink-0 bg-slate-100"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
                          {media.mediaType === 'video' ? <Video className="h-4 w-4" /> : <Music className="h-4 w-4" />}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-800 truncate">{media.name}</div>
                        <div className="text-xs uppercase text-slate-400 font-semibold">{media.mediaType}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCollectivePortfolioMedia((prev) => prev.filter((item) => item.id !== media.id))
                        }
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove media"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Stage 2 Actions for Collective */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!collectivePrimaryDiscipline) {
                    showToast('Please select a Primary Discipline');
                    return;
                  }
                  if (collectivePrimaryDiscipline === 'Other' && !collectivePrimaryDisciplineOther.trim()) {
                    showToast('Please specify your Primary Discipline');
                    return;
                  }
                  if (collectiveArtForms.length === 0) {
                    showToast('Please select at least one Art Form');
                    return;
                  }
                  if (collectivePerformanceCategories.length === 0) {
                    showToast('Please select at least one Performance Category');
                    return;
                  }
                  if (collectiveLanguages.length === 0) {
                    showToast('Please select at least one Language Performed');
                    return;
                  }
                  if (collectivePerformanceFormats.length === 0) {
                    showToast('Please select at least one Performance Format');
                    return;
                  }
                  if (!collectiveGroupSize.trim()) {
                    showToast('Please select or enter your Group Size');
                    return;
                  }

                  const mappedCat = mapCollectiveDisciplineToCategory(collectivePrimaryDiscipline);
                  setSelectedDiscipline(mappedCat);
                  setSelectedDisciplines([mappedCat]);
                  setStep(3);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= ART SCHOOL STAGE 2: Academic Classification ================= */}
        {step === 2 && !inBandFlow && profileType === 'Art School' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Section Banner */}
            <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                  Stage 2 · Academic Classification
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  Understand what the institution teaches, its programs &amp; capabilities
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Art schools may teach multiple disciplines &amp; courses (e.g. a Bharatanatyam academy may also offer Carnatic music and yoga).
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white border border-cyan-200 shadow-2xs text-right shrink-0">
                <div className="text-xs font-bold uppercase text-slate-400">Disciplines Active</div>
                <div className="text-xs font-extrabold text-cyan-900">
                  {1 + schoolSecondaryDisciplines.length} Selected · {(1 + schoolSecondaryDisciplines.length) * 3} Circles
                </div>
              </div>
            </div>

            {/* 1. Primary Discipline (Single select · Standard Onboarding Disciplines · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Discipline <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Single select)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                {ART_DISCIPLINES.map((d) => {
                  const categoryName = d.name as CreativeCategory;
                  const isSelected = schoolPrimaryDiscipline === categoryName;
                  const Icon = d.icon;
                  return (
                    <button
                      key={d.name}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSchoolPrimaryDiscipline(categoryName);
                        if (schoolSecondaryDisciplines.includes(categoryName)) {
                          setSchoolSecondaryDisciplines((prev) => prev.filter((item) => item !== categoryName));
                        }
                      }}
                      className={`relative p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <div className={`p-1.5 rounded-lg ${d.accentBg}`}>
                          <Icon className={`h-3.5 w-3.5 ${d.accentText}`} />
                        </div>
                        {isSelected && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold leading-tight">{d.name}</div>
                    </button>
                  );
                })}
              </div>

              {schoolPrimaryDiscipline === 'Other' && (
                <input
                  type="text"
                  value={schoolPrimaryDisciplineOther}
                  onChange={(e) => setSchoolPrimaryDisciplineOther(e.target.value)}
                  placeholder="Specify primary discipline taught..."
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              )}
            </div>

            {/* 2. Secondary Disciplines (Multi-select · Optional) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Secondary Disciplines{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select · Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ART_DISCIPLINES.filter((d) => d.name !== schoolPrimaryDiscipline).map((d) => {
                  const categoryName = d.name as CreativeCategory;
                  const active = schoolSecondaryDisciplines.includes(categoryName);
                  return (
                    <button
                      key={d.name}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolSecondaryDisciplines((prev) =>
                          prev.includes(categoryName)
                            ? prev.filter((item) => item !== categoryName)
                            : [...prev, categoryName]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-50 border-cyan-500 text-cyan-950 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-600 stroke-[3]" />}
                      <span>{d.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Art Forms Taught (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Art Forms Taught <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">{schoolArtForms.length} selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...ART_SCHOOL_ART_FORMS, ...schoolArtForms])).map((form) => {
                  const active = schoolArtForms.includes(form);
                  return (
                    <button
                      key={form}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolArtForms((prev) =>
                          prev.includes(form) ? prev.filter((item) => item !== form) : [...prev, form]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{form}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customSchoolArtForm}
                  onChange={(e) => setCustomSchoolArtForm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customSchoolArtForm.trim();
                      if (val && !schoolArtForms.includes(val)) {
                        setSchoolArtForms((prev) => [...prev, val]);
                      }
                      setCustomSchoolArtForm('');
                    }
                  }}
                  placeholder="Add custom art form taught (e.g. Mohiniyattam, Pottery, Veena)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customSchoolArtForm.trim();
                    if (!val) return;
                    if (!schoolArtForms.includes(val)) {
                      setSchoolArtForms((prev) => [...prev, val]);
                    }
                    setCustomSchoolArtForm('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 4. Courses Offered (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Courses Offered <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">{schoolCourses.length} selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...ART_SCHOOL_COURSES, ...schoolCourses])).map((course) => {
                  const active = schoolCourses.includes(course);
                  return (
                    <button
                      key={course}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolCourses((prev) =>
                          prev.includes(course) ? prev.filter((item) => item !== course) : [...prev, course]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                      <span>{course}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customSchoolCourse}
                  onChange={(e) => setCustomSchoolCourse(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customSchoolCourse.trim();
                      if (val && !schoolCourses.includes(val)) {
                        setSchoolCourses((prev) => [...prev, val]);
                      }
                      setCustomSchoolCourse('');
                    }
                  }}
                  placeholder="Add custom course title (e.g. Carnatic Vocal Level 1, Vinyasa Yoga)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customSchoolCourse.trim();
                    if (!val) return;
                    if (!schoolCourses.includes(val)) {
                      setSchoolCourses((prev) => [...prev, val]);
                    }
                    setCustomSchoolCourse('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 5. Education Levels (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Education Levels <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ART_SCHOOL_EDUCATION_LEVELS.map((lvl) => {
                  const active = schoolEducationLevels.includes(lvl);
                  return (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolEducationLevels((prev) =>
                          prev.includes(lvl) ? prev.filter((item) => item !== lvl) : [...prev, lvl]
                        )
                      }
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{lvl}</span>
                      {active && (
                        <span className="absolute top-3 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Course Format / Delivery Formats (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Course Format <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {ART_SCHOOL_COURSE_FORMATS.map((fmt) => {
                  const active = schoolCourseFormats.includes(fmt);
                  return (
                    <button
                      key={fmt}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolCourseFormats((prev) =>
                          prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
                        )
                      }
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{fmt}</span>
                      {active && (
                        <span className="absolute top-3 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Age Groups (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Age Groups <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ART_SCHOOL_AGE_GROUPS.map((age) => {
                  const active = schoolAgeGroups.includes(age);
                  return (
                    <button
                      key={age}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSchoolAgeGroups((prev) =>
                          prev.includes(age) ? prev.filter((item) => item !== age) : [...prev, age]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{age}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 8, 9, 10, 11: Total Instructors, Total Students, Certification Offered, Course Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Total Instructors (Number · Required) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Total Instructors <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={schoolTotalInstructors}
                  onChange={(e) => setSchoolTotalInstructors(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="e.g. 8"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>

              {/* Course Duration Dropdown (Optional) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Course Duration <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                </label>
                <select
                  value={schoolCourseDuration}
                  onChange={(e) => setSchoolCourseDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 font-medium focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 cursor-pointer"
                >
                  <option value="">Select typical duration (Optional)</option>
                  {ART_SCHOOL_DURATIONS.map((dur) => (
                    <option key={dur} value={dur}>
                      {dur}
                    </option>
                  ))}
                </select>
              </div>

              {/* Total Students (Number / Range · Optional) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Total Students{' '}
                  <span className="text-slate-400 font-normal normal-case">(Number / Range · Optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ART_SCHOOL_STUDENT_RANGES.map((range) => {
                    const active = schoolTotalStudents === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setSchoolTotalStudents(active ? '' : range)}
                        className={`px-2.5 py-1 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={schoolTotalStudents}
                  onChange={(e) => setSchoolTotalStudents(e.target.value)}
                  placeholder="Or enter approximate student count (Optional)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Certification Offered (Yes / No · Required) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Certification Offered <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    aria-pressed={schoolCertificationOffered === true}
                    onClick={() => setSchoolCertificationOffered(true)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      schoolCertificationOffered === true
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-xs ring-1 ring-emerald-600/20'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {schoolCertificationOffered === true && <Check className="h-3.5 w-3.5 text-emerald-600 stroke-[3]" />}
                    <span>Yes, Certified</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={schoolCertificationOffered === false}
                    onClick={() => setSchoolCertificationOffered(false)}
                    className={`py-3 px-4 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                      schoolCertificationOffered === false
                        ? 'border-slate-800 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {schoolCertificationOffered === false && <Check className="h-3.5 w-3.5 text-cyan-400 stroke-[3]" />}
                    <span>No Certification</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Indicate if diplomas, grade certificates, or completion credentials are awarded.
                </p>
              </div>
            </div>

            {/* Stage 2 Actions for Art School */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!schoolPrimaryDiscipline) {
                    showToast('Please select a Primary Discipline');
                    return;
                  }
                  if (schoolPrimaryDiscipline === 'Other' && !schoolPrimaryDisciplineOther.trim()) {
                    showToast('Please specify your Primary Discipline');
                    return;
                  }
                  if (schoolArtForms.length === 0) {
                    showToast('Please select at least one Art Form Taught');
                    return;
                  }
                  if (schoolCourses.length === 0) {
                    showToast('Please select at least one Course Offered');
                    return;
                  }
                  if (schoolEducationLevels.length === 0) {
                    showToast('Please select at least one Education Level');
                    return;
                  }
                  if (schoolCourseFormats.length === 0) {
                    showToast('Please select at least one Course Format');
                    return;
                  }
                  if (schoolAgeGroups.length === 0) {
                    showToast('Please select at least one Age Group');
                    return;
                  }
                  if (!schoolTotalInstructors.trim() || parseInt(schoolTotalInstructors, 10) < 1) {
                    showToast('Please enter Total Instructors (at least 1)');
                    return;
                  }
                  if (schoolCertificationOffered === null) {
                    showToast('Please specify if Certification is Offered (Yes / No)');
                    return;
                  }

                  const allSelected = Array.from(
                    new Set<CreativeCategory>([schoolPrimaryDiscipline, ...schoolSecondaryDisciplines])
                  );
                  setSelectedDiscipline(schoolPrimaryDiscipline);
                  setSelectedDisciplines(allSelected);
                  setStep(3);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= ORGANIZATION STAGE 2: Mission & Activities ================= */}
        {step === 2 && !inBandFlow && profileType === 'Organization' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Section Banner */}
            <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                  Stage 2 · Mission &amp; Activities
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  Identify your organization&apos;s mission, artistic focus &amp; cultural contribution
                </h2>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white border border-cyan-200 shadow-2xs text-right shrink-0">
                <div className="text-xs font-bold uppercase text-slate-400">Primary Focus</div>
                <div className="text-xs font-extrabold text-cyan-900">{orgPrimaryFocusArea}</div>
              </div>
            </div>

            {/* 1. Primary Focus Area (Single select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Focus Area <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Single select)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {ORG_FOCUS_AREAS.map((area) => {
                  const isSelected = orgPrimaryFocusArea === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setOrgPrimaryFocusArea(area);
                        if (orgSecondaryFocusAreas.includes(area)) {
                          setOrgSecondaryFocusAreas((prev) => prev.filter((item) => item !== area));
                        }
                      }}
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{area}</span>
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Secondary Focus Areas (Multi-select · Optional) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Secondary Focus Areas{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select · Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ORG_FOCUS_AREAS.filter((area) => area !== orgPrimaryFocusArea).map((area) => {
                  const active = orgSecondaryFocusAreas.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgSecondaryFocusAreas((prev) =>
                          prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-50 border-cyan-500 text-cyan-950 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-600 stroke-[3]" />}
                      <span>{area}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Art Forms Supported (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Art Forms Supported <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">{orgArtForms.length} selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...ORG_ART_FORMS_SUPPORTED, ...orgArtForms])).map((form) => {
                  const active = orgArtForms.includes(form);
                  return (
                    <button
                      key={form}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgArtForms((prev) =>
                          prev.includes(form) ? prev.filter((item) => item !== form) : [...prev, form]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{form}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customOrgArtForm}
                  onChange={(e) => setCustomOrgArtForm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customOrgArtForm.trim();
                      if (val && !orgArtForms.includes(val)) {
                        setOrgArtForms((prev) => [...prev, val]);
                      }
                      setCustomOrgArtForm('');
                    }
                  }}
                  placeholder="Add custom art form supported (e.g. Chhau, Pattachitra, Baul)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customOrgArtForm.trim();
                    if (!val) return;
                    if (!orgArtForms.includes(val)) {
                      setOrgArtForms((prev) => [...prev, val]);
                    }
                    setCustomOrgArtForm('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 4. Organization Activities (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Organization Activities <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">{orgActivities.length} selected</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...ORG_ACTIVITIES, ...orgActivities])).map((activity) => {
                  const active = orgActivities.includes(activity);
                  return (
                    <button
                      key={activity}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgActivities((prev) =>
                          prev.includes(activity) ? prev.filter((item) => item !== activity) : [...prev, activity]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                      <span>{activity}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customOrgActivity}
                  onChange={(e) => setCustomOrgActivity(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customOrgActivity.trim();
                      if (val && !orgActivities.includes(val)) {
                        setOrgActivities((prev) => [...prev, val]);
                      }
                      setCustomOrgActivity('');
                    }
                  }}
                  placeholder="Add custom organization activity..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customOrgActivity.trim();
                    if (!val) return;
                    if (!orgActivities.includes(val)) {
                      setOrgActivities((prev) => [...prev, val]);
                    }
                    setCustomOrgActivity('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 5. Target Beneficiaries (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Target Beneficiaries <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ORG_BENEFICIARIES.map((ben) => {
                  const active = orgBeneficiaries.includes(ben);
                  return (
                    <button
                      key={ben}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgBeneficiaries((prev) =>
                          prev.includes(ben) ? prev.filter((item) => item !== ben) : [...prev, ben]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{ben}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Program Types (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Program Types <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ORG_PROGRAM_TYPES.map((prog) => {
                  const active = orgProgramTypes.includes(prog);
                  return (
                    <button
                      key={prog}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgProgramTypes((prev) =>
                          prev.includes(prog) ? prev.filter((item) => item !== prog) : [...prev, prog]
                        )
                      }
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{prog}</span>
                      {active && (
                        <span className="absolute top-3 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Operating Model (Multi-select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Operating Model <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ORG_OPERATING_MODELS.map((model) => {
                  const active = orgOperatingModels.includes(model);
                  return (
                    <button
                      key={model}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgOperatingModels((prev) =>
                          prev.includes(model) ? prev.filter((item) => item !== model) : [...prev, model]
                        )
                      }
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-bold shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{model}</span>
                      {active && (
                        <span className="absolute top-3 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 8 & 9: Number of Active Programs (Optional) + Number of Beneficiaries (Optional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Number of active programs (Number · Optional) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Number of Active Programs{' '}
                  <span className="text-slate-400 font-normal normal-case">(Optional)</span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  value={orgActiveProgramsCount}
                  onChange={(e) => setOrgActiveProgramsCount(e.target.value.replace(/[^\d]/g, ''))}
                  placeholder="e.g. 12"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
                />
              </div>

              {/* Number of beneficiaries (Number / Range · Optional) */}
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Number of Beneficiaries{' '}
                  <span className="text-slate-400 font-normal normal-case">(Number / Range · Optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ORG_BENEFICIARY_RANGES.map((range) => {
                    const active = orgBeneficiariesCount === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setOrgBeneficiariesCount(active ? '' : range)}
                        className={`px-2.5 py-1 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={orgBeneficiariesCount}
                  onChange={(e) => setOrgBeneficiariesCount(e.target.value)}
                  placeholder="Or enter approximate annual reach (Optional)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* 10. Funding Model (Multi-select · Optional) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Funding Model{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select · Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {ORG_FUNDING_MODELS.map((fund) => {
                  const active = orgFundingModels.includes(fund);
                  return (
                    <button
                      key={fund}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setOrgFundingModels((prev) =>
                          prev.includes(fund) ? prev.filter((item) => item !== fund) : [...prev, fund]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-50 border-cyan-500 text-cyan-950 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-600 stroke-[3]" />}
                      <span>{fund}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage 2 Actions for Organization */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!orgPrimaryFocusArea) {
                    showToast('Please select a Primary Focus Area');
                    return;
                  }
                  if (orgArtForms.length === 0) {
                    showToast('Please select at least one Art Form Supported');
                    return;
                  }
                  if (orgActivities.length === 0) {
                    showToast('Please select at least one Organization Activity');
                    return;
                  }
                  if (orgBeneficiaries.length === 0) {
                    showToast('Please select at least one Target Beneficiary group');
                    return;
                  }
                  if (orgProgramTypes.length === 0) {
                    showToast('Please select at least one Program Type');
                    return;
                  }
                  if (orgOperatingModels.length === 0) {
                    showToast('Please select at least one Operating Model');
                    return;
                  }

                  const mappedCat = mapOrgFocusToCategory(orgPrimaryFocusArea);
                  setSelectedDiscipline(mappedCat);
                  setSelectedDisciplines([mappedCat]);
                  setStep(3);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= PUBLIC FIGURE STAGE 2: Professional Classification ================= */}
        {step === 2 && !inBandFlow && profileType === 'Public Figure' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Section Banner */}
            <div className="p-4 sm:p-5 rounded-2xl border border-cyan-200 bg-cyan-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-800">
                  Stage 2 · Professional Classification
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mt-0.5">
                  Identify your professional domain, artistic disciplines &amp; milestone recognition
                </h2>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-white border border-cyan-200 shadow-2xs text-right shrink-0">
                <div className="text-xs font-bold uppercase text-slate-400">Primary Profession</div>
                <div className="text-xs font-extrabold text-cyan-900">
                  {pubFigPrimaryProfession === 'Other' && pubFigPrimaryProfessionOther.trim()
                    ? pubFigPrimaryProfessionOther.trim()
                    : pubFigPrimaryProfession}
                </div>
              </div>
            </div>

            {/* 1. Primary Profession (Single select · Required) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Primary Profession <span className="text-rose-500">*</span>{' '}
                <span className="text-slate-400 font-normal normal-case">(Single select)</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                {PUBLIC_FIGURE_PROFESSIONS.map((prof) => {
                  const isSelected = pubFigPrimaryProfession === prof;
                  return (
                    <button
                      key={prof}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setPubFigPrimaryProfession(prof);
                        if (pubFigSecondaryProfessions.includes(prof)) {
                          setPubFigSecondaryProfessions((prev) => prev.filter((item) => item !== prof));
                        }
                      }}
                      className={`relative p-3 pr-8 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                        isSelected
                          ? 'border-cyan-600 bg-cyan-50/70 text-cyan-950 font-bold shadow-xs ring-1 ring-cyan-600/25'
                          : 'border-slate-200 bg-white text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="block leading-snug">{prof}</span>
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-600 text-white">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {pubFigPrimaryProfession === 'Other' && (
                <input
                  type="text"
                  value={pubFigPrimaryProfessionOther}
                  onChange={(e) => setPubFigPrimaryProfessionOther(e.target.value)}
                  placeholder="Specify primary profession..."
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              )}
            </div>

            {/* 2. Secondary Professions (Multi-select · Optional) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Secondary Professions{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select · Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {PUBLIC_FIGURE_PROFESSIONS.filter((p) => p !== 'Other' && p !== pubFigPrimaryProfession).map((prof) => {
                  const active = pubFigSecondaryProfessions.includes(prof);
                  return (
                    <button
                      key={prof}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setPubFigSecondaryProfessions((prev) =>
                          prev.includes(prof) ? prev.filter((item) => item !== prof) : [...prev, prof]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-50 border-cyan-500 text-cyan-950 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-600 stroke-[3]" />}
                      <span>{prof}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Artistic Disciplines (Multi-select · Required) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Artistic Disciplines <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">
                  {pubFigArtisticDisciplines.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...PUBLIC_FIGURE_ARTISTIC_DISCIPLINES, ...pubFigArtisticDisciplines])).map(
                  (disc) => {
                    const active = pubFigArtisticDisciplines.includes(disc);
                    return (
                      <button
                        key={disc}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setPubFigArtisticDisciplines((prev) =>
                            prev.includes(disc) ? prev.filter((item) => item !== disc) : [...prev, disc]
                          )
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                        <span>{disc}</span>
                      </button>
                    );
                  }
                )}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={customPubFigDiscipline}
                  onChange={(e) => setCustomPubFigDiscipline(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customPubFigDiscipline.trim();
                      if (val && !pubFigArtisticDisciplines.includes(val)) {
                        setPubFigArtisticDisciplines((prev) => [...prev, val]);
                      }
                      setCustomPubFigDiscipline('');
                    }
                  }}
                  placeholder="Add custom artistic discipline (e.g. Bharatanatyam, Hindustani Vocal)..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customPubFigDiscipline.trim();
                    if (!val) return;
                    if (!pubFigArtisticDisciplines.includes(val)) {
                      setPubFigArtisticDisciplines((prev) => [...prev, val]);
                    }
                    setCustomPubFigDiscipline('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 4. Professional Categories (Multi-select · Required · Performance / Creative & Production / Recognition & Influence) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Professional Categories <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <span className="text-xs font-bold text-cyan-800">{pubFigCategories.length} selected</span>
              </div>

              <div className="space-y-3.5">
                {PUBLIC_FIGURE_CLASSIFICATION_GROUPS.map((grp) => (
                  <div key={grp.group} className="space-y-1.5">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {grp.group}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {grp.items.map((item) => {
                        const active = pubFigCategories.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            aria-pressed={active}
                            onClick={() =>
                              setPubFigCategories((prev) =>
                                prev.includes(item) ? prev.filter((cat) => cat !== item) : [...prev, item]
                              )
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              active
                                ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {active && <Check className="h-3 w-3 text-white stroke-[3]" />}
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. Areas of Expertise (Multi-select · Optional) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                Areas of Expertise{' '}
                <span className="text-slate-400 font-normal normal-case">(Multi-select · Optional)</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...PUBLIC_FIGURE_EXPERTISE_AREAS, ...pubFigAreasOfExpertise])).map((area) => {
                  const active = pubFigAreasOfExpertise.includes(area);
                  return (
                    <button
                      key={area}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setPubFigAreasOfExpertise((prev) =>
                          prev.includes(area) ? prev.filter((item) => item !== area) : [...prev, area]
                        )
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-slate-900 border-slate-900 text-white shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {active && <Check className="h-3 w-3 text-cyan-400 stroke-[3]" />}
                      <span>{area}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customPubFigExpertise}
                  onChange={(e) => setCustomPubFigExpertise(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = customPubFigExpertise.trim();
                      if (val && !pubFigAreasOfExpertise.includes(val)) {
                        setPubFigAreasOfExpertise((prev) => [...prev, val]);
                      }
                      setCustomPubFigExpertise('');
                    }
                  }}
                  placeholder="Add custom area of expertise..."
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = customPubFigExpertise.trim();
                    if (!val) return;
                    if (!pubFigAreasOfExpertise.includes(val)) {
                      setPubFigAreasOfExpertise((prev) => [...prev, val]);
                    }
                    setCustomPubFigExpertise('');
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            {/* 6. Languages (Multi-select · Required) & 7. Years of Experience (Range / Number · Optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Languages */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Languages <span className="text-rose-500">*</span>{' '}
                  <span className="text-slate-400 font-normal normal-case">(Multi-select)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...COLLECTIVE_LANGUAGES, ...pubFigLanguages])).map((lang) => {
                    const active = pubFigLanguages.includes(lang);
                    return (
                      <button
                        key={lang}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setPubFigLanguages((prev) =>
                            prev.includes(lang) ? prev.filter((item) => item !== lang) : [...prev, lang]
                          )
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-50 border-cyan-500 text-cyan-950 shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 text-cyan-600 stroke-[3]" />}
                        <span>{lang}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customPubFigLanguage}
                    onChange={(e) => setCustomPubFigLanguage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = customPubFigLanguage.trim();
                        if (val && !pubFigLanguages.includes(val)) {
                          setPubFigLanguages((prev) => [...prev, val]);
                        }
                        setCustomPubFigLanguage('');
                      }
                    }}
                    placeholder="Add language..."
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = customPubFigLanguage.trim();
                      if (!val) return;
                      if (!pubFigLanguages.includes(val)) {
                        setPubFigLanguages((prev) => [...prev, val]);
                      }
                      setCustomPubFigLanguage('');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-xs font-bold text-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Years of experience (Range / Number · Optional) */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                  Years of Experience{' '}
                  <span className="text-slate-400 font-normal normal-case">(Range / Number · Optional)</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PUBLIC_FIGURE_EXPERIENCE_RANGES.map((range) => {
                    const active = pubFigYearsExperience === range;
                    return (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setPubFigYearsExperience(active ? '' : range)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-600 border-cyan-600 text-white shadow-2xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {range}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={pubFigYearsExperience}
                  onChange={(e) => setPubFigYearsExperience(e.target.value)}
                  placeholder="Or enter exact years (e.g. 18)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* 8. Professional Achievements (Text area · Optional) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                Professional Achievements{' '}
                <span className="text-slate-400 font-normal normal-case">(Optional)</span>
              </label>
              <textarea
                rows={3}
                value={pubFigAchievements}
                onChange={(e) => setPubFigAchievements(e.target.value)}
                placeholder="Highlight keynote appearances, international tours, cultural honors, box-office milestones, or institutional fellowships..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y"
              />
            </div>

            {/* 9. Awards & Recognition (Repeatable Structured Entries · Optional) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-amber-200/80 bg-amber-50/40 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                    Awards &amp; Recognition{' '}
                    <span className="text-slate-400 font-normal normal-case">(Repeatable entries · Optional)</span>
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Add structured honours to render a verified achievements timeline on your public profile.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPubFigAwards((prev) => [
                      ...prev,
                      {
                        id: `pf-award-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        awardName: '',
                        awardingOrganization: '',
                        year: '',
                        category: '',
                        supportingLink: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-xs font-bold text-white shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Award Entry</span>
                </button>
              </div>

              {pubFigAwards.length > 0 ? (
                <div className="space-y-3">
                  {pubFigAwards.map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="p-4 rounded-xl bg-white border border-amber-200/90 shadow-2xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
                          Award #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPubFigAwards((prev) => prev.filter((item) => item.id !== entry.id))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={entry.awardName}
                          onChange={(e) =>
                            setPubFigAwards((prev) =>
                              prev.map((item) =>
                                item.id === entry.id ? { ...item, awardName: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Award Name (e.g. Sangeet Natak Akademi Award)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="text"
                          value={entry.awardingOrganization}
                          onChange={(e) =>
                            setPubFigAwards((prev) =>
                              prev.map((item) =>
                                item.id === entry.id
                                  ? { ...item, awardingOrganization: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Awarding Organization / Institution"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={entry.year}
                          onChange={(e) =>
                            setPubFigAwards((prev) =>
                              prev.map((item) =>
                                item.id === entry.id
                                  ? { ...item, year: e.target.value.replace(/\D/g, '').slice(0, 4) }
                                  : item
                              )
                            )
                          }
                          placeholder="Year (e.g. 2023)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="text"
                          value={entry.category}
                          onChange={(e) =>
                            setPubFigAwards((prev) =>
                              prev.map((item) =>
                                item.id === entry.id ? { ...item, category: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Award Category (e.g. Best Classical Vocalist)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="url"
                          value={entry.supportingLink || ''}
                          onChange={(e) =>
                            setPubFigAwards((prev) =>
                              prev.map((item) =>
                                item.id === entry.id
                                  ? { ...item, supportingLink: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Supporting Link (Optional citation or press URL)"
                          className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  No awards added yet. Click &ldquo;Add Award Entry&rdquo; to include awards, honours, or national citations.
                </p>
              )}
            </div>

            {/* 10. Notable Works (Repeatable Entries · Optional) */}
            <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
                    Notable Works{' '}
                    <span className="text-slate-400 font-normal normal-case">(Repeatable entries · Optional)</span>
                  </label>
                  <p className="text-xs text-slate-500 mt-0.5">
                    List landmark films, albums, books, productions, exhibitions, or major cultural works.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPubFigNotableWorks((prev) => [
                      ...prev,
                      {
                        id: `pf-work-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        title: '',
                        year: '',
                        roleOrMedium: '',
                        link: '',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white shadow-xs transition-all cursor-pointer active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Notable Work</span>
                </button>
              </div>

              {pubFigNotableWorks.length > 0 ? (
                <div className="space-y-3">
                  {pubFigNotableWorks.map((work, idx) => (
                    <div
                      key={work.id}
                      className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                          Work #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPubFigNotableWorks((prev) => prev.filter((item) => item.id !== work.id))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={work.title}
                          onChange={(e) =>
                            setPubFigNotableWorks((prev) =>
                              prev.map((item) =>
                                item.id === work.id ? { ...item, title: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Work Title (e.g. Symphony of Monsoon)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="text"
                          value={work.roleOrMedium}
                          onChange={(e) =>
                            setPubFigNotableWorks((prev) =>
                              prev.map((item) =>
                                item.id === work.id ? { ...item, roleOrMedium: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Role / Medium (e.g. Lead Actor · Feature Film)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={work.year}
                          onChange={(e) =>
                            setPubFigNotableWorks((prev) =>
                              prev.map((item) =>
                                item.id === work.id
                                  ? { ...item, year: e.target.value.replace(/\D/g, '').slice(0, 4) }
                                  : item
                              )
                            )
                          }
                          placeholder="Year (e.g. 2024)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                        <input
                          type="url"
                          value={work.link || ''}
                          onChange={(e) =>
                            setPubFigNotableWorks((prev) =>
                              prev.map((item) =>
                                item.id === work.id ? { ...item, link: e.target.value } : item
                              )
                            )
                          }
                          placeholder="Reference URL (Optional)"
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  No notable works added yet. Click &ldquo;Add Notable Work&rdquo; to showcase signature releases or productions.
                </p>
              )}
            </div>

            {/* Stage 2 Actions for Public Figure */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>Back to Identity</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!pubFigPrimaryProfession) {
                    showToast('Please select your Primary Profession');
                    return;
                  }
                  if (pubFigPrimaryProfession === 'Other' && !pubFigPrimaryProfessionOther.trim()) {
                    showToast('Please specify your Primary Profession');
                    return;
                  }
                  if (pubFigArtisticDisciplines.length === 0) {
                    showToast('Please select at least one Artistic Discipline');
                    return;
                  }
                  if (pubFigCategories.length === 0) {
                    showToast('Please select at least one Professional Category');
                    return;
                  }
                  if (pubFigLanguages.length === 0) {
                    showToast('Please select at least one Language');
                    return;
                  }

                  const mappedCat = mapPublicFigureProfessionToCategory(pubFigPrimaryProfession);
                  setSelectedDiscipline(mappedCat);
                  setSelectedDisciplines([mappedCat]);
                  setStep(3);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl bg-cyan-600 hover:bg-cyan-700 px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= INDIVIDUAL STAGE 2: Art Discipline ================= */}
        {step === 2 && !inBandFlow && profileType !== 'Collective / Troupe' && profileType !== 'Art School' && profileType !== 'Organization' && profileType !== 'Public Figure' && (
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
                  <div className="text-xs uppercase font-bold text-slate-500">Disciplines</div>
                  <div className="text-sm font-black text-slate-900">
                    {userType === 'Art Explorer' ? selectedDisciplines.length : 1}
                  </div>
                </div>
                <div
                  className="px-4 py-2 rounded-xl shadow-xs text-center font-bold min-w-[100px] text-white"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  <div className="text-xs uppercase opacity-90">Default Circles</div>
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
                              className="text-xs font-bold px-1.5 py-0.5 rounded-md border"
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
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{d.subtitle}</p>
                    <div className="mt-2 text-xs font-semibold" style={{ color: persona.mainColor }}>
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
                    <span className="text-xs font-mono uppercase bg-rose-200/70 text-rose-900 px-1.5 py-0.2 rounded font-bold">
                      .jpg · .jpeg · .png
                    </span>
                  </div>
                  <p className="text-xs text-rose-800/90 mt-0.5 leading-relaxed">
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
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 2px 8px ${persona.glow}`,
                  color: '#ffffff',
                }}
              >
                <span>Next: Location Details</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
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
                    {userType === 'Art Explorer' || profileType === 'Art School'
                      ? `${selectedDisciplines.length * 3} Circles Automatically Unlocked (${selectedDisciplines.length} Discipline${selectedDisciplines.length > 1 ? 's' : ''} × 3 Regional Levels)`
                      : `3 Circles Automatically Unlocked for ${selectedDiscipline}`}
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-200 inline-flex items-center gap-1">
                  <Check className="h-3 w-3 text-emerald-600 stroke-[3]" />
                  Auto-Enrolled Default
                </span>
              </div>

              {userType === 'Art Explorer' || profileType === 'Art School' ? (
                <>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    As {profileType === 'Art School' ? 'an' : 'an'} <strong>{profileType === 'Art School' ? 'Art School' : 'Art Explorer'}</strong> with <strong>{selectedDisciplines.length} discipline{selectedDisciplines.length > 1 ? 's' : ''}</strong> selected ({selectedDisciplines.join(', ')}), you will be enrolled into <strong>{selectedDisciplines.length * 3} regional circles</strong> (3 per discipline: National, State, and District):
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
                            <span className="text-xs text-cyan-700 font-semibold font-mono">+3 Circles</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-400">1.</span>
                              <span className="truncate">India → {discName} Circle</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-400">2.</span>
                              <span className="truncate">{state} → {discName} Circle</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 font-medium flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-400">3.</span>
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
                      <div className="text-xs font-bold uppercase text-slate-400">National Level</div>
                      <div className="text-slate-900 font-semibold truncate">India → {selectedDiscipline} Circle</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                      <div className="text-xs font-bold uppercase text-slate-400">State Level</div>
                      <div className="text-slate-900 font-semibold truncate">{state} → {selectedDiscipline} Circle</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs font-medium space-y-0.5">
                      <div className="text-xs font-bold uppercase text-slate-400">District Level</div>
                      <div className="text-slate-900 font-semibold truncate">{district} → {selectedDiscipline} Chapter</div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Stage 3 Actions */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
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
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-white onboarding-white-text text-center transition-all shadow-sm active:scale-95 cursor-pointer hover:opacity-95"
                style={{
                  backgroundColor: persona.mainColor,
                  boxShadow: `0 2px 8px ${persona.glow}`,
                  color: '#ffffff',
                }}
              >
                <span>Next: Mobile Verification</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}

        {/* ================= STAGE 4 (Individual & Band): Twilio SMS OTP Verification & Optional Password ================= */}
        {step === 4 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 text-slate-800 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Mobile SMS OTP Verification</span>
                </div>
                {otpVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    OTP Verified
                  </span>
                )}
              </div>

              {(signupError || otpError) && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {signupError || otpError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="flex gap-2 flex-1">
                    <select
                      aria-label="Country code"
                      value={countryCode}
                      disabled={otpVerified || otpSending}
                      onChange={(e) => {
                        setCountryCode(e.target.value);
                        setExistingRegisteredPhone(null);
                        setOtpSent(false);
                        setOtpCode('');
                        setOtpError('');
                        setSignupError('');
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:text-slate-500"
                    >
                      {OTP_SIGNUP_COUNTRY_CODES.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <input
                      ref={signupMobileInputRef}
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      disabled={otpVerified || otpSending}
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 12));
                        if (existingRegisteredPhone) {
                          setExistingRegisteredPhone(null);
                        }
                        if (otpSent) {
                          setOtpSent(false);
                          setOtpCode('');
                        }
                        setOtpError('');
                        setSignupError('');
                      }}
                      placeholder="Enter mobile number"
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 disabled:bg-slate-100 disabled:text-slate-600"
                    />
                  </div>

                  {!otpVerified ? (
                    <button
                      type="button"
                      onClick={handleSendSignupOtp}
                      disabled={
                        otpSending ||
                        !isSignupPhoneValid ||
                        Boolean(existingRegisteredPhone) ||
                        (otpSent && countdown > 0)
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white bg-[#0B1E38] hover:bg-[#142F54] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      <span>
                        {otpSending
                          ? 'Sending...'
                          : otpSent && countdown > 0
                          ? `Resend (${countdown}s)`
                          : otpSent
                          ? 'Resend OTP'
                          : 'Send SMS OTP'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleResetSignupPhone(false)}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3.5 py-2.5 text-xs font-bold text-slate-700 transition-colors cursor-pointer shrink-0"
                    >
                      Change Number
                    </button>
                  )}
                </div>

                {/* Dedicated invisible reCAPTCHA mount node for Firebase Phone Auth */}
                <div id={SIGNUP_RECAPTCHA_CONTAINER_ID} aria-hidden="true" />

                {!otpVerified && !otpSent && !existingRegisteredPhone && (
                  <p className="text-xs text-slate-500 mt-1.5">
                    We&apos;ll send a real 6-digit verification code via SMS to confirm your mobile number.
                  </p>
                )}
              </div>

              {/* Existing ArtistOcean Mobile Account Detected (Strictly Post-OTP) */}
              {existingRegisteredPhone && !otpVerified && (
                <div
                  role="alert"
                  className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-amber-950 leading-relaxed">
                        This mobile number is already registered with ArtistOcean. Please log in to your existing account.
                      </p>
                      <p className="text-[11px] font-mono text-amber-800">
                        {existingRegisteredPhone.phoneE164}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={handleRedirectExistingPhoneToLogin}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1E38] hover:bg-[#142F54] px-4 py-3 text-xs font-bold text-white transition-colors cursor-pointer"
                    >
                      <span>Log in to ArtistOcean</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResetSignupPhone(true)}
                      className="text-xs font-semibold text-[#0B556A] hover:text-[#0B1E38] underline underline-offset-2 py-1 transition-colors cursor-pointer"
                    >
                      Try a different mobile number
                    </button>
                  </div>
                </div>
              )}

              {/* 6-Digit SMS OTP Entry Box */}
              {otpSent && !otpVerified && (
                <div className="rounded-xl border border-cyan-200 bg-cyan-50/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-cyan-950">
                      Enter the 6-digit SMS code sent to{' '}
                      <span className="font-bold">{otpMaskedPhone || `${countryCode} ${cleanMobileForSignup}`}</span>
                    </p>
                    <span className="text-[11px] font-medium text-cyan-800 shrink-0">
                      Expires in 5 min
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => {
                        setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                        setOtpError('');
                      }}
                      placeholder="Enter 6-digit code"
                      className="flex-1 rounded-xl border border-cyan-300 bg-white px-4 py-2.5 text-center text-base font-mono font-bold tracking-[0.35em] text-slate-900 placeholder:text-slate-400 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-cyan-600"
                    />
                    <button
                      type="button"
                      onClick={handleVerifySignupOtp}
                      disabled={otpVerifying || otpCode.replace(/\D/g, '').length !== 6}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{otpVerifying ? 'Verifying...' : 'Verify OTP'}</span>
                    </button>
                  </div>
                </div>
              )}

              {otpVerified && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-2.5 text-xs text-emerald-900 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>
                    Mobile number <strong className="font-bold">{otpVerifiedPhoneE164 || `${countryCode} ${cleanMobileForSignup}`}</strong> is verified. You can sign in anytime using SMS OTP.
                  </span>
                </div>
              )}

              {/* Optional Backup Password */}
              <div className="pt-2 border-t border-slate-200/80 space-y-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Optional Password{' '}
                    <span className="font-normal normal-case text-slate-500">
                      (Leave blank to sign in exclusively with SMS OTP)
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Create Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type={showAccountPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={accountPassword}
                        onChange={(e) => {
                          setAccountPassword(e.target.value);
                          setSignupError('');
                        }}
                        placeholder="Optional (min 8 chars)"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAccountPassword((prev) => !prev)}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showAccountPassword ? 'Hide password' : 'Show password'}
                      >
                        {showAccountPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                      <input
                        type={showAccountPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={accountConfirmPassword}
                        onChange={(e) => {
                          setAccountConfirmPassword(e.target.value);
                          setSignupError('');
                        }}
                        placeholder="Re-enter if set"
                        className="w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
                      />
                    </div>
                  </div>
                </div>

                {accountConfirmPassword.length > 0 && accountPassword !== accountConfirmPassword && (
                  <p className="text-xs text-rose-600 font-medium">Passwords do not match.</p>
                )}
              </div>
            </div>

            {/* Stage Verification Actions */}
            <div className="pt-6 pb-2 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer py-2.5 px-4 sm:py-1.5 sm:px-3 rounded-xl border border-slate-200 bg-white sm:border-transparent sm:bg-transparent hover:bg-slate-100"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" />
                <span>{inBandFlow ? 'Back to Music Band Page & Brand' : 'Back to Location'}</span>
              </button>

              <button
                type="button"
                onClick={handleFinishSignup}
                disabled={!isAccountSecurityReady || isRegisteringAccount}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-xl px-6 sm:px-7 py-3 sm:py-2.5 text-xs font-bold text-center transition-all shadow-sm active:scale-95 cursor-pointer ${
                  isAccountSecurityReady && !isRegisteringAccount
                    ? 'text-white onboarding-white-text hover:opacity-95'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed border border-slate-300'
                }`}
                style={
                  isAccountSecurityReady && !isRegisteringAccount
                    ? {
                        backgroundColor: persona.mainColor,
                        boxShadow: `0 2px 8px ${persona.glow}`,
                        color: '#ffffff',
                      }
                    : undefined
                }
              >
                <span>
                  {isRegisteringAccount
                    ? 'Creating Secure Account...'
                    : isAccountSecurityReady
                    ? inBandFlow
                      ? 'Complete Band Registration & Issue Pass'
                      : 'Complete Registration & Issue Pass'
                    : 'Verify Mobile OTP to Complete'}
                </span>
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        )}
      </main>
      )}

      {/* ================= FINAL STAGE: CONFIRMATION & STUDIO LAUNCH PAGE ================= */}
      {isConfirmationStep && (
        <main className="flex-1 w-full max-w-2xl mx-auto px-4 sm:px-6 pt-10 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:py-16 space-y-8 relative z-10 animate-in fade-in duration-300">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs border border-emerald-300/85 bg-emerald-50 text-emerald-900 shadow-sm">
              <span className="h-2 w-2 rounded-full animate-pulse bg-emerald-600" />
              <span className="font-bold uppercase tracking-wider text-xs">
                {profileType === 'Music Band / Ensemble'
                  ? 'Band Registration Confirmed'
                  : profileType === 'Collective / Troupe'
                  ? 'Collective Registration Confirmed'
                  : profileType === 'Art School'
                  ? 'Art School Registration Confirmed'
                  : profileType === 'Organization'
                  ? 'Organization Registration Confirmed'
                  : profileType === 'Public Figure'
                  ? 'Public Figure Registration Confirmed'
                  : 'Registration Confirmed'}
              </span>
            </div>

            <h1 className="font-display font-black text-3xl sm:text-4xl text-slate-900 tracking-tight">
              Welcome to Artistocean,{' '}
              {profileType === 'Music Band / Ensemble' && bandName
                ? bandName
                : profileType === 'Collective / Troupe' && collectiveName
                ? collectiveName
                : profileType === 'Art School' && schoolName
                ? schoolName
                : profileType === 'Organization' && orgName
                ? orgName
                : profileType === 'Public Figure' && pubFigStageName
                ? pubFigStageName
                : (name || 'Creator')}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
              Your credentials are authenticated. Here is your official Studio Pass summary.
            </p>
          </div>

          {/* Simple Confirmation Card of Filled Fields */}
          <div className="rounded-3xl border-2 border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-6 text-slate-900">
            <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
              <img
                src={
                  profileType === 'Music Band / Ensemble' && isCustomBandLogo && bandLogo !== EMPTY_PROFILE_THUMBNAIL
                    ? bandLogo
                    : profileType === 'Collective / Troupe' && isCustomCollectivePortrait && collectivePortrait !== EMPTY_PROFILE_THUMBNAIL
                    ? collectivePortrait
                    : profileType === 'Art School' && isCustomSchoolLogo && schoolLogo !== EMPTY_PROFILE_THUMBNAIL
                    ? schoolLogo
                    : profileType === 'Organization' && isCustomOrgLogo && orgLogo !== EMPTY_PROFILE_THUMBNAIL
                    ? orgLogo
                    : profileType === 'Public Figure' && isCustomPubFigPortrait && pubFigPortrait !== EMPTY_PROFILE_THUMBNAIL
                    ? pubFigPortrait
                    : avatar
                }
                alt={
                  profileType === 'Music Band / Ensemble' && bandName
                    ? bandName
                    : profileType === 'Collective / Troupe' && collectiveName
                    ? collectiveName
                    : profileType === 'Art School' && schoolName
                    ? schoolName
                    : profileType === 'Organization' && orgName
                    ? orgName
                    : profileType === 'Public Figure' && pubFigStageName
                    ? pubFigStageName
                    : (name || 'Artist')
                }
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border-2 border-slate-200 shadow-sm bg-slate-100 shrink-0"
              />
              <div className="space-y-1 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="h-3 w-3 text-emerald-600" />
                  <span>OTP Verified Pass</span>
                </div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 truncate">
                  {profileType === 'Music Band / Ensemble' && bandName
                    ? bandName
                    : profileType === 'Collective / Troupe' && collectiveName
                    ? collectiveName
                    : profileType === 'Art School' && schoolName
                    ? schoolName
                    : profileType === 'Organization' && orgName
                    ? orgName
                    : profileType === 'Public Figure' && pubFigStageName
                    ? pubFigStageName
                    : (name || 'Independent Artist')}
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  {profileType === 'Music Band / Ensemble'
                    ? `${bandType} · Music Band / Ensemble`
                    : profileType === 'Collective / Troupe'
                    ? `Collective / Troupe · ${displayDiscipline}`
                    : profileType === 'Art School'
                    ? `${schoolType === 'Other' && schoolTypeOther.trim() ? schoolTypeOther.trim() : schoolType} · ${displayDiscipline}`
                    : profileType === 'Organization'
                    ? `${orgType === 'Other' && orgTypeOther.trim() ? orgTypeOther.trim() : orgType} · ${displayDiscipline}`
                    : profileType === 'Public Figure'
                    ? `Public Figure · ${displayDiscipline}`
                    : `${userType} · ${displayDiscipline}`}
                </p>
              </div>
            </div>

            {/* Filled Fields Summary List */}
            <div className="space-y-3 text-xs sm:text-sm text-slate-700">
              {profileType === 'Collective / Troupe' ? (
                <>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Collective Name</span>
                    <span className="font-bold text-slate-900 text-right">
                      {collectiveName || 'N/A'}
                      {collectiveAltName.trim() ? ` (${collectiveAltName.trim()})` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Contact Person & Role</span>
                    <span className="font-bold text-slate-900 text-right">
                      {collectiveContactPerson || 'N/A'} ({collectiveContactRole})
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Primary Discipline</span>
                    <span className="font-bold text-slate-900 text-right">
                      {collectivePrimaryDiscipline === 'Other' && collectivePrimaryDisciplineOther.trim()
                        ? collectivePrimaryDisciplineOther.trim()
                        : collectivePrimaryDiscipline}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Group Size</span>
                    <span className="font-bold text-slate-900 text-right">{collectiveGroupSize || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Territory Jurisdiction</span>
                    <span className="font-bold text-slate-900 text-right">
                      {cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Mobile (OTP Verified)</span>
                    <span className="font-bold text-slate-900 text-right">{otpVerifiedPhoneE164 || `${countryCode} ${mobileNumber}`}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-slate-500 font-medium shrink-0">Public Email</span>
                    <span className="font-bold text-slate-900 text-right">{collectivePublicEmail || email || 'N/A'}</span>
                  </div>
                </>
              ) : profileType === 'Art School' ? (
                <>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Institution Name</span>
                    <span className="font-bold text-slate-900 text-right">
                      {schoolName || 'N/A'}
                      {schoolShortName.trim() ? ` (${schoolShortName.trim()})` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Institution Type</span>
                    <span className="font-bold text-slate-900 text-right">
                      {schoolType === 'Other' && schoolTypeOther.trim() ? schoolTypeOther.trim() : schoolType}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Contact &amp; Designation</span>
                    <span className="font-bold text-slate-900 text-right">
                      {schoolContactPerson || 'N/A'} ({schoolDesignation})
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Disciplines &amp; Faculty</span>
                    <span className="font-bold text-slate-900 text-right">
                      {displayDiscipline} · {schoolTotalInstructors || 1} Instructor(s)
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Certification Offered</span>
                    <span className="font-bold text-slate-900 text-right">
                      {schoolCertificationOffered ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Territory Jurisdiction</span>
                    <span className="font-bold text-slate-900 text-right">
                      {cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Mobile (OTP Verified)</span>
                    <span className="font-bold text-slate-900 text-right">{otpVerifiedPhoneE164 || `${countryCode} ${mobileNumber}`}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-slate-500 font-medium shrink-0">Official Email</span>
                    <span className="font-bold text-slate-900 text-right">{schoolOfficialEmail || email || 'N/A'}</span>
                  </div>
                </>
              ) : profileType === 'Organization' ? (
                <>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Organization Name</span>
                    <span className="font-bold text-slate-900 text-right">
                      {orgName || 'N/A'}
                      {orgShortName.trim() ? ` (${orgShortName.trim()})` : ''}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Organization Type</span>
                    <span className="font-bold text-slate-900 text-right">
                      {orgType === 'Other' && orgTypeOther.trim() ? orgTypeOther.trim() : orgType}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Authorized Contact</span>
                    <span className="font-bold text-slate-900 text-right">
                      {orgContactPerson || 'N/A'} ({orgDesignation})
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Primary Focus Area</span>
                    <span className="font-bold text-slate-900 text-right">{orgPrimaryFocusArea}</span>
                  </div>
                  {orgActiveProgramsCount.trim() && (
                    <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium shrink-0">Active Programs</span>
                      <span className="font-bold text-slate-900 text-right">{orgActiveProgramsCount} Program(s)</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Territory Jurisdiction</span>
                    <span className="font-bold text-slate-900 text-right">
                      {cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Mobile (OTP Verified)</span>
                    <span className="font-bold text-slate-900 text-right">{otpVerifiedPhoneE164 || `${countryCode} ${mobileNumber}`}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-slate-500 font-medium shrink-0">Official Email</span>
                    <span className="font-bold text-slate-900 text-right">{orgOfficialEmail || email || 'N/A'}</span>
                  </div>
                </>
              ) : profileType === 'Public Figure' ? (
                <>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Professional / Stage Name</span>
                    <span className="font-bold text-slate-900 text-right">{pubFigStageName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Full Legal Name</span>
                    <span className="font-bold text-slate-900 text-right">{pubFigLegalName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Official Representative</span>
                    <span className="font-bold text-slate-900 text-right">
                      {pubFigContactPerson || 'N/A'} ({pubFigRepDesignation})
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Primary Profession</span>
                    <span className="font-bold text-slate-900 text-right">
                      {pubFigPrimaryProfession === 'Other' && pubFigPrimaryProfessionOther.trim()
                        ? pubFigPrimaryProfessionOther.trim()
                        : pubFigPrimaryProfession}
                    </span>
                  </div>
                  {pubFigAwards.filter((a) => a.awardName.trim()).length > 0 && (
                    <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium shrink-0">Awards Listed</span>
                      <span className="font-bold text-slate-900 text-right">
                        {pubFigAwards.filter((a) => a.awardName.trim()).length} Structured Entry(s)
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Base Territory</span>
                    <span className="font-bold text-slate-900 text-right">
                      {cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India
                    </span>
                  </div>
                  <div className="flex justify-between gap-4 py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium shrink-0">Mobile (OTP Verified)</span>
                    <span className="font-bold text-slate-900 text-right">{otpVerifiedPhoneE164 || `${countryCode} ${mobileNumber}`}</span>
                  </div>
                  <div className="flex justify-between gap-4 py-2">
                    <span className="text-slate-500 font-medium shrink-0">Official Email</span>
                    <span className="font-bold text-slate-900 text-right">{pubFigEmail || email || 'N/A'}</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Registered Name / Moniker</span>
                    <span className="font-bold text-slate-900">{name || 'N/A'}</span>
                  </div>
                  {profileType === 'Music Band / Ensemble' && (
                    <div className="flex justify-between py-2 border-b border-slate-100">
                      <span className="text-slate-500 font-medium">Band / Ensemble Name</span>
                      <span className="font-bold text-slate-900">{bandName || 'N/A'}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Classification / Discipline</span>
                    <span className="font-bold text-slate-900">
                      {profileType === 'Music Band / Ensemble' ? `${bandType} (${bandPrimaryGenre})` : `${userType} · ${displayDiscipline}`}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Territory Jurisdiction</span>
                    <span className="font-bold text-slate-900">{cityVillage ? `${cityVillage}, ` : ''}{district}, {state}, India</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Mobile (OTP Verified)</span>
                    <span className="font-bold text-slate-900">{otpVerifiedPhoneE164 || `${countryCode} ${mobileNumber}`}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500 font-medium">Contact Email</span>
                    <span className="font-bold text-slate-900">{email || 'N/A'}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Single Action Button to Land on Profile Page */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleLaunchProfile}
              className="w-full flex items-center justify-center gap-3 py-4 px-6 sm:px-8 rounded-2xl text-white onboarding-white-text font-extrabold text-sm sm:text-base transition-all shadow-lg active:scale-95 cursor-pointer"
              style={{
                backgroundColor: persona.mainColor,
                boxShadow: `0 8px 24px ${persona.glow}`,
                color: '#ffffff',
              }}
            >
              <span>
                {profileType === 'Music Band / Ensemble'
                  ? 'Open Music Band Page'
                  : profileType === 'Collective / Troupe'
                  ? 'Open Collective Profile'
                  : profileType === 'Art School'
                  ? 'Open Art School Profile'
                  : profileType === 'Organization'
                  ? 'Open Organization Profile'
                  : profileType === 'Public Figure'
                  ? 'Open Public Figure Profile'
                  : 'Enter My Profile Page'}
              </span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </button>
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
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold text-white onboarding-white-text shadow-xs active:scale-95 transition-all cursor-pointer"
                style={{ backgroundColor: persona.mainColor, color: '#ffffff' }}
              >
                Continue Onboarding
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Artist Prerequisite Modal Popup */}
      {showArtistPrerequisitePopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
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
                className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white onboarding-white-text text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Proceed to Sign up
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discipline Change Warning Modal during Band Onboarding */}
      {showDisciplineChangeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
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
