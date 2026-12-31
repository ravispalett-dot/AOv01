/**
 * Utility for client-side image compression, canvas readback safety detection,
 * and scaling so photos (including large photos and SVGs) render cleanly across
 * every browser — including privacy-hardened browsers (e.g. Firefox Resist
 * Fingerprinting / CanvasBlocker) where canvas.toDataURL() can return blank
 * or solid-black pixels.
 */

export const DEFAULT_AVATAR_PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160' width='160' height='160'%3E%3Crect width='160' height='160' fill='%23e2e8f0' rx='32'/%3E%3Ccircle cx='80' cy='60' r='30' fill='%23475569'/%3E%3Cpath d='M32 136c0-26.5 21.5-48 48-48s48 21.5 48 48' fill='%23475569'/%3E%3C/svg%3E";

let cachedCanvasReadbackOk: boolean | null = null;

/**
 * Probes whether HTML5 Canvas 2D readback (getImageData & toDataURL) returns
 * real painted pixels rather than browser-spoofed solid black/white/blank data.
 * Cached for the lifetime of the page session (< 1ms on first call).
 */
export function isCanvasReadbackWorking(): boolean {
  if (cachedCanvasReadbackOk !== null) return cachedCanvasReadbackOk;
  if (typeof document === 'undefined') {
    cachedCanvasReadbackOk = false;
    return false;
  }
  try {
    const size = 16;

    const cColor = document.createElement('canvas');
    cColor.width = size;
    cColor.height = size;
    const ctxColor = cColor.getContext('2d');
    if (!ctxColor) {
      cachedCanvasReadbackOk = false;
      return false;
    }
    ctxColor.fillStyle = '#e11d48'; // distinct crimson on left half
    ctxColor.fillRect(0, 0, size / 2, size);
    ctxColor.fillStyle = '#0284c7'; // distinct ocean blue on right half
    ctxColor.fillRect(size / 2, 0, size / 2, size);

    // 1. Verify getImageData preserves the painted pixels (tolerance allows minor anti-fingerprinting noise)
    const leftPixel = ctxColor.getImageData(2, 8, 1, 1).data;
    const rightPixel = ctxColor.getImageData(size - 3, 8, 1, 1).data;
    const pixelsMatch =
      leftPixel[3] > 200 &&
      leftPixel[0] > 180 &&
      leftPixel[2] < 120 &&
      rightPixel[3] > 200 &&
      rightPixel[2] > 150 &&
      rightPixel[0] < 80;

    if (!pixelsMatch) {
      cachedCanvasReadbackOk = false;
      return false;
    }

    // 2. Verify toDataURL() does not collapse painted pixels into a solid black/white placeholder
    const cBlack = document.createElement('canvas');
    cBlack.width = size;
    cBlack.height = size;
    const ctxBlack = cBlack.getContext('2d');
    if (ctxBlack) {
      ctxBlack.fillStyle = '#000000';
      ctxBlack.fillRect(0, 0, size, size);
    }

    const cWhite = document.createElement('canvas');
    cWhite.width = size;
    cWhite.height = size;
    const ctxWhite = cWhite.getContext('2d');
    if (ctxWhite) {
      ctxWhite.fillStyle = '#ffffff';
      ctxWhite.fillRect(0, 0, size, size);
    }

    const colorUrl = cColor.toDataURL('image/png');
    const blackUrl = cBlack.toDataURL('image/png');
    const whiteUrl = cWhite.toDataURL('image/png');

    if (
      !colorUrl ||
      !colorUrl.startsWith('data:image/') ||
      colorUrl === blackUrl ||
      colorUrl === whiteUrl
    ) {
      cachedCanvasReadbackOk = false;
      return false;
    }

    cachedCanvasReadbackOk = true;
    return true;
  } catch {
    cachedCanvasReadbackOk = false;
    return false;
  }
}

/**
 * Returns a 2D context for canvases that will be exported with toDataURL().
 * willReadFrequently keeps the canvas in software memory: large GPU-backed canvases
 * can read back solid black on faulty graphics drivers, which the small probe in
 * isCanvasReadbackWorking() cannot detect.
 */
export const getExportContext = (canvas: HTMLCanvasElement): CanvasRenderingContext2D | null =>
  canvas.getContext('2d', { willReadFrequently: true });

const BLANK_CHECK_SIZE = 16;

/**
 * Checks a finished canvas export against what was meant to be drawn, and returns true when the
 * export came back as one flat color (e.g. solid black) although the picture is not that color.
 * `drawExpected` must paint the same picture onto a square canvas of the given size.
 */
