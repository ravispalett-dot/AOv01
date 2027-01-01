import { resolveSafeImageUrl } from "../utils/resolveSafeImageUrl";
import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Crop,
  Check,
  Move,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  getExportContext,
  isCanvasReadbackWorking,
  isExportBlanked,
} from '../utils/imageUtils';

interface ProfilePhotoCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onClose: () => void;
  accentColor?: string;
}

const VIEWPORT_SIZE = 300; // 1:1 Aspect ratio square viewport
const OUTPUT_SIZE = 440;   // Crisp 1:1 export that fits cleanly within Firestore's 150KB limit
const MAX_EXPORT_DATA_URL_LEN = 138_000;
const MAX_STORED_DATA_URL_LEN = 148_000; // Larger data URLs are dropped when the profile is saved to Firestore

export const ProfilePhotoCropModal: React.FC<ProfilePhotoCropModalProps> = ({
  isOpen,
  imageSrc,
  onCropComplete,
  onClose,
  accentColor = '#0171d3',
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string>('');

  const previewImgRef = useRef<HTMLImageElement | null>(null);

  // Reset crop state whenever a new image is opened
  useEffect(() => {
    if (!isOpen) return;
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    setLoadError(false);
    setIsExporting(false);
    setExportError('');

    // If the <img> already completed synchronously (cached/data URL), capture its dimensions immediately
    const imgEl = previewImgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      setNaturalSize({ width: imgEl.naturalWidth, height: imgEl.naturalHeight });
    } else {
      setNaturalSize(null);
    }
  }, [imageSrc, isOpen]);

  // Compute exact 1:1 cover dimensions for the preview image
  const baseWidth = naturalSize
    ? naturalSize.width *
      Math.max(VIEWPORT_SIZE / naturalSize.width, VIEWPORT_SIZE / naturalSize.height)
    : VIEWPORT_SIZE;
  const baseHeight = naturalSize
    ? naturalSize.height *
      Math.max(VIEWPORT_SIZE / naturalSize.width, VIEWPORT_SIZE / naturalSize.height)
    : VIEWPORT_SIZE;

  // Drag / Pan Handlers (Mouse & Touch)
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPan({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setZoom((z) => Math.min(3, Math.max(1, Number((z + delta).toFixed(2)))));
  };

  // Reset adjustments
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  // Rotate 90 degrees clockwise
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  // Load an image for offscreen canvas export (never sets crossOrigin on data:/blob: URLs)
  const loadExportImage = (src: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      const isRemoteHttp = /^https?:\/\//i.test(src);
      if (isRemoteHttp) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = async () => {
        try {
          if (typeof img.decode === 'function') {
            await img.decode().catch(() => {});
          }
        } catch {
          // ignore decode error
        }
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });

  // Paint the current crop (zoom, rotation, pan) onto a square canvas of any size
  const drawCrop = (
    ctx: CanvasRenderingContext2D,
    size: number,
    img: HTMLImageElement,
    natW: number,
    natH: number
  ) => {
    // Always paint a clean white matte behind transparent PNG/WebP/SVG images
    // so JPEG export never produces a solid black background.
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const ratio = size / VIEWPORT_SIZE;
    const baseScale = Math.max(VIEWPORT_SIZE / natW, VIEWPORT_SIZE / natH);
    const effectiveScale = baseScale * zoom * ratio;

    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.translate(pan.x * ratio, pan.y * ratio);
    ctx.rotate((rotation * Math.PI) / 180);

    const w = natW * effectiveScale;
    const h = natH * effectiveScale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  };

  // Used when the browser cannot produce a crop: keep the original photo if it is small enough
  // to be stored, otherwise explain why instead of applying a photo that cannot be saved.
  const applyOriginalPhoto = () => {
    if (imageSrc.startsWith('data:') && imageSrc.length > MAX_STORED_DATA_URL_LEN) {
      setExportError(
        'Your browser could not process this photo. Choose one under 100 KB, or try another browser.'
      );
      return;
    }
    onCropComplete(imageSrc);
    onClose();
  };

  // Perform final high-res 1:1 crop with safe fallbacks for CORS & canvas-blocked browsers
  const handleApplyCrop = async () => {
    if (!imageSrc || isExporting) return;
    setIsExporting(true);
    setExportError('');

    try {
      // If browser privacy shields block canvas readback (e.g. Firefox RFP / CanvasBlocker),
      // never export a corrupted solid-black JPEG — preserve the original image intact.
      if (!isCanvasReadbackWorking()) {
        applyOriginalPhoto();
        return;
      }

      const isDataOrBlob = imageSrc.startsWith('data:') || imageSrc.startsWith('blob:');
      const img =
        isDataOrBlob &&
        previewImgRef.current &&
        previewImgRef.current.complete &&
        previewImgRef.current.naturalWidth > 0
          ? previewImgRef.current
          : await loadExportImage(imageSrc);

      const natW = img ? img.naturalWidth || img.width : 0;
      const natH = img ? img.naturalHeight || img.height : 0;

      if (!img || !natW || !natH) {
        applyOriginalPhoto();
        return;
      }

      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = OUTPUT_SIZE;
      exportCanvas.height = OUTPUT_SIZE;
      const ctx = getExportContext(exportCanvas);
      if (!ctx) {
        applyOriginalPhoto();
        return;
      }
      drawCrop(ctx, OUTPUT_SIZE, img, natW, natH);

      // Export 1:1 JPEG sized cleanly for instant display & Firestore storage
      let croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.86);
      if (croppedDataUrl.length > MAX_EXPORT_DATA_URL_LEN) {
        croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.72);
      }
      if (croppedDataUrl.length > MAX_EXPORT_DATA_URL_LEN) {
        croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.58);
      }

      // Never hand back an export that the browser turned into a solid black/blank square
      if (
        !croppedDataUrl.startsWith('data:image/') ||
        (await isExportBlanked(croppedDataUrl, (checkCtx, size) =>
          drawCrop(checkCtx, size, img, natW, natH)
        ))
      ) {
        applyOriginalPhoto();
        return;
      }

      onCropComplete(croppedDataUrl);
      onClose();
    } catch {
      // Tainted cross-origin canvas or browser security restriction — keep original photo intact
      applyOriginalPhoto();
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-700/80 bg-[#10141f] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border onboarding-white-text"
              style={{
                backgroundColor: `${accentColor}25`,
                borderColor: `${accentColor}60`,
                color: accentColor,
              }}
            >
              <Crop className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-[#FFFFFF] onboarding-white-text">
                Crop Profile Photo (1:1 Ratio)
              </h3>
              <p className="text-xs text-slate-300 onboarding-white-text opacity-80">
                Drag to reposition · Scroll or use slider to zoom
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 onboarding-white-text hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close cropper"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cropper Body */}
        <div className="p-5 flex flex-col items-center space-y-4">
          {/* Interactive 1:1 Crop Viewport (native <img> preview — immune to canvas blockers) */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            className="relative rounded-2xl overflow-hidden border-2 shadow-xl bg-slate-900 select-none cursor-grab active:cursor-grabbing touch-none flex items-center justify-center"
            style={{
              width: VIEWPORT_SIZE,
              height: VIEWPORT_SIZE,
              borderColor: accentColor,
            }}
          >
            {imageSrc && !loadError ? (
              <img
                ref={previewImgRef}
                src={resolveSafeImageUrl(imageSrc)}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  if (target.naturalWidth > 0 && target.naturalHeight > 0) {
                    setNaturalSize({
                      width: target.naturalWidth,
                      height: target.naturalHeight,
                    });
                    setLoadError(false);
                  }
                }}
                onError={() => {
                  setLoadError(true);
                  setNaturalSize(null);
                }}
                className="pointer-events-none select-none max-w-none block object-cover"
                style={{
                  width: `${baseWidth}px`,
                  height: `${baseHeight}px`,
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) rotate(${rotation}deg) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center px-6 gap-2">
                <AlertCircle className="h-7 w-7 text-amber-400" />
                <p className="text-xs font-semibold text-white onboarding-white-text">
                  Could not preview this image
                </p>
                <p className="text-[11px] text-slate-300 onboarding-white-text opacity-75">
                  Try uploading a JPG, PNG, or WebP photo from your device.
                </p>
              </div>
            )}

            {/* Circular + 1:1 square guideline overlay */}
            <svg
              viewBox={`0 0 ${VIEWPORT_SIZE} ${VIEWPORT_SIZE}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              aria-hidden="true"
            >
              <circle
                cx={VIEWPORT_SIZE / 2}
                cy={VIEWPORT_SIZE / 2}
                r={VIEWPORT_SIZE / 2 - 4}
                fill="none"
                stroke="rgba(6, 182, 212, 0.78)"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <rect
                x="1"
                y="1"
                width={VIEWPORT_SIZE - 2}
                height={VIEWPORT_SIZE - 2}
                fill="none"
                stroke="rgba(255, 255, 255, 0.35)"
                strokeWidth="1"
              />
            </svg>

            {/* Helper overlay hints */}
            <div
              className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1 bg-slate-950/75 backdrop-blur-xs px-2 py-0.5 rounded text-xs font-semibold pointer-events-none"
              style={{ color: accentColor }}
            >
              <Move className="h-3 w-3" />
              <span>Drag to Pan</span>
            </div>

            <div className="absolute bottom-2.5 right-2.5 z-20 bg-slate-950/75 backdrop-blur-xs px-2 py-0.5 rounded text-xs text-white onboarding-white-text font-mono pointer-events-none">
              1:1 Fixed Square
            </div>
          </div>

          {/* Controls: Zoom & Rotate */}
          <div className="w-full max-w-sm space-y-3">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
                className="p-1.5 rounded-lg bg-[#1a2234] border border-slate-700 text-white onboarding-white-text hover:bg-[#232d44] transition-colors cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <div className="flex-1 flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={zoom}
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                  style={{ accentColor: accentColor }}
                />
                <span className="text-xs font-mono text-white onboarding-white-text opacity-85 w-10 text-right">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.2).toFixed(2))))}
                className="p-1.5 rounded-lg bg-[#1a2234] border border-slate-700 text-white onboarding-white-text hover:bg-[#232d44] transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Actions (Rotate & Reset) */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleRotate}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-700 bg-[#1a2234] text-white onboarding-white-text hover:bg-[#232d44] transition-colors cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" style={{ color: accentColor }} />
                <span>Rotate 90°</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-700 bg-[#1a2234] text-white onboarding-white-text hover:bg-[#232d44] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {exportError && (
          <p role="alert" className="px-5 pb-4 text-xs font-semibold text-amber-400 text-center">
            {exportError}
          </p>
        )}

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-end gap-2.5 bg-[#0b0e16]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 onboarding-white-text opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={isExporting || loadError}
            onClick={() => {
              void handleApplyCrop();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white onboarding-white-text transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>{isExporting ? 'Applying...' : 'Apply 1:1 Crop'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
