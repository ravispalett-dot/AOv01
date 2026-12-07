/**
 * Artopedia Academic Citation, Bibliography & Quality Audit Engine.
 *
 * Pure TypeScript (zero browser or Node-only imports) used by both
 * server verification routes and the Artopedia Article Production Engine UI.
 */

import {
  CMS_16_SECTION_TEMPLATES,
  type CmsArticlePlan,
  type CmsArticleRecord,
  type CmsArticleSection,
  type CmsCitationAuditReport,
  type CmsCitationStyle,
  type CmsReferenceRecord,
} from '../types/artopediaCmsTypes.ts';

export const PROMPT_17_SOURCE_PRIORITY_TIERS: Array<{
  rank: number;
  label: string;
  defaultSourceType: CmsReferenceRecord['sourceType'];
  defaultCategory: NonNullable<CmsReferenceRecord['sourceCategory']>;
}> = [
  {
    rank: 1,
    label: '1. Peer-reviewed academic journals',
    defaultSourceType: 'academic_journal',
    defaultCategory: 'academic_source',
  },
  {
    rank: 2,
    label: '2. Academic books and university presses',
    defaultSourceType: 'book',
    defaultCategory: 'academic_source',
  },
  {
    rank: 3,
    label: '3. Museum collections and exhibition catalogues',
    defaultSourceType: 'museum_catalogue',
    defaultCategory: 'national_regional_source',
  },
  {
    rank: 4,
    label: '4. National archives and libraries',
    defaultSourceType: 'primary_archival_material',
    defaultCategory: 'national_regional_source',
  },
  {
    rank: 5,
    label: '5. UNESCO and intergovernmental cultural records',
    defaultSourceType: 'unesco_record',
    defaultCategory: 'international_organisation',
  },
  {
    rank: 6,
    label: '6. Government cultural ministries and heritage bodies',
    defaultSourceType: 'government_publication',
    defaultCategory: 'national_regional_source',
  },
  {
    rank: 7,
    label: '7. Historical manuscripts and primary records',
    defaultSourceType: 'historical_manuscript',
    defaultCategory: 'primary_source',
  },
  {
    rank: 8,
    label: '8. Art school and conservatory publications',
    defaultSourceType: 'institutional_website',
    defaultCategory: 'academic_source',
  },
  {
    rank: 9,
    label: '9. Academic theses and dissertations',
    defaultSourceType: 'thesis_dissertation',
    defaultCategory: 'academic_source',
  },
  {
    rank: 10,
    label: '10. Documented oral histories and practitioner interviews',
    defaultSourceType: 'interview_oral_history',
    defaultCategory: 'primary_source',
  },
  {
    rank: 11,
    label: '11. Specialist encyclopedias and authoritative reference works',
    defaultSourceType: 'book',
    defaultCategory: 'academic_source',
  },
  {
    rank: 12,
    label: '12. Verified institutional cultural archives',
    defaultSourceType: 'primary_archival_material',
    defaultCategory: 'national_regional_source',
  },
];

export function formatReferenceApa7(ref: CmsReferenceRecord): string {
  const author = (ref.authorOrOrganization || 'Unknown Author').trim().replace(/\.+$/, '');
  const year = (ref.publicationYear || 'n.d.').trim();
  const title = (ref.publicationTitle || 'Untitled Source').trim().replace(/\.+$/, '');
  const pub = (ref.publisherOrJournal || '').trim().replace(/\.+$/, '');
  const pages = ref.relevantPagesOrSections ? `, ${ref.relevantPagesOrSections.trim()}` : '';
  const idPart = ref.identifier ? ` ${ref.identifier.trim()}.` : '';
  const urlPart = ref.url ? ` ${ref.url.trim()}${ref.accessDate ? ` (Accessed ${ref.accessDate})` : ''}` : '';

  return `${author}. (${year}). ${title}${pages}.${pub ? ` ${pub}.` : ''}${idPart}${urlPart}`
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatReferenceChicago(ref: CmsReferenceRecord): string {
  const author = (ref.authorOrOrganization || 'Unknown Author').trim().replace(/\.+$/, '');
  const title = (ref.publicationTitle || 'Untitled Source').trim().replace(/\.+$/, '');
  const pub = (ref.publisherOrJournal || '').trim().replace(/\.+$/, '');
  const year = (ref.publicationYear || 'n.d.').trim();
  const pages = ref.relevantPagesOrSections ? `: ${ref.relevantPagesOrSections.trim()}` : '';
  const idPart = ref.identifier ? ` [${ref.identifier.trim()}]` : '';
  const urlPart = ref.url
    ? ` ${ref.url.trim()}${ref.accessDate ? ` (accessed ${ref.accessDate})` : ''}.`
    : '.';

  const isJournalLike = ref.sourceType === 'academic_journal' || ref.sourceType === 'research_paper';
  const formattedTitle = isJournalLike ? `“${title}.”` : `${title}.`;
  return `${author}. ${formattedTitle} ${pub ? `${pub}, ` : ''}${year}${pages}${idPart}${urlPart}`
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatBibliographyEntry(ref: CmsReferenceRecord, style: CmsCitationStyle): string {
  return style === 'chicago' ? formatReferenceChicago(ref) : formatReferenceApa7(ref);
}

export function formatInlineCitationTag(ref: CmsReferenceRecord, pageOrSection?: string): string {
  const cleanPage = pageOrSection?.trim();
  return cleanPage ? `[${ref.id}|${cleanPage}]` : `[${ref.id}]`;
}

export function extractInlineCitations(text: string): Array<{
  refId: string;
  pageOrSection?: string;
  rawTag: string;
}> {
  if (!text) return [];
  const matches: Array<{ refId: string; pageOrSection?: string; rawTag: string }> = [];
  const regex = /\[(AO-REF-[A-Z0-9-]+)(?:\|([^\]]+))?\]/gi;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(text)) !== null) {
    matches.push({
      refId: m[1].toUpperCase(),
      pageOrSection: m[2]?.trim() || undefined,
      rawTag: m[0],
    });
  }
  return matches;
}

