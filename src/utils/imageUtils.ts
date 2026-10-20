/**
 * Utility for client-side image compression and scaling.
 * Converts large multi-megabyte photos to optimized data URLs (typically 40KB - 150KB)
 * to avoid browser localStorage quota limits and speed up rendering.
 */
export const compressImageFile = (
  file: File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.78
): Promise<string> => {
  return new Promise((resolve) => {
    // If not an image, fallback to raw FileReader
    if (!file.type || !file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // If dimensions are within bounds and file is small, keep it
        if (width <= maxWidth && height <= maxHeight && file.size < 200000) {
          resolve((event.target?.result as string) || '');
          return;
        }

        // Calculate aspect ratio preserving dimensions
        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve((event.target?.result as string) || '');
          return;
        }

        // Draw image resized
        ctx.drawImage(img, 0, 0, width, height);

        // Keep transparent PNG if small, else convert to JPEG for significant compression
        const outputType = file.type === 'image/png' && file.size < 350000 ? 'image/png' : 'image/jpeg';
        try {
          const dataUrl = canvas.toDataURL(outputType, quality);
          resolve(dataUrl);
        } catch {
          resolve((event.target?.result as string) || '');
        }
      };
      img.onerror = () => {
        resolve((event.target?.result as string) || '');
      };
      img.src = (event.target?.result as string) || '';
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
};
