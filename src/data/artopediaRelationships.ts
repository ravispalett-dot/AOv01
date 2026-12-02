import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
} from './artopediaVolumesConfig';
import {
  ALL_DISCIPLINE_RECORDS,
  DisciplineRecord,
  getArtopediaDisciplinePath,
  getDisciplineById,
} from './artopediaClassification';
import {
  ARTOPEDIA_ACADEMIC_ARTICLES,
  ArtopediaAcademicArticle,
  EDITORIAL_STATUS_MAP,
  getArtopediaArticlePath,
} from './artopediaArticleSystem';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  getArtopediaCountryPath,
  getArtopediaTerritoryPath,
} from './artopediaCountries';
import {
  KNOWLEDGE_PILLARS,
  WORLD_ART_REGIONS,
  KnowledgePillar,
  WorldArtRegion,
} from './artopediaData';

export const ARTOPEDIA_RELATIONSHIPS_BASE_PATH = `${ARTOPEDIA_BASE_PATH}/relationships`;

export type KnowledgeRecordType =
  | 'encyclopedia-volume'
  | 'discipline'
  | 'sub-discipline'
  | 'art-form'
  | 'style-movement'
  | 'technique'
  | 'artist-master'
  | 'country-region'
  | 'cultural-tradition'
  | 'historical-period'
  | 'material-instrument'
  | 'academic-article'
  | 'glossary-term'
  | 'institution-school';

export const KNOWLEDGE_RECORD_TYPE_LABELS: Record<KnowledgeRecordType, string> = {
  'encyclopedia-volume': 'Encyclopedia Volume',
  discipline: 'Major Discipline',
  'sub-discipline': 'Sub-discipline',
  'art-form': 'Art Form',
  'style-movement': 'Style / Movement',
  technique: 'Technique & Methodology',
  'artist-master': 'Artist & Master',
  'country-region': 'Country / Region',
  'cultural-tradition': 'Cultural Tradition',
  'historical-period': 'Historical Period',
  'material-instrument': 'Material & Instrument',
  'academic-article': 'Academic Article',
  'glossary-term': 'Glossary Term',
  'institution-school': 'Art Institution / School',
};

export type RelationshipType =
  | 'part-of'
  | 'sub-discipline-of'
  | 'related-to'
  | 'practised-in'
  | 'originated-in'
  | 'influenced-by'
  | 'developed-from'
  | 'uses-technique'
  | 'uses-material'
  | 'uses-instrument'
  | 'associated-with-historical-period'
  | 'associated-with-cultural-tradition'
  | 'practised-by-artist'
  | 'taught-by-institution'
  | 'historically-connected-to'
  | 'contemporary-adaptation-of';

export interface RelationshipTypeMeta {
  type: RelationshipType;
  label: string;
  inverseLabel: string;
  defaultDirectionality: 'directional' | 'bidirectional';
  isHierarchical: boolean;
}

export const RELATIONSHIP_TYPE_LIST: RelationshipTypeMeta[] = [
  {
    type: 'part-of',
    label: 'Part of',
    inverseLabel: 'Includes',
    defaultDirectionality: 'directional',
    isHierarchical: true,
  },
  {
    type: 'sub-discipline-of',
    label: 'Sub-discipline of',
    inverseLabel: 'Parent discipline of',
    defaultDirectionality: 'directional',
    isHierarchical: true,
  },
  {
    type: 'related-to',
    label: 'Related to',
    inverseLabel: 'Related to',
    defaultDirectionality: 'bidirectional',
    isHierarchical: false,
  },
  {
    type: 'practised-in',
    label: 'Practised in',
    inverseLabel: 'Home to practice',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'originated-in',
    label: 'Originated in',
    inverseLabel: 'Origin of',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'influenced-by',
    label: 'Influenced by',
    inverseLabel: 'Influenced',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'developed-from',
    label: 'Developed from',
    inverseLabel: 'Evolved into',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'uses-technique',
    label: 'Uses technique',
    inverseLabel: 'Technique used in',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'uses-material',
    label: 'Uses material',
    inverseLabel: 'Material used in',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'uses-instrument',
    label: 'Uses instrument',
    inverseLabel: 'Instrument used in',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'associated-with-historical-period',
    label: 'Associated with historical period',
    inverseLabel: 'Historical period for',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'associated-with-cultural-tradition',
    label: 'Associated with cultural tradition',
    inverseLabel: 'Cultural tradition of',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'practised-by-artist',
    label: 'Practised by artist',
    inverseLabel: 'Practitioner of',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'taught-by-institution',
    label: 'Taught by institution',
    inverseLabel: 'Teaches',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
  {
    type: 'historically-connected-to',
    label: 'Historically connected to',
    inverseLabel: 'Historically connected to',
    defaultDirectionality: 'bidirectional',
    isHierarchical: false,
  },
  {
    type: 'contemporary-adaptation-of',
    label: 'Contemporary adaptation of',
    inverseLabel: 'Adapted in contemporary form by',
    defaultDirectionality: 'directional',
    isHierarchical: false,
  },
];

export const RELATIONSHIP_TYPE_MAP: Record<RelationshipType, RelationshipTypeMeta> =
  RELATIONSHIP_TYPE_LIST.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<RelationshipType, RelationshipTypeMeta>
  );

