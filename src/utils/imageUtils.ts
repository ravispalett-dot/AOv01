/**
 * Utility for client-side image compression and scaling.
 * Converts photos (including large photos and SVGs) to optimized data URLs
 * so uploads never fail with "image is too large" or localStorage quota errors.
 */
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
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
      return;
    }

    // Preserve compact SVG files directly as data URL
    if (file.type === 'image/svg+xml' && file.size < 350000) {
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      let width = img.naturalWidth || img.width || maxWidth;
      let height = img.naturalHeight || img.height || resolvedMaxHeight;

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
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(objectUrl);
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string) || '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
        return;
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);

      const isTransparentType = file.type === 'image/png' || file.type === 'image/svg+xml' || file.type === 'image/webp';
      const outputType = isTransparentType && file.size < 300000 ? 'image/png' : 'image/jpeg';
      try {
        let dataUrl = canvas.toDataURL(outputType, resolvedQuality);
        // Secondary step-down if still > 250KB to keep localStorage fast and clean
        if (dataUrl.length > 260000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        resolve(dataUrl);
      } catch {
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string) || '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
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

