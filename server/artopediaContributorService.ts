/**
 * Artopedia Global Contributors, Researchers, Peer Review,
 * Institutional Partnerships & Community Knowledge Collaboration Service.
 */

import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type Express, type Request, type Response } from 'express';
import { verifyPlatformAdminToken, verifyPlatformUserToken } from './aoAuthService.ts';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_COMMUNITY_ACCESS_LABELS,
  CMS_CONTRIBUTION_TYPE_LABELS,
  CMS_CONTRIBUTOR_CATEGORY_LABELS,
  CMS_PEER_REVIEW_CRITERIA,
  CMS_PEER_REVIEW_OUTCOME_LABELS,
  CMS_RECOGNITION_LABELS,
  CMS_VERIFICATION_CATEGORY_LABELS,
  roleHasPermission,
  type CmsArticleCollaborator,
  type CmsArticleRecord,
  type CmsArticleSection,
  type CmsArticleType,
  type CmsAssignmentStatus,
  type CmsAuditLogEntry,
  type CmsCommunityAccessLevel,
  type CmsCommunityKnowledgeMetadata,
  type CmsContributionSubmission,
  type CmsContributionType,
  type CmsContributor,
  type CmsContributorCategory,
  type CmsContributorNotification,
  type CmsContributorProfile,
  type CmsContributorRecognitionRecord,
  type CmsContributorVerificationCategory,
  type CmsContributorVerificationRequest,
  type CmsInstitutionRecord,
  type CmsInstitutionType,
  type CmsPeerReviewCriterionKey,
  type CmsPeerReviewOutcome,
  type CmsPeerReviewRecord,
  type CmsPermission,
  type CmsPrivateVerificationDocument,
  type CmsRecognitionCategory,
  type CmsResearchAssignment,
  type CmsResearchRecord,
  type CmsRole,
  type CmsAuthorshipDisputeRecord,
  type ContributorDashboardPayload,
  type PublicContributorSummary,
} from '../src/types/artopediaCmsTypes.ts';
import { createBlankDossier, createBlankQualityAssessment, createBlankVerification } from './artopediaResearchPilot.ts';

export interface ContributorExtendedStore {
  contributors: Record<string, CmsContributor & { passwordHash: string }>;
  contributorProfiles: Record<string, CmsContributorProfile>;
  verificationRequests: Record<string, CmsContributorVerificationRequest>;
  verificationDocs: Record<string, CmsPrivateVerificationDocument>;
  contributionSubmissions: Record<string, CmsContributionSubmission>;
  peerReviews: Record<string, CmsPeerReviewRecord>;
  institutions: Record<string, CmsInstitutionRecord>;
  recognitions: Record<string, CmsContributorRecognitionRecord>;
  authorshipDisputes: Record<string, CmsAuthorshipDisputeRecord>;
  notifications: Record<string, CmsContributorNotification>;
  articles: Record<string, CmsArticleRecord>;
  assignments: Record<string, CmsResearchAssignment>;
  researchRecords: Record<string, CmsResearchRecord>;
  volumes: Record<string, any>;
  searchIndex: { excludedRecordIds: string[] };
  policies: { autoReindexOnPublish: boolean };
  auditLogs: CmsAuditLogEntry[];
}

export interface ContributorServiceDeps {
  app: Express;
  getStore: () => ContributorExtendedStore;
  saveStore: (store: ContributorExtendedStore) => void;
  appendAudit: (
    store: any,
    actor: { id: string; name: string; email: string; role: CmsRole },
    action: string,
    entityType: CmsAuditLogEntry['entityType'],
    entityId: string,
    summary: string
  ) => void;
  ensureSafePath: (baseDir: string, targetPath: string) => string;
  dataBaseDir: string;
  sessionSecret: string;
  sessionTtlMs: number;
  maxUploadBytes: number;
  revokedTokenIds: Set<string>;
  verifyCmsToken: (token: string) => { contributorId: string; role: CmsRole; tokenId: string } | null;
  requireCmsAuth: any;
  requirePermission: (permission: CmsPermission) => any;
  sanitizeText: (value: unknown, maxLen: number) => string;
  sanitizeStringArray: (value: unknown, maxItems?: number, maxLen?: number) => string[];
  sanitizeHttpUrl: (value: unknown) => string | undefined;
  sanitizeId: (value: unknown, maxLen?: number) => string;
  toSlug: (text: string) => string;
  bumpVersion: (current: string, major: boolean) => string;
  sanitizeArticleSections: (raw: unknown) => CmsArticleSection[];
  recomputeSearchDiagnostics: (store: any, actorName: string) => void;
}

const VALID_CATEGORIES = Object.keys(CMS_CONTRIBUTOR_CATEGORY_LABELS) as CmsContributorCategory[];
const VALID_VERIFICATION_CATS = Object.keys(CMS_VERIFICATION_CATEGORY_LABELS) as CmsContributorVerificationCategory[];
const VALID_CONTRIBUTION_TYPES = Object.keys(CMS_CONTRIBUTION_TYPE_LABELS) as CmsContributionType[];
const VALID_ACCESS_LEVELS = Object.keys(CMS_COMMUNITY_ACCESS_LABELS) as CmsCommunityAccessLevel[];
const VALID_OUTCOMES = Object.keys(CMS_PEER_REVIEW_OUTCOME_LABELS) as CmsPeerReviewOutcome[];
const VALID_RECOGNITION_CATS = Object.keys(CMS_RECOGNITION_LABELS) as CmsRecognitionCategory[];
const VALID_INSTITUTION_TYPES: CmsInstitutionType[] = [
  'university',
  'art_school',
  'museum',
  'gallery',
  'research_centre',
  'cultural_organisation',
  'archive',
];

const VALID_CMS_ROLES: CmsRole[] = [
  'super_admin',
  'editor_in_chief',
  'volume_editor',
  'researcher',
  'academic_reviewer',
  'cultural_consultant',
  'contributor',
];

const VALID_ASSIGNMENT_STATUSES: CmsAssignmentStatus[] = [
  'available',
  'invited',
  'accepted',
  'in_progress',
  'submitted',
  'under_review',
  'revision_required',
  'approved',
  'published',
  'closed',
  'planned',
  'in_review',
  'completed',
  'reassigned',
];

const REVIEWER_ELIGIBLE_ROLES: CmsRole[] = [
  'super_admin',
  'editor_in_chief',
  'volume_editor',
  'academic_reviewer',
  'cultural_consultant',
];

export function isCommunityKnowledgeBlockedFromPublic(
  meta?: CmsCommunityKnowledgeMetadata | null
): { blocked: boolean; reason?: string } {
  if (!meta || !meta.isCommunityKnowledge) return { blocked: false };
  if (meta.accessRestriction === 'restricted') {
    return {
      blocked: true,
      reason: 'Publishing blocked: community knowledge is marked Restricted Access (Non-Public).',
    };
  }
  if (meta.accessRestriction === 'not_suitable_for_publication') {
    return {
      blocked: true,
      reason: 'Publishing blocked: marked Not Suitable for Public Publication (Sacred / Restricted Knowledge).',
    };
  }
  if (
    meta.accessRestriction === 'community_consultation_required' &&
    meta.communityReviewStatus !== 'approved'
  ) {
    return {
      blocked: true,
      reason:
        'Publishing blocked: Community Consultation & Cultural Consultant approval is required prior to publication.',
    };
  }
  if (meta.communityReviewStatus === 'restricted') {
    return {
      blocked: true,
      reason: 'Publishing blocked: community consultation review marked this material as restricted.',
    };
  }
  return { blocked: false };
}

