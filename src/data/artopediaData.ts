import heroLibraryImg from '../assets/images/artopedia_hero_library_1796141023096.jpg';
import danceTheatreImg from '../assets/images/artopedia_dance_theatre_1796141021292.jpg';
import cinemaFilmImg from '../assets/images/artopedia_cinema_film_1796141024210.jpg';
import fashionTextileImg from '../assets/images/artopedia_fashion_textile_1796141024931.jpg';
import paintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import {
  ARTOPEDIA_VOLUMES_CONFIG,
  ArtopediaVolumeConfig,
  DisciplineFamily,
} from './artopediaVolumesConfig';

export {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUME_ROUTE_PREFIX,
  ARTOPEDIA_VOLUMES_CONFIG,
  getAdjacentArtopediaVolumes,
  getArtopediaVolumeBySlug,
  getArtopediaVolumePath,
  getRelatedArtopediaVolumes,
  parseArtopediaVolumeSlugFromPath,
} from './artopediaVolumesConfig';
export type {
  ArtopediaDisciplineNode,
  ArtopediaVolumeConfig,
  ArtopediaVolumeIconKey,
  DisciplineFamily,
  VolumePublicationStatus,
} from './artopediaVolumesConfig';

export {
  ALL_DISCIPLINE_RECORDS,
  CLASSIFICATION_LEVELS,
  CLASSIFICATION_LEVEL_MAP,
  ENTITY_KIND_LABELS,
  FEATURED_CLASSIFICATION_EXEMPLAR_SLUGS,
  TRADITION_LABELS,
  TRADITION_SCOPE_FILTERS,
  findClassificationEntryById,
  flattenAllClassifications,
  flattenVolumeTaxonomy,
  getArtopediaDisciplinePath,
  getChildDisciplines,
  getClassificationLineage,
  getCrossVolumeRelatedDisciplinesForVolume,
  getDisciplineById,
  getDisciplineBySlug,
  getDisciplinesForVolume,
  getGlobalTaxonomyStats,
  getRelatedDisciplines,
  getRelatedVolumesForDiscipline,
  getTaxonomyStatsForVolume,
  parseArtopediaDisciplineSlugFromPath,
  searchClassificationNodes,
} from './artopediaClassification';
export type {
  AcademicResearchStatus,
  AlternativeTerm,
  ClassificationEntityKind,
  ClassificationLevel,
  ClassificationLevelMeta,
  ClassificationLineageStep,
  DisciplineLevel,
  DisciplineRecord,
  DisciplineTaxonomyNode,
  FlattenedClassificationEntry,
  TraditionScope,
  VolumeTaxonomyStats,
} from './artopediaClassification';

export {
  ARTICLE_TYPE_LABELS,
  ARTOPEDIA_ACADEMIC_ARTICLES,
  BIBLIOGRAPHY_CATEGORY_LABELS,
  EDITORIAL_STATUS_LIST,
  EDITORIAL_STATUS_MAP,
  STANDARD_ARTICLE_SECTIONS,
  STANDARD_SECTION_MAP,
  auditArticleCitations,
  formatBibliographyCitation,
  formatInlineCitation,
  getAcademicArticleBySlug,
  getAdjacentAcademicArticles,
  getArtopediaArticlePath,
  getRecommendedPreviewArticleForVolume,
  parseArtopediaArticleSlugFromPath,
} from './artopediaArticleSystem';
export type {
  AcademicArticleType,
  AcademicEditorialStatus,
  ArticleContentBlock,
  ArticleDiagramNode,
  ArticleFootnote,
  ArticleImageItem,
  ArticleSectionConfig,
  ArtopediaAcademicArticle,
  BibliographyCategory,
  BibliographyEntry,
  CitationAuditResult,
  CitationStyle,
  EditorialStatusMeta,
  InlineCitationFormat,
  StandardArticleSectionKey,
  StandardSectionMeta,
} from './artopediaArticleSystem';

