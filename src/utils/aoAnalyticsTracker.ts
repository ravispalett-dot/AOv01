import type {
  AoAnalyticsEventName,
  AoEventRecord,
  AoOperationalIncident,
  AoPlatformSnapshotPayload,
  AoTransactionRecord,
} from '../types/aoAnalyticsTypes';
import { getPrimeSubscriptionStatus } from './primeSubscription';

const SESSION_KEY = 'ao_analytics_session_id';
const UTM_KEY = 'ao_analytics_utm_context';
const MAX_BUFFER_SIZE = 25;
const FLUSH_INTERVAL_MS = 4000;

interface UtmContext {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPath?: string;
}

let eventQueue: AoEventRecord[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let initialized = false;
let currentActorContext: {
  userId?: string;
  profileId?: string;
  userType?: string;
  country?: string;
  region?: string;
  city?: string;
} = {};

const FORBIDDEN_METADATA_KEYS = new Set([
  'password',
  'passwordhash',
  'passcode',
  'cardnumber',
  'cvv',
  'cvc',
  'pin',
  'secret',
  'token',
  'authorization',
  'messagetext',
  'chattext',
  'chatbody',
  'latitude',
  'longitude',
  'lat',
  'lng',
  'coords',
  'email',
  'phone',
  'mobilenumber',
]);

function getSessionId(): string {
  if (typeof window === 'undefined') return 'ssr-session';
  try {
    let existing = sessionStorage.getItem(SESSION_KEY);
    if (!existing) {
      existing = `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(SESSION_KEY, existing);
    }
    return existing;
  } catch {
    return `sess_${Date.now().toString(36)}`;
  }
}

function captureUtmContext(): UtmContext {
  if (typeof window === 'undefined') return {};
  try {
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has('utm_source') || params.has('utm_medium') || params.has('utm_campaign');
    const savedRaw = sessionStorage.getItem(UTM_KEY);
    if (savedRaw && !hasUtm) {
      return JSON.parse(savedRaw) as UtmContext;
    }

    let referrerHost = '';
    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          referrerHost = refUrl.hostname;
        }
      } catch {
        referrerHost = '';
      }
    }

    const ctx: UtmContext = {
      utmSource: params.get('utm_source')?.slice(0, 80) || (referrerHost ? 'referral' : 'direct'),
      utmMedium: params.get('utm_medium')?.slice(0, 80) || (referrerHost ? 'referral' : 'none'),
      utmCampaign: params.get('utm_campaign')?.slice(0, 100) || undefined,
      referrer: referrerHost || undefined,
      landingPath: `${window.location.pathname || '/'}`.slice(0, 160),
    };
    sessionStorage.setItem(UTM_KEY, JSON.stringify(ctx));
    return ctx;
  } catch {
    return {};
  }
}

function sanitizeMetadata(
  input?: Record<string, string | number | boolean | null | undefined>
): Record<string, string | number | boolean | null> | undefined {
  if (!input) return undefined;
  const cleaned: Record<string, string | number | boolean | null> = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue;
    const lower = k.toLowerCase();
    if (FORBIDDEN_METADATA_KEYS.has(lower)) continue;
    if (typeof v === 'string') {
      cleaned[k] = v.slice(0, 200);
    } else if (typeof v === 'number' || typeof v === 'boolean' || v === null) {
      cleaned[k] = v;
    }
  }
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

export function setAnalyticsActorContext(actor: {
  userId?: string;
  profileId?: string;
  userType?: string;
  country?: string;
  region?: string;
  city?: string;
}) {
  currentActorContext = {
    userId: actor.userId,
    profileId: actor.profileId,
    userType: actor.userType,
    country: actor.country,
    region: actor.region,
    city: actor.city,
  };
}

export async function flushAnalyticsQueue(useBeacon = false): Promise<void> {
  if (eventQueue.length === 0 || typeof window === 'undefined') return;
  const batch = eventQueue.slice(0, 100);
  eventQueue = eventQueue.slice(100);

  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }

  const body = JSON.stringify({ events: batch });
  try {
    if (useBeacon && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/events', blob);
      return;
    }
    await fetch('/api/analytics/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: useBeacon,
    });
  } catch {
    // Re-queue up to 100 events silently if network temporarily unavailable
    if (eventQueue.length < 100) {
      eventQueue = [...batch.slice(0, 50), ...eventQueue];
    }
  }
}

export function trackAoEvent(
  eventName: AoAnalyticsEventName,
  options?: {
    module?: string;
    entityId?: string;
    userId?: string;
    profileId?: string;
    userType?: string;
    country?: string;
    region?: string;
    city?: string;
    metadata?: Record<string, string | number | boolean | null | undefined>;
    immediate?: boolean;
  }
): void {
  if (typeof window === 'undefined') return;
  const utm = captureUtmContext();
  const record: AoEventRecord = {
    eventId: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`,
    eventName,
    module: options?.module || 'platform',
    userId: options?.userId ?? currentActorContext.userId,
    profileId: options?.profileId ?? currentActorContext.profileId,
    userType: options?.userType ?? currentActorContext.userType,
    sessionId: getSessionId(),
    timestamp: new Date().toISOString(),
    entityId: options?.entityId,
    metadata: sanitizeMetadata(options?.metadata),
    utmSource: utm.utmSource,
    utmMedium: utm.utmMedium,
    utmCampaign: utm.utmCampaign,
    referrer: utm.referrer,
    landingPath: utm.landingPath,
    country: options?.country ?? currentActorContext.country,
    region: options?.region ?? currentActorContext.region,
    city: options?.city ?? currentActorContext.city,
  };

  eventQueue.push(record);
  if (options?.immediate || eventQueue.length >= MAX_BUFFER_SIZE) {
    void flushAnalyticsQueue(false);
  } else if (!flushTimer) {
    flushTimer = setTimeout(() => {
      void flushAnalyticsQueue(false);
    }, FLUSH_INTERVAL_MS);
  }
}

export async function recordAoTransaction(
  tx: Omit<AoTransactionRecord, 'id' | 'createdAt'> & { id?: string; createdAt?: string }
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await fetch('/api/analytics/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transaction: {
          ...tx,
          id: tx.id || `tx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          createdAt: tx.createdAt || new Date().toISOString(),
        },
      }),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export async function reportAoIncident(
  incident: Omit<AoOperationalIncident, 'id' | 'timestamp'>
): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    await fetch('/api/analytics/incidents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        incident: {
          ...incident,
          id: `inc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          timestamp: new Date().toISOString(),
        },
      }),
    });
  } catch {
    // Never recursively throw from incident reporting
  }
}

