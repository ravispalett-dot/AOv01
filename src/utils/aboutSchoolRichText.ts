import { CreatorProfile } from '../types';

export type AboutSchoolInlineToken =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'link'; label: string; href: string };

export type AboutSchoolBlock =
  | { type: 'h2'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'paragraph'; tokens: AboutSchoolInlineToken[] }
  | { type: 'list'; items: AboutSchoolInlineToken[][] };

/**
 * Strict URL allowlist for links inside About School content.
 * Allows only https:, http:, and mailto: URLs to block javascript:/data: injection.
 */
export const sanitizeAboutSchoolUrl = (rawUrl: string): string | null => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+/.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Parses inline markdown-lite formatting (**bold**, *italic*, [label](url)) into safe tokens.
 */
export const parseInlineTokens = (line: string): AboutSchoolInlineToken[] => {
  const tokens: AboutSchoolInlineToken[] = [];
  const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', text: line.slice(lastIndex, match.index) });
    }

    if (match[1] !== undefined && match[2] !== undefined) {
      const safeHref = sanitizeAboutSchoolUrl(match[2]);
      if (safeHref) {
        tokens.push({ type: 'link', label: match[1], href: safeHref });
      } else {
        tokens.push({ type: 'text', text: match[1] });
      }
    } else if (match[3] !== undefined) {
      tokens.push({ type: 'bold', text: match[3] });
    } else if (match[4] !== undefined) {
      tokens.push({ type: 'italic', text: match[4] });
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'text', text: line.slice(lastIndex) });
  }

  return tokens.length > 0 ? tokens : [{ type: 'text', text: line }];
};

/**
 * Parses structured About School content into safe blocks (headings, paragraphs, bullet lists).
 * Fully backward compatible with existing plain-text descriptions.
 */
