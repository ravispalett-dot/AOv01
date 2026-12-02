import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CORE,
} from '../../../data/artopediaVolumesCore';
import {
  ALL_DISCIPLINE_RECORDS,
  getArtopediaDisciplinePath,
  type DisciplineRecord,
  type TraditionScope,
} from '../../../data/artopediaClassification';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
} from '../../../data/artopediaCountries';
import {
  buildAbsoluteUrl,
  buildArtopediaJsonLd,
  buildCmsArticleSeo,
  buildCountriesDirectorySeo,
  buildCountryOrTerritorySeo,
  buildDisciplineSeo,
  buildGlossarySeo,
  buildHomepageSeo,
  buildVolumeSeo,
  resolveArticleSeoPageType,
  resolveDisciplineSeoPageType,
} from '../../../data/artopediaSeoEngine';
import {
  CMS_SEO_PAGE_TYPE_LABELS,
  roleHasPermission,
  type CmsBootstrapPayload,
  type CmsSeoAuditReport,
  type CmsSeoIndexingStatus,
  type CmsSeoMetadataRecord,
  type CmsSeoOverride,
  type CmsSeoPageType,
} from '../../../types/artopediaCmsTypes';
import { artopediaCmsApi } from '../../../services/artopediaCmsApi';
import type { UnifiedDisciplineRecord, UnifiedVolumeRecord } from './cmsMergeHelpers';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileCode2,
  Globe,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  cmsState: CmsBootstrapPayload;
  volumes: UnifiedVolumeRecord[];
  disciplines: UnifiedDisciplineRecord[];
  onMutated: (message: string) => Promise<void>;
  onError: (message: string) => void;
}

interface SeoDirectoryItem {
  entityKey: string;
  label: string;
  subtitle: string;
  contentType: CmsSeoPageType;
  meta: CmsSeoMetadataRecord;
  policyLocked: boolean;
  extraJsonLd?: {
    articleIdentifier?: string;
    versionNumber?: string;
    volumeTitle?: string;
    countryCode?: string;
  };
}

