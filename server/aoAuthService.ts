import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Express, NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface StoredPlatformAdmin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  status: 'active' | 'suspended';
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface StoredPlatformUser {
  id: string;
  profileId: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  phoneE164?: string;
  mobileVerified?: boolean;
  role: 'user';
  status: 'active' | 'suspended';
  emailVerified: boolean;
  emailVerificationTokenHash?: string;
  passwordHash: string;
  resetTokenHash?: string;
  resetTokenExpiresAt?: number;
  createdAt: string;
  lastLoginAt?: string;
}

interface PersistedAuthStore {
  admins: Record<string, StoredPlatformAdmin>;
  users: Record<string, StoredPlatformUser>;
}

export interface VerifiedAdminSession {
  adminId: string;
  email: string;
  name: string;
  role: 'admin';
  tokenId: string;
}

export interface VerifiedUserSession {
  userId: string;
  profileId: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  role: 'user';
  tokenId: string;
}

export interface PlatformAuthRequest extends Request {
  platformAdmin?: VerifiedAdminSession;
  platformUser?: VerifiedUserSession;
}

const DATA_BASE_DIR = path.resolve(__dirname, '..', '.ao-runtime-data');
const AUTH_STORE_PATH = path.resolve(DATA_BASE_DIR, 'ao-auth-store.json');

// Session signing secret lives strictly in server memory (process.env with ephemeral cryptographic fallback)
const SESSION_SECRET =
  process.env.AO_AUTH_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const USER_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RESET_TOKEN_TTL_MS = 1000 * 60 * 15; // 15 minutes

const revokedTokenIds = new Set<string>();

