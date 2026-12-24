import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Express, NextFunction, Request, Response } from 'express';
import {
  ANALYTICS_ROLE_PERMISSIONS,
  KPI_DEFINITIONS_GLOSSARY,
  MODULE_REQUIRED_PERMISSION,
  REPORT_CATALOG,
  analyticsRoleHasPermission,
  type AnalyticsAdminAccountPublic,
  type AnalyticsAdminRole,
  type AnalyticsAuthStatus,
  type AnalyticsDatePreset,
  type AnalyticsFilterQuery,
  type AnalyticsModuleId,
  type AnalyticsPermission,
  type AoAnalyticsDashboardPayload,
  type AoEventRecord,
  type AoOperationalIncident,
  type AoPlatformSnapshotPayload,
  type AoTransactionRecord,
  type BreakdownRow,
  type KpiComparisonMetric,
  type MetricIntegrityStatus,
  type ReportCategoryId,
  type TimeSeriesPoint,
} from '../src/types/aoAnalyticsTypes.ts';
import { ARTOPEDIA_VOLUMES_CORE } from '../src/data/artopediaVolumesCore.ts';
import { computeSeoAuditReport, resolveRequestOrigin, type SeoReadableCmsStore } from './artopediaSeoService.ts';
import { computeCountryProgrammeStatus } from './artopediaCountryProgramme.ts';
import {
  buildReportTable,
  renderReportCsv,
  renderReportExcelSpreadsheetMl,
  renderReportPdfBuffer,
} from './aoAnalyticsReportExporter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_BASE_DIR = path.resolve(__dirname, '..', '.ao-runtime-data');
const CMS_DATA_DIR = process.env.AO_CMS_DATA_DIR
  ? path.resolve(process.env.AO_CMS_DATA_DIR)
  : DATA_BASE_DIR;
const ANALYTICS_STORE_PATH = path.resolve(DATA_BASE_DIR, 'ao-analytics-store.json');
const DIRECT_CHAT_STORE_PATH = path.resolve(DATA_BASE_DIR, 'direct-chat-store.json');
const ARTOPEDIA_STORE_PATH = path.resolve(CMS_DATA_DIR, 'artopedia-cms-store.json');

// Session signing secret lives strictly in server memory / process.env
const SESSION_SECRET =
  process.env.AO_ANALYTICS_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h
const EVENT_RETENTION_DAYS = 365;
const MAX_STORED_EVENTS = 25000;
const MAX_STORED_INCIDENTS = 1500;
const MAX_LATENCY_SAMPLES = 300;

const revokedTokenIds = new Set<string>();

interface StoredAnalyticsAdmin extends AnalyticsAdminAccountPublic {
  passwordHash: string;
}

interface PersistedAnalyticsStore {
  admins: Record<string, StoredAnalyticsAdmin>;
  events: AoEventRecord[];
  transactions: AoTransactionRecord[];
  incidents: AoOperationalIncident[];
  latencySamples: number[];
  snapshot: AoPlatformSnapshotPayload | null;
}

interface AnalyticsAuthedRequest extends Request {
  analyticsAuth?: {
    admin: StoredAnalyticsAdmin;
    tokenId: string;
  };
}

const VALID_ROLES: AnalyticsAdminRole[] = [
  'super_admin',
  'business_admin',
  'marketing_admin',
  'community_admin',
  'artopedia_editorial_admin',
  'technical_admin',
];

