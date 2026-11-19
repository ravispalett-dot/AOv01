import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory, UserType, ProfileType, CreatorProfile } from '../types';
import { INDIA_STATES_DATA, ALL_INDIAN_STATES } from '../data/indiaLocations';
import {
  ART_DISCIPLINES,
  USER_TYPES,
  PROFILE_TYPES,
} from './OnboardingModal';
import {
  Search,
  MapPin,
  Compass,
  ArrowRight,
  X,
  SlidersHorizontal,
  LayoutGrid,
  List,
  RotateCcw,
  CheckCircle2,
  Star,
  Users,
  Building2,
  User,
  GraduationCap,
  Award,
  Filter,
  Check,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { getUserPersona } from '../utils/userPersona';
import { getArtistOceanId } from '../utils/artistOceanId';

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.81 2.42a8.204 8.204 0 0 1 2.41 5.82c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.39-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.216 8.216 0 0 1-1.23-4.38c0-4.54 3.7-8.24 8.24-8.24m-4.51 2.99c-.16 0-.35.06-.54.22-.2.17-.75.73-.75 1.78 0 1.07.77 2.1 88 2.25.12.16 1.48 2.25 3.58 3.16.5.22.89.36 1.2.46.5.17.96.14 1.32.08.4-.07 1.26-.51 1.44-1 .18-.5.18-.93.13-1.02-.05-.09-.18-.14-.38-.24s-1.26-.62-1.45-.69c-.2-.07-.34-.11-.48.11-.14.22-.56.69-.69.84-.13.15-.26.17-.46.07-.2-.1-.84-.31-1.6-1.0-.59-.53-1-1.18-1.12-1.38-.12-.2-.01-.31.09-.41.1-.1.22-.26.33-.39.11-.13.15-.22.22-.37.07-.15.03-.28-.02-.39-.06-.11-.48-1.16-.66-1.59-.17-.42-.35-.36-.48-.37h-.41z" />
  </svg>
);

type SortOption = 'popular' | 'newest' | 'experience' | 'name';
type ViewMode = 'grid' | 'list';

const getCreatorAoId = getArtistOceanId;

