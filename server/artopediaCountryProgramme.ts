/**
 * Artopedia – Global Encyclopedia of Arts
 * Global Country-Wise Arts & Cultural Heritage Documentation Programme (Prompt 19)
 *
 * Canonical Scope:
 *  - 195 Sovereign States from ARTOPEDIA_COUNTRIES (193 UN Member States + Holy See + State of Palestine).
 *  - 16 Non-UN / Associated / Dependent Geographic Entities remain strictly separate (AO-GEO-*).
 *
 * Operational Sequencing (Does NOT imply cultural hierarchy or superiority):
 *  - Batch A (Active Scope): Asia
 *  - Batch B (Queued): Africa
 *  - Batch C (Queued): Europe
 *  - Batch D (Queued): North America
 *  - Batch E (Queued): South America
 *  - Batch F (Queued): Oceania
 *
 * Scholarly Ethics & Anti-Fabrication Guarantees:
 *  - ZERO fabricated historical dates, artist biographies, URLs, ISBNs, DOIs, or citations.
 *  - ZERO auto-publishing of country dossiers or country art survey drafts.
 *  - ZERO exclusive attribution of shared transnational art traditions to a single nation.
 *  - Sacred/restricted traditional knowledge is blocked from public exposure without community permission.
 */

import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  type ArtopediaCountryRecord,
} from '../src/data/artopediaCountries.ts';
import {
  getBatchGroupForMacroRegion,
  getCountryMacroRegion,
} from '../src/data/artopediaResearchCoverage.ts';
import { ARTOPEDIA_VOLUMES_CORE } from '../src/data/artopediaVolumesCore.ts';
import {
  COUNTRY_BATCH_REGION_MAP,
  COUNTRY_MACRO_REGIONS,
  type CmsArticlePlan,
  type CmsArticleRecord,
  type CmsCountryBatchGroup,
  type CmsCountryMacroRegion,
  type CmsCountryMetadataOverride,
  type CmsCountryProgrammeStatusPayload,
  type CmsCountryRegionSummary,
  type CmsCountryResearchDossier,
  type CmsCountryResearchProgramStatus,
  type CmsCountryTraditionEntry,
  type CmsCountryVolumeScopeItem,
  type CmsInventoryGapSuggestion,
  type CmsPlannedSourceCategory,
  type CmsReferenceRecord,
  type CmsResearchBatchItemResult,
  type CmsResearchBatchJob,
  type CmsResearchRecord,
  type PublicCountryDossierSummary,
} from '../src/types/artopediaCmsTypes.ts';

function createCountryInventoryBlankDossier(subjectAndScope: string): CmsResearchRecord['dossier'] {
  return {
    subjectAndScope,
    executiveSummary: '',
    workingDefinition: '',
    historicalBackground: '',
    geographicCulturalContext: '',
    historicalTimeline: '',
    classificationAndVariations: '',
    importantTerminology: '',
    techniquesAndMethodologies: '',
    materialsAndInstruments: '',
    importantPractitioners: '',
    institutionsAndTraditions: '',
    professionalApplications: '',
    contemporaryDevelopments: '',
    relatedArtFormsSummary: '',
    conflictingInterpretations: '',
    researchLimitations: '',
    unresolvedResearchQuestions: '',
    supportingReferenceIds: [],
    expertCulturalValidationAreas: '',
    claimEvidence: [],
  };
}

export const COUNTRY_BATCH_CONFIGS: Array<{
  batchId: string;
  batchGroup: CmsCountryBatchGroup;
  macroRegion: CmsCountryMacroRegion;
  name: string;
  description: string;
}> = [
  {
    batchId: 'BATCH-CTY-A',
    batchGroup: 'A',
    macroRegion: 'Asia',
    name: 'Global Country Batch A — Asia',
    description:
      'Operational Batch A covering sovereign states in Asia across all 15 Artopedia volumes. Sequence reflects operational staging only and implies no cultural hierarchy.',
  },
  {
    batchId: 'BATCH-CTY-B',
    batchGroup: 'B',
    macroRegion: 'Africa',
    name: 'Global Country Batch B — Africa',
    description:
      'Operational Batch B covering sovereign states in Africa (pausable/resumable). Requires dedicated oral history & community cultural consultation governance.',
  },
  {
    batchId: 'BATCH-CTY-C',
    batchGroup: 'C',
    macroRegion: 'Europe',
    name: 'Global Country Batch C — Europe',
    description:
      'Operational Batch C covering sovereign states in Europe (pausable/resumable) across court, regional folk, architectural, performing, and contemporary ecosystems.',
  },
  {
    batchId: 'BATCH-CTY-D',
    batchGroup: 'D',
    macroRegion: 'North America',
    name: 'Global Country Batch D — North America',
    description:
      'Operational Batch D covering Northern America, Central America, and Caribbean sovereign states (pausable/resumable), including Indigenous and diasporic lineages.',
  },
  {
    batchId: 'BATCH-CTY-E',
    batchGroup: 'E',
    macroRegion: 'South America',
    name: 'Global Country Batch E — South America',
    description:
      'Operational Batch E covering sovereign states in South America (pausable/resumable), documenting Indigenous, Afro-descendant, Iberian-syncretic, and contemporary arts.',
  },
  {
    batchId: 'BATCH-CTY-F',
    batchGroup: 'F',
    macroRegion: 'Oceania',
    name: 'Global Country Batch F — Oceania',
    description:
      'Operational Batch F covering sovereign states in Oceania (pausable/resumable), with mandatory Indigenous and sacred knowledge consultation safeguards.',
  },
];

