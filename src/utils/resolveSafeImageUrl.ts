import heroStudioImg from '../assets/images/art_school_hero_studio_1795929900171.jpg';
import competitionCanvasImg from '../assets/images/art_school_competition_canvas_1795929900877.jpg';
import musicDanceCircleImg from '../assets/images/art_school_music_dance_circle_1795929901201.jpg';
import madhubaniImg from '../assets/images/artopedia_madhubani_painting_1796235228454.jpg';
import warliImg from '../assets/images/artopedia_warli_painting_1796235229674.jpg';
import tanjoreImg from '../assets/images/artopedia_tanjore_painting_1796235230654.jpg';

export function resolveSafeImageUrl(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return heroStudioImg;
  let trimmed = raw.trim();
  if (!trimmed) return heroStudioImg;

  // Normalize absolute local URLs
  if (trimmed.includes('/api/artopedia/media/')) {
    const idx = trimmed.indexOf('/api/artopedia/media/');
    trimmed = trimmed.slice(idx);
  } else if (trimmed.includes('/src/assets/images/')) {
    const idx = trimmed.indexOf('/src/assets/images/');
    trimmed = trimmed.slice(idx);
  }

  // Map external Unsplash URLs to reliable local bundled art assets
  if (trimmed.includes('images.unsplash.com')) {
    if (trimmed.includes('1514525253161') || trimmed.includes('music') || trimmed.includes('dance')) {
      return musicDanceCircleImg;
    }
    if (trimmed.includes('1579783900882') || trimmed.includes('1579783902614') || trimmed.includes('painting')) {
      return madhubaniImg;
    }
    if (trimmed.includes('1599661046289') || trimmed.includes('craft')) {
      return warliImg;
    }
    if (trimmed.includes('1582561121160') || trimmed.includes('sculpture')) {
      return tanjoreImg;
    }
    if (trimmed.includes('1511671782779') || trimmed.includes('courtyard')) {
      return competitionCanvasImg;
    }
    return heroStudioImg;
  }

  // Upgrade http:// to https://
  if (trimmed.startsWith('http://')) {
    trimmed = 'https://' + trimmed.slice(7);
  }

  return trimmed;
}

/**
 * Returns a resolved safe image URL, or undefined if the input is empty/falsy,
 * preventing React warnings about passing an empty string to the src attribute.
 */
export function safeImgSrc(raw: string | undefined | null, fallback?: string): string | undefined {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  return resolveSafeImageUrl(trimmed);
}