export const CmsSeoDiscoverability: React.FC<Props> = ({
  cmsState,
  volumes,
  disciplines,
  onMutated,
  onError,
}) => {
  const actor = cmsState.currentUser;
  const canManageSeo = roleHasPermission(actor.role, 'manage_seo');

  const [auditReport, setAuditReport] = useState<CmsSeoAuditReport | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [busy, setBusy] = useState(false);

  // Sitemap / Robots inline XML inspector
  const [previewEndpoint, setPreviewEndpoint] = useState<string | null>(null);
  const [previewContent, setPreviewContent] = useState<string>('');
  const [loadingEndpoint, setLoadingEndpoint] = useState(false);

  // 12-page-type filter & search
  const [typeFilter, setTypeFilter] = useState<'all' | CmsSeoPageType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityKey, setSelectedEntityKey] = useState<string>('homepage');
  const [inspectorView, setInspectorView] = useState<'editor' | 'jsonld'>('editor');

  // Manual override form state
  const [formState, setFormState] = useState<{
    seoTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    primaryKeyword: string;
    secondaryKeywordsText: string;
    authorOrResearcher: string;
    featuredImage: string;
    imageAltText: string;
    indexingStatusOverride: 'auto' | CmsSeoIndexingStatus;
  }>({
    seoTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    primaryKeyword: '',
    secondaryKeywordsText: '',
    authorOrResearcher: '',
    featuredImage: '',
    imageAltText: '',
    indexingStatusOverride: 'auto',
  });

  // Optional custom Institution / Artist-Master SEO entry creator
  const [customEntityModalOpen, setCustomEntityModalOpen] = useState(false);
  const [customEntityType, setCustomEntityType] = useState<
    'institution_art_school' | 'artist_master_profile'
  >('institution_art_school');
  const [customEntitySlug, setCustomEntitySlug] = useState('');
  const [customEntityTitle, setCustomEntityTitle] = useState('');
  const [customEntityDesc, setCustomEntityDesc] = useState('');

  const loadAudit = useCallback(async () => {
    setLoadingAudit(true);
    try {
      const res = await artopediaCmsApi.getSeoAudit();
      setAuditReport(res.report);
    } catch (err: any) {
      onError(err?.message || 'Unable to load SEO audit and sitemap summary.');
    } finally {
      setLoadingAudit(false);
    }
  }, [onError]);

  useEffect(() => {
    void loadAudit();
  }, [loadAudit]);

  const overrideMap = useMemo(() => {
    const map = new Map<string, CmsSeoOverride>();
    for (const ov of cmsState.seoOverrides || []) {
      map.set(ov.entityKey, ov);
    }
    return map;
  }, [cmsState.seoOverrides]);

  const excludedSet = useMemo(
    () => new Set(cmsState.searchIndex.excludedRecordIds || []),
    [cmsState.searchIndex.excludedRecordIds]
  );

  const volumeById = useMemo(() => {
    const map = new Map<string, UnifiedVolumeRecord>();
    for (const v of volumes) map.set(v.id, v);
    return map;
  }, [volumes]);

  const contributorNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of cmsState.contributors) map.set(c.id, c.name);
    return map;
  }, [cmsState.contributors]);

  const mediaMap = useMemo(() => {
    const map = new Map<string, { url: string; altText: string }>();
    for (const m of cmsState.media) map.set(m.id, { url: m.url, altText: m.altText });
    return map;
  }, [cmsState.media]);

  // Build unified directory across all 12 page types
  const allSeoItems = useMemo<SeoDirectoryItem[]>(() => {
    const items: SeoDirectoryItem[] = [];

    // 1. Homepage
    items.push({
      entityKey: 'homepage',
      label: 'Artopedia — Global Encyclopedia Homepage',
      subtitle: ARTOPEDIA_BASE_PATH,
      contentType: 'homepage',
      meta: buildHomepageSeo(overrideMap.get('homepage')),
      policyLocked: false,
    });

    // 2. Glossary
    items.push({
      entityKey: 'glossary',
      label: 'Glossary of Global Art Terms & Traditions',
      subtitle: `${ARTOPEDIA_BASE_PATH}/glossary`,
      contentType: 'glossary',
      meta: buildGlossarySeo(0, overrideMap.get('glossary')),
      policyLocked: false,
    });

    // 3. Countries Directory
    items.push({
      entityKey: 'countries-directory',
      label: 'World Art Traditions Directory (195 States)',
      subtitle: `${ARTOPEDIA_BASE_PATH}/countries`,
      contentType: 'country_profile',
      meta: buildCountriesDirectorySeo(overrideMap.get('countries-directory')),
      policyLocked: false,
    });

    // 4. Volumes (15 core + any custom)
    for (const vol of volumes) {
      const core = ARTOPEDIA_VOLUMES_CORE.find((c) => c.id === vol.id);
      const volCoreObj = core || {
        id: vol.id,
        order: vol.order,
        romanNumeral: vol.romanNumeral,
        volumeNumber: `Volume ${vol.romanNumeral}`,
        title: vol.title,
        shortTitle: vol.title,
        slug: vol.slug,
        routePath: `${ARTOPEDIA_BASE_PATH}/${vol.slug}`,
        icon: 'layers' as const,
        family: vol.family,
        description: vol.description,
        shortIntro: vol.description,
        academicIntroduction: vol.academicIntroduction,
        aboutVolume: vol.description,
        scopeNote: vol.scopeNote,
        knowledgeAreas: [],
        imageAlt: `${vol.title} encyclopedia volume cover`,
        imageCaption: vol.title,
        disciplines: [],
        publicationStatus: 'Editorial Directory Open' as const,
        relatedVolumeIds: [],
        seoTitle: `${vol.title} — Artopedia`,
        seoDescription: vol.description,
      };
      const entityKey = `volume:${vol.id}`;
      const locked =
        excludedSet.has(vol.id) || vol.archived || vol.visibility !== 'public';
      const meta = buildVolumeSeo(
        volCoreObj,
        {
          title: vol.title,
          description: vol.description,
          visibility: vol.visibility,
          archived: vol.archived,
          coverImageUrl: vol.coverImageUrl,
          updatedAt: vol.updatedAt,
        },
        excludedSet.has(vol.id),
        overrideMap.get(entityKey)
      );
      items.push({
        entityKey,
        label: `Vol. ${vol.romanNumeral} — ${vol.title}`,
        subtitle: meta.canonicalUrl,
        contentType: 'volume',
        meta,
        policyLocked: locked,
        extraJsonLd: { volumeTitle: vol.title },
      });
    }

    // 5. Disciplines, Sub-disciplines, Art Forms, Styles & Traditions
    const staticDiscMap = new Map(ALL_DISCIPLINE_RECORDS.map((d) => [d.id, d]));
    for (const d of disciplines) {
      const vol = volumeById.get(d.primaryVolumeId);
      const volPublic =
        Boolean(vol) &&
        !excludedSet.has(vol!.id) &&
        !vol!.archived &&
        vol!.visibility === 'public';
      const baseStatic = staticDiscMap.get(d.id);
      const discRecord: DisciplineRecord = baseStatic || {
        id: d.id,
        code: d.code,
        slug: d.slug,
        title: d.title,
        level: d.level,
        entityKind: d.entityKind,
        parentId: d.parentId,
        primaryVolumeId: d.primaryVolumeId,
        primaryVolumeSlug: vol?.slug || 'visual-fine-arts',
        relatedVolumeIds: d.relatedVolumeIds,
        relatedDisciplineIds: [],
        introduction: d.introduction,
        scopeDefinition: d.scopeDefinition,
        alternativeNames: d.alternativeNames,
        traditions: d.traditions as TraditionScope[],
        countryAssociations: [],
        relatedTechniques: [],
        relatedEncyclopediaSubjects: [],
        researchStatus: d.researchStatus,
      };
      const entityKey = `discipline:${d.id}`;
      const locked =
        excludedSet.has(d.id) || !volPublic || d.status !== 'active';
      const meta = buildDisciplineSeo(
        discRecord,
        vol?.title || 'Artopedia',
        volPublic,
        {
          title: d.title,
          introduction: d.introduction,
          status: d.status,
          level: d.level,
          entityKind: d.entityKind,
          updatedAt: d.updatedAt,
        },
        excludedSet.has(d.id),
        overrideMap.get(entityKey)
      );
      items.push({
        entityKey,
        label: `[${d.level}] ${d.title}`,
        subtitle: getArtopediaDisciplinePath(discRecord.primaryVolumeSlug, discRecord.slug),
        contentType: resolveDisciplineSeoPageType(d.level, d.entityKind),
        meta,
        policyLocked: locked,
        extraJsonLd: { volumeTitle: vol?.title },
      });
    }

    // 6. Academic Articles, Cultural Traditions & Artist Master Profiles from CMS
    for (const art of cmsState.articles) {
      const vol = volumeById.get(art.volumeId);
      const authorNames = art.authorIds
        .map((id) => contributorNameMap.get(id) || id)
        .filter(Boolean);
      const firstMedia = art.mediaIds[0] ? mediaMap.get(art.mediaIds[0]) : undefined;
      const entityKey = `article:${art.id}`;
      const locked = excludedSet.has(art.id) || art.workflowStage !== 'published';
      const meta = buildCmsArticleSeo(
        art,
        vol?.title || 'Artopedia',
        authorNames,
        firstMedia?.url || '',
        firstMedia?.altText || '',
        excludedSet.has(art.id),
        overrideMap.get(entityKey)
      );
      items.push({
        entityKey,
        label: art.title,
        subtitle: `${meta.canonicalUrl} · ${art.workflowStage}`,
        contentType: resolveArticleSeoPageType(art.articleType),
        meta,
        policyLocked: locked,
        extraJsonLd: {
          articleIdentifier: art.id,
          versionNumber: art.versionNumber,
          volumeTitle: vol?.title,
        },
      });
    }

    // 7. Country & Territory Profiles
    for (const country of ARTOPEDIA_COUNTRIES) {
      const entityKey = `country:${country.id}`;
      const locked = excludedSet.has(country.id);
      const meta = buildCountryOrTerritorySeo(
        country,
        true,
        cmsState.countryOverrides[country.id],
        locked,
        overrideMap.get(entityKey)
      );
      items.push({
        entityKey,
        label: `${country.commonName} (${country.iso2})`,
        subtitle: country.profileUrl,
        contentType: 'country_profile',
        meta,
        policyLocked: locked,
        extraJsonLd: { countryCode: country.iso2 },
      });
    }

    for (const terr of ARTOPEDIA_GEOGRAPHIC_ENTITIES) {
      const entityKey = `territory:${terr.id}`;
      const locked = excludedSet.has(terr.id);
      const meta = buildCountryOrTerritorySeo(
        terr,
        false,
        cmsState.countryOverrides[terr.id],
        locked,
        overrideMap.get(entityKey)
      );
      items.push({
        entityKey,
        label: `${terr.commonName} (${terr.statusLabel})`,
        subtitle: terr.profileUrl,
        contentType: 'country_profile',
        meta,
        policyLocked: locked,
        extraJsonLd: { countryCode: terr.iso2 },
      });
    }

    // 8. Standalone institution_art_school / artist_master_profile overrides
    for (const ov of cmsState.seoOverrides || []) {
      if (items.some((it) => it.entityKey === ov.entityKey)) continue;
      if (
        ov.contentType === 'institution_art_school' ||
        ov.contentType === 'artist_master_profile'
      ) {
        const indexingStatus: CmsSeoIndexingStatus =
          ov.indexingStatusOverride === 'noindex' ? 'noindex' : 'index';
        const fallbackPath =
          ov.contentType === 'institution_art_school'
            ? `/academia`
            : `${ARTOPEDIA_BASE_PATH}/search`;
        const meta: CmsSeoMetadataRecord = {
          entityKey: ov.entityKey,
          seoTitle: ov.seoTitle || `${ov.entityKey} — Artopedia`,
          metaDescription:
            ov.metaDescription ||
            'Authoritative profile record managed through ArtistOcean Artopedia SEO.',
          canonicalUrl: ov.canonicalUrl || fallbackPath,
          primaryKeyword: ov.primaryKeyword || '',
          secondaryKeywords: ov.secondaryKeywords || [],
          contentType: ov.contentType,
          authorOrResearcher: ov.authorOrResearcher || 'ArtistOcean Artopedia Editorial Desk',
          lastUpdatedDate: ov.updatedAt.slice(0, 10),
          publicationDate: ov.updatedAt.slice(0, 10),
          featuredImage: ov.featuredImage || '',
          imageAltText: ov.imageAltText || '',
          indexingStatus,
          robotsDirective: indexingStatus === 'index' ? 'index, follow' : 'noindex, nofollow',
          indexingReason:
            indexingStatus === 'index'
              ? 'Public institutional or practitioner record cleared for search indexing.'
              : 'Manually marked noindex by authorised editor.',
          isOverridden: true,
        };
        items.push({
          entityKey: ov.entityKey,
          label: ov.seoTitle || ov.entityKey,
          subtitle: meta.canonicalUrl,
          contentType: ov.contentType,
          meta,
          policyLocked: false,
        });
      }
    }

    return items;
  }, [
    volumes,
    disciplines,
    cmsState.articles,
    cmsState.countryOverrides,
    cmsState.seoOverrides,
    overrideMap,
    excludedSet,
    volumeById,
    contributorNameMap,
    mediaMap,
  ]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allSeoItems.filter((item) => {
      if (typeFilter !== 'all' && item.contentType !== typeFilter) return false;
      if (q) {
        const hay =
          `${item.entityKey} ${item.label} ${item.subtitle} ${item.meta.seoTitle} ${item.meta.primaryKeyword}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allSeoItems, typeFilter, searchQuery]);

  const selectedItem = useMemo(
    () =>
      allSeoItems.find((i) => i.entityKey === selectedEntityKey) ||
      filteredItems[0] ||
      allSeoItems[0] ||
      null,
    [allSeoItems, filteredItems, selectedEntityKey]
  );

  // Sync form inputs when selectedItem or its server override changes
  useEffect(() => {
    if (!selectedItem) return;
    const ov = overrideMap.get(selectedItem.entityKey);
    setFormState({
      seoTitle: ov?.seoTitle || '',
      metaDescription: ov?.metaDescription || '',
      canonicalUrl: ov?.canonicalUrl || '',
      primaryKeyword: ov?.primaryKeyword || '',
      secondaryKeywordsText: (ov?.secondaryKeywords || []).join(', '),
      authorOrResearcher: ov?.authorOrResearcher || '',
      featuredImage: ov?.featuredImage || '',
      imageAltText: ov?.imageAltText || '',
      indexingStatusOverride: ov?.indexingStatusOverride || 'auto',
    });
  }, [selectedItem, overrideMap]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://artistocean.com';

  const previewJsonLd = useMemo(() => {
    if (!selectedItem) return null;
    return buildArtopediaJsonLd(selectedItem.meta, origin, selectedItem.extraJsonLd);
  }, [selectedItem, origin]);

  const handleFetchEndpointPreview = async (endpointPath: string) => {
    setPreviewEndpoint(endpointPath);
    setLoadingEndpoint(true);
    try {
      const res = await fetch(endpointPath, { credentials: 'include' });
      const text = await res.text();
      setPreviewContent(text);
    } catch {
      setPreviewContent('Unable to fetch endpoint output from server.');
    } finally {
      setLoadingEndpoint(false);
    }
  };

  const handleSaveOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;
    try {
      setBusy(true);
      await artopediaCmsApi.saveSeoOverride({
        entityKey: selectedItem.entityKey,
        contentType: selectedItem.contentType,
        seoTitle: formState.seoTitle.trim() || undefined,
        metaDescription: formState.metaDescription.trim() || undefined,
        canonicalUrl: formState.canonicalUrl.trim() || undefined,
        primaryKeyword: formState.primaryKeyword.trim() || undefined,
        secondaryKeywords: formState.secondaryKeywordsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        authorOrResearcher: formState.authorOrResearcher.trim() || undefined,
        featuredImage: formState.featuredImage.trim() || undefined,
        imageAltText: formState.imageAltText.trim() || undefined,
        indexingStatusOverride: selectedItem.policyLocked
          ? 'noindex'
          : formState.indexingStatusOverride,
      });
      await onMutated(`Saved SEO metadata override for "${selectedItem.label}".`);
      await loadAudit();
    } catch (err: any) {
      onError(err?.message || 'Failed to save SEO metadata override.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetOverride = async () => {
    if (!selectedItem) return;
    try {
      setBusy(true);
      await artopediaCmsApi.resetSeoOverride(
        selectedItem.entityKey,
        selectedItem.contentType
      );
      await onMutated(
        `Reset "${selectedItem.label}" to automatic database-driven SEO generation.`
      );
      await loadAudit();
    } catch (err: any) {
      onError(err?.message || 'Failed to reset SEO override.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCustomProfileSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = customEntitySlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!cleanSlug || !customEntityTitle.trim()) {
      onError('Slug and SEO Title are required for institutional or practitioner entries.');
      return;
    }
    const entityKey = `${customEntityType}:${cleanSlug}`;
    try {
      setBusy(true);
      await artopediaCmsApi.saveSeoOverride({
        entityKey,
        contentType: customEntityType,
        seoTitle: customEntityTitle.trim(),
        metaDescription: customEntityDesc.trim() || undefined,
        canonicalUrl:
          customEntityType === 'institution_art_school'
            ? `/academia`
            : `/art-encyclopedia`,
        indexingStatusOverride: 'index',
      });
      setCustomEntityModalOpen(false);
      setCustomEntitySlug('');
      setCustomEntityTitle('');
      setCustomEntityDesc('');
      setTypeFilter(customEntityType);
      setSelectedEntityKey(entityKey);
      await onMutated(`Created SEO metadata entry "${entityKey}".`);
      await loadAudit();
    } catch (err: any) {
      onError(err?.message || 'Failed to create SEO profile entry.');
    } finally {
      setBusy(false);
    }
  };

  const effectiveTitle = formState.seoTitle.trim() || selectedItem?.meta.seoTitle || '';
  const effectiveDesc =
    formState.metaDescription.trim() || selectedItem?.meta.metaDescription || '';
  const effectiveCanonical =
    formState.canonicalUrl.trim() || selectedItem?.meta.canonicalUrl || ARTOPEDIA_BASE_PATH;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            SEO &amp; Global Discoverability Management
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Centralised metadata governance across all 12 Artopedia page types, XML sitemaps,
            crawler indexing gates, OpenGraph share previews, and Schema.org JSON-LD.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canManageSeo && (
            <button
              type="button"
              onClick={() => setCustomEntityModalOpen((prev) => !prev)}
              className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 whitespace-nowrap cursor-pointer"
            >
              + Institution / Master SEO
            </button>
          )}
          <button
            type="button"
            disabled={loadingAudit}
            onClick={() => void loadAudit()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
            <span>Refresh SEO Audit</span>
          </button>
        </div>
      </div>

      {/* Optional Institution / Master Profile SEO Entry Creator */}
      {customEntityModalOpen && canManageSeo && (
        <form
          onSubmit={handleCreateCustomProfileSeo}
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Register Institution / Art School or Artist Master SEO Entry
            </h3>
            <button
              type="button"
              onClick={() => setCustomEntityModalOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Page Type *</label>
              <select
                value={customEntityType}
                onChange={(e) =>
                  setCustomEntityType(
                    e.target.value as 'institution_art_school' | 'artist_master_profile'
                  )
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="institution_art_school">Institution &amp; Art School Page</option>
                <option value="artist_master_profile">Artist &amp; Master Profile</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Identifier Slug *
              </label>
              <input
                type="text"
                required
                value={customEntitySlug}
                onChange={(e) => setCustomEntitySlug(e.target.value)}
                placeholder="e.g. kalakshetra-foundation"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">SEO Title *</label>
              <input
                type="text"
                required
                value={customEntityTitle}
                onChange={(e) => setCustomEntityTitle(e.target.value)}
                placeholder="e.g. Kalakshetra Foundation — Artopedia"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Meta Description
            </label>
            <input
              type="text"
              value={customEntityDesc}
              onChange={(e) => setCustomEntityDesc(e.target.value)}
              placeholder="Concise 120–160 character academic overview…"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
            >
              Create SEO Entry
            </button>
          </div>
        </form>
      )}

      {/* Top KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Total Indexable URLs</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {auditReport ? auditReport.indexableCounts.totalIndexable.toLocaleString() : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {auditReport
              ? `${auditReport.indexableCounts.countries} countries & territories · ${auditReport.indexableCounts.corePages} core`
              : 'Loading sitemap index…'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Indexable Academic Articles</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {auditReport ? auditReport.indexableCounts.articles.toLocaleString() : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {auditReport
              ? `${auditReport.protectedNoindexCounts.draftAndInReviewArticles} drafts/review locked noindex`
              : 'Only published essays indexed'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Volumes &amp; Disciplines</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {auditReport
              ? `${auditReport.indexableCounts.volumes} / ${auditReport.indexableCounts.disciplines}`
              : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {auditReport
              ? `${auditReport.protectedNoindexCounts.editorialOnlyOrArchivedVolumes} non-public volumes excluded`
              : 'Published hierarchy'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Protected Private / Noindex</div>
          <div className="text-2xl font-bold text-[#0B1E38] tabular-nums mt-1">
            {auditReport
              ? (
                  auditReport.protectedNoindexCounts.draftAndInReviewArticles +
                  auditReport.protectedNoindexCounts.privateResearchRecords +
                  auditReport.protectedNoindexCounts.adminAndUtilityRoutes
                ).toLocaleString()
              : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1 tabular-nums">
            {auditReport
              ? `${auditReport.protectedNoindexCounts.privateResearchRecords} research dossiers shielded`
              : 'Crawler boundary enforced'}
          </div>
        </div>
      </div>

      {/* Modular XML Sitemaps & Robots.txt Panel */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-4 w-4 text-[#0B1E38]" />
            <h3 className="text-sm font-bold text-slate-900">
              Modular XML Sitemaps &amp; Crawler Directives
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleFetchEndpointPreview('/robots.txt')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Inspect /robots.txt</span>
            </button>
            <button
              type="button"
              onClick={() => void handleFetchEndpointPreview('/sitemap.xml')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>Inspect /sitemap.xml Index</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(auditReport?.sitemaps || []).map((sm) => (
            <div
              key={sm.path}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold text-slate-900 truncate">{sm.label}</div>
                <div className="text-xs font-mono text-slate-500 truncate">{sm.path}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  {sm.urlCount.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => void handleFetchEndpointPreview(sm.path)}
                  className="text-xs font-semibold text-[#0A2566] hover:underline cursor-pointer"
                >
                  Preview
                </button>
              </div>
            </div>
          ))}
        </div>

        {previewEndpoint && (
          <div className="rounded-lg border border-slate-200 bg-slate-900 text-slate-100 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-slate-200">{previewEndpoint}</span>
              <div className="flex items-center gap-3">
                <a
                  href={previewEndpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white underline"
                >
                  <span>Open Raw</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewEndpoint(null);
                    setPreviewContent('');
                  }}
                  className="text-slate-300 hover:text-white font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
            <pre className="text-xs font-mono leading-relaxed overflow-x-auto max-h-64 whitespace-pre-wrap text-slate-200">
              {loadingEndpoint ? 'Fetching live server payload…' : previewContent.slice(0, 12000)}
            </pre>
          </div>
        )}
      </div>

      {/* Quality Diagnostics */}
      {auditReport && auditReport.diagnostics.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">
                SEO Quality &amp; Metadata Diagnostics ({auditReport.diagnostics.length})
              </h3>
            </div>
            <span className="text-xs text-slate-500">
              Flags duplicate titles, missing alt text, or length anomalies
            </span>
          </div>
          <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
            {auditReport.diagnostics.slice(0, 40).map((diag, idx) => (
              <div
                key={`${diag.code}-${diag.entityKey}-${idx}`}
                className="px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <span
                    className={`font-mono font-semibold mr-2 ${
                      diag.severity === 'error' ? 'text-red-700' : 'text-amber-700'
                    }`}
                  >
                    {diag.code}
                  </span>
                  <span className="font-mono text-slate-500 mr-2">{diag.entityKey}</span>
                  <span className="text-slate-700">{diag.message}</span>
                </div>
                {allSeoItems.some((it) => it.entityKey === diag.entityKey) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTypeFilter('all');
                      setSelectedEntityKey(diag.entityKey);
                    }}
                    className="text-xs font-semibold text-[#0A2566] hover:underline shrink-0 cursor-pointer"
                  >
                    Inspect Record
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Workspace: 12-Page-Type Directory + Metadata & Social / Schema Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="p-4 border-b border-slate-200 space-y-3 bg-slate-50">
            <div className="text-xs font-bold text-slate-900">
              All 12 SEO Page Types ({filteredItems.length.toLocaleString()})
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by title, keyword, slug, or ID…"
                className="w-full rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | CmsSeoPageType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
            >
              <option value="all">All 12 Page Types</option>
              {(Object.keys(CMS_SEO_PAGE_TYPE_LABELS) as CmsSeoPageType[]).map((k) => (
                <option key={k} value={k}>
                  {CMS_SEO_PAGE_TYPE_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
            {filteredItems.slice(0, 120).map((item) => {
              const active = selectedItem?.entityKey === item.entityKey;
              return (
                <button
                  key={item.entityKey}
                  type="button"
                  onClick={() => setSelectedEntityKey(item.entityKey)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    active ? 'bg-slate-100 border-l-4 border-[#0B1E38]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">
                      {item.label}
                    </span>
                    <span
                      className={`text-xs font-mono shrink-0 ${
                        item.meta.indexingStatus === 'index'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {item.meta.indexingStatus}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5">{item.subtitle}</div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                    <span>{CMS_SEO_PAGE_TYPE_LABELS[item.contentType]}</span>
                    {item.meta.isOverridden && (
                      <>
                        <span>·</span>
                        <span className="text-[#0A2566] font-semibold">Custom Override</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
            {filteredItems.length > 120 && (
              <div className="px-4 py-2.5 text-xs text-slate-500 bg-slate-50">
                Showing first 120 of {filteredItems.length.toLocaleString()} records. Narrow by page
                type or search term.
              </div>
            )}
            {filteredItems.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-500">
                No records match the current filter.
              </div>
            )}
          </div>
        </div>

        {/* Right Detail / Editor */}
        {selectedItem && (
          <div className="lg:col-span-7 space-y-5">
            {/* Gate & View Switcher */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 font-mono">
                    {selectedItem.entityKey} · {CMS_SEO_PAGE_TYPE_LABELS[selectedItem.contentType]}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5 truncate">
                    {selectedItem.label}
                  </h3>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setInspectorView('editor')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                      inspectorView === 'editor' ? 'bg-white text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    Metadata &amp; Previews
                  </button>
                  <button
                    type="button"
                    onClick={() => setInspectorView('jsonld')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                      inspectorView === 'jsonld' ? 'bg-white text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Schema.org JSON-LD</span>
                  </button>
                </div>
              </div>

              {/* Indexing Policy Gate Callout */}
              <div
                className={`rounded-lg border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
                  selectedItem.meta.indexingStatus === 'index'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                {selectedItem.meta.indexingStatus === 'index' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold">
                    Robots Policy: <span className="font-mono">{selectedItem.meta.robotsDirective}</span>
                  </div>
                  <div className="mt-0.5">{selectedItem.meta.indexingReason}</div>
                </div>
              </div>

              {inspectorView === 'jsonld' ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Generated Schema.org Structured Data Graph
                  </div>
                  <pre className="rounded-lg border border-slate-200 bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto max-h-96">
                    {previewJsonLd
                      ? JSON.stringify(previewJsonLd, null, 2)
                      : '// No public Schema.org JSON-LD emitted while robots directive is noindex.'}
                  </pre>
                </div>
              ) : (
                <>
                  {/* Live Google Search Snippet & OpenGraph Card Preview */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-500">
                        Search Engine Snippet Preview
                      </div>
                      <div className="text-xs text-emerald-800 font-mono truncate">
                        {buildAbsoluteUrl(origin, effectiveCanonical)}
                      </div>
                      <div className="text-sm font-semibold text-[#0A2566] leading-snug">
                        {effectiveTitle}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{effectiveDesc}</p>
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Share2 className="h-3.5 w-3.5" />
                        <span>OpenGraph &amp; Social Share Preview</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900 leading-snug">
                        {effectiveTitle}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                        {effectiveDesc}
                      </p>
                      <div className="text-xs text-slate-500 pt-1">
                        Author: {formState.authorOrResearcher || selectedItem.meta.authorOrResearcher} ·
                        Updated {selectedItem.meta.lastUpdatedDate}
                      </div>
                    </div>
                  </div>

                  {/* Manual SEO Override Form */}
                  <form onSubmit={handleSaveOverride} className="space-y-4 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900">
                        Centralised SEO Override Fields (Leave blank to use automatic database values)
                      </h4>
                      {selectedItem.meta.isOverridden && canManageSeo && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleResetOverride()}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-red-700 cursor-pointer"
                        >
                          <RotateCcw className="h-3 w-3" />
                          <span>Reset to Auto</span>
                        </button>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">SEO Title</label>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {effectiveTitle.length} chars (target 30–60)
                        </span>
                      </div>
                      <input
                        type="text"
                        disabled={!canManageSeo}
                        value={formState.seoTitle}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, seoTitle: e.target.value }))
                        }
                        placeholder={selectedItem.meta.seoTitle}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">
                          Meta Description
                        </label>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {effectiveDesc.length} chars (target 120–160)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        disabled={!canManageSeo}
                        value={formState.metaDescription}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, metaDescription: e.target.value }))
                        }
                        placeholder={selectedItem.meta.metaDescription}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Canonical URL Path
                        </label>
                        <input
                          type="text"
                          disabled={!canManageSeo}
                          value={formState.canonicalUrl}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, canonicalUrl: e.target.value }))
                          }
                          placeholder={selectedItem.meta.canonicalUrl}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Indexing Status Policy
                        </label>
                        <select
                          disabled={!canManageSeo || selectedItem.policyLocked}
                          value={
                            selectedItem.policyLocked
                              ? 'noindex'
                              : formState.indexingStatusOverride
                          }
                          onChange={(e) =>
                            setFormState((s) => ({
                              ...s,
                              indexingStatusOverride: e.target.value as
                                | 'auto'
                                | CmsSeoIndexingStatus,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs disabled:bg-slate-100"
                        >
                          {!selectedItem.policyLocked && (
                            <>
                              <option value="auto">Automatic Policy ({selectedItem.meta.indexingStatus})</option>
                              <option value="index">Allow Search Indexing (index, follow)</option>
                            </>
                          )}
                          <option value="noindex">Block Indexing (noindex, nofollow)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Primary Keyword
                        </label>
                        <input
                          type="text"
                          disabled={!canManageSeo}
                          value={formState.primaryKeyword}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, primaryKeyword: e.target.value }))
                          }
                          placeholder={selectedItem.meta.primaryKeyword}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Author / Contributing Researcher
                        </label>
                        <input
                          type="text"
                          disabled={!canManageSeo}
                          value={formState.authorOrResearcher}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, authorOrResearcher: e.target.value }))
                          }
                          placeholder={selectedItem.meta.authorOrResearcher}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Secondary Keywords (comma-separated)
                      </label>
                      <input
                        type="text"
                        disabled={!canManageSeo}
                        value={formState.secondaryKeywordsText}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, secondaryKeywordsText: e.target.value }))
                        }
                        placeholder={selectedItem.meta.secondaryKeywords.join(', ')}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Featured Image URL
                        </label>
                        <input
                          type="text"
                          disabled={!canManageSeo}
                          value={formState.featuredImage}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, featuredImage: e.target.value }))
                          }
                          placeholder={selectedItem.meta.featuredImage || '/api/artopedia/media/…'}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Image Alternative Text
                        </label>
                        <input
                          type="text"
                          disabled={!canManageSeo}
                          value={formState.imageAltText}
                          onChange={(e) =>
                            setFormState((s) => ({ ...s, imageAltText: e.target.value }))
                          }
                          placeholder={selectedItem.meta.imageAltText}
                          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-50"
                        />
                      </div>
                    </div>

                    {canManageSeo ? (
                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1E38] hover:bg-[#132F55] px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                        >
                          <Save className="h-3.5 w-3.5" />
                          <span>Save SEO Override</span>
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">
                        Read-only SEO view. Only Super Administrators, Editors-in-Chief, and Volume
                        Editors may modify SEO overrides.
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