const FORBIDDEN_KEYS = new Set([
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

// Coarse country coordinates strictly for regional aggregation map markers (zero personal GPS)
const COUNTRY_COORDS: Record<string, { lat: number; lng: number }> = {
  India: { lat: 20.5937, lng: 78.9629 },
  'United States': { lat: 37.0902, lng: -95.7129 },
  USA: { lat: 37.0902, lng: -95.7129 },
  'United Kingdom': { lat: 55.3781, lng: -3.436 },
  UK: { lat: 55.3781, lng: -3.436 },
  Canada: { lat: 56.1304, lng: -106.3468 },
  Australia: { lat: -25.2744, lng: 133.7751 },
  Germany: { lat: 51.1657, lng: 10.4515 },
  France: { lat: 46.2276, lng: 2.2137 },
  Japan: { lat: 36.2048, lng: 138.2529 },
  Singapore: { lat: 1.3521, lng: 103.8198 },
  'United Arab Emirates': { lat: 23.4241, lng: 53.8478 },
  UAE: { lat: 23.4241, lng: 53.8478 },
  Italy: { lat: 41.8719, lng: 12.5674 },
  Spain: { lat: 40.4637, lng: -3.7492 },
  Brazil: { lat: -14.235, lng: -51.9253 },
  'South Africa': { lat: -30.5595, lng: 22.9375 },
  Nigeria: { lat: 9.082, lng: 8.6753 },
  Indonesia: { lat: -0.7893, lng: 113.9213 },
  'South Korea': { lat: 35.9078, lng: 127.7669 },
  Netherlands: { lat: 52.1326, lng: 5.2913 },
  Switzerland: { lat: 46.8182, lng: 8.2275 },
  Mexico: { lat: 23.6345, lng: -102.5528 },
  Thailand: { lat: 15.87, lng: 100.9925 },
  Malaysia: { lat: 4.2105, lng: 101.9758 },
  SriLanka: { lat: 7.8731, lng: 80.7718 },
  'Sri Lanka': { lat: 7.8731, lng: 80.7718 },
  Nepal: { lat: 28.3949, lng: 84.124 },
  Bangladesh: { lat: 23.685, lng: 90.3563 },
};

function ensureSafePath(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(resolvedBase + path.sep)) {
    throw new Error('Blocked unsafe filesystem path outside runtime directory');
  }
  return resolvedTarget;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(adminId: string, role: AnalyticsAdminRole): { token: string; tokenId: string } {
  const tokenId = crypto.randomBytes(12).toString('hex');
  const payload = Buffer.from(
    JSON.stringify({
      sub: adminId,
      role,
      jti: tokenId,
      exp: Date.now() + SESSION_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, tokenId };
}

function verifyToken(token: string): { adminId: string; tokenId: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number' || typeof parsed.jti !== 'string') {
      return null;
    }
    if (Date.now() > parsed.exp || revokedTokenIds.has(parsed.jti)) {
      return null;
    }
    return { adminId: parsed.sub, tokenId: parsed.jti };
  } catch {
    return null;
  }
}

function toPublicAdmin(admin: StoredAnalyticsAdmin): AnalyticsAdminAccountPublic {
  const { passwordHash: _ignored, ...pub } = admin;
  return pub;
}

function loadStore(): PersistedAnalyticsStore {
  const empty: PersistedAnalyticsStore = {
    admins: {},
    events: [],
    transactions: [],
    incidents: [],
    latencySamples: [],
    snapshot: null,
  };
  try {
    const safePath = ensureSafePath(DATA_BASE_DIR, ANALYTICS_STORE_PATH);
    if (!fs.existsSync(safePath)) return empty;
    const raw = fs.readFileSync(safePath, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      admins: parsed?.admins && typeof parsed.admins === 'object' ? parsed.admins : {},
      events: Array.isArray(parsed?.events) ? parsed.events : [],
      transactions: Array.isArray(parsed?.transactions) ? parsed.transactions : [],
      incidents: Array.isArray(parsed?.incidents) ? parsed.incidents : [],
      latencySamples: Array.isArray(parsed?.latencySamples) ? parsed.latencySamples : [],
      snapshot: parsed?.snapshot || null,
    };
  } catch {
    return empty;
  }
}

function saveStore(store: PersistedAnalyticsStore): void {
  try {
    const safePath = ensureSafePath(DATA_BASE_DIR, ANALYTICS_STORE_PATH);
    fs.mkdirSync(DATA_BASE_DIR, { recursive: true });
    // Enforce retention & bounded sizes
    const cutoffMs = Date.now() - EVENT_RETENTION_DAYS * 86400 * 1000;
    store.events = store.events
      .filter((e) => {
        const ms = Date.parse(e.timestamp);
        return Number.isNaN(ms) || ms >= cutoffMs;
      })
      .slice(-MAX_STORED_EVENTS);
    store.incidents = store.incidents.slice(-MAX_STORED_INCIDENTS);
    store.latencySamples = store.latencySamples.slice(-MAX_LATENCY_SAMPLES);

    const tmp = `${safePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(store), 'utf8');
    fs.renameSync(tmp, safePath);
  } catch (err) {
    console.error('AO Analytics store save failed:', err);
  }
}

function formatINR(amount: number): string {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
  } catch {
    return `INR ${Math.round(amount).toLocaleString()}`;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function sanitizeEvent(raw: any): AoEventRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  if (typeof raw.eventId !== 'string' || !raw.eventId.trim()) return null;
  if (typeof raw.eventName !== 'string' || !raw.eventName.trim()) return null;

  let cleanMeta: Record<string, string | number | boolean | null> | undefined;
  if (raw.metadata && typeof raw.metadata === 'object' && !Array.isArray(raw.metadata)) {
    cleanMeta = {};
    for (const [k, v] of Object.entries(raw.metadata)) {
      if (FORBIDDEN_KEYS.has(k.toLowerCase())) continue;
      if (typeof v === 'string') cleanMeta[k] = v.slice(0, 200);
      else if (typeof v === 'number' || typeof v === 'boolean' || v === null) cleanMeta[k] = v;
    }
    if (Object.keys(cleanMeta).length === 0) cleanMeta = undefined;
  }

  return {
    eventId: raw.eventId.trim().slice(0, 120),
    eventName: raw.eventName.trim().slice(0, 80) as AoEventRecord['eventName'],
    module: typeof raw.module === 'string' ? raw.module.trim().slice(0, 60) : 'platform',
    userId: typeof raw.userId === 'string' ? raw.userId.trim().slice(0, 100) : undefined,
    userType: typeof raw.userType === 'string' ? raw.userType.trim().slice(0, 60) : undefined,
    profileId: typeof raw.profileId === 'string' ? raw.profileId.trim().slice(0, 100) : undefined,
    sessionId:
      typeof raw.sessionId === 'string' && raw.sessionId.trim()
        ? raw.sessionId.trim().slice(0, 120)
        : `sess_${Date.now().toString(36)}`,
    timestamp:
      typeof raw.timestamp === 'string' && !Number.isNaN(Date.parse(raw.timestamp))
        ? new Date(raw.timestamp).toISOString()
        : new Date().toISOString(),
    entityId: typeof raw.entityId === 'string' ? raw.entityId.trim().slice(0, 120) : undefined,
    metadata: cleanMeta,
    utmSource: typeof raw.utmSource === 'string' ? raw.utmSource.trim().slice(0, 80) : undefined,
    utmMedium: typeof raw.utmMedium === 'string' ? raw.utmMedium.trim().slice(0, 80) : undefined,
    utmCampaign: typeof raw.utmCampaign === 'string' ? raw.utmCampaign.trim().slice(0, 100) : undefined,
    referrer: typeof raw.referrer === 'string' ? raw.referrer.trim().slice(0, 120) : undefined,
    landingPath: typeof raw.landingPath === 'string' ? raw.landingPath.trim().slice(0, 160) : undefined,
    country: typeof raw.country === 'string' ? raw.country.trim().slice(0, 80) : undefined,
    region: typeof raw.region === 'string' ? raw.region.trim().slice(0, 80) : undefined,
    city: typeof raw.city === 'string' ? raw.city.trim().slice(0, 80) : undefined,
  };
}

function resolveDateWindow(query: AnalyticsFilterQuery): {
  preset: AnalyticsDatePreset;
  startMs: number;
  endMs: number;
  prevStartMs: number;
  prevEndMs: number;
  startDate: string;
  endDate: string;
  previousStartDate: string;
  previousEndDate: string;
} {
  const now = new Date();
  const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const todayEndMs = todayStart.getTime() + 86400000 - 1;
  const preset = query.preset || 'last_30d';

  let startMs = todayStart.getTime() - 29 * 86400000;
  let endMs = todayEndMs;

  if (preset === 'today') {
    startMs = todayStart.getTime();
    endMs = todayEndMs;
  } else if (preset === 'yesterday') {
    startMs = todayStart.getTime() - 86400000;
    endMs = todayStart.getTime() - 1;
  } else if (preset === 'last_7d') {
    startMs = todayStart.getTime() - 6 * 86400000;
    endMs = todayEndMs;
  } else if (preset === 'last_30d') {
    startMs = todayStart.getTime() - 29 * 86400000;
    endMs = todayEndMs;
  } else if (preset === 'last_90d') {
    startMs = todayStart.getTime() - 89 * 86400000;
    endMs = todayEndMs;
  } else if (preset === 'this_month') {
    startMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    endMs = todayEndMs;
  } else if (preset === 'previous_month') {
    const prevMonthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1);
    const thisMonthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    startMs = prevMonthStart;
    endMs = thisMonthStart - 1;
  } else if (preset === 'this_year') {
    startMs = Date.UTC(now.getUTCFullYear(), 0, 1);
    endMs = todayEndMs;
  } else if (preset === 'custom' && query.startDate && query.endDate) {
    const s = Date.parse(`${query.startDate}T00:00:00.000Z`);
    const e = Date.parse(`${query.endDate}T23:59:59.999Z`);
    if (!Number.isNaN(s) && !Number.isNaN(e) && e >= s) {
      startMs = s;
      endMs = e;
    }
  }

  const spanMs = Math.max(86400000, endMs - startMs + 1);
  const prevEndMs = startMs - 1;
  const prevStartMs = prevEndMs - spanMs + 1;

  return {
    preset,
    startMs,
    endMs,
    prevStartMs,
    prevEndMs,
    startDate: new Date(startMs).toISOString().slice(0, 10),
    endDate: new Date(endMs).toISOString().slice(0, 10),
    previousStartDate: new Date(prevStartMs).toISOString().slice(0, 10),
    previousEndDate: new Date(prevEndMs).toISOString().slice(0, 10),
  };
}

function makeKpi(
  id: string,
  label: string,
  value: number,
  formattedValue: string,
  previousValue: number | null,
  integrity: MetricIntegrityStatus,
  definition: string
): KpiComparisonMetric {
  let deltaPct: number | null = null;
  if (previousValue !== null) {
    if (previousValue === 0) {
      deltaPct = value > 0 ? 100 : 0;
    } else {
      deltaPct = Math.round(((value - previousValue) / previousValue) * 1000) / 10;
    }
  }
  return {
    id,
    label,
    value,
    formattedValue,
    previousValue,
    deltaPct,
    integrity,
    definition,
  };
}

function inRange(iso: string | undefined, startMs: number, endMs: number): boolean {
  if (!iso) return false;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return false;
  return ms >= startMs && ms <= endMs;
}

function readDirectChatAggregateMetadata(): {
  totalConversations: number;
  totalMessages: number;
  activeChatMembers: number;
} {
  try {
    const safePath = ensureSafePath(DATA_BASE_DIR, DIRECT_CHAT_STORE_PATH);
    if (!fs.existsSync(safePath)) {
      return { totalConversations: 0, totalMessages: 0, activeChatMembers: 0 };
    }
    const raw = JSON.parse(fs.readFileSync(safePath, 'utf8'));
    const conversations = raw?.conversations && typeof raw.conversations === 'object' ? Object.keys(raw.conversations).length : 0;
    let totalMessages = 0;
    if (raw?.messages && typeof raw.messages === 'object') {
      for (const list of Object.values(raw.messages)) {
        if (Array.isArray(list)) totalMessages += list.length;
      }
    }
    const activeChatMembers =
      raw?.members && typeof raw.members === 'object' ? Object.keys(raw.members).length : 0;
    return { totalConversations: conversations, totalMessages, activeChatMembers };
  } catch {
    return { totalConversations: 0, totalMessages: 0, activeChatMembers: 0 };
  }
}

function readArtopediaAggregateMetrics(reqOrigin: string): AoAnalyticsDashboardPayload['artopedia'] {
  try {
    const safePath = ensureSafePath(CMS_DATA_DIR, ARTOPEDIA_STORE_PATH);
    const raw = fs.existsSync(safePath) ? JSON.parse(fs.readFileSync(safePath, 'utf8')) : {};
    const researchRecords = Object.values(raw?.researchRecords || {}) as any[];
    const articles = Object.values(raw?.articles || {}) as any[];
    const articlePlans = Object.values(raw?.articlePlans || {}) as any[];
    const references = Object.values(raw?.references || {}) as any[];
    const refMap = new Map<string, any>(references.map((r) => [r.id, r]));
    const contributorProfiles = Object.values(raw?.contributorProfiles || {}) as any[];
    const verifRequests = Object.values(raw?.verificationRequests || {}) as any[];
    const submissions = Object.values(raw?.contributionSubmissions || {}) as any[];
    const peerReviews = Object.values(raw?.peerReviews || {}) as any[];
    const institutions = Object.values(raw?.institutions || {}) as any[];

    const seoStore: SeoReadableCmsStore = {
      contributors: raw?.contributors || {},
      contributorProfiles: raw?.contributorProfiles || {},
      volumes: raw?.volumes || {},
      disciplines: raw?.disciplines || {},
      countryOverrides: raw?.countryOverrides || {},
      articles: raw?.articles || {},
      media: raw?.media || {},
      searchIndex: raw?.searchIndex || {
        synonymGroups: [],
        excludedRecordIds: [],
        totalIndexedDocuments: 0,
        lastRebuiltAt: new Date().toISOString(),
        lastRebuiltBy: 'System',
      },
      researchRecords: raw?.researchRecords || {},
      seoOverrides: raw?.seoOverrides || {},
    };
    const seoAudit = computeSeoAuditReport(reqOrigin, seoStore);

    const publishedArticles = articles.filter((a) => a.workflowStage === 'published').length;
    const completedResearch = researchRecords.filter(
      (r) =>
        r.status === 'dossier_completed' ||
        r.status === 'article_draft_required' ||
        r.status === 'article_drafted' ||
        r.status === 'published'
    ).length;
    const verifiedContribs = contributorProfiles.filter((c) => c.verificationStatus === 'verified').length;

    const stageMap = new Map<string, number>();
    articles.forEach((a) => {
      const s = a.workflowStage || 'draft';
      stageMap.set(s, (stageMap.get(s) || 0) + 1);
    });
    const catMap = new Map<string, number>();
    contributorProfiles.forEach((c) => {
      const cat = c.primaryCategory || 'Scholar';
      catMap.set(cat, (catMap.get(cat) || 0) + 1);
    });

    const volumeReadiness = ARTOPEDIA_VOLUMES_CORE.map((vol) => {
      const rList = researchRecords.filter(
        (r) => r.primaryVolumeId === vol.id || (Array.isArray(r.volumeIds) && r.volumeIds.includes(vol.id))
      );
      const rComp = rList.filter(
        (r) =>
          r.status === 'dossier_completed' ||
          r.status === 'article_draft_required' ||
          r.status === 'article_drafted' ||
          r.status === 'published'
      ).length;
      const aList = articles.filter((a) => a.volumeId === vol.id);
      const aPub = aList.filter((a) => a.workflowStage === 'published').length;
      return {
        volumeId: vol.id,
        title: `${String(vol.order).padStart(2, '0')}. ${vol.title}`,
        researchTotal: rList.length,
        researchCompleted: rComp,
        articlesCount: aList.length,
        publishedCount: aPub,
      };
    });

    const incompleteCitationsCount = articles.filter((a) => {
      const refIds: string[] = Array.isArray(a.referenceIds) ? a.referenceIds : [];
      if (refIds.length === 0) return true;
      return refIds.some((rid) => {
        const ref = refMap.get(rid);
        return !ref || ref.verificationStatus !== 'verified';
      });
    }).length;

    const articleProduction = {
      plansTotal: articlePlans.length,
      sourceDiscoveryNeeded: articlePlans.filter((p) => p.readinessStage === 'source_discovery_needed').length,
      readyForDrafting: articlePlans.filter((p) => p.readinessStage === 'ready_for_drafting').length,
      inDrafting: articles.filter((a) =>
        ['research_in_progress', 'draft_completed'].includes(a.workflowStage)
      ).length,
      academicReview: articles.filter((a) => a.workflowStage === 'academic_review').length,
      culturalReview: articles.filter((a) => a.workflowStage === 'cultural_review').length,
      editorialReview: articles.filter((a) =>
        ['editorial_review', 'approved'].includes(a.workflowStage)
      ).length,
      revisionRequired: articles.filter((a) => a.workflowStage === 'requires_revision').length,
      published: publishedArticles,
      restricted: articles.filter((a) => a.workflowStage === 'restricted').length,
      rejected: articles.filter((a) => a.workflowStage === 'rejected').length,
      incompleteCitationsCount,
    };

    const countryStatus = computeCountryProgrammeStatus({
      countryDossiers: raw?.countryDossiers || {},
      researchBatches: raw?.researchBatches || {},
      articles: raw?.articles || {},
    });
    const countryProgrammeSummary = {
      totalCountries: countryStatus.metrics.totalCountries,
      separateGeographicEntities: countryStatus.metrics.separateGeographicEntities,
      researchInitiated: countryStatus.metrics.researchInitiated,
      dossiersCompleted: countryStatus.metrics.dossiersCompleted,
      countriesWithArticleDrafts: countryStatus.metrics.countriesWithArticleDrafts,
      countriesWithPublishedArticles: countryStatus.metrics.countriesWithPublishedArticles,
      awaitingCulturalConsultation: countryStatus.metrics.awaitingCulturalConsultation,
      regionBreakdown: countryStatus.regionSummaries.map((r) => ({
        macroRegion: r.macroRegion,
        totalCountries: r.totalCountries,
        initiated: r.totalCountries - r.notStarted,
        completed: r.dossierCompleted + r.articleDrafting + r.publishedContentAvailable,
        published: r.publishedContentAvailable,
        batchStatus: r.batchStatus,
      })),
    };

    return {
      kpis: [
        makeKpi(
          'art_volumes',
          'Encyclopedia Volumes',
          ARTOPEDIA_VOLUMES_CORE.length,
          String(ARTOPEDIA_VOLUMES_CORE.length),
          null,
          'aggregated',
          'Total sequential Artopedia volumes configured.'
        ),
        makeKpi(
          'art_research',
          'Research Records',
          researchRecords.length,
          researchRecords.length.toLocaleString(),
          null,
          'aggregated',
          `${completedResearch} dossiers completed or published.`
        ),
        makeKpi(
          'art_articles',
          'Academic Articles',
          articles.length,
          articles.length.toLocaleString(),
          null,
          'aggregated',
          `${publishedArticles} published articles live on Artopedia.`
        ),
        makeKpi(
          'art_contributors',
          'Contributors & Scholars',
          contributorProfiles.length,
          contributorProfiles.length.toLocaleString(),
          null,
          'aggregated',
          `${verifiedContribs} verified · ${verifRequests.filter((v) => v.status === 'pending').length} pending review · ${submissions.length} submissions · ${peerReviews.length} peer reviews · ${institutions.length} partner institutions.`
        ),
      ],
      volumeReadiness,
      articleStages: Array.from(stageMap.entries()).map(([k, count]) => ({
        key: k,
        label: k.replace(/_/g, ' '),
        count,
      })),
      contributorCategories: Array.from(catMap.entries()).map(([k, count]) => ({
        key: k,
        label: k.replace(/_/g, ' '),
        count,
      })),
      seoSummary: (() => {
        const indexableCount = seoAudit.indexableCounts.totalIndexable;
        const noindexCount = Object.values(seoAudit.protectedNoindexCounts).reduce(
          (sum, val) => sum + val,
          0
        );
        return {
          totalPagesAudited: indexableCount + noindexCount,
          indexableCount,
          noindexCount,
          issuesCount: seoAudit.diagnostics.length,
        };
      })(),
      articleProduction,
      countryProgrammeSummary,
    };
  } catch {
    return {
      kpis: [],
      volumeReadiness: ARTOPEDIA_VOLUMES_CORE.map((vol) => ({
        volumeId: vol.id,
        title: `${String(vol.order).padStart(2, '0')}. ${vol.title}`,
        researchTotal: 0,
        researchCompleted: 0,
        articlesCount: 0,
        publishedCount: 0,
      })),
      articleStages: [],
      contributorCategories: [],
      seoSummary: { totalPagesAudited: 0, indexableCount: 0, noindexCount: 0, issuesCount: 0 },
    };
  }
}

function buildDailySeries(
  startMs: number,
  endMs: number,
  buckets: Map<string, { primary: number; secondary: number }>
): TimeSeriesPoint[] {
  const days = Math.max(1, Math.min(90, Math.ceil((endMs - startMs) / 86400000)));
  const points: TimeSeriesPoint[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(endMs - (days - 1 - i) * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const entry = buckets.get(iso) || { primary: 0, secondary: 0 };
    points.push({
      date: iso,
      label: iso.slice(5),
      value: entry.primary,
      secondaryValue: entry.secondary,
    });
  }
  return points;
}

function buildBreakdown(
  counts: Map<string, { count: number; secondary?: number; valueINR?: number; meta?: string }>,
  totalForShare: number,
  limit = 15
): BreakdownRow[] {
  return Array.from(counts.entries())
    .map(([key, item]) => ({
      key,
      label: key,
      count: item.count,
      secondaryCount: item.secondary,
      valueINR: item.valueINR,
      sharePct: totalForShare > 0 ? Math.round((item.count / totalForShare) * 1000) / 10 : 0,
      meta: item.meta,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function buildDashboardPayload(
  store: PersistedAnalyticsStore,
  role: AnalyticsAdminRole,
  filterQuery: AnalyticsFilterQuery,
  reqOrigin: string
): AoAnalyticsDashboardPayload {
  const perms = new Set<AnalyticsPermission>(ANALYTICS_ROLE_PERMISSIONS[role] || []);
  const allowedModules = (Object.keys(MODULE_REQUIRED_PERMISSION) as AnalyticsModuleId[]).filter((m) => {
    const reqPerm = MODULE_REQUIRED_PERMISSION[m];
    return reqPerm === null || perms.has(reqPerm);
  });

  const window = resolveDateWindow(filterQuery);
  const snap = store.snapshot;

  const allCreators = snap?.creators || [];
  const countryFilter = filterQuery.country && filterQuery.country !== 'all' ? filterQuery.country : null;
  const userTypeFilter = filterQuery.userType && filterQuery.userType !== 'all' ? filterQuery.userType : null;

  const filteredCreators = allCreators.filter((c) => {
    if (countryFilter && c.country !== countryFilter) return false;
    if (userTypeFilter && c.userType !== userTypeFilter) return false;
    return true;
  });
  const creatorIdsSet = new Set(filteredCreators.map((c) => c.id));

  const eventsInRange = store.events.filter((e) => {
    if (!inRange(e.timestamp, window.startMs, window.endMs)) return false;
    if (countryFilter && e.country && e.country !== countryFilter) return false;
    if (userTypeFilter && e.userType && e.userType !== userTypeFilter) return false;
    return true;
  });
  const eventsInPrev = store.events.filter((e) => {
    if (!inRange(e.timestamp, window.prevStartMs, window.prevEndMs)) return false;
    if (countryFilter && e.country && e.country !== countryFilter) return false;
    if (userTypeFilter && e.userType && e.userType !== userTypeFilter) return false;
    return true;
  });

  // Merge explicitly recorded transactions with synced snapshot MartOrders for complete historic & real-time ledger
  const recordedTxByRef = new Set(store.transactions.map((t) => `${t.module}:${t.referenceId}`));
  const reconciledMartTransactions: AoTransactionRecord[] = (snap?.martOrders || [])
    .filter((o) => !recordedTxByRef.has(`mart:${o.id}`))
    .map((o) => ({
      id: `mart_order_${o.id}`,
      transactionType: 'mart_order',
      status: 'completed',
      grossAmountINR: o.grandTotal,
      discountAmountINR: 0,
      // AO Mart currently runs at 0% platform commission (direct artist payout)
      netPlatformRevenueINR: 0,
      sellerEarningsINR: o.grandTotal,
      commissionRatePct: 0,
      currency: 'INR',
      userId: o.buyerUserId,
      country: 'India',
      region: o.state,
      city: o.city,
      paymentMethod: o.paymentMethod,
      module: 'mart',
      referenceId: o.orderNumber || o.id,
      createdAt: o.createdAt,
    }));

  const allTransactions = [...store.transactions, ...reconciledMartTransactions];
  const txInRange = allTransactions.filter((t) => {
    if (!inRange(t.createdAt, window.startMs, window.endMs)) return false;
    if (countryFilter && t.country && t.country !== countryFilter) return false;
    if (userTypeFilter && t.userType && t.userType !== userTypeFilter) return false;
    return true;
  });
  const txInPrev = allTransactions.filter((t) =>
    inRange(t.createdAt, window.prevStartMs, window.prevEndMs)
  );

  // Shared core stats
  const totalCreators = filteredCreators.length;
  const newSignupsRange = filteredCreators.filter((c) => inRange(c.joinedAt, window.startMs, window.endMs)).length;
  const newSignupsPrev = filteredCreators.filter((c) => inRange(c.joinedAt, window.prevStartMs, window.prevEndMs)).length;

  const uniqueActiveActorsRange = new Set(eventsInRange.map((e) => e.userId || e.profileId || e.sessionId)).size;
  const uniqueActiveActorsPrev = new Set(eventsInPrev.map((e) => e.userId || e.profileId || e.sessionId)).size;

  const endMsRef = window.endMs;
  const dauCount = new Set(
    store.events
      .filter((e) => inRange(e.timestamp, endMsRef - 86400000, endMsRef))
      .map((e) => e.userId || e.profileId || e.sessionId)
  ).size;
  const wauCount = new Set(
    store.events
      .filter((e) => inRange(e.timestamp, endMsRef - 7 * 86400000, endMsRef))
      .map((e) => e.userId || e.profileId || e.sessionId)
  ).size;
  const mauCount = new Set(
    store.events
      .filter((e) => inRange(e.timestamp, endMsRef - 30 * 86400000, endMsRef))
      .map((e) => e.userId || e.profileId || e.sessionId)
  ).size;

  const activeRealtimeVisitors5m = new Set(
    store.events
      .filter((e) => Date.parse(e.timestamp) >= Date.now() - 5 * 60 * 1000)
      .map((e) => e.sessionId)
  ).size;

  const artistsList = filteredCreators.filter(
    (c) => c.userType === 'Professional Artist' || c.profileType === 'Music Band / Ensemble' || c.profileType === 'Collective / Troupe'
  );
  const schoolsList = filteredCreators.filter((c) => c.profileType === 'Art School');
  const primeUsers = filteredCreators.filter((c) => c.tier === 'prime');
  const martOrdersAll = snap?.martOrders || [];
  const martOrdersInRange = martOrdersAll.filter((o) => inRange(o.createdAt, window.startMs, window.endMs));
  const martOrdersPrev = martOrdersAll.filter((o) => inRange(o.createdAt, window.prevStartMs, window.prevEndMs));
  const martGmvRange = martOrdersInRange.reduce((s, o) => s + o.grandTotal, 0);
  const martGmvPrev = martOrdersPrev.reduce((s, o) => s + o.grandTotal, 0);

  const recordedAoRevenueRange = txInRange
    .filter((t) => t.status === 'completed')
    .reduce((s, t) => s + t.netPlatformRevenueINR, 0);
  const recordedAoRevenuePrev = txInPrev
    .filter((t) => t.status === 'completed')
    .reduce((s, t) => s + t.netPlatformRevenueINR, 0);

  const availableCountries = Array.from(new Set(allCreators.map((c) => c.country).filter(Boolean))).sort();
  const availableUserTypes = Array.from(new Set(allCreators.map((c) => c.userType).filter(Boolean))).sort();

  const payload: AoAnalyticsDashboardPayload = {
    generatedAt: new Date().toISOString(),
    role,
    allowedModules,
    filter: {
      preset: window.preset,
      startDate: window.startDate,
      endDate: window.endDate,
      previousStartDate: window.previousStartDate,
      previousEndDate: window.previousEndDate,
      availableCountries,
      availableUserTypes,
    },
    dataFreshness: {
      snapshotLastSyncedAt: snap?.capturedAt || null,
      totalEventsStored: store.events.length,
      totalTransactionsStored: allTransactions.length,
      activeRealtimeVisitors5m,
    },
    glossary: KPI_DEFINITIONS_GLOSSARY,
  };

  // 1. PLATFORM OVERVIEW
  if (perms.has('view_executive_overview')) {
    const growthBuckets = new Map<string, { primary: number; secondary: number }>();
    filteredCreators.forEach((c) => {
      if (inRange(c.joinedAt, window.startMs, window.endMs)) {
        const day = c.joinedAt.slice(0, 10);
        const cur = growthBuckets.get(day) || { primary: 0, secondary: 0 };
        cur.primary += 1;
        growthBuckets.set(day, cur);
      }
    });
    eventsInRange.forEach((e) => {
      const day = e.timestamp.slice(0, 10);
      const cur = growthBuckets.get(day) || { primary: 0, secondary: 0 };
      cur.secondary += 1;
      growthBuckets.set(day, cur);
    });

    const modCounts = new Map<string, { count: number }>();
    eventsInRange.forEach((e) => {
      const m = e.module || 'platform';
      const cur = modCounts.get(m) || { count: 0 };
      cur.count += 1;
      modCounts.set(m, cur);
    });

    const countryCounts = new Map<string, { count: number }>();
    filteredCreators.forEach((c) => {
      const k = c.country || 'Unknown';
      const cur = countryCounts.get(k) || { count: 0 };
      cur.count += 1;
      countryCounts.set(k, cur);
    });

    payload.overview = {
      kpis: [
        makeKpi(
          'ov_total_users',
          'Registered Profiles',
          totalCreators,
          totalCreators.toLocaleString(),
          null,
          'aggregated',
          'Active non-deleted profiles across all user & profile types.'
        ),
        makeKpi(
          'ov_new_signups',
          'New Registrations',
          newSignupsRange,
          newSignupsRange.toLocaleString(),
          newSignupsPrev,
          'aggregated',
          'Profiles created during selected date window vs previous period.'
        ),
        makeKpi(
          'ov_active_actors',
          'Active Tracked Users',
          uniqueActiveActorsRange,
          uniqueActiveActorsRange.toLocaleString(),
          uniqueActiveActorsPrev,
          'real_time',
          'Distinct users or sessions with >= 1 telemetry event in selected range.'
        ),
        makeKpi(
          'ov_artists',
          'Professional Artists & Ensembles',
          artistsList.length,
          artistsList.length.toLocaleString(),
          null,
          'aggregated',
          'Creators registered as Professional Artist, Music Band, or Collective.'
        ),
        makeKpi(
          'ov_schools',
          'Art Schools',
          schoolsList.length,
          schoolsList.length.toLocaleString(),
          null,
          'aggregated',
          'Registered Art School institutions.'
        ),
        makeKpi(
          'ov_prime',
          'Active Prime Memberships',
          primeUsers.length,
          `${primeUsers.length.toLocaleString()} (${totalCreators > 0 ? Math.round((primeUsers.length / totalCreators) * 100) : 0}%)`,
          null,
          'aggregated',
          'Active un-expired Prime Seal profiles.'
        ),
        makeKpi(
          'ov_mart_gmv',
          'AO Mart Gross Volume (GMV)',
          martGmvRange,
          formatINR(martGmvRange),
          martGmvPrev,
          'aggregated',
          'Gross collector order value in range (separate from AO Commission Revenue).'
        ),
        makeKpi(
          'ov_ao_rev',
          'Recorded AO Platform Revenue',
          recordedAoRevenueRange,
          formatINR(recordedAoRevenueRange),
          recordedAoRevenuePrev,
          'aggregated',
          'Actual recorded Prime subscription fees & AO commission revenue (excluding seller payouts).'
        ),
      ],
      growthTrend: buildDailySeries(window.startMs, window.endMs, growthBuckets),
      moduleActivity: buildBreakdown(modCounts, Math.max(1, eventsInRange.length), 10),
      topCountries: buildBreakdown(countryCounts, Math.max(1, totalCreators), 8),
      highlights: [
        {
          label: 'Live Visitors (last 5m)',
          value: `${activeRealtimeVisitors5m} active session(s)`,
          status: 'real_time',
        },
        {
          label: 'DAU / WAU / MAU',
          value: `${dauCount} / ${wauCount} / ${mauCount}`,
          status: 'real_time',
        },
        {
          label: 'Active AO Mart Listings',
          value: `${(snap?.martItems || []).filter((i) => i.isActive).length} artworks`,
          status: 'aggregated',
        },
        {
          label: 'External Ad Spend Tracking',
          value: 'Not Connected',
          status: 'not_connected',
        },
      ],
    };
  }

  // 2. USER GROWTH & USER INTELLIGENCE
  if (perms.has('view_users')) {
    const regBuckets = new Map<string, { primary: number; secondary: number }>();
    filteredCreators.forEach((c) => {
      if (inRange(c.joinedAt, window.startMs, window.endMs)) {
        const day = c.joinedAt.slice(0, 10);
        const cur = regBuckets.get(day) || { primary: 0, secondary: 0 };
        cur.primary += 1;
        regBuckets.set(day, cur);
      }
    });
    const byUserTypeMap = new Map<string, { count: number }>();
    const byProfileTypeMap = new Map<string, { count: number }>();
    const byVerifMap = new Map<string, { count: number }>();
    const byCountryMap = new Map<string, { count: number }>();
    const byCityMap = new Map<string, { count: number }>();

    filteredCreators.forEach((c) => {
      byUserTypeMap.set(c.userType, { count: (byUserTypeMap.get(c.userType)?.count || 0) + 1 });
      byProfileTypeMap.set(c.profileType, { count: (byProfileTypeMap.get(c.profileType)?.count || 0) + 1 });
      byVerifMap.set(c.verificationStatus, { count: (byVerifMap.get(c.verificationStatus)?.count || 0) + 1 });
      byCountryMap.set(c.country || 'Unknown', { count: (byCountryMap.get(c.country || 'Unknown')?.count || 0) + 1 });
      const cityLbl = `${c.city || 'Unknown'}, ${c.country || 'India'}`;
      byCityMap.set(cityLbl, { count: (byCityMap.get(cityLbl)?.count || 0) + 1 });
    });

    const verifiedCount = filteredCreators.filter((c) => c.verificationStatus === 'verified').length;
    const suspendedCount = filteredCreators.filter((c) => c.isSuspended).length;
    const deletedCount = (snap?.deletedProfiles || []).length;
    const accountStatusMap = new Map<string, { count: number }>([
      ['Active', { count: filteredCreators.filter((c) => !c.isSuspended).length }],
      ['Suspended', { count: suspendedCount }],
      ['Deleted (Audit Archive)', { count: deletedCount }],
    ]);

    payload.users = {
      kpis: [
        makeKpi('u_total', 'Total Active Profiles', totalCreators, totalCreators.toLocaleString(), null, 'aggregated', 'All active registered profiles.'),
        makeKpi('u_new', 'New Signups (Period)', newSignupsRange, newSignupsRange.toLocaleString(), newSignupsPrev, 'aggregated', 'Profiles joined within selected period.'),
        makeKpi('u_verified', 'Verified Profiles', verifiedCount, `${verifiedCount} (${totalCreators > 0 ? Math.round((verifiedCount / totalCreators) * 100) : 0}%)`, null, 'aggregated', 'Admin-verified creators & institutions.'),
        makeKpi('u_suspended_del', 'Suspended / Deleted', suspendedCount + deletedCount, `${suspendedCount} susp · ${deletedCount} del`, null, 'aggregated', 'Suspended profiles + permanently deleted audit records.'),
      ],
      registrationTrend: buildDailySeries(window.startMs, window.endMs, regBuckets),
      byUserType: buildBreakdown(byUserTypeMap, Math.max(1, totalCreators)),
      byProfileType: buildBreakdown(byProfileTypeMap, Math.max(1, totalCreators)),
      byVerificationStatus: buildBreakdown(byVerifMap, Math.max(1, totalCreators)),
      byAccountStatus: buildBreakdown(accountStatusMap, Math.max(1, totalCreators + deletedCount)),
      byCountry: buildBreakdown(byCountryMap, Math.max(1, totalCreators)),
      byCity: buildBreakdown(byCityMap, Math.max(1, totalCreators), 12),
    };
  }

  // 3. USER ENGAGEMENT & ACTIVITY
  if (perms.has('view_engagement')) {
    const actBuckets = new Map<string, { primary: number; secondary: number }>();
    const actionMap = new Map<string, { count: number; meta?: string }>();
    const pageMap = new Map<string, { count: number }>();
    const sessionTimes = new Map<string, { min: number; max: number }>();

    eventsInRange.forEach((e) => {
      const day = e.timestamp.slice(0, 10);
      const cur = actBuckets.get(day) || { primary: 0, secondary: 0 };
      cur.primary += 1;
      if (e.eventName === 'page_view') cur.secondary += 1;
      actBuckets.set(day, cur);

      const actCur = actionMap.get(e.eventName) || { count: 0, meta: e.module };
      actCur.count += 1;
      actionMap.set(e.eventName, actCur);

      if (e.eventName === 'page_view' && e.entityId) {
        pageMap.set(e.entityId, { count: (pageMap.get(e.entityId)?.count || 0) + 1 });
      }

      const ms = Date.parse(e.timestamp);
      if (!Number.isNaN(ms)) {
        const st = sessionTimes.get(e.sessionId);
        if (!st) sessionTimes.set(e.sessionId, { min: ms, max: ms });
        else {
          if (ms < st.min) st.min = ms;
          if (ms > st.max) st.max = ms;
        }
      }
    });

    const durations = Array.from(sessionTimes.values()).map((s) => Math.max(0, (s.max - s.min) / 1000));
    const avgDurationSec =
      durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;
    const totalPageViews = eventsInRange.filter((e) => e.eventName === 'page_view').length;
    const whatsappClicks = eventsInRange.filter((e) => e.eventName === 'whatsapp_contact_clicked').length;
    const searchCount = eventsInRange.filter((e) => e.eventName === 'search_performed').length;
    const directChatStats = readDirectChatAggregateMetadata();

    payload.engagement = {
      kpis: [
        makeKpi('eng_dau', 'Daily Active Users (DAU)', dauCount, dauCount.toLocaleString(), null, 'real_time', 'Unique actors/sessions active in the trailing 24h window.'),
        makeKpi('eng_wau_mau', 'WAU / MAU', wauCount, `${wauCount} WAU · ${mauCount} MAU`, null, 'real_time', '7-day and 30-day distinct active actors ending at range end.'),
        makeKpi('eng_pageviews', 'Page Views & Searches', totalPageViews, `${totalPageViews.toLocaleString()} views · ${searchCount} searches`, eventsInPrev.filter((e) => e.eventName === 'page_view').length, 'real_time', 'Tracked route views and discovery search queries.'),
        makeKpi('eng_session_dur', 'Avg Tracked Session Duration', avgDurationSec, avgDurationSec >= 60 ? `${Math.floor(avgDurationSec / 60)}m ${avgDurationSec % 60}s` : `${avgDurationSec}s`, null, 'real_time', `Measured across ${sessionTimes.size} tracked sessions · ${whatsappClicks} WhatsApp contact clicks.`),
      ],
      activityTrend: buildDailySeries(window.startMs, window.endMs, actBuckets),
      actionBreakdown: buildBreakdown(actionMap, Math.max(1, eventsInRange.length), 16),
      topVisitedPages: buildBreakdown(pageMap, Math.max(1, totalPageViews), 10),
      directChatSummary: {
        ...directChatStats,
        privacyNote: 'Aggregate conversation & message volume only. Private message text is strictly excluded.',
      },
    };
  }

  // 4. ARTIST ECOSYSTEM ANALYTICS
  if (perms.has('view_artists')) {
    const discMap = new Map<string, { count: number }>();
    const ctryMap = new Map<string, { count: number }>();
    const completionBuckets = new Map<string, { count: number }>([
      ['80–100% Complete', { count: 0 }],
      ['50–79% Complete', { count: 0 }],
      ['Below 50%', { count: 0 }],
    ]);

    const martBySeller = new Map<string, number>();
    (snap?.martItems || []).forEach((m) => {
      martBySeller.set(m.sellerProfileId, (martBySeller.get(m.sellerProfileId) || 0) + 1);
    });

    artistsList.forEach((a) => {
      discMap.set(a.primaryCategory, { count: (discMap.get(a.primaryCategory)?.count || 0) + 1 });
      ctryMap.set(a.country || 'Unknown', { count: (ctryMap.get(a.country || 'Unknown')?.count || 0) + 1 });
      const bKey =
        a.completionScore >= 80 ? '80–100% Complete' : a.completionScore >= 50 ? '50–79% Complete' : 'Below 50%';
      completionBuckets.get(bKey)!.count += 1;
    });

    const verifiedArtists = artistsList.filter((a) => a.verificationStatus === 'verified').length;
    const avgCompletion =
      artistsList.length > 0
        ? Math.round(artistsList.reduce((s, a) => s + a.completionScore, 0) / artistsList.length)
        : 0;
    const storesCount = new Set(
      (snap?.martItems || []).filter((i) => i.isActive).map((i) => i.sellerProfileId)
    ).size;

    payload.artists = {
      kpis: [
        makeKpi('art_eco_total', 'Artists, Bands & Collectives', artistsList.length, artistsList.length.toLocaleString(), null, 'aggregated', 'Total artist & ensemble profiles matching active filters.'),
        makeKpi('art_eco_verif', 'Verified Artists', verifiedArtists, `${verifiedArtists} (${artistsList.length > 0 ? Math.round((verifiedArtists / artistsList.length) * 100) : 0}%)`, null, 'aggregated', 'Artists holding verified seal.'),
        makeKpi('art_eco_comp', 'Avg Profile Completion', avgCompletion, `${avgCompletion}%`, null, 'aggregated', 'Mean completion score across 8 core artist portfolio attributes.'),
        makeKpi('art_eco_stores', 'Active AO Mart Seller Stores', storesCount, storesCount.toLocaleString(), null, 'aggregated', 'Distinct sellers with active artworks listed on AO Mart.'),
      ],
      byDiscipline: buildBreakdown(discMap, Math.max(1, artistsList.length)),
      byCountry: buildBreakdown(ctryMap, Math.max(1, artistsList.length)),
      profileCompletionBuckets: buildBreakdown(completionBuckets, Math.max(1, artistsList.length)),
      topArtists: [...artistsList]
        .sort((a, b) => b.profileViews - a.profileViews || b.followersCount - a.followersCount)
        .slice(0, 15)
        .map((a) => ({
          id: a.id,
          name: a.displayName,
          discipline: a.primaryCategory,
          country: a.country,
          tier: a.tier,
          verified: a.verificationStatus === 'verified',
          followers: a.followersCount,
          creations: a.creationsCount,
          profileViews: a.profileViews,
          completionScore: a.completionScore,
          martItemsCount: martBySeller.get(a.id) || 0,
        })),
    };
  }

  // 5. ART SCHOOL ANALYTICS
  if (perms.has('view_schools')) {
    const schoolCircles = (snap?.circles || []).filter((ci) => ci.isSchoolCircle && ci.schoolProfileId);
    const circleBySchool = new Map(schoolCircles.map((ci) => [ci.schoolProfileId!, ci]));
    const eventsList = snap?.events || [];
    const postsList = snap?.posts || [];
    const martItems = snap?.martItems || [];

    const confirmedStudentsSet = new Set<string>();
    const schoolRows = schoolsList.map((sc) => {
      const circle = circleBySchool.get(sc.id);
      const studentIds = circle?.studentProfileIds || [];
      studentIds.forEach((sid) => confirmedStudentsSet.add(sid));
      const schoolEvents = eventsList.filter((ev) => ev.organizerId === sc.id).length;
      const schoolPosts = postsList.filter(
        (p) => p.creatorId === sc.id || (circle && p.circleId === circle.id)
      ).length;
      const martListings = martItems.filter((m) => m.sellerProfileId === sc.id).length;

      return {
        id: sc.id,
        name: sc.displayName,
        country: sc.country,
        city: sc.city,
        discipline: sc.primaryCategory,
        verified: sc.verificationStatus === 'verified',
        tier: sc.tier,
        confirmedStudents: studentIds.length,
        coursesCount: sc.hasSchoolCoursesCount,
        galleryCount: sc.hasSchoolGalleryCount,
        eventsCount: schoolEvents,
        postsCount: schoolPosts,
        followers: sc.followersCount,
        profileViews: sc.profileViews,
        martListings,
      };
    });

    const discMap = new Map<string, { count: number }>();
    const ctryMap = new Map<string, { count: number }>();
    schoolsList.forEach((s) => {
      discMap.set(s.primaryCategory, { count: (discMap.get(s.primaryCategory)?.count || 0) + 1 });
      ctryMap.set(s.country, { count: (ctryMap.get(s.country)?.count || 0) + 1 });
    });

    const verifiedSchools = schoolsList.filter((s) => s.verificationStatus === 'verified').length;
    const schoolViewsEvents = eventsInRange.filter((e) => e.eventName === 'school_viewed').length;
    const schoolEnquiries = eventsInRange.filter((e) => e.eventName === 'school_enquiry_sent').length;

    payload.schools = {
      kpis: [
        makeKpi('sch_total', 'Registered Art Schools', schoolsList.length, schoolsList.length.toLocaleString(), null, 'aggregated', `${verifiedSchools} verified institutions.`),
        makeKpi('sch_students', 'Confirmed Circle Students', confirmedStudentsSet.size, confirmedStudentsSet.size.toLocaleString(), null, 'aggregated', 'Strictly counted from verified Circle.studentProfileIds links (never unverified estimates).'),
        makeKpi('sch_courses_ev', 'Courses & School Events', schoolRows.reduce((s, r) => s + r.coursesCount, 0), `${schoolRows.reduce((s, r) => s + r.coursesCount, 0)} courses · ${schoolRows.reduce((s, r) => s + r.eventsCount, 0)} events`, null, 'aggregated', 'Published courses & calendar events owned by Art Schools.'),
        makeKpi('sch_views_enq', 'Tracked Views & Enquiries', schoolViewsEvents + schoolEnquiries, `${schoolViewsEvents} views · ${schoolEnquiries} enquiries`, null, 'real_time', 'Real-time Art School page views and enquiry clicks in range.'),
      ],
      byDiscipline: buildBreakdown(discMap, Math.max(1, schoolsList.length)),
      byCountry: buildBreakdown(ctryMap, Math.max(1, schoolsList.length)),
      schoolsTable: schoolRows.sort((a, b) => b.confirmedStudents - a.confirmedStudents || b.profileViews - a.profileViews),
    };
  }

  // 6. AO MART – MARKETPLACE ANALYTICS
  if (perms.has('view_mart')) {
    const items = snap?.martItems || [];
    const activeItems = items.filter((i) => i.isActive);
    const outOfStock = items.filter((i) => i.stock <= 0).length;
    const gmvBuckets = new Map<string, { primary: number; secondary: number }>();
    const catMap = new Map<string, { count: number; valueINR: number }>();
    const orderStatusMap = new Map<string, { count: number }>();
    const paymentMethodMap = new Map<string, { count: number; valueINR: number }>();

    const itemViews = new Map<string, number>();
    const itemEnquiries = new Map<string, number>();
    eventsInRange.forEach((e) => {
      if (e.eventName === 'mart_item_viewed' && e.entityId) {
        itemViews.set(e.entityId, (itemViews.get(e.entityId) || 0) + 1);
      }
      if (e.eventName === 'mart_item_enquired' && e.entityId) {
        itemEnquiries.set(e.entityId, (itemEnquiries.get(e.entityId) || 0) + 1);
      }
    });

    items.forEach((it) => {
      const c = catMap.get(it.category) || { count: 0, valueINR: 0 };
      c.count += 1;
      catMap.set(it.category, c);
    });

    const storeAgg = new Map<
      string,
      {
        sellerProfileId: string;
        sellerName: string;
        listingsCount: number;
        activeListingsCount: number;
        ordersSet: Set<string>;
        unitsSold: number;
        grossSalesINR: number;
        sellerEarningsINR: number;
        aoCommissionINR: number;
      }
    >();

    items.forEach((it) => {
      const s = storeAgg.get(it.sellerProfileId) || {
        sellerProfileId: it.sellerProfileId,
        sellerName: it.sellerName,
        listingsCount: 0,
        activeListingsCount: 0,
        ordersSet: new Set<string>(),
        unitsSold: 0,
        grossSalesINR: 0,
        sellerEarningsINR: 0,
        aoCommissionINR: 0,
      };
      s.listingsCount += 1;
      if (it.isActive) s.activeListingsCount += 1;
      storeAgg.set(it.sellerProfileId, s);
    });

    const itemSoldStats = new Map<string, { units: number; gross: number }>();
    const itemLookup = new Map(items.map((it) => [it.id, it]));

    martOrdersInRange.forEach((order) => {
      const day = order.createdAt.slice(0, 10);
      const cur = gmvBuckets.get(day) || { primary: 0, secondary: 0 };
      cur.primary += order.grandTotal;
      cur.secondary += 1;
      gmvBuckets.set(day, cur);

      const pm = order.paymentMethod.toUpperCase();
      const pmCur = paymentMethodMap.get(pm) || { count: 0, valueINR: 0 };
      pmCur.count += 1;
      pmCur.valueINR += order.grandTotal;
      paymentMethodMap.set(pm, pmCur);

      order.items.forEach((oi) => {
        orderStatusMap.set(oi.status, { count: (orderStatusMap.get(oi.status)?.count || 0) + 1 });
        const lineGross = oi.price * oi.quantity + oi.shippingFee;
        const catalogItem = itemLookup.get(oi.itemId);
        if (catalogItem) {
          const c = catMap.get(catalogItem.category) || { count: 0, valueINR: 0 };
          c.valueINR += lineGross;
          catMap.set(catalogItem.category, c);
        }

        const st = storeAgg.get(oi.sellerProfileId) || {
          sellerProfileId: oi.sellerProfileId,
          sellerName: oi.sellerName,
          listingsCount: 0,
          activeListingsCount: 0,
          ordersSet: new Set<string>(),
          unitsSold: 0,
          grossSalesINR: 0,
          sellerEarningsINR: 0,
          aoCommissionINR: 0,
        };
        st.ordersSet.add(order.id);
        st.unitsSold += oi.quantity;
        st.grossSalesINR += lineGross;
        // 0% AO marketplace commission per current PrimeModal / Mart policy
        st.sellerEarningsINR += lineGross;
        storeAgg.set(oi.sellerProfileId, st);

        const is = itemSoldStats.get(oi.itemId) || { units: 0, gross: 0 };
        is.units += oi.quantity;
        is.gross += lineGross;
        itemSoldStats.set(oi.itemId, is);
      });
    });

    const aov = martOrdersInRange.length > 0 ? Math.round(martGmvRange / martOrdersInRange.length) : 0;

    payload.mart = {
      kpis: [
        makeKpi('mart_stores', 'Seller Stores & Artworks', storeAgg.size, `${storeAgg.size} stores · ${activeItems.length} active`, null, 'aggregated', `${outOfStock} out-of-stock listing(s) across ${items.length} total artworks.`),
        makeKpi('mart_orders', 'Collector Orders', martOrdersInRange.length, martOrdersInRange.length.toLocaleString(), martOrdersPrev.length, 'aggregated', `Average order value: ${formatINR(aov)}.`),
        makeKpi('mart_gmv', 'Gross Transaction Value (GMV)', martGmvRange, formatINR(martGmvRange), martGmvPrev, 'aggregated', 'Total buyer checkout value (direct pass-through to sellers at 0% Mart fee).'),
        makeKpi('mart_comm', 'AO Mart Commission Revenue', 0, formatINR(0), 0, 'aggregated', 'ArtistOcean charges 0% platform commission on AO Mart artwork sales.'),
      ],
      gmvTrend: buildDailySeries(window.startMs, window.endMs, gmvBuckets),
      byCategory: buildBreakdown(catMap, Math.max(1, items.length)),
      orderStatusBreakdown: buildBreakdown(orderStatusMap, Math.max(1, martOrdersInRange.reduce((s, o) => s + o.items.length, 0))),
      paymentMethodBreakdown: buildBreakdown(paymentMethodMap, Math.max(1, martOrdersInRange.length)),
      topStores: Array.from(storeAgg.values())
        .map((st) => ({
          sellerProfileId: st.sellerProfileId,
          sellerName: st.sellerName,
          listingsCount: st.listingsCount,
          activeListingsCount: st.activeListingsCount,
          ordersCount: st.ordersSet.size,
          unitsSold: st.unitsSold,
          grossSalesINR: st.grossSalesINR,
          sellerEarningsINR: st.sellerEarningsINR,
          aoCommissionINR: st.aoCommissionINR,
        }))
        .sort((a, b) => b.grossSalesINR - a.grossSalesINR || b.activeListingsCount - a.activeListingsCount)
        .slice(0, 15),
      topItems: items
        .map((it) => {
          const sold = itemSoldStats.get(it.id) || { units: 0, gross: 0 };
          return {
            itemId: it.id,
            title: it.title || it.category || it.id,
            sellerName: it.sellerName,
            category: it.category,
            priceINR: it.price,
            stock: it.stock,
            viewsCount: itemViews.get(it.id) || 0,
            enquiriesCount: itemEnquiries.get(it.id) || 0,
            unitsSold: sold.units,
            grossRevenueINR: sold.gross,
          };
        })
        .sort((a, b) => b.grossRevenueINR - a.grossRevenueINR || b.viewsCount - a.viewsCount)
        .slice(0, 15),
    };
  }

  // 7. SUBSCRIPTION & MEMBERSHIP ANALYTICS
  if (perms.has('view_subscriptions')) {
    const userTypes = Array.from(new Set(filteredCreators.map((c) => c.userType)));
    const byUserType = userTypes.map((ut) => {
      const subset = filteredCreators.filter((c) => c.userType === ut);
      const pCount = subset.filter((c) => c.tier === 'prime').length;
      const bCount = subset.length - pCount;
      return {
        userType: ut,
        total: subset.length,
        basicCount: bCount,
        primeCount: pCount,
        adoptionPct: subset.length > 0 ? Math.round((pCount / subset.length) * 1000) / 10 : 0,
      };
    });

    const upcomingExp = primeUsers.filter((c) => {
      if (!c.primeExpiresAt) return false;
      const ms = Date.parse(c.primeExpiresAt);
      return !Number.isNaN(ms) && ms > Date.now() && ms <= Date.now() + 30 * 86400000;
    }).length;
    const expiredReverted = filteredCreators.filter((c) => Boolean(c.primeExpiredAt)).length;
    const primeTxCompleted = txInRange.filter(
      (t) =>
        (t.transactionType === 'prime_subscription' || t.transactionType === 'prime_renewal') &&
        t.status === 'completed'
    );
    const primeRevenueRecorded = primeTxCompleted.reduce((s, t) => s + t.netPlatformRevenueINR, 0);
    const couponUses = (snap?.primeCoupons || []).reduce((s, c) => s + (c.usedCount || 0), 0);

    const tierDist = new Map<string, { count: number }>([
      ['Prime Seal (Annual ₹49/yr · MRP ₹299)', { count: primeUsers.length }],
      ['Basic Seal (Free Tier)', { count: Math.max(0, totalCreators - primeUsers.length) }],
    ]);

    payload.subscriptions = {
      kpis: [
        makeKpi('sub_prime_active', 'Active Prime Members', primeUsers.length, primeUsers.length.toLocaleString(), null, 'aggregated', `Conversion rate: ${totalCreators > 0 ? Math.round((primeUsers.length / totalCreators) * 1000) / 10 : 0}% of active profiles.`),
        makeKpi('sub_rev', 'Recorded Prime Subscription Revenue', primeRevenueRecorded, formatINR(primeRevenueRecorded), null, 'aggregated', `${primeTxCompleted.length} recorded Prime checkout transaction(s) in range (₹49/yr offer · ₹299 display price).`),
        makeKpi('sub_coupons', 'Coupon Redemptions', couponUses, couponUses.toLocaleString(), null, 'aggregated', `Across ${(snap?.primeCoupons || []).filter((c) => c.isActive).length} active coupons.`),
        makeKpi('sub_churn', 'Expiring / Reverted', upcomingExp + expiredReverted, `${upcomingExp} expiring 30d · ${expiredReverted} lapsed`, null, 'aggregated', 'Prime memberships expiring within 30 days or auto-reverted to Basic Seal.'),
      ],
      tierDistribution: buildBreakdown(tierDist, Math.max(1, totalCreators)),
      byUserType,
      couponPerformance: (snap?.primeCoupons || []).map((c) => ({
        code: c.code,
        scope: c.scope,
        discountLabel: c.discountType === 'percent' ? `${c.discountValue}% off` : formatINR(c.discountValue),
        usedCount: c.usedCount,
        isActive: c.isActive,
      })),
      upcomingExpirationsCount: upcomingExp,
      expiredRevertedCount: expiredReverted,
    };
  }

  // 8. REVENUE & FINANCIAL ANALYTICS (Strictly RBAC protected)
  if (perms.has('view_finance')) {
    const revBuckets = new Map<string, { primary: number; secondary: number }>();
    const modRevMap = new Map<string, { count: number; valueINR: number }>();
    const utRevMap = new Map<string, { count: number; valueINR: number }>();
    const ctryRevMap = new Map<string, { count: number; valueINR: number }>();
    const pmMap = new Map<string, { count: number; valueINR: number }>();

    let completedPlatformRev = 0;
    let totalDiscounts = 0;
    let totalRefunds = 0;
    let totalSellerPayouts = 0;
    let failedCount = 0;
    const payingUsers = new Set<string>();

    txInRange.forEach((tx) => {
      const day = tx.createdAt.slice(0, 10);
      const cur = revBuckets.get(day) || { primary: 0, secondary: 0 };

      if (tx.status === 'completed') {
        completedPlatformRev += tx.netPlatformRevenueINR;
        totalDiscounts += tx.discountAmountINR;
        totalSellerPayouts += tx.sellerEarningsINR;
        cur.primary += tx.netPlatformRevenueINR;
        cur.secondary += tx.grossAmountINR;
        if (tx.netPlatformRevenueINR > 0 && (tx.userId || tx.profileId)) {
          payingUsers.add(tx.userId || tx.profileId!);
        }
      } else if (tx.status === 'refunded') {
        totalRefunds += tx.grossAmountINR;
      } else if (tx.status === 'failed') {
        failedCount += 1;
      }
      revBuckets.set(day, cur);

      const mLbl = tx.module === 'prime' ? 'Prime Subscriptions' : 'AO Mart Commission';
      const mCur = modRevMap.get(mLbl) || { count: 0, valueINR: 0 };
      mCur.count += 1;
      mCur.valueINR += tx.status === 'completed' ? tx.netPlatformRevenueINR : 0;
      modRevMap.set(mLbl, mCur);

      const utLbl = tx.userType || 'Unspecified';
      const utCur = utRevMap.get(utLbl) || { count: 0, valueINR: 0 };
      utCur.count += 1;
      utCur.valueINR += tx.status === 'completed' ? tx.netPlatformRevenueINR : 0;
      utRevMap.set(utLbl, utCur);

      const ctLbl = tx.country || 'India';
      const ctCur = ctryRevMap.get(ctLbl) || { count: 0, valueINR: 0 };
      ctCur.count += 1;
      ctCur.valueINR += tx.status === 'completed' ? tx.netPlatformRevenueINR : 0;
      ctryRevMap.set(ctLbl, ctCur);

      const pmLbl = (tx.paymentMethod || 'online').toUpperCase();
      const pmCur = pmMap.get(pmLbl) || { count: 0, valueINR: 0 };
      pmCur.count += 1;
      pmCur.valueINR += tx.status === 'completed' ? tx.grossAmountINR : 0;
      pmMap.set(pmLbl, pmCur);
    });

    const arppu = payingUsers.size > 0 ? Math.round(completedPlatformRev / payingUsers.size) : 0;

    payload.finance = {
      kpis: [
        makeKpi('fin_ao_net', 'AO Platform Net Revenue', completedPlatformRev, formatINR(completedPlatformRev), recordedAoRevenuePrev, 'aggregated', 'Actual recorded Prime fees + AO commission after discounts, minus refunds.'),
        makeKpi('fin_gmv_payouts', 'Mart Seller Pass-Through GMV', totalSellerPayouts, formatINR(totalSellerPayouts), null, 'aggregated', 'Gross artwork sales passed directly to selling artists (excluded from AO net revenue).'),
        makeKpi('fin_discounts_refunds', 'Discounts & Refunds', totalDiscounts + totalRefunds, `${formatINR(totalDiscounts)} disc · ${formatINR(totalRefunds)} ref`, null, 'aggregated', `Coupon discounts applied & refunded amounts (${failedCount} failed payments).`),
        makeKpi('fin_arppu', 'Paying Users & ARPPU', arppu, `${formatINR(arppu)} (${payingUsers.size} payers)`, null, 'aggregated', 'Average platform revenue per paying user in period.'),
      ],
      revenueTrend: buildDailySeries(window.startMs, window.endMs, revBuckets),
      revenueByModule: buildBreakdown(modRevMap, Math.max(1, txInRange.length)),
      revenueByUserType: buildBreakdown(utRevMap, Math.max(1, txInRange.length)),
      revenueByCountry: buildBreakdown(ctryRevMap, Math.max(1, txInRange.length)),
      paymentMethodBreakdown: buildBreakdown(pmMap, Math.max(1, txInRange.length)),
      recentTransactions: [...txInRange]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .slice(0, 40),
      accountingNote:
        'AO Mart operates at 0% marketplace commission: collector order GMV is tracked as Seller Pass-Through Earnings and strictly excluded from AO Platform Net Revenue unless a fee record is logged.',
    };
  }

  // 9. CONTENT & COMMUNITY ANALYTICS
  if (perms.has('view_content')) {
    const creations = (snap?.creations || []).filter((c) => !countryFilter || creatorIdsSet.has(c.creatorId));
    const posts = (snap?.posts || []).filter((p) => !countryFilter || creatorIdsSet.has(p.creatorId));
    const circles = snap?.circles || [];
    const feedback = snap?.platformFeedback || [];
    const nominations = snap?.awardNominations || [];

    const mediaMap = new Map<string, { count: number }>();
    const catMap = new Map<string, { count: number }>();
    const postTypeMap = new Map<string, { count: number }>();

    creations.forEach((cr) => {
      mediaMap.set(cr.mediaType, { count: (mediaMap.get(cr.mediaType)?.count || 0) + 1 });
      catMap.set(cr.category, { count: (catMap.get(cr.category)?.count || 0) + 1 });
    });
    posts.forEach((p) => {
      postTypeMap.set(p.postType, { count: (postTypeMap.get(p.postType)?.count || 0) + 1 });
    });

    const totalEngagement =
      posts.reduce((s, p) => s + p.likesCount + p.commentsCount, 0) +
      creations.reduce((s, c) => s + c.likesCount, 0);

    const modQueue = new Map<string, { count: number; meta?: string }>([
      ['Pending Verifications', { count: (snap?.verifications || []).filter((v) => v.status === 'pending').length, meta: 'Identity & discipline verification queue' }],
      ['Open Feedback / Bug Reports', { count: feedback.filter((f) => f.status === 'new').length, meta: `${feedback.length} total submissions` }],
      ['Submitted Award Nominations', { count: nominations.filter((n) => n.status === 'submitted').length, meta: `${nominations.length} total nominations` }],
      ['Active Circles', { count: circles.length, meta: `${circles.filter((c) => c.isSchoolCircle).length} School Circles` }],
    ]);

    payload.content = {
      kpis: [
        makeKpi('cnt_creations', 'Portfolio Creations', creations.length, creations.length.toLocaleString(), null, 'aggregated', 'Visual artworks, audio tracks, videos, and writings published.'),
        makeKpi('cnt_posts', 'Community Wall Posts', posts.length, posts.length.toLocaleString(), null, 'aggregated', 'Posts across Artist Wall, Circles, and School feeds.'),
        makeKpi('cnt_eng', 'Total Reactions & Comments', totalEngagement, totalEngagement.toLocaleString(), null, 'aggregated', 'Cumulative likes and comments on creations and posts.'),
        makeKpi('cnt_circles', 'Active Circles & Events', circles.length, `${circles.length} circles · ${(snap?.events || []).length} events`, null, 'aggregated', 'Community & School Circles plus published platform events.'),
      ],
      byMediaType: buildBreakdown(mediaMap, Math.max(1, creations.length)),
      byCategory: buildBreakdown(catMap, Math.max(1, creations.length)),
      byPostType: buildBreakdown(postTypeMap, Math.max(1, posts.length)),
      moderationAndQueues: buildBreakdown(modQueue, Math.max(1, creations.length + posts.length)),
      topPosts: [...posts]
        .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount))
        .slice(0, 10),
    };
  }

  // 10. MARKETING & ACQUISITION ANALYTICS
  if (perms.has('view_marketing')) {
    const acqBuckets = new Map<string, { primary: number; secondary: number }>();
    const utmSourceMap = new Map<string, { count: number }>();
    const utmMediumMap = new Map<string, { count: number }>();
    const utmCampaignMap = new Map<string, { count: number }>();
    const refMap = new Map<string, { count: number }>();
    const landMap = new Map<string, { count: number }>();
    const visitorsSet = new Set<string>();
    const signupSet = new Set<string>();

    eventsInRange.forEach((e) => {
      visitorsSet.add(e.sessionId);
      if (e.eventName === 'user_signup' || e.eventName === 'onboarding_completed') {
        signupSet.add(e.sessionId);
      }
      const day = e.timestamp.slice(0, 10);
      const cur = acqBuckets.get(day) || { primary: 0, secondary: 0 };
      if (e.eventName === 'page_view') cur.primary += 1;
      if (e.eventName === 'user_signup' || e.eventName === 'onboarding_completed') cur.secondary += 1;
      acqBuckets.set(day, cur);

      const src = e.utmSource || 'direct';
      utmSourceMap.set(src, { count: (utmSourceMap.get(src)?.count || 0) + 1 });
      if (e.utmMedium) utmMediumMap.set(e.utmMedium, { count: (utmMediumMap.get(e.utmMedium)?.count || 0) + 1 });
      if (e.utmCampaign) utmCampaignMap.set(e.utmCampaign, { count: (utmCampaignMap.get(e.utmCampaign)?.count || 0) + 1 });
      if (e.referrer) refMap.set(e.referrer, { count: (refMap.get(e.referrer)?.count || 0) + 1 });
      if (e.landingPath) landMap.set(e.landingPath, { count: (landMap.get(e.landingPath)?.count || 0) + 1 });
    });

    const visitorsCount = visitorsSet.size;
    const convRate = visitorsCount > 0 ? Math.round((signupSet.size / visitorsCount) * 1000) / 10 : 0;

    payload.marketing = {
      kpis: [
        makeKpi('mkt_visitors', 'Unique Tracked Sessions', visitorsCount, visitorsCount.toLocaleString(), null, 'real_time', 'Distinct browser sessions recorded in selected period.'),
        makeKpi('mkt_conv', 'Session-to-Signup Conversion', convRate, `${convRate}% (${signupSet.size} signups)`, null, 'real_time', 'Tracked sessions completing signup or onboarding.'),
        makeKpi('mkt_utm', 'Tracked UTM Sources', utmSourceMap.size, utmSourceMap.size.toLocaleString(), null, 'real_time', 'Distinct utm_source / direct attribution channels.'),
        makeKpi('mkt_ads', 'Paid Ad Spend / CAC / ROAS', 0, 'Not Connected', null, 'not_connected', 'External ad billing APIs (Google Ads / Meta Ads) are not connected.'),
      ],
      acquisitionTrend: buildDailySeries(window.startMs, window.endMs, acqBuckets),
      utmSources: buildBreakdown(utmSourceMap, Math.max(1, eventsInRange.length)),
      utmMediums: buildBreakdown(utmMediumMap, Math.max(1, eventsInRange.length)),
      utmCampaigns: buildBreakdown(utmCampaignMap, Math.max(1, eventsInRange.length)),
      topReferrers: buildBreakdown(refMap, Math.max(1, eventsInRange.length)),
      topLandingPages: buildBreakdown(landMap, Math.max(1, eventsInRange.length)),
      paidAdsStatus: {
        connected: false,
        message: 'Paid campaign spend, CAC, and ROAS remain disabled until external ad platform billing credentials are connected.',
      },
    };
  }

  // 11. FEATURE USAGE ANALYTICS
  if (perms.has('view_features')) {
    const featureSpecs: Array<{
      feature: string;
      module: string;
      events: string[];
      snapshotFallback?: number;
      integrity: MetricIntegrityStatus;
    }> = [
      { feature: 'User Registration & Onboarding', module: 'Auth', events: ['user_signup', 'onboarding_completed'], snapshotFallback: totalCreators, integrity: 'real_time' },
      { feature: 'Profile Discovery & Visits', module: 'Profiles', events: ['profile_viewed'], snapshotFallback: filteredCreators.reduce((s, c) => s + c.profileViews, 0), integrity: 'real_time' },
      { feature: 'Search & Filtering', module: 'Discover', events: ['search_performed'], integrity: 'real_time' },
      { feature: 'Following Creators', module: 'Social', events: ['profile_follow'], integrity: 'real_time' },
      { feature: 'Wall Posts & Discussions', module: 'Community', events: ['post_created', 'post_commented', 'post_liked'], snapshotFallback: (snap?.posts || []).length, integrity: 'real_time' },
      { feature: 'Portfolio Creations Upload', module: 'Portfolios', events: ['creation_uploaded', 'creation_liked', 'creation_saved'], snapshotFallback: (snap?.creations || []).length, integrity: 'real_time' },
      { feature: 'Prime Direct Chat', module: 'Messaging', events: ['chat_started', 'chat_message_sent'], snapshotFallback: readDirectChatAggregateMetadata().totalMessages, integrity: 'real_time' },
      { feature: 'WhatsApp Contact Clicks', module: 'Contact', events: ['whatsapp_contact_clicked'], integrity: 'real_time' },
      { feature: 'Art School Discovery & Circles', module: 'Academia', events: ['school_viewed', 'school_circle_joined', 'school_enquiry_sent'], snapshotFallback: schoolsList.length, integrity: 'real_time' },
      { feature: 'AO Mart Stores & Orders', module: 'AO Mart', events: ['mart_store_viewed', 'mart_item_viewed', 'mart_cart_added', 'mart_order_placed'], snapshotFallback: (snap?.martItems || []).length, integrity: 'real_time' },
      { feature: 'Prime Membership & Coupons', module: 'Subscriptions', events: ['prime_upgrade_completed', 'prime_renewal_completed', 'prime_coupon_redeemed'], snapshotFallback: primeUsers.length, integrity: 'real_time' },
      { feature: 'Artopedia Encyclopedia', module: 'Artopedia', events: ['artopedia_page_viewed'], integrity: 'real_time' },
    ];

    const denom = Math.max(1, totalCreators);
    const adoptionMatrix = featureSpecs.map((spec) => {
      const matched = eventsInRange.filter((e) => spec.events.includes(e.eventName));
      const actors = new Set(matched.map((e) => e.userId || e.profileId || e.sessionId)).size;
      const count = matched.length;
      const adoptionPct = actors > 0 ? Math.min(100, Math.round((actors / denom) * 1000) / 10) : 0;
      return {
        feature: spec.feature,
        module: spec.module,
        eventsCount: count,
        uniqueActors: actors,
        adoptionPct,
        integrity: count > 0 ? spec.integrity : ('aggregated' as MetricIntegrityStatus),
      };
    });

    const activeFeaturesCount = adoptionMatrix.filter((f) => f.eventsCount > 0).length;
    const topFeature = [...adoptionMatrix].sort((a, b) => b.eventsCount - a.eventsCount)[0];

    payload.features = {
      kpis: [
        makeKpi('ft_tracked', 'Tracked Platform Capabilities', featureSpecs.length, String(featureSpecs.length), null, 'aggregated', 'Core ArtistOcean capabilities instrumented with live event telemetry.'),
        makeKpi('ft_active', 'Capabilities Used in Range', activeFeaturesCount, `${activeFeaturesCount} of ${featureSpecs.length}`, null, 'real_time', 'Features with >= 1 recorded user interaction in selected range.'),
        makeKpi('ft_events', 'Total Feature Events', eventsInRange.length, eventsInRange.length.toLocaleString(), eventsInPrev.length, 'real_time', 'All capability events processed.'),
        makeKpi('ft_top', 'Most Active Capability', topFeature?.eventsCount || 0, topFeature ? `${topFeature.feature}` : 'None yet', null, 'real_time', 'Highest event volume capability in period.'),
      ],
      adoptionMatrix,
    };
  }

  // 12. GEOGRAPHIC ANALYTICS
  if (perms.has('view_geography')) {
    const countryAgg = new Map<
      string,
      {
        totalProfiles: number;
        artists: number;
        schools: number;
        explorers: number;
        students: number;
        martListings: number;
        martGmvINR: number;
        aoRevenueINR: number;
        eventsCount: number;
      }
    >();
    const regionMap = new Map<string, { count: number }>();
    const cityMap = new Map<string, { count: number }>();

    const sellerCountry = new Map(allCreators.map((c) => [c.id, c.country || 'India']));

    filteredCreators.forEach((c) => {
      const k = c.country || 'India';
      const entry = countryAgg.get(k) || {
        totalProfiles: 0,
        artists: 0,
        schools: 0,
        explorers: 0,
        students: 0,
        martListings: 0,
        martGmvINR: 0,
        aoRevenueINR: 0,
        eventsCount: 0,
      };
      entry.totalProfiles += 1;
      if (c.userType === 'Professional Artist') entry.artists += 1;
      if (c.userType === 'Art Explorer') entry.explorers += 1;
      if (c.userType === 'Art Student') entry.students += 1;
      if (c.profileType === 'Art School') entry.schools += 1;
      countryAgg.set(k, entry);

      const regKey = `${c.region || 'Unspecified'}, ${k}`;
      regionMap.set(regKey, { count: (regionMap.get(regKey)?.count || 0) + 1 });
      const cityKey = `${c.city || 'Unspecified'}, ${k}`;
      cityMap.set(cityKey, { count: (cityMap.get(cityKey)?.count || 0) + 1 });
    });

    (snap?.martItems || []).forEach((it) => {
      const ctry = sellerCountry.get(it.sellerProfileId) || 'India';
      const entry = countryAgg.get(ctry);
      if (entry) entry.martListings += 1;
    });

    txInRange.forEach((tx) => {
      if (tx.status !== 'completed') return;
      const ctry = tx.country || 'India';
      const entry = countryAgg.get(ctry) || {
        totalProfiles: 0,
        artists: 0,
        schools: 0,
        explorers: 0,
        students: 0,
        martListings: 0,
        martGmvINR: 0,
        aoRevenueINR: 0,
        eventsCount: 0,
      };
      if (tx.module === 'mart') entry.martGmvINR += tx.grossAmountINR;
      entry.aoRevenueINR += tx.netPlatformRevenueINR;
      countryAgg.set(ctry, entry);
    });

    eventsInRange.forEach((e) => {
      if (!e.country) return;
      const entry = countryAgg.get(e.country);
      if (entry) entry.eventsCount += 1;
    });

    const countriesRows = Array.from(countryAgg.entries())
      .map(([country, val]) => {
        const coords = COUNTRY_COORDS[country] || { lat: 20, lng: 0 };
        return {
          country,
          ...val,
          lat: coords.lat,
          lng: coords.lng,
        };
      })
      .sort((a, b) => b.totalProfiles - a.totalProfiles);

    payload.geography = {
      kpis: [
        makeKpi('geo_countries', 'Active Countries', countriesRows.length, String(countriesRows.length), null, 'aggregated', 'Countries with registered ArtistOcean profiles or transactions.'),
        makeKpi('geo_regions', 'States / Regions', regionMap.size, String(regionMap.size), null, 'aggregated', 'Distinct coarse state/province regions.'),
        makeKpi('geo_cities', 'Cities Represented', cityMap.size, String(cityMap.size), null, 'aggregated', 'Distinct city/town hubs (no personal street addresses or GPS stored).'),
        makeKpi('geo_top', 'Top Creative Hub', countriesRows[0]?.totalProfiles || 0, countriesRows[0]?.country || 'India', null, 'aggregated', 'Highest concentration of registered profiles.'),
      ],
      countries: countriesRows,
      regions: buildBreakdown(regionMap, Math.max(1, totalCreators), 15),
      cities: buildBreakdown(cityMap, Math.max(1, totalCreators), 15),
      privacyNote: 'Coarse country, state/region, and city aggregation only. Individual coordinates or personal addresses are strictly prohibited.',
    };
  }

  // 13. RETENTION, CONVERSION & FUNNEL ANALYTICS
  if (perms.has('view_retention')) {
    const visitorSessions = new Set(eventsInRange.map((e) => e.sessionId)).size;
    const registeredCount = totalCreators;
    const completedProfileCount = filteredCreators.filter((c) => c.completionScore >= 60).length;
    const portfolioCreatorCount = filteredCreators.filter((c) => c.creationsCount > 0 || c.hasSchoolCoursesCount > 0).length;
    const activePosterCount = new Set((snap?.posts || []).map((p) => p.creatorId)).size;
    const engagedInteractionActors = new Set(
      eventsInRange
        .filter((e) => ['profile_follow', 'post_liked', 'post_commented', 'chat_message_sent'].includes(e.eventName))
        .map((e) => e.profileId || e.userId || e.sessionId)
    ).size;
    const martStoreSellers = new Set((snap?.martItems || []).map((m) => m.sellerProfileId)).size;
    const primeCount = primeUsers.length;
    const martOrderBuyers = new Set((snap?.martOrders || []).map((o) => o.buyerUserId || o.orderNumber)).size;

    const topStageBase = Math.max(1, Math.max(visitorSessions, registeredCount));
    const stageDefs = [
      { stage: '01. Tracked Visitors (Sessions)', count: Math.max(visitorSessions, registeredCount), definition: 'Distinct sessions recorded or baseline registered members.' },
      { stage: '02. Registered Accounts', count: registeredCount, definition: 'Completed signup / active CreatorProfile record.' },
      { stage: '03. Profile Completed (>= 60%)', count: completedProfileCount, definition: 'Profiles with bio, category, location, and media populated.' },
      { stage: '04. Published Portfolio / Course', count: portfolioCreatorCount, definition: 'Profiles with >= 1 published creation or school course.' },
      { stage: '05. Community Wall Contributor', count: activePosterCount, definition: 'Profiles that have published at least one Wall post.' },
      { stage: '06. Active Network Interaction', count: Math.max(engagedInteractionActors, Math.min(registeredCount, activePosterCount)), definition: 'Members following, liking, commenting, or messaging.' },
      { stage: '07. AO Mart Seller Storefront', count: martStoreSellers, definition: 'Sellers who listed artworks on AO Mart.' },
      { stage: '08. AO Prime Subscriber', count: primeCount, definition: 'Active Prime Seal subscribers.' },
      { stage: '09. Completed Mart Purchase', count: martOrderBuyers, definition: 'Distinct collectors completing AO Mart checkout.' },
    ];

    const lifecycleFunnel = stageDefs.map((s, idx) => {
      const prevCount = idx === 0 ? topStageBase : Math.max(1, stageDefs[idx - 1].count);
      return {
        stage: s.stage,
        count: s.count,
        conversionFromTopPct: Math.round((s.count / topStageBase) * 1000) / 10,
        stepConversionPct: idx === 0 ? 100 : Math.min(100, Math.round((s.count / prevCount) * 1000) / 10),
        definition: s.definition,
      };
    });

    const martViewed = eventsInRange.filter((e) => e.eventName === 'mart_item_viewed').length;
    const martCart = eventsInRange.filter((e) => e.eventName === 'mart_cart_added').length;
    const martOrdered = martOrdersInRange.length;
    const martTop = Math.max(1, martViewed, martCart, martOrdered);

    // Cohort retention based on joinedAt weeks + tracked events
    const cohortBuckets = new Map<string, { profileIds: Set<string>; weekMs: number }>();
    filteredCreators.forEach((c) => {
      const ms = Date.parse(c.joinedAt);
      if (Number.isNaN(ms)) return;
      const d = new Date(ms);
      const label = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      const existing = cohortBuckets.get(label) || { profileIds: new Set<string>(), weekMs: ms };
      existing.profileIds.add(c.id);
      cohortBuckets.set(label, existing);
    });

    const cohorts = Array.from(cohortBuckets.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([label, group]) => {
        const activeInGroup = (minDays: number, maxDays: number): number | null => {
          if (Date.now() - group.weekMs < minDays * 86400000) return null;
          let retained = 0;
          for (const pid of group.profileIds) {
            const hasEvt = store.events.some((e) => {
              if (e.profileId !== pid) return false;
              const diffDays = (Date.parse(e.timestamp) - group.weekMs) / 86400000;
              return diffDays >= minDays && diffDays <= maxDays;
            });
            if (hasEvt) retained += 1;
          }
          return Math.round((retained / Math.max(1, group.profileIds.size)) * 100);
        };
        return {
          cohortLabel: label,
          size: group.profileIds.size,
          week1Pct: activeInGroup(1, 7),
          week2Pct: activeInGroup(8, 14),
          week4Pct: activeInGroup(21, 35),
        };
      });

    const deletedInRange = (snap?.deletedProfiles || []).filter((d) =>
      inRange(d.deletedAt, window.startMs, window.endMs)
    ).length;

    payload.retention = {
      kpis: [
        makeKpi('ret_profile_comp', 'Onboarding to Profile >= 60%', completedProfileCount, `${totalCreators > 0 ? Math.round((completedProfileCount / totalCreators) * 100) : 0}%`, null, 'aggregated', 'Share of registered accounts reaching >= 60% profile completeness.'),
        makeKpi('ret_prime_conv', 'Member-to-Prime Rate', primeCount, `${totalCreators > 0 ? Math.round((primeCount / totalCreators) * 1000) / 10 : 0}%`, null, 'aggregated', 'Share of profiles holding active Prime membership.'),
        makeKpi('ret_mart_orders', 'Mart Orders Completed', martOrdered, martOrdered.toLocaleString(), martOrdersPrev.length, 'aggregated', 'Collector purchases completed in period.'),
        makeKpi('ret_churn', 'Profile Deletions (Churn)', deletedInRange, `${deletedInRange} in period`, null, 'aggregated', 'Self or admin account deletions recorded in audit log.'),
      ],
      lifecycleFunnel,
      martFunnel: [
        { stage: 'Item Viewed', count: martViewed, conversionPct: Math.round((martViewed / martTop) * 100) },
        { stage: 'Added to Cart', count: martCart, conversionPct: Math.round((martCart / martTop) * 100) },
        { stage: 'Order Confirmed', count: martOrdered, conversionPct: Math.round((martOrdered / martTop) * 100) },
      ],
      cohorts,
    };
  }

  // 14. ARTOPEDIA ANALYTICS INTEGRATION
  if (perms.has('view_artopedia')) {
    payload.artopedia = readArtopediaAggregateMetrics(reqOrigin);
  }

  // 15. AO OPERATIONAL ANALYTICS (Strictly Technical Admin / Super Admin)
  if (perms.has('view_operations')) {
    const incidentsInRange = store.incidents.filter((i) => inRange(i.timestamp, window.startMs, window.endMs));
    const catMap = new Map<string, { count: number }>();
    incidentsInRange.forEach((i) => {
      catMap.set(i.category, { count: (catMap.get(i.category)?.count || 0) + 1 });
    });

    const storageFootprint: Array<{ fileName: string; sizeBytes: number; formattedSize: string }> = [];
    try {
      if (fs.existsSync(DATA_BASE_DIR)) {
        const files = fs.readdirSync(DATA_BASE_DIR);
        for (const f of files) {
          const full = ensureSafePath(DATA_BASE_DIR, path.join(DATA_BASE_DIR, f));
          const stat = fs.statSync(full);
          if (stat.isFile()) {
            storageFootprint.push({
              fileName: f,
              sizeBytes: stat.size,
              formattedSize: formatBytes(stat.size),
            });
          }
        }
      }
    } catch {
      // ignore fs errors
    }

    const totalStorageBytes = storageFootprint.reduce((s, f) => s + f.sizeBytes, 0);
    const avgLatencyMs =
      store.latencySamples.length > 0
        ? Math.round(store.latencySamples.reduce((a, b) => a + b, 0) / store.latencySamples.length)
        : null;
    const criticalIncidents = incidentsInRange.filter((i) => i.severity === 'critical').length;
    const mem = process.memoryUsage();

    payload.operations = {
      kpis: [
        makeKpi('ops_incidents', 'Operational Errors & Failures', incidentsInRange.length, incidentsInRange.length.toLocaleString(), null, 'real_time', `${criticalIncidents} critical incident(s) recorded in range.`),
        makeKpi('ops_latency', 'Avg API Response Latency', avgLatencyMs ?? 0, avgLatencyMs !== null ? `${avgLatencyMs} ms` : 'No samples yet', null, 'real_time', `Mean response latency across last ${store.latencySamples.length} analytics/API requests.`),
        makeKpi('ops_storage', 'Runtime Data Footprint', totalStorageBytes, formatBytes(totalStorageBytes), null, 'real_time', `Measured across ${storageFootprint.length} persisted store file(s) in .ao-runtime-data.`),
        makeKpi('ops_uptime', 'Server Uptime & Heap', Math.round(process.uptime()), `${Math.floor(process.uptime() / 60)}m uptime · ${Math.round(mem.heapUsed / (1024 * 1024))} MB heap`, null, 'real_time', `Node ${process.version} process memory & uptime.`),
      ],
      incidentsByCategory: buildBreakdown(catMap, Math.max(1, incidentsInRange.length)),
      recentIncidents: [...incidentsInRange].reverse().slice(0, 30),
      storageFootprint: storageFootprint.sort((a, b) => b.sizeBytes - a.sizeBytes),
      runtimeHealth: {
        uptimeSeconds: Math.round(process.uptime()),
        nodeVersion: process.version,
        memoryRssMB: Math.round(mem.rss / (1024 * 1024)),
        memoryHeapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
        avgTrackedApiLatencyMs: avgLatencyMs,
      },
    };
  }

  return payload;
}

export function attachAoAnalyticsServer(app: Express): void {
  const store: PersistedAnalyticsStore = loadStore();

  // Lightweight latency & 5xx error tracker for analytics/API routes
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const elapsed = Date.now() - start;
      if (store.latencySamples.length >= MAX_LATENCY_SAMPLES) {
        store.latencySamples.shift();
      }
      store.latencySamples.push(elapsed);
      if (res.statusCode >= 500 && !req.path.startsWith('/analytics/incidents')) {
        store.incidents.push({
          id: `inc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
          category: 'api_failure',
          severity: 'critical',
          source: `${req.method} ${req.path}`,
          message: `HTTP ${res.statusCode} server error`,
          statusCode: res.statusCode,
          module: 'api',
          timestamp: new Date().toISOString(),
        });
        saveStore(store);
      }
    });
    next();
  });

  const getAllowedModules = (role: AnalyticsAdminRole): AnalyticsModuleId[] => {
    const perms = new Set(ANALYTICS_ROLE_PERMISSIONS[role] || []);
    return (Object.keys(MODULE_REQUIRED_PERMISSION) as AnalyticsModuleId[]).filter((m) => {
      const p = MODULE_REQUIRED_PERMISSION[m];
      return p === null || perms.has(p);
    });
  };

  const requireAnalyticsAuth = (
    req: AnalyticsAuthedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    if (!match) {
      return res.status(401).json({ error: 'Analytics authentication required.' });
    }
    const verified = verifyToken(match[1]);
    if (!verified) {
      return res.status(401).json({ error: 'Invalid or expired analytics session.' });
    }
    const admin = store.admins[verified.adminId];
    if (!admin || admin.status !== 'active') {
      return res.status(403).json({ error: 'Analytics admin account is inactive or revoked.' });
    }
    req.analyticsAuth = { admin, tokenId: verified.tokenId };
    return next();
  };

  const requireAnalyticsPerm =
    (perm: AnalyticsPermission) =>
    (req: AnalyticsAuthedRequest, res: Response, next: NextFunction) => {
      const admin = req.analyticsAuth?.admin;
      if (!admin || !analyticsRoleHasPermission(admin.role, perm)) {
        return res.status(403).json({
          error: `Access denied: role "${admin?.role || 'unknown'}" lacks "${perm}" permission.`,
          code: 'FORBIDDEN_ANALYTICS_SCOPE',
        });
      }
      return next();
    };

  // =========================================================================
  // AUTH & FIRST-RUN SUPER ADMIN CLAIM
  // =========================================================================
  app.get('/api/admin/analytics/auth/status', (req: Request, res: Response) => {
    const adminCount = Object.keys(store.admins).length;
    const authHeader = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(authHeader);
    const verified = match ? verifyToken(match[1]) : null;
    const current = verified ? store.admins[verified.adminId] : null;
    const isAuthed = Boolean(current && current.status === 'active');

    const payload: AnalyticsAuthStatus = {
      needsBootstrap: adminCount === 0,
      authenticated: isAuthed,
      currentAdmin: isAuthed && current ? toPublicAdmin(current) : null,
      permissions: isAuthed && current ? ANALYTICS_ROLE_PERMISSIONS[current.role] : [],
      allowedModules: isAuthed && current ? getAllowedModules(current.role) : [],
    };
    return res.json(payload);
  });

  app.post('/api/admin/analytics/auth/bootstrap', (req: Request, res: Response) => {
    if (Object.keys(store.admins).length > 0) {
      return res.status(409).json({
        error: 'Analytics Super Admin has already been initialized. Please sign in.',
      });
    }
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Administrator full name is required.' });
    }
    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid administrator email is required.' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    const id = `adm_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
    const now = new Date().toISOString();
    const admin: StoredAnalyticsAdmin = {
      id,
      name: name.trim().slice(0, 120),
      email: email.trim().toLowerCase().slice(0, 160),
      role: 'super_admin',
      status: 'active',
      createdAt: now,
      lastLoginAt: now,
      passwordHash: hashPassword(password),
    };
    store.admins[id] = admin;
    saveStore(store);

    const { token } = signToken(admin.id, admin.role);
    return res.status(201).json({
      token,
      status: {
        needsBootstrap: false,
        authenticated: true,
        currentAdmin: toPublicAdmin(admin),
        permissions: ANALYTICS_ROLE_PERMISSIONS[admin.role],
        allowedModules: getAllowedModules(admin.role),
      },
    });
  });

  app.post('/api/admin/analytics/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body || {};
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';
    const found = Object.values(store.admins).find((a) => a.email === cleanEmail);

    if (!found || !verifyPassword(cleanPassword, found.passwordHash)) {
      store.incidents.push({
        id: `inc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
        category: 'failed_login',
        severity: 'warning',
        source: '/api/admin/analytics/auth/login',
        message: 'Failed analytics admin sign-in attempt',
        statusCode: 401,
        module: 'analytics_auth',
        timestamp: new Date().toISOString(),
      });
      saveStore(store);
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (found.status !== 'active') {
      return res.status(403).json({ error: 'This analytics administrator account is suspended.' });
    }

    found.lastLoginAt = new Date().toISOString();
    saveStore(store);
    const { token } = signToken(found.id, found.role);

    return res.json({
      token,
      status: {
        needsBootstrap: false,
        authenticated: true,
        currentAdmin: toPublicAdmin(found),
        permissions: ANALYTICS_ROLE_PERMISSIONS[found.role],
        allowedModules: getAllowedModules(found.role),
      },
    });
  });

  app.post('/api/admin/analytics/auth/logout', requireAnalyticsAuth, (req: AnalyticsAuthedRequest, res: Response) => {
    if (req.analyticsAuth?.tokenId) {
      revokedTokenIds.add(req.analyticsAuth.tokenId);
    }
    return res.json({ ok: true });
  });

  // =========================================================================
  // TELEMETRY INGESTION (DEDUPED EVENTS, TRANSACTIONS, INCIDENTS, SNAPSHOT)
  // =========================================================================
  app.post('/api/analytics/events', (req: Request, res: Response) => {
    const incoming = req.body?.events;
    if (!Array.isArray(incoming) || incoming.length === 0) {
      return res.status(400).json({ error: 'events array is required.' });
    }
    if (incoming.length > 100) {
      return res.status(400).json({ error: 'Batch size capped at 100 events.' });
    }

    const existingIds = new Set(store.events.map((e) => e.eventId));
    let accepted = 0;
    let duplicates = 0;
    for (const raw of incoming) {
      const clean = sanitizeEvent(raw);
      if (!clean) continue;
      if (existingIds.has(clean.eventId)) {
        duplicates += 1;
        continue;
      }
      existingIds.add(clean.eventId);
      store.events.push(clean);
      accepted += 1;
    }

    if (accepted > 0) saveStore(store);
    return res.json({ ok: true, accepted, duplicates });
  });

  const ALLOWED_TX_TYPES = new Set<AoTransactionRecord['transactionType']>([
    'prime_subscription',
    'prime_renewal',
    'mart_order',
    'refund',
    'failed_payment',
  ]);

  app.post('/api/analytics/transactions', (req: Request, res: Response) => {
    const raw = req.body?.transaction;
    if (!raw || typeof raw !== 'object' || typeof raw.transactionType !== 'string') {
      return res.status(400).json({ error: 'Valid transaction object is required.' });
    }
    if (!ALLOWED_TX_TYPES.has(raw.transactionType as AoTransactionRecord['transactionType'])) {
      return res.status(400).json({ error: 'Unsupported transactionType value.' });
    }
    const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim().slice(0, 120) : `tx_${Date.now()}`;
    if (store.transactions.some((t) => t.id === id)) {
      return res.json({ ok: true, duplicate: true });
    }

    const grossAmountINR = Math.max(0, Number(raw.grossAmountINR) || 0);
    const discountAmountINR = Math.min(grossAmountINR, Math.max(0, Number(raw.discountAmountINR) || 0));
    const netPlatformRevenueINR = Math.min(grossAmountINR, Math.max(0, Number(raw.netPlatformRevenueINR) || 0));
    const sellerEarningsINR = Math.min(grossAmountINR, Math.max(0, Number(raw.sellerEarningsINR) || 0));

    const cleanTx: AoTransactionRecord = {
      id,
      transactionType: raw.transactionType as AoTransactionRecord['transactionType'],
      status: raw.status === 'failed' || raw.status === 'refunded' ? raw.status : 'completed',
      grossAmountINR,
      discountAmountINR,
      netPlatformRevenueINR,
      sellerEarningsINR,
      commissionRatePct: Math.max(0, Math.min(100, Number(raw.commissionRatePct) || 0)),
      currency: 'INR',
      userId: typeof raw.userId === 'string' ? raw.userId.slice(0, 100) : undefined,
      profileId: typeof raw.profileId === 'string' ? raw.profileId.slice(0, 100) : undefined,
      userType: typeof raw.userType === 'string' ? raw.userType.slice(0, 60) : undefined,
      country: typeof raw.country === 'string' ? raw.country.slice(0, 80) : 'India',
      region: typeof raw.region === 'string' ? raw.region.slice(0, 80) : undefined,
      city: typeof raw.city === 'string' ? raw.city.slice(0, 80) : undefined,
      paymentMethod: typeof raw.paymentMethod === 'string' ? raw.paymentMethod.slice(0, 40) : undefined,
      couponCode: typeof raw.couponCode === 'string' ? raw.couponCode.slice(0, 40) : undefined,
      module: raw.module === 'mart' ? 'mart' : 'prime',
      referenceId: typeof raw.referenceId === 'string' ? raw.referenceId.slice(0, 120) : id,
      createdAt:
        typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
          ? new Date(raw.createdAt).toISOString()
          : new Date().toISOString(),
      failureReason: typeof raw.failureReason === 'string' ? raw.failureReason.slice(0, 200) : undefined,
    };

    store.transactions.push(cleanTx);
    if (cleanTx.status === 'failed') {
      store.incidents.push({
        id: `inc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
        category: 'failed_transaction',
        severity: 'warning',
        source: `transaction:${cleanTx.module}`,
        message: cleanTx.failureReason || 'Payment transaction failed',
        module: cleanTx.module,
        timestamp: cleanTx.createdAt,
      });
    }
    saveStore(store);
    return res.status(201).json({ ok: true, id: cleanTx.id });
  });

  app.post('/api/analytics/incidents', (req: Request, res: Response) => {
    const raw = req.body?.incident;
    if (!raw || typeof raw !== 'object' || typeof raw.message !== 'string') {
      return res.status(400).json({ error: 'Valid incident object is required.' });
    }
    const clean: AoOperationalIncident = {
      id: `inc_${Date.now().toString(36)}_${crypto.randomBytes(3).toString('hex')}`,
      category: raw.category || 'application_error',
      severity: raw.severity === 'critical' || raw.severity === 'info' ? raw.severity : 'warning',
      source: typeof raw.source === 'string' ? raw.source.slice(0, 120) : 'client',
      message: raw.message.slice(0, 240),
      statusCode: typeof raw.statusCode === 'number' ? raw.statusCode : undefined,
      module: typeof raw.module === 'string' ? raw.module.slice(0, 80) : undefined,
      timestamp: new Date().toISOString(),
    };
    store.incidents.push(clean);
    saveStore(store);
    return res.status(201).json({ ok: true });
  });

  app.post('/api/analytics/sync-snapshot', (req: Request, res: Response) => {
    const body = req.body as AoPlatformSnapshotPayload;
    if (!body || !Array.isArray(body.creators)) {
      return res.status(400).json({ error: 'Valid platform snapshot payload is required.' });
    }
    if (body.creators.length === 0 && store.snapshot && store.snapshot.creators.length > 0 && !(req.body as any)?.forceEmpty) {
      return res.json({
        ok: true,
        skippedEmptyOverwrite: true,
        capturedAt: store.snapshot.capturedAt,
      });
    }
    store.snapshot = {
      capturedAt: new Date().toISOString(),
      creators: body.creators.slice(0, 10000),
      creations: Array.isArray(body.creations) ? body.creations.slice(0, 20000) : [],
      posts: Array.isArray(body.posts) ? body.posts.slice(0, 20000) : [],
      circles: Array.isArray(body.circles) ? body.circles.slice(0, 5000) : [],
      verifications: Array.isArray(body.verifications) ? body.verifications.slice(0, 5000) : [],
      events: Array.isArray(body.events) ? body.events.slice(0, 5000) : [],
      martItems: Array.isArray(body.martItems) ? body.martItems.slice(0, 10000) : [],
      martOrders: Array.isArray(body.martOrders) ? body.martOrders.slice(0, 10000) : [],
      primeCoupons: Array.isArray(body.primeCoupons) ? body.primeCoupons.slice(0, 1000) : [],
      platformFeedback: Array.isArray(body.platformFeedback) ? body.platformFeedback.slice(0, 5000) : [],
      awardNominations: Array.isArray(body.awardNominations) ? body.awardNominations.slice(0, 5000) : [],
      deletedProfiles: Array.isArray(body.deletedProfiles) ? body.deletedProfiles.slice(0, 5000) : [],
      userAlertsCount: Number(body.userAlertsCount) || 0,
      pushNotificationsCount: Number(body.pushNotificationsCount) || 0,
    };
    saveStore(store);
    return res.json({ ok: true, capturedAt: store.snapshot.capturedAt });
  });

  // =========================================================================
  // RBAC-ENFORCED DASHBOARD, MODULE & REPORT EXPORT ENDPOINTS
  // =========================================================================
  app.get('/api/admin/analytics/dashboard', requireAnalyticsAuth, (req: AnalyticsAuthedRequest, res: Response) => {
    const admin = req.analyticsAuth!.admin;
    const filter: AnalyticsFilterQuery = {
      preset: (String(req.query.preset || 'last_30d') as AnalyticsDatePreset),
      startDate: req.query.startDate ? String(req.query.startDate) : undefined,
      endDate: req.query.endDate ? String(req.query.endDate) : undefined,
      country: req.query.country ? String(req.query.country) : undefined,
      userType: req.query.userType ? String(req.query.userType) : undefined,
      module: req.query.module ? String(req.query.module) : undefined,
    };

    const dashboard = buildDashboardPayload(store, admin.role, filter, resolveRequestOrigin(req));
    return res.json(dashboard);
  });

  app.get('/api/admin/analytics/module/:moduleId', requireAnalyticsAuth, (req: AnalyticsAuthedRequest, res: Response) => {
    const admin = req.analyticsAuth!.admin;
    const moduleId = req.params.moduleId as AnalyticsModuleId;
    if (!(moduleId in MODULE_REQUIRED_PERMISSION)) {
      return res.status(404).json({ error: 'Unknown analytics module.' });
    }
    const reqPerm = MODULE_REQUIRED_PERMISSION[moduleId];
    if (reqPerm && !analyticsRoleHasPermission(admin.role, reqPerm)) {
      return res.status(403).json({
        error: `Access denied: role "${admin.role}" does not have "${reqPerm}" permission.`,
      });
    }
    const filter: AnalyticsFilterQuery = {
      preset: (String(req.query.preset || 'last_30d') as AnalyticsDatePreset),
      startDate: req.query.startDate ? String(req.query.startDate) : undefined,
      endDate: req.query.endDate ? String(req.query.endDate) : undefined,
      country: req.query.country ? String(req.query.country) : undefined,
      userType: req.query.userType ? String(req.query.userType) : undefined,
    };
    const dashboard = buildDashboardPayload(store, admin.role, filter, resolveRequestOrigin(req));
    return res.json({
      module: moduleId,
      data: (dashboard as any)[moduleId] ?? null,
    });
  });

  app.get(
    '/api/admin/analytics/reports/export',
    requireAnalyticsAuth,
    requireAnalyticsPerm('export_reports'),
    (req: AnalyticsAuthedRequest, res: Response) => {
      const admin = req.analyticsAuth!.admin;
      const category = String(req.query.category || 'executive_summary') as ReportCategoryId;
      const format = String(req.query.format || 'csv').toLowerCase();
      const catalogItem = REPORT_CATALOG.find((r) => r.id === category);

      if (!catalogItem) {
        return res.status(400).json({ error: 'Invalid report category.' });
      }
      if (!analyticsRoleHasPermission(admin.role, catalogItem.requiredPermission)) {
        return res.status(403).json({
          error: `Access denied: role "${admin.role}" cannot export "${catalogItem.title}".`,
        });
      }

      const filter: AnalyticsFilterQuery = {
        preset: (String(req.query.preset || 'last_30d') as AnalyticsDatePreset),
        startDate: req.query.startDate ? String(req.query.startDate) : undefined,
        endDate: req.query.endDate ? String(req.query.endDate) : undefined,
        country: req.query.country ? String(req.query.country) : undefined,
        userType: req.query.userType ? String(req.query.userType) : undefined,
      };
      const dashboard = buildDashboardPayload(store, admin.role, filter, resolveRequestOrigin(req));
      const table = buildReportTable(category, dashboard);
      const dateStamp = new Date().toISOString().slice(0, 10);

      if (format === 'xls' || format === 'excel') {
        const xml = renderReportExcelSpreadsheetMl(table);
        res.setHeader('Content-Type', 'application/vnd.ms-excel; charset=utf-8');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="ao-analytics-${category}-${dateStamp}.xls"`
        );
        return res.send(xml);
      }

      if (format === 'pdf') {
        const pdf = renderReportPdfBuffer(table);
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="ao-analytics-${category}-${dateStamp}.pdf"`
        );
        return res.send(pdf);
      }

      const csv = renderReportCsv(table);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="ao-analytics-${category}-${dateStamp}.csv"`
      );
      return res.send(csv);
    }
  );

  // =========================================================================
  // ANALYTICS ADMIN RBAC MANAGEMENT (SUPER ADMIN ONLY)
  // =========================================================================
  app.get(
    '/api/admin/analytics/admins',
    requireAnalyticsAuth,
    requireAnalyticsPerm('manage_analytics_admins'),
    (_req: AnalyticsAuthedRequest, res: Response) => {
      return res.json({
        admins: Object.values(store.admins).map(toPublicAdmin),
      });
    }
  );

  app.post(
    '/api/admin/analytics/admins',
    requireAnalyticsAuth,
    requireAnalyticsPerm('manage_analytics_admins'),
    (req: AnalyticsAuthedRequest, res: Response) => {
      const { name, email, password, role } = req.body || {};
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ error: 'Name is required.' });
      }
      if (typeof email !== 'string' || !email.includes('@')) {
        return res.status(400).json({ error: 'Valid email is required.' });
      }
      if (typeof password !== 'string' || password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters.' });
      }
      if (!VALID_ROLES.includes(role)) {
        return res.status(400).json({ error: 'Invalid analytics admin role.' });
      }
      const cleanEmail = email.trim().toLowerCase().slice(0, 160);
      if (Object.values(store.admins).some((a) => a.email === cleanEmail)) {
        return res.status(409).json({ error: 'An admin with that email already exists.' });
      }

      const id = `adm_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
      const created: StoredAnalyticsAdmin = {
        id,
        name: name.trim().slice(0, 120),
        email: cleanEmail,
        role,
        status: 'active',
        createdAt: new Date().toISOString(),
        passwordHash: hashPassword(password),
      };
      store.admins[id] = created;
      saveStore(store);
      return res.status(201).json({ admin: toPublicAdmin(created) });
    }
  );

  app.put(
    '/api/admin/analytics/admins/:id',
    requireAnalyticsAuth,
    requireAnalyticsPerm('manage_analytics_admins'),
    (req: AnalyticsAuthedRequest, res: Response) => {
      const target = store.admins[req.params.id];
      if (!target) {
        return res.status(404).json({ error: 'Analytics admin not found.' });
      }
      const { role, status, name, resetPassword } = req.body || {};
      if (target.id === req.analyticsAuth!.admin.id && (status === 'suspended' || (role && role !== 'super_admin'))) {
        return res.status(400).json({ error: 'You cannot suspend or demote your own active Super Admin session.' });
      }
      if (role && VALID_ROLES.includes(role)) target.role = role;
      if (status === 'active' || status === 'suspended') target.status = status;
      if (typeof name === 'string' && name.trim()) target.name = name.trim().slice(0, 120);
      if (typeof resetPassword === 'string' && resetPassword.length >= 8) {
        target.passwordHash = hashPassword(resetPassword);
      }
      saveStore(store);
      return res.json({ admin: toPublicAdmin(target) });
    }
  );
}
