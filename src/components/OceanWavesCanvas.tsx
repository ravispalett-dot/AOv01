import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const OceanWavesCanvas: React.FC<{
  className?: string;
  forceLightMode?: boolean;
  oceanBlueMode?: boolean;
}> = ({ className, forceLightMode, oceanBlueMode }) => {
  const { currentUser, currentView, isArtExplorer } = useApp();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isLight = Boolean(
    !oceanBlueMode &&
      (forceLightMode || currentView === 'landing' || currentView === 'profile' || isArtExplorer || !currentUser)
  );
  const isLoggedOut = isLight;
  const canvasBg = oceanBlueMode ? 'transparent' : isLight ? '#ffffff' : '#0b0c0e';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let step = 0;

    const resize = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resize();
    window.addEventListener('resize', resize);

    // Wave layer configuration
    const layers = [
      {
        amplitude: 28,
        wavelength: 0.0035,
        speed: 0.012,
        phase: 0,
        yOffset: 0.42,
        fill: (_w: number, h: number) => {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          if (oceanBlueMode) {
            grad.addColorStop(0, 'rgba(14, 165, 233, 0.22)');
            grad.addColorStop(1, 'rgba(3, 52, 98, 0.55)');
          } else if (isLoggedOut) {
            grad.addColorStop(0, 'rgba(186, 230, 253, 0.35)');
            grad.addColorStop(1, 'rgba(224, 242, 254, 0.65)');
          } else {
            grad.addColorStop(0, 'rgba(8, 30, 52, 0.4)');
            grad.addColorStop(1, 'rgba(3, 10, 20, 0.95)');
          }
          return grad;
        },
      },
      {
        amplitude: 38,
        wavelength: 0.0042,
        speed: -0.016,
        phase: 1.8,
        yOffset: 0.52,
        fill: (_w: number, h: number) => {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          if (oceanBlueMode) {
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
            grad.addColorStop(0.5, 'rgba(2, 132, 199, 0.38)');
            grad.addColorStop(1, 'rgba(4, 42, 82, 0.72)');
          } else if (isLoggedOut) {
            grad.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
            grad.addColorStop(0.5, 'rgba(125, 211, 252, 0.5)');
            grad.addColorStop(1, 'rgba(240, 249, 255, 0.8)');
          } else {
            grad.addColorStop(0, 'rgba(6, 78, 110, 0.35)');
            grad.addColorStop(0.5, 'rgba(8, 40, 68, 0.6)');
            grad.addColorStop(1, 'rgba(2, 6, 12, 0.98)');
          }
          return grad;
        },
      },
      {
        amplitude: 44,
        wavelength: 0.0055,
        speed: 0.022,
        phase: 3.4,
        yOffset: 0.64,
        fill: (_w: number, h: number) => {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          if (oceanBlueMode) {
            grad.addColorStop(0, 'rgba(14, 165, 233, 0.34)');
            grad.addColorStop(0.35, 'rgba(3, 105, 161, 0.52)');
            grad.addColorStop(1, 'rgba(4, 34, 68, 0.86)');
          } else if (isLoggedOut) {
            grad.addColorStop(0, 'rgba(14, 165, 233, 0.35)');
            grad.addColorStop(0.3, 'rgba(186, 230, 253, 0.6)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.92)');
          } else {
            grad.addColorStop(0, 'rgba(14, 116, 144, 0.45)');
            grad.addColorStop(0.3, 'rgba(6, 70, 95, 0.5)');
            grad.addColorStop(1, 'rgba(2, 6, 12, 1)');
          }
          return grad;
        },
      },
      {
        amplitude: 32,
        wavelength: 0.007,
        speed: -0.028,
        phase: 5.2,
        yOffset: 0.76,
        fill: (_w: number, h: number) => {
          const grad = ctx.createLinearGradient(0, 0, 0, h);
          if (oceanBlueMode) {
            grad.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
            grad.addColorStop(0.28, 'rgba(7, 89, 133, 0.62)');
            grad.addColorStop(1, 'rgba(3, 28, 58, 0.94)');
          } else if (isLoggedOut) {
            grad.addColorStop(0, 'rgba(6, 182, 212, 0.35)');
            grad.addColorStop(0.2, 'rgba(56, 189, 248, 0.45)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
          } else {
            grad.addColorStop(0, 'rgba(6, 182, 212, 0.35)');
            grad.addColorStop(0.2, 'rgba(8, 47, 73, 0.7)');
            grad.addColorStop(1, 'rgba(3, 7, 18, 1)');
          }
          return grad;
        },
      },
    ];

    // Glints / Reflection particles on crests
    const glints = Array.from({ length: 45 }).map(() => ({
      xRatio: Math.random(),
      yOffset: Math.random() * 40 - 20,
      radius: Math.random() * 2 + 1,
      speed: Math.random() * 0.001 + 0.0005,
      alpha: Math.random() * 0.7 + 0.3,
      alphaSpeed: Math.random() * 0.03 + 0.01,
    }));

    const render = () => {
      step += 1;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;

      ctx.clearRect(0, 0, w, h);

      // Render each rolling harmonic wave
      layers.forEach((layer, idx) => {
        ctx.beginPath();
        const baseHeight = h * layer.yOffset;
        ctx.moveTo(0, h);
        ctx.lineTo(0, baseHeight);

        // Plot wave points across width
        for (let x = 0; x <= w; x += 6) {
          const y =
            baseHeight +
            Math.sin(x * layer.wavelength + step * layer.speed + layer.phase) * layer.amplitude +
            Math.cos(x * layer.wavelength * 0.5 + step * layer.speed * 0.7) * (layer.amplitude * 0.35);

          ctx.lineTo(x, y);
        }

        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = layer.fill(w, h);
        ctx.fill();

        // Wave crest highlight line
        ctx.lineWidth = 1.5;
        if (oceanBlueMode) {
          ctx.strokeStyle = idx === 3 ? 'rgba(186, 230, 253, 0.55)' : 'rgba(125, 211, 252, 0.32)';
        } else if (isLoggedOut) {
          ctx.strokeStyle = idx === 3 ? 'rgba(2, 132, 199, 0.45)' : 'rgba(56, 189, 248, 0.3)';
        } else {
          ctx.strokeStyle = idx === 3 ? 'rgba(103, 232, 249, 0.45)' : 'rgba(56, 189, 248, 0.25)';
        }
        ctx.stroke();
      });

      // Render specular ocean reflections & sparkles
      glints.forEach((g) => {
        g.xRatio += g.speed;
        if (g.xRatio > 1) g.xRatio = 0;
        const x = g.xRatio * w;

        // Position glint on foreground wave crest
        const fgWave = layers[3];
        const baseHeight = h * fgWave.yOffset;
        const waveY =
          baseHeight +
          Math.sin(x * fgWave.wavelength + step * fgWave.speed + fgWave.phase) * fgWave.amplitude;

        const y = waveY + g.yOffset;
        const dynamicAlpha = Math.abs(Math.sin(step * g.alphaSpeed)) * g.alpha;

        ctx.beginPath();
        ctx.arc(x, y, g.radius, 0, Math.PI * 2);
        if (oceanBlueMode) {
          ctx.fillStyle = `rgba(224, 242, 254, ${dynamicAlpha})`;
          ctx.shadowColor = 'rgba(56, 189, 248, 0.85)';
        } else if (isLoggedOut) {
          ctx.fillStyle = `rgba(2, 132, 199, ${dynamicAlpha})`;
          ctx.shadowColor = 'rgba(6, 182, 212, 0.6)';
        } else {
          ctx.fillStyle = `rgba(165, 243, 252, ${dynamicAlpha})`;
          ctx.shadowColor = 'rgba(34, 211, 238, 0.8)';
        }
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [isLoggedOut, oceanBlueMode]);

  return (
    <canvas
      ref={canvasRef}
      style={{ backgroundColor: canvasBg }}
      className={`absolute inset-0 h-full w-full pointer-events-none opacity-85 transition-colors duration-300 ${className || ''}`}
    />
  );
};
