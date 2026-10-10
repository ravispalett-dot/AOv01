import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CreatorProfile, Creation, Post, ArtEvent, Circle, CreativeCategory } from '../types';
import { OceanWavesCanvas } from './OceanWavesCanvas';
import { MembershipSeal } from './seals/MembershipSeal';
import basicSealJpg from '../assets/seals/basic-seal.jpg';
import primeSealJpg from '../assets/seals/prime-seal.jpg';
import verifiedJpg from '../assets/seals/verified.jpg';
import {
  GraduationCap,
  BookOpen,
  Award,
  Calendar,
  MapPin,
  Sparkles,
  Users,
  Eye,
  ArrowRight,
  Palette,
  Search,
  MessageCircle,
  Check,
  X,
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
  Building,
  School,
  Share2,
  Heart,
  MessageSquare,
  Play,
  Volume2,
  Send,
  Filter,
  Globe2,
  ExternalLink,
  ShieldCheck,
  CreditCard,
  Smartphone,
  RefreshCw,
  FolderPlus,
  Compass,
} from 'lucide-react';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const getSealUrl = (src: string): string => {
  if (!src) return '';
  return `${src}${src.includes('?') ? '&' : '?'}v=student_seal_20261009`;
};

interface ArtStudentProfileProps {
  creator: CreatorProfile;
}