const COUNTRY_BY_ID = new Map<string, ArtopediaCountryRecord>(
  ARTOPEDIA_COUNTRIES.map((c) => [c.id, c])
);

const DEFAULT_COUNTRY_SOURCE_CATEGORIES: CmsPlannedSourceCategory[] = [
  'unesco_documentation',
  'national_archive',
  'government_cultural_institution',
  'museum_collection',
  'academic_book',
  'peer_reviewed_journal',
  'community_oral_history',
];

function createEmptyVolumeScopeMap(): Record<string, CmsCountryVolumeScopeItem> {
  const map: Record<string, CmsCountryVolumeScopeItem> = {};
  for (const v of ARTOPEDIA_VOLUMES_CORE) {
    map[v.id] = {
      volumeId: v.id,
      relevance: 'research_needed',
      identifiedTopics: [],
      dossierCoverageNote: '',
      articlePlanIds: [],
      publishedArticleIds: [],
    };
  }
  return map;
}

export function createCountryDossierScaffold(
  country: ArtopediaCountryRecord,
  existingOverride?: CmsCountryMetadataOverride,
  actorName = 'Artopedia Country Documentation Engine'
): CmsCountryResearchDossier {
  const now = new Date().toISOString();
  const macroRegion = getCountryMacroRegion(country);
  const batchGroup = getBatchGroupForMacroRegion(macroRegion);

  let initialStatus: CmsCountryResearchProgramStatus = 'not_started';
  if (existingOverride) {
    if (existingOverride.researchStatus === 'verified') {
      initialStatus = 'dossier_completed';
    } else if (
      existingOverride.researchStatus === 'in_progress' ||
      existingOverride.researchStatus === 'under_review'
    ) {
      initialStatus = 'research_in_progress';
    } else if ((existingOverride.associations || []).length > 0) {
      initialStatus = 'identified';
    }
  }

  return {
    countryId: country.id,
    iso2: country.iso2,
    iso3: country.iso3,
    commonName: country.commonName,
    officialName: country.officialName,
    macroRegion,
    unRegion: country.unRegion,
    subregion: country.subregion,
    batchGroup,
    researchStatus: initialStatus,
    approvalStatus: 'draft',
    requiresCulturalConsultation: false,
    culturalConsultationStatus: 'not_required',
    culturalConsultationNotes: '',
    sectionAOverview: {
      historicalSummary: '',
      geographicCulturalContext: existingOverride?.geographicDescription || country.geographicDescription,
      majorLanguagesNote: `Official and widely used languages indexed: ${country.languages.join(', ')}.`,
      culturalRegions: existingOverride?.culturalRegions ? [...existingOverride.culturalRegions] : [],
      ethnolinguisticCommunities: existingOverride?.culturalCommunities
        ? [...existingOverride.culturalCommunities]
        : [],
      diasporaAndTransnationalLinks: '',
    },
    sectionBArtisticHeritage: {
      classicalAndCourt: '',
      traditionalAndFolk: '',
      indigenousAndCommunity: '',
      religiousAndCeremonial: '',
      regionalProvincialVariations: '',
      contemporaryArtsEcosystem: '',
      contemporaryResearchedDate: '',
    },
    sectionCHistoricalDevelopment: {
      earliestEvidenceAndAntiquity: '',
      classicalAndMedievalEras: '',
      colonialModernTransitions: '',
      postIndependenceContemporary: '',
      chronologicalEvidenceNote:
        '[CITATION NEEDED — Chronological boundaries and historical periods require primary archaeological, archival, or peer-reviewed documentation.]',
    },
    sectionDDisciplines: createEmptyVolumeScopeMap(),
    sectionEPractitionersAndInstitutions: {
      historicalPractitioners: [],
      traditionalCommunityPractitioners: [],
      contemporaryPractitioners: [],
      museumsAndGalleries: [],
      academiesAndSchools: [],
      researchInstitutesAndArchives: [],
    },
    sectionFReferences: {
      supportingReferenceIds: [],
      preferredSourceCategories: [...DEFAULT_COUNTRY_SOURCE_CATEGORIES],
      citationAuditNote:
        '[CITATION NEEDED — Attach verified UNESCO, national ministry/archive, museum catalogue, peer-reviewed, or community-permitted sources before academic review.]',
    },
    traditionEntries: [],
    missingResearchAreas: [
      'Sections B–E historical, traditional, indigenous, and contemporary ecosystem evidence pending verified sources',
      'National museums, art academies, and archival bibliography verification needed',
    ],
    evidenceGaps: [
      '[CITATION NEEDED — No verified bibliographic references attached yet]',
    ],
    linkedArticleIds: [],
    linkedArticlePlanIds: [],
    lastResearchUpdate: existingOverride?.updatedAt || now,
    updatedBy: existingOverride?.updatedBy || actorName,
  };
}

/**
 * Links country dossier volumes, plans, and published articles strictly from real CMS records.
 */