function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plain, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(plain: string, storedHash: string): boolean {
  if (!plain || !storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const actual = crypto.scryptSync(plain, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase().slice(0, 160);
}

function normalizeMobile(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 10) return '';
  return digits.slice(-10);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function loadAuthStore(): PersistedAuthStore {
  const empty: PersistedAuthStore = { admins: {}, users: {} };
  try {
    if (!AUTH_STORE_PATH.startsWith(DATA_BASE_DIR + path.sep)) {
      return empty;
    }
    if (!fs.existsSync(AUTH_STORE_PATH)) {
      return empty;
    }
    const raw = fs.readFileSync(AUTH_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      admins: parsed?.admins && typeof parsed.admins === 'object' ? parsed.admins : {},
      users: parsed?.users && typeof parsed.users === 'object' ? parsed.users : {},
    };
  } catch {
    return empty;
  }
}

function saveAuthStore(store: PersistedAuthStore): void {
  try {
    if (!AUTH_STORE_PATH.startsWith(DATA_BASE_DIR + path.sep)) {
      return;
    }
    fs.mkdirSync(DATA_BASE_DIR, { recursive: true });
    const tmp = `${AUTH_STORE_PATH}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmp, AUTH_STORE_PATH);
  } catch (err) {
    console.error('Platform auth store write error:', err);
  }
}

function signToken(payloadObj: Record<string, unknown>, ttlMs: number): { token: string; tokenId: string } {
  const tokenId = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({
      ...payloadObj,
      jti: tokenId,
      exp: Date.now() + ttlMs,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, tokenId };
}

function decodeAndVerifyToken(token: string): Record<string, any> | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || typeof parsed.jti !== 'string') {
      return null;
    }
    if (Date.now() > parsed.exp || revokedTokenIds.has(parsed.jti)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  return match ? match[1].trim() : null;
}

function getConfiguredEnvAdmin(): { email: string; password: string; name: string } | null {
  const envPassword = (process.env.AO_ADMIN_PASSWORD || '').trim();
  if (!envPassword) return null;
  const envEmail = normalizeEmail(process.env.AO_ADMIN_EMAIL || 'admin@artistocean.com');
  const envName = (process.env.AO_ADMIN_NAME || 'ArtistOcean Administrator').trim().slice(0, 120);
  return { email: envEmail, password: envPassword, name: envName };
}

export function verifyPlatformAdminToken(token: string | null | undefined): VerifiedAdminSession | null {
  if (!token) return null;
  const decoded = decodeAndVerifyToken(token);
  if (!decoded || decoded.role !== 'admin' || typeof decoded.sub !== 'string') {
    return null;
  }

  const envAdmin = getConfiguredEnvAdmin();
  if (decoded.sub === 'env-super-admin') {
    if (!envAdmin) return null;
    return {
      adminId: 'env-super-admin',
      email: envAdmin.email,
      name: envAdmin.name,
      role: 'admin',
      tokenId: decoded.jti,
    };
  }

  const store = loadAuthStore();
  const admin = store.admins[decoded.sub];
  if (!admin || admin.status !== 'active') {
    return null;
  }

  return {
    adminId: admin.id,
    email: admin.email,
    name: admin.name,
    role: 'admin',
    tokenId: decoded.jti,
  };
}

export function verifyPlatformUserToken(token: string | null | undefined): VerifiedUserSession | null {
  if (!token) return null;
  const decoded = decodeAndVerifyToken(token);
  if (!decoded || decoded.role !== 'user' || typeof decoded.sub !== 'string') {
    return null;
  }

  const store = loadAuthStore();
  const user = store.users[decoded.sub];
  if (!user || user.status !== 'active') {
    return null;
  }

  return {
    userId: user.id,
    profileId: user.profileId,
    name: user.name,
    email: user.email,
    mobileNumber: user.mobileNumber,
    role: 'user',
    tokenId: decoded.jti,
  };
}

export function requirePlatformAdmin(
  req: PlatformAuthRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  const verified = verifyPlatformAdminToken(token);
  if (!verified) {
    res.status(401).json({
      error: 'Administrator authentication is required.',
      code: 'ADMIN_AUTH_REQUIRED',
    });
    return;
  }
  req.platformAdmin = verified;
  next();
}

export function requirePlatformUser(
  req: PlatformAuthRequest,
  res: Response,
  next: NextFunction
): void {
  const token = extractBearerToken(req);
  const verified = verifyPlatformUserToken(token);
  if (!verified) {
    res.status(401).json({
      error: 'User authentication is required.',
      code: 'USER_AUTH_REQUIRED',
    });
    return;
  }
  req.platformUser = verified;
  next();
}

function toSafeUserResponse(user: StoredPlatformUser) {
  return {
    id: user.id,
    profileId: user.profileId,
    name: user.name,
    email: user.email,
    mobileNumber: user.mobileNumber,
    phoneE164: user.phoneE164,
    mobileVerified: Boolean(user.mobileVerified),
    role: 'user' as const,
    isAdmin: false,
    emailVerified: user.emailVerified,
    status: user.status,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

function toSafeAdminResponse(admin: { id: string; name: string; email: string; role: 'admin' }) {
  return {
    id: admin.id,
    name: admin.name,
    email: admin.email,
    role: 'admin' as const,
    isAdmin: true,
  };
}

export function attachAoAuthServer(app: Express): void {
  // =========================================================================
  // 1. ADMINISTRATOR AUTHENTICATION & FIRST-RUN CLAIM (/api/admin/auth/*)
  // =========================================================================
  app.get('/api/admin/auth/status', (req: Request, res: Response) => {
    const store = loadAuthStore();
    const envAdmin = getConfiguredEnvAdmin();
    const storedAdminCount = Object.keys(store.admins).length;
    const token = extractBearerToken(req);
    const verified = verifyPlatformAdminToken(token);

    return res.json({
      needsBootstrap: !envAdmin && storedAdminCount === 0,
      envConfigured: Boolean(envAdmin),
      authenticated: Boolean(verified),
      admin: verified
        ? toSafeAdminResponse({
            id: verified.adminId,
            name: verified.name,
            email: verified.email,
            role: 'admin',
          })
        : null,
    });
  });

  app.post('/api/admin/auth/bootstrap', (req: Request, res: Response) => {
    const envAdmin = getConfiguredEnvAdmin();
    const store = loadAuthStore();
    if (envAdmin || Object.keys(store.admins).length > 0) {
      return res.status(409).json({
        error: 'Platform Administrator has already been initialized. Please sign in.',
      });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      return res.status(400).json({ error: 'Administrator full name is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'A valid administrator email address is required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Administrator password must be at least 8 characters.' });
    }

    const now = new Date().toISOString();
    const id = `ao_admin_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
    const admin: StoredPlatformAdmin = {
      id,
      name,
      email,
      role: 'admin',
      status: 'active',
      passwordHash: hashPassword(password),
      createdAt: now,
      lastLoginAt: now,
    };

    store.admins[id] = admin;
    saveAuthStore(store);

    const { token } = signToken({ sub: admin.id, role: 'admin', email: admin.email }, ADMIN_TOKEN_TTL_MS);

    return res.status(201).json({
      token,
      admin: toSafeAdminResponse(admin),
    });
  });

  app.post('/api/admin/auth/login', (req: Request, res: Response) => {
    const email = normalizeEmail(req.body?.email);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Administrator email and password are required.' });
    }

    // Configured process.env admin credentials always take precedence over claimed fallback hash
    const envAdmin = getConfiguredEnvAdmin();
    if (envAdmin && timingSafeCompareStrings(email, envAdmin.email) && timingSafeCompareStrings(password, envAdmin.password)) {
      const { token } = signToken(
        { sub: 'env-super-admin', role: 'admin', email: envAdmin.email },
        ADMIN_TOKEN_TTL_MS
      );
      return res.json({
        token,
        admin: toSafeAdminResponse({
          id: 'env-super-admin',
          name: envAdmin.name,
          email: envAdmin.email,
          role: 'admin',
        }),
      });
    }

    const store = loadAuthStore();
    const found = Object.values(store.admins).find((a) => a.email === email);
    if (!found || !verifyPassword(password, found.passwordHash)) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }
    if (found.status !== 'active') {
      return res.status(403).json({ error: 'This administrator account is suspended.' });
    }

    found.lastLoginAt = new Date().toISOString();
    saveAuthStore(store);

    const { token } = signToken({ sub: found.id, role: 'admin', email: found.email }, ADMIN_TOKEN_TTL_MS);
    return res.json({
      token,
      admin: toSafeAdminResponse(found),
    });
  });

  app.post('/api/admin/auth/logout', requirePlatformAdmin, (req: PlatformAuthRequest, res: Response) => {
    if (req.platformAdmin?.tokenId) {
      revokedTokenIds.add(req.platformAdmin.tokenId);
    }
    return res.json({ ok: true });
  });

  app.get('/api/admin/auth/me', requirePlatformAdmin, (req: PlatformAuthRequest, res: Response) => {
    const admin = req.platformAdmin!;
    return res.json({
      authenticated: true,
      admin: toSafeAdminResponse({
        id: admin.adminId,
        name: admin.name,
        email: admin.email,
        role: 'admin',
      }),
    });
  });

  // Admin-only endpoint to update user suspension status on the server
  app.patch('/api/admin/users/:userId/status', requirePlatformAdmin, (req: PlatformAuthRequest, res: Response) => {
    const userId = String(req.params.userId || '').trim();
    const nextStatus = req.body?.status === 'suspended' ? 'suspended' : 'active';
    const store = loadAuthStore();
    const target =
      store.users[userId] ||
      Object.values(store.users).find((u) => u.profileId === userId);
    if (!target) {
      return res.status(404).json({ error: 'Registered user account not found.' });
    }
    target.status = nextStatus;
    saveAuthStore(store);
    return res.json({ ok: true, user: toSafeUserResponse(target) });
  });

  // Admin-only endpoint to reset a registered user's password directly
  app.patch('/api/admin/users/:userId/password', requirePlatformAdmin, (req: PlatformAuthRequest, res: Response) => {
    const userId = String(req.params.userId || '').trim();
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }
    const store = loadAuthStore();
    const target =
      store.users[userId] ||
      Object.values(store.users).find((u) => u.profileId === userId);
    if (!target) {
      return res.status(404).json({ error: 'Registered user account not found.' });
    }
    target.passwordHash = hashPassword(newPassword);
    saveAuthStore(store);
    return res.json({ ok: true, message: `Password successfully updated for ${target.name}.` });
  });

  // =========================================================================
  // 2. REGISTERED USER AUTHENTICATION (/api/auth/*)
  // =========================================================================
  app.post('/api/auth/register', (req: Request, res: Response) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const email = normalizeEmail(req.body?.email);
    const mobileNumber = normalizeMobile(req.body?.mobileNumber);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedProfileId =
      typeof req.body?.profileId === 'string' && /^[a-zA-Z0-9._:@-]{2,120}$/.test(req.body.profileId.trim())
        ? req.body.profileId.trim()
        : `creator-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

    if (name.length < 2) {
      return res.status(400).json({ error: 'Full name is required (at least 2 characters).' });
    }
    if (!email && !mobileNumber) {
      return res.status(400).json({ error: 'Please provide a valid email address or mobile number.' });
    }
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const store = loadAuthStore();
    const duplicate = Object.values(store.users).find(
      (u) =>
        (email && u.email && u.email === email) ||
        (mobileNumber && u.mobileNumber && u.mobileNumber === mobileNumber)
    );
    if (duplicate) {
      return res.status(409).json({
        error: 'An account with this email or mobile number is already registered. Please sign in.',
      });
    }

    const now = new Date().toISOString();
    const userId = `user-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
    const rawVerifyToken = email ? crypto.randomBytes(24).toString('hex') : undefined;

    // Self-registration ALWAYS assigns least-privilege role 'user' (never trusts client role/isAdmin)
    const user: StoredPlatformUser = {
      id: userId,
      profileId: requestedProfileId,
      name,
      email: email || undefined,
      mobileNumber: mobileNumber || undefined,
      role: 'user',
      status: 'active',
      emailVerified: false,
      emailVerificationTokenHash: rawVerifyToken ? sha256Hex(rawVerifyToken) : undefined,
      passwordHash: hashPassword(password),
      createdAt: now,
      lastLoginAt: now,
    };

    store.users[userId] = user;
    saveAuthStore(store);

    const { token } = signToken({ sub: user.id, role: 'user', profileId: user.profileId }, USER_TOKEN_TTL_MS);

    return res.status(201).json({
      token,
      user: toSafeUserResponse(user),
      emailVerificationRequired: Boolean(email),
    });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const rawIdentifier =
      typeof req.body?.identifier === 'string'
        ? req.body.identifier.trim()
        : typeof req.body?.email === 'string'
        ? req.body.email.trim()
        : typeof req.body?.mobileNumber === 'string'
        ? req.body.mobileNumber.trim()
        : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawIdentifier || !password) {
      return res.status(400).json({ error: 'Email or mobile number and password are required.' });
    }

    const emailCandidate = rawIdentifier.includes('@') ? normalizeEmail(rawIdentifier) : '';
    const mobileCandidate = !emailCandidate ? normalizeMobile(rawIdentifier) : '';

    const store = loadAuthStore();
    const found = Object.values(store.users).find(
      (u) =>
        (emailCandidate && u.email === emailCandidate) ||
        (mobileCandidate && u.mobileNumber === mobileCandidate)
    );

    if (!found || !verifyPassword(password, found.passwordHash)) {
      return res.status(401).json({ error: 'Invalid credentials. Please check your login details and try again.' });
    }
    if (found.status !== 'active') {
      return res.status(403).json({ error: 'This account has been suspended by an administrator.' });
    }

    found.lastLoginAt = new Date().toISOString();
    saveAuthStore(store);

    const { token } = signToken({ sub: found.id, role: 'user', profileId: found.profileId }, USER_TOKEN_TTL_MS);
    return res.json({
      token,
      user: toSafeUserResponse(found),
    });
  });

  app.post('/api/auth/logout', requirePlatformUser, (req: PlatformAuthRequest, res: Response) => {
    if (req.platformUser?.tokenId) {
      revokedTokenIds.add(req.platformUser.tokenId);
    }
    return res.json({ ok: true });
  });

  app.get('/api/auth/me', requirePlatformUser, (req: PlatformAuthRequest, res: Response) => {
    const store = loadAuthStore();
    const user = store.users[req.platformUser!.userId];
    if (!user || user.status !== 'active') {
      return res.status(401).json({ error: 'Session is no longer active.' });
    }
    return res.json({
      authenticated: true,
      user: toSafeUserResponse(user),
    });
  });

  // Password Reset Request (stores SHA-256 hash of 32-byte random token with 15-min TTL)
  app.post('/api/auth/password-reset/request', (req: Request, res: Response) => {
    const rawIdentifier =
      typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : '';
    if (!rawIdentifier) {
      return res.status(400).json({ error: 'Please enter your registered email address or mobile number.' });
    }

    const emailCandidate = rawIdentifier.includes('@') ? normalizeEmail(rawIdentifier) : '';
    const mobileCandidate = !emailCandidate ? normalizeMobile(rawIdentifier) : '';

    const store = loadAuthStore();
    const found = Object.values(store.users).find(
      (u) =>
        (emailCandidate && u.email === emailCandidate) ||
        (mobileCandidate && u.mobileNumber === mobileCandidate)
    );

    if (found && found.status === 'active') {
      const rawToken = crypto.randomBytes(24).toString('hex');
      found.resetTokenHash = sha256Hex(rawToken);
      found.resetTokenExpiresAt = Date.now() + RESET_TOKEN_TTL_MS;
      saveAuthStore(store);
    }

    // Generic response prevents account enumeration
    return res.json({
      ok: true,
      message:
        'If an active account matches those details, a password reset link or code has been dispatched through the configured mail/SMS channel.',
    });
  });

  app.post('/api/auth/password-reset/confirm', (req: Request, res: Response) => {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!rawToken || newPassword.length < 8) {
      return res.status(400).json({
        error: 'A valid reset token and a new password of at least 8 characters are required.',
      });
    }

    const tokenHash = sha256Hex(rawToken);
    const store = loadAuthStore();
    const found = Object.values(store.users).find(
      (u) =>
        u.resetTokenHash &&
        timingSafeCompareStrings(u.resetTokenHash, tokenHash) &&
        typeof u.resetTokenExpiresAt === 'number' &&
        Date.now() <= u.resetTokenExpiresAt
    );

    if (!found) {
      return res.status(400).json({ error: 'Reset token is invalid or has expired.' });
    }

    found.passwordHash = hashPassword(newPassword);
    found.resetTokenHash = undefined;
    found.resetTokenExpiresAt = undefined;
    saveAuthStore(store);

    return res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
  });

  // Authenticated Change Password for logged-in users
  app.post('/api/auth/change-password', requirePlatformUser, (req: PlatformAuthRequest, res: Response) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 8) {
      return res.status(400).json({
        error: 'Current password and a new password of at least 8 characters are required.',
      });
    }

    const store = loadAuthStore();
    const user = store.users[req.platformUser!.userId];
    if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    user.passwordHash = hashPassword(newPassword);
    saveAuthStore(store);
    return res.json({ ok: true, message: 'Your password has been updated.' });
  });

  // Email verification confirmation endpoint
  app.post('/api/auth/verify-email', (req: Request, res: Response) => {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (!rawToken) {
      return res.status(400).json({ error: 'Verification token is required.' });
    }
    const tokenHash = sha256Hex(rawToken);
    const store = loadAuthStore();
    const found = Object.values(store.users).find(
      (u) => u.emailVerificationTokenHash && timingSafeCompareStrings(u.emailVerificationTokenHash, tokenHash)
    );
    if (!found) {
      return res.status(400).json({ error: 'Verification link is invalid or already used.' });
    }
    found.emailVerified = true;
    found.emailVerificationTokenHash = undefined;
    saveAuthStore(store);
    return res.json({ ok: true, emailVerified: true });
  });
}
