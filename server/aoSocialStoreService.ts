import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Express, NextFunction, Request, RequestHandler, Response } from 'express';
import {
  verifyPlatformAdminToken,
  verifyPlatformUserToken,
  type VerifiedAdminSession,
  type VerifiedUserSession,
} from './aoAuthService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_BASE_DIR = path.resolve(__dirname, '..', '.ao-runtime-data');
const SOCIAL_STORE_PATH = path.resolve(DATA_BASE_DIR, 'ao-social-store.json');
const AUTH_STORE_PATH = path.resolve(DATA_BASE_DIR, 'ao-auth-store.json');

interface SocialStoreData {
  version: number;
  updatedAt: string;
  creators: Record<string, Record<string, any>>;
  creations: Record<string, Record<string, any>>;
  posts: Record<string, Record<string, any>>;
  circles: Record<string, Record<string, any>>;
  networks: Record<string, Record<string, any>>;
  socialLinks: Record<string, Record<string, any>>;
  events: Record<string, Record<string, any>>;
  verifications: Record<string, Record<string, any>>;
  deletedProfileIds: string[];
}

interface SocialAuthContext {
  admin: VerifiedAdminSession | null;
  user: VerifiedUserSession | null;
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const ID_REGEX = /^[a-zA-Z0-9._:@-]{2,140}$/;

function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && ID_REGEX.test(value.trim());
}

function isDemoId(id?: unknown): boolean {
  if (typeof id !== 'string') return false;
  const lower = id.trim().toLowerCase();
  return lower.startsWith('demo-') || lower.startsWith('mock-');
}

function isDemoEmail(email?: unknown): boolean {
  return typeof email === 'string' && email.trim().toLowerCase().endsWith('@artistocean.demo');
}

function sanitizeJsonValue(value: unknown, depth = 0): any {
  if (depth > 8) return undefined;
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.length > 250_000 ? value.slice(0, 250_000) : value;
  const t = typeof value;
  if (t === 'number') return Number.isFinite(value) ? value : 0;
  if (t === 'boolean') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 200).map((item) => sanitizeJsonValue(item, depth + 1));
  }
  if (t === 'object') {
    const out: Record<string, any> = {};
    let count = 0;
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k)) continue;
      if (count++ > 120) break;
      const sanitized = sanitizeJsonValue(v, depth + 1);
      if (sanitized !== undefined) {
        out[k] = sanitized;
      }
    }
    return out;
  }
  return undefined;
}

function createEmptyStore(): SocialStoreData {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    creators: {},
    creations: {},
    posts: {},
    circles: {},
    networks: {},
    socialLinks: {},
    events: {},
    verifications: {},
    deletedProfileIds: [],
  };
}

function loadSocialStore(): SocialStoreData {
  const empty = createEmptyStore();
  try {
    if (!SOCIAL_STORE_PATH.startsWith(DATA_BASE_DIR + path.sep)) return empty;
    if (!fs.existsSync(SOCIAL_STORE_PATH)) return empty;
    const raw = fs.readFileSync(SOCIAL_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      version: Number.isFinite(parsed?.version) && parsed.version >= 1 ? parsed.version : 1,
      updatedAt: typeof parsed?.updatedAt === 'string' ? parsed.updatedAt : empty.updatedAt,
      creators: parsed?.creators && typeof parsed.creators === 'object' ? parsed.creators : {},
      creations: parsed?.creations && typeof parsed.creations === 'object' ? parsed.creations : {},
      posts: parsed?.posts && typeof parsed.posts === 'object' ? parsed.posts : {},
      circles: parsed?.circles && typeof parsed.circles === 'object' ? parsed.circles : {},
      networks: parsed?.networks && typeof parsed.networks === 'object' ? parsed.networks : {},
      socialLinks: parsed?.socialLinks && typeof parsed.socialLinks === 'object' ? parsed.socialLinks : {},
      events: parsed?.events && typeof parsed.events === 'object' ? parsed.events : {},
      verifications: parsed?.verifications && typeof parsed.verifications === 'object' ? parsed.verifications : {},
      deletedProfileIds: Array.isArray(parsed?.deletedProfileIds)
        ? parsed.deletedProfileIds.filter((x: unknown): x is string => isSafeId(x))
        : [],
    };
  } catch (err) {
    console.error('Social store load error:', err);
    return empty;
  }
}