export type RelationshipVerificationStatus =
  | 'verified'
  | 'editorial-review'
  | 'unverified-suggestion';

export type RelationshipApprovalStatus =
  | 'approved'
  | 'pending-review'
  | 'rejected'
  | 'draft';

export type RelationshipDirectionality = 'directional' | 'bidirectional';

export interface ArtopediaRelationship {
  id: string;
  sourceRecordId: string;
  sourceRecordType: KnowledgeRecordType;
  targetRecordId: string;
  targetRecordType: KnowledgeRecordType;
  relationshipType: RelationshipType;
  directionality: RelationshipDirectionality;
  description: string;
  sourceReference?: string;
  verificationStatus: RelationshipVerificationStatus;
  approvalStatus: RelationshipApprovalStatus;
  isSystemDerived: boolean;
  createdDate: string;
  lastUpdatedDate: string;
}

export type KnowledgeNodeNavigationTarget =
  | { kind: 'volume'; volumeSlug: string }
  | { kind: 'discipline'; volumeSlug: string; disciplineSlug: string }
  | { kind: 'article'; articleSlug: string }
  | { kind: 'country'; countrySlug: string }
  | { kind: 'territory'; territorySlug: string }
  | { kind: 'region'; region: WorldArtRegion }
  | { kind: 'pillar'; pillar: KnowledgePillar };

export interface KnowledgeNodeRecord {
  id: string;
  title: string;
  recordType: KnowledgeRecordType;
  description: string;
  canonicalUrl: string;
  isPubliclyApproved: boolean;
  volumeId?: string;
  volumeTitle?: string;
  flag?: string;
  target: KnowledgeNodeNavigationTarget;
}

export type RelatedKnowledgeGroupKey =
  | 'related-disciplines'
  | 'related-art-forms'
  | 'techniques-methodologies'
  | 'historical-context'
  | 'countries-cultural-traditions'
  | 'artists-masters'
  | 'instruments-materials'
  | 'related-academic-articles';

export interface RelatedKnowledgeGroupMeta {
  key: RelatedKnowledgeGroupKey;
  code: string;
  title: string;
  subtitle: string;
}

export const RELATED_KNOWLEDGE_GROUPS: RelatedKnowledgeGroupMeta[] = [
  {
    key: 'related-disciplines',
    code: 'A',
    title: 'Related Disciplines',
    subtitle: 'Connected volumes, parent disciplines, and cross-disciplinary fields',
  },
  {
    key: 'related-art-forms',
    code: 'B',
    title: 'Related Art Forms',
    subtitle: 'Specific artistic forms, specialisations, and codified styles',
  },
  {
    key: 'techniques-methodologies',
    code: 'C',
    title: 'Techniques & Methodologies',
    subtitle: 'Documented studio methods, craft processes, and technical practices',
  },
  {
    key: 'historical-context',
    code: 'D',
    title: 'Historical Context',
    subtitle: 'Relevant historical periods, aesthetic movements, and developments',
  },
  {
    key: 'countries-cultural-traditions',
    code: 'E',
    title: 'Countries & Cultural Traditions',
    subtitle: 'Verified geographical profiles, cultural regions, and heritage lineages',
  },
  {
    key: 'artists-masters',
    code: 'F',
    title: 'Artists & Masters',
    subtitle: 'Verified historical and contemporary practitioners and master lineages',
  },
  {
    key: 'instruments-materials',
    code: 'G',
    title: 'Instruments & Materials',
    subtitle: 'Artistic tools, musical instruments, pigments, fibers, and media',
  },
  {
    key: 'related-academic-articles',
    code: 'H',
    title: 'Related Academic Articles',
    subtitle: 'Connected encyclopedia monographs and academic reference dossiers',
  },
];

export interface ResolvedKnowledgeConnection {
  relationshipId: string;
  relationshipType: RelationshipType;
  relationshipLabel: string;
  directionality: RelationshipDirectionality;
  isIncoming: boolean;
  description: string;
  sourceReference?: string;
  verificationStatus: RelationshipVerificationStatus;
  approvalStatus: RelationshipApprovalStatus;
  node: KnowledgeNodeRecord;
}

export interface GroupedRelatedKnowledge {
  group: RelatedKnowledgeGroupMeta;
  connections: ResolvedKnowledgeConnection[];
}

export interface KnowledgeMapNode {
  record: KnowledgeNodeRecord;
  hop: 0 | 1 | 2;
  relationshipLabel?: string;
  directionality?: RelationshipDirectionality;
  canExpand: boolean;
}

export interface KnowledgeMapEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label: string;
  directionality: RelationshipDirectionality;
}

export interface KnowledgeMapGraph {
  center: KnowledgeNodeRecord;
  nodes: KnowledgeMapNode[];
  edges: KnowledgeMapEdge[];
  totalApprovedDirectCount: number;
}

export interface AutomaticRelationshipSuggestion {
  suggestionId: string;
  sourceRecord: KnowledgeNodeRecord;
  targetRecord: KnowledgeNodeRecord;
  relationshipType: RelationshipType;
  directionality: RelationshipDirectionality;
  rationale: string;
  detectionSignal: 'shared-discipline' | 'shared-volume-tradition' | 'article-tag-match';
  verificationStatus: 'unverified-suggestion';
  approvalStatus: 'pending-review';
}