export function syncCountryDossierLinksFromStore(
  dossier: CmsCountryResearchDossier,
  store: {
    researchRecords?: Record<string, CmsResearchRecord>;
    articles?: Record<string, CmsArticleRecord>;
    articlePlans?: Record<string, CmsArticlePlan>;
  }
): void {
  const articles = Object.values(store.articles || {});
  const plans = Object.values(store.articlePlans || {});
  const recs = Object.values(store.researchRecords || {});

  const linkedArts = articles.filter((a) => (a.countryIds || []).includes(dossier.countryId));
  const publishedArts = linkedArts.filter((a) => a.workflowStage === 'published');
  dossier.linkedArticleIds = linkedArts.map((a) => a.id);

  const countryRecs = recs.filter((r) =>
    (r.countryLinks || []).some((cl) => cl.countryId === dossier.countryId)
  );
  const countryRecIds = new Set(countryRecs.map((r) => r.id));
  const linkedPlans = plans.filter(
    (p) =>
      p.primaryResearchRecordId === `AO-RES-CTY-${dossier.iso3}` ||
      p.researchRecordIds.some((rid) => countryRecIds.has(rid))
  );
  dossier.linkedArticlePlanIds = linkedPlans.map((p) => p.id);

  for (const v of ARTOPEDIA_VOLUMES_CORE) {
    const slot =
      dossier.sectionDDisciplines[v.id] ||
      (dossier.sectionDDisciplines[v.id] = {
        volumeId: v.id,
        relevance: 'research_needed',
        identifiedTopics: [],
        dossierCoverageNote: '',
        articlePlanIds: [],
        publishedArticleIds: [],
      });

    const volRecs = countryRecs.filter(
      (r) => r.primaryVolumeId === v.id || (r.volumeIds || []).includes(v.id)
    );
    const volPlans = linkedPlans.filter((p) => p.primaryVolumeId === v.id);
    const volPubArts = publishedArts.filter((a) => a.volumeId === v.id);
    const volTraditions = (dossier.traditionEntries || []).filter(
      (t) => t.primaryVolumeId === v.id
    );

    const topics = new Set<string>(slot.identifiedTopics || []);
    for (const r of volRecs) topics.add(r.title);
    for (const t of volTraditions) topics.add(t.title);
    slot.identifiedTopics = Array.from(topics);
    slot.articlePlanIds = volPlans.map((p) => p.id);
    slot.publishedArticleIds = volPubArts.map((a) => a.id);

    if (volPubArts.length > 0 || volTraditions.some((t) => t.verificationStatus === 'verified')) {
      slot.relevance = 'documented';
    } else if (slot.relevance !== 'not_applicable') {
      slot.relevance = 'research_needed';
    }
  }

  if (publishedArts.length > 0) {
    dossier.researchStatus = 'published_content_available';
  } else if (linkedArts.length > 0 && dossier.researchStatus !== 'dossier_completed') {
    dossier.researchStatus = 'article_drafting';
  }
}

/**
 * Prepares ONE country inside its programme scope without fabricating sources or facts:
 *  - Upgrades dossier to at least `identified` (or `research_in_progress` if notes/traditions/associations exist).
 *  - Ensures a canonical `country_tradition` research inventory record (`AO-RES-CTY-<ISO3>`) exists (no duplicate).
 *  - Ensures a linked `country-art-survey` CmsArticlePlan (`PLAN-CTY-<ISO3>`) exists in the Article Production Engine.
 */