export {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_COUNTRIES_BASE_PATH,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
  ARTOPEDIA_TERRITORIES_BASE_PATH,
  DEPENDENT_ENTITY_STATUS_LABELS,
  UN_GEO_REGIONS,
  getAdjacentCountries,
  getArtopediaCountryPath,
  getArtopediaTerritoryPath,
  getCountryBySlug,
  getCountryDirectoryStats,
  getGeographicEntityBySlug,
  getSameSubregionCountries,
  getSubregionsForUNRegion,
  iso2ToFlagEmoji,
  parseArtopediaCountriesRouteFromPath,
} from './artopediaCountries';
export type {
  ArtopediaCountryRecord,
  ArtopediaGeographicEntityRecord,
  CountryUNStatus,
  DependentEntityStatus,
  UNGeoRegion,
} from './artopediaCountries';

export {
  ARTOPEDIA_SEARCH_BASE_PATH,
  EMPTY_SEARCH_FILTERS,
  SEARCH_CONTENT_TYPE_LABELS,
  SEARCH_CONTENT_TYPE_ORDER,
  SUGGESTED_SEARCH_TERMS,
  clearRecentSearches,
  getArtopediaAutocompleteSuggestions,
  getArtopediaSearchIndex,
  getArtopediaSearchPath,
  getRelatedKnowledgeForArticle,
  getRelatedKnowledgeForRecords,
  loadRecentSearches,
  parseArtopediaSearchRouteFromPath,
  queryArtopediaSearch,
  removeRecentSearch,
  saveRecentSearch,
} from './artopediaSearchIndex';
export type {
  ArtopediaSearchRecord,
  ArtopediaSearchResponse,
  FacetOption,
  ScoredSearchResult,
  SearchContentType,
  SearchFacets,
  SearchFilterState,
  SearchRecordNavigationTarget,
  SearchSortMode,
} from './artopediaSearchIndex';

export {
  ARTOPEDIA_RELATIONSHIPS_BASE_PATH,
  KNOWLEDGE_RECORD_TYPE_LABELS,
  RELATED_KNOWLEDGE_GROUPS,
  RELATIONSHIP_TYPE_LIST,
  RELATIONSHIP_TYPE_MAP,
  buildKnowledgeMapGraph,
  dismissSuggestionId,
  generateAutomaticRelationshipSuggestions,
  getAllRelationships,
  getApprovedConnectionsForRecord,
  getGroupedRelatedKnowledge,
  getKnowledgeNodeRegistry,
  getSystemDerivedRelationships,
  loadDismissedSuggestionIds,
  loadEditorRelationships,
  parseArtopediaRelationshipsRouteFromPath,
  saveEditorRelationships,
  validateRelationshipCandidate,
} from './artopediaRelationships';
export type {
  ArtopediaRelationship,
  AutomaticRelationshipSuggestion,
  GroupedRelatedKnowledge,
  KnowledgeMapEdge,
  KnowledgeMapGraph,
  KnowledgeMapNode,
  KnowledgeNodeNavigationTarget,
  KnowledgeNodeRecord,
  KnowledgeRecordType,
  RelatedKnowledgeGroupKey,
  RelatedKnowledgeGroupMeta,
  RelationshipApprovalStatus,
  RelationshipDirectionality,
  RelationshipType,
  RelationshipTypeMeta,
  RelationshipValidationResult,
  RelationshipVerificationStatus,
  ResolvedKnowledgeConnection,
} from './artopediaRelationships';

export type ArtopediaVolume = ArtopediaVolumeConfig;
export const ARTOPEDIA_VOLUMES: ArtopediaVolume[] = ARTOPEDIA_VOLUMES_CONFIG;

export interface WorldArtCountry {
  id: string;
  name: string;
  regionId: string;
  continent: string;
  heritageFocus: string;
  classicalForms: string[];
  indigenousForms: string[];
  contemporaryFocus: string;
}

export interface WorldArtRegion {
  id: string;
  slug: string;
  continent: string;
  title: string;
  summary: string;
  classicalTraditions: string[];
  indigenousTraditions: string[];
  contemporaryDirections: string[];
  notableCenters: string[];
}

export type KnowledgeIconKey =
  | 'history'
  | 'forms'
  | 'techniques'
  | 'masters'
  | 'materials'
  | 'glossary'
  | 'education';

export interface KnowledgePillar {
  id: string;
  slug: string;
  indexLabel: string;
  title: string;
  subtitle: string;
  description: string;
  iconKey: KnowledgeIconKey;
  referenceTopics: string[];
  plannedScope: string;
}

