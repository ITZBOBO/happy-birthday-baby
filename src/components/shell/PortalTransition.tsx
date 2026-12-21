'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { EXPERIENCE_CONTENT } from '@/config/content';
import styles from './PortalTransition.module.css';

interface PortalTransitionProps {
  onComplete: () => void;
}

/**
 * Smooth cinematic portal transition bridging Stage 3 (Personal Birthday Video)
 * into Stage 4 (The Celestial 3D Universe).
 */
export function PortalTransition({ onComplete }: PortalTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bloomRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      const timer = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(timer);
    }

    const tl = gsap.timeline({
      onComplete,
    });

    tl.fromTo(
      textRef.current,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }
    )
      .fromTo(
        ringRef.current,
        { scale: 0.35, opacity: 0 },
        { scale: 4.5, opacity: 0.85, duration: 1.5, ease: 'power2.in' },
        0.35
      )
      .fromTo(
        bloomRef.current,
        { scale: 0.25, opacity: 0 },
        { scale: 6.5, opacity: 0.92, duration: 1.35, ease: 'power3.in' },
        0.6
      )
      .to(
        rootRef.current,
        { opacity: 0, duration: 0.75, ease: 'power2.out' },
        1.85
      );

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div ref={rootRef} className={styles.portal} role="status" aria-live="polite">
      <div ref={bloomRef} className={styles.bloom} aria-hidden="true" />
      <div ref={ringRef} className={styles.ring} aria-hidden="true" />
      <div ref={textRef}>
        <p className={styles.caption}>Welcome to your little universe…</p>
        <p className={styles.subcaption}>{EXPERIENCE_CONTENT.recipient.fullName}</p>
      </div>
    </div>
  );
}