export function prepareSingleCountryResearchStep(
  store: {
    countryDossiers?: Record<string, CmsCountryResearchDossier>;
    countryOverrides?: Record<string, CmsCountryMetadataOverride>;
    researchRecords?: Record<string, CmsResearchRecord>;
    articlePlans?: Record<string, CmsArticlePlan>;
    articles?: Record<string, CmsArticleRecord>;
  },
  country: ArtopediaCountryRecord,
  actorName: string
): {
  dossier: CmsCountryResearchDossier;
  researchRecord: CmsResearchRecord;
  articlePlan: CmsArticlePlan;
  createdNewPlan: boolean;
} {
  if (!store.countryDossiers) store.countryDossiers = {};
  if (!store.researchRecords) store.researchRecords = {};
  if (!store.articlePlans) store.articlePlans = {};

  const now = new Date().toISOString();
  const dossier =
    store.countryDossiers[country.id] ||
    createCountryDossierScaffold(country, store.countryOverrides?.[country.id], actorName);

  if (dossier.researchStatus === 'not_started') {
    dossier.researchStatus = 'identified';
  }

  // Ensure canonical country inventory record in master researchRecords (strictly deduplicated by ID)
  const recId = `AO-RES-CTY-${country.iso3}`;
  let rec = store.researchRecords[recId];
  if (!rec) {
    rec = {
      id: recId,
      slug: `country-survey-${country.slug}`,
      title: `Arts & Cultural Heritage of ${country.commonName}`,
      alternativeNames: [country.officialName],
      regionalNames: [],
      transliterations: [],
      category: 'country_tradition',
      classificationLevel: 'L2',
      primaryVolumeId: 'artopedia-vol-14',
      volumeIds: ['artopedia-vol-14', 'artopedia-vol-01'],
      linkedDisciplineId: undefined,
      articleTypeTarget: 'country-art-survey',
      status: 'pending_research',
      priority: 1,
      priorityRationale: `Sovereign State Documentation Scope (${getCountryMacroRegion(country)}) — Prompt 19.`,
      sourceDiscoveryStatus: 'planned',
      plannedSourceCategories: [...DEFAULT_COUNTRY_SOURCE_CATEGORIES],
      documentedGaps: [
        'Primary national archive, UNESCO documentation, and scholarly bibliography compilation required.',
        'Cross-volume disciplinary mapping across all 15 Artopedia volumes pending verification.',
      ],
      researchDescription: `Comprehensive academic country documentation dossier for ${country.commonName} (${country.officialName}) spanning classical, historical, folk, indigenous, institutional, and contemporary creative ecosystems.`,
      researchQuestions: [
        `1. What verified historical periods, court/patronage lineages, and indigenous/folk traditions define artistic heritage in ${country.commonName}?`,
        `2. Which art traditions practised in ${country.commonName} are shared across neighbouring cultural zones versus originating locally?`,
        `3. Which museums, national academies, archives, and community custodians hold authoritative documentation?`,
      ].join('\n'),
      keywords: [country.commonName, country.iso3, country.subregion, 'country art survey'],
      regionalAssociations: [country.unRegion, country.subregion],
      culturalTraditionSummary: 'Pending scholarly dossier compilation and cultural consultation review.',
      historicalPeriodSummary: 'Chronological boundaries pending verified archaeological and textual references.',
      isPilotTopic: false,
      requiresCulturalValidation: dossier.requiresCulturalConsultation,
      restrictedSacredKnowledge: false,
      culturalEthics: {
        communityAttribution: 'Pending documented community attribution.',
        traditionalTerminology: 'Record indigenous and regional nomenclature faithfully.',
        provenanceNote: 'Do not conflate historical practice zones with contemporary political borders.',
        consultationRequired: true,
        publicationPermissionStatus: 'consultation_pending',
        isRestrictedSacred: false,
        communityReviewApproved: false,
      },
      aiAssistedOutlineUsed: false,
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
        relatedAcademicSubjects: ['Art History', 'Ethnomusicology', 'Anthropology of Art', 'Heritage Conservation'],
      },
      countryLinks: [
        {
          id: `CL-${country.iso3}-PRIMARY`,
          countryId: country.id,
          associationType: 'current_practice',
          culturalCommunity: 'National & regional communities (details pending research)',
          traditionNote: `${country.subregion} (${country.unRegion}) primary state scope`,
          verified: true,
        },
      ],
      referenceIds: [...dossier.sectionFReferences.supportingReferenceIds],
      dossier: createCountryInventoryBlankDossier(
        `Country-wise arts research dossier for ${country.commonName} (${country.id}). Strictly no fabricated dates or citations.`
      ),
      verification: {
        source: {
          sourcesCollected: false,
          primarySourcesIdentified: false,
          academicSourcesChecked: false,
          referencesVerified: false,
        },
        historical: {
          originClaimsVerified: false,
          datesChecked: false,
          attributionsReviewed: false,
          conflictingInterpretationsDocumented: false,
        },
        cultural: {
          communityTerminologyChecked: false,
          culturalContextReviewed: false,
          sensitiveKnowledgeIdentified: false,
          communityValidationCompleted: false,
        },
        editorial: {
          articleStructureChecked: false,
          technicalAccuracyReviewed: false,
          citationsCompleted: false,
          languageReviewed: false,
        },
      },
      qualityAssessment: {
        historicalAccuracy: 0,
        academicSourceQuality: 0,
        technicalCompleteness: 0,
        geographicCulturalCoverage: 0,
        culturalSensitivity: 0,
        classificationAccuracy: 0,
        editorialQuality: 0,
        weightedScore: 0,
        criticalFailures: {
          sourceIntegrityFailure: false,
          historicalAccuracyFailure: false,
          attributionFailure: false,
          culturalPermissionFailure: false,
        },
        reviewerNotes: 'Country documentation scaffold created; scholarly research pending.',
      },
      createdAt: now,
      updatedAt: now,
      updatedBy: actorName,
    } as CmsResearchRecord;
    store.researchRecords[recId] = rec;
  }

  // Ensure Article Production Engine Plan exists cleanly (1 plan per country survey, idempotent)
  const planId = `PLAN-CTY-${country.iso3}`;
  let plan = store.articlePlans[planId];
  let createdNewPlan = false;
  if (!plan) {
    createdNewPlan = true;
    plan = {
      id: planId,
      title: `Arts and Cultural Heritage of ${country.commonName}`,
      articleType: 'country-art-survey',
      primaryVolumeId: 'artopedia-vol-14',
      domainSlug: `country-${country.slug}`,
      primaryResearchRecordId: recId,
      researchRecordIds: [recId],
      readinessStage:
        dossier.sectionFReferences.supportingReferenceIds.length > 0
          ? 'dossier_preparation'
          : 'source_discovery_needed',
      researchObjective: `Compile a peer-reviewed academic survey documenting historical, classical, folk, indigenous, institutional, and contemporary artistic traditions of ${country.commonName}.`,
      scopeBoundaries: `Sovereign state record ${country.id} (${country.iso2}/${country.iso3}, ${country.subregion}). Separate historical cultural zones from modern state boundaries and attribute shared traditions cross-nationally without exclusive claims.`,
      keyResearchQuestions: [
        `What verified historical eras and patronage networks shaped visual, performing, literary, and spatial arts in ${country.commonName}?`,
        `How do regional, ethnolinguistic, folk, and indigenous lineages manifest across Artopedia Volumes 1–15?`,
        `Which sacred or community-restricted traditions require cultural consultation prior to public documentation?`,
      ],
      workingDefinitions: `${country.officialName} (${country.iso3}), UN Region: ${country.unRegion}, UN Subregion: ${country.subregion}.`,
      historicalPeriodCoverage: 'Pending verified primary & secondary chronological references.',
      geographicCoverage: `${country.commonName} (${country.capital}; cultural subregions & diaspora links).`,
      culturalCommunities: dossier.sectionAOverview.ethnolinguisticCommunities.join(', ') || 'Pending documented ethnolinguistic attribution.',
      classificationNotes: 'Cross-indexed with Country Research Dossier Sections A–F and Volumes 01–15.',
      relatedDisciplines: ['Visual & Fine Arts', 'Music & Sound', 'Dance', 'Theatre', 'Crafts', 'Architecture', 'Cultural & Indigenous Arts'],
      expectedDepth: '3,000–6,000 words',
      requiredSourceCategories: [...DEFAULT_COUNTRY_SOURCE_CATEGORIES],
      citationStyle: 'apa7',
      limitations: 'Zero claims or dates may be published prior to primary/peer-reviewed source verification.',
      specialistReviewRequirements: 'Requires Academic Review and, where community/indigenous traditions appear, Cultural Consultant clearance.',
      outlineSections: [
        { sectionKey: 'overview', sectionNumber: '01', title: 'Overview & Cultural Geography', include: true, plannedNotes: 'Factual geographic, linguistic, and demographic cultural framing.', targetWordCount: 400 },
        { sectionKey: 'historical-heritage', sectionNumber: '02', title: 'Historical Artistic Heritage & Chronology', include: true, plannedNotes: 'Earliest evidence through pre-modern, colonial/modern transitions.', targetWordCount: 900 },
        { sectionKey: 'major-traditions', sectionNumber: '03', title: 'Major Classical, Folk & Visual Art Traditions', include: true, plannedNotes: 'Verified fine arts, performing arts, literature, architecture, crafts.', targetWordCount: 1000 },
        { sectionKey: 'regional-indigenous', sectionNumber: '04', title: 'Regional, Indigenous & Community Arts', include: true, plannedNotes: 'Sub-national lineages, community attribution, cultural ethics gates.', targetWordCount: 800 },
        { sectionKey: 'contemporary', sectionNumber: '05', title: 'Contemporary Creative Ecosystem', include: true, plannedNotes: 'Clearly separated and explicitly date-stamped contemporary overview.', targetWordCount: 600 },
        { sectionKey: 'institutions-practitioners', sectionNumber: '06', title: 'Practitioners, Museums, Academies & Archives', include: true, plannedNotes: 'Verified institutions and documented historical/contemporary masters.', targetWordCount: 500 },
        { sectionKey: 'references-bibliography', sectionNumber: '07', title: 'References & Verified Bibliography', include: true, plannedNotes: 'Full APA 7th / Chicago citations tied to Reference Library IDs.', targetWordCount: 300 },
      ],
      createdAt: now,
      updatedAt: now,
      updatedBy: actorName,
    };
    store.articlePlans[planId] = plan;
  }

  dossier.lastResearchUpdate = now;
  dossier.updatedBy = actorName;
  syncCountryDossierLinksFromStore(dossier, store);
  store.countryDossiers[country.id] = dossier;

  return { dossier, researchRecord: rec, articlePlan: plan, createdNewPlan };
}