export interface FeaturedEncyclopediaArticle {
  id: string;
  slug: string;
  title: string;
  volumeNumber: string;
  volumeTitle: string;
  region: string;
  excerpt: string;
  readTime: string;
  image: string;
  imageAlt: string;
  publicationStatus: 'sample-preview' | 'published-research';
  editorialNote: string;
  plannedSections: string[];
}

export const ARTOPEDIA_HERO_MEDIA = {
  image: heroLibraryImg,
  imageAlt:
    'Sunlit archival art museum reading room with bound art encyclopedias, limestone arches, oil paintings, and classical marble sculpture',
  caption: 'Fig. 01 — Archival curatorial reading room and reference library.',
};

export const DISCIPLINE_FAMILY_FILTERS: { id: DisciplineFamily; label: string }[] = [
  { id: 'all', label: 'All 15 Volumes' },
  { id: 'visual-spatial', label: 'Visual & Spatial' },
  { id: 'performing-literary', label: 'Performing & Literary' },
  { id: 'craft-culture', label: 'Craft, Fashion & Heritage' },
  { id: 'media-emerging', label: 'Imaging, Media & Emerging' },
];

export const WORLD_ART_REGIONS: WorldArtRegion[] = [
  {
    id: 'south-southeast-asia',
    slug: 'south-southeast-asia',
    continent: 'Asia',
    title: 'South & Southeast Asia',
    summary:
      'Millennia of sculptural temples, raga music systems, narrative murals, intricate handlooms, and vibrant living folk lineages.',
    classicalTraditions: ['Bharatanatyam & Odissi', 'Chola Bronze Sculpture', 'Ajanta Mural Frescoes', 'Javanese Gamelan & Batik'],
    indigenousTraditions: ['Gond & Warli Painting', 'Pattachitra Scroll Narrative', 'Dhokra Wax Casting', 'Iban Pua Kumbu Weaving'],
    contemporaryDirections: ['Post-Colonial Modernism', 'Biennale Installation Art', 'Textile Revival Studios', 'Independent Parallel Cinema'],
    notableCenters: ['Varanasi', 'Jaipur', 'Kochi', 'Yogyakarta', 'Kathmandu'],
  },
  {
    id: 'east-asia',
    slug: 'east-asia',
    continent: 'Asia',
    title: 'East Asia',
    summary:
      'Contemplative brush-and-ink aesthetics, kiln-fired porcelain mastery, timber joinery, poetic minimalism, and bold contemporary design.',
    classicalTraditions: ['Shan Shui Ink Landscape', 'Noh & Kabuki Theatre', 'Celadon & Porcelain Ceramics', 'Calligraphic Scroll Arts'],
    indigenousTraditions: ['Ainu Textile Appliqué', 'Ryukyu Bingata Dyeing', 'Miao Silver & Embroidery', 'Traditional Hanji Paper Craft'],
    contemporaryDirections: ['Mono-ha & Dansaekhwa', 'Spatial Light Architecture', 'Authorial Animation', 'Experimental Sound Art'],
    notableCenters: ['Kyoto', 'Jingdezhen', 'Seoul', 'Taipei', 'Kanazawa'],
  },
  {
    id: 'europe-mediterranean',
    slug: 'europe-mediterranean',
    continent: 'Europe',
    title: 'Europe & Mediterranean',
    summary:
      'Classical marble and fresco heritage, polyphonic music, architectural treatises, print ateliers, and avant-garde artistic revolutions.',
    classicalTraditions: ['Renaissance Oil & Fresco', 'Baroque Chamber Music', 'Classical Ballet', 'Venetian Glass & Printmaking'],
    indigenousTraditions: ['Sámi Duodji Craft', 'Celtic Knotwork Illumination', 'Sardinian Loom Tapestry', 'Balkan Polyphonic Folk Song'],
    contemporaryDirections: ['Conceptual & Institutional Critique', 'Industrial & Graphic Systems', 'Architectural Adaptive Reuse', 'Expanded Documentary Film'],
    notableCenters: ['Florence', 'Paris', 'Vienna', 'Athens', 'Antwerp'],
  },
  {
    id: 'africa',
    slug: 'africa',
    continent: 'Africa',
    title: 'Africa',
    summary:
      'Masterful bronze and wood sculpture, polyrhythmic music and dance, woven royal textiles, earthen architecture, and dynamic contemporary voices.',
    classicalTraditions: ['Benin & Ife Bronze Casting', 'Ethiopian Illuminated Manuscripts', 'Kente & Adire Textiles', 'Kora & Griot Oral Epics'],
    indigenousTraditions: ['Ndebele Mural Geometry', 'Dogon & Yoruba Mask Carving', 'San Rock Art', 'Tuareg Silverwork'],
    contemporaryDirections: ['Contemporary African Portraiture', 'Recycled Assemblage Sculpture', 'Lagos & Dakar Biennials', 'Afro-Futurist New Media'],
    notableCenters: ['Lagos', 'Dakar', 'Marrakesh', 'Addis Ababa', 'Cape Town'],
  },
  {
    id: 'middle-east-central-asia',
    slug: 'middle-east-central-asia',
    continent: 'West & Central Asia',
    title: 'Middle East & Central Asia',
    summary:
      'Mathematical geometric tilework, calligraphic mastery, illuminated miniatures, knotted carpet craft, and rich modal musical systems.',
    classicalTraditions: ['Persian & Ottoman Miniature', 'Muqarnas Geometric Vaulting', 'Arabic & Persian Calligraphy', 'Maqam & Dastgah Music'],
    indigenousTraditions: ['Nomadic Kilim & Felt Craft', 'Suzani Silk Embroidery', 'Bedouin Sadu Weaving', 'Earthen Oasis Architecture'],
    contemporaryDirections: ['Calligraffiti & Typographic Art', 'Poetic Cinema Traditions', 'Archival Photography', 'Contemporary Pavilion Design'],
    notableCenters: ['Isfahan', 'Samarkand', 'Istanbul', 'Cairo', 'Sharjah'],
  },
  {
    id: 'americas',
    slug: 'americas',
    continent: 'The Americas',
    title: 'The Americas',
    summary:
      'Monumental pre-Columbian stonework, living indigenous textiles, muralist movements, jazz and rhythmic innovation, and modern visual culture.',
    classicalTraditions: ['Mexican Muralism', 'Andean Gold & Ceramic Arts', 'Jazz & Blues Improvisation', 'Modernist Printmaking'],
    indigenousTraditions: ['Navajo & Zapotec Weaving', 'Inuit Stone Carving', 'Northwest Coast Formline Art', 'Amazonian Ceramic & Body Pattern'],
    contemporaryDirections: ['Land & Ecological Art', 'Socially Engaged Public Murals', 'Latin American Geometric Abstraction', 'Experimental Media Art'],
    notableCenters: ['Mexico City', 'Cusco', 'New York', 'São Paulo', 'Santa Fe'],
  },
  {
    id: 'oceania-pacific',
    slug: 'oceania-pacific',
    continent: 'Oceania',
    title: 'Oceania & Pacific',
    summary:
      'Ancient ancestral songlines, navigational canoe carving, barkcloth painting, oral choreography, and sea-facing contemporary expression.',
    classicalTraditions: ['Tapa & Siapo Barkcloth', 'Ceremonial Navigation Carving', 'Polynesian Chant & Movement', 'Pacific Featherwork'],
    indigenousTraditions: ['Aboriginal Earth Pigment Painting', 'Māori Whakairo & Tā Moko', 'Torres Strait Mask Craft', 'Lapita Ceramic Heritage'],
    contemporaryDirections: ['Indigenous Contemporary Painting', 'Pacific Climate Performance', 'Textile & Fiber Sculpture', 'Curatorial First Nations Archives'],
    notableCenters: ['Alice Springs', 'Auckland', 'Suva', 'Sydney', 'Apia'],
  },
];

