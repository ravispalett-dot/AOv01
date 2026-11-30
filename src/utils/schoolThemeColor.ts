import React from 'react';
import { CreatorProfile } from '../types';
import { getSavedHeroBanner, isArtSchoolProfile } from './schoolHeroGallery';

export const DEFAULT_ART_SCHOOL_THEME_COLOR = '#192868';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ResolvedArtSchoolTheme {
  isCustom: boolean;
  rawHex: string;
  /** Exact user-selected primary colour */
  primary: string;
  /** Slightly deepened shade for hover states */
  hover: string;
  /** Rich darkened shade for colophon gradient ends and dark scrims */
  deep: string;
  /** Contrast-verified (>= 4.5:1 on white/ivory) shade of the same hue for headings & active links */
  heading: string;
  /** Contrast-verified text colour (#FFFFFF or #091434) on top of `primary` */
  onPrimary: '#FFFFFF' | '#091434';
  /** Contrast-verified text colour on top of `hover` */
  onHover: '#FFFFFF' | '#091434';
  /** Subtle tinted background derived from primary */
  softBg: string;
  /** Subtle border tint derived from primary */
  softBorder: string;
  /** Focus ring tint derived from primary */
  ring: string;
  /** Shadow tint derived from primary */
  shadow: string;
  /** True when the chosen colour was very light and heading contrast auto-deepened */
  headingAdjustedForContrast: boolean;
  /** CSS variables object to attach to the Public Page root */
  cssVars: React.CSSProperties;
}

export const normalizeHexColor = (value?: string | null): string | null => {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
};

const hexToRgb = (hex: string): RGB => {
  const clean = hex.replace('#', '');
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
};

const rgbToHex = ({ r, g, b }: RGB): string => {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((c) => c.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
};

const rgbToHsl = ({ r, g, b }: RGB): HSL => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: h * 360, s: s * 100, l: l * 100 };
};

const hslToRgb = ({ h, s, l }: HSL): RGB => {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
};

const relativeLuminance = ({ r, g, b }: RGB): number => {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

export const getContrastRatio = (hexA: string, hexB: string): number => {
  const lA = relativeLuminance(hexToRgb(hexA));
  const lB = relativeLuminance(hexToRgb(hexB));
  const lighter = Math.max(lA, lB);
  const darker = Math.min(lA, lB);
  return (lighter + 0.05) / (darker + 0.05);
};

const ensureContrastOnLightSurface = (hex: string, minRatio = 4.6): { hex: string; adjusted: boolean } => {
  // Check against the warm alabaster hero surface (#EFEFED) which is slightly darker than pure white
  if (getContrastRatio(hex, '#EFEFED') >= minRatio) {
    return { hex, adjusted: false };
  }
  const hsl = rgbToHsl(hexToRgb(hex));
  let candidateL = hsl.l;
  let candidateHex = hex;
  while (candidateL > 10 && getContrastRatio(candidateHex, '#EFEFED') < minRatio) {
    candidateL = Math.max(10, candidateL - 2.5);
    candidateHex = rgbToHex(hslToRgb({ h: hsl.h, s: Math.min(100, hsl.s + 4), l: candidateL }));
  }
  return { hex: candidateHex, adjusted: true };
};

const deriveDarkerVariant = (hex: string, lightnessDelta: number, maxLightness?: number): string => {
  const hsl = rgbToHsl(hexToRgb(hex));
  let nextL = Math.max(8, hsl.l - lightnessDelta);
  if (typeof maxLightness === 'number') {
    nextL = Math.min(nextL, maxLightness);
  }
  return rgbToHex(hslToRgb({ h: hsl.h, s: Math.min(100, hsl.s + 3), l: nextL }));
};

const pickReadableTextOn = (bgHex: string): '#FFFFFF' | '#091434' => {
  const whiteContrast = getContrastRatio(bgHex, '#FFFFFF');
  const darkContrast = getContrastRatio(bgHex, '#091434');
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#091434';
};

export const getSavedSchoolThemeColor = (creator?: CreatorProfile | null): string | null => {
  if (!creator || !isArtSchoolProfile(creator)) return null;
  const saved = getSavedHeroBanner(creator);
  return normalizeHexColor(saved.themeColor);
};

export const buildArtSchoolThemeFromHex = (
  rawColor?: string | null,
  isCustom = true
): ResolvedArtSchoolTheme => {
  const normalized = normalizeHexColor(rawColor) || DEFAULT_ART_SCHOOL_THEME_COLOR;
  const primary = normalized;
  const rgb = hexToRgb(primary);
  const hover = deriveDarkerVariant(primary, 9);
  // Keep colophon gradient deep enough for crisp metallic gold (#FCE28E) & light text legibility
  const deep = deriveDarkerVariant(primary, 22, 22);
  const colophonMid = deriveDarkerVariant(primary, 8, 30);
  const { hex: heading, adjusted: headingAdjustedForContrast } = ensureContrastOnLightSurface(primary, 4.6);
  const onPrimary = pickReadableTextOn(primary);
  const onHover = pickReadableTextOn(hover);

  const softBg = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.09)`;
  const softBorder = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`;
  const ring = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.16)`;
  const shadow = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.34)`;

  const cssVars = {
    '--ao-school-primary': primary,
    '--ao-school-hover': hover,
    '--ao-school-deep': deep,
    '--ao-school-colophon-mid': colophonMid,
    '--ao-school-heading': heading,
    '--ao-school-on-primary': onPrimary,
    '--ao-school-on-hover': onHover,
    '--ao-school-soft-bg': softBg,
    '--ao-school-soft-border': softBorder,
    '--ao-school-ring': ring,
    '--ao-school-shadow': shadow,
  } as React.CSSProperties;

  return {
    isCustom,
    rawHex: primary,
    primary,
    hover,
    deep,
    heading,
    onPrimary,
    onHover,
    softBg,
    softBorder,
    ring,
    shadow,
    headingAdjustedForContrast,
    cssVars,
  };
};

/**
 * Resolves the custom Public Page theme strictly for Art School / Institution profiles.
 * Returns null for non-Art-School profiles so their Public Pages remain completely unchanged.
 */
export const resolveArtSchoolTheme = (
  creator?: CreatorProfile | null,
  overrideHex?: string | null
): ResolvedArtSchoolTheme | null => {
  if (!creator || !isArtSchoolProfile(creator)) return null;

  if (overrideHex !== undefined) {
    const normalizedOverride = normalizeHexColor(overrideHex);
    if (!normalizedOverride) {
      return buildArtSchoolThemeFromHex(DEFAULT_ART_SCHOOL_THEME_COLOR, false);
    }
    return buildArtSchoolThemeFromHex(normalizedOverride, true);
  }

  const savedHex = getSavedSchoolThemeColor(creator);
  if (!savedHex) {
    return buildArtSchoolThemeFromHex(DEFAULT_ART_SCHOOL_THEME_COLOR, false);
  }
  return buildArtSchoolThemeFromHex(savedHex, true);
};