/**
 * Seeds non-destructively across all 195 countries and the 6 regional country batches.
 * Initializes Batch A (Asia) as active and prepares the initial 5 Asian pilot country dossiers
 * (never populating all 195 country dossiers in one execution).
 */
export function ensureCountryProgrammeSeeded(store: {
  countryDossiers?: Record<string, CmsCountryResearchDossier>;
  countryOverrides?: Record<string, CmsCountryMetadataOverride>;
  researchRecords?: Record<string, CmsResearchRecord>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  articlePlans?: Record<string, CmsArticlePlan>;
  articles?: Record<string, CmsArticleRecord>;
  countryBatchAInitializedAt?: string;
}): {
  dossiersSeeded: number;
  countryBatchesSeeded: number;
  batchAPreparedCount: number;
} {
  const now = new Date().toISOString();
  if (!store.countryDossiers) store.countryDossiers = {};
  if (!store.countryOverrides) store.countryOverrides = {};
  if (!store.researchRecords) store.researchRecords = {};
  if (!store.researchBatches) store.researchBatches = {};
  if (!store.articlePlans) store.articlePlans = {};
  if (!store.articles) store.articles = {};

  let dossiersSeeded = 0;
  for (const country of ARTOPEDIA_COUNTRIES) {
    if (!store.countryDossiers[country.id]) {
      store.countryDossiers[country.id] = createCountryDossierScaffold(
        country,
        store.countryOverrides[country.id]
      );
      dossiersSeeded++;
    } else {
      // Ensure structural consistency without clobbering editorial edits
      const d = store.countryDossiers[country.id];
      if (!d.sectionDDisciplines) d.sectionDDisciplines = createEmptyVolumeScopeMap();
      if (!d.traditionEntries) d.traditionEntries = [];
      if (!d.missingResearchAreas) d.missingResearchAreas = [];
      if (!d.evidenceGaps) d.evidenceGaps = [];
      syncCountryDossierLinksFromStore(d, store);
    }
  }

  let countryBatchesSeeded = 0;
  for (const cfg of COUNTRY_BATCH_CONFIGS) {
    const batchCountries = ARTOPEDIA_COUNTRIES.filter(
      (c) => getCountryMacroRegion(c) === cfg.macroRegion
    );
    const existingBatch = store.researchBatches[cfg.batchId];
    if (!existingBatch) {
      const results: CmsResearchBatchItemResult[] = batchCountries.map((c) => ({
        recordId: c.id,
        title: `${c.commonName} (${c.iso3})`,
        status: 'queued',
        mode: 'structured_scaffold',
        message: `Queued in ${cfg.name} (${c.subregion}).`,
      }));
      store.researchBatches[cfg.batchId] = {
        id: cfg.batchId,
        name: cfg.name,
        volumeId: 'artopedia-vol-14',
        batchKind: 'research_dossier',
        batchGroup: cfg.batchGroup === 'A' || cfg.batchGroup === 'B' || cfg.batchGroup === 'C' ? cfg.batchGroup : 'C',
        mode: 'structured_scaffold',
        status: cfg.batchGroup === 'A' ? 'in_progress' : 'planned',
        recordIds: batchCountries.map((c) => c.id),
        countryIds: batchCountries.map((c) => c.id),
        regionScope: cfg.macroRegion,
        requiredSourceCategories: [...DEFAULT_COUNTRY_SOURCE_CATEGORIES],
        dependencies: cfg.description,
        expectedDeliverables:
          'Structured Country Research Dossier (Sections A–F), 15-volume scope map, cultural consultation check, and Country Art Survey plan.',
        reviewRequirements:
          'Human source verification, Academic Review, and Cultural Consultant approval for indigenous/community traditions.',
        currentIndex: 0,
        results,
        createdBy: 'Artopedia Country Documentation Programme',
        createdAt: now,
        updatedAt: now,
      };
      countryBatchesSeeded++;
    }
  }

  // Prepare the initial controlled slice (first 5 Batch A Asia countries) only once
  let batchAPreparedCount = 0;
  if (!store.countryBatchAInitializedAt) {
    const batchA = store.researchBatches['BATCH-CTY-A'];
    if (batchA) {
      const initialLimit = Math.min(5, batchA.recordIds.length);
      for (let i = 0; i < initialLimit; i++) {
        const cid = batchA.recordIds[i];
        const country = COUNTRY_BY_ID.get(cid);
        if (!country) continue;
        prepareSingleCountryResearchStep(store, country, 'Batch A Initial Preparation');
        const resItem = batchA.results.find((r) => r.recordId === cid);
        if (resItem) {
          resItem.status = 'completed';
          resItem.processedAt = now;
          resItem.message = `Prepared initial Batch A structured dossier scaffold & country-art-survey plan (zero fabricated sources).`;
        }
        batchAPreparedCount++;
      }
      batchA.currentIndex = initialLimit;
      batchA.status = initialLimit >= batchA.recordIds.length ? 'completed' : 'in_progress';
      batchA.updatedAt = now;
      store.countryBatchAInitializedAt = now;
    }
  }

  return { dossiersSeeded, countryBatchesSeeded, batchAPreparedCount };
}