export const WORLD_ART_COUNTRIES: WorldArtCountry[] = [
  {
    id: 'india',
    name: 'India',
    regionId: 'south-southeast-asia',
    continent: 'Asia',
    heritageFocus: 'Classical dance, raga music, temple sculpture, miniature painting & living folk arts',
    classicalForms: ['Bharatanatyam', 'Hindustani & Carnatic Music', 'Chola Bronze', 'Pahari & Rajput Miniatures'],
    indigenousForms: ['Warli', 'Gond', 'Madhubani', 'Pattachitra', 'Dhokra Metalwork'],
    contemporaryFocus: 'Kochi-Muziris contemporary art, independent studio craft, and regional modernist lineages',
  },
  {
    id: 'japan',
    name: 'Japan',
    regionId: 'east-asia',
    continent: 'Asia',
    heritageFocus: 'Woodblock printmaking, ceramic tea ware, timber joinery, theatre & spatial minimalism',
    classicalForms: ['Ukiyo-e Woodblock', 'Noh & Kabuki', 'Raku Ceramics', 'Sumi-e Ink Wash'],
    indigenousForms: ['Ainu Attush Bark Weaving', 'Ryukyu Bingata', 'Boro Textile Mending'],
    contemporaryFocus: 'Minimalist museum architecture, contemporary digital installations, and authorial animation',
  },
  {
    id: 'italy',
    name: 'Italy',
    regionId: 'europe-mediterranean',
    continent: 'Europe',
    heritageFocus: 'Fresco painting, marble sculpture, opera, architectural treatise & Venetian glass',
    classicalForms: ['Buon Fresco', 'Renaissance Sculpture', 'Italian Opera', 'Murano Glassblowing'],
    indigenousForms: ['Sardinian Handloom Weaving', 'Calabrian Silk Craft', 'Alpine Woodcarving'],
    contemporaryFocus: 'Venice Biennale discourse, industrial design studios, and historic conservation science',
  },
  {
    id: 'nigeria',
    name: 'Nigeria',
    regionId: 'africa',
    continent: 'Africa',
    heritageFocus: 'Lost-wax bronze casting, indigo resist textiles, sculptural carving & contemporary painting',
    classicalForms: ['Benin & Ife Bronzes', 'Nok Terracotta', 'Yoruba Woodcarving', 'Adire Indigo Dyeing'],
    indigenousForms: ['Uli Mural Painting', 'Nsibidi Graphic Systems', 'Aso-Oke Handloom'],
    contemporaryFocus: 'Global contemporary figurative painting, Lagos photography, and architectural innovation',
  },
  {
    id: 'mexico',
    name: 'Mexico',
    regionId: 'americas',
    continent: 'The Americas',
    heritageFocus: 'Public muralism, pre-Hispanic stonework, botanical dyeing & ceramic mastery',
    classicalForms: ['20th-Century Muralism', 'Talavera Ceramics', 'Relief Printmaking', 'Baroque Silverwork'],
    indigenousForms: ['Zapotec Cochineal Rugs', 'Huichol Yarn Painting', 'Oaxacan Black Clay'],
    contemporaryFocus: 'Conceptual sculpture, architectural colour craft, and socially engaged print collectives',
  },
  {
    id: 'iran',
    name: 'Iran',
    regionId: 'middle-east-central-asia',
    continent: 'West & Central Asia',
    heritageFocus: 'Illuminated miniature manuscripts, geometric faience, Persian carpets & poetic cinema',
    classicalForms: ['Persian Miniature', 'Nastaliq Calligraphy', 'Dastgah Modal Music', 'Muqarnas Tilework'],
    indigenousForms: ['Qashqai & Bakhtiari Kilims', 'Termeh Brocade', 'Nomadic Felt Craft'],
    contemporaryFocus: 'Poetic realist cinema, typographic sculpture, and contemporary gallery photography',
  },
  {
    id: 'indonesia',
    name: 'Indonesia',
    regionId: 'south-southeast-asia',
    continent: 'Asia',
    heritageFocus: 'Wax-resist batik, shadow puppetry, gamelan percussion & sacred volcanic stonework',
    classicalForms: ['Javanese Batik', 'Wayang Kulit Shadow Theatre', 'Gamelan Orchestra', 'Balinese Temple Relief'],
    indigenousForms: ['Sumba Ikat Weaving', 'Asmat Woodcarving', 'Toraja Architectural Painting'],
    contemporaryFocus: 'Artist-run collectives, Yogyakarta contemporary painting, and ecological sculpture',
  },
  {
    id: 'france',
    name: 'France',
    regionId: 'europe-mediterranean',
    continent: 'Europe',
    heritageFocus: 'Impressionist colour theory, printmaking, haute couture, cinema & architectural ironwork',
    classicalForms: ['Impressionism & Post-Impressionism', 'Lithography', 'Haute Couture', 'Classical Ballet'],
    indigenousForms: ['Aubusson Tapestry', 'Breton Embroidery', 'Limoges Enamel'],
    contemporaryFocus: 'Experimental cinema, curatorial museum architecture, and contemporary sound art',
  },
  {
    id: 'peru',
    name: 'Peru',
    regionId: 'americas',
    continent: 'The Americas',
    heritageFocus: 'High-altitude alpaca weaving, polygonal stonework, ceramic iconography & silver craft',
    classicalForms: ['Paracas & Inca Textiles', 'Moche Ceramic Portraiture', 'Cusco School Painting'],
    indigenousForms: ['Quechua Backstrap Weaving', 'Shipibo-Konibo Kené Patterns', 'Retablo Folk Sculpture'],
    contemporaryFocus: 'Indigenous textile-to-gallery dialogues and contemporary Andean photography',
  },
  {
    id: 'australia',
    name: 'Australia',
    regionId: 'oceania-pacific',
    continent: 'Oceania',
    heritageFocus: 'Continuous ochre earth-pigment art, songline cartography & contemporary First Nations galleries',
    classicalForms: ['Ochre Bark Painting', 'Western Desert Acrylics', 'Printmaking Workshops'],
    indigenousForms: ['Rock Art Galleries', 'Pandanus Fiber Weaving', 'Torres Strait Ceremonial Sculpture'],
    contemporaryFocus: 'First Nations contemporary curation, landscape photography, and acoustic architecture',
  },
  {
    id: 'morocco',
    name: 'Morocco',
    regionId: 'africa',
    continent: 'Africa',
    heritageFocus: 'Zellige mosaic geometry, carved cedarwood, natural leatherwork & Amazigh textiles',
    classicalForms: ['Zellige Tile Geometry', 'Tadelakt Lime Plaster', 'Andalusian-Maghrebi Music'],
    indigenousForms: ['Amazigh Hand-Knotted Rugs', 'High Atlas Silverwork', 'Fes Blue Ceramics'],
    contemporaryFocus: 'Contemporary North African photography, craft-led architecture, and textile installations',
  },
  {
    id: 'south-korea',
    name: 'South Korea',
    regionId: 'east-asia',
    continent: 'Asia',
    heritageFocus: 'Goryeo celadon, hanji mulberry papermaking, monochrome painting & contemporary cinema',
    classicalForms: ['Goryeo Celadon', 'Pansori Vocal Narrative', 'Minhwa Folk Painting', 'Hanok Timber Craft'],
    indigenousForms: ['Najeonchilgi Mother-of-Pearl', 'Bojagi Patchwork Textile', 'Natural Persimmon Dyeing'],
    contemporaryFocus: 'Dansaekhwa abstraction, media installation art, and internationally acclaimed cinema',
  },
];

