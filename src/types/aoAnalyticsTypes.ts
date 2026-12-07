export type AnalyticsAdminRole =
  | 'super_admin'
  | 'business_admin'
  | 'marketing_admin'
  | 'community_admin'
  | 'artopedia_editorial_admin'
  | 'technical_admin';

export type AnalyticsPermission =
  | 'view_executive_overview'
  | 'view_users'
  | 'view_engagement'
  | 'view_artists'
  | 'view_schools'
  | 'view_mart'
  | 'view_subscriptions'
  | 'view_finance'
  | 'view_content'
  | 'view_marketing'
  | 'view_features'
  | 'view_geography'
  | 'view_retention'
  | 'view_artopedia'
  | 'view_operations'
  | 'export_reports'
  | 'manage_analytics_admins';

export type AnalyticsModuleId =
  | 'overview'
  | 'users'
  | 'engagement'
  | 'artists'
  | 'schools'
  | 'mart'
  | 'subscriptions'
  | 'finance'
  | 'content'
  | 'marketing'
  | 'features'
  | 'geography'
  | 'retention'
  | 'artopedia'
  | 'operations'
  | 'reports'
  | 'governance';

export type AnalyticsDatePreset =
  | 'today'
  | 'yesterday'
  | 'last_7d'
  | 'last_30d'
  | 'last_90d'
  | 'this_month'
  | 'previous_month'
  | 'this_year'
  | 'custom';

export type MetricIntegrityStatus =
  | 'real_time'
  | 'aggregated'
  | 'estimated'
  | 'not_connected';

export type AoAnalyticsEventName =
  | 'page_view'
  | 'session_heartbeat'
  | 'user_signup'
  | 'user_login'
  | 'onboarding_completed'
  | 'profile_created'
  | 'profile_updated'
  | 'profile_viewed'
  | 'profile_follow'
  | 'profile_unfollow'
  | 'search_performed'
  | 'post_created'
  | 'post_liked'
  | 'post_commented'
  | 'post_shared'
  | 'creation_uploaded'
  | 'creation_liked'
  | 'creation_saved'
  | 'chat_started'
  | 'chat_message_sent'
  | 'whatsapp_contact_clicked'
  | 'school_viewed'
  | 'school_enquiry_sent'
  | 'school_circle_joined'
  | 'mart_store_viewed'
  | 'mart_item_viewed'
  | 'mart_item_listed'
  | 'mart_item_enquired'
  | 'mart_cart_added'
  | 'mart_order_placed'
  | 'prime_upgrade_completed'
  | 'prime_renewal_completed'
  | 'prime_coupon_redeemed'
  | 'prime_downgraded'
  | 'artopedia_page_viewed'
  | 'verification_submitted'
  | 'verification_approved'
  | 'api_error'
  | 'client_error';

export const ANALYTICS_ROLE_META: Record<
  AnalyticsAdminRole,
  { label: string; summary: string }
> = {
  super_admin: {
    label: 'Super Admin',
    summary:
      'Full access across all 15 BI modules, financial ledgers, operational telemetry, exports, and analytics admin role governance.',
  },
  business_admin: {
    label: 'Business Admin',
    summary:
      'Executive KPIs, Artist & Art School ecosystems, AO Mart GMV, Prime subscriptions, revenue ledgers, retention, and BI exports.',
  },
  marketing_admin: {
    label: 'Marketing Admin',
    summary:
      'Acquisition channels, UTM attribution, user growth, engagement, geography, feature usage, retention, and growth reports.',
  },
  community_admin: {
    label: 'Community Admin',
    summary:
      'User directory metrics, artist & school ecosystems, content moderation queues, engagement, and regional community activity.',
  },
  artopedia_editorial_admin: {
    label: 'Artopedia Editorial Admin',
    summary:
      'Artopedia encyclopedia coverage, research pipeline, contributor activity, SEO audit health, and scholarly content metrics.',
  },
  technical_admin: {
    label: 'Technical Admin',
    summary:
      'Application errors, API failures, failed logins/payments/uploads, runtime storage telemetry, latency, and system health.',
  },
};

