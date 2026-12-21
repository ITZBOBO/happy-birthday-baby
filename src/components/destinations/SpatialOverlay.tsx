'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import styles from './SpatialOverlay.module.css';

interface SpatialOverlayProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
}

/**
 * Transparent spatial HUD framing a live interactive 3D destination world.
 * Uses `pointer-events: none` across the center so the user can freely orbit,
 * zoom, and click 3D frames, stars, candles, envelopes, and music boxes!
 */
export function SpatialOverlay({
  eyebrow,
  title,
  subtitle,
  onClose,
  children,
}: SpatialOverlayProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <motion.div
      className={styles.spatialRoot}
      role="dialog"
      aria-modal="false"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.38 }}
    >
      <div className={styles.topBar}>
        <button type="button" className={styles.backBtn} onClick={onClose}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Galaxy</span>
        </button>

        <header className={styles.titleBadge}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h2 className={`${styles.title} celestial-shimmer-text`}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </header>

        <div style={{ width: 120 }} aria-hidden="true" />
      </div>

      <div className={styles.bottomDock}>{children}</div>
    </motion.div>
  );
}
