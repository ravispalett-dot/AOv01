/**
 * Server-side SEO, XML Sitemaps, Robots.txt, Crawler Meta Injection,
 * and CMS SEO Governance Service for Artopedia – Global Encyclopedia of Arts.
 */

import type { Request, Response } from 'express';
import {
  ARTOPEDIA_BASE_PATH,
  ARTOPEDIA_VOLUMES_CORE,
} from '../src/data/artopediaVolumesCore.ts';
import {
  ALL_DISCIPLINE_RECORDS,
  getArtopediaDisciplinePath,
} from '../src/data/artopediaClassification.ts';
import {
  ARTOPEDIA_COUNTRIES,
  ARTOPEDIA_COUNTRIES_BASE_PATH,
  ARTOPEDIA_GEOGRAPHIC_ENTITIES,
} from '../src/data/artopediaCountries.ts';
import {
  ARTOPEDIA_CONTRIBUTORS_BASE_PATH,
  ARTOPEDIA_GLOSSARY_BASE_PATH,
  ARTOPEDIA_SITE_NAME,
  buildAbsoluteUrl,
  buildCountriesDirectorySeo,
  buildCountryOrTerritorySeo,
  buildDisciplineSeo,
  buildGlossarySeo,
  buildHomepageSeo,
  buildVolumeSeo,
  buildCmsArticleSeo,
  resolveSeoForRequestPath,
  type ServerSeoResolveContext,
} from '../src/data/artopediaSeoEngine.ts';
import type {
  CmsArticleRecord,
  CmsContributor,
  CmsContributorProfile,
  CmsCountryMetadataOverride,
  CmsDisciplineOverride,
  CmsMediaAsset,
  CmsResearchRecord,
  CmsSearchIndexConfig,
  CmsSeoAuditReport,
  CmsSeoMetadataRecord,
  CmsSeoOverride,
  CmsVolumeOverride,
} from '../src/types/artopediaCmsTypes.ts';

export interface SeoReadableCmsStore {
  contributors: Record<string, Pick<CmsContributor, 'id' | 'name'>>;
  contributorProfiles?: Record<string, CmsContributorProfile>;
  volumes: Record<string, CmsVolumeOverride>;
  disciplines: Record<string, CmsDisciplineOverride>;
  countryOverrides: Record<string, CmsCountryMetadataOverride>;
  articles: Record<string, CmsArticleRecord>;
  media: Record<string, CmsMediaAsset>;
  searchIndex: CmsSearchIndexConfig;
  researchRecords: Record<string, CmsResearchRecord>;
  seoOverrides: Record<string, CmsSeoOverride>;
}

interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