/**
 * Steps, pauses, resumes, or prepares a regional country batch (Batch A–F) deterministically.
 */
export function executeCountryBatchAction(
  store: {
    countryDossiers?: Record<string, CmsCountryResearchDossier>;
    countryOverrides?: Record<string, CmsCountryMetadataOverride>;
    researchRecords?: Record<string, CmsResearchRecord>;
    researchBatches?: Record<string, CmsResearchBatchJob>;
    articlePlans?: Record<string, CmsArticlePlan>;
    articles?: Record<string, CmsArticleRecord>;
  },
  batchId: string,
  action: 'step' | 'complete_batch' | 'pause' | 'resume' | 'prepare',
  actorName: string
): {
  batch: CmsResearchBatchJob;
  processedCountries: Array<{ countryId: string; commonName: string; status: string }>;
  remainingQueued: number;
} {
  if (!store.researchBatches || !store.researchBatches[batchId]) {
    throw new Error(`Country batch ${batchId} not found.`);
  }
  const batch = store.researchBatches[batchId];
  const now = new Date().toISOString();

  if (action === 'pause') {
    batch.status = 'paused';
    batch.pausedAt = now;
    batch.updatedAt = now;
    const remainingQueued = batch.results.filter((r) => r.status === 'queued').length;
    return { batch, processedCountries: [], remainingQueued };
  }

  if (action === 'resume' || action === 'prepare') {
    const remainingQueued = batch.results.filter((r) => r.status === 'queued').length;
    batch.status = remainingQueued === 0 ? 'completed' : 'in_progress';
    batch.pausedAt = undefined;
    batch.updatedAt = now;
    if (action === 'resume') {
      return { batch, processedCountries: [], remainingQueued };
    }
  }

  if (batch.status === 'paused') {
    throw new Error(`Batch ${batch.name} is paused. Resume it before stepping through countries.`);
  }

  const limit = action === 'complete_batch' ? batch.results.length : 1;
  const processedCountries: Array<{ countryId: string; commonName: string; status: string }> = [];

  for (const resItem of batch.results) {
    if (processedCountries.length >= limit) break;
    if (resItem.status !== 'queued') continue;

    const country = COUNTRY_BY_ID.get(resItem.recordId);
    if (!country) {
      resItem.status = 'error';
      resItem.message = 'Country ID missing from canonical 195-state register.';
      continue;
    }

    const { dossier } = prepareSingleCountryResearchStep(store, country, actorName);
    resItem.status = 'completed';
    resItem.processedAt = now;
    resItem.message = `Structured dossier scaffold & survey plan prepared by ${actorName}.`;
    processedCountries.push({
      countryId: country.id,
      commonName: country.commonName,
      status: dossier.researchStatus,
    });
  }

  const completedCount = batch.results.filter((r) => r.status === 'completed').length;
  const remainingQueued = batch.results.filter((r) => r.status === 'queued').length;
  batch.currentIndex = completedCount;
  batch.status = remainingQueued === 0 ? 'completed' : 'in_progress';
  batch.updatedAt = now;

  return { batch, processedCountries, remainingQueued };
}