export interface RelationshipValidationResult {
  valid: boolean;
  errors: string[];
}

const EDITOR_RELATIONSHIPS_STORAGE_KEY = 'artopedia_editor_relationships_v1';
const DISMISSED_SUGGESTIONS_STORAGE_KEY = 'artopedia_dismissed_rel_suggestions_v1';

const classifyDisciplineRecordType = (disc: DisciplineRecord): KnowledgeRecordType => {
  if (disc.entityKind === 'technique') return 'technique';
  if (disc.entityKind === 'style-tradition' || disc.entityKind === 'movement') {
    return 'style-movement';
  }
  if (disc.entityKind === 'art-form') return 'art-form';
  if (disc.level === 'L2') return 'discipline';
  if (disc.level === 'L3') return 'sub-discipline';
  if (disc.level === 'L4' || disc.level === 'L6') return 'art-form';
  if (disc.level === 'L5') return 'style-movement';
  return 'discipline';
};

const classifyPillarRecordType = (pillarId: string): KnowledgeRecordType => {
  switch (pillarId) {
    case 'art-history-movements':
      return 'historical-period';
    case 'art-forms-specialisations':
      return 'art-form';
    case 'techniques-methodologies':
      return 'technique';
    case 'famous-artists-masters':
      return 'artist-master';
    case 'materials-instruments':
      return 'material-instrument';
    case 'art-glossary':
      return 'glossary-term';
    case 'art-education-learning':
      return 'institution-school';
    default:
      return 'discipline';
  }
};

let CACHED_NODE_REGISTRY: Map<string, KnowledgeNodeRecord> | null = null;
let CACHED_SYSTEM_RELATIONSHIPS: ArtopediaRelationship[] | null = null;

/**
 * Central Registry mapping every existing Artopedia record ID to a unified KnowledgeNodeRecord.
 * Zero duplicated content records — purely references existing IDs.
 */
export const getKnowledgeNodeRegistry = (): Map<string, KnowledgeNodeRecord> => {
  if (CACHED_NODE_REGISTRY) return CACHED_NODE_REGISTRY;

  const map = new Map<string, KnowledgeNodeRecord>();
  const volMap = new Map<string, ArtopediaVolumeConfig>(
    ARTOPEDIA_VOLUMES_CONFIG.map((v) => [v.id, v])
  );

  // 1. 15 Encyclopedia Volumes
  for (const vol of ARTOPEDIA_VOLUMES_CONFIG) {
    map.set(vol.id, {
      id: vol.id,
      title: `${vol.volumeNumber}: ${vol.title}`,
      recordType: 'encyclopedia-volume',
      description: vol.description,
      canonicalUrl: vol.routePath,
      isPubliclyApproved: true,
      volumeId: vol.id,
      volumeTitle: vol.title,
      target: { kind: 'volume', volumeSlug: vol.slug },
    });
  }

  // 2. Canonical Disciplines, Sub-disciplines, Art Forms, Styles, Techniques (L2–L6)
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    const vol = volMap.get(disc.primaryVolumeId);
    map.set(disc.id, {
      id: disc.id,
      title: disc.title,
      recordType: classifyDisciplineRecordType(disc),
      description: disc.introduction,
      canonicalUrl: getArtopediaDisciplinePath(disc.primaryVolumeSlug, disc.slug),
      isPubliclyApproved: true,
      volumeId: disc.primaryVolumeId,
      volumeTitle: vol?.title,
      target: {
        kind: 'discipline',
        volumeSlug: disc.primaryVolumeSlug,
        disciplineSlug: disc.slug,
      },
    });
  }

  // 3. 195 Sovereign States
  for (const country of ARTOPEDIA_COUNTRIES) {
    map.set(country.id, {
      id: country.id,
      title: country.commonName,
      recordType: 'country-region',
      description: `${country.officialName} (${country.unRegion} · ${country.subregion}). ${country.geographicDescription}`,
      canonicalUrl: getArtopediaCountryPath(country.slug),
      isPubliclyApproved: true,
      flag: country.flag,
      target: { kind: 'country', countrySlug: country.slug },
    });
  }

  // 4. Separate Geographic Entities
  for (const entity of ARTOPEDIA_GEOGRAPHIC_ENTITIES) {
    map.set(entity.id, {
      id: entity.id,
      title: entity.commonName,
      recordType: 'country-region',
      description: `${entity.statusLabel} (${entity.unRegion} · ${entity.subregion}). ${entity.geographicDescription}`,
      canonicalUrl: getArtopediaTerritoryPath(entity.slug),
      isPubliclyApproved: true,
      flag: entity.flag,
      target: { kind: 'territory', territorySlug: entity.slug },
    });
  }

  // 5. Cultural Regions
  for (const region of WORLD_ART_REGIONS) {
    const id = `AO-REG-${region.id.toUpperCase()}`;
    map.set(id, {
      id,
      title: region.title,
      recordType: 'cultural-tradition',
      description: region.summary,
      canonicalUrl: `${ARTOPEDIA_BASE_PATH}#artopedia-world`,
      isPubliclyApproved: true,
      target: { kind: 'region', region },
    });
  }

  // 6. Structured Knowledge Pathways (History, Techniques, Masters, Materials, Glossary, Education)
  for (const pillar of KNOWLEDGE_PILLARS) {
    const id = `AO-KNW-${pillar.indexLabel}`;
    map.set(id, {
      id,
      title: pillar.title,
      recordType: classifyPillarRecordType(pillar.id),
      description: pillar.description,
      canonicalUrl: `${ARTOPEDIA_BASE_PATH}#artopedia-knowledge`,
      isPubliclyApproved: true,
      target: { kind: 'pillar', pillar },
    });
  }

  // 7. Academic Articles (tracked with explicit editorial publication gate)
  for (const article of ARTOPEDIA_ACADEMIC_ARTICLES) {
    const isPub = Boolean(EDITORIAL_STATUS_MAP[article.editorialStatus]?.publicDisplayAllowed);
    const vol = volMap.get(article.volumeId);
    map.set(article.id, {
      id: article.id,
      title: article.title,
      recordType: 'academic-article',
      description: article.abstract.summary,
      canonicalUrl: getArtopediaArticlePath(article.slug),
      isPubliclyApproved: isPub,
      volumeId: article.volumeId,
      volumeTitle: vol?.title,
      target: { kind: 'article', articleSlug: article.slug },
    });
  }

  CACHED_NODE_REGISTRY = map;
  return map;
};

