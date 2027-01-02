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
  UserAlert,
  UserAlertCategory,
  UserAlertPriority,
  MartItem,
  MartCartItem,
  MartOrder,
  MartOrderStatus,
  MartCategory,
  MartEditionType,
  PlatformFeedback,
  FeedbackType,
  FeedbackStatus,
  AwardNomination,
  AwardNominationStatus,
  NewsRoomArticle,
  NewsRoomCategory,
  AwardPastEvent,
  AwardPastEventPhoto,
  AwardKidsEvent,
  AwardKidsAgeGroup,
  AwardKidsAgeBucket,
  AwardPanelContact,
  AwardPanelContactStatus,
  PrimeCoupon,
  PrimeCouponScope,
  PrimeCouponDiscountType,
  PrimeCouponValidationResult,
  DirectChatParticipant,
  DirectChatMessage,
  DirectConversation,
  ArtSchoolGalleryCategory,
} from '../types';

export const PRIME_ANNUAL_PRICE = 49;
export const PRIME_DISPLAY_PRICE = 299;
export const PRIME_DISCOUNT_PERCENT = Math.round(
  ((PRIME_DISPLAY_PRICE - PRIME_ANNUAL_PRICE) / PRIME_DISPLAY_PRICE) * 100
);
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  isVerifiedFirebaseUser,
  normalizePhoneToE164,
  signInWithGoogleCloud,
  signOutFromGoogleCloud,
} from '../firebase';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  addPostCommentInCloud,
  adminReviewVerificationInCloud,
  adminUpdatePublicProfileInCloud,
  checkIsFirebaseAdmin,
  deleteCircleFromCloud,
  deleteCreationFromCloud,
  deleteEventFromCloud,
  deletePostFromCloud,
  deleteProfileFromCloud,
  fetchOwnedCloudProfile,
  fetchPostCommentsFromCloud,
  saveCircleToCloud,
  saveCreationToCloud,
  saveEventToCloud,
  savePostToCloud,
  saveProfileToCloud,
  saveSocialLinkToCloud,
  saveVerifiedPhoneToPrivateProfile,
  submitVerificationToCloud,
  subscribeAllProfilesForAdmin,
  subscribeOwnedVerifications,
  subscribePublicCircles,
  subscribePublicEvents,
  subscribePublicPosts,
  subscribePublicProfiles,
  subscribePublicSocialLinks,
  subscribePublishedCreations,
  subscribeVerificationsForAdmin,
  updateCircleMembershipInCloud,
  updateCreationLikeInCloud,
  updateCreatorFollowersCountInCloud,
  updateEventAttendanceInCloud,
  updatePostLikeInCloud,
  updateProfilePrimeTierInCloud,
  updateProfileVerificationPendingInCloud,
} from '../services/firestoreSyncService';
import {
  aoAuthApi,
  getActivePlatformBearerToken,
  getPlatformAdminToken,
  setPlatformAdminToken,
  type PlatformAdminUser,
  type PlatformRegisteredUser,
} from '../services/aoAuthApi';
import { aoSocialApi } from '../services/aoSocialApi';
import {
  clearPendingSave,
  dismissProfileUpload,
  findUnsavedProfiles,
  hasContactDetails,
  keepLocalDetails,
  readDismissedProfileIds,
  readPendingSaves,
  readSavedProfileIds,
  readSetAsideProfiles,
  recordPendingSave,
  rememberSavedProfiles,
  removeSetAsideProfiles,
  setAsideProfiles,
} from '../services/profileSaveTracker';
import {
  canHaveBandProfile,
  isMusicBandProfile,
} from '../utils/bandEligibility';
import { INITIAL_NEWS_ROOM_ARTICLES } from '../data/initialNewsRoom';
import {
  INITIAL_AWARDS_PAST_EVENTS,
  INITIAL_AWARDS_KIDS_EVENTS,
} from '../data/initialAwardsEvents';
import { getArtistOceanId } from '../utils/artistOceanId';
import { sanitizeMartImages } from '../utils/imageUtils';
import {
  creationToFeedPost,
  extractCreationIdFromShowcasePostId,
  getPreSeededCirclesForItem,
} from '../utils/wallFeedUtils';
import {
  findCreatorFromLocation,
  getPublicProfilePath,
} from '../utils/publicProfileUrl';
import { isArtSchoolProfile } from '../utils/schoolHeroGallery';
import { DEFAULT_SCHOOL_GALLERY_CATEGORIES } from '../utils/schoolGallery';
import {
  computeNextPrimeExpiryIso,
  formatPrimeDisplayDate,
  formatYmd,
  getPrimeSubscriptionStatus,
  getTodayStart,
  normalizeCreatorPrimeExpiry,
  parseLocalYmd,
  sanitizeRenewalYears,
} from '../utils/primeSubscription';
import {
  INITIAL_CREATORS,
  INITIAL_CREATIONS,
  INITIAL_POSTS,
  INITIAL_SOCIAL_LINKS,
  INITIAL_NETWORKS,
  INITIAL_CIRCLES,
  INITIAL_VERIFICATIONS,
  CURRENT_USER,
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
import {
  initGlobalAnalyticsListeners,
  recordAoTransaction,
  setAnalyticsActorContext,
  syncPlatformSnapshotToAnalytics,
  trackAoEvent,
} from '../utils/aoAnalyticsTracker';

export type ViewType =
  | 'landing'
  | 'home'
  | 'profile'
  | 'discover'
  | 'circles'
  | 'circle-detail'
  | 'admin'
  | 'academia'
  | 'alerts'
  | 'mart'
  | 'awards'
  | 'opportunities'
  | 'why-ao'
  | 'newsroom'
  | 'art-encyclopedia'
  | 'not-found';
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
  | 'create-band'
  | 'customer-support';

export type ProfileSecondaryTab =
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
  goBack: () => void;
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
  firebaseUser: FirebaseUser | null;
  firebaseAuthReady: boolean;
  isFirebaseAdmin: boolean;
  unsavedProfiles: UnsavedProfile[];
  retryUnsavedProfile: (profileId: string) => Promise<boolean>;
  dismissUnsavedProfile: (profileId: string) => void;
  loadOwnedProfiles: (fbUser: FirebaseUser) => ReturnType<typeof fetchOwnedCloudProfile>;
  signInWithGoogleAccount: (options?: {
    keepModalOpen?: boolean;
  }) => Promise<{
    hasProfile: boolean;
    user: FirebaseUser;
    profile?: CreatorProfile;
    privateData?: { profileId?: string; email?: string; mobileNumber?: string; gender?: string } | null;
    suspended?: boolean;
  } | null>;
  completeFirebasePhoneSignIn: (
    fbUser: FirebaseUser
  ) => Promise<{ hasProfile: boolean; user: FirebaseUser; suspended?: boolean }>;
  syncLinkedPhoneNumber: (fbUser: FirebaseUser, phoneE164: string) => Promise<void>;
  signInAdminWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  switchUserPersona: (type: 'new' | 'guest') => void;
  loginAsCreator: (creatorId: string) => void;
  loginWithVerifiedAccount: (serverUser: PlatformRegisteredUser) => void;
  authenticateAdminSession: (admin: PlatformAdminUser) => void;
  signOutAdminSession: () => Promise<void>;
  adminSessionUser: PlatformAdminUser | null;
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
  addEvent: (eventData: Omit<ArtEvent, 'id' | 'attendeesCount' | 'createdAt' | 'updatedAt'>) => ArtEvent;
  updateEvent: (eventId: string, updates: Partial<ArtEvent>, options?: { silent?: boolean }) => void;
  deleteEvent: (eventId: string) => void;
  duplicateEvent: (eventId: string) => ArtEvent | null;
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
  isProfileOwnedByCurrentUser: (targetId: string) => boolean;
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
  getSchoolCircleForSchool: (schoolProfileId: string) => Circle | undefined;
  getSchoolCirclesForStudent: (studentProfileId: string) => Circle[];
  addStudentToSchoolCircle: (schoolProfileId: string, studentProfileId: string) => void;
  removeStudentFromSchoolCircle: (schoolProfileId: string, studentProfileId: string) => void;
  applyForVerification: (reasons: string[], evidenceNotes: string, evidenceUrl?: string) => void;
  reviewVerification: (id: string, status: VerificationStatus) => void;
  upgradeToPrime: (
    profileId: string,
    appliedCoupon?: { id: string; code: string; discountAmount: number; finalPrice: number },
    durationYears?: number
  ) => void;
  downgradeToBasic: (profileId: string) => void;

  // Basic Member Upgrade Offer (Admin-controlled price & coupon)
  basicUpgradePrice: number;
  basicUpgradeCouponCode: string;
  isBasicUpgradeOfferActive: boolean;
  updateBasicUpgradeSettings: (price: number, couponCode: string, isActive: boolean) => void;

  // Prime Membership Coupons (Admin-controlled Event & Individual Discount Codes)
  primeCoupons: PrimeCoupon[];
  createPrimeCoupon: (data: {
    code: string;
    scope: PrimeCouponScope;
    title: string;
    description?: string;
    discountType: PrimeCouponDiscountType;
    discountValue: number;
    targetProfileId?: string;
    targetAoId?: string;
    targetMemberName?: string;
    maxUses?: number;
    expiresAt?: string;
    isActive?: boolean;
  }) => PrimeCoupon | null;
  updatePrimeCoupon: (id: string, updates: Partial<PrimeCoupon>) => void;
  deletePrimeCoupon: (id: string) => void;
  validatePrimeCoupon: (
    rawCode: string,
    profileId: string,
    basePrice?: number
  ) => PrimeCouponValidationResult;
  redeemPrimeCoupon: (couponId: string, profileId: string) => void;
  updateCreatorProfile: (profileId: string, updates: Partial<CreatorProfile>) => void;
  switchArtStudentToProfessionalArtist: (
    profileId: string,
    extraUpdates?: Partial<CreatorProfile>
  ) => boolean;
  switchArtExplorerRole: (
    profileId: string,
    targetRole: 'Art Student' | 'Professional Artist',
    extraUpdates?: Partial<CreatorProfile>
  ) => boolean;
  switchCreatorDiscipline: (profileId: string, newDiscipline: CreativeCategory) => void;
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
    inviteSchoolProfileId?: string;
    authUserId?: string;
    authProfileId?: string;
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

  // Art School Image Gallery Categories (Admin-managed & extensible)
  schoolGalleryCategories: ArtSchoolGalleryCategory[];
  addSchoolGalleryCategory: (name: string, description?: string) => ArtSchoolGalleryCategory | null;
  updateSchoolGalleryCategory: (
    id: string,
    updates: Partial<Omit<ArtSchoolGalleryCategory, 'id'>>
  ) => void;
  deleteSchoolGalleryCategory: (id: string) => void;
  reorderSchoolGalleryCategory: (id: string, direction: 'up' | 'down') => void;
  resetSchoolGalleryCategories: () => void;

  getCreatorNetworks: (creator: CreatorProfile) => NetworkItem[];
  getRegionalCirclesForCreator: (creator: CreatorProfile | null) => RegionalCircle[];
  resetToDefaults: () => void;
  deleteAllUserData: () => void;

  // Real-Time User-to-User Direct Chat (Prime Feature, Server-Authoritative)
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  activeConversationId: string;
  setActiveConversationId: (id: string) => void;
  chatMessages: ChatMessage[];
  isChatLoading: boolean;
  openChatWithCreator: (creatorId: string) => void;
  openChatWithAdmin: () => void;
  sendChatMessage: (conversationId: string, text: string) => Promise<void>;

  isViewerPrimeForChat: boolean;
  directConversations: DirectConversation[];
  directMessagesByConv: Record<string, DirectChatMessage[]>;
  activeDirectRecipientId: string | null;
  setActiveDirectRecipientId: (profileId: string | null) => void;
  directChatOnlineIds: string[];
  directChatUnreadTotal: number;
  directChatLoading: boolean;
  directChatSending: boolean;
  directChatError: string | null;
  primeChatPromptOpen: boolean;
  primeChatPromptTargetName: string | null;
  closePrimeChatPrompt: () => void;
  openDirectChatInbox: () => void;
  openDirectChatWithUser: (targetProfileId: string) => void;
  selectDirectConversation: (otherProfileId: string) => Promise<void>;
  sendDirectMessage: (recipientProfileId: string, text: string) => Promise<boolean>;
  markDirectConversationRead: (conversationId: string) => Promise<void>;
  refreshDirectConversations: () => Promise<void>;

  // Language & i18n
  currentLanguage: string;
  setLanguage: (langCode: string) => void;
  t: (key: string) => string;

  // Push Notifications (Header running menu ticker)
  pushNotifications: PushNotification[];
  addPushNotification: (notification: Omit<PushNotification, 'id' | 'timestamp'>) => void;
  removePushNotification: (id: string) => void;
  clearAllPushNotifications: () => void;

  // Per-User Account Alerts (Published from Admin Panel)
  userAlerts: UserAlert[];
  activeUserAlerts: UserAlert[];
  unreadAlertsCount: number;
  publishUserAlert: (data: {
    recipientProfileId: string;
    title: string;
    message: string;
    category?: UserAlertCategory;
    priority?: UserAlertPriority;
  }) => UserAlert | null;
  markAlertAsRead: (alertId: string) => void;
  markAlertAsUnread: (alertId: string) => void;
  markAllAlertsAsRead: () => void;
  deleteUserAlert: (alertId: string) => void;
  restoreUserAlert: (alertId: string) => void;
  permanentlyDeleteUserAlert: (alertId: string) => void;

  // Platform Suggestions & Feedback (Submitted from Why Artist Ocean? -> Admin Dashboard)
  platformFeedback: PlatformFeedback[];
  submitPlatformFeedback: (data: {
    name: string;
    email: string;
    role: string;
    type: FeedbackType;
    area: string;
    rating?: number;
    subject: string;
    message: string;
    sourcePage?: string;
  }) => PlatformFeedback | null;
  updatePlatformFeedbackStatus: (
    id: string,
    status: FeedbackStatus,
    adminNote?: string
  ) => void;
  deletePlatformFeedback: (id: string) => void;

  // Amar Ramesh Awards Nominations (Submitted from Awards Page -> Admin Dashboard)
  awardNominations: AwardNomination[];
  submitAwardNomination: (data: {
    nomineeAoId: string;
    nomineeProfileId?: string;
    nomineeName: string;
    nomineeAvatar?: string;
    discipline: string;
    location: string;
    rationale: string;
  }) => AwardNomination | null;
  updateAwardNominationStatus: (
    id: string,
    status: AwardNominationStatus,
    adminNote?: string
  ) => void;
  deleteAwardNomination: (id: string) => void;

  // AO News Rooms (Published via Admin Panel -> Breaking News Marquee & News Rooms Page)
  newsArticles: NewsRoomArticle[];
  selectedNewsArticleId: string | null;
  setSelectedNewsArticleId: (id: string | null) => void;
  openNewsRoom: (articleId?: string | null) => void;
  publishNewsArticle: (data: {
    headline: string;
    summary?: string;
    body: string;
    imageUrl?: string;
    category: NewsRoomCategory;
    author?: string;
    publishedAt?: string;
    showInMarquee?: boolean;
    isBreaking?: boolean;
  }) => NewsRoomArticle | null;
  updateNewsArticle: (
    id: string,
    updates: Partial<Omit<NewsRoomArticle, 'id'>>
  ) => void;
  deleteNewsArticle: (id: string) => void;

  // Amar Ramesh Awards Past Editions & Upcoming Kids Events Calendar (Managed from Admin Console)
  awardPastEvents: AwardPastEvent[];
  publishAwardPastEvent: (data: Omit<AwardPastEvent, 'id' | 'createdAt'>) => AwardPastEvent | null;
  updateAwardPastEvent: (id: string, updates: Partial<Omit<AwardPastEvent, 'id'>>) => void;
  deleteAwardPastEvent: (id: string) => void;

  awardKidsEvents: AwardKidsEvent[];
  publishAwardKidsEvent: (data: Omit<AwardKidsEvent, 'id' | 'createdAt'>) => AwardKidsEvent | null;
  updateAwardKidsEvent: (id: string, updates: Partial<Omit<AwardKidsEvent, 'id'>>) => void;
  deleteAwardKidsEvent: (id: string) => void;

  // Amar Ramesh Awards Contact Panel Enquiries (Submitted on Awards Page, Managed in Admin Console)
  awardPanelContacts: AwardPanelContact[];
  submitAwardPanelContact: (data: {
    name: string;
    mobileNumber: string;
    subject: string;
    content: string;
  }) => AwardPanelContact | null;
  updateAwardPanelContactStatus: (id: string, status: AwardPanelContactStatus) => void;
  deleteAwardPanelContact: (id: string) => void;

  // AO Mart Marketplace (Professional Artists Seller Outlet + Shopping Cart)
  martItems: MartItem[];
  martCart: MartCartItem[];
  martOrders: MartOrder[];
  martCartCount: number;
  shouldOpenMartCart: boolean;
  setShouldOpenMartCart: (open: boolean) => void;
  openAOMartCart: () => void;
  pendingMartItemId: string | null;
  setPendingMartItemId: (itemId: string | null) => void;
  pendingMartSellerId: string | null;
  setPendingMartSellerId: (sellerId: string | null) => void;
  openAOMartProduct: (itemId: string, sellerProfileId?: string) => void;
  openAOMartStorefront: (sellerProfileId: string) => void;
  openAOMartFromMainMenu: () => void;
  addMartItem: (
    data: {
      title: string;
      description: string;
      category: MartCategory;
      medium: string;
      dimensions: string;
      yearCreated: string;
      editionType: MartEditionType;
      price: number;
      compareAtPrice?: number;
      stock: number;
      images: string[];
      packagingType: string;
      dispatchTime: string;
      deliveryCoverage: 'Pan-India' | 'Regional / State Only' | 'Worldwide';
      shippingFee: number;
      fulfillmentNote?: string;
    },
    sellerCreator?: CreatorProfile | null
  ) => MartItem | null;
  updateMartItem: (itemId: string, updates: Partial<MartItem>, options?: { silent?: boolean }) => void;
  deleteMartItem: (itemId: string) => void;
  addToMartCart: (itemId: string, quantity?: number) => void;
  updateMartCartQuantity: (itemId: string, quantity: number) => void;
  removeFromMartCart: (itemId: string) => void;
  clearMartCart: () => void;
  placeMartOrder: (checkoutData: {
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    shippingAddress: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: 'upi' | 'card' | 'cod';
  }) => MartOrder | null;
  updateMartOrderItemStatus: (
    orderId: string,
    itemId: string,
    status: MartOrderStatus,
    trackingNote?: string
  ) => void;
  submitMartEnquiry: (data: {
    itemId: string;
    sellerProfileId: string;
    buyerName: string;
    buyerContact: string;
    message: string;
  }) => UserAlert | null;
}

export interface UnsavedProfile {
  profile: CreatorProfile;
  uid: string;
  /**
   * failed: a save did not go through. unconfirmed: found on this device, needs the user's OK.
   * signedOut: created without a verified account, so it cannot be saved online yet.
   */
  reason: 'failed' | 'unconfirmed' | 'signedOut';
}

const PROFILE_SAVE_TIMEOUT_MS = 20_000;
const PROFILE_SAVE_RETRY_DELAYS_MS = [1_500, 4_000];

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