export const DiscoverView: React.FC = () => {
  const {
    creators,
    creations,
    navigateToProfile,
    navigateToPublicProfile,
    isFollowing,
    toggleFollow,
    followedCreatorIds,
    wallSearchQuery,
    setWallSearchQuery,
    setActiveModal,
    currentUser,
    activeProfile,
    isArtExplorer,
    showToast,
    switchUserPersona,
  } = useApp();

  const persona = getUserPersona(activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : (currentUser ? 'Professional Artist' : null)));

  // Standardize Artist Explorer page to always be in lighter theme across all types of users
  const isLightMode = true;

  // STRICT RESTRICTION: Explore Artists Page strictly restricts all other user types to ONLY show Individual "Professional Artists"
  const professionalArtists = useMemo(() => {
    return creators.filter(
      (c) =>
        c.userType === 'Professional Artist' &&
        c.profileType !== 'Music Band / Ensemble' &&
        !c.bandDetails
    );
  }, [creators]);

  const totalArtExplorersCount = useMemo(() => {
    return creators.filter((c) => c.userType === 'Art Explorer').length;
  }, [creators]);

  // Search & Filters State directly mapped to Onboarding data
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CreativeCategory | 'All'>('All');
  const [selectedUserType, setSelectedUserType] = useState<UserType | 'All'>('Professional Artist');
  const [selectedProfileType, setSelectedProfileType] = useState<ProfileType | 'All'>('All');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [selectedState, setSelectedState] = useState<string>('All States');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('All Districts');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [primeOnly, setPrimeOnly] = useState<boolean>(false);
  const [followingOnly, setFollowingOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>('popular');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  // Mobile Drawer Toggle
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);

  // Sync external wallSearchQuery if set from navbar / feeds
  useEffect(() => {
    if (wallSearchQuery) {
      setSearchQuery(wallSearchQuery);
      const match = ART_DISCIPLINES.find(
        (c) => c.category.toLowerCase() === wallSearchQuery.toLowerCase()
      );
      if (match) {
        setSelectedCategory(match.category);
      }
    }
  }, [wallSearchQuery]);

  // Dynamically available districts for selected state from INDIA_STATES_DATA
  const availableDistricts = useMemo(() => {
    if (!selectedState || selectedState === 'All States') return [];
    return INDIA_STATES_DATA[selectedState] || [];
  }, [selectedState]);

  // Reset district when state changes
  const handleStateChange = (state: string) => {
    setSelectedState(state);
    setSelectedDistrict('All Districts');
  };

  // Quick filter for Near Me (matching user's onboarding location)
  const userLocality = activeProfile?.locality || activeProfile?.district || 'Bengaluru';
  const userState = activeProfile?.state || activeProfile?.region || 'Karnataka';

  const applyNearMeFilter = () => {
    setSelectedState(userState);
    const stateDistricts = INDIA_STATES_DATA[userState] || [];
    const matchedDistrict = stateDistricts.find(
      (d) =>
        d.toLowerCase().includes(userLocality.toLowerCase()) ||
        userLocality.toLowerCase().includes(d.toLowerCase())
    );
    setSelectedDistrict(matchedDistrict || 'All Districts');
    showToast(`Filtering for ${userLocality}, ${userState}`);
  };

  // Reset all filters (strictly maintains Professional Artist restriction)
  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedUserType('Professional Artist');
    setSelectedProfileType('All');
    setSelectedGender('All');
    setSelectedState('All States');
    setSelectedDistrict('All Districts');
    setVerifiedOnly(false);
    setPrimeOnly(false);
    setFollowingOnly(false);
    setSortBy('popular');
    if (wallSearchQuery) setWallSearchQuery('');
  };

  const handleCardChatClick = (creator: CreatorProfile, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to chat with artists.');
      return;
    }
    navigateToPublicProfile(creator.id);
    showToast(`Opening chat with ${creator.artistName}`);
  };

  const handleCardWhatsAppClick = (creator: CreatorProfile, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in to contact artists via WhatsApp.');
      return;
    }
    const viewerIsPrime = activeProfile?.tier === 'prime' || Boolean(currentUser?.isAdmin);
    const canDirectContactWhatsApp = activeProfile?.id === creator.id || viewerIsPrime || creator.tier === 'prime';
    if (!canDirectContactWhatsApp) {
      setActiveModal('prime');
      showToast('Prime Feature: Direct WhatsApp contact requires upgrading to Prime.');
      return;
    }
    const mobile = creator.mobileNumber || '9876543210';
    const text = encodeURIComponent(`Hi ${creator.artistName}, I found your profile on Artistocean and would love to connect!`);
    window.open(`https://wa.me/91${mobile}?text=${text}`, '_blank');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedProfileType !== 'All' ||
    selectedGender !== 'All' ||
    selectedState !== 'All States' ||
    selectedDistrict !== 'All Districts' ||
    verifiedOnly ||
    primeOnly ||
    followingOnly;

  const activeFilterCount = [
    searchQuery.trim() !== '',
    selectedCategory !== 'All',
    selectedProfileType !== 'All',
    selectedGender !== 'All',
    selectedState !== 'All States',
    selectedDistrict !== 'All Districts',
    verifiedOnly,
    primeOnly,
    followingOnly,
  ].filter(Boolean).length;

  // Filter and sort creators based on Onboarding Fields
  const filteredCreators = useMemo(() => {
    const cleanQ = searchQuery.trim().toLowerCase();

    const result = creators.filter((c) => {
      // 0. STRICT RESTRICTION: Explore Artists page strictly restricts other user types (Art Student, Art Explorer, etc.)
      // MUST ONLY show User cards of "Professional Artists".
      if (c.userType !== 'Professional Artist') {
        return false;
      }

      // 1. Omnisearch across onboarding text fields
      if (cleanQ) {
        const matchesName = c.name.toLowerCase().includes(cleanQ);
        const matchesArtistName = c.artistName.toLowerCase().includes(cleanQ);
        const matchesBio = c.bio.toLowerCase().includes(cleanQ);
        const matchesStyle = c.artStyle.toLowerCase().includes(cleanQ);
        const matchesLocality = c.locality.toLowerCase().includes(cleanQ);
        const matchesRegion = (c.region || '').toLowerCase().includes(cleanQ);
        const matchesState = (c.state || '').toLowerCase().includes(cleanQ);
        const matchesDistrict = (c.district || '').toLowerCase().includes(cleanQ);
        const matchesCityVillage = (c.cityVillage || '').toLowerCase().includes(cleanQ);
        const matchesCategory = c.primaryCategory.toLowerCase().includes(cleanQ);
        const matchesProfileType = (c.profileType || '').toLowerCase().includes(cleanQ);
        const matchesUserType = (c.userType || '').toLowerCase().includes(cleanQ);

        const matchesAoId = getCreatorAoId(c).toLowerCase().includes(cleanQ);

        const anyCreationMatch = creations
          .filter((cr) => cr.creatorId === c.id)
          .some((cr) => cr.title.toLowerCase().includes(cleanQ) || cr.style.toLowerCase().includes(cleanQ));

        if (
          !matchesName &&
          !matchesArtistName &&
          !matchesBio &&
          !matchesStyle &&
          !matchesLocality &&
          !matchesRegion &&
          !matchesState &&
          !matchesDistrict &&
          !matchesCityVillage &&
          !matchesCategory &&
          !matchesProfileType &&
          !matchesUserType &&
          !matchesAoId &&
          !anyCreationMatch
        ) {
          return false;
        }
      }

      // 2. Category / Discipline Filter (from ART_DISCIPLINES)
      if (selectedCategory !== 'All') {
        const matchesCat =
          c.primaryCategory === selectedCategory ||
          (c.categories && c.categories.includes(selectedCategory));
        if (!matchesCat) return false;
      }

      // 3. User Type (Creative Persona from USER_TYPES)
      if (selectedUserType !== 'All' && c.userType !== selectedUserType) {
        return false;
      }

      // 4. Profile Entity Type (from PROFILE_TYPES)
      if (selectedProfileType !== 'All') {
        const matchesType =
          selectedProfileType === 'Music Band / Ensemble'
            ? (c.profileType === 'Music Band / Ensemble' || c.profileType === 'Band / Group' || Boolean(c.bandDetails))
            : selectedProfileType === 'Collective / Troupe'
            ? (c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group')
            : selectedProfileType === 'Art School'
            ? (c.profileType === 'Art School' || c.profileType === 'Institution')
            : c.profileType === selectedProfileType;
        if (!matchesType) return false;
      }

      // 5. Gender Filter (from Onboarding Stage 1)
      if (selectedGender !== 'All' && c.gender !== selectedGender) {
        return false;
      }

      // 6. Location Filters (State & District from INDIA_STATES_DATA)
      const creatorState = (c.state || c.region || '').toLowerCase();
      const creatorDistrict = (c.district || c.locality || c.cityVillage || '').toLowerCase();

      if (selectedState !== 'All States') {
        const targetState = selectedState.toLowerCase();
        if (!creatorState.includes(targetState) && !targetState.includes(creatorState)) {
          return false;
        }
      }

      if (selectedDistrict !== 'All Districts') {
        const targetDistrict = selectedDistrict.toLowerCase().split('(')[0].trim();
        if (!creatorDistrict.includes(targetDistrict) && !targetDistrict.includes(creatorDistrict)) {
          return false;
        }
      }

      // 7. Badges (Verified & Prime)
      if (verifiedOnly && c.verificationStatus !== 'verified') return false;
      if (primeOnly && c.tier !== 'prime') return false;

      // 8. Following Filter
      if (followingOnly && !isFollowing(c.id)) return false;

      return true;
    });

    // Sorting
    return result.sort((a, b) => {
      if (sortBy === 'popular') {
        return (b.stats.followersCount || 0) - (a.stats.followersCount || 0);
      }
      if (sortBy === 'newest') {
        return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
      }
      if (sortBy === 'experience') {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      if (sortBy === 'name') {
        return a.artistName.localeCompare(b.artistName);
      }
      return 0;
    });
  }, [
    creators,
    creations,
    searchQuery,
    selectedCategory,
    selectedUserType,
    selectedProfileType,
    selectedGender,
    selectedState,
    selectedDistrict,
    verifiedOnly,
    primeOnly,
    followingOnly,
    followedCreatorIds,
    sortBy,
  ]);

  const handleCreatorClick = (creatorId: string) => {
    navigateToPublicProfile(creatorId);
  };

  const handleFollowAction = (creatorId: string) => {
    if (!currentUser) {
      setActiveModal('login');
      showToast('Please sign in or create an account to follow artists.');
      return;
    }
    toggleFollow(creatorId);
  };

  // Reusable Filter Panel Content grounded in Onboarding Data
  const filterPanelContent = (
    <div className="space-y-4 text-xs">
      {/* Total Art Explorers Count (Shown above filter "ART DISCIPLINE") */}
      <div
        className="p-2.5 rounded-xl border flex items-center justify-between gap-2 shadow-2xs"
        style={{
          backgroundColor: '#fff5f2',
          borderColor: '#fed7aa',
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#ee653f]/15 text-[#ee653f]">
            <Users className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800 leading-tight">
              Total Art Explorers
            </div>
            <div className="text-[10px] text-slate-500 leading-tight truncate">
              Registered Explorers &amp; Patrons
            </div>
          </div>
        </div>
        <span className="font-mono font-extrabold text-sm px-2.5 py-1 rounded-lg bg-white border border-orange-200 text-[#ee653f] tabular-nums shrink-0 shadow-2xs">
          {totalArtExplorersCount}
        </span>
      </div>

      {/* 2. Creative Disciplines (from Onboarding ART_DISCIPLINES - all 14 disciplines) */}
      <div className="space-y-1">
        <label className="text-[11px] font-bold uppercase tracking-wider flex items-center justify-between text-slate-600">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3 w-3" style={{ color: persona.mainColor }} />
            <span>Art Discipline ({ART_DISCIPLINES.length})</span>
          </span>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-[10px] font-medium hover:underline cursor-pointer"
              style={{ color: persona.mainColor }}
            >
              Reset
            </button>
          )}
        </label>
        <div className="space-y-0.5 max-h-52 overflow-y-auto pr-1 scrollbar-thin">
          {/* 'All Disciplines' option */}
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-all text-xs cursor-pointer ${
              selectedCategory === 'All'
                ? 'font-bold border shadow-2xs'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
            style={
              selectedCategory === 'All'
                ? {
                    backgroundColor: persona.badgeBg,
                    color: persona.badgeText,
                    borderColor: persona.badgeBorder,
                  }
                : undefined
            }
          >
            <span>All Disciplines</span>
            <span
              className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                selectedCategory === 'All'
                  ? 'font-bold'
                  : 'text-slate-400'
              }`}
              style={
                selectedCategory === 'All'
                  ? { backgroundColor: persona.badgeBorder, color: persona.badgeText }
                  : undefined
              }
            >
              {professionalArtists.length}
            </span>
          </button>

          {/* 14 Disciplines from Onboarding */}
          {ART_DISCIPLINES.map((disc) => {
            const Icon = disc.icon;
            const isSelected = selectedCategory === disc.category;
            const count = professionalArtists.filter(
              (c) =>
                c.primaryCategory === disc.category ||
                (c.categories && c.categories.includes(disc.category))
            ).length;

            return (
              <button
                key={disc.category}
                type="button"
                onClick={() => setSelectedCategory(disc.category)}
                className={`w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between transition-all text-xs group cursor-pointer ${
                  isSelected
                    ? 'font-bold border shadow-2xs'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: persona.badgeBg,
                        color: persona.badgeText,
                        borderColor: persona.badgeBorder,
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2 truncate">
                  <Icon
                    className="h-3.5 w-3.5 shrink-0 transition-colors text-slate-500 group-hover:text-slate-800"
                    style={{ color: isSelected ? persona.mainColor : undefined }}
                  />
                  <span className="truncate">{disc.name}</span>
                </div>
                <span
                  className="font-mono text-[10px] px-1.5 py-0.2 rounded ml-1.5 shrink-0"
                  style={
                    isSelected
                      ? { backgroundColor: persona.badgeBorder, color: persona.badgeText, fontWeight: 700 }
                      : { color: '#94a3b8' }
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Profile Entity Type (from Onboarding PROFILE_TYPES) */}
      <div className="space-y-1 pt-2.5 border-t border-inherit">
        <label className="text-[11px] font-bold uppercase tracking-wider flex items-center justify-between text-slate-600">
          <span className="flex items-center gap-1.5">
            <Building2 className="h-3 w-3" style={{ color: persona.mainColor }} />
            <span>Entity Type</span>
          </span>
          {selectedProfileType !== 'All' && (
            <button
              onClick={() => setSelectedProfileType('All')}
              className="text-[10px] font-medium hover:underline cursor-pointer"
              style={{ color: persona.mainColor }}
            >
              Reset
            </button>
          )}
        </label>
        <div className="grid grid-cols-1 gap-1">
          <button
            type="button"
            onClick={() => setSelectedProfileType('All')}
            className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between transition-all text-xs cursor-pointer ${
              selectedProfileType === 'All'
                ? 'font-bold border shadow-2xs'
                : 'hover:bg-slate-100 text-slate-700'
            }`}
            style={
              selectedProfileType === 'All'
                ? {
                    backgroundColor: persona.badgeBg,
                    color: persona.badgeText,
                    borderColor: persona.badgeBorder,
                  }
                : undefined
            }
          >
            <span>All Profile Types</span>
            {selectedProfileType === 'All' && (
              <Check className="h-3 w-3" style={{ color: persona.mainColor }} />
            )}
          </button>
          {PROFILE_TYPES.map((pt) => {
            const isSelected = selectedProfileType === pt.type;
            const count = creators.filter((c) => {
              if (pt.type === 'Music Band / Ensemble') {
                return c.profileType === 'Music Band / Ensemble' || c.profileType === 'Band / Group' || Boolean(c.bandDetails);
              }
              if (pt.type === 'Collective / Troupe') {
                return c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group';
              }
              if (pt.type === 'Art School') {
                return c.profileType === 'Art School' || c.profileType === 'Institution';
              }
              return c.profileType === pt.type;
            }).length;
            return (
              <button
                key={pt.type}
                type="button"
                onClick={() => setSelectedProfileType(pt.type)}
                className={`px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between transition-all text-xs cursor-pointer ${
                  isSelected
                    ? 'font-bold border shadow-2xs'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
                style={
                  isSelected
                    ? {
                        backgroundColor: persona.badgeBg,
                        color: persona.badgeText,
                        borderColor: persona.badgeBorder,
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-1.5 truncate">
                  {isSelected && (
                    <Check className="h-3 w-3 shrink-0" style={{ color: persona.mainColor }} />
                  )}
                  <span className="truncate">
                    {pt.emoji} {pt.title}
                  </span>
                </div>
                <span
                  className="font-mono text-[10px] px-1.5 py-0.2 rounded ml-1.5 shrink-0"
                  style={
                    isSelected
                      ? { backgroundColor: persona.badgeBorder, color: persona.badgeText, fontWeight: 700 }
                      : { color: '#94a3b8' }
                  }
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Geographic Location (Onboarding Stage 3 - India) */}
      <div className="space-y-1.5 pt-2.5 border-t border-inherit">
        <div className="flex items-center justify-between">
          <label className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
            isLightMode ? 'text-slate-600' : 'text-neutral-400'
          }`}>
            <MapPin className={`h-3 w-3 ${isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
            <span>Location (India)</span>
          </label>
          <div className="flex items-center gap-2">
            {(selectedState !== 'All States' || selectedDistrict !== 'All Districts') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedState('All States');
                  setSelectedDistrict('All Districts');
                }}
                className={`text-[10px] font-medium hover:underline ${
                  isLightMode ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={applyNearMeFilter}
              className={`text-[10px] font-semibold hover:underline ${
                isLightMode ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              Near Me
            </button>
          </div>
        </div>

        {/* State Select */}
        <select
          value={selectedState}
          onChange={(e) => handleStateChange(e.target.value)}
          className="w-full py-2 pl-3 pr-8 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none transition-all shadow-2xs"
        >
          <option value="All States" className="bg-white text-slate-900">
            All States (India)
          </option>
          {ALL_INDIAN_STATES.map((st) => (
            <option key={st} value={st} className="bg-white text-slate-900">
              {st}
            </option>
          ))}
        </select>

        {/* District Select */}
        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          disabled={selectedState === 'All States'}
          className={`w-full py-2 pl-3 pr-8 text-xs rounded-xl border transition-all shadow-2xs ${
            selectedState === 'All States'
              ? 'opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200'
              : 'border-slate-300 bg-white text-slate-800'
          }`}
        >
          <option value="All Districts" className="bg-white text-slate-900">
            {selectedState === 'All States' ? 'All Districts' : `All Districts in ${selectedState}`}
          </option>
          {availableDistricts.map((dst) => (
            <option key={dst} value={dst} className="bg-white text-slate-900">
              {dst}
            </option>
          ))}
        </select>
      </div>

      {/* 6. Gender Filter (Onboarding Stage 1) */}
      <div className="space-y-1 pt-2.5 border-t border-inherit">
        <div className="flex items-center justify-between">
          <label className={`text-[11px] font-bold uppercase tracking-wider flex items-center gap-1 ${
            isLightMode ? 'text-slate-600' : 'text-neutral-400'
          }`}>
            <span>Gender (Stage 1)</span>
          </label>
          {selectedGender !== 'All' && (
            <button
              onClick={() => setSelectedGender('All')}
              className={`text-[10px] font-medium hover:underline ${
                isLightMode ? 'text-cyan-700' : 'text-cyan-400'
              }`}
            >
              Reset
            </button>
          )}
        </div>
        <select
          value={selectedGender}
          onChange={(e) => setSelectedGender(e.target.value)}
          className="w-full py-2 pl-3 pr-8 text-xs rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none transition-all shadow-2xs"
        >
          <option value="All" className="bg-white text-slate-900">All Genders</option>
          <option value="Female" className="bg-white text-slate-900">Female</option>
          <option value="Male" className="bg-white text-slate-900">Male</option>
          <option value="Non-Binary" className="bg-white text-slate-900">Non-Binary</option>
          <option value="Prefer not to say" className="bg-white text-slate-900">Prefer not to say</option>
        </select>
      </div>

      {/* 7. Verification Badges */}
      <div className="space-y-2 pt-2.5 border-t border-inherit">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 block">
          Directory Badges
        </label>

        {/* Verified Artists Only Filter */}
        <label
          className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer select-none ${
            verifiedOnly
              ? 'border-cyan-500 bg-cyan-50/80 shadow-xs'
              : isLightMode
              ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              : 'border-neutral-800 bg-neutral-900/80 hover:border-neutral-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className={`h-4 w-4 shrink-0 ${verifiedOnly ? 'text-cyan-600' : 'text-slate-400'}`} />
            <span className={`text-xs font-bold ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
              Verified Artists Only
            </span>
          </div>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
          />
        </label>

        {/* Prime Tier Curators Filter */}
        <label
          className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer select-none ${
            primeOnly
              ? 'border-amber-400 bg-amber-50/80 shadow-xs'
              : isLightMode
              ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              : 'border-neutral-800 bg-neutral-900/80 hover:border-neutral-700'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Star className={`h-4 w-4 shrink-0 ${primeOnly ? 'text-amber-500 fill-amber-500' : 'text-slate-400'}`} />
            <span className={`text-xs font-bold ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
              Prime Tier Curators
            </span>
          </div>
          <input
            type="checkbox"
            checked={primeOnly}
            onChange={(e) => setPrimeOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer accent-blue-600"
          />
        </label>
      </div>

      {/* 8. Reset Action */}
      {hasActiveFilters && (
        <div className="pt-2">
          <button
            type="button"
            onClick={resetAllFilters}
            className={`w-full py-1.5 text-xs font-semibold rounded-xl border transition-colors flex items-center justify-center gap-1.5 ${
              isLightMode
                ? 'border-cyan-200 bg-cyan-50/70 hover:bg-cyan-100/80 text-cyan-950 shadow-2xs'
                : 'border-cyan-900/60 bg-cyan-950/40 hover:bg-cyan-900/60 text-cyan-200'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset All Filters ({activeFilterCount})</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className="min-h-screen py-6 transition-colors duration-300 text-slate-900"
      style={{
        backgroundColor: currentUser ? persona.pageBg : (isLightMode ? '#f8fafc' : '#090b10'),
      }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-4">
        {/* ================================================================= */}
        {/* COMPACT TOP HEADER: Clean Title & Quick View / Sort Controls      */}
        {/* ================================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-inherit">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ backgroundColor: persona.mainColor }}
              />
              <h1
                className={`fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl tracking-wide ${
                  isLightMode ? 'text-slate-900' : 'text-white'
                }`}
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Explore Artists
              </h1>
              <span
                className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full border"
                style={{
                  backgroundColor: persona.badgeBg,
                  color: persona.badgeText,
                  borderColor: persona.badgeBorder,
                }}
              >
                {filteredCreators.length} of {professionalArtists.length} Professional Artists
              </span>
            </div>
            <p className={`text-xs mt-0.5 ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
              Exclusive directory for verified Professional Artists across India by discipline & location
            </p>
          </div>

          {/* Right Top Bar: Sort By & View Mode & Mobile Filter Trigger */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Mobile Filter Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
              className={`lg:hidden px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                isLightMode
                  ? 'border-slate-300 bg-white text-slate-800 shadow-xs'
                  : 'border-[#222838] bg-[#131722] text-white'
              }`}
            >
              <Filter className="h-3.5 w-3.5" style={{ color: persona.mainColor }} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span
                  className="h-4 w-4 rounded-full text-white font-mono text-[10px] flex items-center justify-center font-bold"
                  style={{ backgroundColor: persona.mainColor }}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Search Bar */}
            <div className="relative w-44 sm:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search artists..."
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 shadow-2xs"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Following Artists Filter Button */}
            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  setActiveModal('login');
                  showToast('Please sign in to view your followed artists.');
                  return;
                }
                setFollowingOnly(!followingOnly);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                followingOnly
                  ? 'bg-cyan-500 text-neutral-950 border-cyan-600 font-bold shadow-xs'
                  : isLightMode
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  : 'border-[#222838] bg-[#131722] text-white'
              }`}
              title="Filter by Following Artists"
            >
              <Users className="h-3.5 w-3.5" />
              <span>Following</span>
            </button>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="py-1.5 pl-3 pr-8 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs cursor-pointer"
            >
              <option value="popular">Popularity</option>
              <option value="newest">Newest</option>
              <option value="experience">Experience</option>
              <option value="name">Name (A-Z)</option>
            </select>

            {/* Grid / List Switcher */}
            <div
              className={`flex items-center gap-0.5 p-1 rounded-xl border ${
                isLightMode ? 'bg-slate-100 border-slate-200' : 'bg-[#131722] border-[#222838]'
              }`}
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'grid'
                    ? isLightMode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-[#1e2536] text-white shadow-xs'
                    : isLightMode
                    ? 'text-slate-400 hover:text-slate-800'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'list'
                    ? isLightMode
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'bg-[#1e2536] text-white shadow-xs'
                    : isLightMode
                    ? 'text-slate-400 hover:text-slate-800'
                    : 'text-neutral-400 hover:text-white'
                }`}
                title="List View"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>



        {/* Mobile Filter Drawer (Expandable when on small screens) */}
        {isMobileFilterOpen && (
          <div
            className={`lg:hidden rounded-2xl border p-4 shadow-md ${
              isLightMode ? 'bg-white border-slate-200' : 'bg-[#131722] border-[#222838]'
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-inherit mb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className={`h-4 w-4 ${isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
                <span className="font-display font-bold text-sm">Onboarding Filters</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-cyan-600 text-white font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanelContent}
          </div>
        )}

        {/* ================================================================= */}
        {/* TWO-COLUMN LAYOUT: Side Panel (3 cols) + Large Content Area (9 cols) */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* --------------------------------------------------------------- */}
          {/* LEFT SIDE PANEL (3 cols): Onboarding-Grounded Filters            */}
          {/* --------------------------------------------------------------- */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1 scrollbar-thin space-y-4">
            <div
              className={`rounded-2xl border p-4 shadow-sm transition-all ${
                isLightMode
                  ? 'bg-white border-slate-200/90'
                  : 'bg-[#131722] border-[#222838]'
              }`}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-inherit mb-3">
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className={`h-3.5 w-3.5 ${isLightMode ? 'text-cyan-700' : 'text-cyan-400'}`} />
                  <span className={`font-display font-bold text-xs uppercase tracking-wider ${isLightMode ? 'text-slate-800' : 'text-white'}`}>
                    Onboarding Filters
                  </span>
                  {activeFilterCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-cyan-600 text-white font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className={`text-[11px] font-semibold hover:underline ${
                      isLightMode ? 'text-cyan-700' : 'text-cyan-400'
                    }`}
                  >
                    Reset
                  </button>
                )}
              </div>

              {filterPanelContent}
            </div>
          </aside>

          {/* --------------------------------------------------------------- */}
          {/* RIGHT LARGE CONTENT AREA (9 cols): Active Chips & Creator Cards  */}
          {/* --------------------------------------------------------------- */}
          <main className="lg:col-span-9 space-y-4">
            {/* Active Filter Chips Strip (Compact single row) */}
            {hasActiveFilters && (
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className={`text-[11px] font-medium ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>Active:</span>
                {searchQuery && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-cyan-50 text-cyan-950 border-cyan-200'
                      : 'bg-cyan-950/60 text-cyan-200 border-cyan-800/80'
                  }`}>
                    "{searchQuery}"
                    <button onClick={() => setSearchQuery('')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedCategory !== 'All' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-sky-50 text-sky-950 border-sky-200'
                      : 'bg-sky-950/60 text-sky-200 border-sky-800/80'
                  }`}>
                    Discipline: {selectedCategory}
                    <button onClick={() => setSelectedCategory('All')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedUserType !== 'All' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-teal-50 text-teal-950 border-teal-200'
                      : 'bg-teal-950/60 text-teal-200 border-teal-800/80'
                  }`}>
                    Role: {selectedUserType}
                    <button onClick={() => setSelectedUserType('All')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedProfileType !== 'All' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-indigo-50 text-indigo-950 border-indigo-200'
                      : 'bg-indigo-950/60 text-indigo-200 border-indigo-800/80'
                  }`}>
                    Entity: {selectedProfileType}
                    <button onClick={() => setSelectedProfileType('All')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedGender !== 'All' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-rose-50 text-rose-950 border-rose-200'
                      : 'bg-rose-950/60 text-rose-200 border-rose-800/80'
                  }`}>
                    Gender: {selectedGender}
                    <button onClick={() => setSelectedGender('All')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedState !== 'All States' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-violet-50 text-violet-950 border-violet-200'
                      : 'bg-violet-950/60 text-violet-200 border-violet-800/80'
                  }`}>
                    📍 {selectedState}
                    <button onClick={() => handleStateChange('All States')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedDistrict !== 'All Districts' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-amber-50 text-amber-950 border-amber-200'
                      : 'bg-amber-950/60 text-amber-200 border-amber-800/80'
                  }`}>
                    🏛️ {selectedDistrict}
                    <button onClick={() => setSelectedDistrict('All Districts')} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {verifiedOnly && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                      : 'bg-emerald-950/60 text-emerald-200 border-emerald-800/80'
                  }`}>
                    🔵 Verified Only
                    <button onClick={() => setVerifiedOnly(false)} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {primeOnly && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                    isLightMode
                      ? 'bg-amber-50 text-amber-950 border-amber-200'
                      : 'bg-amber-950/60 text-amber-200 border-amber-800/80'
                  }`}>
                    ★ Prime Only
                    <button onClick={() => setPrimeOnly(false)} className="hover:opacity-75">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* CREATOR DIRECTORY: GRID OR LIST VIEW */}
            {professionalArtists.length === 0 ? (
              /* Completely Clean / 0 Professional Artists State */
              <div
                className={`rounded-2xl border p-10 text-center space-y-3 shadow-xs ${
                  isLightMode
                    ? 'bg-white border-slate-200 text-slate-800'
                    : 'bg-[#131722] border-[#222838] text-white'
                }`}
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-xs">
                  <Award className="h-7 w-7" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-bold border border-amber-200">
                    Strict Directory Restriction Active
                  </span>
                  <h3 className={`font-display font-bold text-base mt-2 ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                    No Professional Artists in Directory
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
                    The Explore Artists page exclusively showcases <strong>Professional Artists</strong>. Other user personas (Art Students and Art Explorers) are strictly restricted from this directory.
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveModal('onboarding')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Register as Professional Artist</span>
                  </button>
                </div>
              </div>
            ) : filteredCreators.length === 0 ? (
              /* Empty Search Results */
              <div
                className={`rounded-2xl border p-10 text-center space-y-3 shadow-xs ${
                  isLightMode
                    ? 'bg-white border-slate-200 text-slate-800'
                    : 'bg-[#131722] border-[#222838] text-white'
                }`}
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20">
                  <Compass className="h-6 w-6" />
                </div>
                <div className="max-w-md mx-auto space-y-1">
                  <h3 className={`font-display font-bold text-base ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                    No artists found matching these onboarding filters
                  </h3>
                  <p className={`text-xs leading-relaxed ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
                    Try broadening your search query, selecting "All Disciplines", or clearing state and district filters.
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors shadow-xs"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW (Compact cards, showing Onboarding Data Credentials) */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredCreators.map((creator) => {
                  const following = currentUser ? isFollowing(creator.id) : false;
                  const creatorPersona = getUserPersona(creator.userType);

                  return (
                    <article
                      key={creator.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleCreatorClick(creator.id)}
                      className={`rounded-2xl border p-3 flex flex-col justify-between transition-all group cursor-pointer ${
                        isLightMode
                          ? 'bg-white border-slate-200/90 shadow-xs hover:shadow-md text-slate-900'
                          : 'bg-[#131722] border-[#222838] shadow-sm text-white'
                      }`}
                      style={{
                        borderTop: `3px solid ${creatorPersona.mainColor}`,
                      }}
                    >
                      <div className="space-y-2">
                        {/* Author Header */}
                        <div className="flex items-start justify-between gap-2.5">
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCreatorClick(creator.id);
                            }}
                            className="flex items-center gap-3 cursor-pointer min-w-0 flex-1 group/author"
                          >
                            <div className="relative shrink-0">
                              <img
                                src={creator.avatar}
                                alt={creator.name}
                                className={`h-28 w-28 sm:h-36 sm:w-36 rounded-3xl object-cover border-2 shadow-lg transition-transform duration-200 group-hover/author:scale-105 ${
                                  isLightMode ? 'border-slate-200' : 'border-neutral-700'
                                }`}
                                style={{ borderColor: creatorPersona.cardBorder }}
                              />
                              {creator.tier === 'prime' && (
                                <span className="absolute -bottom-1 -right-1 rounded-full bg-amber-500 px-1 py-0.2 text-[7px] font-extrabold text-black">
                                  ★
                                </span>
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3
                                  className={`font-display font-bold text-sm truncate transition-colors ${
                                    isLightMode
                                      ? 'text-slate-900 group-hover/author:underline'
                                      : 'text-white group-hover/author:underline'
                                  }`}
                                >
                                  {creator.artistName}
                                </h3>
                                {creator.verificationStatus === 'verified' && (
                                  <CheckCircle2 className="h-3 w-3 shrink-0" style={{ color: creatorPersona.mainColor }} />
                                )}
                                 <span className="text-[10px] font-mono px-1.5 py-0.2 rounded font-bold bg-slate-100 text-slate-700 border border-slate-200">
                                   {getCreatorAoId(creator)}
                                 </span>
                              </div>

                              {/* Onboarding Credentials: Discipline + Role */}
                              <div className="flex items-center gap-1.5 text-[11px] font-semibold mt-0.5 flex-wrap">
                                <span style={{ color: creatorPersona.accentText }}>{creator.primaryCategory}</span>
                                <span className="text-slate-300">·</span>
                                <span
                                  className="inline-flex items-center gap-1 px-2 py-0.2 rounded-md font-bold text-[10px] border shadow-2xs"
                                  style={{
                                    backgroundColor: creatorPersona.badgeBg,
                                    color: creatorPersona.badgeText,
                                    borderColor: creatorPersona.badgeBorder,
                                  }}
                                >
                                  <span>{creatorPersona.icon}</span>
                                  <span>{creatorPersona.title}</span>
                                </span>
                              </div>

                              <div className={`text-[10px] mt-0.5 truncate ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
                                📍 {creator.locality || creator.cityVillage}, {creator.region || creator.state}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Onboarding Entity Type & Gender Pills */}
                        <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                          {creator.profileType && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                              {creator.profileType}
                            </span>
                          )}
                          {creator.gender && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                              {creator.gender}
                            </span>
                          )}
                          {creator.experienceYears && (
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                              {creator.experienceYears}y exp
                            </span>
                          )}
                        </div>

                        {/* Bio */}
                        <p
                          className={`text-xs line-clamp-2 leading-relaxed ${
                            isLightMode ? 'text-slate-600' : 'text-neutral-300'
                          }`}
                        >
                          {creator.bio}
                        </p>

                        {/* Art Style Tag */}
                        <div
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-md truncate ${
                            isLightMode
                              ? 'bg-slate-50 text-slate-700 border border-slate-200/80'
                              : 'bg-[#0c0f16] text-neutral-300 border border-[#1d2332]'
                          }`}
                        >
                          Style: <span className="font-semibold" style={{ color: creatorPersona.mainColor }}>{creator.artStyle}</span>
                        </div>
                      </div>

                      {/* Card Footer: Followers + Actions */}
                      <div className={`mt-3.5 pt-2.5 border-t flex items-center justify-between text-xs ${isLightMode ? 'border-slate-100' : 'border-[#1e2536]'}`}>
                        <span className={`font-mono text-[11px] ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>
                          <strong className={isLightMode ? 'text-slate-800' : 'text-white'}>
                            {creator.stats.followersCount}
                          </strong>{' '}
                          followers
                        </span>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleCardChatClick(creator, e)}
                            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                            title="Chat with Artist"
                          >
                            <MessageSquare className="h-3.5 w-3.5 text-cyan-600" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleCardWhatsAppClick(creator, e)}
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer"
                            title="WhatsApp Contact"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-600" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFollowAction(creator.id);
                            }}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border transition-all ${
                              following
                                ? isLightMode
                                  ? 'bg-slate-100 border-slate-300 text-slate-700'
                                  : 'bg-neutral-800 border-neutral-700 text-neutral-300'
                                : 'text-white shadow-2xs hover:opacity-95'
                            }`}
                            style={
                              following
                                ? undefined
                                : {
                                    backgroundColor: creatorPersona.mainColor,
                                    borderColor: creatorPersona.mainColor,
                                  }
                            }
                          >
                            {following ? 'Following' : '+ Follow'}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCreatorClick(creator.id);
                            }}
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                              isLightMode
                                ? 'border-sky-200 bg-sky-50/80 hover:bg-sky-100 text-sky-900 shadow-2xs'
                                : 'border-sky-800 bg-sky-950/60 hover:bg-sky-900 text-sky-200'
                            }`}
                            title={`View ${creator.artistName || creator.name}'s complete Public Profile`}
                          >
                            Profile →
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW */
              <div
                className={`rounded-2xl border divide-y overflow-hidden shadow-xs ${
                  isLightMode
                    ? 'bg-white border-slate-200 divide-slate-100 text-slate-900'
                    : 'bg-[#131722] border-[#222838] divide-[#1e2536] text-white'
                }`}
              >
                {filteredCreators.map((creator) => {
                  const following = currentUser ? isFollowing(creator.id) : false;
                  const creatorPersona = getUserPersona(creator.userType);
                  return (
                    <div
                      key={creator.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleCreatorClick(creator.id)}
                      className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isLightMode ? 'hover:bg-slate-50/80' : 'hover:bg-[#181d2a]'
                      }`}
                    >
                      {/* Left: Avatar & Info */}
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCreatorClick(creator.id);
                        }}
                        className="flex items-center gap-3 cursor-pointer min-w-0 flex-1 group"
                      >
                        <div className="relative shrink-0">
                          <img
                            src={creator.avatar}
                            alt={creator.name}
                            className="h-11 w-11 rounded-xl object-cover border border-inherit shadow-xs group-hover:scale-105 transition-transform"
                            style={{ borderColor: creatorPersona.cardBorder }}
                          />
                          {creator.tier === 'prime' && (
                            <span className="absolute -bottom-1 -right-1 rounded-full bg-amber-500 px-1 py-0.2 text-[7px] font-extrabold text-black">
                              ★
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className={`font-display font-bold text-sm group-hover:underline transition-colors ${isLightMode ? 'text-slate-900' : 'text-white'}`}>
                              {creator.artistName}
                            </h3>
                            {creator.verificationStatus === 'verified' && (
                              <CheckCircle2 className="h-3 w-3 shrink-0" style={{ color: creatorPersona.mainColor }} />
                            )}
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded font-bold bg-slate-100 text-slate-700 border border-slate-200">
                              {getCreatorAoId(creator)}
                            </span>
                            <span className="text-slate-400 text-xs">·</span>
                            <span className="text-xs font-semibold" style={{ color: creatorPersona.accentText }}>
                              {creator.primaryCategory}
                            </span>
                            <span
                              className="inline-flex items-center gap-1 px-2 py-0.2 rounded-md font-bold text-[10px] border shadow-2xs"
                              style={{
                                backgroundColor: creatorPersona.badgeBg,
                                color: creatorPersona.badgeText,
                                borderColor: creatorPersona.badgeBorder,
                              }}
                            >
                              <span>{creatorPersona.icon}</span>
                              <span>{creatorPersona.title}</span>
                            </span>
                            {creator.profileType && (
                              <span className="text-[9px] font-medium px-1.5 py-0.2 rounded-md bg-slate-100 text-slate-700">
                                {creator.profileType}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                            <span>📍 {creator.locality || creator.cityVillage}, {creator.region || creator.state}</span>
                            <span>·</span>
                            <span className="font-mono text-slate-600">{creator.artStyle}</span>
                            <span>·</span>
                            <span className="font-mono">{creator.stats.followersCount} followers</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Actions */}
                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFollowAction(creator.id);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all ${
                            following
                              ? isLightMode
                                ? 'bg-slate-100 border-slate-300 text-slate-700'
                                : 'bg-neutral-800 border-neutral-700 text-neutral-300'
                              : 'text-white shadow-2xs hover:opacity-95'
                          }`}
                          style={
                            following
                              ? undefined
                              : {
                                  backgroundColor: creatorPersona.mainColor,
                                  borderColor: creatorPersona.mainColor,
                                }
                          }
                        >
                          {following ? 'Following' : '+ Follow'}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreatorClick(creator.id);
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                            isLightMode
                              ? 'border-sky-200 bg-sky-50/80 hover:bg-sky-100 text-sky-900 shadow-2xs'
                              : 'border-sky-800 bg-sky-950/60 hover:bg-sky-900 text-sky-200'
                          }`}
                          title={`View ${creator.artistName || creator.name}'s complete Public Profile`}
                        >
                          Public Profile →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
