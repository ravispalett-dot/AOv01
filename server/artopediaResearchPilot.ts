/**
 * Global Academic Research & Content Population Programme Seed & Batch Helpers
 * for ArtistOcean's Artopedia – Global Encyclopedia of Arts.
 *
 * Strictly zero fabricated citations, zero invented historical dates, zero
 * fictional artist biographies, and zero unverified UNESCO/cultural claims.
 */

import {
  computeResearchQualityScore,
  type CmsResearchBatchItemResult,
  type CmsResearchDossier,
  type CmsResearchQualityAssessment,
  type CmsResearchRecord,
  type CmsResearchVerification,
  type CmsResearchVolumeProgramState,
} from '../src/types/artopediaCmsTypes.ts';

export const SEQUENTIAL_15_VOLUMES: Array<{
  volumeId: string;
  order: number;
  romanNumeral: string;
  title: string;
}> = [
  { volumeId: 'artopedia-vol-01', order: 1, romanNumeral: 'I', title: 'Visual & Fine Arts' },
  { volumeId: 'artopedia-vol-02', order: 2, romanNumeral: 'II', title: 'Music & Sound Arts' },
  { volumeId: 'artopedia-vol-03', order: 3, romanNumeral: 'III', title: 'Dance & Movement Arts' },
  { volumeId: 'artopedia-vol-04', order: 4, romanNumeral: 'IV', title: 'Theatre & Dramatic Arts' },
  { volumeId: 'artopedia-vol-05', order: 5, romanNumeral: 'V', title: 'Literature & Literary Arts' },
  { volumeId: 'artopedia-vol-06', order: 6, romanNumeral: 'VI', title: 'Photography & Imaging Arts' },
  { volumeId: 'artopedia-vol-07', order: 7, romanNumeral: 'VII', title: 'Film & Cinematic Arts' },
  { volumeId: 'artopedia-vol-08', order: 8, romanNumeral: 'VIII', title: 'Crafts & Artisan Arts' },
  { volumeId: 'artopedia-vol-09', order: 9, romanNumeral: 'IX', title: 'Fashion & Textile Arts' },
  { volumeId: 'artopedia-vol-10', order: 10, romanNumeral: 'X', title: 'Graphic & Communication Arts' },
  { volumeId: 'artopedia-vol-11', order: 11, romanNumeral: 'XI', title: 'Architecture & Spatial Arts' },
  { volumeId: 'artopedia-vol-12', order: 12, romanNumeral: 'XII', title: 'Digital & New Media Arts' },
  { volumeId: 'artopedia-vol-13', order: 13, romanNumeral: 'XIII', title: 'Applied & Decorative Arts' },
  { volumeId: 'artopedia-vol-14', order: 14, romanNumeral: 'XIV', title: 'Cultural, Folk & Indigenous Arts' },
  { volumeId: 'artopedia-vol-15', order: 15, romanNumeral: 'XV', title: 'Interdisciplinary & Emerging Arts' },
];

