export type CreatorTier = 'basic' | 'prime';
export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type CreatorType = 'independent' | 'group';

export type UserType = 'Art Explorer' | 'Art Student' | 'Professional Artist';

export type ProfileType =
  | 'Individual'
  | 'Music Band / Ensemble'
  | 'Collective / Troupe'
  | 'Art School'
  | 'Organization'
  | 'Institution'
  | 'Public Figure'
  | 'Band / Group'
  | 'Art Group';

export type CreativeCategory =
  | 'Music'
  | 'Visual Art'
  | 'Photography'
  | 'Writing'
  | 'Dance'
  | 'Film'
  | 'Makup Artist'
  | 'Cheff'
  | 'Digital/IT'
  | 'Content Creator'
  | 'Theatre'
  | 'Craft'
  | 'Design'
  | 'Other';

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'x'
  | 'youtube'
  | 'spotify'
  | 'behance'
  | 'soundcloud'
  | 'pinterest'
  | 'threads'
  | 'github'
  | 'artstation'
  | 'dribbble'
  | 'tiktok'
  | 'whatsapp'
  | 'telegram'
  | 'website'
  | 'other';

export interface SocialLink {
  id: string;
  creatorId: string;
  platform: SocialPlatform;
  url: string;
  label?: string;
  handle?: string;
  connectedAt?: string;
}