export function countWords(text: string): number {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function isHttpUrlValid(raw: string | undefined): boolean {
  if (!raw || !raw.trim()) return true;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function auditArticleCitationsAndQuality(
  article: Pick<CmsArticleRecord, 'id' | 'sections' | 'referenceIds' | 'citationStyle'>,
  allReferences: CmsReferenceRecord[],
  plan?: CmsArticlePlan | null
): CmsCitationAuditReport {
  const refMap = new Map<string, CmsReferenceRecord>();
  for (const r of allReferences) {
    refMap.set(r.id.toUpperCase(), r);
  }

  const citationStyle: CmsCitationStyle = article.citationStyle || plan?.citationStyle || 'apa7';
  const sections: CmsArticleSection[] = article.sections || [];
  const requiredKeys = new Set(CMS_16_SECTION_TEMPLATES.filter((t) => !t.optional).map((t) => t.key));

  const citedSet = new Set<string>();
  const biblioOnlySet = new Set<string>();
  const sectionsWithProseButNoCitations: Array<{ sectionKey: string; title: string; wordCount: number }> = [];
  const emptyEnabledRequiredSections: Array<{ sectionKey: string; title: string }> = [];
  const notApplicableSections: Array<{ sectionKey: string; title: string; reason: string }> = [];
  const paragraphOwners = new Map<string, string[]>();

  let totalWordCount = 0;

  for (const sec of sections) {
    if (sec.isNotApplicable) {
      notApplicableSections.push({
        sectionKey: sec.key,
        title: sec.title,
        reason: sec.notApplicableReason || 'Marked Not Applicable',
      });
      continue;
    }
    if (!sec.enabled) continue;

    const wc = countWords(sec.body);
    totalWordCount += wc;

    const inlineMatches = extractInlineCitations(sec.body);
    const secCitationIds = Array.from(
      new Set([
        ...(sec.citationIds || []).map((id) => id.toUpperCase()),
        ...inlineMatches.map((m) => m.refId),
      ])
    );

    if (sec.key === 'references-bibliography') {
      for (const cid of secCitationIds) {
        biblioOnlySet.add(cid);
      }
    } else {
      for (const cid of secCitationIds) {
        citedSet.add(cid);
      }
    }

    const isBiblioOrCrossRef = sec.key === 'references-bibliography' || sec.key === 'related-articles' || sec.key === 'glossary';

    if (requiredKeys.has(sec.key) && wc === 0 && sec.key !== 'references-bibliography') {
      emptyEnabledRequiredSections.push({ sectionKey: sec.key, title: sec.title });
    }

    if (!isBiblioOrCrossRef && wc >= 60 && secCitationIds.length === 0 && (sec.footnotes?.length || 0) === 0) {
      sectionsWithProseButNoCitations.push({
        sectionKey: sec.key,
        title: sec.title,
        wordCount: wc,
      });
    }

    // Detect duplicated non-trivial paragraphs across different sections
    const paragraphs = String(sec.body || '')
      .split(/\n{2,}/)
      .map((p) => p.trim().toLowerCase().replace(/\s+/g, ' '))
      .filter((p) => p.length >= 90);
    for (const p of paragraphs) {
      const owners = paragraphOwners.get(p) || [];
      if (!owners.includes(sec.title)) owners.push(sec.title);
      paragraphOwners.set(p, owners);
    }
  }

  const repetitionWarnings: string[] = [];
  for (const [, owners] of paragraphOwners.entries()) {
    if (owners.length > 1) {
      repetitionWarnings.push(`Repeated paragraph block detected across: ${owners.join(', ')}.`);
    }
  }

  const linkedUpper = (article.referenceIds || []).map((id) => id.toUpperCase());
  const allRelevantUpper = Array.from(new Set([...linkedUpper, ...citedSet, ...biblioOnlySet]));
  const citedRefIds = Array.from(citedSet);
  const uncitedLinkedRefIds = linkedUpper.filter((id) => !citedSet.has(id) && refMap.has(id));
  const missingFromLibraryIds = allRelevantUpper.filter((id) => !refMap.has(id));

  const unverifiedRefIds: string[] = [];
  const unavailableRefIds: string[] = [];
  const flaggedRefIds: string[] = [];
  const invalidUrlRefIds: string[] = [];
  const incompleteMetadataRefs: Array<{ refId: string; missingFields: string[] }> = [];

  const liveBibliographyApa: Array<{ refId: string; citationText: string; verificationStatus: string }> = [];
  const liveBibliographyChicago: Array<{ refId: string; citationText: string; verificationStatus: string }> = [];

  for (const idUpper of allRelevantUpper) {
    const ref = refMap.get(idUpper);
    if (!ref) continue;
    if (ref.verificationStatus === 'unverified') unverifiedRefIds.push(ref.id);
    if (ref.verificationStatus === 'unavailable') unavailableRefIds.push(ref.id);
    if (ref.verificationStatus === 'flagged') flaggedRefIds.push(ref.id);
    if (!isHttpUrlValid(ref.url)) invalidUrlRefIds.push(ref.id);

    const missingFields: string[] = [];
    if (!ref.publicationYear?.trim()) missingFields.push('publicationYear');
    if (!ref.publisherOrJournal?.trim()) missingFields.push('publisherOrJournal');
    if (!ref.identifier?.trim() && !ref.url?.trim()) missingFields.push('identifier or url');
    if (ref.url?.trim() && !ref.accessDate?.trim()) missingFields.push('accessDate');
    if (missingFields.length > 0) {
      incompleteMetadataRefs.push({ refId: ref.id, missingFields });
    }

    liveBibliographyApa.push({
      refId: ref.id,
      citationText: formatReferenceApa7(ref),
      verificationStatus: ref.verificationStatus,
    });
    liveBibliographyChicago.push({
      refId: ref.id,
      citationText: formatReferenceChicago(ref),
      verificationStatus: ref.verificationStatus,
    });
  }

  liveBibliographyApa.sort((a, b) => a.citationText.localeCompare(b.citationText));
  liveBibliographyChicago.sort((a, b) => a.citationText.localeCompare(b.citationText));

  const blockers: string[] = [];
  if (allRelevantUpper.length === 0) {
    blockers.push('No academic references are linked or cited in this article.');
  }
  if (missingFromLibraryIds.length > 0) {
    blockers.push(`${missingFromLibraryIds.length} cited reference ID(s) do not exist in the Reference Library.`);
  }
  if (flaggedRefIds.length > 0) {
    blockers.push(`${flaggedRefIds.length} reference(s) are flagged for review.`);
  }
  if (unavailableRefIds.length > 0) {
    blockers.push(`${unavailableRefIds.length} reference(s) are marked Unavailable and must be replaced or corroborated.`);
  }
  if (emptyEnabledRequiredSections.length > 0) {
    blockers.push(
      `Required sections with empty content: ${emptyEnabledRequiredSections.map((s) => s.title).join(', ')}.`
    );
  }
  if (sectionsWithProseButNoCitations.length > 0) {
    blockers.push(
      `${sectionsWithProseButNoCitations.length} substantive prose section(s) contain zero linked citations or footnotes.`
    );
  }

  return {
    articleId: article.id,
    citationStyle,
    totalWordCount,
    totalLinkedReferences: linkedUpper.length,
    totalCitedUnique: citedRefIds.length,
    citedRefIds,
    uncitedLinkedRefIds,
    missingFromLibraryIds,
    unverifiedRefIds,
    unavailableRefIds,
    flaggedRefIds,
    invalidUrlRefIds,
    incompleteMetadataRefs,
    sectionsWithProseButNoCitations,
    emptyEnabledRequiredSections,
    notApplicableSections,
    repetitionWarnings,
    liveBibliographyApa,
    liveBibliographyChicago,
    readyForAcademicReview: blockers.length === 0 && unverifiedRefIds.length === 0,
    blockers,
  };
}
