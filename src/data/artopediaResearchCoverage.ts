/**
 * Pure-TypeScript coverage matrix calculation across Artopedia's 195 countries and 15 encyclopedia volumes.
 *
 * IMPORTANT: A `no_record_identified` status indicates that Artopedia documentation has not yet been
 * compiled or linked in the CMS inventory. It NEVER indicates an absence of art or cultural traditions.
 */

import {
  ARTOPEDIA_COUNTRIES,
  type ArtopediaCountryRecord,
  type UNGeoRegion,
} from './artopediaCountries.ts';
import { ARTOPEDIA_VOLUMES_CORE } from './artopediaVolumesCore.ts';
import {
  normalizeResearchStatus,
  type CmsArticleRecord,
  type CmsCountryBatchGroup,
  type CmsCountryCoverageTier,
  type CmsCountryMacroRegion,
  type CmsCountryMetadataOverride,
  type CmsCountryResearchDossier,
  type CmsCountryResearchProgramStatus,
  type CmsResearchRecord,
} from '../types/artopediaCmsTypes.ts';

export function getCountryMacroRegion(
  country: Pick<ArtopediaCountryRecord, 'unRegion' | 'subregion'>
): CmsCountryMacroRegion {
  if (country.unRegion === 'Asia') return 'Asia';
  if (country.unRegion === 'Africa') return 'Africa';
  if (country.unRegion === 'Europe') return 'Europe';
  if (country.unRegion === 'Oceania') return 'Oceania';
  if (country.subregion === 'South America') return 'South America';
  return 'North America';
}

export function getBatchGroupForMacroRegion(
  macroRegion: CmsCountryMacroRegion
): CmsCountryBatchGroup {
  switch (macroRegion) {
    case 'Asia':
      return 'A';
    case 'Africa':
      return 'B';
    case 'Europe':
      return 'C';
    case 'North America':
      return 'D';
    case 'South America':
      return 'E';
    case 'Oceania':
      return 'F';
  }
}

export interface CountryVolumeCoverageRow {
  countryId: string;
  commonName: string;
  iso2: string;
  iso3: string;
  unRegion: UNGeoRegion;
  macroRegion: CmsCountryMacroRegion;
  batchGroup: CmsCountryBatchGroup;
  subregion: string;
  overallTier: CmsCountryCoverageTier;
  programStatus: CmsCountryResearchProgramStatus;
  linkedRecordCount: number;
  publishedArticleCount: number;
  associationCount: number;
  traditionCount: number;
  volumeTiers: Record<string, CmsCountryCoverageTier>;
}

const TIER_RANK: Record<CmsCountryCoverageTier, number> = {
  no_record_identified: 0,
  identified: 1,
  research_underway: 2,
  research_completed: 3,
  published_content_available: 4,
};

function maxTier(a: CmsCountryCoverageTier, b: CmsCountryCoverageTier): CmsCountryCoverageTier {
  return TIER_RANK[a] >= TIER_RANK[b] ? a : b;
}

function tierFromResearchRecord(rec: CmsResearchRecord): CmsCountryCoverageTier {
  const st = normalizeResearchStatus(rec.status);
  if (st === 'published') return 'published_content_available';
  if (
    st === 'dossier_completed' ||
    st === 'article_draft_required' ||
    st === 'article_drafted' ||
    st === 'academic_review' ||
    st === 'cultural_review_required' ||
    st === 'editorial_approval'
  ) {
    return 'research_completed';
  }
  if (st === 'source_discovery' || st === 'research_in_progress' || st === 'needs_revision') {
    return 'research_underway';
  }
  if (st === 'identified' || st === 'pending_research') {
    return 'identified';
  }
  return 'identified';
}

function tierFromCountryProgramStatus(
  status: CmsCountryResearchProgramStatus
): CmsCountryCoverageTier {
  switch (status) {
    case 'published_content_available':
      return 'published_content_available';
    case 'dossier_completed':
    case 'article_drafting':
      return 'research_completed';
    case 'research_in_progress':
    case 'further_research_required':
      return 'research_underway';
    case 'identified':
      return 'identified';
    default:
      return 'no_record_identified';
  }
}

export interface GlobalCountryCoverageMatrix {
  rows: CountryVolumeCoverageRow[];
  summaryCounts: Record<CmsCountryCoverageTier, number>;
  volumeSummaryCounts: Record<string, Record<CmsCountryCoverageTier, number>>;
}

