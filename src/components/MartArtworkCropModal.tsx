import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Crop,
  Check,
  Move,
  RefreshCw,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface MartArtworkCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onClose: () => void;
  accentColor?: string;
  queuePositionLabel?: string;
}

const VIEWPORT_WIDTH = 400;  // Fixed 4:3 interactive studio viewport
const VIEWPORT_HEIGHT = 300;
const OUTPUT_WIDTH = 800;    // Fixed 4:3 AO Mart gallery standard (800 x 600 px)
const OUTPUT_HEIGHT = 600;
const GALLERY_MAT_BG = '#F4F2ED';

export const MartArtworkCropModal: React.FC<MartArtworkCropModalProps> = ({
  isOpen,
  imageSrc,
  onCropComplete,
  onClose,
  accentColor = '#0f172a',
  queuePositionLabel,
}) => {
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageSrc || !isOpen) return;
    setImageLoaded(false);
    setLoadError(false);

    const img = new Image();
    if (!imageSrc.startsWith('data:') && !imageSrc.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      setZoom(1);
      setRotation(0);
      setFitMode('cover');
      setPan({ x: 0, y: 0 });
    };
    img.onerror = () => {
      setLoadError(true);
    };
    img.src = imageSrc;
  }, [imageSrc, isOpen]);

  const getBaseScale = useCallback(
    (img: HTMLImageElement, targetW: number, targetH: number) => {
      const isRotated90 = rotation % 180 !== 0;
      const effectiveW = isRotated90 ? img.naturalHeight : img.naturalWidth;
      const effectiveH = isRotated90 ? img.naturalWidth : img.naturalHeight;
      if (fitMode === 'contain') {
        return Math.min(targetW / effectiveW, targetH / effectiveH);
      }
      return Math.max(targetW / effectiveW, targetH / effectiveH);
    },
    [fitMode, rotation]
  );

  const drawInteractiveCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm gallery stone backdrop (visible in Fit mode or when panned)
    ctx.fillStyle = GALLERY_MAT_BG;
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);

    const baseScale = getBaseScale(img, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    const effectiveScale = baseScale * zoom;

    ctx.save();
    ctx.translate(VIEWPORT_WIDTH / 2, VIEWPORT_HEIGHT / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    const rad = (-rotation * Math.PI) / 180;
    const rotPanX = pan.x * Math.cos(rad) - pan.y * Math.sin(rad);
    const rotPanY = pan.x * Math.sin(rad) + pan.y * Math.cos(rad);
    ctx.translate(rotPanX, rotPanY);

    const w = img.naturalWidth * effectiveScale;
    const h = img.naturalHeight * effectiveScale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();

    // Subtle rule-of-thirds gallery alignment grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(VIEWPORT_WIDTH / 3, 0);
    ctx.lineTo(VIEWPORT_WIDTH / 3, VIEWPORT_HEIGHT);
    ctx.moveTo((VIEWPORT_WIDTH * 2) / 3, 0);
    ctx.lineTo((VIEWPORT_WIDTH * 2) / 3, VIEWPORT_HEIGHT);
    ctx.moveTo(0, VIEWPORT_HEIGHT / 3);
    ctx.lineTo(VIEWPORT_WIDTH, VIEWPORT_HEIGHT / 3);
    ctx.moveTo(0, (VIEWPORT_HEIGHT * 2) / 3);
    ctx.lineTo(VIEWPORT_WIDTH, (VIEWPORT_HEIGHT * 2) / 3);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.setLineDash([]);
    ctx.strokeRect(1, 1, VIEWPORT_WIDTH - 2, VIEWPORT_HEIGHT - 2);
    ctx.restore();
  }, [imageLoaded, zoom, rotation, pan, getBaseScale]);

  useEffect(() => {
    if (isOpen && imageLoaded) {
      drawInteractiveCanvas();
    }
  }, [isOpen, imageLoaded, drawInteractiveCanvas]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      const touch = e.touches[0];
      setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPan({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => setIsDragging(false);

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setFitMode('cover');
    setPan({ x: 0, y: 0 });
  };

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
    setPan({ x: 0, y: 0 });
  };

  const handleApplyCrop = () => {
    const img = imageRef.current;
    if (!img) {
      onCropComplete(imageSrc);
      return;
    }

    try {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = OUTPUT_WIDTH;
      exportCanvas.height = OUTPUT_HEIGHT;
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) {
        onCropComplete(imageSrc);
        return;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.fillStyle = GALLERY_MAT_BG;
      ctx.fillRect(0, 0, OUTPUT_WIDTH, OUTPUT_HEIGHT);

      const ratio = OUTPUT_WIDTH / VIEWPORT_WIDTH;
      const baseScale = getBaseScale(img, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
      const effectiveScale = baseScale * zoom * ratio;

      ctx.save();
      ctx.translate(OUTPUT_WIDTH / 2, OUTPUT_HEIGHT / 2);
      ctx.rotate((rotation * Math.PI) / 180);

      const rad = (-rotation * Math.PI) / 180;
      const rotPanX = pan.x * ratio * Math.cos(rad) - pan.y * ratio * Math.sin(rad);
      const rotPanY = pan.x * ratio * Math.sin(rad) + pan.y * ratio * Math.cos(rad);
      ctx.translate(rotPanX, rotPanY);

      const w = img.naturalWidth * effectiveScale;
      const h = img.naturalHeight * effectiveScale;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();

      let croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.78);
      if (croppedDataUrl.length > 115000) {
        croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.62);
      }
      if (croppedDataUrl.length > 145000) {
        croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.5);
      }
      onCropComplete(croppedDataUrl);
    } catch {
      // Fallback for cross-origin external URLs that taint canvas
      onCropComplete(imageSrc);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-700/80 bg-[#10141f] text-[#FAF9F6] shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-700/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[#FAF9F6]"
              style={{
                backgroundColor: `${accentColor}30`,
                borderColor: `${accentColor}65`,
                color: '#FAF9F6',
              }}
            >
              <Crop className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-sm sm:text-base text-[#FAF9F6] truncate">
                Edit &amp; Crop Artwork Photo (4:3 Fixed){queuePositionLabel ? ` · ${queuePositionLabel}` : ''}
              </h3>
              <p className="text-[11px] text-slate-300">
                Fixed AO Mart gallery size (800 × 600 px) · Drag to pan, zoom, rotate, or fit full artwork
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:text-[#FAF9F6] hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close crop modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cropper Body */}
        <div className="p-5 flex flex-col items-center space-y-4">
          <div
            className="relative w-full max-w-[400px] aspect-[4/3] rounded-xl overflow-hidden border-2 shadow-xl bg-[#F4F2ED] select-none cursor-grab active:cursor-grabbing"
            style={{ borderColor: accentColor }}
          >
            {loadError ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-xs text-slate-600">
                <p className="font-semibold text-slate-900">Unable to preview image on canvas</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  You can still apply this image directly or upload a photo from your device.
                </p>
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                width={VIEWPORT_WIDTH}
                height={VIEWPORT_HEIGHT}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="touch-none block w-full h-full"
              />
            )}

            <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] text-[#FAF9F6] pointer-events-none">
              <Move className="h-3 w-3" />
              <span>Drag to Pan</span>
            </div>

            <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] text-[#FAF9F6] font-mono pointer-events-none">
              4:3 · 800×600 px
            </div>
          </div>

          {/* Controls: Zoom, Fit/Fill Mode, Rotate & Reset */}
          <div className="w-full max-w-md space-y-3">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg bg-[#1a2030] border border-slate-700 text-slate-300 hover:text-[#FAF9F6] transition-colors cursor-pointer"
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
                  style={{ accentColor }}
                />
                <span className="text-[11px] font-mono text-slate-200 w-10 text-right tabular-nums">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg bg-[#1a2030] border border-slate-700 text-slate-300 hover:text-[#FAF9F6] transition-colors cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>

            {/* Frame Mode, Rotate, Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="inline-flex rounded-xl border border-slate-700 bg-[#1a2030] p-0.5 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('cover');
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    fitMode === 'cover'
                      ? 'bg-[#FAF9F6] text-slate-950'
                      : 'text-slate-300 hover:text-[#FAF9F6]'
                  }`}
                >
                  <Maximize2 className="h-3 w-3" />
                  <span>Fill 4:3</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFitMode('contain');
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                    fitMode === 'contain'
                      ? 'bg-[#FAF9F6] text-slate-950'
                      : 'text-slate-300 hover:text-[#FAF9F6]'
                  }`}
                >
                  <Minimize2 className="h-3 w-3" />
                  <span>Fit Full Art</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-700 bg-[#1a2030] text-slate-200 hover:text-[#FAF9F6] hover:border-slate-500 transition-colors cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Rotate 90°</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-700 bg-[#1a2030] text-slate-300 hover:text-[#FAF9F6] transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-4 border-t border-slate-700/80 flex items-center justify-end gap-2.5 bg-[#0b0e16]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-[#FAF9F6] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApplyCrop}
            className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-[#FAF9F6] transition-all shadow-md active:scale-95 cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>Apply Fixed 4:3 Photo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
