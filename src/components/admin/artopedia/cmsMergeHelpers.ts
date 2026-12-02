import { ARTOPEDIA_VOLUMES_CONFIG } from '../../../data/artopediaVolumesConfig';
import { ALL_DISCIPLINE_RECORDS } from '../../../data/artopediaClassification';
import { ARTOPEDIA_COUNTRIES } from '../../../data/artopediaCountries';
import type {
  CmsBootstrapPayload,
  CmsDisciplineOverride,
  CmsVolumeOverride,
} from '../../../types/artopediaCmsTypes';

export interface UnifiedVolumeRecord {
  id: string;
  order: number;
  romanNumeral: string;
  title: string;
  slug: string;
  family: 'visual-spatial' | 'performing-literary' | 'craft-culture' | 'media-emerging';
  description: string;
  academicIntroduction: string;
  scopeNote: string;
  coverImageUrl: string;
  coverMediaId?: string;
  assignedEditorIds: string[];
  visibility: 'public' | 'editorial_only' | 'hidden';
  archived: boolean;
  isCustom: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export interface UnifiedDisciplineRecord {
  id: string;
  code: string;
  slug: string;
  title: string;
  level: 'L2' | 'L3' | 'L4' | 'L5' | 'L6';
  entityKind: 'discipline' | 'art-form' | 'style-tradition' | 'movement' | 'technique' | 'professional-role';
  parentId: string | null;
  primaryVolumeId: string;
  relatedVolumeIds: string[];
  introduction: string;
  scopeDefinition: string;
  alternativeNames: Array<{ term: string; kind: 'alternative-name' | 'translation' | 'historical-term'; language?: string }>;
  traditions: string[];
  status: 'active' | 'obsolete' | 'disputed' | 'merged';
  mergedIntoId?: string;
  disputeOrObsoleteNote?: string;
  researchStatus: 'Taxonomy Indexed — Academic Research Pending' | 'In Editorial Review' | 'Published Reference';
  isCustom: boolean;
  updatedAt?: string;
  updatedBy?: string;
}

export function buildUnifiedVolumes(cmsState: CmsBootstrapPayload): UnifiedVolumeRecord[] {
  const overrideMap = new Map<string, CmsVolumeOverride>();
  for (const v of cmsState.volumes) {
    overrideMap.set(v.id, v);
  }

  const merged: UnifiedVolumeRecord[] = ARTOPEDIA_VOLUMES_CONFIG.map((base) => {
    const ov = overrideMap.get(base.id);
    if (!ov) {
      return {
        id: base.id,
        order: base.order,
        romanNumeral: base.romanNumeral,
        title: base.title,
        slug: base.slug,
        family: base.family,
        description: base.description,
        academicIntroduction: base.academicIntroduction,
        scopeNote: base.scopeNote,
        coverImageUrl: base.image,
        assignedEditorIds: [],
        visibility: 'public',
        archived: false,
        isCustom: false,
      };
    }
    return {
      id: base.id,
      order: ov.order,
      romanNumeral: ov.romanNumeral,
      title: ov.title,
      slug: ov.slug,
      family: ov.family,
      description: ov.description || base.description,
      academicIntroduction: ov.academicIntroduction || base.academicIntroduction,
      scopeNote: ov.scopeNote || base.scopeNote,
      coverImageUrl: ov.coverImageUrl || base.image,
      coverMediaId: ov.coverMediaId,
      assignedEditorIds: ov.assignedEditorIds,
      visibility: ov.visibility,
      archived: ov.archived,
      isCustom: false,
      updatedAt: ov.updatedAt,
      updatedBy: ov.updatedBy,
    };
  });

  for (const ov of cmsState.volumes) {
    if (!ARTOPEDIA_VOLUMES_CONFIG.some((b) => b.id === ov.id)) {
      merged.push({
        id: ov.id,
        order: ov.order,
        romanNumeral: ov.romanNumeral,
        title: ov.title,
        slug: ov.slug,
        family: ov.family,
        description: ov.description,
        academicIntroduction: ov.academicIntroduction,
        scopeNote: ov.scopeNote,
        coverImageUrl: ov.coverImageUrl || '',
        coverMediaId: ov.coverMediaId,
        assignedEditorIds: ov.assignedEditorIds,
        visibility: ov.visibility,
        archived: ov.archived,
        isCustom: true,
        updatedAt: ov.updatedAt,
        updatedBy: ov.updatedBy,
      });
    }
  }

  return merged.sort((a, b) => a.order - b.order);
}

export function buildUnifiedDisciplines(cmsState: CmsBootstrapPayload): UnifiedDisciplineRecord[] {
  const overrideMap = new Map<string, CmsDisciplineOverride>();
  for (const d of cmsState.disciplines) {
    overrideMap.set(d.id, d);
  }

  const merged: UnifiedDisciplineRecord[] = ALL_DISCIPLINE_RECORDS.map((base) => {
    const ov = overrideMap.get(base.id);
    if (!ov) {
      return {
        id: base.id,
        code: base.code,
        slug: base.slug,
        title: base.title,
        level: base.level,
        entityKind: base.entityKind,
        parentId: base.parentId,
        primaryVolumeId: base.primaryVolumeId,
        relatedVolumeIds: base.relatedVolumeIds,
        introduction: base.introduction,
        scopeDefinition: base.scopeDefinition,
        alternativeNames: base.alternativeNames,
        traditions: base.traditions,
        status: 'active',
        researchStatus: base.researchStatus,
        isCustom: false,
      };
    }
    return {
      id: base.id,
      code: ov.code,
      slug: ov.slug,
      title: ov.title,
      level: ov.level,
      entityKind: ov.entityKind,
      parentId: ov.parentId,
      primaryVolumeId: ov.primaryVolumeId,
      relatedVolumeIds: ov.relatedVolumeIds,
      introduction: ov.introduction,
      scopeDefinition: ov.scopeDefinition,
      alternativeNames: ov.alternativeNames,
      traditions: ov.traditions,
      status: ov.status,
      mergedIntoId: ov.mergedIntoId,
      disputeOrObsoleteNote: ov.disputeOrObsoleteNote,
      researchStatus: ov.researchStatus,
      isCustom: false,
      updatedAt: ov.updatedAt,
      updatedBy: ov.updatedBy,
    };
  });

  for (const ov of cmsState.disciplines) {
    if (!ALL_DISCIPLINE_RECORDS.some((b) => b.id === ov.id)) {
      merged.push({
        id: ov.id,
        code: ov.code,
        slug: ov.slug,
        title: ov.title,
        level: ov.level,
        entityKind: ov.entityKind,
        parentId: ov.parentId,
        primaryVolumeId: ov.primaryVolumeId,
        relatedVolumeIds: ov.relatedVolumeIds,
        introduction: ov.introduction,
        scopeDefinition: ov.scopeDefinition,
        alternativeNames: ov.alternativeNames,
        traditions: ov.traditions,
        status: ov.status,
        mergedIntoId: ov.mergedIntoId,
        disputeOrObsoleteNote: ov.disputeOrObsoleteNote,
        researchStatus: ov.researchStatus,
        isCustom: true,
        updatedAt: ov.updatedAt,
        updatedBy: ov.updatedBy,
      });
    }
  }

  return merged;
}

export function computeRealDatabaseStats(
  cmsState: CmsBootstrapPayload,
  volumes: UnifiedVolumeRecord[],
  disciplines: UnifiedDisciplineRecord[]
) {
  const activeDisciplines = disciplines.filter((d) => d.status === 'active');
  const majorDisciplines = activeDisciplines.filter((d) => d.level === 'L2');
  const subDisciplines = activeDisciplines.filter((d) => d.level === 'L3');
  const artFormRecords = activeDisciplines.filter(
    (d) =>
      d.level === 'L4' ||
      d.level === 'L5' ||
      d.level === 'L6' ||
      d.entityKind === 'art-form' ||
      d.entityKind === 'style-tradition' ||
      d.entityKind === 'technique' ||
      d.entityKind === 'movement'
  );

  const articles = cmsState.articles;
  const publishedArticles = articles.filter((a) => a.workflowStage === 'published');
  const draftArticles = articles.filter(
    (a) =>
      a.workflowStage === 'research_planned' ||
      a.workflowStage === 'research_in_progress' ||
      a.workflowStage === 'draft_completed'
  );
  const underReviewArticles = articles.filter(
    (a) =>
      a.workflowStage === 'academic_review' ||
      a.workflowStage === 'cultural_review' ||
      a.workflowStage === 'editorial_review' ||
      a.workflowStage === 'periodic_review'
  );
  const awaitingApprovalArticles = articles.filter(
    (a) => a.workflowStage === 'editorial_review' || a.workflowStage === 'approved'
  );
  const revisionArticles = articles.filter((a) => a.workflowStage === 'requires_revision');

  const pendingRelationships = cmsState.relationships.filter(
    (r) => r.editorialApprovalStatus === 'pending-review'
  ).length;
  const pendingMediaClearance = cmsState.media.filter(
    (m) => m.permissionStatus === 'pending_clearance'
  ).length;
  const openAssignments = cmsState.assignments.filter((a) => a.status !== 'completed').length;
  const pendingEditorialTasks =
    underReviewArticles.length +
    awaitingApprovalArticles.length +
    pendingRelationships +
    pendingMediaClearance;

  const countriesWithProgress = Object.values(cmsState.countryOverrides).filter(
    (c) => c.researchStatus !== 'pending' || c.associations.length > 0
  ).length;

  return {
    totalVolumes: volumes.filter((v) => !v.archived).length,
    archivedVolumes: volumes.filter((v) => v.archived).length,
    totalDisciplines: majorDisciplines.length,
    totalSubDisciplines: subDisciplines.length,
    totalArtForms: artFormRecords.length,
    totalClassificationNodes: activeDisciplines.length,
    totalCountries: ARTOPEDIA_COUNTRIES.length,
    countriesWithProgress,
    totalArticles: articles.length,
    publishedArticles: publishedArticles.length,
    draftArticles: draftArticles.length,
    underReviewArticles: underReviewArticles.length,
    awaitingApprovalArticles: awaitingApprovalArticles.length,
    revisionArticles: revisionArticles.length,
    totalAssignments: cmsState.assignments.length,
    openAssignments,
    pendingEditorialTasks,
    pendingRelationships,
    pendingMediaClearance,
    totalReferences: cmsState.references.length,
    verifiedReferences: cmsState.references.filter((r) => r.verificationStatus === 'verified').length,
    totalMedia: cmsState.media.length,
  };
}
