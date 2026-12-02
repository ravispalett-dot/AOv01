import type { CmsSeoMetadataRecord } from '../types/artopediaCmsTypes';
import { ARTOPEDIA_SITE_NAME, buildAbsoluteUrl } from '../data/artopediaSeoEngine';

export const upsertMetaTag = (
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void => {
  if (typeof document === 'undefined') return;
  const selector = `meta[${attrName}="${attrValue}"]`;
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!content) {
    tag?.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

export const upsertCanonicalLink = (href: string): void => {
  if (typeof document === 'undefined') return;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

export const upsertJsonLdScript = (
  id: string,
  data: Record<string, unknown> | null
): void => {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
};

export function applySeoMetadataToDocument(
  meta: CmsSeoMetadataRecord,
  jsonLd: Record<string, unknown> | null
): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const origin = window.location.origin;
  const canonicalFull = buildAbsoluteUrl(origin, meta.canonicalUrl);
  const ogType =
    meta.contentType === 'academic_article' ||
    meta.contentType === 'cultural_tradition' ||
    meta.contentType === 'artist_master_profile'
      ? 'article'
      : 'website';
  const keywordsList = [meta.primaryKeyword, ...meta.secondaryKeywords]
    .map((k) => k.trim())
    .filter(Boolean);
  const featuredAbs = meta.featuredImage ? buildAbsoluteUrl(origin, meta.featuredImage) : '';

  document.title = meta.seoTitle;
  upsertMetaTag('name', 'description', meta.metaDescription);
  upsertMetaTag('name', 'keywords', keywordsList.join(', '));
  upsertMetaTag('name', 'robots', meta.robotsDirective);
  upsertMetaTag('name', 'author', meta.authorOrResearcher);
  upsertCanonicalLink(canonicalFull);

  // OpenGraph social share tags
  upsertMetaTag('property', 'og:type', ogType);
  upsertMetaTag('property', 'og:title', meta.seoTitle);
  upsertMetaTag('property', 'og:description', meta.metaDescription);
  upsertMetaTag('property', 'og:url', canonicalFull);
  upsertMetaTag('property', 'og:site_name', ARTOPEDIA_SITE_NAME);
  upsertMetaTag('property', 'og:image', featuredAbs);
  upsertMetaTag('property', 'og:image:alt', featuredAbs ? meta.imageAltText : '');

  // Twitter / X card tags
  upsertMetaTag(
    'name',
    'twitter:card',
    featuredAbs ? 'summary_large_image' : 'summary'
  );
  upsertMetaTag('name', 'twitter:title', meta.seoTitle);
  upsertMetaTag('name', 'twitter:description', meta.metaDescription);
  upsertMetaTag('name', 'twitter:image', featuredAbs);

  upsertJsonLdScript('artopedia-jsonld', meta.indexingStatus === 'index' ? jsonLd : null);
}