export const ANALYTICS_ROLE_PERMISSIONS: Record<
  AnalyticsAdminRole,
  AnalyticsPermission[]
> = {
  super_admin: [
    'view_executive_overview',
    'view_users',
    'view_engagement',
    'view_artists',
    'view_schools',
    'view_mart',
    'view_subscriptions',
    'view_finance',
    'view_content',
    'view_marketing',
    'view_features',
    'view_geography',
    'view_retention',
    'view_artopedia',
    'view_operations',
    'export_reports',
    'manage_analytics_admins',
  ],
  business_admin: [
    'view_executive_overview',
    'view_users',
    'view_engagement',
    'view_artists',
    'view_schools',
    'view_mart',
    'view_subscriptions',
    'view_finance',
    'view_features',
    'view_geography',
    'view_retention',
    'view_artopedia',
    'export_reports',
  ],
  marketing_admin: [
    'view_executive_overview',
    'view_users',
    'view_engagement',
    'view_artists',
    'view_schools',
    'view_content',
    'view_marketing',
    'view_features',
    'view_geography',
    'view_retention',
    'view_artopedia',
    'export_reports',
  ],
  community_admin: [
    'view_executive_overview',
    'view_users',
    'view_engagement',
    'view_artists',
    'view_schools',
    'view_content',
    'view_geography',
    'view_artopedia',
    'export_reports',
  ],
  artopedia_editorial_admin: [
    'view_executive_overview',
    'view_content',
    'view_artopedia',
    'export_reports',
  ],
  technical_admin: [
    'view_executive_overview',
    'view_engagement',
    'view_features',
    'view_operations',
    'export_reports',
  ],
};

export const MODULE_REQUIRED_PERMISSION: Record<
  AnalyticsModuleId,
  AnalyticsPermission | null
> = {
  overview: 'view_executive_overview',
  users: 'view_users',
  engagement: 'view_engagement',
  artists: 'view_artists',
  schools: 'view_schools',
  mart: 'view_mart',
  subscriptions: 'view_subscriptions',
  finance: 'view_finance',
  content: 'view_content',
  marketing: 'view_marketing',
  features: 'view_features',
  geography: 'view_geography',
  retention: 'view_retention',
  artopedia: 'view_artopedia',
  operations: 'view_operations',
  reports: 'export_reports',
  governance: 'manage_analytics_admins',
};