export function attachArtopediaContributorRoutes(deps: ContributorServiceDeps): void {
  const {
    app,
    getStore,
    saveStore,
    appendAudit,
    ensureSafePath,
    dataBaseDir,
    sessionSecret,
    sessionTtlMs,
    maxUploadBytes,
    revokedTokenIds,
    verifyCmsToken,
    requireCmsAuth,
    requirePermission,
    sanitizeText,
    sanitizeStringArray,
    sanitizeHttpUrl,
    sanitizeId,
    toSlug,
    bumpVersion,
    sanitizeArticleSections,
    recomputeSearchDiagnostics,
  } = deps;

  const VERIF_DOCS_DIR = path.resolve(dataBaseDir, 'artopedia-verification-docs');

  function signContributorToken(aoUserId: string): string {
    const tokenId = crypto.randomBytes(12).toString('hex');
    const payload = Buffer.from(
      JSON.stringify({
        typ: 'ao_contributor',
        aoUserId,
        jti: tokenId,
        exp: Date.now() + sessionTtlMs,
      })
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  function verifyContributorToken(token: string): { aoUserId: string; tokenId: string } | null {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, providedSig] = parts;
    if (!payload || !providedSig) return null;
    const expectedSig = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
    const a = Buffer.from(providedSig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (
        !parsed ||
        parsed.typ !== 'ao_contributor' ||
        typeof parsed.aoUserId !== 'string' ||
        typeof parsed.jti !== 'string' ||
        typeof parsed.exp !== 'number' ||
        parsed.exp < Date.now()
      ) {
        return null;
      }
      if (revokedTokenIds.has(parsed.jti)) return null;
      return { aoUserId: parsed.aoUserId, tokenId: parsed.jti };
    } catch {
      return null;
    }
  }

  interface ResolvedActor {
    kind: 'ao_contributor' | 'cms_admin';
    aoUserId: string;
    contributorProfile: CmsContributorProfile | null;
    cmsUser?: CmsContributor & { passwordHash: string };
    actorId: string;
    actorName: string;
    actorEmail: string;
    effectiveRoles: CmsRole[];
  }

  function resolveActor(req: Request): ResolvedActor | null {
    const store = getStore();
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) return null;

    // 1. Check ArtistOcean contributor session token
    const contribToken = verifyContributorToken(token);
    if (contribToken) {
      const profile =
        Object.values(store.contributorProfiles).find((p) => p.aoUserId === contribToken.aoUserId) || null;
      const linkedCms =
        profile?.cmsContributorId ? store.contributors[profile.cmsContributorId] : undefined;
      const roles: CmsRole[] = Array.from(
        new Set<CmsRole>([
          ...(profile?.roles || ['contributor']),
          ...(linkedCms && linkedCms.status === 'active' ? [linkedCms.role] : []),
        ])
      );
      return {
        kind: 'ao_contributor',
        aoUserId: contribToken.aoUserId,
        contributorProfile: profile,
        cmsUser: linkedCms && linkedCms.status === 'active' ? linkedCms : undefined,
        actorId: profile?.id || contribToken.aoUserId,
        actorName: profile?.fullName || linkedCms?.name || 'ArtistOcean Contributor',
        actorEmail: profile?.privateEmail || linkedCms?.email || '',
        effectiveRoles: roles,
      };
    }

    // 2. Also accept verified CMS admin/editor token
    const cmsVerified = verifyCmsToken(token);
    if (cmsVerified) {
      const cmsUser = store.contributors[cmsVerified.contributorId];
      if (!cmsUser || cmsUser.status !== 'active') return null;
      const linkedProfile =
        Object.values(store.contributorProfiles).find(
          (p) => p.cmsContributorId === cmsUser.id || p.aoUserId === `cms:${cmsUser.id}`
        ) || null;
      const roles: CmsRole[] = Array.from(
        new Set<CmsRole>([cmsUser.role, ...(linkedProfile?.roles || [])])
      );
      return {
        kind: 'cms_admin',
        aoUserId: linkedProfile?.aoUserId || `cms:${cmsUser.id}`,
        contributorProfile: linkedProfile,
        cmsUser,
        actorId: linkedProfile?.id || cmsUser.id,
        actorName: cmsUser.name,
        actorEmail: cmsUser.email,
        effectiveRoles: roles,
      };
    }

    return null;
  }

  function requireActor(req: Request, res: Response, requireActiveProfile = false): ResolvedActor | null {
    const actor = resolveActor(req);
    if (!actor) {
      res.status(401).json({ error: 'Authentication required. Sign in with your ArtistOcean account.' });
      return null;
    }
    if (actor.contributorProfile?.accountStatus === 'suspended') {
      res.status(403).json({
        error: `Contributor account suspended${
          actor.contributorProfile.suspensionReason ? `: ${actor.contributorProfile.suspensionReason}` : '.'
        }`,
      });
      return null;
    }
    if (requireActiveProfile && !actor.contributorProfile) {
      res.status(400).json({ error: 'Please activate your Artopedia Contributor Profile first.' });
      return null;
    }
    return actor;
  }

  function actorHasAnyRole(actor: ResolvedActor, roles: CmsRole[]): boolean {
    return actor.effectiveRoles.some((r) => roles.includes(r));
  }

  function actorHasPermission(actor: ResolvedActor, perm: CmsPermission): boolean {
    return actor.effectiveRoles.some((r) => roleHasPermission(r, perm));
  }

  function findProfileByAoOrId(
    store: ContributorExtendedStore,
    idOrAo: string
  ): CmsContributorProfile | undefined {
    return (
      store.contributorProfiles[idOrAo] ||
      Object.values(store.contributorProfiles).find((p) => p.aoUserId === idOrAo)
    );
  }

  function pushNotification(
    store: ContributorExtendedStore,
    payload: Omit<CmsContributorNotification, 'id' | 'isRead' | 'createdAt'>
  ): CmsContributorNotification {
    const notif: CmsContributorNotification = {
      ...payload,
      id: `AO-NTF-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    store.notifications[notif.id] = notif;
    return notif;
  }

  function validatePrivateDocMagic(buffer: Buffer, mimeType: string): boolean {
    if (buffer.length < 5) return false;
    if (mimeType === 'application/pdf') {
      return buffer.subarray(0, 4).toString('ascii') === '%PDF';
    }
    if (mimeType === 'image/jpeg') {
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }
    if (mimeType === 'image/png') {
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    }
    if (mimeType === 'image/webp') {
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    return false;
  }

  function storePrivateVerificationFiles(
    store: ContributorExtendedStore,
    ownerContributorId: string,
    ownerAoUserId: string,
    rawFiles: unknown
  ): { docIds: string[]; error?: string } {
    if (!Array.isArray(rawFiles) || rawFiles.length === 0) return { docIds: [] };
    const docIds: string[] = [];
    const safeDir = ensureSafePath(dataBaseDir, VERIF_DOCS_DIR);
    if (!fs.existsSync(safeDir)) {
      fs.mkdirSync(safeDir, { recursive: true });
    }

    for (const item of rawFiles.slice(0, 3)) {
      const fileName = sanitizeText((item as any)?.fileName, 160) || 'supporting-document';
      const dataUrl = typeof (item as any)?.dataUrl === 'string' ? (item as any).dataUrl : '';
      const match = /^data:(application\/pdf|image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
        dataUrl
      );
      if (!match) {
        return {
          docIds: [],
          error: 'Only PDF, JPEG, PNG, and WebP verification documents are permitted.',
        };
      }
      const mimeType = match[1];
      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > maxUploadBytes) {
        return { docIds: [], error: 'Each verification document must be between 1 byte and 5 MB.' };
      }
      if (!validatePrivateDocMagic(buffer, mimeType)) {
        return { docIds: [], error: `File signature of "${fileName}" does not match declared type.` };
      }

      const ext =
        mimeType === 'application/pdf'
          ? 'pdf'
          : mimeType === 'image/png'
          ? 'png'
          : mimeType === 'image/webp'
          ? 'webp'
          : 'jpg';
      const id = `AO-VDOC-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const storedFileName = `${id.toLowerCase()}.${ext}`;
      const targetPath = ensureSafePath(safeDir, path.join(safeDir, storedFileName));
      fs.writeFileSync(targetPath, buffer);

      const doc: CmsPrivateVerificationDocument = {
        id,
        ownerContributorId,
        ownerAoUserId,
        fileName,
        storedFileName,
        mimeType,
        fileSizeBytes: buffer.length,
        uploadedAt: new Date().toISOString(),
      };
      store.verificationDocs[id] = doc;
      docIds.push(id);
    }
    return { docIds };
  }

  function sanitizeCommunityKnowledge(
    raw: any,
    existing?: CmsCommunityKnowledgeMetadata,
    canEditReviewStatus = false,
    actor?: ResolvedActor
  ): CmsCommunityKnowledgeMetadata | undefined {
    if (!raw || typeof raw !== 'object') return existing;
    const isCommunityKnowledge = Boolean(raw.isCommunityKnowledge);
    if (!isCommunityKnowledge && !existing?.isCommunityKnowledge) return undefined;

    const requestedAccess = VALID_ACCESS_LEVELS.includes(raw.accessRestriction)
      ? (raw.accessRestriction as CmsCommunityAccessLevel)
      : existing?.accessRestriction || 'public_with_attribution';

    let reviewStatus: CmsCommunityKnowledgeMetadata['communityReviewStatus'] =
      existing?.communityReviewStatus || 'pending';
    if (
      canEditReviewStatus &&
      (raw.communityReviewStatus === 'pending' ||
        raw.communityReviewStatus === 'approved' ||
        raw.communityReviewStatus === 'restricted')
    ) {
      reviewStatus = raw.communityReviewStatus;
    }

    return {
      isCommunityKnowledge,
      communityAttribution: sanitizeText(raw.communityAttribution, 240),
      traditionalKnowledgeOwnership: sanitizeText(raw.traditionalKnowledgeOwnership, 240),
      oralHistoryOrInterviewNotes: sanitizeText(raw.oralHistoryOrInterviewNotes, 2000),
      communityApprovedTerminology: sanitizeStringArray(raw.communityApprovedTerminology, 30, 80),
      regionalLanguageNames: sanitizeStringArray(raw.regionalLanguageNames, 30, 80),
      culturalContextAndProvenance: sanitizeText(raw.culturalContextAndProvenance, 1600),
      permissionAndConsentRecord: sanitizeText(raw.permissionAndConsentRecord, 1000),
      accessRestriction: requestedAccess,
      communityReviewStatus: reviewStatus,
      reviewedByConsultantId:
        canEditReviewStatus && actor ? actor.actorId : existing?.reviewedByConsultantId,
      reviewedByConsultantName:
        canEditReviewStatus && actor ? actor.actorName : existing?.reviewedByConsultantName,
      reviewedAt: canEditReviewStatus ? new Date().toISOString() : existing?.reviewedAt,
    };
  }

  function buildUniqueProfileSlug(
    store: ContributorExtendedStore,
    fullName: string,
    excludeId?: string
  ): string {
    const base = toSlug(fullName) || 'contributor';
    let candidate = base;
    let counter = 2;
    while (
      Object.values(store.contributorProfiles).some(
        (p) => p.id !== excludeId && p.slug.toLowerCase() === candidate.toLowerCase()
      )
    ) {
      candidate = `${base}-${counter}`;
      counter += 1;
    }
    return candidate;
  }

  function toPublicContributorSummary(
    store: ContributorExtendedStore,
    profile: CmsContributorProfile
  ): PublicContributorSummary {
    const excluded = new Set(store.searchIndex.excludedRecordIds || []);
    const verifiedInst =
      profile.institutionId &&
      store.institutions[profile.institutionId]?.verificationStatus === 'verified'
        ? store.institutions[profile.institutionId]
        : undefined;

    const publishedArticles: PublicContributorSummary['publishedArticles'] = [];
    if (profile.showContributionHistoryPublicly) {
      for (const art of Object.values(store.articles)) {
        if (art.workflowStage !== 'published' || excluded.has(art.id)) continue;
        const blockCheck = isCommunityKnowledgeBlockedFromPublic(art.communityKnowledge);
        if (blockCheck.blocked) continue;
        const isAuthor = art.authorIds.includes(profile.id) || art.authorIds.includes(profile.cmsContributorId || '');
        const collab = art.collaborators?.find(
          (c) =>
            c.status === 'accepted' &&
            (c.contributorId === profile.id || c.aoUserId === profile.aoUserId)
        );
        if (isAuthor || collab) {
          publishedArticles.push({
            id: art.id,
            slug: art.slug,
            title: art.title,
            volumeId: art.volumeId,
            articleType: art.articleType,
            publishedAt: (art.originalPublishedAt || art.updatedAt).slice(0, 10),
            roleLabel: collab
              ? collab.role.replace(/_/g, ' ')
              : 'Author',
          });
        }
      }
    }

    const publicRecognitions = Object.values(store.recognitions).filter(
      (r) => r.contributorId === profile.id && r.isPublic
    );

    const approvedSubmissionsCount = profile.showContributionHistoryPublicly
      ? Object.values(store.contributionSubmissions).filter(
          (s) =>
            s.contributorId === profile.id &&
            (s.editorialStatus === 'approved' || s.editorialStatus === 'published')
        ).length
      : 0;

    return {
      id: profile.id,
      slug: profile.slug,
      fullName: profile.fullName,
      profilePhoto: profile.profilePhoto,
      professionalDesignation: profile.professionalDesignation,
      biography: profile.biography,
      country: profile.country,
      region: profile.region,
      categories: profile.categories,
      expertiseAreas: profile.expertiseAreas,
      disciplineIds: profile.disciplineIds,
      academicQualifications: profile.academicQualifications,
      professionalExperience: profile.professionalExperience,
      institutionOrOrganisation: profile.institutionOrOrganisation,
      verifiedInstitution: verifiedInst
        ? {
            id: verifiedInst.id,
            name: verifiedInst.name,
            institutionType: verifiedInst.institutionType,
            website: verifiedInst.website,
          }
        : undefined,
      researchInterests: profile.researchInterests,
      publicationsAndResearch: profile.publicationsAndResearch,
      portfolioOrWebsite: profile.portfolioOrWebsite,
      orcidId: profile.orcidId,
      preferredLanguages: profile.preferredLanguages,
      approvedVerifications: profile.approvedVerifications,
      showContributionHistoryPublicly: profile.showContributionHistoryPublicly,
      publishedArticles,
      recognitions: publicRecognitions,
      approvedSubmissionsCount,
    };
  }

  function buildDashboardPayload(
    store: ContributorExtendedStore,
    actor: ResolvedActor
  ): ContributorDashboardPayload {
    const profile = actor.contributorProfile;
    const isReviewer = actorHasAnyRole(actor, REVIEWER_ELIGIBLE_ROLES);

    if (!profile) {
      return {
        profile: null,
        needsActivation: true,
        counts: {
          totalContributions: 0,
          publishedArticles: 0,
          articlesUnderReview: 0,
          researchAssignments: 0,
          pendingRevisions: 0,
          reviewRequests: 0,
        },
        assignments: [],
        openOpportunities: Object.values(store.assignments).filter(
          (a) => a.isOpenOpportunity && a.status === 'available'
        ),
        researchRecords: [],
        submissions: [],
        myArticles: [],
        collaborationInvitations: [],
        peerReviewsReceived: [],
        peerReviewsAuthored: [],
        reviewQueue: [],
        verifications: [],
        verificationDocs: [],
        institutions: Object.values(store.institutions).filter(
          (i) => i.verificationStatus === 'verified'
        ),
        recognitions: [],
        notifications: Object.values(store.notifications)
          .filter((n) => n.recipientAoUserId === actor.aoUserId)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        auditActivity: [],
      };
    }

    const myIds = new Set(
      [profile.id, profile.aoUserId, profile.cmsContributorId].filter(Boolean) as string[]
    );

    const assignments = Object.values(store.assignments).filter(
      (a) =>
        myIds.has(a.assignedResearcherId) ||
        (a.invitedContributorIds || []).some((id) => myIds.has(id))
    );

    const openOpportunities = Object.values(store.assignments).filter(
      (a) => a.isOpenOpportunity && a.status === 'available'
    );

    const submissions = Object.values(store.contributionSubmissions)
      .filter((s) => s.contributorId === profile.id || s.contributorAoUserId === profile.aoUserId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    const myArticles: CmsArticleRecord[] = [];
    const collaborationInvitations: ContributorDashboardPayload['collaborationInvitations'] = [];

    for (const art of Object.values(store.articles)) {
      const isAuthor = art.authorIds.some((id) => myIds.has(id));
      const myCollab = art.collaborators?.find(
        (c) => myIds.has(c.contributorId) || (c.aoUserId && c.aoUserId === profile.aoUserId)
      );
      if (myCollab && myCollab.status === 'invited') {
        collaborationInvitations.push({
          articleId: art.id,
          articleTitle: art.title,
          articleSlug: art.slug,
          volumeId: art.volumeId,
          collaboration: myCollab,
        });
      }
      if (isAuthor || (myCollab && myCollab.status === 'accepted')) {
        myArticles.push(art);
      }
    }

    const researchRecords = Object.values(store.researchRecords).filter(
      (r) =>
        (r.assignedResearcherId && myIds.has(r.assignedResearcherId)) ||
        submissions.some((s) => s.linkedResearchRecordId === r.id)
    );

    // Peer reviews received: strip confidentialReviewerComments and mask anonymous reviewer name
    const myTargetIds = new Set([
      ...myArticles.map((a) => a.id),
      ...submissions.map((s) => s.id),
    ]);
    const peerReviewsReceived = Object.values(store.peerReviews)
      .filter(
        (pr) =>
          (myTargetIds.has(pr.targetId) || pr.authorAoUserIds.includes(profile.aoUserId)) &&
          pr.reviewerAoUserId !== profile.aoUserId
      )
      .map(({ confidentialReviewerComments: _secret, ...rest }) => ({
        ...rest,
        reviewerName: rest.isAnonymousPeerReview ? 'Anonymous Peer Reviewer' : rest.reviewerName,
      }));

    const peerReviewsAuthored = Object.values(store.peerReviews).filter(
      (pr) => pr.reviewerAoUserId === profile.aoUserId || pr.reviewerContributorId === profile.id
    );

    // Review queue for assigned peer reviewers/editors/cultural consultants (strictly excluding own items)
    const reviewQueue: ContributorDashboardPayload['reviewQueue'] = [];
    if (isReviewer) {
      for (const art of Object.values(store.articles)) {
        const isAuthor =
          art.authorIds.some((id) => myIds.has(id)) ||
          Boolean(
            art.collaborators?.some(
              (c) => myIds.has(c.contributorId) || c.aoUserId === profile.aoUserId
            )
          );
        if (isAuthor) continue;
        const isReviewStage =
          art.workflowStage === 'academic_review' ||
          art.workflowStage === 'cultural_review' ||
          art.workflowStage === 'editorial_review' ||
          art.workflowStage === 'draft_completed';
        const isExplicitlyAssigned =
          art.assignedReviewerIds.some((id) => myIds.has(id)) ||
          art.assignedCulturalConsultantIds.some((id) => myIds.has(id));
        if (isExplicitlyAssigned || isReviewStage) {
          const authorAoUserIds = art.authorIds
            .map((aid) => findProfileByAoOrId(store, aid)?.aoUserId || aid)
            .filter(Boolean);
          reviewQueue.push({
            targetType: 'article',
            id: art.id,
            title: art.title,
            volumeId: art.volumeId,
            status: art.workflowStage,
            updatedAt: art.updatedAt,
            authorAoUserIds,
          });
        }
      }
      for (const sub of Object.values(store.contributionSubmissions)) {
        if (sub.contributorAoUserId === profile.aoUserId || sub.contributorId === profile.id) continue;
        if (sub.editorialStatus === 'submitted' || sub.editorialStatus === 'under_review') {
          reviewQueue.push({
            targetType: 'submission',
            id: sub.id,
            title: sub.title,
            volumeId: sub.volumeId,
            status: sub.editorialStatus,
            updatedAt: sub.updatedAt,
            authorAoUserIds: [sub.contributorAoUserId],
          });
        }
      }
    }

    const verifications = Object.values(store.verificationRequests)
      .filter((v) => v.contributorId === profile.id || v.aoUserId === profile.aoUserId)
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

    const verificationDocs = Object.values(store.verificationDocs)
      .filter((d) => d.ownerAoUserId === profile.aoUserId || d.ownerContributorId === profile.id)
      .map(({ storedFileName: _hidden, ...pubDoc }) => pubDoc);

    const institutions = Object.values(store.institutions).filter(
      (i) =>
        i.verificationStatus === 'verified' ||
        i.submittedByAoUserId === profile.aoUserId ||
        i.representativeContributorIds.includes(profile.id)
    );

    const recognitions = Object.values(store.recognitions).filter(
      (r) => r.contributorId === profile.id
    );

    const notifications = Object.values(store.notifications)
      .filter((n) => n.recipientAoUserId === profile.aoUserId || n.recipientContributorId === profile.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 60);

    const auditActivity = store.auditLogs
      .filter(
        (log) =>
          myIds.has(log.actorId) ||
          log.entityId === profile.id ||
          myArticles.some((a) => a.id === log.entityId) ||
          submissions.some((s) => s.id === log.entityId)
      )
      .slice(0, 40);

    const publishedArticlesCount = myArticles.filter((a) => a.workflowStage === 'published').length;
    const articlesUnderReviewCount =
      myArticles.filter((a) =>
        ['academic_review', 'cultural_review', 'editorial_review'].includes(a.workflowStage)
      ).length +
      submissions.filter((s) => s.editorialStatus === 'under_review').length;
    const pendingRevisionsCount =
      myArticles.filter((a) => a.workflowStage === 'requires_revision').length +
      submissions.filter((s) => s.editorialStatus === 'revision_required').length +
      assignments.filter((a) => a.status === 'revision_required').length;

    return {
      profile,
      needsActivation: false,
      counts: {
        totalContributions: submissions.length + myArticles.length,
        publishedArticles: publishedArticlesCount,
        articlesUnderReview: articlesUnderReviewCount,
        researchAssignments: assignments.length,
        pendingRevisions: pendingRevisionsCount,
        reviewRequests: reviewQueue.length + collaborationInvitations.length,
      },
      assignments,
      openOpportunities,
      researchRecords,
      submissions,
      myArticles,
      collaborationInvitations,
      peerReviewsReceived,
      peerReviewsAuthored,
      reviewQueue,
      verifications,
      verificationDocs,
      institutions,
      recognitions,
      notifications,
      auditActivity,
    };
  }

  // =========================================================================
  // 1. ARTISTOCEAN CONTRIBUTOR SESSION EXCHANGE (No Duplicate Auth System)
  // =========================================================================

  app.post('/api/artopedia/contributor/session', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization || '';
    const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader);
    const bearerToken = bearerMatch ? bearerMatch[1].trim() : null;
    const verifiedAdmin = verifyPlatformAdminToken(bearerToken);
    const verifiedUser = verifiedAdmin ? null : verifyPlatformUserToken(bearerToken);

    if (!verifiedAdmin && !verifiedUser) {
      return res.status(401).json({
        error: 'Verified ArtistOcean sign-in is required to access contributor features.',
      });
    }

    const store = getStore();
    const requestedId = sanitizeId(req.body?.aoUserId, 120);
    const aoUserId = verifiedUser ? verifiedUser.userId : requestedId || verifiedAdmin?.adminId || '';
    if (!aoUserId) {
      return res.status(400).json({ error: 'Valid ArtistOcean user ID is required.' });
    }
    if (verifiedUser && requestedId && requestedId !== verifiedUser.userId) {
      return res.status(403).json({
        error: 'You can only establish a contributor session for your own account.',
      });
    }

    const token = signContributorToken(aoUserId);
    const existing = Object.values(store.contributorProfiles).find((p) => p.aoUserId === aoUserId);
    if (existing) {
      existing.lastActiveAt = new Date().toISOString();
      if (typeof req.body?.email === 'string' && req.body.email.trim()) {
        existing.privateEmail = sanitizeText(req.body.email, 160).toLowerCase();
      }
      saveStore(store);
    }

    return res.json({
      token,
      needsActivation: !existing,
      profile: existing || null,
    });
  });

  // =========================================================================
  // 2. PUBLIC CONTRIBUTOR DIRECTORY & PROFILE PAGES (Zero Private Data)
  // =========================================================================

  app.get('/api/artopedia/contributors/public', (_req: Request, res: Response) => {
    const store = getStore();
    const items = Object.values(store.contributorProfiles)
      .filter((p) => p.publicVisibility === 'public' && p.accountStatus === 'active')
      .map((p) => toPublicContributorSummary(store, p))
      .sort((a, b) => a.fullName.localeCompare(b.fullName));

    const institutions = Object.values(store.institutions).filter(
      (i) => i.verificationStatus === 'verified'
    );

    return res.json({ contributors: items, verifiedInstitutions: institutions });
  });

  app.get('/api/artopedia/contributors/public/:slug', (req: Request, res: Response) => {
    const store = getStore();
    const slug = decodeURIComponent(req.params.slug || '').trim().toLowerCase();
    const profile = Object.values(store.contributorProfiles).find(
      (p) => p.slug.toLowerCase() === slug || p.id.toLowerCase() === slug
    );
    if (!profile || profile.publicVisibility !== 'public' || profile.accountStatus !== 'active') {
      return res.status(404).json({ error: 'Public contributor profile not found.' });
    }
    return res.json({ contributor: toPublicContributorSummary(store, profile) });
  });

  // =========================================================================
  // 3. CONTRIBUTOR DASHBOARD & PROFILE ACTIVATION / MANAGEMENT
  // =========================================================================

  app.get('/api/artopedia/contributor/dashboard', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();
    return res.json(buildDashboardPayload(store, actor));
  });

  app.put('/api/artopedia/contributor/profile', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();
    const now = new Date().toISOString();

    const fullName = sanitizeText(req.body?.fullName, 120);
    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ error: 'Contributor full name is required.' });
    }

    const categoriesRaw = Array.isArray(req.body?.categories) ? req.body.categories : [];
    const categories = Array.from(
      new Set<CmsContributorCategory>(
        categoriesRaw.filter((c: any) => VALID_CATEGORIES.includes(c))
      )
    );
    if (categories.length === 0) {
      return res.status(400).json({ error: 'Select at least one contributor category.' });
    }

    const existing = actor.contributorProfile;
    const id = existing?.id || `AO-CON-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const slug = existing?.slug || buildUniqueProfileSlug(store, fullName, id);

    // Note: roles, assignedVolumeIds, approvedVerifications, accountStatus are NEVER self-escalated here
    const profile: CmsContributorProfile = {
      id,
      slug,
      aoUserId: actor.aoUserId,
      aoProfileId: sanitizeId(req.body?.aoProfileId, 120) || existing?.aoProfileId,
      cmsContributorId: existing?.cmsContributorId || actor.cmsUser?.id,
      fullName,
      profilePhoto:
        sanitizeHttpUrl(req.body?.profilePhoto) ||
        (typeof req.body?.profilePhoto === 'string' && req.body.profilePhoto.startsWith('/')
          ? req.body.profilePhoto.slice(0, 400)
          : existing?.profilePhoto || ''),
      professionalDesignation: sanitizeText(req.body?.professionalDesignation, 160),
      biography: sanitizeText(req.body?.biography, 4000),
      country: sanitizeText(req.body?.country, 120),
      region: sanitizeText(req.body?.region, 120),
      categories,
      expertiseAreas: sanitizeStringArray(req.body?.expertiseAreas, 25, 100),
      disciplineIds: sanitizeStringArray(req.body?.disciplineIds, 30, 100),
      academicQualifications: sanitizeText(req.body?.academicQualifications, 600),
      professionalExperience: sanitizeText(req.body?.professionalExperience, 1500),
      institutionOrOrganisation: sanitizeText(req.body?.institutionOrOrganisation, 200),
      institutionId: sanitizeId(req.body?.institutionId, 80) || existing?.institutionId,
      researchInterests: sanitizeText(req.body?.researchInterests, 1200),
      publicationsAndResearch: sanitizeStringArray(req.body?.publicationsAndResearch, 25, 240),
      portfolioOrWebsite: sanitizeHttpUrl(req.body?.portfolioOrWebsite) || '',
      orcidId: sanitizeText(req.body?.orcidId, 40),
      preferredLanguages: sanitizeStringArray(req.body?.preferredLanguages, 15, 60),
      privateEmail: sanitizeText(req.body?.privateEmail, 160).toLowerCase() || existing?.privateEmail,
      roles: existing?.roles || (actor.cmsUser ? [actor.cmsUser.role] : ['contributor']),
      assignedVolumeIds: existing?.assignedVolumeIds || actor.cmsUser?.assignedVolumeIds || [],
      approvedVerifications: existing?.approvedVerifications || [],
      accountStatus: existing?.accountStatus || 'active',
      suspensionReason: existing?.suspensionReason,
      publicVisibility: req.body?.publicVisibility === 'private' ? 'private' : 'public',
      showContributionHistoryPublicly: Boolean(req.body?.showContributionHistoryPublicly ?? true),
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      lastActiveAt: now,
    };

    store.contributorProfiles[id] = profile;
    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      existing ? 'UPDATE_CONTRIBUTOR_PROFILE' : 'ACTIVATE_CONTRIBUTOR_PROFILE',
      'contributor_profile',
      id,
      `${existing ? 'Updated' : 'Activated'} Artopedia contributor profile for ${profile.fullName} (${profile.categories.length} categories)`
    );
    saveStore(store);

    return res.status(existing ? 200 : 201).json({
      profile,
      dashboard: buildDashboardPayload(store, {
        ...actor,
        contributorProfile: profile,
      }),
    });
  });

  // =========================================================================
  // 4. VERIFICATION REQUESTS & PRIVATE DOCUMENT PROTECTION
  // =========================================================================

  app.post(
    '/api/artopedia/contributor/verifications',
    express.json({ limit: '16mb' }),
    (req: Request, res: Response) => {
      const actor = requireActor(req, res, true);
      if (!actor || !actor.contributorProfile) return;
      const store = getStore();
      const profile = actor.contributorProfile;

      const category = req.body?.category as CmsContributorVerificationCategory;
      const credentialSummary = sanitizeText(req.body?.credentialSummary, 1600);
      const institutionOrCommunityRef = sanitizeText(req.body?.institutionOrCommunityRef, 240);

      if (!VALID_VERIFICATION_CATS.includes(category)) {
        return res.status(400).json({ error: 'Valid verification category is required.' });
      }
      if (!credentialSummary || credentialSummary.length < 10) {
        return res.status(400).json({
          error: 'Please provide details supporting this verification request (minimum 10 characters).',
        });
      }

      const fileRes = storePrivateVerificationFiles(store, profile.id, profile.aoUserId, req.body?.files);
      if (fileRes.error) {
        return res.status(400).json({ error: fileRes.error });
      }

      const now = new Date().toISOString();
      const id = `AO-VER-${Date.now().toString(36).toUpperCase()}`;
      const record: CmsContributorVerificationRequest = {
        id,
        contributorId: profile.id,
        aoUserId: profile.aoUserId,
        contributorName: profile.fullName,
        category,
        credentialSummary,
        institutionOrCommunityRef,
        supportingUrl: sanitizeHttpUrl(req.body?.supportingUrl),
        communityEndorsementNote: sanitizeText(req.body?.communityEndorsementNote, 800) || undefined,
        documentIds: fileRes.docIds,
        status: 'pending',
        submittedAt: now,
      };

      store.verificationRequests[id] = record;
      pushNotification(store, {
        recipientAoUserId: profile.aoUserId,
        recipientContributorId: profile.id,
        eventType: 'verification_update',
        title: 'Verification Request Submitted',
        message: `Your ${CMS_VERIFICATION_CATEGORY_LABELS[category].label} verification request (${id}) is queued for editorial review.`,
        targetPath: '/artopedia/contributor/dashboard',
      });
      appendAudit(
        store,
        {
          id: profile.id,
          name: profile.fullName,
          email: profile.privateEmail || '',
          role: profile.roles[0] || 'contributor',
        },
        'SUBMIT_VERIFICATION_REQUEST',
        'verification',
        id,
        `Submitted ${category} verification request (${fileRes.docIds.length} private doc(s))`
      );
      saveStore(store);

      return res.status(201).json({ verification: record });
    }
  );

  // Strictly private verification document retrieval (owner OR authorised CMS admin only)
  app.get('/api/artopedia/contributor/verification-docs/:docId', (req: Request, res: Response) => {
    const actor = resolveActor(req);
    if (!actor) {
      return res.status(401).json({ error: 'Authentication required to access verification documents.' });
    }
    const store = getStore();
    const docId = sanitizeId(req.params.docId, 80);
    const doc = store.verificationDocs[docId];
    if (!doc) return res.status(404).json({ error: 'Verification document not found.' });

    const isOwner = doc.ownerAoUserId === actor.aoUserId || doc.ownerContributorId === actor.actorId;
    const isAdmin =
      actorHasPermission(actor, 'manage_verifications') ||
      actorHasPermission(actor, 'manage_contributors');

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Access denied: private verification credentials are restricted.' });
    }

    try {
      const safeDir = ensureSafePath(dataBaseDir, VERIF_DOCS_DIR);
      const target = ensureSafePath(safeDir, path.join(safeDir, doc.storedFileName));
      if (!fs.existsSync(target)) {
        return res.status(404).json({ error: 'Stored credential file not found on disk.' });
      }
      res.setHeader('Content-Type', doc.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader(
        'Content-Disposition',
        `inline; filename="${doc.fileName.replace(/["\\]/g, '_')}"`
      );
      return res.sendFile(target);
    } catch {
      return res.status(403).json({ error: 'Invalid credential path.' });
    }
  });

  // =========================================================================
  // 5. RESEARCH ASSIGNMENTS & OPEN OPPORTUNITIES (CONTRIBUTOR ACTIONS)
  // =========================================================================

  app.post('/api/artopedia/assignments/:id/respond', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;
    const id = sanitizeId(req.params.id, 80);
    const assignment = store.assignments[id];
    if (!assignment) return res.status(404).json({ error: 'Research assignment not found.' });

    const action = sanitizeText(req.body?.action, 30);
    const myIds = [profile.id, profile.aoUserId, profile.cmsContributorId].filter(Boolean) as string[];
    const isAssigned = myIds.includes(assignment.assignedResearcherId);
    const isInvited = (assignment.invitedContributorIds || []).some((x) => myIds.includes(x));
    const now = new Date().toISOString();

    if (action === 'claim_open') {
      if (!assignment.isOpenOpportunity || assignment.status !== 'available') {
        return res.status(409).json({ error: 'This research opportunity is no longer available.' });
      }
      if (
        assignment.eligibleCategories &&
        assignment.eligibleCategories.length > 0 &&
        !profile.categories.some((c) => assignment.eligibleCategories!.includes(c))
      ) {
        return res.status(403).json({
          error: 'This open opportunity requires one of the specified contributor categories.',
        });
      }
      assignment.assignedResearcherId = profile.id;
      assignment.isOpenOpportunity = false;
      assignment.status = 'accepted';
    } else if (action === 'accept') {
      if (!isAssigned && !isInvited) {
        return res.status(403).json({ error: 'You are not invited to this research assignment.' });
      }
      assignment.assignedResearcherId = profile.id;
      assignment.status = 'accepted';
    } else if (action === 'decline') {
      if (!isAssigned && !isInvited) {
        return res.status(403).json({ error: 'You are not invited to this research assignment.' });
      }
      assignment.invitedContributorIds = (assignment.invitedContributorIds || []).filter(
        (x) => !myIds.includes(x)
      );
      if (assignment.assignedResearcherId === profile.id) {
        assignment.assignedResearcherId = '';
        assignment.status = assignment.isOpenOpportunity ? 'available' : 'reassigned';
      }
    } else if (action === 'start') {
      if (!isAssigned) return res.status(403).json({ error: 'Only the assigned researcher can start.' });
      assignment.status = 'in_progress';
    } else if (action === 'submit') {
      if (!isAssigned) return res.status(403).json({ error: 'Only the assigned researcher can submit.' });
      assignment.status = 'submitted';
    } else {
      return res.status(400).json({ error: 'Unsupported assignment action.' });
    }

    if (req.body?.progressNotes !== undefined) {
      assignment.progressNotes = sanitizeText(req.body.progressNotes, 2000);
    }
    assignment.updatedAt = now;

    pushNotification(store, {
      recipientAoUserId: profile.aoUserId,
      recipientContributorId: profile.id,
      eventType: 'assignment_accepted',
      title: `Assignment Updated: ${assignment.title}`,
      message: `Research task status updated to ${assignment.status.replace(/_/g, ' ')}.`,
      targetPath: '/artopedia/contributor/dashboard',
    });

    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      `ASSIGNMENT_${action.toUpperCase()}`,
      'assignment',
      assignment.id,
      `${profile.fullName} executed ${action} on "${assignment.title}" (status=${assignment.status})`
    );
    saveStore(store);

    return res.json({ assignment });
  });

  // =========================================================================
  // 6. CONTRIBUTION SUBMISSIONS (14 TYPES, CANONICAL LINKING, CONSENT)
  // =========================================================================

  app.post(
    '/api/artopedia/contributor/submissions',
    express.json({ limit: '16mb' }),
    (req: Request, res: Response) => {
      const actor = requireActor(req, res, true);
      if (!actor || !actor.contributorProfile) return;
      const store = getStore();
      const profile = actor.contributorProfile;

      const title = sanitizeText(req.body?.title, 220);
      const contributionType = req.body?.contributionType as CmsContributionType;
      const volumeId = sanitizeId(req.body?.volumeId, 80) || 'artopedia-vol-01';
      const description = sanitizeText(req.body?.description, 12000);

      if (!title || title.length < 3) {
        return res.status(400).json({ error: 'Submission title is required.' });
      }
      if (!VALID_CONTRIBUTION_TYPES.includes(contributionType)) {
        return res.status(400).json({ error: 'Valid contribution type is required.' });
      }
      if (!description || description.length < 25) {
        return res.status(400).json({
          error: 'Please provide scholarly research details and scope (minimum 25 characters).',
        });
      }

      const fileRes = storePrivateVerificationFiles(
        store,
        profile.id,
        profile.aoUserId,
        req.body?.files
      );
      if (fileRes.error) {
        return res.status(400).json({ error: fileRes.error });
      }

      const communityKnowledge = sanitizeCommunityKnowledge(
        req.body?.communityKnowledge,
        undefined,
        false
      );

      const now = new Date().toISOString();
      const id = `AO-SUB-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const sub: CmsContributionSubmission = {
        id,
        title,
        contributionType,
        volumeId,
        disciplineId: sanitizeId(req.body?.disciplineId, 100) || undefined,
        linkedCanonicalId: sanitizeId(req.body?.linkedCanonicalId, 100) || undefined,
        linkedCanonicalLabel: sanitizeText(req.body?.linkedCanonicalLabel, 200) || undefined,
        countryIds: sanitizeStringArray(req.body?.countryIds, 30, 80),
        regionScope: sanitizeText(req.body?.regionScope, 160),
        description,
        researchScope: sanitizeText(req.body?.researchScope, 3000),
        supportingReferencesText: sanitizeText(req.body?.supportingReferencesText, 4000),
        sourceLinks: sanitizeStringArray(req.body?.sourceLinks, 20, 400).filter((u) =>
          Boolean(sanitizeHttpUrl(u))
        ),
        supportingDocIds: fileRes.docIds,
        contributorId: profile.id,
        contributorAoUserId: profile.aoUserId,
        contributorName: profile.fullName,
        communityKnowledge,
        editorialStatus: 'submitted',
        submittedAt: now,
        updatedAt: now,
      };

      store.contributionSubmissions[id] = sub;
      pushNotification(store, {
        recipientAoUserId: profile.aoUserId,
        recipientContributorId: profile.id,
        eventType: 'submission_received',
        title: 'Research Submission Logged',
        message: `"${sub.title}" (${CMS_CONTRIBUTION_TYPE_LABELS[contributionType]}) was submitted for editorial triage and peer review.`,
        targetPath: '/artopedia/contributor/dashboard',
      });

      appendAudit(
        store,
        {
          id: profile.id,
          name: profile.fullName,
          email: profile.privateEmail || '',
          role: profile.roles[0] || 'contributor',
        },
        'CREATE_CONTRIBUTION_SUBMISSION',
        'submission',
        id,
        `Submitted ${contributionType}: "${title}"${
          sub.linkedCanonicalId ? ` (linked to ${sub.linkedCanonicalId})` : ''
        }`
      );
      saveStore(store);

      return res.status(201).json({ submission: sub });
    }
  );

  // =========================================================================
  // 7. COLLABORATIVE ARTICLES, VERSION CONFLICT DETECTION & DISPUTES
  // =========================================================================

  app.post('/api/artopedia/articles/collaborative', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;

    const title = sanitizeText(req.body?.title, 200);
    const volumeId = sanitizeId(req.body?.volumeId, 80);
    const articleType = (req.body?.articleType || 'individual-art-form') as CmsArticleType;
    if (!title || !volumeId) {
      return res.status(400).json({ error: 'Article title and encyclopedia volume are required.' });
    }

    const now = new Date().toISOString();
    const id = `AO-ART-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const sections = sanitizeArticleSections(req.body?.sections);
    const abstractSec = sections.find((s) => s.key === 'abstract');
    const referenceIds = sanitizeStringArray(req.body?.referenceIds, 100, 80);
    const communityKnowledge = sanitizeCommunityKnowledge(req.body?.communityKnowledge, undefined, false);

    const leadCollaborator: CmsArticleCollaborator = {
      contributorId: profile.id,
      aoUserId: profile.aoUserId,
      name: profile.fullName,
      role: 'lead_author',
      assignedSectionKeys: sections.map((s) => s.key),
      status: 'accepted',
      acknowledged: true,
      acknowledgedAt: now,
      invitedAt: now,
      invitedByName: profile.fullName,
      respondedAt: now,
    };

    const article: CmsArticleRecord = {
      id,
      slug: `${toSlug(title) || 'entry'}-${id.slice(-4).toLowerCase()}`,
      title,
      subtitle: sanitizeText(req.body?.subtitle, 280),
      alternativeNames: sanitizeStringArray(req.body?.alternativeNames, 20, 120),
      articleType,
      volumeId,
      parentDisciplineId: sanitizeId(req.body?.parentDisciplineId, 100),
      subDisciplineId: sanitizeId(req.body?.subDisciplineId, 100) || undefined,
      associatedArtFormIds: sanitizeStringArray(req.body?.associatedArtFormIds, 30, 100),
      countryIds: sanitizeStringArray(req.body?.countryIds, 40, 80),
      culturalTraditions: sanitizeStringArray(req.body?.culturalTraditions, 30, 120),
      keywords: sanitizeStringArray(req.body?.keywords, 30, 80),
      requiresCulturalReview: Boolean(req.body?.requiresCulturalReview || communityKnowledge?.isCommunityKnowledge),
      culturalSensitivityFlag: sanitizeText(req.body?.culturalSensitivityFlag, 400) || undefined,
      workflowStage: 'research_in_progress',
      authorIds: [profile.id],
      collaborators: [leadCollaborator],
      assignedReviewerIds: [],
      assignedCulturalConsultantIds: [],
      sections,
      referenceIds,
      mediaIds: [],
      comments: [],
      approvals: [],
      versionNumber: '0.1',
      versionHistory: [
        {
          versionNumber: '0.1',
          savedAt: now,
          savedById: profile.id,
          savedByName: profile.fullName,
          savedByRole: profile.roles[0] || 'contributor',
          stageAtSave: 'research_in_progress',
          changeSummary: 'Created collaborative contributor draft manuscript.',
          title,
          subtitle: sanitizeText(req.body?.subtitle, 280),
          abstractText: abstractSec?.body || '',
          sections,
          referenceIds,
          authorAttributions: [profile.fullName],
        },
      ],
      communityKnowledge,
      createdAt: now,
      updatedAt: now,
      updatedBy: profile.fullName,
    };

    store.articles[id] = article;
    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      'CREATE_COLLABORATIVE_ARTICLE',
      'article',
      id,
      `Created collaborative manuscript "${title}" (${id})`
    );
    saveStore(store);

    return res.status(201).json({ article });
  });

  app.put('/api/artopedia/articles/collaborative/:id', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();
    const articleId = sanitizeId(req.params.id, 80);
    const existing = store.articles[articleId];
    if (!existing) return res.status(404).json({ error: 'Article not found.' });

    const profile = actor.contributorProfile;
    const myIds = new Set(
      [actor.actorId, profile?.id, actor.aoUserId, actor.cmsUser?.id].filter(Boolean) as string[]
    );
    const isEditor = actorHasPermission(actor, 'review_editorial') || actorHasPermission(actor, 'publish_articles');
    const isAuthor = existing.authorIds.some((id) => myIds.has(id));
    const acceptedCollab = existing.collaborators?.find(
      (c) => c.status === 'accepted' && (myIds.has(c.contributorId) || (c.aoUserId && myIds.has(c.aoUserId)))
    );

    if (!isEditor && !isAuthor && !acceptedCollab) {
      return res.status(403).json({
        error: 'Only accepted co-authors, research collaborators, or assigned editors may edit this draft.',
      });
    }
    if (existing.workflowStage === 'published' && !isEditor) {
      return res.status(403).json({
        error: 'Published articles cannot be directly overwritten by contributors. Submit an addition or correction instead.',
      });
    }

    const expectedVersion = sanitizeText(req.body?.expectedVersionNumber, 20);
    const submitForReview = Boolean(req.body?.submitForReview);
    if (expectedVersion && expectedVersion !== existing.versionNumber && !req.body?.forceOverwrite) {
      return res.status(409).json({
        error: `Editing conflict detected: manuscript is now at v${existing.versionNumber} (updated by ${existing.updatedBy}). Reload latest revision before saving.`,
        currentVersionNumber: existing.versionNumber,
        currentUpdatedBy: existing.updatedBy,
        article: existing,
      });
    }

    const now = new Date().toISOString();
    const prevMap = new Map(existing.sections.map((s) => [s.key, s]));
    const incomingSections = sanitizeArticleSections(req.body?.sections ?? existing.sections);

    // Track per-section authorship & credits without silently wiping existing credits
    const trackedSections: CmsArticleSection[] = incomingSections.map((sec) => {
      const prior = prevMap.get(sec.key);
      const changed = !prior || prior.body !== sec.body || prior.title !== sec.title;
      const priorCredits = prior?.contributorCredits || [];
      const credits = changed
        ? Array.from(new Set([...priorCredits, actor.actorName]))
        : priorCredits;
      return {
        ...sec,
        lastEditedById: changed ? actor.actorId : prior?.lastEditedById,
        lastEditedByName: changed ? actor.actorName : prior?.lastEditedByName,
        contributorCredits: credits,
      };
    });

    const title = sanitizeText(req.body?.title, 200) || existing.title;
    const subtitle = sanitizeText(req.body?.subtitle, 280);
    const nextVersion = bumpVersion(existing.versionNumber, false);
    const abstractSec = trackedSections.find((s) => s.key === 'abstract');
    const changeSummary =
      sanitizeText(req.body?.changeSummary, 240) ||
      (submitForReview ? 'Submitted collaborative manuscript for peer review' : 'Saved collaborative revision');

    const attributions = Array.from(
      new Set([
        ...existing.authorIds.map((id) => findProfileByAoOrId(store, id)?.fullName || store.contributors[id]?.name || id),
        ...(existing.collaborators || []).filter((c) => c.status === 'accepted').map((c) => c.name),
      ])
    );

    const nextStage =
      submitForReview &&
      ['research_planned', 'research_in_progress', 'draft_completed', 'requires_revision'].includes(
        existing.workflowStage
      )
        ? existing.requiresCulturalReview || existing.communityKnowledge?.isCommunityKnowledge
          ? 'cultural_review'
          : 'academic_review'
        : existing.workflowStage;

    const updated: CmsArticleRecord = {
      ...existing,
      title,
      subtitle,
      countryIds: sanitizeStringArray(req.body?.countryIds ?? existing.countryIds, 40, 80),
      culturalTraditions: sanitizeStringArray(req.body?.culturalTraditions ?? existing.culturalTraditions, 30, 120),
      keywords: sanitizeStringArray(req.body?.keywords ?? existing.keywords, 30, 80),
      sections: trackedSections,
      workflowStage: nextStage,
      communityKnowledge: sanitizeCommunityKnowledge(
        req.body?.communityKnowledge,
        existing.communityKnowledge,
        actorHasPermission(actor, 'manage_community_permissions'),
        actor
      ),
      versionNumber: nextVersion,
      versionHistory: [
        {
          versionNumber: nextVersion,
          savedAt: now,
          savedById: actor.actorId,
          savedByName: actor.actorName,
          savedByRole: actor.effectiveRoles[0] || 'contributor',
          stageAtSave: nextStage,
          changeSummary,
          title,
          subtitle,
          abstractText: abstractSec?.body || '',
          sections: trackedSections,
          referenceIds: existing.referenceIds,
          authorAttributions: attributions,
        },
        ...existing.versionHistory,
      ].slice(0, 60),
      updatedAt: now,
      updatedBy: actor.actorName,
    };

    store.articles[articleId] = updated;
    appendAudit(
      store,
      {
        id: actor.actorId,
        name: actor.actorName,
        email: actor.actorEmail,
        role: actor.effectiveRoles[0] || 'contributor',
      },
      submitForReview ? 'SUBMIT_COLLABORATIVE_FOR_REVIEW' : 'SAVE_COLLABORATIVE_ARTICLE',
      'article',
      articleId,
      `${actor.actorName} saved collaborative v${nextVersion} of "${title}"`
    );
    saveStore(store);

    return res.json({ article: updated });
  });

  app.post('/api/artopedia/articles/:id/collaborators/invite', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();
    const articleId = sanitizeId(req.params.id, 80);
    const article = store.articles[articleId];
    if (!article) return res.status(404).json({ error: 'Article not found.' });

    const targetId = sanitizeId(req.body?.contributorId, 100);
    const targetProfile = findProfileByAoOrId(store, targetId);
    if (!targetProfile || targetProfile.accountStatus === 'suspended') {
      return res.status(404).json({ error: 'Target active contributor profile not found.' });
    }

    const isEditor = actorHasPermission(actor, 'manage_assignments') || actorHasPermission(actor, 'review_editorial');
    const isAuthor = article.authorIds.includes(actor.actorId) || article.authorIds.includes(actor.contributorProfile?.id || '');
    if (!isEditor && !isAuthor) {
      return res.status(403).json({ error: 'Only lead authors or authorised editors may invite co-authors.' });
    }

    const rawRole = req.body?.role;
    const role: CmsArticleCollaborator['role'] =
      rawRole === 'lead_author' ||
      rawRole === 'co_author' ||
      rawRole === 'research_collaborator' ||
      rawRole === 'section_contributor'
        ? rawRole
        : 'co_author';
    const assignedSectionKeys = sanitizeStringArray(req.body?.assignedSectionKeys, 20, 60);
    const now = new Date().toISOString();

    const list = [...(article.collaborators || [])].filter((c) => c.contributorId !== targetProfile.id);
    const collab: CmsArticleCollaborator = {
      contributorId: targetProfile.id,
      aoUserId: targetProfile.aoUserId,
      name: targetProfile.fullName,
      role,
      assignedSectionKeys,
      status: 'invited',
      acknowledged: false,
      invitedAt: now,
      invitedByName: actor.actorName,
    };
    list.push(collab);
    article.collaborators = list;
    article.updatedAt = now;

    pushNotification(store, {
      recipientAoUserId: targetProfile.aoUserId,
      recipientContributorId: targetProfile.id,
      eventType: 'collaboration_invitation',
      title: `Collaboration Invitation: ${article.title}`,
      message: `${actor.actorName} invited you as ${role.replace(/_/g, ' ')} on "${article.title}".`,
      targetPath: '/artopedia/contributor/dashboard',
    });

    appendAudit(
      store,
      {
        id: actor.actorId,
        name: actor.actorName,
        email: actor.actorEmail,
        role: actor.effectiveRoles[0] || 'contributor',
      },
      'INVITE_ARTICLE_COLLABORATOR',
      'article',
      articleId,
      `Invited ${targetProfile.fullName} as ${role} on "${article.title}"`
    );
    saveStore(store);

    return res.json({ article, collaborator: collab });
  });

  app.post('/api/artopedia/articles/:id/collaborators/respond', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;
    const articleId = sanitizeId(req.params.id, 80);
    const article = store.articles[articleId];
    if (!article) return res.status(404).json({ error: 'Article not found.' });

    const collab = article.collaborators?.find(
      (c) => c.contributorId === profile.id || c.aoUserId === profile.aoUserId
    );
    if (!collab) {
      return res.status(404).json({ error: 'No collaboration invitation found for your profile on this article.' });
    }

    const decision = req.body?.decision === 'decline' ? 'declined' : 'accepted';
    const now = new Date().toISOString();
    collab.status = decision;
    collab.respondedAt = now;
    if (decision === 'accepted' && !article.authorIds.includes(profile.id)) {
      article.authorIds.push(profile.id);
    }
    article.updatedAt = now;

    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      `COLLABORATION_${decision.toUpperCase()}`,
      'article',
      articleId,
      `${profile.fullName} ${decision} collaboration role (${collab.role}) on "${article.title}"`
    );
    saveStore(store);

    return res.json({ article });
  });

  app.post('/api/artopedia/articles/:id/collaborators/acknowledge', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;
    const articleId = sanitizeId(req.params.id, 80);
    const article = store.articles[articleId];
    if (!article) return res.status(404).json({ error: 'Article not found.' });

    const collab = article.collaborators?.find(
      (c) => c.contributorId === profile.id || c.aoUserId === profile.aoUserId
    );
    if (!collab) {
      return res.status(404).json({ error: 'Collaborator attribution entry not found.' });
    }
    collab.acknowledged = true;
    collab.acknowledgedAt = new Date().toISOString();
    article.updatedAt = collab.acknowledgedAt;

    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      'ACKNOWLEDGE_ATTRIBUTION',
      'article',
      articleId,
      `${profile.fullName} acknowledged author attribution (${collab.role}) on "${article.title}"`
    );
    saveStore(store);
    return res.json({ article });
  });

  app.post('/api/artopedia/articles/:id/disputes', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;
    const articleId = sanitizeId(req.params.id, 80);
    const article = store.articles[articleId];
    if (!article) return res.status(404).json({ error: 'Article not found.' });

    const summary = sanitizeText(req.body?.summary, 1500);
    if (!summary || summary.length < 15) {
      return res.status(400).json({ error: 'Please describe the authorship or attribution concern (min 15 characters).' });
    }

    const now = new Date().toISOString();
    const dispute: CmsAuthorshipDisputeRecord = {
      id: `AO-DSP-${Date.now().toString(36).toUpperCase()}`,
      articleId,
      articleTitle: article.title,
      raisedByContributorId: profile.id,
      raisedByName: profile.fullName,
      summary,
      status: 'open',
      createdAt: now,
      updatedAt: now,
    };

    store.authorshipDisputes[dispute.id] = dispute;
    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      'RAISE_AUTHORSHIP_DISPUTE',
      'authorship_dispute',
      dispute.id,
      `Raised authorship attribution dispute on "${article.title}"`
    );
    saveStore(store);

    return res.status(201).json({ dispute });
  });

  // =========================================================================
  // 8. ACADEMIC & CULTURAL PEER REVIEW (10 CRITERIA + CONFIDENTIALITY)
  // =========================================================================

  app.post('/api/artopedia/peer-reviews', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();

    // Server-side RBAC: only authorised reviewers/consultants/editors can submit peer reviews
    if (!actorHasAnyRole(actor, REVIEWER_ELIGIBLE_ROLES)) {
      return res.status(403).json({
        error:
          'Only assigned Academic Reviewers, Cultural Consultants, Volume Editors, or Editors-in-Chief may submit peer reviews.',
      });
    }

    const targetType =
      req.body?.targetType === 'submission' || req.body?.targetType === 'research_record'
        ? req.body.targetType
        : 'article';
    const targetId = sanitizeId(req.body?.targetId, 80);
    const outcome = req.body?.outcome as CmsPeerReviewOutcome;
    const publicEditorialNotes = sanitizeText(req.body?.publicEditorialNotes, 4000);
    const confidentialReviewerComments = sanitizeText(req.body?.confidentialReviewerComments, 4000);
    const isAnonymousPeerReview = Boolean(req.body?.isAnonymousPeerReview);

    if (!targetId || !VALID_OUTCOMES.includes(outcome)) {
      return res.status(400).json({ error: 'Valid target record and peer review outcome are required.' });
    }
    if (!publicEditorialNotes) {
      return res.status(400).json({ error: 'Public editorial review notes are required.' });
    }

    const scores = {} as Record<CmsPeerReviewCriterionKey, number>;
    for (const c of CMS_PEER_REVIEW_CRITERIA) {
      const val = Number(req.body?.scores?.[c.key]);
      scores[c.key] = Number.isFinite(val) ? Math.max(1, Math.min(5, Math.round(val))) : 3;
    }

    let targetTitle = targetId;
    let authorAoUserIds: string[] = [];

    if (targetType === 'article') {
      const art = store.articles[targetId];
      if (!art) return res.status(404).json({ error: 'Target article not found.' });
      targetTitle = art.title;
      authorAoUserIds = Array.from(
        new Set(
          [
            ...art.authorIds.map((id) => findProfileByAoOrId(store, id)?.aoUserId || id),
            ...(art.collaborators || []).map((c) => c.aoUserId || c.contributorId),
          ].filter(Boolean)
        )
      );
      if (
        authorAoUserIds.includes(actor.aoUserId) ||
        art.authorIds.includes(actor.actorId) ||
        (actor.contributorProfile && art.authorIds.includes(actor.contributorProfile.id))
      ) {
        return res.status(403).json({
          error: 'Conflict of interest blocked: contributors cannot peer-review or approve their own submission.',
        });
      }
    } else if (targetType === 'submission') {
      const sub = store.contributionSubmissions[targetId];
      if (!sub) return res.status(404).json({ error: 'Target submission not found.' });
      targetTitle = sub.title;
      authorAoUserIds = [sub.contributorAoUserId];
      if (
        sub.contributorAoUserId === actor.aoUserId ||
        sub.contributorId === actor.actorId
      ) {
        return res.status(403).json({
          error: 'Conflict of interest blocked: contributors cannot peer-review their own contribution.',
        });
      }
    }

    const now = new Date().toISOString();
    const reviewId = `AO-PRV-${Date.now().toString(36).toUpperCase()}`;
    const review: CmsPeerReviewRecord = {
      id: reviewId,
      targetType,
      targetId,
      targetTitle,
      authorAoUserIds,
      reviewerContributorId: actor.actorId,
      reviewerAoUserId: actor.aoUserId,
      reviewerName: actor.actorName,
      isAnonymousPeerReview,
      scores,
      outcome,
      confidentialReviewerComments,
      publicEditorialNotes,
      createdAt: now,
    };

    store.peerReviews[reviewId] = review;

    // Update target record workflow status appropriately (never auto-publishes)
    if (targetType === 'article' && store.articles[targetId]) {
      const art = store.articles[targetId];
      const stage =
        actor.effectiveRoles.includes('cultural_consultant') &&
        !actor.effectiveRoles.includes('academic_reviewer')
          ? 'cultural_review'
          : 'academic_review';
      if (outcome === 'accept' || outcome === 'accept_minor_revisions') {
        art.approvals.unshift({
          id: `APR-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
          stage,
          decision: 'approved',
          actorId: actor.actorId,
          actorName: isAnonymousPeerReview ? 'Anonymous Peer Reviewer' : actor.actorName,
          actorRole: actor.effectiveRoles[0] || 'academic_reviewer',
          notes: publicEditorialNotes,
          timestamp: now,
        });
        if (art.workflowStage === 'academic_review') {
          art.workflowStage = art.requiresCulturalReview ? 'cultural_review' : 'editorial_review';
        }
      } else if (outcome === 'major_revisions_required') {
        art.workflowStage = 'requires_revision';
      } else if (outcome === 'refer_to_cultural_consultant') {
        art.requiresCulturalReview = true;
        art.workflowStage = 'cultural_review';
      }
      art.comments.unshift({
        id: `CMT-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        authorId: actor.actorId,
        authorName: isAnonymousPeerReview ? 'Anonymous Peer Reviewer' : actor.actorName,
        authorRole: actor.effectiveRoles[0] || 'academic_reviewer',
        category: stage === 'cultural_review' ? 'cultural' : 'academic',
        message: `[Peer Review: ${CMS_PEER_REVIEW_OUTCOME_LABELS[outcome]}] ${publicEditorialNotes}`,
        resolved: false,
        createdAt: now,
      });
      art.updatedAt = now;
    } else if (targetType === 'submission' && store.contributionSubmissions[targetId]) {
      const sub = store.contributionSubmissions[targetId];
      if (outcome === 'major_revisions_required' || outcome === 'accept_minor_revisions') {
        sub.editorialStatus = 'revision_required';
      } else if (outcome === 'reject') {
        sub.editorialStatus = 'rejected';
      } else {
        sub.editorialStatus = 'under_review';
      }
      sub.editorialNote = publicEditorialNotes;
      sub.reviewedByName = isAnonymousPeerReview ? 'Editorial Peer Review Panel' : actor.actorName;
      sub.updatedAt = now;
    }

    for (const recipientAoUserId of authorAoUserIds) {
      pushNotification(store, {
        recipientAoUserId,
        eventType:
          outcome === 'major_revisions_required' ? 'revision_requested' : 'reviewer_feedback',
        title: `Peer Review Completed: ${targetTitle}`,
        message: `Outcome: ${CMS_PEER_REVIEW_OUTCOME_LABELS[outcome]}. ${publicEditorialNotes.slice(0, 180)}`,
        targetPath: '/artopedia/contributor/dashboard',
      });
    }

    appendAudit(
      store,
      {
        id: actor.actorId,
        name: actor.actorName,
        email: actor.actorEmail,
        role: actor.effectiveRoles[0] || 'academic_reviewer',
      },
      'SUBMIT_PEER_REVIEW',
      'peer_review',
      reviewId,
      `Peer review (${outcome}) on ${targetType} "${targetTitle}"`
    );
    saveStore(store);

    return res.status(201).json({ peerReview: review });
  });

  // =========================================================================
  // 9. INSTITUTIONAL PARTNERSHIPS (PROPOSALS & SHARED PROJECTS)
  // =========================================================================

  app.post('/api/artopedia/institutions/propose', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;

    const name = sanitizeText(req.body?.name, 200);
    const institutionType = req.body?.institutionType as CmsInstitutionType;
    const country = sanitizeText(req.body?.country, 120);
    const website = sanitizeHttpUrl(req.body?.website) || '';
    const description = sanitizeText(req.body?.description, 2500);

    if (!name || !country || !VALID_INSTITUTION_TYPES.includes(institutionType)) {
      return res.status(400).json({ error: 'Institution name, valid type, and country are required.' });
    }

    const now = new Date().toISOString();
    const id = `AO-INST-${Date.now().toString(36).toUpperCase()}`;
    const inst: CmsInstitutionRecord = {
      id,
      name,
      institutionType,
      country,
      cityRegion: sanitizeText(req.body?.cityRegion, 160),
      website,
      description,
      researchAreas: sanitizeStringArray(req.body?.researchAreas, 20, 120),
      relevantVolumeIds: sanitizeStringArray(req.body?.relevantVolumeIds, 15, 80),
      representativeContributorIds: [profile.id],
      representativeName: profile.fullName,
      submittedByAoUserId: profile.aoUserId,
      verificationStatus: 'pending',
      partnershipProposals: req.body?.initialProjectTitle
        ? [
            {
              id: `AO-PRJ-${Date.now().toString(36).toUpperCase()}`,
              title: sanitizeText(req.body.initialProjectTitle, 180),
              scope: sanitizeText(req.body.initialProjectScope, 1200),
              relevantVolumeIds: sanitizeStringArray(req.body?.relevantVolumeIds, 15, 80),
              proposedByContributorId: profile.id,
              proposedByName: profile.fullName,
              status: 'proposed',
              createdAt: now,
            },
          ]
        : [],
      createdAt: now,
      updatedAt: now,
    };

    store.institutions[id] = inst;
    profile.institutionId = profile.institutionId || id;
    profile.institutionOrOrganisation = profile.institutionOrOrganisation || name;

    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      'PROPOSE_INSTITUTION_PARTNERSHIP',
      'institution',
      id,
      `Submitted institutional partnership application for ${name} (${country})`
    );
    saveStore(store);

    return res.status(201).json({ institution: inst });
  });

  app.post('/api/artopedia/institutions/:id/projects', (req: Request, res: Response) => {
    const actor = requireActor(req, res, true);
    if (!actor || !actor.contributorProfile) return;
    const store = getStore();
    const profile = actor.contributorProfile;
    const instId = sanitizeId(req.params.id, 80);
    const inst = store.institutions[instId];
    if (!inst) return res.status(404).json({ error: 'Institution record not found.' });

    const title = sanitizeText(req.body?.title, 180);
    const scope = sanitizeText(req.body?.scope, 1500);
    if (!title || !scope) {
      return res.status(400).json({ error: 'Collaborative project title and research scope are required.' });
    }

    const proposal = {
      id: `AO-PRJ-${Date.now().toString(36).toUpperCase()}`,
      title,
      scope,
      relevantVolumeIds: sanitizeStringArray(req.body?.relevantVolumeIds, 15, 80),
      proposedByContributorId: profile.id,
      proposedByName: profile.fullName,
      status: 'proposed' as const,
      createdAt: new Date().toISOString(),
    };

    inst.partnershipProposals.unshift(proposal);
    inst.updatedAt = proposal.createdAt;

    appendAudit(
      store,
      {
        id: profile.id,
        name: profile.fullName,
        email: profile.privateEmail || '',
        role: profile.roles[0] || 'contributor',
      },
      'PROPOSE_INSTITUTION_PROJECT',
      'institution',
      instId,
      `Proposed joint project "${title}" under ${inst.name}`
    );
    saveStore(store);

    return res.status(201).json({ institution: inst, proposal });
  });

  // =========================================================================
  // 10. CONTRIBUTOR NOTIFICATIONS
  // =========================================================================

  app.post('/api/artopedia/contributor/notifications/read', (req: Request, res: Response) => {
    const actor = requireActor(req, res, false);
    if (!actor) return;
    const store = getStore();
    const notificationId = sanitizeId(req.body?.notificationId, 80);

    for (const n of Object.values(store.notifications)) {
      if (n.recipientAoUserId !== actor.aoUserId) continue;
      if (!notificationId || n.id === notificationId) {
        n.isRead = true;
      }
    }
    saveStore(store);
    return res.json({ ok: true });
  });

  // =========================================================================
  // 11. ADMIN CMS GOVERNANCE ROUTES FOR CONTRIBUTORS, REVIEWS & COMMUNITY
  // =========================================================================

  app.put(
    '/api/admin/artopedia/contributor-profiles/:id/roles-status',
    requireCmsAuth,
    requirePermission('manage_contributors'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 80);
      const profile = store.contributorProfiles[id];
      if (!profile) return res.status(404).json({ error: 'Contributor profile not found.' });

      if (Array.isArray(req.body?.roles)) {
        const nextRoles = Array.from(
          new Set<CmsRole>(req.body.roles.filter((r: any) => VALID_CMS_ROLES.includes(r)))
        );
        if (nextRoles.length > 0) {
          profile.roles = nextRoles;
        }
      }
      if (req.body?.assignedVolumeIds !== undefined) {
        profile.assignedVolumeIds = sanitizeStringArray(req.body.assignedVolumeIds, 15, 80);
      }
      if (
        req.body?.accountStatus === 'active' ||
        req.body?.accountStatus === 'pending_review' ||
        req.body?.accountStatus === 'suspended'
      ) {
        profile.accountStatus = req.body.accountStatus;
      }
      if (req.body?.suspensionReason !== undefined) {
        profile.suspensionReason = sanitizeText(req.body.suspensionReason, 400) || undefined;
      }
      profile.updatedAt = new Date().toISOString();

      pushNotification(store, {
        recipientAoUserId: profile.aoUserId,
        recipientContributorId: profile.id,
        eventType: 'verification_update',
        title: 'Contributor Roles & Account Updated',
        message: `Editorial Board updated your roles (${profile.roles.join(', ')}) and status (${profile.accountStatus}).`,
        targetPath: '/artopedia/contributor/dashboard',
      });

      appendAudit(
        store,
        actor,
        'UPDATE_CONTRIBUTOR_ROLES_STATUS',
        'contributor_profile',
        id,
        `Set ${profile.fullName} roles=[${profile.roles.join(', ')}], status=${profile.accountStatus}`
      );
      saveStore(store);

      return res.json({ contributorProfile: profile });
    }
  );

  app.post(
    '/api/admin/artopedia/contributor-verifications/:id/decide',
    requireCmsAuth,
    requirePermission('manage_verifications'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 80);
      const verif = store.verificationRequests[id];
      if (!verif) return res.status(404).json({ error: 'Verification request not found.' });

      const decision = req.body?.decision === 'rejected' ? 'rejected' : 'approved';
      const reviewerNote = sanitizeText(req.body?.reviewerNote, 800);
      const now = new Date().toISOString();

      verif.status = decision;
      verif.reviewerNote = reviewerNote || undefined;
      verif.reviewedByName = actor.name;
      verif.reviewedAt = now;

      const profile = store.contributorProfiles[verif.contributorId];
      if (profile) {
        if (decision === 'approved') {
          if (!profile.approvedVerifications.includes(verif.category)) {
            profile.approvedVerifications.push(verif.category);
          }
        } else {
          profile.approvedVerifications = profile.approvedVerifications.filter(
            (v) => v !== verif.category
          );
        }
        profile.updatedAt = now;

        pushNotification(store, {
          recipientAoUserId: profile.aoUserId,
          recipientContributorId: profile.id,
          eventType: 'verification_update',
          title: `Verification ${decision === 'approved' ? 'Approved' : 'Declined'}: ${
            CMS_VERIFICATION_CATEGORY_LABELS[verif.category].label
          }`,
          message:
            reviewerNote ||
            (decision === 'approved'
              ? 'Your contributor verification badge is now active.'
              : 'Your verification request could not be verified at this time.'),
          targetPath: '/artopedia/contributor/dashboard',
        });
      }

      appendAudit(
        store,
        actor,
        'DECIDE_CONTRIBUTOR_VERIFICATION',
        'verification',
        id,
        `${decision.toUpperCase()} ${verif.category} verification for ${verif.contributorName}`
      );
      saveStore(store);

      return res.json({ verification: verif, contributorProfile: profile || null });
    }
  );

  app.post(
    '/api/admin/artopedia/submissions/:id/review',
    requireCmsAuth,
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 80);
      const sub = store.contributionSubmissions[id];
      if (!sub) return res.status(404).json({ error: 'Submission not found.' });

      const canReview =
        roleHasPermission(actor.role, 'review_editorial') ||
        roleHasPermission(actor.role, 'review_academic') ||
        roleHasPermission(actor.role, 'review_cultural') ||
        roleHasPermission(actor.role, 'publish_articles');
      if (!canReview) {
        return res.status(403).json({ error: 'Insufficient permissions to review contributor submissions.' });
      }

      const action = sanitizeText(req.body?.action, 40);
      const editorialNote = sanitizeText(req.body?.editorialNote, 1200);
      const now = new Date().toISOString();

      let createdArticle: CmsArticleRecord | null = null;
      let createdResearch: CmsResearchRecord | null = null;

      if (action === 'under_review' || action === 'revision_required' || action === 'approved' || action === 'rejected') {
        sub.editorialStatus = action;
      } else if (action === 'convert_to_article') {
        if (!roleHasPermission(actor.role, 'draft_articles')) {
          return res.status(403).json({ error: 'Role lacks article drafting permission.' });
        }
        if (sub.linkedArticleId && store.articles[sub.linkedArticleId]) {
          createdArticle = store.articles[sub.linkedArticleId];
        } else {
          const artId = `AO-ART-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
          const sections = CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
            key: tpl.key,
            sectionNumber: tpl.sectionNumber,
            title: tpl.title,
            enabled: !tpl.optional || idx < 6,
            order: idx + 1,
            body:
              tpl.key === 'abstract'
                ? sub.description
                : tpl.key === 'definition'
                ? sub.researchScope || ''
                : '',
            tables: [],
            mediaIds: [],
            citationIds: [],
            footnotes: [],
            lastEditedById: sub.contributorId,
            lastEditedByName: sub.contributorName,
            contributorCredits: [sub.contributorName],
          }));

          createdArticle = {
            id: artId,
            slug: `${toSlug(sub.title) || 'submission'}-${artId.slice(-4).toLowerCase()}`,
            title: sub.title,
            subtitle: `${CMS_CONTRIBUTION_TYPE_LABELS[sub.contributionType]} · Contributor Manuscript`,
            alternativeNames: [],
            articleType:
              sub.contributionType === 'artist_biography'
                ? 'artist-biography'
                : sub.contributionType === 'regional_tradition'
                ? 'cultural-tradition'
                : sub.contributionType === 'technique_methodology'
                ? 'technique-methodology'
                : sub.contributionType === 'materials_instruments'
                ? 'materials-instruments'
                : 'individual-art-form',
            volumeId: sub.volumeId,
            parentDisciplineId: sub.disciplineId || '',
            associatedArtFormIds: [],
            countryIds: sub.countryIds,
            culturalTraditions: sub.regionScope ? [sub.regionScope] : [],
            keywords: [CMS_CONTRIBUTION_TYPE_LABELS[sub.contributionType]],
            requiresCulturalReview: Boolean(sub.communityKnowledge?.isCommunityKnowledge),
            workflowStage: 'academic_review',
            authorIds: [sub.contributorId],
            collaborators: [
              {
                contributorId: sub.contributorId,
                aoUserId: sub.contributorAoUserId,
                name: sub.contributorName,
                role: 'lead_author',
                assignedSectionKeys: sections.map((s) => s.key),
                status: 'accepted',
                acknowledged: true,
                acknowledgedAt: now,
                invitedAt: now,
                invitedByName: actor.name,
                respondedAt: now,
              },
            ],
            assignedReviewerIds: [],
            assignedCulturalConsultantIds: [],
            sections,
            referenceIds: [],
            mediaIds: [],
            comments: [],
            approvals: [],
            versionNumber: '0.1',
            versionHistory: [
              {
                versionNumber: '0.1',
                savedAt: now,
                savedById: actor.id,
                savedByName: actor.name,
                savedByRole: actor.role,
                stageAtSave: 'academic_review',
                changeSummary: `Promoted contributor submission ${sub.id} into 16-section editorial article draft.`,
                title: sub.title,
                subtitle: '',
                abstractText: sub.description,
                sections,
                referenceIds: [],
                authorAttributions: [sub.contributorName],
              },
            ],
            communityKnowledge: sub.communityKnowledge,
            createdAt: now,
            updatedAt: now,
            updatedBy: actor.name,
          };
          store.articles[artId] = createdArticle;
          sub.linkedArticleId = artId;
          sub.editorialStatus = 'under_review';
        }
      } else if (action === 'convert_to_research') {
        if (sub.linkedResearchRecordId && store.researchRecords[sub.linkedResearchRecordId]) {
          createdResearch = store.researchRecords[sub.linkedResearchRecordId];
        } else {
          const recId = `AO-REC-${Date.now().toString(36).toUpperCase()}`;
          const dossier = createBlankDossier();
          dossier.subjectAndScope = sub.description;
          dossier.workingDefinition = sub.researchScope || sub.description;
          dossier.geographicCulturalContext = sub.regionScope;
          createdResearch = {
            id: recId,
            slug: `${toSlug(sub.title) || 'research'}-${recId.slice(-4).toLowerCase()}`,
            title: sub.title,
            category: 'individual_art_form',
            primaryVolumeId: sub.volumeId,
            volumeIds: [sub.volumeId],
            linkedDisciplineId: sub.disciplineId,
            articleTypeTarget: 'individual-art-form',
            status: 'research_in_progress',
            isPilotTopic: false,
            requiresCulturalValidation: Boolean(sub.communityKnowledge?.isCommunityKnowledge),
            restrictedSacredKnowledge:
              sub.communityKnowledge?.accessRestriction === 'restricted' ||
              sub.communityKnowledge?.accessRestriction === 'not_suitable_for_publication',
            aiAssistedOutlineUsed: false,
            assignedResearcherId: sub.contributorId,
            inventoryBranches: {
              subDisciplines: [],
              individualArtForms: [],
              stylesAndMovements: [],
              techniquesAndMethods: [],
              materialsAndTools: [],
              historicalPeriods: [],
              regionalIndigenousPractices: [],
              notablePractitioners: [],
              professionalSpecialisations: [],
              relatedAcademicSubjects: [],
            },
            countryLinks: [],
            referenceIds: [],
            dossier,
            verification: createBlankVerification(),
            qualityAssessment: createBlankQualityAssessment(),
            createdAt: now,
            updatedAt: now,
            updatedBy: actor.name,
          };
          store.researchRecords[recId] = createdResearch;
          sub.linkedResearchRecordId = recId;
          sub.editorialStatus = 'under_review';
        }
      } else {
        return res.status(400).json({ error: 'Invalid submission review action.' });
      }

      if (editorialNote) sub.editorialNote = editorialNote;
      sub.reviewedByName = actor.name;
      sub.updatedAt = now;

      pushNotification(store, {
        recipientAoUserId: sub.contributorAoUserId,
        recipientContributorId: sub.contributorId,
        eventType:
          sub.editorialStatus === 'revision_required'
            ? 'revision_requested'
            : sub.editorialStatus === 'approved'
            ? 'article_approved'
            : 'review_initiated',
        title: `Submission Update: ${sub.title}`,
        message: `Status: ${sub.editorialStatus.replace(/_/g, ' ')}${
          editorialNote ? ` — ${editorialNote}` : ''
        }`,
        targetPath: '/artopedia/contributor/dashboard',
      });

      appendAudit(
        store,
        actor,
        'REVIEW_CONTRIBUTION_SUBMISSION',
        'submission',
        id,
        `Editorial action "${action}" on "${sub.title}" (${sub.editorialStatus})`
      );
      saveStore(store);

      return res.json({
        submission: sub,
        createdArticle,
        createdResearch,
      });
    }
  );

  app.post(
    '/api/admin/artopedia/institutions/:id/verify',
    requireCmsAuth,
    requirePermission('manage_institutions'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 80);
      const inst = store.institutions[id];
      if (!inst) return res.status(404).json({ error: 'Institution not found.' });

      const status = req.body?.verificationStatus;
      if (status !== 'verified' && status !== 'rejected' && status !== 'suspended' && status !== 'pending') {
        return res.status(400).json({ error: 'Valid verification status is required.' });
      }
      const now = new Date().toISOString();
      inst.verificationStatus = status;
      inst.verificationNote = sanitizeText(req.body?.verificationNote, 600) || undefined;
      inst.verifiedByName = actor.name;
      inst.updatedAt = now;

      if (req.body?.proposalId && req.body?.proposalStatus) {
        const prop = inst.partnershipProposals.find((p) => p.id === req.body.proposalId);
        if (
          prop &&
          (req.body.proposalStatus === 'active' ||
            req.body.proposalStatus === 'under_review' ||
            req.body.proposalStatus === 'declined')
        ) {
          prop.status = req.body.proposalStatus;
        }
      }

      for (const repId of inst.representativeContributorIds) {
        const rep = store.contributorProfiles[repId];
        if (!rep) continue;
        if (status === 'verified' && !rep.approvedVerifications.includes('institutional_representative')) {
          rep.approvedVerifications.push('institutional_representative');
          rep.institutionId = inst.id;
        }
        pushNotification(store, {
          recipientAoUserId: rep.aoUserId,
          recipientContributorId: rep.id,
          eventType: 'institution_update',
          title: `Institution Status Updated: ${inst.name}`,
          message: `Verification status is now ${status}.`,
          targetPath: '/artopedia/contributor/dashboard',
        });
      }

      appendAudit(
        store,
        actor,
        'VERIFY_INSTITUTION',
        'institution',
        id,
        `Set institution "${inst.name}" verification status to ${status}`
      );
      saveStore(store);

      return res.json({ institution: inst });
    }
  );

  app.put(
    '/api/admin/artopedia/community-permissions/update',
    requireCmsAuth,
    requirePermission('manage_community_permissions'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const targetType = req.body?.targetType === 'submission' ? 'submission' : 'article';
      const targetId = sanitizeId(req.body?.targetId, 80);

      if (targetType === 'article') {
        const art = store.articles[targetId];
        if (!art) return res.status(404).json({ error: 'Article not found.' });
        art.communityKnowledge = sanitizeCommunityKnowledge(
          req.body?.communityKnowledge,
          art.communityKnowledge,
          true,
          {
            kind: 'cms_admin',
            aoUserId: `cms:${actor.id}`,
            contributorProfile: null,
            cmsUser: actor,
            actorId: actor.id,
            actorName: actor.name,
            actorEmail: actor.email,
            effectiveRoles: [actor.role],
          }
        );
        if (art.communityKnowledge?.isCommunityKnowledge) {
          art.requiresCulturalReview = true;
          if (art.communityKnowledge.communityReviewStatus === 'approved') {
            art.approvals.unshift({
              id: `APR-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
              stage: 'cultural_review',
              decision: 'approved',
              actorId: actor.id,
              actorName: actor.name,
              actorRole: actor.role,
              notes: `Community knowledge consultation status approved (${art.communityKnowledge.accessRestriction})`,
              timestamp: new Date().toISOString(),
            });
          }
        }
        // Automatically unpublish if newly marked restricted/non-public
        const gate = isCommunityKnowledgeBlockedFromPublic(art.communityKnowledge);
        if (gate.blocked && art.workflowStage === 'published') {
          art.workflowStage = 'cultural_review';
          if (store.policies.autoReindexOnPublish) {
            recomputeSearchDiagnostics(store, actor.name);
          }
        }
        art.updatedAt = new Date().toISOString();
        appendAudit(
          store,
          actor,
          'UPDATE_COMMUNITY_PERMISSIONS',
          'community_permission',
          targetId,
          `Updated community knowledge permissions on article "${art.title}" (${
            art.communityKnowledge?.accessRestriction || 'none'
          })`
        );
        saveStore(store);
        return res.json({ article: art });
      } else {
        const sub = store.contributionSubmissions[targetId];
        if (!sub) return res.status(404).json({ error: 'Submission not found.' });
        sub.communityKnowledge = sanitizeCommunityKnowledge(
          req.body?.communityKnowledge,
          sub.communityKnowledge,
          true,
          {
            kind: 'cms_admin',
            aoUserId: `cms:${actor.id}`,
            contributorProfile: null,
            cmsUser: actor,
            actorId: actor.id,
            actorName: actor.name,
            actorEmail: actor.email,
            effectiveRoles: [actor.role],
          }
        );
        sub.updatedAt = new Date().toISOString();
        appendAudit(
          store,
          actor,
          'UPDATE_COMMUNITY_PERMISSIONS',
          'community_permission',
          targetId,
          `Updated community knowledge permissions on submission "${sub.title}"`
        );
        saveStore(store);
        return res.json({ submission: sub });
      }
    }
  );

  app.post(
    '/api/admin/artopedia/recognitions',
    requireCmsAuth,
    requirePermission('manage_recognition'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const contributorId = sanitizeId(req.body?.contributorId, 80);
      const profile = store.contributorProfiles[contributorId];
      if (!profile) return res.status(404).json({ error: 'Contributor profile not found.' });

      const category = req.body?.category as CmsRecognitionCategory;
      const citationTitle = sanitizeText(req.body?.citationTitle, 200);
      if (!VALID_RECOGNITION_CATS.includes(category) || !citationTitle) {
        return res.status(400).json({ error: 'Recognition category and citation title are required.' });
      }

      const rec: CmsContributorRecognitionRecord = {
        id: `AO-REC-AWD-${Date.now().toString(36).toUpperCase()}`,
        contributorId: profile.id,
        contributorName: profile.fullName,
        category,
        citationTitle,
        linkedRecordId: sanitizeId(req.body?.linkedRecordId, 80) || undefined,
        verifiedByEditorName: actor.name,
        awardedAt: new Date().toISOString(),
        isPublic: Boolean(req.body?.isPublic ?? true),
      };

      store.recognitions[rec.id] = rec;
      pushNotification(store, {
        recipientAoUserId: profile.aoUserId,
        recipientContributorId: profile.id,
        eventType: 'recognition_awarded',
        title: `Artopedia Recognition: ${CMS_RECOGNITION_LABELS[category]}`,
        message: `${citationTitle} — verified by ${actor.name}.`,
        targetPath: `/artopedia/contributors/${profile.slug}`,
      });

      appendAudit(
        store,
        actor,
        'AWARD_CONTRIBUTOR_RECOGNITION',
        'recognition',
        rec.id,
        `Awarded "${CMS_RECOGNITION_LABELS[category]}" (${citationTitle}) to ${profile.fullName}`
      );
      saveStore(store);
      return res.status(201).json({ recognition: rec });
    }
  );

  app.post(
    '/api/admin/artopedia/authorship-disputes/:id/resolve',
    requireCmsAuth,
    requirePermission('review_editorial'),
    (req: any, res: Response) => {
      const actor = req.cmsAuth!.contributor;
      const store = getStore();
      const id = sanitizeId(req.params.id, 80);
      const dispute = store.authorshipDisputes[id];
      if (!dispute) return res.status(404).json({ error: 'Authorship dispute not found.' });

      const status =
        req.body?.status === 'investigating' || req.body?.status === 'resolved'
          ? req.body.status
          : 'resolved';
      dispute.status = status;
      dispute.resolutionNote = sanitizeText(req.body?.resolutionNote, 1200) || undefined;
      dispute.resolvedByName = actor.name;
      dispute.updatedAt = new Date().toISOString();

      appendAudit(
        store,
        actor,
        'RESOLVE_AUTHORSHIP_DISPUTE',
        'authorship_dispute',
        id,
        `Updated authorship dispute ${id} on "${dispute.articleTitle}" → ${status}`
      );
      saveStore(store);
      return res.json({ dispute });
    }
  );
}