export const VOLUME_01_PILOT_DISCIPLINES: Array<{
  id: string;
  slug: string;
  title: string;
  linkedDisciplineId: string;
  extraVolumeIds: string[];
  articleTypeTarget: CmsResearchRecord['articleTypeTarget'];
  subDisciplines: string[];
  individualArtForms: string[];
  stylesAndMovements: string[];
  techniquesAndMethods: string[];
  materialsAndTools: string[];
  relatedAcademicSubjects: string[];
  scopePrompt: string;
  researchQuestions: string;
}> = [
  {
    id: 'AO-RES-VOL01-01',
    slug: 'painting',
    title: 'Painting',
    linkedDisciplineId: 'painting',
    extraVolumeIds: ['artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Traditional Painting', 'Contemporary Painting'],
    individualArtForms: ['Watercolour Painting', 'Oil Painting', 'Ink Wash Painting'],
    stylesAndMovements: ['Botanical Watercolour'],
    techniquesAndMethods: ['To be verified: pigment grounding, glazing, wet-on-wet, impasto'],
    materialsAndTools: ['To be verified: mineral/organic pigments, drying oils, aqueous binders, supports'],
    relatedAcademicSubjects: ['Art History', 'Conservation Science', 'Pigment Chemistry'],
    scopePrompt:
      'Initial Volume 01 research topic for Painting. Map sub-disciplines, global painting traditions, primary treatises, pigments/supports, and verified museum/academic sources before drafting.',
    researchQuestions:
      'Collect verified UNESCO/ICOM/museum conservation records and scholarly handbooks covering traditional and contemporary painting media across regions.',
  },
  {
    id: 'AO-RES-VOL01-02',
    slug: 'drawing',
    title: 'Drawing',
    linkedDisciplineId: 'drawing',
    extraVolumeIds: ['artopedia-vol-11'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Observational & Life Drawing', 'Architectural & Technical Drawing'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: linear hatching, tonal modelling, orthographic projection'],
    materialsAndTools: ['To be verified: graphite, charcoal, silverpoint, chalks, inks, rag paper'],
    relatedAcademicSubjects: ['Art History', 'Visual Perception', 'Architectural Drafting'],
    scopePrompt:
      'Initial Volume 01 research topic for Drawing. Investigate dry and wet linear drawing systems, academy curricula, and primary sketchbooks/treatises.',
    researchQuestions:
      'Document historical studio pedagogy, cross-disciplinary technical drawing links with Volume XI, and archival preservation standards.',
  },
  {
    id: 'AO-RES-VOL01-03',
    slug: 'sculpture',
    title: 'Sculpture',
    linkedDisciplineId: 'sculpture',
    extraVolumeIds: [],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Carved & Cast Sculpture', 'Spatial & Assemblage Sculpture'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: subtractive stone/wood carving, lost-wax casting, assemblage'],
    materialsAndTools: ['To be verified: marble, granite, timber, bronze, terracotta, chisels, kilns'],
    relatedAcademicSubjects: ['Archaeology', 'Metallurgy', 'Conservation & Heritage Studies'],
    scopePrompt:
      'Initial Volume 01 research topic for Sculpture. Cover subtractive, additive, foundry, and spatial assembly practices across documented regional traditions.',
    researchQuestions:
      'Identify primary foundry/workshop manuals, ICCROM stone/bronze conservation records, and indigenous carving protocols requiring cultural validation.',
  },
  {
    id: 'AO-RES-VOL01-04',
    slug: 'printmaking',
    title: 'Printmaking',
    linkedDisciplineId: 'printmaking',
    extraVolumeIds: ['artopedia-vol-10'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Relief Printmaking', 'Intaglio Printmaking'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: woodcut, linocut, etching, engraving, aquatint, drypoint, lithography'],
    materialsAndTools: ['To be verified: woodblocks, copper/zinc plates, burins, printing presses, oil-based inks'],
    relatedAcademicSubjects: ['Book History', 'Print Culture Studies', 'Chemistry of Etching'],
    scopePrompt:
      'Initial Volume 01 research topic for Printmaking. Research matrix-based editioned print traditions across East Asian, European, Latin American, and global workshops.',
    researchQuestions:
      'Verify earliest surviving dated woodblock impressions and establish clear taxonomy links with Volume X textile/graphic printing.',
  },
  {
    id: 'AO-RES-VOL01-05',
    slug: 'calligraphy',
    title: 'Calligraphy',
    linkedDisciplineId: 'calligraphy',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: brush modulation, reed pen nib cutting, script proportion'],
    materialsAndTools: ['To be verified: qalam/reed pens, animal-hair brushes, soot inks, sized paper, vellum'],
    relatedAcademicSubjects: ['Palaeography', 'Epigraphy', 'Philology', 'Manuscript Studies'],
    scopePrompt:
      'Initial Volume 01 research topic for Calligraphy. Survey codified script aesthetics across Arabic, East Asian, South Asian, Latin, and Ethiopian manuscript traditions.',
    researchQuestions:
      'Gather official UNESCO Intangible Cultural Heritage inventories where applicable (verify exact country inscriptions before citing) and museum manuscript catalogues.',
  },
  {
    id: 'AO-RES-VOL01-06',
    slug: 'mural-arts',
    title: 'Mural Arts',
    linkedDisciplineId: 'mural-arts',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: buon fresco, fresco secco, tempera on plaster, lime-wash wall painting'],
    materialsAndTools: ['To be verified: slaked lime plaster, earth pigments, natural binders, scaffolding'],
    relatedAcademicSubjects: ['Architectural Conservation', 'Cultural Heritage Management', 'Art History'],
    scopePrompt:
      'Initial Volume 01 research topic for Mural Arts. Examine rock-shelter, sacred, domestic vernacular, and civic architectural wall painting traditions.',
    researchQuestions:
      'Distinguish historical lime-plaster wall traditions from modern civic muralism and document ICCROM/UNESCO wall-painting conservation literature.',
  },
  {
    id: 'AO-RES-VOL01-07',
    slug: 'illustration',
    title: 'Illustration',
    linkedDisciplineId: 'illustration',
    extraVolumeIds: ['artopedia-vol-10'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: ['Botanical Illustration'],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: narrative composition, scientific specimen rendering, reproduction prep'],
    materialsAndTools: ['To be verified: dip pens, gouache, watercolour, scratchboard, archival paper'],
    relatedAcademicSubjects: ['Visual Communication', 'Botanical & Natural History', 'Publishing Studies'],
    scopePrompt:
      'Initial Volume 01 research topic for Illustration (canonical cross-volume record shared with Volume X). Research narrative, manuscript illumination, and scientific illustration lineages.',
    researchQuestions:
      'Confirm boundary criteria between fine art illustration (Volume I) and commercial/digital communication design (Volumes X & XII) without duplicating records.',
  },
  {
    id: 'AO-RES-VOL01-08',
    slug: 'installation-art',
    title: 'Installation Art',
    linkedDisciplineId: 'installation-art',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: site-specific spatial staging, architectural rigging, temporal documentation'],
    materialsAndTools: ['To be verified: architectural armatures, lighting instruments, multisensory objects'],
    relatedAcademicSubjects: ['Museum Studies', 'Spatial Theory', 'Time-Based Media Conservation'],
    scopePrompt:
      'Initial Volume 01 research topic for Installation Art. Investigate immersive three-dimensional gallery and site-responsive spatial environments.',
    researchQuestions:
      'Compile ICOM/museum conservation frameworks for ephemeral and re-installable spatial works alongside primary exhibition catalogues.',
  },
  {
    id: 'AO-RES-VOL01-09',
    slug: 'conceptual-art',
    title: 'Conceptual Art',
    linkedDisciplineId: 'conceptual-art',
    extraVolumeIds: ['artopedia-vol-15'],
    articleTypeTarget: 'historical-movement',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: ['Conceptual Art'],
    techniquesAndMethods: ['To be verified: instructional scores, linguistic propositions, archival documentation'],
    materialsAndTools: ['To be verified: text documentation, certificates of authenticity, photography, index cards'],
    relatedAcademicSubjects: ['Philosophy of Art', 'Aesthetics', 'Semiotics', 'Global Modernism'],
    scopePrompt:
      'Initial Volume 01 research topic for Conceptual Art. Document international conceptual movements beyond Western-only narratives using primary manifestos and scholarly monographs.',
    researchQuestions:
      'Include documented Asian, Latin American, Eastern European, and African conceptual practices supported by peer-reviewed museum and university research.',
  },
  {
    id: 'AO-RES-VOL01-10',
    slug: 'land-art',
    title: 'Land Art',
    linkedDisciplineId: 'land-art',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: earthwork shaping, natural erosion staging, aerial documentation'],
    materialsAndTools: ['To be verified: soil, stone, salt, water, botanical matter, surveying tools'],
    relatedAcademicSubjects: ['Environmental Aesthetics', 'Landscape Studies', 'Geomorphology'],
    scopePrompt:
      'Initial Volume 01 research topic for Land Art. Examine earthworks, site-integrated natural interventions, ecological stewardship debates, and documentation practices.',
    researchQuestions:
      'Document scholarly debates regarding environmental impact, land stewardship, and indigenous land-relationship distinctions.',
  },
  {
    id: 'AO-RES-VOL01-11',
    slug: 'public-art',
    title: 'Public Art',
    linkedDisciplineId: 'public-art',
    extraVolumeIds: ['artopedia-vol-11'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: civic commissioning, participatory co-design, weatherproof fabrication'],
    materialsAndTools: ['To be verified: architectural bronze, weathering steel, ceramic mosaic, mineral paints'],
    relatedAcademicSubjects: ['Urban Studies', 'Cultural Policy', 'Heritage Law'],
    scopePrompt:
      'Initial Volume 01 research topic for Public Art. Research monuments, civic commissions, community-engaged public works, and municipal cultural policy frameworks.',
    researchQuestions:
      'Collect municipal arts council guidelines, WIPO/public-space copyright considerations, and peer-reviewed urban cultural policy studies.',
  },
  {
    id: 'AO-RES-VOL01-12',
    slug: 'mixed-media-art',
    title: 'Mixed Media Art',
    linkedDisciplineId: 'mixed-media-art',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-12'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: collage, bricolage, encaustic-pigment layering, textile-paint assembly'],
    materialsAndTools: ['To be verified: archival adhesives, papers, found objects, textiles, mineral/synthetic binders'],
    relatedAcademicSubjects: ['Modern Art History', 'Materials Conservation'],
    scopePrompt:
      'Initial Volume 01 research topic for Mixed Media Art. Study cross-material studio synthesis, collage, assemblage, and structural conservation challenges.',
    researchQuestions:
      'Gather conservation research on mixed-material adhesion/aging and verify historical distinctions between collage, assemblage, and multimedia.',
  },
  {
    id: 'AO-RES-VOL01-13',
    slug: 'contemporary-fine-arts',
    title: 'Contemporary Fine Arts',
    linkedDisciplineId: 'contemporary-fine-arts',
    extraVolumeIds: ['artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: [],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['To be verified: expanded studio practice, research-based art, hybrid material-digital workflows'],
    materialsAndTools: ['To be verified: diverse physical, archival, and studio media'],
    relatedAcademicSubjects: ['Curatorial Studies', 'Biennale & Exhibition History', 'Global Art Criticism'],
    scopePrompt:
      'Initial Volume 01 research topic for Contemporary Fine Arts. Map post-1970 to present-day global studio, institutional, and biennale fine art discourse.',
    researchQuestions:
      'Ensure multi-continental geographic balance across Africa, Asia, Latin America, Oceania, Europe, and North America using verified curatorial & scholarly publications.',
  },
];

export function createBlankDossier(subjectAndScope = '', unresolvedResearchQuestions = ''): CmsResearchDossier {
  return {
    subjectAndScope,
    workingDefinition: '',
    historicalBackground: '',
    geographicCulturalContext: '',
    historicalTimeline: '',
    classificationAndVariations: '',
    importantTerminology: '',
    techniquesAndMethodologies: '',
    materialsAndInstruments: '',
    importantPractitioners: '',
    professionalApplications: '',
    contemporaryDevelopments: '',
    unresolvedResearchQuestions,
    supportingReferenceIds: [],
    expertCulturalValidationAreas: '',
    claimEvidence: [],
  };
}

export function createBlankVerification(): CmsResearchVerification {
  return {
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
  };
}

export function createBlankQualityAssessment(): CmsResearchQualityAssessment {
  const base = {
    historicalAccuracy: 0,
    academicSourceQuality: 0,
    technicalCompleteness: 0,
    geographicCulturalCoverage: 0,
    culturalSensitivity: 0,
    classificationAccuracy: 0,
    editorialQuality: 0,
  };
  return {
    ...base,
    weightedScore: computeResearchQualityScore(base),
    criticalFailures: {
      sourceIntegrityFailure: false,
      historicalAccuracyFailure: false,
      attributionFailure: false,
      culturalPermissionFailure: false,
    },
    reviewerNotes: '',
  };
}

export function hasQualityCriticalFailure(qa: CmsResearchQualityAssessment): boolean {
  const f = qa.criticalFailures;
  return Boolean(
    f.sourceIntegrityFailure ||
      f.historicalAccuracyFailure ||
      f.attributionFailure ||
      f.culturalPermissionFailure
  );
}

/**
 * Non-destructively initializes the 15-volume sequential research programme
 * (Volume 01 active) and seeds the 13 initial Volume 01 discipline research topics.
 * Never overwrites existing user-edited research records.
 */
export function ensureResearchProgrammeSeeded(store: {
  researchProgramVolumes?: Record<string, CmsResearchVolumeProgramState>;
  researchRecords?: Record<string, CmsResearchRecord>;
}): { volumesSeeded: number; pilotRecordsSeeded: number } {
  const now = new Date().toISOString();
  if (!store.researchProgramVolumes) {
    store.researchProgramVolumes = {};
  }
  if (!store.researchRecords) {
    store.researchRecords = {};
  }

  let volumesSeeded = 0;
  for (const vol of SEQUENTIAL_15_VOLUMES) {
    if (!store.researchProgramVolumes[vol.volumeId]) {
      store.researchProgramVolumes[vol.volumeId] = {
        volumeId: vol.volumeId,
        order: vol.order,
        romanNumeral: vol.romanNumeral,
        title: vol.title,
        programStatus: vol.order === 1 ? 'active' : 'queued',
        activatedAt: vol.order === 1 ? now : undefined,
        notes:
          vol.order === 1
            ? 'Active Pilot Volume: Visual & Fine Arts 13-discipline research programme.'
            : 'Queued sequentially pending Volume 01–' + String(vol.order - 1).padStart(2, '0') + ' milestones.',
      };
      volumesSeeded++;
    }
  }

  let pilotRecordsSeeded = 0;
  for (const seed of VOLUME_01_PILOT_DISCIPLINES) {
    const existingById = store.researchRecords[seed.id];
    const existingBySlugOrDisc = Object.values(store.researchRecords).find(
      (r) =>
        r.primaryVolumeId === 'artopedia-vol-01' &&
        (r.slug === seed.slug || r.linkedDisciplineId === seed.linkedDisciplineId)
    );
    if (!existingById && !existingBySlugOrDisc) {
      store.researchRecords[seed.id] = {
        id: seed.id,
        slug: seed.slug,
        title: seed.title,
        category: 'major_discipline',
        primaryVolumeId: 'artopedia-vol-01',
        volumeIds: ['artopedia-vol-01', ...seed.extraVolumeIds],
        linkedDisciplineId: seed.linkedDisciplineId,
        articleTypeTarget: seed.articleTypeTarget,
        status: 'research_planned',
        isPilotTopic: true,
        requiresCulturalValidation: seed.slug === 'calligraphy' || seed.slug === 'mural-arts' || seed.slug === 'sculpture',
        restrictedSacredKnowledge: false,
        aiAssistedOutlineUsed: false,
        inventoryBranches: {
          subDisciplines: [...seed.subDisciplines],
          individualArtForms: [...seed.individualArtForms],
          stylesAndMovements: [...seed.stylesAndMovements],
          techniquesAndMethods: [...seed.techniquesAndMethods],
          materialsAndTools: [...seed.materialsAndTools],
          historicalPeriods: ['Pending verified chronological source mapping'],
          regionalIndigenousPractices: ['Pending country-wise & community verification'],
          notablePractitioners: ['Pending primary & peer-reviewed biography verification'],
          professionalSpecialisations: [],
          relatedAcademicSubjects: [...seed.relatedAcademicSubjects],
        },
        countryLinks: [],
        referenceIds: [],
        dossier: createBlankDossier(seed.scopePrompt, seed.researchQuestions),
        verification: createBlankVerification(),
        qualityAssessment: createBlankQualityAssessment(),
        createdAt: now,
        updatedAt: now,
        updatedBy: 'Volume 01 Pilot Initialiser',
      };
      pilotRecordsSeeded++;
    }
  }

  return { volumesSeeded, pilotRecordsSeeded };
}

/**
 * Controlled single-item research batch processor.
 * Processes ONE research topic at a time, preserving full source provenance
 * and never fabricating citations or marking AI outlines as verified.
 */
export async function processSingleBatchRecord(
  record: CmsResearchRecord,
  mode: 'structured_scaffold' | 'ai_assisted_outline',
  actorName: string
): Promise<CmsResearchBatchItemResult> {
  const now = new Date().toISOString();

  if (mode === 'structured_scaffold') {
    if (!record.dossier.subjectAndScope.trim()) {
      record.dossier.subjectAndScope = `Structured research dossier scope for "${record.title}" (${record.category.replace(/_/g, ' ')}). Collect international organisational records (UNESCO/ICOM/ICCROM/WIPO), peer-reviewed literature, national archives, and primary documents before completing claims.`;
    }
    if (!record.dossier.unresolvedResearchQuestions.trim()) {
      record.dossier.unresolvedResearchQuestions = [
        `1. Verify earliest documented historical evidence and geographic origins for ${record.title}.`,
        `2. Establish clear distinction between country of origin, historical practice zones, and contemporary diaspora practice.`,
        `3. Identify primary manuscripts, studio manuals, or oral histories and check cultural sensitivity requirements.`,
      ].join('\n');
    }
    if (!record.dossier.expertCulturalValidationAreas.trim()) {
      record.dossier.expertCulturalValidationAreas =
        'Confirm regional terminology, community attribution, and whether any associated practices carry sacred or restricted knowledge protections.';
    }
    if (record.status === 'not_started' || record.status === 'research_planned') {
      record.status = record.referenceIds.length > 0 ? 'research_in_progress' : 'sources_collection';
    }
    record.updatedAt = now;
    record.updatedBy = actorName;

    return {
      recordId: record.id,
      title: record.title,
      status: 'completed',
      mode,
      message: `Prepared structured dossier research scaffold & verification checklist (status: ${record.status}). Zero fabricated facts or citations added.`,
      processedAt: now,
    };
  }

  // Optional AI-assisted outline mode (only when GEMINI_API_KEY is configured)
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      recordId: record.id,
      title: record.title,
      status: 'error',
      mode,
      message:
        'GEMINI_API_KEY is not configured in environment secrets. Switch batch mode to "Structured Research Scaffold" or configure GEMINI_API_KEY for optional AI outline assistance.',
      processedAt: now,
    };
  }

  try {
    const { GoogleGenAI } = await import('@google/genai');
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      `You are assisting an academic encyclopaedia researcher preparing a structured RESEARCH AGENDA (NOT a final article) for ArtistOcean Artopedia.`,
      `Subject: ${record.title}`,
      `Category: ${record.category}`,
      `STRICT ETHICS RULES:`,
      `- Do NOT fabricate citations, ISBNs, DOIs, URLs, years, or artist names.`,
      `- Do NOT claim UNESCO recognition unless explicitly verified elsewhere.`,
      `- Output concise JSON with keys: "researchQuestions" (array of 4 open scholarly questions), "searchTerms" (array of 5 archival/academic search descriptors), "validationAreas" (string explaining what human domain or cultural experts must verify).`,
    ].join('\n');

    const resp = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });

    const text = resp.text?.trim() || '{}';
    let parsed: { researchQuestions?: string[]; searchTerms?: string[]; validationAreas?: string } = {};
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { validationAreas: text.slice(0, 1200) };
    }

    const questionsText = Array.isArray(parsed.researchQuestions)
      ? parsed.researchQuestions.map((q, i) => `${i + 1}. ${String(q).trim()}`).join('\n')
      : '';
    const termsText = Array.isArray(parsed.searchTerms)
      ? `Recommended archival/academic descriptors: ${parsed.searchTerms.map(String).join(', ')}`
      : '';

    const combinedQuestions = [
      record.dossier.unresolvedResearchQuestions,
      '[AI-Assisted Research Agenda — Unverified, requires primary/academic source corroboration]',
      questionsText,
      termsText,
    ]
      .filter(Boolean)
      .join('\n\n');

    record.dossier.unresolvedResearchQuestions = combinedQuestions.slice(0, 12000);
    if (parsed.validationAreas) {
      record.dossier.expertCulturalValidationAreas = [
        record.dossier.expertCulturalValidationAreas,
        String(parsed.validationAreas),
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 4000);
    }
    record.aiAssistedOutlineUsed = true;
    if (record.status === 'not_started' || record.status === 'research_planned') {
      record.status = 'sources_collection';
    }
    record.updatedAt = now;
    record.updatedBy = actorName;

    return {
      recordId: record.id,
      title: record.title,
      status: 'completed',
      mode,
      message:
        'Generated unverified AI research questions & archival search descriptors (marked aiAssistedOutlineUsed=true; human source verification required).',
      processedAt: now,
    };
  } catch (err: any) {
    return {
      recordId: record.id,
      title: record.title,
      status: 'error',
      mode,
      message: err?.message || 'AI-assisted outline step failed.',
      processedAt: now,
    };
  }
}
