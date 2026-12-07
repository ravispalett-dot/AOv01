/**
 * Volume 01 – Visual & Fine Arts Academic Content Population Programme
 *
 * Implements Prompt 18 systematically across all 13 Volume 01 domains:
 *  - Batch A (Active Execution Scope): Painting, Drawing, Sculpture, Printmaking
 *  - Batch B (Queued): Calligraphy, Mural Arts, Illustration
 *  - Batch C (Queued): Installation Art, Conceptual Art, Land Art, Public Art, Mixed Media Art, Contemporary Fine Arts
 *
 * Scholarly Integrity Rules (Strictly Enforced):
 *  - ZERO fabricated facts, historical dates, authors, ISBNs, DOIs, or URLs.
 *  - ZERO auto-published articles (every draft remains below 'published' until human review & verified sources).
 *  - ZERO duplicate records across Volume 01 or companion Volumes V, VIII, X, XI, XII, XIV, XV.
 *  - Explicitly documents missing research, verification requirements, and cultural consultation holds.
 */

import { ALL_DISCIPLINE_RECORDS } from '../src/data/artopediaClassification.ts';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_ARTICLE_DEPTH_TARGETS,
  computeResearchQualityScore,
  normalizeResearchStatus,
  type CmsArticlePlan,
  type CmsArticleRecord,
  type CmsArticleSection,
  type CmsArticleType,
  type CmsClassificationLevel,
  type CmsInventoryCategory,
  type CmsInventoryGapSuggestion,
  type CmsKnowledgeRelationship,
  type CmsPlannedSourceCategory,
  type CmsReferenceRecord,
  type CmsResearchBatchItemResult,
  type CmsResearchBatchJob,
  type CmsResearchCountryLink,
  type CmsResearchRecord,
  type CountryArtAssociationType,
  type Volume01DomainSummary,
  type Volume01DuplicateReport,
  type Volume01ProgrammeStatusPayload,
} from '../src/types/artopediaCmsTypes.ts';

export interface Volume01DomainConfig {
  domainSlug: string;
  domainTitle: string;
  primaryRecordId: string;
  batchGroup: 'A' | 'B' | 'C';
  extraVolumeIds: string[];
  consultationRequired: boolean;
}

export const VOLUME_01_DOMAINS: Volume01DomainConfig[] = [
  // Batch A – Foundational Art Disciplines
  {
    domainSlug: 'painting',
    domainTitle: 'Painting',
    primaryRecordId: 'AO-RES-VOL01-01',
    batchGroup: 'A',
    extraVolumeIds: ['artopedia-vol-14'],
    consultationRequired: false,
  },
  {
    domainSlug: 'drawing',
    domainTitle: 'Drawing',
    primaryRecordId: 'AO-RES-VOL01-02',
    batchGroup: 'A',
    extraVolumeIds: ['artopedia-vol-10', 'artopedia-vol-11'],
    consultationRequired: false,
  },
  {
    domainSlug: 'sculpture',
    domainTitle: 'Sculpture',
    primaryRecordId: 'AO-RES-VOL01-03',
    batchGroup: 'A',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-14'],
    consultationRequired: true,
  },
  {
    domainSlug: 'printmaking',
    domainTitle: 'Printmaking',
    primaryRecordId: 'AO-RES-VOL01-04',
    batchGroup: 'A',
    extraVolumeIds: ['artopedia-vol-10'],
    consultationRequired: false,
  },

  // Batch B – Traditional & Related Visual Arts (Queued)
  {
    domainSlug: 'calligraphy',
    domainTitle: 'Calligraphy',
    primaryRecordId: 'AO-RES-VOL01-05',
    batchGroup: 'B',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10', 'artopedia-vol-14'],
    consultationRequired: true,
  },
  {
    domainSlug: 'mural-arts',
    domainTitle: 'Mural Arts',
    primaryRecordId: 'AO-RES-VOL01-06',
    batchGroup: 'B',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-14'],
    consultationRequired: true,
  },
  {
    domainSlug: 'illustration',
    domainTitle: 'Illustration',
    primaryRecordId: 'AO-RES-VOL01-07',
    batchGroup: 'B',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10'],
    consultationRequired: false,
  },

  // Batch C – Modern & Contemporary Practices (Queued)
  {
    domainSlug: 'installation-art',
    domainTitle: 'Installation Art',
    primaryRecordId: 'AO-RES-VOL01-08',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    consultationRequired: false,
  },
  {
    domainSlug: 'conceptual-art',
    domainTitle: 'Conceptual Art',
    primaryRecordId: 'AO-RES-VOL01-09',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-15'],
    consultationRequired: false,
  },
  {
    domainSlug: 'land-art',
    domainTitle: 'Land Art',
    primaryRecordId: 'AO-RES-VOL01-10',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    consultationRequired: true,
  },
  {
    domainSlug: 'public-art',
    domainTitle: 'Public Art',
    primaryRecordId: 'AO-RES-VOL01-11',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    consultationRequired: false,
  },
  {
    domainSlug: 'mixed-media-art',
    domainTitle: 'Mixed Media Art',
    primaryRecordId: 'AO-RES-VOL01-12',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-12'],
    consultationRequired: false,
  },
  {
    domainSlug: 'contemporary-fine-arts',
    domainTitle: 'Contemporary Fine Arts',
    primaryRecordId: 'AO-RES-VOL01-13',
    batchGroup: 'C',
    extraVolumeIds: ['artopedia-vol-12', 'artopedia-vol-15'],
    consultationRequired: false,
  },
];

const DOMAIN_BY_SLUG = new Map(VOLUME_01_DOMAINS.map((d) => [d.domainSlug, d]));

interface ExpandedVolume01Seed {
  id: string;
  slug: string;
  title: string;
  domainSlug: string;
  batchGroup: 'A' | 'B' | 'C';
  parentRecordId: string;
  linkedDisciplineId?: string;
  extraVolumeIds?: string[];
  category: CmsInventoryCategory;
  classificationLevel: CmsClassificationLevel;
  articleTypeTarget: CmsArticleType;
  priority: 1 | 2 | 3 | 4 | 5;
  alternativeNames?: string[];
  regionalNames?: string[];
  transliterations?: string[];
  researchDescription: string;
  techniquesAndMethods?: string[];
  materialsAndTools?: string[];
  regionalAssociations?: string[];
  relatedAcademicSubjects?: string[];
  documentedGaps: string[];
  consultationRequired?: boolean;
  isRestrictedSacred?: boolean;
  countrySeeds?: Array<{
    countryId: string;
    associationType: CountryArtAssociationType;
    culturalCommunity: string;
    traditionNote: string;
  }>;
  createInitialDraftInBatchA?: boolean;
}