export async function isExportBlanked(
  dataUrl: string,
  drawExpected: (ctx: CanvasRenderingContext2D, size: number) => void
): Promise<boolean> {
  const exported = new Image();
  const loaded = await new Promise<boolean>((resolve) => {
    exported.onload = () => resolve(true);
    exported.onerror = () => resolve(false);
    exported.src = dataUrl;
  });
  if (!loaded) return true;

  const size = BLANK_CHECK_SIZE;
  const readPixels = (
    draw: (ctx: CanvasRenderingContext2D) => void
  ): Uint8ClampedArray | null => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = getExportContext(canvas);
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    draw(ctx);
    return ctx.getImageData(0, 0, size, size).data;
  };

  const actual = readPixels((ctx) => ctx.drawImage(exported, 0, 0, size, size));
  const expected = readPixels((ctx) => drawExpected(ctx, size));
  if (!actual || !expected) return false;

  let actualSpread = 0;
  let totalDifference = 0;
  let expectedSpread = 0;
  for (let i = 0; i < actual.length; i += 4) {
    for (let c = 0; c < 3; c += 1) {
      actualSpread = Math.max(actualSpread, Math.abs(actual[i + c] - actual[c]));
      expectedSpread = Math.max(expectedSpread, Math.abs(expected[i + c] - expected[c]));
      totalDifference += Math.abs(actual[i + c] - expected[i + c]);
    }
  }
  const meanDifference = totalDifference / (size * size * 3);
  const exportIsFlat = actualSpread <= 6;
  return exportIsFlat && (expectedSpread > 24 || meanDifference > 24);
}

/**
 * Reads any File directly as a base64 data URL without touching HTML5 Canvas.
 * Immune to browser canvas-readback restrictions.
 */
export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) || '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

export const compressImageFile = (
  file: File,
  maxWidth = 900,
  maxHeight = 900,
  quality = 0.78
): Promise<string> => {
  // Defensive normalization if called as (file, maxDimension, quality)
  const resolvedQuality = maxHeight > 0 && maxHeight <= 1 ? maxHeight : quality;
  const resolvedMaxHeight = maxHeight > 0 && maxHeight <= 1 ? maxWidth : maxHeight;

  return new Promise((resolve) => {
    if (!file.type || !file.type.startsWith('image/')) {
      void readFileAsDataUrl(file).then(resolve);
      return;
    }

    // Preserve compact SVG files directly as data URL
    if (file.type === 'image/svg+xml' && file.size < 350000) {
      void readFileAsDataUrl(file).then(resolve);
      return;
    }

    // If browser privacy settings block/blank canvas readback, read the raw image directly
    // instead of producing a corrupted solid-black or blank canvas JPEG.
    if (!isCanvasReadbackWorking()) {
      void readFileAsDataUrl(file).then(resolve);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const processLoadedImage = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
          const natWidth = img.naturalWidth || img.width;
          const natHeight = img.naturalHeight || img.height;
          if (!natWidth || !natHeight) {
            URL.revokeObjectURL(objectUrl);
            resolve(await readFileAsDataUrl(file));
            return;
          }

          let width = natWidth;
          let height = natHeight;

          if (width > maxWidth || height > resolvedMaxHeight) {
            if (width / height > maxWidth / resolvedMaxHeight) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            } else {
              width = Math.round((width * resolvedMaxHeight) / height);
              height = resolvedMaxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = getExportContext(canvas);
          if (!ctx) {
            URL.revokeObjectURL(objectUrl);
            resolve(await readFileAsDataUrl(file));
            return;
          }

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(objectUrl);

          const isTransparentType =
            file.type === 'image/png' ||
            file.type === 'image/svg+xml' ||
            file.type === 'image/webp';
          const outputType = isTransparentType && file.size < 250000 ? 'image/png' : 'image/jpeg';

          let dataUrl = canvas.toDataURL(outputType, resolvedQuality);
          // Secondary step-down if still > 240KB to keep Firestore & localStorage fast and reliable
          if (dataUrl.length > 240000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.65);
          }
          if (
            !dataUrl ||
            !dataUrl.startsWith('data:image/') ||
            (await isExportBlanked(dataUrl, (checkCtx, size) =>
              checkCtx.drawImage(img, 0, 0, size, size)
            ))
          ) {
            resolve(await readFileAsDataUrl(file));
            return;
          }
          resolve(dataUrl);
        } catch {
          URL.revokeObjectURL(objectUrl);
          resolve(await readFileAsDataUrl(file));
        }
      };

      void processLoadedImage();
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      void readFileAsDataUrl(file).then(resolve);
    };
    img.src = objectUrl;
  });
};

/**
 * Detects empty strings or legacy corrupted 1x1 px JPEG data URLs
 * so broken thumbnails never mask newly uploaded artwork photos.
 */
export const isCorruptTinyImage = (src?: string | null): boolean => {
  if (!src || typeof src !== 'string') return true;
  const trimmed = src.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('data:image/jpeg') && trimmed.length < 1200) {
    return true;
  }
  return false;
};

/**
 * Filters out empty entries and corrupted 1x1 px legacy JPEG data URLs.
 */
export const sanitizeMartImages = (images?: string[]): string[] => {
  if (!Array.isArray(images)) return [];
  return images
    .map((s) => (typeof s === 'string' ? s.trim() : ''))
    .filter((s) => !isCorruptTinyImage(s));
};
