import paintingsImg from '../assets/images/ao_mart_collection_paintings_1795077922753.jpg';
import heroLibraryImg from '../assets/images/artopedia_hero_library_1796141023096.jpg';
import musicCircleImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import craftsClayImg from '../assets/images/school_gallery_clay_workshop_1796138187969.jpg';
import sculptureImg from '../assets/images/ao_mart_collection_sculpture_1795077922992.jpg';
import { ARTOPEDIA_BASE_PATH } from './artopediaVolumesConfig';

export type AcademicArticleType =
  | 'major-discipline'
  | 'sub-discipline'
  | 'individual-art-form'
  | 'artistic-style'
  | 'historical-movement'
  | 'technique-methodology'
  | 'cultural-tradition'
  | 'materials-instruments'
  | 'historical-period'
  | 'artist-biography';

export type AcademicEditorialStatus =
  | 'research-planned'
  | 'research-in-progress'
  | 'draft-completed'
  | 'academic-review'
  | 'cultural-review'
  | 'editorial-approval'
  | 'published'
  | 'requires-revision'
  | 'archived';

export type StandardArticleSectionKey =
  | 'abstract'
  | 'introduction'
  | 'origins-history'
  | 'evolution-development'
  | 'types-classification'
  | 'techniques-methodologies'
  | 'materials-tools-instruments'
  | 'regional-traditions'
  | 'masters-practitioners'
  | 'cultural-social-significance'
  | 'professional-practice'
  | 'education-learning'
  | 'contemporary-developments'
  | 'glossary'
  | 'related-articles'
  | 'references-bibliography';

export type CitationStyle = 'apa-7' | 'chicago';
export type InlineCitationFormat = 'numbered' | 'author-date';

export type BibliographyCategory =
  | 'primary-source'
  | 'academic-book'
  | 'peer-reviewed-journal'
  | 'research-paper'
  | 'museum-archive'
  | 'institutional-publication';

export interface StandardSectionMeta {
  key: StandardArticleSectionKey;
  number: string;
  defaultTitle: string;
  guidanceTopics: string[];
}

export interface ArticleImageItem {
  id: string;
  src: string;
  alt: string;
  figureNumber: string;
  caption: string;
  attribution: string;
}

export interface ArticleDiagramNode {
  step: string;
  title: string;
  detail: string;
}

export type ArticleContentBlock =
  | {
      type: 'paragraph';
      text: string;
      citationIds?: string[];
      footnoteIds?: string[];
    }
  | {
      type: 'subheading';
      level: 3 | 4;
      text: string;
    }
  | {
      type: 'bullet-list';
      heading?: string;
      items: string[];
    }
  | {
      type: 'blockquote';
      quote: string;
      sourceLabel: string;
      isTemplateExample?: boolean;
      citationId?: string;
    }
  | {
      type: 'table';
      caption: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'diagram';
      caption: string;
      diagramType: 'hierarchy' | 'process';
      nodes: ArticleDiagramNode[];
    }
  | {
      type: 'gallery';
      caption: string;
      images: ArticleImageItem[];
    }
  | {
      type: 'glossary-list';
      entries: {
        term: string;
        originOrScript?: string;
        definition: string;
      }[];
    }
  | {
      type: 'editorial-placeholder';
      heading: string;
      guidance: string;
      plannedTopics: string[];
    };

export interface ArticleSectionConfig {
  key: StandardArticleSectionKey;
  sectionNumber: string;
  customTitle?: string;
  enabled: boolean;
  order: number;
  blocks: ArticleContentBlock[];
}

export interface ArticleFootnote {
  id: string;
  number: number;
  text: string;
  citationId?: string;
}

export interface BibliographyEntry {
  id: string;
  refNumber: number;
  category: BibliographyCategory;
  isSampleSlot: boolean;
  authors?: string;
  shortAuthor?: string;
  year?: string;
  title: string;
  containerTitle?: string;
  volumeIssue?: string;
  pages?: string;
  publisher?: string;
  place?: string;
  url?: string;
  doi?: string;
  archiveNote?: string;
}

export interface CitationAuditResult {
  entryId: string;
  refNumber: number;
  status: 'complete' | 'incomplete' | 'sample-slot';
  missingFields: string[];
}

export interface ArtopediaAcademicArticle {
  id: string;
  slug: string;
  title: string;
  alternativeNames: string[];
  articleType: AcademicArticleType;
  /** Linked to Prompt 4 & Prompt 5 Classification System */
  volumeId: string;
  volumeSlug: string;
  parentDisciplineId: string;
  parentDisciplineSlug: string;
  subDisciplineId?: string;
  subDisciplineSlug?: string;
  associatedArtFormIds: string[];
  countryAssociations: string[];
  culturalTraditions: string[];
  keywords: string[];
  authorAttribution: string;
  reviewerAttribution: string;
  editorialStatus: AcademicEditorialStatus;
  isSamplePreview: boolean;
  previewNotice?: string;
  originalPublicationDate: string | null;
  lastReviewedDate: string | null;
  versionNumber: string;
  coverImage: string;
  coverImageAlt: string;
  estimatedReadMinutes: number;
  abstract: {
    summary: string;
    subjectOverview: string;
    scope: string;
    keyThemes: string[];
  };
  keyFacts: { label: string; value: string }[];
  sections: ArticleSectionConfig[];
  footnotes: ArticleFootnote[];
  bibliography: BibliographyEntry[];
  relatedArticleSlugs: string[];
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalPath: string;
    keywords: string[];
  };
}

export const ARTICLE_TYPE_LABELS: Record<AcademicArticleType, string> = {
  'major-discipline': 'Major Discipline',
  'sub-discipline': 'Sub-discipline',
  'individual-art-form': 'Individual Art Form',
  'artistic-style': 'Artistic Style',
  'historical-movement': 'Historical Movement',
  'technique-methodology': 'Technique & Methodology',
  'cultural-tradition': 'Cultural Tradition',
  'materials-instruments': 'Materials & Instruments',
  'historical-period': 'Historical Period',
  'artist-biography': 'Artist Biography',
};

export interface EditorialStatusMeta {
  status: AcademicEditorialStatus;
  label: string;
  publicDisplayAllowed: boolean;
  searchIndexingAllowed: boolean;
  description: string;
}

