import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  CreatorProfile,
  Creation,
  Post,
  SocialLink,
  SocialPlatform,
  NetworkItem,
  Circle,
  VerificationApplication,
  UserAccount,
  CreatorTier,
  VerificationStatus,
  CreativeCategory,
  ChatMessage,
  UserType,
  ProfileType,
  ArtEvent,
  ArtCollection,
  PushNotification,
  BandProfileDetails,
  CollectiveProfileDetails,
  ArtSchoolProfileDetails,
  OrganizationProfileDetails,
  PublicFigureProfileDetails,
  ArtistAward,
  DeletedProfileRecord,
} from '../types';
import { getArtistOceanId } from '../utils/artistOceanId';
import {
  INITIAL_CREATORS,
  INITIAL_CREATIONS,
  INITIAL_POSTS,
  INITIAL_SOCIAL_LINKS,
  INITIAL_NETWORKS,
  INITIAL_CIRCLES,
  INITIAL_VERIFICATIONS,
  CURRENT_USER,
  SAMPLE_PROFILES,
  SAMPLE_CREATIONS,
  SAMPLE_POSTS,
} from '../data/initialData';
import { INITIAL_EVENTS } from '../data/initialEvents';
import { INITIAL_COLLECTIONS } from '../data/initialCollections';
import { INITIAL_PUSH_NOTIFICATIONS } from '../data/initialNotifications';
import { getTranslation, SUPPORTED_LANGUAGES } from '../translations/languages';
import {
  generate3RegionalCircles,
  generateRegionalCirclesForUser,
  getCreatorRegionalCircles,
  RegionalCircle,
} from '../utils/circleUtils';

export type ViewType = 'landing' | 'home' | 'profile' | 'discover' | 'circles' | 'circle-detail' | 'admin' | 'academia';
export type ModalType =
  | null
  | 'login'
  | 'onboarding'
  | 'verification'
  | 'prime'
  | 'share-profile'
  | 'create-post'
  | 'create-creation'
  | 'create-circle'
  | 'analytics'
  | 'view-creation'
  | 'create-band';

export type ProfileSecondaryTab =
  | 'public-profile'
  | 'details'
  | 'artists'
  | 'circles'
  | 'prime'
  | 'social'
  | 'events'
  | 'tools'
  | 'profile'
  | 'biography'
  | 'awards'
  | 'following'
  | 'delete-profile';

export interface CreateBandInput {
  bandName: string;
  bandType: 'Band' | 'Choir' | 'Orchestra' | 'Instrumental Ensemble' | 'Other';
  bandTypeOther?: string;
  primaryGenre: string;
  subgenre?: string;
  languagesPerformed: string[];
  musicStyles: string[];
  availableForLive: boolean;
  shortIntro: string;
  yearEstablished: string;
  bandEmail: string;
  bandWebsite?: string;
  bandLogo?: string;
  state?: string;
  district?: string;
  cityVillage?: string;
  lineupSize?: string;
  tagline?: string;
  spotifyLink?: string;
  youtubeLink?: string;
  performanceVibes?: string[];
}

interface AppContextType {
  // Navigation & UI
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  selectedCreatorId: string;
  setSelectedCreatorId: (id: string) => void;
  selectedCircleId: string | null;
  setSelectedCircleId: (id: string | null) => void;
  activeProfileTab: ProfileSecondaryTab;
  setActiveProfileTab: (tab: ProfileSecondaryTab) => void;
  navigateToProfileTab: (tab: ProfileSecondaryTab, creatorId?: string) => void;
  activeModal: ModalType;
  setActiveModal: (modal: ModalType) => void;
  selectedCreation: Creation | null;
  setSelectedCreation: (creation: Creation | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  wallSearchQuery: string;
  setWallSearchQuery: (query: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  toggleMobileMenu: () => void;
  returnToPreviousPage: () => void;
  previousPageBeforeAuth: {
    view: ViewType;
    creatorId: string;
    circleId: string | null;
  };

  // Auth / Persona
  currentUser: UserAccount | null;
  activeProfile: CreatorProfile | null;
  switchUserPersona: (type: 'ravi' | 'ashwini' | 'pooja' | 'band' | 'art-school' | 'new' | 'admin' | 'guest') => void;
  loginAsCreator: (creatorId: string) => void;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  isArtExplorer: boolean;

  // Data collections
  creators: CreatorProfile[];
  creations: Creation[];
  posts: Post[];
  socialLinks: SocialLink[];
  addSocialLink: (creatorId: string, platform: SocialPlatform, url: string, label?: string, handle?: string) => void;
  removeSocialLink: (id: string) => void;
  updateSocialLink: (id: string, url: string, label?: string, handle?: string) => void;
  networks: NetworkItem[];
  circles: Circle[];
  verifications: VerificationApplication[];
  followedCreatorIds: string[];
  joinedCircleIds: string[];
  likedPostIds: string[];
  likedCreationIds: string[];
  bookmarkedPostIds: string[];

  // Art Explorer specific states & features
  events: ArtEvent[];
  attendingEventIds: string[];
  toggleAttendEvent: (eventId: string) => void;
  isAttendingEvent: (eventId: string) => boolean;
  savedCreationIds: string[];
  toggleSaveCreation: (creationId: string) => void;
  isSavedCreation: (creationId: string) => boolean;
  userCollections: ArtCollection[];
  createCollection: (data: { name: string; description: string; creationIds?: string[]; coverImage?: string }) => void;
  deleteCollection: (collectionId: string) => void;
  addCreationToCollection: (collectionId: string, creationId: string) => void;
  removeCreationFromCollection: (collectionId: string, creationId: string) => void;

  // Actions
  navigateToProfile: (creatorId: string) => void;
  navigateToPublicProfile: (creatorId: string) => void;
  navigateToCircle: (circleId: string, circleData?: Circle) => void;
  getProfessionalArtistId: () => string;
  getMusicBandId: () => string | null;
  toggleFollow: (creatorId: string) => void;
  isFollowing: (creatorId: string) => boolean;
  toggleLikePost: (postId: string) => void;
  toggleLikeCreation: (creationId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  isBookmarkedPost: (postId: string) => boolean;
  addPost: (
    text: string,
    mediaUrl?: string,
    creationId?: string,
    circleId?: string,
    circleName?: string,
    category?: string,
    postType?: Post['postType']
  ) => void;
  addComment: (postId: string, text: string) => void;
  addCreation: (creation: Omit<Creation, 'id' | 'createdAt' | 'likesCount'>) => Creation;
  updateCreation: (creationId: string, updates: Partial<Creation>) => void;
  deleteCreation: (creationId: string) => void;
  joinCircle: (circleId: string) => void;
  leaveCircle: (circleId: string) => void;
  createCircle: (data: { name: string; description: string; category: CreativeCategory; coverImage?: string }) => Circle;
  applyForVerification: (reasons: string[], evidenceNotes: string, evidenceUrl?: string) => void;
  reviewVerification: (id: string, status: VerificationStatus) => void;
  upgradeToPrime: (profileId: string) => void;
  downgradeToBasic: (profileId: string) => void;
  updateCreatorProfile: (profileId: string, updates: Partial<CreatorProfile>) => void;
  deleteBand: (bandId: string) => void;
  deletedProfiles: DeletedProfileRecord[];
  deleteUserProfile: (profileId: string, reason?: string) => void;
  clearDeletedProfilesLog: () => void;
  completeOnboarding: (data: {
    name: string;
    artistName?: string;
    email: string;
    userType: UserType;
    profileType: ProfileType;
    gender?: string;
    categories: CreativeCategory[];
    primaryCategory: CreativeCategory;
    mobileNumber: string;
    country: string;
    state: string;
    district: string;
    cityVillage: string;
    avatar?: string;
    coverPhoto?: string;
    bio?: string;
    artStyle?: string;
    experienceYears?: number;
    creatorType?: 'independent' | 'group';
    groupName?: string;
    region?: string;
    locality?: string;
    socials?: { platform: any; url: string }[];
    bandDetails?: BandProfileDetails;
    collectiveDetails?: CollectiveProfileDetails;
    schoolDetails?: ArtSchoolProfileDetails;
    organizationDetails?: OrganizationProfileDetails;
    publicFigureDetails?: PublicFigureProfileDetails;
    awards?: ArtistAward[];
    firstCreation?: {
      title: string;
      description: string;
      category: CreativeCategory;
      style: string;
      year: number;
      mediaUrl: string;
      externalUrl?: string;
    };
  }) => void;

  // Professional Artist Band / Ensemble Management
  createBandForArtist: (data: CreateBandInput) => CreatorProfile;
  getArtistCreatedBand: (artistId?: string) => CreatorProfile | undefined;

  // Admin moderation
  toggleFeatureCreator: (creatorId: string) => void;
  toggleSuspendCreator: (creatorId: string) => void;
  deletePost: (postId: string) => void;
  deleteCircle: (circleId: string) => void;
  getCreatorNetworks: (creator: CreatorProfile) => NetworkItem[];
  getRegionalCirclesForCreator: (creator: CreatorProfile | null) => RegionalCircle[];
  resetToDefaults: () => void;
  deleteAllUserData: () => void;

  // Real-Time & Gemini Multi-Turn Chat
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  openChatWithCreator: (creatorId: string) => void;
  openChatWithAdmin: () => void;
  sendChatMessage: (conversationId: string, text: string) => Promise<void>;

  // Language & i18n
  currentLanguage: string;
  setLanguage: (langCode: string) => void;
  t: (key: string) => string;

  // Push Notifications (Header running menu ticker)
  pushNotifications: PushNotification[];
  addPushNotification: (notification: Omit<PushNotification, 'id' | 'timestamp'>) => void;
  removePushNotification: (id: string) => void;
  clearAllPushNotifications: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Safe LocalStorage wrapper with automatic QuotaExceededError protection and cleanup
export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (typeof window === 'undefined') return null;
      return localStorage.getItem(key);
    } catch (e) {
      console.warn(`[safeStorage] getItem failed for "${key}":`, e);
      return null;
    }
  },
  setItem: (key: string, value: string): boolean => {
    if (typeof window === 'undefined') return false;
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err: any) {
      console.warn(`[safeStorage] Storage quota or write error on "${key}":`, err?.message || err);
      // Emergency recovery for QuotaExceededError: clear transient/cache keys
      try {
        localStorage.removeItem('artistocean_chat_messages');
        localStorage.removeItem('artistocean_push_notifications');
        localStorage.removeItem('artistocean_verifications');
        localStorage.removeItem('artistocean_events');
        localStorage.removeItem('artistocean_attending_events');
        localStorage.removeItem('artistocean_bookmarked_posts');
        localStorage.setItem(key, value);
        return true;
      } catch {
        console.warn(`[safeStorage] Quota still exceeded for "${key}". Skipping write to prevent app crash.`);
        return false;
      }
    }
  },
  removeItem: (key: string): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch {}
  },
  clear: (): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.clear();
      }
    } catch {}
  },
};