export function analyticsRoleHasPermission(
  role: AnalyticsAdminRole | undefined,
  permission: AnalyticsPermission
): boolean {
  if (!role) return false;
  return ANALYTICS_ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export interface AnalyticsAdminAccountPublic {
  id: string;
  name: string;
  email: string;
  role: AnalyticsAdminRole;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

export interface AnalyticsAuthStatus {
  needsBootstrap: boolean;
  authenticated: boolean;
  currentAdmin: AnalyticsAdminAccountPublic | null;
  permissions: AnalyticsPermission[];
  allowedModules: AnalyticsModuleId[];
}

export interface AoEventRecord {
  eventId: string;
  eventName: AoAnalyticsEventName;
  module: string;
  userId?: string;
  userType?: string;
  profileId?: string;
  sessionId: string;
  timestamp: string;
  entityId?: string;
  metadata?: Record<string, string | number | boolean | null>;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPath?: string;
  country?: string;
  region?: string;
  city?: string;
}

export interface AoTransactionRecord {
  id: string;
  transactionType:
    | 'prime_subscription'
    | 'prime_renewal'
    | 'mart_order'
    | 'refund'
    | 'failed_payment';
  status: 'completed' | 'failed' | 'refunded';
  grossAmountINR: number;
  discountAmountINR: number;
  netPlatformRevenueINR: number;
  sellerEarningsINR: number;
  commissionRatePct: number;
  currency: 'INR';
  userId?: string;
  profileId?: string;
  userType?: string;
  country?: string;
  region?: string;
  city?: string;
  paymentMethod?: string;
  couponCode?: string;
  module: 'prime' | 'mart';
  referenceId: string;
  createdAt: string;
  failureReason?: string;
}

export interface AoOperationalIncident {
  id: string;
  category:
    | 'application_error'
    | 'api_failure'
    | 'failed_transaction'
    | 'failed_login'
    | 'failed_registration'
    | 'failed_upload'
    | 'background_task_error'
    | 'notification_error';
  severity: 'info' | 'warning' | 'critical';
  source: string;
  message: string;
  statusCode?: number;
  module?: string;
  timestamp: string;
}

export interface AoPlatformSnapshotCreator {
  id: string;
  userId: string;
  aoId?: string;
  displayName: string;
  userType: string;
  profileType: string;
  primaryCategory: string;
  categories: string[];
  country: string;
  region: string;
  city: string;
  tier: 'basic' | 'prime';
  primeActivatedAt?: string;
  primeExpiresAt?: string;
  primeExpiredAt?: string;
  verificationStatus: string;
  isSuspended: boolean;
  isFeatured: boolean;
  joinedAt: string;
  followersCount: number;
  followingCount: number;
  creationsCount: number;
  profileViews: number;
  completionScore: number;
  hasPortfolio: boolean;
  hasWhatsApp: boolean;
  hasSchoolCoursesCount: number;
  hasSchoolGalleryCount: number;
}

export interface AoPlatformSnapshotPayload {
  capturedAt: string;
  creators: AoPlatformSnapshotCreator[];
  creations: Array<{
    id: string;
    creatorId: string;
    mediaType: string;
    category: string;
    likesCount: number;
    createdAt: string;
  }>;
  posts: Array<{
    id: string;
    creatorId: string;
    postType: string;
    category: string;
    likesCount: number;
    commentsCount: number;
    reachCount: number;
    circleId?: string;
    createdAt: string;
  }>;
  circles: Array<{
    id: string;
    category: string;
    creatorId: string;
    memberCount: number;
    isSchoolCircle: boolean;
    schoolProfileId?: string;
    studentProfileIds: string[];
    createdAt: string;
  }>;
  verifications: Array<{
    id: string;
    userId: string;
    primaryCategory: string;
    status: string;
    submittedAt: string;
    reviewedAt?: string;
  }>;
  events: Array<{
    id: string;
    organizerId?: string;
    category: string;
    eventCategory?: string;
    attendeesCount: number;
    status?: string;
    date: string;
    createdAt?: string;
  }>;
  martItems: Array<{
    id: string;
    title?: string;
    sellerProfileId: string;
    sellerName: string;
    category: string;
    editionType: string;
    price: number;
    stock: number;
    isActive: boolean;
    createdAt: string;
  }>;
  martOrders: Array<{
    id: string;
    orderNumber: string;
    buyerUserId?: string;
    city: string;
    state: string;
    paymentMethod: string;
    subtotal: number;
    shippingTotal: number;
    grandTotal: number;
    createdAt: string;
    items: Array<{
      itemId: string;
      title: string;
      price: number;
      shippingFee: number;
      quantity: number;
      sellerProfileId: string;
      sellerName: string;
      status: string;
    }>;
  }>;
  primeCoupons: Array<{
    id: string;
    code: string;
    scope: string;
    discountType: string;
    discountValue: number;
    usedCount: number;
    isActive: boolean;
    createdAt: string;
  }>;
  platformFeedback: Array<{
    id: string;
    type: string;
    area: string;
    status: string;
    rating?: number;
    createdAt: string;
  }>;
  awardNominations: Array<{
    id: string;
    discipline: string;
    status: string;
    createdAt: string;
  }>;
  deletedProfiles: Array<{
    id: string;
    profileId: string;
    userType: string;
    profileType?: string;
    primaryCategory: string;
    location: string;
    tier: string;
    deletedAt: string;
    deletedBy: 'self' | 'admin';
  }>;
  userAlertsCount: number;
  pushNotificationsCount: number;
}

export interface KpiComparisonMetric {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  previousValue: number | null;
  deltaPct: number | null;
  integrity: MetricIntegrityStatus;
  definition: string;
  unit?: string;
}

export interface TimeSeriesPoint {
  date: string;
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface BreakdownRow {
  key: string;
  label: string;
  count: number;
  secondaryCount?: number;
  valueINR?: number;
  sharePct?: number;
  meta?: string;
}

export interface AnalyticsFilterQuery {
  preset: AnalyticsDatePreset;
  startDate?: string;
  endDate?: string;
  country?: string;
  userType?: string;
  module?: string;
}

export interface KpiGlossaryItem {
  metric: string;
  formula: string;
  source: string;
  integrity: MetricIntegrityStatus;
}

export const KPI_DEFINITIONS_GLOSSARY: KpiGlossaryItem[] = [
  {
    metric: 'Total Registered Users & Profiles',
    formula: 'Count of active non-deleted CreatorProfile records in ArtistOcean.',
    source: 'CreatorProfile store (AppContext snapshot sync)',
    integrity: 'aggregated',
  },
  {
    metric: 'Active Users (DAU / WAU / MAU)',
    formula: 'Distinct userId or sessionId entries with >= 1 tracked interaction event within 1d / 7d / 30d window ending at range end.',
    source: 'ao-analytics-store.json event stream (real-time)',
    integrity: 'real_time',
  },
  {
    metric: 'Confirmed Art School Students',
    formula: 'Distinct studentProfileIds linked inside each Art School Circle (Circle.studentProfileIds). Never estimated.',
    source: 'Circle.studentProfileIds',
    integrity: 'aggregated',
  },
  {
    metric: 'AO Mart Gross Transaction Value (GMV)',
    formula: 'Sum of MartOrder.grandTotal across placed AO Mart orders in range.',
    source: 'MartOrder records & ao_transactions',
    integrity: 'aggregated',
  },
  {
    metric: 'AO Platform Net Revenue (INR)',
    formula: 'Actual recorded AO Prime subscription/renewal payments (after coupon discounts) + any recorded AO marketplace commission fees, minus refunds. Seller payouts at 0% Mart fee are never counted as AO revenue.',
    source: 'AoTransactionRecord ledger & Prime subscriptions',
    integrity: 'aggregated',
  },
  {
    metric: 'Profile Completion Score',
    formula: 'Percentage of 8 profile fields populated (avatar, bio >= 30 chars, primaryCategory, city/country, artStyle, creations >= 1 or school courses, social link or WhatsApp, coverPhoto).',
    source: 'CreatorProfile snapshot',
    integrity: 'aggregated',
  },
  {
    metric: 'Paid Ad Spend / External CAC / ROAS',
    formula: 'Requires external ad network billing API (Google Ads / Meta Ads). Marked Not Connected until external ad spend ledger is integrated.',
    source: 'External ad platform integration',
    integrity: 'not_connected',
  },
];

export type ReportCategoryId =
  | 'executive_summary'
  | 'user_growth'
  | 'user_engagement'
  | 'artist_ecosystem'
  | 'art_schools'
  | 'ao_mart_marketplace'
  | 'subscriptions_prime'
  | 'financial_revenue'
  | 'content_community'
  | 'marketing_acquisition'
  | 'feature_usage'
  | 'geographic_footprint'
  | 'retention_funnel'
  | 'artopedia_knowledge'
  | 'operational_health';

export const REPORT_CATALOG: Array<{
  id: ReportCategoryId;
  title: string;
  description: string;
  requiredPermission: AnalyticsPermission;
}> = [
  {
    id: 'executive_summary',
    title: '01. Executive Platform Summary',
    description: 'Platform-wide KPI scorecard, active users, creators, schools, Mart GMV, Prime adoption, and period-over-period comparisons.',
    requiredPermission: 'view_executive_overview',
  },
  {
    id: 'user_growth',
    title: '02. User Growth & Directory Report',
    description: 'Registrations, verification statuses, user/profile type distribution, suspended accounts, and deleted profile audit counts.',
    requiredPermission: 'view_users',
  },
  {
    id: 'user_engagement',
    title: '03. Engagement & Activity Report',
    description: 'DAU/WAU/MAU, session duration, page views, searches, follows, post engagement, Direct Chat counts, and WhatsApp clicks.',
    requiredPermission: 'view_engagement',
  },
  {
    id: 'artist_ecosystem',
    title: '04. Artist Ecosystem Performance',
    description: 'Artist disciplines, verification rates, profile completion scores, portfolio output, AO Mart store adoption, and top creators.',
    requiredPermission: 'view_artists',
  },
  {
    id: 'art_schools',
    title: '05. Art School Ecosystem Report',
    description: 'School-by-school directory, verified status, teaching disciplines, confirmed Circle students, courses, gallery items, and events.',
    requiredPermission: 'view_schools',
  },
  {
    id: 'ao_mart_marketplace',
    title: '06. AO Mart Marketplace & Orders',
    description: 'Active storefronts, product categories, inventory health, order fulfillment funnel, GMV, and seller payout vs commission breakdown.',
    requiredPermission: 'view_mart',
  },
  {
    id: 'subscriptions_prime',
    title: '07. Prime Subscriptions & Coupons',
    description: 'Basic Seal vs Prime membership adoption, coupon redemptions, renewals, expirations, and user-type tier breakdown.',
    requiredPermission: 'view_subscriptions',
  },
  {
    id: 'financial_revenue',
    title: '08. Revenue & Financial Ledger Report',
    description: 'Recorded Prime fees, coupon discounts, AO Mart GMV pass-through vs 0% marketplace commission, refunds, and failed payments.',
    requiredPermission: 'view_finance',
  },
  {
    id: 'content_community',
    title: '09. Content & Community Report',
    description: 'Posts, creations by media type (visual/audio/video/writing), Circle activity, feedback queue, and Awards nominations.',
    requiredPermission: 'view_content',
  },
  {
    id: 'marketing_acquisition',
    title: '10. Marketing & Acquisition Attribution',
    description: 'Tracked visitors, landing routes, UTM source/medium/campaign performance, referrals, and visitor-to-signup conversion.',
    requiredPermission: 'view_marketing',
  },
  {
    id: 'feature_usage',
    title: '11. Feature Adoption Matrix',
    description: 'Feature-level adoption counts and event share across Discover, Circles, AO Mart, Direct Chat, Prime, Academia, and Artopedia.',
    requiredPermission: 'view_features',
  },
  {
    id: 'geographic_footprint',
    title: '12. Geographic Footprint Report',
    description: 'Country, state/region, and city breakdown across users, artists, art schools, AO Mart activity, and recorded revenue.',
    requiredPermission: 'view_geography',
  },
  {
    id: 'retention_funnel',
    title: '13. Retention & Lifecycle Funnel',
    description: '9-stage user lifecycle funnel, Mart buyer & seller conversion stages, weekly cohort retention, and churn indicators.',
    requiredPermission: 'view_retention',
  },
  {
    id: 'artopedia_knowledge',
    title: '14. Artopedia Encyclopedia Analytics',
    description: '15-volume coverage, research dossier maturity, article editorial stages, contributors, peer reviews, and SEO audit health.',
    requiredPermission: 'view_artopedia',
  },
  {
    id: 'operational_health',
    title: '15. Technical & Operational Health',
    description: 'Server runtime storage usage, latency samples, API/client errors, failed logins/uploads/payments (Technical & Super Admin only).',
    requiredPermission: 'view_operations',
  },
];

export interface AoAnalyticsDashboardPayload {
  generatedAt: string;
  role: AnalyticsAdminRole;
  allowedModules: AnalyticsModuleId[];
  filter: {
    preset: AnalyticsDatePreset;
    startDate: string;
    endDate: string;
    previousStartDate: string;
    previousEndDate: string;
    availableCountries: string[];
    availableUserTypes: string[];
  };
  dataFreshness: {
    snapshotLastSyncedAt: string | null;
    totalEventsStored: number;
    totalTransactionsStored: number;
    activeRealtimeVisitors5m: number;
  };
  overview?: {
    kpis: KpiComparisonMetric[];
    growthTrend: TimeSeriesPoint[];
    moduleActivity: BreakdownRow[];
    topCountries: BreakdownRow[];
    highlights: Array<{ label: string; value: string; status: MetricIntegrityStatus }>;
  };
  users?: {
    kpis: KpiComparisonMetric[];
    registrationTrend: TimeSeriesPoint[];
    byUserType: BreakdownRow[];
    byProfileType: BreakdownRow[];
    byVerificationStatus: BreakdownRow[];
    byAccountStatus: BreakdownRow[];
    byCountry: BreakdownRow[];
    byCity: BreakdownRow[];
  };
  engagement?: {
    kpis: KpiComparisonMetric[];
    activityTrend: TimeSeriesPoint[];
    actionBreakdown: BreakdownRow[];
    topVisitedPages: BreakdownRow[];
    directChatSummary: {
      totalConversations: number;
      totalMessages: number;
      activeChatMembers: number;
      privacyNote: string;
    };
  };
  artists?: {
    kpis: KpiComparisonMetric[];
    byDiscipline: BreakdownRow[];
    byCountry: BreakdownRow[];
    profileCompletionBuckets: BreakdownRow[];
    topArtists: Array<{
      id: string;
      name: string;
      discipline: string;
      country: string;
      tier: string;
      verified: boolean;
      followers: number;
      creations: number;
      profileViews: number;
      completionScore: number;
      martItemsCount: number;
    }>;
  };
  schools?: {
    kpis: KpiComparisonMetric[];
    byDiscipline: BreakdownRow[];
    byCountry: BreakdownRow[];
    schoolsTable: Array<{
      id: string;
      name: string;
      country: string;
      city: string;
      discipline: string;
      verified: boolean;
      tier: string;
      confirmedStudents: number;
      coursesCount: number;
      galleryCount: number;
      eventsCount: number;
      postsCount: number;
      followers: number;
      profileViews: number;
      martListings: number;
    }>;
  };
  mart?: {
    kpis: KpiComparisonMetric[];
    gmvTrend: TimeSeriesPoint[];
    byCategory: BreakdownRow[];
    orderStatusBreakdown: BreakdownRow[];
    paymentMethodBreakdown: BreakdownRow[];
    topStores: Array<{
      sellerProfileId: string;
      sellerName: string;
      listingsCount: number;
      activeListingsCount: number;
      ordersCount: number;
      unitsSold: number;
      grossSalesINR: number;
      sellerEarningsINR: number;
      aoCommissionINR: number;
    }>;
    topItems: Array<{
      itemId: string;
      title: string;
      sellerName: string;
      category: string;
      priceINR: number;
      stock: number;
      viewsCount: number;
      enquiriesCount: number;
      unitsSold: number;
      grossRevenueINR: number;
    }>;
  };
  subscriptions?: {
    kpis: KpiComparisonMetric[];
    tierDistribution: BreakdownRow[];
    byUserType: Array<{
      userType: string;
      total: number;
      basicCount: number;
      primeCount: number;
      adoptionPct: number;
    }>;
    couponPerformance: Array<{
      code: string;
      scope: string;
      discountLabel: string;
      usedCount: number;
      isActive: boolean;
    }>;
    upcomingExpirationsCount: number;
    expiredRevertedCount: number;
  };
  finance?: {
    kpis: KpiComparisonMetric[];
    revenueTrend: TimeSeriesPoint[];
    revenueByModule: BreakdownRow[];
    revenueByUserType: BreakdownRow[];
    revenueByCountry: BreakdownRow[];
    paymentMethodBreakdown: BreakdownRow[];
    recentTransactions: AoTransactionRecord[];
    accountingNote: string;
  };
  content?: {
    kpis: KpiComparisonMetric[];
    byMediaType: BreakdownRow[];
    byCategory: BreakdownRow[];
    byPostType: BreakdownRow[];
    moderationAndQueues: BreakdownRow[];
    topPosts: Array<{
      id: string;
      creatorId: string;
      category: string;
      postType: string;
      likesCount: number;
      commentsCount: number;
      reachCount: number;
      createdAt: string;
    }>;
  };
  marketing?: {
    kpis: KpiComparisonMetric[];
    acquisitionTrend: TimeSeriesPoint[];
    utmSources: BreakdownRow[];
    utmMediums: BreakdownRow[];
    utmCampaigns: BreakdownRow[];
    topReferrers: BreakdownRow[];
    topLandingPages: BreakdownRow[];
    paidAdsStatus: {
      connected: boolean;
      message: string;
    };
  };
  features?: {
    kpis: KpiComparisonMetric[];
    adoptionMatrix: Array<{
      feature: string;
      module: string;
      eventsCount: number;
      uniqueActors: number;
      adoptionPct: number;
      integrity: MetricIntegrityStatus;
    }>;
  };
  geography?: {
    kpis: KpiComparisonMetric[];
    countries: Array<{
      country: string;
      totalProfiles: number;
      artists: number;
      schools: number;
      explorers: number;
      students: number;
      martListings: number;
      martGmvINR: number;
      aoRevenueINR: number;
      eventsCount: number;
      lat: number;
      lng: number;
    }>;
    regions: BreakdownRow[];
    cities: BreakdownRow[];
    privacyNote: string;
  };
  retention?: {
    kpis: KpiComparisonMetric[];
    lifecycleFunnel: Array<{
      stage: string;
      count: number;
      conversionFromTopPct: number;
      stepConversionPct: number;
      definition: string;
    }>;
    martFunnel: Array<{
      stage: string;
      count: number;
      conversionPct: number;
    }>;
    cohorts: Array<{
      cohortLabel: string;
      size: number;
      week1Pct: number | null;
      week2Pct: number | null;
      week4Pct: number | null;
    }>;
  };
  artopedia?: {
    kpis: KpiComparisonMetric[];
    volumeReadiness: Array<{
      volumeId: string;
      title: string;
      researchTotal: number;
      researchCompleted: number;
      articlesCount: number;
      publishedCount: number;
    }>;
    articleStages: BreakdownRow[];
    contributorCategories: BreakdownRow[];
    seoSummary: {
      totalPagesAudited: number;
      indexableCount: number;
      noindexCount: number;
      issuesCount: number;
    };
    articleProduction?: {
      plansTotal: number;
      sourceDiscoveryNeeded: number;
      readyForDrafting: number;
      inDrafting: number;
      academicReview: number;
      culturalReview: number;
      editorialReview: number;
      revisionRequired: number;
      published: number;
      restricted: number;
      rejected: number;
      incompleteCitationsCount: number;
    };
    countryProgrammeSummary?: {
      totalCountries: number;
      separateGeographicEntities: number;
      researchInitiated: number;
      dossiersCompleted: number;
      countriesWithArticleDrafts: number;
      countriesWithPublishedArticles: number;
      awaitingCulturalConsultation: number;
      regionBreakdown: Array<{
        macroRegion: string;
        totalCountries: number;
        initiated: number;
        completed: number;
        published: number;
        batchStatus: string;
      }>;
    };
  };
  operations?: {
    kpis: KpiComparisonMetric[];
    incidentsByCategory: BreakdownRow[];
    recentIncidents: AoOperationalIncident[];
    storageFootprint: Array<{
      fileName: string;
      sizeBytes: number;
      formattedSize: string;
    }>;
    runtimeHealth: {
      uptimeSeconds: number;
      nodeVersion: string;
      memoryRssMB: number;
      memoryHeapUsedMB: number;
      avgTrackedApiLatencyMs: number | null;
    };
  };
  glossary: KpiGlossaryItem[];
}
