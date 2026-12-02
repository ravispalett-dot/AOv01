import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CORE,
  type ArtopediaVolumeCore,
} from './artopediaVolumesCore.ts';

export type ClassificationLevel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6';
export type DisciplineLevel = Exclude<ClassificationLevel, 'L1'>;

/**
 * Explicit ontological distinction required by Artopedia Classification Rules:
 * distinguishes disciplines, art forms, styles/traditions, movements, techniques, and professional roles.
 */
export type ClassificationEntityKind =
  | 'discipline'
  | 'art-form'
  | 'style-tradition'
  | 'movement'
  | 'technique'
  | 'professional-role';

export type TraditionScope =
  | 'classical'
  | 'folk'
  | 'indigenous'
  | 'contemporary'
  | 'applied'
  | 'emerging'
  | 'global';

export type AcademicResearchStatus =
  | 'Taxonomy Indexed — Academic Research Pending'
  | 'In Editorial Review'
  | 'Published Reference';

export interface AlternativeTerm {
  term: string;
  kind: 'alternative-name' | 'translation' | 'historical-term';
  language?: string;
}

export interface ClassificationLevelMeta {
  level: ClassificationLevel;
  rank: number;
  label: string;
  shortLabel: string;
  description: string;
}

/**
 * Normalized master classification record.
 * - Stored once in a single canonical registry (zero duplicate records across volumes).
 * - Every sub-discipline explicitly references `parentId`.
 * - Supports multiple related volumes via `relatedVolumeIds`.
 * - Supports multiple country/cultural associations, alternative terminology, and related disciplines.
 */
export interface DisciplineRecord {
  id: string;
  code: string;
  slug: string;
  title: string;
  level: DisciplineLevel;
  entityKind: ClassificationEntityKind;
  parentId: string | null;
  primaryVolumeId: string;
  primaryVolumeSlug: string;
  relatedVolumeIds: string[];
  introduction: string;
  scopeDefinition: string;
  traditions: TraditionScope[];
  alternativeNames: AlternativeTerm[];
  /** Multi-country and cultural associations — intentionally empty until verified research is compiled. */
  countryAssociations: string[];
  /** Related techniques — intentionally empty until verified technical documentation is compiled. */
  relatedTechniques: string[];
  relatedDisciplineIds: string[];
  relatedEncyclopediaSubjects: string[];
  researchStatus: AcademicResearchStatus;
}

/** Tree view node hydrated from canonical DisciplineRecord entries for hierarchical browsing */
export interface DisciplineTaxonomyNode extends DisciplineRecord {
  /** True when this record is displayed under a secondary/related volume rather than its primary volume */
  isCrossVolumeReference: boolean;
  children: DisciplineTaxonomyNode[];
}

export interface ClassificationLineageStep {
  level: ClassificationLevel;
  id: string;
  slug: string;
  code: string;
  title: string;
  routePath: string;
}

export interface FlattenedClassificationEntry {
  node: DisciplineRecord;
  volume: ArtopediaVolumeCore;
  lineage: ClassificationLineageStep[];
  lineageText: string;
  parentId: string | null;
  routePath: string;
}

export interface VolumeTaxonomyStats {
  majorDisciplineCount: number;
  subClassificationCount: number;
  totalNodeCount: number;
  crossVolumeCount: number;
  maxDepthLevel: ClassificationLevel;
}

export const ENTITY_KIND_LABELS: Record<ClassificationEntityKind, string> = {
  discipline: 'Discipline',
  'art-form': 'Art Form',
  'style-tradition': 'Style / Tradition',
  movement: 'Movement',
  technique: 'Technique',
  'professional-role': 'Professional Role',
};

export const CLASSIFICATION_LEVELS: ClassificationLevelMeta[] = [
  {
    level: 'L1',
    rank: 1,
    label: 'Encyclopedia Volume',
    shortLabel: 'Volume',
    description: 'Primary domain pillar organizing Artopedia across 15 global art volumes.',
  },
  {
    level: 'L2',
    rank: 2,
    label: 'Major Discipline',
    shortLabel: 'Major Discipline',
    description: 'Foundational field of artistic practice indexed under a primary volume.',
  },
  {
    level: 'L3',
    rank: 3,
    label: 'Sub-discipline',
    shortLabel: 'Sub-discipline',
    description: 'Distinct structural, methodological, or cultural branch of a major discipline.',
  },
  {
    level: 'L4',
    rank: 4,
    label: 'Art Form',
    shortLabel: 'Art Form',
    description: 'Recognized artistic medium, canon, or formal mode of creative expression.',
  },
  {
    level: 'L5',
    rank: 5,
    label: 'Style / Tradition',
    shortLabel: 'Style / Tradition',
    description: 'Stylistic convention, regional school, or transmitted aesthetic tradition.',
  },
  {
    level: 'L6',
    rank: 6,
    label: 'Specialisation',
    shortLabel: 'Specialisation',
    description: 'Focused technical, thematic, or performative specialisation within a tradition.',
  },
];

export const CLASSIFICATION_LEVEL_MAP: Record<ClassificationLevel, ClassificationLevelMeta> =
  CLASSIFICATION_LEVELS.reduce(
    (acc, item) => {
      acc[item.level] = item;
      return acc;
    },
    {} as Record<ClassificationLevel, ClassificationLevelMeta>
  );

export const TRADITION_SCOPE_FILTERS: {
  id: TraditionScope | 'all';
  label: string;
}[] = [
  { id: 'all', label: 'All Scopes' },
  { id: 'classical', label: 'Classical' },
  { id: 'folk', label: 'Folk' },
  { id: 'indigenous', label: 'Indigenous' },
  { id: 'contemporary', label: 'Contemporary' },
  { id: 'applied', label: 'Applied' },
  { id: 'emerging', label: 'Emerging' },
];

export const TRADITION_LABELS: Record<TraditionScope, string> = {
  classical: 'Classical',
  folk: 'Folk',
  indigenous: 'Indigenous',
  contemporary: 'Contemporary',
  applied: 'Applied',
  emerging: 'Emerging',
  global: 'Global Scope',
};

export const getArtopediaDisciplinePath = (
  volumeSlug: string,
  disciplineSlug: string
): string => `${ARTOPEDIA_BASE_PATH}/${volumeSlug}/${disciplineSlug}`;

const VOLUME_BY_ID = new Map<string, ArtopediaVolumeCore>(
  ARTOPEDIA_VOLUMES_CORE.map((v) => [v.id, v])
);

interface RawSeedNode {
  title: string;
  slug?: string;
  entityKind?: ClassificationEntityKind;
  introduction?: string;
  scopeDefinition?: string;
  traditions?: TraditionScope[];
  relatedVolumeIds?: string[];
  relatedDisciplineSlugs?: string[];
  alternativeNames?: AlternativeTerm[];
  children?: RawSeedNode[];
}

const LEVELS_BY_DEPTH: DisciplineLevel[] = ['L2', 'L3', 'L4', 'L5', 'L6'];

const DEFAULT_ENTITY_KIND_BY_LEVEL: Record<DisciplineLevel, ClassificationEntityKind> = {
  L2: 'discipline',
  L3: 'discipline',
  L4: 'art-form',
  L5: 'style-tradition',
  L6: 'technique',
};

const toSlug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * Initial starting taxonomy (non-exhaustive) organized by Primary Volume (L1).
 * Cross-volume disciplines are stored ONCE under their primary volume and linked into
 * companion volumes via `relatedVolumeIds` so zero duplicate records are created.
 */