export const parseAboutSchoolContent = (raw: string): AboutSchoolBlock[] => {
  const normalized = (raw || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const lines = normalized.split('\n');
  const blocks: AboutSchoolBlock[] = [];
  let paragraphLines: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const joined = paragraphLines.join(' ').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', tokens: parseInlineTokens(joined) });
    }
    paragraphLines = [];
  };

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push({
      type: 'list',
      items: listItems.map((item) => parseInlineTokens(item)),
    });
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith('### ')) {
      flushParagraph();
      flushList();
      blocks.push({ type: 'h3', text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      flushParagraph();
      flushList();
      blocks.push({
        type: 'h2',
        text: line.replace(/^#{1,2}\s+/, '').trim(),
      });
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      flushParagraph();
      listItems.push(line.replace(/^[-*•]\s+/, '').trim());
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
};

/**
 * Strips markdown-lite tokens to clean readable plain text for previews and sharing.
 */
export const stripAboutSchoolFormatting = (raw: string): string => {
  const normalized = (raw || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return '';

  return normalized
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^[-*•]\s+/gm, '')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\n{2,}/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

export interface AboutSchoolPreviewResult {
  previewText: string;
  hasMoreContent: boolean;
  isEmpty: boolean;
  wordCount: number;
  readTimeMinutes: number;
}

/**
 * Extracts a concise opening preview from the About School content and determines
 * whether additional content exists beyond the preview (controlling Read More visibility).
 */
export const extractAboutSchoolPreview = (
  raw: string,
  maxChars = 300
): AboutSchoolPreviewResult => {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return {
      previewText: '',
      hasMoreContent: false,
      isEmpty: true,
      wordCount: 0,
      readTimeMinutes: 0,
    };
  }

  const blocks = parseAboutSchoolContent(trimmed);
  const fullPlain = stripAboutSchoolFormatting(trimmed);
  const words = fullPlain ? fullPlain.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const readTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));

  // Prefer the opening prose paragraph(s) for a natural preview
  const firstParagraphBlock = blocks.find((b) => b.type === 'paragraph');
  const firstParagraphText = firstParagraphBlock
    ? firstParagraphBlock.tokens
        .map((t) => (t.type === 'link' ? t.label : t.text))
        .join('')
        .trim()
    : fullPlain;

  const baseSource = firstParagraphText || fullPlain;
  const truncatedByChars = baseSource.length > maxChars;
  let previewText = baseSource;

  if (truncatedByChars) {
    const sliced = baseSource.slice(0, maxChars);
    const lastSpace = sliced.lastIndexOf(' ');
    previewText = `${(lastSpace > maxChars * 0.55 ? sliced.slice(0, lastSpace) : sliced).replace(
      /[,;:\s]+$/,
      ''
    )}…`;
  }

  // Additional content exists if we truncated the opening paragraph OR there are additional structured blocks (headings, extra paragraphs, lists)
  const hasMultipleBlocks = blocks.length > 1;
  const hasHiddenText = fullPlain.length > baseSource.length + 12;
  const hasMoreContent = truncatedByChars || hasMultipleBlocks || hasHiddenText;

  return {
    previewText,
    hasMoreContent,
    isEmpty: false,
    wordCount,
    readTimeMinutes,
  };
};

export interface AboutSchoolSectionPrompt {
  id: string;
  label: string;
  snippet: string;
}

export const ABOUT_SCHOOL_SECTION_PROMPTS: AboutSchoolSectionPrompt[] = [
  {
    id: 'background',
    label: 'Introduction & Background',
    snippet:
      '## Introduction & Background\nFounded with a commitment to artistic excellence, our school nurtures learners across foundational techniques and contemporary studio practice.',
  },
  {
    id: 'vision',
    label: 'Vision & Mission',
    snippet:
      '## Vision & Mission\nOur vision is to cultivate confident, original practitioners through disciplined craft, cultural grounding, and creative inquiry.',
  },
  {
    id: 'disciplines',
    label: 'Art Disciplines & Specialisations',
    snippet:
      '## Art Disciplines & Specialisations\n- Classical & Contemporary Visual Arts\n- Studio Craft, Sculpture & Mixed Media\n- Portfolio Mentorship & Exhibition Curation',
  },
  {
    id: 'methodology',
    label: 'Teaching Methodology',
    snippet:
      '## Teaching Methodology\nWe combine small-group studio mentorship, structured critique circles, and hands-on material study tailored to every age group and skill level.',
  },
  {
    id: 'faculty',
    label: 'Faculty & Learning Environment',
    snippet:
      '## Faculty & Learning Environment\nOur faculty comprises practicing master artists and educators guiding students in daylight-lit studio spaces equipped for collaborative learning.',
  },
  {
    id: 'achievements',
    label: 'Achievements & Recognitions',
    snippet:
      '## Achievements & Recognitions\n- Annual student showcase exhibitions and state-level cultural honors\n- Scholarship fellowships supporting emerging regional talent',
  },
];

export const buildDefaultAboutSchoolTemplate = (school: CreatorProfile): string => {
  const schoolName = school.artistName || school.name || 'Our Art School';
  const cityState = [school.cityVillage || school.district, school.state]
    .filter(Boolean)
    .join(', ');
  const established = school.schoolDetails?.yearEstablished;
  const primaryDiscipline = school.primaryCategory || 'Fine Arts';
  const artForms =
    school.schoolDetails?.artFormsTaught && school.schoolDetails.artFormsTaught.length > 0
      ? school.schoolDetails.artFormsTaught
      : school.categories && school.categories.length > 0
      ? school.categories
      : [primaryDiscipline];

  const introLine = `${schoolName}${established ? `, established in ${established},` : ''} is a dedicated ${primaryDiscipline.toLowerCase()} institution${cityState ? ` based in ${cityState}` : ''} committed to structured artistic education, studio mentorship, and cultural preservation.`;

  const formsBullets = artForms.map((f) => `- **${f}** — foundational and advanced guided studio modules`).join('\n');

  return [
    introLine,
    '',
    '## Vision & Mission',
    `We believe artistic mastery grows from patient observation, disciplined technique, and an encouraging community. ${schoolName} bridges living regional art traditions with contemporary creative expression for students of every age.`,
    '',
    '## Art Disciplines & Specialisations',
    formsBullets,
    '',
    '## Teaching Methodology',
    'Our curriculum pairs small-batch studio mentorship with live demonstrations, regular portfolio reviews, and public showcase exhibitions so learners progress with clarity and confidence.',
    '',
    '## Faculty & Learning Environment',
    'Classes are led by active master practitioners and visiting fellows inside dedicated studio spaces designed for focused, hands-on artistic practice.',
    '',
    '## Achievements & Recognitions',
    '- Over two decades of student exhibitions, public showcases, and juried cultural awards',
    '- Alumni represented across regional galleries, fellowships, and performing arts stages',
  ].join('\n');
};

/**
 * Shares the Art School's About School details using Web Share API with clean clipboard fallback.
 */
export const shareAboutSchoolProfile = async (params: {
  schoolName: string;
  introText: string;
  profileUrl: string;
}): Promise<'shared' | 'copied' | 'cancelled'> => {
  const cleanIntro = stripAboutSchoolFormatting(params.introText);
  const shortIntro =
    cleanIntro.length > 180 ? `${cleanIntro.slice(0, 177).trim()}…` : cleanIntro;
  const shareTitle = `${params.schoolName} — About School`;
  const shareText = shortIntro
    ? `${params.schoolName}: ${shortIntro}`
    : `Discover ${params.schoolName} on ArtistOcean.`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: params.profileUrl,
      });
      return 'shared';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall through to clipboard copy fallback
    }
  }

  const copyPayload = `${shareText}\n${params.profileUrl}`;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(copyPayload);
      return 'copied';
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = copyPayload;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return 'copied';
  } catch {
    return 'copied';
  }
};