// One-time clean wipe of legacy/pre-seeded user profiles so the workspace starts with 0 users for 1-by-1 testing
if (typeof window !== 'undefined') {
  const PURGE_FLAG = 'artistocean_empty_state_v11';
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

  const isDemoProfileId = (id?: string | null): boolean =>
    Boolean(
      id &&
        (id.startsWith('demo-') ||
          id.startsWith('user-demo-') ||
          id.startsWith('demo_'))
    );

  const isDemoEmail = (email?: string | null): boolean =>
    Boolean(email && email.toLowerCase().endsWith('@artistocean.demo'));

  // Production Startup: Load legitimate registered creators from storage and filter out any legacy demo-* seed records
  const [creators, setCreators] = useState<CreatorProfile[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_creators');
    let baseList: CreatorProfile[] = [];
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          baseList = parsed.filter((c: CreatorProfile) => {
            if (!c || deletedIds.has(c.id)) return false;
            if (isDemoProfileId(c.id) || isDemoProfileId(c.userId) || isDemoEmail(c.email)) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }

    const normalized = baseList.map((item) => {
      const result = normalizeCreatorPrimeExpiry(item);
      if (result.didExpire || result.didStampExpiry) {
        didClean = true;
      }
      return result.creator;
    });

    if (didClean) {
      safeStorage.setItem('artistocean_creators', JSON.stringify(normalized));
    }
    return normalized;
  });

  const [creations, setCreations] = useState<Creation[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_creations');
    let loaded: Creation[] = [];
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed.filter((c: Creation) => {
            if (!c || deletedIds.has(c.creatorId)) return false;
            if (c.id.startsWith('demo-') || isDemoProfileId(c.creatorId)) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_creations', JSON.stringify(loaded));
    }
    return loaded;
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_posts');
    let loaded: Post[] = [];
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed.filter((p: Post) => {
            if (!p || deletedIds.has(p.creatorId)) return false;
            if (p.id.startsWith('demo-') || isDemoProfileId(p.creatorId)) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_posts', JSON.stringify(loaded));
    }
    return loaded;
  });

  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_social_links');
    let loaded: SocialLink[] = [];
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed.filter((s: SocialLink) => {
            if (!s || deletedIds.has(s.creatorId)) return false;
            if (s.id.startsWith('demo-') || isDemoProfileId(s.creatorId)) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_social_links', JSON.stringify(loaded));
    }
    return loaded;
  });

  const [networks, setNetworks] = useState<NetworkItem[]>(() => {
    const saved = safeStorage.getItem('artistocean_networks');
    return saved ? JSON.parse(saved) : INITIAL_NETWORKS;
  });

  const buildSchoolCircleForCreator = (
    school: CreatorProfile,
    initialStudentIds?: string[]
  ): Circle => {
    const schoolName = school.schoolDetails?.institutionName || school.artistName || school.name;
    const circleId = `school-circle-${school.id}`;
    const existingStudentIds = Array.from(
      new Set((initialStudentIds || []).filter((sid) => Boolean(sid) && !isDemoProfileId(sid)))
    );
    const cityLabel = [school.cityVillage || school.locality, school.state || school.region]
      .filter(Boolean)
      .join(', ');
    return {
      id: circleId,
      name: `${schoolName} — School Circle`,
      description:
        school.schoolDetails?.aboutInstitution ||
        `Official School Circle for ${schoolName}${cityLabel ? ` (${cityLabel})` : ''}. Published updates, workshops, exhibitions, and notices appear directly on enrolled students' School Wall.`,
      category: school.schoolDetails?.primaryDiscipline || school.primaryCategory || 'Visual Art',
      creatorId: school.id,
      creatorName: schoolName,
      memberCount: Math.max(1, 1 + existingStudentIds.length),
      coverImage:
        school.coverPhoto ||
        school.heroBanner?.images?.[0] ||
        school.avatar ||
        '/assets/aistudio/art_school_hero_studio_1795929900171.jpg',
      createdAt: school.joinedAt || new Date().toISOString(),
      isSchoolCircle: true,
      schoolProfileId: school.id,
      studentProfileIds: existingStudentIds,
    };
  };

  const ensureSchoolCirclesInList = (
    existingCircles: Circle[],
    creatorList: CreatorProfile[]
  ): { circles: Circle[]; changed: boolean } => {
    let changed = false;
    const next = [...existingCircles];
    const validCreatorIds = new Set(creatorList.map((c) => c.id));

    for (const creator of creatorList) {
      if (!isArtSchoolProfile(creator)) continue;
      const expectedId = `school-circle-${creator.id}`;
      const existingIdx = next.findIndex(
        (c) => c.id === expectedId || (c.isSchoolCircle && c.schoolProfileId === creator.id)
      );
      if (existingIdx === -1) {
        next.unshift(buildSchoolCircleForCreator(creator, []));
        changed = true;
      } else {
        const current = next[existingIdx];
        const cleanedStudents = Array.isArray(current.studentProfileIds)
          ? current.studentProfileIds.filter((sid) => !isDemoProfileId(sid))
          : [];
        if (
          !current.isSchoolCircle ||
          current.schoolProfileId !== creator.id ||
          !Array.isArray(current.studentProfileIds) ||
          cleanedStudents.length !== current.studentProfileIds.length
        ) {
          next[existingIdx] = {
            ...current,
            isSchoolCircle: true,
            schoolProfileId: creator.id,
            studentProfileIds: cleanedStudents,
          };
          changed = true;
        }
      }
    }

    return { circles: next, changed };
  };

  const [circles, setCircles] = useState<Circle[]>(() => {
    const saved = safeStorage.getItem('artistocean_circles');
    let baseCircles: Circle[] = INITIAL_CIRCLES;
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
          baseCircles = updated;
        }
      } catch (e) {}
    }
    const ensured = ensureSchoolCirclesInList(baseCircles, creators);
    if (ensured.changed || !saved) {
      safeStorage.setItem('artistocean_circles', JSON.stringify(ensured.circles));
    }
    return ensured.circles;
  });

  // Automatically ensure every Art School profile has its dedicated School Circle
  useEffect(() => {
    setCircles((prev) => {
      const ensured = ensureSchoolCirclesInList(prev, creators);
      if (ensured.changed) {
        safeStorage.setItem('artistocean_circles', JSON.stringify(ensured.circles));
        return ensured.circles;
      }
      return prev;
    });
  }, [creators]);

  const [verifications, setVerifications] = useState<VerificationApplication[]>(() => {
    const saved = safeStorage.getItem('artistocean_verifications');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter((v: VerificationApplication) => !isDemoProfileId(v.userId));
          if (filtered.length !== parsed.length) {
            safeStorage.setItem('artistocean_verifications', JSON.stringify(filtered));
          }
          return filtered;
        }
      } catch (e) {}
    }
    return INITIAL_VERIFICATIONS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const saved = safeStorage.getItem('artistocean_current_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed) {
          // Never restore legacy demo user sessions or client-forged admin flags from storage
          if (
            isDemoProfileId(parsed.id) ||
            isDemoProfileId(parsed.profileId) ||
            isDemoEmail(parsed.email) ||
            parsed.isAdmin
          ) {
            safeStorage.removeItem('artistocean_current_user');
            return null;
          }
          return { ...parsed, isAdmin: false };
        }
      } catch {}
    }
    return null;
  });

  const DEFAULT_FOLLOWED_IDS: string[] = [];

  const [followedCreatorIds, setFollowedCreatorIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_followed');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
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
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter((id: string) => !id.startsWith('demo-post-'));
          if (filtered.length !== parsed.length) {
            safeStorage.setItem('artistocean_bookmarked_posts', JSON.stringify(filtered));
          }
          return filtered;
        }
      } catch (e) {}
    }
    return [];
  });

  // Art Explorer & Art School Events state
  const [events, setEvents] = useState<ArtEvent[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_events');
    let loaded: ArtEvent[] = INITIAL_EVENTS;
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed.filter((ev: ArtEvent) => {
            if (!ev) return false;
            if (ev.organizerId && (deletedIds.has(ev.organizerId) || isDemoProfileId(ev.organizerId))) {
              didClean = true;
              return false;
            }
            if (ev.id.startsWith('demo-')) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_events', JSON.stringify(loaded));
    }
    return loaded;
  });

  const [attendingEventIds, setAttendingEventIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_attending_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [savedCreationIds, setSavedCreationIds] = useState<string[]>(() => {
    const saved = safeStorage.getItem('artistocean_saved_creations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [userCollections, setUserCollections] = useState<ArtCollection[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_collections');
    let loaded: ArtCollection[] = INITIAL_COLLECTIONS;
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed.filter((col: ArtCollection) => {
            if (!col || deletedIds.has(col.creatorId)) return false;
            if (col.id.startsWith('demo-') || isDemoProfileId(col.creatorId)) {
              didClean = true;
              return false;
            }
            return true;
          });
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_collections', JSON.stringify(loaded));
    }
    return loaded;
  });

  // Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = safeStorage.getItem('artistocean_chat_messages');
    return saved ? JSON.parse(saved) : [];
  });
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Authoritative User-to-User Direct Chat State (Token held strictly in React memory)
  const chatAuthTokenRef = useRef<string | null>(null);
  const chatAuthProfileIdRef = useRef<string | null>(null);
  const chatWsRef = useRef<WebSocket | null>(null);
  const chatReconnectTimerRef = useRef<number | null>(null);
  const [directConversations, setDirectConversations] = useState<DirectConversation[]>([]);
  const [directMessagesByConv, setDirectMessagesByConv] = useState<Record<string, DirectChatMessage[]>>({});
  const [activeDirectRecipientId, setActiveDirectRecipientId] = useState<string | null>(null);
  const [directChatOnlineIds, setDirectChatOnlineIds] = useState<string[]>([]);
  const [directChatLoading, setDirectChatLoading] = useState(false);
  const [directChatSending, setDirectChatSending] = useState(false);
  const [directChatError, setDirectChatError] = useState<string | null>(null);
  const [primeChatPromptOpen, setPrimeChatPromptOpen] = useState(false);
  const [primeChatPromptTargetName, setPrimeChatPromptTargetName] = useState<string | null>(null);

  // Basic Member Upgrade Offer Settings (Admin-controlled price & coupon)
  const [basicUpgradePrice, setBasicUpgradePrice] = useState<number>(() => {
    const saved = safeStorage.getItem('artistocean_basic_upgrade_price');
    return saved !== null ? Number(saved) : PRIME_ANNUAL_PRICE;
  });
  const [basicUpgradeCouponCode, setBasicUpgradeCouponCode] = useState<string>(() => {
    return safeStorage.getItem('artistocean_basic_upgrade_coupon') || 'FREESIGNUP';
  });
  const [isBasicUpgradeOfferActive, setIsBasicUpgradeOfferActive] = useState<boolean>(() => {
    const saved = safeStorage.getItem('artistocean_basic_upgrade_active');
    return saved !== null ? saved === 'true' : true;
  });

  const updateBasicUpgradeSettings = (price: number, couponCode: string, isActive: boolean) => {
    setBasicUpgradePrice(price);
    setBasicUpgradeCouponCode(couponCode);
    setIsBasicUpgradeOfferActive(isActive);
    safeStorage.setItem('artistocean_basic_upgrade_price', String(price));
    safeStorage.setItem('artistocean_basic_upgrade_coupon', couponCode);
    safeStorage.setItem('artistocean_basic_upgrade_active', String(isActive));
    showToast('Updated basic upgrade offer settings successfully.');
  };

  // Prime Membership Coupons (Common Event & Individual Member Discount Codes)
  const [primeCoupons, setPrimeCoupons] = useState<PrimeCoupon[]>(() => {
    try {
      const saved = safeStorage.getItem('artistocean_prime_coupons');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore parse failure
    }
    const defaultCoupons: PrimeCoupon[] = [
      {
        id: 'coupon-ao-welcome-20',
        code: 'AOWELCOME20',
        scope: 'event',
        title: 'Artist Ocean Welcome Offer',
        description: 'Common community event discount — ₹20 flat off annual Prime upgrade.',
        discountType: 'flat',
        discountValue: 20,
        usedCount: 0,
        usedByProfileIds: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'Admin',
      },
      {
        id: 'coupon-ao-fest-50',
        code: 'AOFEST50',
        scope: 'event',
        title: 'Annual Arts Festival 50% Off',
        description: 'Common festival event coupon — 50% off Prime Membership for all members.',
        discountType: 'percent',
        discountValue: 50,
        maxUses: 100,
        usedCount: 0,
        usedByProfileIds: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        createdBy: 'Admin',
      },
    ];
    safeStorage.setItem('artistocean_prime_coupons', JSON.stringify(defaultCoupons));
    return defaultCoupons;
  });

  const creatorsRef = useRef<CreatorProfile[]>(creators);
  useEffect(() => {
    creatorsRef.current = creators;
  }, [creators]);

  const initialUrlCreator = React.useMemo(() => {
    if (typeof window === 'undefined') return null;
    return findCreatorFromLocation(window.location.pathname, window.location.hash, creators);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigation state - starts on landing / clean state, supports /ao-mart, /art-schools, /alerts, and /username public profile URLs
  const [currentView, setCurrentViewState] = useState<ViewType>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.toLowerCase();
      if (
        path === '/ao-mart' ||
        path.startsWith('/ao-mart') ||
        path === '/mart' ||
        params.get('view') === 'mart' ||
        hash === '#/ao-mart'
      ) {
        return 'mart';
      }
      if (path.startsWith('/art-schools') || path.startsWith('/academia')) {
        return 'academia';
      }
      if (path === '/alerts' || path.startsWith('/alerts')) {
        return 'alerts';
      }
      if (path === '/ao-awards' || path.startsWith('/ao-awards') || path === '/awards') {
        return 'awards';
      }
      if (path === '/ao-opportunities' || path.startsWith('/ao-opportunities') || path === '/opportunities' || path === '/ao-job-opportunities') {
        return 'opportunities';
      }
      if (path === '/why-artist-ocean' || path.startsWith('/why-artist-ocean') || path === '/why-ao') {
        return 'why-ao';
      }
      if (path === '/news-rooms' || path.startsWith('/news-rooms') || path === '/ao-news-rooms' || path === '/newsroom') {
        return 'newsroom';
      }
      if (
        path === '/art-encyclopedia' ||
        path.startsWith('/art-encyclopedia') ||
        path === '/artopedia' ||
        path.startsWith('/artopedia/')
      ) {
        return 'art-encyclopedia';
      }
      if (path === '/admin' || path.startsWith('/admin/')) {
        return 'admin';
      }
      if (path === '/home') {
        return 'home';
      }
      if (path === '/discover') {
        return 'discover';
      }
      if (path === '/circles' || path.startsWith('/circles')) {
        return 'circles';
      }
      if (path === '/profile' || path.startsWith('/profile')) {
        return 'profile';
      }
      if (initialUrlCreator) {
        return 'profile';
      }
      if (path !== '/' && path !== '') {
        return 'not-found';
      }
    }
    return 'landing';
  });

  const [viewHistory, setViewHistory] = useState<ViewType[]>([]);

  const applyViewUrl = (view: ViewType, customPath?: string) => {
    if (typeof window !== 'undefined') {
      const targetPath =
        customPath ||
        (view === 'academia'
          ? '/art-schools'
          : view === 'mart'
          ? '/ao-mart'
          : view === 'awards'
          ? '/ao-awards'
          : view === 'opportunities'
          ? '/ao-job-opportunities'
          : view === 'why-ao'
          ? '/why-artist-ocean'
          : view === 'newsroom'
          ? '/news-rooms'
          : view === 'art-encyclopedia'
          ? '/art-encyclopedia'
          : view === 'landing'
          ? '/'
          : `/${view}`);
      if (`${window.location.pathname}${window.location.search}` !== targetPath || window.location.hash) {
        window.history.pushState({ view }, '', targetPath);
        window.dispatchEvent(new Event('ao-route-change'));
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setCurrentView = (view: ViewType) => {
    setCurrentViewState((prev) => {
      if (prev !== view) {
        setViewHistory((hist) => [...hist.slice(-19), prev]);
      }
      return view;
    });
    applyViewUrl(view);
  };

  const goBack = () => {
    if (viewHistory.length > 0) {
      const target = viewHistory[viewHistory.length - 1];
      setViewHistory((hist) => hist.slice(0, -1));
      setCurrentViewState(target);
      applyViewUrl(target);
    } else {
      setCurrentViewState('landing');
      applyViewUrl('landing');
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.toLowerCase();
      if (
        path === '/ao-mart' ||
        path.startsWith('/ao-mart') ||
        path === '/mart' ||
        params.get('view') === 'mart' ||
        hash === '#/ao-mart'
      ) {
        setCurrentViewState('mart');
      } else if (path === '/art-schools' || path.startsWith('/art-schools') || path === '/academia' || path.startsWith('/academia')) {
        setCurrentViewState('academia');
      } else if (path === '/alerts' || path.startsWith('/alerts')) {
        setCurrentViewState('alerts');
      } else if (path === '/ao-awards' || path.startsWith('/ao-awards') || path === '/awards') {
        setCurrentViewState('awards');
      } else if (path === '/ao-opportunities' || path.startsWith('/ao-opportunities') || path === '/opportunities' || path === '/ao-job-opportunities') {
        setCurrentViewState('opportunities');
      } else if (path === '/why-artist-ocean' || path.startsWith('/why-artist-ocean') || path === '/why-ao') {
        setCurrentViewState('why-ao');
      } else if (path === '/news-rooms' || path.startsWith('/news-rooms') || path === '/ao-news-rooms' || path === '/newsroom') {
        setCurrentViewState('newsroom');
      } else if (
        path === '/art-encyclopedia' ||
        path.startsWith('/art-encyclopedia') ||
        path === '/artopedia' ||
        path.startsWith('/artopedia/')
      ) {
        setCurrentViewState('art-encyclopedia');
      } else if (path === '/admin' || path.startsWith('/admin/')) {
        setCurrentViewState('admin');
      } else if (path === '/home') {
        setCurrentViewState('home');
      } else if (path === '/discover') {
        setCurrentViewState('discover');
      } else if (path === '/circles' || path.startsWith('/circles')) {
        setCurrentViewState('circles');
      } else if (path === '/profile' || path.startsWith('/profile')) {
        setCurrentViewState('profile');
      } else if (path === '/' || path === '') {
        setCurrentViewState('landing');
      } else {
        const matchedCreator = findCreatorFromLocation(
          window.location.pathname,
          window.location.hash,
          creatorsRef.current
        );
        if (matchedCreator) {
          setSelectedCreatorId(matchedCreator.id);
          setActiveProfileTab('public-profile');
          setCurrentViewState('profile');
        } else {
          setCurrentViewState('not-found');
        }
      }
    };
    const handleCrossTabStorage = (e: StorageEvent) => {
      if (!e.key) return;
      try {
        if (e.key === 'artistocean_mart_items') {
          const parsed = e.newValue ? JSON.parse(e.newValue) : [];
          setMartItems(
            Array.isArray(parsed)
              ? parsed.map((m: MartItem) => ({ ...m, images: sanitizeMartImages(m.images) }))
              : []
          );
        } else if (e.key === 'artistocean_mart_cart') {
          setMartCart(e.newValue ? JSON.parse(e.newValue) : []);
        } else if (e.key === 'artistocean_mart_orders') {
          setMartOrders(e.newValue ? JSON.parse(e.newValue) : []);
        } else if (e.key === 'artistocean_creators') {
          setCreators(e.newValue ? JSON.parse(e.newValue) : []);
        } else if (e.key === 'artistocean_current_user') {
          setCurrentUser(e.newValue ? JSON.parse(e.newValue) : null);
        }
      } catch {
        // ignore malformed storage payloads
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('storage', handleCrossTabStorage);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('storage', handleCrossTabStorage);
    };
  }, []);
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>(
    () => initialUrlCreator?.id || ''
  );
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [selectedCreation, setSelectedCreation] = useState<Creation | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [adminSessionUser, setAdminSessionUser] = useState<PlatformAdminUser | null>(null);
  const [isAdminState, setIsAdminState] = useState<boolean>(false);
  const isAdmin = Boolean(isAdminState && adminSessionUser);
  const setIsAdmin = (val: boolean) => {
    // Client-side elevation is permanently disabled; only revocation is permitted directly
    if (!val) {
      void signOutAdminSession();
    }
  };
  const [wallSearchQuery, setWallSearchQuery] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const toggleMobileMenu = () => setIsMobileMenuOpen((prev) => !prev);
  const [activeProfileTab, setActiveProfileTab] = useState<ProfileSecondaryTab>(
    () => (initialUrlCreator ? 'public-profile' : 'details')
  );

  // Resolve direct /username public profile URLs once Cloud Firestore hydrates creators
  useEffect(() => {
    if (typeof window === 'undefined' || currentView !== 'not-found' || creators.length === 0) return;
    const matched = findCreatorFromLocation(window.location.pathname, window.location.hash, creators);
    if (matched) {
      setSelectedCreatorId(matched.id);
      setActiveProfileTab('public-profile');
      setCurrentViewState('profile');
    }
  }, [creators, currentView]);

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

  // Per-User Account Alerts (Published from Admin Panel to specific user accounts)
  const [userAlerts, setUserAlerts] = useState<UserAlert[]>(() => {
    const saved = safeStorage.getItem('artistocean_user_alerts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (a: UserAlert) => !isDemoProfileId(a.recipientProfileId) && !isDemoProfileId(a.recipientUserId)
          );
          if (filtered.length !== parsed.length) {
            safeStorage.setItem('artistocean_user_alerts', JSON.stringify(filtered));
          }
          return filtered;
        }
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_user_alerts', JSON.stringify(userAlerts));
  }, [userAlerts]);

  // Platform Suggestions & Feedback (Visible in Admin Dashboard)
  const [platformFeedback, setPlatformFeedback] = useState<PlatformFeedback[]>(() => {
    const saved = safeStorage.getItem('artistocean_platform_feedback');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (f: PlatformFeedback) =>
              !isDemoProfileId(f.submittedByProfileId) && !String(f.id || '').startsWith('demo-fb-')
          );
          if (filtered.length !== parsed.length) {
            safeStorage.setItem('artistocean_platform_feedback', JSON.stringify(filtered));
          }
          return filtered;
        }
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_platform_feedback', JSON.stringify(platformFeedback));
  }, [platformFeedback]);

  const submitPlatformFeedback = (data: {
    name: string;
    email: string;
    role: string;
    type: FeedbackType;
    area: string;
    rating?: number;
    subject: string;
    message: string;
    sourcePage?: string;
  }): PlatformFeedback | null => {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim();
    const trimmedSubject = data.subject.trim();
    const trimmedMessage = data.message.trim();
    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      return null;
    }

    const linkedProfile = currentUser
      ? creators.find((c) => c.id === currentUser.profileId)
      : undefined;

    const entry: PlatformFeedback = {
      id: `FB-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
      name: trimmedName,
      email: trimmedEmail,
      role: data.role || linkedProfile?.userType || 'Visitor',
      type: data.type,
      area: data.area || 'Overall Ecosystem',
      rating: data.rating,
      subject: trimmedSubject,
      message: trimmedMessage,
      sourcePage: data.sourcePage || 'Why Artist Ocean?',
      submittedByProfileId: linkedProfile?.id,
      submittedByAoId: linkedProfile ? getArtistOceanId(linkedProfile) : undefined,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    setPlatformFeedback((prev) => {
      const updated = [entry, ...prev];
      safeStorage.setItem('artistocean_platform_feedback', JSON.stringify(updated));
      return updated;
    });

    showToast('Thank you! Your submission is now available in the Admin Dashboard.');
    return entry;
  };

  const updatePlatformFeedbackStatus = (
    id: string,
    status: FeedbackStatus,
    adminNote?: string
  ) => {
    setPlatformFeedback((prev) => {
      const updated = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              adminNote: adminNote !== undefined ? adminNote : item.adminNote,
              reviewedAt: status !== 'new' ? new Date().toISOString() : item.reviewedAt,
            }
          : item
      );
      safeStorage.setItem('artistocean_platform_feedback', JSON.stringify(updated));
      return updated;
    });
    showToast(`Feedback status updated to "${status}".`);
  };

  const deletePlatformFeedback = (id: string) => {
    setPlatformFeedback((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      safeStorage.setItem('artistocean_platform_feedback', JSON.stringify(updated));
      return updated;
    });
    showToast('Feedback submission removed.');
  };

  // Amar Ramesh Awards Nominations (Visible in Admin Dashboard & Awards Page)
  const [awardNominations, setAwardNominations] = useState<AwardNomination[]>(() => {
    const saved = safeStorage.getItem('artistocean_ao_award_nominations');
    let loaded: AwardNomination[] = [];
    let didClean = false;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed
            .filter((item: any) => {
              if (
                !item ||
                String(item.id || '').startsWith('demo-') ||
                isDemoProfileId(item.nomineeProfileId)
              ) {
                didClean = true;
                return false;
              }
              return true;
            })
            .map((item: any) => ({
              id: item.id || `ARA-${Date.now()}`,
              nomineeAoId: (item.nomineeAoId || '').toUpperCase(),
              nomineeProfileId: item.nomineeProfileId,
              nomineeName: item.nomineeName || 'Artist',
              nomineeAvatar: item.nomineeAvatar,
              discipline: item.discipline || 'FINE ARTS',
              location: item.location || 'India',
              rationale: item.rationale || '',
              submittedByName: item.submittedByName,
              submittedByProfileId: item.submittedByProfileId,
              submittedByAoId: item.submittedByAoId,
              status: item.status || 'submitted',
              adminNote: item.adminNote,
              submittedAt:
                item.submittedAt ||
                new Intl.DateTimeFormat('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                }).format(new Date()),
              createdAt: item.createdAt || new Date().toISOString(),
            }));
        }
      } catch {}
    }
    if (didClean) {
      safeStorage.setItem('artistocean_ao_award_nominations', JSON.stringify(loaded));
    }
    return loaded;
  });

  useEffect(() => {
    safeStorage.setItem(
      'artistocean_ao_award_nominations',
      JSON.stringify(awardNominations)
    );
  }, [awardNominations]);

  const submitAwardNomination = (data: {
    nomineeAoId: string;
    nomineeProfileId?: string;
    nomineeName: string;
    nomineeAvatar?: string;
    discipline: string;
    location: string;
    rationale: string;
  }): AwardNomination | null => {
    const cleanedAoId = data.nomineeAoId.trim().toUpperCase();
    const trimmedName = data.nomineeName.trim();
    const trimmedRationale = data.rationale.trim();
    if (!cleanedAoId || !trimmedName || !trimmedRationale) {
      return null;
    }

    const submitterProfile = currentUser
      ? creators.find((c) => c.id === currentUser.profileId)
      : undefined;

    const now = new Date();
    const entry: AwardNomination = {
      id: `ARA-${now.getTime().toString(36).toUpperCase()}-${Math.random()
        .toString(36)
        .slice(2, 5)
        .toUpperCase()}`,
      nomineeAoId: cleanedAoId,
      nomineeProfileId: data.nomineeProfileId,
      nomineeName: trimmedName,
      nomineeAvatar: data.nomineeAvatar,
      discipline: data.discipline || 'FINE ARTS',
      location: data.location.trim() || 'India',
      rationale: trimmedRationale,
      submittedByName:
        submitterProfile?.artistName ||
        submitterProfile?.name ||
        currentUser?.name ||
        'Community Nominator',
      submittedByProfileId: submitterProfile?.id,
      submittedByAoId: submitterProfile
        ? submitterProfile.aoId || getArtistOceanId(submitterProfile)
        : undefined,
      status: 'submitted',
      submittedAt: new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(now),
      createdAt: now.toISOString(),
    };

    setAwardNominations((prev) => {
      const updated = [entry, ...prev];
      safeStorage.setItem('artistocean_ao_award_nominations', JSON.stringify(updated));
      return updated;
    });

    showToast(
      `Nomination submitted successfully for ${entry.nomineeName} (${entry.nomineeAoId}).`
    );
    return entry;
  };

  const updateAwardNominationStatus = (
    id: string,
    status: AwardNominationStatus,
    adminNote?: string
  ) => {
    setAwardNominations((prev) => {
      const updated = prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              adminNote: adminNote !== undefined ? adminNote : item.adminNote,
            }
          : item
      );
      safeStorage.setItem('artistocean_ao_award_nominations', JSON.stringify(updated));
      return updated;
    });
    showToast(`Nomination status updated to "${status}".`);
  };

  const deleteAwardNomination = (id: string) => {
    setAwardNominations((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      safeStorage.setItem('artistocean_ao_award_nominations', JSON.stringify(updated));
      return updated;
    });
    showToast('Award nomination removed.');
  };

  // AO News Rooms Articles (Published from Admin Panel -> Breaking News Marquee & AO News Rooms Page)
  const [selectedNewsArticleId, setSelectedNewsArticleId] = useState<string | null>(null);
  const [newsArticles, setNewsArticles] = useState<NewsRoomArticle[]>(() => {
    const saved = safeStorage.getItem('artistocean_news_articles');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return INITIAL_NEWS_ROOM_ARTICLES;
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_news_articles', JSON.stringify(newsArticles));
  }, [newsArticles]);

  const openNewsRoom = (articleId?: string | null) => {
    setSelectedNewsArticleId(articleId ?? null);
    setCurrentView('newsroom');
  };

  const publishNewsArticle = (data: {
    headline: string;
    summary?: string;
    body: string;
    imageUrl?: string;
    category: NewsRoomCategory;
    author?: string;
    publishedAt?: string;
    showInMarquee?: boolean;
    isBreaking?: boolean;
  }): NewsRoomArticle | null => {
    const trimmedHeadline = data.headline.trim();
    const trimmedBody = data.body.trim();
    if (!trimmedHeadline || !trimmedBody) return null;

    const autoSummary =
      (data.summary || '').trim() ||
      trimmedBody.replace(/\s+/g, ' ').slice(0, 180).trim();

    const parsedDate = data.publishedAt
      ? new Date(data.publishedAt).toISOString()
      : new Date().toISOString();

    const newArticle: NewsRoomArticle = {
      id: `ao-news-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      headline: trimmedHeadline,
      summary: autoSummary,
      body: trimmedBody,
      imageUrl: (data.imageUrl || '').trim(),
      category: data.category || 'Official Announcement',
      author: (data.author || '').trim() || 'Artist Ocean Editorial Desk',
      publishedAt: parsedDate,
      showInMarquee: data.showInMarquee !== false,
      isBreaking: Boolean(data.isBreaking),
    };

    setNewsArticles((prev) => {
      const updated = [newArticle, ...prev];
      safeStorage.setItem('artistocean_news_articles', JSON.stringify(updated));
      return updated;
    });

    showToast(
      newArticle.showInMarquee
        ? 'Article published to AO News Rooms & Breaking News Marquee!'
        : 'Article published to AO News Rooms!'
    );
    return newArticle;
  };

  const updateNewsArticle = (
    id: string,
    updates: Partial<Omit<NewsRoomArticle, 'id'>>
  ) => {
    setNewsArticles((prev) => {
      const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a));
      safeStorage.setItem('artistocean_news_articles', JSON.stringify(updated));
      return updated;
    });
    showToast('News article updated.');
  };

  const deleteNewsArticle = (id: string) => {
    setNewsArticles((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      safeStorage.setItem('artistocean_news_articles', JSON.stringify(updated));
      return updated;
    });
    if (selectedNewsArticleId === id) {
      setSelectedNewsArticleId(null);
    }
    showToast('News article deleted.');
  };

  // Amar Ramesh Awards Past Events & Kids Events Calendar (Managed from Admin Console)
  const [awardPastEvents, setAwardPastEvents] = useState<AwardPastEvent[]>(() => {
    const saved = safeStorage.getItem('artistocean_award_past_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return INITIAL_AWARDS_PAST_EVENTS;
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_award_past_events', JSON.stringify(awardPastEvents));
  }, [awardPastEvents]);

  const publishAwardPastEvent = (
    data: Omit<AwardPastEvent, 'id' | 'createdAt'>
  ): AwardPastEvent | null => {
    const trimmedTitle = data.title.trim();
    const trimmedYear = data.year.trim();
    if (!trimmedTitle || !trimmedYear) return null;

    const newEdition: AwardPastEvent = {
      ...data,
      id: `edition-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      year: trimmedYear,
      editionLabel: data.editionLabel.trim() || `${trimmedYear} Edition`,
      title: trimmedTitle,
      date: data.date.trim() || trimmedYear,
      venue: data.venue.trim() || 'Artist Ocean Auditorium',
      city: data.city.trim() || 'Bengaluru, Karnataka',
      chiefGuest: data.chiefGuest.trim() || 'Amar Ramesh Awards Jury Panel',
      honoureesCount: data.honoureesCount.trim() || 'Laureates Honoured',
      summary: data.summary.trim(),
      highlights: data.highlights.filter((h) => h.trim().length > 0),
      schedule: data.schedule.filter((s) => s.time.trim() || s.session.trim()),
      notableLaureates: data.notableLaureates.filter((l) => l.name.trim()),
      gallery: (data.gallery || []).map((photo: AwardPastEventPhoto, idx: number) => ({
        ...photo,
        id: photo.id || `photo-${Date.now().toString(36)}-${idx}`,
      })),
      createdAt: new Date().toISOString(),
    };

    setAwardPastEvents((prev) => {
      const updated = [newEdition, ...prev];
      safeStorage.setItem('artistocean_award_past_events', JSON.stringify(updated));
      return updated;
    });
    showToast(`Past Awards edition "${newEdition.title}" published to AO Awards.`);
    return newEdition;
  };

  const updateAwardPastEvent = (
    id: string,
    updates: Partial<Omit<AwardPastEvent, 'id'>>
  ) => {
    setAwardPastEvents((prev) => {
      const updated = prev.map((ev) => (ev.id === id ? { ...ev, ...updates } : ev));
      safeStorage.setItem('artistocean_award_past_events', JSON.stringify(updated));
      return updated;
    });
    showToast('Past Awards edition updated.');
  };

  const deleteAwardPastEvent = (id: string) => {
    setAwardPastEvents((prev) => {
      const updated = prev.filter((ev) => ev.id !== id);
      safeStorage.setItem('artistocean_award_past_events', JSON.stringify(updated));
      return updated;
    });
    showToast('Past Awards edition deleted.');
  };

  const [awardKidsEvents, setAwardKidsEvents] = useState<AwardKidsEvent[]>(() => {
    const saved = safeStorage.getItem('artistocean_award_kids_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return INITIAL_AWARDS_KIDS_EVENTS;
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_award_kids_events', JSON.stringify(awardKidsEvents));
  }, [awardKidsEvents]);

  const publishAwardKidsEvent = (
    data: Omit<AwardKidsEvent, 'id' | 'createdAt'>
  ): AwardKidsEvent | null => {
    const trimmedTitle = data.title.trim();
    if (!trimmedTitle) return null;

    const bucketToLabel: Record<AwardKidsAgeBucket, AwardKidsAgeGroup> = {
      '5-8': 'Ages 5–8',
      '9-12': 'Ages 9–12',
      '13-15': 'Ages 13–15',
      all: 'All Ages (5–15)',
    };

    const newKidsEvent: AwardKidsEvent = {
      id: `kids-ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      title: trimmedTitle,
      ageBucket: data.ageBucket || 'all',
      ageGroup: data.ageGroup || bucketToLabel[data.ageBucket || 'all'],
      discipline: data.discipline.trim() || 'Fine Arts & Creative Expression',
      date: data.date.trim() || 'Upcoming 2027',
      time: data.time.trim() || '10:00 AM – 01:00 PM',
      venue: data.venue.trim() || 'Artist Ocean Cultural Courtyard',
      materialsNote: data.materialsNote.trim() || 'Materials & Junior Certificate included',
      summary: data.summary.trim(),
      createdAt: new Date().toISOString(),
    };

    setAwardKidsEvents((prev) => {
      const updated = [newKidsEvent, ...prev];
      safeStorage.setItem('artistocean_award_kids_events', JSON.stringify(updated));
      return updated;
    });
    showToast(`Kids event "${newKidsEvent.title}" added to Upcoming Kids Events Calendar.`);
    return newKidsEvent;
  };

  const updateAwardKidsEvent = (
    id: string,
    updates: Partial<Omit<AwardKidsEvent, 'id'>>
  ) => {
    setAwardKidsEvents((prev) => {
      const updated = prev.map((ev) => (ev.id === id ? { ...ev, ...updates } : ev));
      safeStorage.setItem('artistocean_award_kids_events', JSON.stringify(updated));
      return updated;
    });
    showToast('Kids calendar event updated.');
  };

  const deleteAwardKidsEvent = (id: string) => {
    setAwardKidsEvents((prev) => {
      const updated = prev.filter((ev) => ev.id !== id);
      safeStorage.setItem('artistocean_award_kids_events', JSON.stringify(updated));
      return updated;
    });
    showToast('Kids calendar event removed.');
  };

  const [awardPanelContacts, setAwardPanelContacts] = useState<AwardPanelContact[]>(() => {
    const saved = safeStorage.getItem('artistocean_award_panel_contacts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_award_panel_contacts', JSON.stringify(awardPanelContacts));
  }, [awardPanelContacts]);

  const submitAwardPanelContact = (data: {
    name: string;
    mobileNumber: string;
    subject: string;
    content: string;
  }): AwardPanelContact | null => {
    const name = data.name.trim();
    const mobileNumber = data.mobileNumber.trim();
    const subject = data.subject.trim();
    const content = data.content.trim();
    if (!name || !mobileNumber || !subject || !content) return null;

    const newContact: AwardPanelContact = {
      id: `panel-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      mobileNumber,
      subject,
      content,
      submittedByProfileId: activeProfile?.id,
      submittedByAoId: activeProfile?.aoId,
      status: 'new',
      submittedAt: new Date().toISOString(),
    };

    setAwardPanelContacts((prev) => {
      const updated = [newContact, ...prev];
      safeStorage.setItem('artistocean_award_panel_contacts', JSON.stringify(updated));
      return updated;
    });
    showToast('Your message has been sent to the Amar Ramesh Awards Panel.');
    return newContact;
  };

  const updateAwardPanelContactStatus = (id: string, status: AwardPanelContactStatus) => {
    setAwardPanelContacts((prev) => {
      const updated = prev.map((item) => (item.id === id ? { ...item, status } : item));
      safeStorage.setItem('artistocean_award_panel_contacts', JSON.stringify(updated));
      return updated;
    });
    showToast(`Contact enquiry marked as ${status}.`);
  };

  const deleteAwardPanelContact = (id: string) => {
    setAwardPanelContacts((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      safeStorage.setItem('artistocean_award_panel_contacts', JSON.stringify(updated));
      return updated;
    });
    showToast('Contact enquiry deleted.');
  };

  const publishUserAlert = (data: {
    recipientProfileId: string;
    title: string;
    message: string;
    category?: UserAlertCategory;
    priority?: UserAlertPriority;
  }): UserAlert | null => {
    const recipient = creators.find((c) => c.id === data.recipientProfileId);
    if (!recipient) return null;
    const trimmedTitle = data.title.trim();
    const trimmedMessage = data.message.trim();
    if (!trimmedTitle || !trimmedMessage) return null;

    const newAlert: UserAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      recipientProfileId: recipient.id,
      recipientUserId: recipient.userId,
      recipientName: recipient.artistName || recipient.name,
      title: trimmedTitle,
      message: trimmedMessage,
      category: data.category || 'account',
      priority: data.priority || 'normal',
      publishedBy: 'Artistocean Admin',
      createdAt: new Date().toISOString(),
      isRead: false,
      isDeleted: false,
    };

    setUserAlerts((prev) => {
      const updated = [newAlert, ...prev];
      safeStorage.setItem('artistocean_user_alerts', JSON.stringify(updated));
      return updated;
    });

    showToast(`Alert published to ${recipient.artistName || recipient.name}`);
    return newAlert;
  };

  const markAlertAsRead = (alertId: string) => {
    setUserAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, isRead: true, readAt: new Date().toISOString() }
          : a
      )
    );
  };

  const markAlertAsUnread = (alertId: string) => {
    setUserAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, isRead: false, readAt: undefined }
          : a
      )
    );
  };

  const deleteUserAlert = (alertId: string) => {
    setUserAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, isDeleted: true, deletedAt: new Date().toISOString() }
          : a
      )
    );
    showToast('Alert moved to Deleted');
  };

  const restoreUserAlert = (alertId: string) => {
    setUserAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId
          ? { ...a, isDeleted: false, deletedAt: undefined }
          : a
      )
    );
    showToast('Alert restored');
  };

  const permanentlyDeleteUserAlert = (alertId: string) => {
    setUserAlerts((prev) => prev.filter((a) => a.id !== alertId));
    showToast('Alert permanently deleted');
  };

  // AO Mart State (Listings, Cart, Orders)
  const [martItems, setMartItems] = useState<MartItem[]>(() => {
    const deletedIds = getDeletedProfileIdSet();
    const saved = safeStorage.getItem('artistocean_mart_items');
    let loaded: MartItem[] = [];
    let didClean = false;

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed
            .filter((m: MartItem) => {
              if (!m || deletedIds.has(m.sellerProfileId)) return false;
              if (m.id.startsWith('demo-') || isDemoProfileId(m.sellerProfileId)) {
                didClean = true;
                return false;
              }
              return true;
            })
            .map((m: MartItem) => ({
              ...m,
              isActive: m.isActive !== false,
              images: sanitizeMartImages(m.images),
            }));
        }
      } catch {}
    }

    if (didClean) {
      safeStorage.setItem('artistocean_mart_items', JSON.stringify(loaded));
    }
    return loaded;
  });

  const [martCart, setMartCart] = useState<MartCartItem[]>(() => {
    const saved = safeStorage.getItem('artistocean_mart_cart');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [];
  });

  const [martOrders, setMartOrders] = useState<MartOrder[]>(() => {
    const saved = safeStorage.getItem('artistocean_mart_orders');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const filtered = parsed.filter(
            (o: MartOrder) =>
              !isDemoProfileId(o.buyerUserId) &&
              !String(o.id || '').startsWith('demo-order-demo-') &&
              !(Array.isArray(o.items) && o.items.length > 0 && o.items.every((it) => isDemoProfileId(it.sellerProfileId)))
          );
          if (filtered.length !== parsed.length) {
            safeStorage.setItem('artistocean_mart_orders', JSON.stringify(filtered));
          }
          return filtered;
        }
      } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    safeStorage.setItem('artistocean_mart_items', JSON.stringify(martItems));
  }, [martItems]);

  useEffect(() => {
    safeStorage.setItem('artistocean_mart_cart', JSON.stringify(martCart));
  }, [martCart]);

  useEffect(() => {
    safeStorage.setItem('artistocean_mart_orders', JSON.stringify(martOrders));
  }, [martOrders]);

  const [shouldOpenMartCart, setShouldOpenMartCart] = useState(false);
  const [pendingMartItemId, setPendingMartItemId] = useState<string | null>(null);
  const [pendingMartSellerId, setPendingMartSellerId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (path === '/ao-mart' || path.startsWith('/ao-mart') || path === '/mart' || params.get('view') === 'mart') {
      return params.get('store') || null;
    }
    return null;
  });

  const openAOMartCart = () => {
    setShouldOpenMartCart(true);
    setCurrentView('mart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAOMartProduct = (itemId: string, sellerProfileId?: string) => {
    setPendingMartItemId(itemId);
    setPendingMartSellerId(sellerProfileId || null);
    trackAoEvent('mart_item_viewed', { module: 'mart', entityId: itemId });
    setCurrentViewState((prev) => {
      if (prev !== 'mart') {
        setViewHistory((hist) => [...hist.slice(-19), prev]);
      }
      return 'mart';
    });
    applyViewUrl(
      'mart',
      sellerProfileId ? `/ao-mart?store=${encodeURIComponent(sellerProfileId)}` : '/ao-mart'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAOMartStorefront = (sellerProfileId: string) => {
    setPendingMartItemId(null);
    setPendingMartSellerId(sellerProfileId);
    trackAoEvent('mart_store_viewed', { module: 'mart', entityId: sellerProfileId });
    setCurrentViewState((prev) => {
      if (prev !== 'mart') {
        setViewHistory((hist) => [...hist.slice(-19), prev]);
      }
      return 'mart';
    });
    applyViewUrl(
      'mart',
      sellerProfileId ? `/ao-mart?store=${encodeURIComponent(sellerProfileId)}` : '/ao-mart'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAOMartFromMainMenu = () => {
    setPendingMartItemId(null);
    setPendingMartSellerId(null);
    setCurrentViewState((prev) => {
      if (prev !== 'mart') {
        setViewHistory((hist) => [...hist.slice(-19), prev]);
      }
      return 'mart';
    });
    applyViewUrl('mart', '/ao-mart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const martCartCount = React.useMemo(
    () =>
      martCart.reduce((sum, entry) => {
        const item = martItems.find((m) => m.id === entry.itemId && m.isActive && m.stock > 0);
        return item ? sum + entry.quantity : sum;
      }, 0),
    [martCart, martItems]
  );

  const addMartItem = (
    data: {
      title: string;
      description: string;
      category: MartCategory;
      medium: string;
      dimensions: string;
      yearCreated: string;
      editionType: MartEditionType;
      price: number;
      compareAtPrice?: number;
      stock: number;
      images: string[];
      packagingType: string;
      dispatchTime: string;
      deliveryCoverage: 'Pan-India' | 'Regional / State Only' | 'Worldwide';
      shippingFee: number;
      fulfillmentNote?: string;
    },
    sellerCreator?: CreatorProfile | null
  ): MartItem | null => {
    const seller =
      sellerCreator ||
      (currentUser?.profileId ? creators.find((c) => c.id === currentUser.profileId) : null) ||
      creators.find((c) => c.userId === currentUser?.id);

    const isEligibleSeller =
      seller &&
      (seller.userType === 'Professional Artist' ||
        (seller.userType as string) === 'Art Professional' ||
        isArtSchoolProfile(seller));

    if (!isEligibleSeller) {
      showToast('Only registered Professional Artists and Art Schools can list products in AO Mart.');
      return null;
    }

    const locationStr = [seller.locality || seller.district, seller.state, seller.country]
      .filter(Boolean)
      .join(', ');

    const cleanImages = sanitizeMartImages(data.images);

    const newItem: MartItem = {
      id: `mart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sellerProfileId: seller.id,
      sellerUserId: seller.userId,
      sellerName: seller.artistName || seller.name,
      sellerAvatar: seller.avatar,
      sellerLocation: locationStr || 'India',
      sellerCategory: seller.primaryCategory,
      title: data.title.trim(),
      description: data.description.trim(),
      category: data.category,
      medium: data.medium.trim() || 'Original Studio Medium',
      dimensions: data.dimensions.trim() || 'Standard Studio Size',
      yearCreated: data.yearCreated.trim() || String(new Date().getFullYear()),
      editionType: data.editionType,
      price: Math.max(1, Number(data.price) || 0),
      compareAtPrice:
        data.compareAtPrice && Number(data.compareAtPrice) > Number(data.price)
          ? Number(data.compareAtPrice)
          : undefined,
      stock: Math.max(0, Math.floor(Number(data.stock) || 1)),
      images: cleanImages,
      packagingType: data.packagingType.trim() || 'Protective Artist Packaging',
      dispatchTime: data.dispatchTime.trim() || '3–5 business days',
      deliveryCoverage: data.deliveryCoverage || 'Pan-India',
      shippingFee: Math.max(0, Number(data.shippingFee) || 0),
      fulfillmentNote: data.fulfillmentNote?.trim() || undefined,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    let savedOk = true;
    setMartItems((prev) => {
      const updated = [newItem, ...prev];
      savedOk = safeStorage.setItem('artistocean_mart_items', JSON.stringify(updated));
      return updated;
    });

    if (!savedOk) {
      showToast('Published in current session — browser storage is nearly full, try using fewer or smaller photos.');
    } else {
      showToast(`"${newItem.title}" published to AO Mart!`);
    }
    trackAoEvent('mart_item_listed', {
      module: 'mart',
      entityId: newItem.id,
      metadata: { category: newItem.category, editionType: newItem.editionType },
    });
    return newItem;
  };

  const updateMartItem = (
    itemId: string,
    updates: Partial<MartItem>,
    options?: { silent?: boolean }
  ) => {
    const sanitizedUpdates: Partial<MartItem> = {
      ...updates,
      ...(updates.images !== undefined ? { images: sanitizeMartImages(updates.images) } : {}),
    };

    let savedOk = true;
    setMartItems((prev) => {
      const updated = prev.map((m) =>
        m.id === itemId ? { ...m, ...sanitizedUpdates } : m
      );
      savedOk = safeStorage.setItem('artistocean_mart_items', JSON.stringify(updated));
      return updated;
    });

    if (!savedOk) {
      showToast('Updated in view — browser storage is nearly full, try removing older unused photos.');
    } else if (!options?.silent) {
      showToast('AO Mart listing updated');
    }
  };

  const deleteMartItem = (itemId: string) => {
    setMartItems((prev) => {
      const updated = prev.filter((m) => m.id !== itemId);
      safeStorage.setItem('artistocean_mart_items', JSON.stringify(updated));
      return updated;
    });
    setMartCart((prev) => prev.filter((c) => c.itemId !== itemId));
    showToast('Listing removed from AO Mart');
  };

  const addToMartCart = (itemId: string, quantity = 1) => {
    const item = martItems.find((m) => m.id === itemId);
    const seller = item ? creators.find((c) => c.id === item.sellerProfileId) : undefined;
    if (!item || !item.isActive || item.stock <= 0 || seller?.isSuspended) {
      showToast('This artwork is currently unavailable.');
      return;
    }

    setMartCart((prev) => {
      const existing = prev.find((c) => c.itemId === itemId);
      if (existing) {
        const nextQty = Math.min(item.stock, existing.quantity + quantity);
        return prev.map((c) => (c.itemId === itemId ? { ...c, quantity: nextQty } : c));
      }
      return [
        ...prev,
        {
          itemId,
          quantity: Math.min(item.stock, Math.max(1, quantity)),
          addedAt: new Date().toISOString(),
        },
      ];
    });
    trackAoEvent('mart_cart_added', { module: 'mart', entityId: itemId });
    showToast(`Added "${item.title}" to your AO Mart bag`);
  };

  const updateMartCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setMartCart((prev) => prev.filter((c) => c.itemId !== itemId));
      return;
    }
    const item = martItems.find((m) => m.id === itemId);
    const maxStock = item ? Math.max(1, item.stock) : quantity;
    setMartCart((prev) =>
      prev.map((c) =>
        c.itemId === itemId ? { ...c, quantity: Math.min(maxStock, quantity) } : c
      )
    );
  };

  const removeFromMartCart = (itemId: string) => {
    setMartCart((prev) => prev.filter((c) => c.itemId !== itemId));
    showToast('Item removed from bag');
  };

  const clearMartCart = () => {
    setMartCart([]);
  };

  const submitMartEnquiry = (data: {
    itemId: string;
    sellerProfileId: string;
    buyerName: string;
    buyerContact: string;
    message: string;
  }): UserAlert | null => {
    const cleanName = data.buyerName.trim().slice(0, 80);
    const cleanContact = data.buyerContact.trim().slice(0, 120);
    const cleanMessage = data.message.trim().slice(0, 600);
    if (!cleanName || !cleanContact || !cleanMessage) return null;

    const item = martItems.find((m) => m.id === data.itemId);
    const recipient = creators.find((c) => c.id === data.sellerProfileId);
    const newAlert: UserAlert = {
      id: `alert-mart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      recipientProfileId: recipient?.id || data.sellerProfileId,
      recipientUserId: recipient?.userId || item?.sellerUserId,
      recipientName: recipient?.artistName || recipient?.name || item?.sellerName || 'Artist Studio',
      title: `AO Mart Artwork Enquiry: ${item?.title || 'Collector Artwork'}`,
      message: `Enquiry from ${cleanName} (${cleanContact}) regarding "${item?.title || data.itemId}": ${cleanMessage}`,
      category: 'announcement',
      priority: 'high',
      publishedBy: cleanName,
      createdAt: new Date().toISOString(),
      isRead: false,
      isDeleted: false,
    };

    setUserAlerts((prev) => {
      const updated = [newAlert, ...prev];
      safeStorage.setItem('artistocean_user_alerts', JSON.stringify(updated));
      return updated;
    });

    trackAoEvent('mart_item_enquired', {
      module: 'mart',
      entityId: data.itemId,
      metadata: {
        sellerProfileId: data.sellerProfileId,
        itemTitle: item?.title || '',
      },
    });
    showToast(`Enquiry delivered to ${recipient?.artistName || recipient?.name || 'the artist studio'}`);
    return newAlert;
  };

  const placeMartOrder = (checkoutData: {
    buyerName: string;
    buyerPhone: string;
    buyerEmail: string;
    shippingAddress: string;
    city: string;
    state: string;
    postalCode: string;
    paymentMethod: 'upi' | 'card' | 'cod';
  }): MartOrder | null => {
    const validEntries = martCart
      .map((entry) => {
        const item = martItems.find((m) => {
          if (m.id !== entry.itemId || !m.isActive || m.stock <= 0) return false;
          const seller = creators.find((c) => c.id === m.sellerProfileId);
          return !seller?.isSuspended;
        });
        if (!item) return null;
        return {
          item,
          quantity: Math.min(item.stock, entry.quantity),
        };
      })
      .filter((x): x is { item: MartItem; quantity: number } => Boolean(x));

    if (validEntries.length === 0) {
      showToast('Your shopping bag has no available items.');
      return null;
    }

    const orderItems = validEntries.map(({ item, quantity }) => ({
      itemId: item.id,
      title: item.title,
      image: item.images[0] || '',
      price: item.price,
      shippingFee: item.shippingFee,
      quantity,
      sellerProfileId: item.sellerProfileId,
      sellerName: item.sellerName,
      sellerLocation: item.sellerLocation,
      packagingType: item.packagingType,
      dispatchTime: item.dispatchTime,
      status: 'received' as MartOrderStatus,
    }));

    const subtotal = orderItems.reduce((sum, oi) => sum + oi.price * oi.quantity, 0);
    const shippingTotal = orderItems.reduce((sum, oi) => sum + oi.shippingFee, 0);
    const grandTotal = subtotal + shippingTotal;

    const orderNumber = `AOM-${new Date().getFullYear()}-${String(1000 + martOrders.length + 1)}`;
    const newOrder: MartOrder = {
      id: `order-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      orderNumber,
      buyerUserId: currentUser?.id,
      buyerName: checkoutData.buyerName.trim(),
      buyerPhone: checkoutData.buyerPhone.trim(),
      buyerEmail: checkoutData.buyerEmail.trim(),
      shippingAddress: checkoutData.shippingAddress.trim(),
      city: checkoutData.city.trim(),
      state: checkoutData.state.trim(),
      postalCode: checkoutData.postalCode.trim(),
      paymentMethod: checkoutData.paymentMethod,
      subtotal,
      shippingTotal,
      grandTotal,
      items: orderItems,
      createdAt: new Date().toISOString(),
    };

    // Decrement available stock
    const qtyById = new Map(orderItems.map((oi) => [oi.itemId, oi.quantity]));
    setMartItems((prev) =>
      prev.map((m) => {
        const bought = qtyById.get(m.id);
        if (!bought) return m;
        return { ...m, stock: Math.max(0, m.stock - bought) };
      })
    );

    setMartOrders((prev) => [newOrder, ...prev]);
    setMartCart([]);
    trackAoEvent('mart_order_placed', {
      module: 'mart',
      entityId: newOrder.id,
      metadata: { paymentMethod: newOrder.paymentMethod, itemsCount: newOrder.items.length },
    });
    void recordAoTransaction({
      id: `mart_order_${newOrder.id}`,
      transactionType: 'mart_order',
      status: 'completed',
      grossAmountINR: newOrder.grandTotal,
      discountAmountINR: 0,
      // AO Mart currently runs at 0% marketplace commission (100% pass-through to selling artists)
      netPlatformRevenueINR: 0,
      sellerEarningsINR: newOrder.grandTotal,
      commissionRatePct: 0,
      currency: 'INR',
      userId: currentUser?.id,
      profileId: activeProfile?.id,
      userType: activeProfile?.userType,
      country: activeProfile?.country || 'India',
      region: newOrder.state,
      city: newOrder.city,
      paymentMethod: newOrder.paymentMethod,
      module: 'mart',
      referenceId: newOrder.orderNumber,
      createdAt: newOrder.createdAt,
    });
    showToast(`Order ${orderNumber} confirmed! Artist will pack & ship directly.`);
    return newOrder;
  };

  const updateMartOrderItemStatus = (
    orderId: string,
    itemId: string,
    status: MartOrderStatus,
    trackingNote?: string
  ) => {
    setMartOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          items: order.items.map((oi) =>
            oi.itemId === itemId
              ? {
                  ...oi,
                  status,
                  trackingNote: trackingNote !== undefined ? trackingNote : oi.trackingNote,
                }
              : oi
          ),
        };
      })
    );
    showToast(`Order status updated to "${status}"`);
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

  // Defer heavy localStorage serialization off the critical paint path (skips initial mount no-op writes)
  const storageWriteTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const storageWriteMountedRef = useRef<Record<string, boolean>>({});

  const scheduleDeferredStorageWrite = (key: string, value: unknown) => {
    if (!storageWriteMountedRef.current[key]) {
      storageWriteMountedRef.current[key] = true;
      return;
    }
    const existingTimer = storageWriteTimersRef.current[key];
    if (existingTimer) clearTimeout(existingTimer);
    storageWriteTimersRef.current[key] = setTimeout(() => {
      delete storageWriteTimersRef.current[key];
      const runWrite = () => {
        try {
          safeStorage.setItem(key, JSON.stringify(value));
        } catch {
          // ignore storage quota errors
        }
      };
      if (typeof window !== 'undefined' && typeof (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback === 'function') {
        (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(runWrite, { timeout: 1500 });
      } else {
        runWrite();
      }
    }, 450);
  };

  useEffect(() => {
    return () => {
      Object.values(storageWriteTimersRef.current).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  // Sync to localStorage safely without blocking initial render or Firestore snapshot handling
  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_chat_messages', chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_creators', creators);
  }, [creators]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_deleted_profiles', deletedProfiles);
  }, [deletedProfiles]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_creations', creations);
  }, [creations]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_posts', posts);
  }, [posts]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_social_links', socialLinks);
  }, [socialLinks]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_networks', networks);
  }, [networks]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_circles', circles);
  }, [circles]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_verifications', verifications);
  }, [verifications]);

  useEffect(() => {
    if (currentUser && !currentUser.isAdmin) {
      safeStorage.setItem('artistocean_current_user', JSON.stringify({ ...currentUser, isAdmin: false }));
    } else {
      safeStorage.removeItem('artistocean_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_followed', followedCreatorIds);
  }, [followedCreatorIds]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_joined_circles', joinedCircleIds);
  }, [joinedCircleIds]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_bookmarked_posts', bookmarkedPostIds);
  }, [bookmarkedPostIds]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_events', events);
  }, [events]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_attending_events', attendingEventIds);
  }, [attendingEventIds]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_saved_creations', savedCreationIds);
  }, [savedCreationIds]);

  useEffect(() => {
    scheduleDeferredStorageWrite('artistocean_collections', userCollections);
  }, [userCollections]);

  // Firebase Cloud Auth state + real-time Firestore cross-device sync
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [firebaseAuthReady, setFirebaseAuthReady] = useState<boolean>(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState<boolean>(false);
  const [firebaseAdminUid, setFirebaseAdminUid] = useState<string | null>(null);
  const isFirebaseAdminRef = useRef<boolean>(false);
  isFirebaseAdminRef.current = isFirebaseAdmin;
  const firebaseAdminUidRef = useRef<string | null>(null);
  firebaseAdminUidRef.current = firebaseAdminUid;
  const ownerPrivateDataRef = useRef<{ profileId?: string; email?: string; mobileNumber?: string; gender?: string } | null>(null);
  const latestPublicProfilesRef = useRef<CreatorProfile[] | null>(null);

  const clearFirebaseAdminState = () => {
    const wasAdmin = isFirebaseAdminRef.current;
    setIsFirebaseAdmin(false);
    isFirebaseAdminRef.current = false;
    setFirebaseAdminUid(null);
    firebaseAdminUidRef.current = null;
    if (wasAdmin && latestPublicProfilesRef.current) {
      mergeCloudProfilesIntoState(latestPublicProfilesRef.current);
    }
  };

  const setVerifiedFirebaseAdminForUid = (uid: string) => {
    setIsFirebaseAdmin(true);
    isFirebaseAdminRef.current = true;
    setFirebaseAdminUid(uid);
    firebaseAdminUidRef.current = uid;
  };

  // Centralized cross-browser / cross-device sync from authoritative server social store
  const lastSocialVersionRef = useRef<number>(0);
  const currentUserRef = useRef<UserAccount | null>(currentUser);
  currentUserRef.current = currentUser;
  const socialCreatorsRef = useRef<CreatorProfile[]>(creators);
  socialCreatorsRef.current = creators;

  // Profile saves that need the user's attention (shown by UnsavedProfileBanner)
  const [unsavedProfiles, setUnsavedProfiles] = useState<UnsavedProfile[]>([]);
  // Last requested save of each profile, so that saves of the same profile run one after another
  const profileSaveQueueRef = useRef<Map<string, Promise<void>>>(new Map());
  const ownedProfileLoadsRef = useRef<Map<string, ReturnType<typeof fetchOwnedCloudProfile>>>(new Map());

  const reportUnsavedProfile = (item: UnsavedProfile) => {
    setUnsavedProfiles((prev) => [...prev.filter((u) => u.profile.id !== item.profile.id), item]);
  };

  /**
   * Saves a profile to Firestore, retrying temporary network failures. Resolves to false, with the
   * save kept for later and shown to the user, if it did not go through. Saves of the same profile
   * are queued: two first saves at once would both try to create it, and the rules refuse the second.
   */
  const persistProfile = async (profile: CreatorProfile, uid: string): Promise<boolean> => {
    const requestedAt = recordPendingSave(uid, profile);
    const keepPrivateProfile =
      isMusicBandProfile(profile) && currentUserRef.current?.profileId !== profile.id;

    const attemptSave = async () => {
      for (let attempt = 0; ; attempt += 1) {
        try {
          await saveProfileToCloud({ ...profile, userId: uid }, uid, { keepPrivateProfile });
          break;
        } catch (err) {
          const isTemporary = /offline|unreachable|unavailable|deadline|network/i.test(String(err));
          if (!isTemporary || attempt >= PROFILE_SAVE_RETRY_DELAYS_MS.length) throw err;
          await new Promise((resolve) => setTimeout(resolve, PROFILE_SAVE_RETRY_DELAYS_MS[attempt]));
        }
      }
      clearPendingSave(profile.id, requestedAt);
      rememberSavedProfiles([profile.id]);
      removeSetAsideProfiles([profile.id]);
      if (!readPendingSaves()[profile.id]) {
        setUnsavedProfiles((prev) => prev.filter((u) => u.profile.id !== profile.id));
      }
    };

    const queue = profileSaveQueueRef.current;
    const save = (queue.get(profile.id) ?? Promise.resolve()).catch(() => {}).then(attemptSave);
    queue.set(profile.id, save);
    const leaveQueue = () => {
      if (queue.get(profile.id) === save) queue.delete(profile.id);
    };
    save.then(leaveQueue, leaveQueue);

    // Firestore holds writes without an error while offline, so a time limit is needed to report it.
    // A save that finishes after the limit still clears the warning.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('Profile save timed out')), PROFILE_SAVE_TIMEOUT_MS);
    });
    try {
      await Promise.race([save, timeout]);
      return true;
    } catch (err) {
      console.error('Cloud profile save failed:', err);
      // A newer edit may have been requested meanwhile: "Try again" must not put the older one back
      const latest = readPendingSaves()[profile.id]?.profile ?? profile;
      reportUnsavedProfile({ profile: latest, uid, reason: 'failed' });
      showToast('Your profile could not be saved online. It is kept on this device so you can try again.');
      return false;
    } finally {
      clearTimeout(timer);
    }
  };

  const retryUnsavedProfile = async (profileId: string): Promise<boolean> => {
    const item = unsavedProfiles.find((u) => u.profile.id === profileId);
    if (!item) return false;
    if (auth.currentUser?.uid !== item.uid || !isVerifiedFirebaseUser(auth.currentUser)) {
      showToast('Please sign in again with your mobile number or Google to save this profile.');
      return false;
    }
    const saved = await persistProfile(item.profile, item.uid);
    if (saved) {
      // The live Firestore copy has no browser-only details, so fill them back in
      setCreators((prev) =>
        prev.some((c) => c.id === profileId)
          ? prev.map((c) => (c.id === profileId ? keepLocalDetails(c, item.profile) : c))
          : [{ ...item.profile, userId: item.uid }, ...prev]
      );
      showToast('Your profile is saved online.');
    }
    return saved;
  };

  const dismissUnsavedProfile = (profileId: string) => {
    if (unsavedProfiles.some((u) => u.profile.id === profileId && u.reason === 'unconfirmed')) {
      dismissProfileUpload(profileId);
    }
    setUnsavedProfiles((prev) => prev.filter((u) => u.profile.id !== profileId));
  };

  const loadOwnedProfilesOnce = async (fbUser: FirebaseUser) => {
    const owned = await fetchOwnedCloudProfile(fbUser.uid);
    rememberSavedProfiles(owned.profiles.map((p) => p.id));
    if (!isVerifiedFirebaseUser(fbUser)) return owned;

    removeSetAsideProfiles(owned.profiles.map((p) => p.id));
    // Prefer the copy on screen, unless it is the public one without contact details
    const localById = new Map(creatorsRef.current.map((c) => [c.id, c]));
    for (const p of readSetAsideProfiles()) {
      const onScreen = localById.get(p.id);
      if (!onScreen || !hasContactDetails(onScreen)) localById.set(p.id, p);
    }
    const localProfiles = Array.from(localById.values());

    const { upload, confirm } = findUnsavedProfiles({
      uid: fbUser.uid,
      verifiedEmail: fbUser.emailVerified ? fbUser.email || undefined : undefined,
      verifiedPhone: fbUser.phoneNumber || undefined,
      localProfiles,
      cloudProfiles: owned.profiles,
      privateProfileId: owned.privateData?.profileId,
      pending: readPendingSaves(),
      savedIds: readSavedProfileIds(),
      excludedIds: new Set([
        ...getDeletedProfileIdSet(),
        ...readDismissedProfileIds(),
        ...localProfiles
          .filter((c) => isDemoProfileId(c.id) || isDemoEmail(c.email))
          .map((c) => c.id),
      ]),
      toE164: (raw) => normalizePhoneToE164(raw),
      now: Date.now(),
    });

    setUnsavedProfiles(
      confirm.map((profile) => ({ profile, uid: fbUser.uid, reason: 'unconfirmed' as const }))
    );
    // Drop kept saves that no longer apply (too old, or the profile was deleted elsewhere)
    const uploadIds = new Set(upload.map((p) => p.id));
    for (const [profileId, entry] of Object.entries(readPendingSaves())) {
      if (entry.uid === fbUser.uid && !uploadIds.has(profileId)) clearPendingSave(profileId);
    }
    let uploadedAny = false;
    for (const profile of upload) {
      if (await persistProfile(profile, fbUser.uid)) uploadedAny = true;
    }
    if (!uploadedAny) return owned;
    const refreshed = await fetchOwnedCloudProfile(fbUser.uid);
    const uploadedById = new Map(upload.map((p) => [p.id, p]));
    return {
      ...refreshed,
      profiles: refreshed.profiles.map((p) => keepLocalDetails(p, uploadedById.get(p.id))),
    };
  };

  /**
   * Loads the signed-in user's profiles, first uploading any of theirs that only exist in this
   * browser. Sign-in triggers this from several places at once, so concurrent calls share one run.
   */
  const loadOwnedProfiles = (fbUser: FirebaseUser): ReturnType<typeof fetchOwnedCloudProfile> => {
    const running = ownedProfileLoadsRef.current.get(fbUser.uid);
    if (running) return running;
    const load = loadOwnedProfilesOnce(fbUser).finally(() => {
      ownedProfileLoadsRef.current.delete(fbUser.uid);
    });
    ownedProfileLoadsRef.current.set(fbUser.uid, load);
    return load;
  };

  // Resume saves that failed for lack of a connection as soon as it is back
  const resumeFailedSavesRef = useRef<() => void>(() => {});
  resumeFailedSavesRef.current = () => {
    const fbUser = auth.currentUser;
    if (!isVerifiedFirebaseUser(fbUser)) return;
    unsavedProfiles
      .filter((u) => u.reason === 'failed' && u.uid === fbUser.uid)
      .forEach((u) => {
        void persistProfile(u.profile, u.uid);
      });
  };
  useEffect(() => {
    const handleOnline = () => resumeFailedSavesRef.current();
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const mergeCloudProfilesIntoState = (cloudProfiles: CreatorProfile[]) => {
    const priv = ownerPrivateDataRef.current;
    const activeFbUid = auth.currentUser?.uid;
    const enrichedCloud = cloudProfiles.map((prof) => {
      const base = normalizeCreatorPrimeExpiry(prof).creator;
      if (activeFbUid && base.userId === activeFbUid && priv) {
        return {
          ...base,
          email: priv.email || base.email,
          mobileNumber: priv.mobileNumber || base.mobileNumber,
          gender: (priv.gender as CreatorProfile['gender']) || base.gender,
        };
      }
      return base;
    });

    setCreators((prev) => {
      const cloudMap = new Map(enrichedCloud.map((c) => [c.id, c]));
      const activeUser = currentUserRef.current;
      const deletedSet = getDeletedProfileIdSet();
      const prevById = new Map(prev.map((c) => [c.id, c]));
      // Preserve any non-deleted, non-demo local/owned profile belonging to the current logged-in user
      // if it is temporarily absent from the publicProfiles snapshot (e.g., pending write or pagination cap).
      const missingFromCloud = prev.filter(
        (c) =>
          c && !cloudMap.has(c.id) && !deletedSet.has(c.id) && !isDemoProfileId(c.id) && !isDemoEmail(c.email)
      );
      const belongsToActiveUser = (c: CreatorProfile): boolean =>
        (Boolean(activeUser?.profileId) && c.id === activeUser?.profileId) ||
        (Boolean(activeUser?.id) && c.userId === activeUser?.id) ||
        (Boolean(activeFbUid) && c.userId === activeFbUid);
      const localOnly = missingFromCloud.filter(belongsToActiveUser);

      // Someone else's (or a signed-out visitor's) unsaved profile leaves the screen, but is kept so it
      // can be uploaded when its owner signs in. Admins are skipped: they also see other users' contact details.
      const savedIds = readSavedProfileIds();
      const unsavedByOthers = activeUser?.isAdmin
        ? []
        : missingFromCloud.filter(
            (c) => !belongsToActiveUser(c) && hasContactDetails(c) && !savedIds.has(c.id)
          );
      if (!setAsideProfiles(unsavedByOthers)) localOnly.push(...unsavedByOthers);

      return [
        ...enrichedCloud.map((c) =>
          activeFbUid && c.userId === activeFbUid ? keepLocalDetails(c, prevById.get(c.id)) : c
        ),
        ...localOnly,
      ];
    });
  };

  // Real-time Cloud Firestore subscriptions (work across ALL browsers, phones, dev & live published URLs)
  useEffect(() => {
    const unsubs: Array<() => void> = [];

    unsubs.push(
      subscribePublicProfiles((cloudProfiles) => {
        latestPublicProfilesRef.current = cloudProfiles;
        // When Firebase Admin listener is active for the current user, let subscribeAllProfilesForAdmin manage full list (including suspended)
        if (isFirebaseAdminRef.current && firebaseAdminUidRef.current === auth.currentUser?.uid) return;
        mergeCloudProfilesIntoState(cloudProfiles);
      })
    );

    unsubs.push(
      subscribePublishedCreations((cloudCreations) => {
        setCreations((prev) => {
          const cloudIds = new Set(cloudCreations.map((c) => c.id));
          const localDrafts = prev.filter(
            (c) => c && !cloudIds.has(c.id) && !c.id.startsWith('demo-') && c.publishStatus === 'draft'
          );
          return [...cloudCreations, ...localDrafts];
        });
      })
    );

    unsubs.push(
      subscribePublicPosts((cloudPosts) => {
        setPosts((prev) => {
          const prevById = new Map(prev.map((p) => [p.id, p]));
          return cloudPosts.map((cp) => {
            const existing = prevById.get(cp.id);
            return existing && existing.comments?.length
              ? { ...cp, comments: existing.comments }
              : cp;
          });
        });
      })
    );

    unsubs.push(
      subscribePublicCircles((cloudCircles) => {
        setCircles((prev) => {
          const cloudIds = new Set(cloudCircles.map((c) => c.id));
          // Keep pre-seeded regional/category circles that haven't been saved to cloud yet, while cloud circles always win
          const remainingPreSeeded = prev.filter(
            (c) =>
              !cloudIds.has(c.id) &&
              (c.id.startsWith('circle-') || c.id.startsWith('regional-') || c.id.startsWith('school-circle-'))
          );
          return [...cloudCircles, ...remainingPreSeeded];
        });
      })
    );

    unsubs.push(
      subscribePublicEvents((cloudEvents) => {
        setEvents((prev) => {
          const cloudIds = new Set(cloudEvents.map((e) => e.id));
          const localOnly = prev.filter((e) => !cloudIds.has(e.id) && e.status === 'Draft');
          return [...cloudEvents, ...localOnly];
        });
      })
    );

    unsubs.push(
      subscribePublicSocialLinks((cloudLinks) => {
        setSocialLinks((prev) => {
          const cloudIds = new Set(cloudLinks.map((l) => l.id));
          return [...cloudLinks, ...prev.filter((l) => !cloudIds.has(l.id) && !auth.currentUser)];
        });
      })
    );

    return () => {
      unsubs.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore unsubscribe errors
        }
      });
    };
  }, []);

  // Admin & Owner Real-Time Subscriptions (Verifications + Full Profile Directory including Suspended)
  useEffect(() => {
    if (!isVerifiedFirebaseUser(firebaseUser)) return;
    if (!auth.currentUser || auth.currentUser.uid !== firebaseUser.uid) return;

    const unsubs: Array<() => void> = [];
    const isVerifiedAdminForCurrentUid =
      isFirebaseAdmin && firebaseAdminUid === firebaseUser.uid;

    if (isVerifiedAdminForCurrentUid) {
      unsubs.push(
        subscribeAllProfilesForAdmin(firebaseUser.uid, (allProfiles) => {
          mergeCloudProfilesIntoState(allProfiles);
        })
      );
      unsubs.push(
        subscribeVerificationsForAdmin(firebaseUser.uid, (cloudVerifs) => {
          setVerifications(cloudVerifs);
        })
      );
    } else {
      unsubs.push(
        subscribeOwnedVerifications(firebaseUser.uid, (ownedVerifs) => {
          setVerifications((prev) => {
            const cloudIds = new Set(ownedVerifs.map((v) => v.id));
            return [...ownedVerifs, ...prev.filter((v) => !cloudIds.has(v.id) && v.userId !== firebaseUser.uid)];
          });
        })
      );
    }

    return () => {
      unsubs.forEach((fn) => {
        try {
          fn();
        } catch {
          // ignore unsubscribe errors
        }
      });
    };
  }, [firebaseUser, isFirebaseAdmin, firebaseAdminUid]);

  // Auth Readiness Gate: restore user session, admin role, & private PII when signed into Google Cloud Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        ownerPrivateDataRef.current = null;
        clearFirebaseAdminState();
        setUnsavedProfiles([]);
        setFirebaseUser(null);
        setFirebaseAuthReady(true);
        return;
      }

      // Immediately clear stale admin privileges from any previous account before updating firebaseUser
      if (fbUser.uid !== firebaseAdminUidRef.current) {
        clearFirebaseAdminState();
      }

      setFirebaseUser(fbUser);
      setFirebaseAuthReady(true);

      try {
        const fbAdmin = await checkIsFirebaseAdmin(fbUser);
        if (auth.currentUser?.uid !== fbUser.uid) return;

        if (fbAdmin) {
          setVerifiedFirebaseAdminForUid(fbUser.uid);
          const adminIdentity: PlatformAdminUser = {
            id: fbUser.uid,
            name: fbUser.displayName || 'ArtistOcean Super Admin',
            email: fbUser.email || BOOTSTRAP_ADMIN_EMAIL,
            role: 'admin',
            isAdmin: true,
          };
          setAdminSessionUser((prev) => prev || adminIdentity);
        } else {
          clearFirebaseAdminState();
        }

        const { profiles, privateData } = await loadOwnedProfiles(fbUser);
        if (auth.currentUser?.uid !== fbUser.uid) return;
        ownerPrivateDataRef.current = privateData;

        if (profiles.length > 0) {
          const primary =
            profiles.find((p) => p.id === privateData?.profileId) ||
            profiles.find((p) => p.profileType !== 'Music Band / Ensemble' && !p.bandDetails) ||
            profiles[0];

          setCreators((prev) => {
            const byId = new Map(prev.map((c) => [c.id, c]));
            for (const p of profiles) {
              byId.set(p.id, keepLocalDetails(p, byId.get(p.id)));
            }
            return Array.from(byId.values());
          });

          if (currentUserRef.current?.isAdmin) {
            if (!currentUserRef.current.profileId) {
              setCurrentUser((prev) =>
                prev
                  ? {
                      ...prev,
                      profileId: primary.id,
                      profileType: primary.profileType,
                      avatar: prev.avatar || primary.avatar || fbUser.photoURL || undefined,
                    }
                  : prev
              );
              setSelectedCreatorId((prevId) => prevId || primary.id);
            }
          } else if (
            !currentUserRef.current ||
            currentUserRef.current.id !== fbUser.uid ||
            !currentUserRef.current.profileId ||
            !profiles.some((p) => p.id === currentUserRef.current?.profileId)
          ) {
            setCurrentUser({
              id: fbUser.uid,
              name: primary.name,
              email: privateData?.email || fbUser.email || '',
              isAdmin: fbAdmin,
              profileId: primary.id,
              profileType: primary.profileType,
              avatar: primary.avatar || fbUser.photoURL || undefined,
            });
            setSelectedCreatorId((prevId) =>
              !prevId || prevId === currentUserRef.current?.profileId ? primary.id : prevId
            );
          }
        } else if (fbAdmin && !currentUserRef.current) {
          setCurrentUser({
            id: fbUser.uid,
            name: fbUser.displayName || 'ArtistOcean Super Admin',
            email: fbUser.email || BOOTSTRAP_ADMIN_EMAIL,
            isAdmin: true,
            profileId: '',
            avatar: fbUser.photoURL || undefined,
          });
        }
      } catch {
        // Ignore transient offline errors; user remains usable
      }
    });
    return unsub;
  }, []);

  const syncFromCentralServer = async (): Promise<CreatorProfile[] | null> => {
    try {
      const payload = await aoSocialApi.fetchState();
      if (!payload || !Array.isArray(payload.creators)) return null;
      lastSocialVersionRef.current = payload.version;

      const serverDeletedSet = new Set(
        Array.isArray(payload.deletedProfileIds) ? payload.deletedProfileIds : []
      );
      const localDeletedSet = getDeletedProfileIdSet();
      const allDeletedIds = new Set([...localDeletedSet, ...serverDeletedSet]);

      const activeUser = currentUserRef.current;
      const serverCreatorIds = new Set(payload.creators.map((c) => c.id));
      const cleanServerCreators = payload.creators
        .filter((c) => c && c.id && !allDeletedIds.has(c.id) && !isDemoProfileId(c.id) && !isDemoEmail(c.email))
        .map((item) => normalizeCreatorPrimeExpiry(item).creator);

      // Preserve any legacy owned profile created locally before central sync until it uploads
      const ownedLocalOnly = socialCreatorsRef.current.filter(
        (c) =>
          c &&
          !serverCreatorIds.has(c.id) &&
          !allDeletedIds.has(c.id) &&
          !isDemoProfileId(c.id) &&
          !isDemoEmail(c.email) &&
          activeUser &&
          !activeUser.isAdmin &&
          (c.userId === activeUser.id || c.id === activeUser.profileId)
      );

      // Auto-migrate owned local-only profile(s) to the central server when signed in with a valid token
      if (ownedLocalOnly.length > 0 && getActivePlatformBearerToken()) {
        void aoSocialApi.upsertProfiles({ profiles: ownedLocalOnly }).catch(() => {});
      }

      const mergedCreators = [...ownedLocalOnly, ...cleanServerCreators];
      if (mergedCreators.length > 0) {
        setCreators((prev) => {
          const byId = new Map(prev.map((c) => [c.id, c]));
          for (const item of mergedCreators) {
            if (!byId.has(item.id)) byId.set(item.id, item);
          }
          return Array.from(byId.values());
        });
      }

      // Keep local deleted records aligned with server tombstones
      if (serverDeletedSet.size > 0) {
        setDeletedProfiles((prev) => prev.filter((d) => !serverDeletedSet.has(d.profileId)));
      }

      // Merge creations (server authoritative, keep non-deleted)
      if (Array.isArray(payload.creations)) {
        const cleanServerCreations = payload.creations.filter(
          (cr) => cr && cr.id && !allDeletedIds.has(cr.creatorId) && !cr.id.startsWith('demo-')
        );
        const serverCreationIds = new Set(cleanServerCreations.map((c) => c.id));
        setCreations((prev) => {
          const localExtra = prev.filter(
            (cr) =>
              cr &&
              !serverCreationIds.has(cr.id) &&
              !allDeletedIds.has(cr.creatorId) &&
              !cr.id.startsWith('demo-')
          );
          return [...localExtra, ...cleanServerCreations];
        });
      }

      // Merge posts
      if (Array.isArray(payload.posts)) {
        const cleanServerPosts = payload.posts.filter(
          (p) => p && p.id && !allDeletedIds.has(p.creatorId) && !p.id.startsWith('demo-')
        );
        const serverPostIds = new Set(cleanServerPosts.map((p) => p.id));
        setPosts((prev) => {
          const localExtra = prev.filter(
            (p) =>
              p &&
              !serverPostIds.has(p.id) &&
              !allDeletedIds.has(p.creatorId) &&
              !p.id.startsWith('demo-')
          );
          return [...localExtra, ...cleanServerPosts];
        });
      }

      // Merge social links
      if (Array.isArray(payload.socialLinks)) {
        const serverLinkIds = new Set(payload.socialLinks.map((s) => s.id));
        setSocialLinks((prev) => {
          const localExtra = prev.filter(
            (s) => s && !serverLinkIds.has(s.id) && !allDeletedIds.has(s.creatorId)
          );
          return [...localExtra, ...payload.socialLinks.filter((s) => !allDeletedIds.has(s.creatorId))];
        });
      }

      // Merge networks
      if (Array.isArray(payload.networks) && payload.networks.length > 0) {
        const serverNetIds = new Set(payload.networks.map((n) => n.id));
        setNetworks((prev) => [...prev.filter((n) => !serverNetIds.has(n.id)), ...payload.networks]);
      }

      // Merge circles (never drop built-in pre-seeded circles)
      if (Array.isArray(payload.circles) && payload.circles.length > 0) {
        const serverCircleIds = new Set(payload.circles.map((c) => c.id));
        setCircles((prev) => {
          const remaining = prev.filter((c) => !serverCircleIds.has(c.id));
          return [...payload.circles, ...remaining];
        });
      }

      // Merge server verification applications when authenticated (owner or admin)
      if (Array.isArray(payload.verifications) && getActivePlatformBearerToken()) {
        const serverVerifIds = new Set(payload.verifications.map((v) => v.id));
        setVerifications((prev) => [
          ...payload.verifications,
          ...prev.filter((v) => !serverVerifIds.has(v.id)),
        ]);
      }
      return mergedCreators;
    } catch {
      // Keep cached local state if offline / server temporarily unreachable
      return null;
    }
  };

  // Cloud Firestore onSnapshot listeners above handle live cross-device sync without polling.

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const activeProfile = (() => {
    if (!currentUser) return null;
    if (currentUser.profileId) {
      const byProfileId = creators.find((c) => c.id === currentUser.profileId);
      if (byProfileId) return byProfileId;
    }
    const candidateUids = [currentUser.id, auth.currentUser?.uid]
      .map((v) => (v || '').trim())
      .filter(Boolean);
    for (const uid of candidateUids) {
      const nonBandByUid = creators.find(
        (c) =>
          Boolean(c.userId) &&
          c.userId === uid &&
          c.profileType !== 'Music Band / Ensemble' &&
          !c.bandDetails
      );
      if (nonBandByUid) return nonBandByUid;
      const anyByUid = creators.find((c) => Boolean(c.userId) && c.userId === uid);
      if (anyByUid) return anyByUid;
    }
    const normalizedEmail = (currentUser.email || auth.currentUser?.email || '').trim().toLowerCase();
    if (normalizedEmail) {
      const nonBandByEmail = creators.find(
        (c) =>
          Boolean(c.email) &&
          c.email!.trim().toLowerCase() === normalizedEmail &&
          c.profileType !== 'Music Band / Ensemble' &&
          !c.bandDetails
      );
      if (nonBandByEmail) return nonBandByEmail;
      const anyByEmail = creators.find(
        (c) => Boolean(c.email) && c.email!.trim().toLowerCase() === normalizedEmail
      );
      if (anyByEmail) return anyByEmail;
    }
    return null;
  })();

  // Strictly scope alerts to the currently logged-in user's account/profile
  const activeUserAlerts = React.useMemo(() => {
    if (!currentUser) return [];
    const targetProfileIds = new Set<string>();
    if (activeProfile?.id) targetProfileIds.add(activeProfile.id);
    if (currentUser.profileId) targetProfileIds.add(currentUser.profileId);

    return userAlerts.filter(
      (a) =>
        targetProfileIds.has(a.recipientProfileId) ||
        (Boolean(a.recipientUserId) && a.recipientUserId === currentUser.id)
    );
  }, [userAlerts, currentUser, activeProfile?.id]);

  const unreadAlertsCount = React.useMemo(
    () => activeUserAlerts.filter((a) => !a.isRead && !a.isDeleted).length,
    [activeUserAlerts]
  );

  const markAllAlertsAsRead = () => {
    if (!currentUser) return;
    const activeIds = new Set(activeUserAlerts.filter((a) => !a.isDeleted && !a.isRead).map((a) => a.id));
    if (activeIds.size === 0) return;
    const now = new Date().toISOString();
    setUserAlerts((prev) =>
      prev.map((a) => (activeIds.has(a.id) ? { ...a, isRead: true, readAt: now } : a))
    );
    showToast('All unread alerts marked as read');
  };

  // Synchronize joined circles strictly to the active profile's 3 preseeded regional circles
  useEffect(() => {
    if (activeProfile) {
      const activeRegionalCircles = getCreatorRegionalCircles(activeProfile).map((c) => c.id);
      setJoinedCircleIds(activeRegionalCircles);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(activeRegionalCircles));
    }
  }, [activeProfile?.id]);

  const isProfileOwnedByCurrentUser = (targetId: string): boolean => {
    if (!currentUser || !targetId) return false;
    if (activeProfile?.id === targetId || currentUser.profileId === targetId) return true;
    const target = creators.find((c) => c.id === targetId);
    if (!target) return false;
    const currentUid = (currentUser.id || '').trim();
    const activeFbUid = (auth.currentUser?.uid || '').trim();
    const currentEmail = (currentUser.email || '').trim().toLowerCase();
    if (currentUid && target.userId && target.userId === currentUid) return true;
    if (activeFbUid && target.userId && target.userId === activeFbUid) return true;
    if (currentEmail && target.email && target.email.trim().toLowerCase() === currentEmail) {
      return true;
    }
    if (
      target.bandDetails?.registrantId &&
      (target.bandDetails.registrantId === activeProfile?.id ||
        target.bandDetails.registrantId === currentUser.profileId)
    ) {
      return true;
    }
    return false;
  };

  // Keep browser URL cleanly synced to /username (artistocean.art/username) whenever viewing a Public Profile
  useEffect(() => {
    if (typeof window === 'undefined' || currentView !== 'profile') return;

    const displayedCreator = selectedCreatorId
      ? creators.find((c) => c.id === selectedCreatorId) ||
        (activeProfile?.id === selectedCreatorId ? activeProfile : undefined)
      : activeProfile || (!currentUser ? creators[0] : undefined);
    if (!displayedCreator) return;

    const canAccessStudio =
      Boolean(currentUser) && (isProfileOwnedByCurrentUser(displayedCreator.id) || isAdmin);
    const isPublicProfileView = activeProfileTab === 'public-profile' || !canAccessStudio;
    const desiredPath = isPublicProfileView
      ? getPublicProfilePath(displayedCreator)
      : '/profile';

    if (window.location.pathname !== desiredPath || window.location.hash) {
      window.history.replaceState(
        {
          view: 'profile',
          tab: isPublicProfileView ? 'public-profile' : activeProfileTab,
          creatorId: displayedCreator.id,
        },
        '',
        desiredPath
      );
    }
  }, [currentView, activeProfileTab, selectedCreatorId, activeProfile, creators, currentUser, isAdmin]);

  const navigateToProfile = (creatorId: string) => {
    const requestedId = (creatorId || '').trim();
    const targetId =
      requestedId ||
      getProfessionalArtistId() ||
      activeProfile?.id ||
      currentUser?.profileId ||
      (isAdmin ? selectedCreatorId || creators[0]?.id || '' : '');
    if (!targetId) {
      if (!currentUser) {
        setActiveModal('login');
      } else {
        setActiveModal('onboarding');
      }
      return;
    }

    const targetCreator =
      creators.find((c) => c.id === targetId) ||
      (activeProfile?.id === targetId ? activeProfile : undefined);

    // Music Band profiles render their dedicated BandProfileLanding directly
    if (targetCreator && isMusicBandProfile(targetCreator)) {
      setSelectedCreatorId(targetId);
      setActiveProfileTab('details');
      setCurrentView('profile');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Viewing another user's profile (or while logged out) always opens their Public Profile, never Creator Studio
    if (!currentUser || (!isProfileOwnedByCurrentUser(targetId) && !isAdmin)) {
      navigateToPublicProfile(targetId);
      return;
    }

    setSelectedCreatorId(targetId);
    setActiveProfileTab('details');
    setCurrentView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToPublicProfile = (creatorId: string) => {
    const hasExplicitTarget = Boolean(creatorId && creatorId.trim());
    let targetId = hasExplicitTarget
      ? creatorId.trim()
      : activeProfile?.id ||
        getProfessionalArtistId() ||
        currentUser?.profileId ||
        selectedCreatorId ||
        (creators[0]?.id ?? '');
    let targetCreator = hasExplicitTarget
      ? creators.find((c) => c.id === targetId) ||
        (activeProfile?.id === targetId ? activeProfile : undefined)
      : creators.find((c) => c.id === targetId) || activeProfile || creators[0];

    // If an explicit targetId isn't in creators (e.g. stale profileId), fall back to activeProfile if owned
    if (!targetCreator && activeProfile && currentUser?.profileId === targetId) {
      targetCreator = activeProfile;
      targetId = activeProfile.id;
    }

    // Ensure Public Profile navigation resolves to the non-band Public Profile (never Music Band)
    if (targetCreator && isMusicBandProfile(targetCreator)) {
      const nonBandOwner =
        (targetCreator.bandDetails?.registrantId
          ? creators.find(
              (c) =>
                c.id === targetCreator!.bandDetails?.registrantId &&
                !isMusicBandProfile(c)
            )
          : undefined) ||
        creators.find(
          (c) => !isMusicBandProfile(c) && c.createdBandId === targetCreator!.id
        ) ||
        (targetCreator.userId
          ? creators.find(
              (c) => c.userId === targetCreator!.userId && !isMusicBandProfile(c)
            )
          : undefined);

      if (nonBandOwner) {
        targetCreator = nonBandOwner;
        targetId = nonBandOwner.id;
      }
    }

    if (targetId) setSelectedCreatorId(targetId);
    setActiveProfileTab('public-profile');

    const targetPath = targetCreator ? getPublicProfilePath(targetCreator) : '/profile';

    setCurrentViewState((prev) => {
      if (prev !== 'profile') {
        setViewHistory((hist) => [...hist.slice(-19), prev]);
      }
      return 'profile';
    });
    applyViewUrl('profile', targetPath);
    trackAoEvent(
      targetCreator?.profileType === 'Art School' ? 'school_viewed' : 'profile_viewed',
      {
        module: targetCreator?.profileType === 'Art School' ? 'academia' : 'profiles',
        entityId: targetId,
      }
    );

    window.dispatchEvent(new CustomEvent('artistocean:set-profile-tab', { detail: { tab: 'public-profile', creatorId: targetId } }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToProfileTab = (tab: ProfileSecondaryTab, creatorId?: string) => {
    const explicitId = (creatorId || '').trim();
    const ownProfileId =
      getProfessionalArtistId() || activeProfile?.id || currentUser?.profileId || '';
    const targetId =
      explicitId ||
      (tab === 'public-profile'
        ? ownProfileId || selectedCreatorId || (creators[0]?.id ?? '')
        : ownProfileId || (isAdmin ? selectedCreatorId || creators[0]?.id || '' : ''));

    if (!targetId) {
      if (!currentUser) {
        setActiveModal('login');
      } else {
        setActiveModal('onboarding');
      }
      return;
    }

    // Never open private Creator Studio tabs for another user unless admin
    if (tab !== 'public-profile' && (!currentUser || (!isProfileOwnedByCurrentUser(targetId) && !isAdmin))) {
      navigateToPublicProfile(targetId);
      return;
    }

    setSelectedCreatorId(targetId);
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

    if (currentUser?.profileId) {
      const currentCreator = creators.find((c) => c.id === currentUser.profileId && !isBand(c));
      if (currentCreator) return currentCreator.id;
    }

    if (activeProfile?.bandDetails?.registrantId) {
      const reg = creators.find((c) => c.id === activeProfile.bandDetails?.registrantId && !isBand(c));
      if (reg) return reg.id;
    }

    const ownBandIds = new Set<string>();
    if (activeProfile && isBand(activeProfile) && activeProfile.id) ownBandIds.add(activeProfile.id);
    if (currentUser?.profileId) {
      const bandByProfileId = creators.find((c) => c.id === currentUser.profileId && isBand(c));
      if (bandByProfileId) ownBandIds.add(bandByProfileId.id);
    }

    if (ownBandIds.size > 0) {
      const creatorByBand = creators.find(
        (c) => !isBand(c) && Boolean(c.createdBandId) && ownBandIds.has(c.createdBandId!)
      );
      if (creatorByBand) return creatorByBand.id;
    }

    const candidateUids = [currentUser?.id, auth.currentUser?.uid]
      .map((v) => (v || '').trim())
      .filter(Boolean);
    for (const uid of candidateUids) {
      const byUserId = creators.find((c) => Boolean(c.userId) && c.userId === uid && !isBand(c));
      if (byUserId) return byUserId.id;
    }

    const normalizedEmail = (currentUser?.email || auth.currentUser?.email || '').trim().toLowerCase();
    if (normalizedEmail) {
      const byEmail = creators.find(
        (c) => Boolean(c.email) && c.email!.trim().toLowerCase() === normalizedEmail && !isBand(c)
      );
      if (byEmail) return byEmail.id;
    }

    // Never fall back to another user's Professional Artist profile when a user is logged in
    if (currentUser) {
      return activeProfile?.id || currentUser.profileId || '';
    }

    const fallbackArtist =
      creators.find((c) => c.userType === 'Professional Artist' && !isBand(c)) ||
      creators.find((c) => !isBand(c));
    return fallbackArtist?.id || '';
  };

  const getMusicBandId = (): string | null => {
    const currCreator = creators.find((c) => c.id === currentUser?.profileId);
    const primaryProfile = activeProfile || currCreator;

    // Strictly enforce: ONLY Individual with Music discipline or Direct Music Band/Ensemble can have a Band Profile
    if (!canHaveBandProfile(primaryProfile)) {
      return null;
    }

    if (isMusicBandProfile(activeProfile)) return activeProfile!.id;
    if (isMusicBandProfile(currCreator)) return currCreator!.id;

    const linkedBandId = activeProfile?.createdBandId || currCreator?.createdBandId;
    if (linkedBandId) {
      const exists = creators.find((c) => c.id === linkedBandId && isMusicBandProfile(c));
      if (exists) return exists.id;
    }

    const bandCreator = creators.find(
      (c) =>
        isMusicBandProfile(c) &&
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

    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void updateCreatorFollowersCountInCloud(creatorId, isNowFollowing ? 1 : -1).catch(() => {});
    }

    trackAoEvent(isNowFollowing ? 'profile_follow' : 'profile_unfollow', {
      module: 'social',
      entityId: creatorId,
    });
    showToast(isNowFollowing ? '✨ Followed artist' : 'Unfollowed artist');
  };

  const toggleLikePost = (postId: string) => {
    const showcaseCreationId = extractCreationIdFromShowcasePostId(postId);
    if (showcaseCreationId) {
      toggleLikeCreation(showcaseCreationId);
      return;
    }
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
    if (!isLiked) {
      trackAoEvent('post_liked', { module: 'community', entityId: postId });
    }
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void updatePostLikeInCloud(postId, isLiked ? -1 : 1).catch(() => {});
    }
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
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void updateCreationLikeInCloud(creationId, isLiked ? -1 : 1).catch(() => {});
    }
    if (!isLiked) {
      trackAoEvent('creation_liked', { module: 'portfolios', entityId: creationId });
    }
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

    const resolvedCategory = (category || activeProfile.primaryCategory || 'Visual Art') as CreativeCategory;
    const defaultCircles = getPreSeededCirclesForItem(activeProfile, resolvedCategory);
    const resolvedCircleId = circleId || defaultCircles[0]?.id;
    const resolvedCircleName = circleName || defaultCircles[0]?.name;

    const newPost: Post = {
      id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      creatorId: activeProfile.id,
      text,
      mediaUrl: mediaUrl || undefined,
      creationId: creationId || undefined,
      circleId: resolvedCircleId,
      circleName: resolvedCircleName,
      category: resolvedCategory,
      postType: postType || (creationId ? 'creation' : 'artist'),
      state: activeProfile.state || activeProfile.region,
      district: activeProfile.district || activeProfile.locality,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      commentsCount: 0,
      reachCount: 1,
      comments: [],
    };

    setPosts((prev) => [newPost, ...prev]);
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void savePostToCloud(newPost, auth.currentUser.uid, activeProfile).catch((err) => {
        console.error('Failed to sync post to cloud:', err);
        showToast('Could not sync post to live cloud. Please sign in with Google and retry.');
      });
    } else {
      if (getActivePlatformBearerToken()) {
        void aoSocialApi.upsertPost(newPost).catch(() => {});
      }
      showToast('Post saved locally. Sign in with Google to publish live to all users.');
      return;
    }
    const authorName = activeProfile?.artistName || activeProfile?.name || currentUser?.name || 'Artist';
    addPushNotification({
      title: resolvedCircleName ? `New Post in ${resolvedCircleName}` : 'New Community Post',
      message: `${authorName}: "${text.slice(0, 75)}${text.length > 75 ? '...' : ''}"`,
      type: 'post',
      isPriority: true,
      linkView: 'home',
      category: 'Feed',
    });
    trackAoEvent('post_created', {
      module: 'community',
      entityId: newPost.id,
      metadata: {
        category: newPost.category,
        postType: newPost.postType || 'artist',
        circleId: newPost.circleId || '',
      },
    });
    showToast(
      resolvedCircleName
        ? `Post published live to ${resolvedCircleName} & Global AO Wall`
        : 'Post published live to Global AO Wall and your profile'
    );
  };

  const addComment = (postId: string, text: string) => {
    if (!text.trim() || !currentUser) return;
    const authorName = activeProfile?.name || currentUser.name || 'Artistocean Member';
    const authorAvatar =
      activeProfile?.avatar ||
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';

    const newCommentObj = {
      id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: currentUser.id,
      userName: authorName,
      userAvatar: authorAvatar,
      text,
      createdAt: new Date().toISOString(),
    };

    const showcaseCreationId = extractCreationIdFromShowcasePostId(postId);
    if (showcaseCreationId) {
      const existingLinkedPost = posts.find((p) => p.creationId === showcaseCreationId);
      if (existingLinkedPost) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === existingLinkedPost.id
              ? {
                  ...p,
                  commentsCount: p.commentsCount + 1,
                  comments: [...(p.comments || []), newCommentObj],
                }
              : p
          )
        );
        if (isVerifiedFirebaseUser(auth.currentUser)) {
          void addPostCommentInCloud(existingLinkedPost.id, newCommentObj, auth.currentUser.uid).catch(
            (err) => console.error('Failed to sync comment to cloud:', err)
          );
        }
      } else {
        const targetCreation = creations.find((c) => c.id === showcaseCreationId);
        if (targetCreation) {
          const targetAuthor = creators.find((c) => c.id === targetCreation.creatorId);
          const basePost = creationToFeedPost(targetCreation, targetAuthor);
          const materializedPost: Post = {
            ...basePost,
            id: `post-showcase-${targetCreation.id}`,
            commentsCount: 1,
            comments: [newCommentObj],
          };
          setPosts((prev) => [materializedPost, ...prev]);
          if (isVerifiedFirebaseUser(auth.currentUser)) {
            const fbUid = auth.currentUser.uid;
            void savePostToCloud(materializedPost, fbUid, targetAuthor || activeProfile || undefined)
              .then(() => addPostCommentInCloud(materializedPost.id, newCommentObj, fbUid))
              .catch((err) => console.error('Failed to sync showcase comment to cloud:', err));
          }
        }
      }
      trackAoEvent('post_commented', { module: 'community', entityId: postId });
      showToast('Comment added');
      return;
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            commentsCount: p.commentsCount + 1,
            comments: [...(p.comments || []), newCommentObj],
          };
        }
        return p;
      })
    );
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void addPostCommentInCloud(postId, newCommentObj, auth.currentUser.uid).catch((err) => {
        console.error('Failed to sync comment to cloud:', err);
      });
    }
    trackAoEvent('post_commented', { module: 'community', entityId: postId });
    showToast('Comment added');
  };

  const addCreation = (data: Omit<Creation, 'id' | 'createdAt' | 'likesCount'>): Creation => {
    const nowIso = new Date().toISOString();
    const ownerProfile =
      creators.find((c) => c.id === data.creatorId) || activeProfile || undefined;
    const preSeededCircles = getPreSeededCirclesForItem(ownerProfile, data.category);
    const defaultCircle = preSeededCircles[0];

    const newCreation: Creation = {
      ...data,
      id: `creation-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      circleId: data.circleId || defaultCircle?.id,
      circleName: data.circleName || defaultCircle?.name,
      createdAt: nowIso,
      updatedAt: data.updatedAt || nowIso,
      publishStatus: data.publishStatus || 'published',
      likesCount: 0,
    };

    setCreations((prev) => [newCreation, ...prev]);
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void saveCreationToCloud(newCreation, auth.currentUser.uid, ownerProfile).catch((err) => {
        console.error('Failed to sync creation to cloud:', err);
        showToast('Could not sync content to live cloud. Please sign in with Google and retry.');
      });
    } else {
      if (getActivePlatformBearerToken()) {
        void aoSocialApi.upsertCreation(newCreation).catch(() => {});
      }
      showToast('Content saved locally. Sign in with Google to publish live to all users.');
    }

    if (newCreation.publishStatus !== 'draft') {
      const creatorName = activeProfile?.artistName || activeProfile?.name || 'Artist';
      addPushNotification({
        title: 'New Showcase Content Published',
        message: `${creatorName} published "${newCreation.title}"`,
        type: 'creation',
        isPriority: true,
        linkView: 'home',
        targetId: activeProfile?.id,
        category: newCreation.category,
      });

      // Update creator creation stats
      if (activeProfile) {
        const nextCount = (activeProfile.stats?.creationsCount || 0) + 1;
        const updatedCreator = {
          ...activeProfile,
          stats: { ...activeProfile.stats, creationsCount: nextCount },
        };
        setCreators((prev) =>
          prev.map((c) => (c.id === activeProfile.id ? updatedCreator : c))
        );
        if (isVerifiedFirebaseUser(auth.currentUser)) {
          void persistProfile(updatedCreator, auth.currentUser.uid);
        }
      }
    }

    trackAoEvent('creation_uploaded', {
      module: 'portfolios',
      entityId: newCreation.id,
      metadata: {
        category: newCreation.category,
        mediaType: newCreation.mediaType,
        contentType: newCreation.content_type || '',
        publishStatus: newCreation.publishStatus || 'published',
      },
    });
    return newCreation;
  };

  const updateCreation = (creationId: string, updates: Partial<Creation>) => {
    const nowIso = new Date().toISOString();
    setCreations((prev) => {
      const next = prev.map((c) =>
        c.id === creationId ? { ...c, ...updates, updatedAt: updates.updatedAt || nowIso } : c
      );
      const changed = next.find((c) => c.id === creationId);
      if (changed && isVerifiedFirebaseUser(auth.currentUser)) {
        const ownerProfile = creators.find((c) => c.id === changed.creatorId) || activeProfile || undefined;
        void saveCreationToCloud(changed, auth.currentUser.uid, ownerProfile).catch((err) => {
          console.error('Failed to update creation in cloud:', err);
        });
      }
      return next;
    });
    showToast(
      updates.publishStatus === 'draft'
        ? 'Saved as draft'
        : updates.publishStatus === 'published'
        ? 'Content published successfully'
        : 'Content updated successfully'
    );
  };

  const deleteCreation = (creationId: string) => {
    setCreations((prev) => prev.filter((c) => c.id !== creationId));
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void deleteCreationFromCloud(creationId).catch((err) => {
        console.error('Failed to delete creation from cloud:', err);
      });
    }
    showToast('Content removed');
  };

  const joinCircle = (circleId: string) => {
    if (joinedCircleIds.includes(circleId)) return;
    setJoinedCircleIds([...joinedCircleIds, circleId]);
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, memberCount: c.memberCount + 1 } : c))
    );
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void updateCircleMembershipInCloud(circleId, 1).catch(() => {});
    }
    trackAoEvent(circleId.startsWith('school-circle-') ? 'school_circle_joined' : 'page_view', {
      module: 'circles',
      entityId: circleId,
    });
    showToast('Joined circle');
  };

  const leaveCircle = (circleId: string) => {
    setJoinedCircleIds(joinedCircleIds.filter((id) => id !== circleId));
    setCircles((prev) =>
      prev.map((c) => (c.id === circleId ? { ...c, memberCount: Math.max(0, c.memberCount - 1) } : c))
    );
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void updateCircleMembershipInCloud(circleId, -1).catch(() => {});
    }
    showToast('Left circle');
  };

  const toggleAttendEvent = (eventId: string) => {
    if (attendingEventIds.includes(eventId)) {
      setAttendingEventIds(attendingEventIds.filter((id) => id !== eventId));
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, attendeesCount: Math.max(0, e.attendeesCount - 1) } : e))
      );
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        void updateEventAttendanceInCloud(eventId, -1).catch(() => {});
      }
      showToast('Removed RSVP for event');
    } else {
      setAttendingEventIds([...attendingEventIds, eventId]);
      setEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, attendeesCount: e.attendeesCount + 1 } : e))
      );
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        void updateEventAttendanceInCloud(eventId, 1).catch(() => {});
      }
      showToast('RSVP confirmed! Added to your attending events');
    }
  };

  const isAttendingEvent = (eventId: string) => attendingEventIds.includes(eventId);

  const addEvent = (
    eventData: Omit<ArtEvent, 'id' | 'attendeesCount' | 'createdAt' | 'updatedAt'>
  ): ArtEvent => {
    const nowIso = new Date().toISOString();
    const newEvent: ArtEvent = {
      ...eventData,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      attendeesCount: 0,
      status: eventData.status || 'Published',
      visibility: eventData.visibility || 'Public',
      isVirtual: eventData.eventMode === 'Online',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setEvents((prev) => [newEvent, ...prev]);
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void saveEventToCloud(newEvent, auth.currentUser.uid).catch(() => {});
    }
    showToast(
      newEvent.status === 'Draft'
        ? `Saved "${newEvent.title}" as draft`
        : `Scheduled "${newEvent.title}" on your calendar`
    );
    return newEvent;
  };

  const updateEvent = (
    eventId: string,
    updates: Partial<ArtEvent>,
    options?: { silent?: boolean }
  ) => {
    const nowIso = new Date().toISOString();
    setEvents((prev) => {
      const next = prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const nextMode = updates.eventMode ?? ev.eventMode;
        return {
          ...ev,
          ...updates,
          isVirtual: nextMode ? nextMode === 'Online' : ev.isVirtual,
          updatedAt: nowIso,
        };
      });
      const updated = next.find((ev) => ev.id === eventId);
      if (updated && isVerifiedFirebaseUser(auth.currentUser)) {
        void saveEventToCloud(updated, auth.currentUser.uid).catch(() => {});
      }
      return next;
    });
    if (!options?.silent) {
      showToast('Event schedule updated');
    }
  };

  const deleteEvent = (eventId: string) => {
    const target = events.find((e) => e.id === eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
    setAttendingEventIds((prev) => prev.filter((id) => id !== eventId));
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void deleteEventFromCloud(eventId).catch(() => {});
    }
    showToast(target ? `Deleted "${target.title}"` : 'Event deleted');
  };

  const duplicateEvent = (eventId: string): ArtEvent | null => {
    const source = events.find((e) => e.id === eventId);
    if (!source) return null;
    const nowIso = new Date().toISOString();
    const copy: ArtEvent = {
      ...source,
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: `${source.title} (Copy)`,
      attendeesCount: 0,
      status: 'Draft',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setEvents((prev) => [copy, ...prev]);
    showToast(`Duplicated "${source.title}" as Draft`);
    return copy;
  };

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
    const creatorId = activeProfile?.id || '';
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
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void saveCircleToCloud(newCircle, auth.currentUser.uid).catch((err) => {
        console.error('Failed to sync circle to cloud:', err);
        showToast('Could not sync circle to live cloud. Please sign in with Google and retry.');
      });
    } else {
      showToast('Circle saved locally. Sign in with Google to publish live to all users.');
    }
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
      userId: auth.currentUser?.uid || currentUser.id,
      profileId: activeProfile.id,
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
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      const fbUid = auth.currentUser.uid;
      void submitVerificationToCloud(newApp, activeProfile.id, fbUid, activeProfile)
        .then(() => updateProfileVerificationPendingInCloud(activeProfile.id))
        .catch((err) => {
          console.error('Failed to sync verification application to cloud:', err);
          showToast('Could not submit verification to live cloud. Please retry.');
        });
    } else if (getActivePlatformBearerToken()) {
      void aoSocialApi.submitVerification(newApp).catch(() => {});
      showToast('Submitted locally. Sign in with Google so Admin sees your application live.');
      return;
    }
    trackAoEvent('verification_submitted', { module: 'verifications', entityId: newApp.id });
    showToast('Verification application submitted for live Admin review');
  };

  const reviewVerification = (id: string, status: VerificationStatus) => {
    const targetApp = verifications.find((v) => v.id === id);
    const matchedProfile = targetApp
      ? creators.find(
          (c) =>
            (targetApp.profileId && c.id === targetApp.profileId) ||
            c.id === targetApp.userId ||
            c.userId === targetApp.userId
        )
      : undefined;
    const targetProfileId = targetApp?.profileId || matchedProfile?.id;

    setVerifications((prev) => {
      const next = prev.map((v) => (v.id === id ? { ...v, status, reviewedAt: new Date().toISOString() } : v));
      safeStorage.setItem('artistocean_verifications', JSON.stringify(next));
      return next;
    });

    if (targetApp) {
      setCreators((prev) => {
        const next = prev.map((c) =>
          c.id === targetProfileId || c.userId === targetApp.userId || c.id === targetApp.userId
            ? { ...c, verificationStatus: status }
            : c
        );
        safeStorage.setItem('artistocean_creators', JSON.stringify(next));
        return next;
      });
      if (status === 'verified') {
        trackAoEvent('verification_approved', { module: 'verifications', entityId: id });
      }
    }

    if (isFirebaseAdmin && auth.currentUser?.emailVerified) {
      const reviewerLabel = adminSessionUser?.email || auth.currentUser.email || 'Admin';
      void adminReviewVerificationInCloud(id, status, reviewerLabel).catch((err) => {
        console.error('Failed to update verification in cloud:', err);
        showToast('Cloud update failed for verification. Check Admin Google sign-in.');
      });
      if (targetProfileId) {
        void adminUpdatePublicProfileInCloud(targetProfileId, { verificationStatus: status }).catch(
          (err) => {
            console.error('Failed to update profile verificationStatus in cloud:', err);
            showToast('Cloud update failed for creator seal. Check Admin Google sign-in.');
          }
        );
      }
    } else {
      showToast(
        'Saved locally only — click "Connect Cloud Admin (Google)" in the Admin header so approvals apply live to all users.'
      );
      if (getPlatformAdminToken()) {
        void aoSocialApi.adminReviewVerification(id, status).catch(() => {});
      }
      return;
    }

    if (getPlatformAdminToken()) {
      void aoSocialApi.adminReviewVerification(id, status).catch(() => {});
    }
    showToast(
      status === 'verified'
        ? '✅ User verified live! Verified seal synced across all devices.'
        : `Verification status updated live to: ${status}`
    );
  };

  const createPrimeCoupon: AppContextType['createPrimeCoupon'] = (data) => {
    const normalizedCode = data.code.trim().toUpperCase().replace(/\s+/g, '');
    if (!normalizedCode || normalizedCode.length < 3) {
      showToast('Coupon code must be at least 3 characters.');
      return null;
    }
    if (primeCoupons.some((c) => c.code.toUpperCase() === normalizedCode)) {
      showToast(`Coupon code "${normalizedCode}" already exists.`);
      return null;
    }
    const sanitizedDiscount =
      data.discountType === 'percent'
        ? Math.min(100, Math.max(1, Math.round(data.discountValue)))
        : Math.min(PRIME_ANNUAL_PRICE, Math.max(1, Math.round(data.discountValue)));

    const newCoupon: PrimeCoupon = {
      id: `coupon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      code: normalizedCode,
      scope: data.scope,
      title: data.title.trim() || (data.scope === 'event' ? 'Event Prime Discount' : 'Personal Prime Discount'),
      description: data.description?.trim() || undefined,
      discountType: data.discountType,
      discountValue: sanitizedDiscount,
      targetProfileId: data.scope === 'individual' ? data.targetProfileId : undefined,
      targetAoId: data.scope === 'individual' ? data.targetAoId : undefined,
      targetMemberName: data.scope === 'individual' ? data.targetMemberName : undefined,
      maxUses:
        data.maxUses && data.maxUses > 0
          ? Math.round(data.maxUses)
          : data.scope === 'individual'
          ? 1
          : undefined,
      usedCount: 0,
      usedByProfileIds: [],
      expiresAt: data.expiresAt?.trim() || undefined,
      isActive: data.isActive ?? true,
      createdAt: new Date().toISOString(),
      createdBy: 'Admin',
    };

    setPrimeCoupons((prev) => {
      const next = [newCoupon, ...prev];
      safeStorage.setItem('artistocean_prime_coupons', JSON.stringify(next));
      return next;
    });

    showToast(
      `Coupon "${normalizedCode}" created (${
        newCoupon.discountType === 'percent'
          ? `${newCoupon.discountValue}% off`
          : `₹${newCoupon.discountValue} off`
      }).`
    );
    return newCoupon;
  };

  const updatePrimeCoupon: AppContextType['updatePrimeCoupon'] = (id, updates) => {
    setPrimeCoupons((prev) => {
      const next = prev.map((c) => {
        if (c.id !== id) return c;
        const mergedType = updates.discountType ?? c.discountType;
        const rawVal = updates.discountValue ?? c.discountValue;
        const clampedVal =
          mergedType === 'percent'
            ? Math.min(100, Math.max(1, Math.round(rawVal)))
            : Math.min(PRIME_ANNUAL_PRICE, Math.max(1, Math.round(rawVal)));
        const normalizedCode = updates.code
          ? updates.code.trim().toUpperCase().replace(/\s+/g, '')
          : c.code;
        return {
          ...c,
          ...updates,
          code: normalizedCode || c.code,
          discountType: mergedType,
          discountValue: clampedVal,
        };
      });
      safeStorage.setItem('artistocean_prime_coupons', JSON.stringify(next));
      return next;
    });
    showToast('Prime coupon updated.');
  };

  const deletePrimeCoupon: AppContextType['deletePrimeCoupon'] = (id) => {
    setPrimeCoupons((prev) => {
      const next = prev.filter((c) => c.id !== id);
      safeStorage.setItem('artistocean_prime_coupons', JSON.stringify(next));
      return next;
    });
    showToast('Prime coupon deleted.');
  };

  const validatePrimeCoupon: AppContextType['validatePrimeCoupon'] = (
    rawCode,
    profileId,
    basePrice = PRIME_ANNUAL_PRICE
  ) => {
    const normalized = rawCode.trim().toUpperCase().replace(/\s+/g, '');
    if (!normalized) {
      return {
        valid: false,
        message: 'Please enter a coupon code.',
        basePrice,
        discountAmount: 0,
        finalPrice: basePrice,
      };
    }

    const coupon = primeCoupons.find((c) => c.code.toUpperCase() === normalized);
    if (!coupon) {
      return {
        valid: false,
        message: `Coupon "${normalized}" was not found. Please check the code and try again.`,
        basePrice,
        discountAmount: 0,
        finalPrice: basePrice,
      };
    }

    if (!coupon.isActive) {
      return {
        valid: false,
        message: `Coupon "${coupon.code}" is currently paused by Admin.`,
        basePrice,
        discountAmount: 0,
        finalPrice: basePrice,
      };
    }

    if (coupon.expiresAt) {
      const expiryEnd = new Date(`${coupon.expiresAt}T23:59:59`);
      if (!Number.isNaN(expiryEnd.getTime()) && expiryEnd.getTime() < Date.now()) {
        return {
          valid: false,
          message: `Coupon "${coupon.code}" expired on ${coupon.expiresAt}.`,
          basePrice,
          discountAmount: 0,
          finalPrice: basePrice,
        };
      }
    }

    if (coupon.scope === 'individual') {
      const profileObj = creators.find((c) => c.id === profileId);
      const memberAoId = profileObj ? getArtistOceanId(profileObj) : '';
      const matchesMember =
        (coupon.targetProfileId && coupon.targetProfileId === profileId) ||
        (coupon.targetAoId && memberAoId && coupon.targetAoId.toUpperCase() === memberAoId.toUpperCase());

      if (!matchesMember) {
        return {
          valid: false,
          message: `Coupon "${coupon.code}" is an individual personal code assigned to another member.`,
          basePrice,
          discountAmount: 0,
          finalPrice: basePrice,
        };
      }
    }

    if (coupon.maxUses && coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return {
        valid: false,
        message: `Coupon "${coupon.code}" has reached its maximum redemption limit.`,
        basePrice,
        discountAmount: 0,
        finalPrice: basePrice,
      };
    }

    if (profileId && coupon.usedByProfileIds.includes(profileId)) {
      return {
        valid: false,
        message: `You have already redeemed coupon "${coupon.code}".`,
        basePrice,
        discountAmount: 0,
        finalPrice: basePrice,
      };
    }

    const rawDiscount =
      coupon.discountType === 'percent'
        ? Math.round((basePrice * coupon.discountValue) / 100)
        : Math.round(coupon.discountValue);
    const discountAmount = Math.min(basePrice, Math.max(0, rawDiscount));
    const finalPrice = Math.max(0, basePrice - discountAmount);

    return {
      valid: true,
      message:
        finalPrice === 0
          ? `${coupon.title} applied — 100% discount (Free Prime Upgrade)!`
          : `${coupon.title} applied — You save ₹${discountAmount.toLocaleString('en-IN')}!`,
      coupon,
      basePrice,
      discountAmount,
      finalPrice,
    };
  };

  const redeemPrimeCoupon: AppContextType['redeemPrimeCoupon'] = (couponId, profileId) => {
    setPrimeCoupons((prev) => {
      const next = prev.map((c) => {
        if (c.id !== couponId) return c;
        const alreadyUsed = profileId ? c.usedByProfileIds.includes(profileId) : false;
        return {
          ...c,
          usedCount: c.usedCount + 1,
          usedByProfileIds:
            profileId && !alreadyUsed ? [...c.usedByProfileIds, profileId] : c.usedByProfileIds,
        };
      });
      safeStorage.setItem('artistocean_prime_coupons', JSON.stringify(next));
      return next;
    });
  };

  const upgradeToPrime = (
    profileId: string,
    appliedCoupon?: { id: string; code: string; discountAmount: number; finalPrice: number },
    durationYears: number = 1
  ) => {
    const safeYears = sanitizeRenewalYears(durationYears);
    const effectiveCoupon = safeYears === 1 ? appliedCoupon : undefined;
    const target = creators.find((c) => c.id === profileId);
    const isExplorer = target?.userType === 'Art Explorer';
    if (isExplorer) {
      safeStorage.setItem('artistocean_explorer_prime_paid', 'true');
    }
    if (effectiveCoupon?.id) {
      redeemPrimeCoupon(effectiveCoupon.id, profileId);
    }
    const targetStatus = target ? getPrimeSubscriptionStatus(target) : null;
    const isRenewal = Boolean(targetStatus?.isEffectivePrime || targetStatus?.isExpiredPrime);
    const todayIso = formatYmd(getTodayStart());
    const nextExpiryIso = computeNextPrimeExpiryIso(
      target?.primeExpiresAt,
      Boolean(targetStatus?.isEffectivePrime),
      safeYears
    );
    const nextExpiryDate = parseLocalYmd(nextExpiryIso);
    const formattedValidThrough = nextExpiryDate ? formatPrimeDisplayDate(nextExpiryDate) : nextExpiryIso;
    const yearLabel = `${safeYears} ${safeYears === 1 ? 'year' : 'years'}`;

    setCreators((prev) => {
      const updated = prev.map((c) =>
        c.id === profileId
          ? {
              ...c,
              tier: 'prime' as const,
              primeActivatedAt: todayIso,
              primeExpiresAt: nextExpiryIso,
              primeExpiredAt: undefined,
            }
          : c
      );
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      const primePatch = {
        tier: 'prime' as const,
        primeActivatedAt: todayIso,
        primeExpiresAt: nextExpiryIso,
        primeExpiredAt: '',
      };
      if (isFirebaseAdmin) {
        void adminUpdatePublicProfileInCloud(profileId, primePatch).catch((err) => {
          console.error('Failed to sync Prime upgrade to cloud (admin):', err);
        });
      } else {
        void updateProfilePrimeTierInCloud(profileId, primePatch).catch((err) => {
          console.error('Failed to sync Prime upgrade to cloud:', err);
        });
      }
    }
    if (effectiveCoupon) {
      showToast(
        effectiveCoupon.finalPrice === 0
          ? `🎉 Coupon ${effectiveCoupon.code} redeemed! Prime ${isRenewal ? 'renewed' : 'activated'} for ${yearLabel} (Valid through ${formattedValidThrough}).`
          : `🎉 Coupon ${effectiveCoupon.code} applied (saved ₹${effectiveCoupon.discountAmount})! Prime ${isRenewal ? 'renewed' : 'activated'} through ${formattedValidThrough}.`
      );
    } else {
      showToast(
        isRenewal
          ? `🎉 Prime Membership renewed for ${yearLabel}! Prime Seal is valid through ${formattedValidThrough}.`
          : isExplorer
          ? `🎉 Upgraded to Prime Art Explorer for ${yearLabel}! Prime Seal valid through ${formattedValidThrough}.`
          : `🎉 Upgraded to Prime Plan for ${yearLabel}! Prime Seal valid through ${formattedValidThrough}.`
      );
    }
    const baseGross = PRIME_ANNUAL_PRICE * safeYears;
    const discountAmt = effectiveCoupon ? effectiveCoupon.discountAmount : 0;
    const finalPaid = effectiveCoupon ? effectiveCoupon.finalPrice : baseGross;
    trackAoEvent(isRenewal ? 'prime_renewal_completed' : 'prime_upgrade_completed', {
      module: 'prime',
      profileId,
      entityId: profileId,
      metadata: { years: safeYears, couponUsed: Boolean(effectiveCoupon) },
    });
    if (effectiveCoupon) {
      trackAoEvent('prime_coupon_redeemed', {
        module: 'prime',
        profileId,
        entityId: effectiveCoupon.code,
      });
    }
    const primeTxId = `prime_${profileId}_${Date.now()}`;
    void recordAoTransaction({
      id: primeTxId,
      transactionType: isRenewal ? 'prime_renewal' : 'prime_subscription',
      status: 'completed',
      grossAmountINR: baseGross,
      discountAmountINR: discountAmt,
      netPlatformRevenueINR: finalPaid,
      sellerEarningsINR: 0,
      commissionRatePct: 100,
      currency: 'INR',
      userId: target?.userId,
      profileId,
      userType: target?.userType,
      country: target?.country || 'India',
      region: target?.state || target?.region,
      city: target?.cityVillage || target?.locality,
      paymentMethod: finalPaid === 0 ? 'coupon' : 'online',
      couponCode: effectiveCoupon?.code,
      module: 'prime',
      referenceId: primeTxId,
    });
  };

  const downgradeToBasic = (profileId: string) => {
    const target = creators.find((c) => c.id === profileId);
    const isExplorer = target?.userType === 'Art Explorer';
    if (isExplorer) {
      safeStorage.removeItem('artistocean_explorer_prime_paid');
    }
    setCreators((prev) => {
      const updated = prev.map((c) =>
        c.id === profileId
          ? {
              ...c,
              tier: 'basic' as const,
              primeActivatedAt: undefined,
              primeExpiresAt: undefined,
              primeExpiredAt: undefined,
            }
          : c
      );
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      const basicPatch = {
        tier: 'basic' as const,
        primeActivatedAt: '',
        primeExpiresAt: '',
        primeExpiredAt: '',
      };
      if (isFirebaseAdmin) {
        void adminUpdatePublicProfileInCloud(profileId, basicPatch).catch((err) => {
          console.error('Failed to sync downgrade to cloud (admin):', err);
        });
      } else {
        void updateProfilePrimeTierInCloud(profileId, basicPatch).catch((err) => {
          console.error('Failed to sync downgrade to cloud:', err);
        });
      }
    }
    trackAoEvent('prime_downgraded', { module: 'prime', profileId, entityId: profileId });
    showToast(
      isExplorer
        ? 'Profile reset to default Art Explorer Basic Seal.'
        : 'Plan set to Basic. Basic Seal active.'
    );
  };

  // Automatic 1-year Prime expiry monitor: reverts any expired Prime account back to Basic Seal
  useEffect(() => {
    const enforcePrimeExpiries = () => {
      let expiredActiveProfileDate: string | null = null;
      let expiredActiveIsExplorer = false;

      setCreators((prev) => {
        let changed = false;
        const next = prev.map((c) => {
          const result = normalizeCreatorPrimeExpiry(c);
          if (result.didExpire || result.didStampExpiry) {
            changed = true;
          }
          if (
            result.didExpire &&
            currentUser &&
            (c.id === currentUser.profileId || c.userId === currentUser.id)
          ) {
            expiredActiveProfileDate = result.expiredOnIso || null;
            expiredActiveIsExplorer = c.userType === 'Art Explorer';
          }
          return result.creator;
        });

        if (changed) {
          safeStorage.setItem('artistocean_creators', JSON.stringify(next));
          return next;
        }
        return prev;
      });

      if (expiredActiveProfileDate) {
        if (expiredActiveIsExplorer) {
          safeStorage.removeItem('artistocean_explorer_prime_paid');
        }
        const parsed = parseLocalYmd(expiredActiveProfileDate);
        const label = parsed ? formatPrimeDisplayDate(parsed) : expiredActiveProfileDate;
        showToast(
          `Your 1-year Prime membership expired on ${label}. Your profile has been reverted to Basic Seal — renew anytime to restore Prime.`
        );
      }
    };

    enforcePrimeExpiries();
    const intervalId = window.setInterval(enforcePrimeExpiries, 60 * 1000);
    const onFocus = () => enforcePrimeExpiries();
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [currentUser?.id, currentUser?.profileId]);

  const switchArtStudentToProfessionalArtist = (
    profileId: string,
    extraUpdates?: Partial<CreatorProfile>
  ): boolean => {
    const target = creators.find((c) => c.id === profileId);
    if (!target) {
      showToast('Profile not found.');
      return false;
    }

    if (target.userType === 'Professional Artist') {
      return true;
    }

    if (target.userType !== 'Art Student') {
      showToast('Only Art Student profiles can use the Art Student to Professional Artist switch.');
      return false;
    }

    const primeCheck = getPrimeSubscriptionStatus(target);
    const preservePrime = primeCheck.isEffectivePrime;
    const todayIso = formatYmd(getTodayStart());
    const validPrimeActivatedAt = preservePrime ? target.primeActivatedAt || todayIso : undefined;
    const validPrimeExpiresAt = preservePrime
      ? target.primeExpiresAt || computeNextPrimeExpiryIso(undefined, false, 1)
      : undefined;
    const permanentAoId = target.aoId || getArtistOceanId(target);

    const primaryDiscipline = (
      extraUpdates?.primaryCategory ||
      target.primaryCategory ||
      target.categories?.[0] ||
      'Visual Art'
    ) as CreativeCategory;

    const locationLabel =
      [
        extraUpdates?.locality || target.cityVillage || target.locality || target.district,
        extraUpdates?.state || target.state || target.region,
        extraUpdates?.country || target.country || 'India',
      ]
        .filter(Boolean)
        .join(', ') || 'India';

    const rawBio = (extraUpdates?.bio ?? target.bio ?? '').trim();
    let migratedBio = rawBio;
    if (!migratedBio) {
      migratedBio = `Professional Artist practicing ${primaryDiscipline} (${
        extraUpdates?.artStyle || target.artStyle || `${primaryDiscipline} Studio Practice`
      }) based in ${locationLabel}. Showcasing original ${primaryDiscipline} works, commissions, and collaborations across creative circles on Artist Ocean.`;
    } else if (migratedBio.includes('Creative on Artistocean · Art Student')) {
      migratedBio = migratedBio.replace(
        'Creative on Artistocean · Art Student',
        'Creative on Artistocean · Professional Artist'
      );
    } else if (migratedBio.startsWith('Art Student specializing in ')) {
      migratedBio = migratedBio.replace(
        'Art Student specializing in ',
        'Professional Artist practicing '
      );
    } else if (migratedBio.startsWith('BFA student at ')) {
      migratedBio = migratedBio.replace(
        'BFA student at ',
        'Professional Visual Artist & alumnus of '
      );
    } else if (migratedBio.startsWith('Student vocalist ')) {
      migratedBio = migratedBio.replace('Student vocalist ', 'Professional vocalist ');
    }

    const defaultProServices = `Original ${primaryDiscipline} commissions, studio collaborations, exhibitions, live showcases, and creative advisory.`;
    const migratedServices =
      (
        extraUpdates?.professionalServices ??
        target.professionalServices ??
        target.artProfessionalServices ??
        ''
      ).trim() || defaultProServices;

    const migratedExperienceYears =
      (extraUpdates?.experienceYears && extraUpdates.experienceYears >= 1
        ? extraUpdates.experienceYears
        : target.experienceYears && target.experienceYears >= 1
        ? target.experienceYears
        : 3);

    let migratedSnapshot: CreatorProfile | null = null;

    setCreators((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== profileId) return c;
        const nextCreator: CreatorProfile = {
          ...c,
          ...extraUpdates,
          aoId: permanentAoId,
          userType: 'Professional Artist',
          profileType: 'Individual',
          creatorType: c.creatorType || 'independent',
          primaryCategory: primaryDiscipline,
          categories: [primaryDiscipline],
          artStyle:
            extraUpdates?.artStyle ||
            c.artStyle ||
            `${primaryDiscipline} Contemporary & Classical Practice`,
          bio: migratedBio,
          experienceYears: migratedExperienceYears,
          professionalServices: migratedServices,
          artProfessionalServices: migratedServices,
          schoolDetails: undefined,
          tier: preservePrime ? 'prime' : 'basic',
          primeActivatedAt: validPrimeActivatedAt,
          primeExpiresAt: validPrimeExpiresAt,
          primeExpiredAt: preservePrime ? undefined : c.primeExpiredAt,
          verificationStatus:
            !c.verificationStatus || c.verificationStatus === 'none'
              ? 'pending'
              : c.verificationStatus,
          isFeatured: c.isFeatured ?? true,
        };
        migratedSnapshot = nextCreator;
        return nextCreator;
      });
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });

    // Provision 3 Professional Artist Regional Circles & unlink from student-only School Circle rosters
    const proRegionalCircles = generateRegionalCirclesForUser({
      categories: [primaryDiscipline],
      userType: 'Professional Artist',
      artStyle: extraUpdates?.artStyle || target.artStyle,
      country: extraUpdates?.country || target.country || 'India',
      state: extraUpdates?.state || target.state || target.region,
      region: extraUpdates?.state || target.state || target.region,
      district: extraUpdates?.district || target.district,
      locality: extraUpdates?.locality || target.cityVillage || target.locality,
      creatorId: profileId,
      creatorName:
        extraUpdates?.artistName ||
        target.artistName ||
        extraUpdates?.name ||
        target.name,
    });

    const removedSchoolCircleIds = new Set<string>();
    setCircles((prev) => {
      let next = prev.map((circle) => {
        if (circle.isSchoolCircle && circle.studentProfileIds?.includes(profileId)) {
          removedSchoolCircleIds.add(circle.id);
          const nextStudentIds = circle.studentProfileIds.filter((id) => id !== profileId);
          return {
            ...circle,
            studentProfileIds: nextStudentIds,
            memberCount: Math.max(1, 1 + nextStudentIds.length),
          };
        }
        return circle;
      });
      const toAdd = proRegionalCircles.filter((rc) => !next.some((c) => c.id === rc.id));
      if (toAdd.length > 0) {
        next = [...toAdd, ...next];
      }
      safeStorage.setItem('artistocean_circles', JSON.stringify(next));
      return next;
    });

    if (activeProfile?.id === profileId || currentUser?.profileId === profileId) {
      setJoinedCircleIds((prev) => {
        const filtered = prev.filter((id) => !removedSchoolCircleIds.has(id));
        const merged = Array.from(
          new Set([...filtered, ...proRegionalCircles.map((rc) => rc.id)])
        );
        safeStorage.setItem('artistocean_joined_circles', JSON.stringify(merged));
        return merged;
      });

      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              name: extraUpdates?.name || prev.name,
              email: extraUpdates?.email || prev.email,
              avatar: extraUpdates?.avatar || prev.avatar,
              profileType: 'Individual',
            }
          : prev
      );
    }

    // Ensure official Verification record exists for Individual Professional Artist registry
    const hasVerifRecord = verifications.some(
      (v) => v.userId === target.userId || v.userId === profileId
    );
    if (!hasVerifRecord && target.verificationStatus !== 'verified') {
      const autoVerifApp: VerificationApplication = {
        id: `verif-pro-${Date.now()}`,
        userId: target.userId || profileId,
        applicantName: extraUpdates?.name || target.name,
        artistName:
          extraUpdates?.artistName || target.artistName || extraUpdates?.name || target.name,
        primaryCategory: primaryDiscipline,
        reasons: [
          'Art Student Switched to Professional Artist',
          preservePrime
            ? 'Professional Artist Prime Seal Preserved'
            : 'Professional Artist Basic Seal Active',
        ],
        evidenceNotes: `Migrated from Art Student to Individual Professional Artist (${primaryDiscipline}) with AO ID ${permanentAoId}.`,
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };
      setVerifications((prev) => {
        const next = [autoVerifApp, ...prev];
        safeStorage.setItem('artistocean_verifications', JSON.stringify(next));
        return next;
      });
    }

    if (migratedSnapshot) {
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        const fbUid = auth.currentUser.uid;
        void persistProfile(migratedSnapshot, fbUid);
        proRegionalCircles.forEach((cir) => {
          void saveCircleToCloud(cir, fbUid).catch(() => {});
        });
      } else if (getActivePlatformBearerToken()) {
        void aoSocialApi.upsertProfiles({ profiles: [migratedSnapshot] }).catch(() => {});
      }
    }

    trackAoEvent('profile_updated', {
      module: 'profile',
      profileId,
      userId: target.userId,
      userType: 'Professional Artist',
      entityId: profileId,
      metadata: {
        aoId: permanentAoId,
        primaryCategory: primaryDiscipline,
        tier: preservePrime ? 'prime' : 'basic',
        migratedFrom: 'Art Student',
        hasSnapshot: Boolean(migratedSnapshot),
      },
      immediate: true,
    });

    showToast(
      `Switched to Professional Artist (${preservePrime ? 'Prime Seal' : 'Basic Seal'} preserved)! Official AO ID (${permanentAoId}), AO Mart, Auto Biography & Public Page unlocked.`
    );
    return true;
  };

  const switchArtExplorerRole = (
    profileId: string,
    targetRole: 'Art Student' | 'Professional Artist',
    extraUpdates?: Partial<CreatorProfile>
  ): boolean => {
    const target = creators.find((c) => c.id === profileId);
    if (!target) {
      showToast('Profile not found.');
      return false;
    }

    if (target.userType === targetRole) {
      return true;
    }

    if (target.userType !== 'Art Explorer') {
      showToast('Only Art Explorer profiles can use the Art Explorer role switch.');
      return false;
    }

    const primeCheck = getPrimeSubscriptionStatus(target);
    const preservePrime = primeCheck.isEffectivePrime;
    const todayIso = formatYmd(getTodayStart());
    const validPrimeActivatedAt = preservePrime ? target.primeActivatedAt || todayIso : undefined;
    const validPrimeExpiresAt = preservePrime
      ? target.primeExpiresAt || computeNextPrimeExpiryIso(undefined, false, 1)
      : undefined;
    const permanentAoId = target.aoId || getArtistOceanId(target);

    const primaryDiscipline = (
      extraUpdates?.primaryCategory ||
      target.primaryCategory ||
      target.categories?.[0] ||
      'Visual Art'
    ) as CreativeCategory;

    const locationLabel =
      [
        extraUpdates?.locality || target.cityVillage || target.locality || target.district,
        extraUpdates?.state || target.state || target.region,
        extraUpdates?.country || target.country || 'India',
      ]
        .filter(Boolean)
        .join(', ') || 'India';

    const rawBio = (extraUpdates?.bio ?? target.bio ?? '').trim();
    const isTargetPro = targetRole === 'Professional Artist';
    let migratedBio = rawBio;
    if (!migratedBio) {
      migratedBio = isTargetPro
        ? `Professional Artist practicing ${primaryDiscipline} (${
            extraUpdates?.artStyle || target.artStyle || `${primaryDiscipline} Studio Practice`
          }) based in ${locationLabel}. Showcasing original ${primaryDiscipline} works, commissions, and collaborations across creative circles on Artist Ocean.`
        : `Art Student specializing in ${primaryDiscipline} (${
            extraUpdates?.artStyle || target.artStyle || `${primaryDiscipline} Academic & Studio Study`
          }) based in ${locationLabel}. Building a portfolio, learning from mentors, and collaborating in student creative circles on Artist Ocean.`;
    } else if (migratedBio.includes('Creative on Artistocean · Art Explorer')) {
      migratedBio = migratedBio.replace(
        'Creative on Artistocean · Art Explorer',
        `Creative on Artistocean · ${targetRole}`
      );
    } else if (migratedBio.startsWith('Art Explorer passionate about ')) {
      migratedBio = migratedBio.replace(
        'Art Explorer passionate about ',
        isTargetPro ? 'Professional Artist practicing ' : 'Art Student specializing in '
      );
    }

    const defaultProServices = `Original ${primaryDiscipline} commissions, studio collaborations, exhibitions, live showcases, and creative advisory.`;
    const migratedServices = isTargetPro
      ? (
          extraUpdates?.professionalServices ??
          target.professionalServices ??
          target.artProfessionalServices ??
          ''
        ).trim() || defaultProServices
      : extraUpdates?.professionalServices ?? target.professionalServices;

    const migratedExperienceYears = isTargetPro
      ? extraUpdates?.experienceYears && extraUpdates.experienceYears >= 1
        ? extraUpdates.experienceYears
        : target.experienceYears && target.experienceYears >= 1
        ? target.experienceYears
        : 2
      : extraUpdates?.experienceYears ?? target.experienceYears ?? 1;

    let migratedSnapshot: CreatorProfile | null = null;

    setCreators((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== profileId) return c;
        const nextCreator: CreatorProfile = {
          ...c,
          ...extraUpdates,
          aoId: permanentAoId,
          userType: targetRole,
          profileType: 'Individual',
          creatorType: c.creatorType || 'independent',
          primaryCategory: primaryDiscipline,
          categories: [primaryDiscipline],
          artStyle:
            extraUpdates?.artStyle ||
            c.artStyle ||
            (isTargetPro
              ? `${primaryDiscipline} Contemporary & Classical Practice`
              : `${primaryDiscipline} Studio & Academic Practice`),
          bio: migratedBio,
          experienceYears: migratedExperienceYears,
          ...(isTargetPro
            ? {
                professionalServices: migratedServices,
                artProfessionalServices: migratedServices,
              }
            : {}),
          schoolDetails: undefined,
          tier: preservePrime ? 'prime' : 'basic',
          primeActivatedAt: validPrimeActivatedAt,
          primeExpiresAt: validPrimeExpiresAt,
          primeExpiredAt: preservePrime ? undefined : c.primeExpiredAt,
          verificationStatus:
            !c.verificationStatus || c.verificationStatus === 'none'
              ? 'pending'
              : c.verificationStatus,
        };
        migratedSnapshot = nextCreator;
        return nextCreator;
      });
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      return updated;
    });

    // Provision 3 Regional Circles for the newly selected role & primary discipline
    const roleRegionalCircles = generateRegionalCirclesForUser({
      categories: [primaryDiscipline],
      userType: targetRole,
      artStyle: extraUpdates?.artStyle || target.artStyle,
      country: extraUpdates?.country || target.country || 'India',
      state: extraUpdates?.state || target.state || target.region,
      region: extraUpdates?.state || target.state || target.region,
      district: extraUpdates?.district || target.district,
      locality: extraUpdates?.locality || target.cityVillage || target.locality,
      creatorId: profileId,
      creatorName:
        extraUpdates?.artistName ||
        target.artistName ||
        extraUpdates?.name ||
        target.name,
    });

    setCircles((prev) => {
      const toAdd = roleRegionalCircles.filter((rc) => !prev.some((c) => c.id === rc.id));
      if (toAdd.length === 0) return prev;
      const next = [...toAdd, ...prev];
      safeStorage.setItem('artistocean_circles', JSON.stringify(next));
      return next;
    });

    if (activeProfile?.id === profileId || currentUser?.profileId === profileId) {
      setJoinedCircleIds((prev) => {
        const merged = Array.from(new Set([...prev, ...roleRegionalCircles.map((rc) => rc.id)]));
        safeStorage.setItem('artistocean_joined_circles', JSON.stringify(merged));
        return merged;
      });

      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              name: extraUpdates?.name || prev.name,
              email: extraUpdates?.email || prev.email,
              avatar: extraUpdates?.avatar || prev.avatar,
              profileType: 'Individual',
            }
          : prev
      );
    }

    // Ensure official Verification record exists for the new creator role
    const hasVerifRecord = verifications.some(
      (v) => v.userId === target.userId || v.userId === profileId
    );
    let createdVerifApp: VerificationApplication | null = null;
    if (!hasVerifRecord && target.verificationStatus !== 'verified') {
      createdVerifApp = {
        id: `verif-exp-${Date.now()}`,
        userId: target.userId || profileId,
        applicantName: extraUpdates?.name || target.name,
        artistName:
          extraUpdates?.artistName || target.artistName || extraUpdates?.name || target.name,
        primaryCategory: primaryDiscipline,
        reasons: [
          `Art Explorer Switched to ${targetRole}`,
          preservePrime ? `${targetRole} Prime Seal Active` : `${targetRole} Basic Seal Active`,
        ],
        evidenceNotes: `Switched from Art Explorer to Individual ${targetRole} (${primaryDiscipline}) with AO ID ${permanentAoId}.`,
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };
      setVerifications((prev) => {
        const next = [createdVerifApp!, ...prev];
        safeStorage.setItem('artistocean_verifications', JSON.stringify(next));
        return next;
      });
    }

    // Persist immediately to Cloud Firestore (or fallback social API) for cross-device sync
    if (migratedSnapshot) {
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        const fbUid = auth.currentUser.uid;
        void persistProfile(migratedSnapshot, fbUid);
        roleRegionalCircles.forEach((cir) => {
          void saveCircleToCloud(cir, fbUid).catch(() => {});
        });
        if (createdVerifApp) {
          void submitVerificationToCloud(createdVerifApp, profileId, fbUid).catch(() => {});
        }
      } else if (getActivePlatformBearerToken()) {
        void aoSocialApi.upsertProfiles({ profiles: [migratedSnapshot] }).catch(() => {});
      }
    }

    trackAoEvent('profile_updated', {
      module: 'profile',
      profileId,
      userId: target.userId,
      userType: targetRole,
      entityId: profileId,
      metadata: {
        aoId: permanentAoId,
        primaryCategory: primaryDiscipline,
        tier: preservePrime ? 'prime' : 'basic',
        migratedFrom: 'Art Explorer',
        hasSnapshot: Boolean(migratedSnapshot),
      },
      immediate: true,
    });

    showToast(
      isTargetPro
        ? `Switched to Professional Artist (${primaryDiscipline})! Official AO ID (${permanentAoId}), My Showcase, AO Mart, Auto Biography & Public Page unlocked.`
        : `Switched to Art Student (${primaryDiscipline})! Official AO ID (${permanentAoId}), My Showcase, Auto Biography, My Awards & School Wall unlocked.`
    );
    return true;
  };

  /**
   * Keeps a member's verification request in step when an admin changes the profile's status directly,
   * so it does not stay "pending" in the queue. Covers open requests plus the latest one; older
   * decisions are left as they were. Requests have no "none" status, so that change is not copied.
   */
  const syncVerificationRequests = (profile: CreatorProfile, status: VerificationStatus) => {
    if (status === 'none') return;
    const requests = verifications
      .filter((v) => (v.profileId ? v.profileId === profile.id : v.userId === profile.userId))
      .sort((a, b) => String(b.submittedAt || '').localeCompare(String(a.submittedAt || '')));
    const ids = new Set(
      requests.filter((v, i) => (i === 0 || v.status === 'pending') && v.status !== status).map((v) => v.id)
    );
    if (ids.size === 0) return;

    const reviewedAt = new Date().toISOString();
    setVerifications((prev) => {
      const next = prev.map((v) => (ids.has(v.id) ? { ...v, status, reviewedAt } : v));
      safeStorage.setItem('artistocean_verifications', JSON.stringify(next));
      return next;
    });

    const canWriteCloud = isFirebaseAdmin && Boolean(auth.currentUser?.emailVerified);
    const reviewerLabel = adminSessionUser?.email || auth.currentUser?.email || 'Admin';
    ids.forEach((id) => {
      if (canWriteCloud) {
        void adminReviewVerificationInCloud(id, status, reviewerLabel).catch((err) => {
          console.error('Failed to update verification request in cloud:', err);
          showToast('The profile was updated, but its verification request was not. Check Admin Google sign-in.');
        });
      }
      if (getPlatformAdminToken()) {
        void aoSocialApi.adminReviewVerification(id, status).catch(() => {});
      }
    });
  };

  const updateCreatorProfile = (profileId: string, updates: Partial<CreatorProfile>) => {
    const existing = creators.find((c) => c.id === profileId);
    if (
      existing &&
      existing.userType === 'Art Student' &&
      updates.userType === 'Professional Artist'
    ) {
      switchArtStudentToProfessionalArtist(profileId, updates);
      return;
    }
    if (
      existing &&
      existing.userType === 'Art Explorer' &&
      (updates.userType === 'Art Student' || updates.userType === 'Professional Artist')
    ) {
      switchArtExplorerRole(profileId, updates.userType, updates);
      return;
    }

    const isAdminEditing =
      isAdmin &&
      (currentView === 'admin' ||
        existing?.userId !== auth.currentUser?.uid ||
        updates.verificationStatus !== undefined ||
        updates.isFeatured !== undefined ||
        updates.isSuspended !== undefined ||
        updates.tier !== undefined);

    if (
      isAdminEditing &&
      existing &&
      updates.verificationStatus !== undefined &&
      updates.verificationStatus !== existing.verificationStatus
    ) {
      syncVerificationRequests(existing, updates.verificationStatus);
    }

    setCreators((prev) => {
      const updated = prev.map((c) => (c.id === profileId ? { ...c, ...updates } : c));
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      const changed = updated.find((c) => c.id === profileId);
      if (changed) {
        if (isAdminEditing) {
          if (isFirebaseAdmin && auth.currentUser?.emailVerified) {
            void adminUpdatePublicProfileInCloud(profileId, updates).catch((err) => {
              console.error('Admin cloud profile update failed:', err);
              showToast('Could not save admin change to live cloud. Verify Admin Google sign-in.');
            });
          } else {
            showToast(
              'Saved locally only — click "Connect Cloud Admin (Google)" in the Admin header so changes sync live.'
            );
          }
          if (getPlatformAdminToken()) {
            void aoSocialApi.adminUpdateProfile(profileId, updates).catch(() => {});
          }
        } else if (isVerifiedFirebaseUser(auth.currentUser)) {
          void persistProfile(changed, auth.currentUser.uid);
        } else if (getActivePlatformBearerToken()) {
          void aoSocialApi.upsertProfiles({ profiles: [changed] }).catch(() => {});
        }
      }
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
    if (!isAdminEditing || (isFirebaseAdmin && auth.currentUser?.emailVerified)) {
      showToast('Profile information updated live!');
    }
  };

  const switchCreatorDiscipline = (profileId: string, newDiscipline: CreativeCategory) => {
    const styleByDiscipline: Record<CreativeCategory, string> = {
      Music: 'Contemporary & Classical Music',
      'Visual Art': 'Fine Art & Mixed Media',
      Photography: 'Editorial & Documentary Photography',
      Writing: 'Contemporary Literature & Poetry',
      Dance: 'Classical & Contemporary Choreography',
      Film: 'Independent Cinema & Direction',
      'Makup Artist': 'Editorial, Bridal & Stage Artistry',
      Cheff: 'Artisanal Gastronomy & Culinary Craft',
      'Digital/IT': 'Creative Technology & Digital Media',
      'Content Creator': 'Digital Storytelling & Media Production',
      Theatre: 'Stagecraft & Dramatic Performance',
      Craft: 'Heritage Handicraft & Studio Artisanship',
      Design: 'Visual, Spatial & Product Design',
      Other: 'Multidisciplinary Creative Practice',
    };

    const nextStyle = styleByDiscipline[newDiscipline] || 'Contemporary Practice';

    setCreators((prev) => {
      const updated = prev.map((c) => {
        if (c.id !== profileId) return c;
        const locationLabel = [c.district || c.locality, c.state, c.country]
          .filter(Boolean)
          .join(', ') || 'India';
        const roleLabel = c.userType === 'Art Student' ? 'Art Student' : 'Professional Artist';
        const restructuredBio =
          c.userType === 'Art Student'
            ? `${roleLabel} specializing in ${newDiscipline} (${nextStyle}) based in ${locationLabel}. Building an authentic ${newDiscipline} portfolio and collaborating across regional creative circles on Artist Ocean.`
            : `${roleLabel} practicing ${newDiscipline} (${nextStyle}) based in ${locationLabel}. Showcasing original ${newDiscipline} works and connecting with patrons and creative circles on Artist Ocean.`;

        return {
          ...c,
          primaryCategory: newDiscipline,
          categories: [newDiscipline],
          artStyle: nextStyle,
          profileType: 'Individual' as ProfileType,
          bio: restructuredBio,
          professionalServices: '',
          artProfessionalServices: '',
          awards: [],
          bandDetails: undefined,
          collectiveDetails: undefined,
          schoolDetails: undefined,
          organizationDetails: undefined,
          publicFigureDetails: undefined,
          createdBandId: newDiscipline === 'Music' ? c.createdBandId : undefined,
          stats: {
            ...c.stats,
            creationsCount: 0,
          },
        };
      });
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      const changed = updated.find((c) => c.id === profileId);
      if (changed) {
        if (isVerifiedFirebaseUser(auth.currentUser)) {
          void persistProfile(changed, auth.currentUser.uid);
        } else if (getActivePlatformBearerToken()) {
          void aoSocialApi.upsertProfiles({ profiles: [changed] }).catch(() => {});
        }
      }
      return updated;
    });

    setCreations((prev) => {
      const removed = prev.filter((item) => item.creatorId === profileId);
      const remaining = prev.filter((item) => item.creatorId !== profileId);
      safeStorage.setItem('artistocean_creations', JSON.stringify(remaining));
      if (removed.length > 0 && isVerifiedFirebaseUser(auth.currentUser)) {
        removed.forEach((item) => {
          void deleteCreationFromCloud(item.id).catch(() => {});
        });
      }
      return remaining;
    });

    if (currentUser?.profileId === profileId || activeProfile?.id === profileId) {
      setCurrentUser((prev) => (prev ? { ...prev, profileType: 'Individual' } : prev));
    }

    showToast(`Switched discipline to ${newDiscipline}. Basic details retained and profile restructured.`);
  };

  const deleteBand = (bandId: string) => {
    clearPendingSave(bandId);
    removeSetAsideProfiles([bandId]);
    setUnsavedProfiles((prev) => prev.filter((u) => u.profile.id !== bandId));
    setCreators((prev) => {
      const updatedParentIds: string[] = [];
      const updated = prev
        .filter((c) => c.id !== bandId)
        .map((c) => {
          if (c.createdBandId === bandId) {
            updatedParentIds.push(c.id);
            return { ...c, createdBandId: undefined };
          }
          return c;
        });
      safeStorage.setItem('artistocean_creators', JSON.stringify(updated));
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        void deleteProfileFromCloud(bandId).catch((err) => {
          console.error('Cloud band deletion failed:', err);
        });
        updatedParentIds.forEach((parentId) => {
          const parentProfile = updated.find((c) => c.id === parentId);
          if (parentProfile && auth.currentUser) {
            void persistProfile(parentProfile, auth.currentUser.uid);
          }
        });
      }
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

    idsToRemove.forEach((id) => clearPendingSave(id));
    removeSetAsideProfiles(idsToRemove);
    setUnsavedProfiles((prev) => prev.filter((u) => !idsToRemove.has(u.profile.id)));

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
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      idsToRemove.forEach((id) => {
        void deleteProfileFromCloud(id).catch(() => {});
      });
      removedCreationsList.forEach((cr) => {
        void deleteCreationFromCloud(cr.id).catch(() => {});
      });
      removedPostsList.forEach((p) => {
        void deletePostFromCloud(p.id).catch(() => {});
      });
    }
    if (getActivePlatformBearerToken()) {
      void aoSocialApi.deleteProfile(profileId, Array.from(idsToRemove)).catch(() => {});
    }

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

    // Remove alerts belonging to deleted profile
    const nextAlerts = userAlerts.filter(
      (a) => !idsToRemove.has(a.recipientProfileId) && a.recipientUserId !== target.userId
    );
    setUserAlerts(nextAlerts);
    safeStorage.setItem('artistocean_user_alerts', JSON.stringify(nextAlerts));

    // Remove AO Mart listings belonging to deleted profile
    const nextMartItems = martItems.filter((m) => !idsToRemove.has(m.sellerProfileId));
    setMartItems(nextMartItems);
    safeStorage.setItem('artistocean_mart_items', JSON.stringify(nextMartItems));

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
        if (isVerifiedFirebaseUser(auth.currentUser)) {
          const ownerProf = creators.find((c) => c.id === creatorId) || activeProfile || undefined;
          void saveSocialLinkToCloud(newLink, auth.currentUser.uid, ownerProf).catch(() => {});
        }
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
    inviteSchoolProfileId?: string;
    authUserId?: string;
    authProfileId?: string;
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
    const newUserId = data.authUserId || `user-${Date.now()}`;
    const isBandProfile = data.profileType === 'Music Band / Ensemble' || Boolean(data.bandDetails);

    if (isBandProfile) {
      const artistProfileId = data.authProfileId || `creator-artist-${Date.now()}`;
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
        createdAt: new Date().toISOString(),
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
      if (isVerifiedFirebaseUser(auth.currentUser)) {
        const fbUid = auth.currentUser.uid;
        void (async () => {
          try {
            // Save both even if the first fails, so that each one is kept for a retry
            const artistSaved = await persistProfile({ ...artistProfile, userId: fbUid }, fbUid);
            const bandSaved = await persistProfile({ ...bandProfile, userId: fbUid }, fbUid);
            if (!artistSaved || !bandSaved) return;
            await saveCreationToCloud(bandCreation, fbUid);
            await savePostToCloud(welcomePost, fbUid);
          } catch (err) {
            console.error('Cloud onboarding sync error (band):', err);
          }
        })();
      }
      if (getActivePlatformBearerToken()) {
        void aoSocialApi
          .upsertProfiles({
            profiles: [bandProfile, artistProfile],
            creations: [bandCreation],
            posts: [welcomePost],
          })
          .catch(() => {});
      }
      setSelectedCreatorId(bandProfileId);
      setCurrentView('profile');
      showToast(`🎸 Welcome to your Music Band Page, ${enrichedBandDetails.bandName}!`);
      return;
    }

    const newProfileId = data.authProfileId || `creator-${Date.now()}`;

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
      verificationStatus: !data.profileType || data.profileType === 'Individual' ? 'pending' : 'none',
      isFeatured: true,
      joinedAt: new Date().toISOString().split('T')[0],
      stats: {
        followersCount: isBandProfile ? 128 : 1,
        followingCount: 3,
        creationsCount: data.firstCreation ? 1 : (data.collectiveDetails?.portfolioMedia?.length || (isBandProfile ? 2 : 0)),
        profileViews: isBandProfile ? 460 : 14,
      },
    };

    let autoVerifApp: VerificationApplication | undefined;
    if (!data.profileType || data.profileType === 'Individual') {
      autoVerifApp = {
        id: `verif-${Date.now()}`,
        userId: newUserId,
        applicantName: data.name,
        artistName: newProfile.artistName,
        primaryCategory: data.primaryCategory,
        reasons: [`Individual ${data.userType} Onboarding`, 'Verification in Progress (Default Seal)'],
        evidenceNotes: `Registered as Individual (${data.userType}) from ${data.cityVillage || data.locality || ''}, ${data.state || ''}. Awaiting Admin verification to replace Verification in Progress seal with Verified seal.`,
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };
      const verifToAdd = autoVerifApp;
      setVerifications((prev) => {
        const next = [verifToAdd, ...prev];
        safeStorage.setItem('artistocean_verifications', JSON.stringify(next));
        return next;
      });
    }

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

    const isNewProfileArtSchool = isArtSchoolProfile(newProfile);
    const createdSchoolCircle = isNewProfileArtSchool
      ? buildSchoolCircleForCreator(newProfile, [])
      : null;

    const invitedSchoolCreator =
      data.userType === 'Art Student' && data.inviteSchoolProfileId
        ? creators.find((c) => c.id === data.inviteSchoolProfileId && isArtSchoolProfile(c))
        : undefined;
    const invitedSchoolCircleId = invitedSchoolCreator
      ? `school-circle-${invitedSchoolCreator.id}`
      : null;

    const newCircleIds = Array.from(
      new Set([
        ...newRegionalCircles.map((c) => c.id),
        ...(createdSchoolCircle ? [createdSchoolCircle.id] : []),
        ...(invitedSchoolCircleId ? [invitedSchoolCircleId] : []),
      ])
    );

    setCircles((prev) => {
      let next = [...prev];
      const toAdd = newRegionalCircles.filter((rc) => !next.some((c) => c.id === rc.id));
      if (toAdd.length > 0) {
        next = [...toAdd, ...next];
      }
      if (createdSchoolCircle && !next.some((c) => c.id === createdSchoolCircle.id)) {
        next = [createdSchoolCircle, ...next];
      }
      if (invitedSchoolCreator && invitedSchoolCircleId) {
        const idx = next.findIndex(
          (c) =>
            c.id === invitedSchoolCircleId ||
            (c.isSchoolCircle && c.schoolProfileId === invitedSchoolCreator.id)
        );
        if (idx >= 0) {
          const existing = next[idx];
          const updatedIds = Array.from(
            new Set([...(existing.studentProfileIds || []), newProfileId])
          );
          next[idx] = {
            ...existing,
            isSchoolCircle: true,
            schoolProfileId: invitedSchoolCreator.id,
            studentProfileIds: updatedIds,
            memberCount: Math.max(existing.memberCount || 1, 1 + updatedIds.length),
          };
        } else {
          next = [buildSchoolCircleForCreator(invitedSchoolCreator, [newProfileId]), ...next];
        }
      }
      safeStorage.setItem('artistocean_circles', JSON.stringify(next));
      return next;
    });

    setJoinedCircleIds(newCircleIds);
    safeStorage.setItem('artistocean_joined_circles', JSON.stringify(newCircleIds));

    // Persist newly registered user & onboarding content to Cloud Firestore (visible on ALL devices immediately)
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      const fbUid = auth.currentUser.uid;
      void (async () => {
        try {
          if (!(await persistProfile({ ...newProfile, userId: fbUid }, fbUid))) return;
          for (const cr of newCreationsList.slice(0, 5)) {
            await saveCreationToCloud(cr, fbUid);
          }
          for (const s of newSocials.slice(0, 5)) {
            await saveSocialLinkToCloud(s, fbUid);
          }
          const circlesToSync = [...newRegionalCircles.slice(0, 3), ...(createdSchoolCircle ? [createdSchoolCircle] : [])];
          for (const cir of circlesToSync) {
            await saveCircleToCloud(cir, fbUid);
          }
          if (autoVerifApp) {
            await submitVerificationToCloud(autoVerifApp, newProfileId, fbUid);
          }
        } catch (err) {
          console.error('Cloud onboarding sync error:', err);
        }
      })();
    }

    if (getActivePlatformBearerToken()) {
      void aoSocialApi
        .upsertProfiles({
          profiles: [newProfile],
          creations: newCreationsList,
          socialLinks: newSocials,
          networks: newNetworksToAdd,
          circles: [...newRegionalCircles, ...(createdSchoolCircle ? [createdSchoolCircle] : [])],
          verification: autoVerifApp,
        })
        .catch(() => {});
    }

    setSelectedCreatorId(newProfileId);
    setCurrentView(data.userType === 'Art Explorer' ? 'home' : 'profile');
    trackAoEvent('onboarding_completed', {
      module: 'auth',
      userId: newUserId,
      profileId: newProfileId,
      userType: data.userType,
      country: data.country,
      region: data.state,
      city: data.cityVillage,
      entityId: newProfileId,
      metadata: { profileType: data.profileType, primaryCategory: data.primaryCategory },
      immediate: true,
    });
    if (invitedSchoolCreator) {
      const schoolLabel =
        invitedSchoolCreator.schoolDetails?.institutionName ||
        invitedSchoolCreator.artistName ||
        invitedSchoolCreator.name;
      showToast(`Welcome, ${data.artistName || data.name}! Added to ${schoolLabel}'s School Circle.`);
    } else if (createdSchoolCircle) {
      showToast(`Welcome, ${data.artistName || data.name}! Your School Circle has been created.`);
    } else {
      showToast(`Welcome to Artistocean, ${data.artistName || data.name}!`);
    }
  };

  const getSchoolCircleForSchool = (schoolProfileId: string): Circle | undefined => {
    if (!schoolProfileId) return undefined;
    const expectedId = `school-circle-${schoolProfileId}`;
    const found = circles.find(
      (c) => c.id === expectedId || (c.isSchoolCircle && c.schoolProfileId === schoolProfileId)
    );
    if (found) return found;
    const school = creators.find((c) => c.id === schoolProfileId && isArtSchoolProfile(c));
    return school ? buildSchoolCircleForCreator(school, []) : undefined;
  };

  const getSchoolCirclesForStudent = (studentProfileId: string): Circle[] => {
    if (!studentProfileId) return [];
    return circles.filter(
      (c) =>
        Boolean(c.isSchoolCircle || c.id.startsWith('school-circle-')) &&
        Array.isArray(c.studentProfileIds) &&
        c.studentProfileIds.includes(studentProfileId)
    );
  };

  const addStudentToSchoolCircle = (schoolProfileId: string, studentProfileId: string) => {
    if (!schoolProfileId || !studentProfileId) return;
    const school = creators.find((c) => c.id === schoolProfileId && isArtSchoolProfile(c));
    const student = creators.find((c) => c.id === studentProfileId);
    if (!school || !student) {
      showToast('Could not locate school or student profile');
      return;
    }

    const schoolName = school.schoolDetails?.institutionName || school.artistName || school.name;
    const studentName = student.artistName || student.name;
    const expectedId = `school-circle-${school.id}`;
    let alreadyMember = false;

    setCircles((prev) => {
      const next = [...prev];
      const idx = next.findIndex(
        (c) => c.id === expectedId || (c.isSchoolCircle && c.schoolProfileId === school.id)
      );
      if (idx >= 0) {
        const current = next[idx];
        const currentIds = Array.isArray(current.studentProfileIds) ? current.studentProfileIds : [];
        if (currentIds.includes(studentProfileId)) {
          alreadyMember = true;
          return prev;
        }
        const updatedIds = [...currentIds, studentProfileId];
        next[idx] = {
          ...current,
          isSchoolCircle: true,
          schoolProfileId: school.id,
          studentProfileIds: updatedIds,
          memberCount: Math.max((current.memberCount || 1) + 1, 1 + updatedIds.length),
        };
      } else {
        next.unshift(buildSchoolCircleForCreator(school, [studentProfileId]));
      }
      safeStorage.setItem('artistocean_circles', JSON.stringify(next));
      return next;
    });

    if (alreadyMember) {
      showToast(`${studentName} is already in ${schoolName}'s School Circle`);
      return;
    }

    if (activeProfile?.id === studentProfileId && !joinedCircleIds.includes(expectedId)) {
      const nextJoined = [...joinedCircleIds, expectedId];
      setJoinedCircleIds(nextJoined);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(nextJoined));
    }

    showToast(`${studentName} added to ${schoolName}'s School Circle`);
  };

  const removeStudentFromSchoolCircle = (schoolProfileId: string, studentProfileId: string) => {
    if (!schoolProfileId || !studentProfileId) return;
    const school = creators.find((c) => c.id === schoolProfileId);
    const student = creators.find((c) => c.id === studentProfileId);
    const schoolName = school?.schoolDetails?.institutionName || school?.artistName || school?.name || 'School';
    const studentName = student?.artistName || student?.name || 'Student';
    const expectedId = `school-circle-${schoolProfileId}`;

    setCircles((prev) => {
      const next = prev.map((c) => {
        if (c.id !== expectedId && !(c.isSchoolCircle && c.schoolProfileId === schoolProfileId)) {
          return c;
        }
        const remaining = (c.studentProfileIds || []).filter((id) => id !== studentProfileId);
        return {
          ...c,
          studentProfileIds: remaining,
          memberCount: Math.max(1, 1 + remaining.length),
        };
      });
      safeStorage.setItem('artistocean_circles', JSON.stringify(next));
      return next;
    });

    if (activeProfile?.id === studentProfileId && joinedCircleIds.includes(expectedId)) {
      const nextJoined = joinedCircleIds.filter((id) => id !== expectedId);
      setJoinedCircleIds(nextJoined);
      safeStorage.setItem('artistocean_joined_circles', JSON.stringify(nextJoined));
    }

    showToast(`${studentName} removed from ${schoolName}'s School Circle`);
  };

  const getRegionalCirclesForCreator = (creator: CreatorProfile | null): RegionalCircle[] => {
    return getCreatorRegionalCircles(creator);
  };

  const getArtistCreatedBand = (artistId?: string): CreatorProfile | undefined => {
    const targetId = artistId || activeProfile?.id || currentUser?.profileId;
    const targetCreator =
      (targetId ? creators.find((c) => c.id === targetId) : undefined) || activeProfile;
    if (!canHaveBandProfile(targetCreator)) return undefined;

    const targetEmail = targetCreator?.email || activeProfile?.email || currentUser?.email;
    const targetUserId = targetCreator?.userId || currentUser?.id;
    if (!targetId && !targetUserId) return undefined;

    return creators.find((c) =>
      isMusicBandProfile(c) &&
      (
        (targetCreator?.createdBandId && targetCreator.createdBandId === c.id) ||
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
      tier: 'basic',
      verificationStatus: 'none',
      isFeatured: false,
      joinedAt: new Date().toISOString().split('T')[0],
      stats: {
        followersCount: 0,
        followingCount: 0,
        creationsCount: 0,
        profileViews: 0,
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

    const fbUser = auth.currentUser;
    if (isVerifiedFirebaseUser(fbUser)) {
      void (async () => {
        const bandSaved = await persistProfile({ ...newBandProfile, userId: fbUser.uid }, fbUser.uid);
        if (bandSaved && registrantArtist && registrantArtist.userId === fbUser.uid) {
          await persistProfile({ ...registrantArtist, createdBandId: bandId }, fbUser.uid);
        }
      })();
    } else {
      reportUnsavedProfile({ profile: newBandProfile, uid: '', reason: 'signedOut' });
    }
    return newBandProfile;
  };

  const authenticateAdminSession = (admin: PlatformAdminUser) => {
    setAdminSessionUser(admin);
    setIsAdminState(true);
    const adminEmailLower = (admin.email || '').trim().toLowerCase();
    const matchedProfile = creatorsRef.current.find(
      (c) =>
        (admin.id && c.userId === admin.id) ||
        (adminEmailLower && c.email && c.email.trim().toLowerCase() === adminEmailLower)
    );
    setCurrentUser({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      isAdmin: true,
      profileId: matchedProfile?.id || '',
      profileType: matchedProfile?.profileType,
    });
  };

  const signOutAdminSession = async () => {
    setAdminSessionUser(null);
    setIsAdminState(false);
    clearFirebaseAdminState();
    try {
      await aoAuthApi.logoutAdmin();
    } catch {}
    try {
      await signOutFromGoogleCloud();
    } catch {}
    setCurrentUser((prev) => (prev?.isAdmin ? null : prev));
    if (currentView === 'admin') {
      setCurrentView('landing');
    }
  };

  const signInAdminWithGoogle = async (): Promise<{ ok: boolean; error?: string }> => {
    try {
      const fbUser = await signInWithGoogleCloud();
      const allowed = await checkIsFirebaseAdmin(fbUser);
      if (!allowed) {
        clearFirebaseAdminState();
        return {
          ok: false,
          error: `Google account "${fbUser.email || 'unknown'}" is not authorized for Cloud Admin access. Please sign in with ${BOOTSTRAP_ADMIN_EMAIL}.`,
        };
      }
      setVerifiedFirebaseAdminForUid(fbUser.uid);
      setFirebaseUser(fbUser);
      const adminIdentity: PlatformAdminUser = {
        id: fbUser.uid,
        name: fbUser.displayName || 'ArtistOcean Super Admin',
        email: fbUser.email || BOOTSTRAP_ADMIN_EMAIL,
        role: 'admin',
        isAdmin: true,
      };
      setAdminSessionUser(adminIdentity);
      setIsAdminState(true);
      const adminEmailLower = (adminIdentity.email || '').trim().toLowerCase();
      const matchedProfile = creatorsRef.current.find(
        (c) =>
          c.userId === fbUser.uid ||
          (adminEmailLower && c.email && c.email.trim().toLowerCase() === adminEmailLower)
      );
      setCurrentUser({
        id: adminIdentity.id,
        name: adminIdentity.name,
        email: adminIdentity.email,
        isAdmin: true,
        profileId: matchedProfile?.id || '',
        profileType: matchedProfile?.profileType,
        avatar: matchedProfile?.avatar || fbUser.photoURL || undefined,
      });
      showToast('Connected live Cloud Admin Console (Firestore sync active)');
      return { ok: true };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google Admin sign-in was cancelled or failed.';
      return { ok: false, error: msg };
    }
  };

  const signInWithGoogleAccount = async (options?: {
    keepModalOpen?: boolean;
  }): Promise<{
    hasProfile: boolean;
    user: FirebaseUser;
    profile?: CreatorProfile;
    privateData?: { profileId?: string; email?: string; mobileNumber?: string; gender?: string } | null;
    suspended?: boolean;
  } | null> => {
    const fbUser = await signInWithGoogleCloud();
    const isAdminUser = await checkIsFirebaseAdmin(fbUser);
    if (fbUser.uid !== firebaseAdminUidRef.current) {
      if (!isAdminUser) {
        clearFirebaseAdminState();
      }
    }
    setFirebaseUser(fbUser);
    const { profiles, privateData } = await loadOwnedProfiles(fbUser);
    ownerPrivateDataRef.current = privateData;

    if (isAdminUser) {
      setVerifiedFirebaseAdminForUid(fbUser.uid);
      setPlatformAdminToken(`ao-admin-token-${fbUser.uid}`);
      const adminIdentity: PlatformAdminUser = {
        id: fbUser.uid,
        name: fbUser.displayName || 'Ravispalette (ArtistOcean Admin)',
        email: fbUser.email || BOOTSTRAP_ADMIN_EMAIL,
        role: 'admin',
        isAdmin: true,
      };
      setAdminSessionUser(adminIdentity);
      setIsAdminState(true);
    } else {
      setAdminSessionUser(null);
      setIsAdminState(false);
    }

    if (profiles.length > 0) {
      const primary =
        profiles.find((p) => p.id === privateData?.profileId) ||
        profiles.find((p) => p.profileType !== 'Music Band / Ensemble' && !p.bandDetails) ||
        profiles[0];

      if (primary.isSuspended && !isAdminUser) {
        showToast('This account has been suspended by an administrator.');
        return { hasProfile: true, user: fbUser, profile: primary, privateData, suspended: true };
      }

      setCreators((prev) => {
        const byId = new Map(prev.map((c) => [c.id, c]));
        for (const p of profiles) {
          byId.set(p.id, keepLocalDetails(p, byId.get(p.id)));
        }
        return Array.from(byId.values());
      });

      setCurrentUser({
        id: fbUser.uid,
        name: primary.name,
        email: privateData?.email || fbUser.email || '',
        isAdmin: isAdminUser ? true : false,
        profileId: primary.id,
        profileType: primary.profileType,
        avatar: primary.avatar || fbUser.photoURL || undefined,
      });
      setSelectedCreatorId(primary.id);

      if (!options?.keepModalOpen) {
        setActiveModal(null);
        setSelectedCircleId(null);
        setCurrentView('home');
        if (isAdminUser) {
          showToast(`Welcome back, Admin Ravispalette! Cloud Admin Console active.`);
        } else {
          showToast(`Welcome back, ${primary.artistName || primary.name}!`);
        }
      }

      return { hasProfile: true, user: fbUser, profile: primary, privateData };
    }

    if (isAdminUser) {
      setCurrentUser({
        id: fbUser.uid,
        name: fbUser.displayName || 'Ravispalette (ArtistOcean Admin)',
        email: fbUser.email || BOOTSTRAP_ADMIN_EMAIL,
        isAdmin: true,
        profileId: '',
        avatar: fbUser.photoURL || undefined,
      });
      if (!options?.keepModalOpen) {
        setActiveModal(null);
        setSelectedCircleId(null);
        setCurrentView('home');
        showToast(`Welcome back, Admin Ravispalette! Cloud Admin Console active.`);
      }
      return { hasProfile: false, user: fbUser, privateData };
    }

    if (!options?.keepModalOpen) {
      // First-time Google sign-in: open Onboarding prefilled with Google account details
      setActiveModal('onboarding');
      showToast(`Signed in as ${fbUser.displayName || fbUser.email}. Complete your profile to publish live!`);
    }
    return { hasProfile: false, user: fbUser, privateData };
  };

  const syncLinkedPhoneNumber = async (fbUser: FirebaseUser, phoneE164: string): Promise<void> => {
    const verifiedPhone = fbUser.phoneNumber || phoneE164;
    if (!verifiedPhone || !/^\+[1-9]\d{7,14}$/.test(verifiedPhone)) {
      throw new Error('Verified phone number must be in strict E.164 format.');
    }

    setFirebaseUser(auth.currentUser || fbUser);

    const fallbackProfileId =
      ownerPrivateDataRef.current?.profileId ||
      currentUserRef.current?.profileId ||
      creators.find((c) => c.userId === fbUser.uid)?.id;

    await saveVerifiedPhoneToPrivateProfile(fbUser.uid, verifiedPhone, fallbackProfileId);

    ownerPrivateDataRef.current = {
      ...(ownerPrivateDataRef.current || {}),
      profileId: fallbackProfileId || ownerPrivateDataRef.current?.profileId,
      email: ownerPrivateDataRef.current?.email || fbUser.email || undefined,
      mobileNumber: verifiedPhone,
    };

    setCreators((prev) =>
      prev.map((c) =>
        c.userId === fbUser.uid || (fallbackProfileId && c.id === fallbackProfileId)
          ? { ...c, mobileNumber: verifiedPhone }
          : c
      )
    );
  };

  const completeFirebasePhoneSignIn = async (
    fbUser: FirebaseUser
  ): Promise<{ hasProfile: boolean; user: FirebaseUser; suspended?: boolean }> => {
    if (fbUser.uid !== firebaseAdminUidRef.current) {
      clearFirebaseAdminState();
    }
    setFirebaseUser(fbUser);
    const { profiles, privateData } = await loadOwnedProfiles(fbUser);
    ownerPrivateDataRef.current = privateData;

    if (profiles.length > 0) {
      const primary =
        profiles.find((p) => p.id === privateData?.profileId) ||
        profiles.find((p) => p.profileType !== 'Music Band / Ensemble' && !p.bandDetails) ||
        profiles[0];

      if (primary.isSuspended) {
        showToast('This account has been suspended by an administrator.');
        return { hasProfile: true, user: fbUser, suspended: true };
      }

      setCreators((prev) => {
        const byId = new Map(prev.map((c) => [c.id, c]));
        for (const p of profiles) {
          byId.set(p.id, keepLocalDetails(p, byId.get(p.id)));
        }
        return Array.from(byId.values());
      });

      setCurrentUser({
        id: fbUser.uid,
        name: primary.name,
        email: privateData?.email || fbUser.email || '',
        isAdmin: false,
        profileId: primary.id,
        profileType: primary.profileType,
        avatar: primary.avatar || fbUser.photoURL || undefined,
      });
      setSelectedCreatorId(primary.id);
      setAdminSessionUser(null);
      setIsAdminState(false);
      setActiveModal(null);
      setSelectedCircleId(null);
      setCurrentView('home');
      showToast(`Signed in via SMS OTP! Welcome back, ${primary.artistName || primary.name}`);
      return { hasProfile: true, user: fbUser };
    }

    // Strict UID resolution: never match or merge accounts solely by phone number text in public directory
    return { hasProfile: false, user: fbUser };
  };

  const switchUserPersona = (type: 'new' | 'guest') => {
    if (type === 'guest') {
      clearFirebaseAdminState();
      void signOutFromGoogleCloud().catch(() => {});
      void aoAuthApi.logoutUser().catch(() => {});
      void aoAuthApi.logoutAdmin().catch(() => {});
      setCurrentUser(null);
      setAdminSessionUser(null);
      setIsAdminState(false);
      setSelectedCreatorId('');
      setSelectedCircleId(null);
      setCurrentView('landing');
      setActiveModal(null);
      setFollowedCreatorIds([]);
      safeStorage.removeItem('artistocean_followed');
      safeStorage.removeItem('artistocean_current_user');
      showToast('Signed out successfully');
    } else if (type === 'new') {
      setActiveModal('onboarding');
    }
  };

  const loginAsCreator = (creatorId: string) => {
    const target = creators.find((c) => c.id === creatorId);
    if (!target) return;
    if (target.isSuspended) {
      showToast('This account has been suspended by an administrator.');
      return;
    }
    const userAcc: UserAccount = {
      id: target.userId,
      name: target.name,
      email: target.email || '',
      isAdmin: false,
      profileId: target.id,
      profileType: target.profileType,
    };
    setCurrentUser(userAcc);
    if (currentView !== 'profile' || !selectedCreatorId) {
      setSelectedCreatorId(target.id);
    }
    setAdminSessionUser(null);
    setIsAdminState(false);
    setSelectedCircleId(null);
    setCurrentView('home');
    trackAoEvent('user_login', {
      module: 'auth',
      userId: target.userId,
      profileId: target.id,
      userType: target.userType,
      country: target.country,
      region: target.state || target.region,
      city: target.cityVillage || target.locality,
    });
    showToast(`Welcome back, ${target.artistName || target.name}`);
  };

  const loginWithVerifiedAccount = (serverUser: PlatformRegisteredUser) => {
    const matchedCreator = creators.find(
      (c) =>
        c.id === serverUser.profileId ||
        c.userId === serverUser.id ||
        (serverUser.email && c.email?.toLowerCase() === serverUser.email.toLowerCase()) ||
        (serverUser.mobileNumber &&
          c.mobileNumber?.replace(/\D/g, '').slice(-10) === serverUser.mobileNumber)
    );

    if (matchedCreator) {
      if (matchedCreator.isSuspended) {
        showToast('This account has been suspended by an administrator.');
        return;
      }
      loginAsCreator(matchedCreator.id);
      return;
    }

    // Account exists on server even on a fresh browser session; reconstruct minimal profile safely
    const fallbackProfile: CreatorProfile = {
      id: serverUser.profileId,
      userId: serverUser.id,
      name: serverUser.name,
      artistName: serverUser.name,
      email: serverUser.email,
      mobileNumber: serverUser.mobileNumber,
      userType: 'Art Explorer',
      profileType: 'Individual',
      creatorType: 'independent',
      primaryCategory: 'Visual Art',
      categories: ['Visual Art'],
      experienceYears: 0,
      artStyle: '',
      bio: '',
      country: 'India',
      region: '',
      locality: '',
      tier: 'basic',
      verificationStatus: 'none',
      avatar: '',
      coverPhoto: '',
      joinedAt: serverUser.createdAt || new Date().toISOString(),
      stats: {
        followersCount: 0,
        followingCount: 0,
        creationsCount: 0,
        profileViews: 0,
      },
    };
    setCreators((prev) => [fallbackProfile, ...prev]);
    const userAcc: UserAccount = {
      id: serverUser.id,
      name: serverUser.name,
      email: serverUser.email || '',
      isAdmin: false,
      profileId: fallbackProfile.id,
      profileType: 'Individual',
    };
    setCurrentUser(userAcc);
    setSelectedCreatorId(fallbackProfile.id);
    setAdminSessionUser(null);
    setIsAdminState(false);
    setSelectedCircleId(null);
    setCurrentView('home');
    showToast(`Welcome back, ${serverUser.name}`);

    // Hydrate full profile from central server store (fixes signing in from a fresh browser/device)
    void syncFromCentralServer().then((freshCreators) => {
      const pool = freshCreators || socialCreatorsRef.current;
      const hydrated = pool.find(
        (c) =>
          c.id === serverUser.profileId ||
          c.userId === serverUser.id ||
          (serverUser.email && c.email?.toLowerCase() === serverUser.email.toLowerCase()) ||
          (serverUser.mobileNumber &&
            c.mobileNumber?.replace(/\D/g, '').slice(-10) === serverUser.mobileNumber)
      );
      if (hydrated) {
        setSelectedCreatorId(hydrated.id);
        setCurrentUser((prev) =>
          prev && prev.id === serverUser.id
            ? { ...prev, profileId: hydrated.id, profileType: hydrated.profileType, name: hydrated.name }
            : prev
        );
        setSelectedCircleId(null);
        setCurrentView('home');
      }
    });
  };

  const toggleFeatureCreator = (creatorId: string) => {
    if (!isAdmin) return;
    const target = creators.find((c) => c.id === creatorId);
    const nextFeatured = target ? !target.isFeatured : true;
    setCreators((prev) =>
      prev.map((c) => (c.id === creatorId ? { ...c, isFeatured: !c.isFeatured } : c))
    );
    if (isFirebaseAdmin && auth.currentUser?.emailVerified) {
      void adminUpdatePublicProfileInCloud(creatorId, { isFeatured: nextFeatured }).catch((err) => {
        console.error('Failed to update featured status in cloud:', err);
        showToast('Cloud update failed. Check Admin Google sign-in.');
      });
    } else {
      showToast('Saved locally only — connect Cloud Admin (Google) to apply live.');
      return;
    }
    if (getPlatformAdminToken()) {
      void aoSocialApi.adminUpdateProfile(creatorId, { isFeatured: nextFeatured }).catch(() => {});
    }
    showToast('Updated featured status live');
  };

  const toggleSuspendCreator = (creatorId: string) => {
    if (!isAdmin) return;
    const target = creators.find((c) => c.id === creatorId);
    const nextSuspended = target ? !target.isSuspended : true;
    setCreators((prev) =>
      prev.map((c) => (c.id === creatorId ? { ...c, isSuspended: !c.isSuspended } : c))
    );
    if (target) {
      void aoAuthApi
        .setUserSuspensionStatus(target.userId || target.id, nextSuspended ? 'suspended' : 'active')
        .catch(() => {});
      if (isFirebaseAdmin && auth.currentUser?.emailVerified) {
        void adminUpdatePublicProfileInCloud(creatorId, { isSuspended: nextSuspended }).catch((err) => {
          console.error('Failed to update suspension status in cloud:', err);
          showToast('Cloud update failed. Check Admin Google sign-in.');
        });
      } else {
        showToast('Saved locally only — connect Cloud Admin (Google) to apply live.');
        return;
      }
      if (getPlatformAdminToken()) {
        void aoSocialApi.adminUpdateProfile(creatorId, { isSuspended: nextSuspended }).catch(() => {});
      }
    }
    showToast('Updated account status live');
  };

  const deletePost = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void deletePostFromCloud(postId).catch((err) => {
        console.error('Failed to delete post from cloud:', err);
      });
    }
    if (getActivePlatformBearerToken()) {
      void aoSocialApi.deletePost(postId).catch(() => {});
    }
    showToast('Post removed');
  };

  const deleteCircle = (circleId: string) => {
    setCircles((prev) => prev.filter((c) => c.id !== circleId));
    if (isVerifiedFirebaseUser(auth.currentUser)) {
      void deleteCircleFromCloud(circleId).catch((err) => {
        console.error('Failed to delete circle from cloud:', err);
      });
    }
    showToast('Circle removed');
  };

  // =========================================================================
  // REAL-TIME USER-TO-USER DIRECT CHAT (PRIME FEATURE, SERVER-AUTHORITATIVE)
  // =========================================================================
  const viewerProfileId = activeProfile?.id || currentUser?.profileId || '';
  const isViewerPrimeForChat = Boolean(
    currentUser &&
      viewerProfileId &&
      (getPrimeSubscriptionStatus(activeProfile).isEffectivePrime || isAdmin || currentUser.isAdmin)
  );

  const directChatUnreadTotal = directConversations.reduce(
    (sum, conv) => sum + (conv.unreadCount || 0),
    0
  );

  const buildCanonicalDmId = (profileA: string, profileB: string): string => {
    const sorted = [profileA.trim(), profileB.trim()].sort();
    return `dm_${encodeURIComponent(sorted[0])}::${encodeURIComponent(sorted[1])}`;
  };

  const upsertDirectConversation = (
    conv: DirectConversation,
    viewerId: string,
    overrideUnread?: number
  ) => {
    setDirectConversations((prev) => {
      const existingIdx = prev.findIndex((c) => c.id === conv.id);
      const existing = existingIdx >= 0 ? prev[existingIdx] : undefined;
      const computedUnread =
        typeof overrideUnread === 'number'
          ? overrideUnread
          : typeof conv.unreadCount === 'number'
          ? conv.unreadCount
          : existing?.unreadCount || 0;
      const merged: DirectConversation = {
        ...conv,
        unreadCount: computedUnread,
      };
      const next =
        existingIdx >= 0
          ? prev.map((c, idx) => (idx === existingIdx ? merged : c))
          : [merged, ...prev];
      return next.sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    });
  };

  const appendDirectMessageIdempotent = (message: DirectChatMessage) => {
    setDirectMessagesByConv((prev) => {
      const list = prev[message.conversationId] || [];
      if (list.some((m) => m.id === message.id)) {
        return prev;
      }
      return {
        ...prev,
        [message.conversationId]: [...list, message],
      };
    });
  };

  const ensureChatSessionToken = async (): Promise<string | null> => {
    if (!currentUser || !viewerProfileId) return null;
    const profileObj = activeProfile || creators.find((c) => c.id === viewerProfileId);
    const tier: 'basic' | 'prime' = getPrimeSubscriptionStatus(profileObj).isEffectivePrime
      ? 'prime'
      : 'basic';

    try {
      const platformToken = getActivePlatformBearerToken();
      if (!platformToken) return null;
      const res = await fetch('/api/direct-chat/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${platformToken}`,
        },
        body: JSON.stringify({
          profileId: viewerProfileId,
          tier,
          name: profileObj?.name || currentUser.name,
          artistName: profileObj?.artistName || profileObj?.name || currentUser.name,
          avatar: profileObj?.avatar,
          userType: profileObj?.userType || 'Member',
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.token) {
        chatAuthTokenRef.current = data.token;
        chatAuthProfileIdRef.current = viewerProfileId;
        return data.token as string;
      }
    } catch (err) {
      console.error('Failed to establish direct chat session:', err);
    }
    return null;
  };

  const refreshDirectConversations = async () => {
    if (!currentUser || !viewerProfileId || !isViewerPrimeForChat) {
      setDirectConversations([]);
      return;
    }
    const token =
      chatAuthTokenRef.current && chatAuthProfileIdRef.current === viewerProfileId
        ? chatAuthTokenRef.current
        : await ensureChatSessionToken();
    if (!token) return;

    try {
      const res = await fetch('/api/direct-chat/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        if (errData?.code === 'PRIME_REQUIRED') {
          setIsChatOpen(false);
          setPrimeChatPromptOpen(true);
        }
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setDirectConversations(data.conversations);
      }
      if (Array.isArray(data.onlineProfileIds)) {
        setDirectChatOnlineIds(data.onlineProfileIds);
      }
    } catch (err) {
      console.error('Failed to fetch direct conversations:', err);
    }
  };

  const markDirectConversationRead = async (conversationId: string) => {
    if (!conversationId || !currentUser || !viewerProfileId || !isViewerPrimeForChat) return;
    const token =
      chatAuthTokenRef.current && chatAuthProfileIdRef.current === viewerProfileId
        ? chatAuthTokenRef.current
        : await ensureChatSessionToken();
    if (!token) return;

    // Optimistic unread clear
    setDirectConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );

    try {
      await fetch(`/api/direct-chat/conversations/${encodeURIComponent(conversationId)}/read`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Non-fatal
    }
  };

  const selectDirectConversation = async (otherProfileId: string) => {
    if (!otherProfileId || !currentUser || !viewerProfileId) return;
    if (otherProfileId === viewerProfileId) {
      showToast('Select another member to start a direct conversation.');
      return;
    }

    if (!isViewerPrimeForChat) {
      const targetUser = creators.find((c) => c.id === otherProfileId);
      setIsChatOpen(false);
      setPrimeChatPromptTargetName(targetUser?.artistName || targetUser?.name || null);
      setPrimeChatPromptOpen(true);
      return;
    }

    const canonicalId = buildCanonicalDmId(viewerProfileId, otherProfileId);
    setActiveDirectRecipientId(otherProfileId);
    setActiveConversationId(canonicalId);
    setDirectChatError(null);
    setDirectChatLoading(true);

    try {
      const token =
        chatAuthTokenRef.current && chatAuthProfileIdRef.current === viewerProfileId
          ? chatAuthTokenRef.current
          : await ensureChatSessionToken();
      if (!token) {
        setDirectChatError('Unable to establish a secure chat session. Please retry.');
        return;
      }

      const res = await fetch(
        `/api/direct-chat/conversations/with/${encodeURIComponent(otherProfileId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 403) {
        const errData = await res.json().catch(() => ({}));
        setIsChatOpen(false);
        if (errData?.code === 'PRIME_REQUIRED') {
          const targetUser = creators.find((c) => c.id === otherProfileId);
          setPrimeChatPromptTargetName(targetUser?.artistName || targetUser?.name || null);
          setPrimeChatPromptOpen(true);
        } else {
          showToast(errData?.error || 'You do not have access to this conversation.');
        }
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setDirectChatError(errData?.error || 'Could not load conversation history.');
        return;
      }

      const data = await res.json();
      const convId = data.conversationId || canonicalId;
      setActiveConversationId(convId);

      if (data.exists && data.conversation) {
        upsertDirectConversation(data.conversation, viewerProfileId);
        setDirectMessagesByConv((prev) => ({
          ...prev,
          [convId]: Array.isArray(data.messages) ? data.messages : [],
        }));
        if ((data.conversation.unreadCount || 0) > 0) {
          markDirectConversationRead(convId);
        }
      } else {
        setDirectMessagesByConv((prev) => ({
          ...prev,
          [convId]: prev[convId] || [],
        }));
      }
    } catch (err) {
      console.error('Error loading direct conversation:', err);
      setDirectChatError('Network error while opening conversation.');
    } finally {
      setDirectChatLoading(false);
    }
  };

  // Sync authoritative server session & WebSocket whenever active user or Prime tier changes
  useEffect(() => {
    let cancelled = false;
    let reconnectAttempt = 0;

    const cleanupSocket = () => {
      if (chatReconnectTimerRef.current !== null) {
        window.clearTimeout(chatReconnectTimerRef.current);
        chatReconnectTimerRef.current = null;
      }
      if (chatWsRef.current) {
        try {
          chatWsRef.current.onclose = null;
          chatWsRef.current.close();
        } catch {
          // ignore
        }
        chatWsRef.current = null;
      }
    };

    const connectRealtime = async () => {
      cleanupSocket();

      if (!currentUser || !viewerProfileId) {
        chatAuthTokenRef.current = null;
        chatAuthProfileIdRef.current = null;
        setDirectConversations([]);
        setDirectMessagesByConv({});
        setDirectChatOnlineIds([]);
        setActiveDirectRecipientId(null);
        setIsChatOpen(false);
        return;
      }

      const token = await ensureChatSessionToken();
      if (cancelled || !token) return;

      if (!isViewerPrimeForChat) {
        setDirectConversations([]);
        setDirectMessagesByConv({});
        setDirectChatOnlineIds([]);
        if (isChatOpen) {
          setIsChatOpen(false);
          setPrimeChatPromptOpen(true);
        }
        return;
      }

      // Sync existing conversations for this participant
      await refreshDirectConversations();
      if (cancelled) return;

      const openWs = () => {
        if (cancelled || !chatAuthTokenRef.current) return;
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/ws/direct-chat`);
        chatWsRef.current = ws;

        ws.onopen = () => {
          reconnectAttempt = 0;
          ws.send(JSON.stringify({ type: 'auth', token: chatAuthTokenRef.current }));
        };

        ws.onmessage = (event) => {
          let payload: any;
          try {
            payload = JSON.parse(event.data);
          } catch {
            return;
          }

          if (payload.type === 'auth:ok') {
            if (Array.isArray(payload.onlineProfileIds)) {
              setDirectChatOnlineIds(payload.onlineProfileIds);
            }
            // Refresh after reconnect to catch any missed messages
            refreshDirectConversations();
          } else if (payload.type === 'chat:presence') {
            if (Array.isArray(payload.onlineProfileIds)) {
              setDirectChatOnlineIds(payload.onlineProfileIds);
            }
          } else if (payload.type === 'chat:message' && payload.message && payload.conversation) {
            const incomingMsg = payload.message as DirectChatMessage;
            const incomingConv = payload.conversation as DirectConversation;
            // Enforce participant isolation on client too
            if (!incomingConv.participantIds.includes(viewerProfileId)) return;

            appendDirectMessageIdempotent(incomingMsg);

            const isFromSelf = incomingMsg.senderProfileId === viewerProfileId;
            setDirectConversations((prev) => {
              const existing = prev.find((c) => c.id === incomingConv.id);
              const nextUnread = isFromSelf
                ? existing?.unreadCount || 0
                : (existing?.unreadCount || 0) + 1;
              const merged: DirectConversation = {
                ...incomingConv,
                unreadCount: nextUnread,
              };
              const filtered = prev.filter((c) => c.id !== incomingConv.id);
              return [merged, ...filtered].sort(
                (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
              );
            });
          } else if (payload.type === 'chat:read' && payload.conversationId && payload.readerProfileId) {
            const { conversationId, readerProfileId } = payload;
            setDirectMessagesByConv((prev) => {
              const existingMsgs = prev[conversationId];
              if (!existingMsgs) return prev;
              return {
                ...prev,
                [conversationId]: existingMsgs.map((m) =>
                  m.readByProfileIds.includes(readerProfileId)
                    ? m
                    : { ...m, readByProfileIds: [...m.readByProfileIds, readerProfileId] }
                ),
              };
            });
            if (readerProfileId === viewerProfileId) {
              setDirectConversations((prev) =>
                prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
              );
            }
          } else if (payload.type === 'error' && payload.code === 'PRIME_REQUIRED') {
            setIsChatOpen(false);
            setPrimeChatPromptOpen(true);
          }
        };

        ws.onclose = (ev) => {
          if (cancelled) return;
          // Do not retry if server explicitly rejected due to Prime subscription or auth
          if (ev.code === 4001 || ev.code === 4003) return;
          const delay = Math.min(1500 * Math.pow(2, reconnectAttempt), 10000);
          reconnectAttempt += 1;
          chatReconnectTimerRef.current = window.setTimeout(openWs, delay);
        };
      };

      openWs();
    };

    connectRealtime();

    return () => {
      cancelled = true;
      cleanupSocket();
    };
  }, [viewerProfileId, activeProfile?.tier, isAdmin, currentUser?.id, currentUser?.isAdmin]);

  const closePrimeChatPrompt = () => {
    setPrimeChatPromptOpen(false);
    setPrimeChatPromptTargetName(null);
  };

  const openDirectChatInbox = () => {
    if (!currentUser || !viewerProfileId) {
      setActiveModal('login');
      showToast('Please sign in to access Direct Chat.');
      return;
    }
    if (!isViewerPrimeForChat) {
      setPrimeChatPromptTargetName(null);
      setPrimeChatPromptOpen(true);
      showToast('Prime Subscription Required: Upgrade to Prime to use Direct Chat.');
      return;
    }
    setDirectChatError(null);
    setIsChatOpen(true);
    refreshDirectConversations();
  };

  const openDirectChatWithUser = (targetProfileId: string) => {
    if (!currentUser || !viewerProfileId) {
      setActiveModal('login');
      showToast('Please sign in to chat directly with members.');
      return;
    }
    if (!isViewerPrimeForChat) {
      const targetUser = creators.find((c) => c.id === targetProfileId);
      setPrimeChatPromptTargetName(targetUser?.artistName || targetUser?.name || null);
      setPrimeChatPromptOpen(true);
      showToast('Prime Subscription Required: Upgrade to Prime to initiate or participate in chats.');
      return;
    }
    if (!targetProfileId || targetProfileId === viewerProfileId) {
      openDirectChatInbox();
      return;
    }

    setDirectChatError(null);
    setIsChatOpen(true);
    selectDirectConversation(targetProfileId);
  };

  const sendDirectMessage = async (recipientProfileId: string, text: string): Promise<boolean> => {
    const cleanText = text.trim();
    if (!cleanText || !currentUser || !viewerProfileId) return false;

    if (!isViewerPrimeForChat) {
      const targetUser = creators.find((c) => c.id === recipientProfileId);
      setIsChatOpen(false);
      setPrimeChatPromptTargetName(targetUser?.artistName || targetUser?.name || null);
      setPrimeChatPromptOpen(true);
      return false;
    }

    if (recipientProfileId === viewerProfileId) {
      setDirectChatError('You cannot send a direct message to yourself.');
      return false;
    }

    setDirectChatSending(true);
    setDirectChatError(null);

    try {
      const token =
        chatAuthTokenRef.current && chatAuthProfileIdRef.current === viewerProfileId
          ? chatAuthTokenRef.current
          : await ensureChatSessionToken();

      if (!token) {
        setDirectChatError('Could not authenticate your chat session. Please try again.');
        return false;
      }

      const recipientObj = creators.find((c) => c.id === recipientProfileId);

      const res = await fetch('/api/direct-chat/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          recipientProfileId,
          text: cleanText,
          recipientMeta: recipientObj
            ? {
                name: recipientObj.name,
                artistName: recipientObj.artistName || recipientObj.name,
                avatar: recipientObj.avatar,
                userType: recipientObj.userType || 'Member',
                tier: recipientObj.tier || 'basic',
              }
            : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 403) {
        if (data?.code === 'PRIME_REQUIRED') {
          setIsChatOpen(false);
          setPrimeChatPromptTargetName(recipientObj?.artistName || recipientObj?.name || null);
          setPrimeChatPromptOpen(true);
        } else {
          setDirectChatError(data?.error || 'You do not have permission to send messages here.');
        }
        return false;
      }

      if (!res.ok) {
        setDirectChatError(data?.error || 'Failed to send message. Please try again.');
        return false;
      }

      if (data.conversation && data.message) {
        setActiveConversationId(data.conversation.id);
        upsertDirectConversation(data.conversation, viewerProfileId, 0);
        appendDirectMessageIdempotent(data.message);
      }

      trackAoEvent('chat_message_sent', {
        module: 'direct_chat',
        entityId: data.conversation?.id,
      });
      return true;
    } catch (err) {
      console.error('Error sending direct message:', err);
      setDirectChatError('Network error while sending message.');
      return false;
    } finally {
      setDirectChatSending(false);
    }
  };

  const openChatWithCreator = (creatorId: string) => {
    openDirectChatWithUser(creatorId);
  };

  const openChatWithAdmin = () => {
    openDirectChatInbox();
  };

  const sendChatMessage = async (conversationId: string, text: string) => {
    if (activeDirectRecipientId) {
      await sendDirectMessage(activeDirectRecipientId, text);
    } else if (conversationId && conversationId !== 'admin') {
      await sendDirectMessage(conversationId, text);
    }
  };

  const deleteAllUserData = () => {
    safeStorage.clear();
    try {
      sessionStorage.clear();
    } catch {}
    safeStorage.setItem('artistocean_empty_state_v11', 'true');
    safeStorage.setItem('artistocean_demo_pack_v1', 'skipped');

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
    setUserAlerts([]);
    setPlatformFeedback([]);
    setAwardNominations([]);
    setMartItems([]);
    setMartCart([]);
    setMartOrders([]);
    setIsChatOpen(false);
    setSelectedCreatorId('');
    setSelectedCircleId(null);
    setSelectedCreation(null);
    setActiveModal(null);
    setCurrentView('landing');
    setIsAdmin(false);

    showToast('🗑️ All users deleted! Application reset to empty state.');
  };

  const resetToDefaults = () => {
    deleteAllUserData();
  };

  // Art School Image Gallery Categories (Admin-managed & persisted)
  const [schoolGalleryCategories, setSchoolGalleryCategories] = useState<
    ArtSchoolGalleryCategory[]
  >(() => {
    const saved = safeStorage.getItem('artistocean_school_gallery_categories_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
            .map((cat: ArtSchoolGalleryCategory, idx: number) => ({
              id: cat.id || `cat-${idx}-${Date.now()}`,
              name: String(cat.name || '').trim(),
              description: cat.description ? String(cat.description) : undefined,
              isActive: cat.isActive !== false,
              sortOrder: typeof cat.sortOrder === 'number' ? cat.sortOrder : idx,
            }))
            .filter((cat: ArtSchoolGalleryCategory) => Boolean(cat.name))
            .sort((a: ArtSchoolGalleryCategory, b: ArtSchoolGalleryCategory) => a.sortOrder - b.sortOrder);
        }
      } catch {}
    }
    return DEFAULT_SCHOOL_GALLERY_CATEGORIES;
  });

  useEffect(() => {
    safeStorage.setItem(
      'artistocean_school_gallery_categories_v1',
      JSON.stringify(schoolGalleryCategories)
    );
  }, [schoolGalleryCategories]);

  const addSchoolGalleryCategory = (
    name: string,
    description?: string
  ): ArtSchoolGalleryCategory | null => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Please enter a category name.');
      return null;
    }
    const exists = schoolGalleryCategories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      showToast(`Category "${trimmed}" already exists.`);
      return null;
    }
    const nextCat: ArtSchoolGalleryCategory = {
      id: `cat-${trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      name: trimmed,
      description: description?.trim() || undefined,
      isActive: true,
      sortOrder: schoolGalleryCategories.length,
    };
    setSchoolGalleryCategories((prev) => [...prev, nextCat]);
    showToast(`Added gallery category "${trimmed}".`);
    return nextCat;
  };

  const updateSchoolGalleryCategory = (
    id: string,
    updates: Partial<Omit<ArtSchoolGalleryCategory, 'id'>>
  ) => {
    const existing = schoolGalleryCategories.find((c) => c.id === id);
    if (!existing) return;

    const nextName = updates.name !== undefined ? updates.name.trim() : existing.name;
    if (!nextName) {
      showToast('Category name cannot be empty.');
      return;
    }
    const duplicate = schoolGalleryCategories.some(
      (c) => c.id !== id && c.name.toLowerCase() === nextName.toLowerCase()
    );
    if (duplicate) {
      showToast(`Another category named "${nextName}" already exists.`);
      return;
    }

    setSchoolGalleryCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              ...updates,
              name: nextName,
              description:
                updates.description !== undefined
                  ? updates.description.trim() || undefined
                  : c.description,
            }
          : c
      )
    );

    // If renamed, cascade updated label to Art School gallery images using the old name
    if (nextName !== existing.name) {
      setCreators((prev) => {
        let changed = false;
        const nextList = prev.map((creator) => {
          const imgs = creator.schoolDetails?.galleryImages || creator.galleryImages;
          if (!Array.isArray(imgs) || imgs.length === 0) return creator;
          const hasMatch = imgs.some((img) => img.category === existing.name);
          if (!hasMatch) return creator;
          changed = true;
          const updatedImgs = imgs.map((img) =>
            img.category === existing.name ? { ...img, category: nextName } : img
          );
          return {
            ...creator,
            galleryImages: updatedImgs,
            ...(creator.schoolDetails
              ? {
                  schoolDetails: {
                    ...creator.schoolDetails,
                    galleryImages: updatedImgs,
                  },
                }
              : {}),
          };
        });
        if (changed) {
          safeStorage.setItem('artistocean_creators', JSON.stringify(nextList));
        }
        return changed ? nextList : prev;
      });
    }
    showToast(`Updated gallery category "${nextName}".`);
  };

  const deleteSchoolGalleryCategory = (id: string) => {
    const existing = schoolGalleryCategories.find((c) => c.id === id);
    if (!existing) return;
    if (schoolGalleryCategories.length <= 1) {
      showToast('At least one gallery category must remain active.');
      return;
    }
    setSchoolGalleryCategories((prev) =>
      prev
        .filter((c) => c.id !== id)
        .map((c, idx) => ({ ...c, sortOrder: idx }))
    );
    showToast(`Removed gallery category "${existing.name}".`);
  };

  const reorderSchoolGalleryCategory = (id: string, direction: 'up' | 'down') => {
    setSchoolGalleryCategories((prev) => {
      const idx = prev.findIndex((c) => c.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy.map((c, i) => ({ ...c, sortOrder: i }));
    });
  };

  const resetSchoolGalleryCategories = () => {
    setSchoolGalleryCategories(DEFAULT_SCHOOL_GALLERY_CATEGORIES);
    showToast('Restored default Art School gallery categories.');
  };

  const isArtExplorer =
    activeProfile?.userType === 'Art Explorer' ||
    creators.find((c) => c.id === currentUser?.profileId)?.userType === 'Art Explorer' ||
    (!currentUser && creators.find((c) => c.id === selectedCreatorId)?.userType === 'Art Explorer') ||
    false;

  const loggedInArtExplorer = Boolean(
    currentUser &&
      !currentUser.isAdmin &&
      (creators.find((c) => c.id === currentUser.profileId) ||
        creators.find((c) => c.userId === currentUser.id))?.userType === 'Art Explorer'
  );

  // Redirect newly authenticated or session-restored users (all roles/account types) from landing page to AO Wall
  const prevAuthenticatedUserIdRef = useRef<string | null>(null);
  useEffect(() => {
    const nextUserId = currentUser?.id || null;
    const justAuthenticated = Boolean(nextUserId && prevAuthenticatedUserIdRef.current !== nextUserId);
    prevAuthenticatedUserIdRef.current = nextUserId;

    if ((justAuthenticated || loggedInArtExplorer) && currentView === 'landing') {
      setSelectedCircleId(null);
      setCurrentView('home');
    }
  }, [currentUser?.id, loggedInArtExplorer, currentView]);

  // Global Analytics: lifecycle listeners, actor context sync, page_view tracking, and debounced platform snapshot sync
  useEffect(() => {
    initGlobalAnalyticsListeners();
  }, []);

  useEffect(() => {
    setAnalyticsActorContext({
      userId: currentUser?.id,
      profileId: activeProfile?.id || currentUser?.profileId,
      userType: activeProfile?.userType,
      country: activeProfile?.country,
      region: activeProfile?.state || activeProfile?.region,
      city: activeProfile?.cityVillage || activeProfile?.locality,
    });
  }, [currentUser, activeProfile]);

  useEffect(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname || '/' : `/${currentView}`;
    trackAoEvent(currentView === 'art-encyclopedia' ? 'artopedia_page_viewed' : 'page_view', {
      module: currentView,
      entityId: path,
    });
  }, [currentView]);

  // Lazily hydrate post comments only when viewing a feed/profile/circle that displays posts
  const hydratedCommentCountsRef = useRef<Map<string, number>>(new Map());
  useEffect(() => {
    const isPostsView =
      currentView === 'home' ||
      currentView === 'profile' ||
      currentView === 'circles' ||
      currentView === 'circle-detail';
    if (!isPostsView || posts.length === 0) return;

    const postsNeedingComments = posts
      .filter((p) => {
        if (!p.commentsCount || p.commentsCount <= 0) return false;
        const alreadyFetchedForCount = hydratedCommentCountsRef.current.get(p.id);
        return alreadyFetchedForCount === undefined || alreadyFetchedForCount < p.commentsCount;
      })
      .slice(0, 15);

    if (postsNeedingComments.length === 0) return;

    let cancelled = false;
    postsNeedingComments.forEach((p) => {
      hydratedCommentCountsRef.current.set(p.id, p.commentsCount);
    });

    void Promise.all(
      postsNeedingComments.map(async (p) => {
        try {
          const comments = await fetchPostCommentsFromCloud(p.id);
          return { postId: p.id, comments };
        } catch {
          return null;
        }
      })
    ).then((results) => {
      if (cancelled) return;
      const byPostId = new Map<string, Post['comments']>();
      for (const item of results) {
        if (item && item.comments.length > 0) {
          byPostId.set(item.postId, item.comments);
        }
      }
      if (byPostId.size === 0) return;
      setPosts((prev) =>
        prev.map((p) => {
          const fetched = byPostId.get(p.id);
          if (!fetched) return p;
          return {
            ...p,
            comments: fetched,
            commentsCount: Math.max(p.commentsCount, fetched.length),
          };
        })
      );
    });

    return () => {
      cancelled = true;
    };
  }, [currentView, posts]);

  useEffect(() => {
    if (!isAdmin) return;
    const timer = setTimeout(() => {
      void syncPlatformSnapshotToAnalytics({
        creators,
        creations,
        posts,
        circles,
        verifications,
        events,
        martItems,
        martOrders,
        primeCoupons,
        platformFeedback,
        awardNominations,
        deletedProfiles,
        userAlertsCount: userAlerts.length,
        pushNotificationsCount: pushNotifications.length,
        socialLinks,
      });
    }, 4000);
    return () => clearTimeout(timer);
  }, [
    isAdmin,
    creators,
    creations,
    posts,
    circles,
    verifications,
    events,
    martItems,
    martOrders,
    primeCoupons,
    platformFeedback,
    awardNominations,
    deletedProfiles,
    userAlerts.length,
    pushNotifications.length,
    socialLinks,
  ]);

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
        goBack,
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
        addEvent,
        updateEvent,
        deleteEvent,
        duplicateEvent,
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
        isProfileOwnedByCurrentUser,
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
        primeCoupons,
        createPrimeCoupon,
        updatePrimeCoupon,
        deletePrimeCoupon,
        basicUpgradePrice,
        basicUpgradeCouponCode,
        isBasicUpgradeOfferActive,
        updateBasicUpgradeSettings,
        validatePrimeCoupon,
        redeemPrimeCoupon,
        updateCreatorProfile,
        switchArtStudentToProfessionalArtist,
        switchArtExplorerRole,
        switchCreatorDiscipline,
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
        getSchoolCircleForSchool,
        getSchoolCirclesForStudent,
        addStudentToSchoolCircle,
        removeStudentFromSchoolCircle,
        getCreatorNetworks,
        getRegionalCirclesForCreator,
        resetToDefaults,
        deleteAllUserData,
        loginAsCreator,
        loginWithVerifiedAccount,
        firebaseUser,
        firebaseAuthReady,
        isFirebaseAdmin,
        unsavedProfiles,
        retryUnsavedProfile,
        dismissUnsavedProfile,
        loadOwnedProfiles,
        signInWithGoogleAccount,
        completeFirebasePhoneSignIn,
        syncLinkedPhoneNumber,
        signInAdminWithGoogle,
        authenticateAdminSession,
        signOutAdminSession,
        adminSessionUser,
        isChatOpen,
        setIsChatOpen,
        activeConversationId,
        setActiveConversationId,
        chatMessages,
        isChatLoading,
        openChatWithCreator,
        openChatWithAdmin,
        sendChatMessage,
        isViewerPrimeForChat,
        directConversations,
        directMessagesByConv,
        activeDirectRecipientId,
        setActiveDirectRecipientId,
        directChatOnlineIds,
        directChatUnreadTotal,
        directChatLoading,
        directChatSending,
        directChatError,
        primeChatPromptOpen,
        primeChatPromptTargetName,
        closePrimeChatPrompt,
        openDirectChatInbox,
        openDirectChatWithUser,
        selectDirectConversation,
        sendDirectMessage,
        markDirectConversationRead,
        refreshDirectConversations,
        wallSearchQuery,
        setWallSearchQuery,
        currentLanguage,
        setLanguage,
        t,
        pushNotifications,
        addPushNotification,
        removePushNotification,
        clearAllPushNotifications,
        userAlerts,
        activeUserAlerts,
        unreadAlertsCount,
        publishUserAlert,
        markAlertAsRead,
        markAlertAsUnread,
        markAllAlertsAsRead,
        deleteUserAlert,
        restoreUserAlert,
        permanentlyDeleteUserAlert,
        platformFeedback,
        submitPlatformFeedback,
        updatePlatformFeedbackStatus,
        deletePlatformFeedback,
        awardNominations,
        submitAwardNomination,
        updateAwardNominationStatus,
        deleteAwardNomination,
        newsArticles,
        selectedNewsArticleId,
        setSelectedNewsArticleId,
        openNewsRoom,
        publishNewsArticle,
        updateNewsArticle,
        deleteNewsArticle,
        awardPastEvents,
        publishAwardPastEvent,
        updateAwardPastEvent,
        deleteAwardPastEvent,
        awardKidsEvents,
        publishAwardKidsEvent,
        updateAwardKidsEvent,
        deleteAwardKidsEvent,
        awardPanelContacts,
        submitAwardPanelContact,
        updateAwardPanelContactStatus,
        deleteAwardPanelContact,
        martItems,
        martCart,
        martOrders,
        martCartCount,
        shouldOpenMartCart,
        setShouldOpenMartCart,
        openAOMartCart,
        pendingMartItemId,
        setPendingMartItemId,
        pendingMartSellerId,
        setPendingMartSellerId,
        openAOMartProduct,
        openAOMartStorefront,
        openAOMartFromMainMenu,
        addMartItem,
        updateMartItem,
        deleteMartItem,
        addToMartCart,
        updateMartCartQuantity,
        removeFromMartCart,
        clearMartCart,
        placeMartOrder,
        updateMartOrderItemStatus,
        submitMartEnquiry,
        schoolGalleryCategories,
        addSchoolGalleryCategory,
        updateSchoolGalleryCategory,
        deleteSchoolGalleryCategory,
        reorderSchoolGalleryCategory,
        resetSchoolGalleryCategories,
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
