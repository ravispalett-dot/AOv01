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
} from 'lucide-react';
import { ArtistOceanLogo } from './ArtistOceanLogo';

// User Type Options
const USER_TYPES: { type: UserType; title: string; desc: string; icon: any }[] = [
  {
    type: 'Art Explorer',
    title: 'Art Explorer',
    desc: 'Collector, patron or curator exploring works',
    icon: Compass,
  },
  {
    type: 'Art Student',
    title: 'Art Student',
    desc: 'Student or apprentice developing skills',
    icon: GraduationCap,
  },
  {
    type: 'Professional Artist',
    title: 'Professional Artist',
    desc: 'Active creator, performer, educator, or industry professional',
    icon: Award,
  },
];

// Profile Type Options
const PROFILE_TYPES: { type: ProfileType; title: string; desc: string; emoji: string; icon: any }[] = [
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
  { category: 'Music', name: 'Music', subtitle: 'Vocals, instruments, scoring', icon: Music, accentBg: 'bg-violet-500/10 dark:bg-violet-500/15', accentText: 'text-violet-500 dark:text-violet-400' },
  { category: 'Visual Art', name: 'Visual Art', subtitle: 'Painting, sculpture, sketching', icon: Palette, accentBg: 'bg-rose-500/10 dark:bg-rose-500/15', accentText: 'text-rose-500 dark:text-rose-400' },
  { category: 'Photography', name: 'Photography', subtitle: 'Portraits, documentary, aerial', icon: Camera, accentBg: 'bg-cyan-500/10 dark:bg-cyan-500/15', accentText: 'text-cyan-500 dark:text-cyan-400' },
  { category: 'Writing', name: 'Writing', subtitle: 'Poetry, fiction, literature', icon: PenTool, accentBg: 'bg-amber-500/10 dark:bg-amber-500/15', accentText: 'text-amber-500 dark:text-amber-400' },
  { category: 'Dance', name: 'Dance', subtitle: 'Classical, contemporary, street', icon: Activity, accentBg: 'bg-fuchsia-500/10 dark:bg-fuchsia-500/15', accentText: 'text-fuchsia-500 dark:text-fuchsia-400' },
  { category: 'Film', name: 'Film', subtitle: 'Cinema, directing, cinematography', icon: Film, accentBg: 'bg-orange-500/10 dark:bg-orange-500/15', accentText: 'text-orange-500 dark:text-orange-400' },
  { category: 'Makup Artist', name: 'Makup Artist', subtitle: 'Bridal, editorial, SFX & stage', icon: Sparkles, accentBg: 'bg-pink-500/10 dark:bg-pink-500/15', accentText: 'text-pink-500 dark:text-pink-400' },
  { category: 'Cheff', name: 'Cheff', subtitle: 'Culinary arts, gastronomy, pastry', icon: Utensils, accentBg: 'bg-emerald-500/10 dark:bg-emerald-500/15', accentText: 'text-emerald-500 dark:text-emerald-400' },
  { category: 'Digital/IT', name: 'Digital/IT', subtitle: 'Creative tech, GenAI, Web3, code', icon: Laptop, accentBg: 'bg-sky-500/10 dark:bg-sky-500/15', accentText: 'text-sky-500 dark:text-sky-400' },
  { category: 'Content Creator', name: 'Content Creator', subtitle: 'Vlogs, podcasts, live streams', icon: Video, accentBg: 'bg-red-500/10 dark:bg-red-500/15', accentText: 'text-red-500 dark:text-red-400' },
  { category: 'Theatre', name: 'Theatre', subtitle: 'Acting, stagecraft, dramatics', icon: Users, accentBg: 'bg-indigo-500/10 dark:bg-indigo-500/15', accentText: 'text-indigo-500 dark:text-indigo-400' },
  { category: 'Craft', name: 'Craft', subtitle: 'Handicraft, pottery, weaving', icon: Scissors, accentBg: 'bg-yellow-500/10 dark:bg-yellow-500/15', accentText: 'text-yellow-600 dark:text-yellow-400' },
  { category: 'Design', name: 'Design', subtitle: 'Fashion, graphic, industrial', icon: Layers, accentBg: 'bg-teal-500/10 dark:bg-teal-500/15', accentText: 'text-teal-500 dark:text-teal-400' },
  { category: 'Other', name: 'Other', subtitle: 'Custom or multidisciplinary art', icon: HelpCircle, accentBg: 'bg-neutral-500/10 dark:bg-neutral-500/15', accentText: 'text-neutral-500 dark:text-neutral-400' },
];

