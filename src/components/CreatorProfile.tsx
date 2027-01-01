import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { Suspense, useEffect, useState } from 'react';
import { useApp, PRIME_ANNUAL_PRICE, PRIME_DISPLAY_PRICE } from '../context/AppContext';
import { Creation, Post, CreativeCategory, CreatorProfile as CreatorProfileData } from '../types';
import { MembershipSeal } from './seals/MembershipSeal';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { ArtExplorerProfile } from './ArtExplorerProfile';

const BandProfileLanding = lazyWithRetry(() =>
  import('./BandProfileLanding').then((m) => ({ default: m.BandProfileLanding }))
);
import { ProfileMainCardTitle } from './ProfileMainCardTitle';
import { PhoneAccountLinkCard } from './PhoneAccountLinkCard';
import { getUserPersona } from '../utils/userPersona';
import { getArtistOceanId } from '../utils/artistOceanId';
import {
  Share2,
  User,
  UserPlus,
  UserCheck,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  Heart,
  MessageSquare,
  MessageCircle,
  Play,
  CheckCircle,
  PlusCircle,
  ShieldCheck,
  Users,
  Compass,
  ArrowRight,
  Globe2,
  Music,
  Phone,
  PhoneCall,
  Lock,
  Crown,
  Copy,
  Check,
  X,
  Edit3,
  Save,
  RotateCcw,
  CheckCircle2,
  Palette,
  Plus,
  Mail,
  Crop,
  Building2,
  FolderPlus,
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

interface ArtistCreatorProfileProps {
  creator: CreatorProfileData;
}

const ArtistCreatorProfileView: React.FC<ArtistCreatorProfileProps> = ({ creator }) => {
  const {
    activeProfile,
    isFollowing,
    toggleFollow,
    creations,
    posts,
    socialLinks,
    circles,
    joinedCircleIds,
    joinCircle,
    navigateToCircle,
    setActiveModal,
    setSelectedCreation,
    toggleLikePost,
    toggleLikeCreation,
    likedPostIds,
    likedCreationIds,
    addComment,
    getCreatorNetworks,
    getRegionalCirclesForCreator,
    currentUser,
    setCurrentView,
    showToast,
    upgradeToPrime,
    updateCreatorProfile,
    isViewerPrimeForChat,
    openDirectChatInbox,
    openDirectChatWithUser,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'showcase' | 'posts' | 'networks' | 'circles'>('showcase');
  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});

  const creatorPersona = getUserPersona(creator.userType);
  const isOwnProfile = Boolean(
    currentUser &&
      ((activeProfile?.id && activeProfile.id === creator.id) ||
        (currentUser.profileId && currentUser.profileId === creator.id) ||
        (currentUser.id && creator.userId && currentUser.id === creator.userId))
  );
  const canEditCard1 = Boolean(currentUser) && (isOwnProfile || Boolean(currentUser?.isAdmin));

  const [isEditingCard1, setIsEditingCard1] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: creator.name || '',
    artistName: creator.artistName || creator.name || '',
    bio: creator.bio || '',
    email: creator.email || '',
    mobileNumber: creator.mobileNumber || '',
    primaryCategory: creator.primaryCategory || 'Music',
    artStyle: creator.artStyle || '',
    experienceYears: creator.experienceYears || 1,
    locality: creator.cityVillage || creator.locality || '',
    district: creator.district || '',
    state: creator.state || creator.region || '',
    country: creator.country || 'India',
    profileType: creator.profileType || 'Individual',
    userType: creator.userType || 'Professional Artist',
  });

  const following = currentUser ? isFollowing(creator.id) : false;

  // Filter creator assets
  const creatorCreations = creations.filter((c) => c.creatorId === creator.id);
  const creatorPosts = posts.filter((p) => p.creatorId === creator.id);
  const creatorSocials = socialLinks.filter((s) => s.creatorId === creator.id);
  const creatorNetworks = getCreatorNetworks(creator);

  // Permutation & combination: Every profile created has exactly 3 preseeded circles: country, state, district
  const creatorCircles = getRegionalCirclesForCreator(creator);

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
    : [creator.primaryCategory || 'Music']) as CreativeCategory[];

  const handleAddDiscipline = (discipline: CreativeCategory) => {
    if (currentDisciplines.includes(discipline)) {
      showToast(`${discipline} is already added to your artist profile!`);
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

  const filteredCircles = activeDisciplineFilter === 'all'
    ? creatorCircles
    : creatorCircles.filter((c) => c.category === activeDisciplineFilter);

  // Direct Phone & WhatsApp Prime Gate state
  const [primeGateModalOpen, setPrimeGateModalOpen] = useState(false);
  const [primeGateTrigger, setPrimeGateTrigger] = useState<'whatsapp' | 'phone'>('whatsapp');
  const [copiedPhone, setCopiedPhone] = useState(false);

  const getCreatorMobileNumber = (c: typeof creator): string => {
    if (c.mobileNumber && c.mobileNumber.replace(/\D/g, '').length >= 10) {
      return c.mobileNumber.replace(/\D/g, '').slice(-10);
    }
    const sum = c.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return `98${String(sum * 713).padStart(8, '0').slice(0, 8)}`;
  };

  const creatorMobile = getCreatorMobileNumber(creator);
  const artistOceanId = getArtistOceanId(creator);
  const isPrime = creator.tier === 'prime';
  const viewerIsPrime = activeProfile?.tier === 'prime' || Boolean(currentUser?.isAdmin);
  const isTargetArtistOrStudent = creator.userType === 'Professional Artist' || creator.userType === 'Art Student';
  const canViewFullPhone = Boolean(currentUser) && (
    isOwnProfile ||
    viewerIsPrime ||
    (!isTargetArtistOrStudent)
  );
  const canDirectContactWhatsApp = canViewFullPhone;

  const handleStartEditCard1 = () => {
    setEditFormData({
      name: creator.name || '',
      artistName: creator.artistName || creator.name || '',
      bio: creator.bio || '',
      email: creator.email || '',
      mobileNumber: creator.mobileNumber || creatorMobile || '',
      primaryCategory: creator.primaryCategory || 'Music',
      artStyle: creator.artStyle || '',
      experienceYears: creator.experienceYears || 1,
      locality: creator.cityVillage || creator.locality || '',
      district: creator.district || '',
      state: creator.state || creator.region || '',
      country: creator.country || 'India',
      profileType: creator.profileType || 'Individual',
      userType: (creator.userType === 'Art Student' ? 'Art Student' : 'Professional Artist') as 'Art Student' | 'Professional Artist',
    });
    setIsEditingCard1(true);
  };

  const handleSaveCard1Edits = (e: React.FormEvent) => {
    e.preventDefault();
    updateCreatorProfile(creator.id, {
      ...editFormData,
      cityVillage: editFormData.locality,
      region: editFormData.state,
    });
    setIsEditingCard1(false);
    showToast('Card 1 profile information updated successfully!');
  };

  const handleWhatsAppClick = () => {
    if (!canDirectContactWhatsApp) {
      setPrimeGateTrigger('whatsapp');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading profile to Prime.');
      return;
    }
    const text = encodeURIComponent(`Hi ${creator.artistName}, I saw your profile on Artistocean and would love to connect about your works!`);
    window.open(`https://wa.me/91${creatorMobile}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handlePhoneClick = () => {
    if (!canViewFullPhone) {
      setPrimeGateTrigger('phone');
      setPrimeGateModalOpen(true);
      showToast('Prime Feature: Viewing other creators’ direct phone numbers requires upgrading to Prime.');
      return;
    }
    navigator.clipboard?.writeText(`+91 ${creatorMobile}`);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
    showToast(`Phone number copied: +91 ${creatorMobile.slice(0, 5)} ${creatorMobile.slice(5)}`);
  };

  const handleUpgradeFromGate = () => {
    upgradeToPrime(creator.id);
    setPrimeGateModalOpen(false);
    showToast(`🎉 Congratulations! ${creator.artistName} is upgraded to Prime! Direct WhatsApp & Phone contacts are now unlocked.`);
  };

  const handleOpenFullPrimeModal = () => {
    setPrimeGateModalOpen(false);
    setActiveModal('prime');
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInput[postId];
    if (!text || !text.trim()) return;
    addComment(postId, text);
    setCommentInput({ ...commentInput, [postId]: '' });
  };

  return (
    <div
      className="min-h-screen pb-24 text-neutral-100 transition-colors duration-300"
      style={{ backgroundColor: 'var(--canvas-bg, #002063)' }}
    >
      {/* Profile Header Canvas */}
      <div className="relative border-b border-neutral-855 bg-gradient-to-b from-neutral-900 to-neutral-950 pt-10 pb-8">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            {/* Identity cluster with prominent large profile photo */}
            <div className="flex flex-col sm:flex-row items-start gap-7">
              <div className="relative shrink-0">
                <img
                  src={resolveSafeImageUrl(creator.avatar)}
                  alt={creator.name}
                  className="h-36 w-36 sm:h-44 sm:w-44 rounded-3xl object-cover border-4 border-neutral-700/90 shadow-2xl"
                />
                {/* Visual Seal Emblem on Avatar */}
                <div
                  className="absolute -bottom-3 -right-2 drop-shadow-xl cursor-pointer transition-transform hover:scale-110 active:scale-95"
                  onClick={() => setActiveModal('prime')}
                  title={
                    isPrime
                      ? 'Verified Prime Seal Active · Click to view privileges'
                      : 'Basic Seal (Initial registered plan) · Click to Upgrade to Prime'
                  }
                >
                  <MembershipSeal
                    tier={creator.tier}
                    profileType={creator.profileType}
                    userType={creator.userType}
                    size="sm"
                    interactive={false}
                  />
                </div>
              </div>

              <div className="space-y-2.5 flex-1 min-w-0">
                {/* Card 1 Badge & Edit Button */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-xs font-bold uppercase tracking-wider border shadow-2xs"
                    style={{
                      backgroundColor: creatorPersona.badgeBg,
                      color: creatorPersona.badgeText,
                      borderColor: creatorPersona.badgeBorder,
                    }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: creatorPersona.mainColor }} />
                    Card 1 · Creative Identity & Profile
                  </span>

                  {/* Logged-in user can edit their profile information on Card 1 */}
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
                      className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-xl border shadow-xs transition-all ml-auto cursor-pointer active:scale-95 hover:opacity-90"
                      style={{
                        backgroundColor: creatorPersona.badgeBg,
                        color: creatorPersona.badgeText,
                        borderColor: creatorPersona.badgeBorder,
                      }}
                      title="Edit Profile Information on Card 1"
                    >
                      <Edit3 className="h-3.5 w-3.5" style={{ color: creatorPersona.mainColor }} />
                      <span>{isEditingCard1 ? 'Close Editor' : 'Edit Profile (Card 1)'}</span>
                    </button>
                  )}
                </div>

                {/* Card 1 Editing Mode OR Display Mode */}
                {isEditingCard1 ? (
                  <form
                    onSubmit={handleSaveCard1Edits}
                    className="mt-3 p-4 rounded-2xl border bg-neutral-900/90 shadow-xl space-y-3.5 animate-in fade-in duration-150"
                    style={{ borderColor: creatorPersona.border }}
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                      <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: creatorPersona.mainColor }}>
                        <Edit3 className="h-4 w-4" />
                        <span>Edit Card 1 Profile Information</span>
                      </div>
                      <span
                        className="text-xs font-mono px-2 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: creatorPersona.badgeBg,
                          color: creatorPersona.badgeText,
                          borderColor: creatorPersona.badgeBorder,
                        }}
                      >
                        Logged-In Member
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Artist / Moniker Name</label>
                        <input
                          type="text"
                          value={editFormData.artistName}
                          onChange={(e) => setEditFormData({ ...editFormData, artistName: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Legal Full Name</label>
                        <input
                          type="text"
                          value={editFormData.name}
                          onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Mobile / WhatsApp (+91)</label>
                        <input
                          type="tel"
                          maxLength={16}
                          value={editFormData.mobileNumber}
                          onChange={(e) =>
                            setEditFormData({
                              ...editFormData,
                              mobileNumber: e.target.value.replace(/[^\d+]/g, ''),
                            })
                          }
                          placeholder="9845012345"
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs font-mono font-bold text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      {isOwnProfile && (
                        <div className="sm:col-span-2">
                          <PhoneAccountLinkCard
                            ownerUid={creator.userId}
                            initialMobileNumber={editFormData.mobileNumber || creator.mobileNumber}
                            containerId="ao-creator-profile-phone-link-recaptcha"
                            variant="dark"
                            onLinked={(phoneE164) =>
                              setEditFormData((prev) => ({ ...prev, mobileNumber: phoneE164 }))
                            }
                          />
                        </div>
                      )}

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Email ID</label>
                        <input
                          type="email"
                          value={editFormData.email}
                          onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Primary Discipline</label>
                        <input
                          type="text"
                          value={editFormData.primaryCategory}
                          onChange={(e) => setEditFormData({ ...editFormData, primaryCategory: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Art Style / Genre</label>
                        <input
                          type="text"
                          value={editFormData.artStyle}
                          onChange={(e) => setEditFormData({ ...editFormData, artStyle: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Years of Experience</label>
                        <input
                          type="number"
                          min={0}
                          max={80}
                          value={editFormData.experienceYears}
                          onChange={(e) => setEditFormData({ ...editFormData, experienceYears: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Profile Entity Type</label>
                        <select
                          value={editFormData.profileType}
                          onChange={(e) => setEditFormData({ ...editFormData, profileType: e.target.value as any })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        >
                          <option value="Individual">Individual</option>
                          <option value="Band / Group">Music Band / Ensemble</option>
                          <option value="Art Group">Collective / Troupe</option>
                          <option value="Art School">Art School</option>
                          <option value="Organization">Organization</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">City / Locality</label>
                        <input
                          type="text"
                          value={editFormData.locality}
                          onChange={(e) => setEditFormData({ ...editFormData, locality: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">District</label>
                        <input
                          type="text"
                          value={editFormData.district}
                          onChange={(e) => setEditFormData({ ...editFormData, district: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">State</label>
                        <input
                          type="text"
                          value={editFormData.state}
                          onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-neutral-300 block mb-1">Country</label>
                        <input
                          type="text"
                          value={editFormData.country}
                          onChange={(e) => setEditFormData({ ...editFormData, country: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-neutral-300 block mb-1">Bio & Creative Statement</label>
                      <textarea
                        rows={2}
                        value={editFormData.bio}
                        onChange={(e) => setEditFormData({ ...editFormData, bio: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-neutral-700 bg-neutral-800 text-xs text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/40 focus:border-cyan-500 resize-none"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setIsEditingCard1(false)}
                        className="px-3.5 py-1.5 rounded-xl border border-neutral-700 bg-neutral-800 hover:bg-neutral-750 text-xs font-semibold text-neutral-300 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs shadow-md shadow-cyan-500/20 transition-all flex items-center gap-1.5"
                      >
                        <Save className="h-3.5 w-3.5" />
                        <span>Save Changes to Card 1</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-3">
                      <ProfileMainCardTitle
                        creator={creator}
                        variant="dark"
                      />

                      {/* Official Prime / Basic Seal Medallion applied next to profile */}
                      <div
                        className="inline-flex items-center cursor-pointer transition-transform hover:scale-105 active:scale-95 drop-shadow-md"
                        onClick={() => setActiveModal('prime')}
                        title={
                          isPrime
                            ? 'Artistocean Prime Seal · Verified Prime Artist Plan (Click to view benefits)'
                            : 'Artistocean Basic Seal · Initial Registered Plan (Click to Upgrade to Prime)'
                        }
                      >
                        <MembershipSeal
                          tier={creator.tier}
                          profileType={creator.profileType}
                          userType={creator.userType}
                          size="md"
                          interactive={false}
                        />
                      </div>

                      {/* Verified Artist Badge 🔵 */}
                      {creator.verificationStatus === 'verified' && (
                        <span
                          className="inline-flex items-center gap-1 text-cyan-400 text-sm font-semibold"
                          title="Verified Artist"
                        >
                          <CheckCircle className="h-4 w-4 fill-cyan-400 text-neutral-950" />
                          <span className="text-xs">Verified Artist</span>
                        </span>
                      )}

                      {/* Tier Pill Indicator with Seal Status */}
                      {creator.tier === 'prime' ? (
                        <button
                          type="button"
                          onClick={() => setActiveModal('prime')}
                          className="inline-flex items-center gap-1.5 text-xs text-amber-300 font-extrabold bg-amber-950/80 hover:bg-amber-900 px-3 py-1 rounded-full border border-amber-400/50 shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95"
                          title="Verified Prime Artist Plan Active"
                        >
                          <Sparkles className="h-3 w-3 text-amber-400" />
                          <span>🔵 Prime Seal Active</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveModal('prime')}
                          className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-extrabold bg-emerald-950/80 hover:bg-emerald-900 px-3 py-1 rounded-full border border-emerald-500/50 shadow-xs cursor-pointer transition-all hover:scale-105 active:scale-95"
                          title="Initial Basic Plan · Click to Upgrade to Prime"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                          <span>🟢 Basic Seal · Upgrade to Prime</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(artistOceanId);
                          }
                          showToast(`📋 Copied Artist Ocean ID: ${artistOceanId}`);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-mono font-bold text-cyan-300 bg-cyan-950/80 hover:bg-cyan-900 px-3 py-1 rounded-full border border-cyan-500/50 shadow-xs cursor-pointer transition-all"
                        title="Click to copy permanent Artist Ocean ID"
                      >
                        🆔 {artistOceanId}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="text-sm font-medium text-neutral-300">
                        {creator.name}
                      </span>
                      <span className="text-neutral-500">·</span>
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 shadow-2xs"
                        style={{
                          backgroundColor: creatorPersona.badgeBg,
                          color: creatorPersona.badgeText,
                          borderColor: creatorPersona.badgeBorder,
                        }}
                      >
                        <span>{creatorPersona.icon}</span>
                        <span>{creator.userType || 'Professional Artist'}</span>
                      </span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {creator.profileType === 'Band / Group'
                          ? 'Music Band / Ensemble'
                          : creator.profileType === 'Art Group'
                          ? 'Collective / Troupe'
                          : creator.profileType || (creator.creatorType === 'group' ? 'Music Band / Ensemble' : 'Individual')}
                      </span>
                      <span className="text-neutral-500">·</span>
                      <span className="text-xs text-neutral-300">
                        {creator.primaryCategory}
                        {creator.artStyle && <span className="text-neutral-400"> ({creator.artStyle})</span>}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-neutral-400">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                        <span>
                          {creator.cityVillage || creator.locality}
                          {creator.district ? `, ${creator.district}` : ''}
                          {`, ${creator.state || creator.region}, ${creator.country}`}
                        </span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-neutral-500" />
                        <span>{creator.experienceYears} Years Creative Experience</span>
                      </div>

                      <div>
                        {creator.profileType || (creator.creatorType === 'group'
                          ? `Group: ${creator.groupName || 'Collective'}`
                          : 'Individual Artist')}
                      </div>
                    </div>

                    {/* Quantitative Clean Stats */}
                    <div className="flex items-center gap-6 pt-2 text-xs font-medium text-neutral-400">
                      <div>
                        <span className="font-semibold text-white font-mono tabular-nums">
                          {creator.stats.followersCount}
                        </span>{' '}
                        followers
                      </div>
                      <div>
                        <span className="font-semibold text-white font-mono tabular-nums">
                          {creatorCreations.length}
                        </span>{' '}
                        creations
                      </div>
                      <div>
                        <span className="font-semibold text-white font-mono tabular-nums">
                          {creator.stats.followingCount}
                        </span>{' '}
                        following
                      </div>
                    </div>

                    {/* ONBOARDING CREDENTIALS: CLEAN TABLE OR SIMPLE ALT TEXT METHOD */}
                    <div className="pt-3 border-t border-neutral-800 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 shadow-2xs">
                            <ShieldCheck className="h-3.5 w-3.5" />
                          </span>
                          <span className="font-display font-bold text-white text-xs sm:text-sm">
                            Onboarding Credentials
                          </span>
                          <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-500/40 font-semibold hidden sm:inline-block">
                            ✓ Verified Profile Credentials
                          </span>
                        </div>

                        {/* View mode toggle: Simple Table vs Alt Text Summary */}
                        <div className="flex items-center gap-1 bg-neutral-950 p-0.5 rounded-xl border border-neutral-800 text-xs font-semibold">
                          <button
                            type="button"
                            onClick={() => setCredentialsViewMode('table')}
                            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                              credentialsViewMode === 'table'
                                ? 'bg-neutral-850 text-white shadow-2xs font-bold border border-neutral-700'
                                : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            Table View
                          </button>
                          <button
                            type="button"
                            onClick={() => setCredentialsViewMode('text')}
                            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                              credentialsViewMode === 'text'
                                ? 'bg-neutral-850 text-white shadow-2xs font-bold border border-neutral-700'
                                : 'text-neutral-400 hover:text-white'
                            }`}
                          >
                            Simple Text
                          </button>
                        </div>
                      </div>

                      {/* TABLE VIEW */}
                      {credentialsViewMode === 'table' ? (
                        <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950/70 shadow-2xs">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-neutral-900/90 text-xs font-bold uppercase tracking-wider text-neutral-400 border-b border-neutral-800">
                                <th className="py-2.5 px-3 sm:px-4 font-semibold">Credential Field</th>
                                <th className="py-2.5 px-3 sm:px-4 font-semibold">Registered Value</th>
                                <th className="py-2.5 px-3 sm:px-4 font-semibold text-right">Verification</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-850 text-xs sm:text-xs">
                              <tr className="bg-neutral-900/30 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <User className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Legal Name / Moniker</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-white font-semibold">
                                  {creator.name} {creator.artistName && creator.artistName !== creator.name ? `(Moniker: ${creator.artistName})` : ''}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-emerald-400 font-bold">
                                  ✓ Verified
                                </td>
                              </tr>
                              <tr className="bg-neutral-950/40 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <Palette className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Discipline & Category</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200">
                                  {currentDisciplines.join(', ')}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-cyan-400 font-bold">
                                  ✓ {currentDisciplines.length} Active
                                </td>
                              </tr>
                              <tr className="bg-neutral-900/30 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <Building2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Profile Entity Type</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200">
                                  {creator.profileType || 'Individual'} · {creator.userType || 'Professional Artist'}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-indigo-400 font-bold">
                                  ✓ Registered
                                </td>
                              </tr>
                              <tr className="bg-neutral-950/40 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <Mail className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Registered Email ID</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200 font-mono text-xs">
                                  {creator.email || `${creator.id}@artistocean.com`}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-emerald-400 font-bold">
                                  ✓ OTP Verified
                                </td>
                              </tr>
                              <tr className="bg-neutral-900/30 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <Phone className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Mobile / WhatsApp (+91)</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200 font-mono text-xs">
                                  +91 {creatorMobile.slice(0, 5)} {canViewFullPhone ? creatorMobile.slice(5) : '•••••'}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs">
                                  {canViewFullPhone ? (
                                    <span className="text-emerald-400 font-bold">✓ OTP Verified</span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPrimeGateTrigger('phone');
                                        setPrimeGateModalOpen(true);
                                      }}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer transition-colors shadow-2xs"
                                    >
                                      <Lock className="h-2.5 w-2.5" />
                                      <span>Upgrade to View</span>
                                    </button>
                                  )}
                                </td>
                              </tr>
                              <tr className="bg-neutral-950/40 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Regional Jurisdiction</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200">
                                  {[creator.cityVillage || creator.locality, creator.district, creator.state, creator.country || 'India'].filter(Boolean).join(', ')}
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-indigo-400 font-bold">
                                  ✓ Geo-Mapped
                                </td>
                              </tr>
                              <tr className="bg-neutral-900/30 hover:bg-neutral-850/40 transition-colors">
                                <td className="py-2 px-3 sm:px-4 font-bold text-neutral-300 flex items-center gap-1.5">
                                  <Crop className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                                  <span>Portrait Photo Ratio</span>
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-neutral-200">
                                  1:1 Square Ratio Crop
                                </td>
                                <td className="py-2 px-3 sm:px-4 text-right font-mono text-xs text-emerald-400 font-bold">
                                  ✓ Approved
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        /* SIMPLE TEXT / ALT VIEW METHOD */
                        <div className="p-3.5 rounded-2xl border border-neutral-800 bg-neutral-950/80 font-mono text-xs text-neutral-300 space-y-1.5 shadow-2xs">
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Legal Name / Moniker:</span>
                            <span className="text-white font-semibold">{creator.name} ({creator.artistName || creator.name})</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Creative Disciplines:</span>
                            <span className="text-neutral-200">{currentDisciplines.join(', ')}</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Profile Entity:</span>
                            <span className="text-neutral-200">{creator.profileType || 'Individual'} · {creator.userType || 'Professional Artist'}</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Email ID (OTP Verified):</span>
                            <span className="text-neutral-200">{creator.email || `${creator.id}@artistocean.com`}</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Mobile / WhatsApp:</span>
                            <span className="text-neutral-200">+91 {creatorMobile.slice(0, 5)} {canViewFullPhone ? creatorMobile.slice(5) : '•••••'}</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1 border-b border-neutral-800/80">
                            <span className="font-bold text-neutral-500">Regional Jurisdiction:</span>
                            <span className="text-neutral-200">{[creator.cityVillage || creator.locality, creator.district, creator.state, creator.country || 'India'].filter(Boolean).join(', ')}</span>
                          </div>
                          <div className="flex flex-wrap justify-between py-1">
                            <span className="font-bold text-neutral-500">Portrait Ratio:</span>
                            <span className="text-neutral-200">1:1 Square Crop (Verified)</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* CONSOLIDATED ACTIONS BAR (NO REPETITION) */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {!isOwnProfile ? (
                <>
                  <button
                    onClick={() => toggleFollow(creator.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                      following
                        ? 'border border-neutral-700 bg-neutral-800 text-white hover:bg-neutral-750'
                        : 'bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-lg hover:shadow-cyan-500/20'
                    }`}
                  >
                    {following ? (
                      <>
                        <UserCheck className="h-4 w-4" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-black hover:bg-cyan-400 transition-colors"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>+ Add Creation</span>
                  </button>

                  {creator.tier === 'basic' && (
                    <button
                      onClick={() => setActiveModal('prime')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                      <span>Upgrade to Prime</span>
                    </button>
                  )}

                  {creator.verificationStatus === 'none' && (
                    <button
                      onClick={() => setActiveModal('verification')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-xs font-semibold text-neutral-300 hover:text-white hover:border-neutral-600 transition-colors"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                      <span>Get Verified</span>
                    </button>
                  )}
                </>
              )}

              <button
                onClick={() => setActiveModal('share-profile')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2.5 text-xs font-semibold text-neutral-300 hover:border-neutral-700 hover:bg-neutral-850 hover:text-white transition-colors"
              >
                <Share2 className="h-4 w-4 text-neutral-400" />
                <span>Share</span>
              </button>

              {/* WhatsApp Message Trigger */}
              <button
                type="button"
                onClick={handleWhatsAppClick}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-[0.98] cursor-pointer ${
                  canDirectContactWhatsApp
                    ? 'border border-emerald-500/60 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 hover:text-emerald-200'
                    : 'border border-neutral-700 bg-neutral-900/90 hover:bg-neutral-850 hover:border-neutral-600 text-neutral-300'
                }`}
                title={
                  isOwnProfile
                    ? `Your WhatsApp: +91 ${creatorMobile.slice(0, 5)} ${creatorMobile.slice(5)} (Verified)`
                    : canDirectContactWhatsApp
                    ? `Message on WhatsApp (+91 ${creatorMobile.slice(0, 5)} ${creatorMobile.slice(5)})`
                    : 'Direct WhatsApp Contact (Prime Upgrade Needed)'
                }
              >
                <WhatsAppIcon className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>WhatsApp</span>
                {canDirectContactWhatsApp ? (
                  <span className="font-mono text-xs font-semibold text-emerald-300">
                    +91 {creatorMobile.slice(0, 5)} {creatorMobile.slice(5)}
                  </span>
                ) : (
                  <>
                    <span className="font-mono text-xs text-neutral-400">
                      +91 {creatorMobile.slice(0, 5)} •••••
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      <Lock className="h-2.5 w-2.5" />
                      Prime
                    </span>
                  </>
                )}
              </button>

              {/* Direct User-to-User Chat Trigger (Prime Feature) */}
              <button
                type="button"
                onClick={() => {
                  if (isOwnProfile) {
                    openDirectChatInbox();
                  } else {
                    openDirectChatWithUser(creator.id);
                  }
                }}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shadow-sm active:scale-[0.98] cursor-pointer ${
                  isViewerPrimeForChat
                    ? 'border border-cyan-500/60 bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-200 hover:text-white'
                    : 'border border-neutral-700 bg-neutral-900/90 hover:bg-neutral-850 hover:border-neutral-600 text-neutral-300'
                }`}
                title={
                  isViewerPrimeForChat
                    ? isOwnProfile
                      ? 'Open your Direct Chat Inbox'
                      : `Chat directly with ${creator.artistName || creator.name}`
                    : 'Prime Feature: Direct Chat requires an active Prime subscription'
                }
              >
                <MessageCircle className="h-4 w-4 text-cyan-400 shrink-0" />
                <span>{isOwnProfile ? 'Chat Inbox' : 'Chat'}</span>
                {!isViewerPrimeForChat && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Lock className="h-2.5 w-2.5" />
                    Prime
                  </span>
                )}
              </button>

              {/* Phone Number Trigger */}
              <button
                type="button"
                onClick={handlePhoneClick}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                  canViewFullPhone
                    ? 'border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300'
                    : 'border-neutral-700 bg-neutral-900/90 hover:bg-neutral-850 hover:border-neutral-600 text-neutral-300'
                }`}
                title={
                  isOwnProfile
                    ? 'Your Phone Number · Click to copy'
                    : canViewFullPhone
                    ? 'Click to copy verified phone number'
                    : 'Phone Number (Prime Upgrade Needed)'
                }
              >
                <Phone className={`h-3.5 w-3.5 ${canViewFullPhone ? 'text-cyan-400' : 'text-neutral-400'}`} />
                <span className="font-mono text-xs font-bold">
                  {canViewFullPhone
                    ? `+91 ${creatorMobile.slice(0, 5)} ${creatorMobile.slice(5)}`
                    : `+91 ${creatorMobile.slice(0, 5)} •••••`}
                </span>
                {canViewFullPhone ? (
                  copiedPhone ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3 text-neutral-400 opacity-60" />
                  )
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Lock className="h-2.5 w-2.5" />
                    Prime
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* PROMINENT PRIME MEMBERSHIP DETAILS & PRIVILEGES SECTION (CLEAN & NON-REPETITIVE) */}
          <div className="mt-6 rounded-3xl border border-neutral-800 bg-gradient-to-br from-neutral-900 via-neutral-900/95 to-neutral-950 p-5 sm:p-6 backdrop-blur-md relative overflow-hidden shadow-2xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-5 border-b border-neutral-800/80">
              <div className="flex items-center gap-4">
                <div
                  className="cursor-pointer transition-transform hover:scale-105 active:scale-95 shrink-0 drop-shadow-xl"
                  onClick={() => setActiveModal('prime')}
                  title={isPrime ? 'Artistocean Prime Seal' : 'Artistocean Basic Seal · Click to Upgrade'}
                >
                  <MembershipSeal
                    tier={creator.tier}
                    profileType={creator.profileType}
                    userType={creator.userType}
                    size="lg"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-sm sm:text-base font-display font-extrabold uppercase tracking-wider text-white">
                      Prime Membership Details & Privileges
                    </h3>
                    {isPrime ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-500/15 px-3 py-1 rounded-full border border-amber-500/40 shadow-xs">
                        <Sparkles className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                        <span>🔵 Prime Seal Active</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/40 shadow-xs">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        <span>🟢 Basic Seal Active</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-300 max-w-2xl leading-relaxed">
                    {isPrime
                      ? `Verified Prime Plan is active for ${creator.artistName || creator.name}. Direct WhatsApp patron inquiries, unmasked direct calling, 0% platform commission, priority directory ranking, and your verified Prime Seal are unlocked.`
                      : `Your profile is registered in the Basic Plan. Upgrade to Prime to unlock direct WhatsApp patron inquiries, unmasked phone calling, priority ranking in city & national feeds, and the verified Prime Seal.`}
                  </p>
                </div>
              </div>

              {/* Prime Action CTA */}
              <div className="shrink-0 flex items-center gap-2">
                {isPrime ? (
                  <button
                    type="button"
                    onClick={() => setActiveModal('prime')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-500/50 bg-amber-500/15 text-amber-300 text-xs font-bold shadow-xs hover:bg-amber-500/25 transition-all cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <span>Prime Plan Active</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleUpgradeFromGate}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-neutral-950 px-5 py-3 text-xs font-black shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                  >
                    <Crown className="h-4 w-4 fill-neutral-950" />
                    <span>Upgrade to Prime · ₹{PRIME_ANNUAL_PRICE}/yr</span>
                    <span className="line-through opacity-70 font-normal">₹{PRIME_DISPLAY_PRICE}</span>
                  </button>
                )}
              </div>
            </div>

            {/* 6 Prime Feature Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
                    <span>Direct WhatsApp Chat</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-emerald-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Direct patron WhatsApp inquiries for commissions, gigs, and art acquisitions.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-cyan-500/40 bg-cyan-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <Phone className="h-4 w-4 text-cyan-400" />
                    <span>Unmasked Phone Line</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-cyan-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Patrons and event curators can call your direct line without platform intermediaries.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-amber-500/40 bg-amber-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <Sparkles className="h-4 w-4 text-amber-400" />
                    <span>🔵 Prime Seal & Vanity URL</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-amber-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Prominent Prime Seal verified badge and clean custom vanity link for your brand.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-amber-500/40 bg-amber-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <Compass className="h-4 w-4 text-amber-400" />
                    <span>Priority Search Ranking</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-amber-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Ranked at the top of city, regional circles, and national artist directories.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-emerald-500/40 bg-emerald-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <ShieldCheck className="h-4 w-4 text-emerald-400" />
                    <span>0% Platform Commission</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-emerald-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Keep 100% of all direct patron contracts, performance fees, and sponsorships.
                </p>
              </div>

              <div className={`p-3.5 rounded-2xl border transition-colors ${isPrime ? 'border-violet-500/40 bg-violet-950/20' : 'border-neutral-800 bg-neutral-950/60'}`}>
                <div className="flex items-center justify-between font-bold text-neutral-200 mb-1">
                  <span className="flex items-center gap-1.5 text-xs">
                    <PlusCircle className="h-4 w-4 text-violet-400" />
                    <span>Unlimited Guild Circles</span>
                  </span>
                  {isPrime ? <Check className="h-4 w-4 text-violet-400 stroke-[3]" /> : <Lock className="h-3.5 w-3.5 text-amber-400" />}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  Unlimited art discipline affiliations, curated circles, and multimedia discographies.
                </p>
              </div>
            </div>
          </div>

          {/* Social Links Row */}
          {creatorSocials.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-neutral-850">
              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Connect:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {creatorSocials.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/90 px-3 py-1 text-xs font-medium text-neutral-300 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors"
                  >
                    <span className="capitalize">{link.platform}</span>
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* About Creator Bio */}
          <div className="mt-6 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1">
              About
            </h2>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {creator.bio}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs Navigation (Desktop only) */}
      <div className="hidden md:block border-b border-neutral-850 bg-neutral-950/70 backdrop-blur-sm sticky top-[100px] sm:top-[104px] z-30">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12">
          <div className="flex items-center gap-2 py-3 overflow-x-auto">
            <button
              onClick={() => setActiveTab('showcase')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'showcase'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>🎨 Showcase</span>
              <span className="text-neutral-500 font-mono">({creatorCreations.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('posts')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'posts'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>📝 Posts</span>
              <span className="text-neutral-500 font-mono">({creatorPosts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('networks')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'networks'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>🌍 Networks</span>
              <span className="text-neutral-500 font-mono">({creatorNetworks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('circles')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'circles'
                  ? 'bg-neutral-800 text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <span>⭕ Circles</span>
              <span className="text-neutral-500 font-mono">({creatorCircles.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Sections */}
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-8">
        {/* TAB 1: 🎨 SHOWCASE */}
        {activeTab === 'showcase' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  Creator Showcase
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Permanent collection of original works and releases
                </p>
              </div>

              {isOwnProfile && (
                <button
                  onClick={() => setActiveModal('create-creation')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-neutral-200 hover:border-cyan-500/50 hover:text-cyan-300"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-cyan-400" />
                  <span>Add Work</span>
                </button>
              )}
            </div>

            {creatorCreations.length === 0 ? (
              <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-12 text-center">
                <Music className="mx-auto h-10 w-10 text-neutral-600 mb-3" />
                <h4 className="font-display text-base font-bold text-white">
                  No creations in showcase yet
                </h4>
                <p className="text-xs text-neutral-400 mt-1 max-w-sm mx-auto">
                  {isOwnProfile
                    ? 'Publish your first signature piece to showcase your work to creators worldwide.'
                    : 'This creator has not published showcase items yet.'}
                </p>
                {isOwnProfile && (
                  <button
                    onClick={() => setActiveModal('create-creation')}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-black"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Upload First Creation</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {creatorCreations.map((work) => {
                  const isLiked = likedCreationIds.includes(work.id);
                  return (
                    <div
                      key={work.id}
                      className="group flex flex-col justify-between rounded-2xl border border-neutral-850 bg-neutral-900/80 overflow-hidden hover:border-neutral-700 transition-all hover:shadow-xl"
                    >
                      <div
                        onClick={() => setSelectedCreation(work)}
                        className="cursor-pointer relative aspect-video w-full overflow-hidden bg-neutral-950"
                      >
                        <img
                          src={resolveSafeImageUrl(work.mediaUrl)}
                          alt={work.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                        {work.category === 'Music' && (
                          <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-cyan-500/90 px-3 py-1 text-xs font-bold text-black backdrop-blur-sm">
                            <Play className="h-3 w-3 fill-black" />
                            <span>Play Demo</span>
                          </div>
                        )}

                        <span className="absolute top-3 right-3 rounded-md bg-black/60 px-2 py-0.5 text-xs font-mono text-neutral-300 backdrop-blur-sm">
                          {work.year}
                        </span>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                            <span>{work.category}</span>
                            <span>·</span>
                            <span>{work.style}</span>
                          </div>

                          <h4
                            onClick={() => setSelectedCreation(work)}
                            className="font-display font-bold text-white text-base hover:text-cyan-400 transition-colors cursor-pointer"
                          >
                            {work.title}
                          </h4>

                          <p className="mt-2 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                            {work.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-neutral-850 flex items-center justify-between text-xs text-neutral-400">
                          <button
                            onClick={() => toggleLikeCreation(work.id)}
                            className={`flex items-center gap-1.5 transition-colors ${
                              isLiked ? 'text-rose-400' : 'hover:text-white'
                            }`}
                          >
                            <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-400' : ''}`} />
                            <span className="font-mono tabular-nums">{work.likesCount}</span>
                          </button>

                          {work.externalUrl && (
                            <a
                              href={work.externalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1 text-cyan-400 hover:underline"
                            >
                              <span>Stream</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 📝 POSTS */}
        {activeTab === 'posts' && (
          <div className="max-w-2xl mx-auto space-y-6">

            {creatorPosts.length === 0 ? (
              <div className="rounded-2xl border border-neutral-850 bg-neutral-900/40 p-12 text-center">
                <p className="text-sm text-neutral-400">No posts from this creator yet.</p>
              </div>
            ) : (
              creatorPosts.map((post) => {
                const isLiked = likedPostIds.includes(post.id);
                const linkedCreation = creations.find((c) => c.id === post.creationId);

                return (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 space-y-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={resolveSafeImageUrl(creator.avatar)}
                        alt={creator.name}
                        className="h-14 w-14 rounded-2xl object-cover border-2 border-neutral-700 shadow-md shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-display font-bold text-white text-sm">{creator.artistName}</span>
                          {creator.verificationStatus === 'verified' && (
                            <span className="text-cyan-400 text-xs">🔵</span>
                          )}
                        </div>
                        <span className="text-xs text-neutral-400">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-neutral-200 leading-relaxed">
                      {post.text}
                    </p>

                    {/* Linked Creation Card Preview */}
                    {linkedCreation && (
                      <div
                        onClick={() => setSelectedCreation(linkedCreation)}
                        className="cursor-pointer flex items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-3 hover:border-cyan-500/40 transition-colors"
                      >
                        <img
                          src={resolveSafeImageUrl(linkedCreation.mediaUrl)}
                          alt={linkedCreation.title}
                          className="h-14 w-14 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-cyan-400 font-semibold uppercase">
                            Featured Creation
                          </span>
                          <h5 className="font-display font-bold text-white text-xs truncate">
                            {linkedCreation.title}
                          </h5>
                          <span className="text-xs text-neutral-400">
                            {linkedCreation.style} · {linkedCreation.year}
                          </span>
                        </div>
                        <Play className="h-5 w-5 text-cyan-400" />
                      </div>
                    )}

                    {post.mediaUrl && !linkedCreation && (
                      <div className="rounded-xl overflow-hidden border border-neutral-800">
                        <img src={resolveSafeImageUrl(post.mediaUrl)} alt="Post attachment" className="w-full max-h-96 object-cover" />
                      </div>
                    )}

                    {/* Interaction Buttons */}
                    <div className="flex items-center gap-6 pt-2 border-t border-neutral-850 text-xs text-neutral-400">
                      <button
                        onClick={() => toggleLikePost(post.id)}
                        className={`flex items-center gap-1.5 transition-colors ${
                          isLiked ? 'text-rose-400 font-semibold' : 'hover:text-white'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-400' : ''}`} />
                        <span className="font-mono tabular-nums">{post.likesCount}</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <MessageSquare className="h-4 w-4" />
                        <span className="font-mono tabular-nums">{post.commentsCount}</span>
                      </div>
                    </div>

                    {/* Comments list */}
                    {post.comments && post.comments.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-neutral-850/60">
                        {post.comments.map((comment) => (
                          <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                            <img
                              src={resolveSafeImageUrl(comment.userAvatar)}
                              alt={comment.userName}
                              className="h-6 w-6 rounded-md object-cover mt-0.5"
                            />
                            <div className="bg-neutral-950 rounded-xl px-3 py-2 flex-1">
                              <span className="font-semibold text-white mr-2">{comment.userName}</span>
                              <span className="text-neutral-300">{comment.text}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Comment input */}
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={commentInput[post.id] || ''}
                        onChange={(e) =>
                          setCommentInput({ ...commentInput, [post.id]: e.target.value })
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommentSubmit(post.id);
                        }}
                        placeholder="Write a comment..."
                        className="flex-1 rounded-xl border border-neutral-800 bg-neutral-950 px-3 py-1.5 text-xs text-white placeholder-neutral-500 focus:border-cyan-500 focus:outline-none"
                      />
                      <button
                        onClick={() => handleCommentSubmit(post.id)}
                        className="rounded-xl bg-neutral-800 px-3 py-1.5 text-xs font-semibold text-neutral-200 hover:bg-neutral-700"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: 🌍 NETWORKS */}
        {activeTab === 'networks' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                Geographic & Genre Networks
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">
                Automatically mapped administrative hierarchy and genre affiliations
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {creatorNetworks.map((net) => (
                <div
                  key={net.id}
                  className="rounded-2xl border border-neutral-850 bg-neutral-900/80 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 text-xs font-mono uppercase text-cyan-400">
                        <Globe2 className="h-3.5 w-3.5" />
                        {net.level} Level Network
                      </span>
                      <span className="text-xs font-mono text-neutral-400">
                        {net.creatorCount.toLocaleString()} creators
                      </span>
                    </div>

                    <h4 className="font-display text-lg font-bold text-white">
                      {net.name}
                    </h4>
                    <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
                      {net.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-neutral-850 flex items-center justify-between text-xs">
                    <span className="text-neutral-500">
                      Category: {net.category}
                    </span>
                    <button
                      onClick={() => setActiveTab('showcase')}
                      className="text-cyan-400 font-medium hover:underline flex items-center gap-1"
                    >
                      <span>Explore Network</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: ⭕ CIRCLES & ART DISCIPLINES */}
        {activeTab === 'circles' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-xl font-bold text-white">
                    Assigned Regional Circles ({creatorCircles.length})
                  </h3>
                  <span className="text-xs font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-full border border-cyan-500/30 font-semibold">
                    {currentDisciplines.length} Disciplines
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Hierarchical location circles (Country · State · District) auto-generated for each art discipline
                </p>
              </div>

              {/* + Add Additional Art Discipline Button */}
              <button
                type="button"
                onClick={() => setAddDisciplineModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold shadow-md shadow-violet-950/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer self-start sm:self-auto"
                title="Add another Art Discipline to receive 3 new regional circles"
              >
                <Plus className="h-4 w-4 stroke-[3]" />
                <span>+ Add Art Discipline</span>
              </button>
            </div>

            {/* Art Disciplines Filter & Management Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
              <button
                type="button"
                onClick={() => setActiveDisciplineFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeDisciplineFilter === 'all'
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                    : 'bg-neutral-900 text-neutral-300 hover:bg-neutral-800 border border-neutral-800'
                }`}
              >
                All Circles ({creatorCircles.length})
              </button>

              {currentDisciplines.map((cat) => {
                const isSelected = activeDisciplineFilter === cat;
                const count = creatorCircles.filter((c) => c.category === cat).length || 3;
                return (
                  <div
                    key={cat}
                    className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'border-violet-500 bg-violet-950/50 text-violet-200 font-bold shadow-sm'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-700'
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
                        className="h-4 w-4 rounded-full hover:bg-red-500/20 hover:text-red-400 text-neutral-500 flex items-center justify-center text-xs cursor-pointer"
                        title={`Remove ${cat} discipline`}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCircles.map((circle) => {
                const isMember = joinedCircleIds.includes(circle.id);
                return (
                  <div
                    key={circle.id}
                    className="group rounded-2xl border border-neutral-850 bg-neutral-900/80 overflow-hidden flex flex-col justify-between hover:border-neutral-700 transition-all shadow-md hover:shadow-xl"
                  >
                    <div
                      onClick={() => navigateToCircle(circle.id, circle)}
                      className="cursor-pointer relative h-32 w-full bg-neutral-950 overflow-hidden"
                    >
                      <img
                        src={resolveSafeImageUrl(circle.coverImage)}
                        alt={circle.name}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent" />
                      <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                        {circle.category && (
                          <span className="text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-md font-semibold backdrop-blur-md bg-neutral-900/80 text-neutral-300 border border-neutral-700">
                            {circle.category}
                          </span>
                        )}
                        <span
                          className={`text-xs font-mono uppercase tracking-wider px-2 py-0.5 rounded-md font-semibold backdrop-blur-md ${
                            circle.levelLabel === 'India (Default)' || circle.hierarchyLevel === 'country'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : circle.levelLabel === 'State Circle' || circle.hierarchyLevel === 'state'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                          }`}
                        >
                          {circle.levelLabel || (circle.hierarchyLevel === 'country' ? 'India' : circle.hierarchyLevel === 'state' ? 'State' : 'District')}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-4 flex items-center gap-1 text-xs text-cyan-300 font-semibold">
                        <Users className="h-3.5 w-3.5" />
                        <span>{circle.memberCount.toLocaleString()} creators</span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h4
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="font-display font-bold text-white text-base hover:text-cyan-400 transition-colors cursor-pointer"
                        >
                          {circle.name}
                        </h4>
                        <p className="mt-1.5 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                          {circle.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-neutral-850">
                        <button
                          onClick={() => navigateToCircle(circle.id, circle)}
                          className="w-full py-2 px-3 rounded-xl bg-neutral-800/80 hover:bg-cyan-500 hover:text-black text-neutral-200 border border-neutral-750 hover:border-cyan-400 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <span>Explore Circle & Contents</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ============================================================== */}
      {/* PRIME UPGRADE GATE MODAL (WhatsApp & Phone Block)              */}
      {/* ============================================================== */}
      {primeGateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPrimeGateModalOpen(false);
          }}
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-amber-500/40 bg-gradient-to-b from-[#181a24] to-[#0f1118] p-6 sm:p-7 shadow-2xl text-white my-6 space-y-5">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-neutral-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-neutral-950 shadow-lg shadow-amber-500/20">
                  <Crown className="h-6 w-6 fill-neutral-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base sm:text-lg text-white">
                      Upgrade to Prime to Unlock Direct Contact
                    </h3>
                  </div>
                  <p className="text-xs text-amber-300/80 font-medium">
                    {primeGateTrigger === 'whatsapp'
                      ? 'Direct WhatsApp Messaging is locked on Basic Tier'
                      : 'Verified Direct Phone Number is locked on Basic Tier'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPrimeGateModalOpen(false)}
                className="rounded-xl p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Explanation Banner */}
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span>Prime Exclusive Feature</span>
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Direct WhatsApp messaging and unmasked verified phone lines are exclusive to <strong>Artistocean Prime</strong>.
                This maintains artist privacy, prevents automated spam, and guarantees high-intent commission & booking discussions.
              </p>
            </div>

            {/* Feature Perks Grid */}
            <div className="space-y-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block">
                What Prime Unlocks:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/80 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
                    <WhatsAppIcon className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-white">Direct WhatsApp</strong>
                    <span className="text-xs text-neutral-400">1-on-1 instant mobile messaging with the artist</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/80 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-white">Direct Phone Calls</strong>
                    <span className="text-xs text-neutral-400">Unmasked verified phone number for urgent booking</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/80 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
                    <Crown className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-white">Direct Bookings</strong>
                    <span className="text-xs text-neutral-400">0% platform commission on direct contracts</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-neutral-800 bg-neutral-900/80 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <strong className="block text-white">Verified Patron Seal</strong>
                    <span className="text-xs text-neutral-400">Priority inbox routing and trust verification</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleUpgradeFromGate}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 px-5 py-3 text-xs sm:text-sm font-bold text-neutral-950 transition-all shadow-lg shadow-amber-500/25 active:scale-[0.98] cursor-pointer"
              >
                <Sparkles className="h-4 w-4 fill-neutral-950" />
                <span>Upgrade Profile to Prime for ₹{PRIME_ANNUAL_PRICE}/year</span>
                <span className="line-through opacity-70 font-normal text-xs">₹{PRIME_DISPLAY_PRICE}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenFullPrimeModal}
                  className="flex-1 py-2.5 text-xs font-semibold rounded-xl border border-neutral-800 text-neutral-300 hover:bg-neutral-850 hover:text-white transition-colors cursor-pointer"
                >
                  View All Prime Benefits
                </button>
                <button
                  type="button"
                  onClick={() => setPrimeGateModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL: ADD ADDITIONAL ART DISCIPLINE (Auto-creates 3 circles) */}
      {/* ============================================================== */}
      {addDisciplineModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-3xl border border-neutral-800 bg-neutral-900 p-6 sm:p-7 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-500/20 text-violet-400 shadow-2xs">
                  <Palette className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Add Art Discipline
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Select a cultural discipline to automatically assign 3 new regional circles
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAddDisciplineModalOpen(false)}
                className="rounded-xl p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 block">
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
                          ? 'border-neutral-800 bg-neutral-950/60 text-neutral-500 cursor-not-allowed opacity-60'
                          : 'border-neutral-800 hover:border-violet-500 hover:bg-violet-950/30 hover:shadow-xs text-neutral-200 cursor-pointer active:scale-[0.98]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <span className="font-bold text-xs block text-white">
                          {discipline}
                        </span>
                        <span className="text-xs text-neutral-400 block">
                          +3 Regional Circles
                        </span>
                      </div>
                      {alreadyAdded ? (
                        <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                          Added
                        </span>
                      ) : (
                        <div className="flex items-center justify-center h-6 w-6 rounded-lg bg-violet-500/20 text-violet-400 shadow-2xs">
                          <Plus className="h-3.5 w-3.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
              <span className="text-xs text-neutral-400">
                Currently assigned: <strong className="text-white">{currentDisciplines.length} disciplines</strong> ({creatorCircles.length} circles)
              </span>
              <button
                type="button"
                onClick={() => setAddDisciplineModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-neutral-700 text-xs font-semibold text-neutral-300 hover:bg-neutral-800 cursor-pointer"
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

export const CreatorProfile: React.FC = () => {
  const {
    creators,
    selectedCreatorId,
    activeProfile,
    setActiveModal,
    isAdmin,
    currentUser,
    setCurrentView,
    firebaseAuthReady,
  } = useApp();

  const [waitTimedOut, setWaitTimedOut] = useState(false);

  const normalizedUserEmail = (currentUser?.email || '').trim().toLowerCase();
  const isTargetingOwnProfile = Boolean(
    currentUser &&
      selectedCreatorId &&
      (selectedCreatorId === currentUser.profileId || selectedCreatorId === activeProfile?.id)
  );

  const matchedSelectedCreator = selectedCreatorId
    ? creators.find((c) => c.id === selectedCreatorId) ||
      (activeProfile && (activeProfile.id === selectedCreatorId || isTargetingOwnProfile)
        ? activeProfile
        : undefined) ||
      (isTargetingOwnProfile && currentUser
        ? creators.find(
            (c) =>
              (currentUser.id && c.userId === currentUser.id) ||
              (normalizedUserEmail &&
                c.email &&
                c.email.trim().toLowerCase() === normalizedUserEmail)
          )
        : undefined)
    : undefined;

  const shouldBrieflyWaitForSync = Boolean(
    !matchedSelectedCreator &&
      !activeProfile &&
      !waitTimedOut &&
      ((isTargetingOwnProfile && (!firebaseAuthReady || creators.length === 0)) ||
        (!firebaseAuthReady && creators.length === 0))
  );

  useEffect(() => {
    if (!shouldBrieflyWaitForSync) {
      setWaitTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setWaitTimedOut(true);
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [shouldBrieflyWaitForSync, selectedCreatorId]);

  const creator = selectedCreatorId
    ? matchedSelectedCreator ||
      (shouldBrieflyWaitForSync
        ? undefined
        : activeProfile || (isAdmin || !isTargetingOwnProfile ? creators[0] : undefined))
    : activeProfile || creators[0];

  if (shouldBrieflyWaitForSync) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-8 text-xs font-medium text-slate-500">
        Loading your profile...
      </div>
    );
  }

  if (creator?.isSuspended && !isAdmin && !currentUser?.isAdmin) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-12 text-center max-w-2xl mx-auto">
        <div className="w-full rounded-2xl border border-stone-200 bg-white p-8 text-slate-900 shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 border border-amber-200 text-amber-700 mb-4">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Profile Unavailable</h2>
          <p className="text-sm text-slate-600 mb-6">
            This creator profile has been suspended by an administrator and is currently unavailable for public viewing.
          </p>
          <button
            type="button"
            onClick={() => setCurrentView('discover')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1E38] hover:bg-[#132E52] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <Compass className="h-4 w-4" />
            <span>Explore Active Artists</span>
          </button>
        </div>
      </div>
    );
  }

  // If no creator exists in the application yet, show clean recreate and test console
  if (!creator) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12 text-center max-w-4xl mx-auto">
        <div className="w-full rounded-3xl border border-slate-200/80 bg-white/95 shadow-xl shadow-slate-200/60 p-6 sm:p-10 text-slate-900 transition-all">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 text-white shadow-lg shadow-cyan-600/30 mb-5">
            <Sparkles className="h-8 w-8" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold mb-3">
            <span className="h-2 w-2 rounded-full bg-cyan-500 animate-pulse" />
            Empty State · Ready for Registration
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-2">
            No Profiles Registered Yet
          </h2>
          <p className="text-slate-600 text-xs sm:text-sm max-w-lg mx-auto mb-8 leading-relaxed">
            The workspace is completely empty. Register your first profile—Individual, Collective / Troupe, Art School, Organization, Public Figure, or Music Band—to test onboarding and profile flows one by one.
          </p>

          {/* Primary Action: Full Custom Profile Creation */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => setActiveModal('onboarding')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-6 py-3 text-xs sm:text-sm font-bold text-white transition-all shadow-md shadow-cyan-600/25 active:scale-95 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>Create New User &amp; Profile</span>
            </button>

            <button
              onClick={() => setActiveModal('login')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-5 py-3 text-xs sm:text-sm font-semibold text-slate-800 transition-all shadow-xs cursor-pointer"
            >
              <Phone className="h-4 w-4 text-slate-600" />
              <span>Sign In via Mobile OTP</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (creator.profileType === 'Music Band / Ensemble' || Boolean(creator.bandDetails)) {
    return (
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center p-8 text-xs font-medium text-slate-500">
            Loading band profile...
          </div>
        }
      >
        <BandProfileLanding key={creator.id} creator={creator} />
      </Suspense>
    );
  }

  return <ArtExplorerProfile key={creator.id} creator={creator} />;
};