export function resolveRequestOrigin(req: Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const proto = forwardedProto || req.protocol || 'https';
  const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
  const host = forwardedHost || req.get('host') || 'localhost:3000';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

function escapeXml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeHtmlText(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export function toSeoContext(store: SeoReadableCmsStore): ServerSeoResolveContext {
  return {
    volumes: store.volumes,
    disciplines: store.disciplines,
    countryOverrides: store.countryOverrides,
    articles: store.articles,
    seoOverrides: store.seoOverrides,
    excludedRecordIds: store.searchIndex.excludedRecordIds,
    contributors: store.contributors,
    contributorProfiles: store.contributorProfiles,
    media: store.media,
  };
}

function renderUrlSetXml(entries: SitemapUrlEntry[]): string {
  const urls = entries
    .map(
      (e) =>
        `  <url>\n` +
        `    <loc>${escapeXml(e.loc)}</loc>\n` +
        `    <lastmod>${escapeXml(e.lastmod)}</lastmod>\n` +
        `    <changefreq>${e.changefreq}</changefreq>\n` +
        `    <priority>${e.priority}</priority>\n` +
        `  </url>`
    )
    .join('\n');

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>`
  );
}

function renderSitemapIndexXml(
  origin: string,
  items: Array<{ path: string; lastmod: string }>
): string {
  const nodes = items
    .map(
      (item) =>
        `  <sitemap>\n` +
        `    <loc>${escapeXml(buildAbsoluteUrl(origin, item.path))}</loc>\n` +
        `    <lastmod>${escapeXml(item.lastmod)}</lastmod>\n` +
        `  </sitemap>`
    )
    .join('\n');

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${nodes}\n` +
    `</sitemapindex>`
  );
}

export function buildSitemapCollections(
  origin: string,
  store: SeoReadableCmsStore
): {
  core: SitemapUrlEntry[];
  volumes: SitemapUrlEntry[];
  disciplines: SitemapUrlEntry[];
  articles: SitemapUrlEntry[];
  countries: SitemapUrlEntry[];
} {
  const excluded = new Set(store.searchIndex.excludedRecordIds || []);
  const seoOverrides = store.seoOverrides || {};
  const todayIso = new Date().toISOString().slice(0, 10);

  // 1. Core Public Entry Pages
  const homeMeta = buildHomepageSeo(seoOverrides['homepage']);
  const countriesDirMeta = buildCountriesDirectorySeo(seoOverrides['countries-directory']);
  const glossaryMeta = buildGlossarySeo(0, seoOverrides['glossary']);

  const core: SitemapUrlEntry[] = [
    {
      loc: buildAbsoluteUrl(origin, '/'),
      lastmod: todayIso,
      changefreq: 'weekly',
      priority: '1.0',
    },
  ];
  if (homeMeta.indexingStatus === 'index') {
    core.push({
      loc: buildAbsoluteUrl(origin, homeMeta.canonicalUrl),
      lastmod: homeMeta.lastUpdatedDate,
      changefreq: 'daily',
      priority: '1.0',
    });
  }
  if (countriesDirMeta.indexingStatus === 'index') {
    core.push({
      loc: buildAbsoluteUrl(origin, countriesDirMeta.canonicalUrl),
      lastmod: countriesDirMeta.lastUpdatedDate,
      changefreq: 'weekly',
      priority: '0.9',
    });
  }
  if (glossaryMeta.indexingStatus === 'index') {
    core.push({
      loc: buildAbsoluteUrl(origin, glossaryMeta.canonicalUrl),
      lastmod: glossaryMeta.lastUpdatedDate,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }
  core.push({
    loc: buildAbsoluteUrl(origin, ARTOPEDIA_CONTRIBUTORS_BASE_PATH),
    lastmod: todayIso,
    changefreq: 'weekly',
    priority: '0.8',
  });
  for (const prof of Object.values(store.contributorProfiles || {})) {
    if (prof.publicVisibility === 'public' && prof.accountStatus === 'active') {
      core.push({
        loc: buildAbsoluteUrl(origin, `${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}/${prof.slug}`),
        lastmod: prof.updatedAt.slice(0, 10),
        changefreq: 'monthly',
        priority: '0.6',
      });
    }
  }
  for (const extraPath of ['/academia', '/why-artist-ocean', '/news-rooms', '/ao-awards', '/ao-opportunities']) {
    core.push({
      loc: buildAbsoluteUrl(origin, extraPath),
      lastmod: todayIso,
      changefreq: 'weekly',
      priority: '0.6',
    });
  }

  // 2. Public Volumes
  const publicVolumeIds = new Set<string>();
  const volumes: SitemapUrlEntry[] = [];
  for (const vol of ARTOPEDIA_VOLUMES_CORE) {
    const ov = store.volumes[vol.id];
    const meta = buildVolumeSeo(vol, ov, excluded.has(vol.id), seoOverrides[`volume:${vol.id}`]);
    if (meta.indexingStatus === 'index') {
      publicVolumeIds.add(vol.id);
      volumes.push({
        loc: buildAbsoluteUrl(origin, meta.canonicalUrl),
        lastmod: meta.lastUpdatedDate,
        changefreq: 'weekly',
        priority: '0.9',
      });
    }
  }
  // Also include any custom public CMS volumes
  for (const ov of Object.values(store.volumes)) {
    if (!ov.isCustom) continue;
    if (ov.archived || ov.visibility !== 'public' || excluded.has(ov.id)) continue;
    if (seoOverrides[`volume:${ov.id}`]?.indexingStatusOverride === 'noindex') continue;
    publicVolumeIds.add(ov.id);
    volumes.push({
      loc: buildAbsoluteUrl(origin, `${ARTOPEDIA_BASE_PATH}/${ov.slug}`),
      lastmod: ov.updatedAt.slice(0, 10),
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // 3. Active Disciplines, Sub-disciplines, Art Forms, Styles & Traditions
  const disciplines: SitemapUrlEntry[] = [];
  const seenDiscIds = new Set<string>();
  for (const disc of ALL_DISCIPLINE_RECORDS) {
    seenDiscIds.add(disc.id);
    const ov = store.disciplines[disc.id];
    const parentVol = ARTOPEDIA_VOLUMES_CORE.find((v) => v.id === disc.primaryVolumeId);
    const volPublic = publicVolumeIds.has(disc.primaryVolumeId);
    const meta = buildDisciplineSeo(
      disc,
      store.volumes[disc.primaryVolumeId]?.title || parentVol?.title || 'Artopedia',
      volPublic,
      ov,
      excluded.has(disc.id),
      seoOverrides[`discipline:${disc.id}`]
    );
    if (meta.indexingStatus === 'index') {
      disciplines.push({
        loc: buildAbsoluteUrl(origin, meta.canonicalUrl),
        lastmod: meta.lastUpdatedDate,
        changefreq: 'weekly',
        priority: disc.level === 'L2' ? '0.8' : '0.7',
      });
    }
  }
  for (const ov of Object.values(store.disciplines)) {
    if (seenDiscIds.has(ov.id)) continue;
    if (ov.status !== 'active' || excluded.has(ov.id) || !publicVolumeIds.has(ov.primaryVolumeId)) {
      continue;
    }
    if (seoOverrides[`discipline:${ov.id}`]?.indexingStatusOverride === 'noindex') continue;
    const parentVol =
      store.volumes[ov.primaryVolumeId] ||
      ARTOPEDIA_VOLUMES_CORE.find((v) => v.id === ov.primaryVolumeId);
    if (!parentVol) continue;
    disciplines.push({
      loc: buildAbsoluteUrl(origin, getArtopediaDisciplinePath(parentVol.slug, ov.slug)),
      lastmod: ov.updatedAt.slice(0, 10),
      changefreq: 'weekly',
      priority: '0.7',
    });
  }

  // 4. Published Academic Articles ONLY (zero drafts, zero in-review, zero private research)
  const articles: SitemapUrlEntry[] = [];
  for (const art of Object.values(store.articles)) {
    if (art.workflowStage !== 'published' || excluded.has(art.id)) continue;
    const vol =
      store.volumes[art.volumeId] || ARTOPEDIA_VOLUMES_CORE.find((v) => v.id === art.volumeId);
    const authorNames = art.authorIds.map((id) => store.contributors[id]?.name || id);
    const mediaItem = art.mediaIds[0] ? store.media[art.mediaIds[0]] : undefined;
    const meta = buildCmsArticleSeo(
      art,
      vol?.title || 'Artopedia',
      authorNames,
      mediaItem?.url || '',
      mediaItem?.altText || '',
      excluded.has(art.id),
      seoOverrides[`article:${art.id}`]
    );
    if (meta.indexingStatus === 'index') {
      articles.push({
        loc: buildAbsoluteUrl(origin, meta.canonicalUrl),
        lastmod: meta.lastUpdatedDate,
        changefreq: 'monthly',
        priority: '0.9',
      });
    }
  }

  // 5. Country & Geographic Entity Profiles (195 Sovereign States + Separate Entities)
  const countries: SitemapUrlEntry[] = [];
  for (const country of ARTOPEDIA_COUNTRIES) {
    const meta = buildCountryOrTerritorySeo(
      country,
      true,
      store.countryOverrides[country.id],
      excluded.has(country.id),
      seoOverrides[`country:${country.id}`]
    );
    if (meta.indexingStatus === 'index') {
      countries.push({
        loc: buildAbsoluteUrl(origin, meta.canonicalUrl),
        lastmod: meta.lastUpdatedDate,
        changefreq: 'monthly',
        priority: '0.7',
      });
    }
  }
  for (const terr of ARTOPEDIA_GEOGRAPHIC_ENTITIES) {
    const meta = buildCountryOrTerritorySeo(
      terr,
      false,
      store.countryOverrides[terr.id],
      excluded.has(terr.id),
      seoOverrides[`territory:${terr.id}`]
    );
    if (meta.indexingStatus === 'index') {
      countries.push({
        loc: buildAbsoluteUrl(origin, meta.canonicalUrl),
        lastmod: meta.lastUpdatedDate,
        changefreq: 'monthly',
        priority: '0.6',
      });
    }
  }

  return { core, volumes, disciplines, articles, countries };
}

export function generateRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return [
    '# ArtistOcean Artopedia Crawl & Indexing Policy',
    'User-agent: *',
    'Allow: /',
    `Allow: ${ARTOPEDIA_BASE_PATH}`,
    `Allow: ${ARTOPEDIA_COUNTRIES_BASE_PATH}`,
    `Allow: ${ARTOPEDIA_GLOSSARY_BASE_PATH}`,
    `Allow: ${ARTOPEDIA_CONTRIBUTORS_BASE_PATH}`,
    'Disallow: /artopedia/contributor/',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    'Disallow: /alerts',
    'Disallow: /home',
    `Disallow: ${ARTOPEDIA_BASE_PATH}/search`,
    `Disallow: ${ARTOPEDIA_BASE_PATH}/relationships`,
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function computeSeoAuditReport(
  origin: string,
  store: SeoReadableCmsStore
): CmsSeoAuditReport {
  const collections = buildSitemapCollections(origin, store);
  const excluded = new Set(store.searchIndex.excludedRecordIds || []);
  const seoOverrides = store.seoOverrides || {};

  const draftAndInReviewArticles = Object.values(store.articles).filter(
    (a) => a.workflowStage !== 'published'
  ).length;
  const privateResearchRecords = Object.keys(store.researchRecords || {}).length;
  const editorialOnlyOrArchivedVolumes = Object.values(store.volumes).filter(
    (v) => v.archived || v.visibility !== 'public'
  ).length;
  const obsoleteOrExcludedRecords =
    excluded.size +
    Object.values(store.disciplines).filter((d) => d.status !== 'active').length;

  // Quality diagnostics across indexable records (volumes, published articles, homepage, countries dir, glossary, L2 disciplines)
  const sampleMetas: CmsSeoMetadataRecord[] = [
    buildHomepageSeo(seoOverrides['homepage']),
    buildCountriesDirectorySeo(seoOverrides['countries-directory']),
    buildGlossarySeo(0, seoOverrides['glossary']),
  ];
  for (const v of ARTOPEDIA_VOLUMES_CORE) {
    sampleMetas.push(
      buildVolumeSeo(v, store.volumes[v.id], excluded.has(v.id), seoOverrides[`volume:${v.id}`])
    );
  }
  for (const a of Object.values(store.articles)) {
    if (a.workflowStage !== 'published') continue;
    const vol = store.volumes[a.volumeId] || ARTOPEDIA_VOLUMES_CORE.find((v) => v.id === a.volumeId);
    const authorNames = a.authorIds.map((id) => store.contributors[id]?.name || id);
    const mediaItem = a.mediaIds[0] ? store.media[a.mediaIds[0]] : undefined;
    sampleMetas.push(
      buildCmsArticleSeo(
        a,
        vol?.title || 'Artopedia',
        authorNames,
        mediaItem?.url || '',
        mediaItem?.altText || '',
        excluded.has(a.id),
        seoOverrides[`article:${a.id}`]
      )
    );
  }

  const diagnostics: CmsSeoAuditReport['diagnostics'] = [];
  const seenTitles = new Map<string, string>();
  const seenDescs = new Map<string, string>();

  for (const m of sampleMetas) {
    if (m.indexingStatus !== 'index') continue;
    const tKey = m.seoTitle.toLowerCase();
    if (seenTitles.has(tKey)) {
      diagnostics.push({
        severity: 'error',
        code: 'DUPLICATE_SEO_TITLE',
        entityKey: m.entityKey,
        message: `SEO title duplicates ${seenTitles.get(tKey)}: "${m.seoTitle}".`,
      });
    } else {
      seenTitles.set(tKey, m.entityKey);
    }

    const dKey = m.metaDescription.toLowerCase();
    if (seenDescs.has(dKey)) {
      diagnostics.push({
        severity: 'warning',
        code: 'DUPLICATE_META_DESCRIPTION',
        entityKey: m.entityKey,
        message: `Meta description matches ${seenDescs.get(dKey)}.`,
      });
    } else {
      seenDescs.set(dKey, m.entityKey);
    }

    if (m.seoTitle.length < 25 || m.seoTitle.length > 68) {
      diagnostics.push({
        severity: 'warning',
        code: 'TITLE_LENGTH',
        entityKey: m.entityKey,
        message: `SEO title length is ${m.seoTitle.length} characters (recommended 30–65).`,
      });
    }

    if (m.metaDescription.length < 90 || m.metaDescription.length > 165) {
      diagnostics.push({
        severity: 'warning',
        code: 'DESCRIPTION_LENGTH',
        entityKey: m.entityKey,
        message: `Meta description length is ${m.metaDescription.length} characters (recommended 110–160).`,
      });
    }

    if (m.featuredImage && !m.imageAltText.trim()) {
      diagnostics.push({
        severity: 'warning',
        code: 'MISSING_IMAGE_ALT',
        entityKey: m.entityKey,
        message: 'Featured image is set without descriptive image alternative text.',
      });
    }
  }

  const totalIndexable =
    collections.core.length +
    collections.volumes.length +
    collections.disciplines.length +
    collections.articles.length +
    collections.countries.length;

  return {
    generatedAt: new Date().toISOString(),
    indexableCounts: {
      corePages: collections.core.length,
      volumes: collections.volumes.length,
      disciplines: collections.disciplines.length,
      articles: collections.articles.length,
      countries: collections.countries.length,
      totalIndexable,
    },
    protectedNoindexCounts: {
      draftAndInReviewArticles,
      privateResearchRecords,
      editorialOnlyOrArchivedVolumes,
      obsoleteOrExcludedRecords,
      adminAndUtilityRoutes: 5, // /admin, /admin/artopedia*, /art-encyclopedia/search, /art-encyclopedia/relationships, /alerts
    },
    diagnostics,
    sitemaps: [
      { path: '/sitemap-core.xml', label: 'Core & Hub Pages', urlCount: collections.core.length },
      { path: '/sitemap-volumes.xml', label: 'Encyclopedia Volumes', urlCount: collections.volumes.length },
      { path: '/sitemap-disciplines.xml', label: 'Disciplines, Art Forms & Styles', urlCount: collections.disciplines.length },
      { path: '/sitemap-articles.xml', label: 'Published Academic Articles', urlCount: collections.articles.length },
      { path: '/sitemap-countries.xml', label: 'Countries & Cultural Profiles', urlCount: collections.countries.length },
    ],
  };
}

export function injectSeoIntoHtml(
  html: string,
  pathname: string,
  search: string,
  origin: string,
  store: SeoReadableCmsStore
): { html: string; robotsHeader?: string } {
  const resolved = resolveSeoForRequestPath(pathname, search, origin, toSeoContext(store));
  if (!resolved) {
    return { html };
  }

  const { meta, jsonLd } = resolved;
  const canonicalAbs = buildAbsoluteUrl(origin, meta.canonicalUrl);
  const ogType =
    meta.contentType === 'academic_article' ||
    meta.contentType === 'cultural_tradition' ||
    meta.contentType === 'artist_master_profile'
      ? 'article'
      : 'website';
  const keywordsList = [meta.primaryKeyword, ...meta.secondaryKeywords]
    .map((k) => k.trim())
    .filter(Boolean)
    .join(', ');
  const featuredAbs = meta.featuredImage ? buildAbsoluteUrl(origin, meta.featuredImage) : '';

  const headTags = [
    `<title>${escapeHtmlText(meta.seoTitle)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(meta.metaDescription)}" />`,
    keywordsList ? `<meta name="keywords" content="${escapeHtmlAttr(keywordsList)}" />` : '',
    `<meta name="robots" content="${escapeHtmlAttr(meta.robotsDirective)}" />`,
    `<meta name="author" content="${escapeHtmlAttr(meta.authorOrResearcher)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalAbs)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.metaDescription)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalAbs)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(ARTOPEDIA_SITE_NAME)}" />`,
    featuredAbs ? `<meta property="og:image" content="${escapeHtmlAttr(featuredAbs)}" />` : '',
    featuredAbs && meta.imageAltText
      ? `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.imageAltText)}" />`
      : '',
    `<meta name="twitter:card" content="${featuredAbs ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(meta.seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(meta.metaDescription)}" />`,
    featuredAbs ? `<meta name="twitter:image" content="${escapeHtmlAttr(featuredAbs)}" />` : '',
    jsonLd && meta.indexingStatus === 'index'
      ? `<script id="artopedia-jsonld" type="application/ld+json">${safeJsonLd(jsonLd)}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  // Strip default placeholder title/og tags that will be replaced cleanly
  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta[^>]+name=["']description["'][^>]*>\s*/gi, '')
    .replace(/<meta[^>]+property=["']og:(title|description|type|url|site_name|image|image:alt)["'][^>]*>\s*/gi, '')
    .replace(/<meta[^>]+name=["']twitter:(card|title|description|image)["'][^>]*>\s*/gi, '')
    .replace(/<meta[^>]+name=["']robots["'][^>]*>\s*/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>\s*/gi, '');

  updated = updated.replace(/<\/head>/i, `    ${headTags}\n  </head>`);
  return {
    html: updated,
    robotsHeader: meta.robotsDirective,
  };
}

export function attachArtopediaSeoPublicRoutes(
  app: import('express').Express,
  getStore: () => SeoReadableCmsStore
): void {
  // Robots.txt
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(generateRobotsTxt(origin));
  });

  // Master Sitemap Index
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const todayIso = new Date().toISOString().slice(0, 10);
    const xml = renderSitemapIndexXml(origin, [
      { path: '/sitemap-core.xml', lastmod: todayIso },
      { path: '/sitemap-volumes.xml', lastmod: todayIso },
      { path: '/sitemap-disciplines.xml', lastmod: todayIso },
      { path: '/sitemap-articles.xml', lastmod: todayIso },
      { path: '/sitemap-countries.xml', lastmod: todayIso },
    ]);
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  // Modular XML Sitemaps
  app.get('/sitemap-core.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const collections = buildSitemapCollections(origin, getStore());
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(renderUrlSetXml(collections.core));
  });

  app.get('/sitemap-volumes.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const collections = buildSitemapCollections(origin, getStore());
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(renderUrlSetXml(collections.volumes));
  });

  app.get('/sitemap-disciplines.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const collections = buildSitemapCollections(origin, getStore());
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(renderUrlSetXml(collections.disciplines));
  });

  app.get('/sitemap-articles.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const collections = buildSitemapCollections(origin, getStore());
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(renderUrlSetXml(collections.articles));
  });

  app.get('/sitemap-countries.xml', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const collections = buildSitemapCollections(origin, getStore());
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(renderUrlSetXml(collections.countries));
  });

  // Public SEO Metadata Resolver API (strictly obeys draft/private gating)
  app.get('/api/artopedia/seo/resolve', (req: Request, res: Response) => {
    const origin = resolveRequestOrigin(req);
    const rawPath = typeof req.query.path === 'string' ? req.query.path : ARTOPEDIA_BASE_PATH;
    const rawSearch = typeof req.query.search === 'string' ? req.query.search : '';
    const resolved = resolveSeoForRequestPath(rawPath, rawSearch, origin, toSeoContext(getStore()));
    if (!resolved) {
      return res.status(404).json({ error: 'No SEO definition mapped for this route.' });
    }
    return res.json(resolved);
  });
}