const EXPANDED_VOLUME_01_SEEDS: ExpandedVolume01Seed[] = [
  // =========================================================================
  // DOMAIN 01: PAINTING (BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-01-SUB1',
    slug: 'traditional-painting',
    title: 'Traditional Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01',
    linkedDisciplineId: 'AO-DISC-01-01-01',
    extraVolumeIds: ['artopedia-vol-14'],
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 1,
    alternativeNames: ['Classical & Heritage Painting', 'Historical Studio Painting'],
    regionalNames: ['Paramparik Chitrakala (South Asia)', 'Guohua / Classical Ink & Mineral (China)'],
    researchDescription:
      'Pictorial practices rooted in inherited studio pigments, natural binders, religious or courtly canons, and transmitted workshop pedagogy (canonically shared with Volume XIV).',
    techniquesAndMethods: ['Mineral grinding', 'Gesso & lime priming', 'Layered glazing', 'Mineral pigment wash'],
    materialsAndTools: ['Earth pigments', 'Animal-skin glue', 'Egg tempera', 'Mineral azurite/malachite', 'Prepared wood & cloth'],
    relatedAcademicSubjects: ['Conservation Science', 'Historical Pigment Analysis'],
    documentedGaps: [
      'Cross-volume scope boundary with Volume XIV folk/indigenous painting needs finalized attribution policy',
      'Primary workshop treatises require verified bibliography entries',
    ],
    countrySeeds: [
      { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: 'Pan-regional atelier & temple traditions', traditionNote: 'Mineral/organic pigment mural and miniature manuscript treatises; verification pending.' },
      { countryId: 'AO-CTY-CHN', associationType: 'historical_practice', culturalCommunity: 'Court & literati workshops', traditionNote: 'Silk and paper ink/mineral canons; verification pending.' },
      { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Bottega guild workshops', traditionNote: 'Panel tempera and buon fresco workshop manuals; verification pending.' },
      { countryId: 'AO-CTY-ETH', associationType: 'historical_practice', culturalCommunity: 'Ecclesiastical & parchment painting ateliers', traditionNote: 'Liturgical manuscript and cloth painting traditions; verification pending.' },
    ],
  },
  {
    id: 'AO-RES-VOL01-01-SUB2',
    slug: 'contemporary-painting',
    title: 'Contemporary Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01',
    linkedDisciplineId: 'AO-DISC-01-01-02',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    alternativeNames: ['Expanded Field Painting', 'Post-Modern Pictorial Practice'],
    researchDescription:
      'Present-day painting exploring synthetic polymer media, non-traditional supports, abstraction, figuration, and transcultural visual discourse.',
    documentedGaps: ['Global biennale & curatorial exhibition bibliography requires verified museum catalogue citations'],
    countrySeeds: [
      { countryId: 'AO-CTY-NGA', associationType: 'current_practice', culturalCommunity: 'Contemporary Nigerian & Lagos art scenes', traditionNote: 'Post-independence and contemporary pictorial synthesis; verification pending.' },
      { countryId: 'AO-CTY-BRA', associationType: 'current_practice', culturalCommunity: 'Latin American geometric & figurative ateliers', traditionNote: 'Contemporary urban and concrete pictorial lineages; verification pending.' },
      { countryId: 'AO-CTY-DEU', associationType: 'current_practice', culturalCommunity: 'European academic & studio schools', traditionNote: 'Contemporary figurative and neo-expressionist ateliers; verification pending.' },
    ],
  },
  {
    id: 'AO-RES-VOL01-01-AF1',
    slug: 'oil-painting',
    title: 'Oil Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    linkedDisciplineId: 'AO-DISC-01-01-01-02',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    alternativeNames: ['Drying-Oil Painting', 'Peinture à l’huile'],
    researchDescription:
      'Painting art form utilizing pigments ground in drying vegetable oils (such as linseed, walnut, or poppyseed oil) over prepared wood panels, linen, cotton, or metal supports.',
    techniquesAndMethods: ['Fat-over-lean layering', 'Grisaille underpainting', 'Glazing', 'Alla prima / wet-on-wet', 'Impasto & scumbling'],
    materialsAndTools: ['Linseed & walnut oil', 'Mineral/synthetic pigments', 'Linen & oak panel supports', 'Hog-bristle & sable brushes', 'Palette knives'],
    relatedAcademicSubjects: ['Oil Chemistry & Drying Oxidation', 'Museum Paintings Conservation'],
    documentedGaps: [
      'Early Central Asian drying-oil mural scholarship (e.g. Bamiyan oil-binder conservation studies) requires verified peer-reviewed citation before publishing dates',
      'Conservation cracking/saponification research papers awaiting bibliographic attachment',
    ],
    countrySeeds: [
      { countryId: 'AO-CTY-AFG', associationType: 'historical_practice', culturalCommunity: 'Historical Silk Road cave muralists', traditionNote: 'Early documented walnut/poppy drying-oil binders reported in conservation literature; exact citation pending.' },
      { countryId: 'AO-CTY-NLD', associationType: 'historical_practice', culturalCommunity: 'Netherlandish panel workshops', traditionNote: 'Refinement of multi-layer translucent oil glazes on oak panel; citation pending.' },
      { countryId: 'AO-CTY-FRA', associationType: 'historical_practice', culturalCommunity: 'Plein-air & academic easel ateliers', traditionNote: 'Collapsible metal paint tubes and modern easel colour systems; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-01-AF2',
    slug: 'watercolour-painting',
    title: 'Watercolour Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    linkedDisciplineId: 'AO-DISC-01-01-01-01',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    alternativeNames: ['Aquarelle', 'Aqueous Transparent Painting'],
    researchDescription:
      'Aqueous painting form employing finely ground pigments suspended in water-soluble gum binders applied transparently onto sized cotton or rag paper.',
    techniquesAndMethods: ['Flat & graded washes', 'Wet-on-wet diffusion', 'Wet-on-dry glazing', 'Masking & lifting'],
    materialsAndTools: ['Gum arabic binder', 'Cold-press & hot-press cotton rag paper', 'Natural/synthetic hair wash brushes'],
    documentedGaps: [
      'Comparative paper-sizing chemistry across East Asian xuan paper and European cotton rag awaits scholarly source verification',
    ],
    countrySeeds: [
      { countryId: 'AO-CTY-GBR', associationType: 'historical_practice', culturalCommunity: 'Topographical & botanical watercolourists', traditionNote: '18th–19th-century pan-watercolour landscape and architectural washes; citation pending.' },
      { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: 'Bengal School wash ateliers', traditionNote: 'Synthesised aqueous wash techniques bridging East Asian and South Asian aesthetics; citation pending.' },
      { countryId: 'AO-CTY-JPN', associationType: 'current_practice', culturalCommunity: 'Aqueous ink-and-colour paper workshops', traditionNote: 'Transparent mineral-watercolour and sumi integration; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-01-AF3',
    slug: 'ink-wash-painting',
    title: 'Ink Wash Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    linkedDisciplineId: 'AO-DISC-01-01-01-03',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    alternativeNames: ['Monochrome Brush Painting', 'Literati Ink Painting'],
    regionalNames: ['Shuimohua (China)', 'Suibokuga / Sumi-e (Japan)', 'Sumukhwa (Korea)'],
    transliterations: ['Shuimohua', 'Suibokuga', 'Sumi-e', 'Sumukhwa'],
    researchDescription:
      'East Asian brush-and-carbon-ink art form cultivating tonal gradation, blank-space aesthetics, and calligraphic line unity on paper and silk.',
    techniquesAndMethods: ['Dry-brush texture strokes (cun)', 'Splashed ink (pomo)', 'Wet ink pooling'],
    materialsAndTools: ['Pine-soot & oil-soot inksticks', 'Inkstone (yan)', 'Bamboo & animal-hair brushes', 'Xuan & washi papers'],
    documentedGaps: ['Primary Tang/Song treatise translations require verified scholarly edition details'],
    countrySeeds: [
      { countryId: 'AO-CTY-CHN', associationType: 'country_of_origin', culturalCommunity: 'Literati & imperial academy lineages', traditionNote: 'Originating ink-wash canon (shuimohua) integrating calligraphy and landscape poetics; citation pending.' },
      { countryId: 'AO-CTY-JPN', associationType: 'historical_practice', culturalCommunity: 'Zen & Kano atelier lineages', traditionNote: 'Suibokuga and sumi-e developments; citation pending.' },
      { countryId: 'AO-CTY-KOR', associationType: 'historical_practice', culturalCommunity: 'Joseon literati traditions', traditionNote: 'Sumukhwa monochrome mountain-and-water canons; citation pending.' },
    ],
  },
  {
    id: 'AO-RES-VOL01-01-AF4',
    slug: 'tempera-painting',
    title: 'Tempera Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    alternativeNames: ['Egg Tempera', 'Emulsion Panel Painting'],
    researchDescription:
      'Fast-drying permanent painting medium binding dry pigments in natural emulsion binders such as egg yolk, casein, or size on rigid gessoed panels and parchment.',
    techniquesAndMethods: ['Linear cross-hatching', 'Verdaccio underpainting', 'Polished bole water-gilding'],
    materialsAndTools: ['Egg yolk emulsion', 'Chalk/gypsum gesso', 'Linen/poplar/olivewood panels'],
    documentedGaps: ['Primary Byzantine & Ethiopian liturgical tempera conservation studies awaiting bibliographic entry'],
    countrySeeds: [
      { countryId: 'AO-CTY-EGY', associationType: 'historical_practice', culturalCommunity: 'Fayum portrait & Coptic workshops', traditionNote: 'Early panel tempera & encaustic mummy portraiture traditions; citation pending.' },
      { countryId: 'AO-CTY-ETH', associationType: 'current_practice', culturalCommunity: 'Ethiopian Church & parchment artisans', traditionNote: 'Living plant-mineral tempera manuscript and icon traditions; cultural review advised.' },
      { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Medieval & Early Renaissance ateliers', traditionNote: 'Gilded panel egg tempera described in historic studio manuals; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-01-AF5',
    slug: 'fresco-painting',
    title: 'Fresco Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    extraVolumeIds: ['artopedia-vol-11'],
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    alternativeNames: ['Buon Fresco & Fresco Secco', 'Lime-Plaster Wall Painting'],
    researchDescription:
      'Wall painting process bonding earth and mineral pigments chemically into wet slaked lime plaster (buon fresco) or over dry plaster with organic binders (fresco secco).',
    techniquesAndMethods: ['Arriccio & intonaco plastering', 'Giornata scheduling', 'Sponging & sinopia underdrawing'],
    materialsAndTools: ['Aged slaked lime putty', 'Pozzolana/river sand', 'Alkali-resistant earth pigments'],
    documentedGaps: ['Distinction between Aegean, South Asian (Ajanta/Sigiriya), Mesoamerican, and Italian lime plaster chemistries needs ICCROM citations'],
    countrySeeds: [
      { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: 'Rock-cut monastery ateliers', traditionNote: 'Cave wall lime/clay tempera cycles across South Asia; citation pending.' },
      { countryId: 'AO-CTY-MEX', associationType: 'historical_practice', culturalCommunity: 'Pre-Hispanic stucco & 20th-c. muralists', traditionNote: 'Maya/Teotihuacan lime stucco painting and modern civic fresco; citation pending.' },
      { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Civic & ecclesiastical muralists', traditionNote: 'Codified buon fresco giornata techniques; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-01-AF6',
    slug: 'acrylic-painting',
    title: 'Acrylic Painting',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB2',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 3,
    alternativeNames: ['Synthetic Polymer Dispersion Painting'],
    researchDescription:
      'Modern fast-drying waterborne or solvent-borne painting art form suspending pigments in synthetic acrylic polymer emulsions.',
    documentedGaps: ['Australian Western Desert Papunya polymer transition & North American polymer chemistry conservation refs awaiting bibliography import'],
    countrySeeds: [
      { countryId: 'AO-CTY-USA', associationType: 'current_practice', culturalCommunity: 'Mid-20th-c. & contemporary studio painters', traditionNote: 'Post-war adoption of water-miscible polymer media; citation pending.' },
      { countryId: 'AO-CTY-AUS', associationType: 'current_practice', culturalCommunity: 'Aboriginal acrylic painting movements (cultural consultation required)', traditionNote: 'Modern synthesis adapting ancestral iconography to synthetic canvas media; community protocol applies.' },
    ],
    consultationRequired: true,
  },
  {
    id: 'AO-RES-VOL01-01-ST1',
    slug: 'botanical-watercolour',
    title: 'Botanical Watercolour',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-AF2',
    linkedDisciplineId: 'AO-DISC-01-01-01-01-01',
    category: 'style_movement',
    classificationLevel: 'L5',
    articleTypeTarget: 'artistic-style',
    priority: 3,
    researchDescription:
      'Precision observational watercolour tradition dedicated to natural morphological fidelity, leaf venation, and colour accuracy of flora.',
    documentedGaps: ['Kew Gardens / Calcutta Botanic Garden historical folio references require verified archive IDs'],
  },
  {
    id: 'AO-RES-VOL01-01-SP1',
    slug: 'botanical-illustration',
    title: 'Botanical Illustration',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-ST1',
    linkedDisciplineId: 'AO-DISC-01-01-01-01-01-01',
    extraVolumeIds: ['artopedia-vol-10'],
    category: 'technique_methodology',
    classificationLevel: 'L6',
    articleTypeTarget: 'technique-methodology',
    priority: 4,
    researchDescription:
      'Level 6 specialisation combining botanical taxonomy standards with translucent stipple and dry-brush watercolour techniques.',
    documentedGaps: ['Shared cross-reference with Domain 07 Illustration requires verified scientific illustration archive links'],
  },
  {
    id: 'AO-RES-VOL01-01-MAT1',
    slug: 'painting-pigments-binders-supports',
    title: 'Painting Pigments, Binders & Prepared Supports',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01',
    category: 'material_instrument_tool',
    classificationLevel: 'L5',
    articleTypeTarget: 'materials-instruments',
    priority: 3,
    researchDescription:
      'Material science and artisan preparation of inorganic earth/mineral pigments, organic lakes, oil/aqueous/emulsion binders, grounds, and woven or rigid supports.',
    documentedGaps: ['Standard conservation spectroscopy & pigment toxicity documentation sources pending attachment'],
  },
  {
    id: 'AO-RES-VOL01-01-TRAD1',
    slug: 'south-asian-miniature-scroll-painting',
    title: 'South Asian Miniature & Scroll Painting Traditions',
    domainSlug: 'painting',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-01-SUB1',
    extraVolumeIds: ['artopedia-vol-14'],
    category: 'regional_indigenous_practice',
    classificationLevel: 'L5',
    articleTypeTarget: 'cultural-tradition',
    priority: 3,
    regionalNames: ['Laghu-chitra', 'Pattachitra', 'Phad'],
    researchDescription:
      'Comparative study of South Asian manuscript miniature ateliers and living narrative scroll-painting communities across Rajasthan, Odisha, Bengal, Pahari hills, and the Deccan.',
    consultationRequired: true,
    documentedGaps: ['Community practitioner consultation and museum palm-leaf/paper manuscript citations pending'],
  },

  // =========================================================================
  // DOMAIN 02: DRAWING (BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-02-SUB1',
    slug: 'observational-life-drawing',
    title: 'Observational & Life Drawing',
    domainSlug: 'drawing',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-02',
    linkedDisciplineId: 'AO-DISC-01-02-01',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Direct perceptual drawing from live models, still-life arrangements, drapery, and natural form focusing on proportion, weight, and tonal volume.',
    documentedGaps: ['Historical academy life-drawing curricula outside Europe (e.g., colonial and post-colonial schools in Asia/Latin America) need verified sources'],
  },
  {
    id: 'AO-RES-VOL01-02-SUB2',
    slug: 'architectural-technical-drawing',
    title: 'Architectural & Technical Drawing',
    domainSlug: 'drawing',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-02',
    linkedDisciplineId: 'AO-DISC-01-02-02',
    extraVolumeIds: ['artopedia-vol-11'],
    category: 'technique_methodology',
    classificationLevel: 'L3',
    articleTypeTarget: 'technique-methodology',
    priority: 2,
    researchDescription:
      'Canonical shared record spanning orthographic projection, axonometric grids, perspective construction, and elevation drafting (shared with Volume XI).',
    documentedGaps: ['Editorial scope split between Vol I Fine Drawing and Vol XI Architectural CAD/Drafting awaiting sign-off'],
  },
  {
    id: 'AO-RES-VOL01-02-AF1',
    slug: 'charcoal-drawing',
    title: 'Charcoal Drawing',
    domainSlug: 'drawing',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-02-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    researchDescription:
      'Expressive dry carbon drawing medium utilising vine, willow, and compressed charcoal sticks for rapid gestural mark-making and deep chiaroscuro tonal modelling.',
    techniquesAndMethods: ['Stumping & tortillon blending', 'Kneaded-eraser additive light', 'Fixative layering'],
    materialsAndTools: ['Carbonised willow & grapevine charcoal', 'Laid/tooth rag paper', 'Chamois & kneaded rubber'],
    documentedGaps: ['Prehistoric parietal charcoal pigment conservation citations pending'],
    countrySeeds: [
      { countryId: 'AO-CTY-FRA', associationType: 'historical_practice', culturalCommunity: 'Palaeolithic parietal & 19th-c. studio traditions', traditionNote: 'Monumental charcoal parietal drawing and academic fusain salons; citation pending.' },
      { countryId: 'AO-CTY-ZAF', associationType: 'current_practice', culturalCommunity: 'Contemporary southern African charcoal studios', traditionNote: 'Large-scale narrative charcoal and erased-mark studio practice; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-02-AF2',
    slug: 'pastel-drawing',
    title: 'Pastel Drawing',
    domainSlug: 'drawing',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-02-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 3,
    researchDescription:
      'Dry pigment stick drawing occupying the threshold between linear drawing and direct colour painting, formed from pure pigment and minimal non-greasy binder.',
    documentedGaps: ['Museum conservation framing & vibration-damage studies pending citation'],
  },
  {
    id: 'AO-RES-VOL01-02-AF3',
    slug: 'silverpoint-metalpoint-drawing',
    title: 'Silverpoint & Metalpoint Drawing',
    domainSlug: 'drawing',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-02-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 3,
    researchDescription:
      'Fine permanent linear drawing etched microscopically with silver, gold, copper, or lead styli across abrasive bone-ash or zinc-white primed grounds.',
    documentedGaps: ['Renaissance and contemporary metalpoint ground recipes require verified museum conservation papers'],
  },

  // =========================================================================
  // DOMAIN 03: SCULPTURE (BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-03-SUB1',
    slug: 'carved-cast-sculpture',
    title: 'Carved & Cast Sculpture',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03',
    linkedDisciplineId: 'AO-DISC-01-03-01',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 1,
    consultationRequired: true,
    researchDescription:
      'Subtractive stone, ivory-free bone/shell, and hardwood carving alongside molten foundry metal casting and ceramic sculptural firing.',
    documentedGaps: ['Metallurgical alloy compositions across Benin/Ife, Chola, and Shang traditions need peer-reviewed archaeometallurgy citations'],
  },
  {
    id: 'AO-RES-VOL01-03-SUB2',
    slug: 'spatial-assemblage-sculpture',
    title: 'Spatial & Assemblage Sculpture',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03',
    linkedDisciplineId: 'AO-DISC-01-03-02',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Additive, welded, kinetic, and assembled three-dimensional artworks combining industrial steel, timber, found objects, and spatial voids.',
    documentedGaps: ['20th-century direct-metal welding conservation references pending'],
  },
  {
    id: 'AO-RES-VOL01-03-AF1',
    slug: 'stone-carving',
    title: 'Stone Carving',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    consultationRequired: true,
    researchDescription:
      'Subtractive shaping of granite, marble, basalt, sandstone, soapstone, and jade through direct chiselling, pointing machines, and abrasive polishing.',
    techniquesAndMethods: ['Direct mallet & point chisel roughing', 'Claw/toothed chiselling', 'Rasp & emery polishing', 'Proportional pointing'],
    materialsAndTools: ['Granite, marble, basalt, steatite', 'Hardened steel chisels', 'Drills & abrasives'],
    documentedGaps: ['Shona soapstone, Cambodian sandstone, and Indian temple Shilpa-shastra canon citations pending'],
    countrySeeds: [
      { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: 'Temple sthapati & architectural stone guilds', traditionNote: 'Granite and sandstone sculptural proportions; cultural/heritage verification pending.' },
      { countryId: 'AO-CTY-KHM', associationType: 'historical_practice', culturalCommunity: 'Khmer sandstone carving ateliers', traditionNote: 'Architectural bas-relief and monumental deities; citation pending.' },
      { countryId: 'AO-CTY-ZWE', associationType: 'current_practice', culturalCommunity: 'Shona stone sculpture collectives', traditionNote: 'Contemporary serpentine and springstone carving traditions; citation pending.' },
      { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Carrara marble workshops', traditionNote: 'Figurative marble pointing and direct carving ateliers; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-03-AF2',
    slug: 'bronze-lost-wax-casting',
    title: 'Bronze Lost-Wax Casting',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    consultationRequired: true,
    alternativeNames: ['Cire Perdue', 'Madhuchishta Vidhana', 'Investment Casting'],
    researchDescription:
      'Hollow and solid metal foundry technique pouring molten copper-tin bronze or brass into refractory clay or ceramic-shell moulds left vacant by melted beeswax models.',
    techniquesAndMethods: ['Solid vs hollow-core wax modelling', 'Sprue & gate assembly', 'Refractory clay investment', 'Patination & chasing'],
    materialsAndTools: ['Beeswax & microcrystalline wax', 'Copper-tin bronze & leaded brass', 'Crucibles & refractory clay'],
    documentedGaps: [
      'Cultural restitution provenance & community consent protocols for historical Benin/West African royal court bronzes must be reviewed by Cultural Consultants',
      'Exact Chola panchaloha & Igbo-Ukwu metallurgical analyses require peer-reviewed archaeometallurgical citations',
    ],
    countrySeeds: [
      { countryId: 'AO-CTY-NGA', associationType: 'historical_practice', culturalCommunity: 'Ife, Igbo-Ukwu & Benin Igun Eronmwon brass guilds (cultural consultation required)', traditionNote: 'Mastery of thin-walled cire-perdue bronze/brass casting; heritage & community review mandatory.' },
      { countryId: 'AO-CTY-IND', associationType: 'current_practice', culturalCommunity: 'Swamimalai & Bastar dhokra metal casters', traditionNote: 'Solid/hollow lost-wax sacred and tribal metal traditions; citation pending.' },
      { countryId: 'AO-CTY-CHN', associationType: 'historical_practice', culturalCommunity: 'Piece-mould & lost-wax ritual vessel foundries', traditionNote: 'Ritual bronze casting metallurgy; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-03-AF3',
    slug: 'wood-carving',
    title: 'Wood Carving',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03-SUB1',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-14'],
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    consultationRequired: true,
    researchDescription:
      'Sculptural shaping of seasoned hardwoods and softwoods across figurative traditions, architectural reliefs, ceremonial masks, and contemporary wood sculpture.',
    documentedGaps: ['Distinction between sacred ceremonial wood carving (Vol XIV consultation rules) and secular/modern wood sculpture pending'],
  },
  {
    id: 'AO-RES-VOL01-03-AF4',
    slug: 'clay-modelling-terracotta',
    title: 'Clay Modelling & Terracotta Sculpture',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03-SUB1',
    extraVolumeIds: ['artopedia-vol-08'],
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    researchDescription:
      'Additive modelling of plastic earthen clays for maquettes, architectural relief, hollow-built figures, and low-fired terracotta statuary.',
    documentedGaps: ['Nok terracotta thermoluminescence dating & Bankura/Mauryan traditions need verified archaeology papers'],
  },
  {
    id: 'AO-RES-VOL01-03-TRAD1',
    slug: 'west-central-african-sculptural-canons',
    title: 'West & Central African Sculptural Canons',
    domainSlug: 'sculpture',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-03-SUB1',
    extraVolumeIds: ['artopedia-vol-14'],
    category: 'regional_indigenous_practice',
    classificationLevel: 'L5',
    articleTypeTarget: 'cultural-tradition',
    priority: 2,
    consultationRequired: true,
    documentedGaps: [
      'Community attribution, sacred mask protection protocols, and lineage master names require Cultural Consultant review before publication',
    ],
    researchDescription:
      'Comparative study of figurative hardwood, brass, terracotta, and reliquary sculptural proportions across Akan, Yoruba, Bamana, Fang, Kongo, and Chokwe lineages.',
  },

  // =========================================================================
  // DOMAIN 04: PRINTMAKING (BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-04-SUB1',
    slug: 'relief-printmaking',
    title: 'Relief Printmaking',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04',
    linkedDisciplineId: 'AO-DISC-01-04-01',
    category: 'technique_methodology',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 1,
    researchDescription:
      'Matrix printing processes in which non-image areas are carved away so raised surfaces carry ink onto paper or cloth (woodcut, wood engraving, linocut).',
    documentedGaps: ['East Asian water-based pigment vs European oil-ink registration comparisons need peer-reviewed bibliography'],
  },
  {
    id: 'AO-RES-VOL01-04-SUB2',
    slug: 'intaglio-printmaking',
    title: 'Intaglio Printmaking',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04',
    linkedDisciplineId: 'AO-DISC-01-04-02',
    category: 'technique_methodology',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 1,
    researchDescription:
      'Subsurface metal-plate printing in which ink is wiped across the surface and retained within incised or acid-bitten grooves transferred under high roller-press pressure.',
    documentedGaps: ['Non-toxic electro-etching and ferric chloride studio safety studies pending citation'],
  },
  {
    id: 'AO-RES-VOL01-04-SUB3',
    slug: 'planographic-lithographic-printmaking',
    title: 'Planographic & Lithographic Printmaking',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Chemical surface-printing disciplines relying on the immiscibility of grease and water across grained limestone or aluminium plates, alongside monotype.',
    documentedGaps: ['Bavarian Solnhofen limestone & 19th-century global lithographic workshops bibliography pending'],
  },
  {
    id: 'AO-RES-VOL01-04-SUB4',
    slug: 'serigraphy-stencil-printmaking',
    title: 'Serigraphy & Stencil Printmaking',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04',
    extraVolumeIds: ['artopedia-vol-10'],
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 3,
    researchDescription:
      'Fine art screenprinting, pochoir, and Japanese katazome-derived silk-mesh stencil editions.',
    documentedGaps: ['Cross-volume criteria separating fine editioned serigraphy (Vol I) from commercial apparel screenprinting (Vol IX/X) pending'],
  },
  {
    id: 'AO-RES-VOL01-04-AF1',
    slug: 'woodblock-printmaking',
    title: 'Woodblock Printmaking (Woodcut & Mokuhanga)',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04-SUB1',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    alternativeNames: ['Xylography', 'Woodcut', 'Mokuhanga'],
    regionalNames: ['Banhua (China)', 'Moku-hanga / Ukiyo-e (Japan)'],
    researchDescription:
      'Planed plank-grain hardwood relief printmaking spanning Chinese multi-block colour prints, Japanese water-based baren printing, European chiaroscuro woodcuts, and modern printmakers.',
    techniquesAndMethods: ['Keyblock & colour separation carving', 'Kento corner registration', 'Baren hand burnishing vs Albion/relief press'],
    materialsAndTools: ['Pear, cherry, boxwood, shina plywood', 'Gouges & hangito knives', 'Washi mulberry & rag papers', 'Baren & brayers'],
    documentedGaps: ['Earliest surviving Tang-dynasty woodblock documentation details awaiting verified library citations'],
    countrySeeds: [
      { countryId: 'AO-CTY-CHN', associationType: 'country_of_origin', culturalCommunity: 'Early woodblock book & nianhua ateliers', traditionNote: 'Earliest woodblock text/image printing & multi-block colour manuals; citation pending.' },
      { countryId: 'AO-CTY-JPN', associationType: 'historical_practice', culturalCommunity: 'Edo & shin-hanga / sosaku-hanga workshops', traditionNote: 'Water-based kento-registered multi-block woodblock craft; citation pending.' },
      { countryId: 'AO-CTY-DEU', associationType: 'historical_practice', culturalCommunity: 'Northern European & Expressionist printshops', traditionNote: 'Line woodcut and early 20th-century expressive woodblock editions; citation pending.' },
      { countryId: 'AO-CTY-MEX', associationType: 'current_practice', culturalCommunity: 'Popular & activist graphic workshops', traditionNote: 'Broadside & linocut/woodcut printmaking collectives; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-04-AF2',
    slug: 'etching-printmaking',
    title: 'Etching',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04-SUB2',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    researchDescription:
      'Acid-bitten intaglio printmaking drawing lines through waxy acid-resistant ground on copper, zinc, or steel plates before etching, inking, and press printing.',
    techniquesAndMethods: ['Hard-ground & soft-ground etching', 'Aquatint rosin/airbrush tonal biting', 'Step-biting', 'Chin-collé'],
    materialsAndTools: ['Copper & zinc plates', 'Asphaltum/beeswax grounds', 'Ferric chloride / Edinburgh etch', 'Intaglio etching press & wool blankets'],
    documentedGaps: ['Atelier print editions and museum plate conservation literature pending citation'],
    countrySeeds: [
      { countryId: 'AO-CTY-DEU', associationType: 'country_of_origin', culturalCommunity: 'Armoury decoration & iron-etching workshops', traditionNote: 'Transition from iron armour decoration to printmaking on paper; citation pending.' },
      { countryId: 'AO-CTY-NLD', associationType: 'historical_practice', culturalCommunity: '17th-c. Dutch print cabinets', traditionNote: 'Multi-state tonal etching & drypoint plate revisions; citation pending.' },
      { countryId: 'AO-CTY-ESP', associationType: 'historical_practice', culturalCommunity: 'Aquatint & etching folio traditions', traditionNote: 'Combined etching and tonal aquatint print portfolios; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },
  {
    id: 'AO-RES-VOL01-04-AF3',
    slug: 'engraving-printmaking',
    title: 'Engraving (Burin Line & Mezzotint)',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04-SUB2',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 2,
    researchDescription:
      'Direct cold-cutting intaglio process pushing a lozenge-section steel burin across bare copper or end-grain wood to carve crisp V-shaped ink-holding grooves.',
    documentedGaps: ['Goldsmith niello precursors and contemporary studio engraving manuals awaiting bibliographic links'],
  },
  {
    id: 'AO-RES-VOL01-04-AF4',
    slug: 'lithography',
    title: 'Lithography',
    domainSlug: 'printmaking',
    batchGroup: 'A',
    parentRecordId: 'AO-RES-VOL01-04-SUB3',
    category: 'individual_art_form',
    classificationLevel: 'L4',
    articleTypeTarget: 'individual-art-form',
    priority: 1,
    researchDescription:
      'Planographic printmaking exploiting greasy tusche/crayon drawing fixed via gum arabic and nitric acid desensitisation onto porous Bavarian limestone or grained metal plates.',
    techniquesAndMethods: ['Stone graining with carborundum', 'Tusche wash & crayon drawing', 'Gum-acid chemical etch', 'Scraper-bar lithographic press printing'],
    materialsAndTools: ['Solnhofen calcium-carbonate limestone', 'Greasy litho tusche & crayons', 'Gum arabic, rosin & French chalk', 'Dampener sponges & leather rollers'],
    documentedGaps: ['Fine-art Tamarind/Mourlot/South Asian lithograph workshop histories awaiting primary archival sources'],
    countrySeeds: [
      { countryId: 'AO-CTY-DEU', associationType: 'country_of_origin', culturalCommunity: 'Munich chemical printing workshops', traditionNote: 'Invention of limestone chemical planographic printing; citation pending.' },
      { countryId: 'AO-CTY-FRA', associationType: 'historical_practice', culturalCommunity: 'Parisian chromolithographic ateliers', traditionNote: 'Multi-stone colour lithography & artist posters; citation pending.' },
      { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: '19th–20th-c. Kolkata, Pune & Mumbai litho presses', traditionNote: 'Early Indian oil-colour & art-school lithographic workshops; citation pending.' },
    ],
    createInitialDraftInBatchA: true,
  },

  // =========================================================================
  // BATCH B QUEUED CHILD BRANCHES (NOT EXECUTED IN BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-05-SUB1',
    slug: 'east-asian-brush-calligraphy',
    title: 'East Asian Brush Calligraphy',
    domainSlug: 'calligraphy',
    batchGroup: 'B',
    parentRecordId: 'AO-RES-VOL01-05',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    consultationRequired: true,
    researchDescription:
      'Codified seal, clerical, regular, running, and cursive brush scripts across Chinese Shufa, Japanese Shodo, and Korean Seoye (queued for Batch B).',
    documentedGaps: ['Queued for Batch B: UNESCO ICH verification and primary treatises required before drafting'],
  },
  {
    id: 'AO-RES-VOL01-05-SUB2',
    slug: 'arabic-persian-proportional-calligraphy',
    title: 'Arabic & Persian Proportional Calligraphy',
    domainSlug: 'calligraphy',
    batchGroup: 'B',
    parentRecordId: 'AO-RES-VOL01-05',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    consultationRequired: true,
    researchDescription:
      'Reed-pen (qalam) calligraphic canons encompassing Kufic, Naskh, Thuluth, Muhaqqaq, Nastaliq, and contemporary calligraphic modernism (queued for Batch B).',
    documentedGaps: ['Queued for Batch B: Primary manuscripts and script-proportion studies awaited'],
  },
  {
    id: 'AO-RES-VOL01-06-SUB1',
    slug: 'civic-social-muralism',
    title: 'Civic & Social Muralism',
    domainSlug: 'mural-arts',
    batchGroup: 'B',
    parentRecordId: 'AO-RES-VOL01-06',
    extraVolumeIds: ['artopedia-vol-11'],
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Monumental public narrative wall painting in civic buildings, community centres, and urban facades (queued for Batch B).',
    documentedGaps: ['Queued for Batch B: Latin American, African, Asian, and European municipal muralism archives awaited'],
  },
  {
    id: 'AO-RES-VOL01-07-SUB1',
    slug: 'narrative-manuscript-illustration',
    title: 'Narrative & Manuscript Illustration',
    domainSlug: 'illustration',
    batchGroup: 'B',
    parentRecordId: 'AO-RES-VOL01-07',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10'],
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Text-companion illumination, literary book plates, and narrative drawing sequences (queued for Batch B).',
    documentedGaps: ['Queued for Batch B: Cross-volume alignment with Volumes V and X'],
  },

  // =========================================================================
  // BATCH C QUEUED CHILD BRANCHES (NOT EXECUTED IN BATCH A)
  // =========================================================================
  {
    id: 'AO-RES-VOL01-08-SUB1',
    slug: 'site-specific-installation',
    title: 'Site-Specific & Spatial Installation',
    domainSlug: 'installation-art',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-08',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Architectural and spatial artworks conceived explicitly for a designated gallery, civic, or environmental site (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Time-based conservation & curatorial references awaited'],
  },
  {
    id: 'AO-RES-VOL01-09-SUB1',
    slug: 'global-conceptualisms',
    title: 'Global & Proposition Conceptualisms',
    domainSlug: 'conceptual-art',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-09',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'historical-movement',
    priority: 2,
    researchDescription:
      'Comparative study of Latin American, Eastern European, East Asian, African, and Anglo-American conceptual art movements (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Global exhibition catalogues & manifesto bibliographies awaited'],
  },
  {
    id: 'AO-RES-VOL01-10-SUB1',
    slug: 'earthworks-ecological-land-art',
    title: 'Earthworks & Ecological Land Art',
    domainSlug: 'land-art',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-10',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    consultationRequired: true,
    researchDescription:
      'Terrain-integrated contemporary environmental works carefully demarcated from ancestral Indigenous landscape traditions in Volume XIV (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Cultural demarcation memo with Volume XIV required'],
  },
  {
    id: 'AO-RES-VOL01-11-SUB1',
    slug: 'civic-monuments-participatory-public-art',
    title: 'Civic Monuments & Participatory Public Art',
    domainSlug: 'public-art',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-11',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 2,
    researchDescription:
      'Permanent civic monuments, memorial architecture, and community co-created public space commissions (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Municipal percent-for-art ordinances & heritage law citations awaited'],
  },
  {
    id: 'AO-RES-VOL01-12-SUB1',
    slug: 'collage-assemblage-mixed-media',
    title: 'Collage & Material Assemblage',
    domainSlug: 'mixed-media-art',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-12',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 3,
    researchDescription:
      'Studio combination of paper, textile, encaustic, photography, and found relief components (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Multi-material conservation guidelines awaited'],
  },
  {
    id: 'AO-RES-VOL01-13-SUB1',
    slug: 'global-biennale-curatorial-practice',
    title: 'Global Biennale & Curatorial Studio Practice',
    domainSlug: 'contemporary-fine-arts',
    batchGroup: 'C',
    parentRecordId: 'AO-RES-VOL01-13',
    category: 'sub_discipline',
    classificationLevel: 'L3',
    articleTypeTarget: 'sub-discipline',
    priority: 3,
    researchDescription:
      'Transcultural exhibition histories and contemporary studio research across Africa, Asia, Americas, Europe, and Oceania (queued for Batch C).',
    documentedGaps: ['Queued for Batch C: Cross-continental biennale monographs awaited'],
  },
];

// Core Batch A Country Links for the 4 L2 Major Disciplines (always marked verified: false pending citation proof)
const BATCH_A_DOMAIN_COUNTRIES: Record<
  string,
  Array<{
    countryId: string;
    associationType: CountryArtAssociationType;
    culturalCommunity: string;
    traditionNote: string;
  }>
> = {
  'AO-RES-VOL01-01': [
    { countryId: 'AO-CTY-IND', associationType: 'historical_practice', culturalCommunity: 'Mural, miniature & modern ateliers', traditionNote: 'Pigment, miniature, and mural painting treatises; bibliographic verification pending.' },
    { countryId: 'AO-CTY-CHN', associationType: 'historical_practice', culturalCommunity: 'Ink-wash & mineral-colour ateliers', traditionNote: 'Continuous silk/paper pictorial canons; bibliographic verification pending.' },
    { countryId: 'AO-CTY-JPN', associationType: 'current_practice', culturalCommunity: 'Nihonga & contemporary studios', traditionNote: 'Mineral-pigment glue painting and sumi lineages; bibliographic verification pending.' },
    { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Tempera, fresco & oil workshops', traditionNote: 'Renaissance and academic painting methodologies; bibliographic verification pending.' },
    { countryId: 'AO-CTY-ETH', associationType: 'current_practice', culturalCommunity: 'Liturgical & parchment painting artisans', traditionNote: 'Plant and mineral tempera iconography; community & citation review pending.' },
    { countryId: 'AO-CTY-NGA', associationType: 'current_practice', culturalCommunity: 'Contemporary Nigerian easel & mural painters', traditionNote: 'Modern and post-colonial synthesis in fine painting; citation pending.' },
    { countryId: 'AO-CTY-MEX', associationType: 'current_practice', culturalCommunity: 'Fresco & modern figurative studios', traditionNote: 'Architectural and easel pictorial movements; citation pending.' },
    { countryId: 'AO-CTY-AUS', associationType: 'current_practice', culturalCommunity: 'Ochre bark & modern acrylic painters (consultation required)', traditionNote: 'Respectful attribution alongside Vol XIV heritage separation; citation pending.' },
  ],
  'AO-RES-VOL01-02': [
    { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Disegno workshop academies', traditionNote: 'Silverpoint, chalk, and ink preparatory drawing pedagogy; citation pending.' },
    { countryId: 'AO-CTY-FRA', associationType: 'historical_practice', culturalCommunity: 'Charcoal & pastel studio ateliers', traditionNote: 'Figurative life-study and graphic chiaroscuro lineages; citation pending.' },
    { countryId: 'AO-CTY-JPN', associationType: 'historical_practice', culturalCommunity: 'Brush-and-ink sketchbook ateliers', traditionNote: 'Observational line and ink sketchbooks; citation pending.' },
    { countryId: 'AO-CTY-IND', associationType: 'current_practice', culturalCommunity: 'Preparatory khaka & academic drawing schools', traditionNote: 'Line-drawing treatises and modern studio academies; citation pending.' },
    { countryId: 'AO-CTY-ZAF', associationType: 'current_practice', culturalCommunity: 'Contemporary South African charcoal & graphic artists', traditionNote: 'Monumental charcoal drawing practice; citation pending.' },
    { countryId: 'AO-CTY-USA', associationType: 'current_practice', culturalCommunity: 'Contemporary experimental drawing ateliers', traditionNote: 'Architectural and expanded graphic systems; citation pending.' },
  ],
  'AO-RES-VOL01-03': [
    { countryId: 'AO-CTY-NGA', associationType: 'historical_practice', culturalCommunity: 'Nok, Ife & Benin bronze/terracotta guilds (consultation required)', traditionNote: 'Terracotta and lost-wax brass portraiture; Cultural Consultant review required.' },
    { countryId: 'AO-CTY-IND', associationType: 'current_practice', culturalCommunity: 'Chola bronze casters & stone sthapatis', traditionNote: 'Lost-wax metal and monumental stone traditions; citation pending.' },
    { countryId: 'AO-CTY-EGY', associationType: 'historical_practice', culturalCommunity: 'Ancient stone-carving & basalt workshops', traditionNote: 'Granite, limestone, and wood statuary canons; citation pending.' },
    { countryId: 'AO-CTY-CHN', associationType: 'historical_practice', culturalCommunity: 'Bronze, jade & clay figure ateliers', traditionNote: 'Ritual bronze casting and monumental terracotta/stone; citation pending.' },
    { countryId: 'AO-CTY-MEX', associationType: 'historical_practice', culturalCommunity: 'Mesoamerican lithic & stucco sculptors', traditionNote: 'Basalt and jade carving lineages; citation pending.' },
    { countryId: 'AO-CTY-ITA', associationType: 'historical_practice', culturalCommunity: 'Carrara marble & foundry ateliers', traditionNote: 'Stone carving and bronze foundry traditions; citation pending.' },
    { countryId: 'AO-CTY-ZWE', associationType: 'current_practice', culturalCommunity: 'Shona serpentine stone collectives', traditionNote: 'Contemporary direct stone-carving communities; citation pending.' },
  ],
  'AO-RES-VOL01-04': [
    { countryId: 'AO-CTY-CHN', associationType: 'country_of_origin', culturalCommunity: 'Woodblock & multi-block nianhua printers', traditionNote: 'Earliest woodblock matrix printing traditions; citation pending.' },
    { countryId: 'AO-CTY-JPN', associationType: 'historical_practice', culturalCommunity: 'Mokuhanga woodblock workshops', traditionNote: 'Water-based multi-block registration printmaking; citation pending.' },
    { countryId: 'AO-CTY-KOR', associationType: 'historical_practice', culturalCommunity: 'Woodblock & metal-matrix ateliers', traditionNote: 'Historic matrix carving and archival print traditions; citation pending.' },
    { countryId: 'AO-CTY-DEU', associationType: 'country_of_origin', culturalCommunity: 'Woodcut, iron etching & lithography centres', traditionNote: 'Origin centres of European woodcut, etching, and Bavarian limestone lithography; citation pending.' },
    { countryId: 'AO-CTY-NLD', associationType: 'historical_practice', culturalCommunity: '17th-c. intaglio etching ateliers', traditionNote: 'Multi-state etching and drypoint printmaking; citation pending.' },
    { countryId: 'AO-CTY-MEX', associationType: 'current_practice', culturalCommunity: 'Collective relief & broadside workshops', traditionNote: '20th–21st-century civic printmaking workshops; citation pending.' },
    { countryId: 'AO-CTY-IND', associationType: 'current_practice', culturalCommunity: 'Modern woodcut, etching & lithography studios', traditionNote: 'Battala woodblock and Baroda/Santiniketan print workshops; citation pending.' },
  ],
};

interface BatchADossierContent {
  workingDefinition: string;
  historicalBackground: string;
  geographicCulturalContext: string;
  historicalTimeline: string;
  classificationAndVariations: string;
  importantTerminology: string;
  techniquesAndMethodologies: string;
  materialsAndInstruments: string;
  importantPractitioners: string;
  institutionsAndTraditions: string;
  professionalApplications: string;
  contemporaryDevelopments: string;
  conflictingInterpretations: string;
  researchLimitations: string;
  unresolvedResearchQuestions: string;
  expertCulturalValidationAreas: string;
}

function buildHonestBatchADossier(rec: CmsResearchRecord): BatchADossierContent {
  const title = rec.title;
  const subList = rec.inventoryBranches?.subDisciplines?.join(', ') || 'Sub-disciplines mapped in classification tree';
  const formsList = rec.inventoryBranches?.individualArtForms?.join(', ') || 'Core media variations documented below';
  const techList = rec.inventoryBranches?.techniquesAndMethods?.join('; ') || 'Techniques documented for source verification';
  const matList = rec.inventoryBranches?.materialsAndTools?.join('; ') || 'Materials & tools documented for verification';

  return {
    workingDefinition:
      `${title} represents a foundational category within Volume I (Visual & Fine Arts) of ArtistOcean's Artopedia classification (${rec.classificationLevel || 'L2'}). ` +
      `${rec.researchDescription || ''} [VERIFICATION NOTE: Final canonical wording awaits peer-reviewed scholarly corroboration.]`,
    historicalBackground:
      `Comparative historical scholarship traces ${title} across multiple autonomous regional centers across Asia, Africa, Europe, the Americas, and Oceania rather than a single linear origin. ` +
      `[CHRONOLOGY VERIFICATION REQUIRED: Exact archaeological radiocarbon dates, dynasty periods, and primary treaty/manuscript folios must be supplied with verified museum or peer-reviewed citations before this section can enter Academic Review.]`,
    geographicCulturalContext:
      `Global practice spans ${rec.countryLinks.length} mapped national/regional contexts (marked unverified pending primary provenance citations). ` +
      `Regional traditions distinguish country of origin, historical workshop transmission, living contemporary studios, and diaspora lineages (${rec.regionalNames?.join('; ') || 'regional vernacular terms logged for linguistic check'}).`,
    historicalTimeline:
      `Chronological Phase 1: Earliest archaeological/material evidence [CITED RADIOCARBON / MUSEUM RECORD REQUIRED].\n` +
      `Chronological Phase 2: Codification of workshop manuals, guild canons, and regional treatises [PRIMARY TEXT CITATION REQUIRED].\n` +
      `Chronological Phase 3: Early modern technical diversification and cross-continental exchange [ARCHIVE CITATION REQUIRED].\n` +
      `Chronological Phase 4: Modern academy synthesis and 20th–21st-century global practice [CURATORIAL & SCHOLARLY CITATION REQUIRED].`,
    classificationAndVariations:
      `Primary Branches: ${subList}.\nIndividual Media / Sub-forms: ${formsList}.\n` +
      `Canonical storage rule: Cross-volume intersections (${rec.volumeIds.join(', ')}) are maintained via single canonical ID ${rec.id} with typed knowledge relationships—zero duplicate records.`,
    importantTerminology:
      `Key specialist & regional terms identified for glossary curation: ${[
        ...(rec.alternativeNames || []),
        ...(rec.regionalNames || []),
        ...(rec.transliterations || []),
      ].join(', ') || title}. Primary orthographic diacritics require linguistic/cultural consultant verification.`,
    techniquesAndMethodologies:
      `Principal studio & craft methodologies documented for verification: ${techList}. Each step-by-step execution sequence requires verification against museum conservation handbooks (ICOM / ICCROM / university studio manuals).`,
    materialsAndInstruments:
      `Core substrates, pigments/media, and apparatus logged for verification: ${matList}. Physical ageing, toxicity, and conservation parameters must cite peer-reviewed conservation literature.`,
    importantPractitioners:
      `[BIOGRAPHICAL VERIFICATION POLICY: No artist names, birth/death dates, or workshop attributions are fabricated here. Verified historical masters and contemporary innovators across Africa, Asia, Europe, the Americas, and Oceania must be added strictly alongside verified museum/archival citations.]`,
    institutionsAndTraditions:
      `Target institutional source categories for verification: ${rec.plannedSourceCategories?.join(', ') || 'academic books, museum collections, UNESCO/national archives'}.`,
    professionalApplications:
      `Contemporary ecosystem spans independent studio practice, museum conservation, art school pedagogy, public commissions, and archival preservation.`,
    contemporaryDevelopments:
      `Current discourse encompasses sustainable non-toxic media alternatives, conservation of hybrid modern works, restitution & provenance transparency, and digital documentation without displacing tactile craft.`,
    conflictingInterpretations:
      `Active historiographical debates include Eurocentric periodisation vs polycentric regional chronologies, conservation intervention vs material patina ethics, and boundaries separating fine art canons from applied or ritual heritage.`,
    researchLimitations:
      `CURRENT SOURCE STATUS: ${rec.referenceIds.length} bibliography records attached. Exact historical dates, named artists, page citations, and museum accession numbers are intentionally withheld until verified scholarly sources are linked in the Reference Library.`,
    unresolvedResearchQuestions:
      [
        rec.researchQuestions,
        ...(rec.documentedGaps || []).map((g, idx) => `Gap ${idx + 1}: ${g}`),
      ]
        .filter(Boolean)
        .join('\n'),
    expertCulturalValidationAreas:
      rec.requiresCulturalValidation
        ? 'MANDATORY CULTURAL REVIEW: Verify indigenous/sacred boundaries, community naming protocols, and provenance consent before any stage progression toward approval.'
        : 'Confirm multilingual regional nomenclature, non-Western canonical coverage, and museum conservation terminology.',
  };
}

function buildBatchADraftSections(
  rec: CmsResearchRecord,
  plan: CmsArticlePlan,
  dossier: BatchADossierContent
): CmsArticleSection[] {
  const sectionBodies: Record<string, string> = {
    abstract:
      `${rec.title} (${rec.classificationLevel || 'L2'}) — Research-led Volume I encyclopaedic draft scaffold. ` +
      `${plan.researchObjective}\n\n` +
      `[EDITORIAL STATUS NOTICE: Structured draft generated from verified taxonomy and internal Research Dossier ${rec.id}. ` +
      `Exact chronological dates, primary manuscript references, and biographical attributions require human verification and linked [AO-REF-...] citations before Academic Review.]`,
    introduction:
      `${dossier.workingDefinition}\n\n` +
      `Scope Boundaries: ${plan.scopeBoundaries || 'Canonical Volume I Visual & Fine Arts entry without cross-volume duplication.'} [CITATION NEEDED — HUMAN VERIFICATION REQUIRED]`,
    'origins-history':
      `${dossier.historicalBackground}\n\n[CITATION NEEDED — ARCHAEOLOGICAL & ARCHIVAL VERIFICATION REQUIRED]`,
    'evolution-development':
      `${dossier.historicalTimeline}\n\n[CITATION NEEDED — PEER-REVIEWED HISTORICAL SYNTHESIS REQUIRED]`,
    'types-classification':
      `${dossier.classificationAndVariations}\n\n` +
      `Connected Classification Lineage: Level ${rec.classificationLevel || 'L2'} under Volume I (Visual & Fine Arts).`,
    'techniques-methodologies':
      `${dossier.techniquesAndMethodologies}\n\n[CITATION NEEDED — CONSERVATION / STUDIO MANUAL REFERENCE REQUIRED]`,
    'materials-tools-instruments':
      `${dossier.materialsAndInstruments}\n\n[CITATION NEEDED — MATERIALS ANALYSIS REFERENCE REQUIRED]`,
    'regional-traditions':
      `${dossier.geographicCulturalContext}\n\n` +
      (rec.countryLinks.length > 0
        ? `Mapped Unverified Country Associations (${rec.countryLinks.length}):\n` +
          rec.countryLinks
            .map(
              (c) =>
                `- ${c.countryId} (${c.associationType.replace(/_/g, ' ')}): ${c.culturalCommunity} — ${c.traditionNote}`
            )
            .join('\n')
        : 'Country associations awaiting primary literature mapping.'),
    'masters-practitioners':
      `${dossier.importantPractitioners}`,
    'cultural-social-significance':
      `Cultural and social roles encompass ritual, civic, courtly, domestic, and gallery contexts across diverse societies. ${dossier.expertCulturalValidationAreas} [CITATION NEEDED]`,
    'professional-practice':
      `${dossier.professionalApplications} [CITATION NEEDED]`,
    'education-learning':
      `Transmission frameworks historically include guild/atelier apprenticeships, hereditary lineage workshops, and contemporary conservatory/university degrees. [CITATION NEEDED]`,
    'contemporary-developments':
      `${dossier.contemporaryDevelopments}\n\nScholarly Debates: ${dossier.conflictingInterpretations} [CITATION NEEDED]`,
    glossary:
      `${dossier.importantTerminology}`,
    'related-articles':
      `Canonical Related Subjects: ${plan.relatedDisciplines.join(', ') || 'Mapped via Knowledge Relationships'}.`,
    'references-bibliography':
      `[BIBLIOGRAPHY PENDING HUMAN SOURCE COLLECTION]\n` +
      `Target Source Categories: ${(plan.requiredSourceCategories || []).join(', ') || 'Academic Books, Peer-Reviewed Journals, Museum Catalogues'}.\n\n` +
      `Open Verification & Research Gaps:\n${dossier.unresolvedResearchQuestions}`,
  };

  return CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
    key: tpl.key,
    sectionNumber: tpl.sectionNumber,
    title: tpl.title,
    enabled: true,
    order: idx + 1,
    body: sectionBodies[tpl.key] || '',
    evidenceNotes: tpl.guidance,
    tables: [],
    mediaIds: [],
    citationIds: tpl.key === 'references-bibliography' ? [...rec.referenceIds] : [],
    footnotes: [],
  }));
}

/**
 * Resolve Volume 01 domainSlug & batchGroup cleanly for any record in Volume 01.
 */
export function resolveVolume01DomainMeta(
  rec: Pick<CmsResearchRecord, 'id' | 'slug' | 'parentRecordId' | 'domainSlug' | 'batchGroup'>,
  allRecordsMap: Record<string, CmsResearchRecord>
): { domainSlug: string; batchGroup: 'A' | 'B' | 'C' } {
  if (rec.domainSlug && DOMAIN_BY_SLUG.has(rec.domainSlug)) {
    const dom = DOMAIN_BY_SLUG.get(rec.domainSlug)!;
    return { domainSlug: dom.domainSlug, batchGroup: dom.batchGroup };
  }
  const direct = DOMAIN_BY_SLUG.get(rec.slug);
  if (direct) return { domainSlug: direct.domainSlug, batchGroup: direct.batchGroup };

  // Walk up parentRecordId chain safely (cycle-guarded)
  const visited = new Set<string>([rec.id]);
  let curParentId = rec.parentRecordId;
  while (curParentId && !visited.has(curParentId)) {
    visited.add(curParentId);
    const parent = allRecordsMap[curParentId];
    if (!parent) break;
    if (parent.domainSlug && DOMAIN_BY_SLUG.has(parent.domainSlug)) {
      const dom = DOMAIN_BY_SLUG.get(parent.domainSlug)!;
      return { domainSlug: dom.domainSlug, batchGroup: dom.batchGroup };
    }
    const bySlug = DOMAIN_BY_SLUG.get(parent.slug);
    if (bySlug) return { domainSlug: bySlug.domainSlug, batchGroup: bySlug.batchGroup };
    curParentId = parent.parentRecordId;
  }

  return { domainSlug: 'contemporary-fine-arts', batchGroup: 'C' };
}

/**
 * Inspects Volume 01 records & cross-volume canonical IDs for duplicates or overlapping entries.
 */
export function auditVolume01Duplicates(store: {
  researchRecords?: Record<string, CmsResearchRecord>;
}): Volume01DuplicateReport {
  const allRecs = Object.values(store.researchRecords || {}).filter((r) => r.status !== 'archived');
  const vol01Recs = allRecs.filter(
    (r) => r.primaryVolumeId === 'artopedia-vol-01' || (r.volumeIds || []).includes('artopedia-vol-01')
  );

  const bySlug = new Map<string, CmsResearchRecord[]>();
  const byTitle = new Map<string, CmsResearchRecord[]>();

  for (const r of allRecs) {
    const s = (r.slug || '').trim().toLowerCase();
    if (s) {
      const arr = bySlug.get(s) || [];
      arr.push(r);
      bySlug.set(s, arr);
    }
    const t = (r.title || '').trim().toLowerCase();
    if (t) {
      const arr = byTitle.get(t) || [];
      arr.push(r);
      byTitle.set(t, arr);
    }
  }

  const detectedDuplicates: Volume01DuplicateReport['detectedDuplicates'] = [];
  const vol01Ids = new Set(vol01Recs.map((r) => r.id));

  for (const [slug, group] of bySlug.entries()) {
    if (group.length > 1 && group.some((g) => vol01Ids.has(g.id))) {
      detectedDuplicates.push({
        reason: `Duplicate canonical slug "${slug}"`,
        recordIds: group.map((g) => g.id),
        titles: group.map((g) => g.title),
      });
    }
  }

  for (const [title, group] of byTitle.entries()) {
    if (
      group.length > 1 &&
      group.some((g) => vol01Ids.has(g.id)) &&
      !detectedDuplicates.some((d) => d.recordIds.every((id) => group.some((g) => g.id === id)))
    ) {
      detectedDuplicates.push({
        reason: `Duplicate normalized title "${title}"`,
        recordIds: group.map((g) => g.id),
        titles: group.map((g) => g.title),
      });
    }
  }

  const canonicalCrossVolumeLinks = vol01Recs
    .filter((r) => (r.volumeIds || []).length > 1)
    .map((r) => ({
      recordId: r.id,
      title: r.title,
      volumeIds: [...r.volumeIds],
    }));

  return {
    checkedAt: new Date().toISOString(),
    totalVolume01Records: vol01Recs.length,
    canonicalCrossVolumeLinks,
    detectedDuplicates,
    status: detectedDuplicates.length === 0 ? 'clean' : 'duplicates_found',
  };
}

/**
 * Non-destructively expands Volume 01 hierarchy across all 13 domains (L2–L6),
 * links canonical cross-volume IDs without creating duplicates,
 * aligns Batch A / B / C structure, and maps Knowledge Relationships.
 */
export function ensureVolume01HierarchyAndBatches(store: {
  researchRecords?: Record<string, CmsResearchRecord>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  articlePlans?: Record<string, CmsArticlePlan>;
  articles?: Record<string, CmsArticleRecord>;
  relationships?: Record<string, CmsKnowledgeRelationship>;
}): {
  expandedRecordsAdded: number;
  relationshipsAdded: number;
  batchesAligned: number;
  plansSynced: number;
} {
  const now = new Date().toISOString();
  if (!store.researchRecords) store.researchRecords = {};
  if (!store.researchBatches) store.researchBatches = {};
  if (!store.articlePlans) store.articlePlans = {};
  if (!store.articles) store.articles = {};
  if (!store.relationships) store.relationships = {};

  // 1. Tag the 13 core Volume 01 L2 disciplines cleanly with domainSlug & batchGroup
  for (const dom of VOLUME_01_DOMAINS) {
    const coreRec = store.researchRecords[dom.primaryRecordId];
    if (coreRec) {
      coreRec.domainSlug = dom.domainSlug;
      coreRec.batchGroup = dom.batchGroup;
      if (dom.batchGroup === 'A' && (!coreRec.countryLinks || coreRec.countryLinks.length === 0)) {
        const defaultCountries = BATCH_A_DOMAIN_COUNTRIES[dom.primaryRecordId] || [];
        coreRec.countryLinks = defaultCountries.map((c, idx) => ({
          id: `CL-V01-${dom.domainSlug.toUpperCase().slice(0, 8)}-${idx + 1}`,
          countryId: c.countryId,
          associationType: c.associationType,
          culturalCommunity: c.culturalCommunity,
          traditionNote: c.traditionNote,
          verified: false,
        }));
      }
    }
  }

  // 2. Non-destructively insert L3–L6 expanded hierarchy nodes (checking slug & linkedDisciplineId to guarantee 0 duplicates)
  let expandedRecordsAdded = 0;
  for (const seed of EXPANDED_VOLUME_01_SEEDS) {
    const canonicalDisc = seed.linkedDisciplineId
      ? ALL_DISCIPLINE_RECORDS.find((d) => d.id === seed.linkedDisciplineId || d.slug === seed.slug)
      : ALL_DISCIPLINE_RECORDS.find((d) => d.slug === seed.slug && d.primaryVolumeId === 'artopedia-vol-01');

    const already =
      store.researchRecords[seed.id] ||
      Object.values(store.researchRecords).find(
        (r) =>
          r.slug.toLowerCase() === seed.slug.toLowerCase() ||
          (canonicalDisc && r.linkedDisciplineId === canonicalDisc.id) ||
          r.title.trim().toLowerCase() === seed.title.trim().toLowerCase()
      );

    if (already) {
      if (!already.domainSlug) already.domainSlug = seed.domainSlug;
      if (!already.batchGroup) already.batchGroup = seed.batchGroup;
      if (!already.parentRecordId && seed.parentRecordId && store.researchRecords[seed.parentRecordId]) {
        already.parentRecordId = seed.parentRecordId;
      }
      if (!already.countryLinks?.length && seed.countrySeeds?.length) {
        already.countryLinks = seed.countrySeeds.map((c, idx) => ({
          id: `CL-${already.id.slice(-8)}-${idx + 1}`,
          countryId: c.countryId,
          associationType: c.associationType,
          culturalCommunity: c.culturalCommunity,
          traditionNote: c.traditionNote,
          verified: false,
        }));
      }
      continue;
    }

    const requiresConsult = Boolean(seed.consultationRequired);
    const isRestricted = Boolean(seed.isRestrictedSacred);
    const volumeIds = Array.from(
      new Set([
        'artopedia-vol-01',
        ...(seed.extraVolumeIds || []),
        ...(canonicalDisc?.relatedVolumeIds || []),
      ])
    );

    const countryLinks: CmsResearchCountryLink[] = (seed.countrySeeds || []).map((c, idx) => ({
      id: `CL-${seed.id.slice(-8)}-${idx + 1}`,
      countryId: c.countryId,
      associationType: c.associationType,
      culturalCommunity: c.culturalCommunity,
      traditionNote: c.traditionNote,
      verified: false,
    }));

    store.researchRecords[seed.id] = {
      id: seed.id,
      slug: seed.slug,
      title: seed.title,
      alternativeNames: seed.alternativeNames || [],
      regionalNames: seed.regionalNames || [],
      transliterations: seed.transliterations || [],
      category: seed.category,
      classificationLevel: seed.classificationLevel,
      primaryVolumeId: 'artopedia-vol-01',
      volumeIds,
      parentRecordId: seed.parentRecordId,
      relatedRecordIds: [],
      linkedDisciplineId: canonicalDisc?.id || seed.linkedDisciplineId,
      articleTypeTarget: seed.articleTypeTarget,
      status: seed.batchGroup === 'A' ? 'pending_research' : 'identified',
      priority: seed.priority,
      domainSlug: seed.domainSlug,
      batchGroup: seed.batchGroup,
      priorityRationale: `Volume 01 Batch ${seed.batchGroup} (${seed.classificationLevel}) research hierarchy branch.`,
      sourceDiscoveryStatus: 'planned',
      plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection'],
      documentedGaps: [...seed.documentedGaps],
      researchDescription: seed.researchDescription,
      researchQuestions: `1. Verify earliest documented chronology & technical literature for ${seed.title}.\n2. Attach museum/academic citations supporting cross-regional entries.`,
      keywords: [seed.slug, seed.domainSlug, ...(seed.alternativeNames || []).map((n) => n.toLowerCase())],
      regionalAssociations: seed.regionalAssociations || [],
      culturalTraditionSummary: 'Multi-regional comparative tradition pending source verification.',
      historicalPeriodSummary: 'Chronological periodisation pending verified archival sources.',
      isPilotTopic: true,
      requiresCulturalValidation: requiresConsult,
      restrictedSacredKnowledge: isRestricted,
      culturalEthics: {
        communityAttribution: '',
        traditionalTerminology: (seed.regionalNames || []).join('; '),
        provenanceNote: '',
        consultationRequired: requiresConsult,
        publicationPermissionStatus: isRestricted
          ? 'restricted_no_publish'
          : requiresConsult
          ? 'consultation_pending'
          : 'open',
        isRestrictedSacred: isRestricted,
        communityReviewApproved: false,
      },
      aiAssistedOutlineUsed: false,
      inventoryBranches: {
        subDisciplines: [],
        individualArtForms: [],
        stylesAndMovements: [],
        techniquesAndMethods: seed.techniquesAndMethods || [],
        materialsAndTools: seed.materialsAndTools || [],
        historicalPeriods: ['Pending primary archaeological/archival citation'],
        regionalIndigenousPractices: seed.regionalNames || [],
        notablePractitioners: ['Pending verified museum/biographical citation'],
        professionalSpecialisations: [],
        relatedAcademicSubjects: seed.relatedAcademicSubjects || [],
      },
      countryLinks,
      referenceIds: [],
      dossier: {
        subjectAndScope: seed.researchDescription,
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
        unresolvedResearchQuestions: seed.documentedGaps.join('\n'),
        supportingReferenceIds: [],
        expertCulturalValidationAreas: requiresConsult
          ? 'Requires Cultural Consultant verification before publication.'
          : '',
        claimEvidence: [],
      },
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
          sensitiveKnowledgeIdentified: requiresConsult,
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
          sourceIntegrityFailure: true,
          historicalAccuracyFailure: false,
          attributionFailure: false,
          culturalPermissionFailure: false,
        },
        reviewerNotes: 'Awaiting verified primary and scholarly sources.',
      },
      createdAt: now,
      updatedAt: now,
      updatedBy: 'Volume 01 Hierarchy Expander',
    };
    expandedRecordsAdded++;
  }

  // 3. Seed Knowledge Relationships (Parent->Child + Cross-Disciplinary) cleanly marked pending-verification
  let relationshipsAdded = 0;
  const relSpecs: Array<{
    id: string;
    sourceId: string;
    sourceType: string;
    targetId: string;
    targetType: string;
    relationshipType: string;
    description: string;
  }> = [
    ...EXPANDED_VOLUME_01_SEEDS.map((s) => ({
      id: `REL-V01-HIER-${s.id.replace('AO-RES-VOL01-', '')}`,
      sourceId: s.parentRecordId,
      sourceType: 'research_record',
      targetId: s.id,
      targetType: 'research_record',
      relationshipType: 'parent_child_hierarchy',
      description: `Canonical six-level hierarchy link: ${s.parentRecordId} → ${s.title} (${s.classificationLevel})`,
    })),
    {
      id: 'REL-V01-CROSS-DRAW-PAINT',
      sourceId: 'AO-RES-VOL01-02',
      sourceType: 'research_record',
      targetId: 'AO-RES-VOL01-01',
      targetType: 'research_record',
      relationshipType: 'technical_foundation',
      description: 'Drawing (disegno / underdrawing) forms structural preparation for fresco, tempera, oil, and ink-wash Painting.',
    },
    {
      id: 'REL-V01-CROSS-DRAW-ILLUST',
      sourceId: 'AO-RES-VOL01-02',
      sourceType: 'research_record',
      targetId: 'AO-RES-VOL01-07',
      targetType: 'research_record',
      relationshipType: 'shared_methodology',
      description: 'Observational drawing directly supports narrative, botanical, and scientific Illustration.',
    },
    {
      id: 'REL-V01-CROSS-INK-CALLIG',
      sourceId: 'AO-RES-VOL01-01-AF3',
      sourceType: 'research_record',
      targetId: 'AO-RES-VOL01-05',
      targetType: 'research_record',
      relationshipType: 'shared_brush_tradition',
      description: 'East Asian ink-wash painting shares brush mechanics, pine/oil soot ink chemistry, and scholar aesthetics with Calligraphy.',
    },
    {
      id: 'REL-V01-CROSS-SCULPT-PUBLIC',
      sourceId: 'AO-RES-VOL01-03',
      sourceType: 'research_record',
      targetId: 'AO-RES-VOL01-11',
      targetType: 'research_record',
      relationshipType: 'civic_application',
      description: 'Monumental stone and cast bronze Sculpture underpins civic memorials and percent-for-art Public Art.',
    },
    {
      id: 'REL-V01-CROSS-PRINT-ILLUST',
      sourceId: 'AO-RES-VOL01-04',
      sourceType: 'research_record',
      targetId: 'AO-RES-VOL01-07',
      targetType: 'research_record',
      relationshipType: 'historical_transmission',
      description: 'Woodblock, engraving, and lithography historically united fine art Printmaking with book Illustration.',
    },
  ];

  for (const rs of relSpecs) {
    if (!store.researchRecords[rs.sourceId] || !store.researchRecords[rs.targetId]) continue;
    if (!store.relationships[rs.id]) {
      store.relationships[rs.id] = {
        ...rs,
        directional: true,
        sourceReferenceNote: 'Volume 01 taxonomy & comparative art history linkage (pending scholarly reference ID verification).',
        verificationStatus: 'pending-verification',
        editorialApprovalStatus: 'pending-review',
        createdAt: now,
        updatedAt: now,
        updatedBy: 'Volume 01 Programme',
      };
      relationshipsAdded++;
    }
  }

  // 4. Align Production Batches explicitly to Prompt 18 §14: Batch A, Batch B, Batch C
  const batchARecordIds = [
    'AO-RES-VOL01-01', // Painting
    'AO-RES-VOL01-02', // Drawing
    'AO-RES-VOL01-03', // Sculpture
    'AO-RES-VOL01-04', // Printmaking
    ...EXPANDED_VOLUME_01_SEEDS.filter((s) => s.batchGroup === 'A' && s.createInitialDraftInBatchA).map((s) => s.id),
  ].filter((id) => Boolean(store.researchRecords?.[id]));

  const batchBRecordIds = [
    'AO-RES-VOL01-05', // Calligraphy
    'AO-RES-VOL01-06', // Mural Arts
    'AO-RES-VOL01-07', // Illustration
    ...EXPANDED_VOLUME_01_SEEDS.filter((s) => s.batchGroup === 'B').map((s) => s.id),
  ].filter((id) => Boolean(store.researchRecords?.[id]));

  const batchCRecordIds = [
    'AO-RES-VOL01-08', // Installation Art
    'AO-RES-VOL01-09', // Conceptual Art
    'AO-RES-VOL01-10', // Land Art
    'AO-RES-VOL01-11', // Public Art
    'AO-RES-VOL01-12', // Mixed Media Art
    'AO-RES-VOL01-13', // Contemporary Fine Arts
    ...EXPANDED_VOLUME_01_SEEDS.filter((s) => s.batchGroup === 'C').map((s) => s.id),
  ].filter((id) => Boolean(store.researchRecords?.[id]));

  const batchDefinitions: Array<{
    id: string;
    name: string;
    batchKind: 'research_dossier' | 'article_production';
    batchGroup: 'A' | 'B' | 'C';
    locked: boolean;
    recordIds: string[];
    regionScope: string;
    deliverables: string;
    reviewReq: string;
  }> = [
    {
      id: 'BATCH-V01-01',
      name: 'Volume 01 Batch A (Research) — Foundational Disciplines (Painting, Drawing, Sculpture, Printmaking)',
      batchKind: 'research_dossier',
      batchGroup: 'A',
      locked: false,
      recordIds: batchARecordIds,
      regionScope: 'Global comparative art history (Africa, Asia, Europe, Americas, Oceania)',
      deliverables: '15-section structured Research Dossiers, multi-regional Country Links, Knowledge Relationships, documented evidence gaps.',
      reviewReq: 'Academic Reviewer sign-off + Cultural Consultant check for Sculpture & sacred/liturgical traditions.',
    },
    {
      id: 'ARTICLE-BATCH-V01-01',
      name: 'Volume 01 Batch A (Article Production) — Foundational Disciplines & Core Studio Media',
      batchKind: 'article_production',
      batchGroup: 'A',
      locked: false,
      recordIds: batchARecordIds,
      regionScope: 'Multi-continental museum, archive & conservation standards',
      deliverables: '16-section Draft Manuscripts held in Draft Completed / Research In Progress awaiting verified [AO-REF] citations.',
      reviewReq: 'Requires verified bibliography + quality score >= 85/100 before Academic/Editorial Approval.',
    },
    {
      id: 'BATCH-V01-02',
      name: 'Volume 01 Batch B (Queued) — Traditional & Related Visual Arts (Calligraphy, Mural Arts, Illustration)',
      batchKind: 'research_dossier',
      batchGroup: 'B',
      locked: true,
      recordIds: batchBRecordIds,
      regionScope: 'East/South/West Asia, Ethiopia, Mesoamerica, Europe, Americas',
      deliverables: 'Queued strictly behind Batch A completion & verification.',
      reviewReq: 'Locked until Batch A progress & quality verification approved.',
    },
    {
      id: 'ARTICLE-BATCH-V01-02',
      name: 'Volume 01 Batch B (Queued Production) — Calligraphy, Mural Arts & Illustration',
      batchKind: 'article_production',
      batchGroup: 'B',
      locked: true,
      recordIds: batchBRecordIds,
      regionScope: 'Script canons, ICCROM mural conservation, botanical/manuscript archives',
      deliverables: 'Queued — awaiting Batch A completion.',
      reviewReq: 'Cultural Consultant & Volume Editor alignment with Vols V, X, XI, XIV.',
    },
    {
      id: 'BATCH-V01-03',
      name: 'Volume 01 Batch C (Queued) — Modern & Contemporary Practices (Installation, Conceptual, Land, Public, Mixed Media, Contemporary)',
      batchKind: 'research_dossier',
      batchGroup: 'C',
      locked: true,
      recordIds: batchCRecordIds,
      regionScope: 'Global contemporary biennale, civic art & ecological archive scope',
      deliverables: 'Queued strictly behind Batches A & B.',
      reviewReq: 'Locked until Batch A verification complete.',
    },
    {
      id: 'ARTICLE-BATCH-V01-03',
      name: 'Volume 01 Batch C (Queued Production) — Modern & Contemporary Fine Arts',
      batchKind: 'article_production',
      batchGroup: 'C',
      locked: true,
      recordIds: batchCRecordIds,
      regionScope: 'International museums, public art ordinances & contemporary criticism',
      deliverables: 'Queued — awaiting Batches A & B.',
      reviewReq: 'Cultural demarcation with Volume XIV Indigenous stewardship & conservation checks.',
    },
  ];

  let batchesAligned = 0;
  for (const def of batchDefinitions) {
    const prev = store.researchBatches[def.id];
    if (!prev) {
      store.researchBatches[def.id] = {
        id: def.id,
        name: def.name,
        volumeId: 'artopedia-vol-01',
        batchKind: def.batchKind,
        batchGroup: def.batchGroup,
        lockedUntilBatchAComplete: def.locked,
        mode: 'structured_scaffold',
        status: 'planned',
        recordIds: def.recordIds,
        countryIds: [],
        regionScope: def.regionScope,
        requiredSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'unesco_documentation'],
        dependencies: def.locked
          ? 'Locked until Volume 01 Batch A (Painting, Drawing, Sculpture, Printmaking) progress and quality review are verified.'
          : 'Canonical Volume 01 classification links verified.',
        expectedDeliverables: def.deliverables,
        reviewRequirements: def.reviewReq,
        editorialApprovalDecision: 'pending',
        currentIndex: 0,
        results: def.recordIds.map((rid) => ({
          recordId: rid,
          title: store.researchRecords?.[rid]?.title || rid,
          status: 'queued',
          mode: 'structured_scaffold',
          message: def.locked
            ? `Queued in Batch ${def.batchGroup}; held pending Batch A verification.`
            : 'Queued in Batch A for controlled single-subject execution.',
        })),
        createdBy: 'Volume 01 Population Programme',
        createdAt: now,
        updatedAt: now,
      };
      batchesAligned++;
    } else {
      // Preserve already completed/processed results while updating Prompt 18 alignment idempotently
      const existingResultMap = new Map(prev.results.map((r) => [r.recordId, r]));
      const mergedResults: CmsResearchBatchItemResult[] = def.recordIds.map((rid) => {
        const oldRes = existingResultMap.get(rid);
        if (oldRes && oldRes.status !== 'queued') return oldRes;
        return {
          recordId: rid,
          title: store.researchRecords?.[rid]?.title || rid,
          status: 'queued',
          mode: prev.mode || 'structured_scaffold',
          message: def.locked
            ? `Queued in Batch ${def.batchGroup}; held pending Batch A verification.`
            : 'Queued in Batch A for controlled single-subject execution.',
        };
      });
      prev.name = def.name;
      prev.batchKind = def.batchKind;
      prev.batchGroup = def.batchGroup;
      prev.lockedUntilBatchAComplete = def.locked;
      prev.recordIds = def.recordIds;
      prev.results = mergedResults;
      prev.currentIndex = mergedResults.filter((r) => r.status !== 'queued').length;
      if (mergedResults.every((r) => r.status === 'completed') && prev.status !== 'completed') {
        prev.status = 'completed';
      } else if (def.locked && prev.status !== 'completed') {
        prev.status = 'planned';
      }
      batchesAligned++;
    }
  }

  // 5. Ensure every Batch A prioritized art form also has a CmsArticlePlan record (without creating duplicates)
  let plansSynced = 0;
  for (const rid of batchARecordIds) {
    const rec: CmsResearchRecord | undefined = store.researchRecords[rid];
    if (!rec) continue;
    const recTitleLower = rec.title.toLowerCase();
    const existingPlan = Object.values(store.articlePlans).find(
      (p) => p.primaryResearchRecordId === rec.id || p.title.toLowerCase() === recTitleLower
    );
    if (existingPlan) {
      if (!existingPlan.domainSlug) existingPlan.domainSlug = rec.domainSlug;
      if (!existingPlan.batchGroup) existingPlan.batchGroup = 'A';
      continue;
    }

    const planId = `AO-PLAN-${rec.id.replace('AO-RES-', '')}`;
    const targetRange = CMS_ARTICLE_DEPTH_TARGETS[rec.articleTypeTarget]?.wordRange || '1,500–3,000 words';
    store.articlePlans[planId] = {
      id: planId,
      title: rec.title,
      articleType: rec.articleTypeTarget,
      primaryVolumeId: 'artopedia-vol-01',
      domainSlug: rec.domainSlug,
      batchGroup: 'A',
      primaryResearchRecordId: rec.id,
      researchRecordIds: [rec.id],
      readinessStage: 'source_discovery_needed',
      researchObjective: rec.researchDescription || `Scholarly documentation for ${rec.title}.`,
      scopeBoundaries: `Batch A (${rec.classificationLevel || 'L4'}) under Volume I Visual & Fine Arts.`,
      keyResearchQuestions: (rec.researchQuestions || '')
        .split('\n')
        .map((l) => l.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean),
      workingDefinitions: `Working definition pending verified primary sources (${(rec.alternativeNames || []).join(', ') || rec.title}).`,
      historicalPeriodCoverage: 'Comparative global periods pending archaeological/archival source verification.',
      geographicCoverage:
        rec.countryLinks.length > 0
          ? rec.countryLinks.map((c) => `${c.countryId} (${c.associationType.replace(/_/g, ' ')})`).join('; ')
          : 'Multi-regional comparative scope',
      culturalCommunities: (rec.regionalNames || []).join('; ') || 'Global studio & regional ateliers',
      classificationNotes: `Level ${rec.classificationLevel || 'L4'} (${rec.slug})`,
      relatedDisciplines: rec.inventoryBranches?.relatedAcademicSubjects || [],
      expectedDepth: targetRange,
      requiredSourceCategories: rec.plannedSourceCategories || ['academic_book', 'peer_reviewed_journal', 'museum_collection'],
      citationStyle: 'apa7',
      limitations: (rec.documentedGaps || []).join(' | '),
      specialistReviewRequirements: rec.requiresCulturalValidation
        ? 'Academic Reviewer + Cultural Consultant clearance required prior to Editorial Approval.'
        : 'Academic Reviewer sign-off & verified citations required prior to Editorial Approval.',
      outlineSections: CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
        sectionKey: tpl.key,
        sectionNumber: tpl.sectionNumber,
        title: tpl.title,
        include: true,
        plannedNotes: tpl.guidance,
        targetWordCount: tpl.key === 'abstract' ? 180 : idx < 8 ? 320 : 200,
      })),
      createdAt: now,
      updatedAt: now,
      updatedBy: 'Volume 01 Batch A Planner',
    };
    plansSynced++;
  }

  // Also tag existing article plans for Domains 05–13 with domainSlug & batchGroup
  for (const plan of Object.values(store.articlePlans)) {
    if (plan.primaryVolumeId !== 'artopedia-vol-01') continue;
    const rec = store.researchRecords[plan.primaryResearchRecordId];
    if (rec) {
      const meta = resolveVolume01DomainMeta(rec, store.researchRecords);
      plan.domainSlug = meta.domainSlug;
      plan.batchGroup = meta.batchGroup;
    }
  }

  return { expandedRecordsAdded, relationshipsAdded, batchesAligned, plansSynced };
}

/**
 * Controlled, resumable Batch A Executor (Painting, Drawing, Sculpture, Printmaking).
 * - NEVER processes Batch B or Batch C topics.
 * - NEVER fabricates bibliography entries, ISBNs, DOIs, URLs, historical dates, or authors.
 * - NEVER marks any article as 'published' or 'approved'.
 * - Preserves already-processed topics when resumed or re-run unless explicitly reset.
 */
export function executeVolume01BatchA(
  store: {
    researchRecords?: Record<string, CmsResearchRecord>;
    researchBatches?: Record<string, CmsResearchBatchJob>;
    articlePlans?: Record<string, CmsArticlePlan>;
    articles?: Record<string, CmsArticleRecord>;
    references?: Record<string, CmsReferenceRecord>;
    relationships?: Record<string, CmsKnowledgeRelationship>;
    gapSuggestions?: Record<string, CmsInventoryGapSuggestion>;
  },
  actorName: string,
  actorId: string,
  options: { limit?: number } = {}
): {
  processedRecords: Array<{ recordId: string; title: string; dossierStatus: string; articleId?: string; articleStage?: string }>;
  remainingQueued: number;
  batchResearch: CmsResearchBatchJob;
  batchArticles: CmsResearchBatchJob;
} {
  ensureVolume01HierarchyAndBatches(store);

  const now = new Date().toISOString();
  const batchRes = store.researchBatches!['BATCH-V01-01'];
  const batchArt = store.researchBatches!['ARTICLE-BATCH-V01-01'];
  const maxToProcess = options.limit && options.limit > 0 ? options.limit : batchRes.results.length;

  const processedRecords: Array<{
    recordId: string;
    title: string;
    dossierStatus: string;
    articleId?: string;
    articleStage?: string;
  }> = [];

  let count = 0;
  for (let i = 0; i < batchRes.results.length && count < maxToProcess; i++) {
    const resItem = batchRes.results[i];
    if (resItem.status === 'completed') continue;

    const rec = store.researchRecords?.[resItem.recordId];
    if (!rec) {
      batchRes.results[i] = {
        ...resItem,
        status: 'error',
        message: 'Research record missing from store.',
        processedAt: now,
      };
      continue;
    }

    // Double-check Batch A safety boundary (never touch B or C)
    const meta = resolveVolume01DomainMeta(rec, store.researchRecords!);
    if (meta.batchGroup !== 'A') {
      batchRes.results[i] = {
        ...resItem,
        status: 'skipped_duplicate',
        message: `Blocked: record belongs to Batch ${meta.batchGroup}, outside active Batch A scope.`,
        processedAt: now,
      };
      continue;
    }

    // 1. Build structured 15-section Research Dossier without fabricated facts/sources
    const dContent = buildHonestBatchADossier(rec);
    rec.dossier = {
      ...rec.dossier,
      subjectAndScope: rec.researchDescription || rec.dossier.subjectAndScope || dContent.workingDefinition,
      executiveSummary: `${rec.title} structured Batch A comparative research dossier (citations pending primary verification).`,
      workingDefinition: rec.dossier.workingDefinition || dContent.workingDefinition,
      historicalBackground: rec.dossier.historicalBackground || dContent.historicalBackground,
      geographicCulturalContext: rec.dossier.geographicCulturalContext || dContent.geographicCulturalContext,
      historicalTimeline: rec.dossier.historicalTimeline || dContent.historicalTimeline,
      classificationAndVariations: rec.dossier.classificationAndVariations || dContent.classificationAndVariations,
      importantTerminology: rec.dossier.importantTerminology || dContent.importantTerminology,
      techniquesAndMethodologies: rec.dossier.techniquesAndMethodologies || dContent.techniquesAndMethodologies,
      materialsAndInstruments: rec.dossier.materialsAndInstruments || dContent.materialsAndInstruments,
      importantPractitioners: rec.dossier.importantPractitioners || dContent.importantPractitioners,
      institutionsAndTraditions: rec.dossier.institutionsAndTraditions || dContent.institutionsAndTraditions,
      professionalApplications: rec.dossier.professionalApplications || dContent.professionalApplications,
      contemporaryDevelopments: rec.dossier.contemporaryDevelopments || dContent.contemporaryDevelopments,
      conflictingInterpretations: rec.dossier.conflictingInterpretations || dContent.conflictingInterpretations,
      researchLimitations: rec.dossier.researchLimitations || dContent.researchLimitations,
      unresolvedResearchQuestions: dContent.unresolvedResearchQuestions,
      expertCulturalValidationAreas: dContent.expertCulturalValidationAreas,
      claimEvidence:
        rec.dossier.claimEvidence.length > 0
          ? rec.dossier.claimEvidence
          : [
              {
                id: `CLM-${rec.id.slice(-8)}-1`,
                dossierSection: 'Origins & Chronology',
                claimSummary: `Comparative multi-regional emergence of ${rec.title} requires verified archaeological & manuscript citations.`,
                supportingReferenceIds: [...rec.referenceIds],
                scholarlyConsensus: 'requires_validation',
                competingInterpretationsNote: 'Chronologies across Asia, Africa, Europe, and the Americas must be cited independently.',
              },
              {
                id: `CLM-${rec.id.slice(-8)}-2`,
                dossierSection: 'Techniques & Conservation',
                claimSummary: `Documented media and studio techniques logged for peer-reviewed conservation corroboration.`,
                supportingReferenceIds: [...rec.referenceIds],
                scholarlyConsensus: 'requires_validation',
                competingInterpretationsNote: 'Requires ICOM / ICCROM / museum technical bulletin references.',
              },
            ],
      completedAt: rec.referenceIds.length > 0 ? rec.dossier.completedAt || now : undefined,
      completedBy: rec.referenceIds.length > 0 ? rec.dossier.completedBy || actorName : undefined,
    };

    // Update Research Record status & honest Quality Assessment
    const hasVerifiedRefs = rec.referenceIds.some(
      (rid) => store.references?.[rid]?.verificationStatus === 'verified'
    );
    const hasAnyRefs = rec.referenceIds.length > 0;

    rec.status = hasVerifiedRefs
      ? 'dossier_completed'
      : hasAnyRefs
      ? 'research_in_progress'
      : 'research_in_progress';
    rec.sourceDiscoveryStatus = hasVerifiedRefs
      ? 'verified'
      : hasAnyRefs
      ? 'initial_sources_mapped'
      : 'in_progress';

    const dims = {
      historicalAccuracy: hasVerifiedRefs ? 82 : 35,
      academicSourceQuality: hasVerifiedRefs ? 85 : 0,
      technicalCompleteness: 78,
      geographicCulturalCoverage: rec.countryLinks.length >= 3 ? 72 : 45,
      culturalSensitivity: rec.requiresCulturalValidation ? 60 : 80,
      classificationAccuracy: 92,
      editorialQuality: 74,
    };
    rec.qualityAssessment = {
      ...dims,
      weightedScore: computeResearchQualityScore(dims),
      criticalFailures: {
        sourceIntegrityFailure: !hasVerifiedRefs,
        historicalAccuracyFailure: false,
        attributionFailure: false,
        culturalPermissionFailure: rec.requiresCulturalValidation && !rec.verification.cultural.communityValidationCompleted,
      },
      reviewerNotes: hasVerifiedRefs
        ? 'Batch A structured dossier populated with linked verified citations.'
        : 'Batch A structured research dossier & 16-section draft scaffold completed; HOLD below Academic Review approval until human scholars attach and verify real primary/academic references (score < 85/100 due to source verification gap).',
      assessedAt: now,
      assessedBy: actorName,
    };
    rec.updatedAt = now;
    rec.updatedBy = actorName;

    // 2. Link / create Article Plan & Canonical 16-Section Draft Article (NEVER auto-published!)
    const plan = Object.values(store.articlePlans!).find((p) => p.primaryResearchRecordId === rec.id);
    let article: CmsArticleRecord | undefined = rec.linkedArticleId
      ? store.articles![rec.linkedArticleId]
      : undefined;

    if (plan && !article) {
      const existingSame = Object.values(store.articles!).find(
        (a) =>
          a.workflowStage !== 'archived' &&
          (a.articlePlanId === plan.id || a.linkedResearchRecordIds?.includes(rec.id))
      );
      if (existingSame) {
        article = existingSame;
      } else {
        const artId = `AO-ART-V01-${rec.id.replace('AO-RES-VOL01-', '')}`;
        const sections = buildBatchADraftSections(rec, plan, dContent);
        const initialStage = rec.classificationLevel === 'L2' ? 'draft_completed' : 'research_in_progress';

        article = {
          id: artId,
          slug: rec.slug,
          title: rec.title,
          subtitle: `Volume I Visual & Fine Arts · ${plan.expectedDepth} (Unverified Draft — Citations Required)`,
          alternativeNames: [...(rec.alternativeNames || [])],
          articleType: rec.articleTypeTarget,
          volumeId: 'artopedia-vol-01',
          parentDisciplineId: rec.linkedDisciplineId || rec.parentRecordId || rec.id,
          associatedArtFormIds: [],
          countryIds: Array.from(new Set(rec.countryLinks.map((c) => c.countryId))),
          culturalTraditions: [...(rec.regionalNames || [])],
          keywords: [...(rec.keywords || [])],
          requiresCulturalReview: rec.requiresCulturalValidation,
          culturalSensitivityFlag: rec.requiresCulturalValidation
            ? 'Mandatory Cultural Consultant review required prior to Editorial Approval.'
            : undefined,
          workflowStage: initialStage,
          authorIds: [actorId],
          assignedReviewerIds: [],
          assignedCulturalConsultantIds: [],
          sections,
          referenceIds: [...rec.referenceIds],
          mediaIds: [],
          comments: [
            {
              id: `CMT-V01-${rec.id.slice(-6)}`,
              authorId: actorId,
              authorName: actorName,
              authorRole: 'editor_in_chief',
              category: 'academic',
              message:
                'Batch A structured draft initialized from Research Dossier. Exact historical dates, named artists, and primary museum/academic citations remain pending verified Reference Library records before Academic Review submission.',
              resolved: false,
              createdAt: now,
            },
          ],
          approvals: [],
          linkedResearchRecordIds: [rec.id],
          articlePlanId: plan.id,
          citationStyle: 'apa7',
          expectedWordRange: plan.expectedDepth,
          versionNumber: '0.2',
          versionHistory: [
            {
              versionNumber: '0.2',
              savedAt: now,
              savedById: actorId,
              savedByName: actorName,
              savedByRole: 'editor_in_chief',
              stageAtSave: initialStage,
              changeSummary: `Batch A initial structured draft compiled from ${rec.id} (unverified citations tagged).`,
              title: rec.title,
              subtitle: `Volume I Visual & Fine Arts · ${plan.expectedDepth}`,
              abstractText: sections.find((s) => s.key === 'abstract')?.body || '',
              sections: JSON.parse(JSON.stringify(sections)),
              referenceIds: [...rec.referenceIds],
            },
          ],
          createdAt: now,
          updatedAt: now,
          updatedBy: actorName,
        };

        store.articles![artId] = article;
        rec.linkedArticleId = artId;
        plan.linkedArticleId = artId;
        plan.readinessStage = 'draft_in_progress';
        plan.updatedAt = now;
        plan.updatedBy = actorName;
      }
    }

    batchRes.results[i] = {
      recordId: rec.id,
      title: rec.title,
      status: 'completed',
      mode: 'structured_scaffold',
      message: `Prepared structured 15-section dossier (${rec.countryLinks.length} country links, quality ${rec.qualityAssessment.weightedScore}/100 — citations verification pending).`,
      processedAt: now,
    };

    const artIdx = batchArt.results.findIndex((r) => r.recordId === rec.id);
    if (artIdx !== -1) {
      batchArt.results[artIdx] = {
        recordId: rec.id,
        title: rec.title,
        status: 'completed',
        mode: 'structured_scaffold',
        message: article
          ? `16-section draft ${article.id} held at "${article.workflowStage}" (awaiting verified [AO-REF] citations — never auto-published).`
          : 'Structured article plan synchronized.',
        processedAt: now,
      };
    }

    processedRecords.push({
      recordId: rec.id,
      title: rec.title,
      dossierStatus: rec.status,
      articleId: article?.id,
      articleStage: article?.workflowStage,
    });
    count++;
  }

  batchRes.currentIndex = batchRes.results.filter((r) => r.status !== 'queued').length;
  batchRes.status = batchRes.results.some((r) => r.status === 'queued') ? 'in_progress' : 'completed';
  batchRes.updatedAt = now;

  batchArt.currentIndex = batchArt.results.filter((r) => r.status !== 'queued').length;
  batchArt.status = batchArt.results.some((r) => r.status === 'queued') ? 'in_progress' : 'completed';
  batchArt.updatedAt = now;

  return {
    processedRecords,
    remainingQueued: batchRes.results.filter((r) => r.status === 'queued').length,
    batchResearch: batchRes,
    batchArticles: batchArt,
  };
}

/**
 * Computes comprehensive real-DB-backed status for Volume 01 (§15 & §18 metrics).
 */
export function computeVolume01ProgrammeStatus(store: {
  researchRecords?: Record<string, CmsResearchRecord>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  articlePlans?: Record<string, CmsArticlePlan>;
  articles?: Record<string, CmsArticleRecord>;
  references?: Record<string, CmsReferenceRecord>;
  gapSuggestions?: Record<string, CmsInventoryGapSuggestion>;
}): Volume01ProgrammeStatusPayload {
  const allRecords = store.researchRecords || {};
  const vol01Records = Object.values(allRecords).filter(
    (r) =>
      r.status !== 'archived' &&
      (r.primaryVolumeId === 'artopedia-vol-01' || (r.volumeIds || []).includes('artopedia-vol-01'))
  );
  const vol01Plans = Object.values(store.articlePlans || {}).filter(
    (p) => p.primaryVolumeId === 'artopedia-vol-01'
  );
  const vol01Articles = Object.values(store.articles || {}).filter(
    (a) => a.volumeId === 'artopedia-vol-01' && a.workflowStage !== 'archived'
  );
  const vol01RecordIds = new Set(vol01Records.map((r) => r.id));
  const vol01ArticleIds = new Set(vol01Articles.map((a) => a.id));

  const refsRelevant = Object.values(store.references || {}).filter(
    (ref) =>
      (ref.researchRecordIds || []).some((id) => vol01RecordIds.has(id)) ||
      (ref.articleIds || []).some((id) => vol01ArticleIds.has(id))
  );

  const openGaps = Object.values(store.gapSuggestions || {}).filter(
    (g) => g.volumeId === 'artopedia-vol-01' && g.status === 'open'
  );

  const awaitingStatuses = new Set(['identified', 'pending_research', 'source_discovery']);
  const dossierDoneStatuses = new Set([
    'dossier_completed',
    'article_draft_required',
    'article_drafted',
    'academic_review',
    'cultural_review_required',
    'editorial_approval',
    'published',
  ]);

  const researchDossiersCompleted = vol01Records.filter(
    (r) => dossierDoneStatuses.has(normalizeResearchStatus(r.status)) || Boolean(r.dossier?.completedAt)
  ).length;

  const articlesAwaitingResearch = vol01Records.filter((r) =>
    awaitingStatuses.has(normalizeResearchStatus(r.status))
  ).length;

  const articlesDrafted = vol01Articles.filter((a) =>
    ['research_in_progress', 'draft_completed', 'requires_revision'].includes(a.workflowStage)
  ).length;
  const articlesUnderReview = vol01Articles.filter((a) =>
    ['academic_review', 'cultural_review', 'editorial_review'].includes(a.workflowStage)
  ).length;
  const articlesApproved = vol01Articles.filter((a) => a.workflowStage === 'approved').length;
  const articlesPublished = vol01Articles.filter((a) => a.workflowStage === 'published').length;
  const articlesRequiringRevision = vol01Articles.filter(
    (a) => a.workflowStage === 'requires_revision'
  ).length;

  const sourcesVerified = refsRelevant.filter((r) => r.verificationStatus === 'verified').length;
  const sourcesUnverified = refsRelevant.filter((r) => r.verificationStatus === 'unverified').length;
  const sourcesFlaggedOrUnavailable = refsRelevant.filter(
    (r) => r.verificationStatus === 'flagged' || r.verificationStatus === 'unavailable'
  ).length;

  const domainSummaries: Volume01DomainSummary[] = VOLUME_01_DOMAINS.map((dom) => {
    const domRecs = vol01Records.filter((r) => {
      const m = resolveVolume01DomainMeta(r, allRecords);
      return m.domainSlug === dom.domainSlug;
    });
    const domRecIds = new Set(domRecs.map((r) => r.id));
    const domPlans = vol01Plans.filter(
      (p) => p.domainSlug === dom.domainSlug || domRecIds.has(p.primaryResearchRecordId)
    );
    const domArts = vol01Articles.filter(
      (a) =>
        (a.linkedResearchRecordIds || []).some((rid) => domRecIds.has(rid)) ||
        domPlans.some((p) => p.linkedArticleId === a.id)
    );
    const domArtIds = new Set(domArts.map((a) => a.id));
    const domRefs = refsRelevant.filter(
      (ref) =>
        (ref.researchRecordIds || []).some((id) => domRecIds.has(id)) ||
        (ref.articleIds || []).some((id) => domArtIds.has(id))
    );

    const levelsBreakdown: Record<'L2' | 'L3' | 'L4' | 'L5' | 'L6', number> = {
      L2: 0,
      L3: 0,
      L4: 0,
      L5: 0,
      L6: 0,
    };
    for (const r of domRecs) {
      const lvl = (r.classificationLevel || 'L2') as keyof typeof levelsBreakdown;
      if (lvl in levelsBreakdown) levelsBreakdown[lvl]++;
    }

    return {
      domainSlug: dom.domainSlug,
      domainTitle: dom.domainTitle,
      primaryRecordId: dom.primaryRecordId,
      batchGroup: dom.batchGroup,
      totalSubjects: domRecs.length,
      levelsBreakdown,
      countryLinksCount: domRecs.reduce((sum, r) => sum + (r.countryLinks?.length || 0), 0),
      dossiersCompleted: domRecs.filter(
        (r) => dossierDoneStatuses.has(normalizeResearchStatus(r.status)) || Boolean(r.dossier?.completedAt)
      ).length,
      articlesPlanned: domPlans.length,
      articlesDrafted: domArts.filter((a) =>
        ['research_in_progress', 'draft_completed', 'requires_revision'].includes(a.workflowStage)
      ).length,
      articlesUnderReview: domArts.filter((a) =>
        ['academic_review', 'cultural_review', 'editorial_review'].includes(a.workflowStage)
      ).length,
      articlesApproved: domArts.filter((a) => a.workflowStage === 'approved').length,
      articlesPublished: domArts.filter((a) => a.workflowStage === 'published').length,
      articlesRequiringRevision: domArts.filter((a) => a.workflowStage === 'requires_revision').length,
      referencesVerified: domRefs.filter((r) => r.verificationStatus === 'verified').length,
      referencesUnverified: domRefs.filter((r) => r.verificationStatus === 'unverified').length,
      openGapsCount: openGaps.filter((g) => g.targetRecordId && domRecIds.has(g.targetRecordId)).length,
    };
  });

  const batchA = store.researchBatches?.['BATCH-V01-01'];
  const batchB = store.researchBatches?.['BATCH-V01-02'];
  const batchC = store.researchBatches?.['BATCH-V01-03'];

  const batchAComp = batchA ? batchA.results.filter((r) => r.status === 'completed').length : 0;
  const batchATot = batchA ? batchA.results.length : 0;

  // Volume completion measures genuinely researched & reviewed progression (honestly weighted toward verified publication)
  const volTotalUnits = Math.max(1, vol01Records.length * 3);
  const completedUnits =
    vol01Records.filter((r) => Boolean(r.dossier?.subjectAndScope && r.dossier.workingDefinition)).length +
    vol01Articles.length +
    articlesPublished;

  const missingResearchAreas = openGaps
    .filter((g) => g.targetRecordId && vol01RecordIds.has(g.targetRecordId))
    .slice(0, 40)
    .map((g) => {
      const rec = g.targetRecordId ? allRecords[g.targetRecordId] : undefined;
      const meta = rec ? resolveVolume01DomainMeta(rec, allRecords) : { domainSlug: 'painting' };
      return {
        id: g.id,
        domainSlug: meta.domainSlug,
        title: g.title,
        severity: g.severity,
        description: g.description,
      };
    });

  return {
    metrics: {
      totalResearchSubjects: vol01Records.length,
      articlesPlanned: vol01Plans.length,
      articlesAwaitingResearch,
      researchDossiersCompleted,
      articlesDrafted,
      articlesUnderReview,
      articlesApproved,
      articlesPublished,
      articlesRequiringRevision,
      sourcesVerified,
      sourcesUnverified,
      sourcesFlaggedOrUnavailable,
      volumeCompletionPct: Math.min(100, Math.round((completedUnits / volTotalUnits) * 100)),
      batchACompletionPct: batchATot > 0 ? Math.round((batchAComp / batchATot) * 100) : 0,
    },
    domains: domainSummaries,
    duplicateReport: auditVolume01Duplicates(store),
    missingResearchAreas,
    batchStatuses: {
      batchA: {
        id: batchA?.id || 'BATCH-V01-01',
        status: batchA?.status || 'planned',
        completed: batchAComp,
        total: batchATot,
      },
      batchB: {
        id: batchB?.id || 'BATCH-V01-02',
        status: batchB?.status || 'planned',
        completed: batchB ? batchB.results.filter((r) => r.status === 'completed').length : 0,
        total: batchB ? batchB.results.length : 0,
        locked: batchB?.lockedUntilBatchAComplete ?? true,
      },
      batchC: {
        id: batchC?.id || 'BATCH-V01-03',
        status: batchC?.status || 'planned',
        completed: batchC ? batchC.results.filter((r) => r.status === 'completed').length : 0,
        total: batchC ? batchC.results.length : 0,
        locked: batchC?.lockedUntilBatchAComplete ?? true,
      },
    },
  };
}