export const EDITORIAL_STATUS_LIST: EditorialStatusMeta[] = [
  {
    status: 'research-planned',
    label: 'Research Planned',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Topic scoped in taxonomy; research dossier not yet initiated.',
  },
  {
    status: 'research-in-progress',
    label: 'Research in Progress',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Primary and secondary source collection underway.',
  },
  {
    status: 'draft-completed',
    label: 'Draft Completed',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Structural draft assembled; awaiting peer and cultural review.',
  },
  {
    status: 'academic-review',
    label: 'Academic Review',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Under subject-matter scholarly verification and citation audit.',
  },
  {
    status: 'cultural-review',
    label: 'Cultural Review',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Under regional, linguistic, and cultural-heritage accuracy review.',
  },
  {
    status: 'editorial-approval',
    label: 'Editorial Approval',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Approved by senior editors; queued for final publication release.',
  },
  {
    status: 'published',
    label: 'Published',
    publicDisplayAllowed: true,
    searchIndexingAllowed: true,
    description: 'Approved encyclopedia article publicly visible and indexable.',
  },
  {
    status: 'requires-revision',
    label: 'Requires Revision',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Returned to editorial team for factual or citation updates.',
  },
  {
    status: 'archived',
    label: 'Archived',
    publicDisplayAllowed: false,
    searchIndexingAllowed: false,
    description: 'Superseded or retired editorial record excluded from search indexing.',
  },
];

export const EDITORIAL_STATUS_MAP: Record<AcademicEditorialStatus, EditorialStatusMeta> =
  EDITORIAL_STATUS_LIST.reduce(
    (acc, item) => {
      acc[item.status] = item;
      return acc;
    },
    {} as Record<AcademicEditorialStatus, EditorialStatusMeta>
  );

export const BIBLIOGRAPHY_CATEGORY_LABELS: Record<BibliographyCategory, string> = {
  'primary-source': 'Primary Source',
  'academic-book': 'Academic Book',
  'peer-reviewed-journal': 'Peer-Reviewed Journal',
  'research-paper': 'Research Paper',
  'museum-archive': 'Museum & Archive Reference',
  'institutional-publication': 'Government & Institutional Publication',
};

export const STANDARD_ARTICLE_SECTIONS: StandardSectionMeta[] = [
  {
    key: 'abstract',
    number: '01',
    defaultTitle: 'Abstract',
    guidanceTopics: ['Academic summary', 'Subject overview', 'Scope of the article', 'Key findings or central themes'],
  },
  {
    key: 'introduction',
    number: '02',
    defaultTitle: 'Introduction',
    guidanceTopics: ['Definition and meaning', 'Scope and boundaries', 'Artistic significance', 'Relationship with related disciplines'],
  },
  {
    key: 'origins-history',
    number: '03',
    defaultTitle: 'Origins and Historical Background',
    guidanceTopics: ['Historical origins', 'Earliest documented evidence', 'Geographic beginnings', 'Major periods and milestones'],
  },
  {
    key: 'evolution-development',
    number: '04',
    defaultTitle: 'Evolution and Development',
    guidanceTopics: ['Historical transformations', 'Cultural influences', 'Important innovations', 'Regional and contemporary evolution'],
  },
  {
    key: 'types-classification',
    number: '05',
    defaultTitle: 'Types and Classification',
    guidanceTopics: ['Major types', 'Subcategories', 'Regional variations', 'Traditional and contemporary forms'],
  },
  {
    key: 'techniques-methodologies',
    number: '06',
    defaultTitle: 'Techniques and Methodologies',
    guidanceTopics: ['Fundamental techniques', 'Advanced techniques', 'Methods of execution', 'Technical terminology'],
  },
  {
    key: 'materials-tools-instruments',
    number: '07',
    defaultTitle: 'Materials, Tools and Instruments',
    guidanceTopics: ['Traditional materials', 'Modern materials', 'Tools and equipment', 'Instruments and technology'],
  },
  {
    key: 'regional-traditions',
    number: '08',
    defaultTitle: 'Regional and Country-wise Traditions',
    guidanceTopics: ['Country-wise practice', 'Regional traditions', 'Cultural communities', 'Cross-cultural influences'],
  },
  {
    key: 'masters-practitioners',
    number: '09',
    defaultTitle: 'Masters and Influential Practitioners',
    guidanceTopics: ['Historical masters', 'Pioneers', 'Important innovators', 'Contemporary practitioners'],
  },
  {
    key: 'cultural-social-significance',
    number: '10',
    defaultTitle: 'Cultural and Social Significance',
    guidanceTopics: ['Cultural identity', 'Ceremonial associations', 'Social functions', 'Heritage and preservation'],
  },
  {
    key: 'professional-practice',
    number: '11',
    defaultTitle: 'Professional Practice',
    guidanceTopics: ['Professional roles', 'Career opportunities', 'Industry and independent practice', 'Professional organisations'],
  },
  {
    key: 'education-learning',
    number: '12',
    defaultTitle: 'Education and Learning',
    guidanceTopics: ['Beginner to advanced learning', 'Academic qualifications', 'Traditional apprenticeship', 'Educational institutions'],
  },
  {
    key: 'contemporary-developments',
    number: '13',
    defaultTitle: 'Contemporary Developments',
    guidanceTopics: ['Current trends', 'Digital transformation', 'Interdisciplinary applications', 'Sustainability and preservation'],
  },
  {
    key: 'glossary',
    number: '14',
    defaultTitle: 'Glossary',
    guidanceTopics: ['Technical terms', 'Traditional terminology', 'Foreign-language terminology', 'Definitions'],
  },
  {
    key: 'related-articles',
    number: '15',
    defaultTitle: 'Related Encyclopedia Articles',
    guidanceTopics: ['Related disciplines', 'Related art forms', 'Techniques and movements', 'Cultural traditions'],
  },
  {
    key: 'references-bibliography',
    number: '16',
    defaultTitle: 'References and Bibliography',
    guidanceTopics: ['Primary sources', 'Academic books', 'Peer-reviewed journals', 'Museum archives and stable DOIs'],
  },
];

export const STANDARD_SECTION_MAP: Record<StandardArticleSectionKey, StandardSectionMeta> =
  STANDARD_ARTICLE_SECTIONS.reduce(
    (acc, sec) => {
      acc[sec.key] = sec;
      return acc;
    },
    {} as Record<StandardArticleSectionKey, StandardSectionMeta>
  );

export const getArtopediaArticlePath = (slug: string): string =>
  `${ARTOPEDIA_BASE_PATH}/article/${slug}`;

export const parseArtopediaArticleSlugFromPath = (pathname: string): string | null => {
  const clean = (pathname || '').replace(/\/+$/, '').toLowerCase();
  const match = clean.match(/^\/art-encyclopedia\/article\/([^/]+)/);
  if (!match?.[1]) return null;
  const candidate = decodeURIComponent(match[1]);
  const found = ARTOPEDIA_ACADEMIC_ARTICLES.find((a) => a.slug.toLowerCase() === candidate);
  return found ? found.slug : null;
};

/**
 * Format a bibliography entry according to APA 7th Edition (default) or Chicago style.
 * Never fabricates missing fields; clearly labels missing placeholders.
 */