export interface Creation {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: 'image' | 'audio' | 'video' | 'text';
  category: CreativeCategory;
  style: string;
  year: number;
  externalUrl?: string;
  createdAt: string;
  likesCount: number;
  featured?: boolean;
  images?: string[];
  articleBody?: string;
  albumName?: string;
  albumCover?: string;
  duration?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
  circleId?: string;
  circleName?: string;
  trackNumber?: number;
  audioUrl?: string;
  dimensions?: string;
  medium?: string;
  artworkType?: 'Painting' | 'Sculpture' | 'Sketching' | 'Other';
  // Photography specific fields (Individual entry vs Gallery entry)
  photoEntryType?: 'individual' | 'gallery';
  concept?: string;
  galleryPhotos?: string[];
  camera?: string;
  lens?: string;
  focalLength?: string;
  aperture?: string;
  shutterSpeed?: string;
  iso?: string;
  lighting?: string;
  location?: string;
  // Writing specific fields
  writingType?: 'Poetry' | 'Prose' | 'Essay' | 'Short Story' | 'Screenplay' | 'Flash Fiction' | 'Article' | 'Other';
  content?: string;
  readingTimeMinutes?: number;
  wordCount?: number;
  language?: string;
  excerpt?: string;
  publishedIn?: string;
  manuscriptUrl?: string;
  // Publication specific fields (Physical Book vs Online)
  isPublication?: boolean;
  publicationType?: 'Physical Book' | 'Online';
  purchaseLink1?: string;
  purchaseLabel1?: string;
  purchaseLink2?: string;
  purchaseLabel2?: string;
  isbn?: string;
  publisher?: string;
  // Dance Event specific fields
  isDanceEvent?: boolean;
  danceStyle?: string;
  eventName?: string;
  eventDate?: string;
  eventTime?: string;
  venue?: string;
  shareableLink?: string;
  ticketLink?: string;
  eventPhotos?: string[];
  // Film Project specific fields (Artist Type, Artist Name, Project Type, Project Name, Project Images)
  isFilmProject?: boolean;
  artistType?: string;
  artistNameCredit?: string;
  projectType?: string;
  projectName?: string;
  projectPhotos?: string[];
  trailerUrl?: string;
  runtime?: string;
  laurels?: string;
  // Makup Artist Showcase specific fields (Artist Name, Event type, Event Month & Year, Makup To, Images, Makup Description 600 letters)
  isMakeupShowcase?: boolean;
  makeupArtistName?: string;
  makeupEventType?: 'Public Event' | 'Wedding Event';
  makeupEventMonth?: string;
  makeupEventYear?: string;
  makeupEventMonthYear?: string;
  makeupTo?: 'Model' | 'Bride' | 'Groom';
  makeupPhotos?: string[];
  makeupDescription?: string;
  // Cheff Showcase specific fields (Cheff Name, Select type: Restaurant or Event, Event if any, Event Name, Special Recipes Name, Recipes Images, Event Images)
  isCheffShowcase?: boolean;
  cheffName?: string;
  cheffShowcaseType?: 'Restaurant' | 'Event';
  restaurantName?: string;
  hasCheffEvent?: boolean;
  cheffEventName?: string;
  specialRecipesName?: string;
  recipesImages?: string[];
  cheffEventImages?: string[];
  cuisineStyle?: string;
  // Digital/IT Showcase specific fields (Select type, Description, Upload Images, Year of creation, Recognition if any)
  isDigitalITShowcase?: boolean;
  digitalITType?: string;
  digitalDescription?: string;
  digitalImages?: string[];
  digitalYear?: string;
  digitalRecognition?: string;
  // Content Creator Showcase specific fields (Content Category, Primary platform, Topics/Niche, Channel Link, Content Link, Discription)
  isContentCreatorShowcase?: boolean;
  contentCategory?: string;
  primaryPlatform?: string;
  topicsNiche?: string;
  channelLink?: string;
  contentLink?: string;
  contentDescription?: string;
  // Theatre Showcase specific fields (Crew Type, Event Name, Drama Name, Drama Images, Drama Discription, Held Location, Held Month and Year)
  isTheatreShowcase?: boolean;
  crewType?: string;
  theatreEventName?: string;
  dramaName?: string;
  dramaImages?: string[];
  dramaDescription?: string;
  heldLocation?: string;
  heldMonth?: string;
  heldYear?: string;
  heldMonthYear?: string;
  // Craft Showcase specific fields (Main Craft Category, Craft Name, Craft Images, Craft Material, Craft Discription)
  isCraftShowcase?: boolean;
  craftCategory?: string;
  craftName?: string;
  craftImages?: string[];
  craftMaterial?: string;
  craftDescription?: string;
  // Design Showcase specific fields (Design Sub Category, Upload one or more images, Name of Design, Design Discription)
  isDesignShowcase?: boolean;
  designSubCategory?: string;
  designImages?: string[];
  designName?: string;
  designDescription?: string;
  // Other Showcase specific fields (Profile Art Style, Artwork /Creation Name, Images to upload, Creation Discription)
  isOtherShowcase?: boolean;
  profileArtStyle?: string;
  otherCreationName?: string;
  otherImages?: string[];
  otherDescription?: string;
  // Unified "My Showcase" Publishing System fields
  content_type?: ShowcaseContentType;
  publishStatus?: ShowcasePublishStatus;
  artistDiscipline?: string;
  updatedAt?: string;
  mediaGallery?: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
  articleContent?: string;
  projectDetails?: string;
  projectLink?: string;
  instructions?: string;
  pricing?: string;
  posterUrl?: string;
  // Universal Media Link, Upload & Preview System fields
  media_source_type?: ShowcaseMediaSourceType;
  external_url?: string;
  platform?: ShowcaseMediaPlatform;
  media_type?: ShowcaseExternalMediaKind;
  embed_url?: string;
  thumbnail_url?: string;
  external_title?: string;
  external_description?: string;
  media_metadata?: ShowcaseMediaMetadata;
  external_links?: ShowcaseExternalLinkItem[];
}

export type ShowcaseMediaSourceType = 'upload' | 'external_link';

export type ShowcaseMediaPlatform =
  | 'Spotify'
  | 'YouTube Music'
  | 'SoundCloud'
  | 'Apple Music'
  | 'Amazon Music'
  | 'YouTube'
  | 'YouTube Shorts'
  | 'Vimeo'
  | 'Instagram'
  | 'Behance'
  | 'Dribbble'
  | 'Medium'
  | 'Website';

export type ShowcaseExternalMediaKind = 'video' | 'audio' | 'image' | 'article' | 'link';

export interface ShowcaseMediaMetadata {
  provider?: string;
  authorName?: string;
  siteName?: string;
  domain?: string;
  faviconUrl?: string;
  canEmbed?: boolean;
  fetchedAt?: string;
}