// Clean empty profile avatar placeholder (neutral SVG silhouette thumbnail)
const EMPTY_PROFILE_THUMBNAIL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160' width='160' height='160'%3E%3Crect width='160' height='160' fill='%23181d28' rx='32'/%3E%3Ccircle cx='80' cy='62' r='28' fill='%23475569'/%3E%3Cpath d='M36 136c0-24.3 19.7-44 44-44s44 19.7 44 44' fill='%23475569'/%3E%3C/svg%3E";

const STAGES = [
  { number: 1, label: 'Identity', title: 'Creative Identity' },
  { number: 2, label: 'Discipline', title: 'Art Discipline' },
  { number: 3, label: 'Location', title: 'Location (India)' },
  { number: 4, label: 'Verification', title: 'Mobile Verification' },
];

export const OnboardingModal: React.FC = () => {
  const { setActiveModal, completeOnboarding, activeModal, currentUser, showToast, setCurrentView } = useApp();

  // Steps:
  // 1: Name, Gender, Profile Photo (Empty thumbnail / Upload with 1:1 Crop), User Type, Profile Type & Email ID
  // 2: Art Discipline (1 selection only; if "Other", mandatory input asking for the discipline)
  // 3: Location Details (Country fixed to India, State dropdown, District dropdown, City/Village text)
  // 4: Mobile & OTP Verification (Mandatory mobile OTP verification - Avatar option removed)
  // 5: Confirmation & Launch
  const [step, setStep] = useState<number>(1);

  // Field: Name, Gender & Email ID
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'Female' | 'Male' | 'Non-Binary' | 'Prefer not to say' | ''>('');
  const [email, setEmail] = useState('');

  // Field: Profile Photo Upload & 1:1 Cropping (Stage 1) - starts with empty profile thumbnail
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = useState(EMPTY_PROFILE_THUMBNAIL);
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [imageToCrop, setImageToCrop] = useState('');

  // Field: User Type (Art Explorer, Art Student, Professional Artist)
  const [userType, setUserType] = useState<UserType>('Professional Artist');

  // Field: Profile Type (Individual, Music Band / Ensemble, Art School, Organization, Public Figure, Art Group)
  const [profileType, setProfileType] = useState<ProfileType>('Individual');

  // Field: Art Discipline - RESTRICTED TO EXACTLY ONE SELECTION ONLY
  const [selectedDiscipline, setSelectedDiscipline] = useState<CreativeCategory>('Music');
  const [otherDiscipline, setOtherDiscipline] = useState('');

  // Field: Location Details - Stage 3
  const country = 'India'; // Country is always selected to India
  const [state, setState] = useState('Karnataka');
  const [district, setDistrict] = useState('Bengaluru Urban');
  const [cityVillage, setCityVillage] = useState('');

  // Field: Mobile & OTP Verification - Stage 4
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

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        setImageToCrop(result);
        setCropModalOpen(true);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleOpenCropForCurrent = () => {
    if (!isCustomPhoto) {
      showToast('Please browse and upload a photo first');
      fileInputRef.current?.click();
      return;
    }
    setImageToCrop(avatar);
    setCropModalOpen(true);
  };

  const handleCropComplete = (croppedDataUrl: string) => {
    setAvatar(croppedDataUrl);
    setIsCustomPhoto(true);
    showToast('Profile photo cropped to 1:1 square ratio!');
  };

  // Timer countdown for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Whenever the onboarding modal is opened (e.g. user clicks Signup after logout), ALWAYS reset to Stage 1
  useEffect(() => {
    if (activeModal === 'onboarding') {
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
    }
  }, [activeModal]);

  const handleCloseModal = () => {
    setActiveModal(null);
    setStep(1);
    setCurrentView('profile');
  };

  if (activeModal !== 'onboarding') return null;

  const isLoggedOut = !currentUser;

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

    // Accepts matching generated OTP or universal testing code 1234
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

    const effectiveDisciplineName =
      selectedDiscipline === 'Other' && otherDiscipline.trim()
        ? otherDiscipline.trim()
        : selectedDiscipline;

    const finalBio =
      bio.trim() ||
      `${userType} in ${effectiveDisciplineName} · Based in ${cityVillage}, ${district}, ${state}, India`;

    completeOnboarding({
      name: name.trim() || 'Independent Artist',
      artistName: name.trim() || 'Independent Artist',
      email: email.trim() || `artist-${Date.now()}@artistocean.com`,
      userType,
      profileType,
      gender: gender || 'Prefer not to say',
      categories: [selectedDiscipline],
      primaryCategory: selectedDiscipline,
      mobileNumber: `${countryCode} ${mobileNumber.trim()}`,
      country: 'India',
      state: state.trim() || 'Karnataka',
      district: district.trim() || 'Bengaluru Urban',
      cityVillage: cityVillage.trim() || 'Bengaluru',
      avatar, // Uploaded & 1:1 cropped photo used across application
      bio: finalBio,
      artStyle: effectiveDisciplineName,
    });

    setStep(5);
    showToast(`Welcome to Artistocean, ${name}! Your artist profile is ready.`);
  };

  const currentStageTitle =
    step === 1
      ? 'Stage 01 · Creative Identity'
      : step === 2
      ? 'Stage 02 · Art Discipline'
      : step === 3
      ? 'Stage 03 · Regional Location'
      : step === 4
      ? 'Stage 04 · Mobile Verification'
      : 'Profile Launch';

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
        <div
          className={`relative w-full max-w-2xl rounded-3xl border shadow-2xl my-6 overflow-hidden transition-all ${
            isLoggedOut
              ? 'bg-white border-slate-200 text-slate-900 shadow-slate-300/60'
              : 'bg-[#111520] border-[#222838] text-neutral-100 shadow-black/90 ring-1 ring-white/[0.06]'
          }`}
        >
          {/* Top Stage Progress Bar (Percentage indicator) */}
          {step <= 4 && (
            <div className="w-full h-1 bg-neutral-800/40 relative overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-cyan-400 transition-all duration-300 ease-out"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          )}

          {/* Modal Header */}
          <div className="px-6 sm:px-8 pt-5 pb-4 border-b border-inherit flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ArtistOceanLogo isDark={!isLoggedOut} size="sm" showText={false} />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    {currentStageTitle}
                  </span>
                  {step <= 4 && (
                    <span className="text-[10px] text-neutral-400 dark:text-neutral-500">
                      · Step {step} of 4
                    </span>
                  )}
                </div>
                <h2 className={`font-display text-base sm:text-lg font-bold tracking-tight ${isLoggedOut ? 'text-slate-900' : 'text-white'}`}>
                  {step === 1 && 'Establish Your Creative Identity'}
                  {step === 2 && 'Select Your Art Discipline'}
                  {step === 3 && 'Specify Your Location in India'}
                  {step === 4 && 'Mobile & OTP Verification'}
                  {step === 5 && 'Artist Profile Published'}
                </h2>
              </div>
            </div>

            <button
              onClick={handleCloseModal}
              className="rounded-xl p-2 text-neutral-400 hover:text-white hover:bg-neutral-800/40 transition-colors"
              title="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Standardized 4-Stage Progress Tracker Bar */}
          {step <= 4 && (
            <div className={`px-6 sm:px-8 py-3 border-b border-inherit ${isLoggedOut ? 'bg-slate-50/70' : 'bg-[#0d1018]'}`}>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {STAGES.map((s) => {
                  const isCurrent = step === s.number;
                  const isPast = step > s.number;

                  return (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        // Allow navigating back to completed steps
                        if (isPast) setStep(s.number);
                      }}
                      disabled={!isPast && !isCurrent}
                      className={`flex items-center gap-2 transition-all text-left ${
                        isCurrent
                          ? 'opacity-100 font-bold'
                          : isPast
                          ? 'opacity-85 hover:opacity-100 cursor-pointer'
                          : 'opacity-40 cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-all ${
                          isPast
                            ? 'bg-emerald-500 text-neutral-950 shadow-xs'
                            : isCurrent
                            ? 'bg-cyan-500 text-neutral-950 ring-2 ring-cyan-500/40 shadow-xs'
                            : isLoggedOut
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {isPast ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : s.number}
                      </span>
                      <div className="min-w-0 hidden sm:block">
                        <div className={`text-[11px] truncate leading-tight ${
                          isCurrent
                            ? isLoggedOut ? 'text-slate-900 font-bold' : 'text-white font-bold'
                            : isLoggedOut ? 'text-slate-600' : 'text-neutral-400'
                        }`}>
                          {s.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Modal Body */}
          <div className="p-6 sm:p-8 max-h-[72vh] overflow-y-auto space-y-6">
            {/* ================= STAGE 1: Name, Gender, Profile Photo, User Type, Profile Type, Email ID ================= */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-150">
                {/* Section Header */}
                <div className="border-b border-inherit pb-3">
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-800' : 'text-neutral-200'}`}>
                    1. Profile Image & Personal Identity
                  </h3>
                  <p className={`text-xs mt-0.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Upload a portrait and set your foundational identity details.
                  </p>
                </div>

                {/* Profile Photo Upload & 1:1 Cropping Card */}
                <div
                  className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                    isLoggedOut ? 'bg-slate-50/80 border-slate-200' : 'bg-[#0c0f17] border-[#222838]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
                    {/* Empty Thumbnail or Cropped 1:1 Preview */}
                    <div className="relative group shrink-0">
                      {isCustomPhoto ? (
                        <>
                          <img
                            src={avatar}
                            alt="Profile preview"
                            className="h-20 w-20 rounded-2xl object-cover border-2 border-cyan-400 shadow-md transition-all group-hover:scale-105 aspect-square"
                          />
                          <button
                            type="button"
                            onClick={handleOpenCropForCurrent}
                            className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity text-white text-[10px] font-bold gap-1"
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
                          className={`h-20 w-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 transition-all group-hover:scale-105 ${
                            isLoggedOut
                              ? 'border-slate-300 bg-slate-100/90 text-slate-400 hover:border-cyan-500 hover:text-cyan-600 hover:bg-cyan-50/50'
                              : 'border-neutral-700 bg-[#141824] text-neutral-400 hover:border-cyan-500 hover:text-cyan-400 hover:bg-[#191f2e]'
                          }`}
                          title="Click to browse and upload photo"
                        >
                          <User className="h-7 w-7 opacity-60" />
                          <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-400">
                            Upload
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Actions & File Upload Info */}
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
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-4 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Browse & Upload</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenCropForCurrent}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900/90 hover:bg-neutral-800 hover:border-cyan-500 px-3.5 py-2 text-xs font-semibold text-neutral-200 transition-all active:scale-95"
                          title="Open 1:1 Crop Tool"
                        >
                          <Crop className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Crop (1:1 Ratio)</span>
                        </button>

                        {isCustomPhoto && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">
                            <Check className="h-3 w-3 stroke-[3]" />
                            1:1 Photo Ready
                          </span>
                        )}
                      </div>

                      <p className={`text-[11px] leading-relaxed ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                        {isCustomPhoto
                          ? 'Custom photo uploaded. Click Crop (1:1 Ratio) anytime to adjust the zoom or rotation.'
                          : 'Empty profile thumbnail. Upload your photo and crop to a fixed 1:1 square ratio.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Fields: Name & Gender */}
                <div className="space-y-4">
                  {/* Field: Full Name */}
                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                      Full Name / Artist Moniker <span className="text-cyan-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Maya Shankar / The Ocean Trio"
                        required
                        className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all ${
                          isLoggedOut
                            ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                            : 'border-[#232a3b] bg-[#0c0f17] text-white placeholder:text-neutral-500'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Field: Gender (Female, Male, Non-Binary, Prefer not to say) */}
                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                      Gender <span className="text-cyan-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                            className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all text-center ${
                              isSelected
                                ? isLoggedOut
                                  ? 'border-cyan-500 bg-cyan-50 text-cyan-950 shadow-sm ring-1 ring-cyan-500/30 font-bold'
                                  : 'border-cyan-500 bg-cyan-500/20 text-cyan-200 shadow-sm ring-1 ring-cyan-500/30 font-bold'
                                : isLoggedOut
                                ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                                : 'border-[#222838] bg-[#0c0f16] hover:bg-[#151a26] text-neutral-300'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Section Header: Role & Structure */}
                <div className="border-b border-inherit pb-2 pt-2">
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-800' : 'text-neutral-200'}`}>
                    2. Role & Profile Structure
                  </h3>
                </div>

                {/* Field: User Type (Art Explorer, Art Student, Professional Artist) */}
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                    User Type <span className="text-cyan-500">*</span>
                  </label>
                  <p className={`text-xs mb-2.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Select how you engage with the creative ecosystem:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {USER_TYPES.map((item) => {
                      const Icon = item.icon;
                      const isSelected = userType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setUserType(item.type)}
                          className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all ${
                            isSelected
                              ? isLoggedOut
                                ? 'border-cyan-500 bg-cyan-50/80 text-cyan-950 shadow-sm ring-1 ring-cyan-500/30'
                                : 'border-cyan-500 bg-cyan-500/15 text-cyan-200 shadow-md ring-1 ring-cyan-500/30'
                              : isLoggedOut
                              ? 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 text-slate-700'
                              : 'border-[#222838] bg-[#0c0f16] hover:bg-[#151a26] text-neutral-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <div
                              className={`p-1.5 rounded-lg ${
                                isSelected
                                  ? 'bg-cyan-500 text-neutral-950'
                                  : isLoggedOut
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-neutral-800 text-neutral-400'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            {isSelected && <Check className="h-4 w-4 text-cyan-500 stroke-[3]" />}
                          </div>
                          <span className="font-bold text-xs">{item.title}</span>
                          <span
                            className={`text-[11px] mt-1 leading-snug ${
                              isSelected
                                ? isLoggedOut
                                  ? 'text-cyan-800'
                                  : 'text-neutral-300'
                                : isLoggedOut
                                ? 'text-slate-500'
                                : 'text-neutral-400'
                            }`}
                          >
                            {item.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Field: Profile Type */}
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                    Profile Type <span className="text-cyan-500">*</span>
                  </label>
                  <p className={`text-xs mb-2.5 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Choose the category that represents your account structure:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PROFILE_TYPES.map((item) => {
                      const Icon = item.icon;
                      const isSelected = profileType === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setProfileType(item.type)}
                          className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all ${
                            isSelected
                              ? isLoggedOut
                                ? 'border-cyan-500 bg-cyan-50/80 text-cyan-950 shadow-sm'
                                : 'border-cyan-500 bg-cyan-500/15 text-cyan-200 shadow-sm'
                              : isLoggedOut
                              ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                              : 'border-[#222838] bg-[#0c0f16] hover:bg-[#151a26] text-neutral-300'
                          }`}
                        >
                          <span className="text-base shrink-0 leading-none select-none mt-0.5">{item.emoji}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-bold truncate">{item.title}</div>
                            <div className={`text-[10px] leading-tight line-clamp-2 mt-0.5 ${isSelected ? 'opacity-90' : 'opacity-65'}`}>
                              {item.desc}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Email ID ONLY (Password completely omitted) */}
                <div className="pt-2 border-t border-inherit">
                  <div className="flex items-center justify-between mb-1">
                    <label className={`block text-xs font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                      Email ID <span className="text-cyan-500">*</span>
                    </label>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
                      Passwordless Login
                    </span>
                  </div>
                  <p className={`text-[11px] mb-2 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Used for creator notifications & passwordless sign in. No password required.
                  </p>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="artist@artistocean.com"
                      required
                      className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all ${
                        isLoggedOut
                          ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                          : 'border-[#232a3b] bg-[#0c0f17] text-white placeholder:text-neutral-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Step 1 Actions */}
                <div className="pt-4 flex justify-end border-t border-inherit">
                  <button
                    type="button"
                    onClick={() => {
                      if (!name.trim()) {
                        showToast('Please enter your full name or artist moniker');
                        return;
                      }
                      if (!gender) {
                        showToast('Please select your gender');
                        return;
                      }
                      if (!email.trim() || !email.includes('@')) {
                        showToast('Please enter a valid email address');
                        return;
                      }
                      setStep(2);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-6 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
                  >
                    <span>Continue to Art Discipline</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STAGE 2: Art Discipline (If 'Other', asks what discipline is) ================= */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-800' : 'text-neutral-200'}`}>
                      Select Your Art Discipline <span className="text-cyan-500">*</span>
                    </h3>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                      1 Selection Only
                    </span>
                  </div>
                  <p className={`text-xs ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Choose the primary craft that defines your artistic presence on Artistocean:
                  </p>
                </div>

                {/* Disciplines Grid - Single Selection Only */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {ART_DISCIPLINES.map((item) => {
                    const Icon = item.icon;
                    const isSelected = selectedDiscipline === item.category;

                    return (
                      <button
                        key={item.category}
                        type="button"
                        onClick={() => setSelectedDiscipline(item.category)}
                        className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all relative ${
                          isSelected
                            ? isLoggedOut
                              ? 'border-cyan-500 bg-cyan-50 text-cyan-950 shadow-sm ring-2 ring-cyan-500/40'
                              : 'border-cyan-500 bg-cyan-500/20 text-cyan-200 shadow-md ring-2 ring-cyan-500/50'
                            : isLoggedOut
                            ? 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700'
                            : 'border-[#222838] bg-[#0c0f16] hover:bg-[#151a26] text-neutral-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className={`p-2 rounded-xl ${item.accentBg} ${item.accentText}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          {isSelected && (
                            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500 text-neutral-950 shadow-xs">
                              <Check className="h-3 w-3 stroke-[3]" />
                            </div>
                          )}
                        </div>

                        <span className="font-bold text-xs">{item.name}</span>
                        <span
                          className={`text-[10px] mt-0.5 truncate ${
                            isSelected
                              ? isLoggedOut
                                ? 'text-cyan-800'
                                : 'text-neutral-200 font-medium'
                              : isLoggedOut
                              ? 'text-slate-500'
                              : 'text-neutral-400'
                          }`}
                        >
                          {item.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Requirement: If 'Other' is selected, ask in a field what the discipline is */}
                {selectedDiscipline === 'Other' && (
                  <div
                    className={`p-4 sm:p-5 rounded-2xl border animate-in fade-in slide-in-from-top-2 duration-200 ${
                      isLoggedOut
                        ? 'border-cyan-400/80 bg-cyan-50/90 text-slate-900 shadow-xs'
                        : 'border-cyan-500/50 bg-cyan-950/30 text-white shadow-md'
                    }`}
                  >
                    <label className="block text-xs font-bold uppercase tracking-wider mb-1.5">
                      Specify Your Art Discipline <span className="text-cyan-500">*</span>
                    </label>
                    <p className={`text-[11px] mb-2 ${isLoggedOut ? 'text-slate-600' : 'text-neutral-300'}`}>
                      Since you selected "Other", please specify your unique or multidisciplinary craft:
                    </p>
                    <input
                      type="text"
                      value={otherDiscipline}
                      onChange={(e) => setOtherDiscipline(e.target.value)}
                      placeholder="e.g. Puppetry, Sand Art, Calligraphy, Stand-up Comedy, Glassblowing..."
                      required
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-cyan-500 transition-colors ${
                        isLoggedOut
                          ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                          : 'border-[#232a3b] bg-[#0c0f17] text-white placeholder:text-neutral-500'
                      }`}
                    />
                  </div>
                )}

                {/* Step 2 Actions */}
                <div className="pt-4 flex items-center justify-between border-t border-inherit">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isLoggedOut ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Identity</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDiscipline === 'Other' && !otherDiscipline.trim()) {
                        showToast('Please specify what your art discipline is');
                        return;
                      }
                      setStep(3);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-6 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
                  >
                    <span>Continue to Location</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STAGE 3: Location Details (Country: India, State Dropdown, District Dropdown, City/Village Text) ================= */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-800' : 'text-neutral-200'}`}>
                      Regional Location Details <span className="text-cyan-500">*</span>
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-bold uppercase">
                      Mandatory Fields
                    </span>
                  </div>
                  <p className={`text-xs ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Select your State and District so local circles and regional creative maps can connect you with nearby creators:
                  </p>
                </div>

                {/* Field: Country (Always selected to India) */}
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                    Country <span className="text-cyan-500">*</span>
                  </label>
                  <div
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                      isLoggedOut
                        ? 'border-slate-300 bg-slate-100 text-slate-800'
                        : 'border-[#232a3b] bg-[#0c0f17] text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Globe2 className="h-4 w-4 text-cyan-500 shrink-0" />
                      <span className="text-sm">🇮🇳 India</span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 font-bold">
                      Fixed to India
                    </span>
                  </div>
                </div>

                {/* Grid: State & District Dropdowns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Field: State (Dropdown) */}
                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                      State / Union Territory <span className="text-cyan-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400 pointer-events-none" />
                      <select
                        value={state}
                        onChange={(e) => handleStateChange(e.target.value)}
                        required
                        className={`w-full rounded-xl border pl-10 pr-8 py-2.5 text-xs font-semibold focus:outline-none focus:border-cyan-500 transition-colors appearance-none cursor-pointer ${
                          isLoggedOut
                            ? 'border-slate-300 bg-white text-slate-900'
                            : 'border-[#232a3b] bg-[#0c0f17] text-white'
                        }`}
                      >
                        {ALL_INDIAN_STATES.map((s) => (
                          <option key={s} value={s} className="bg-neutral-900 text-white">
                            {s}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-neutral-400">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Field: District (Dropdown based on selected state) */}
                  <div>
                    <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                      District <span className="text-cyan-500">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400 pointer-events-none" />
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        required
                        className={`w-full rounded-xl border pl-10 pr-8 py-2.5 text-xs font-semibold focus:outline-none focus:border-cyan-500 transition-colors appearance-none cursor-pointer ${
                          isLoggedOut
                            ? 'border-slate-300 bg-white text-slate-900'
                            : 'border-[#232a3b] bg-[#0c0f17] text-white'
                        }`}
                      >
                        {availableDistricts.map((d) => (
                          <option key={d} value={d} className="bg-neutral-900 text-white">
                            {d}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-neutral-400">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                {/* Field: City / Village Name (Mandatory text input) */}
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                    City / Town / Village Name <span className="text-cyan-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
                    <input
                      type="text"
                      value={cityVillage}
                      onChange={(e) => setCityVillage(e.target.value)}
                      placeholder="e.g. Indiranagar, Bengaluru / Udupi / Mysuru / Pune..."
                      required
                      className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-cyan-500 transition-colors ${
                        isLoggedOut
                          ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                          : 'border-[#232a3b] bg-[#0c0f17] text-white placeholder:text-neutral-500'
                      }`}
                    />
                  </div>
                  <p className={`text-[10px] mt-1 ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Specify your exact town, city locality, or village for the Artistocean regional network.
                  </p>
                </div>

                {/* Step 3 Actions */}
                <div className="pt-4 flex items-center justify-between border-t border-inherit">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isLoggedOut ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Discipline</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!state.trim() || !district.trim() || !cityVillage.trim()) {
                        showToast('Please fill in all mandatory location fields (State, District, City/Village)');
                        return;
                      }
                      setStep(4);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-6 py-2.5 text-xs font-bold text-neutral-950 transition-all shadow-md active:scale-95"
                  >
                    <span>Continue to Mobile & OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STAGE 4: Mobile & OTP Verification ONLY ================= */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${isLoggedOut ? 'text-slate-800' : 'text-neutral-200'}`}>
                      Mobile & OTP Verification <span className="text-cyan-500">*</span>
                    </h3>
                    {isMobileVerified ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Verified via OTP
                      </span>
                    ) : (
                      <span className="text-[10px] text-amber-500 font-bold uppercase font-mono">
                        OTP Verification Required
                      </span>
                    )}
                  </div>
                  <p className={`text-xs ${isLoggedOut ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Authenticate your artist presence with a verified Indian mobile number:
                  </p>
                </div>

                {/* Mobile OTP Box */}
                <div
                  className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                    isMobileVerified
                      ? isLoggedOut
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-emerald-950/20 border-emerald-500/40'
                      : isLoggedOut
                      ? 'bg-slate-50/80 border-slate-200'
                      : 'bg-[#0c0f17] border-[#222838]'
                  }`}
                >
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-2 ${isLoggedOut ? 'text-slate-700' : 'text-neutral-300'}`}>
                    Indian Mobile Number (+91) <span className="text-cyan-500">*</span>
                  </label>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="flex gap-2 flex-1">
                      <div
                        className={`flex items-center px-3.5 py-2.5 rounded-xl border text-xs font-semibold shrink-0 select-none ${
                          isLoggedOut ? 'border-slate-300 bg-white text-slate-800' : 'border-[#232a3b] bg-[#121622] text-white'
                        }`}
                      >
                        🇮🇳 +91
                      </div>

                      <div className="relative flex-1">
                        <Phone className="absolute left-3.5 top-3 h-4 w-4 text-neutral-400" />
                        <input
                          type="tel"
                          maxLength={10}
                          value={mobileNumber}
                          disabled={isMobileVerified}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            setMobileNumber(val);
                            setIsMobileVerified(false);
                          }}
                          placeholder="98765 43210 (10 digits)"
                          required
                          className={`w-full rounded-xl border pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-cyan-500 transition-colors ${
                            isMobileVerified
                              ? 'border-emerald-500/50 bg-emerald-500/5 text-emerald-400 font-medium'
                              : isLoggedOut
                              ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400'
                              : 'border-[#232a3b] bg-[#121622] text-white placeholder:text-neutral-500'
                          }`}
                        />
                      </div>
                    </div>

                    {!isMobileVerified && (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={countdown > 0}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
                          countdown > 0
                            ? 'bg-neutral-800 text-neutral-400 cursor-not-allowed'
                            : 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 shadow-sm active:scale-95'
                        }`}
                      >
                        {otpSent ? <RotateCw className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
                        <span>{countdown > 0 ? `Resend (${countdown}s)` : otpSent ? 'Resend OTP' : 'Send OTP'}</span>
                      </button>
                    )}
                  </div>

                  {/* OTP Input Section once OTP is sent */}
                  {otpSent && !isMobileVerified && (
                    <div className="mt-4 pt-4 border-t border-inherit animate-in fade-in duration-200">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5 text-xs">
                          <KeyRound className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                          <span className={isLoggedOut ? 'text-slate-700 font-semibold' : 'text-neutral-200 font-semibold'}>
                            Enter 4-digit Mobile OTP
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                            Demo OTP: <strong>{generatedOtp || '1234'}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const code = generatedOtp || '1234';
                              setOtpCode(code);
                              handleVerifyOtp(code);
                            }}
                            className="text-[11px] font-semibold text-cyan-500 hover:underline"
                          >
                            Auto-fill & Verify
                          </button>
                        </div>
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
                          className={`w-36 rounded-xl border px-3 py-2 text-center text-sm font-mono tracking-widest font-bold focus:outline-none focus:border-cyan-500 ${
                            isLoggedOut
                              ? 'border-slate-300 bg-white text-slate-900'
                              : 'border-[#232a3b] bg-[#121622] text-white'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={() => handleVerifyOtp()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-5 py-2 text-xs font-bold text-neutral-950 transition-all shadow-sm active:scale-95"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          <span>Verify OTP</span>
                        </button>
                      </div>

                      {otpError && (
                        <p className="text-xs text-rose-500 font-medium mt-1.5">{otpError}</p>
                      )}
                    </div>
                  )}

                  {isMobileVerified && (
                    <div className="mt-3 flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
                      <span className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="h-4 w-4" />
                        Mobile verification successful (+91 {mobileNumber})
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsMobileVerified(false)}
                        className="text-[11px] text-neutral-400 hover:underline"
                      >
                        Change Number
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 4 Actions */}
                <div className="pt-4 flex items-center justify-between border-t border-inherit">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                      isLoggedOut ? 'text-slate-600 hover:text-slate-900' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Location</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinishSignup}
                    className={`inline-flex items-center gap-2 rounded-xl px-7 py-2.5 text-xs font-bold transition-all shadow-lg active:scale-95 ${
                      isMobileVerified
                        ? 'bg-cyan-500 hover:bg-cyan-400 text-neutral-950 shadow-cyan-500/25'
                        : 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:border-cyan-500 hover:text-cyan-400'
                    }`}
                  >
                    <span>{isMobileVerified ? 'Complete Registration' : 'Verify Mobile OTP to Complete'}</span>
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* ================= STAGE 5: Success & Profile Launch ================= */}
            {step === 5 && (
              <div className="py-4 text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-950/40">
                  <Sparkles className="h-8 w-8" />
                </div>

                <div>
                  <h3 className={`font-display text-2xl font-bold tracking-tight ${isLoggedOut ? 'text-slate-900' : 'text-white'}`}>
                    Welcome to Artistocean, {name}!
                  </h3>
                  <p className={`text-xs max-w-md mx-auto mt-1 ${isLoggedOut ? 'text-slate-600' : 'text-neutral-400'}`}>
                    Your creator identity has been published with verified mobile contact in {state}, India.
                  </p>
                </div>

                {/* Summary Card */}
                <div
                  className={`max-w-md mx-auto rounded-3xl border p-5 text-left transition-all ${
                    isLoggedOut ? 'bg-slate-50 border-slate-200 shadow-sm' : 'bg-[#0c0f16] border-[#222838] shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={avatar}
                      alt={name}
                      className="h-16 w-16 rounded-2xl object-cover border-2 border-cyan-400 shrink-0 shadow-sm aspect-square"
                    />
                    <div>
                      <h4 className={`font-bold text-base leading-tight ${isLoggedOut ? 'text-slate-900' : 'text-white'}`}>
                        {name}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                          {userType}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          {profileType}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className={`space-y-2 text-xs pt-3.5 border-t border-inherit ${isLoggedOut ? 'text-slate-600' : 'text-neutral-300'}`}>
                    <div className="flex items-center gap-2">
                      <Palette className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                      <span>
                        <strong className="font-semibold">Discipline:</strong>{' '}
                        {selectedDiscipline === 'Other' && otherDiscipline.trim()
                          ? `${otherDiscipline} (Other)`
                          : selectedDiscipline}
                      </span>
                    </div>
                    {gender && (
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                        <span>
                          <strong className="font-semibold">Gender:</strong> {gender}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                      <span>
                        <strong className="font-semibold">Location:</strong> {cityVillage}, {district}, {state}, India
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
                      <span>
                        <strong className="font-semibold">Email ID:</strong> {email || 'artist@artistocean.com'}
                      </span>
                    </div>
                    {mobileNumber && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        <span className="flex items-center gap-1.5">
                          <strong className="font-semibold">Mobile:</strong> +91 {mobileNumber}
                          <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                            Verified ✓
                          </span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 px-8 py-3 text-xs font-bold text-neutral-950 transition-all shadow-lg shadow-cyan-500/25 active:scale-95"
                  >
                    <span>Explore Artistocean Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 1:1 Fixed Aspect Ratio Profile Photo Cropper Modal */}
      <ProfilePhotoCropModal
        isOpen={cropModalOpen}
        imageSrc={imageToCrop}
        onCropComplete={handleCropComplete}
        onClose={() => setCropModalOpen(false)}
      />
    </>
  );
};