// One-time clean wipe of bloated legacy cache to ensure 100% fresh, clean state and fix any QuotaExceededError
if (typeof window !== 'undefined') {
  const PURGE_FLAG = 'artistocean_storage_recovery_v9';
  if (safeStorage.getItem(PURGE_FLAG) !== 'true') {
    safeStorage.clear();
    try {
      sessionStorage.clear();
    } catch {}
    safeStorage.setItem(PURGE_FLAG, 'true');
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Deleted profiles audit log (tracked in Admin Panel, persisted independently of user deletion)
  const [deletedProfiles, setDeletedProfiles] = useState<DeletedProfileRecord[]>(() => {
    const saved = safeStorage.getItem('artistocean_deleted_profiles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const getDeletedProfileIdSet = (): Set<string> => {
    try {
      const saved = safeStorage.getItem('artistocean_deleted_profiles');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return new Set(parsed.map((d: DeletedProfileRecord) => d.profileId));
        }
      }
    } catch (e) {}
    return new Set();
  };

  // Load from localStorage or defaults
  const [creators, setCreators] = useState<CreatorProfile[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_creators');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (parsed.length === 0 && deletedIds.size > 0) {
            return [];
          }
          if (parsed.length > 0) {
            const filteredParsed = parsed.filter((c: CreatorProfile) => !deletedIds.has(c.id));
            const existingIds = new Set(filteredParsed.map((c: CreatorProfile) => c.id));
            const missing = INITIAL_CREATORS.filter((c) => !existingIds.has(c.id) && !deletedIds.has(c.id));
            const combined = [...filteredParsed, ...missing];
            const hasPaidPrime = safeStorage.getItem('artistocean_explorer_prime_paid') === 'true';
            return combined.map((c: CreatorProfile) => {
              if (c.userType === 'Art Explorer' && !hasPaidPrime && c.id === 'creator-ashwini') {
                return { ...c, tier: 'basic' as const };
              }
              if (c.id === 'creator-ravi' && !c.createdBandId && !deletedIds.has('creator-band-deccan')) {
                return { ...c, createdBandId: 'creator-band-deccan', email: c.email || 'ravispalett@gmail.com' };
              }
              if (c.id === 'creator-band-deccan' && c.bandDetails && !c.bandDetails.registrantId) {
                return {
                  ...c,
                  bandDetails: {
                    ...c.bandDetails,
                    registrantId: 'creator-ravi',
                    registrantName: 'Ravi Shankar V.',
                    registrantEmail: 'ravispalett@gmail.com',
                  },
                };
              }
              return c;
            });
          }
        }
      } catch (e) {}
    }
    return INITIAL_CREATORS.filter((c) => !deletedIds.has(c.id));
  });

  const [creations, setCreations] = useState<Creation[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_creations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (parsed.length === 0 && deletedIds.size > 0) return [];
          if (parsed.length > 0) {
            const filteredParsed = parsed.filter((c: Creation) => !deletedIds.has(c.creatorId));
            const existingIds = new Set(filteredParsed.map((c: Creation) => c.id));
            const missing = INITIAL_CREATIONS.filter(
              (c) => !existingIds.has(c.id) && !deletedIds.has(c.creatorId)
            );
            return [...filteredParsed, ...missing];
          }
        }
      } catch (e) {}
    }
    return INITIAL_CREATIONS.filter((c) => !deletedIds.has(c.creatorId));
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_posts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          if (parsed.length === 0 && deletedIds.size > 0) return [];
          if (parsed.length > 0) {
            const filteredParsed = parsed.filter((p: Post) => !deletedIds.has(p.creatorId));
            const existingIds = new Set(filteredParsed.map((p: Post) => p.id));
            const missing = INITIAL_POSTS.filter(
              (p) => !existingIds.has(p.id) && !deletedIds.has(p.creatorId)
            );
            return [...filteredParsed, ...missing];
          }
        }
      } catch (e) {}
    }
    return INITIAL_POSTS.filter((p) => !deletedIds.has(p.creatorId));
  });

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_social_links');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filteredParsed = parsed.filter((s: SocialLink) => !deletedIds.has(s.creatorId));
          if (filteredParsed.length > 0) {
            const map = new Map(filteredParsed.map((s: SocialLink) => [s.id, s]));
            for (const init of INITIAL_SOCIAL_LINKS) {
              if (!map.has(init.id) && !deletedIds.has(init.creatorId)) {
                filteredParsed.push(init);
              }
            }
            return filteredParsed;
          }
          if (deletedIds.size > 0) return [];
        }
      } catch (e) {}
    }
    return INITIAL_SOCIAL_LINKS.filter((s) => !deletedIds.has(s.creatorId));
  });

  const [networks, setNetworks] = useState<NetworkItem[]>(() => {
    const saved = safeStorage.getItem('artistocean_networks');
    return saved ? JSON.parse(saved) : INITIAL_NETWORKS;
  });

  const [circles, setCircles] = useState<Circle[]>(() => {
    const saved = safeStorage.getItem('artistocean_circles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const initialMap = new Map(INITIAL_CIRCLES.map((c) => [c.id, c]));
          const updated = parsed.map((c: Circle) => {
            const initial = initialMap.get(c.id);
            if (initial) {
              return { ...c, coverImage: initial.coverImage, description: initial.description, name: initial.name };
            }
            return c;
          });
          for (const initCircle of INITIAL_CIRCLES) {
            if (!updated.some((c) => c.id === initCircle.id)) {
              updated.push(initCircle);
            }
          }
          return updated;
        }
      } catch (e) {}
    }
    return INITIAL_CIRCLES;
  });

  const [verifications, setVerifications] = useState<VerificationApplication[]>(() => {
    const saved = safeStorage.getItem('artistocean_verifications');
    return saved ? JSON.parse(saved) : INITIAL_VERIFICATIONS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = safeStorage.getItem('artistocean_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) return parsed;
      } catch (e) {}
    }
    return null;
  });

  const DEFAULT_FOLLOWED_IDS = [
    'creator-ravi',
    'creator-kavita',
    'creator-raghu',
    'creator-arundhati',
    'creator-padma',
    'creator-vikram',
    'creator-mickey',
    'creator-ranveer',
    'creator-sameer',
    'creator-dhruv',
    'creator-ratan',
    'creator-ramlal',
    'creator-gayatri',
    'creator-dakshina',
  ];

  const [followedCreatorIds, setFollowedCreatorIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_followed');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // fallback
      }
    }
    return DEFAULT_FOLLOWED_IDS;
  });

  const [joinedCircleIds, setJoinedCircleIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_joined_circles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [likedCreationIds, setLikedCreationIds] = useState<string[]>([]);
  const [bookmarkedPostIds, setBookmarkedPostIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_bookmarked_posts');
    return saved ? JSON.parse(saved) : [];
  });

  // Art Explorer state
  const [events, setEvents] = useState<ArtEvent[]>(() => {
    const saved = safeStorage.getItem('artistocean_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_EVENTS;
  });

  const [attendingEventIds, setAttendingEventIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_attending_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  const [savedCreationIds, setSavedCreationIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_saved_creations');
    return saved ? JSON.parse(saved) : [];
  });

  const [userCollections, setUserCollections] = useState<ArtCollection[]>(() => {
    const saved = safeStorage.getItem('artistocean_collections');
    return saved ? JSON.parse(saved) : INITIAL_COLLECTIONS;
  });

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState('admin');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = safeStorage.getItem('artistocean_chat_messages');
    return saved ? JSON.parse(saved) : [];
  });
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Navigation state - starts on landing / clean state with recreate options, supports /academia URL
  const [currentView, setCurrentViewState] = useState<ViewType>(() => {
    if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/academia')) {
      return 'academia';
    }
    return 'landing';
  });

  const setCurrentView = (view: ViewType) => {
    setCurrentViewState(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'academia' ? '/academia' : view === 'landing' ? '/' : `/${view}`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ view }, '', targetPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/academia' || path.startsWith('/academia')) {
        setCurrentViewState('academia');
      } else if (path === '/home') {
        setCurrentViewState('home');
      } else if (path === '/discover') {
        setCurrentViewState('discover');
      } else if (path === '/circles' || path.startsWith('/circles')) {
        setCurrentViewState('circles');
      } else if (path === '/profile' || path.startsWith('/profile')) {
        setCurrentViewState('profile');
      } else {
        setCurrentViewState('landing');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>('');
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [wallSearchQuery, setWallSearchQuery] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const [activeProfileTab, setActiveProfileTab] = useState<ProfileSecondaryTab>('details');

  // Push Notifications state (prioritizing recent pushes)
  const [pushNotifications, setPushNotifications] = useState<PushNotification[]>(() => {
    const saved = safeStorage.getItem('artistocean_push_notifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_PUSH_NOTIFICATIONS;
  });

  const addPushNotification = (notif: Omit<PushNotification, 'id' | 'timestamp'>) => {
    const newNotif: PushNotification = {
      ...notif,
      id: `push-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      isPriority: notif.isPriority ?? true,
    };
    setPushNotifications((prev) => {
      const updated = [newNotif, ...prev.filter((n) => n.message !== notif.message)];
      safeStorage.setItem('artistocean_push_notifications', JSON.stringify(updated.slice(0, 30)));
      return updated;
    });
  };

  const removePushNotification = (id: string) => {
    setPushNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      safeStorage.setItem('artistocean_push_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllPushNotifications = () => {
    setPushNotifications([]);
    safeStorage.removeItem('artistocean_push_notifications');
  };

  // Store page/view state before onboarding or login was triggered
  const [previousPageBeforeAuth, setPreviousPageBeforeAuth] = useState<{
    view: ViewType;
    creatorId: string;
    circleId: string | null;
  }>({
    view: 'landing',
    creatorId: '',
    circleId: null,
  });

  const prevModalRef = useRef<ModalType>(null);
  useEffect(() => {
    // When opening an auth or onboarding modal from null (i.e. user was browsing a page)
    if (
      (activeModal === 'onboarding' || activeModal === 'login') &&
      prevModalRef.current === null
    ) {
      setPreviousPageBeforeAuth({
        view: currentView,
        creatorId: selectedCreatorId,
        circleId: selectedCircleId,
      });
    }
    prevModalRef.current = activeModal;
  }, [activeModal, currentView, selectedCreatorId, selectedCircleId]);

  // Return to the previous page that triggered onboarding or signup
  const returnToPreviousPage = () => {
    setActiveModal(null);
    setCurrentView(previousPageBeforeAuth.view);
    if (previousPageBeforeAuth.creatorId) {
      setSelectedCreatorId(previousPageBeforeAuth.creatorId);
    }
    if (previousPageBeforeAuth.circleId) {
      setSelectedCircleId(previousPageBeforeAuth.circleId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Language & i18n state
  const [currentLanguage, setCurrentLanguageState] = useState<string>(() => {
    return safeStorage.getItem('artistocean_language') || 'en';
  });

  const setLanguage = (langCode: string) => {
    setCurrentLanguageState(langCode);
    safeStorage.setItem('artistocean_language', langCode);
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === langCode);
    if (lang) {
      showToast(`Language switched to ${lang.nativeName} (${lang.name})`);
    }
  };

  const t = (key: string) => getTranslation(currentLanguage, key);

  // Sync to localStorage safely
  useEffect(() => {
    safeStorage.setItem('artistocean_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    safeStorage.setItem('artistocean_creators', JSON.stringify(creators));
  }, [creators]);

  useEffect(() => {
    safeStorage.setItem('artistocean_deleted_profiles', JSON.stringify(deletedProfiles));
  }, [deletedProfiles]);

  useEffect(() => {
    safeStorage.setItem('artistocean_creations', JSON.stringify(creations));
  }, [creations]);

  useEffect(() => {
    safeStorage.setItem('artistocean_posts', JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    safeStorage.setItem('artistocean_social_links', JSON.stringify(socialLinks));
  }, [socialLinks]);

  useEffect(() => {
    safeStorage.setItem('artistocean_networks', JSON.stringify(networks));
  }, [networks]);

  useEffect(() => {
    safeStorage.setItem('artistocean_circles', JSON.stringify(circles));
  }, [circles]);

  useEffect(() => {
    safeStorage.setItem('artistocean_verifications', JSON.stringify(verifications));
  }, [verifications]);

  useEffect(() => {
    safeStorage.setItem('artistocean_current_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    safeStorage.setItem('artistocean_followed', JSON.stringify(followedCreatorIds));
  }, [followedCreatorIds]);

  useEffect(() => {
    safeStorage.setItem('artistocean_joined_circles', JSON.stringify(joinedCircleIds));
  }, [joinedCircleIds]);

  useEffect(() => {
    safeStorage.setItem('artistocean_bookmarked_posts', JSON.stringify(bookmarkedPostIds));
  }, [bookmarkedPostIds]);

  useEffect(() => {
    safeStorage.setItem('artistocean_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    safeStorage.setItem('artistocean_attending_events', JSON.stringify(attendingEventIds));
  }, [attendingEventIds]);

  useEffect(() => {
    safeStorage.setItem('artistocean_saved_creations', JSON.stringify(savedCreationIds));
  }, [savedCreationIds]);

  useEffect(() => {
    safeStorage.setItem('artistocean_collections', JSON.stringify(userCollections));
  }, [userCollections]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const activeProfile =
    (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : undefined) ||
    creators.find(
      (c) =>
        c.userId === currentUser?.id &&
        c.profileType !== 'Music Band / Ensemble' &&
        !c.bandDetails
    ) ||
    creators.find((c) => c.userId === currentUser?.id) ||
    null;

  // Synchronize joined circles strictly to the active profile's 3 preseeded regional circles
  useEffect(() => {
    if (activeProfile) {
      const activeRegionalCircles = getCreatorRegionalCircles(activeProfile).map((c) => c.id);
      setJoinedCircleIds(activeRegionalCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(activeRegionalCircles));
    }
  }, [activeProfile?.id]);

  const navigateToProfile = (creatorId: string) => {
    setSelectedCreatorId(creatorId);
    setActiveProfileTab('details');
    setCurrentView('profile');
    window.dispatchEvent(new CustomEvent('artistocean:reset-profile-subpage'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPublicProfile = (creatorId: string) => {
    const targetId = creatorId || selectedCreatorId || activeProfile?.id || currentUser?.profileId || (creators[0]?.id ?? '');
    if (targetId) setSelectedCreatorId(targetId);
    setActiveProfileTab('public-profile');
    setCurrentView('profile');
    window.dispatchEvent(new CustomEvent('artistocean:set-profile-tab', { detail: { tab: 'public-profile', creatorId: targetId } }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToProfileTab = (tab: ProfileSecondaryTab, creatorId?: string) => {
    const targetId = creatorId || selectedCreatorId || activeProfile?.id || currentUser?.profileId || (creators[0]?.id ?? '');
    if (targetId) setSelectedCreatorId(targetId);
    setActiveProfileTab(tab);
    setCurrentView('profile');
    window.dispatchEvent(new CustomEvent('artistocean:set-profile-tab', { detail: { tab, creatorId: targetId } }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCircle = (circleId: string, circleData?: Circle) => {
    if (circleData) {
      setCircles((prev) => {
        if (!prev.some((c) => c.id === circleId)) {
          return [circleData, ...prev];
        }
        return prev;
      });
    }
    setSelectedCircleId(circleId);
    setCurrentView('circle-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getProfessionalArtistId = (): string => {
    const isBand = (c?: CreatorProfile | null) =>
      Boolean(c && (c.profileType === 'Music Band / Ensemble' || Boolean(c.bandDetails)));

    if (activeProfile && !isBand(activeProfile)) {
      return activeProfile.id;
    }

    if (activeProfile?.bandDetails?.registrantId) {
      const reg = creators.find((c) => c.id === activeProfile.bandDetails?.registrantId && !isBand(c));
      if (reg) return reg.id;
    }

    const creatorByBand = creators.find(
      (c) =>
        !isBand(c) &&
        (c.createdBandId === currentUser?.profileId ||
          c.createdBandId === activeProfile?.id ||
          c.createdBandId === selectedCreatorId)
    );
    if (creatorByBand) return creatorByBand.id;

    const currentCreator = creators.find((c) => c.id === currentUser?.profileId && !isBand(c));
    if (currentCreator) return currentCreator.id;

    const byUserId = creators.find((c) => c.userId === currentUser?.id && !isBand(c));
    if (byUserId) return byUserId.id;

    const fallbackArtist =
      creators.find((c) => c.id === 'creator-ravi' && !isBand(c)) ||
      creators.find((c) => c.userType === 'Professional Artist' && !isBand(c)) ||
      creators.find((c) => !isBand(c));
    return fallbackArtist?.id || '';
  };

  const getMusicBandId = (): string | null => {
    if (activeProfile?.profileType === 'Music Band / Ensemble' || activeProfile?.bandDetails) return activeProfile.id;
    if (activeProfile?.createdBandId) return activeProfile.createdBandId;
    const currCreator = creators.find((c) => c.id === currentUser?.profileId);
    if (currCreator?.createdBandId) return currCreator.createdBandId;
    if (currCreator?.profileType === 'Music Band / Ensemble' || currCreator?.bandDetails) return currCreator.id;
    const bandCreator = creators.find(
      (c) =>
        (c.profileType === 'Music Band / Ensemble' || Boolean(c.bandDetails)) &&
        (c.bandDetails?.registrantId === activeProfile?.id ||
          c.bandDetails?.registrantId === currentUser?.profileId ||
          (currentUser?.id && c.userId === currentUser.id))
    );
    if (bandCreator) return bandCreator.id;
    return null;
  };

  const isFollowing = (creatorId: string) => {
    return followedCreatorIds.includes(creatorId);
  };

  const toggleFollow = (creatorId: string) => {
    const isNowFollowing = !followedCreatorIds.includes(creatorId);
    setFollowedCreatorIds((prev) =>
      isNowFollowing ? [...prev, creatorId] : prev.filter((id) => id !== creatorId)
    );

    setCreators((prev) =>
      prev.map((c) => {
        if (c.id === creatorId) {
          return {
            ...c,
            stats: {
              ...c.stats,
              followersCount: Math.max(0, c.stats.followersCount + (isNowFollowing ? 1 : -1)),
            },
          };
        }
        return c;
      })
    );

    showToast(isNowFollowing ? '✨ Followed artist' : 'Unfollowed artist');
  };

  const toggleLikePost = (postId: string) => {
    const isLiked = likedPostIds.includes(postId);
    setLikedPostIds((prev) => (isLiked ? prev.filter((id) => id !== postId) : [...prev, postId]));
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            likesCount: Math.max(0, p.likesCount + (isLiked ? -1 : 1)),
          };
        }
        return p;
      })
    );
  };

  const toggleLikeCreation = (creationId: string) => {
    const isLiked = likedCreationIds.includes(creationId);
    setLikedCreationIds((prev) => (isLiked ? prev.filter((id) => id !== creationId) : [...prev, creationId]));
    setCreations((prev) =>
      prev.map((c) => {
        if (c.id === creationId) {
          return {
            ...c,
            likesCount: Math.max(0, c.likesCount + (isLiked ? -1 : 1)),
          };
        }
        return c;
      })
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    if (!currentUser) {
      setActiveModal('login');
      return;
    }
    const isBookmarked = bookmarkedPostIds.includes(postId);
    if (isBookmarked) {
      setBookmarkedPostIds((prev) => prev.filter((id) => id !== postId));
      showToast('Removed from saved bookmarks');
    } else {
      setBookmarkedPostIds((prev) => [...prev, postId]);
      showToast('Post bookmarked to your saved collection');
    }
  };

  const isBookmarkedPost = (postId: string) => bookmarkedPostIds.includes(postId);

  const addPost = (
    text: string,
    mediaUrl?: string,
    creationId?: string,
    circleId?: string,
    circleName?: string,
    category?: string,
    postType?: Post['postType']
  ) => {
    if (!currentUser || !activeProfile) {
      showToast('Please sign in to publish a post');
      return;
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      creatorId: activeProfile.id,
      text,
      mediaUrl: mediaUrl || undefined,
      creationId: creationId || undefined,
      circleId: circleId || undefined,
      circleName: circleName || undefined,
      category: category || activeProfile.primaryCategory,
      postType: postType || (creationId ? 'creation' : 'artist'),
      state: activeProfile.state || activeProfile.region,
      district: activeProfile.district || activeProfile.locality,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      commentsCount: 0,
      reachCount: 1,
      comments: [],
    };

    setPosts([newPost, ...posts]);
    const authorName = activeProfile?.artistName || activeProfile?.name || currentUser?.name || 'Artist';
    addPushNotification({
      title: 'New Community Post',
      message: `${authorName}: "${text.slice(0, 75)}${text.length > 75 ? '...' : ''}"`,
      type: 'post',
      isPriority: true,
      linkView: 'home',
      category: 'Feed',
    });
    showToast('Post published to your feed and profile');
  };

  const addComment = (postId: string, text: string) => {
    if (!text.trim() || !currentUser) return;
    const authorName = activeProfile?.name || currentUser.name || 'Artistocean Member';
    const authorAvatar =
      activeProfile?.avatar ||
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newComment = {
            id: `comment-${Date.now()}`,
            userId: currentUser.id,
            userName: authorName,
            userAvatar: authorAvatar,
            text,
            createdAt: new Date().toISOString(),
          };
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [...(p.comments || []), newComment],
          };
        }
        return p;
      })
    );
    showToast('Comment added');
  };

  const addCreation = (data: Omit<Creation, 'id' | 'createdAt' | 'likesCount'>): Creation => {
    const newCreation: Creation = {
      ...data,
      id: `creation-${Date.now()}`,
      createdAt: new Date().toISOString(),
      likesCount: 0,
    };

    setCreations([newCreation, ...creations]);

    const creatorName = activeProfile?.artistName || activeProfile?.name || 'Artist';
    addPushNotification({
      title: 'New Artwork Published',
      message: `${creatorName} released "${newCreation.title}" in ${newCreation.category}`,
      type: 'creation',
      isPriority: true,
      linkView: 'profile',
      targetId: activeProfile?.id,
      category: newCreation.category,
    });

    // Update creator creation stats
    if (activeProfile) {
      setCreators((prev) =>
        prev.map((c) =>
          c.id === activeProfile.id
            ? { ...c, stats: { ...c.stats, creationsCount: c.stats.creationsCount + 1 } }
            : c
        )
      );
    }

    return newCreation;
  };

  const updateCreation = (creationId: string, updates: Partial<Creation>) => {
    setCreations((prev) =>
      prev.map((c) => (c.id === creationId ? { ...c, ...updates } : c))
    );
    showToast('Track updated successfully');
  };

  const deleteCreation = (creationId: string) => {
    setCreations((prev) => prev.filter((c) => c.id !== creationId));
    showToast('Track removed from album');
  };

  const joinCircle = (circleId: string) => {
    if (joinedCircleIds.includes(circleId)) return;
    setJoinedCircleIds([...joinedCircleIds, circleId]);
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, memberCount: c.memberCount + 1 } : c))
    );
    showToast('Joined circle');
  };

  const leaveCircle = (circleId: string) => {
    setJoinedCircleIds(joinedCircleIds.filter((id) => id !== circleId));
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, memberCount: Math.max(0, c.memberCount - 1) } : c))
    );
    showToast('Left circle');
  };

  const toggleAttendEvent = (eventId: string) => {
    if (attendingEventIds.includes(eventId)) {
      setAttendingEventIds(attendingEventIds.filter((id) => id !== eventId));
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, attendeesCount: Math.max(0, e.attendeesCount - 1) } : e))
      );
      showToast('Removed RSVP for event');
    } else {
      setAttendingEventIds([...attendingEventIds, eventId]);
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, attendeesCount: e.attendeesCount + 1 } : e))
      );
      showToast('RSVP confirmed! Added to your attending events');
    }
  };

  const isAttendingEvent = (eventId: string) => attendingEventIds.includes(eventId);

  const toggleSaveCreation = (creationId: string) => {
    if (savedCreationIds.includes(creationId)) {
      setSavedCreationIds(savedCreationIds.filter((id) => id !== creationId));
      showToast('Removed from saved favorites');
    } else {
      setSavedCreationIds([...savedCreationIds, creationId]);
      showToast('Saved to your Art Explorer favorites');
    }
  };

  const isSavedCreation = (creationId: string) => savedCreationIds.includes(creationId);

  const createCollection = (data: { name: string; description: string; creationIds?: string[]; coverImage?: string }) => {
    const newCol: ArtCollection = {
      id: `col-${Date.now()}`,
      name: data.name,
      description: data.description,
      creatorId: activeProfile?.userId || currentUser?.id || 'explorer',
      creationIds: data.creationIds || [],
      coverImage: data.coverImage || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80',
      createdAt: new Date().toISOString().split('T')[0],
      isPrivate: false,
    };
    setUserCollections([newCol, ...userCollections]);
    showToast(`Collection "${data.name}" created!`);
  };

  const deleteCollection = (collectionId: string) => {
    setUserCollections(userCollections.filter((c) => c.id !== collectionId));
    showToast('Collection removed');
  };

  const addCreationToCollection = (collectionId: string, creationId: string) => {
    setUserCollections((prev) =>
      prev.map((c) => {
        if (c.id === collectionId && !c.creationIds.includes(creationId)) {
          return { ...c, creationIds: [...c.creationIds, creationId] };
        }
        return c;
      })
    );
    showToast('Added to collection');
  };

  const removeCreationFromCollection = (collectionId: string, creationId: string) => {
    setUserCollections((prev) =>
      prev.map((c) => {
        if (c.id === collectionId) {
          return { ...c, creationIds: c.creationIds.filter((id) => id !== creationId) };
        }
        return c;
      })
    );
    showToast('Removed from collection');
  };

  const createCircle = (data: {
    name: string;
    description: string;
    category: CreativeCategory;
    coverImage?: string;
  }): Circle => {
    const creatorId = activeProfile?.id || 'creator-ravi';
    const creatorName = activeProfile?.artistName || 'Artistocean Member';

    const newCircle: Circle = {
      id: `circle-${Date.now()}`,
      name: data.name,
      description: data.description,
      category: data.category,
      creatorId,
      creatorName,
      memberCount: 1,
      coverImage:
        data.coverImage ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
      rules: ['Respect original work and constructive collaboration', 'No promotional spam'],
      createdAt: new Date().toISOString().split('T')[0],
    };

    setCircles([newCircle, ...circles]);
    setJoinedCircleIds([...joinedCircleIds, newCircle.id]);
    addPushNotification({
      title: 'New Creative Circle Founded',
      message: `${creatorName} founded "${data.name}" in ${data.category}`,
      type: 'circle',
      isPriority: true,
      linkView: 'circles',
      category: data.category,
    });
    showToast(`Circle "${data.name}" created!`);
    return newCircle;
  };

  const applyForVerification = (reasons: string[], evidenceNotes: string, evidenceUrl?: string) => {
    if (!currentUser || !activeProfile) return;

    const newApp: VerificationApplication = {
      id: `verif-${Date.now()}`,
      userId: currentUser.id,
      applicantName: activeProfile.name,
      artistName: activeProfile.artistName,
      primaryCategory: activeProfile.primaryCategory,
      reasons,
      evidenceNotes,
      evidenceUrl,
      submittedAt: new Date().toISOString(),
      status: 'pending',
    };

    setVerifications([newApp, ...verifications]);
    setCreators((prev) =>
      prev.map((c) => (c.id === activeProfile.id ? { ...c, verificationStatus: 'pending' } : c))
    );
    showToast('Verification application submitted for review');
  };

  const reviewVerification = (id: string, status: VerificationStatus) => {
    setVerifications((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status, reviewedAt: new Date().toISOString() } : v))
    );

    const targetApp = verifications.find((v) => v.id === id);
    if (targetApp) {
      setCreators((prev) =>
        prev.map((c) => (c.userId === targetApp.userId ? { ...c, verificationStatus: status } : c))
      );
    }
    showToast(`Verification status set to: ${status}`);
  };

  const upgradeToPrime = (profileId: string) => {
    const target = creators.find((c) => c.id === profileId);
    const isExplorer = target?.userType === 'Art Explorer' || profileId === 'creator-ashwini';
    if (isExplorer) {
      safeStorage.setItem('artistocean_explorer_prime_paid', 'true');
    }
    setCreators((prev) => {
      const updated = prev.map((c) => (c.id === profileId ? { ...c, tier: 'prime' as const } : c));
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    showToast(
      isExplorer
        ? '🎉 Congratulations! Upgraded to Prime Art Explorer. Prime Seal is now active!'
        : '🎉 Upgraded to Prime Plan! Prime Seal and all patron features unlocked.'
    );
  };

  const downgradeToBasic = (profileId: string) => {
    const target = creators.find((c) => c.id === profileId);
    const isExplorer = target?.userType === 'Art Explorer' || profileId === 'creator-ashwini';
    if (isExplorer) {
      safeStorage.removeItem('artistocean_explorer_prime_paid');
    }
    setCreators((prev) => {
      const updated = prev.map((c) => (c.id === profileId ? { ...c, tier: 'basic' as const } : c));
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    showToast(
      isExplorer
        ? 'Profile reset to default Art Explorer Basic Seal.'
        : 'Plan set to Basic. Basic Seal active.'
    );
  };

  const updateCreatorProfile = (profileId: string, updates: Partial<CreatorProfile>) => {
    setCreators((prev) => {
      const updated = prev.map((c) => (c.id === profileId ? { ...c, ...updates } : c));
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    if (activeProfile?.id === profileId) {
      if (updates.name || updates.email || updates.avatar) {
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                name: updates.name || prev.name,
                email: updates.email || prev.email,
                avatar: updates.avatar || prev.avatar,
              }
            : prev
        );
      }
    }
    showToast('Profile information updated successfully!');
  };

  const deleteBand = (bandId: string) => {
    setCreators((prev) => {
      const updated = prev
        .filter((c) => c.id !== bandId)
        .map((c) => (c.createdBandId === bandId ? { ...c, createdBandId: undefined } : c));
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    showToast('🗑️ Music Band / Ensemble deleted successfully.');
  };

  const deleteUserProfile = (profileId: string, reason?: string) => {
    const target = creators.find((c) => c.id === profileId);
    if (!target) {
      showToast('Profile not found.');
      return;
    }

    const idsToRemove = new Set<string>([profileId]);
    if (target.profileType !== 'Music Band / Ensemble') {
      if (target.createdBandId) {
        idsToRemove.add(target.createdBandId);
      }
      for (const c of creators) {
        if (
          (c.profileType === 'Music Band / Ensemble' || Boolean(c.bandDetails)) &&
          (c.bandDetails?.registrantId === profileId || c.userId === target.userId)
        ) {
          idsToRemove.add(c.id);
        }
      }
    }

    const removedCreationsList = creations.filter((cr) => idsToRemove.has(cr.creatorId));
    const removedCreationIds = new Set(removedCreationsList.map((cr) => cr.id));
    const removedPostsList = posts.filter((p) => idsToRemove.has(p.creatorId));
    const removedSocialsList = socialLinks.filter((s) => idsToRemove.has(s.creatorId));
    const removedCollectionsList = userCollections.filter((col) => idsToRemove.has(col.creatorId));
    const removedVerificationsList = verifications.filter(
      (v) => v.userId === target.userId || idsToRemove.has(v.userId)
    );
    const removedMessagesList = chatMessages.filter(
      (m) => idsToRemove.has(m.conversationId) || idsToRemove.has(m.senderId) || m.senderId === target.userId
    );

    const isSelfDelete =
      !currentUser?.isAdmin ||
      currentUser?.profileId === profileId ||
      idsToRemove.has(currentUser?.profileId || '');

    const locationParts = [
      target.cityVillage || target.locality,
      target.district,
      target.state || target.region,
      target.country,
    ].filter(Boolean);

    const record: DeletedProfileRecord = {
      id: `del-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      profileId: target.id,
      userId: target.userId,
      aoId: getArtistOceanId(target),
      name: target.name,
      artistName: target.artistName || target.name,
      email: target.email,
      mobileNumber: target.mobileNumber,
      avatar: target.avatar,
      userType: target.userType || 'Professional Artist',
      profileType: target.profileType,
      primaryCategory: target.primaryCategory,
      location: locationParts.join(', ') || 'India',
      tier: target.tier,
      verificationStatus: target.verificationStatus,
      joinedAt: target.joinedAt,
      deletedAt: new Date().toISOString(),
      deletedBy: currentUser?.isAdmin && currentUser?.profileId !== profileId ? 'admin' : 'self',
      reason: reason?.trim() || 'User requested permanent account & data deletion',
      removedCounts: {
        creations: removedCreationsList.length,
        posts: removedPostsList.length,
        socialLinks: removedSocialsList.length,
        collections: removedCollectionsList.length,
        verifications: removedVerificationsList.length,
        chatMessages: removedMessagesList.length,
      },
    };

    const nextDeletedProfiles = [record, ...deletedProfiles];
    setDeletedProfiles(nextDeletedProfiles);
    safeStorage.setItem('artistocean_deleted_profiles', JSON.stringify(nextDeletedProfiles));

    // Remove profile(s) from creators
    const nextCreators = creators
      .filter((c) => !idsToRemove.has(c.id))
      .map((c) =>
        c.createdBandId && idsToRemove.has(c.createdBandId) ? { ...c, createdBandId: undefined } : c
      );
    setCreators(nextCreators);
    safeStorage.setItem('artistocean_creators', JSON.stringify(nextCreators));

    // Remove all creations authored by this user
    const nextCreations = creations.filter((cr) => !idsToRemove.has(cr.creatorId));
    setCreations(nextCreations);
    safeStorage.setItem('artistocean_creations', JSON.stringify(nextCreations));

    // Remove all posts and comments authored by this user
    const nextPosts = posts
      .filter((p) => !idsToRemove.has(p.creatorId))
      .map((p) => ({
        ...p,
        comments: (p.comments || []).filter(
          (cm) => !idsToRemove.has(cm.userId) && cm.userId !== target.userId
        ),
      }));
    setPosts(nextPosts);
    safeStorage.setItem('artistocean_posts', JSON.stringify(nextPosts));

    // Remove all linked social accounts
    const nextSocials = socialLinks.filter((s) => !idsToRemove.has(s.creatorId));
    setSocialLinks(nextSocials);
    safeStorage.setItem('artistocean_social_links', JSON.stringify(nextSocials));

    // Remove verification records
    const nextVerifications = verifications.filter(
      (v) => v.userId !== target.userId && !idsToRemove.has(v.userId)
    );
    setVerifications(nextVerifications);
    safeStorage.setItem('artistocean_verifications', JSON.stringify(nextVerifications));

    // Remove collections owned by user and scrub deleted creation IDs
    const nextCollections = userCollections
      .filter((col) => !idsToRemove.has(col.creatorId))
      .map((col) => ({
        ...col,
        creationIds: col.creationIds.filter((id) => !removedCreationIds.has(id)),
      }));
    setUserCollections(nextCollections);
    safeStorage.setItem('artistocean_collections', JSON.stringify(nextCollections));

    // Remove chat messages associated with user
    const nextChatMessages = chatMessages.filter(
      (m) => !idsToRemove.has(m.conversationId) && !idsToRemove.has(m.senderId) && m.senderId !== target.userId
    );
    setChatMessages(nextChatMessages);
    safeStorage.setItem('artistocean_chat_messages', JSON.stringify(nextChatMessages));

    // Remove events organized by user
    const nextEvents = events.filter((ev) => !ev.organizerId || !idsToRemove.has(ev.organizerId));
    setEvents(nextEvents);
    safeStorage.setItem('artistocean_events', JSON.stringify(nextEvents));

    // Remove custom user-created circles (preserve preseeded circles)
    const initialCircleIds = new Set(INITIAL_CIRCLES.map((c) => c.id));
    const nextCircles = circles.filter(
      (c) => initialCircleIds.has(c.id) || !idsToRemove.has(c.creatorId)
    );
    setCircles(nextCircles);
    safeStorage.setItem('artistocean_circles', JSON.stringify(nextCircles));

    // Clean session state if deleting current logged-in profile
    const deletedIsCurrentSession =
      Boolean(currentUser?.profileId && idsToRemove.has(currentUser.profileId)) ||
      Boolean(currentUser?.id === target.userId && !currentUser?.isAdmin) ||
      isSelfDelete;

    if (deletedIsCurrentSession && !currentUser?.isAdmin) {
      setCurrentUser(null);
      safeStorage.removeItem('artistocean_current_user');
      safeStorage.removeItem('artistocean_explorer_prime_paid');
      setFollowedCreatorIds([]);
      safeStorage.removeItem('artistocean_followed');
      setJoinedCircleIds([]);
      safeStorage.removeItem('artistocean_joined_circles');
      setLikedPostIds([]);
      setLikedCreationIds([]);
      setBookmarkedPostIds([]);
      safeStorage.removeItem('artistocean_bookmarked_posts');
      setAttendingEventIds([]);
      safeStorage.removeItem('artistocean_attending_events');
      setSavedCreationIds([]);
      safeStorage.removeItem('artistocean_saved_creations');
      setIsChatOpen(false);
      setSelectedCreatorId('');
      setSelectedCircleId(null);
      setSelectedCreation(null);
      setActiveModal(null);
      setActiveProfileTab('details');
      setIsAdmin(false);
      setCurrentView('landing');
    } else if (currentUser?.isAdmin) {
      // Admin stays logged in, redirect to admin deleted profiles log if viewing deleted profile
      if (currentUser.profileId && idsToRemove.has(currentUser.profileId)) {
        setCurrentUser((prev) => (prev ? { ...prev, profileId: '' } : prev));
      }
      setSelectedCreatorId('');
      setActiveProfileTab('details');
      setCurrentView('admin');
    } else {
      setSelectedCreatorId('');
      setCurrentView('landing');
    }

    showToast(`Profile "${target.artistName || target.name}" and all user data permanently deleted.`);
  };

  const clearDeletedProfilesLog = () => {
    setDeletedProfiles([]);
    safeStorage.removeItem('artistocean_deleted_profiles');
    showToast('Deleted profiles audit log cleared.');
  };

  const addSocialLink = (creatorId: string, platform: SocialPlatform, url: string, label?: string, handle?: string) => {
    // Format url cleanly if user entered without protocol
    let formattedUrl = url.trim();
    if (formattedUrl && !/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    setSocialLinks((prev) => {
      const existingIdx = prev.findIndex((s) => s.creatorId === creatorId && s.platform === platform);
      let updated: SocialLink[];
      if (existingIdx >= 0) {
        updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          url: formattedUrl,
          label: label || updated[existingIdx].label,
          handle: handle || updated[existingIdx].handle,
          connectedAt: new Date().toISOString().slice(0, 10),
        };
      } else {
        const newLink: SocialLink = {
          id: `social-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          creatorId,
          platform,
          url: formattedUrl,
          label,
          handle,
          connectedAt: new Date().toISOString().slice(0, 10),
        };
        updated = [newLink, ...prev];
      }
      safeStorage.setItem('artistocean_social_links', JSON.stringify(updated));
      return updated;
    });
    const platformLabel = platform === 'x' ? 'X.com' : platform.charAt(0).toUpperCase() + platform.slice(1);
    showToast(`✨ ${platformLabel} profile connected successfully!`);
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks((prev) => {
      const target = prev.find((s) => s.id === id);
      const updated = prev.filter((s) => s.id !== id);
      safeStorage.setItem('artistocean_social_links', JSON.stringify(updated));
      if (target) {
        const platformLabel = target.platform === 'x' ? 'X.com' : target.platform.charAt(0).toUpperCase() + target.platform.slice(1);
        showToast(`${platformLabel} profile disconnected.`);
      }
      return updated;
    });
  };

  const updateSocialLink = (id: string, url: string, label?: string, handle?: string) => {
    let formattedUrl = url.trim();
    if (formattedUrl && !/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = `https://${formattedUrl}`;
    }

    setSocialLinks((prev) => {
      const updated = prev.map((s) =>
        s.id === id ? { ...s, url: formattedUrl, label: label ?? s.label, handle: handle ?? s.handle } : s
      );
      safeStorage.setItem('artistocean_social_links', JSON.stringify(updated));
      return updated;
    });
    showToast('Social link updated successfully!');
  };

  // Helper to determine or auto-generate relevant networks
  const getCreatorNetworks = (creator: CreatorProfile): NetworkItem[] => {
    const list: NetworkItem[] = [];

    // Country network
    const countryNet = networks.find(
      (n) =>
        n.category === creator.primaryCategory &&
        n.level === 'country' &&
        n.country?.toLowerCase() === creator.country.toLowerCase()
    );
    if (countryNet) list.push(countryNet);

    // Region network
    const regionNet = networks.find(
      (n) =>
        n.category === creator.primaryCategory &&
        n.level === 'region' &&
        n.region?.toLowerCase() === creator.region.toLowerCase()
    );
    if (regionNet) list.push(regionNet);

    // Locality network
    const localityNet = networks.find(
      (n) =>
        n.category === creator.primaryCategory &&
        n.level === 'locality' &&
        n.locality?.toLowerCase() === creator.locality.toLowerCase()
    );
    if (localityNet) list.push(localityNet);

    // Genre / Style network
    const genreNet = networks.find(
      (n) =>
        n.level === 'genre' &&
        (creator.artStyle.toLowerCase().includes(n.name.toLowerCase()) ||
          n.name.toLowerCase().includes('kannada music'))
    );
    if (genreNet) list.push(genreNet);

    // If none found (e.g. customized place), generate a clean display representation
    if (list.length === 0) {
      list.push({
        id: `net-auto-${creator.locality}`,
        name: `${creator.primaryCategory}s — ${creator.locality}`,
        level: 'locality',
        category: creator.primaryCategory,
        locality: creator.locality,
        creatorCount: 142,
        description: `Network of creators in ${creator.locality}`,
      });
      list.push({
        id: `net-auto-${creator.country}`,
        name: `${creator.primaryCategory}s — ${creator.country}`,
        level: 'country',
        category: creator.primaryCategory,
        country: creator.country,
        creatorCount: 1250,
        description: `National network in ${creator.country}`,
      });
    }

    return list;
  };

  // Onboarding completion
  const completeOnboarding = (data: {
    name: string;
    artistName?: string;
    email: string;
    userType: UserType;
    profileType: ProfileType;
    gender?: string;
    categories: CreativeCategory[];
    primaryCategory: CreativeCategory;
    mobileNumber: string;
    country: string;
    state: string;
    district: string;
    cityVillage: string;
    avatar?: string;
    coverPhoto?: string;
    bio?: string;
    artStyle?: string;
    experienceYears?: number;
    creatorType?: 'independent' | 'group';
    groupName?: string;
    region?: string;
    locality?: string;
    socials?: { platform: any; url: string }[];
    bandDetails?: BandProfileDetails;
    collectiveDetails?: CollectiveProfileDetails;
    schoolDetails?: ArtSchoolProfileDetails;
    organizationDetails?: OrganizationProfileDetails;
    publicFigureDetails?: PublicFigureProfileDetails;
    awards?: ArtistAward[];
    firstCreation?: {
      title: string;
      description: string;
      category: CreativeCategory;
      style: string;
      year: number;
      mediaUrl: string;
      externalUrl?: string;
    };
  }) => {
    const newUserId = `user-${Date.now()}`;
    const isBandProfile = data.profileType === 'Music Band / Ensemble' || Boolean(data.bandDetails);

    if (isBandProfile) {
      const artistProfileId = `creator-artist-${Date.now()}`;
      const bandProfileId = `creator-band-${Date.now()}`;

      const artistProfile: CreatorProfile = {
        id: artistProfileId,
        userId: newUserId,
        name: data.bandDetails?.registrantName || data.name || 'Professional Artist',
        artistName: data.bandDetails?.registrantName || data.name || 'Professional Artist',
        avatar: data.bandDetails?.registrantAvatar || data.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        bio: `Professional Artist & Band Registrant · Music · Based in ${data.cityVillage || 'Bengaluru'}, ${data.district || 'Bengaluru Urban'}, ${data.state || 'Karnataka'}, India`,
        experienceYears: 5,
        primaryCategory: 'Music',
        categories: ['Music'],
        artStyle: 'Music & Performance Arts',
        creatorType: 'independent',
        userType: 'Professional Artist',
        profileType: 'Individual',
        gender: data.bandDetails?.registrantGender || data.gender || 'Prefer not to say',
        email: data.bandDetails?.registrantEmail || data.email,
        mobileNumber: data.mobileNumber,
        country: data.country,
        state: data.state,
        district: data.district,
        cityVillage: data.cityVillage,
        region: data.state,
        locality: data.cityVillage,
        createdBandId: bandProfileId,
        tier: 'basic',
        verificationStatus: 'none',
        isFeatured: true,
        joinedAt: new Date().toISOString().split('T')[0],
        stats: { followersCount: 12, followingCount: 3, creationsCount: 1, profileViews: 45 },
      };

      const enrichedBandDetails: BandProfileDetails = {
        registrantId: artistProfileId,
        registrantName: artistProfile.name || 'Professional Artist',
        registrantEmail: artistProfile.email || 'artist@artistocean.art',
        registrantAvatar: artistProfile.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
        registrantGender: artistProfile.gender || 'Prefer not to say',
        bandName: data.bandDetails?.bandName || data.groupName || data.name,
        bandEmail: data.bandDetails?.bandEmail || data.email,
        bandWebsite: data.bandDetails?.bandWebsite || 'https://artistocean.art',
        bandLogo: data.bandDetails?.bandLogo || data.avatar || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        bandType: data.bandDetails?.bandType || 'Band',
        bandTypeOther: data.bandDetails?.bandTypeOther,
        shortIntro: data.bandDetails?.shortIntro || data.bio || '',
        yearEstablished: data.bandDetails?.yearEstablished || '2022',
        primaryGenre: data.bandDetails?.primaryGenre || 'Rock / Alternative',
        subgenre: data.bandDetails?.subgenre || 'Progressive & Contemporary Fusion',
        languagesPerformed: data.bandDetails?.languagesPerformed?.length ? data.bandDetails.languagesPerformed : ['English', 'Hindi'],
        musicStyles: data.bandDetails?.musicStyles?.length ? data.bandDetails.musicStyles : ['Original Compositions', 'Live Improvisation'],
        availableForLive: data.bandDetails?.availableForLive ?? true,
        members: [
          {
            id: `member-${Date.now()}-1`,
            name: artistProfile.name,
            role: 'Band Leader & Lead Vocals',
            instrument: 'Vocals / Acoustic & Electric Guitar',
            isFounder: true,
          },
          {
            id: `member-${Date.now()}-2`,
            name: 'Aarav Menon',
            role: 'Lead Instrumentalist & Arranger',
            instrument: 'Lead Guitar / Synthesizer',
            isFounder: false,
          },
        ],
        releases: [
          {
            id: `rel-${Date.now()}-1`,
            title: `Echoes of ${data.cityVillage || 'Bengaluru'} (Official Studio Single)`,
            releaseType: 'Single',
            year: '2026',
            duration: '04:38',
            coverUrl: data.bandDetails?.bandLogo || data.avatar || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
            featured: true,
          },
        ],
      };

      const bandProfile: CreatorProfile = {
        id: bandProfileId,
        userId: newUserId,
        name: enrichedBandDetails.bandName,
        artistName: enrichedBandDetails.bandName,
        avatar: enrichedBandDetails.bandLogo,
        bio: enrichedBandDetails.shortIntro,
        experienceYears: 4,
        primaryCategory: 'Music',
        categories: ['Music'],
        artStyle: `${enrichedBandDetails.bandType} · ${enrichedBandDetails.primaryGenre}`,
        creatorType: 'group',
        groupName: enrichedBandDetails.bandName,
        userType: 'Professional Artist',
        profileType: 'Music Band / Ensemble',
        email: enrichedBandDetails.bandEmail,
        mobileNumber: data.mobileNumber,
        country: data.country,
        state: data.state,
        district: data.district,
        cityVillage: data.cityVillage,
        region: data.state,
        locality: data.cityVillage,
        bandDetails: enrichedBandDetails,
        tier: 'basic',
        verificationStatus: 'none',
        isFeatured: true,
        joinedAt: new Date().toISOString().split('T')[0],
        stats: { followersCount: 128, followingCount: 5, creationsCount: 2, profileViews: 460 },
      };

      const newUser: UserAccount = {
        id: newUserId,
        name: artistProfile.name,
        email: artistProfile.email || 'artist@artistocean.art',
        isAdmin: false,
        profileId: artistProfileId,
        profileType: 'Individual',
      };

      const bandCreation: Creation = {
        id: `creation-band-${Date.now()}`,
        creatorId: bandProfileId,
        title: `${enrichedBandDetails.bandName} — Live Debut Rhapsody`,
        description: `Official studio & live recording of our debut production in ${enrichedBandDetails.primaryGenre}.`,
        mediaUrl: enrichedBandDetails.bandLogo,
        mediaType: 'audio',
        category: 'Music',
        style: `${enrichedBandDetails.primaryGenre} Original`,
        year: 2026,
        createdAt: new Date().toISOString(),
        likesCount: 24,
        featured: true,
      };

      const welcomePost: Post = {
        id: `post-${Date.now()}`,
        creatorId: bandProfileId,
        text: `🎸 Official Band Launch: ${enrichedBandDetails.bandName} (${enrichedBandDetails.bandType}) is now live on ArtistOcean! Performing ${enrichedBandDetails.primaryGenre}${enrichedBandDetails.subgenre ? ` · ${enrichedBandDetails.subgenre}` : ''} in ${enrichedBandDetails.languagesPerformed.join(', ')}. ${enrichedBandDetails.availableForLive ? 'Open for live concert & festival bookings!' : 'Currently recording in the studio.'}`,
        mediaUrl: enrichedBandDetails.bandLogo,
        createdAt: 'Just now',
        likesCount: 16,
        commentsCount: 0,
        comments: [],
        category: 'Music',
        postType: 'announcement',
      };

      setCreators([bandProfile, artistProfile, ...creators]);
      setCurrentUser(newUser);
      setCreations([bandCreation, ...creations]);
      setPosts([welcomePost, ...posts]);
      setSelectedCreatorId(bandProfileId);
      setCurrentView('profile');
      showToast(`🎸 Welcome to your Music Band Page, ${enrichedBandDetails.bandName}!`);
      return;
    }

    const newProfileId = `creator-${Date.now()}`;

    const newProfile: CreatorProfile = {
      id: newProfileId,
      userId: newUserId,
      name: data.name,
      artistName: data.artistName || data.name,
      avatar:
        data.avatar ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      coverPhoto: data.coverPhoto,
      bio: data.bio || `Creative on Artistocean · ${data.userType} · ${data.primaryCategory}`,
      experienceYears: data.experienceYears ?? 3,
      primaryCategory: data.primaryCategory,
      categories: data.categories.length > 0 ? data.categories : [data.primaryCategory],
      artStyle: data.artStyle || `${data.primaryCategory} Creative Work`,
      creatorType: data.creatorType || 'independent',
      groupName: data.groupName,
      userType: data.userType,
      profileType: data.profileType,
      gender: data.gender,
      email: data.email,
      mobileNumber: data.mobileNumber,
      country: data.country,
      state: data.state,
      district: data.district,
      cityVillage: data.cityVillage,
      region: data.state || data.region || 'Karnataka',
      locality: data.cityVillage || data.locality || 'Bengaluru',
      collectiveDetails: data.collectiveDetails,
      schoolDetails: data.schoolDetails,
      organizationDetails: data.organizationDetails,
      publicFigureDetails: data.publicFigureDetails,
      awards: data.awards,
      tier: 'basic',
      verificationStatus: 'none',
      isFeatured: true,
      joinedAt: new Date().toISOString().split('T')[0],
      stats: {
        followersCount: isBandProfile ? 128 : 1,
        followingCount: 3,
        creationsCount: data.firstCreation ? 1 : (data.collectiveDetails?.portfolioMedia?.length || (isBandProfile ? 2 : 0)),
        profileViews: isBandProfile ? 460 : 14,
      },
    };

    const newUser: UserAccount = {
      id: newUserId,
      name: data.name,
      email: data.email,
      isAdmin: false,
      profileId: newProfileId,
      profileType: data.profileType,
    };

    // Social links
    const newSocials: SocialLink[] = (data.socials || [])
      .filter((s) => s.url.trim().length > 0)
      .map((s, idx) => ({
        id: `social-${Date.now()}-${idx}`,
        creatorId: newProfileId,
        platform: s.platform,
        url: s.url,
        label: s.platform.toUpperCase(),
      }));

    // First creation or initial Band showcase creations
    const newCreationsList: Creation[] = [];
    if (data.firstCreation) {
      newCreationsList.push({
        id: `creation-${Date.now()}`,
        creatorId: newProfileId,
        title: data.firstCreation.title,
        description: data.firstCreation.description,
        mediaUrl: data.firstCreation.mediaUrl,
        mediaType: data.firstCreation.category === 'Music' ? 'audio' : 'image',
        category: data.firstCreation.category,
        style: data.firstCreation.style,
        year: data.firstCreation.year,
        externalUrl: data.firstCreation.externalUrl,
        createdAt: new Date().toISOString(),
        likesCount: 1,
        featured: true,
      });
    } else if (data.collectiveDetails?.portfolioMedia && data.collectiveDetails.portfolioMedia.length > 0) {
      data.collectiveDetails.portfolioMedia.forEach((media, idx) => {
        newCreationsList.push({
          id: `creation-collective-${Date.now()}-${idx}`,
          creatorId: newProfileId,
          title: media.name || `${data.collectiveDetails?.collectiveName} Showcase #${idx + 1}`,
          description: `Official showcase media from ${data.collectiveDetails?.collectiveName} (${data.collectiveDetails?.primaryDiscipline}).`,
          mediaUrl: media.url,
          mediaType: media.mediaType,
          category: data.primaryCategory,
          style: data.collectiveDetails?.artForms?.slice(0, 2).join(', ') || data.primaryCategory,
          year: new Date().getFullYear(),
          externalUrl: data.collectiveDetails?.portfolioUrl,
          createdAt: new Date().toISOString(),
          likesCount: 1,
          featured: idx === 0,
        });
      });
    }

    // Auto-generate geographic networks if not already existing
    const localityName = data.cityVillage || data.locality || 'Bengaluru';
    const regionName = data.state || data.region || 'Karnataka';
    const newNetworksToAdd: NetworkItem[] = [];
    const localityNetId = `net-${data.primaryCategory.toLowerCase()}-${localityName.toLowerCase().replace(/\s+/g, '-')}`;
    if (!networks.some((n) => n.id === localityNetId)) {
      newNetworksToAdd.push({
        id: localityNetId,
        name: `${data.primaryCategory}s — ${localityName}`,
        level: 'locality',
        category: data.primaryCategory,
        country: data.country,
        region: regionName,
        locality: localityName,
        creatorCount: 1,
        description: `Local circle of ${data.primaryCategory}s based in ${localityName}.`,
      });
    }

    setCreators([newProfile, ...creators]);
    setCurrentUser(newUser);
    if (newSocials.length > 0) {
      setSocialLinks([...newSocials, ...socialLinks]);
    }
    if (newCreationsList.length > 0) {
      setCreations([...newCreationsList, ...creations]);
    }
    if (newNetworksToAdd.length > 0) {
      setNetworks([...networks, ...newNetworksToAdd]);
    }

    // Auto-generate regional circles:
    const effectiveCategories =
      (data.userType === 'Art Explorer' || data.profileType === 'Art School') && data.categories && data.categories.length > 0
        ? data.categories
        : [data.primaryCategory];

    const newRegionalCircles = generateRegionalCirclesForUser({
      categories: effectiveCategories,
      userType: data.userType,
      artStyle: data.artStyle,
      country: data.country,
      state: data.state,
      region: data.state || data.region,
      district: data.district,
      locality: data.cityVillage || data.locality,
      creatorId: newProfileId,
      creatorName: data.artistName || data.name,
    });

    const newCircleIds = newRegionalCircles.map((c) => c.id);

    setCircles((prev) => {
      const toAdd = newRegionalCircles.filter((rc) => !prev.some((c) => c.id === rc.id));
      return toAdd.length > 0 ? [...toAdd, ...prev] : prev;
    });

    setJoinedCircleIds(newCircleIds);
    safeStorage.setItem('artistocean_joined_circles', JSON.stringify(newCircleIds));

    // Automatically follow a couple of featured creators
    setFollowedCreatorIds((prev) => [...prev, 'creator-ravi', 'creator-ananya']);

    setSelectedCreatorId(newProfileId);
    setCurrentView('profile');
    showToast(`Welcome to Artistocean, ${data.artistName}!`);
  };

  const getRegionalCirclesForCreator = (creator: CreatorProfile | null): RegionalCircle[] => {
    return getCreatorRegionalCircles(creator);
  };

  const getArtistCreatedBand = (artistId?: string): CreatorProfile | undefined => {
    const targetId = artistId || activeProfile?.id || currentUser?.profileId;
    const targetEmail = activeProfile?.email || currentUser?.email;
    const targetUserId = currentUser?.id;
    if (!targetId && !targetUserId) return undefined;

    return creators.find((c) =>
      (c.profileType === 'Music Band / Ensemble' || Boolean(c.bandDetails)) &&
      (
        (activeProfile?.createdBandId && activeProfile.createdBandId === c.id) ||
        (c.bandDetails?.registrantId && c.bandDetails.registrantId === targetId) ||
        (Boolean(targetUserId) && c.userId === targetUserId && c.id !== targetId) ||
        (Boolean(targetEmail) && c.bandDetails?.registrantEmail && c.bandDetails.registrantEmail.toLowerCase() === targetEmail!.toLowerCase() && c.id !== targetId)
      )
    );
  };

  const createBandForArtist = (data: CreateBandInput): CreatorProfile => {
    const bandId = `creator-band-${Date.now()}`;
    const registrantArtist = activeProfile || creators.find((c) => c.id === currentUser?.profileId);
    const registrantName = registrantArtist?.name || currentUser?.name || 'Professional Artist';
    const registrantEmail = registrantArtist?.email || currentUser?.email || data.bandEmail;
    const registrantAvatar = registrantArtist?.avatar;
    const registrantGender = registrantArtist?.gender;
    const artistId = registrantArtist?.id || 'creator-artist';

    const sampleBio =
      data.shortIntro.trim() ||
      `Formed with a shared passion for sonic exploration and artistic unity, ${data.bandName} weaves together ${data.primaryGenre} with contemporary progressive arrangements, spontaneous live improvisation, and evocative storytelling. Grounded in years of dedicated musicianship, collective songwriting, and studio experimentation, our sound resonates deeply across diverse audiences and concert halls nationwide.\n\nOur lineup brings together seasoned vocalists, instrumentalists, and arrangers who draw deep inspiration from timeless musical roots while fearlessly pushing modern production boundaries. Over our creative journey, we have performed across premier festivals, cultural auditoriums, and intimate concert spaces.\n\nOur core philosophy centers on artistic honesty and spontaneous live energy. Every live performance is approached with meticulous attention to detail and organic arrangements, ensuring an immersive auditory journey for every listener in attendance.`;

    const newBandProfile: CreatorProfile = {
      id: bandId,
      userId: currentUser?.id || `user-band-${Date.now()}`,
      name: data.bandName,
      artistName: data.bandName,
      avatar:
        data.bandLogo ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      bio: sampleBio,
      experienceYears: Math.max(1, new Date().getFullYear() - (parseInt(data.yearEstablished, 10) || 2022)),
      primaryCategory: 'Music',
      categories: ['Music'],
      artStyle: `${data.bandType} · ${data.primaryGenre}${data.subgenre ? ` (${data.subgenre})` : ''}`,
      creatorType: 'group',
      groupName: data.bandName,
      userType: 'Professional Artist',
      profileType: 'Music Band / Ensemble',
      email: data.bandEmail,
      mobileNumber: registrantArtist?.mobileNumber || '9845098765',
      country: 'India',
      state: data.state || registrantArtist?.state || 'Karnataka',
      district: data.district || registrantArtist?.district || 'Bengaluru Urban',
      cityVillage: data.cityVillage || registrantArtist?.cityVillage || 'Bengaluru',
      region: data.state || registrantArtist?.state || 'Karnataka',
      locality: data.cityVillage || registrantArtist?.locality || 'Indiranagar, Bengaluru',
      tier: 'prime',
      verificationStatus: 'verified',
      isFeatured: true,
      joinedAt: new Date().toISOString().split('T')[0],
      stats: {
        followersCount: 160,
        followingCount: 14,
        creationsCount: 2,
        profileViews: 580,
      },
      bandDetails: {
        registrantId: artistId,
        registrantName,
        registrantEmail,
        registrantAvatar,
        registrantGender,
        bandName: data.bandName,
        bandEmail: data.bandEmail,
        bandWebsite: data.bandWebsite || 'https://artistocean.art',
        bandLogo:
          data.bandLogo ||
          'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        bandType: data.bandType,
        bandTypeOther: data.bandTypeOther,
        shortIntro: sampleBio,
        yearEstablished: data.yearEstablished || '2022',
        primaryGenre: data.primaryGenre,
        subgenre: data.subgenre || 'Contemporary & Live Fusion',
        languagesPerformed: data.languagesPerformed.length > 0 ? data.languagesPerformed : ['English', 'Kannada', 'Hindi'],
        musicStyles: data.musicStyles.length > 0 ? data.musicStyles : ['Original Compositions', 'Live Improvisation'],
        availableForLive: data.availableForLive,
        bandArtistIds: [artistId],
        members: [
          {
            id: `m-${Date.now()}-1`,
            name: registrantName,
            role: 'Band Leader & Founder',
            instrument: registrantArtist?.primaryCategory === 'Music' ? 'Lead Vocals & Multi-instrumentalist' : 'Founder & Creative Director',
            avatar: registrantAvatar,
            isFounder: true,
          },
          {
            id: `m-${Date.now()}-2`,
            name: 'Siddharth Nair',
            role: 'Lead Guitar & Soundscapes',
            instrument: '7-String Electric & Acoustic Guitar',
            isFounder: true,
          },
          {
            id: `m-${Date.now()}-3`,
            name: 'Ananya Deshpande',
            role: 'Percussion & Rhythm Specialist',
            instrument: 'Mridangam, Ghatam & Acoustic Drum Kit',
            isFounder: false,
          },
        ],
        performances: [
          {
            id: `perf-${Date.now()}-1`,
            eventName: 'Indie Wave National Music Festival',
            date: '18 Nov 2024',
            place: 'Chitrakala Parishath Amphitheatre, Bengaluru',
            description: 'Headline 90-minute live set featuring our full ensemble arrangements.',
            images: [
              'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=600&q=80',
              'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=600&q=80',
            ],
          },
        ],
        releases: [
          {
            id: `rel-${Date.now()}-1`,
            title: 'Resonance in Monsoon',
            releaseType: 'EP',
            year: '2024',
            duration: '22:40 (4 Tracks)',
            coverUrl:
              data.bandLogo ||
              'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
            featured: true,
          },
        ],
        technicalRider: {
          stageSize: 'Minimum 24ft × 18ft covered stage with drum riser',
          soundSystem: 'Stereo Line Array PA + 4 independent stage monitor mixes (or IEMs)',
          backlineNotes: '5-piece pro drum kit, 2x Guitar tube combo amps, 1x Bass rig, vocal condenser mics',
          hospitalityNotes: 'Green room, bottled water, warm beverages & soundcheck 2 hours prior',
        },
      },
    };

    const sampleCreation: Creation = {
      id: `creation-band-${Date.now()}`,
      creatorId: bandId,
      title: `${data.bandName} - Live Debut Rhapsody`,
      description: `Official studio & live recording of our debut production in ${data.primaryGenre}.`,
      mediaUrl:
        data.bandLogo ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      mediaType: 'audio',
      category: 'Music',
      style: `${data.primaryGenre} Original`,
      year: parseInt(data.yearEstablished, 10) || 2024,
      createdAt: new Date().toISOString(),
      likesCount: 54,
      featured: true,
      albumName: 'Resonance in Monsoon',
      albumCover:
        data.bandLogo ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      duration: '05:32',
    };

    const samplePost: Post = {
      id: `post-band-${Date.now()}`,
      creatorId: bandId,
      text: `🎸 We are thrilled to officially launch the Music Band / Ensemble Page for ${data.bandName}! As an official ensemble on Artistocean, stay tuned for live gig dates, studio stems, and collaboration calls!`,
      mediaUrl:
        data.bandLogo ||
        'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
      createdAt: new Date().toISOString(),
      likesCount: 38,
      commentsCount: 6,
      reachCount: 340,
      category: 'Music',
      isTrending: true,
    };

    setCreators((prev) => {
      const updated = prev.map((c) => (c.id === artistId ? { ...c, createdBandId: bandId } : c));
      return [newBandProfile, ...updated];
    });

    setCreations((prev) => [sampleCreation, ...prev]);
    setPosts((prev) => [samplePost, ...prev]);

    showToast(`🎸 Music Band / Ensemble "${data.bandName}" created successfully!`);
    return newBandProfile;
  };

  const switchUserPersona = (type: 'ravi' | 'ashwini' | 'pooja' | 'band' | 'art-school' | 'new' | 'admin' | 'guest') => {
    if (type === 'ravi') {
      const raviProfile: CreatorProfile = {
        ...SAMPLE_PROFILES.ravi,
        mobileNumber: '9845012345',
        stats: { followersCount: 420, followingCount: 86, creationsCount: 2, profileViews: 3820 },
      };
      if (!creators.some((c) => c.id === 'creator-ravi')) {
        setCreators((prev) => [raviProfile, ...prev]);
      }
      // Populate Ravi creations & posts for testing if empty
      setCreations((prev) => {
        const existing = prev.filter((cr) => cr.creatorId === 'creator-ravi');
        if (existing.length === 0) {
          const raviCreations = SAMPLE_CREATIONS.filter((cr) => cr.creatorId === 'creator-ravi');
          return [...prev, ...raviCreations];
        }
        return prev;
      });
      setPosts((prev) => {
        const existing = prev.filter((p) => p.creatorId === 'creator-ravi');
        if (existing.length === 0) {
          const raviPosts = SAMPLE_POSTS.filter((p) => p.creatorId === 'creator-ravi');
          return [...prev, ...raviPosts];
        }
        return prev;
      });
      setCurrentUser({
        id: 'user-ravi',
        name: 'Ravi Shankar V.',
        email: 'ravispalett@gmail.com',
        isAdmin: false,
        profileId: 'creator-ravi',
      });
      setSelectedCreatorId('creator-ravi');
      const raviCircles = getCreatorRegionalCircles(raviProfile).map((c) => c.id);
      setJoinedCircleIds(raviCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(raviCircles));
      setIsAdmin(false);
      setCurrentView('profile');
      showToast('Switched to Ravi Shankar V. (Professional Artist)');
    } else if (type === 'pooja') {
      const poojaProfile: CreatorProfile = {
        ...SAMPLE_PROFILES.pooja,
        mobileNumber: '9845112233',
        stats: { followersCount: 340, followingCount: 65, creationsCount: 2, profileViews: 1890 },
      };
      if (!creators.some((c) => c.id === 'creator-pooja')) {
        setCreators((prev) => [poojaProfile, ...prev]);
      }
      // Populate Pooja creations & posts for testing if empty
      setCreations((prev) => {
        const existing = prev.filter((cr) => cr.creatorId === 'creator-pooja');
        if (existing.length === 0) {
          const poojaCreations = SAMPLE_CREATIONS.filter((cr) => cr.creatorId === 'creator-pooja');
          return [...prev, ...poojaCreations];
        }
        return prev;
      });
      setPosts((prev) => {
        const existing = prev.filter((p) => p.creatorId === 'creator-pooja');
        if (existing.length === 0) {
          const poojaPosts = SAMPLE_POSTS.filter((p) => p.creatorId === 'creator-pooja');
          return [...prev, ...poojaPosts];
        }
        return prev;
      });
      setCurrentUser({
        id: 'user-pooja',
        name: 'Pooja Hegde',
        email: 'pooja@artistocean.com',
        isAdmin: false,
        profileId: 'creator-pooja',
      });
      setSelectedCreatorId('creator-pooja');
      const poojaCircles = getCreatorRegionalCircles(poojaProfile).map((c) => c.id);
      setJoinedCircleIds(poojaCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(poojaCircles));
      setIsAdmin(false);
      setCurrentView('profile');
      showToast('Switched to Pooja Hegde (Art Student)');
    } else if (type === 'ashwini') {
      const ashwiniProfile: CreatorProfile = {
        ...SAMPLE_PROFILES.ashwini,
        mobileNumber: '9980154321',
        stats: { followersCount: 180, followingCount: 45, creationsCount: 1, profileViews: 1240 },
      };
      if (!creators.some((c) => c.id === 'creator-ashwini')) {
        setCreators((prev) => [ashwiniProfile, ...prev]);
      }
      // Populate Ashwini creation & post for testing if empty
      setCreations((prev) => {
        const existing = prev.filter((cr) => cr.creatorId === 'creator-ashwini');
        if (existing.length === 0) {
          const ashwiniCreations = SAMPLE_CREATIONS.filter((cr) => cr.creatorId === 'creator-ashwini');
          return [...prev, ...ashwiniCreations];
        }
        return prev;
      });
      setPosts((prev) => {
        const existing = prev.filter((p) => p.creatorId === 'creator-ashwini');
        if (existing.length === 0) {
          const ashwiniPosts = SAMPLE_POSTS.filter((p) => p.creatorId === 'creator-ashwini');
          return [...prev, ...ashwiniPosts];
        }
        return prev;
      });
      setCurrentUser({
        id: 'user-ashwini',
        name: 'Ashwini H.S.',
        email: 'ashwini@artistocean.com',
        isAdmin: false,
        profileId: 'creator-ashwini',
      });
      setSelectedCreatorId('creator-ashwini');
      const ashwiniCircles = getCreatorRegionalCircles(ashwiniProfile).map((c) => c.id);
      setJoinedCircleIds(ashwiniCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(ashwiniCircles));
      setIsAdmin(false);
      setCurrentView('profile');
      showToast('Switched to Ashwini H.S. (Art Explorer)');
    } else if (type === 'band') {
      const bandId = 'creator-band-deccan';
      const sampleBandBio =
        'Formed with a shared passion for genre-defying sonic exploration and artistic unity, The Deccan Resonance Collective weaves together traditional South Indian melodic sensibilities with contemporary progressive rock, jazz improvisation, and ambient electronic soundscapes. Grounded in years of dedicated musicianship, collective songwriting, and studio experimentation, our sound is characterized by dynamic polyrhythms, rich acoustic and electric instrumentation, layered multi-part vocal harmonies, and evocative storytelling that resonates deeply across diverse audiences, cultural venues, and concert halls nationwide.\n\nOur lineup brings together seasoned vocalists, instrumentalists, sound designers, and arrangers who draw deep inspiration from timeless classical roots while fearlessly pushing modern production boundaries. Over our creative journey, we have performed extensively across premier national music festivals, cultural auditoriums, university amphitheaters, and intimate club gigs, building a vibrant and devoted community of music lovers who appreciate authentic artistic expression and sonic craft.\n\nOur core creative philosophy centers on artistic honesty, spontaneous live energy, and continuous auditory experimentation. We believe that live music is a transformative shared human experience that dissolves barriers, heals spirits, and bridges cultural divides. Every single live performance is approached with meticulous attention to detail, organic arrangements, and heartfelt spontaneity, ensuring an immersive, powerful, and unforgettable auditory journey for every listener in attendance.\n\nAs we embark on this exciting chapter on ArtistOcean, we are actively collaborating with multidisciplinary visual creators, poets, choreographers, and audio producers to craft unique multimedia live experiences. We are preparing to release our upcoming full-length original studio album, alongside intimate acoustic live session recordings, official music videos, and behind-the-scenes rehearsal documentaries.';

      const bandProfile: CreatorProfile = {
        id: bandId,
        userId: 'user-band-deccan',
        name: 'The Deccan Resonance Collective',
        artistName: 'The Deccan Resonance Collective',
        avatar: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
        bio: sampleBandBio,
        experienceYears: 7,
        primaryCategory: 'Music',
        categories: ['Music'],
        artStyle: 'Band · Indie / Folk Fusion (Carnatic Progressive Rock)',
        creatorType: 'group',
        groupName: 'The Deccan Resonance Collective',
        userType: 'Professional Artist',
        profileType: 'Music Band / Ensemble',
        email: 'bookings@deccanresonance.in',
        mobileNumber: '9845098765',
        country: 'India',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityVillage: 'Indiranagar, Bengaluru',
        region: 'Karnataka',
        locality: 'Indiranagar, Bengaluru',
        tier: 'prime',
        verificationStatus: 'verified',
        isFeatured: true,
        joinedAt: '2024-06-15',
        stats: {
          followersCount: 1480,
          followingCount: 92,
          creationsCount: 3,
          profileViews: 8420,
        },
        bandDetails: {
          registrantId: 'creator-ravi',
          registrantName: 'Ravi Shankar V.',
          registrantEmail: 'ravispalett@gmail.com',
          registrantGender: 'Male',
          bandName: 'The Deccan Resonance Collective',
          bandEmail: 'bookings@deccanresonance.in',
          bandWebsite: 'https://deccanresonance.artistocean.art',
          bandLogo: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80',
          bandType: 'Band',
          shortIntro: sampleBandBio,
          yearEstablished: '2019',
          primaryGenre: 'Indie / Folk Fusion',
          subgenre: 'Carnatic Progressive & Ambient Rock',
          languagesPerformed: ['English', 'Kannada', 'Hindi', 'Tamil', 'Sanskrit'],
          musicStyles: ['Original Compositions', 'Live Improvisation', 'Classical Re-interpretations', 'Heavy Percussion'],
          availableForLive: true,
          members: [
            {
              id: 'm-1',
              name: 'Vikramaditya Rao',
              role: 'Band Registrant · Lead Vocals & Violin',
              instrument: 'Carnatic Electric Violin & Vocals',
              isFounder: true,
            },
            {
              id: 'm-2',
              name: 'Siddharth Nair',
              role: 'Lead Guitar & Soundscapes',
              instrument: '7-String Electric & Baritone Guitar',
              isFounder: true,
            },
            {
              id: 'm-3',
              name: 'Meera Krishnan',
              role: 'Keys, Synth & Vocal Harmonies',
              instrument: 'Analog Synth, Piano & Konnakol',
              isFounder: false,
            },
            {
              id: 'm-4',
              name: 'Rohan Kulkarni',
              role: 'Bass Groove',
              instrument: '6-String Fretless Bass',
              isFounder: false,
            },
            {
              id: 'm-5',
              name: 'Karthikeya Iyer',
              role: 'Drums & World Percussion',
              instrument: 'Drum Kit, Mridangam & Khanjira',
              isFounder: false,
            },
          ],
          releases: [
            {
              id: 'rel-1',
              title: 'Monsoon over Hampi (Studio Single)',
              releaseType: 'Single',
              year: '2026',
              duration: '05:42',
              coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80',
              streamUrl: 'https://deccanresonance.artistocean.art/monsoon',
              featured: true,
            },
            {
              id: 'rel-2',
              title: 'Kaveri Nocturnes (Full Concept EP)',
              releaseType: 'EP',
              year: '2025',
              duration: '26:18',
              coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80',
              streamUrl: 'https://deccanresonance.artistocean.art/kaveri',
              featured: true,
            },
            {
              id: 'rel-3',
              title: 'Live at Chowdiah Memorial Hall',
              releaseType: 'Live Session',
              year: '2025',
              duration: '14:05',
              coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
              streamUrl: 'https://deccanresonance.artistocean.art/live',
              featured: false,
            },
          ],
          upcomingShows: [
            {
              id: 'sh-1',
              title: 'Bengaluru Sonic Confluence 2026 — Headline Set',
              date: 'Nov 22, 2026',
              venue: 'Jayamahal Palace Amphitheatre',
              city: 'Bengaluru, Karnataka',
              status: 'Confirmed',
            },
            {
              id: 'sh-2',
              title: 'December Music Season Crossover Concert',
              date: 'Dec 14, 2026',
              venue: 'Music Academy Open Stage',
              city: 'Chennai, Tamil Nadu',
              status: 'Confirmed',
            },
            {
              id: 'sh-3',
              title: 'University Cultural Tour — Winter Dates',
              date: 'Jan 2027',
              venue: 'Multiple Campuses across South India',
              city: 'Mysuru · Manipal · Kochi',
              status: 'Open Booking',
            },
          ],
          technicalRider: {
            stageSize: 'Minimum 28ft × 20ft stage with 8ft × 8ft drum & percussion riser',
            soundSystem: '3-way active Line Array FOH + 5 independent stereo IEM mixes',
            backlineNotes: '5-piece Birch Drum Kit, 2x Fender Twin Reverb amps, Ampeg SVT Bass stack, 3x DI boxes for Violin & Synths',
            hospitalityNotes: 'Dedicated green room for 5 band members + 1 FOH engineer, 90-minute soundcheck window',
          },
        },
      };

      const raviProfile: CreatorProfile = {
        ...SAMPLE_PROFILES.ravi,
        createdBandId: bandId,
        email: SAMPLE_PROFILES.ravi.email || 'ravispalett@gmail.com',
      };
      setCreators((prev) => {
        let next = [...prev];
        const bandExists = next.some((c) => c.id === bandId);
        next = bandExists ? next.map((c) => (c.id === bandId ? bandProfile : c)) : [bandProfile, ...next];
        const raviExists = next.some((c) => c.id === 'creator-ravi');
        next = raviExists
          ? next.map((c) => (c.id === 'creator-ravi' ? { ...c, createdBandId: bandId } : c))
          : [raviProfile, ...next];
        return next;
      });
      setCreations((prev) => {
        if (prev.some((cr) => cr.creatorId === bandId)) return prev;
        return [
          {
            id: 'creation-band-1',
            creatorId: bandId,
            title: 'Monsoon over Hampi — Official Studio Single',
            description: '7/8 Carnatic progressive rock anthem featuring electric violin, mridangam, and baritone guitars.',
            mediaUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
            mediaType: 'audio',
            category: 'Music',
            style: 'Carnatic Progressive Rock',
            year: 2026,
            externalUrl: 'https://deccanresonance.artistocean.art',
            createdAt: new Date().toISOString(),
            likesCount: 94,
            featured: true,
          },
          {
            id: 'creation-band-2',
            creatorId: bandId,
            title: 'Kaveri Nocturnes — Live Amphitheatre Session',
            description: 'Recorded live in Bengaluru with 5-piece ensemble and polyphonic vocal arrangements.',
            mediaUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
            mediaType: 'audio',
            category: 'Music',
            style: 'Indie / Folk Fusion',
            year: 2025,
            externalUrl: 'https://deccanresonance.artistocean.art',
            createdAt: new Date().toISOString(),
            likesCount: 68,
            featured: true,
          },
          ...prev,
        ];
      });
      setCurrentUser({
        id: 'user-ravi',
        name: 'Ravi Shankar V.',
        email: 'ravispalett@gmail.com',
        isAdmin: false,
        profileId: 'creator-ravi',
        profileType: 'Individual',
      });
      setSelectedCreatorId(bandId);
      const bandCircles = getCreatorRegionalCircles(bandProfile).map((c) => c.id);
      setJoinedCircleIds(bandCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(bandCircles));
      setIsAdmin(false);
      setCurrentView('profile');
      showToast('Switched to Music Band Page: The Deccan Resonance Collective');
    } else if (type === 'art-school') {
      const artSchoolId = 'creator-chitrakala-parishath';
      const artSchoolProfile: CreatorProfile = {
        ...SAMPLE_PROFILES.artSchool,
        mobileNumber: '9845099881',
      };
      setCreators((prev) => {
        const exists = prev.some((c) => c.id === artSchoolId);
        return exists ? prev.map((c) => (c.id === artSchoolId ? artSchoolProfile : c)) : [artSchoolProfile, ...prev];
      });
      setCurrentUser({
        id: 'user-chitrakala-parishath',
        name: 'Chitrakala Parishath Academy of Fine Arts',
        email: 'admissions@chitrakalaparishath.edu.in',
        isAdmin: false,
        profileId: artSchoolId,
        profileType: 'Art School',
      });
      setSelectedCreatorId(artSchoolId);
      const schoolCircles = getCreatorRegionalCircles(artSchoolProfile).map((c) => c.id);
      setJoinedCircleIds(schoolCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(schoolCircles));
      setIsAdmin(false);
      setCurrentView('profile');
      showToast('Switched to Art School: Chitrakala Parishath Academy of Fine Arts');
    } else if (type === 'admin') {
      setCurrentUser({
        id: 'user-admin',
        name: 'Artistocean Staff Admin',
        email: 'admin@artistocean.com',
        isAdmin: true,
        profileId: 'creator-ravi',
      });
      setIsAdmin(true);
      setCurrentView('admin');
      showToast('Switched to Administrator Mode');
    } else if (type === 'guest') {
      setCurrentUser(null);
      setIsAdmin(false);
      setSelectedCreatorId('');
      setCurrentView('landing');
      setActiveModal(null);
      setFollowedCreatorIds([]);
      safeStorage.removeItem('artistocean_followed');
      showToast('Logged out to guest view');
    } else if (type === 'new') {
      // Trigger onboarding modal
      setActiveModal('onboarding');
    }
  };

  const loginAsCreator = (creatorId: string) => {
    const target = creators.find((c) => c.id === creatorId);
    if (!target) return;
    const userAcc: UserAccount = {
      id: target.userId,
      name: target.name,
      email: target.email || `${target.artistName.toLowerCase().replace(/\s+/g, '')}@artistocean.com`,
      isAdmin: false,
      profileId: target.id,
      profileType: target.profileType,
    };
    setCurrentUser(userAcc);
    setSelectedCreatorId(target.id);
    setIsAdmin(false);
    setCurrentView('profile');
    showToast(`Logged in as ${target.artistName || target.name}`);
  };

  const toggleFeatureCreator = (creatorId: string) => {
    setCreators((prev) =>
      prev.map((c) => (c.id === creatorId ? { ...c, isFeatured: !c.isFeatured } : c))
    );
    showToast('Updated featured status');
  };

  const toggleSuspendCreator = (creatorId: string) => {
    setCreators((prev) =>
      prev.map((c) => (c.id === creatorId ? { ...c, isSuspended: !c.isSuspended } : c))
    );
    showToast('Updated account status');
  };

  const deletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    showToast('Post removed');
  };

  const deleteCircle = (circleId: string) => {
    setCircles((prev) => prev.filter((c) => c.id !== circleId));
    showToast('Circle removed');
  };

  const openChatWithCreator = (creatorId: string) => {
    setActiveConversationId(creatorId);
    setIsChatOpen(true);
  };

  const openChatWithAdmin = () => {
    setActiveConversationId('admin');
    setIsChatOpen(true);
  };

  const sendChatMessage = async (conversationId: string, text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: currentUser?.id || 'guest',
      senderName: activeProfile?.artistName || currentUser?.name || 'You',
      senderAvatar:
        activeProfile?.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
      text,
      timestamp: new Date().toISOString(),
      role: 'user',
    };

    const updatedMessages = [...chatMessages, userMsg];
    setChatMessages(updatedMessages);
    setIsChatLoading(true);

    // Determine system instruction and target model
    let systemInstruction = '';
    const model = 'gemini-3.8-flash';

    if (conversationId === 'admin') {
      systemInstruction = `You are the Artistocean Platform Concierge and Official Admin Assistant. Your purpose is to help creators, musicians, artists, fine arts students, and art explorers navigate Artistocean. You guide creators on verification eligibility (how to get the blue verified badge 🔵), Prime membership benefits (₹499/year, unlimited showcases, circle creation, advanced analytics), Circle guidelines, showcase recommendations, and platform standards. Maintain an encouraging, respectful, and authoritative tone suitable for artists and patrons. Keep responses concise, clear, and actionable.`;
    } else {
      const creator = creators.find((c) => c.id === conversationId);
      if (creator) {
        const userType = creator.userType || 'Professional Artist';
        let personaContext = '';
        if (userType === 'Art Student') {
          personaContext = `You are an energetic and inquisitive Fine Arts Student / Creative Apprentice at an academy (such as Chitrakala Parishath). You love discussing artistic experimentation, classical & folk techniques, coursework projects, printmaking, tempera, and learning from masters and peers.`;
        } else if (userType === 'Art Explorer') {
          personaContext = `You are a passionate Art Explorer, cultural patron, and dedicated heritage art collector. You love visiting exhibitions, discussing traditional & modern Indian arts, supporting indie artists, and discovering new creations.`;
        } else {
          personaContext = `You are an accomplished Professional Artist / Master Practitioner with ${creator.experienceYears || 8} years of creative mastery. You share deep, authentic insights into your craft, musical instruments, composition, canvas techniques, folklore roots, and upcoming performances or exhibitions.`;
        }
        systemInstruction = `You are ${creator.name} (known as ${creator.artistName || creator.name} on Artistocean), a ${userType} in the ${creator.primaryCategory} discipline located in ${creator.locality || 'Bengaluru'}, ${creator.region || 'Karnataka'}, ${creator.country || 'India'}. ${personaContext} Your artistic style is: "${creator.artStyle || 'Contemporary'}". Your bio is: "${creator.bio || 'Creating on Artistocean'}". You are in live direct chat on Artistocean. Respond in first person, warm, conversational, authentic to your background and user type. Keep responses engaging and concise (2-4 sentences).`;
      }
    }

    // Filter conversation history for this conversation
    const convHistory = updatedMessages
      .filter((m) => m.conversationId === conversationId)
      .map((m) => ({ role: m.role, text: m.text }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: convHistory,
          systemInstruction,
          model,
        }),
      });

      const data = await res.json();
      const replyText =
        data.reply ||
        (conversationId === 'admin'
          ? 'Thank you for reaching out to Artistocean Admin! We are reviewing your inquiry.'
          : "Thank you for reaching out! Really appreciate you following my work on Artistocean. Let's keep creating!");

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        conversationId,
        senderId: conversationId,
        senderName:
          conversationId === 'admin'
            ? 'Artistocean Concierge & Admin'
            : creators.find((c) => c.id === conversationId)?.artistName || 'Creator',
        senderAvatar:
          conversationId === 'admin'
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
            : creators.find((c) => c.id === conversationId)?.avatar || '',
        text: replyText,
        timestamp: new Date().toISOString(),
        role: 'assistant',
      };

      setChatMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Failed to send message:', err);
      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        conversationId,
        senderId: conversationId,
        senderName:
          conversationId === 'admin'
            ? 'Artistocean Concierge & Admin'
            : creators.find((c) => c.id === conversationId)?.artistName || 'Creator',
        senderAvatar:
          conversationId === 'admin'
            ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'
            : creators.find((c) => c.id === conversationId)?.avatar || '',
        text:
          conversationId === 'admin'
            ? 'Your inquiry has been received by Artistocean Admin. How else can we assist your creative journey today?'
            : "Thanks for reaching out! Truly appreciate your connection and support on Artistocean. Let's make something inspiring!",
        timestamp: new Date().toISOString(),
        role: 'assistant',
      };
      setChatMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const deleteAllUserData = () => {
    safeStorage.clear();
    try {
      sessionStorage.clear();
    } catch {}
    safeStorage.setItem('artistocean_storage_recovery_v7', 'true');

    setCreators([]);
    setCreations([]);
    setPosts([]);
    setSocialLinks([]);
    setNetworks([]);
    setCircles([]);
    setVerifications([]);
    setCurrentUser(null);
    setFollowedCreatorIds([]);
    setJoinedCircleIds([]);
    setLikedPostIds([]);
    setLikedCreationIds([]);
    setBookmarkedPostIds([]);
    setEvents([]);
    setAttendingEventIds([]);
    setSavedCreationIds([]);
    setUserCollections([]);
    setChatMessages([]);
    setDeletedProfiles([]);
    setIsChatOpen(false);
    setSelectedCreatorId('');
    setSelectedCircleId(null);
    setSelectedCreation(null);
    setActiveModal(null);
    setCurrentView('landing');
    setIsAdmin(false);

    showToast('🗑️ All users deleted! Database is completely empty. You can now recreate and test.');
  };

  const resetToDefaults = () => {
    deleteAllUserData();
  };

  const isArtExplorer =
    currentUser?.profileId === 'creator-ashwini' ||
    currentUser?.email === 'ashwini@artistocean.com' ||
    activeProfile?.userType === 'Art Explorer' ||
    activeProfile?.id === 'creator-ashwini' ||
    creators.find((c) => c.id === currentUser?.profileId)?.userType === 'Art Explorer' ||
    (!currentUser && (selectedCreatorId === 'creator-ashwini' || creators.find((c) => c.id === selectedCreatorId)?.userType === 'Art Explorer')) ||
    false;

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedCreatorId,
        setSelectedCreatorId,
        selectedCircleId,
        setSelectedCircleId,
        activeModal,
        setActiveModal,
        selectedCreation,
        setSelectedCreation,
        toastMessage,
        showToast,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        toggleMobileMenu,
        activeProfileTab,
        setActiveProfileTab,
        navigateToProfileTab,
        returnToPreviousPage,
        previousPageBeforeAuth,
        currentUser,
        activeProfile,
        switchUserPersona,
        isAdmin,
        setIsAdmin,
        isArtExplorer,
        creators,
        creations,
        posts,
        socialLinks,
        addSocialLink,
        removeSocialLink,
        updateSocialLink,
        networks,
        circles,
        verifications,
        followedCreatorIds,
        joinedCircleIds,
        likedPostIds,
        likedCreationIds,
        bookmarkedPostIds,
        events,
        attendingEventIds,
        toggleAttendEvent,
        isAttendingEvent,
        savedCreationIds,
        toggleSaveCreation,
        isSavedCreation,
        userCollections,
        createCollection,
        deleteCollection,
        addCreationToCollection,
        removeCreationFromCollection,
        navigateToProfile,
        navigateToPublicProfile,
        navigateToCircle,
        getProfessionalArtistId,
        getMusicBandId,
        toggleFollow,
        isFollowing,
        toggleLikePost,
        toggleLikeCreation,
        toggleBookmarkPost,
        isBookmarkedPost,
        addPost,
        addComment,
        addCreation,
        updateCreation,
        deleteCreation,
        joinCircle,
        leaveCircle,
        createCircle,
        applyForVerification,
        reviewVerification,
        upgradeToPrime,
        downgradeToBasic,
        updateCreatorProfile,
        deleteBand,
        deletedProfiles,
        deleteUserProfile,
        clearDeletedProfilesLog,
        completeOnboarding,
        createBandForArtist,
        getArtistCreatedBand,
        toggleFeatureCreator,
        toggleSuspendCreator,
        deletePost,
        deleteCircle,
        getCreatorNetworks,
        getRegionalCirclesForCreator,
        resetToDefaults,
        deleteAllUserData,
        loginAsCreator,
        isChatOpen,
        setIsChatOpen,
        activeConversationId,
        setActiveConversationId,
        chatMessages,
        isChatLoading,
        openChatWithCreator,
        openChatWithAdmin,
        sendChatMessage,
        wallSearchQuery,
        setWallSearchQuery,
        currentLanguage,
        setLanguage,
        t,
        pushNotifications,
        addPushNotification,
        removePushNotification,
        clearAllPushNotifications,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