export interface ShowcaseExternalLinkItem {
  id: string;
  platform: ShowcaseMediaPlatform;
  external_url: string;
  media_type: ShowcaseExternalMediaKind;
  embed_url?: string;
  can_embed?: boolean;
  thumbnail_url?: string;
  favicon_url?: string;
  display_title: string;
  external_description?: string;
  media_metadata?: ShowcaseMediaMetadata;
}

export type ShowcaseContentType =
  | 'Artwork / Creative Work'
  | 'Photo Gallery'
  | 'Video / Reel'
  | 'Music / Audio'
  | 'Article / Story'
  | 'Project / Portfolio'
  | 'Tutorial / Behind the Scenes'
  | 'Event / Exhibition'
  | 'Product / Service';

export type ShowcasePublishStatus = 'draft' | 'published';

export interface PostComment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  creatorId: string;
  text: string;
  mediaUrl?: string;
  creationId?: string;
  createdAt: string;
  likesCount: number;
  commentsCount: number;
  reachCount?: number;
  comments?: PostComment[];
  postType?: 'artist' | 'collective' | 'institution' | 'creation' | 'event' | 'announcement';
  isTrending?: boolean;
  category?: CreativeCategory | string;
  circleId?: string;
  circleName?: string;
  state?: string;
  district?: string;
  eventDetails?: {
    title: string;
    venue: string;
    date: string;
    time: string;
    city: string;
    ticketInfo?: string;
  };
}

export interface ArtistAward {
  id: string;
  awardName: string;
  awardedYear: string;
  awardPhotos: string[];
  awardGrantedYear: string;
  awardDescription: string;
  createdAt?: string;
}

export interface BandMember {
  id: string;
  name: string;
  role: string;
  instrument: string;
  avatar?: string;
  isFounder?: boolean;
}

export interface BandRelease {
  id: string;
  title: string;
  releaseType: 'Single' | 'EP' | 'Album' | 'Live Session';
  year: string;
  duration: string;
  coverUrl: string;
  streamUrl?: string;
  featured?: boolean;
}

export interface BandPerformance {
  id: string;
  eventName: string;
  date: string;
  place: string;
  description: string;
  images: string[];
}

export interface BandProfileDetails {
  registrantId?: string;
  registrantName: string;
  registrantEmail: string;
  registrantAvatar?: string;
  registrantGender?: string;
  bandName: string;
  bandEmail: string;
  bandWebsite: string;
  bandLogo: string;
  bandBanner?: string;
  bandType: 'Band' | 'Choir' | 'Orchestra' | 'Instrumental Ensemble' | 'Other';
  bandTypeOther?: string;
  shortIntro: string;
  yearEstablished?: string;
  primaryGenre: string;
  subgenre?: string;
  languagesPerformed: string[];
  musicStyles: string[];
  availableForLive: boolean;
  members?: BandMember[];
  bandArtistIds?: string[];
  performances?: BandPerformance[];
  releases?: BandRelease[];
  upcomingShows?: {
    id: string;
    title: string;
    date: string;
    time?: string;
    venue: string;
    city: string;
    description?: string;
    status: 'Confirmed' | 'Open Booking' | 'Sold Out';
  }[];
  technicalRider?: {
    stageSize: string;
    soundSystem: string;
    backlineNotes: string;
    hospitalityNotes: string;
  };
}

export interface CollectiveProfileDetails {
  collectiveName: string;
  alternativeName?: string;
  publicEmail: string;
  contactPerson: string;
  contactPersonRole: string;
  contactPhone: string;
  aboutCollective: string;
  yearEstablished?: string;
  website?: string;
  groupPortrait?: string;
  primaryDiscipline: string;
  secondaryDisciplines: string[];
  artForms: string[];
  performanceCategories: string[];
  languagesPerformed: string[];
  performanceFormats: string[];
  groupSize: string;
  experienceRange?: string;
  portfolioMedia?: {
    id: string;
    name: string;
    url: string;
    mediaType: 'image' | 'video' | 'audio';
  }[];
  portfolioUrl?: string;
}

