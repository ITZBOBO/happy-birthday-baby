'use client';

import { useEffect, useRef } from 'react';
import { createSeededRandom } from '@/lib/seededRandom';
import styles from './StarryNightCanvas.module.css';

interface StarryNightCanvasProps {
  /** Adds subtle floating soft blush/lavender hearts drifting upward */
  showFloatingHearts?: boolean;
  paused?: boolean;
}

interface TwinkleStar {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  speed: number;
  phase: number;
  color: string;
}

interface DriftHeart {
  x: number;
  y: number;
  size: number;
  vy: number;
  swayPhase: number;
  alpha: number;
  color: string;
}

function drawMiniHeart(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.25);
  ctx.bezierCurveTo(x, y, x - size * 0.5, y, x - size * 0.5, y + size * 0.32);
  ctx.bezierCurveTo(x - size * 0.5, y + size * 0.62, x, y + size * 0.85, x, y + size);
  ctx.bezierCurveTo(x, y + size * 0.85, x + size * 0.5, y + size * 0.62, x + size * 0.5, y + size * 0.32);
  ctx.bezierCurveTo(x + size * 0.5, y, x, y, x, y + size * 0.25);
  ctx.fill();
}

/**
 * Ultra-lightweight 60fps starry midnight-blue sky canvas with delicate
 * twinkling stars and optional gently rising blush-lavender hearts.
 */
export function StarryNightCanvas({
  showFloatingHearts = false,
  paused = false,
}: StarryNightCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heartsEnabledRef = useRef(showFloatingHearts);

  useEffect(() => {
    heartsEnabledRef.current = showFloatingHearts;
  }, [showFloatingHearts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = createSeededRandom(20261221);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const starCount = width < 640 ? 95 : 165;
    const palette = ['#F8FAFC', '#E2E8F0', '#DDD6FE', '#C4B5FD', '#F5B7D1'];

    const stars: TwinkleStar[] = Array.from({ length: starCount }, () => ({
      x: rand() * width,
      y: rand() * height,
      r: 0.55 + rand() * 1.45,
      baseAlpha: 0.28 + rand() * 0.65,
      speed: 0.5 + rand() * 1.6,
      phase: rand() * Math.PI * 2,
      color: palette[Math.floor(rand() * palette.length)],
    }));

    const heartColors = ['#F5B7D1', '#F472B6', '#DDD6FE', '#C4B5FD'];
    const hearts: DriftHeart[] = Array.from({ length: 16 }, () => ({
      x: rand() * width,
      y: rand() * height,
      size: 6 + rand() * 8,
      vy: 14 + rand() * 20,
      swayPhase: rand() * Math.PI * 2,
      alpha: 0.22 + rand() * 0.42,
      color: heartColors[Math.floor(rand() * heartColors.length)],
    }));

    let rafId = 0;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (const s of stars) {
        const twinkle = prefersReduced ? 0.82 : 0.48 + 0.52 * Math.sin(t * s.speed + s.phase);
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (heartsEnabledRef.current && !prefersReduced) {
        for (const h of hearts) {
          h.y -= h.vy * dt;
          if (h.y < -20) {
            h.y = height + 18;
            h.x = Math.random() * width;
          }
          const hx = h.x + Math.sin(t * 1.1 + h.swayPhase) * 14;
          ctx.globalAlpha = h.alpha;
          ctx.fillStyle = h.color;
          drawMiniHeart(ctx, hx, h.y, h.size);
        }
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced && !paused) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render(performance.now());
    if (!prefersReduced && !paused) {
      rafId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [paused]);

  return (
    <div className={styles.canvasWrap} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
