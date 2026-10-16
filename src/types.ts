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
}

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

export interface CreatorProfile {
  id: string;
  userId: string;
  name: string;
  artistName: string;
  avatar: string;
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
  tier: CreatorTier;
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
}

export interface VerificationApplication {
  id: string;
  userId: string;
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

export interface ArtEvent {
  id: string;
  title: string;
  category: CreativeCategory;
  organizerName: string;
  organizerId?: string;
  organizerAvatar?: string;
  date: string;
  time: string;
  location: string;
  venue: string;
  city: string;
  state: string;
  coverImage: string;
  description: string;
  attendeesCount: number;
  isVirtual?: boolean;
  ticketInfo?: string;
  price?: string;
  tags?: string[];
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
  linkView?: 'home' | 'discover' | 'circles' | 'profile' | 'admin';
  targetId?: string;
  category?: string;
}