export const KNOWLEDGE_PILLARS: KnowledgePillar[] = [
  {
    id: 'art-history-movements',
    slug: 'art-history-and-movements',
    indexLabel: '01',
    title: 'Art History & Movements',
    subtitle: 'Chronologies, global eras, and aesthetic shifts',
    description:
      'Trace how artistic philosophies evolved across millennia—from prehistoric cave murals and classical treatises to modernist manifestos and contemporary global biennials.',
    iconKey: 'history',
    referenceTopics: ['Prehistoric & Ancient Civilizations', 'Classical & Sacred Canons', 'Renaissance & Baroque', 'Modernism & Avant-Garde', 'Post-Colonial & Contemporary'],
    plannedScope: 'Comparative timelines linking parallel art movements across Asia, Africa, Europe, the Americas, and Oceania.',
  },
  {
    id: 'art-forms-specialisations',
    slug: 'art-forms-and-specialisations',
    indexLabel: '02',
    title: 'Art Forms & Specialisations',
    subtitle: 'Structured taxonomy of hundreds of creative practices',
    description:
      'Explore precise definitions, lineage origins, and distinguishing aesthetics across visual, performing, literary, craft, architectural, and media specialisations.',
    iconKey: 'forms',
    referenceTopics: ['Fine Studio Practices', 'Performing Lineages', 'Regional Craft Forms', 'Narrative & Poetic Forms', 'Hybrid Disciplines'],
    plannedScope: 'Cross-referenced index connecting all 15 encyclopedia volumes to hundreds of specialized art forms.',
  },
  {
    id: 'techniques-methodologies',
    slug: 'techniques-and-methodologies',
    indexLabel: '03',
    title: 'Techniques & Methodologies',
    subtitle: 'Step-by-step craft processes and studio methods',
    description:
      'Understand the technical foundations behind masterworks: chiaroscuro glazing, lost-wax casting, woodblock registration, raga improvisation, and archival framing.',
    iconKey: 'techniques',
    referenceTopics: ['Pigment & Glazing Methods', 'Kiln, Loom & Forge Craft', 'Compositional & Rhythmic Systems', 'Darkroom & Optical Processes', 'Conservation Techniques'],
    plannedScope: 'Illustrated technical dossiers written with practicing master artists, conservators, and educators.',
  },
  {
    id: 'famous-artists-masters',
    slug: 'famous-artists-and-masters',
    indexLabel: '04',
    title: 'Famous Artists & Masters',
    subtitle: 'Biographies of visionaries, innovators, and guild pioneers',
    description:
      'Discover the lives, creative breakthroughs, key works, and enduring legacies of master painters, composers, architects, writers, dancers, and master artisans.',
    iconKey: 'masters',
    referenceTopics: ['Historical Old Masters', 'Classical Performers & Composers', 'Modernist Pioneers', 'Master Artisans & Architects', 'Contemporary Voices'],
    plannedScope: 'Verified biographical monographs balanced across regions, eras, and artistic disciplines.',
  },
  {
    id: 'materials-instruments',
    slug: 'materials-and-instruments',
    indexLabel: '05',
    title: 'Materials & Instruments',
    subtitle: 'Pigments, fibers, stone, paper, and acoustic instruments',
    description:
      'Examine the physical matter of art—natural mineral pigments, handmade mulberry and cotton papers, stoneware clays, carved woods, and acoustic instruments.',
    iconKey: 'materials',
    referenceTopics: ['Mineral & Botanical Pigments', 'Handmade Papers & Canvases', 'Clays, Metals & Stone', 'World Musical Instruments', 'Weaving Looms & Natural Dyes'],
    plannedScope: 'Material provenance guides detailing physical properties, regional origins, and ecological sourcing.',
  },
  {
    id: 'art-glossary',
    slug: 'art-glossary',
    indexLabel: '06',
    title: 'Art Glossary',
    subtitle: 'Multilingual terminology across every creative discipline',
    description:
      'Consult clear, authoritative definitions of technical and aesthetic terms—from Abhinaya, Chiaroscuro, and Contrapposto to Maqam, Sfumatо, and Wabi-Sabi.',
    iconKey: 'glossary',
    referenceTopics: ['Aesthetic & Philosophical Terms', 'Studio & Medium Lexicon', 'Music & Dance Vocabulary', 'Architectural Terminology', 'Print & Editorial Terms'],
    plannedScope: 'Alphabetical A–Z reference lexicon with pronunciation notes, etymology, and cross-volume citations.',
  },
  {
    id: 'art-education-learning',
    slug: 'art-education-and-learning',
    indexLabel: '07',
    title: 'Art Education & Learning',
    subtitle: 'Curricula, pedagogies, study guides, and institutional pathways',
    description:
      'Access structured learning frameworks for students, educators, and art schools—bridging traditional guru-shishya apprenticeships and studio conservatory pedagogy.',
    iconKey: 'education',
    referenceTopics: ['Foundational Studio Curricula', 'Traditional Apprenticeship Models', 'Critique & Visual Literacy', 'Archival Research Methods', 'Art School Resources'],
    plannedScope: 'Open educational guides aligned with ArtistOcean Art Schools, students, and independent learners.',
  },
];

