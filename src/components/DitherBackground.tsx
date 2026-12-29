'use client';

import { useEffect, useRef } from 'react';

interface DitherBackgroundProps {
  className?: string;
  opacity?: number;
  dotColor?: string;
  scale?: number;
}

// 4x4 Bayer ordered dithering threshold matrix (0..15)
const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export default function DitherBackground({
  className = '',
  opacity = 0.24,
  dotColor = '#111110',
  scale = 5,
}: DitherBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / scale);
      rows = Math.ceil(height / scale);
    };

    const draw = (now: number) => {
      const t = (now - startTime) * 0.00055;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = dotColor;

      const dotSize = Math.max(1, scale * 0.54);

      for (let y = 0; y < rows; y++) {
        const ny = y / Math.max(1, rows - 1);
        for (let x = 0; x < cols; x++) {
          const nx = x / Math.max(1, cols - 1);

          // Soft diagonal wave fading cleanly into paper canvas
          const wave =
            Math.sin(nx * 5.2 + t) * 0.35 +
            Math.cos(ny * 4.4 - t * 0.8) * 0.35 +
            Math.sin((nx + ny) * 3.8 + t * 0.6) * 0.3;

          // Fade stronger near right/top edge, lighter near text
          const edgeMask = Math.min(1, Math.max(0, (nx - 0.12) * 1.15));
          const verticalFade = 1 - Math.abs(ny - 0.45) * 1.15;
          const luminance = Math.max(0, Math.min(1, (wave * 0.5 + 0.5) * edgeMask * Math.max(0, verticalFade)));

          const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
          if (luminance > threshold * 0.92 + 0.12) {
            ctx.fillRect(x * scale, y * scale, dotSize, dotSize);
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    resize();
    rafId = window.requestAnimationFrame(draw);

    const ro = new ResizeObserver(() => {
      resize();
      if (prefersReduced) draw(performance.now());
    });
    ro.observe(canvas);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [dotColor, scale]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity,
      }}
    />
  );
}