export function computeGlobalCountryCoverageMatrix(params: {
  researchRecords: CmsResearchRecord[];
  articles: CmsArticleRecord[];
  countryOverrides: Record<string, CmsCountryMetadataOverride>;
  countryDossiers?: Record<string, CmsCountryResearchDossier>;
}): GlobalCountryCoverageMatrix {
  const { researchRecords, articles, countryOverrides, countryDossiers = {} } = params;
  const volumeIds = ARTOPEDIA_VOLUMES_CORE.map((v) => v.id);

  // Pre-index records by country
  const recsByCountry = new Map<string, CmsResearchRecord[]>();
  for (const rec of researchRecords) {
    for (const link of rec.countryLinks || []) {
      const arr = recsByCountry.get(link.countryId) || [];
      arr.push(rec);
      recsByCountry.set(link.countryId, arr);
    }
  }

  // Pre-index published/in-flight articles by country
  const artsByCountry = new Map<string, CmsArticleRecord[]>();
  for (const art of articles) {
    for (const cid of art.countryIds || []) {
      const arr = artsByCountry.get(cid) || [];
      arr.push(art);
      artsByCountry.set(cid, arr);
    }
  }

  const summaryCounts: Record<CmsCountryCoverageTier, number> = {
    no_record_identified: 0,
    identified: 0,
    research_underway: 0,
    research_completed: 0,
    published_content_available: 0,
  };

  const volumeSummaryCounts: Record<string, Record<CmsCountryCoverageTier, number>> = {};
  for (const vid of volumeIds) {
    volumeSummaryCounts[vid] = {
      no_record_identified: 0,
      identified: 0,
      research_underway: 0,
      research_completed: 0,
      published_content_available: 0,
    };
  }

  const rows: CountryVolumeCoverageRow[] = ARTOPEDIA_COUNTRIES.map((country) => {
    const ov = countryOverrides[country.id];
    const dossier = countryDossiers[country.id];
    const countryRecs = recsByCountry.get(country.id) || [];
    const countryArts = artsByCountry.get(country.id) || [];
    const macroRegion = getCountryMacroRegion(country);
    const batchGroup = getBatchGroupForMacroRegion(macroRegion);

    const volumeTiers: Record<string, CmsCountryCoverageTier> = {};
    for (const vid of volumeIds) {
      volumeTiers[vid] = 'no_record_identified';
    }

    let overallTier: CmsCountryCoverageTier = 'no_record_identified';

    // Country metadata override status
    if (ov) {
      if (ov.researchStatus === 'verified') {
        overallTier = maxTier(overallTier, 'research_completed');
      } else if (ov.researchStatus === 'in_progress' || ov.researchStatus === 'under_review') {
        overallTier = maxTier(overallTier, 'research_underway');
      } else if ((ov.associations || []).length > 0) {
        overallTier = maxTier(overallTier, 'identified');
      }
    }

    // Structured Country Research Dossier status & volume scope
    if (dossier) {
      overallTier = maxTier(overallTier, tierFromCountryProgramStatus(dossier.researchStatus));
      for (const vid of volumeIds) {
        const scope = dossier.sectionDDisciplines?.[vid];
        if (scope) {
          if (scope.publishedArticleIds.length > 0) {
            volumeTiers[vid] = maxTier(volumeTiers[vid], 'published_content_available');
          } else if (scope.relevance === 'documented') {
            volumeTiers[vid] = maxTier(volumeTiers[vid], 'research_completed');
          } else if (scope.identifiedTopics.length > 0 || scope.articlePlanIds.length > 0) {
            volumeTiers[vid] = maxTier(volumeTiers[vid], 'identified');
          }
        }
      }
    }

    // Inventory records linked to this country
    for (const rec of countryRecs) {
      const rTier = tierFromResearchRecord(rec);
      overallTier = maxTier(overallTier, rTier);
      const vols = rec.volumeIds?.length ? rec.volumeIds : [rec.primaryVolumeId];
      for (const vid of vols) {
        if (volumeTiers[vid]) {
          volumeTiers[vid] = maxTier(volumeTiers[vid], rTier);
        }
      }
    }

    // Articles linked to this country
    let publishedArticleCount = 0;
    for (const art of countryArts) {
      let aTier: CmsCountryCoverageTier = 'research_underway';
      if (art.workflowStage === 'published') {
        aTier = 'published_content_available';
        publishedArticleCount++;
      } else if (art.workflowStage === 'approved') {
        aTier = 'research_completed';
      }
      overallTier = maxTier(overallTier, aTier);
      if (volumeTiers[art.volumeId]) {
        volumeTiers[art.volumeId] = maxTier(volumeTiers[art.volumeId], aTier);
      }
    }

    summaryCounts[overallTier]++;
    for (const vid of volumeIds) {
      const vt = volumeTiers[vid];
      volumeSummaryCounts[vid][vt]++;
    }

    return {
      countryId: country.id,
      commonName: country.commonName,
      iso2: country.iso2,
      iso3: country.iso3,
      unRegion: country.unRegion,
      macroRegion,
      batchGroup,
      subregion: country.subregion,
      overallTier,
      programStatus: dossier?.researchStatus || 'not_started',
      linkedRecordCount: countryRecs.length,
      publishedArticleCount,
      associationCount: ov?.associations?.length || 0,
      traditionCount: dossier?.traditionEntries?.length || 0,
      volumeTiers,
    };
  });

  return {
    rows,
    summaryCounts,
    volumeSummaryCounts,
  };
}
