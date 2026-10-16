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
} from 'lucide-react';

interface ProfilePhotoCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onCropComplete: (croppedDataUrl: string) => void;
  onClose: () => void;
  accentColor?: string;
}

const VIEWPORT_SIZE = 300; // 1:1 Aspect ratio square viewport
const OUTPUT_SIZE = 500;   // High resolution 1:1 export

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
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load image whenever imageSrc changes
  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
      setZoom(1);
      setRotation(0);
      setPan({ x: 0, y: 0 });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Render on interactive canvas
  const drawInteractiveCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img || !imageLoaded) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, VIEWPORT_SIZE, VIEWPORT_SIZE);

    // Calculate base cover scale
    const baseScale = Math.max(
      VIEWPORT_SIZE / img.naturalWidth,
      VIEWPORT_SIZE / img.naturalHeight
    );
    const effectiveScale = baseScale * zoom;

    ctx.save();

    // Move to center of canvas
    ctx.translate(VIEWPORT_SIZE / 2, VIEWPORT_SIZE / 2);

    // Apply rotation
    ctx.rotate((rotation * Math.PI) / 180);

    // Apply pan offset
    // Account for rotation on pan offset
    const rad = (-rotation * Math.PI) / 180;
    const rotPanX = pan.x * Math.cos(rad) - pan.y * Math.sin(rad);
    const rotPanY = pan.x * Math.sin(rad) + pan.y * Math.cos(rad);

    ctx.translate(rotPanX, rotPanY);

    // Apply scale and draw centered
    const w = img.naturalWidth * effectiveScale;
    const h = img.naturalHeight * effectiveScale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);

    ctx.restore();

    // Draw circular guideline overlay
    ctx.save();
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.7)'; // cyan
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(VIEWPORT_SIZE / 2, VIEWPORT_SIZE / 2, VIEWPORT_SIZE / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle corner markers for 1:1 box
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, VIEWPORT_SIZE - 2, VIEWPORT_SIZE - 2);
    ctx.restore();
  }, [imageLoaded, zoom, rotation, pan]);

  useEffect(() => {
    if (isOpen && imageLoaded) {
      drawInteractiveCanvas();
    }
  }, [isOpen, imageLoaded, drawInteractiveCanvas]);

  // Drag / Pan Handlers (Mouse & Touch)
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

  const handleMouseUp = () => {
    setIsDragging(false);
  };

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

  const handleTouchEnd = () => {
    setIsDragging(false);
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

  // Perform final high-res 1:1 crop
  const handleApplyCrop = () => {
    const img = imageRef.current;
    if (!img) return;

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = OUTPUT_SIZE;
    exportCanvas.height = OUTPUT_SIZE;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    // High quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const ratio = OUTPUT_SIZE / VIEWPORT_SIZE;

    const baseScale = Math.max(
      VIEWPORT_SIZE / img.naturalWidth,
      VIEWPORT_SIZE / img.naturalHeight
    );
    const effectiveScale = baseScale * zoom * ratio;

    ctx.save();
    ctx.translate(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2);
    ctx.rotate((rotation * Math.PI) / 180);

    const rad = (-rotation * Math.PI) / 180;
    const rotPanX = (pan.x * ratio) * Math.cos(rad) - (pan.y * ratio) * Math.sin(rad);
    const rotPanY = (pan.x * ratio) * Math.sin(rad) + (pan.y * ratio) * Math.cos(rad);

    ctx.translate(rotPanX, rotPanY);

    const w = img.naturalWidth * effectiveScale;
    const h = img.naturalHeight * effectiveScale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);

    ctx.restore();

    // Export 1:1 image
    const croppedDataUrl = exportCanvas.toDataURL('image/jpeg', 0.95);
    onCropComplete(croppedDataUrl);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-neutral-800 bg-[#10141f] text-neutral-100 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg border text-white"
              style={{ backgroundColor: `${accentColor}25`, borderColor: `${accentColor}50`, color: accentColor }}
            >
              <Crop className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm sm:text-base text-white">
                Crop Profile Photo (1:1 Ratio)
              </h3>
              <p className="text-[11px] text-neutral-400">
                Drag to reposition · Scroll or use slider to zoom
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cropper Body */}
        <div className="p-5 flex flex-col items-center space-y-4">
          {/* Interactive 1:1 Crop Viewport */}
          <div
            className="relative rounded-2xl overflow-hidden border-2 shadow-xl bg-black select-none cursor-grab active:cursor-grabbing"
            style={{ borderColor: accentColor }}
          >
            <canvas
              ref={canvasRef}
              width={VIEWPORT_SIZE}
              height={VIEWPORT_SIZE}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              className="touch-none block"
            />

            {/* Helper overlay hints */}
            <div
              className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-black/75 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] pointer-events-none"
              style={{ color: accentColor }}
            >
              <Move className="h-3 w-3" />
              <span>Drag to Pan</span>
            </div>

            <div className="absolute bottom-2.5 right-2.5 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded text-[10px] text-neutral-300 font-mono pointer-events-none">
              1:1 Fixed Square
            </div>
          </div>

          {/* Controls: Zoom & Rotate */}
          <div className="w-full max-w-sm space-y-3">
            {/* Zoom Slider */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, z - 0.2))}
                className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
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
                  className="w-full h-1.5 bg-neutral-800 rounded-lg cursor-pointer"
                  style={{ accentColor: accentColor }}
                />
                <span className="text-[11px] font-mono text-neutral-400 w-10 text-right">
                  {zoom.toFixed(1)}x
                </span>
              </div>

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, z + 0.2))}
                className="p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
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
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-300 hover:text-white hover:border-neutral-700 transition-colors"
              >
                <RotateCw className="h-3.5 w-3.5" style={{ color: accentColor }} />
                <span>Rotate 90°</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-400 hover:text-neutral-200 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-5 py-4 border-t border-neutral-800 flex items-center justify-end gap-2.5 bg-[#0b0e16]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleApplyCrop}
            className="inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold text-white transition-all shadow-md active:scale-95"
            style={{ backgroundColor: accentColor }}
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            <span>Apply 1:1 Crop</span>
          </button>
        </div>
      </div>
    </div>
  );
};