const sseClients = new Set<Response>();

function broadcastVersion(version: number, updatedAt: string): void {
  const payload = `event: social-update\ndata: ${JSON.stringify({ version, updatedAt })}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

function saveSocialStore(store: SocialStoreData): void {
  try {
    if (!SOCIAL_STORE_PATH.startsWith(DATA_BASE_DIR + path.sep)) return;
    fs.mkdirSync(DATA_BASE_DIR, { recursive: true });
    store.version = (store.version || 0) + 1;
    store.updatedAt = new Date().toISOString();
    const tmp = `${SOCIAL_STORE_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmp, SOCIAL_STORE_PATH);
    broadcastVersion(store.version, store.updatedAt);
  } catch (err) {
    console.error('Social store write error:', err);
  }
}

function backfillMissingProfilesFromAuthStore(store: SocialStoreData): boolean {
  try {
    if (!AUTH_STORE_PATH.startsWith(DATA_BASE_DIR + path.sep)) return false;
    if (!fs.existsSync(AUTH_STORE_PATH)) return false;
    const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    const users = parsed?.users && typeof parsed.users === 'object' ? Object.values(parsed.users) : [];
    const deletedSet = new Set(store.deletedProfileIds);
    let didMutate = false;

    for (const u of users as any[]) {
      if (!u || typeof u !== 'object' || !isSafeId(u.id)) continue;
      if (isDemoId(u.id) || isDemoId(u.profileId) || isDemoEmail(u.email)) continue;
      const profileId = isSafeId(u.profileId) ? u.profileId : `creator-${u.id}`;
      if (deletedSet.has(profileId) || deletedSet.has(u.id)) continue;

      const alreadyExists = Object.values(store.creators).some(
        (c) => c && (c.id === profileId || c.userId === u.id)
      );
      if (alreadyExists) continue;

      store.creators[profileId] = {
        id: profileId,
        userId: u.id,
        name: typeof u.name === 'string' && u.name.trim() ? u.name.trim().slice(0, 120) : 'ArtistOcean Member',
        artistName: typeof u.name === 'string' && u.name.trim() ? u.name.trim().slice(0, 120) : 'ArtistOcean Member',
        email: typeof u.email === 'string' ? u.email : undefined,
        mobileNumber: typeof u.mobileNumber === 'string' ? u.mobileNumber : undefined,
        avatar: '',
        bio: '',
        experienceYears: 0,
        primaryCategory: 'Visual Art',
        categories: ['Visual Art'],
        artStyle: '',
        creatorType: 'independent',
        userType: 'Professional Artist',
        profileType: 'Individual',
        country: 'India',
        region: '',
        locality: '',
        tier: 'basic',
        verificationStatus: 'pending',
        isSuspended: u.status === 'suspended',
        isFeatured: false,
        joinedAt: typeof u.createdAt === 'string' ? u.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
        stats: {
          followersCount: 0,
          followingCount: 0,
          creationsCount: 0,
          profileViews: 0,
        },
      };
      didMutate = true;
    }

    return didMutate;
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  return match ? match[1].trim() : null;
}

function resolveAuthContext(req: Request): SocialAuthContext {
  const token = extractBearerToken(req);
  if (!token) return { admin: null, user: null };
  const admin = verifyPlatformAdminToken(token);
  if (admin) return { admin, user: null };
  const user = verifyPlatformUserToken(token);
  return { admin: null, user };
}

function requireUserOrAdmin(req: Request, res: Response, next: NextFunction) {
  const auth = resolveAuthContext(req);
  if (!auth.admin && !auth.user) {
    return res.status(401).json({ error: 'Authentication is required to update community records.' });
  }
  (req as Request & { socialAuth?: SocialAuthContext }).socialAuth = auth;
  next();
}

function isProfileOwnedByUser(profile: Record<string, any> | undefined, user: VerifiedUserSession | null): boolean {
  if (!profile || !user) return false;
  return profile.userId === user.userId || profile.id === user.profileId;
}

function sanitizeCreatorForViewer(
  creator: Record<string, any>,
  auth: SocialAuthContext
): Record<string, any> {
  if (auth.admin || isProfileOwnedByUser(creator, auth.user)) {
    return creator;
  }

  // Public directory projection: strip private personal contact details and identity documents
  const safe: Record<string, any> = { ...creator };
  delete safe.email;
  delete safe.mobileNumber;
  delete safe.passwordHash;
  delete safe.resetTokenHash;
  delete safe.emailVerificationTokenHash;
  delete safe.panNumber;
  delete safe.aadhaarNumber;
  delete safe.bankDetails;
  delete safe.verificationDocs;

  if (safe.bandDetails && typeof safe.bandDetails === 'object') {
    const bandCopy = { ...safe.bandDetails };
    delete bandCopy.bandEmail;
    delete bandCopy.contactPhone;
    safe.bandDetails = bandCopy;
  }
  if (safe.schoolDetails && typeof safe.schoolDetails === 'object') {
    const schoolCopy = { ...safe.schoolDetails };
    delete schoolCopy.officialEmail;
    delete schoolCopy.contactNumber;
    safe.schoolDetails = schoolCopy;
  }
  if (safe.organizationDetails && typeof safe.organizationDetails === 'object') {
    const orgCopy = { ...safe.organizationDetails };
    delete orgCopy.officialEmail;
    delete orgCopy.contactNumber;
    safe.organizationDetails = orgCopy;
  }

  return safe;
}

function sanitizeCreatorForWrite(
  rawInput: Record<string, any>,
  existing: Record<string, any> | undefined,
  auth: SocialAuthContext
): Record<string, any> {
  const cleaned = sanitizeJsonValue(rawInput) || {};
  const profileId = isSafeId(cleaned.id)
    ? cleaned.id.trim()
    : existing && isSafeId(existing.id)
    ? existing.id
    : `creator-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

  const result: Record<string, any> = {
    ...(existing || {}),
    ...cleaned,
    id: profileId,
  };

  if (auth.admin) {
    result.userId = isSafeId(cleaned.userId)
      ? cleaned.userId
      : existing?.userId || `user-${profileId}`;
    return result;
  }

  // Regular authenticated user: lock ownership and privileged status fields
  const userId = auth.user!.userId;
  result.userId = userId;
  result.isAdmin = false;
  result.isSuspended = Boolean(existing?.isSuspended);
  result.isFeatured = Boolean(existing?.isFeatured);

  if (existing) {
    result.verificationStatus = existing.verificationStatus;
    result.tier = existing.tier;
    result.primeActivatedAt = existing.primeActivatedAt;
    result.primeExpiresAt = existing.primeExpiresAt;
    result.primeExpiredAt = existing.primeExpiredAt;
  } else {
    result.tier = 'basic';
    result.verificationStatus =
      !result.profileType || result.profileType === 'Individual' ? 'pending' : 'none';
    result.isFeatured = false;
    result.isSuspended = false;
  }

  return result;
}

function sanitizeCreationForWrite(raw: Record<string, any>, creatorId: string): Record<string, any> | null {
  const cleaned = sanitizeJsonValue(raw);
  if (!cleaned || !isSafeId(cleaned.id)) return null;
  return { ...cleaned, creatorId };
}

function sanitizePostForWrite(raw: Record<string, any>, creatorId: string): Record<string, any> | null {
  const cleaned = sanitizeJsonValue(raw);
  if (!cleaned || !isSafeId(cleaned.id)) return null;
  return { ...cleaned, creatorId };
}

export function attachAoSocialStoreServer(
  app: Express,
  options: {
    requireAdminMiddleware: RequestHandler;
    rateLimiter: RequestHandler;
  }
): void {
  const { requireAdminMiddleware, rateLimiter } = options;

  // Ensure store file exists and backfill any pre-existing auth users on startup
  const initialStore = loadSocialStore();
  if (backfillMissingProfilesFromAuthStore(initialStore) || !fs.existsSync(SOCIAL_STORE_PATH)) {
    saveSocialStore(initialStore);
  }

  // Lightweight version check for low-overhead cross-browser sync
  app.get('/api/social/version', (_req, res) => {
    const store = loadSocialStore();
    return res.json({
      version: store.version,
      updatedAt: store.updatedAt,
      creatorCount: Object.keys(store.creators).length,
    });
  });

  // Real-time Server-Sent Events stream for instant updates across browsers/devices
  app.get('/api/social/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const store = loadSocialStore();
    res.write(
      `event: social-update\ndata: ${JSON.stringify({ version: store.version, updatedAt: store.updatedAt })}\n\n`
    );

    sseClients.add(res);
    const keepAlive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepAlive);
        sseClients.delete(res);
      }
    }, 25_000);

    req.on('close', () => {
      clearInterval(keepAlive);
      sseClients.delete(res);
    });
  });

  // Centralized public + viewer-scoped state fetch
  app.get('/api/social/state', (req, res) => {
    const auth = resolveAuthContext(req);
    const store = loadSocialStore();

    if (backfillMissingProfilesFromAuthStore(store)) {
      saveSocialStore(store);
    }

    const deletedSet = new Set(store.deletedProfileIds);
    const creators = Object.values(store.creators)
      .filter((c) => c && isSafeId(c.id) && !deletedSet.has(c.id) && !isDemoId(c.id) && !isDemoEmail(c.email))
      .map((c) => sanitizeCreatorForViewer(c, auth))
      .sort((a, b) => String(b.joinedAt || '').localeCompare(String(a.joinedAt || '')));

    const creations = Object.values(store.creations)
      .filter((c) => c && isSafeId(c.id) && !deletedSet.has(c.creatorId) && !isDemoId(c.id))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const posts = Object.values(store.posts)
      .filter((p) => p && isSafeId(p.id) && !deletedSet.has(p.creatorId) && !isDemoId(p.id))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const circles = Object.values(store.circles).filter((c) => c && isSafeId(c.id));
    const networks = Object.values(store.networks).filter((n) => n && isSafeId(n.id));
    const socialLinks = Object.values(store.socialLinks).filter(
      (s) => s && isSafeId(s.id) && !deletedSet.has(s.creatorId)
    );
    const events = Object.values(store.events).filter(
      (e) => e && isSafeId(e.id) && (!e.organizerId || !deletedSet.has(e.organizerId))
    );

    // Verification applications strictly restricted to Admin or owning applicant
    const verifications = auth.admin
      ? Object.values(store.verifications).filter((v) => v && isSafeId(v.id))
      : auth.user
      ? Object.values(store.verifications).filter(
          (v) =>
            v &&
            isSafeId(v.id) &&
            (v.userId === auth.user!.userId || v.userId === auth.user!.profileId)
        )
      : [];

    return res.json({
      version: store.version,
      updatedAt: store.updatedAt,
      creators,
      creations,
      posts,
      circles,
      networks,
      socialLinks,
      events,
      verifications,
      deletedProfileIds: store.deletedProfileIds,
    });
  });

  // Upsert one or more owned profiles (+ optional bundled onboarding records)
  app.post('/api/social/profiles/upsert', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const rawProfiles: unknown[] = Array.isArray(req.body?.profiles)
      ? req.body.profiles
      : req.body?.profile
      ? [req.body.profile]
      : [];

    if (rawProfiles.length === 0 || rawProfiles.length > 5) {
      return res.status(400).json({ error: 'Provide between 1 and 5 valid profiles.' });
    }

    const store = loadSocialStore();
    const deletedSet = new Set(store.deletedProfileIds);
    const ownedIds = new Set<string>();
    const savedProfiles: Record<string, any>[] = [];

    for (const rawProfile of rawProfiles) {
      if (!rawProfile || typeof rawProfile !== 'object') continue;
      const incoming = rawProfile as Record<string, any>;
      if (!isSafeId(incoming.id)) {
        return res.status(400).json({ error: 'Profile ID is required and must be valid.' });
      }
      const id = incoming.id.trim();
      if (isDemoId(id) || isDemoEmail(incoming.email)) {
        return res.status(400).json({ error: 'Demo profiles cannot be published to the central directory.' });
      }
      if (deletedSet.has(id) && !auth.admin) {
        return res.status(403).json({ error: 'This profile was permanently deleted.' });
      }

      const existing = store.creators[id];
      if (!auth.admin && existing && existing.userId !== auth.user!.userId && existing.id !== auth.user!.profileId) {
        return res.status(403).json({ error: 'You can only update your own profile.' });
      }

      const sanitized = sanitizeCreatorForWrite(incoming, existing, auth);
      store.creators[id] = sanitized;
      ownedIds.add(id);
      savedProfiles.push(sanitizeCreatorForViewer(sanitized, auth));
    }

    // Optional bundled creations from onboarding / profile sync
    if (Array.isArray(req.body?.creations)) {
      for (const rawCreation of req.body.creations.slice(0, 30)) {
        if (!rawCreation || typeof rawCreation !== 'object') continue;
        const c = rawCreation as Record<string, any>;
        const creatorId = isSafeId(c.creatorId) ? c.creatorId.trim() : '';
        if (!creatorId || (!auth.admin && !ownedIds.has(creatorId))) continue;
        const sanitized = sanitizeCreationForWrite(c, creatorId);
        if (sanitized) store.creations[sanitized.id] = sanitized;
      }
    }

    // Optional bundled posts
    if (Array.isArray(req.body?.posts)) {
      for (const rawPost of req.body.posts.slice(0, 20)) {
        if (!rawPost || typeof rawPost !== 'object') continue;
        const p = rawPost as Record<string, any>;
        const creatorId = isSafeId(p.creatorId) ? p.creatorId.trim() : '';
        if (!creatorId || (!auth.admin && !ownedIds.has(creatorId))) continue;
        const sanitized = sanitizePostForWrite(p, creatorId);
        if (sanitized) store.posts[sanitized.id] = sanitized;
      }
    }

    // Optional bundled social links
    if (Array.isArray(req.body?.socialLinks)) {
      for (const rawLink of req.body.socialLinks.slice(0, 20)) {
        if (!rawLink || typeof rawLink !== 'object') continue;
        const s = sanitizeJsonValue(rawLink);
        if (!s || !isSafeId(s.id) || !isSafeId(s.creatorId)) continue;
        if (!auth.admin && !ownedIds.has(s.creatorId)) continue;
        store.socialLinks[s.id] = s;
      }
    }

    // Optional bundled networks
    if (Array.isArray(req.body?.networks)) {
      for (const rawNet of req.body.networks.slice(0, 20)) {
        if (!rawNet || typeof rawNet !== 'object') continue;
        const n = sanitizeJsonValue(rawNet);
        if (!n || !isSafeId(n.id)) continue;
        if (!store.networks[n.id]) {
          store.networks[n.id] = n;
        }
      }
    }

    // Optional bundled circles (add new ones only, never wipe existing members)
    if (Array.isArray(req.body?.circles)) {
      for (const rawCircle of req.body.circles.slice(0, 30)) {
        if (!rawCircle || typeof rawCircle !== 'object') continue;
        const c = sanitizeJsonValue(rawCircle);
        if (!c || !isSafeId(c.id)) continue;
        const existingCircle = store.circles[c.id];
        if (!existingCircle) {
          store.circles[c.id] = c;
        } else if (Array.isArray(c.studentProfileIds)) {
          const mergedStudents = Array.from(
            new Set([
              ...(Array.isArray(existingCircle.studentProfileIds) ? existingCircle.studentProfileIds : []),
              ...c.studentProfileIds,
            ])
          );
          store.circles[c.id] = {
            ...existingCircle,
            studentProfileIds: mergedStudents,
            memberCount: Math.max(Number(existingCircle.memberCount) || 1, 1 + mergedStudents.length),
          };
        }
      }
    }

    // Optional verification application
    if (req.body?.verification && typeof req.body.verification === 'object') {
      const v = sanitizeJsonValue(req.body.verification);
      if (v && isSafeId(v.id)) {
        store.verifications[v.id] = {
          ...v,
          userId: auth.admin && isSafeId(v.userId) ? v.userId : auth.user!.userId,
          status: auth.admin ? v.status || 'pending' : 'pending',
        };
      }
    }

    saveSocialStore(store);

    return res.json({
      ok: true,
      version: store.version,
      updatedAt: store.updatedAt,
      profiles: savedProfiles,
    });
  });

  // Upsert creation (owner or admin)
  app.post('/api/social/creations/upsert', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const raw = req.body?.creation;
    if (!raw || typeof raw !== 'object' || !isSafeId(raw.id) || !isSafeId(raw.creatorId)) {
      return res.status(400).json({ error: 'Valid creation object with id and creatorId is required.' });
    }
    const store = loadSocialStore();
    const creator = store.creators[raw.creatorId];
    const isAllowedOwner =
      isProfileOwnedByUser(creator, auth.user) ||
      (!creator && auth.user && raw.creatorId === auth.user.profileId);
    if (!auth.admin && !isAllowedOwner) {
      return res.status(403).json({ error: 'You can only publish creations to your own profile.' });
    }
    const sanitized = sanitizeCreationForWrite(raw, raw.creatorId);
    if (!sanitized) return res.status(400).json({ error: 'Invalid creation payload.' });
    store.creations[sanitized.id] = sanitized;
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, creation: sanitized });
  });

  // Upsert post (owner or admin)
  app.post('/api/social/posts/upsert', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const raw = req.body?.post;
    if (!raw || typeof raw !== 'object' || !isSafeId(raw.id) || !isSafeId(raw.creatorId)) {
      return res.status(400).json({ error: 'Valid post object with id and creatorId is required.' });
    }
    const store = loadSocialStore();
    const existing = store.posts[raw.id];
    const targetCreatorId = existing?.creatorId || raw.creatorId;
    const creator = store.creators[targetCreatorId];
    const isAllowedOwner =
      isProfileOwnedByUser(creator, auth.user) ||
      (!creator && auth.user && targetCreatorId === auth.user.profileId);
    if (!auth.admin && !isAllowedOwner) {
      return res.status(403).json({ error: 'You can only modify your own posts.' });
    }
    const sanitized = sanitizePostForWrite(raw, targetCreatorId);
    if (!sanitized) return res.status(400).json({ error: 'Invalid post payload.' });
    store.posts[sanitized.id] = sanitized;
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, post: sanitized });
  });

  // Delete post (owner or admin)
  app.delete('/api/social/posts/:postId', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const postId = req.params.postId;
    if (!isSafeId(postId)) return res.status(400).json({ error: 'Invalid post ID.' });
    const store = loadSocialStore();
    const existing = store.posts[postId];
    if (!existing) return res.json({ ok: true, version: store.version });
    const creator = store.creators[existing.creatorId];
    if (!auth.admin && !isProfileOwnedByUser(creator, auth.user)) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }
    delete store.posts[postId];
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version });
  });

  // Delete profile (owner or admin) with permanent tombstone across all browsers
  app.delete('/api/social/profiles/:profileId', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const profileId = req.params.profileId;
    if (!isSafeId(profileId)) return res.status(400).json({ error: 'Invalid profile ID.' });

    const store = loadSocialStore();
    const target = store.creators[profileId];
    if (!target && !auth.admin) {
      return res.status(404).json({ error: 'Profile not found.' });
    }
    if (!auth.admin && !isProfileOwnedByUser(target, auth.user)) {
      return res.status(403).json({ error: 'You can only delete your own profile.' });
    }

    const idsToRemove = new Set<string>([profileId]);
    if (Array.isArray(req.body?.relatedProfileIds)) {
      for (const relId of req.body.relatedProfileIds) {
        if (!isSafeId(relId)) continue;
        const relProfile = store.creators[relId];
        if (auth.admin || isProfileOwnedByUser(relProfile, auth.user)) {
          idsToRemove.add(relId);
        }
      }
    }

    for (const id of idsToRemove) {
      delete store.creators[id];
      if (!store.deletedProfileIds.includes(id)) {
        store.deletedProfileIds.push(id);
      }
    }
    for (const [cid, cr] of Object.entries(store.creations)) {
      if (idsToRemove.has(cr.creatorId)) delete store.creations[cid];
    }
    for (const [pid, post] of Object.entries(store.posts)) {
      if (idsToRemove.has(post.creatorId)) delete store.posts[pid];
    }
    for (const [sid, link] of Object.entries(store.socialLinks)) {
      if (idsToRemove.has(link.creatorId)) delete store.socialLinks[sid];
    }
    for (const [vid, verif] of Object.entries(store.verifications)) {
      if (idsToRemove.has(verif.userId) || (target && verif.userId === target.userId)) {
        delete store.verifications[vid];
      }
    }
    for (const [eid, ev] of Object.entries(store.events)) {
      if (ev.organizerId && idsToRemove.has(ev.organizerId)) delete store.events[eid];
    }

    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, deletedProfileIds: Array.from(idsToRemove) });
  });

  // Submit verification application (authenticated user)
  app.post('/api/social/verifications/submit', rateLimiter, requireUserOrAdmin, (req, res) => {
    const auth = (req as Request & { socialAuth?: SocialAuthContext }).socialAuth!;
    const v = sanitizeJsonValue(req.body?.verification);
    if (!v || !isSafeId(v.id)) {
      return res.status(400).json({ error: 'Valid verification application is required.' });
    }
    const store = loadSocialStore();
    const record = {
      ...v,
      userId: auth.admin && isSafeId(v.userId) ? v.userId : auth.user!.userId,
      status: 'pending',
    };
    store.verifications[record.id] = record;
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, verification: record });
  });

  // Admin-only moderation updates (suspend, feature, verification badge, prime tier)
  app.patch('/api/admin/social/profiles/:profileId', requireAdminMiddleware, (req, res) => {
    const profileId = req.params.profileId;
    if (!isSafeId(profileId)) return res.status(400).json({ error: 'Invalid profile ID.' });
    const store = loadSocialStore();
    const existing = store.creators[profileId];
    if (!existing) return res.status(404).json({ error: 'Profile not found.' });

    const allowedFields = [
      'isSuspended',
      'isFeatured',
      'verificationStatus',
      'tier',
      'primeActivatedAt',
      'primeExpiresAt',
      'primeExpiredAt',
    ] as const;
    const updated = { ...existing };
    for (const key of allowedFields) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, key)) {
        updated[key] = sanitizeJsonValue(req.body[key]);
      }
    }
    store.creators[profileId] = updated;
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, profile: updated });
  });

  // Admin-only verification review
  app.patch('/api/admin/social/verifications/:id', requireAdminMiddleware, (req, res) => {
    const id = req.params.id;
    const status = req.body?.status;
    if (!isSafeId(id) || !['pending', 'verified', 'rejected', 'none'].includes(status)) {
      return res.status(400).json({ error: 'Valid verification id and status are required.' });
    }
    const store = loadSocialStore();
    const appRec = store.verifications[id];
    if (!appRec) return res.status(404).json({ error: 'Verification application not found.' });

    appRec.status = status;
    appRec.reviewedAt = new Date().toISOString();
    store.verifications[id] = appRec;

    for (const [cid, c] of Object.entries(store.creators)) {
      if (c.userId === appRec.userId || c.id === appRec.userId) {
        store.creators[cid] = { ...c, verificationStatus: status };
      }
    }
    saveSocialStore(store);
    return res.json({ ok: true, version: store.version, verification: appRec });
  });
}