export function computeCountryProgrammeStatus(store: {
  countryDossiers?: Record<string, CmsCountryResearchDossier>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  articles?: Record<string, CmsArticleRecord>;
}): CmsCountryProgrammeStatusPayload {
  const dossiers = store.countryDossiers || {};
  const batches = store.researchBatches || {};
  const articles = Object.values(store.articles || {});

  const unMembers = ARTOPEDIA_COUNTRIES.filter((c) => c.unStatus === 'un-member-state').length;
  const observers = ARTOPEDIA_COUNTRIES.filter((c) => c.unStatus === 'un-observer-state').length;

  let researchInitiated = 0;
  let dossiersCompleted = 0;
  let countriesWithArticleDrafts = 0;
  let countriesWithPublishedArticles = 0;
  let countriesRequiringFurtherResearch = 0;
  let awaitingCulturalConsultation = 0;
  let totalTraditionEntries = 0;

  const regionSummaries: CmsCountryRegionSummary[] = COUNTRY_MACRO_REGIONS.map((macroRegion) => {
    const batchCfg = COUNTRY_BATCH_CONFIGS.find((b) => b.macroRegion === macroRegion)!;
    const batch = batches[batchCfg.batchId];
    const regionCountries = ARTOPEDIA_COUNTRIES.filter(
      (c) => getCountryMacroRegion(c) === macroRegion
    );

    const summary: CmsCountryRegionSummary = {
      macroRegion,
      batchId: batchCfg.batchId,
      batchGroup: batchCfg.batchGroup,
      batchStatus: batch?.status || 'planned',
      totalCountries: regionCountries.length,
      notStarted: 0,
      identified: 0,
      researchInProgress: 0,
      dossierCompleted: 0,
      articleDrafting: 0,
      publishedContentAvailable: 0,
      furtherResearchRequired: 0,
      traditionEntriesCount: 0,
      publishedArticlesCount: 0,
    };

    for (const c of regionCountries) {
      const d = dossiers[c.id];
      const st: CmsCountryResearchProgramStatus = d?.researchStatus || 'not_started';
      if (st === 'not_started') summary.notStarted++;
      else if (st === 'identified') summary.identified++;
      else if (st === 'research_in_progress') summary.researchInProgress++;
      else if (st === 'dossier_completed') summary.dossierCompleted++;
      else if (st === 'article_drafting') summary.articleDrafting++;
      else if (st === 'published_content_available') summary.publishedContentAvailable++;
      else if (st === 'further_research_required') summary.furtherResearchRequired++;

      if (st !== 'not_started') researchInitiated++;
      if (
        st === 'dossier_completed' ||
        st === 'article_drafting' ||
        st === 'published_content_available' ||
        d?.approvalStatus === 'approved'
      ) {
        dossiersCompleted++;
      }

      const countryArts = articles.filter((a) => (a.countryIds || []).includes(c.id));
      const hasDraft = countryArts.some((a) => a.workflowStage !== 'published' && a.workflowStage !== 'archived');
      const pubCount = countryArts.filter((a) => a.workflowStage === 'published').length;
      if (hasDraft || st === 'article_drafting') countriesWithArticleDrafts++;
      if (pubCount > 0 || st === 'published_content_available') countriesWithPublishedArticles++;
      summary.publishedArticlesCount += pubCount;

      if (st === 'further_research_required' || (d?.missingResearchAreas?.length || 0) > 0) {
        countriesRequiringFurtherResearch++;
      }
      if (
        d?.culturalConsultationStatus === 'pending' ||
        d?.culturalConsultationStatus === 'restricted_hold' ||
        (d?.traditionEntries || []).some((t) => t.requiresCulturalConsultation && t.verificationStatus !== 'verified')
      ) {
        awaitingCulturalConsultation++;
      }
      const tradCount = d?.traditionEntries?.length || 0;
      summary.traditionEntriesCount += tradCount;
      totalTraditionEntries += tradCount;
    }

    return summary;
  });

  const volumeCoverageSummary = ARTOPEDIA_VOLUMES_CORE.map((v) => {
    let documentedCountriesCount = 0;
    let researchNeededCount = 0;
    for (const c of ARTOPEDIA_COUNTRIES) {
      const scope = dossiers[c.id]?.sectionDDisciplines?.[v.id];
      if (scope?.relevance === 'documented') documentedCountriesCount++;
      else if (scope?.relevance !== 'not_applicable') researchNeededCount++;
    }
    const publishedArticlesCount = articles.filter(
      (a) => a.volumeId === v.id && a.workflowStage === 'published' && (a.countryIds || []).length > 0
    ).length;

    return {
      volumeId: v.id,
      order: v.order,
      title: v.title,
      documentedCountriesCount,
      researchNeededCount,
      publishedArticlesCount,
    };
  });

  const batchList = COUNTRY_BATCH_CONFIGS.map((cfg) => {
    const b = batches[cfg.batchId];
    const completedCount = b ? b.results.filter((r) => r.status === 'completed').length : 0;
    const totalCount = b ? b.results.length : ARTOPEDIA_COUNTRIES.filter((c) => getCountryMacroRegion(c) === cfg.macroRegion).length;
    return {
      id: cfg.batchId,
      batchGroup: cfg.batchGroup,
      macroRegion: cfg.macroRegion,
      name: cfg.name,
      status: b?.status || 'planned',
      completedCount,
      totalCount,
    };
  });

  return {
    metrics: {
      totalCountries: ARTOPEDIA_COUNTRIES.length,
      unMemberStates: unMembers,
      observerStates: observers,
      separateGeographicEntities: ARTOPEDIA_GEOGRAPHIC_ENTITIES.length,
      researchInitiated,
      dossiersCompleted,
      countriesWithArticleDrafts,
      countriesWithPublishedArticles,
      countriesRequiringFurtherResearch,
      awaitingCulturalConsultation,
      totalTraditionEntries,
    },
    regionSummaries,
    volumeCoverageSummary,
    batches: batchList,
  };
}