export function initGlobalAnalyticsListeners(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  captureUtmContext();

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      void flushAnalyticsQueue(true);
    }
  });

  window.addEventListener('beforeunload', () => {
    void flushAnalyticsQueue(true);
  });

  window.addEventListener('error', (event) => {
    void reportAoIncident({
      category: 'application_error',
      severity: 'warning',
      source: 'window.error',
      message: String(event.message || 'Unhandled client runtime error').slice(0, 240),
      module: window.location.pathname || '/',
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason =
      event.reason instanceof Error
        ? event.reason.message
        : String(event.reason || 'Unhandled promise rejection');
    void reportAoIncident({
      category: 'application_error',
      severity: 'warning',
      source: 'unhandledrejection',
      message: reason.slice(0, 240),
      module: window.location.pathname || '/',
    });
  });
}

function computeProfileCompletionScore(creator: any): number {
  let score = 0;
  if (creator.avatar) score += 1;
  if (creator.bio && String(creator.bio).trim().length >= 30) score += 1;
  if (creator.primaryCategory) score += 1;
  if (creator.country && (creator.cityVillage || creator.locality || creator.region)) score += 1;
  if (creator.artStyle) score += 1;
  if ((creator.stats?.creationsCount || 0) > 0 || (creator.schoolDetails?.courses?.length || 0) > 0) score += 1;
  if (creator.mobileNumber || creator.coverPhoto) score += 1;
  if (creator.coverPhoto) score += 1;
  return Math.round((score / 8) * 100);
}

export async function syncPlatformSnapshotToAnalytics(input: {
  creators: any[];
  creations: any[];
  posts: any[];
  circles: any[];
  verifications: any[];
  events: any[];
  martItems: any[];
  martOrders: any[];
  primeCoupons: any[];
  platformFeedback: any[];
  awardNominations: any[];
  deletedProfiles: any[];
  userAlertsCount: number;
  pushNotificationsCount: number;
  socialLinks: any[];
}): Promise<void> {
  if (typeof window === 'undefined') return;

  const socialSet = new Set(input.socialLinks.map((s) => s.creatorId));
  const payload: AoPlatformSnapshotPayload = {
    capturedAt: new Date().toISOString(),
    creators: input.creators.map((c) => {
      const primeStatus = getPrimeSubscriptionStatus(c);
      return {
        id: c.id,
        userId: c.userId,
        aoId: c.aoId,
        displayName: c.artistName || c.name || 'Member',
        userType: c.userType || 'Professional Artist',
        profileType: c.profileType || 'Individual',
        primaryCategory: c.primaryCategory || 'Other',
        categories: Array.isArray(c.categories) ? c.categories : [c.primaryCategory || 'Other'],
        country: c.country || 'India',
        region: c.state || c.region || 'Unknown',
        city: c.cityVillage || c.locality || c.district || 'Unknown',
        tier: primeStatus.isEffectivePrime ? 'prime' : 'basic',
        primeActivatedAt: c.primeActivatedAt,
        primeExpiresAt: c.primeExpiresAt,
        primeExpiredAt: c.primeExpiredAt,
        verificationStatus: c.verificationStatus || 'none',
        isSuspended: Boolean(c.isSuspended),
        isFeatured: Boolean(c.isFeatured),
        joinedAt: c.joinedAt || new Date().toISOString(),
        followersCount: c.stats?.followersCount || 0,
        followingCount: c.stats?.followingCount || 0,
        creationsCount: c.stats?.creationsCount || 0,
        profileViews: c.stats?.profileViews || 0,
        completionScore: computeProfileCompletionScore(c),
        hasPortfolio: (c.stats?.creationsCount || 0) > 0,
        hasWhatsApp: Boolean(c.mobileNumber) || socialSet.has(c.id),
        hasSchoolCoursesCount: c.schoolDetails?.courses?.length || c.courses?.length || 0,
        hasSchoolGalleryCount: c.schoolDetails?.galleryImages?.length || c.galleryImages?.length || 0,
      };
    }),
    creations: input.creations.map((cr) => ({
      id: cr.id,
      creatorId: cr.creatorId,
      mediaType: cr.mediaType || 'image',
      category: cr.category || 'Other',
      likesCount: cr.likesCount || 0,
      createdAt: cr.createdAt || new Date().toISOString(),
    })),
    posts: input.posts.map((p) => ({
      id: p.id,
      creatorId: p.creatorId,
      postType: p.postType || 'artist',
      category: p.category || 'General',
      likesCount: p.likesCount || 0,
      commentsCount: p.commentsCount || (Array.isArray(p.comments) ? p.comments.length : 0),
      reachCount: p.reachCount || 0,
      circleId: p.circleId,
      createdAt: p.createdAt || new Date().toISOString(),
    })),
    circles: input.circles.map((ci) => ({
      id: ci.id,
      category: ci.category || 'Other',
      creatorId: ci.creatorId,
      memberCount: ci.memberCount || 0,
      isSchoolCircle: Boolean(ci.isSchoolCircle),
      schoolProfileId: ci.schoolProfileId,
      studentProfileIds: Array.isArray(ci.studentProfileIds) ? ci.studentProfileIds : [],
      createdAt: ci.createdAt || new Date().toISOString(),
    })),
    verifications: input.verifications.map((v) => ({
      id: v.id,
      userId: v.userId,
      primaryCategory: v.primaryCategory || 'Other',
      status: v.status || 'pending',
      submittedAt: v.submittedAt || new Date().toISOString(),
      reviewedAt: v.reviewedAt,
    })),
    events: input.events.map((ev) => ({
      id: ev.id,
      organizerId: ev.organizerId,
      category: ev.category || 'Other',
      eventCategory: ev.eventCategory,
      attendeesCount: ev.attendeesCount || 0,
      status: ev.status || 'Published',
      date: ev.date || '',
      createdAt: ev.createdAt,
    })),
    martItems: input.martItems.map((m) => ({
      id: m.id,
      title: m.title || m.category || m.id,
      sellerProfileId: m.sellerProfileId,
      sellerName: m.sellerName,
      category: m.category,
      editionType: m.editionType,
      price: m.price || 0,
      stock: m.stock || 0,
      isActive: Boolean(m.isActive),
      createdAt: m.createdAt || new Date().toISOString(),
    })),
    martOrders: input.martOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      buyerUserId: o.buyerUserId,
      city: o.city || 'Unknown',
      state: o.state || 'Unknown',
      paymentMethod: o.paymentMethod || 'upi',
      subtotal: o.subtotal || 0,
      shippingTotal: o.shippingTotal || 0,
      grandTotal: o.grandTotal || 0,
      createdAt: o.createdAt || new Date().toISOString(),
      items: Array.isArray(o.items)
        ? o.items.map((it: any) => ({
            itemId: it.itemId,
            title: it.title,
            price: it.price || 0,
            shippingFee: it.shippingFee || 0,
            quantity: it.quantity || 1,
            sellerProfileId: it.sellerProfileId,
            sellerName: it.sellerName,
            status: it.status || 'received',
          }))
        : [],
    })),
    primeCoupons: input.primeCoupons.map((cp) => ({
      id: cp.id,
      code: cp.code,
      scope: cp.scope,
      discountType: cp.discountType,
      discountValue: cp.discountValue || 0,
      usedCount: cp.usedCount || 0,
      isActive: Boolean(cp.isActive),
      createdAt: cp.createdAt || new Date().toISOString(),
    })),
    platformFeedback: input.platformFeedback.map((f) => ({
      id: f.id,
      type: f.type,
      area: f.area,
      status: f.status,
      rating: f.rating,
      createdAt: f.createdAt || new Date().toISOString(),
    })),
    awardNominations: input.awardNominations.map((n) => ({
      id: n.id,
      discipline: n.discipline,
      status: n.status,
      createdAt: n.createdAt || new Date().toISOString(),
    })),
    deletedProfiles: input.deletedProfiles.map((d) => ({
      id: d.id,
      profileId: d.profileId,
      userType: d.userType,
      profileType: d.profileType,
      primaryCategory: d.primaryCategory,
      location: d.location,
      tier: d.tier,
      deletedAt: d.deletedAt,
      deletedBy: d.deletedBy,
    })),
    userAlertsCount: input.userAlertsCount,
    pushNotificationsCount: input.pushNotificationsCount,
  };

  try {
    await fetch('/api/analytics/sync-snapshot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Silent resilience
  }
}
