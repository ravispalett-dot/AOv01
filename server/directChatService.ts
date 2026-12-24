import crypto from 'crypto';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Express, Request, Response, NextFunction } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { verifyPlatformAdminToken, verifyPlatformUserToken } from './aoAuthService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface StoredParticipant {
  profileId: string;
  name: string;
  artistName?: string;
  avatar?: string;
  userType?: string;
  tier: 'basic' | 'prime';
  isAdmin?: boolean;
}

export interface StoredDirectMessage {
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

export interface StoredDirectConversation {
  id: string;
  participantIds: [string, string];
  participants: Record<string, Omit<StoredParticipant, 'isAdmin'>>;
  createdAt: string;
  updatedAt: string;
  lastMessage?: {
    id: string;
    senderProfileId: string;
    text: string;
    createdAt: string;
  };
}

interface PersistedChatStore {
  members: Record<string, StoredParticipant>;
  conversations: Record<string, StoredDirectConversation>;
  messages: Record<string, StoredDirectMessage[]>;
}

interface AuthenticatedRequest extends Request {
  chatAuth?: {
    profileId: string;
    member: StoredParticipant;
  };
}

interface AuthedSocket extends WebSocket {
  profileId?: string;
  isAlive?: boolean;
}

// Signing secret stays strictly in server memory (process.env with ephemeral cryptographic fallback)
const SESSION_SECRET = process.env.CHAT_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const MAX_MESSAGE_LENGTH = 2000;

// Confined runtime persistence path for server-authoritative direct chat state
const DATA_BASE_DIR = path.resolve(__dirname, '..', '.ao-runtime-data');
const STORE_FILE_PATH = path.resolve(DATA_BASE_DIR, 'direct-chat-store.json');

function isValidProfileId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0 && id.trim().length <= 120 && /^[a-zA-Z0-9._:@-]+$/.test(id.trim());
}

function sanitizeShortText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeAvatarUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return undefined;
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }
  return undefined;
}

export function buildCanonicalConversationId(profileA: string, profileB: string): string {
  const sorted = [profileA.trim(), profileB.trim()].sort();
  return `dm_${encodeURIComponent(sorted[0])}::${encodeURIComponent(sorted[1])}`;
}

function signSessionToken(profileId: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: profileId,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): { profileId: string } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, providedSig] = parts;
  if (!payload || !providedSig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return { profileId: parsed.sub };
  } catch {
    return null;
  }
}

function loadStoreFromDisk(): PersistedChatStore {
  const empty: PersistedChatStore = { members: {}, conversations: {}, messages: {} };
  try {
    if (!STORE_FILE_PATH.startsWith(DATA_BASE_DIR + path.sep)) {
      return empty;
    }
    if (!fs.existsSync(STORE_FILE_PATH)) {
      return empty;
    }
    const raw = fs.readFileSync(STORE_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      members: parsed?.members && typeof parsed.members === 'object' ? parsed.members : {},
      conversations: parsed?.conversations && typeof parsed.conversations === 'object' ? parsed.conversations : {},
      messages: parsed?.messages && typeof parsed.messages === 'object' ? parsed.messages : {},
    };
  } catch {
    return empty;
  }
}