export const ArtStudentProfile: React.FC<ArtStudentProfileProps> = ({ creator }) => {
  const {
    activeProfile,
    currentUser,
    creators,
    creations,
    posts,
    circles,
    joinedCircleIds,
    joinCircle,
    navigateToCircle,
    isFollowing,
    toggleFollow,
    toggleLikePost,
    toggleLikeCreation,
    likedPostIds,
    likedCreationIds,
    addComment,
    openChatWithCreator,
    setActiveModal,
    showToast,
    setCurrentView,
    upgradeToPrime,
    downgradeToBasic,
    updateCreatorProfile,
  } = useApp();

  // Resolved dynamic creator from state
  const liveCreator = creators.find((c) => c.id === creator.id) || creator;
  const isPrime = liveCreator.tier === 'prime';
  const studentMobile = liveCreator.mobileNumber?.replace(/\D/g, '').slice(-10) || '9845112233';
  const isOwnProfile = activeProfile?.id === creator.id || currentUser?.profileId === creator.id;

  // Active secondary tab state
  type StudentTab = 'portfolio' | 'academics' | 'circles' | 'feed' | 'achievements' | 'prime' | 'credentials';
  const [activeTab, setActiveTab] = useState<StudentTab>('portfolio');

  // Modals state
  const [sealInspectorModal, setSealInspectorModal] = useState<'basic' | 'prime' | 'verified-user' | null>(null);
  const [studentPrimeModalOpen, setStudentPrimeModalOpen] = useState(false);
  const [studentPaymentModalOpen, setStudentPaymentModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('student@okhdfcbank');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});

  // Inline editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: liveCreator.name || '',
    artistName: liveCreator.artistName || '',
    bio: liveCreator.bio || '',
    institution: 'Karnataka Chitrakala Parishath College of Fine Arts, Bengaluru',
    course: 'Bachelor of Fine Arts (BFA) - Painting & Printmaking',
    specialization: liveCreator.artStyle || 'Tempera Murals & Botanical Lithography',
    academicYear: '3rd Year Undergraduate (Semester VI)',
    learningGoals: 'Exploring indigenous mineral pigment chemistry, lithographic stone preparation, and preparing for graduate research residency.',
    mentorName: 'Prof. S. Balasubramaniam (Head of Printmaking Dept.)',
    district: liveCreator.district || 'Bengaluru Urban',
    state: liveCreator.state || 'Karnataka',
  });

  // Filtered portfolio creations & feed posts
  const studentCreations = creations.filter((c) => c.creatorId === liveCreator.id);
  const studentPosts = posts.filter((p) => p.creatorId === liveCreator.id);

  // Regional circles for this student
  const studentCircles = circles.filter(
    (c) =>
      c.category === liveCreator.primaryCategory ||
      c.name.toLowerCase().includes(liveCreator.district?.toLowerCase() || 'bengaluru') ||
      c.name.toLowerCase().includes(liveCreator.state?.toLowerCase() || 'karnataka') ||
      c.name.toLowerCase().includes('national')
  );

  const handleWhatsAppClick = () => {
    if (!isPrime) {
      setStudentPrimeModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading to Prime.');
      return;
    }
    const text = encodeURIComponent(`Hi ${liveCreator.name}, I loved your student art portfolio on Artistocean!`);
    window.open(`https://wa.me/91${studentMobile}?text=${text}`, '_blank');
  };

  const handlePhoneClick = () => {
    if (!isPrime) {
      setStudentPrimeModalOpen(true);
      showToast('Prime Feature: Direct contact requires upgrading to Prime.');
      return;
    }
    navigator.clipboard?.writeText(`+91 ${studentMobile}`);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
    showToast(`Phone copied: +91 ${studentMobile.slice(0, 5)} ${studentMobile.slice(5)}`);
  };

  const handleProcessPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      upgradeToPrime(liveCreator.id);
      setPaymentSuccess(true);
    }, 1100);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCreatorProfile(liveCreator.id, {
      name: editFormData.name,
      artistName: editFormData.artistName,
      bio: editFormData.bio,
      artStyle: editFormData.specialization,
      district: editFormData.district,
      state: editFormData.state,
    });
    setIsEditing(false);
    showToast('Student profile details updated successfully.');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24 selection:bg-indigo-500 selection:text-white">
      {/* 1. TOP AMBIENT WAVES BANNER */}
      <div className="relative h-44 sm:h-52 md:h-60 w-full overflow-hidden bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 border-b border-indigo-900/30">
        <OceanWavesCanvas className="absolute inset-0 opacity-40 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/20 to-transparent" />
        <div className="absolute top-4 left-4 sm:left-8 flex items-center gap-2 text-xs font-bold text-indigo-200">
          <GraduationCap className="h-4 w-4 text-indigo-400" />
          <span>Artistocean Academic Guild · Verified Student Persona</span>
        </div>
      </div>

      {/* 2. MAIN PROFILE CONTAINER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 sm:-mt-28 relative z-10 space-y-6">
        {/* Profile Identity Card (Master Layout) */}
        <div className="rounded-3xl border border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xl p-5 sm:p-7 md:p-8 space-y-6 transition-all">
          <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-6">
            {/* Left: Avatar with Visual Seal Emblem */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6 flex-1 min-w-0">
              <div className="relative shrink-0 mx-auto sm:mx-0">
                <div className="relative">
                  <img
                    src={liveCreator.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80'}
                    alt={liveCreator.name}
                    className="h-32 w-32 sm:h-36 sm:w-36 md:h-40 md:w-40 aspect-square rounded-3xl object-cover ring-4 ring-white shadow-xl shadow-slate-300/50 border border-slate-200/80"
                  />
                  {/* Visual Seal Emblem on Avatar */}
                  <div
                    className="absolute -bottom-2.5 -right-2.5 drop-shadow-xl cursor-pointer transition-transform hover:scale-110 active:scale-95 z-10"
                    onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                    title={isPrime ? 'Prime Student Seal Active · Click to inspect' : 'Basic Student Seal Active · Click to inspect'}
                  >
                    <img
                      src={getSealUrl(isPrime ? primeSealJpg : basicSealJpg)}
                      alt="Student Seal"
                      className="h-11 w-11 sm:h-13 sm:w-13 object-contain rounded-full bg-white ring-2 ring-white drop-shadow-md select-none"
                    />
                    {isPrime && (
                      <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500 text-slate-950 text-[10px] font-black shadow-xs ring-1 ring-white">
                        ★
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Middle: Student Identity & Meta */}
              <div className="min-w-0 flex-1 text-center sm:text-left space-y-1.5">
                <div className="pt-1">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                    <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 tracking-tight">
                      {liveCreator.artistName || liveCreator.name}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Art Student</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <ShieldCheck className="h-3 w-3 text-emerald-600" />
                      <span>Verified Student</span>
                    </span>
                  </div>
                  {liveCreator.name !== liveCreator.artistName && (
                    <div className="text-sm font-semibold text-slate-500 mt-0.5">{liveCreator.name}</div>
                  )}
                </div>

                {/* Academic Affiliation subtitle */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-600 font-medium">
                  <span className="flex items-center gap-1 text-indigo-900 font-semibold">
                    <School className="h-3.5 w-3.5 text-indigo-600" />
                    <span>{editFormData.institution.split(',')[0]}</span>
                  </span>
                  <span className="hidden sm:inline text-slate-300">•</span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                    <span>{editFormData.course.split('-')[0]}</span>
                  </span>
                  <span className="hidden sm:inline text-slate-300">•</span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{liveCreator.district || 'Bengaluru'}, {liveCreator.state || 'Karnataka'}</span>
                  </span>
                </div>

                {/* Badges Row */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px] font-bold">
                    {liveCreator.primaryCategory}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                    {editFormData.academicYear}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium">
                    {editFormData.specialization}
                  </span>
                  {isOwnProfile && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(!isEditing)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-0.5 rounded-lg border border-indigo-200 transition-all cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                      <span>{isEditing ? 'Cancel Edit' : 'Edit Student Profile'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Master Rectangle Box with Both Seals */}
            <div className={`w-full lg:w-auto rounded-2xl p-4 sm:p-5 shadow-xs flex items-center justify-between sm:justify-start gap-4 sm:gap-5 transition-all duration-300 ${
              isPrime
                ? 'bg-gradient-to-r from-amber-50/90 via-amber-100/50 to-amber-50/90 border-2 border-amber-300/90 shadow-md shadow-amber-200/50'
                : 'bg-slate-100/90 border border-slate-200/90'
            }`}>
              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <div
                  onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95 relative group"
                  title={isPrime ? 'Prime Student Seal Active · Click to inspect' : 'Basic Student Seal Active · Click to inspect'}
                >
                  <img
                    src={getSealUrl(isPrime ? primeSealJpg : basicSealJpg)}
                    alt="Artist Ocean Seal"
                    className="h-20 w-20 sm:h-22 sm:w-22 object-contain drop-shadow-sm select-none"
                  />
                  {isPrime && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-slate-950 text-xs font-black shadow-md ring-2 ring-white">
                      ★
                    </span>
                  )}
                </div>
                <div
                  onClick={() => setSealInspectorModal('verified-user')}
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95 relative group"
                  title="Verified User Badge · Click to inspect"
                >
                  <img
                    src={getSealUrl(verifiedJpg)}
                    alt="Verified Student Badge"
                    className="h-20 w-20 sm:h-22 sm:w-22 object-contain drop-shadow-sm select-none"
                  />
                  <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold shadow-md ring-2 ring-white">
                    ✓
                  </span>
                </div>
              </div>

              {/* Seal Status & Upgrade Action */}
              <div className="flex flex-col items-start gap-2 pr-1">
                <div className="text-left leading-tight">
                  <span className="block text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
                    {isPrime ? 'Prime Active' : 'Basic Seal'}
                  </span>
                  <span className={`block text-xs sm:text-sm font-bold tracking-tight ${isPrime ? 'text-amber-800' : 'text-slate-600'}`}>
                    {isPrime ? 'Prime Student Seal' : 'Default Student Plan'}
                  </span>
                </div>
                {isPrime ? (
                  <button
                    type="button"
                    onClick={() => setActiveTab('prime')}
                    className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-black shadow-xs transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    <Crown className="h-3.5 w-3.5 mr-1 fill-slate-950" />
                    Prime Details
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentSuccess(false);
                      setStudentPaymentModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-bold italic shadow-xs transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    Upgrade
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
            {/* WhatsApp Contact */}
            <button
              type="button"
              onClick={handleWhatsAppClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 px-3.5 py-2 text-xs font-bold transition-all shadow-2xs active:scale-[0.98] cursor-pointer"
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

            {/* Direct Phone */}
            <button
              type="button"
              onClick={handlePhoneClick}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3.5 py-2 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
            >
              <Phone className="h-3.5 w-3.5 text-slate-500" />
              <span>{copiedPhone ? 'Copied!' : 'Contact Student'}</span>
              {!isPrime && (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 border border-amber-300">
                  <Lock className="h-2.5 w-2.5" />
                  Prime
                </span>
              )}
            </button>

            {/* Chat Drawer */}
            <button
              type="button"
              onClick={() => openChatWithCreator(liveCreator.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 hover:bg-indigo-100 text-indigo-900 px-3.5 py-2 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
            >
              <MessageCircle className="h-3.5 w-3.5 text-indigo-600" />
              <span>Chat / Mentorship</span>
            </button>

            {/* Follow Button */}
            <button
              type="button"
              onClick={() => toggleFollow(liveCreator.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] cursor-pointer shadow-xs ${
                isFollowing(liveCreator.id)
                  ? 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              <span>{isFollowing(liveCreator.id) ? 'Following' : '+ Follow'}</span>
              <span className="text-[11px] opacity-80">({liveCreator.stats.followersCount})</span>
            </button>

            {/* Share Profile */}
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                showToast('Student profile link copied to clipboard!');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 px-3 py-2 text-xs font-semibold transition-all cursor-pointer ml-auto"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
          </div>

          {/* Student Statement / Bio */}
          <div className="pt-2 text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50/80 rounded-2xl p-4 border border-slate-200/80">
            <span className="font-bold text-slate-900 block mb-1">Student Creative Bio & Practice Statement:</span>
            <p>{liveCreator.bio || 'Exploring traditional Indian visual arts, lithography, and contemporary academic studio experiments.'}</p>
          </div>

          {/* Inline Edit Form */}
          {isEditing && (
            <form onSubmit={handleSaveProfile} className="pt-4 border-t border-slate-200 space-y-4 animate-in fade-in duration-200 bg-indigo-50/40 p-4 rounded-2xl border">
              <div className="font-bold text-sm text-indigo-950 flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-indigo-600" />
                <span>Edit Art Student Academic Profile Information</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Student Full Name</label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Student Moniker / Artist Handle</label>
                  <input
                    type="text"
                    value={editFormData.artistName}
                    onChange={(e) => setEditFormData({ ...editFormData, artistName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Institution / College / University</label>
                  <input
                    type="text"
                    value={editFormData.institution}
                    onChange={(e) => setEditFormData({ ...editFormData, institution: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Course & Degree Level</label>
                  <input
                    type="text"
                    value={editFormData.course}
                    onChange={(e) => setEditFormData({ ...editFormData, course: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Academic Year / Semester</label>
                  <input
                    type="text"
                    value={editFormData.academicYear}
                    onChange={(e) => setEditFormData({ ...editFormData, academicYear: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Specialization & Mediums</label>
                  <input
                    type="text"
                    value={editFormData.specialization}
                    onChange={(e) => setEditFormData({ ...editFormData, specialization: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Bio / Learning Statement</label>
                  <textarea
                    rows={2}
                    value={editFormData.bio}
                    onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-600 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>

        {/* 3. ACADEMIC SPECIFICATIONS GRID (Student-specific fields) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wide">
              <School className="h-4 w-4" />
              <span>Academic Affiliation</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{editFormData.institution}</div>
            <p className="text-[11px] text-slate-500">Department of Visual Fine Arts & Printmaking</p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wide">
              <BookOpen className="h-4 w-4" />
              <span>Curriculum & Level</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{editFormData.course}</div>
            <p className="text-[11px] text-slate-500">{editFormData.academicYear}</p>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 uppercase tracking-wide">
              <Palette className="h-4 w-4" />
              <span>Faculty Mentorship</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{editFormData.mentorName}</div>
            <p className="text-[11px] text-slate-500">Under Studio Guild Supervision</p>
          </div>
        </div>

        {/* 4. MASTER TAB NAVIGATION BAR */}
        <div className="sticky top-16 z-20 bg-slate-50/95 backdrop-blur-md pt-2 pb-1 border-b border-slate-200">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            <button
              type="button"
              onClick={() => setActiveTab('portfolio')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'portfolio'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Portfolio & Works ({studentCreations.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('academics')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'academics'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <School className="h-3.5 w-3.5" />
              <span>Academic Projects</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('circles')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'circles'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Regional Circles ({studentCircles.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'feed'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Studio Wall ({studentPosts.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('achievements')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'achievements'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Exhibitions & Awards</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('prime')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'prime'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25'
                  : 'bg-white text-amber-800 border border-amber-200 hover:bg-amber-50'
              }`}
            >
              <Crown className="h-3.5 w-3.5 fill-current" />
              <span>Student Prime {isPrime ? '★ Active' : '(₹499/yr)'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('credentials')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'credentials'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Official Seals & JPEG</span>
            </button>
          </div>
        </div>

        {/* 5. TAB CONTENT PANELS */}

        {/* TAB 1: PORTFOLIO & ARTWORKS */}
        {activeTab === 'portfolio' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Student Portfolio Works</h3>
                <p className="text-xs text-slate-500">Juried academic creations, studio sketches & print editions</p>
              </div>
              <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                {studentCreations.length} Works Uploaded
              </span>
            </div>

            {studentCreations.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
                <Palette className="h-10 w-10 text-indigo-400 mx-auto" />
                <h4 className="font-bold text-slate-800">No Student Works Uploaded Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  When {liveCreator.name} uploads studio prints, canvases or sculptures, they will be catalogued here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {studentCreations.map((creation) => (
                  <div
                    key={creation.id}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                  >
                    <div
                      className="relative aspect-4/3 overflow-hidden bg-slate-100 cursor-pointer"
                      onClick={() => setSelectedCreation(creation)}
                    >
                      <img
                        src={creation.mediaUrl}
                        alt={creation.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-black/70 backdrop-blur-md text-white text-[10px] font-bold">
                        {creation.category}
                      </span>
                    </div>

                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="font-display font-bold text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {creation.title}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                          {creation.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-[11px] font-mono text-slate-500">{creation.style}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleLikeCreation(creation.id)}
                            className={`flex items-center gap-1 cursor-pointer transition-colors ${
                              likedCreationIds.includes(creation.id) ? 'text-rose-600 font-bold' : 'text-slate-400 hover:text-slate-600'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${likedCreationIds.includes(creation.id) ? 'fill-rose-600' : ''}`} />
                            <span className="text-[11px]">Like</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedCreation(creation)}
                            className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                            title="Inspect artwork"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ACADEMIC JOURNEY & STUDIO PROJECTS */}
        {activeTab === 'academics' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-indigo-100 text-indigo-700">
                  <School className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Academic Studio & Curriculum</h3>
                  <p className="text-xs text-slate-500">Degree coursework, practical studio hours & semester focus</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-indigo-800 uppercase tracking-wide text-[10px]">Current Semester Project</span>
                  <div className="font-bold text-slate-900 text-sm">Lithographic Stones of the Western Ghats</div>
                  <p className="text-slate-600 leading-relaxed">
                    A suite of 6 fine art stone lithographs depicting disappearing endemic flora across Karnataka. Printed on archival 250gsm Fabriano paper.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <span className="font-bold text-indigo-800 uppercase tracking-wide text-[10px]">Studio Practice & Techniques</span>
                  <div className="font-bold text-slate-900 text-sm">Tempera, Intaglio & Mineral Pigments</div>
                  <p className="text-slate-600 leading-relaxed">
                    Practical training in egg-tempera ground preparation, copper plate etching, and grinding raw iron oxide and malachite mineral pigments.
                  </p>
                </div>
              </div>

              {/* Learning Goals */}
              <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-xs text-indigo-900">
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>Creative Aspirations & Post-Graduate Goals:</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {editFormData.learningGoals}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REGIONAL CIRCLES */}
        {activeTab === 'circles' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Enrolled Regional Circles</h3>
                <p className="text-xs text-slate-500">National, State, and District communities pre-assigned for this student</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {studentCircles.map((circle) => (
                <div
                  key={circle.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                        {circle.category}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {circle.memberCount} members
                      </span>
                    </div>
                    <h4 className="font-display font-bold text-sm text-slate-900">{circle.name}</h4>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {circle.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => navigateToCircle(circle.id, circle)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Enter Circle</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    {joinedCircleIds.includes(circle.id) ? (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Joined
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => joinCircle(circle.id)}
                        className="text-xs font-semibold px-3 py-1 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Join
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: STUDIO WALL & POSTS */}
        {activeTab === 'feed' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Student Studio Wall</h3>
                <p className="text-xs text-slate-500">Process notes, sketchbook studies & workshop insights</p>
              </div>
            </div>

            {studentPosts.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-2">
                <MessageSquare className="h-8 w-8 text-indigo-400 mx-auto" />
                <h4 className="font-bold text-slate-800">No Studio Posts Yet</h4>
                <p className="text-xs text-slate-500">Student studio notes and experiments will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {studentPosts.map((post) => (
                  <div key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={liveCreator.avatar}
                          alt=""
                          className="h-9 w-9 rounded-full object-cover ring-2 ring-indigo-100"
                        />
                        <div>
                          <div className="font-bold text-xs text-slate-900">{liveCreator.name}</div>
                          <div className="text-[11px] text-slate-400">
                            {new Date(post.createdAt).toLocaleDateString()} · Studio Note
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {post.text}
                    </p>

                    {post.mediaUrl && (
                      <div className="rounded-xl overflow-hidden max-h-96 bg-slate-100">
                        <img src={post.mediaUrl} alt="" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <button
                        type="button"
                        onClick={() => toggleLikePost(post.id)}
                        className={`flex items-center gap-1.5 cursor-pointer ${
                          likedPostIds.includes(post.id) ? 'text-rose-600 font-bold' : 'hover:text-slate-800'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${likedPostIds.includes(post.id) ? 'fill-rose-600' : ''}`} />
                        <span>{post.likesCount + (likedPostIds.includes(post.id) ? 1 : 0)} Likes</span>
                      </button>

                      <span>{post.comments.length} Comments</span>
                    </div>

                    {/* Comments */}
                    {post.comments.length > 0 && (
                      <div className="pt-2 space-y-2">
                        {post.comments.map((cm) => (
                          <div key={cm.id} className="p-2.5 rounded-xl bg-slate-50 text-xs text-slate-700">
                            <span className="font-bold text-slate-900 mr-2">{cm.userName}:</span>
                            <span>{cm.text}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add comment */}
                    <div className="pt-2 flex gap-2">
                      <input
                        type="text"
                        value={commentInput[post.id] || ''}
                        onChange={(e) => setCommentInput({ ...commentInput, [post.id]: e.target.value })}
                        placeholder="Leave a word of encouragement..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (commentInput[post.id]?.trim()) {
                            addComment(post.id, commentInput[post.id]);
                            setCommentInput({ ...commentInput, [post.id]: '' });
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
                      >
                        Post
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: ACHIEVEMENTS, EXHIBITIONS & CERTIFICATIONS */}
        {activeTab === 'achievements' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs space-y-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-800">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">Student Honors & Exhibitions</h3>
                  <p className="text-xs text-slate-500">Juried student gallery selections, printmaking awards & certifications</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                      Exhibition 2024
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-1">Karnataka Annual State Student Salon</h4>
                    <p className="text-xs text-slate-600">Selected work: "Monsoon Roots" (Stone Lithograph) displayed at Venkatappa Art Gallery, Bengaluru.</p>
                  </div>
                  <span className="text-xs font-bold text-slate-500 shrink-0">Nov 2024</span>
                </div>

                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded-md">
                      Merit Award
                    </span>
                    <h4 className="font-bold text-sm text-slate-900 mt-1">Chitrakala Parishath Printmaker of the Year Scholarship</h4>
                    <p className="text-xs text-slate-600">Awarded for research into indigenous non-toxic vegetable oil washouts for intaglio plates.</p>
                  </div>
                  <span className="text-xs font-bold text-slate-500 shrink-0">Aug 2024</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: STUDENT PRIME PRIVILEGES */}
        {activeTab === 'prime' && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-amber-300 bg-gradient-to-br from-white via-amber-50/30 to-amber-100/30 p-6 sm:p-8 shadow-md space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-amber-200/80">
                <div className="flex items-center gap-3.5">
                  <div
                    onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                    className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  >
                    <img
                      src={getSealUrl(isPrime ? primeSealJpg : basicSealJpg)}
                      alt="Prime Seal"
                      className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-md select-none"
                    />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-900">
                      Art Student Prime Membership
                    </h3>
                    <p className="text-xs text-amber-800 font-medium">
                      {isPrime ? '🔵 Prime Status Active on this Student Profile' : '🟡 Basic Student Plan Active · Upgrade to unlock student prime'}
                    </p>
                  </div>
                </div>

                {isPrime ? (
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-xs flex items-center gap-1">
                      <Crown className="h-3.5 w-3.5 fill-slate-950" />
                      Prime Active
                    </span>
                    <button
                      type="button"
                      onClick={() => downgradeToBasic(liveCreator.id)}
                      className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-600 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                    >
                      Reset to Basic (Demo)
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentSuccess(false);
                      setStudentPaymentModalOpen(true);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black shadow-md shadow-amber-400/25 transition-all cursor-pointer"
                  >
                    Pay ₹499 & Activate Student Prime
                  </button>
                )}
              </div>

              {/* Prime Features for Students */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-1">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-amber-600" />
                    <span>Gold Student Seal</span>
                  </div>
                  <p className="text-slate-600">Prominent master gold seal displayed on campus wall and directory.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-1">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <WhatsAppIcon className="h-4 w-4 text-emerald-600" />
                    <span>Direct Artist Mentorship</span>
                  </div>
                  <p className="text-slate-600">Direct 1-on-1 WhatsApp & unmasked phone line for gallery scouts & patrons.</p>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-amber-200 space-y-1">
                  <div className="font-bold text-amber-900 flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-indigo-600" />
                    <span>0% Student Commission</span>
                  </div>
                  <p className="text-slate-600">Keep 100% of all print sales, thesis commissions, and residency grants.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: CREDENTIALS & OFFICIAL JPEGS */}
        {activeTab === 'credentials' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Official Art Student Credentials</h3>
                <p className="text-xs text-slate-500">Immutable 1200×1200 JPEG seal assets and authenticated verification</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Card 1: Basic / Prime Seal */}
              <div className="p-6 rounded-3xl border border-slate-200 bg-white space-y-4 text-center flex flex-col justify-between">
                <div className="space-y-3">
                  <div
                    onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                    className="h-32 w-32 mx-auto cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  >
                    <img
                      src={getSealUrl(isPrime ? primeSealJpg : basicSealJpg)}
                      alt="Official Seal"
                      className="h-full w-full object-contain drop-shadow-md select-none"
                    />
                  </div>
                  <h4 className="font-display font-bold text-base text-slate-900">
                    {isPrime ? 'Art Student Prime Seal (Active)' : 'Art Student Basic Seal (Default)'}
                  </h4>
                  <p className="text-xs text-slate-600">
                    {isPrime
                      ? 'Issued upon payment of ₹499/year annual plan with official golden insignia.'
                      : 'Assigned automatically upon academic registration for all verified students.'}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSealInspectorModal(isPrime ? 'prime' : 'basic')}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Inspect Full JPEG
                  </button>
                  <a
                    href={isPrime ? primeSealJpg : basicSealJpg}
                    download={isPrime ? 'Student-Prime-Seal.jpg' : 'Student-Basic-Seal.jpg'}
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                    title="Download JPEG"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Card 2: Verified User Badge */}
              <div className="p-6 rounded-3xl border border-slate-200 bg-white space-y-4 text-center flex flex-col justify-between">
                <div className="space-y-3">
                  <div
                    onClick={() => setSealInspectorModal('verified-user')}
                    className="h-32 w-32 mx-auto cursor-pointer transition-transform hover:scale-105 active:scale-95"
                  >
                    <img
                      src={getSealUrl(verifiedJpg)}
                      alt="Verified User Badge"
                      className="h-full w-full object-contain drop-shadow-md select-none"
                    />
                  </div>
                  <h4 className="font-display font-bold text-base text-slate-900">
                    Verified Student Badge
                  </h4>
                  <p className="text-xs text-slate-600">
                    Authenticates verified student enrollment and participation in the Pan-India Academic Network.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSealInspectorModal('verified-user')}
                    className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors cursor-pointer"
                  >
                    Inspect Badge
                  </button>
                  <a
                    href={verifiedJpg}
                    download="Verified-Student-Badge.jpg"
                    className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                    title="Download Badge"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6. MODALS */}

      {/* MODAL 1: HIGH-RESOLUTION SEAL INSPECTOR */}
      {sealInspectorModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSealInspectorModal(null);
          }}
        >
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl text-slate-900 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-indigo-600" />
                <h3 className="font-display font-bold text-base text-slate-900">
                  {sealInspectorModal === 'verified-user' && 'Verified Student Badge (Official JPEG)'}
                  {sealInspectorModal === 'basic' && 'Art Student Basic Seal (Official JPEG)'}
                  {sealInspectorModal === 'prime' && 'Art Student Prime Seal (Official JPEG)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSealInspectorModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="h-64 sm:h-72 w-full flex items-center justify-center p-4 bg-slate-100 rounded-2xl">
              <img
                src={getSealUrl(
                  sealInspectorModal === 'verified-user'
                    ? verifiedJpg
                    : sealInspectorModal === 'prime'
                    ? primeSealJpg
                    : basicSealJpg
                )}
                alt="Seal Preview"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 font-mono flex justify-between">
              <span>Resolution: 1200 × 1200 JPEG</span>
              <span className="font-bold text-emerald-700">✓ Authenticated Asset</span>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <a
                href={
                  sealInspectorModal === 'verified-user'
                    ? verifiedJpg
                    : sealInspectorModal === 'prime'
                    ? primeSealJpg
                    : basicSealJpg
                }
                download="Official-Seal-Asset.jpg"
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Asset</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PRIME PAYMENT CHECKOUT MODAL */}
      {studentPaymentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isProcessingPayment) setStudentPaymentModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-xl rounded-3xl border border-amber-300 bg-white p-6 sm:p-7 shadow-2xl text-slate-900 space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Crown className="h-6 w-6 text-amber-500" />
                <div>
                  <h3 className="font-display font-extrabold text-lg text-slate-900">
                    {paymentSuccess ? 'Student Prime Activated!' : 'Upgrade to Student Prime'}
                  </h3>
                  <p className="text-xs text-amber-800">
                    {paymentSuccess ? 'Payment confirmed · Prime Seal is now active' : 'Complete ₹499 payment to activate Student Prime Seal'}
                  </p>
                </div>
              </div>
              {!isProcessingPayment && (
                <button
                  type="button"
                  onClick={() => setStudentPaymentModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {paymentSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="h-28 w-28 mx-auto rounded-full bg-amber-100 p-2 shadow-lg">
                  <img src={getSealUrl(primeSealJpg)} alt="" className="h-full w-full object-contain" />
                </div>
                <h4 className="font-bold text-lg text-slate-900">🎉 Congratulations! You are now a Prime Student!</h4>
                <p className="text-xs text-slate-600 max-w-md mx-auto">
                  Your profile seal has been upgraded to the <strong>Art Student Prime Seal</strong>. Direct WhatsApp & patron calling are now unlocked.
                </p>
                <button
                  type="button"
                  onClick={() => setStudentPaymentModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
                >
                  Return to Profile
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Method selector */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-2xl border text-left text-xs ${
                      paymentMethod === 'upi' ? 'border-amber-500 bg-amber-50/80 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <Smartphone className="h-4 w-4 text-amber-600 mb-1" />
                    <div>UPI / QR</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-2xl border text-left text-xs ${
                      paymentMethod === 'card' ? 'border-amber-500 bg-amber-50/80 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <CreditCard className="h-4 w-4 text-amber-600 mb-1" />
                    <div>Card</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-3 rounded-2xl border text-left text-xs ${
                      paymentMethod === 'netbanking' ? 'border-amber-500 bg-amber-50/80 font-bold' : 'border-slate-200'
                    }`}
                  >
                    <Building className="h-4 w-4 text-amber-600 mb-1" />
                    <div>Net Banking</div>
                  </button>
                </div>

                {paymentMethod === 'upi' && (
                  <div className="p-3 bg-slate-50 rounded-xl space-y-2 text-xs">
                    <span className="text-slate-600">UPI ID / Virtual Address</span>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs bg-white"
                    />
                  </div>
                )}

                <div className="p-3 bg-slate-50 rounded-xl flex justify-between text-xs font-bold">
                  <span>Total Due Today:</span>
                  <span className="text-amber-700 font-mono text-sm">₹499.00 / yr</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStudentPaymentModalOpen(false)}
                    disabled={isProcessingPayment}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleProcessPayment}
                    disabled={isProcessingPayment}
                    className="flex-2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-md flex items-center justify-center gap-2"
                  >
                    {isProcessingPayment ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>Processing ₹499...</span>
                      </>
                    ) : (
                      <span>Pay ₹499 & Activate Prime Seal</span>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 3: PRIME CONTACT GATE MODAL */}
      {studentPrimeModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setStudentPrimeModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-amber-300 bg-white p-6 shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center gap-3">
              <Crown className="h-6 w-6 text-amber-500" />
              <div>
                <h3 className="font-display font-bold text-base text-slate-900">Direct Contact Locked</h3>
                <p className="text-xs text-amber-800">Direct WhatsApp messaging & phone calls require Student Prime</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upgrading to <strong>Student Prime (₹499/year)</strong> unlocks verified direct WhatsApp contact with campus curators and gallery mentors.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStudentPrimeModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
              >
                Maybe Later
              </button>
              <button
                type="button"
                onClick={() => {
                  setStudentPrimeModalOpen(false);
                  setPaymentSuccess(false);
                  setStudentPaymentModalOpen(true);
                }}
                className="flex-2 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-black shadow-md"
              >
                Upgrade to Prime for ₹499
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: CREATION DETAIL MODAL */}
      {selectedCreation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCreation(null);
          }}
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-2xl space-y-4 p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900">{selectedCreation.title}</h3>
              <button
                type="button"
                onClick={() => setSelectedCreation(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-96 overflow-hidden rounded-2xl bg-slate-100 flex items-center justify-center">
              <img src={selectedCreation.mediaUrl} alt="" className="max-h-96 w-full object-contain" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{selectedCreation.description}</p>
            <div className="flex justify-between items-center text-xs font-mono text-slate-500 pt-2 border-t border-slate-100">
              <span>Category: {selectedCreation.category}</span>
              <span>Medium / Style: {selectedCreation.style}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
