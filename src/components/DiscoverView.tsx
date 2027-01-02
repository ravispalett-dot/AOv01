import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import { useApp } from '../context/AppContext';
import { CreativeCategory, UserType, ProfileType, CreatorProfile } from '../types';
import { INDIA_STATES_DATA, ALL_INDIAN_STATES } from '../data/indiaLocations';
import {
  ART_DISCIPLINES,
  USER_TYPES,
  PROFILE_TYPES,
} from '../data/artDisciplines';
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
  MessageCircle,
  Lock,
} from 'lucide-react';
import { getUserPersona } from '../utils/userPersona';
import { getArtistOceanId } from '../utils/artistOceanId';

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

type SortOption = 'popular' | 'newest' | 'experience' | 'name';
type ViewMode = 'grid' | 'list';

const getCreatorAoId = getArtistOceanId;

const getCreatorDisplayName = (creator: CreatorProfile): string => {
  return (
    creator.schoolDetails?.institutionName ||
    creator.bandDetails?.bandName ||
    creator.collectiveDetails?.collectiveName ||
    creator.organizationDetails?.organizationName ||
    creator.publicFigureDetails?.professionalName ||
    creator.artistName ||
    creator.name ||
    'ArtistOcean Member'
  ).trim();
};

const getCreatorInitials = (name: string): string => {
  const parts = (name || 'AO').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AO';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getCreatorLocationLabel = (creator: CreatorProfile): string => {
  const locality = (creator.cityVillage || creator.locality || creator.district || '').trim();
  const state = (creator.state || creator.region || '').trim();
  if (locality && state && locality.toLowerCase() !== state.toLowerCase()) {
    return `${locality}, ${state}`;
  }
  return locality || state || creator.country || 'India';
};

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
    isViewerPrimeForChat,
    openDirectChatWithUser,
    setCurrentView,
  } = useApp();

  const persona = getUserPersona(activeProfile?.userType || (isArtExplorer ? 'Art Explorer' : (currentUser ? 'Professional Artist' : null)));

  // Standardize Artist Explorer page to always be in lighter theme across all types of users
  const isLightMode = true;

  const activeCreators = useMemo(() => {
    return creators.filter((c) => c && !c.isSuspended);
  }, [creators]);

  const aoFamilyCount = activeCreators.length;

  // Precompute discipline & entity-type counts in a single pass whenever live creators update
  const directoryCounts = useMemo(() => {
    const byCategory: Record<string, number> = {};
    const byIndividualUserType: Record<string, number> = {};
    const byEntityType: Record<string, number> = {};

    for (const c of activeCreators) {
      const seenCats = new Set<string>();
      if (c.primaryCategory) seenCats.add(c.primaryCategory);
      if (Array.isArray(c.categories)) {
        for (const cat of c.categories) {
          if (cat) seenCats.add(cat);
        }
      }
      seenCats.forEach((cat) => {
        byCategory[cat] = (byCategory[cat] || 0) + 1;
      });

      const isBand =
        c.profileType === 'Music Band / Ensemble' ||
        c.profileType === 'Band / Group' ||
        Boolean(c.bandDetails);
      const isIndividual = (!c.profileType || c.profileType === 'Individual') && !isBand;

      if (isIndividual) {
        const uType = c.userType || 'Professional Artist';
        byIndividualUserType[uType] = (byIndividualUserType[uType] || 0) + 1;
      }

      if (isBand) {
        byEntityType['Music Band / Ensemble'] = (byEntityType['Music Band / Ensemble'] || 0) + 1;
      } else if (c.profileType === 'Collective / Troupe' || c.profileType === 'Art Group') {
        byEntityType['Collective / Troupe'] = (byEntityType['Collective / Troupe'] || 0) + 1;
      } else if (c.profileType === 'Art School' || c.profileType === 'Institution') {
        byEntityType['Art School'] = (byEntityType['Art School'] || 0) + 1;
      } else if (c.profileType && c.profileType !== 'Individual') {
        byEntityType[c.profileType] = (byEntityType[c.profileType] || 0) + 1;
      }
    }

    return { byCategory, byIndividualUserType, byEntityType };
  }, [activeCreators]);

  // Search & Filters State directly mapped to Onboarding data
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<CreativeCategory | 'All'>('All');
  const [selectedUserType, setSelectedUserType] = useState<UserType | 'All'>('All');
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
    setSelectedUserType('All');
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
    if (activeProfile?.id === creator.id) {
      showToast('This is your own profile.');
      return;
    }
    openDirectChatWithUser(creator.id);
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
    const digitsOnly = (creator.mobileNumber || '9876543210').replace(/\D/g, '');
    const cleanMobile = digitsOnly.length >= 10 ? digitsOnly.slice(-10) : '9876543210';
    const text = encodeURIComponent(
      `Hi ${creator.artistName || creator.name}, I found your profile on Artistocean and would love to connect!`
    );
    window.open(`https://wa.me/91${cleanMobile}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedUserType !== 'All' ||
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
    selectedUserType !== 'All',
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
    const cleanQ = deferredSearchQuery.trim().toLowerCase();

    const result = activeCreators.filter((c) => {
      // 1. Omnisearch across onboarding text fields
      if (cleanQ) {
        const displayName = getCreatorDisplayName(c).toLowerCase();
        const matchesName = (c.name || '').toLowerCase().includes(cleanQ);
        const matchesArtistName = (c.artistName || '').toLowerCase().includes(cleanQ) || displayName.includes(cleanQ);
        const matchesBio = (c.bio || '').toLowerCase().includes(cleanQ);
        const matchesStyle = (c.artStyle || '').toLowerCase().includes(cleanQ);
        const matchesLocality = (c.locality || '').toLowerCase().includes(cleanQ);
        const matchesRegion = (c.region || '').toLowerCase().includes(cleanQ);
        const matchesState = (c.state || '').toLowerCase().includes(cleanQ);
        const matchesDistrict = (c.district || '').toLowerCase().includes(cleanQ);
        const matchesCityVillage = (c.cityVillage || '').toLowerCase().includes(cleanQ);
        const matchesCategory = (c.primaryCategory || '').toLowerCase().includes(cleanQ);
        const matchesProfileType = (c.profileType || '').toLowerCase().includes(cleanQ);
        const matchesUserType = (c.userType || '').toLowerCase().includes(cleanQ);

        const matchesAoId = getCreatorAoId(c).toLowerCase().includes(cleanQ);

        const anyCreationMatch = creations
          .some(
            (cr) =>
              cr.creatorId === c.id &&
              ((cr.title || '').toLowerCase().includes(cleanQ) ||
                (cr.style || '').toLowerCase().includes(cleanQ))
          );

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
          selectedProfileType === 'Individual'
            ? (!c.profileType || c.profileType === 'Individual') && !c.bandDetails
            : selectedProfileType === 'Music Band / Ensemble'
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
      const creatorState = (c.state || c.region || '').trim().toLowerCase();
      const creatorDistrict = (c.district || c.locality || c.cityVillage || '').trim().toLowerCase();

      if (selectedState !== 'All States') {
        const targetState = selectedState.trim().toLowerCase();
        if (!creatorState || (!creatorState.includes(targetState) && !targetState.includes(creatorState))) {
          return false;
        }
      }

      if (selectedDistrict !== 'All Districts') {
        const targetDistrict = selectedDistrict.toLowerCase().split('(')[0].trim();
        if (!creatorDistrict || (!creatorDistrict.includes(targetDistrict) && !targetDistrict.includes(creatorDistrict))) {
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
        return (b.stats?.followersCount || 0) - (a.stats?.followersCount || 0);
      }
      if (sortBy === 'newest') {
        const tb = Date.parse(b.joinedAt || '') || 0;
        const ta = Date.parse(a.joinedAt || '') || 0;
        return tb - ta;
      }
      if (sortBy === 'experience') {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      if (sortBy === 'name') {
        return getCreatorDisplayName(a).localeCompare(getCreatorDisplayName(b));
      }
      return 0;
    });
  }, [
    activeCreators,
    creations,
    deferredSearchQuery,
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
    const target = activeCreators.find((c) => c.id === creatorId);
    if (target && (target.profileType === 'Music Band / Ensemble' || Boolean(target.bandDetails))) {
      navigateToProfile(creatorId);
      return;
    }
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
      {/* AO Family Count (Entire registered users across the application, shown above "ART DISCIPLINE") */}
      <button
        type="button"
        onClick={() => {
          resetAllFilters();
          setIsMobileFilterOpen(false);
          setCurrentView('discover');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        title="Explore Artists Directory"
        className="w-full text-left ao-sub-panel p-3 flex items-center justify-between gap-2.5 border-stone-200/90 hover:bg-white hover:border-[#0B556A]/45 hover:shadow-xs transition-all cursor-pointer active:scale-[0.99] group"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B556A]/10 text-[#0B556A] border border-[#0B556A]/20 group-hover:bg-[#0B556A] group-hover:text-[#FFFFFF] transition-colors">
            <Users className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0B1E38] group-hover:text-[#0B556A] leading-tight transition-colors">
              AO Family Count
            </div>
            <div className="text-xs text-slate-500 leading-tight truncate">
              All Users Across Artist Ocean
            </div>
          </div>
        </div>
        <span className="font-mono font-bold text-sm px-2.5 py-1 rounded-lg bg-white border border-stone-200/90 group-hover:border-[#0B556A]/40 text-[#0B556A] tabular-nums shrink-0 shadow-2xs transition-colors">
          {aoFamilyCount.toLocaleString()}
        </span>
      </button>

      {/* 2. Creative Disciplines (from Onboarding ART_DISCIPLINES - all 14 disciplines) */}
      <div className="space-y-1">
        <label className="text-xs font-bold uppercase tracking-wider flex items-center justify-between text-slate-600">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3 w-3" style={{ color: persona.mainColor }} />
            <span>Art Discipline ({ART_DISCIPLINES.length})</span>
          </span>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => setSelectedCategory('All')}
              className="text-xs font-medium hover:underline cursor-pointer"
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
              className={`font-mono text-xs px-1.5 py-0.2 rounded ${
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
              {activeCreators.length}
            </span>
          </button>

          {/* 14 Disciplines from Onboarding */}
          {ART_DISCIPLINES.map((disc) => {
            const Icon = disc.icon;
            const isSelected = selectedCategory === disc.category;
            const count = directoryCounts.byCategory[disc.category] || 0;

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
                  className="font-mono text-xs px-1.5 py-0.2 rounded ml-1.5 shrink-0"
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
        <label className="text-xs font-bold uppercase tracking-wider flex items-center justify-between text-slate-600">
          <span className="flex items-center gap-1.5">
            <Building2 className="h-3 w-3" style={{ color: persona.mainColor }} />
            <span>Entity Type</span>
          </span>
          {selectedProfileType !== 'All' && (
            <button
              onClick={() => {
                setSelectedProfileType('All');
                setSelectedUserType('All');
              }}
              className="text-xs font-medium hover:underline cursor-pointer"
              style={{ color: persona.mainColor }}
            >
              Reset
            </button>
          )}
        </label>
        <div className="grid grid-cols-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedProfileType('All');
              setSelectedUserType('All');
            }}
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
          {PROFILE_TYPES.flatMap((pt) => {
            if (pt.type === 'Individual') {
              const individualBreakup: { userType: UserType; title: string; emoji: string }[] = [
                { userType: 'Professional Artist', title: 'Professional Artist', emoji: '🎨' },
                { userType: 'Art Student', title: 'Art Student', emoji: '🎓' },
                { userType: 'Art Explorer', title: 'Art Explorer', emoji: '🧭' },
              ];
              return individualBreakup.map((item) => {
                const isSelected = selectedProfileType === 'Individual' && selectedUserType === item.userType;
                const count = directoryCounts.byIndividualUserType[item.userType] || 0;
                return (
                  <button
                    key={`Individual-${item.userType}`}
                    type="button"
                    onClick={() => {
                      setSelectedProfileType('Individual');
                      setSelectedUserType(item.userType);
                    }}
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
                        {item.emoji} {item.title}
                      </span>
                    </div>
                    <span
                      className="font-mono text-xs px-1.5 py-0.2 rounded ml-1.5 shrink-0"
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
              });
            }

            const isSelected = selectedProfileType === pt.type;
            const count = directoryCounts.byEntityType[pt.type] || 0;
            return [
              <button
                key={pt.type}
                type="button"
                onClick={() => {
                  setSelectedProfileType(pt.type);
                  setSelectedUserType('All');
                }}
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
                  className="font-mono text-xs px-1.5 py-0.2 rounded ml-1.5 shrink-0"
                  style={
                    isSelected
                      ? { backgroundColor: persona.badgeBorder, color: persona.badgeText, fontWeight: 700 }
                      : { color: '#94a3b8' }
                  }
                >
                  {count}
                </span>
              </button>,
            ];
          })}
        </div>
      </div>

      {/* 5. Geographic Location (Onboarding Stage 3 - India) */}
      <div className="space-y-1.5 pt-2.5 border-t border-inherit">
        <div className="flex items-center justify-between">
          <label className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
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
                className={`text-xs font-medium hover:underline ${
                  isLightMode ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={applyNearMeFilter}
              className={`text-xs font-semibold hover:underline ${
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
          <label className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${
            isLightMode ? 'text-slate-600' : 'text-neutral-400'
          }`}>
            <span>Gender (Stage 1)</span>
          </label>
          {selectedGender !== 'All' && (
            <button
              onClick={() => setSelectedGender('All')}
              className={`text-xs font-medium hover:underline ${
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
        <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 block">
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
        backgroundColor: currentUser ? persona.pageBg : (isLightMode ? '#F8F6F1' : '#090b10'),
      }}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 space-y-5">
        {/* ================================================================= */}
        {/* COMPACT TOP HEADER: Clean Title & Quick View / Sort Controls      */}
        {/* ================================================================= */}
        <div className="sticky top-16 sm:top-20 z-30 py-3 backdrop-blur-md bg-white/95 dark:bg-slate-900/95 shadow-xs px-3 sm:px-4 rounded-2xl flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-stone-200/80">
          <div>
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1
                className={`fredericka-the-great-regular hero-banner-title font-fredericka text-2xl sm:text-3xl tracking-wide ${
                  isLightMode ? 'text-[#0B556A]' : 'text-white'
                }`}
                style={{ fontFamily: '"Fredericka the Great", serif' }}
              >
                Explore Artists
              </h1>
              <span className="text-stone-300 font-light">|</span>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-600">
                {filteredCreators.length} of {aoFamilyCount} Registered Members
              </span>
            </div>
          </div>

          {/* Right Top Bar: Responsive Mobile-First Search, Filters, Following, Sort & View Mode */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-end gap-2.5 w-full sm:w-auto ml-auto">
            {/* Search Bar & Filters Button Row on Mobile, Search only on Desktop */}
            <div className="flex flex-row items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64 lg:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search artists..."
                  className="w-full min-h-[42px] sm:min-h-[36px] pl-9 pr-9 py-2 sm:py-1.5 text-sm sm:text-xs rounded-xl border border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-[#0B556A] shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Mobile Filter Toggle (Icon-only grid button matching reference layout) */}
              <button
                type="button"
                onClick={() => setIsMobileFilterOpen(!isMobileFilterOpen)}
                className={`lg:hidden shrink-0 h-[42px] w-[42px] rounded-xl border flex items-center justify-center active:scale-95 transition-all cursor-pointer relative ${
                  isLightMode
                    ? 'border-[#0B556A]/40 bg-[#EBF4F6] text-[#0B556A] shadow-xs'
                    : 'border-[#222838] bg-[#131722] text-white'
                }`}
                title="Filters"
                aria-label="Filters"
              >
                <div className="grid grid-cols-2 gap-1 w-4 h-4">
                  <div className="border border-current rounded-xs" />
                  <div className="border border-current rounded-xs" />
                  <div className="border border-current rounded-xs" />
                  <div className="border border-current rounded-xs" />
                </div>
                {activeFilterCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full text-white font-mono text-[10px] flex items-center justify-center font-bold"
                    style={{ backgroundColor: persona.mainColor }}
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            {/* Secondary Action Controls Row (Hidden on mobile, visible on sm+) */}
            <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 flex-wrap">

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
                className={`min-h-[40px] sm:min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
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
                className="flex-1 sm:flex-none min-h-[40px] sm:min-h-[36px] py-1.5 pl-3 pr-8 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-800 shadow-2xs cursor-pointer"
                aria-label="Sort artists"
              >
                <option value="popular">Popularity</option>
                <option value="newest">Newest</option>
                <option value="experience">Experience</option>
                <option value="name">Name (A-Z)</option>
              </select>

              {/* Grid / List Switcher */}
              <div
                className={`flex items-center gap-0.5 p-1 rounded-xl border shrink-0 ${
                  isLightMode ? 'bg-slate-100 border-slate-200' : 'bg-[#131722] border-[#222838]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`h-8 w-8 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? isLightMode
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'bg-[#1e2536] text-white shadow-xs'
                      : isLightMode
                      ? 'text-slate-400 hover:text-slate-800'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="Grid View"
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`h-8 w-8 sm:h-7 sm:w-7 inline-flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? isLightMode
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'bg-[#1e2536] text-white shadow-xs'
                      : isLightMode
                      ? 'text-slate-400 hover:text-slate-800'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                  title="List View"
                  aria-label="List View"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Bottom-Sheet Filter Drawer */}
        {isMobileFilterOpen && (
          <div
            className="fixed inset-0 z-[95] lg:hidden bg-[#0B1E38]/65 backdrop-blur-sm flex flex-col justify-end p-0 animate-in fade-in duration-200"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsMobileFilterOpen(false);
            }}
          >
            <div className="w-full max-h-[85dvh] bg-[#FDFCFA] rounded-t-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-250 border-t border-stone-200">
              {/* Drag Handle */}
              <div className="flex justify-center pt-2.5 pb-1 bg-white shrink-0">
                <span className="h-1 w-10 rounded-full bg-stone-300" aria-hidden="true" />
              </div>

              {/* Sheet Header */}
              <div className="px-5 py-3 border-b border-stone-200/80 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-[#0B556A]/10 text-[#0B556A] flex items-center justify-center">
                    <SlidersHorizontal className="h-4 w-4" />
                  </div>
                  <span className="font-display font-bold text-base text-[#0B1E38]">Directory Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-xs font-mono tabular-nums bg-[#0B1E38] text-white onboarding-white-text font-bold">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="h-10 w-10 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-[#0B1E38] hover:bg-stone-100 transition-colors cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Filters */}
              <div className="p-4 sm:p-5 overflow-y-auto flex-1 overscroll-contain space-y-4">
                {/* Grid View Menu Controls (Mobile Only) */}
                <div className="rounded-2xl bg-stone-100/80 border border-stone-200 p-3.5 space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1E38]">
                    Grid View Menu &amp; Sort
                  </h3>
                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Following Toggle */}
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
                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                        followingOnly
                          ? 'bg-cyan-600 text-white border-cyan-700 font-bold shadow-xs'
                          : 'border-stone-300 bg-white text-slate-800 hover:bg-stone-50'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" />
                      <span>{followingOnly ? 'Following Only' : 'Following'}</span>
                    </button>

                    {/* Sort Selector */}
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="min-h-[40px] py-1.5 px-3 text-xs font-semibold rounded-xl border border-stone-300 bg-white text-slate-800 shadow-2xs cursor-pointer w-full"
                      aria-label="Sort artists"
                    >
                      <option value="popular">Popularity</option>
                      <option value="newest">Newest</option>
                      <option value="experience">Experience</option>
                      <option value="name">Name (A-Z)</option>
                    </select>
                  </div>

                  {/* Grid / List Switcher */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-medium text-slate-600">View Layout:</span>
                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-stone-200">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                          viewMode === 'grid'
                            ? 'bg-[#0B556A] text-white shadow-xs'
                            : 'text-slate-600 hover:bg-stone-100'
                        }`}
                      >
                        <LayoutGrid className="h-3.5 w-3.5" />
                        <span>Grid</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                          viewMode === 'list'
                            ? 'bg-[#0B556A] text-white shadow-xs'
                            : 'text-slate-600 hover:bg-stone-100'
                        }`}
                      >
                        <List className="h-3.5 w-3.5" />
                        <span>List</span>
                      </button>
                    </div>
                  </div>
                </div>

                {filterPanelContent}
              </div>

              {/* Sticky Footer Actions */}
              <div className="p-4 border-t border-stone-200 bg-stone-50/95 shrink-0 flex items-center gap-3 safe-area-bottom">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                >
                  Reset All
                </button>
                <button
                  type="button"
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B556A] hover:bg-[#0B3D4C] text-white onboarding-white-text text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  Show {filteredCreators.length} Artists
                </button>
              </div>
            </div>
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
            <div className="ao-main-card-compact">
              <div className="ao-card-ribbon" />
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between pb-3 border-b border-stone-200/80 mb-3">
                  <div className="flex items-center gap-1.5">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#0B556A]" />
                    <span className="font-display font-bold text-xs uppercase tracking-[0.12em] text-[#0B1E38]">
                      Directory Filters
                    </span>
                    {activeFilterCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full text-xs font-mono tabular-nums bg-[#0B1E38] text-white onboarding-white-text font-bold">
                        {activeFilterCount}
                      </span>
                    )}
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-xs font-semibold text-[#0B556A] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {filterPanelContent}
              </div>
            </div>
          </aside>

          {/* --------------------------------------------------------------- */}
          {/* RIGHT LARGE CONTENT AREA (9 cols): Active Chips & Creator Cards  */}
          {/* --------------------------------------------------------------- */}
          <main className="lg:col-span-9 space-y-4">
            {/* Active Filter Chips Strip (Compact single row) */}
            {hasActiveFilters && (
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className={`text-xs font-medium ${isLightMode ? 'text-slate-500' : 'text-neutral-400'}`}>Active:</span>
                {searchQuery && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
                    isLightMode
                      ? 'bg-indigo-50 text-indigo-950 border-indigo-200'
                      : 'bg-indigo-950/60 text-indigo-200 border-indigo-800/80'
                  }`}>
                    Entity: {selectedProfileType === 'Individual' ? selectedUserType : selectedProfileType}
                    <button
                      onClick={() => {
                        setSelectedProfileType('All');
                        setSelectedUserType('All');
                      }}
                      className="hover:opacity-75"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedGender !== 'All' && (
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border ${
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
            {aoFamilyCount === 0 ? (
              /* Completely Clean / 0 Registered Profiles State */
              <div className="ao-main-card">
                <div className="ao-card-ribbon" />
                <div className="p-10 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#A14B0C] border border-stone-200/90">
                    <Award className="h-6 w-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A14B0C]">
                      ArtistOcean Community Directory
                    </p>
                    <h3 className="font-display font-bold text-base text-[#0B1E38] mt-1">
                      No Members in Directory Yet
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Be the first to register and publish your profile to the live ArtistOcean directory.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveModal('onboarding')}
                      className="ao-btn-navy onboarding-white-text px-5 py-2.5 text-xs cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>Register as Professional Artist</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : filteredCreators.length === 0 ? (
              /* Empty Search Results */
              <div className="ao-main-card">
                <div className="ao-card-ribbon" />
                <div className="p-10 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF8F4] text-[#0B556A] border border-stone-200/90">
                    <Compass className="h-6 w-6" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <h3 className="font-display font-bold text-base text-[#0B1E38]">
                      No artists found matching these filters
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-600">
                      Try broadening your search query, selecting &quot;All Disciplines&quot;, or clearing state and district filters.
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="ao-btn-navy onboarding-white-text px-5 py-2.5 text-xs cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                </div>
              </div>
            ) : viewMode === 'grid' ? (
              /* GRID VIEW (Standard Main Card Design CSS) */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredCreators.map((creator) => {
                  const following = currentUser ? isFollowing(creator.id) : false;

                  return (
                    <article
                      key={creator.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleCreatorClick(creator.id)}
                      className="ao-main-card-compact flex flex-col justify-between transition-all hover:-translate-y-0.5 hover:border-stone-300 group cursor-pointer text-slate-900"
                    >
                      <div className="ao-card-ribbon" />

                      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between space-y-3.5">
                        <div className="space-y-3">
                          {/* Author Header */}
                          <div className="flex items-start gap-3.5">
                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCreatorClick(creator.id);
                              }}
                              className="relative shrink-0 p-1 rounded-2xl bg-white border border-stone-200/90 shadow-xs cursor-pointer group/author"
                            >
                              {creator.avatar ? (
                                <img
                                  src={resolveSafeImageUrl(creator.avatar)}
                                  alt={getCreatorDisplayName(creator)}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl object-cover transition-transform duration-300 group-hover/author:scale-105"
                                />
                              ) : (
                                <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl bg-gradient-to-br from-[#0B556A] to-[#0B1E38] flex items-center justify-center font-display font-bold text-xl text-white onboarding-white-text">
                                  {getCreatorInitials(getCreatorDisplayName(creator))}
                                </div>
                              )}
                              {creator.tier === 'prime' && (
                                <span
                                  className="absolute -bottom-1 -right-1 rounded-full bg-[#B45309] px-1.5 py-0.5 text-xs font-bold text-white onboarding-white-text shadow-xs"
                                  title="AO Prime Member"
                                >
                                  ★
                                </span>
                              )}
                            </div>

                            <div
                              onClick={(e) => {
                                e.stopPropagation();
                                handleCreatorClick(creator.id);
                              }}
                              className="min-w-0 flex-1 cursor-pointer group/author"
                            >
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <h3 className="font-display font-bold text-base text-[#0B1E38] truncate group-hover/author:text-[#0B556A] transition-colors">
                                  {getCreatorDisplayName(creator)}
                                </h3>
                                {creator.verificationStatus === 'verified' && (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0B556A]" />
                                )}
                              </div>

                              <div className="text-xs font-semibold mt-0.5 flex items-center gap-1.5 flex-wrap">
                                <span className="text-[#0B556A]">{creator.primaryCategory}</span>
                                <span className="text-stone-300">|</span>
                                <span className="text-[#A14B0C]">{creator.userType || 'Professional Artist'}</span>
                              </div>

                              <div className="text-xs text-slate-500 mt-1 truncate">
                                {getCreatorLocationLabel(creator)}
                              </div>

                              <div className="text-xs font-mono tabular-nums text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-slate-700">{getCreatorAoId(creator)}</span>
                                {creator.profileType && (
                                  <>
                                    <span className="text-stone-300">·</span>
                                    <span>{creator.profileType}</span>
                                  </>
                                )}
                                {Number(creator.experienceYears) > 0 && (
                                  <>
                                    <span className="text-stone-300">·</span>
                                    <span>{creator.experienceYears}y exp</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Bio */}
                          <p className="text-xs line-clamp-2 leading-relaxed text-slate-600">
                            {creator.bio || `${creator.userType || 'Member'} in ${creator.primaryCategory} on Artist Ocean.`}
                          </p>

                          {/* Art Style Sub-panel */}
                          {creator.artStyle && (
                            <div className="ao-sub-panel px-3 py-1.5 text-xs text-slate-600 truncate">
                              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-1.5">
                                Style
                              </span>
                              <span className="font-semibold text-[#0B1E38]">{creator.artStyle}</span>
                            </div>
                          )}
                        </div>

                        {/* Card Footer: Followers + Actions */}
                        <div className="pt-3 border-t border-stone-200/80 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono tabular-nums text-xs text-slate-500">
                            <strong className="text-[#0B1E38]">{creator.stats?.followersCount || 0}</strong> followers
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => handleCardChatClick(creator, e)}
                              disabled={activeProfile?.id === creator.id}
                              className={`relative p-1.5 rounded-lg border transition-all ${
                                activeProfile?.id === creator.id
                                  ? 'border-stone-200 bg-stone-100 text-slate-400 opacity-50 cursor-not-allowed'
                                  : isViewerPrimeForChat
                                  ? 'border-[#BAE6FD] bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0B556A] cursor-pointer active:scale-95'
                                  : 'border-stone-200/90 bg-[#FAF8F4] hover:bg-amber-50 hover:border-amber-300 text-slate-500 hover:text-[#A14B0C] cursor-pointer active:scale-95'
                              }`}
                              title={
                                activeProfile?.id === creator.id
                                  ? 'Your own profile'
                                  : isViewerPrimeForChat
                                  ? `Chat directly with ${creator.artistName || creator.name}`
                                  : `Prime Feature: Upgrade to Chat with ${creator.artistName || creator.name}`
                              }
                              aria-label={`Chat with ${creator.artistName || creator.name}`}
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              {!isViewerPrimeForChat && activeProfile?.id !== creator.id && (
                                <Lock className="h-2.5 w-2.5 text-[#A14B0C] absolute -top-1 -right-1 bg-white rounded-full p-0.25" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={(e) => handleCardWhatsAppClick(creator, e)}
                              className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer active:scale-95 shrink-0"
                              title={`WhatsApp ${creator.artistName || creator.name}`}
                              aria-label={`WhatsApp ${creator.artistName || creator.name}`}
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-700" />
                            </button>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleFollowAction(creator.id);
                              }}
                              className={
                                following
                                  ? 'ao-btn-stone px-2.5 py-1 text-xs cursor-pointer'
                                  : 'ao-btn-navy onboarding-white-text px-2.5 py-1 text-xs cursor-pointer'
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
                              className="ao-btn-stone px-2.5 py-1 text-xs text-[#0B556A] cursor-pointer"
                              title={`View ${creator.artistName || creator.name}'s complete Public Profile`}
                            >
                              Profile →
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* LIST VIEW (Standard Main Card Design CSS) */
              <div className="ao-main-card">
                <div className="ao-card-ribbon" />
                <div className="divide-y divide-stone-200/80">
                  {filteredCreators.map((creator) => {
                    const following = currentUser ? isFollowing(creator.id) : false;
                    return (
                      <div
                        key={creator.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleCreatorClick(creator.id)}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF8F4]/90 transition-colors cursor-pointer"
                      >
                        {/* Left: Avatar & Info */}
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCreatorClick(creator.id);
                          }}
                          className="flex items-center gap-3.5 cursor-pointer min-w-0 flex-1 group"
                        >
                          <div className="relative shrink-0 p-0.5 rounded-xl bg-white border border-stone-200/90">
                            {creator.avatar ? (
                              <img
                                src={resolveSafeImageUrl(creator.avatar)}
                                alt={getCreatorDisplayName(creator)}
                                loading="lazy"
                                decoding="async"
                                className="h-12 w-12 rounded-lg object-cover group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-[#0B556A] to-[#0B1E38] flex items-center justify-center font-display font-bold text-sm text-white onboarding-white-text">
                                {getCreatorInitials(getCreatorDisplayName(creator))}
                              </div>
                            )}
                            {creator.tier === 'prime' && (
                              <span className="absolute -bottom-1 -right-1 rounded-full bg-[#B45309] px-1 text-xs font-bold text-white onboarding-white-text">
                                ★
                              </span>
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display font-bold text-sm text-[#0B1E38] group-hover:text-[#0B556A] transition-colors">
                                {getCreatorDisplayName(creator)}
                              </h3>
                              {creator.verificationStatus === 'verified' && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0B556A]" />
                              )}
                              <span className="text-stone-300">|</span>
                              <span className="text-xs font-semibold text-[#0B556A]">
                                {creator.primaryCategory}
                              </span>
                              <span className="text-stone-300">·</span>
                              <span className="text-xs font-semibold text-[#A14B0C]">
                                {creator.userType || 'Professional Artist'}
                              </span>
                              <span className="text-stone-300">·</span>
                              <span className="text-xs font-mono tabular-nums text-slate-500">
                                {getCreatorAoId(creator)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-slate-600 mt-0.5 flex-wrap">
                              <span>{getCreatorLocationLabel(creator)}</span>
                              {creator.artStyle && (
                                <>
                                  <span className="text-stone-300">·</span>
                                  <span className="font-medium text-slate-700">{creator.artStyle}</span>
                                </>
                              )}
                              <span className="text-stone-300">·</span>
                              <span className="font-mono tabular-nums">{creator.stats?.followersCount || 0} followers</span>
                            </div>
                          </div>
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          <button
                            type="button"
                            onClick={(e) => handleCardChatClick(creator, e)}
                            disabled={activeProfile?.id === creator.id}
                            className={`relative p-1.5 rounded-lg border transition-all ${
                              activeProfile?.id === creator.id
                                ? 'border-stone-200 bg-stone-100 text-slate-400 opacity-50 cursor-not-allowed'
                                : isViewerPrimeForChat
                                ? 'border-[#BAE6FD] bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#0B556A] cursor-pointer active:scale-95'
                                : 'border-stone-200/90 bg-[#FAF8F4] hover:bg-amber-50 hover:border-amber-300 text-slate-500 hover:text-[#A14B0C] cursor-pointer active:scale-95'
                            }`}
                            title={
                              activeProfile?.id === creator.id
                                ? 'Your own profile'
                                : isViewerPrimeForChat
                                ? `Chat directly with ${creator.artistName || creator.name}`
                                : `Prime Feature: Upgrade to Chat with ${creator.artistName || creator.name}`
                            }
                            aria-label={`Chat with ${creator.artistName || creator.name}`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {!isViewerPrimeForChat && activeProfile?.id !== creator.id && (
                              <Lock className="h-2.5 w-2.5 text-[#A14B0C] absolute -top-1 -right-1 bg-white rounded-full p-0.25" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => handleCardWhatsAppClick(creator, e)}
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-700 transition-colors cursor-pointer active:scale-95 shrink-0"
                            title={`WhatsApp ${creator.artistName || creator.name}`}
                            aria-label={`WhatsApp ${creator.artistName || creator.name}`}
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-700" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleFollowAction(creator.id);
                            }}
                            className={
                              following
                                ? 'ao-btn-stone px-3 py-1.5 text-xs cursor-pointer'
                                : 'ao-btn-navy onboarding-white-text px-3 py-1.5 text-xs cursor-pointer'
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
                            className="ao-btn-stone px-3 py-1.5 text-xs text-[#0B556A] cursor-pointer"
                            title={`View ${creator.artistName || creator.name}'s complete Public Profile`}
                          >
                            Public Profile →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
