/**
 * Global Academic Research & Content Population Programme Seed, Gap Detection,
 * & Batch Helpers for ArtistOcean's Artopedia – Global Encyclopedia of Arts.
 *
 * Strictly zero fabricated citations, zero invented historical dates, zero
 * fictional artist biographies, zero bulk-generated articles, and zero unverified claims.
 */

import { ALL_DISCIPLINE_RECORDS, type DisciplineRecord } from '../src/data/artopediaClassification.ts';
import {
  CMS_16_SECTION_TEMPLATES,
  CMS_ARTICLE_DEPTH_TARGETS,
  computeResearchQualityScore,
  normalizeResearchStatus,
  type CmsArticlePlan,
  type CmsArticlePlanReadiness,
  type CmsArticleRecord,
  type CmsClassificationLevel,
  type CmsCountryResearchDossier,
  type CmsInventoryGapSuggestion,
  type CmsKnowledgeRelationship,
  type CmsPlannedSourceCategory,
  type CmsReferenceRecord,
  type CmsResearchBatchItemResult,
  type CmsResearchBatchJob,
  type CmsResearchCulturalEthics,
  type CmsResearchDossier,
  type CmsResearchQualityAssessment,
  type CmsResearchRecord,
  type CmsResearchVerification,
  type CmsResearchVolumeProgramState,
} from '../src/types/artopediaCmsTypes.ts';
import {
  ensureVolume01HierarchyAndBatches,
  executeVolume01BatchA,
} from './artopediaVolume01Programme.ts';
import {
  detectCountryResearchGaps,
  ensureCountryProgrammeSeeded,
} from './artopediaCountryProgramme.ts';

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
  alternativeNames: string[];
  regionalNames: string[];
  transliterations: string[];
  classificationLevel: CmsClassificationLevel;
  linkedDisciplineId: string;
  extraVolumeIds: string[];
  articleTypeTarget: CmsResearchRecord['articleTypeTarget'];
  subDisciplines: string[];
  individualArtForms: string[];
  stylesAndMovements: string[];
  techniquesAndMethods: string[];
  materialsAndTools: string[];
  relatedAcademicSubjects: string[];
  regionalAssociations: string[];
  keywords: string[];
  plannedSourceCategories: CmsPlannedSourceCategory[];
  documentedGaps: string[];
  scopePrompt: string;
  researchQuestions: string;
  consultationRequired: boolean;
}> = [
  {
    id: 'AO-RES-VOL01-01',
    slug: 'painting',
    title: 'Painting',
    alternativeNames: ['Pictorial Art', 'Easel & Wall Painting'],
    regionalNames: ['Chitrakala (Sanskrit / South Asia)', 'Hua (East Asia)', 'Peinture (French)'],
    transliterations: ['Chitrakala', 'Peinture', 'Malerei', 'Pittura'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'painting',
    extraVolumeIds: ['artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Traditional Painting', 'Contemporary Painting'],
    individualArtForms: ['Watercolour Painting', 'Oil Painting', 'Ink Wash Painting', 'Tempera Painting', 'Gouache Painting'],
    stylesAndMovements: ['Botanical Watercolour', 'Classical Fresco', 'Academic Realism'],
    techniquesAndMethods: ['Pending source verification: pigment grounding, glazing, wet-on-wet, impasto'],
    materialsAndTools: ['Pending source verification: mineral/organic pigments, drying oils, aqueous binders, supports'],
    relatedAcademicSubjects: ['Art History', 'Conservation Science', 'Pigment Chemistry'],
    regionalAssociations: ['Global cross-regional scope (East Asia, South Asia, Middle East, Africa, Europe, Americas, Oceania)'],
    keywords: ['painting', 'pigments', 'easel', 'ink wash', 'oil', 'tempera', 'watercolour'],
    plannedSourceCategories: [
      'academic_book',
      'peer_reviewed_journal',
      'museum_collection',
      'historical_manuscript',
      'cultural_institution_documentation',
    ],
    documentedGaps: [
      'Primary country associations pending source verification',
      'Non-Western historical treatise citations require bibliography verification',
      'Contemporary painting sub-branches need expansion',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Painting. Map sub-disciplines, global painting lineages, primary treatises, pigments/supports, and verified museum/academic sources before drafting.',
    researchQuestions:
      '1. Which foundational historical treatises (e.g., East Asian Six Principles, South Asian Chitrasutra, European Cennini) require primary citation?\n2. How should mineral, botanical, and synthetic binder traditions be classified chronologically across all regions?\n3. Which museum conservation handbooks verify earliest surviving painting substrates?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-02',
    slug: 'drawing',
    title: 'Drawing',
    alternativeNames: ['Draftsmanship', 'Graphic Delineation'],
    regionalNames: ['Dessin (French)', 'Zeichnung (German)', 'Rekha-chitra (Sanskrit)'],
    transliterations: ['Dessin', 'Disegno', 'Rekha-chitra'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'drawing',
    extraVolumeIds: ['artopedia-vol-10', 'artopedia-vol-11'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Observational & Life Drawing', 'Architectural & Technical Drawing', 'Preparatory Cartooning & Sketching'],
    individualArtForms: ['Charcoal Drawing', 'Ink Line Drawing', 'Silverpoint & Metalpoint'],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: linear hatching, tonal modelling, orthographic projection'],
    materialsAndTools: ['Pending source verification: graphite, charcoal, silverpoint, chalks, inks, rag paper'],
    relatedAcademicSubjects: ['Art History', 'Visual Perception', 'Architectural Drafting'],
    regionalAssociations: ['Global studio & architectural drafting traditions'],
    keywords: ['drawing', 'disegno', 'charcoal', 'graphite', 'line', 'sketchbook'],
    plannedSourceCategories: ['academic_book', 'museum_collection', 'university_publication', 'historical_manuscript'],
    documentedGaps: [
      'Disciplinary boundary notes between Vol I fine drawing and Vol XI architectural drafting pending editorial confirmation',
      'Verified bibliographic sources not yet linked',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Drawing. Investigate dry and wet linear drawing systems, academy curricula, and primary sketchbooks/treatises.',
    researchQuestions:
      '1. How did historical drawing curricula evolve across guild workshops and academies globally?\n2. Which museum print-and-drawing cabinets provide verified primary examples of metalpoint, chalk, and ink drawing?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-03',
    slug: 'sculpture',
    title: 'Sculpture',
    alternativeNames: ['Plastic Arts', 'Three-Dimensional Carving & Modelling'],
    regionalNames: ['Shilpa / Murti-kala (South Asia)', 'Chokoku (Japan)'],
    transliterations: ['Shilpakala', 'Chokoku', 'Scultura'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'sculpture',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Carved & Cast Sculpture', 'Spatial & Assemblage Sculpture', 'Relief Sculpture'],
    individualArtForms: ['Stone Carving', 'Bronze Lost-Wax Casting', 'Terracotta & Clay Modelling', 'Wood Sculpture'],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: subtractive carving, lost-wax casting, assemblage'],
    materialsAndTools: ['Pending source verification: marble, granite, timber, bronze, terracotta, chisels, kilns'],
    relatedAcademicSubjects: ['Archaeology', 'Metallurgy', 'Conservation & Heritage Studies'],
    regionalAssociations: ['West & Central Africa wood/metal canons, South & Southeast Asian temple/stone sculpture, Mesoamerica, East Asia, Mediterranean/Europe'],
    keywords: ['sculpture', 'carving', 'casting', 'bronze', 'relief', 'assemblage'],
    plannedSourceCategories: [
      'academic_book',
      'museum_collection',
      'national_archive',
      'unesco_documentation',
      'cultural_institution_documentation',
    ],
    documentedGaps: [
      'Sacred/ceremonial carving consultation boundaries require cultural review mapping',
      'No verified country associations logged yet',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Sculpture. Cover subtractive, additive, foundry, and spatial assembly practices across documented regional traditions.',
    researchQuestions:
      '1. Which regional bronze-casting and stone-carving lineages require distinct cultural attribution rather than generic stylistic grouping?\n2. What ICCROM/ICOM conservation standards govern monumental and sacred sculpture documentation?',
    consultationRequired: true,
  },
  {
    id: 'AO-RES-VOL01-04',
    slug: 'printmaking',
    title: 'Printmaking',
    alternativeNames: ['Fine Art Print Processes', 'Original Graphic Editions'],
    regionalNames: ['Moku-hanga / Ukiyo-e Woodblock (Japan)', 'Banhua (China)', 'Estampe (French)'],
    transliterations: ['Banhua', 'Mokuhanga', 'Estampe', 'Grafika'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'printmaking',
    extraVolumeIds: ['artopedia-vol-10'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Relief Printmaking', 'Intaglio Printmaking', 'Planographic & Lithographic Printmaking', 'Stencil & Screenprint'],
    individualArtForms: ['Woodblock Print', 'Etching', 'Engraving', 'Lithography', 'Serigraphy'],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: woodcut, linocut, etching, engraving, aquatint, drypoint, lithography'],
    materialsAndTools: ['Pending source verification: woodblocks, copper/zinc plates, limestone, burins, printing presses'],
    relatedAcademicSubjects: ['Book History', 'Print Culture Studies', 'Chemistry of Etching'],
    regionalAssociations: ['East Asia (China, Korea, Japan), Europe, Latin America, Global contemporary workshops'],
    keywords: ['printmaking', 'woodcut', 'etching', 'lithography', 'edition', 'intaglio', 'relief'],
    plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'university_publication'],
    documentedGaps: [
      'Latin American collective printshop workshops (e.g., Taller de Gráfica Popular lineages) need verified historical dossiers',
      'Source citations not yet collected',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Printmaking. Research matrix-based editioned print traditions across East Asian, European, Latin American, and global workshops.',
    researchQuestions:
      '1. How did East Asian water-based woodblock printmaking differ materially from European oil-ink relief traditions?\n2. How does Artopedia separate original fine art printmaking (Vol I) from commercial offset/editorial print design (Vol X)?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-05',
    slug: 'calligraphy',
    title: 'Calligraphy',
    alternativeNames: ['Artistic Script & Penmanship Tradition'],
    regionalNames: ['Khatt / Husn-i Khatt (Arabic/Persian)', 'Shufa (Chinese)', 'Shodo (Japanese)', 'Seoye (Korean)'],
    transliterations: ['Shufa', 'Shodo', 'Seoye', 'Khatt', 'Kaligrafiya'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'calligraphy',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10', 'artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Brush Calligraphy', 'Reed-Pen & Broad-Nib Calligraphy', 'Architectural & Monumental Epigraphy'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: brush modulation, reed pen nib cutting, geometric script proportion'],
    materialsAndTools: ['Pending source verification: qalam/reed pens, animal-hair brushes, soot inks, sized paper, vellum'],
    relatedAcademicSubjects: ['Palaeography', 'Epigraphy', 'Philology', 'Manuscript Studies'],
    regionalAssociations: ['East Asia, Islamic world, Europe, Ethiopia (Geʽez), South & Southeast Asia'],
    keywords: ['calligraphy', 'script', 'qalam', 'shufa', 'shodo', 'khatt', 'manuscripts'],
    plannedSourceCategories: [
      'academic_book',
      'unesco_documentation',
      'museum_collection',
      'historical_manuscript',
      'national_archive',
    ],
    documentedGaps: [
      'Verified UNESCO Intangible Cultural Heritage inscriptions per script tradition must be checked individually before citing',
      'Ethiopian and Southeast Asian script aesthetics require specialist consultation',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Calligraphy. Survey codified script aesthetics across Arabic, Persian, East Asian, South Asian, Latin, and Ethiopian manuscript traditions.',
    researchQuestions:
      '1. What are the verified proportional canons (e.g., Ibn Muqla al-khatt al-mansub, regular/running/cursive scripts) recorded in primary treatises?\n2. Which calligraphy traditions hold verified UNESCO ICH status vs national heritage registries?',
    consultationRequired: true,
  },
  {
    id: 'AO-RES-VOL01-06',
    slug: 'mural-arts',
    title: 'Mural Arts',
    alternativeNames: ['Wall Painting & Architectural Muralism'],
    regionalNames: ['Fresco / Affresco', 'Bhitti-chitra (India)'],
    transliterations: ['Bhittichitra', 'Affresco', 'Muralismo'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'mural-arts',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-14'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Fresco & Lime-Plaster Painting', 'Civic & Social Muralism', 'Sacred & Rock-Shelter Wall Art'],
    individualArtForms: [],
    stylesAndMovements: ['Buon Fresco', 'Mexican Muralism (comparative research needed)'],
    techniquesAndMethods: ['Pending source verification: buon fresco, fresco secco, tempera on plaster, lime-wash wall painting'],
    materialsAndTools: ['Pending source verification: slaked lime plaster, earth pigments, natural binders, scaffolding'],
    relatedAcademicSubjects: ['Architectural Conservation', 'Cultural Heritage Management', 'Art History'],
    regionalAssociations: ['Global vernacular, rock-art, sacred cave/temple murals, Renaissance Italy, 20th-century Latin America & civic muralism'],
    keywords: ['mural', 'fresco', 'wall painting', 'cave art', 'architecture'],
    plannedSourceCategories: [
      'academic_book',
      'unesco_documentation',
      'museum_collection',
      'government_cultural_institution',
      'community_oral_history',
    ],
    documentedGaps: [
      'Distinction between living ritual domestic murals (linked Vol XIV) and civic muralism (linked Vol XI) requires detailed cross-referencing',
      'Conservation literature citations pending collection',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Mural Arts. Examine rock-shelter, sacred, domestic vernacular, and civic architectural wall painting traditions.',
    researchQuestions:
      '1. Which primary ICCROM and national conservation dossiers establish dating and pigment chemistry for historical lime-plaster murals?\n2. Where do community ritual murals require explicit attribution and consultation permissions?',
    consultationRequired: true,
  },
  {
    id: 'AO-RES-VOL01-07',
    slug: 'illustration',
    title: 'Illustration',
    alternativeNames: ['Narrative, Manuscript & Scientific Illustration'],
    regionalNames: ['Miniatures / Manuscript Illumination', 'Sashie (Japanese)'],
    transliterations: ['Sashie', 'Miniatura', 'Enluminure'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'illustration',
    extraVolumeIds: ['artopedia-vol-05', 'artopedia-vol-10'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Narrative & Book Illustration', 'Scientific & Botanical Illustration', 'Manuscript Illumination'],
    individualArtForms: ['Botanical Illustration', 'Medical & Anatomical Illustration'],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: narrative composition, scientific specimen rendering, reproduction prep'],
    materialsAndTools: ['Pending source verification: dip pens, gouache, watercolour, scratchboard, archival paper'],
    relatedAcademicSubjects: ['Visual Communication', 'Botanical & Natural History', 'Publishing Studies'],
    regionalAssociations: ['Global manuscript illumination, botanical gardens archives, modern book/periodical illustration'],
    keywords: ['illustration', 'botanical', 'illumination', 'narrative', 'book art'],
    plannedSourceCategories: ['academic_book', 'museum_collection', 'university_publication', 'national_archive'],
    documentedGaps: [
      'Cross-volume taxonomy protocol with Volume V (Literature) & Volume X (Graphic Design) needs documented editorial criteria',
      'No primary botanical archive references linked yet',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Illustration (canonical cross-volume record shared with Volumes V & X). Research narrative, manuscript illumination, and scientific illustration lineages.',
    researchQuestions:
      '1. What historical role did botanical and anatomical illustration play in museum and university scientific archives?\n2. How does fine art illustration relate to sequential comic/graphic storytelling and editorial design?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-08',
    slug: 'installation-art',
    title: 'Installation Art',
    alternativeNames: ['Spatial & Environment-Specific Art'],
    regionalNames: ['Kunst im Raum'],
    transliterations: ['Installation'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'installation-art',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Site-Specific Installation', 'Multisensory & Immersive Environments', 'Kinetic & Light Environments'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: site-specific spatial staging, architectural rigging, temporal documentation'],
    materialsAndTools: ['Pending source verification: architectural armatures, lighting instruments, multisensory objects'],
    relatedAcademicSubjects: ['Museum Studies', 'Spatial Theory', 'Time-Based Media Conservation'],
    regionalAssociations: ['International museum & biennale practice from 1960s onward (global comparative scope)'],
    keywords: ['installation', 'site-specific', 'spatial art', 'environment', 'immersive'],
    plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'cultural_institution_documentation'],
    documentedGaps: [
      'Early precursors (Constructivist spatial rooms, Gutai outdoor/stage environments, Neo-Concrete environments) need verified multi-region timelines',
      'No conservation source references attached yet',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Installation Art. Investigate immersive three-dimensional gallery and site-responsive spatial environments.',
    researchQuestions:
      '1. Which verified museum conservation frameworks document ephemeral and re-installable spatial works?\n2. How did non-European spatial movements (e.g., Gutai, Brazilian Neo-Concretism) shape installation history?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-09',
    slug: 'conceptual-art',
    title: 'Conceptual Art',
    alternativeNames: ['Idea-Based & Proposition Art'],
    regionalNames: ['Arte Conceptual', 'Gainen Geijutsu (Japanese)'],
    transliterations: ['Gainen Geijutsu', 'Arte Conceptual'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'conceptual-art',
    extraVolumeIds: ['artopedia-vol-15'],
    articleTypeTarget: 'historical-movement',
    subDisciplines: ['Instructional & Score Works', 'Institutional Critique', 'Linguistic & Archival Conceptualism'],
    individualArtForms: [],
    stylesAndMovements: ['Conceptual Art', 'Global Conceptualisms'],
    techniquesAndMethods: ['Pending source verification: instructional scores, linguistic propositions, archival documentation'],
    materialsAndTools: ['Pending source verification: text documentation, certificates, photography, index cards'],
    relatedAcademicSubjects: ['Philosophy of Art', 'Aesthetics', 'Semiotics', 'Global Modernism'],
    regionalAssociations: ['Latin America, Eastern Europe, East Asia, Africa, North America, Western Europe'],
    keywords: ['conceptual', 'dematerialisation', 'proposition', 'institutional critique', 'manifesto'],
    plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'university_publication'],
    documentedGaps: [
      'Global Conceptualisms beyond Anglo-American canon require Latin American, Eastern European, and Asian primary exhibition citations',
      'Source bibliography currently uncollected',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Conceptual Art. Document international conceptual movements beyond Western-only narratives using primary manifestos and scholarly monographs.',
    researchQuestions:
      '1. How did socio-political conceptualisms in Latin America and Eastern Europe diverge from Anglo-American analytic conceptual art?\n2. Which primary museum exhibition catalogues verify key chronologies?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-10',
    slug: 'land-art',
    title: 'Land Art',
    alternativeNames: ['Earth Art & Environmental Earthworks'],
    regionalNames: ['Earthworks'],
    transliterations: ['Land Art'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'land-art',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Earthworks & Geomorphic Interventions', 'Ephemeral Natural Interventions', 'Ecological Land Practice'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: earthwork shaping, natural erosion staging, aerial documentation'],
    materialsAndTools: ['Pending source verification: soil, stone, salt, water, botanical matter, surveying tools'],
    relatedAcademicSubjects: ['Environmental Aesthetics', 'Landscape Studies', 'Geomorphology'],
    regionalAssociations: ['Arid basins, coastal and rural terrains worldwide (comparative environmental ethics review needed)'],
    keywords: ['land art', 'earthworks', 'environment', 'landscape', 'ecological art'],
    plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'cultural_institution_documentation'],
    documentedGaps: [
      'Clear scholarly distinction required between 1960s industrial Earthworks, ecological art, and indigenous ceremonial earth traditions (which must NOT be conflated)',
      'Environmental stewardship literature pending source discovery',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Land Art. Examine earthworks, site-integrated natural interventions, ecological stewardship debates, and documentation practices.',
    researchQuestions:
      '1. How do contemporary environmental scholars evaluate the ecological impact of monumental mid-20th-century earthworks?\n2. How must Artopedia separate contemporary Land Art from ancestral indigenous geoglyphs or sacred landscape traditions (Volume XIV)?',
    consultationRequired: true,
  },
  {
    id: 'AO-RES-VOL01-11',
    slug: 'public-art',
    title: 'Public Art',
    alternativeNames: ['Civic Art & Socially Situated Public Works'],
    regionalNames: ['Kunst im öffentlichen Raum'],
    transliterations: ['Art Public'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'public-art',
    extraVolumeIds: ['artopedia-vol-11', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Civic Monuments & Memorials', 'Percent-for-Art Commissions', 'Community & Participatory Public Art'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: civic commissioning, participatory co-design, weatherproof fabrication'],
    materialsAndTools: ['Pending source verification: architectural bronze, weathering steel, ceramic mosaic, mineral paints'],
    relatedAcademicSubjects: ['Urban Studies', 'Cultural Policy', 'Heritage Law'],
    regionalAssociations: ['Urban & civic cultural frameworks across multiple municipalities and nations'],
    keywords: ['public art', 'civic space', 'monument', 'memorial', 'urban design'],
    plannedSourceCategories: [
      'academic_book',
      'government_cultural_institution',
      'peer_reviewed_journal',
      'cultural_institution_documentation',
    ],
    documentedGaps: [
      'Municipal commissioning & cultural policy citations across Asia, Africa, Europe, and Americas not yet compiled',
      'Country associations empty',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Public Art. Research monuments, civic commissions, community-engaged public works, and municipal cultural policy frameworks.',
    researchQuestions:
      '1. How do municipal public art ordinances and heritage laws govern conservation, public ownership, and contestation of civic monuments?\n2. What participatory models define socially engaged public commissions globally?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-12',
    slug: 'mixed-media-art',
    title: 'Mixed Media Art',
    alternativeNames: ['Multi-Material Studio Synthesis'],
    regionalNames: ['Techniques Mixtes'],
    transliterations: ['Techniques Mixtes'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'mixed-media-art',
    extraVolumeIds: ['artopedia-vol-08', 'artopedia-vol-12'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Collage & Papier Collé', 'Assemblage', 'Hybrid Encaustic & Textile Layering'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: collage, bricolage, encaustic-pigment layering, textile-paint assembly'],
    materialsAndTools: ['Pending source verification: archival adhesives, papers, found objects, textiles, binders'],
    relatedAcademicSubjects: ['Modern Art History', 'Materials Conservation'],
    regionalAssociations: ['Cross-disciplinary global modern & contemporary atelier practices'],
    keywords: ['mixed media', 'collage', 'assemblage', 'bricolage', 'hybrid materials'],
    plannedSourceCategories: ['academic_book', 'museum_collection', 'peer_reviewed_journal'],
    documentedGaps: [
      'Technical conservation terminology (collage vs assemblage vs multimedia) needs verified glossary entries',
      'Source discovery not yet initiated',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Mixed Media Art. Study cross-material studio synthesis, collage, assemblage, and structural conservation challenges.',
    researchQuestions:
      '1. What distinguishes Mixed Media (material synthesis within a visual work) from Multimedia / Interdisciplinary Art (Volume XV)?\n2. Which museum conservation studies address incompatible material aging in modern collage and assemblage?',
    consultationRequired: false,
  },
  {
    id: 'AO-RES-VOL01-13',
    slug: 'contemporary-fine-arts',
    title: 'Contemporary Fine Arts',
    alternativeNames: ['Post-1970 Global Fine Art Practice'],
    regionalNames: ['Art Contemporain', 'Arte Contemporáneo'],
    transliterations: ['Art Contemporain'],
    classificationLevel: 'L2',
    linkedDisciplineId: 'contemporary-fine-arts',
    extraVolumeIds: ['artopedia-vol-12', 'artopedia-vol-15'],
    articleTypeTarget: 'major-discipline',
    subDisciplines: ['Research-Based Studio Art', 'Global Biennale & Curatorial Practice', 'Transcultural Visual Expression'],
    individualArtForms: [],
    stylesAndMovements: [],
    techniquesAndMethods: ['Pending source verification: expanded studio practice, research-based art, hybrid workflows'],
    materialsAndTools: ['Pending source verification: diverse physical, archival, and studio media'],
    relatedAcademicSubjects: ['Curatorial Studies', 'Biennale & Exhibition History', 'Global Art Criticism'],
    regionalAssociations: ['Multi-continental contemporary visual practice across Africa, Asia, Americas, Europe, Oceania'],
    keywords: ['contemporary art', 'biennale', 'global modernism', 'curatorial', 'studio practice'],
    plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'cultural_institution_documentation'],
    documentedGaps: [
      'Requires balanced global curatorial monographs across African, Asian, Latin American, Oceanian, and European institutions',
      'Chronological periodisation debates require explicit scholarly citations',
    ],
    scopePrompt:
      'Initial Volume 01 foundational inventory record for Contemporary Fine Arts. Map post-1970 to present-day global studio, institutional, and biennale fine art discourse.',
    researchQuestions:
      '1. How do contemporary art historians define shifting chronological markers for the "contemporary" across different regions?\n2. Which institutional archives and peer-reviewed journals document contemporary fine art ecosystems across all continents?',
    consultationRequired: false,
  },
];

function createBlankCulturalEthics(
  consultationRequired = false,
  isRestrictedSacred = false
): CmsResearchCulturalEthics {
  return {
    communityAttribution: '',
    traditionalTerminology: '',
    provenanceNote: '',
    consultationRequired,
    publicationPermissionStatus: isRestrictedSacred
      ? 'restricted_no_publish'
      : consultationRequired
      ? 'consultation_pending'
      : 'open',
    isRestrictedSacred,
    communityReviewApproved: false,
  };
}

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

function mapDisciplineKindToArticleType(disc: DisciplineRecord): CmsResearchRecord['articleTypeTarget'] {
  if (disc.entityKind === 'art-form') return 'individual-art-form';
  if (disc.entityKind === 'style-tradition') return 'artistic-style';
  if (disc.entityKind === 'movement') return 'historical-movement';
  if (disc.entityKind === 'technique') return 'technique-methodology';
  if (disc.level === 'L3') return 'sub-discipline';
  return 'major-discipline';
}

function normalizeTextForDup(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Deterministic Inventory Completeness & Gap Detector.
 * Scans canonical 15-volume structure, 160+ taxonomy disciplines, inventory records, references,
 * and relationships to generate human-reviewable suggestions.
 * NEVER auto-creates finished articles or auto-publishes records.
 */
export function detectInventoryGaps(store: {
  researchRecords?: Record<string, CmsResearchRecord>;
  references?: Record<string, { id: string }>;
  gapSuggestions?: Record<string, CmsInventoryGapSuggestion>;
  countryDossiers?: Record<string, CmsCountryResearchDossier>;
}): CmsInventoryGapSuggestion[] {
  const records = Object.values(store.researchRecords || {});
  const prevMap = store.gapSuggestions || {};
  const now = new Date().toISOString();
  const nextSuggestions: Record<string, CmsInventoryGapSuggestion> = {};

  const addSuggestion = (item: Omit<CmsInventoryGapSuggestion, 'status' | 'detectedAt'>) => {
    const prev = prevMap[item.id];
    nextSuggestions[item.id] = {
      ...item,
      status: prev ? prev.status : 'open',
      reviewerNote: prev?.reviewerNote,
      reviewedBy: prev?.reviewedBy,
      reviewedAt: prev?.reviewedAt,
      detectedAt: prev?.detectedAt || now,
    };
  };

  // 1. Check for L2 canonical disciplines missing from Research Inventory
  const indexedDisciplineIds = new Set(
    records.map((r) => r.linkedDisciplineId).filter(Boolean) as string[]
  );
  const indexedSlugs = new Set(records.map((r) => r.slug.toLowerCase()));
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    if (disc.level === 'L2' && !indexedDisciplineIds.has(disc.id) && !indexedSlugs.has(disc.slug.toLowerCase())) {
      addSuggestion({
        id: `GAP-DISC-${disc.id}`,
        gapType: 'missing_discipline',
        severity: 'high',
        volumeId: disc.primaryVolumeId,
        targetDisciplineId: disc.id,
        title: `Unindexed Major Discipline: ${disc.title}`,
        description: `Canonical L2 discipline "${disc.title}" (${disc.primaryVolumeId}) does not yet have a corresponding Research Inventory record.`,
        suggestedAction: `Register "${disc.title}" in Research Inventory with status "Identified" and Priority 1.`,
      });
    }
  }

  // 2. Check individual inventory records for structural/completeness gaps
  const seenNormalizedTitles = new Map<string, CmsResearchRecord>();
  for (const rec of records) {
    if (rec.status === 'archived') continue;

    // Duplicate title / normalized name detection
    const normTitle = normalizeTextForDup(rec.title);
    const prevRec = seenNormalizedTitles.get(normTitle);
    if (prevRec && prevRec.id !== rec.id) {
      addSuggestion({
        id: `GAP-DUP-${prevRec.id}-${rec.id}`,
        gapType: 'potential_duplicate',
        severity: 'high',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Potential Duplicate Record: ${rec.title}`,
        description: `"${rec.title}" (${rec.id}) matches "${prevRec.title}" (${prevRec.id}). Consolidate into one canonical record with cross-volume associations.`,
        suggestedAction: 'Merge overlapping entry or clarify distinction via parent/child classification.',
      });
    } else {
      seenNormalizedTitles.set(normTitle, rec);
    }

    // Missing classification level or parent link for sub-levels
    if (!rec.classificationLevel || (rec.classificationLevel !== 'L2' && rec.classificationLevel !== 'L1' && !rec.parentRecordId && !rec.linkedDisciplineId)) {
      addSuggestion({
        id: `GAP-CLASS-${rec.id}`,
        gapType: 'incomplete_classification',
        severity: 'medium',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Incomplete Classification Hierarchy: ${rec.title}`,
        description: `Record ${rec.id} is missing classification level or parent discipline relationship.`,
        suggestedAction: 'Assign L2–L6 classification level and link parent canonical record.',
      });
    }

    // Missing country associations
    if (!rec.countryLinks || rec.countryLinks.length === 0) {
      addSuggestion({
        id: `GAP-CNTRY-${rec.id}`,
        gapType: 'missing_country_links',
        severity: rec.priority === 1 ? 'high' : 'medium',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Missing Country Associations: ${rec.title}`,
        description: `${rec.id} ("${rec.title}") has 0 country links distinguishing origin, historical, current, or diaspora practice.`,
        suggestedAction: 'Review primary and regional literature and map typed country associations.',
      });
    }

    // Missing planned sources & references
    const hasRefs = (rec.referenceIds || []).length > 0;
    const hasPlannedSources = (rec.plannedSourceCategories || []).length > 0;
    if (!hasRefs && !hasPlannedSources) {
      addSuggestion({
        id: `GAP-SRC-${rec.id}`,
        gapType: 'missing_source_discovery',
        severity: rec.priority === 1 ? 'high' : 'medium',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Missing Source Discovery Plan: ${rec.title}`,
        description: `${rec.id} has neither planned archival/academic source categories nor linked bibliography records.`,
        suggestedAction: 'Define target institutional/scholarly source categories and initiate Source Discovery.',
      });
    }

    // Missing sub-disciplines on L2 Major Disciplines
    if (
      (rec.classificationLevel === 'L2' || rec.category === 'major_discipline') &&
      (!rec.inventoryBranches?.subDisciplines || rec.inventoryBranches.subDisciplines.length === 0)
    ) {
      addSuggestion({
        id: `GAP-SUB-${rec.id}`,
        gapType: 'missing_sub_disciplines',
        severity: 'low',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Sub-disciplines Undefined: ${rec.title}`,
        description: `Major discipline ${rec.id} currently has no sub-discipline branches listed in inventory.`,
        suggestedAction: 'Map verified sub-disciplines during taxonomy scoping.',
      });
    }

    // Missing alternative / regional / transliteration names on Priority 1 records
    if (
      rec.priority === 1 &&
      (!rec.alternativeNames || rec.alternativeNames.length === 0) &&
      (!rec.regionalNames || rec.regionalNames.length === 0)
    ) {
      addSuggestion({
        id: `GAP-ALT-${rec.id}`,
        gapType: 'missing_alternative_names',
        severity: 'low',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Missing Alternative / Regional Names: ${rec.title}`,
        description: `Priority 1 record ${rec.id} lacks alternative terminology, regional names, or transliterations.`,
        suggestedAction: 'Add documented linguistic variants and non-English terminology notes.',
      });
    }

    // Unassigned Priority 1/2 records
    if ((rec.priority === 1 || rec.priority === 2) && !rec.assignedResearcherId) {
      addSuggestion({
        id: `GAP-ASSIGN-${rec.id}`,
        gapType: 'unassigned_topic',
        severity: rec.priority === 1 ? 'medium' : 'low',
        volumeId: rec.primaryVolumeId,
        targetRecordId: rec.id,
        title: `Unassigned Core Topic: ${rec.title}`,
        description: `Priority ${rec.priority} record ${rec.id} does not yet have an assigned researcher.`,
        suggestedAction: 'Assign a qualified specialist researcher or include topic in an upcoming Research Batch.',
      });
    }
  }

  // 3. Volume completeness checks across all 15 volumes
  for (const vol of SEQUENTIAL_15_VOLUMES) {
    const volRecs = records.filter((r) => r.primaryVolumeId === vol.volumeId || r.volumeIds.includes(vol.volumeId));
    const withSources = volRecs.filter((r) => (r.referenceIds || []).length > 0).length;
    if (volRecs.length < 5 || (vol.order === 1 && withSources === 0)) {
      addSuggestion({
        id: `GAP-VOL-${vol.volumeId}`,
        gapType: 'incomplete_volume',
        severity: vol.order === 1 ? 'high' : 'low',
        volumeId: vol.volumeId,
        title: `Incomplete Research Coverage: Vol. ${String(vol.order).padStart(2, '0')} — ${vol.title}`,
        description:
          volRecs.length < 5
            ? `Volume has only ${volRecs.length} indexed inventory topics.`
            : `Volume ${vol.order} has ${volRecs.length} inventory topics, of which ${withSources} currently hold verified bibliography records.`,
        suggestedAction: 'Schedule sequential source discovery batch and expand discipline & country mapping.',
      });
    }
  }

  // 4. Global 195-country programme gap alerts
  const countryGaps = detectCountryResearchGaps(store, prevMap, now);
  for (const cg of countryGaps) {
    nextSuggestions[cg.id] = cg;
  }

  store.gapSuggestions = nextSuggestions;
  return Object.values(nextSuggestions).sort((a, b) => {
    const sevOrder = { high: 0, medium: 1, low: 2 };
    if (a.status !== b.status) return a.status === 'open' ? -1 : b.status === 'open' ? 1 : 0;
    return sevOrder[a.severity] - sevOrder[b.severity];
  });
}

/**
 * Non-destructively initializes the 15-volume sequential research programme,
 * enriches & upgrades existing Volume 01 records to Prompt 16 schema,
 * seeds canonical L2 domains across all 15 volumes as honest `identified` records,
 * and initializes structured Pilot Batches + Gap Detection queue.
 * Never overwrites existing user-edited fields or creates fake articles.
 */
export function ensureResearchProgrammeSeeded(store: {
  researchProgramVolumes?: Record<string, CmsResearchVolumeProgramState>;
  researchRecords?: Record<string, CmsResearchRecord>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  gapSuggestions?: Record<string, CmsInventoryGapSuggestion>;
  references?: Record<string, CmsReferenceRecord>;
  articlePlans?: Record<string, CmsArticlePlan>;
  articles?: Record<string, CmsArticleRecord>;
  relationships?: Record<string, CmsKnowledgeRelationship>;
  countryDossiers?: Record<string, any>;
  countryOverrides?: Record<string, any>;
  volume01BatchAInitializedAt?: string;
  countryBatchAInitializedAt?: string;
}): {
  volumesSeeded: number;
  pilotRecordsSeeded: number;
  globalDisciplinesSeeded: number;
  batchesSeeded: number;
  volume01ExpandedAdded: number;
  countryDossiersSeeded: number;
} {
  const now = new Date().toISOString();
  if (!store.researchProgramVolumes) store.researchProgramVolumes = {};
  if (!store.researchRecords) store.researchRecords = {};
  if (!store.researchBatches) store.researchBatches = {};
  if (!store.gapSuggestions) store.gapSuggestions = {};
  if (!store.articlePlans) store.articlePlans = {};
  if (!store.articles) store.articles = {};
  if (!store.relationships) store.relationships = {};
  if (!store.references) store.references = {};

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
            ? 'Active Pilot Volume: Visual & Fine Arts 13-discipline master inventory & batch programme.'
            : `Queued sequentially pending Volume 01–${String(vol.order - 1).padStart(2, '0')} milestones; foundational L2 inventory indexed.`,
      };
      volumesSeeded++;
    }
  }

  // Upgrade existing records non-destructively to Prompt 16 schema + 14-state statuses
  for (const rec of Object.values(store.researchRecords)) {
    rec.status = normalizeResearchStatus(rec.status);
    if (!rec.classificationLevel) {
      rec.classificationLevel =
        rec.category === 'major_discipline'
          ? 'L2'
          : rec.category === 'sub_discipline'
          ? 'L3'
          : rec.category === 'individual_art_form'
          ? 'L4'
          : rec.category === 'style_movement'
          ? 'L5'
          : 'L6';
    }
    if (!rec.priority) {
      rec.priority = rec.isPilotTopic || rec.classificationLevel === 'L2' ? 1 : 2;
    }
    if (!rec.sourceDiscoveryStatus) {
      rec.sourceDiscoveryStatus =
        rec.referenceIds.length > 0
          ? 'initial_sources_mapped'
          : rec.plannedSourceCategories && rec.plannedSourceCategories.length > 0
          ? 'planned'
          : 'not_started';
    }
    if (!rec.culturalEthics) {
      rec.culturalEthics = createBlankCulturalEthics(
        rec.requiresCulturalValidation,
        rec.restrictedSacredKnowledge
      );
    }
    if (!rec.alternativeNames) rec.alternativeNames = [];
    if (!rec.regionalNames) rec.regionalNames = [];
    if (!rec.transliterations) rec.transliterations = [];
    if (!rec.relatedRecordIds) rec.relatedRecordIds = [];
    if (!rec.plannedSourceCategories) rec.plannedSourceCategories = [];
    if (!rec.documentedGaps) rec.documentedGaps = [];
    if (!rec.keywords) rec.keywords = [];
    if (!rec.regionalAssociations) rec.regionalAssociations = [];
  }

  // 1. Seed & backfill the 13 Volume 01 Pilot Records cleanly
  let pilotRecordsSeeded = 0;
  for (const seed of VOLUME_01_PILOT_DISCIPLINES) {
    const existing =
      store.researchRecords[seed.id] ||
      Object.values(store.researchRecords).find(
        (r) =>
          r.primaryVolumeId === 'artopedia-vol-01' &&
          (r.slug === seed.slug || r.linkedDisciplineId === seed.linkedDisciplineId)
      );

    if (!existing) {
      store.researchRecords[seed.id] = {
        id: seed.id,
        slug: seed.slug,
        title: seed.title,
        alternativeNames: [...seed.alternativeNames],
        regionalNames: [...seed.regionalNames],
        transliterations: [...seed.transliterations],
        category: 'major_discipline',
        classificationLevel: seed.classificationLevel,
        primaryVolumeId: 'artopedia-vol-01',
        volumeIds: ['artopedia-vol-01', ...seed.extraVolumeIds],
        relatedRecordIds: [],
        linkedDisciplineId: seed.linkedDisciplineId,
        articleTypeTarget: seed.articleTypeTarget,
        status: 'pending_research',
        priority: 1,
        priorityRationale: 'Volume 01 Pilot Core Discipline (Foundational Knowledge Pillar).',
        sourceDiscoveryStatus: 'planned',
        plannedSourceCategories: [...seed.plannedSourceCategories],
        documentedGaps: [...seed.documentedGaps],
        researchDescription: seed.scopePrompt,
        researchQuestions: seed.researchQuestions,
        keywords: [...seed.keywords],
        regionalAssociations: [...seed.regionalAssociations],
        culturalTraditionSummary: 'Comparative multi-regional traditions pending verified primary & scholarly attribution.',
        historicalPeriodSummary: 'Pending verified chronological source mapping.',
        isPilotTopic: true,
        requiresCulturalValidation: seed.consultationRequired,
        restrictedSacredKnowledge: false,
        culturalEthics: createBlankCulturalEthics(seed.consultationRequired, false),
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
    } else {
      // Non-destructive Prompt 16 enrichment on existing Pilot Record (only fill empty fields)
      if (!existing.alternativeNames?.length) existing.alternativeNames = [...seed.alternativeNames];
      if (!existing.regionalNames?.length) existing.regionalNames = [...seed.regionalNames];
      if (!existing.transliterations?.length) existing.transliterations = [...seed.transliterations];
      if (!existing.plannedSourceCategories?.length) {
        existing.plannedSourceCategories = [...seed.plannedSourceCategories];
        if (existing.sourceDiscoveryStatus === 'not_started') {
          existing.sourceDiscoveryStatus = 'planned';
        }
      }
      if (!existing.documentedGaps?.length) existing.documentedGaps = [...seed.documentedGaps];
      if (!existing.researchDescription) existing.researchDescription = seed.scopePrompt;
      if (!existing.researchQuestions) existing.researchQuestions = seed.researchQuestions;
      if (!existing.keywords?.length) existing.keywords = [...seed.keywords];
      if (!existing.regionalAssociations?.length) existing.regionalAssociations = [...seed.regionalAssociations];
      if (!existing.priorityRationale) {
        existing.priorityRationale = 'Volume 01 Pilot Core Discipline (Foundational Knowledge Pillar).';
      }
    }
  }

  // 2. Populate canonical L2 Domain Inventory across Volumes 02–15 from ALL_DISCIPLINE_RECORDS
  //    Strictly tagged as `status: 'identified'` (never claiming research has been done).
  let globalDisciplinesSeeded = 0;
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    if (disc.level !== 'L2') continue;
    const alreadyExists = Object.values(store.researchRecords).some(
      (r) =>
        r.linkedDisciplineId === disc.id ||
        r.slug.toLowerCase() === disc.slug.toLowerCase()
    );
    if (alreadyExists) continue;

    const id = `AO-RES-${disc.primaryVolumeId.replace('artopedia-vol-', 'V')}-${disc.slug
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '-')
      .slice(0, 28)}`;

    if (store.researchRecords[id]) continue;

    const consultationRequired =
      disc.primaryVolumeId === 'artopedia-vol-14' ||
      disc.traditions.includes('indigenous') ||
      disc.traditions.includes('folk');

    store.researchRecords[id] = {
      id,
      slug: disc.slug,
      title: disc.title,
      alternativeNames: disc.alternativeNames.map((a) => a.term),
      regionalNames: disc.alternativeNames
        .filter((a) => a.language)
        .map((a) => `${a.term} (${a.language})`),
      transliterations: disc.alternativeNames
        .filter((a) => a.kind === 'translation')
        .map((a) => a.term),
      category: 'major_discipline',
      classificationLevel: 'L2',
      primaryVolumeId: disc.primaryVolumeId,
      volumeIds: Array.from(new Set([disc.primaryVolumeId, ...disc.relatedVolumeIds])),
      relatedRecordIds: [],
      linkedDisciplineId: disc.id,
      articleTypeTarget: mapDisciplineKindToArticleType(disc),
      status: 'identified',
      priority: 1,
      priorityRationale: `Foundational Major Discipline (Level 2) indexed for ${disc.primaryVolumeId}.`,
      sourceDiscoveryStatus: 'not_started',
      plannedSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'unesco_documentation'],
      documentedGaps: [
        'Primary and scholarly source discovery not yet started',
        'Country associations pending multi-regional mapping',
        'Sub-disciplines and specialised branches pending taxonomy expansion',
      ],
      researchDescription: disc.introduction,
      researchQuestions: `1. Map sub-disciplines, regional nomenclature, and earliest documented evidence for ${disc.title}.\n2. Identify UNESCO, museum, national archive, and peer-reviewed scholarly literature.`,
      keywords: [disc.slug, ...disc.traditions],
      regionalAssociations: [],
      culturalTraditionSummary: disc.scopeDefinition,
      historicalPeriodSummary: 'Pending chronological source compilation.',
      isPilotTopic: false,
      requiresCulturalValidation: consultationRequired,
      restrictedSacredKnowledge: false,
      culturalEthics: createBlankCulturalEthics(consultationRequired, false),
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
        relatedAcademicSubjects: [...disc.relatedEncyclopediaSubjects],
      },
      countryLinks: [],
      referenceIds: [],
      dossier: createBlankDossier(disc.introduction, ''),
      verification: createBlankVerification(),
      qualityAssessment: createBlankQualityAssessment(),
      createdAt: now,
      updatedAt: now,
      updatedBy: '15-Volume Inventory Seeder',
    };
    globalDisciplinesSeeded++;
  }

  // 3. Seed structured Volume 01 Article Production Pilot Plans
  ensureVolume01ArticlePilotSeeded(store as Parameters<typeof ensureVolume01ArticlePilotSeeded>[0]);

  // 4. Expand Volume 01 L3–L6 hierarchy, multi-regional country links (unverified),
  //    knowledge relationships, and aligned Batch A (active) / Batch B & C (queued/locked).
  const vol01Expansion = ensureVolume01HierarchyAndBatches(store);

  // 5. Execute initial controlled Batch A dossiers & 16-section unverified draft scaffolds once
  //    (Painting, Drawing, Sculpture, Printmaking — NEVER touching Batches B or C or auto-publishing).
  if (!store.volume01BatchAInitializedAt) {
    executeVolume01BatchA(store, 'Volume 01 Population Engine', 'system-vol01-seed');
    store.volume01BatchAInitializedAt = new Date().toISOString();
  }

  // 6. Initialize 195-country global research programme & Batch A (Asia) initial scaffold
  const countrySeedResult = ensureCountryProgrammeSeeded(store);

  // 7. Refresh deterministic Gap Detection suggestions (preserving reviewer decisions)
  detectInventoryGaps(store);

  return {
    volumesSeeded,
    pilotRecordsSeeded,
    globalDisciplinesSeeded,
    batchesSeeded: vol01Expansion.batchesAligned + countrySeedResult.countryBatchesSeeded,
    volume01ExpandedAdded: vol01Expansion.expandedRecordsAdded,
    countryDossiersSeeded: countrySeedResult.dossiersSeeded,
  };
}

export function computeHonestPlanReadiness(
  primaryRecord: CmsResearchRecord | undefined,
  linkedArticle: CmsArticleRecord | undefined
): CmsArticlePlanReadiness {
  if (linkedArticle) {
    if (linkedArticle.workflowStage === 'published') return 'published';
    if (linkedArticle.workflowStage === 'approved') return 'approved';
    if (
      linkedArticle.workflowStage === 'academic_review' ||
      linkedArticle.workflowStage === 'cultural_review' ||
      linkedArticle.workflowStage === 'editorial_review'
    ) {
      return 'under_review';
    }
    return 'draft_in_progress';
  }
  if (!primaryRecord || (primaryRecord.referenceIds || []).length === 0) {
    return 'source_discovery_needed';
  }
  const st = normalizeResearchStatus(primaryRecord.status);
  if (
    st === 'dossier_completed' ||
    st === 'article_draft_required' ||
    st === 'article_drafted' ||
    Boolean(primaryRecord.dossier?.completedAt)
  ) {
    return 'ready_for_drafting';
  }
  return 'dossier_preparation';
}

/**
 * Seeds structured Research Scope & Article Production Plans (NOT fake finished articles)
 * for all 13 Volume 01 Visual & Fine Arts Pilot disciplines plus 3 controlled Article Production batches.
 */
export function ensureVolume01ArticlePilotSeeded(store: {
  researchRecords?: Record<string, CmsResearchRecord>;
  researchBatches?: Record<string, CmsResearchBatchJob>;
  articlePlans?: Record<string, CmsArticlePlan>;
  articles?: Record<string, CmsArticleRecord>;
}): { plansSeeded: number; articleBatchesSeeded: number } {
  const now = new Date().toISOString();
  if (!store.articlePlans) store.articlePlans = {};
  if (!store.researchBatches) store.researchBatches = {};

  let plansSeeded = 0;
  for (const seed of VOLUME_01_PILOT_DISCIPLINES) {
    const planId = `AO-PLAN-${seed.id.replace('AO-RES-', '')}`;
    const rec =
      store.researchRecords?.[seed.id] ||
      Object.values(store.researchRecords || {}).find(
        (r) => r.primaryVolumeId === 'artopedia-vol-01' && r.slug === seed.slug
      );
    const linkedArticle =
      rec?.linkedArticleId && store.articles?.[rec.linkedArticleId]
        ? store.articles[rec.linkedArticleId]
        : Object.values(store.articles || {}).find(
            (a) => a.linkedResearchRecordIds?.includes(seed.id) || a.parentDisciplineId === seed.linkedDisciplineId
          );

    if (!store.articlePlans[planId]) {
      const targetRange = CMS_ARTICLE_DEPTH_TARGETS[seed.articleTypeTarget]?.wordRange || '3,000–5,000 words';
      const questions = seed.researchQuestions
        .split('\n')
        .map((l) => l.replace(/^\d+\.\s*/, '').trim())
        .filter(Boolean);

      store.articlePlans[planId] = {
        id: planId,
        title: seed.title,
        articleType: seed.articleTypeTarget,
        primaryVolumeId: 'artopedia-vol-01',
        primaryResearchRecordId: rec?.id || seed.id,
        researchRecordIds: [rec?.id || seed.id],
        linkedArticleId: linkedArticle?.id,
        readinessStage: computeHonestPlanReadiness(rec, linkedArticle),
        researchObjective: seed.scopePrompt,
        scopeBoundaries: `Major Discipline (${seed.classificationLevel}) in Volume I: Visual & Fine Arts. ${
          seed.extraVolumeIds.length > 0
            ? `Cross-volume alignment required with ${seed.extraVolumeIds.join(', ')}.`
            : ''
        }`,
        keyResearchQuestions: questions,
        workingDefinitions:
          rec?.dossier?.workingDefinition ||
          `Working encyclopaedic definition pending primary scholarly source verification (${seed.alternativeNames.join(', ')}).`,
        historicalPeriodCoverage: 'Earliest documented archaeological/archival evidence through contemporary practice (chronology to be verified from primary sources).',
        geographicCoverage: seed.regionalAssociations.join('; ') || 'Multi-continental comparative coverage',
        culturalCommunities: seed.regionalNames.join('; ') || 'Global & regional communities requiring provenance verification',
        classificationNotes: `Level ${seed.classificationLevel} canonical discipline (${seed.slug}). Sub-disciplines: ${seed.subDisciplines.join(', ') || 'Pending mapping'}.`,
        relatedDisciplines: [...seed.relatedAcademicSubjects, ...seed.extraVolumeIds],
        expectedDepth: targetRange,
        requiredSourceCategories: [...seed.plannedSourceCategories],
        citationStyle: 'apa7',
        limitations: seed.documentedGaps.join(' | '),
        specialistReviewRequirements: seed.consultationRequired
          ? 'Academic Reviewer + Cultural Consultant validation required prior to editorial approval.'
          : 'Academic Reviewer peer sign-off & reference verification required prior to editorial approval.',
        outlineSections: CMS_16_SECTION_TEMPLATES.map((tpl, idx) => ({
          sectionKey: tpl.key,
          sectionNumber: tpl.sectionNumber,
          title: tpl.title,
          include: true,
          plannedNotes: `${tpl.guidance}${
            tpl.key === 'types-classification' && seed.subDisciplines.length > 0
              ? ` Cover sub-branches: ${seed.subDisciplines.join(', ')}.`
              : ''
          }`,
          targetWordCount: tpl.key === 'abstract' ? 180 : idx < 8 ? 350 : 220,
        })),
        createdAt: now,
        updatedAt: now,
        updatedBy: 'Volume 01 Article Pilot Planner',
      };
      plansSeeded++;
    } else {
      // Refresh non-destructively so readiness reflects live source/dossier/article progress
      const existingPlan = store.articlePlans[planId];
      if (!existingPlan.linkedArticleId && linkedArticle) {
        existingPlan.linkedArticleId = linkedArticle.id;
      }
      const liveArticle = existingPlan.linkedArticleId
        ? store.articles?.[existingPlan.linkedArticleId]
        : linkedArticle;
      existingPlan.readinessStage = computeHonestPlanReadiness(rec, liveArticle);
    }
  }

  let articleBatchesSeeded = 0;
  const articleBatches = [
    {
      id: 'ARTICLE-BATCH-V01-01',
      name: 'Article Production Batch 1 — Core Visual Pillars (Painting, Drawing, Sculpture, Printmaking, Calligraphy)',
      recordIds: ['AO-RES-VOL01-01', 'AO-RES-VOL01-02', 'AO-RES-VOL01-03', 'AO-RES-VOL01-04', 'AO-RES-VOL01-05'],
      regionScope: 'Global comparative art history (UNESCO, ICOM, museum & university press sources)',
      deliverables: '1) Verified APA/Chicago bibliographies, 2) Completed 17-point research dossiers, 3) Outlined & drafted 16-section manuscripts.',
      reviewReq: 'Academic Peer Review + Cultural Consultant check on Sculpture & Calligraphy.',
    },
    {
      id: 'ARTICLE-BATCH-V01-02',
      name: 'Article Production Batch 2 — Architectural, Narrative & Civic Forms (Mural Arts, Illustration, Installation Art, Public Art)',
      recordIds: ['AO-RES-VOL01-06', 'AO-RES-VOL01-07', 'AO-RES-VOL01-08', 'AO-RES-VOL01-11'],
      regionScope: 'ICCROM conservation records, botanical archives, municipal & museum collections',
      deliverables: 'Cross-volume boundary verification, primary archival sources, and structured drafts.',
      reviewReq: 'Volume Editor cross-check with Vol V, X, XI & Cultural Review for ritual wall traditions.',
    },
    {
      id: 'ARTICLE-BATCH-V01-03',
      name: 'Article Production Batch 3 — Conceptual, Land, Mixed Media & Contemporary Fine Arts',
      recordIds: ['AO-RES-VOL01-09', 'AO-RES-VOL01-10', 'AO-RES-VOL01-12', 'AO-RES-VOL01-13'],
      regionScope: 'Global modernism, Latin American/Asian/African/European curatorial archives',
      deliverables: 'Multi-regional curatorial sources, conservation methodology notes, and structured drafts.',
      reviewReq: 'Academic Peer Review + Cultural demarcation review for Land Art vs Vol XIV indigenous traditions.',
    },
  ];

  for (const ab of articleBatches) {
    if (!store.researchBatches[ab.id]) {
      const validIds = ab.recordIds.filter((rid) => Boolean(store.researchRecords?.[rid]));
      if (validIds.length === 0) continue;
      store.researchBatches[ab.id] = {
        id: ab.id,
        name: ab.name,
        volumeId: 'artopedia-vol-01',
        batchKind: 'article_production',
        mode: 'structured_scaffold',
        status: 'planned',
        recordIds: validIds,
        countryIds: [],
        regionScope: ab.regionScope,
        requiredSourceCategories: ['academic_book', 'peer_reviewed_journal', 'museum_collection', 'unesco_documentation'],
        dependencies: 'Requires verified bibliography records and completed research dossiers before promotion to full drafting.',
        expectedDeliverables: ab.deliverables,
        reviewRequirements: ab.reviewReq,
        editorialApprovalDecision: 'pending',
        currentIndex: 0,
        results: validIds.map((rid) => ({
          recordId: rid,
          title: store.researchRecords?.[rid]?.title || rid,
          status: 'queued',
          mode: 'structured_scaffold',
          message: 'Scheduled in Volume 01 Article Production batch; awaiting controlled step execution.',
        })),
        createdBy: 'Artopedia Article Production Engine',
        createdAt: now,
        updatedAt: now,
      };
      articleBatchesSeeded++;
    }
  }

  return { plansSeeded, articleBatchesSeeded };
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
    const st = normalizeResearchStatus(record.status);
    if (st === 'identified' || st === 'pending_research') {
      record.status = record.referenceIds.length > 0 ? 'research_in_progress' : 'source_discovery';
    }
    if (!record.sourceDiscoveryStatus || record.sourceDiscoveryStatus === 'not_started' || record.sourceDiscoveryStatus === 'planned') {
      record.sourceDiscoveryStatus = record.referenceIds.length > 0 ? 'initial_sources_mapped' : 'in_progress';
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
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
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
      model: 'gemini-4-hydrogen',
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
    const st = normalizeResearchStatus(record.status);
    if (st === 'identified' || st === 'pending_research') {
      record.status = 'source_discovery';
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