/**
 * Builds strictly verified & culturally cleared country dossier summaries for public consumption.
 * Unapproved dossiers, restricted sacred traditions, and unverified references are NEVER leaked.
 */
export function buildPublicCountryOverlay(store: {
  countryDossiers?: Record<string, CmsCountryResearchDossier>;
  references?: Record<string, CmsReferenceRecord>;
}): Record<string, PublicCountryDossierSummary> {
  const result: Record<string, PublicCountryDossierSummary> = {};
  const dossiers = store.countryDossiers || {};
  const refs = store.references || {};

  for (const [countryId, d] of Object.entries(dossiers)) {
    if (d.approvalStatus !== 'approved') continue;
    if (d.culturalConsultationStatus === 'restricted_hold') continue;

    const safeTraditions = (d.traditionEntries || []).filter(
      (t) =>
        t.verificationStatus === 'verified' &&
        !t.restrictedSacredKnowledge &&
        t.communityPermissionStatus !== 'restricted_no_publish' &&
        t.communityPermissionStatus !== 'consultation_pending'
    );

    const verifiedRefIds = (d.sectionFReferences?.supportingReferenceIds || []).filter(
      (rid) => refs[rid]?.verificationStatus === 'verified'
    );

    result[countryId] = {
      countryId: d.countryId,
      researchStatus: d.researchStatus,
      approvalStatus: d.approvalStatus,
      lastResearchUpdate: d.lastResearchUpdate,
      sectionAOverview: d.sectionAOverview,
      sectionBArtisticHeritage: d.sectionBArtisticHeritage,
      sectionCHistoricalDevelopment: d.sectionCHistoricalDevelopment,
      sectionDDisciplines: d.sectionDDisciplines,
      sectionEPractitionersAndInstitutions: d.sectionEPractitionersAndInstitutions,
      traditionEntries: safeTraditions,
      supportingReferenceIds: verifiedRefIds,
    };
  }

  return result;
}

/**
 * Generates country research gap entries cleanly without duplication.
 */
export function detectCountryResearchGaps(
  store: {
    countryDossiers?: Record<string, CmsCountryResearchDossier>;
  },
  existingSuggestions: Record<string, CmsInventoryGapSuggestion>,
  now: string
): CmsInventoryGapSuggestion[] {
  const results: CmsInventoryGapSuggestion[] = [];
  const dossiers = store.countryDossiers || {};

  for (const cfg of COUNTRY_BATCH_CONFIGS) {
    const regCountries = ARTOPEDIA_COUNTRIES.filter((c) => getCountryMacroRegion(c) === cfg.macroRegion);
    const initiated = regCountries.filter((c) => {
      const st = dossiers[c.id]?.researchStatus;
      return st && st !== 'not_started';
    }).length;
    if (initiated < regCountries.length) {
      const id = `GAP-CTY-REG-${cfg.batchGroup}`;
      const prev = existingSuggestions[id];
      results.push({
        id,
        gapType: 'missing_country_links',
        severity: cfg.batchGroup === 'A' ? 'high' : 'low',
        volumeId: 'artopedia-vol-14',
        title: `Country Research Coverage — ${cfg.macroRegion} (${initiated}/${regCountries.length} initiated)`,
        description: `${regCountries.length - initiated} sovereign states in ${cfg.macroRegion} (Batch ${cfg.batchGroup}) are still at Not Started status awaiting structured source discovery.`,
        suggestedAction: `Execute Batch ${cfg.batchGroup} (${cfg.batchId}) incrementally in Coverage Map & Gaps or assign regional scholars.`,
        status: prev?.status || 'open',
        reviewerNote: prev?.reviewerNote,
        reviewedBy: prev?.reviewedBy,
        reviewedAt: prev?.reviewedAt,
        detectedAt: prev?.detectedAt || now,
      });
    }
  }

  return results;
}