export const FEATURED_ENCYCLOPEDIA_ARTICLES: FeaturedEncyclopediaArticle[] = [
  {
    id: 'sample-mineral-pigments',
    slug: 'geometry-of-mineral-pigments-and-fresco-surfaces',
    title: 'The Alchemical Palette: Mineral Pigments from Ajanta to Renaissance Fresco',
    volumeNumber: 'Volume I',
    volumeTitle: 'Visual & Fine Arts',
    region: 'South Asia & Mediterranean',
    excerpt:
      'How crushed lapis lazuli, terre verte, and natural iron ochres shaped luminous wall painting traditions across continents—and how lime plaster chemistry preserves colour for centuries.',
    readTime: '7 min read',
    image: paintingsImg,
    imageAlt: 'Mineral pigment brushwork and luminous painted canvases in museum light',
    publicationStatus: 'sample-preview',
    editorialNote:
      'Editorial Sample Preview — This outline illustrates the forthcoming Artopedia long-form research format prior to peer-reviewed publication.',
    plannedSections: [
      'Geological Sources of Ancient Earth and Mineral Pigments',
      'Lime Plaster Carbonation in Indian and Italian Mural Lineages',
      'Binding Media: Gum Arabic, Egg Tempera, and Botanical Emulsions',
      'Modern Pigment Conservation and Archival Analysis',
    ],
  },
  {
    id: 'sample-handloom-geometry',
    slug: 'mathematics-of-the-loom-handwoven-textiles',
    title: 'Mathematics of the Loom: Warp, Weft, and Living Heritage Textiles',
    volumeNumber: 'Volume IX',
    volumeTitle: 'Fashion & Textile Arts',
    region: 'Global Textile Belt',
    excerpt:
      'From double-ikat resist dyeing to Andean backstrap weaving and Banarasi brocade, explore how master weavers encode geometry, memory, and regional identity into cloth.',
    readTime: '6 min read',
    image: fashionTextileImg,
    imageAlt: 'Handwoven indigo and ochre heritage textiles beside a wooden loom shuttle',
    publicationStatus: 'sample-preview',
    editorialNote:
      'Editorial Sample Preview — Representative outline demonstrating future Volume IX textile monograph architecture.',
    plannedSections: [
      'Structural Geometry of Plain, Twill, and Brocade Weaves',
      'Botanical Indigo and Madder Root Dye Vats',
      'Regional Motif Grammars Across Asia, Africa, and the Andes',
      'Contemporary Artisan Co-operatives and Loom Preservation',
    ],
  },
  {
    id: 'sample-stage-kinetics',
    slug: 'gesture-rhythm-and-architectures-of-movement',
    title: 'Gesture, Rhythm, and the Living Architecture of Classical Dance',
    volumeNumber: 'Volume III',
    volumeTitle: 'Dance & Movement Arts',
    region: 'Asia & Europe',
    excerpt:
      'An editorial preview examining codified hand gestures, rhythmic footwork, and theatrical treatises that transform human posture into narrative sculpture on stage.',
    readTime: '5 min read',
    image: danceTheatreImg,
    imageAlt: 'Classical dancer captured in sculpted silhouette on a dimly lit theatre stage',
    publicationStatus: 'sample-preview',
    editorialNote:
      'Editorial Sample Preview — Illustrative monograph stub for upcoming Volume III performing arts research.',
    plannedSections: [
      'Codified Treatise Traditions: From Natyasastra to Ballet Manuals',
      'Relationship Between Percussion Cycles and Spatial Footwork',
      'Stage Lighting, Costume Drapery, and Kinetic Visibility',
      'Preserving Embodied Heritage Through Notation and Film',
    ],
  },
  {
    id: 'sample-celluloid-memory',
    slug: 'celluloid-light-and-the-grammar-of-world-cinema',
    title: 'Celluloid & Shadow: How World Cinema Built a Shared Visual Grammar',
    volumeNumber: 'Volume VII',
    volumeTitle: 'Film & Cinematic Arts',
    region: 'International Cinema',
    excerpt:
      'Tracing optical craft, poetic montage, and cross-cultural dialogues between independent film movements from Kolkata and Tokyo to Rome and Tehran.',
    readTime: '6 min read',
    image: cinemaFilmImg,
    imageAlt: 'Archival 35mm cinema film reels and brass optical lens on a light table',
    publicationStatus: 'sample-preview',
    editorialNote:
      'Editorial Sample Preview — Placeholder curatorial dossier outlining planned Volume VII cinema entries.',
    plannedSections: [
      'Optical Lenses, Chiaroscuro, and Atmospheric Framing',
      'Cross-Cultural Currents in Post-War Poetic Realism',
      'Soundscapes as Narrative Architecture',
      'Archival Restoration of 35mm Film Heritage',
    ],
  },
];