export const formatBibliographyCitation = (
  entry: BibliographyEntry,
  style: CitationStyle
): string => {
  const authorPart = entry.authors?.trim() || '[Author / Institution Pending]';
  const yearPart = entry.year?.trim() || 'n.d.';
  const titlePart = entry.title.trim();

  if (style === 'apa-7') {
    const parts: string[] = [`${authorPart} (${yearPart}).`, `${titlePart}.`];
    if (entry.containerTitle) {
      const vol = entry.volumeIssue ? `, ${entry.volumeIssue}` : '';
      const pgs = entry.pages ? `, ${entry.pages}` : '';
      parts.push(`${entry.containerTitle}${vol}${pgs}.`);
    } else if (entry.publisher) {
      parts.push(`${entry.publisher}.`);
    }
    if (entry.archiveNote) {
      parts.push(`[${entry.archiveNote}].`);
    }
    if (entry.doi) {
      parts.push(`https://doi.org/${entry.doi}`);
    } else if (entry.url) {
      parts.push(entry.url);
    }
    return parts.join(' ');
  }

  // Chicago Notes & Bibliography style
  const parts: string[] = [`${authorPart}.`, `"${titlePart}."`];
  if (entry.containerTitle) {
    const vol = entry.volumeIssue ? ` ${entry.volumeIssue}` : '';
    const yr = ` (${yearPart})`;
    const pgs = entry.pages ? `: ${entry.pages}` : '';
    parts.push(`${entry.containerTitle}${vol}${yr}${pgs}.`);
  } else {
    const pubPlace = entry.place ? `${entry.place}: ` : '';
    const pub = entry.publisher || '[Publisher Pending]';
    parts.push(`${pubPlace}${pub}, ${yearPart}.`);
  }
  if (entry.archiveNote) {
    parts.push(`${entry.archiveNote}.`);
  }
  if (entry.doi) {
    parts.push(`https://doi.org/${entry.doi}.`);
  } else if (entry.url) {
    parts.push(`${entry.url}.`);
  }
  return parts.join(' ');
};

export const formatInlineCitation = (
  entry: BibliographyEntry,
  format: InlineCitationFormat
): string => {
  if (format === 'numbered') {
    return `[${entry.refNumber}]`;
  }
  const author = entry.shortAuthor || entry.authors || 'Source Pending';
  const year = entry.year || 'n.d.';
  return `(${author}, ${year})`;
};

/**
 * Audits bibliography entries so the editorial interface surfaces missing or incomplete citations.
 */
export const auditArticleCitations = (
  bibliography: BibliographyEntry[]
): CitationAuditResult[] => {
  return bibliography.map((entry) => {
    const missingFields: string[] = [];
    if (!entry.authors?.trim()) missingFields.push('Author / Institution');
    if (!entry.year?.trim()) missingFields.push('Publication Year');
    if (!entry.publisher?.trim() && !entry.containerTitle?.trim() && !entry.archiveNote?.trim()) {
      missingFields.push('Publisher / Journal / Archive');
    }
    if (!entry.url?.trim() && !entry.doi?.trim()) {
      missingFields.push('Stable URL or DOI');
    }

    if (entry.isSampleSlot) {
      return {
        entryId: entry.id,
        refNumber: entry.refNumber,
        status: 'sample-slot',
        missingFields,
      };
    }
    return {
      entryId: entry.id,
      refNumber: entry.refNumber,
      status: missingFields.length === 0 ? 'complete' : 'incomplete',
      missingFields,
    };
  });
};

/**
 * Helper to create a complete ordered 16-section blueprint where editors can selectively
 * enable, disable, reorder, and customize sections per discipline.
 */
const buildConfigurableSections = (
  overrides: Partial<
    Record<
      StandardArticleSectionKey,
      {
        enabled: boolean;
        order?: number;
        customTitle?: string;
        blocks: ArticleContentBlock[];
      }
    >
  >
): ArticleSectionConfig[] => {
  return STANDARD_ARTICLE_SECTIONS.map((meta, idx) => {
    const custom = overrides[meta.key];
    return {
      key: meta.key,
      sectionNumber: meta.number,
      customTitle: custom?.customTitle,
      enabled: custom ? custom.enabled : false,
      order: custom?.order ?? idx + 1,
      blocks: custom?.blocks ?? [
        {
          type: 'editorial-placeholder',
          heading: `Section ${meta.number} — ${meta.defaultTitle} (Pending Research)`,
          guidance:
            'This standard academic section is available in the Artopedia template and can be enabled by editors once peer-reviewed content is authored.',
          plannedTopics: meta.guidanceTopics,
        },
      ],
    };
  }).sort((a, b) => a.order - b.order);
};

// ============================================================================
// CLEARLY LABELLED SAMPLE PREVIEW ARTICLES (TEMPLATE DEMONSTRATIONS ONLY)
// Zero fabricated researchers, zero fabricated DOIs, zero invented historical claims.
// ============================================================================