export interface ArtSchoolHeroBanner {
  kicker?: string;
  heading?: string;
  description?: string;
  images?: string[];
  themeColor?: string;
  updatedAt?: string;
}

export interface ArtSchoolCourse {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  minAge: number;
  maxAge: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArtSchoolGalleryCategory {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ArtSchoolGalleryImage {
  id: string;
  schoolProfileId: string;
  title: string;
  description?: string;
  category: string;
  imageUrl: string;
  aspectRatio?: 'landscape' | 'portrait' | 'square';
  isPublished: boolean;
  sortOrder: number;
  uploadedAt: string;
  updatedAt: string;
}

export interface ArtSchoolProfileDetails {
  institutionName: string;
  institutionShortName?: string;
  institutionType: string;
  institutionTypeOther?: string;
  officialEmail: string;
  contactPersonName: string;
  designation: string;
  contactPhone: string;
  aboutInstitution: string;
  yearEstablished?: string;
  website?: string;
  institutionLogo?: string;
  primaryDiscipline: CreativeCategory;
  primaryDisciplineOther?: string;
  secondaryDisciplines: CreativeCategory[];
  artFormsTaught: string[];
  coursesOffered: string[];
  educationLevels: string[];
  courseFormats: string[];
  ageGroups: string[];
  totalInstructors: number;
  totalStudents?: string;
  certificationOffered: boolean;
  courseDuration?: string;
  heroBanner?: ArtSchoolHeroBanner;
  courses?: ArtSchoolCourse[];
  galleryImages?: ArtSchoolGalleryImage[];
}

export interface OrganizationProfileDetails {
  organizationName: string;
  shortName?: string;
  organizationType: string;
  organizationTypeOther?: string;
  officialEmail: string;
  contactPersonName: string;
  designation: string;
  contactPhone: string;
  aboutOrganization: string;
  yearEstablished?: string;
  website?: string;
  organizationLogo?: string;
  coverImage?: string;
  primaryFocusArea: string;
  secondaryFocusAreas: string[];
  artFormsSupported: string[];
  organizationActivities: string[];
  targetBeneficiaries: string[];
  programTypes: string[];
  operatingModel: string[];
  numberOfActivePrograms?: number;
  numberOfBeneficiaries?: string;
  fundingModel?: string[];
}

export interface PublicFigureAwardEntry {
  id: string;
  awardName: string;
  awardingOrganization: string;
  year: string;
  category: string;
  supportingLink?: string;
}

export interface PublicFigureNotableWork {
  id: string;
  title: string;
  year: string;
  roleOrMedium: string;
  link?: string;
}

export interface PublicFigureProfileDetails {
  fullLegalName: string;
  professionalName: string;
  profileHeadline?: string;
  professionalTitle?: string;
  email: string;
  contactPersonName: string;
  representativeDesignation: string;
  contactPhone: string;
  shortBiography: string;
  dateOfBirth?: string;
  yearOfDebut?: string;
  website?: string;
  profilePortrait?: string;
  coverImage?: string;
  pressPhoto?: string;
  primaryProfession: string;
  primaryProfessionOther?: string;
  secondaryProfessions: string[];
  artisticDisciplines: string[];
  areasOfExpertise: string[];
  professionalCategories: string[];
  languages: string[];
  yearsOfExperience?: string;
  professionalAchievements?: string;
  awards: PublicFigureAwardEntry[];
  notableWorks: PublicFigureNotableWork[];
}

export interface CreatorProfile {
  id: string;
  userId: string;
  aoId?: string;
  username?: string;
  name: string;
  artistName: string;
  avatar: string;
  coverPhoto?: string;
  bio: string;
  experienceYears: number;
  primaryCategory: CreativeCategory;
  categories: CreativeCategory[];
  artStyle: string;
  creatorType: CreatorType;
  groupName?: string;
  userType?: UserType;
  profileType?: ProfileType;
  gender?: string;
  email?: string;
  mobileNumber?: string;
  country: string;
  state?: string;
  district?: string;
  cityVillage?: string;
  region: string;
  locality: string;
  professionalServices?: string;
  artProfessionalServices?: string;
  awards?: ArtistAward[];
  heroBanner?: ArtSchoolHeroBanner;
  bandDetails?: BandProfileDetails;
  collectiveDetails?: CollectiveProfileDetails;
  schoolDetails?: ArtSchoolProfileDetails;
  courses?: ArtSchoolCourse[];
  galleryImages?: ArtSchoolGalleryImage[];
  organizationDetails?: OrganizationProfileDetails;
  publicFigureDetails?: PublicFigureProfileDetails;
  createdBandId?: string;
  tier: CreatorTier;
  primeActivatedAt?: string;
  primeExpiresAt?: string;
  primeExpiredAt?: string;
  verificationStatus: VerificationStatus;
  isSuspended?: boolean;
  isFeatured?: boolean;
  joinedAt: string;
  stats: {
    followersCount: number;
    followingCount: number;
    creationsCount: number;
    profileViews: number;
  };
}

export interface NetworkItem {
  id: string;
  name: string;
  level: 'country' | 'region' | 'locality' | 'genre';
  category: CreativeCategory;
  country?: string;
  region?: string;
  locality?: string;
  creatorCount: number;
  description: string;
}

export interface Circle {
  id: string;
  name: string;
  description: string;
  category: CreativeCategory;
  creatorId: string;
  creatorName: string;
  memberCount: number;
  coverImage: string;
  rules?: string[];
  createdAt: string;
  /** True when this Circle is the dedicated School Circle auto-created for an Art School profile */
  isSchoolCircle?: boolean;
  /** Profile ID of the owning Art School */
  schoolProfileId?: string;
  /** Profile IDs of Art Students linked to this Art School's School Circle */
  studentProfileIds?: string[];
}

export interface VerificationApplication {
  id: string;
  userId: string;
  profileId?: string;
  applicantName: string;
  artistName: string;
  primaryCategory: CreativeCategory;
  reasons: string[];
  evidenceNotes: string;
  evidenceUrl?: string;
  submittedAt: string;
  status: VerificationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  isAdmin?: boolean;
  profileId: string;
  profileType?: ProfileType;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  role: 'user' | 'assistant';
}

export interface ChatConversation {
  id: string;
  type: 'admin' | 'artist';
  title: string;
  subtitle: string;
  avatar: string;
  creatorId?: string;
  systemInstruction: string;
  model: string;
}

export type ArtSchoolEventCategory =
  | 'Workshop'
  | 'Exhibition'
  | 'Competition'
  | 'Seminar'
  | 'Cultural Event'
  | 'Training'
  | 'Performance'
  | 'Open Studio'
  | 'Other';

export type ArtEventMode = 'Offline' | 'Online' | 'Hybrid';
export type ArtEventVisibility = 'Public' | 'Private';
export type ArtEventStatus = 'Draft' | 'Published' | 'Cancelled' | 'Completed';

export interface ArtEvent {
  id: string;
  title: string;
  category: CreativeCategory;
  /** Art School calendar event category (Workshop, Exhibition, Competition, Seminar, etc.) */
  eventCategory?: ArtSchoolEventCategory;
  organizerName: string;
  organizerId?: string;
  organizerAvatar?: string;
  /** Start date in YYYY-MM-DD format */
  date: string;
  /** Optional end date in YYYY-MM-DD format for multi-day events */
  endDate?: string;
  /** Human-readable time range (e.g. "10:00 AM – 1:00 PM") */
  time: string;
  /** Start time in 24-hour HH:mm format */
  startTime?: string;
  /** End time in 24-hour HH:mm format */
  endTime?: string;
  /** Event delivery mode */
  eventMode?: ArtEventMode;
  location: string;
  venue: string;
  city: string;
  state: string;
  coverImage: string;
  description: string;
  attendeesCount: number;
  isVirtual?: boolean;
  /** Online meeting URL for Online or Hybrid events */
  meetingLink?: string;
  /** Optional registration URL */
  registrationLink?: string;
  /** Coordinator contact details */
  contactDetails?: string;
  /** Public (shown on public Art School profile) or Private (internal only) */
  visibility?: ArtEventVisibility;
  /** Event workflow status */
  status?: ArtEventStatus;
  ticketInfo?: string;
  price?: string;
  tags?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ArtCollection {
  id: string;
  name: string;
  description: string;
  creatorId: string;
  creationIds: string[];
  coverImage?: string;
  createdAt: string;
  isPrivate?: boolean;
}

export interface PushNotification {
  id: string;
  title: string;
  message: string;
  type: 'breaking' | 'circle' | 'creation' | 'post' | 'verification' | 'event' | 'system';
  timestamp: string;
  isPriority?: boolean;
  linkView?:
    | 'home'
    | 'discover'
    | 'circles'
    | 'profile'
    | 'admin'
    | 'newsroom'
    | 'awards'
    | 'opportunities'
    | 'why-ao'
    | 'mart';
  targetId?: string;
  category?: string;
}

export interface DeletedProfileRecord {
  id: string;
  profileId: string;
  userId: string;
  aoId: string;
  name: string;
  artistName: string;
  email?: string;
  mobileNumber?: string;
  avatar?: string;
  userType: UserType;
  profileType?: ProfileType;
  primaryCategory: CreativeCategory;
  location: string;
  tier: CreatorTier;
  verificationStatus: VerificationStatus;
  joinedAt?: string;
  deletedAt: string;
  deletedBy: 'self' | 'admin';
  reason?: string;
  removedCounts: {
    creations: number;
    posts: number;
    socialLinks: number;
    collections: number;
    verifications: number;
    chatMessages: number;
  };
}

export type UserAlertCategory =
  | 'account'
  | 'verification'
  | 'prime'
  | 'security'
  | 'action_required'
  | 'announcement';

export type UserAlertPriority = 'normal' | 'high' | 'urgent';

export interface UserAlert {
  id: string;
  recipientProfileId: string;
  recipientUserId?: string;
  recipientName?: string;
  title: string;
  message: string;
  category: UserAlertCategory;
  priority: UserAlertPriority;
  publishedBy: string;
  createdAt: string;
  isRead: boolean;
  readAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
}

export type MartCategory =
  | 'Original Painting'
  | 'Sculpture & Ceramics'
  | 'Fine Art Print'
  | 'Photography Print'
  | 'Handcrafted Artifact'
  | 'Textile & Fiber Art'
  | 'Book & Monograph'
  | 'Music & Collectibles'
  | 'Design & Decor'
  | 'Other';

export type MartEditionType = 'Original (1 of 1)' | 'Signed Limited Edition' | 'Open Edition / Merch';

export interface MartItem {
  id: string;
  sellerProfileId: string;
  sellerUserId: string;
  sellerName: string;
  sellerAvatar?: string;
  sellerLocation: string;
  sellerCategory: CreativeCategory;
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
  isActive: boolean;
  createdAt: string;
}

export interface MartCartItem {
  itemId: string;
  quantity: number;
  addedAt: string;
}

export type MartOrderStatus = 'received' | 'packed' | 'dispatched' | 'delivered';

export interface MartOrderItem {
  itemId: string;
  title: string;
  image: string;
  price: number;
  shippingFee: number;
  quantity: number;
  sellerProfileId: string;
  sellerName: string;
  sellerLocation: string;
  packagingType: string;
  dispatchTime: string;
  status: MartOrderStatus;
  trackingNote?: string;
}

export interface MartOrder {
  id: string;
  orderNumber: string;
  buyerUserId?: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  shippingAddress: string;
  city: string;
  state: string;
  postalCode: string;
  paymentMethod: 'upi' | 'card' | 'cod';
  subtotal: number;
  shippingTotal: number;
  grandTotal: number;
  items: MartOrderItem[];
  createdAt: string;
}

export type FeedbackType =
  | 'Suggestion'
  | 'Feedback'
  | 'Feature Request'
  | 'Improvement'
  | 'Bug / Issue';

export type FeedbackStatus = 'new' | 'reviewed' | 'planned' | 'resolved';

export interface PlatformFeedback {
  id: string;
  name: string;
  email: string;
  role: string;
  type: FeedbackType;
  area: string;
  rating?: number;
  subject: string;
  message: string;
  sourcePage: string;
  submittedByProfileId?: string;
  submittedByAoId?: string;
  status: FeedbackStatus;
  adminNote?: string;
  createdAt: string;
  reviewedAt?: string;
}

export type AwardNominationStatus = 'submitted' | 'shortlisted' | 'awarded' | 'declined';

export interface AwardNomination {
  id: string;
  nomineeAoId: string;
  nomineeProfileId?: string;
  nomineeName: string;
  nomineeAvatar?: string;
  discipline: string;
  location: string;
  rationale: string;
  submittedByName?: string;
  submittedByProfileId?: string;
  submittedByAoId?: string;
  status: AwardNominationStatus;
  adminNote?: string;
  submittedAt: string;
  createdAt: string;
}

export type NewsRoomCategory =
  | 'Official Announcement'
  | 'Breaking News'
  | 'AO Awards'
  | 'AO Mart'
  | 'Community Spotlight'
  | 'Events & Exhibitions'
  | 'Platform Update';

export interface NewsRoomArticle {
  id: string;
  headline: string;
  summary: string;
  body: string;
  imageUrl: string;
  category: NewsRoomCategory;
  author: string;
  publishedAt: string;
  showInMarquee: boolean;
  isBreaking?: boolean;
}

export interface AwardPastEventPhoto {
  id: string;
  src?: string;
  alt: string;
  caption: string;
  momentTag: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export interface AwardPastEvent {
  id: string;
  year: string;
  editionLabel: string;
  title: string;
  date: string;
  venue: string;
  city: string;
  chiefGuest: string;
  honoureesCount: string;
  summary: string;
  highlights: string[];
  schedule: Array<{ time: string; session: string }>;
  notableLaureates: Array<{ name: string; field: string }>;
  gallery: AwardPastEventPhoto[];
  createdAt?: string;
}

export type AwardKidsAgeGroup =
  | 'Ages 5–8'
  | 'Ages 9–12'
  | 'Ages 13–15'
  | 'All Ages (5–15)';

export type AwardKidsAgeBucket = '5-8' | '9-12' | '13-15' | 'all';

export interface AwardKidsEvent {
  id: string;
  title: string;
  ageGroup: AwardKidsAgeGroup;
  ageBucket: AwardKidsAgeBucket;
  discipline: string;
  date: string;
  time: string;
  venue: string;
  materialsNote: string;
  summary: string;
  createdAt?: string;
}

export type AwardPanelContactStatus = 'new' | 'reviewed' | 'resolved';

export interface AwardPanelContact {
  id: string;
  name: string;
  mobileNumber: string;
  subject: string;
  content: string;
  submittedByProfileId?: string;
  submittedByAoId?: string;
  status: AwardPanelContactStatus;
  submittedAt: string;
}

export type PrimeCouponScope = 'event' | 'individual';
export type PrimeCouponDiscountType = 'flat' | 'percent';

export interface PrimeCoupon {
  id: string;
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
  usedCount: number;
  usedByProfileIds: string[];
  expiresAt?: string;
  isActive: boolean;
  createdAt: string;
  createdBy?: string;
}

export interface PrimeCouponValidationResult {
  valid: boolean;
  message: string;
  coupon?: PrimeCoupon;
  basePrice: number;
  discountAmount: number;
  finalPrice: number;
}

export interface DirectChatParticipant {
  profileId: string;
  name: string;
  artistName?: string;
  avatar?: string;
  userType?: string;
  tier?: 'basic' | 'prime';
}

export interface DirectChatMessage {
  id: string;
  conversationId: string;
  senderProfileId: string;
  recipientProfileId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  createdAt: string;
  readByProfileIds: string[];
}

export interface DirectConversation {
  id: string;
  participantIds: [string, string];
  participants: Record<string, DirectChatParticipant>;
  createdAt: string;
  updatedAt: string;
  lastMessage?: {
    id: string;
    senderProfileId: string;
    text: string;
    createdAt: string;
  };
  unreadCount?: number;
}