function saveStoreToDisk(store: PersistedChatStore): void {
  try {
    if (!STORE_FILE_PATH.startsWith(DATA_BASE_DIR + path.sep)) {
      return;
    }
    fs.mkdirSync(DATA_BASE_DIR, { recursive: true });
    const tmpFile = `${STORE_FILE_PATH}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(store), 'utf8');
    fs.renameSync(tmpFile, STORE_FILE_PATH);
  } catch (err) {
    console.error('Direct chat persistence error:', err);
  }
}

export function attachDirectChatServer(app: Express, httpServer: http.Server): void {
  const store: PersistedChatStore = loadStoreFromDisk();

  // Map of profileId -> Set of connected WebSocket clients
  const connectedSockets = new Map<string, Set<AuthedSocket>>();

  const isMemberPrimeEligible = (member: StoredParticipant | undefined): boolean => {
    if (!member) return false;
    return member.tier === 'prime' || Boolean(member.isAdmin);
  };

  const getOnlineProfileIds = (): string[] => {
    const active: string[] = [];
    for (const [profileId, sockets] of connectedSockets.entries()) {
      if (sockets.size > 0) {
        active.push(profileId);
      }
    }
    return active;
  };

  const sendJson = (ws: WebSocket, payload: unknown) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  };

  const broadcastPresence = () => {
    const onlineProfileIds = getOnlineProfileIds();
    const payload = { type: 'chat:presence', onlineProfileIds };
    for (const sockets of connectedSockets.values()) {
      for (const sock of sockets) {
        sendJson(sock, payload);
      }
    }
  };

  const emitToParticipants = (participantIds: string[], payload: unknown) => {
    for (const pid of participantIds) {
      const sockets = connectedSockets.get(pid);
      if (!sockets) continue;
      for (const sock of sockets) {
        sendJson(sock, payload);
      }
    }
  };

  const computeUnreadCount = (conversationId: string, viewerProfileId: string): number => {
    const msgs = store.messages[conversationId] || [];
    let count = 0;
    for (const m of msgs) {
      if (m.senderProfileId !== viewerProfileId && !m.readByProfileIds.includes(viewerProfileId)) {
        count += 1;
      }
    }
    return count;
  };

  const formatConversationForViewer = (conv: StoredDirectConversation, viewerProfileId: string) => ({
    ...conv,
    unreadCount: computeUnreadCount(conv.id, viewerProfileId),
  });

  // =========================================================================
  // AUTH & PRIME SUBSCRIPTION MIDDLEWARE
  // =========================================================================
  const requireChatAuth = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (!match) {
      return res.status(401).json({ error: 'Authentication required for Direct Chat.', code: 'AUTH_REQUIRED' });
    }

    const verified = verifySessionToken(match[1]);
    if (!verified) {
      return res.status(401).json({ error: 'Invalid or expired chat session.', code: 'INVALID_SESSION' });
    }

    const member = store.members[verified.profileId];
    if (!member) {
      return res.status(401).json({ error: 'Chat session profile not registered.', code: 'SESSION_NOT_FOUND' });
    }

    req.chatAuth = {
      profileId: verified.profileId,
      member,
    };
    return next();
  };

  const requirePrimeAccess = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.chatAuth || !isMemberPrimeEligible(req.chatAuth.member)) {
      return res.status(403).json({
        error: 'Direct Chat is an Artistocean Prime feature. Basic Seal accounts cannot initiate or participate in chats.',
        code: 'PRIME_REQUIRED',
      });
    }
    return next();
  };

  // =========================================================================
  // REST API ROUTES (/api/direct-chat/*)
  // =========================================================================

  // 1. Register / refresh chat session token and authoritative member metadata
  app.post('/api/direct-chat/session', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader);
    const bearerToken = bearerMatch ? bearerMatch[1].trim() : null;
    const verifiedAdmin = verifyPlatformAdminToken(bearerToken);
    const verifiedUser = verifiedAdmin ? null : verifyPlatformUserToken(bearerToken);

    if (!verifiedAdmin && !verifiedUser) {
      return res.status(401).json({
        error: 'Verified ArtistOcean sign-in is required to establish a Direct Chat session.',
        code: 'AUTH_REQUIRED',
      });
    }

    const { profileId, tier, name, artistName, avatar, userType } = req.body || {};

    if (!isValidProfileId(profileId)) {
      return res.status(400).json({ error: 'Valid profileId is required.' });
    }

    // Non-admin users may only establish a chat session for their own verified profile
    if (verifiedUser && verifiedUser.profileId !== profileId.trim()) {
      return res.status(403).json({
        error: 'You can only initiate Direct Chat sessions for your own account.',
        code: 'FORBIDDEN_PROFILE_MISMATCH',
      });
    }

    const normalizedTier: 'basic' | 'prime' = tier === 'prime' ? 'prime' : 'basic';
    const member: StoredParticipant = {
      profileId: profileId.trim(),
      name: sanitizeShortText(name, 120) || verifiedUser?.name || verifiedAdmin?.name || 'Artist Ocean Member',
      artistName: sanitizeShortText(artistName, 120) || undefined,
      avatar: sanitizeAvatarUrl(avatar),
      userType: sanitizeShortText(userType, 60) || 'Member',
      tier: normalizedTier,
      // Never trust req.body.isAdmin — strictly derived from verified server admin token
      isAdmin: Boolean(verifiedAdmin),
    };

    store.members[member.profileId] = member;

    // Keep participant metadata fresh across existing conversations
    for (const conv of Object.values(store.conversations)) {
      if (conv.participantIds.includes(member.profileId)) {
        const { isAdmin: _ignored, ...publicParticipant } = member;
        conv.participants[member.profileId] = publicParticipant;
      }
    }

    saveStoreToDisk(store);

    const token = signSessionToken(member.profileId);

    // If member was downgraded to Basic, immediately disconnect any active chat sockets for this profile
    if (!isMemberPrimeEligible(member)) {
      const activeSockets = connectedSockets.get(member.profileId);
      if (activeSockets) {
        for (const sock of activeSockets) {
          sendJson(sock, {
            type: 'error',
            code: 'PRIME_REQUIRED',
            message: 'Prime subscription is no longer active for this account.',
          });
          sock.close(4003, 'Prime subscription required');
        }
        connectedSockets.delete(member.profileId);
        broadcastPresence();
      }
    }

    return res.json({
      token,
      profileId: member.profileId,
      tier: member.tier,
      isPrimeEligible: isMemberPrimeEligible(member),
    });
  });

  // 2. Sync subscription tier updates (e.g., after Prime upgrade / coupon redemption / downgrade)
  app.post('/api/direct-chat/subscription', requireChatAuth, (req: AuthenticatedRequest, res: Response) => {
    const { tier } = req.body || {};
    const auth = req.chatAuth!;
    const updatedTier: 'basic' | 'prime' = tier === 'prime' ? 'prime' : 'basic';
    const updatedMember: StoredParticipant = {
      ...auth.member,
      tier: updatedTier,
      // Preserve server-verified isAdmin status; never allow client payload to elevate privileges
      isAdmin: Boolean(auth.member.isAdmin),
    };

    store.members[auth.profileId] = updatedMember;
    saveStoreToDisk(store);

    if (!isMemberPrimeEligible(updatedMember)) {
      const activeSockets = connectedSockets.get(auth.profileId);
      if (activeSockets) {
        for (const sock of activeSockets) {
          sendJson(sock, {
            type: 'error',
            code: 'PRIME_REQUIRED',
            message: 'Chat access suspended: account is on Basic Seal.',
          });
          sock.close(4003, 'Prime subscription required');
        }
        connectedSockets.delete(auth.profileId);
        broadcastPresence();
      }
    }

    return res.json({
      profileId: auth.profileId,
      tier: updatedMember.tier,
      isPrimeEligible: isMemberPrimeEligible(updatedMember),
    });
  });

  // 3. List all conversations the authenticated Prime user participates in
  app.get('/api/direct-chat/conversations', requireChatAuth, requirePrimeAccess, (req: AuthenticatedRequest, res: Response) => {
    const viewerId = req.chatAuth!.profileId;
    const conversations = Object.values(store.conversations)
      .filter((c) => c.participantIds.includes(viewerId))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .map((c) => formatConversationForViewer(c, viewerId));

    return res.json({
      conversations,
      onlineProfileIds: getOnlineProfileIds(),
    });
  });

  // 4. Lookup existing 1-to-1 conversation with a specific user (does NOT create an empty conversation)
  app.get('/api/direct-chat/conversations/with/:otherProfileId', requireChatAuth, requirePrimeAccess, (req: AuthenticatedRequest, res: Response) => {
    const viewerId = req.chatAuth!.profileId;
    const otherProfileId = req.params.otherProfileId;

    if (!isValidProfileId(otherProfileId)) {
      return res.status(400).json({ error: 'Valid recipient profileId is required.' });
    }
    if (otherProfileId.trim() === viewerId) {
      return res.status(400).json({ error: 'You cannot initiate a direct chat with yourself.' });
    }

    const canonicalId = buildCanonicalConversationId(viewerId, otherProfileId.trim());
    const existing = store.conversations[canonicalId];

    if (!existing) {
      return res.json({
        exists: false,
        conversationId: canonicalId,
        conversation: null,
        messages: [],
      });
    }

    if (!existing.participantIds.includes(viewerId)) {
      return res.status(403).json({
        error: 'Access denied: you are not a participant in this conversation.',
        code: 'FORBIDDEN_CONVERSATION',
      });
    }

    const messages = store.messages[canonicalId] || [];
    return res.json({
      exists: true,
      conversationId: canonicalId,
      conversation: formatConversationForViewer(existing, viewerId),
      messages,
    });
  });

  // 5. Fetch messages for a specific conversation (participant-restricted)
  app.get('/api/direct-chat/conversations/:conversationId/messages', requireChatAuth, requirePrimeAccess, (req: AuthenticatedRequest, res: Response) => {
    const viewerId = req.chatAuth!.profileId;
    const conversationId = req.params.conversationId;
    const conv = store.conversations[conversationId];

    if (!conv) {
      return res.status(404).json({ error: 'Conversation not found.', code: 'NOT_FOUND' });
    }
    if (!conv.participantIds.includes(viewerId)) {
      return res.status(403).json({
        error: 'Access denied: you are not a participant in this conversation.',
        code: 'FORBIDDEN_CONVERSATION',
      });
    }

    return res.json({
      conversation: formatConversationForViewer(conv, viewerId),
      messages: store.messages[conversationId] || [],
    });
  });

  // 6. Send a 1-to-1 message (creates canonical conversation lazily on first message, never duplicates)
  app.post('/api/direct-chat/messages', requireChatAuth, requirePrimeAccess, (req: AuthenticatedRequest, res: Response) => {
    const sender = req.chatAuth!.member;
    const senderId = sender.profileId;
    const { recipientProfileId, recipientMeta, text } = req.body || {};

    if (!isValidProfileId(recipientProfileId)) {
      return res.status(400).json({ error: 'Valid recipientProfileId is required.' });
    }

    const cleanRecipientId = recipientProfileId.trim();
    if (cleanRecipientId === senderId) {
      return res.status(400).json({ error: 'Cannot send a direct message to yourself.' });
    }

    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Message text cannot be empty.' });
    }

    const cleanText = text.trim().slice(0, MAX_MESSAGE_LENGTH);
    const canonicalId = buildCanonicalConversationId(senderId, cleanRecipientId);
    const nowIso = new Date().toISOString();

    const storedRecipient = store.members[cleanRecipientId];
    const recipientInfo: Omit<StoredParticipant, 'isAdmin'> = {
      profileId: cleanRecipientId,
      name:
        sanitizeShortText(recipientMeta?.name, 120) ||
        storedRecipient?.name ||
        'Artist Ocean Member',
      artistName:
        sanitizeShortText(recipientMeta?.artistName, 120) ||
        storedRecipient?.artistName ||
        undefined,
      avatar: sanitizeAvatarUrl(recipientMeta?.avatar) || storedRecipient?.avatar,
      userType:
        sanitizeShortText(recipientMeta?.userType, 60) ||
        storedRecipient?.userType ||
        'Member',
      tier: recipientMeta?.tier === 'prime' || storedRecipient?.tier === 'prime' ? 'prime' : 'basic',
    };

    const { isAdmin: _ignored, ...senderPublic } = sender;

    let conv = store.conversations[canonicalId];
    const isNewConversation = !conv;

    if (!conv) {
      const sortedIds = [senderId, cleanRecipientId].sort() as [string, string];
      conv = {
        id: canonicalId,
        participantIds: sortedIds,
        participants: {
          [senderId]: senderPublic,
          [cleanRecipientId]: recipientInfo,
        },
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      store.conversations[canonicalId] = conv;
    } else {
      if (!conv.participantIds.includes(senderId)) {
        return res.status(403).json({
          error: 'Access denied: you are not a participant in this conversation.',
          code: 'FORBIDDEN_CONVERSATION',
        });
      }
      conv.participants[senderId] = senderPublic;
      conv.participants[cleanRecipientId] = recipientInfo;
      conv.updatedAt = nowIso;
    }

    const message: StoredDirectMessage = {
      id: `dm_msg_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
      conversationId: canonicalId,
      senderProfileId: senderId,
      recipientProfileId: cleanRecipientId,
      senderName: sender.artistName || sender.name,
      senderAvatar: sender.avatar,
      text: cleanText,
      createdAt: nowIso,
      readByProfileIds: [senderId],
    };

    if (!store.messages[canonicalId]) {
      store.messages[canonicalId] = [];
    }
    store.messages[canonicalId].push(message);

    conv.lastMessage = {
      id: message.id,
      senderProfileId: senderId,
      text: cleanText,
      createdAt: nowIso,
    };

    saveStoreToDisk(store);

    // Broadcast real-time event strictly to the two participants
    emitToParticipants(conv.participantIds, {
      type: 'chat:message',
      isNewConversation,
      conversation: conv,
      message,
    });

    return res.status(201).json({
      isNewConversation,
      conversation: formatConversationForViewer(conv, senderId),
      message,
    });
  });

  // 7. Mark conversation messages as read for the authenticated participant
  app.post('/api/direct-chat/conversations/:conversationId/read', requireChatAuth, requirePrimeAccess, (req: AuthenticatedRequest, res: Response) => {
    const viewerId = req.chatAuth!.profileId;
    const conversationId = req.params.conversationId;
    const conv = store.conversations[conversationId];

    if (!conv) {
      return res.status(404).json({ error: 'Conversation not found.' });
    }
    if (!conv.participantIds.includes(viewerId)) {
      return res.status(403).json({
        error: 'Access denied: you are not a participant in this conversation.',
        code: 'FORBIDDEN_CONVERSATION',
      });
    }

    const msgs = store.messages[conversationId] || [];
    let modified = false;
    for (const m of msgs) {
      if (!m.readByProfileIds.includes(viewerId)) {
        m.readByProfileIds.push(viewerId);
        modified = true;
      }
    }

    if (modified) {
      saveStoreToDisk(store);
      emitToParticipants(conv.participantIds, {
        type: 'chat:read',
        conversationId,
        readerProfileId: viewerId,
      });
    }

    return res.json({
      conversationId,
      unreadCount: 0,
    });
  });

  // =========================================================================
  // REAL-TIME WEBSOCKET SERVER (/ws/direct-chat)
  // =========================================================================
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request, socket, head) => {
    try {
      const parsedUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (parsedUrl.pathname !== '/ws/direct-chat') {
        return;
      }

      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', (ws: AuthedSocket) => {
    ws.isAlive = true;

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    const authTimeout = setTimeout(() => {
      if (!ws.profileId) {
        sendJson(ws, { type: 'error', code: 'AUTH_TIMEOUT', message: 'Authentication timeout.' });
        ws.close(4001, 'Authentication timeout');
      }
    }, 10000);

    ws.on('message', (rawData) => {
      let msg: any;
      try {
        msg = JSON.parse(rawData.toString());
      } catch {
        return;
      }

      if (msg?.type === 'auth') {
        const verified = verifySessionToken(String(msg.token || ''));
        if (!verified) {
          sendJson(ws, { type: 'error', code: 'INVALID_SESSION', message: 'Invalid session token.' });
          ws.close(4001, 'Invalid session');
          return;
        }

        const member = store.members[verified.profileId];
        if (!isMemberPrimeEligible(member)) {
          sendJson(ws, {
            type: 'error',
            code: 'PRIME_REQUIRED',
            message: 'Prime subscription required to use real-time chat.',
          });
          ws.close(4003, 'Prime subscription required');
          return;
        }

        clearTimeout(authTimeout);
        ws.profileId = verified.profileId;

        if (!connectedSockets.has(verified.profileId)) {
          connectedSockets.set(verified.profileId, new Set());
        }
        connectedSockets.get(verified.profileId)!.add(ws);

        sendJson(ws, {
          type: 'auth:ok',
          profileId: verified.profileId,
          onlineProfileIds: getOnlineProfileIds(),
        });

        broadcastPresence();
      } else if (msg?.type === 'ping') {
        sendJson(ws, { type: 'pong' });
      }
    });

    ws.on('close', () => {
      clearTimeout(authTimeout);
      if (ws.profileId) {
        const set = connectedSockets.get(ws.profileId);
        if (set) {
          set.delete(ws);
          if (set.size === 0) {
            connectedSockets.delete(ws.profileId);
          }
        }
        broadcastPresence();
      }
    });
  });

  // Periodic WebSocket heartbeat to prune stale connections
  const heartbeatInterval = setInterval(() => {
    for (const client of wss.clients) {
      const authed = client as AuthedSocket;
      if (authed.isAlive === false) {
        authed.terminate();
        continue;
      }
      authed.isAlive = false;
      authed.ping();
    }
  }, 30000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });
}