export const ARTOPEDIA_ACADEMIC_ARTICLES: ArtopediaAcademicArticle[] = [
  // --------------------------------------------------------------------------
  // SAMPLE PREVIEW 01: PAINTING (MAJOR DISCIPLINE TEMPLATE DEMONSTRATION)
  // --------------------------------------------------------------------------
  {
    id: 'AO-ART-PREVIEW-01',
    slug: 'painting-academic-article-template-preview',
    title: 'Painting — Standard Academic Article Preview',
    alternativeNames: [
      'Pictorial Arts (Taxonomy Descriptor)',
      'Sample Preview — Visual & Fine Arts Discipline Template',
    ],
    articleType: 'major-discipline',
    volumeId: 'artopedia-vol-01',
    volumeSlug: 'visual-fine-arts',
    parentDisciplineId: 'AO-DISC-01-01',
    parentDisciplineSlug: 'painting',
    subDisciplineId: 'AO-DISC-01-01-01',
    subDisciplineSlug: 'traditional-painting',
    associatedArtFormIds: [
      'AO-DISC-01-01-01-01', // Watercolour Painting
      'AO-DISC-01-01-01-02', // Oil Painting
      'AO-DISC-01-01-01-03', // Ink Wash Painting
    ],
    countryAssociations: [],
    culturalTraditions: [
      'Global Pictorial Traditions (Research Dossiers Pending)',
    ],
    keywords: [
      'Painting',
      'Visual & Fine Arts',
      'Watercolour Painting',
      'Materials & Pigments',
      'Academic Template Preview',
    ],
    authorAttribution: 'Artopedia Editorial Framework (Sample Template — Unassigned Researcher)',
    reviewerAttribution: 'Pending Academic & Cultural Review Board Assignment',
    editorialStatus: 'draft-completed',
    isSamplePreview: true,
    previewNotice:
      'Sample Layout Preview Only: This record demonstrates Artopedia’s reusable 16-section academic article template, citation architecture, and editorial controls for a Major Discipline. No peer-reviewed historical claims, biographies, or verified bibliography sources are published here yet.',
    originalPublicationDate: null,
    lastReviewedDate: null,
    versionNumber: '0.1-template-preview',
    coverImage: paintingsImg,
    coverImageAlt: 'Studio paintings and brushwork surface shown as representative template illustration',
    estimatedReadMinutes: 5,
    abstract: {
      summary:
        'This sample template demonstrates how a Major Discipline article in Volume I (Visual & Fine Arts) organizes scholarly definitions, classification hierarchies, studio methodologies, materials, visual figures, terminology, and citations inside Artopedia’s standardized academic reading layout.',
      subjectOverview:
        'Painting encompasses the application of pigments suspended in binding media onto prepared two-dimensional supports across classical, traditional, folk, and contemporary contexts.',
      scope:
        'Configured for a studio visual discipline: highlights Types & Classification, Techniques & Methodologies, Materials & Tools, Visual Figures, Glossary, and Structured Bibliography while allowing editors to enable, disable, or reorder any of the 16 standard sections.',
      keyThemes: [
        'Configurable 16-section academic template tailored to visual disciplines',
        'Direct linkage to the L1–L6 Global Art Discipline Classification System',
        'APA 7th and Chicago bibliography architecture with editorial citation auditing',
        'Strict separation between unpublished editorial previews and publicly indexed articles',
      ],
    },
    keyFacts: [
      { label: 'Unique Article ID', value: 'AO-ART-PREVIEW-01' },
      { label: 'Article Type', value: 'Major Discipline' },
      { label: 'Encyclopedia Volume', value: 'Volume I — Visual & Fine Arts' },
      { label: 'Parent Discipline', value: 'Painting (AO-DISC-01-01)' },
      { label: 'Sub-discipline Link', value: 'Traditional Painting (AO-DISC-01-01-01)' },
      { label: 'Editorial Status', value: 'Draft Completed (Preview — Noindex)' },
      { label: 'Version', value: '0.1-template-preview' },
    ],
    sections: buildConfigurableSections({
      abstract: {
        enabled: true,
        order: 1,
        blocks: [
          {
            type: 'paragraph',
            text: 'Section 01 (Abstract) is rendered prominently in the article header masthead above and summarizes the subject overview, disciplinary scope, and central research themes for rapid academic indexing.',
          },
        ],
      },
      introduction: {
        enabled: true,
        order: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'In Artopedia’s Standard Academic Encyclopedia Article System, Section 02 introduces the formal definition, conceptual boundaries, artistic significance, and cross-disciplinary relationships of the subject without duplicating records across volumes.',
            citationIds: ['ref-slot-1'],
            footnoteIds: ['fn-1'],
          },
          {
            type: 'subheading',
            level: 3,
            text: 'Scope, Boundaries & Related Disciplines',
          },
          {
            type: 'paragraph',
            text: 'Within Volume I (Visual & Fine Arts), Painting connects directly to Drawing, Mural Arts, Printmaking, and cross-volume records such as Decorative Painting (Volume XIII) and Digital Painting (Volume XII). Every reference to a related discipline links canonically to its classification record.',
            citationIds: ['ref-slot-2'],
          },
          {
            type: 'blockquote',
            quote:
              '[Editorial Sample Quotation Slot] Primary historical treatises, conservation records, or translated studio manuals will appear in this formatted quotation block with verified source attribution and linked citation.',
            sourceLabel: 'Sample Quoted Historical Source Format — Citation Pending',
            isTemplateExample: true,
            citationId: 'ref-slot-1',
          },
        ],
      },
      'origins-history': {
        enabled: true,
        order: 3,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Origins & Historical Background — Academic Research Pending',
            guidance:
              'Verified archaeological evidence, earliest documented regional origins, and chronological milestones will be authored here once primary source verification is complete.',
            plannedTopics: [
              'Earliest documented pigment and mural evidence',
              'Geographic beginnings and parallel global developments',
              'Major historical periods and chronological milestones',
            ],
          },
        ],
      },
      'evolution-development': {
        enabled: true,
        order: 4,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Evolution & Development — Academic Research Pending',
            guidance:
              'Will document historical transformations, cross-cultural exchanges, material innovations, and contemporary evolutions once scholarly review concludes.',
            plannedTopics: [
              'Historical transformations across media and supports',
              'Cross-cultural artistic influences',
              'Technical innovations and modern shifts',
            ],
          },
        ],
      },
      'types-classification': {
        enabled: true,
        order: 5,
        blocks: [
          {
            type: 'paragraph',
            text: 'This section connects directly to Artopedia’s six-level classification hierarchy (L1–L6), illustrating how a Major Discipline branches into Sub-disciplines, Art Forms, Styles/Traditions, and Specialisations.',
          },
          {
            type: 'diagram',
            caption: 'Diagram 01 — Example Six-Level Classification Hierarchy for Painting (L1–L6)',
            diagramType: 'hierarchy',
            nodes: [
              { step: 'L1', title: 'Volume 01: Visual & Fine Arts', detail: 'Encyclopedia Volume' },
              { step: 'L2', title: 'Painting', detail: 'Major Discipline (AO-DISC-01-01)' },
              { step: 'L3', title: 'Traditional Painting', detail: 'Sub-discipline (AO-DISC-01-01-01)' },
              { step: 'L4', title: 'Watercolour Painting', detail: 'Art Form (AO-DISC-01-01-01-01)' },
              { step: 'L5', title: 'Botanical Watercolour', detail: 'Style / Tradition (AO-DISC-01-01-01-01-01)' },
              { step: 'L6', title: 'Botanical Illustration', detail: 'Specialisation (AO-DISC-01-01-01-01-01-01)' },
            ],
          },
          {
            type: 'table',
            caption: 'Table 01 — Sample Structural Comparison Matrix (Template Layout Demonstration)',
            headers: ['Classification Level', 'Indexed Record', 'Primary Medium Scope', 'Research Status'],
            rows: [
              ['L4 · Art Form', 'Watercolour Painting', 'Aqueous pigment & water-soluble binder on absorbent paper', 'Taxonomy Indexed'],
              ['L4 · Art Form', 'Oil Painting', 'Pigment suspended in drying oils on canvas or prepared panel', 'Taxonomy Indexed'],
              ['L4 · Art Form', 'Ink Wash Painting', 'Carbon ink & tonal water dilution on paper or silk', 'Taxonomy Indexed'],
            ],
          },
        ],
      },
      'techniques-methodologies': {
        enabled: true,
        order: 6,
        blocks: [
          {
            type: 'paragraph',
            text: 'For visual painting disciplines, Section 06 documents fundamental studio techniques, advanced layering methodologies, underpainting systems, and contemporary experimental processes.',
            footnoteIds: ['fn-2'],
          },
          {
            type: 'bullet-list',
            heading: 'Configured Documentation Sub-tracks (Template Outline)',
            items: [
              'Fundamental surface preparation, priming, and ground sizing methodologies',
              'Wet-on-wet, wet-on-dry, glazing, scumbling, and impasto execution methods',
              'Conservation-grade archival workflows and contemporary studio techniques',
            ],
          },
        ],
      },
      'materials-tools-instruments': {
        enabled: true,
        order: 7,
        blocks: [
          {
            type: 'paragraph',
            text: 'Section 07 organizes traditional and modern pigments, binders, supports, brushes, knives, and studio apparatus alongside museum-captioned visual documentation.',
          },
          {
            type: 'gallery',
            caption: 'Representative Visual Documentation Gallery (Template Media Slot)',
            images: [
              {
                id: 'img-paint-1',
                src: paintingsImg,
                alt: 'Representative studio paintings displayed in warm gallery lighting',
                figureNumber: 'Fig. 01',
                caption: 'Representative studio artwork demonstrating Artopedia’s captioned gallery layout for visual disciplines.',
                attribution: 'Artopedia Visual Asset Archive — Sample Template Figure',
              },
              {
                id: 'img-paint-2',
                src: heroLibraryImg,
                alt: 'Archival reading room and museum reference library',
                figureNumber: 'Fig. 02',
                caption: 'Reference reading room illustrating archival documentation and research environment context.',
                attribution: 'Artopedia Visual Asset Archive — Sample Template Figure',
              },
            ],
          },
        ],
      },
      'regional-traditions': {
        enabled: true,
        order: 8,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Regional & Country-wise Traditions — Cultural Review Pending',
            guidance:
              'Country-wise practices, indigenous traditions, and regional schools will be added only after verified cultural and regional review—never generated automatically.',
            plannedTopics: [
              'Verified country and regional painting lineages',
              'Community and indigenous pictorial traditions',
              'Documented cross-cultural material and stylistic exchange',
            ],
          },
        ],
      },
      'masters-practitioners': {
        enabled: false,
        order: 9,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Masters & Influential Practitioners — Research Pending',
            guidance:
              'Disabled in this preview configuration until verified historical and contemporary practitioner records are reviewed.',
            plannedTopics: ['Historical masters', 'Pioneers & innovators', 'Verified biographical citations'],
          },
        ],
      },
      'cultural-social-significance': {
        enabled: true,
        order: 10,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Cultural & Social Significance — Pending Editorial Authoring',
            guidance:
              'Covers cultural identity, ceremonial or civic functions, and museum/community preservation initiatives.',
            plannedTopics: ['Cultural identity', 'Social & ceremonial contexts', 'Heritage conservation'],
          },
        ],
      },
      'professional-practice': {
        enabled: true,
        order: 11,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Professional Practice — Pending Editorial Authoring',
            guidance:
              'Documents independent studio practice, conservation careers, exhibition ecosystems, and professional associations.',
            plannedTopics: ['Professional roles', 'Studio & institutional practice', 'Professional organisations'],
          },
        ],
      },
      'education-learning': {
        enabled: true,
        order: 12,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Education & Learning — Pending Editorial Authoring',
            guidance:
              'Outlines foundational-to-advanced curricula, conservatory degrees, and traditional atelier or apprenticeship pathways.',
            plannedTopics: ['Progressive competency pathways', 'Academic qualifications', 'Traditional apprenticeships'],
          },
        ],
      },
      'contemporary-developments': {
        enabled: false,
        order: 13,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Contemporary Developments — Optional Section',
            guidance:
              'Can be enabled via the Editorial Section Configurator to document emerging hybrid practices, sustainability, and digital workflows.',
            plannedTopics: ['Emerging studio trends', 'Digital-physical hybrids', 'Archival sustainability'],
          },
        ],
      },
      glossary: {
        enabled: true,
        order: 14,
        blocks: [
          {
            type: 'glossary-list',
            entries: [
              {
                term: 'Ground (Preparation Layer)',
                originOrScript: 'Technical Studio Term',
                definition:
                  'A prepared coating (such as gesso or size) applied to a support before painting to regulate absorbency and adhesion.',
              },
              {
                term: 'Glazing',
                originOrScript: 'Painting Methodology',
                definition:
                  'Application of thin, transparent layers of pigment over dried underlayers to build optical depth and luminosity.',
              },
              {
                term: 'Support',
                originOrScript: 'Conservation Terminology',
                definition:
                  'The underlying physical structure bearing the painted surface, such as cotton rag paper, linen canvas, wood panel, or plaster wall.',
              },
            ],
          },
        ],
      },
      'related-articles': {
        enabled: true,
        order: 15,
        blocks: [
          {
            type: 'paragraph',
            text: 'Cross-references related Artopedia discipline records, art forms, and sample encyclopedia templates automatically via canonical classification IDs.',
          },
        ],
      },
      'references-bibliography': {
        enabled: true,
        order: 16,
        blocks: [
          {
            type: 'paragraph',
            text: 'All bibliography entries below are clearly marked template slots demonstrating APA 7th Edition and Chicago formatting, inline citation linking, and editorial completeness diagnostics without fabricating real publications or DOI numbers.',
          },
        ],
      },
    }),
    footnotes: [
      {
        id: 'fn-1',
        number: 1,
        text: 'Editorial Template Note: Footnotes and endnotes link bidirectionally to inline superscript markers in the article body.',
        citationId: 'ref-slot-1',
      },
      {
        id: 'fn-2',
        number: 2,
        text: 'Methodological notes allow researchers to clarify regional terminology or conservation nuances without interrupting prose flow.',
      },
    ],
    bibliography: [
      {
        id: 'ref-slot-1',
        refNumber: 1,
        category: 'academic-book',
        isSampleSlot: true,
        authors: '[Editorial Template Slot — Verified Monograph Author Pending]',
        shortAuthor: 'Monograph Slot',
        year: 'Year Pending',
        title: '[Sample Citation Slot: Foundational Art History & Painting Media Reference]',
        publisher: '[Academic Press Pending]',
        place: '[City Pending]',
        archiveNote: 'Template Slot — Replace with verified bibliographic record before publication',
      },
      {
        id: 'ref-slot-2',
        refNumber: 2,
        category: 'museum-archive',
        isSampleSlot: true,
        authors: '[Editorial Template Slot — Museum Conservation Archive Pending]',
        shortAuthor: 'Archive Slot',
        year: 'Year Pending',
        title: '[Sample Citation Slot: Technical Material & Pigment Documentation Archive]',
        archiveNote: 'Incomplete citation demonstrated for editorial QA panel (missing URL/DOI)',
      },
      {
        id: 'ref-slot-3',
        refNumber: 3,
        category: 'peer-reviewed-journal',
        isSampleSlot: true,
        authors: '',
        shortAuthor: 'Journal Slot',
        year: '',
        title: '[Incomplete Citation Example — Demonstrates Missing Metadata Warning in Editorial View]',
        containerTitle: '',
      },
    ],
    relatedArticleSlugs: [
      'carnatic-music-academic-article-template-preview',
      'ceramics-methodology-article-template-preview',
    ],
    seo: {
      metaTitle: 'Painting — Standard Academic Article Preview | Artopedia',
      metaDescription:
        'Sample preview of ArtistOcean Artopedia’s reusable 16-section academic encyclopedia article template for Volume I: Visual & Fine Arts (Painting).',
      canonicalPath: '/art-encyclopedia/article/painting-academic-article-template-preview',
      keywords: ['Artopedia', 'Painting', 'Visual & Fine Arts', 'Academic Article Template'],
    },
  },

  // --------------------------------------------------------------------------
  // SAMPLE PREVIEW 02: CARNATIC MUSIC (INDIVIDUAL ART FORM TEMPLATE DEMO)
  // --------------------------------------------------------------------------
  {
    id: 'AO-ART-PREVIEW-02',
    slug: 'carnatic-music-academic-article-template-preview',
    title: 'Carnatic Music — Standard Academic Article Preview',
    alternativeNames: [
      'Karnātaka Saṅgīta (Taxonomy Label)',
      'Sample Preview — Music & Sound Arts Art Form Template',
    ],
    articleType: 'individual-art-form',
    volumeId: 'artopedia-vol-02',
    volumeSlug: 'music-sound-arts',
    parentDisciplineId: 'AO-DISC-02-03',
    parentDisciplineSlug: 'classical-music',
    subDisciplineId: 'AO-DISC-02-03-01',
    subDisciplineSlug: 'indian-classical-music',
    associatedArtFormIds: [
      'AO-DISC-02-03-01-01', // Carnatic Music
      'AO-DISC-02-03-01-02', // Hindustani Classical Music
    ],
    countryAssociations: [],
    culturalTraditions: ['Classical Modal & Rhythmic Traditions (Cultural Review Pending)'],
    keywords: [
      'Carnatic Music',
      'Classical Music',
      'Raga',
      'Tala',
      'Music & Sound Arts',
      'Academic Template Preview',
    ],
    authorAttribution: 'Artopedia Editorial Framework (Sample Template — Unassigned Researcher)',
    reviewerAttribution: 'Pending Musicology & Cultural Review Assignment',
    editorialStatus: 'academic-review',
    isSamplePreview: true,
    previewNotice:
      'Sample Layout Preview Only: Demonstrates how the SAME reusable 16-section template reconfigures section titles, ordering, and enabled modules for a Music & Sound Arts entry (emphasizing Music Theory, Performance Methodologies, Instruments, and Apprenticeship Education).',
    originalPublicationDate: null,
    lastReviewedDate: null,
    versionNumber: '0.1-template-preview',
    coverImage: musicCircleImg,
    coverImageAlt: 'Ensemble music and movement circle illustrating performing arts template context',
    estimatedReadMinutes: 4,
    abstract: {
      summary:
        'Demonstrates Artopedia’s section flexibility for Volume II (Music & Sound Arts): reorders and customizes standard sections to foreground Classification (Raga & Tala Systems), Performance Methodologies, Acoustic Instruments, and Pedagogy while disabling sections not applicable to this draft.',
      subjectOverview:
        'Carnatic Music is indexed at Level 4 (Art Form) beneath Classical Music → Indian Classical Music in the Global Art Discipline Classification System.',
      scope:
        'Showcases an Academic Review editorial state (`noindex, nofollow`), structured musicology process diagrams, terminology glossary, and citation audit workflow.',
      keyThemes: [
        'Custom section ordering and titles using the single shared article template',
        'Performance methodology & acoustic instrument documentation structure',
        'Linked directly to L1–L6 Carnatic Raga-based Vocal Performance taxonomy',
      ],
    },
    keyFacts: [
      { label: 'Unique Article ID', value: 'AO-ART-PREVIEW-02' },
      { label: 'Article Type', value: 'Individual Art Form' },
      { label: 'Encyclopedia Volume', value: 'Volume II — Music & Sound Arts' },
      { label: 'Parent Discipline', value: 'Classical Music (AO-DISC-02-03)' },
      { label: 'Sub-discipline', value: 'Indian Classical Music (AO-DISC-02-03-01)' },
      { label: 'Editorial Status', value: 'Academic Review (Preview — Noindex)' },
      { label: 'Version', value: '0.1-template-preview' },
    ],
    sections: buildConfigurableSections({
      abstract: { enabled: true, order: 1, blocks: [] },
      introduction: {
        enabled: true,
        order: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'This preview illustrates how a Music & Sound Arts article reuses the exact same Artopedia article template while adapting section order and domain headings for musical theory, acoustic instruments, and vocal/instrumental pedagogy.',
            citationIds: ['music-ref-1'],
          },
        ],
      },
      'types-classification': {
        enabled: true,
        order: 3,
        customTitle: 'Musical Taxonomy & Classification (L1–L6)',
        blocks: [
          {
            type: 'diagram',
            caption: 'Diagram 01 — Six-Level Classification Lineage for Carnatic Vocal Performance',
            diagramType: 'hierarchy',
            nodes: [
              { step: 'L1', title: 'Volume 02: Music & Sound Arts', detail: 'Encyclopedia Volume' },
              { step: 'L2', title: 'Classical Music', detail: 'Major Discipline (AO-DISC-02-03)' },
              { step: 'L3', title: 'Indian Classical Music', detail: 'Sub-discipline (AO-DISC-02-03-01)' },
              { step: 'L4', title: 'Carnatic Music', detail: 'Art Form (AO-DISC-02-03-01-01)' },
              { step: 'L5', title: 'Vocal Music', detail: 'Style / Tradition (AO-DISC-02-03-01-01-01)' },
              { step: 'L6', title: 'Raga-based Vocal Performance', detail: 'Specialisation (AO-DISC-02-03-01-01-01-01)' },
            ],
          },
        ],
      },
      'techniques-methodologies': {
        enabled: true,
        order: 4,
        customTitle: 'Performance Methodologies & Musical Grammar',
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Performance Methodologies — Academic Musicology Review Pending',
            guidance:
              'Will house peer-reviewed documentation of melodic ornamentation, rhythmic improvisation, and concert repertoire architecture.',
            plannedTopics: [
              'Melodic frameworks and microtonal phrasing',
              'Cyclic rhythmic systems and mathematical cadence',
              'Structured composition vs. extemporaneous performance',
            ],
          },
        ],
      },
      'materials-tools-instruments': {
        enabled: true,
        order: 5,
        customTitle: 'Acoustic Instruments & Accompanying Apparatus',
        blocks: [
          {
            type: 'gallery',
            caption: 'Performing Arts Template Media Slot',
            images: [
              {
                id: 'img-music-1',
                src: musicCircleImg,
                alt: 'Performing arts study circle',
                figureNumber: 'Fig. 01',
                caption: 'Representative visual plate demonstrating image gallery and caption structure for Music & Sound Arts.',
                attribution: 'Artopedia Visual Asset Archive — Sample Template Figure',
              },
            ],
          },
          {
            type: 'editorial-placeholder',
            heading: 'Organology & Instrument Documentation — Pending Research',
            guidance:
              'Verified acoustic specifications, construction materials, and tuning systems will populate this section upon musicological review.',
            plannedTopics: ['Melodic instruments', 'Percussion ensembles', 'Drone & acoustic tuning'],
          },
        ],
      },
      'education-learning': {
        enabled: true,
        order: 6,
        customTitle: 'Education, Gurukula Apprenticeship & Conservatory Training',
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Pedagogy & Training Methodologies — Pending Research',
            guidance:
              'Will compare traditional oral-aural apprenticeship lineages alongside modern institutional conservatory curricula.',
            plannedTopics: ['Foundational vocal and rhythmic exercises', 'Oral lineage transmission', 'University & conservatory degrees'],
          },
        ],
      },
      glossary: {
        enabled: true,
        order: 7,
        blocks: [
          {
            type: 'glossary-list',
            entries: [
              {
                term: 'Raga',
                originOrScript: 'Sanskrit / Musicological Term',
                definition:
                  'A codified melodic framework defining characteristic pitch sequences, ornamentations, and expressive motifs for composition and improvisation.',
              },
              {
                term: 'Tala',
                originOrScript: 'Sanskrit / Rhythmic System',
                definition:
                  'A structured cyclic metric framework governing rhythmic divisions, hand-gesture counts, and tempo relationships.',
              },
            ],
          },
        ],
      },
      'related-articles': { enabled: true, order: 8, blocks: [] },
      'references-bibliography': { enabled: true, order: 9, blocks: [] },
    }),
    footnotes: [],
    bibliography: [
      {
        id: 'music-ref-1',
        refNumber: 1,
        category: 'primary-source',
        isSampleSlot: true,
        authors: '[Editorial Template Slot — Verified Musicological Treatise Pending]',
        shortAuthor: 'Treatise Slot',
        year: 'Year Pending',
        title: '[Sample Citation Slot: Historical Musicological Primary Source]',
        archiveNote: 'Template Slot — Awaiting verified archival edition and translator details',
      },
    ],
    relatedArticleSlugs: [
      'painting-academic-article-template-preview',
      'ceramics-methodology-article-template-preview',
    ],
    seo: {
      metaTitle: 'Carnatic Music — Standard Academic Article Preview | Artopedia',
      metaDescription:
        'Sample preview of ArtistOcean Artopedia’s reusable academic encyclopedia article template configured for Volume II: Music & Sound Arts.',
      canonicalPath: '/art-encyclopedia/article/carnatic-music-academic-article-template-preview',
      keywords: ['Artopedia', 'Carnatic Music', 'Music & Sound Arts', 'Academic Article Template'],
    },
  },

  // --------------------------------------------------------------------------
  // SAMPLE PREVIEW 03: CERAMICS (CRAFT & ARTISAN TEMPLATE DEMONSTRATION)
  // --------------------------------------------------------------------------
  {
    id: 'AO-ART-PREVIEW-03',
    slug: 'ceramics-methodology-article-template-preview',
    title: 'Ceramics — Craft & Material Template Preview',
    alternativeNames: [
      'Ceramic & Kiln Arts (Taxonomy Descriptor)',
      'Sample Preview — Crafts & Artisan Arts Template',
    ],
    articleType: 'technique-methodology',
    volumeId: 'artopedia-vol-08',
    volumeSlug: 'crafts-artisan-arts',
    parentDisciplineId: 'AO-DISC-08-01',
    parentDisciplineSlug: 'ceramics',
    associatedArtFormIds: [],
    countryAssociations: [],
    culturalTraditions: ['Global Ceramic & Kiln Lineages (Cultural Review Pending)'],
    keywords: [
      'Ceramics',
      'Crafts & Artisan Arts',
      'Clay & Glaze',
      'Kiln Process',
      'Academic Template Preview',
    ],
    authorAttribution: 'Artopedia Editorial Framework (Sample Template — Unassigned Researcher)',
    reviewerAttribution: 'Pending Craft & Material Heritage Review Assignment',
    editorialStatus: 'cultural-review',
    isSamplePreview: true,
    previewNotice:
      'Sample Layout Preview Only: Demonstrates how the single Artopedia article template adapts to a Crafts & Artisan Arts discipline by prioritizing Materials, Tools & Kilns, Production Workflow Diagrams, and Heritage Preservation.',
    originalPublicationDate: null,
    lastReviewedDate: null,
    versionNumber: '0.1-template-preview',
    coverImage: craftsClayImg,
    coverImageAlt: 'Clay crafting workshop illustrating Ceramics template preview',
    estimatedReadMinutes: 4,
    abstract: {
      summary:
        'Illustrates the Artopedia template configured for a craft and material methodology entry in Volume VIII (Crafts & Artisan Arts), pairing process flow diagrams, workshop photography, material tables, and professional craft documentation.',
      subjectOverview:
        'Ceramics encompasses clay body preparation, forming methodologies, surface glazing, and thermal kiln firing across utilitarian, architectural, and sculptural traditions.',
      scope:
        'Demonstrates a Cultural Review editorial state (`noindex, nofollow`), workflow process diagram, and reusable gallery layout.',
      keyThemes: [
        'Process-oriented diagram layout for artisan production stages',
        'Materials, clay bodies, and firing apparatus structure',
        'Cross-volume connection to Pottery and Ceramic Decoration (Volume XIII)',
      ],
    },
    keyFacts: [
      { label: 'Unique Article ID', value: 'AO-ART-PREVIEW-03' },
      { label: 'Article Type', value: 'Technique & Methodology' },
      { label: 'Encyclopedia Volume', value: 'Volume VIII — Crafts & Artisan Arts' },
      { label: 'Parent Discipline', value: 'Ceramics (AO-DISC-08-01)' },
      { label: 'Editorial Status', value: 'Cultural Review (Preview — Noindex)' },
      { label: 'Version', value: '0.1-template-preview' },
    ],
    sections: buildConfigurableSections({
      abstract: { enabled: true, order: 1, blocks: [] },
      introduction: {
        enabled: true,
        order: 2,
        blocks: [
          {
            type: 'paragraph',
            text: 'Craft and artisan disciplines in Artopedia highlight raw material provenance, tactile tools, sequential workshop processes, and intangible heritage transmission within the same unified academic template.',
            citationIds: ['craft-ref-1'],
          },
        ],
      },
      'materials-tools-instruments': {
        enabled: true,
        order: 3,
        customTitle: 'Clay Bodies, Glazes, Tools & Kiln Apparatus',
        blocks: [
          {
            type: 'table',
            caption: 'Table 01 — General Ceramic Material Categories (Template Reference Structure)',
            headers: ['Category', 'General Characteristics', 'Documentation Status'],
            rows: [
              ['Earthenware', 'Lower-temperature porous clay bodies common in terracotta and regional pottery', 'Template Outline'],
              ['Stoneware', 'Dense, vitrified high-fire clay bodies prized for functional durability', 'Template Outline'],
              ['Porcelain', 'Fine white kaolin-based translucent ceramic bodies fired at elevated temperatures', 'Template Outline'],
            ],
          },
          {
            type: 'gallery',
            caption: 'Craft Workshop Visual Documentation (Template Media Slot)',
            images: [
              {
                id: 'img-craft-1',
                src: craftsClayImg,
                alt: 'Hands shaping clay inside a studio workshop',
                figureNumber: 'Fig. 01',
                caption: 'Representative studio craft image illustrating captioned documentation of forming tools and clay work.',
                attribution: 'Artopedia Visual Asset Archive — Sample Template Figure',
              },
              {
                id: 'img-craft-2',
                src: sculptureImg,
                alt: 'Sculpted ceramic and gallery vessel forms',
                figureNumber: 'Fig. 02',
                caption: 'Finished spatial vessels showing archival figure pairing inside the standard template.',
                attribution: 'Artopedia Visual Asset Archive — Sample Template Figure',
              },
            ],
          },
        ],
      },
      'techniques-methodologies': {
        enabled: true,
        order: 4,
        customTitle: 'Production Processes & Firing Methodologies',
        blocks: [
          {
            type: 'diagram',
            caption: 'Diagram 01 — Sequential Ceramic Studio Process Flow (Template Process Diagram)',
            diagramType: 'process',
            nodes: [
              { step: '01', title: 'Clay Preparation', detail: 'Sieving, aging, and wedging clay body' },
              { step: '02', title: 'Forming', detail: 'Wheel-throwing, coiling, slab, or moulding' },
              { step: '03', title: 'Drying & Bisque', detail: 'Controlled drying and initial structural firing' },
              { step: '04', title: 'Glazing & Firing', detail: 'Surface mineral glaze & final vitrification firing' },
            ],
          },
        ],
      },
      'cultural-social-significance': {
        enabled: true,
        order: 5,
        customTitle: 'Heritage Knowledge & Preservation',
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Craft Heritage & Preservation — Cultural Documentation Pending',
            guidance:
              'Will document hereditary artisan lineages, ecological clay stewardship, and intangible heritage preservation once verified.',
            plannedTopics: ['Regional guild lineages', 'Sustainable raw material sourcing', 'Museum & craft documentation'],
          },
        ],
      },
      'professional-practice': {
        enabled: true,
        order: 6,
        blocks: [
          {
            type: 'editorial-placeholder',
            heading: 'Studio Craft & Professional Practice — Pending Authoring',
            guidance:
              'Covers independent ceramic studios, functional craft cooperatives, architectural ceramic applications, and conservation roles.',
            plannedTopics: ['Independent studio practice', 'Artisan cooperatives', 'Exhibition & design markets'],
          },
        ],
      },
      glossary: {
        enabled: true,
        order: 7,
        blocks: [
          {
            type: 'glossary-list',
            entries: [
              {
                term: 'Vitrification',
                originOrScript: 'Ceramic Science Term',
                definition:
                  'Thermal fusion of silica and fluxes inside a clay body during high-temperature firing to produce a dense, glass-like matrix.',
              },
              {
                term: 'Slip',
                originOrScript: 'Studio Craft Term',
                definition:
                  'Liquid suspension of clay and water used for joining clay components, casting moulds, or surface decoration.',
              },
            ],
          },
        ],
      },
      'related-articles': { enabled: true, order: 8, blocks: [] },
      'references-bibliography': { enabled: true, order: 9, blocks: [] },
    }),
    footnotes: [],
    bibliography: [
      {
        id: 'craft-ref-1',
        refNumber: 1,
        category: 'institutional-publication',
        isSampleSlot: true,
        authors: '[Editorial Template Slot — Craft Heritage Institution Pending]',
        shortAuthor: 'Institution Slot',
        year: 'Year Pending',
        title: '[Sample Citation Slot: Ceramic Craft & Material Conservation Publication]',
        publisher: '[Institutional Publisher Pending]',
        archiveNote: 'Template Slot — Replace with verified institutional record before publication',
      },
    ],
    relatedArticleSlugs: [
      'painting-academic-article-template-preview',
      'carnatic-music-academic-article-template-preview',
    ],
    seo: {
      metaTitle: 'Ceramics — Craft & Material Template Preview | Artopedia',
      metaDescription:
        'Sample preview of ArtistOcean Artopedia’s reusable academic encyclopedia article template configured for Volume VIII: Crafts & Artisan Arts.',
      canonicalPath: '/art-encyclopedia/article/ceramics-methodology-article-template-preview',
      keywords: ['Artopedia', 'Ceramics', 'Crafts & Artisan Arts', 'Academic Article Template'],
    },
  },
];

export const getAcademicArticleBySlug = (
  slug: string | null | undefined
): ArtopediaAcademicArticle | null => {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return (
    ARTOPEDIA_ACADEMIC_ARTICLES.find(
      (a) => a.slug.toLowerCase() === normalized || a.id.toLowerCase() === normalized
    ) || null
  );
};

export const getAdjacentAcademicArticles = (
  slug: string
): {
  prev: ArtopediaAcademicArticle | null;
  next: ArtopediaAcademicArticle | null;
} => {
  const idx = ARTOPEDIA_ACADEMIC_ARTICLES.findIndex((a) => a.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ARTOPEDIA_ACADEMIC_ARTICLES[idx - 1] : null,
    next:
      idx < ARTOPEDIA_ACADEMIC_ARTICLES.length - 1
        ? ARTOPEDIA_ACADEMIC_ARTICLES[idx + 1]
        : null,
  };
};

export const getRecommendedPreviewArticleForVolume = (
  volumeId: string
): ArtopediaAcademicArticle => {
  const direct = ARTOPEDIA_ACADEMIC_ARTICLES.find((a) => a.volumeId === volumeId);
  return direct || ARTOPEDIA_ACADEMIC_ARTICLES[0];
};