/**
 * Derive canonical verified relationships strictly from existing Artopedia data structures.
 * Zero fabricated historical claims, country associations, or invented citations.
 */
export const getSystemDerivedRelationships = (): ArtopediaRelationship[] => {
  if (CACHED_SYSTEM_RELATIONSHIPS) return CACHED_SYSTEM_RELATIONSHIPS;

  const registry = getKnowledgeNodeRegistry();
  const rels: ArtopediaRelationship[] = [];
  const dedupeKeys = new Set<string>();
  let seq = 1;

  const pushUnique = (
    sourceId: string,
    targetId: string,
    relationshipType: RelationshipType,
    directionality: RelationshipDirectionality,
    description: string,
    sourceReference?: string
  ) => {
    if (sourceId === targetId) return;
    const src = registry.get(sourceId);
    const tgt = registry.get(targetId);
    if (!src || !tgt) return;

    const forwardKey = `${sourceId}|${targetId}|${relationshipType}`;
    const reverseKey = `${targetId}|${sourceId}|${relationshipType}`;
    if (dedupeKeys.has(forwardKey)) return;
    if (directionality === 'bidirectional' && dedupeKeys.has(reverseKey)) return;

    dedupeKeys.add(forwardKey);
    rels.push({
      id: `AO-REL-SYS-${String(seq++).padStart(4, '0')}`,
      sourceRecordId: sourceId,
      sourceRecordType: src.recordType,
      targetRecordId: targetId,
      targetRecordType: tgt.recordType,
      relationshipType,
      directionality,
      description,
      sourceReference,
      verificationStatus: 'verified',
      approvalStatus: 'approved',
      isSystemDerived: true,
      createdDate: '2026-01-15',
      lastUpdatedDate: '2026-02-01',
    });
  };

  // A. Volume <-> Related Volumes
  for (const vol of ARTOPEDIA_VOLUMES_CONFIG) {
    for (const relVolId of vol.relatedVolumeIds) {
      const targetVol = registry.get(relVolId);
      if (targetVol) {
        pushUnique(
          vol.id,
          relVolId,
          'related-to',
          'bidirectional',
          `Cross-volume editorial connection between ${vol.title} and ${targetVol.title}.`,
          'Artopedia 15-Volume Master Architecture'
        );
      }
    }
  }

  // B. Discipline Hierarchy & Canonical Cross-Discipline Links (L2–L6)
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    // Primary volume membership
    pushUnique(
      disc.id,
      disc.primaryVolumeId,
      'part-of',
      'directional',
      `${disc.title} is formally classified under ${registry.get(disc.primaryVolumeId)?.title || disc.primaryVolumeId}.`,
      'Artopedia Global Art Discipline Classification System'
    );

    // Parent -> Child hierarchy
    if (disc.parentId) {
      const parent = getDisciplineById(disc.parentId);
      if (parent) {
        pushUnique(
          disc.id,
          parent.id,
          'sub-discipline-of',
          'directional',
          `${disc.title} (${disc.level}) is classified under ${parent.title} (${parent.level}).`,
          'Artopedia L1–L6 Taxonomy'
        );
      }
    }

    // Related volumes (cross-volume references)
    for (const relVolId of disc.relatedVolumeIds) {
      if (relVolId !== disc.primaryVolumeId) {
        pushUnique(
          disc.id,
          relVolId,
          'related-to',
          'bidirectional',
          `${disc.title} maintains a canonical cross-volume connection with ${registry.get(relVolId)?.title || relVolId}.`,
          'Artopedia Cross-Volume Reference Index'
        );
      }
    }

    // Verified peer/related disciplines
    for (const relDiscId of disc.relatedDisciplineIds) {
      const relDisc = getDisciplineById(relDiscId);
      if (relDisc) {
        const relType: RelationshipType =
          relDisc.entityKind === 'technique' ? 'uses-technique' : 'related-to';
        const dir: RelationshipDirectionality =
          relType === 'uses-technique' ? 'directional' : 'bidirectional';
        pushUnique(
          disc.id,
          relDiscId,
          relType,
          dir,
          relType === 'uses-technique'
            ? `${disc.title} references the documented technique ${relDisc.title}.`
            : `Canonical cross-reference connecting ${disc.title} and ${relDisc.title}.`,
          'Artopedia Global Art Discipline Classification System'
        );
      }
    }
  }

  // C. Academic Articles -> Linked Volume, Parent Discipline, Sub-discipline, Associated Art Forms
  const articleBySlug = new Map<string, ArtopediaAcademicArticle>(
    ARTOPEDIA_ACADEMIC_ARTICLES.map((a) => [a.slug, a])
  );
  for (const article of ARTOPEDIA_ACADEMIC_ARTICLES) {
    pushUnique(
      article.id,
      article.volumeId,
      'part-of',
      'directional',
      `Indexed within ${registry.get(article.volumeId)?.title || article.volumeId}.`,
      'Artopedia Academic Article Registry'
    );
    pushUnique(
      article.id,
      article.parentDisciplineId,
      'related-to',
      'bidirectional',
      `Primary discipline scope for this encyclopedia entry.`,
      'Artopedia Academic Article Registry'
    );
    if (article.subDisciplineId) {
      pushUnique(
        article.id,
        article.subDisciplineId,
        'sub-discipline-of',
        'directional',
        `Focused sub-discipline alignment within the Artopedia taxonomy.`,
        'Artopedia Academic Article Registry'
      );
    }
    for (const artFormId of article.associatedArtFormIds) {
      pushUnique(
        article.id,
        artFormId,
        'related-to',
        'bidirectional',
        `Associated art form linked directly in the article metadata.`,
        'Artopedia Academic Article Registry'
      );
    }
    for (const relSlug of article.relatedArticleSlugs) {
      const relArticle = articleBySlug.get(relSlug);
      if (relArticle) {
        pushUnique(
          article.id,
          relArticle.id,
          'related-to',
          'bidirectional',
          `Cross-referenced academic encyclopedia dossier.`,
          'Artopedia Editorial Cross-Reference'
        );
      }
    }
  }

  CACHED_SYSTEM_RELATIONSHIPS = rels;
  return rels;
};

