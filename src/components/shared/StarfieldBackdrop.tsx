'use client';

import { useEffect, useRef } from 'react';
import { createSeededRandom } from '@/lib/seededRandom';
import styles from './StarfieldBackdrop.module.css';

interface StarfieldBackdropProps {
  /** Accelerates star drift inward/outward during portal transitions */
  warpIntensity?: number;
  /** Pauses animation loop when covered by the full 3D universe canvas */
  paused?: boolean;
}

interface StarParticle {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  driftX: number;
  driftY: number;
  tint: string;
}

interface DustMote {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function StarfieldBackdrop({
  warpIntensity = 0,
  paused = false,
}: StarfieldBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const warpRef = useRef(warpIntensity);

  useEffect(() => {
    warpRef.current = warpIntensity;
  }, [warpIntensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = createSeededRandom(20261220);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isSmallScreen = width < 768;
    const starCount = isSmallScreen ? 110 : 190;
    const moteCount = isSmallScreen ? 12 : 20;

    const starPalette = ['#F8FAFC', '#E2E8F0', '#DDD6FE', '#C4B5FD', '#BAE6FD', '#F5D0E4'];
    const stars: StarParticle[] = Array.from({ length: starCount }, () => ({
      x: rand() * width,
      y: rand() * height,
      radius: 0.55 + rand() * 1.55,
      baseAlpha: 0.25 + rand() * 0.65,
      twinkleSpeed: 0.4 + rand() * 1.4,
      twinklePhase: rand() * Math.PI * 2,
      driftX: (rand() - 0.5) * 0.09,
      driftY: -0.04 - rand() * 0.1,
      tint: starPalette[Math.floor(rand() * starPalette.length)],
    }));

    const motePalette = [
      'rgba(196, 181, 253, 0.14)',
      'rgba(96, 165, 250, 0.12)',
      'rgba(245, 183, 209, 0.09)',
    ];
    const motes: DustMote[] = Array.from({ length: moteCount }, () => ({
      x: rand() * width,
      y: rand() * height,
      radius: 18 + rand() * 44,
      alpha: 0.18 + rand() * 0.25,
      phase: rand() * Math.PI * 2,
      speed: 0.18 + rand() * 0.25,
      color: motePalette[Math.floor(rand() * motePalette.length)],
    }));

    let shootingStar: ShootingStar | null = null;
    let nextShootingDelay = 4 + rand() * 6;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(width, 1) - 0.5) * 18;
      pointerY = (e.clientY / Math.max(height, 1) - 0.5) * 18;
    };

    if (!prefersReducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    let animationId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      smoothPointerX += (pointerX - smoothPointerX) * 0.04;
      smoothPointerY += (pointerY - smoothPointerY) * 0.04;

      const t = now * 0.001;
      const warp = prefersReducedMotion ? 0 : warpRef.current;
      const cx = width * 0.5;
      const cy = height * 0.5;

      // Soft luminous floating dust motes
      for (const mote of motes) {
        const mx = mote.x + Math.sin(t * mote.speed + mote.phase) * 18 + smoothPointerX * 0.4;
        const my = mote.y + Math.cos(t * mote.speed * 0.8 + mote.phase) * 14 + smoothPointerY * 0.4;
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, mote.radius);
        grad.addColorStop(0, mote.color);
        grad.addColorStop(1, 'rgba(7, 13, 34, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mx, my, mote.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Twinkling stars with optional portal warp streaks
      for (const star of stars) {
        if (!prefersReducedMotion) {
          if (warp > 0.01) {
            const dx = star.x - cx;
            const dy = star.y - cy;
            const factor = 1 + warp * dt * 2.4;
            star.x = cx + dx * factor;
            star.y = cy + dy * factor;
          } else {
            star.x += star.driftX * (dt * 60);
            star.y += star.driftY * (dt * 60);
          }

          if (star.x < -12 || star.x > width + 12 || star.y < -12 || star.y > height + 12) {
            if (warp > 0.01) {
              star.x = cx + (Math.random() - 0.5) * width * 0.35;
              star.y = cy + (Math.random() - 0.5) * height * 0.35;
            } else {
              star.x = ((star.x % width) + width) % width;
              star.y = star.y < -12 ? height + 10 : star.y > height + 12 ? -10 : star.y;
            }
          }
        }

        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.55 + 0.45 * Math.sin(t * star.twinkleSpeed + star.twinklePhase);
        const alpha = Math.min(1, star.baseAlpha * twinkle);
        const px = star.x + smoothPointerX * (star.radius * 0.5);
        const py = star.y + smoothPointerY * (star.radius * 0.5);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.tint;

        if (warp > 0.08) {
          const dx = px - cx;
          const dy = py - cy;
          const dist = Math.hypot(dx, dy) || 1;
          const streakLen = Math.min(48, (dist * 0.08 + 6) * warp);
          ctx.strokeStyle = star.tint;
          ctx.lineWidth = Math.max(0.8, star.radius * 0.9);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - (dx / dist) * streakLen, py - (dy / dist) * streakLen);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(px, py, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Delicate shooting star
      if (!prefersReducedMotion && warp < 0.1) {
        if (!shootingStar) {
          nextShootingDelay -= dt;
          if (nextShootingDelay <= 0) {
            shootingStar = {
              x: width * (0.2 + Math.random() * 0.65),
              y: height * (0.06 + Math.random() * 0.28),
              vx: -260 - Math.random() * 140,
              vy: 110 + Math.random() * 80,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.35,
            };
            nextShootingDelay = 7 + Math.random() * 9;
          }
        } else {
          shootingStar.life += dt;
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          const progress = shootingStar.life / shootingStar.maxLife;
          const opacity = Math.sin(progress * Math.PI) * 0.72;
          const tailX = shootingStar.x - shootingStar.vx * 0.16;
          const tailY = shootingStar.y - shootingStar.vy * 0.16;

          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
          grad.addColorStop(0, `rgba(248, 250, 252, ${opacity})`);
          grad.addColorStop(0.45, `rgba(196, 181, 253, ${opacity * 0.5})`);
          grad.addColorStop(1, 'rgba(196, 181, 253, 0)');

          ctx.globalAlpha = 1;
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          if (shootingStar.life >= shootingStar.maxLife) {
            shootingStar = null;
          }
        }
      }

      ctx.globalAlpha = 1;

      if (!prefersReducedMotion && !paused) {
        animationId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (paused) {
      drawFrame(performance.now());
    } else if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      animationId = window.requestAnimationFrame(drawFrame);
    }

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [paused]);

  return (
    <div className={styles.backdrop} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.vignette} />
    </div>
  );
}