const RAW_PRIMARY_VOLUME_SEEDS: Record<string, RawSeedNode[]> = {
  // =========================================================================
  // VOLUME 01 – VISUAL & FINE ARTS
  // =========================================================================
  'artopedia-vol-01': [
    {
      title: 'Painting',
      entityKind: 'discipline',
      introduction:
        'Visual art discipline concerned with applying pigments and binding media to prepared two-dimensional surfaces.',
      scopeDefinition:
        'Encompasses traditional, studio, aqueous, oil, mineral, and contemporary pictorial practices across global artistic lineages.',
      traditions: ['classical', 'folk', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['drawing', 'mural-arts', 'decorative-painting', 'digital-painting'],
      children: [
        {
          title: 'Traditional Painting',
          slug: 'traditional-painting',
          entityKind: 'discipline',
          relatedVolumeIds: ['artopedia-vol-14'],
          introduction:
            'Pictorial traditions grounded in historical pigments, established studio media, and inherited painting methodologies.',
          scopeDefinition:
            'Bridges classical studio painting media and transmitted cultural painting lineages; also linked within Volume XIV (Cultural, Folk & Indigenous Arts).',
          traditions: ['classical', 'folk', 'global'],
          relatedDisciplineSlugs: ['mural-arts', 'tribal-art', 'heritage-craft'],
          children: [
            {
              title: 'Watercolour Painting',
              slug: 'watercolour-painting',
              entityKind: 'art-form',
              introduction:
                'Aqueous painting art form utilizing translucent pigments suspended in water-soluble binders on absorbent paper.',
              scopeDefinition:
                'Classified at Level 4 (Art Form) under Traditional Painting, accommodating wash, gouache-adjacent, landscape, and specimen traditions.',
              traditions: ['classical', 'contemporary', 'global'],
              children: [
                {
                  title: 'Botanical Watercolour',
                  slug: 'botanical-watercolour',
                  entityKind: 'style-tradition',
                  introduction:
                    'Stylistic watercolour tradition focused on observational rendering of plant morphology and natural colour fidelity.',
                  scopeDefinition:
                    'Classified at Level 5 (Style / Tradition) uniting translucent watercolour glazing with naturalistic botanical study.',
                  traditions: ['classical', 'applied'],
                  children: [
                    {
                      title: 'Botanical Illustration',
                      slug: 'botanical-illustration',
                      entityKind: 'technique',
                      introduction:
                        'Focused specialisation combining scientific observation and archival watercolour craft to document plant specimens.',
                      scopeDefinition:
                        'Classified at Level 6 (Specialisation) demonstrating the full L1–L6 progression within Artopedia.',
                      traditions: ['classical', 'applied'],
                      relatedDisciplineSlugs: ['illustration'],
                    },
                  ],
                },
              ],
            },
            {
              title: 'Oil Painting',
              slug: 'oil-painting',
              entityKind: 'art-form',
              introduction:
                'Painting art form utilizing pigments bound in drying oils across canvas, panel, and prepared grounds.',
              traditions: ['classical', 'contemporary'],
            },
            {
              title: 'Ink Wash Painting',
              slug: 'ink-wash-painting',
              entityKind: 'art-form',
              introduction:
                'Monochrome and tonal brush-and-ink painting art form emphasizing stroke economy and tonal gradation.',
              traditions: ['classical'],
              relatedDisciplineSlugs: ['calligraphy'],
            },
          ],
        },
        {
          title: 'Contemporary Painting',
          slug: 'contemporary-painting',
          entityKind: 'discipline',
          introduction:
            'Modern and present-day pictorial approaches exploring abstraction, synthetic binders, and expanded surfaces.',
          traditions: ['contemporary'],
        },
      ],
    },
    {
      title: 'Drawing',
      entityKind: 'discipline',
      introduction:
        'Foundational linear and tonal art discipline using dry and wet marking media across observational and conceptual studio work.',
      traditions: ['classical', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['painting', 'illustration', 'fashion-illustration'],
      children: [
        {
          title: 'Observational & Life Drawing',
          slug: 'observational-life-drawing',
          entityKind: 'discipline',
          introduction:
            'Direct tonal and anatomical drawing studies rendered from live subjects and spatial observation.',
          traditions: ['classical'],
        },
        {
          title: 'Architectural & Technical Drawing',
          slug: 'architectural-technical-drawing',
          entityKind: 'technique',
          relatedVolumeIds: ['artopedia-vol-11'],
          introduction:
            'Precision orthographic, perspective, and measured drawing systems supporting spatial design.',
          traditions: ['classical', 'applied'],
          relatedDisciplineSlugs: ['architecture'],
        },
      ],
    },
    {
      title: 'Sculpture',
      entityKind: 'discipline',
      introduction:
        'Three-dimensional artistic discipline shaped through carving, modelling, casting, fabrication, and spatial assembly.',
      traditions: ['classical', 'indigenous', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['traditional-sculpture', 'stone-carving', 'wood-carving', '3d-art'],
      children: [
        {
          title: 'Carved & Cast Sculpture',
          slug: 'carved-cast-sculpture',
          entityKind: 'discipline',
          introduction:
            'Subtractive stone and wood carving alongside foundry metal casting traditions.',
          traditions: ['classical', 'indigenous'],
        },
        {
          title: 'Spatial & Assemblage Sculpture',
          slug: 'spatial-assemblage-sculpture',
          entityKind: 'discipline',
          introduction:
            'Constructed three-dimensional works combining industrial, natural, and found materials.',
          traditions: ['contemporary'],
        },
      ],
    },
    {
      title: 'Printmaking',
      entityKind: 'discipline',
      introduction:
        'Matrix-based visual art discipline producing fine editions via relief, intaglio, planographic, and stencil processes.',
      traditions: ['classical', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['textile-printing', 'graphic-design', 'typography'],
      children: [
        {
          title: 'Relief Printmaking',
          slug: 'relief-printmaking',
          entityKind: 'technique',
          introduction:
            'Matrix printing from raised carved surfaces including woodcut and linocut.',
          traditions: ['classical', 'folk'],
        },
        {
          title: 'Intaglio Printmaking',
          slug: 'intaglio-printmaking',
          entityKind: 'technique',
          introduction:
            'Incised plate printmaking spanning etching, engraving, aquatint, and drypoint.',
          traditions: ['classical', 'contemporary'],
        },
      ],
    },
    {
      title: 'Calligraphy',
      entityKind: 'discipline',
      introduction:
        'Visual art discipline of disciplined handwritten script, stroke rhythm, and expressive letterform proportion.',
      traditions: ['classical', 'global'],
      relatedDisciplineSlugs: ['typography', 'ink-wash-painting'],
    },
    {
      title: 'Mural Arts',
      entityKind: 'discipline',
      introduction:
        'Architectural-scale wall painting integrated directly with civic, domestic, or sacred architectural surfaces.',
      traditions: ['classical', 'folk', 'contemporary'],
      relatedDisciplineSlugs: ['painting', 'public-art', 'decorative-painting'],
    },
    {
      title: 'Illustration',
      slug: 'illustration',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-10'],
      introduction:
        'Visual interpretation discipline translating narratives, ideas, scientific subjects, and editorial concepts into drawn or painted imagery.',
      scopeDefinition:
        'Canonical shared record indexed across Volume I (Visual & Fine Arts) and Volume X (Graphic & Communication Arts).',
      traditions: ['applied', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['drawing', 'digital-illustration', 'fashion-illustration', 'editorial-design'],
    },
    {
      title: 'Installation Art',
      entityKind: 'discipline',
      introduction:
        'Site-responsive artistic discipline organizing spatial environments for immersive viewer perception.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['exhibition-design', 'spatial-design', 'immersive-art'],
    },
    {
      title: 'Conceptual Art',
      entityKind: 'movement',
      introduction:
        'Idea-centered contemporary fine art practice in which conceptual proposition holds primary authority over material craft.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['contemporary-fine-arts', 'performance-art'],
    },
    {
      title: 'Land Art',
      entityKind: 'discipline',
      introduction:
        'Earth-integrated visual discipline shaping natural terrain, stone, water, and open landscapes as artistic medium.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['landscape-architecture', 'eco-art'],
    },
    {
      title: 'Public Art',
      entityKind: 'discipline',
      introduction:
        'Artworks commissioned or sited within shared civic plazas, architecture, and community commons.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['mural-arts', 'urban-design', 'social-practice-art'],
    },
    {
      title: 'Mixed Media Art',
      entityKind: 'discipline',
      introduction:
        'Studio discipline combining two or more distinct physical media within a unified artwork.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['multimedia-art', 'painting'],
    },
    {
      title: 'Contemporary Fine Arts',
      entityKind: 'discipline',
      introduction:
        'Present-day gallery, institutional, and studio fine art practices addressing current visual discourse.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['conceptual-art', 'experimental-art'],
    },
  ],

  // =========================================================================
  // VOLUME 02 – MUSIC & SOUND ARTS
  // =========================================================================
  'artopedia-vol-02': [
    {
      title: 'Vocal Music',
      slug: 'vocal-music',
      entityKind: 'discipline',
      introduction:
        'Musical discipline centered on the expressive capacities of the human voice in solo, choral, and ensemble contexts.',
      traditions: ['classical', 'folk', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['classical-music', 'opera', 'oral-traditions'],
    },
    {
      title: 'Instrumental Music',
      entityKind: 'discipline',
      introduction:
        'Performance and repertoire discipline spanning acoustic string, wind, percussion, and keyboard instruments.',
      traditions: ['classical', 'folk', 'indigenous', 'global'],
      relatedDisciplineSlugs: ['classical-music', 'folk-music'],
    },
    {
      title: 'Classical Music',
      slug: 'classical-music',
      entityKind: 'discipline',
      introduction:
        'Codified art-music traditions structured by formal melodic, rhythmic, harmonic, or modal grammars and treatises.',
      scopeDefinition:
        'Encompasses global classical musical systems, supporting multi-level classification down to regional schools and performance specialisations.',
      traditions: ['classical', 'global'],
      relatedDisciplineSlugs: ['vocal-music', 'instrumental-music', 'musicology', 'conducting'],
      children: [
        {
          title: 'Indian Classical Music',
          slug: 'indian-classical-music',
          entityKind: 'discipline',
          introduction:
            'Classical modal and rhythmic music systems built upon raga melodic frameworks and tala cyclic meter.',
          traditions: ['classical'],
          children: [
            {
              title: 'Carnatic Music',
              slug: 'carnatic-music',
              entityKind: 'art-form',
              introduction:
                'Classical art-music form characterized by structured compositions, nuanced gamakas, and improvised melodic and rhythmic elaboration.',
              traditions: ['classical'],
              children: [
                {
                  title: 'Vocal Music',
                  slug: 'carnatic-vocal-music',
                  entityKind: 'style-tradition',
                  introduction:
                    'Primary vocal tradition within Carnatic music guiding phrasing, repertoire structure, and concert exposition.',
                  traditions: ['classical'],
                  children: [
                    {
                      title: 'Raga-based Vocal Performance',
                      slug: 'raga-based-vocal-performance',
                      entityKind: 'technique',
                      introduction:
                        'Specialised concert vocal discipline encompassing improvisational raga exposition and structured rhythmic elaboration.',
                      scopeDefinition:
                        'Classified at Level 6 (Specialisation) demonstrating the full L1–L6 progression within Volume II.',
                      traditions: ['classical'],
                    },
                  ],
                },
              ],
            },
            {
              title: 'Hindustani Classical Music',
              slug: 'hindustani-classical-music',
              entityKind: 'art-form',
              introduction:
                'Classical raga-based musical form transmitted through vocal and instrumental gharana lineages.',
              traditions: ['classical'],
            },
          ],
        },
        {
          title: 'Western Classical Music',
          slug: 'western-classical-music',
          entityKind: 'discipline',
          introduction:
            'Notated chamber, vocal, and symphonic art-music traditions spanning historical European eras and global conservatories.',
          traditions: ['classical'],
        },
      ],
    },
    {
      title: 'Folk Music',
      slug: 'folk-music',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Community-transmitted musical traditions rooted in regional identity, oral repertoire, and vernacular instruments.',
      scopeDefinition:
        'Canonical shared record indexed across Volume II (Music & Sound Arts) and Volume XIV (Cultural, Folk & Indigenous Arts).',
      traditions: ['folk', 'indigenous'],
      relatedDisciplineSlugs: ['folk-dance', 'oral-traditions', 'instrumental-music'],
    },
    {
      title: 'Contemporary Music',
      entityKind: 'discipline',
      introduction:
        'Modern acoustic, jazz, independent, and cross-genre musical practices shaping present-day musical culture.',
      traditions: ['contemporary'],
    },
    {
      title: 'Music Composition',
      entityKind: 'discipline',
      introduction:
        'Creative discipline of conceiving and structuring original musical works for acoustic, vocal, or electronic media.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['music-direction', 'sound-for-film'],
    },
    {
      title: 'Music Direction',
      entityKind: 'professional-role',
      introduction:
        'Artistic leadership and interpretive coordination of musical repertoire across stage, ensemble, and recorded productions.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['conducting', 'music-production'],
    },
    {
      title: 'Conducting',
      entityKind: 'professional-role',
      introduction:
        'Gestural ensemble leadership uniting tempo, dynamics, and score interpretation for orchestras and choirs.',
      traditions: ['classical'],
      relatedDisciplineSlugs: ['classical-music', 'music-direction'],
    },
    {
      title: 'Music Production',
      entityKind: 'professional-role',
      introduction:
        'Studio engineering, arrangement supervision, mixing, and sonic realization of recorded music.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['sound-design', 'sound-for-film'],
    },
    {
      title: 'Musicology',
      entityKind: 'discipline',
      introduction:
        'Scholarly study of music history, theory, organology, and ethnomusicological traditions.',
      traditions: ['classical', 'global'],
    },
    {
      title: 'Sound Design',
      entityKind: 'discipline',
      introduction:
        'Intentional crafting of acoustic environments, sonic textures, and spatial audio across media and installation.',
      traditions: ['applied', 'emerging'],
      relatedDisciplineSlugs: ['sound-for-film', 'sound-art'],
    },
    {
      title: 'Experimental Music',
      entityKind: 'discipline',
      introduction:
        'Exploratory acoustic and electronic sonic practices extending conventional pitch, notation, and listening frameworks.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['sound-art', 'experimental-art'],
    },
  ],

  // =========================================================================
  // VOLUME 03 – DANCE & MOVEMENT ARTS
  // =========================================================================
  'artopedia-vol-03': [
    {
      title: 'Classical Dance',
      entityKind: 'discipline',
      introduction:
        'Codified concert and heritage dance traditions governed by formal movement grammar, posture, and rhythmic pedagogy.',
      traditions: ['classical', 'global'],
      relatedDisciplineSlugs: ['ballet', 'choreography', 'classical-music'],
      children: [
        {
          title: 'Indian Classical Dance',
          slug: 'indian-classical-dance',
          entityKind: 'discipline',
          introduction:
            'Classical dance systems combining rhythmic movement, hand gesture codification, and dramatic expression.',
          traditions: ['classical'],
        },
      ],
    },
    {
      title: 'Folk Dance',
      slug: 'folk-dance',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Participatory regional dances transmitted through community celebrations, agrarian calendars, and local musical idioms.',
      scopeDefinition:
        'Canonical shared record indexed across Volume III (Dance & Movement Arts) and Volume XIV (Cultural, Folk & Indigenous Arts).',
      traditions: ['folk', 'indigenous'],
      relatedDisciplineSlugs: ['folk-music', 'ritual-dance', 'community-arts'],
    },
    {
      title: 'Contemporary Dance',
      entityKind: 'discipline',
      introduction:
        'Present-day concert dance integrating somatic principles, floorwork, improvisation, and cross-disciplinary movement.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['modern-dance', 'choreography', 'performance-art'],
    },
    {
      title: 'Ballet',
      entityKind: 'art-form',
      introduction:
        'Academic theatrical dance form characterized by codified turnout, elevation, pointe technique, and choreographic symmetry.',
      traditions: ['classical', 'contemporary'],
    },
    {
      title: 'Modern Dance',
      entityKind: 'movement',
      introduction:
        'Expressive concert dance movement emphasizing grounded gravity, breath-driven motion, and individual choreographic authorship.',
      traditions: ['contemporary'],
    },
    {
      title: 'Street Dance',
      entityKind: 'discipline',
      introduction:
        'Vernacular urban movement styles developed in social and public spaces, emphasizing improvisation and rhythmic virtuosity.',
      traditions: ['contemporary', 'folk'],
    },
    {
      title: 'Ballroom Dance',
      entityKind: 'discipline',
      introduction:
        'Partnered international standard and Latin dance forms defined by frame, musical synchronization, and floorcraft.',
      traditions: ['classical', 'applied'],
    },
    {
      title: 'Social Dance',
      entityKind: 'discipline',
      introduction:
        'Community-oriented partner and group dances centered on live social interaction and shared musicality.',
      traditions: ['folk', 'contemporary'],
    },
    {
      title: 'Ritual Dance',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Ceremonial and sacred kinetic practices enacted within cosmological, devotional, or community rites.',
      traditions: ['indigenous', 'folk'],
      relatedDisciplineSlugs: ['ritual-arts', 'folk-dance'],
    },
    {
      title: 'Choreography',
      entityKind: 'professional-role',
      introduction:
        'Compositional discipline of designing spatial trajectories, movement phrasing, and ensemble structure.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['theatre-direction', 'movement-arts'],
    },
    {
      title: 'Movement Arts',
      entityKind: 'discipline',
      introduction:
        'Physical theatre, somatic disciplines, and embodied kinetic art forms crossing dance and live performance.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['mime', 'performance-art'],
    },
  ],

  // =========================================================================
  // VOLUME 04 – THEATRE & DRAMATIC ARTS
  // =========================================================================
  'artopedia-vol-04': [
    {
      title: 'Acting',
      entityKind: 'discipline',
      introduction:
        'Embodied dramatic discipline of interpreting character, voice, text, and live spatial presence before an audience.',
      traditions: ['classical', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['film-acting', 'theatre-direction', 'traditional-theatre'],
    },
    {
      title: 'Theatre Direction',
      entityKind: 'professional-role',
      introduction:
        'Unifying creative leadership guiding dramatic interpretation, staging architecture, pacing, and theatrical design.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['film-direction', 'dramaturgy'],
    },
    {
      title: 'Playwriting',
      entityKind: 'discipline',
      introduction:
        'Dramatic authorship crafting dialogue, action, and theatrical structure specifically for live stage performance.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['drama-writing', 'screenwriting'],
    },
    {
      title: 'Dramaturgy',
      entityKind: 'discipline',
      introduction:
        'Textual research, structural analysis, and historical contextualization supporting live dramatic production.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['literary-criticism', 'theatre-direction'],
    },
    {
      title: 'Stage Design',
      entityKind: 'discipline',
      introduction:
        'Theatrical scenography organizing stage architecture, scenic elements, and visual space for live drama.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['set-design', 'production-design', 'spatial-design'],
    },
    {
      title: 'Costume Design',
      slug: 'costume-design',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-09'],
      introduction:
        'Design and fabrication of character-defining garments, historical dress, and theatrical silhouettes for performance and fashion.',
      scopeDefinition:
        'Canonical shared record indexed across Volume IV (Theatre & Dramatic Arts) and Volume IX (Fashion & Textile Arts).',
      traditions: ['applied', 'classical'],
      relatedDisciplineSlugs: ['fashion-design', 'textile-design', 'stage-design'],
    },
    {
      title: 'Lighting Design',
      entityKind: 'discipline',
      introduction:
        'Theatrical sculpting of visibility, atmosphere, colour temperature, and dramatic focus on stage.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['cinematography', 'projection-mapping'],
    },
    {
      title: 'Puppetry',
      entityKind: 'art-form',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Performance art form animating crafted figures across shadow, rod, string, hand, and contemporary object theatre.',
      traditions: ['folk', 'classical', 'indigenous'],
      relatedDisciplineSlugs: ['traditional-theatre', 'traditional-sculpture'],
    },
    {
      title: 'Mime',
      entityKind: 'art-form',
      introduction:
        'Non-verbal dramatic performance relying on physical precision, stillness, and corporeal illusion.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['movement-arts', 'acting'],
    },
    {
      title: 'Musical Theatre',
      entityKind: 'art-form',
      introduction:
        'Integrated theatrical form combining spoken drama, live song, choreography, and instrumental accompaniment.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['opera', 'vocal-music'],
    },
    {
      title: 'Opera',
      entityKind: 'art-form',
      introduction:
        'Dramatic theatrical art form uniting classical singing, libretto, orchestral score, and stage scenography.',
      traditions: ['classical'],
      relatedDisciplineSlugs: ['classical-music', 'vocal-music', 'musical-theatre'],
    },
    {
      title: 'Circus Arts',
      entityKind: 'discipline',
      introduction:
        'Physical spectacle disciplines including acrobatics, aerial arts, juggling, equilibrium, and contemporary circus theatre.',
      traditions: ['folk', 'contemporary'],
    },
  ],

  // =========================================================================
  // VOLUME 05 – LITERATURE & LITERARY ARTS
  // =========================================================================
  'artopedia-vol-05': [
    {
      title: 'Poetry',
      entityKind: 'discipline',
      introduction:
        'Literary art discipline employing rhythm, sound, imagery, and formal or free verse structures.',
      traditions: ['classical', 'folk', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['spoken-word', 'oral-literature'],
    },
    {
      title: 'Fiction',
      entityKind: 'discipline',
      introduction:
        'Imaginative prose literature creating invented narratives, characters, and thematic worlds.',
      traditions: ['classical', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['novel-writing', 'short-stories'],
    },
    {
      title: 'Non-fiction',
      entityKind: 'discipline',
      introduction:
        'Literary essays, biography, memoir, criticism, and narrative historiography grounded in factual inquiry.',
      traditions: ['classical', 'contemporary'],
    },
    {
      title: 'Novel Writing',
      entityKind: 'art-form',
      introduction:
        'Extended prose fiction form sustaining multi-layered character development and thematic architecture.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['fiction', 'short-stories'],
    },
    {
      title: 'Short Stories',
      entityKind: 'art-form',
      introduction:
        'Concise prose fiction crafted for compressed narrative focus, voice economy, and unified resonance.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['fiction', 'novel-writing'],
    },
    {
      title: 'Drama Writing',
      entityKind: 'discipline',
      introduction:
        'Literary composition of dramatic scripts, dialogues, and monologues for reading and stage adaptation.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['playwriting', 'screenwriting'],
    },
    {
      title: 'Literary Criticism',
      entityKind: 'discipline',
      introduction:
        'Analytical interpretation, comparative poetics, and historical evaluation of literary works.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['dramaturgy', 'musicology'],
    },
    {
      title: 'Creative Writing',
      entityKind: 'discipline',
      introduction:
        'Cross-genre literary craft emphasizing original voice, structural experimentation, and stylistic mastery.',
      traditions: ['contemporary'],
    },
    {
      title: 'Oral Literature',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Spoken and sung literary works preserved through memory, performance, and intergenerational transmission.',
      traditions: ['indigenous', 'folk'],
      relatedDisciplineSlugs: ['oral-traditions', 'storytelling'],
    },
    {
      title: 'Storytelling',
      entityKind: 'discipline',
      introduction:
        'Live narrative performance uniting pacing, regional idiom, and reciprocal audience engagement.',
      traditions: ['folk', 'indigenous', 'contemporary'],
      relatedDisciplineSlugs: ['oral-literature', 'visual-storytelling'],
    },
    {
      title: 'Spoken Word',
      entityKind: 'art-form',
      introduction:
        'Performance-centered contemporary poetry uniting vocal cadence, rhetoric, and live stage delivery.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['poetry', 'performance-art'],
    },
  ],

  // =========================================================================
  // VOLUME 06 – PHOTOGRAPHY & IMAGING ARTS
  // =========================================================================
  'artopedia-vol-06': [
    {
      title: 'Fine Art Photography',
      entityKind: 'discipline',
      introduction:
        'Authorial photographic practice created for exhibition, monograph, and aesthetic visual inquiry.',
      traditions: ['contemporary', 'classical'],
      relatedDisciplineSlugs: ['darkroom-arts', 'experimental-photography'],
    },
    {
      title: 'Portrait Photography',
      entityKind: 'discipline',
      introduction:
        'Photographic study of human likeness, gesture, lighting, and environmental character.',
      traditions: ['classical', 'contemporary'],
    },
    {
      title: 'Landscape Photography',
      entityKind: 'discipline',
      introduction:
        'Optical documentation and artistic interpretation of natural topography, climate, and built environments.',
      traditions: ['classical', 'contemporary'],
    },
    {
      title: 'Documentary Photography',
      entityKind: 'discipline',
      introduction:
        'Long-form visual witness recording cultural life, social transformation, and archival memory.',
      traditions: ['contemporary', 'global'],
      relatedDisciplineSlugs: ['photojournalism', 'documentary-filmmaking'],
    },
    {
      title: 'Fashion Photography',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-09'],
      introduction:
        'Editorial and conceptual photographic imaging of garments, styling, and silhouette.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['fashion-design', 'fashion-styling'],
    },
    {
      title: 'Wildlife Photography',
      entityKind: 'discipline',
      introduction:
        'Field-based optical observation capturing animal life and ecological habitats.',
      traditions: ['applied', 'contemporary'],
    },
    {
      title: 'Architectural Photography',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-11'],
      introduction:
        'Perspective-controlled photographic documentation of architecture, interiors, and monuments.',
      traditions: ['applied', 'classical'],
      relatedDisciplineSlugs: ['architecture', 'heritage-architecture'],
    },
    {
      title: 'Commercial Photography',
      entityKind: 'discipline',
      introduction:
        'Studio and location photography serving editorial, product, and brand visual communication.',
      traditions: ['applied'],
      relatedDisciplineSlugs: ['advertising-art', 'branding'],
    },
    {
      title: 'Photojournalism',
      entityKind: 'professional-role',
      introduction:
        'Ethical visual reporting capturing public events for journalism and historical documentation.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['documentary-photography'],
    },
    {
      title: 'Experimental Photography',
      entityKind: 'discipline',
      introduction:
        'Lensless, hybrid, and chemical or digital optical processes extending conventional photographic representation.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['experimental-art', 'darkroom-arts'],
    },
    {
      title: 'Darkroom Arts',
      entityKind: 'technique',
      introduction:
        'Chemical film development, silver-gelatin printing, and historic hand-sensitized photographic processes.',
      traditions: ['classical'],
    },
  ],

  // =========================================================================
  // VOLUME 07 – FILM & CINEMATIC ARTS
  // =========================================================================
  'artopedia-vol-07': [
    {
      title: 'Film Direction',
      entityKind: 'professional-role',
      introduction:
        'Creative authorship unifying cinematic language, performance, pacing, and audiovisual storytelling.',
      traditions: ['classical', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['theatre-direction', 'cinematography'],
    },
    {
      title: 'Cinematography',
      entityKind: 'discipline',
      introduction:
        'Art of moving-image lighting, lens composition, exposure, and camera movement.',
      traditions: ['classical', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['lighting-design', 'fine-art-photography'],
    },
    {
      title: 'Film Editing',
      entityKind: 'technique',
      introduction:
        'Temporal montage shaping narrative cadence, continuity, and conceptual meaning in motion pictures.',
      traditions: ['applied', 'contemporary'],
    },
    {
      title: 'Screenwriting',
      slug: 'screenwriting',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-05'],
      introduction:
        'Visual narrative scriptwriting structured around scenes, action, dialogue, and audiovisual pacing.',
      scopeDefinition:
        'Canonical shared record indexed across Volume VII (Film & Cinematic Arts) and Volume V (Literature & Literary Arts).',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['drama-writing', 'playwriting', 'visual-storytelling'],
    },
    {
      title: 'Film Production',
      entityKind: 'professional-role',
      introduction:
        'Creative stewardship, production organization, and collaborative execution from development through exhibition.',
      traditions: ['applied'],
    },
    {
      title: 'Documentary Filmmaking',
      entityKind: 'discipline',
      introduction:
        'Non-fiction cinema exploring lived reality, archival inquiry, and observational storytelling.',
      traditions: ['contemporary', 'global'],
      relatedDisciplineSlugs: ['documentary-photography'],
    },
    {
      title: 'Animation',
      entityKind: 'discipline',
      introduction:
        'Frame-by-frame moving-image creation across hand-drawn, stop-motion, and hybrid visual techniques.',
      traditions: ['classical', 'contemporary', 'emerging'],
      relatedDisciplineSlugs: ['digital-animation', 'motion-graphics', 'visual-effects'],
    },
    {
      title: 'Sound for Film',
      entityKind: 'discipline',
      introduction:
        'Dialogue design, foley artistry, atmospheric soundscapes, and theatrical mixing for motion pictures.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['sound-design', 'music-production'],
    },
    {
      title: 'Production Design',
      entityKind: 'discipline',
      introduction:
        'Cohesive cinematic worldbuilding uniting architectural sets, props, colour direction, and visual atmosphere.',
      traditions: ['applied', 'classical'],
      relatedDisciplineSlugs: ['set-design', 'stage-design', 'costume-design'],
    },
    {
      title: 'Film Acting',
      entityKind: 'discipline',
      introduction:
        'Camera-calibrated dramatic performance emphasizing continuity, intimacy, and understated realism.',
      traditions: ['contemporary'],
      relatedDisciplineSlugs: ['acting'],
    },
    {
      title: 'Visual Storytelling',
      entityKind: 'discipline',
      introduction:
        'Storyboarding, shot composition, and non-verbal narrative grammar across cinematic and sequential media.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['visual-communication', 'illustration'],
    },
  ],

  // =========================================================================
  // VOLUME 08 – CRAFTS & ARTISAN ARTS
  // =========================================================================
  'artopedia-vol-08': [
    {
      title: 'Ceramics',
      entityKind: 'discipline',
      introduction:
        'Kiln-fired clay discipline encompassing stoneware, porcelain, glaze chemistry, and sculptural vessels.',
      traditions: ['classical', 'folk', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['pottery', 'ceramic-decoration'],
    },
    {
      title: 'Pottery',
      entityKind: 'discipline',
      introduction:
        'Wheel-thrown, hand-built, and coil-formed earthenware and functional clay vessel making.',
      traditions: ['folk', 'indigenous', 'applied'],
      relatedDisciplineSlugs: ['ceramics', 'heritage-craft'],
    },
    {
      title: 'Weaving',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-09'],
      introduction:
        'Interlacing of warp and weft yarns across handlooms, backstrap looms, and tapestry frames.',
      traditions: ['classical', 'folk', 'indigenous', 'applied'],
      relatedDisciplineSlugs: ['textile-design', 'knitwear-design', 'heritage-craft'],
    },
    {
      title: 'Embroidery',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-09'],
      introduction:
        'Decorative and structural needlework artistry executed with natural and metallic threads on cloth.',
      traditions: ['folk', 'classical', 'applied'],
      relatedDisciplineSlugs: ['embroidery-design', 'textile-design'],
    },
    {
      title: 'Wood Carving',
      entityKind: 'discipline',
      introduction:
        'Subtractive carving of timber for sculptural, domestic, ceremonial, and architectural craft.',
      traditions: ['classical', 'folk', 'indigenous'],
      relatedDisciplineSlugs: ['furniture-art', 'traditional-sculpture'],
    },
    {
      title: 'Metalwork',
      entityKind: 'discipline',
      introduction:
        'Forging, chasing, repousse, casting, and precision shaping of ferrous and non-ferrous metals.',
      traditions: ['classical', 'folk', 'indigenous'],
      relatedDisciplineSlugs: ['metal-decoration', 'jewellery-making'],
    },
    {
      title: 'Jewellery Making',
      entityKind: 'discipline',
      introduction:
        'Goldsmithing, silversmithing, stone setting, filigree, and contemporary wearable object craft.',
      traditions: ['classical', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['metalwork', 'enamel-art'],
    },
    {
      title: 'Glass Art',
      entityKind: 'discipline',
      introduction:
        'Blown, kiln-formed, lampworked, and cold-worked studio and heritage glassmaking.',
      traditions: ['classical', 'contemporary'],
      relatedDisciplineSlugs: ['glass-decoration'],
    },
    {
      title: 'Basketry',
      entityKind: 'discipline',
      introduction:
        'Coiled, twined, and plaited structural vessels crafted from natural cane, reed, bamboo, and grasses.',
      traditions: ['folk', 'indigenous'],
      relatedDisciplineSlugs: ['heritage-craft', 'weaving'],
    },
    {
      title: 'Leather Craft',
      entityKind: 'discipline',
      introduction:
        'Vegetable tanning, tooling, stitching, and shaping of artisanal leather objects and bindings.',
      traditions: ['folk', 'applied'],
    },
    {
      title: 'Paper Craft',
      entityKind: 'discipline',
      introduction:
        'Handmade papermaking, paper cutting, folding, and sculptural pulp craft traditions.',
      traditions: ['classical', 'folk'],
    },
    {
      title: 'Stone Carving',
      entityKind: 'discipline',
      introduction:
        'Traditional hand-chisel carving in marble, granite, sandstone, and ornamental stone.',
      traditions: ['classical', 'indigenous'],
      relatedDisciplineSlugs: ['sculpture', 'heritage-architecture'],
    },
    {
      title: 'Traditional Handicrafts',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-14'],
      introduction:
        'Hereditary utilitarian and ceremonial craft practices sustained across regional artisan communities.',
      traditions: ['folk', 'indigenous'],
      relatedDisciplineSlugs: ['heritage-craft', 'tribal-art'],
    },
  ],

  // =========================================================================
  // VOLUME 09 – FASHION & TEXTILE ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-09': [
    {
      title: 'Fashion Design',
      entityKind: 'discipline',
      introduction:
        'Creative discipline of conceptualizing, draping, constructing, and presenting wearable garments and collections.',
      traditions: ['applied', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['costume-design', 'fashion-illustration', 'sustainable-fashion'],
    },
    {
      title: 'Textile Design',
      entityKind: 'discipline',
      introduction:
        'Structural and aesthetic creation of woven, knitted, felted, and printed fabrics for apparel and interiors.',
      traditions: ['applied', 'classical', 'contemporary'],
      relatedDisciplineSlugs: ['weaving', 'surface-pattern-design', 'textile-printing'],
    },
    // Note: "Costume Design" is stored once in Volume 04 and linked into Volume 09 via relatedVolumeIds (zero duplication!)
    {
      title: 'Fashion Illustration',
      entityKind: 'discipline',
      introduction:
        'Expressive visual rendering of garment silhouettes, fabric movement, styling, and fashion concepts.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['illustration', 'drawing', 'fashion-design'],
    },
    {
      title: 'Embroidery Design',
      entityKind: 'discipline',
      introduction:
        'Compositional design of stitched motifs, couture embellishment, and needlework surface patterns for textiles.',
      traditions: ['classical', 'folk', 'applied'],
      relatedDisciplineSlugs: ['embroidery', 'surface-pattern-design'],
    },
    {
      title: 'Surface Pattern Design',
      entityKind: 'discipline',
      introduction:
        'Creation of repeating motifs, rhythmic ornament, and engineered surface artwork for cloth, paper, and interiors.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['textile-printing', 'graphic-design', 'decorative-painting'],
    },
    {
      title: 'Knitwear Design',
      entityKind: 'discipline',
      introduction:
        'Design of hand-knitted and machine-knitted textile structures uniting yarn engineering with garment silhouette.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['textile-design', 'weaving'],
    },
    {
      title: 'Sustainable Fashion',
      entityKind: 'discipline',
      introduction:
        'Ecologically responsible apparel and textile practice prioritizing regenerative fibers, circularity, and ethical craft.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['sustainable-architecture', 'eco-art', 'fashion-design'],
    },
    {
      title: 'Textile Printing',
      entityKind: 'technique',
      introduction:
        'Application of colour and motif onto cloth via hand block printing, screen printing, resist dyeing, and digital printing.',
      traditions: ['folk', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['printmaking', 'surface-pattern-design'],
    },
    {
      title: 'Fashion Styling',
      entityKind: 'professional-role',
      introduction:
        'Curatorial visual direction combining garments, accessories, and image composition for editorial and runway presentation.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['fashion-photography', 'fashion-design'],
    },
  ],

  // =========================================================================
  // VOLUME 10 – GRAPHIC & COMMUNICATION ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-10': [
    {
      title: 'Graphic Design',
      entityKind: 'discipline',
      introduction:
        'Visual communication discipline integrating typography, grids, colour, and imagery across print and digital media.',
      traditions: ['applied', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['visual-communication', 'typography', 'branding'],
    },
    {
      title: 'Typography',
      entityKind: 'discipline',
      introduction:
        'Art and craft of letterform design, type hierarchy, and readable spatial arrangement of written language.',
      traditions: ['classical', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['calligraphy', 'editorial-design', 'graphic-design'],
    },
    {
      title: 'Visual Communication',
      entityKind: 'discipline',
      introduction:
        'Broad discipline investigating how signs, symbols, layouts, and media convey meaning across cultures.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['graphic-design', 'information-design', 'visual-storytelling'],
    },
    {
      title: 'Editorial Design',
      entityKind: 'discipline',
      introduction:
        'Design of books, periodicals, catalogues, and structured multi-page reading experiences.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['typography', 'illustration'],
    },
    {
      title: 'Branding',
      entityKind: 'discipline',
      introduction:
        'Creation of cohesive visual identity systems, emblems, guidelines, and institutional communication languages.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['graphic-design', 'packaging-design', 'advertising-art'],
    },
    {
      title: 'Packaging Design',
      entityKind: 'discipline',
      introduction:
        'Structural and graphic design of functional containers uniting tactile materiality with brand communication.',
      traditions: ['applied'],
      relatedDisciplineSlugs: ['branding', 'graphic-design'],
    },
    {
      title: 'Information Design',
      entityKind: 'discipline',
      introduction:
        'Clarity-driven visual organization of data, maps, diagrams, and wayfinding systems.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['visual-communication', 'spatial-design'],
    },
    // Note: "Illustration" is stored once in Volume 01 and linked into Volume 10 via relatedVolumeIds (zero duplication!)
    {
      title: 'Advertising Art',
      entityKind: 'discipline',
      introduction:
        'Persuasive campaign artwork, posters, and commercial visual direction across public and broadcast channels.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['commercial-photography', 'branding'],
    },
    {
      title: 'Motion Graphics',
      entityKind: 'discipline',
      introduction:
        'Time-based graphic design combining kinetic typography, vector animation, and editorial rhythm.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['animation', 'digital-animation', 'visual-effects'],
    },
  ],

  // =========================================================================
  // VOLUME 11 – ARCHITECTURE & SPATIAL ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-11': [
    {
      title: 'Architecture',
      entityKind: 'discipline',
      introduction:
        'Discipline of conceiving and realizing built structures uniting spatial proportion, engineering, shelter, and cultural form.',
      traditions: ['classical', 'applied', 'contemporary', 'global'],
      relatedDisciplineSlugs: ['sustainable-architecture', 'heritage-architecture', 'urban-design'],
    },
    {
      title: 'Interior Design',
      entityKind: 'discipline',
      introduction:
        'Spatial planning and material articulation of interior rooms for human comfort, light, acoustics, and character.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['interior-decorative-arts', 'furniture-art', 'spatial-design'],
    },
    {
      title: 'Landscape Architecture',
      entityKind: 'discipline',
      introduction:
        'Design of parks, gardens, ecological corridors, and civic outdoor environments integrating terrain and living flora.',
      traditions: ['classical', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['urban-design', 'land-art', 'eco-art'],
    },
    {
      title: 'Urban Design',
      entityKind: 'discipline',
      introduction:
        'Civic shaping of cities, streets, public squares, and shared architectural fabric at neighbourhood and regional scales.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['architecture', 'public-art', 'landscape-architecture'],
    },
    {
      title: 'Exhibition Design',
      entityKind: 'discipline',
      introduction:
        'Spatial choreography of museum galleries, pavilions, lighting, and curatorial narrative environments.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['spatial-design', 'installation-art', 'information-design'],
    },
    {
      title: 'Set Design',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-04', 'artopedia-vol-07'],
      introduction:
        'Architectural conception and construction of physical scenic environments for theatre, cinema, and broadcast.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['stage-design', 'production-design'],
    },
    {
      title: 'Sustainable Architecture',
      entityKind: 'discipline',
      introduction:
        'Climate-responsive, low-carbon, and ecologically regenerative building design and material practice.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['architecture', 'sustainable-fashion', 'eco-art'],
    },
    {
      title: 'Heritage Architecture',
      entityKind: 'discipline',
      introduction:
        'Documentation, structural conservation, and adaptive stewardship of historic monuments and vernacular architecture.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['restoration-arts', 'architectural-photography'],
    },
    {
      title: 'Spatial Design',
      entityKind: 'discipline',
      introduction:
        'Cross-disciplinary spatial practice bridging architecture, interiors, scenography, and experiential environments.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['exhibition-design', 'installation-art', 'immersive-art'],
    },
  ],

  // =========================================================================
  // VOLUME 12 – DIGITAL & NEW MEDIA ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-12': [
    {
      title: 'Digital Painting',
      entityKind: 'discipline',
      introduction:
        'Electronic pictorial art employing digital brushes, colour pipelines, and pressure-sensitive styluses.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['painting', 'digital-illustration'],
    },
    {
      title: 'Digital Illustration',
      entityKind: 'discipline',
      introduction:
        'Vector and raster illustrative creation for publishing, editorial storytelling, and conceptual worldbuilding.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['illustration', 'digital-painting'],
    },
    {
      title: '3D Art',
      entityKind: 'discipline',
      introduction:
        'Three-dimensional computer-generated visual art encompassing lighting, shaders, composition, and virtual form.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['3d-modelling', 'sculpture', 'game-art'],
    },
    {
      title: '3D Modelling',
      entityKind: 'technique',
      introduction:
        'Digital polygonal, NURBS, and sculptural geometry construction for virtual objects, characters, and environments.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['3d-art', 'digital-animation'],
    },
    {
      title: 'Visual Effects',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-07'],
      introduction:
        'Integration of live-action cinematography with computer-generated imagery, compositing, and physical simulations.',
      traditions: ['applied', 'contemporary'],
      relatedDisciplineSlugs: ['cinematography', 'digital-animation', 'motion-graphics'],
    },
    {
      title: 'Digital Animation',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-07'],
      introduction:
        'Computer-assisted 2D and 3D character, spatial, and experimental motion-image animation.',
      traditions: ['contemporary', 'applied'],
      relatedDisciplineSlugs: ['animation', 'motion-graphics', '3d-modelling'],
    },
    {
      title: 'Game Art',
      entityKind: 'discipline',
      introduction:
        'Interactive visual worldbuilding, character design, environmental art, and real-time aesthetic systems for games.',
      traditions: ['applied', 'emerging'],
      relatedDisciplineSlugs: ['3d-art', 'interactive-media-art'],
    },
    {
      title: 'Generative Art',
      entityKind: 'discipline',
      introduction:
        'Algorithmic and rule-based artistic creation co-authored with autonomous code, mathematical systems, or simulations.',
      traditions: ['emerging', 'contemporary'],
      relatedDisciplineSlugs: ['experimental-art', 'interactive-media-art'],
    },
    {
      title: 'Virtual Reality Art',
      entityKind: 'discipline',
      introduction:
        'Fully enclosed volumetric artworks experienced within head-mounted or room-scale virtual spatial environments.',
      traditions: ['emerging'],
      relatedDisciplineSlugs: ['immersive-art', 'augmented-reality-art'],
    },
    {
      title: 'Augmented Reality Art',
      entityKind: 'discipline',
      introduction:
        'Digital artistic layers anchored spatially onto physical architecture, galleries, and civic landscapes.',
      traditions: ['emerging'],
      relatedDisciplineSlugs: ['virtual-reality-art', 'public-art'],
    },
    {
      title: 'Interactive Media Art',
      entityKind: 'discipline',
      introduction:
        'Computational and sensor-responsive artworks shaped dynamically through viewer participation.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['interactive-art', 'multimedia-art'],
    },
    {
      title: 'Projection Mapping',
      entityKind: 'technique',
      introduction:
        'Spatial optical projection transforming irregular architectural facades and sculptural surfaces into luminous dynamic canvases.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['lighting-design', 'immersive-art', 'architecture'],
    },
  ],

  // =========================================================================
  // VOLUME 13 – APPLIED & DECORATIVE ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-13': [
    {
      title: 'Decorative Painting',
      entityKind: 'discipline',
      introduction:
        'Ornamental painting applied to architectural interiors, furniture, vessels, and ceremonial surfaces.',
      traditions: ['classical', 'folk', 'applied'],
      relatedDisciplineSlugs: ['painting', 'mural-arts', 'interior-decorative-arts'],
    },
    {
      title: 'Furniture Art',
      entityKind: 'discipline',
      introduction:
        'Artisanal and sculptural creation of functional seating, cabinetry, joinery, and domestic furnishings.',
      traditions: ['classical', 'applied', 'contemporary'],
      relatedDisciplineSlugs: ['wood-carving', 'interior-design'],
    },
    {
      title: 'Glass Decoration',
      entityKind: 'discipline',
      introduction:
        'Etching, staining, enamelling, gilding, and ornamental surface finishing of architectural and vessel glass.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['glass-art', 'interior-decorative-arts'],
    },
    {
      title: 'Ceramic Decoration',
      entityKind: 'discipline',
      introduction:
        'Underglaze brushwork, slip trailing, lustreware, carving, and glazed tile ornamentation on fired clay.',
      traditions: ['classical', 'folk', 'applied'],
      relatedDisciplineSlugs: ['ceramics', 'mosaic-art'],
    },
    {
      title: 'Metal Decoration',
      entityKind: 'discipline',
      introduction:
        'Engraving, inlay, damascening, filigree, and repousse surface artistry on architectural and decorative metalwork.',
      traditions: ['classical', 'folk', 'applied'],
      relatedDisciplineSlugs: ['metalwork', 'jewellery-making'],
    },
    {
      title: 'Enamel Art',
      entityKind: 'art-form',
      introduction:
        'Fusing of vitreous coloured glass onto metal substrates through cloisonne, champleve, and painted enamel craft.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['jewellery-making', 'metal-decoration'],
    },
    {
      title: 'Mosaic Art',
      entityKind: 'art-form',
      introduction:
        'Composition of decorative and pictorial surfaces from fitted tesserae of stone, glass, or glazed ceramic.',
      traditions: ['classical', 'folk', 'applied'],
      relatedDisciplineSlugs: ['ceramic-decoration', 'mural-arts'],
    },
    {
      title: 'Interior Decorative Arts',
      entityKind: 'discipline',
      introduction:
        'Applied ornamentation harmonizing finishes, textiles, plasterwork, and craft objects within interior architecture.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['interior-design', 'decorative-painting'],
    },
    {
      title: 'Restoration Arts',
      entityKind: 'discipline',
      introduction:
        'Conservation craft and material repair preserving historic paintings, textiles, objects, and architectural ornament.',
      traditions: ['classical', 'applied'],
      relatedDisciplineSlugs: ['heritage-architecture', 'heritage-craft'],
    },
  ],

  // =========================================================================
  // VOLUME 14 – CULTURAL, FOLK & INDIGENOUS ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-14': [
    // Note: "Traditional Painting" (Vol 01), "Folk Music" (Vol 02), and "Folk Dance" (Vol 03)
    // are linked canonically into Volume 14 via relatedVolumeIds (zero duplication!).
    {
      title: 'Tribal Art',
      entityKind: 'discipline',
      introduction:
        'Community-anchored visual, sculptural, and ceremonial art forms sustained within tribal social and cosmological traditions.',
      traditions: ['indigenous', 'folk'],
      relatedDisciplineSlugs: ['indigenous-art', 'traditional-sculpture', 'ritual-arts'],
    },
    {
      title: 'Indigenous Art',
      entityKind: 'discipline',
      introduction:
        'Ancestral and living artistic practices rooted in land sovereignty, ecological knowledge, and indigenous cultural continuity.',
      traditions: ['indigenous', 'global'],
      relatedDisciplineSlugs: ['tribal-art', 'oral-traditions', 'heritage-craft'],
    },
    {
      title: 'Traditional Theatre',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-04'],
      introduction:
        'Inherited regional dramatic traditions combining stylized movement, music, masks, puppetry, and communal storytelling.',
      traditions: ['folk', 'classical', 'indigenous'],
      relatedDisciplineSlugs: ['acting', 'puppetry', 'ritual-arts'],
    },
    {
      title: 'Ritual Arts',
      entityKind: 'discipline',
      introduction:
        'Ephemeral and permanent visual, sculptural, and performative works created for sacred, seasonal, and ceremonial observance.',
      traditions: ['indigenous', 'folk', 'classical'],
      relatedDisciplineSlugs: ['ritual-dance', 'tribal-art'],
    },
    {
      title: 'Traditional Sculpture',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-01'],
      introduction:
        'Carved, moulded, and cast figurative, masked, and devotional sculpture rooted in regional and ancestral canons.',
      traditions: ['indigenous', 'folk', 'classical'],
      relatedDisciplineSlugs: ['sculpture', 'wood-carving', 'stone-carving'],
    },
    {
      title: 'Community Arts',
      entityKind: 'discipline',
      introduction:
        'Participatory collective creative practices fostering cultural continuity, shared authorship, and civic belonging.',
      traditions: ['folk', 'contemporary'],
      relatedDisciplineSlugs: ['social-practice-art', 'folk-dance'],
    },
    {
      title: 'Heritage Craft',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-08'],
      introduction:
        'Intergenerational material craftsmanship preserving historical tools, natural materials, and regional artisan knowledge.',
      traditions: ['folk', 'indigenous', 'classical'],
      relatedDisciplineSlugs: ['traditional-handicrafts', 'weaving', 'pottery'],
    },
    {
      title: 'Oral Traditions',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-05'],
      introduction:
        'Living vocal transmission of epics, song lineages, genealogies, proverbs, and cultural memory.',
      traditions: ['indigenous', 'folk'],
      relatedDisciplineSlugs: ['oral-literature', 'storytelling', 'folk-music'],
    },
  ],

  // =========================================================================
  // VOLUME 15 – INTERDISCIPLINARY & EMERGING ARTS (EXACT SPECIFIED MASTER LIST)
  // =========================================================================
  'artopedia-vol-15': [
    {
      title: 'Performance Art',
      entityKind: 'discipline',
      introduction:
        'Time-based live artistic practice in which the artist’s embodied presence, action, and audience encounter constitute the work.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['movement-arts', 'conceptual-art', 'contemporary-dance'],
    },
    {
      title: 'Multimedia Art',
      entityKind: 'discipline',
      introduction:
        'Integrated artistic works uniting sound, moving image, physical installation, text, and live or digital elements.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['mixed-media-art', 'interactive-media-art'],
    },
    {
      title: 'Experimental Art',
      entityKind: 'discipline',
      introduction:
        'Open-ended creative inquiry testing unconventional materials, processes, and cross-disciplinary methods.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['experimental-music', 'experimental-photography', 'generative-art'],
    },
    {
      title: 'Bio Art',
      entityKind: 'discipline',
      introduction:
        'Emerging artistic practice engaging living organisms, biological materials, and life-science methodologies.',
      traditions: ['emerging'],
      relatedDisciplineSlugs: ['eco-art', 'cross-disciplinary-art'],
    },
    {
      title: 'Eco Art',
      entityKind: 'discipline',
      introduction:
        'Ecologically engaged artistic practice addressing biodiversity, environmental restoration, and human-nature reciprocity.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['land-art', 'sustainable-architecture', 'bio-art'],
    },
    {
      title: 'Interactive Art',
      entityKind: 'discipline',
      introduction:
        'Participatory artworks designed to respond directly to human movement, touch, voice, or collective engagement.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['interactive-media-art', 'immersive-art'],
    },
    {
      title: 'Sound Art',
      entityKind: 'discipline',
      relatedVolumeIds: ['artopedia-vol-02'],
      introduction:
        'Acoustic and spatial art discipline treating sound, resonance, and listening environments as primary sculptural medium.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['sound-design', 'experimental-music'],
    },
    {
      title: 'Social Practice Art',
      entityKind: 'discipline',
      introduction:
        'Socially engaged art centered on civic dialogue, collaborative workshops, and community transformation.',
      traditions: ['contemporary', 'emerging'],
      relatedDisciplineSlugs: ['community-arts', 'public-art'],
    },
    {
      title: 'Immersive Art',
      entityKind: 'discipline',
      introduction:
        'Multi-sensory enveloping spatial environments merging light, sound, architecture, and responsive media.',
      traditions: ['emerging', 'contemporary'],
      relatedDisciplineSlugs: ['installation-art', 'virtual-reality-art', 'projection-mapping'],
    },
    {
      title: 'Cross-disciplinary Art',
      entityKind: 'discipline',
      introduction:
        'Hybrid creative practice intentionally operating across two or more distinct artistic, scientific, or scholarly domains.',
      traditions: ['emerging', 'contemporary'],
      relatedDisciplineSlugs: ['multimedia-art', 'bio-art', 'spatial-design'],
    },
  ],
};

/**
 * Compile normalized canonical registry (single source of truth, zero duplicate records).
 */
interface CompiledTaxonomyRegistry {
  records: DisciplineRecord[];
  byId: Map<string, DisciplineRecord>;
  bySlug: Map<string, DisciplineRecord>;
  childrenByParentId: Map<string, DisciplineRecord[]>;
}

const compileRegistry = (): CompiledTaxonomyRegistry => {
  const records: DisciplineRecord[] = [];
  const byId = new Map<string, DisciplineRecord>();
  const bySlug = new Map<string, DisciplineRecord>();
  const childrenByParentId = new Map<string, DisciplineRecord[]>();
  const pendingRelatedSlugs = new Map<string, string[]>();

  const registerTree = (
    volume: ArtopediaVolumeCore,
    nodes: RawSeedNode[],
    depth: number,
    parentId: string | null,
    parentCodePrefix?: string
  ) => {
    const level = LEVELS_BY_DEPTH[Math.min(depth, LEVELS_BY_DEPTH.length - 1)];
    const volNum = String(volume.order).padStart(2, '0');

    nodes.forEach((seed, idx) => {
      const seg = String(idx + 1).padStart(2, '0');
      const code = parentCodePrefix ? `${parentCodePrefix}.${seg}` : `AO-${volNum}.${seg}`;
      const baseSlug = seed.slug || toSlug(seed.title);
      const slug = bySlug.has(baseSlug) ? `${baseSlug}-v${volNum}` : baseSlug;
      const id = `AO-DISC-${code.replace(/^AO-/, '').replace(/\./g, '-')}`;

      const entityKind = seed.entityKind || DEFAULT_ENTITY_KIND_BY_LEVEL[level];
      const traditions: TraditionScope[] =
        seed.traditions && seed.traditions.length > 0 ? seed.traditions : ['global'];
      const relatedVolumeIds = (seed.relatedVolumeIds || []).filter(
        (vid) => vid !== volume.id && VOLUME_BY_ID.has(vid)
      );

      const defaultIntro =
        level === 'L2'
          ? `Major classification record within ${volume.volumeNumber} (${volume.title}) in the Artopedia Global Art Discipline Classification System.`
          : `${CLASSIFICATION_LEVEL_MAP[level].label} indexed within ${volume.volumeNumber} (${volume.title}).`;

      const defaultScope = `Classified as ${CLASSIFICATION_LEVEL_MAP[level].label} (${ENTITY_KIND_LABELS[entityKind]}) within the initial Artopedia taxonomy. Full peer-reviewed scope notes and historical framing will be published during the academic research phase.`;

      const record: DisciplineRecord = {
        id,
        code,
        slug,
        title: seed.title,
        level,
        entityKind,
        parentId,
        primaryVolumeId: volume.id,
        primaryVolumeSlug: volume.slug,
        relatedVolumeIds,
        introduction: seed.introduction || defaultIntro,
        scopeDefinition: seed.scopeDefinition || defaultScope,
        traditions,
        alternativeNames: seed.alternativeNames || [],
        countryAssociations: [],
        relatedTechniques: [],
        relatedDisciplineIds: [],
        relatedEncyclopediaSubjects: [
          volume.title,
          ...relatedVolumeIds
            .map((vid) => VOLUME_BY_ID.get(vid)?.title)
            .filter((t): t is string => Boolean(t)),
        ],
        researchStatus: 'Taxonomy Indexed — Academic Research Pending',
      };

      records.push(record);
      byId.set(record.id, record);
      bySlug.set(record.slug, record);

      if (parentId) {
        const siblings = childrenByParentId.get(parentId) || [];
        siblings.push(record);
        childrenByParentId.set(parentId, siblings);
      }

      if (seed.relatedDisciplineSlugs && seed.relatedDisciplineSlugs.length > 0) {
        pendingRelatedSlugs.set(record.id, seed.relatedDisciplineSlugs);
      }

      if (seed.children && seed.children.length > 0 && depth < LEVELS_BY_DEPTH.length - 1) {
        registerTree(volume, seed.children, depth + 1, record.id, code);
      }
    });
  };

  for (const volume of ARTOPEDIA_VOLUMES_CORE) {
    const seeds = RAW_PRIMARY_VOLUME_SEEDS[volume.id] || [];
    registerTree(volume, seeds, 0, null);
  }

  // Resolve bi-directional relatedDisciplineIds from slugs (without duplicating records)
  for (const [sourceId, targetSlugs] of pendingRelatedSlugs.entries()) {
    const source = byId.get(sourceId);
    if (!source) continue;
    for (const targetSlug of targetSlugs) {
      const target = bySlug.get(targetSlug);
      if (target && target.id !== source.id) {
        if (!source.relatedDisciplineIds.includes(target.id)) {
          source.relatedDisciplineIds.push(target.id);
        }
        if (!target.relatedDisciplineIds.includes(source.id)) {
          target.relatedDisciplineIds.push(source.id);
        }
      }
    }
  }

  return { records, byId, bySlug, childrenByParentId };
};

const REGISTRY = compileRegistry();

export const ALL_DISCIPLINE_RECORDS: DisciplineRecord[] = REGISTRY.records;

export const getDisciplineById = (id: string | null | undefined): DisciplineRecord | null => {
  if (!id) return null;
  return REGISTRY.byId.get(id) || null;
};

export const getDisciplineBySlug = (
  slug: string | null | undefined
): DisciplineRecord | null => {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return REGISTRY.bySlug.get(normalized) || REGISTRY.byId.get(slug.trim()) || null;
};

export const getChildDisciplines = (parentId: string): DisciplineRecord[] =>
  REGISTRY.childrenByParentId.get(parentId) || [];

export const getRelatedDisciplines = (record: DisciplineRecord): DisciplineRecord[] =>
  record.relatedDisciplineIds
    .map((id) => REGISTRY.byId.get(id))
    .filter((r): r is DisciplineRecord => Boolean(r));

export const getRelatedVolumesForDiscipline = (
  record: DisciplineRecord
): ArtopediaVolumeCore[] =>
  record.relatedVolumeIds
    .map((id) => VOLUME_BY_ID.get(id))
    .filter((v): v is ArtopediaVolumeCore => Boolean(v));

const hydrateSubtree = (
  record: DisciplineRecord,
  isCrossVolumeReference: boolean
): DisciplineTaxonomyNode => {
  const kids = getChildDisciplines(record.id);
  return {
    ...record,
    isCrossVolumeReference,
    children: kids.map((child) => hydrateSubtree(child, isCrossVolumeReference)),
  };
};

/**
 * Returns the hierarchical discipline tree for a given Volume (L1):
 * - All top-level (L2) records whose primaryVolumeId is `volumeId`
 * - Plus canonical records from other volumes that declare `volumeId` in `relatedVolumeIds`
 *   (so shared disciplines like Costume Design, Illustration, Screenwriting, Folk Music,
 *   Folk Dance, and Traditional Painting appear seamlessly without duplicating records).
 */
export const getDisciplinesForVolume = (volumeId: string): DisciplineTaxonomyNode[] => {
  const primaryTopLevel = REGISTRY.records.filter(
    (r) => r.primaryVolumeId === volumeId && r.parentId === null
  );
  const crossVolumeLinked = REGISTRY.records.filter(
    (r) => r.primaryVolumeId !== volumeId && r.relatedVolumeIds.includes(volumeId)
  );

  return [
    ...primaryTopLevel.map((r) => hydrateSubtree(r, false)),
    ...crossVolumeLinked.map((r) => hydrateSubtree(r, true)),
  ];
};

/**
 * Returns cross-volume related disciplines connected to any discipline in this volume
 * (residing primarily in other volumes) for the Volume Page's cross-disciplinary footer.
 */
export const getCrossVolumeRelatedDisciplinesForVolume = (
  volumeId: string,
  limit = 8
): { record: DisciplineRecord; primaryVolume: ArtopediaVolumeCore }[] => {
  const volumeRecords = REGISTRY.records.filter((r) => r.primaryVolumeId === volumeId);
  const seen = new Set<string>();
  const results: { record: DisciplineRecord; primaryVolume: ArtopediaVolumeCore }[] = [];

  for (const rec of volumeRecords) {
    for (const relId of rec.relatedDisciplineIds) {
      if (seen.has(relId)) continue;
      const rel = REGISTRY.byId.get(relId);
      if (!rel || rel.primaryVolumeId === volumeId) continue;
      const primaryVolume = VOLUME_BY_ID.get(rel.primaryVolumeId);
      if (!primaryVolume) continue;
      seen.add(relId);
      results.push({ record: rel, primaryVolume });
      if (results.length >= limit) return results;
    }
  }
  return results;
};

export const getClassificationLineage = (
  record: DisciplineRecord
): ClassificationLineageStep[] => {
  const primaryVol = VOLUME_BY_ID.get(record.primaryVolumeId);
  const chain: DisciplineRecord[] = [];
  let cursor: DisciplineRecord | null = record;
  const guard = new Set<string>();

  while (cursor && !guard.has(cursor.id)) {
    guard.add(cursor.id);
    chain.unshift(cursor);
    cursor = cursor.parentId ? REGISTRY.byId.get(cursor.parentId) || null : null;
  }

  const steps: ClassificationLineageStep[] = [];
  if (primaryVol) {
    steps.push({
      level: 'L1',
      id: primaryVol.id,
      slug: primaryVol.slug,
      code: `AO-${String(primaryVol.order).padStart(2, '0')}`,
      title: `Volume ${String(primaryVol.order).padStart(2, '0')}: ${primaryVol.title}`,
      routePath: primaryVol.routePath,
    });
  }

  for (const item of chain) {
    steps.push({
      level: item.level,
      id: item.id,
      slug: item.slug,
      code: item.code,
      title: item.title,
      routePath: getArtopediaDisciplinePath(item.primaryVolumeSlug, item.slug),
    });
  }

  return steps;
};

const ALL_FLATTENED_ENTRIES: FlattenedClassificationEntry[] = REGISTRY.records
  .map((record) => {
    const volume = VOLUME_BY_ID.get(record.primaryVolumeId);
    if (!volume) return null;
    const lineage = getClassificationLineage(record);
    return {
      node: record,
      volume,
      lineage,
      lineageText: lineage.map((s) => s.title).join(' → '),
      parentId: record.parentId,
      routePath: getArtopediaDisciplinePath(volume.slug, record.slug),
    };
  })
  .filter((e): e is FlattenedClassificationEntry => Boolean(e));

const ENTRY_BY_ID = new Map<string, FlattenedClassificationEntry>(
  ALL_FLATTENED_ENTRIES.map((e) => [e.node.id, e])
);

const ENTRY_BY_SLUG = new Map<string, FlattenedClassificationEntry>(
  ALL_FLATTENED_ENTRIES.map((e) => [e.node.slug, e])
);

export const flattenAllClassifications = (): FlattenedClassificationEntry[] =>
  ALL_FLATTENED_ENTRIES;

export const flattenVolumeTaxonomy = (volumeId: string): FlattenedClassificationEntry[] =>
  ALL_FLATTENED_ENTRIES.filter(
    (e) =>
      e.node.primaryVolumeId === volumeId || e.node.relatedVolumeIds.includes(volumeId)
  );

export const findClassificationEntryById = (
  idOrSlug: string | null | undefined
): FlattenedClassificationEntry | null => {
  if (!idOrSlug) return null;
  return ENTRY_BY_ID.get(idOrSlug) || ENTRY_BY_SLUG.get(idOrSlug.toLowerCase()) || null;
};

export const getTaxonomyStatsForVolume = (volumeId: string): VolumeTaxonomyStats => {
  const tree = getDisciplinesForVolume(volumeId);
  let totalNodeCount = 0;
  let maxRank = 1;
  let crossVolumeCount = 0;

  const walk = (nodes: DisciplineTaxonomyNode[]) => {
    for (const n of nodes) {
      totalNodeCount += 1;
      maxRank = Math.max(maxRank, CLASSIFICATION_LEVEL_MAP[n.level].rank);
      if (n.children.length > 0) walk(n.children);
    }
  };

  for (const root of tree) {
    if (root.isCrossVolumeReference) crossVolumeCount += 1;
  }
  walk(tree);

  const majorDisciplineCount = tree.length;
  const subClassificationCount = Math.max(0, totalNodeCount - majorDisciplineCount);
  const maxDepthLevel =
    CLASSIFICATION_LEVELS.find((l) => l.rank === maxRank)?.level || 'L1';

  return {
    majorDisciplineCount,
    subClassificationCount,
    totalNodeCount,
    crossVolumeCount,
    maxDepthLevel,
  };
};

export const getGlobalTaxonomyStats = () => {
  const totalVolumes = ARTOPEDIA_VOLUMES_CORE.length;
  const totalMajorDisciplines = REGISTRY.records.filter((r) => r.level === 'L2').length;
  const totalSubClassifications = REGISTRY.records.length - totalMajorDisciplines;
  return {
    totalVolumes,
    totalMajorDisciplines,
    totalSubClassifications,
    totalCanonicalRecords: REGISTRY.records.length,
  };
};

export const searchClassificationNodes = (
  query: string,
  tradition: TraditionScope | 'all' = 'all',
  volumeId?: string
): FlattenedClassificationEntry[] => {
  const q = query.trim().toLowerCase();
  return ALL_FLATTENED_ENTRIES.filter((entry) => {
    if (
      volumeId &&
      entry.node.primaryVolumeId !== volumeId &&
      !entry.node.relatedVolumeIds.includes(volumeId)
    ) {
      return false;
    }
    if (tradition !== 'all' && !entry.node.traditions.includes(tradition)) {
      return false;
    }
    if (!q) return true;
    const altTerms = entry.node.alternativeNames.map((a) => a.term).join(' ');
    const hay = `${entry.node.id} ${entry.node.code} ${entry.node.title} ${entry.node.introduction} ${entry.lineageText} ${altTerms} ${entry.node.traditions.join(' ')}`.toLowerCase();
    return hay.includes(q);
  });
};

/**
 * Parse canonical Artopedia routes:
 *   /art-encyclopedia                               -> { volumeSlug: null, disciplineSlug: null }
 *   /art-encyclopedia/<volume-slug>                 -> { volumeSlug, disciplineSlug: null }
 *   /art-encyclopedia/<volume-slug>/<discipline>    -> { volumeSlug, disciplineSlug }
 */
export const parseArtopediaDisciplineSlugFromPath = (pathname: string): string | null => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();
  const match = clean.match(/^\/art-encyclopedia\/([^/]+)\/([^/]+)/);
  if (!match?.[1] || !match?.[2]) return null;
  if (
    match[1] === 'volume' ||
    match[1] === 'article' ||
    match[1] === 'countries' ||
    match[1] === 'territories' ||
    match[1] === 'search' ||
    match[1] === 'relationships'
  ) {
    return null;
  }
  const candidate = decodeURIComponent(match[2]);
  const resolved = getDisciplineBySlug(candidate);
  return resolved ? resolved.slug : null;
};

/**
 * Flagship 6-level canonical taxonomy exemplars highlighted in the Artopedia Classification view.
 */
export const FEATURED_CLASSIFICATION_EXEMPLAR_SLUGS: string[] = [
  'botanical-illustration',
  'raga-based-vocal-performance',
];