// ============================================================================
// EDITOR-MANAGED RELATIONSHIPS STORE (PERSISTED IN LOCALSTORAGE)
// ============================================================================

export const loadEditorRelationships = (): ArtopediaRelationship[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(EDITOR_RELATIONSHIPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ArtopediaRelationship[]) : [];
  } catch {
    return [];
  }
};

export const saveEditorRelationships = (rels: ArtopediaRelationship[]): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EDITOR_RELATIONSHIPS_STORAGE_KEY, JSON.stringify(rels));
  } catch {
    // ignore restricted storage failures
  }
};

export const getAllRelationships = (): ArtopediaRelationship[] => {
  const sys = getSystemDerivedRelationships();
  const editor = loadEditorRelationships();
  return [...editor, ...sys];
};

/**
 * Integrity & Circular-Hierarchy Validation (Requirement 7 & 9):
 * - Prevents self-referencing relationships
 * - Prevents invalid references to missing records
 * - Prevents duplicate relationships (including symmetric duplicates on bidirectional links)
 * - Prevents circular loops in hierarchical relationships (`part-of`, `sub-discipline-of`)
 */
export const validateRelationshipCandidate = (
  candidate: {
    id?: string;
    sourceRecordId: string;
    targetRecordId: string;
    relationshipType: RelationshipType;
    directionality: RelationshipDirectionality;
    description: string;
  },
  existingRelationships: ArtopediaRelationship[]
): RelationshipValidationResult => {
  const errors: string[] = [];
  const registry = getKnowledgeNodeRegistry();

  if (!candidate.sourceRecordId || !registry.has(candidate.sourceRecordId)) {
    errors.push('Select a valid existing source record from the Artopedia registry.');
  }
  if (!candidate.targetRecordId || !registry.has(candidate.targetRecordId)) {
    errors.push('Select a valid existing target record from the Artopedia registry.');
  }
  if (
    candidate.sourceRecordId &&
    candidate.targetRecordId &&
    candidate.sourceRecordId === candidate.targetRecordId
  ) {
    errors.push('Self-referencing relationships are not permitted (source and target must differ).');
  }
  if (!candidate.description || candidate.description.trim().length < 8) {
    errors.push('Provide a brief relationship explanation (at least 8 characters).');
  }

  // Duplicate check
  const duplicate = existingRelationships.find((r) => {
    if (candidate.id && r.id === candidate.id) return false;
    const sameExact =
      r.sourceRecordId === candidate.sourceRecordId &&
      r.targetRecordId === candidate.targetRecordId &&
      r.relationshipType === candidate.relationshipType;
    const sameSymmetric =
      (r.directionality === 'bidirectional' || candidate.directionality === 'bidirectional') &&
      r.sourceRecordId === candidate.targetRecordId &&
      r.targetRecordId === candidate.sourceRecordId &&
      r.relationshipType === candidate.relationshipType;
    return sameExact || sameSymmetric;
  });
  if (duplicate) {
    errors.push(
      `Duplicate relationship detected (${duplicate.id} already links these two records with "${RELATIONSHIP_TYPE_MAP[candidate.relationshipType].label}").`
    );
  }

  // Circular hierarchy loop detection for `part-of` and `sub-discipline-of`
  if (
    RELATIONSHIP_TYPE_MAP[candidate.relationshipType]?.isHierarchical &&
    candidate.sourceRecordId &&
    candidate.targetRecordId &&
    candidate.sourceRecordId !== candidate.targetRecordId
  ) {
    const parentAdj = new Map<string, string[]>();
    for (const r of existingRelationships) {
      if (candidate.id && r.id === candidate.id) continue;
      if (r.approvalStatus === 'rejected') continue;
      if (!RELATIONSHIP_TYPE_MAP[r.relationshipType]?.isHierarchical) continue;
      const list = parentAdj.get(r.sourceRecordId) || [];
      list.push(r.targetRecordId);
      parentAdj.set(r.sourceRecordId, list);
    }

    // BFS starting from targetRecordId upward; if we reach sourceRecordId, adding source -> target creates a cycle
    const visited = new Set<string>([candidate.targetRecordId]);
    const queue = [candidate.targetRecordId];
    let createsCycle = false;
    while (queue.length > 0) {
      const curr = queue.shift()!;
      const parents = parentAdj.get(curr) || [];
      for (const p of parents) {
        if (p === candidate.sourceRecordId) {
          createsCycle = true;
          break;
        }
        if (!visited.has(p)) {
          visited.add(p);
          queue.push(p);
        }
      }
      if (createsCycle) break;
    }

    if (createsCycle) {
      errors.push(
        'Adding this hierarchical link would create a circular breadcrumb loop. Use a non-hierarchical relationship such as "Related to" instead.'
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
};

// ============================================================================
// CONTEXTUAL RELATED KNOWLEDGE RESOLUTION & GROUPING (8 SECTIONS A–H)
// ============================================================================

const mapNodeToGroupKey = (
  node: KnowledgeNodeRecord,
  relType: RelationshipType
): RelatedKnowledgeGroupKey => {
  if (node.recordType === 'academic-article') return 'related-academic-articles';
  if (node.recordType === 'technique' || relType === 'uses-technique') {
    return 'techniques-methodologies';
  }
  if (
    node.recordType === 'country-region' ||
    node.recordType === 'cultural-tradition' ||
    relType === 'practised-in' ||
    relType === 'originated-in' ||
    relType === 'associated-with-cultural-tradition'
  ) {
    return 'countries-cultural-traditions';
  }
  if (node.recordType === 'artist-master' || relType === 'practised-by-artist') {
    return 'artists-masters';
  }
  if (
    node.recordType === 'material-instrument' ||
    relType === 'uses-material' ||
    relType === 'uses-instrument'
  ) {
    return 'instruments-materials';
  }
  if (
    node.recordType === 'historical-period' ||
    relType === 'associated-with-historical-period' ||
    relType === 'historically-connected-to' ||
    relType === 'influenced-by' ||
    relType === 'developed-from'
  ) {
    return 'historical-context';
  }
  if (node.recordType === 'art-form' || node.recordType === 'style-movement') {
    return 'related-art-forms';
  }
  return 'related-disciplines';
};

/**
 * Retrieve all approved, valid connections for a given record ID.
 * Strictly filters out unapproved relationships and unpublished/invalid targets.
 * Optionally traverses 1 hop through an article's primary discipline so article pages
 * automatically inherit verified connections of their core discipline without duplicating records.
 */
export const getApprovedConnectionsForRecord = (
  recordId: string,
  options: {
    includeSiblingDisciplineLinks?: boolean;
    allowPreviewArticles?: boolean;
  } = {}
): ResolvedKnowledgeConnection[] => {
  const { includeSiblingDisciplineLinks = true, allowPreviewArticles = false } = options;
  const registry = getKnowledgeNodeRegistry();
  const allRels = getAllRelationships();

  const resolved: ResolvedKnowledgeConnection[] = [];
  const seenTargetIds = new Set<string>([recordId]);

  const collectForId = (sourceId: string) => {
    for (const rel of allRels) {
      if (rel.approvalStatus !== 'approved') continue;

      let otherId: string | null = null;
      let isIncoming = false;
      let displayLabel = RELATIONSHIP_TYPE_MAP[rel.relationshipType].label;

      if (rel.sourceRecordId === sourceId) {
        otherId = rel.targetRecordId;
        isIncoming = false;
      } else if (rel.targetRecordId === sourceId) {
        otherId = rel.sourceRecordId;
        isIncoming = true;
        displayLabel = RELATIONSHIP_TYPE_MAP[rel.relationshipType].inverseLabel;
      }

      if (!otherId || seenTargetIds.has(otherId)) continue;
      const targetNode = registry.get(otherId);
      if (!targetNode) continue;

      // Enforce public approval gate on target records
      if (!targetNode.isPubliclyApproved && !allowPreviewArticles) continue;

      seenTargetIds.add(otherId);
      resolved.push({
        relationshipId: rel.id,
        relationshipType: rel.relationshipType,
        relationshipLabel: displayLabel,
        directionality: rel.directionality,
        isIncoming,
        description: rel.description,
        sourceReference: rel.sourceReference,
        verificationStatus: rel.verificationStatus,
        approvalStatus: rel.approvalStatus,
        node: targetNode,
      });
    }
  };

  collectForId(recordId);

  // If viewing an Academic Article, also surface verified connections attached directly to its
  // parent discipline and sub-discipline (without inventing anything new!)
  if (includeSiblingDisciplineLinks) {
    const article = ARTOPEDIA_ACADEMIC_ARTICLES.find((a) => a.id === recordId);
    if (article) {
      collectForId(article.parentDisciplineId);
      if (article.subDisciplineId) {
        collectForId(article.subDisciplineId);
      }
      for (const artFormId of article.associatedArtFormIds.slice(0, 3)) {
        collectForId(artFormId);
      }
    }
  }

  return resolved;
};

/**
 * Organise approved connections into the 8 canonical sections (A–H),
 * returning ONLY groups that contain verified, approved records.
 */
export const getGroupedRelatedKnowledge = (
  recordId: string,
  options: {
    includeSiblingDisciplineLinks?: boolean;
    allowPreviewArticles?: boolean;
  } = {}
): GroupedRelatedKnowledge[] => {
  const connections = getApprovedConnectionsForRecord(recordId, options);
  const bucketMap = new Map<RelatedKnowledgeGroupKey, ResolvedKnowledgeConnection[]>();

  for (const conn of connections) {
    const groupKey = mapNodeToGroupKey(conn.node, conn.relationshipType);
    const list = bucketMap.get(groupKey) || [];
    list.push(conn);
    bucketMap.set(groupKey, list);
  }

  return RELATED_KNOWLEDGE_GROUPS.map((group) => ({
    group,
    connections: bucketMap.get(group.key) || [],
  })).filter((entry) => entry.connections.length > 0);
};

/**
 * Progressive Knowledge Map graph builder (Requirement 6 & 9):
 * - Starts with center node + up to `maxDirectNodes` direct approved connections
 * - Expands 2nd-hop approved nodes only for node IDs in `expandedNodeIds`
 * - Avoids displaying hundreds of nodes simultaneously
 */
export const buildKnowledgeMapGraph = (
  centerRecordId: string,
  expandedNodeIds: string[] = [],
  maxDirectNodes = 12
): KnowledgeMapGraph | null => {
  const registry = getKnowledgeNodeRegistry();
  const center = registry.get(centerRecordId);
  if (!center) return null;

  const directConnections = getApprovedConnectionsForRecord(centerRecordId, {
    includeSiblingDisciplineLinks: true,
    allowPreviewArticles: false,
  });

  const nodesMap = new Map<string, KnowledgeMapNode>();
  const edges: KnowledgeMapEdge[] = [];
  const edgeKeys = new Set<string>();

  nodesMap.set(center.id, {
    record: center,
    hop: 0,
    canExpand: false,
  });

  const visibleDirect = directConnections.slice(0, maxDirectNodes);
  for (const conn of visibleDirect) {
    const secondHopCount = getApprovedConnectionsForRecord(conn.node.id, {
      includeSiblingDisciplineLinks: false,
      allowPreviewArticles: false,
    }).filter((c) => c.node.id !== center.id).length;

    nodesMap.set(conn.node.id, {
      record: conn.node,
      hop: 1,
      relationshipLabel: conn.relationshipLabel,
      directionality: conn.directionality,
      canExpand: secondHopCount > 0,
    });

    const eKey = `${center.id}|${conn.node.id}`;
    if (!edgeKeys.has(eKey)) {
      edgeKeys.add(eKey);
      edges.push({
        id: `${conn.relationshipId}-${center.id}-${conn.node.id}`,
        sourceId: center.id,
        targetId: conn.node.id,
        label: conn.relationshipLabel,
        directionality: conn.directionality,
      });
    }
  }

  // Progressive 2nd-hop expansion (capped cleanly at 4 additional nodes per expanded parent)
  for (const expId of expandedNodeIds) {
    if (!nodesMap.has(expId) || expId === center.id) continue;
    const secondaryConns = getApprovedConnectionsForRecord(expId, {
      includeSiblingDisciplineLinks: false,
      allowPreviewArticles: false,
    });
    let added = 0;
    for (const conn of secondaryConns) {
      if (nodesMap.size >= 24 || added >= 4) break;
      if (nodesMap.has(conn.node.id)) continue;

      nodesMap.set(conn.node.id, {
        record: conn.node,
        hop: 2,
        relationshipLabel: conn.relationshipLabel,
        directionality: conn.directionality,
        canExpand: false,
      });
      const eKey = `${expId}|${conn.node.id}`;
      if (!edgeKeys.has(eKey)) {
        edgeKeys.add(eKey);
        edges.push({
          id: `${conn.relationshipId}-${expId}-${conn.node.id}`,
          sourceId: expId,
          targetId: conn.node.id,
          label: conn.relationshipLabel,
          directionality: conn.directionality,
        });
      }
      added += 1;
    }
  }

  return {
    center,
    nodes: Array.from(nodesMap.values()),
    edges,
    totalApprovedDirectCount: directConnections.length,
  };
};

// ============================================================================
// AUTOMATIC RELATIONSHIP SUGGESTIONS FOR EDITORS (UNPUBLISHED UNTIL APPROVED)
// ============================================================================

export const loadDismissedSuggestionIds = (): string[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_SUGGESTIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

export const dismissSuggestionId = (suggestionId: string): string[] => {
  const existing = loadDismissedSuggestionIds();
  if (existing.includes(suggestionId)) return existing;
  const updated = [...existing, suggestionId];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DISMISSED_SUGGESTIONS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  }
  return updated;
};

/**
 * Generates deterministic, non-AI candidate relationship suggestions for editors
 * based purely on shared parent discipline, shared volume/tradition classification,
 * or explicit article keyword overlap.
 * Every suggestion remains unpublished until explicitly reviewed & approved by an editor.
 */
export const generateAutomaticRelationshipSuggestions = (
  limit = 14
): AutomaticRelationshipSuggestion[] => {
  const registry = getKnowledgeNodeRegistry();
  const existing = getAllRelationships();
  const dismissed = new Set(loadDismissedSuggestionIds());

  const existingPairSet = new Set<string>();
  for (const r of existing) {
    existingPairSet.add(`${r.sourceRecordId}|${r.targetRecordId}`);
    existingPairSet.add(`${r.targetRecordId}|${r.sourceRecordId}`);
  }

  const suggestions: AutomaticRelationshipSuggestion[] = [];
  const addedPairs = new Set<string>();

  const tryPush = (
    srcId: string,
    tgtId: string,
    relationshipType: RelationshipType,
    directionality: RelationshipDirectionality,
    rationale: string,
    signal: AutomaticRelationshipSuggestion['detectionSignal']
  ) => {
    if (suggestions.length >= limit) return;
    if (srcId === tgtId) return;
    const pairKey = [srcId, tgtId].sort().join('|');
    if (existingPairSet.has(`${srcId}|${tgtId}`) || addedPairs.has(pairKey)) return;

    const suggestionId = `SUG-${pairKey}-${relationshipType}`;
    if (dismissed.has(suggestionId)) return;

    const sourceRecord = registry.get(srcId);
    const targetRecord = registry.get(tgtId);
    if (!sourceRecord || !targetRecord) return;

    addedPairs.add(pairKey);
    suggestions.push({
      suggestionId,
      sourceRecord,
      targetRecord,
      relationshipType,
      directionality,
      rationale,
      detectionSignal: signal,
      verificationStatus: 'unverified-suggestion',
      approvalStatus: 'pending-review',
    });
  };

  // Signal 1: Sibling disciplines sharing the same parentId (not yet cross-linked)
  const byParent = new Map<string, DisciplineRecord[]>();
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    if (!disc.parentId) continue;
    const arr = byParent.get(disc.parentId) || [];
    arr.push(disc);
    byParent.set(disc.parentId, arr);
  }
  for (const [parentId, siblings] of byParent.entries()) {
    const parent = getDisciplineById(parentId);
    if (!parent || siblings.length < 2) continue;
    for (let i = 0; i < siblings.length - 1 && suggestions.length < Math.ceil(limit / 2); i += 1) {
      const a = siblings[i];
      const b = siblings[i + 1];
      tryPush(
        a.id,
        b.id,
        'related-to',
        'bidirectional',
        `Both records share the parent classification "${parent.title}" (${parent.id}).`,
        'shared-discipline'
      );
    }
  }

  // Signal 2: Explicit article keywords matching existing canonical discipline titles
  const discByLowerTitle = new Map<string, DisciplineRecord>(
    ALL_DISCIPLINE_RECORDS.map((d) => [d.title.toLowerCase(), d])
  );
  for (const article of ARTOPEDIA_ACADEMIC_ARTICLES) {
    for (const kw of article.keywords) {
      const match = discByLowerTitle.get(kw.trim().toLowerCase());
      if (match) {
        tryPush(
          article.id,
          match.id,
          match.entityKind === 'technique' ? 'uses-technique' : 'related-to',
          match.entityKind === 'technique' ? 'directional' : 'bidirectional',
          `Article "${article.title}" explicitly includes the tag "${kw}", matching canonical record ${match.title} (${match.id}).`,
          'article-tag-match'
        );
      }
    }
  }

  // Signal 3: Same-volume L2 disciplines sharing indigenous/folk or classical tradition scope
  const byVol = new Map<string, DisciplineRecord[]>();
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    if (disc.level !== 'L2') continue;
    const arr = byVol.get(disc.primaryVolumeId) || [];
    arr.push(disc);
    byVol.set(disc.primaryVolumeId, arr);
  }
  for (const [volId, list] of byVol.entries()) {
    if (suggestions.length >= limit) break;
    const volTitle = registry.get(volId)?.title || volId;
    for (let i = 0; i < list.length - 1 && suggestions.length < limit; i += 2) {
      const a = list[i];
      const b = list[i + 1];
      const sharedTrad = a.traditions.find((t) => b.traditions.includes(t));
      if (sharedTrad) {
        tryPush(
          a.id,
          b.id,
          'related-to',
          'bidirectional',
          `Both major disciplines belong to ${volTitle} and share the "${sharedTrad}" tradition classification.`,
          'shared-volume-tradition'
        );
      }
    }
  }

  return suggestions;
};

export const parseArtopediaRelationshipsRouteFromPath = (pathname: string): boolean => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();
  return clean === ARTOPEDIA_RELATIONSHIPS_BASE_PATH;
};
