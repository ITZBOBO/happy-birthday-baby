'use client';

import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import styles from './DestinationModalShell.module.css';

interface DestinationModalShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  headerRight?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

export function DestinationModalShell({
  eyebrow,
  title,
  subtitle,
  headerRight,
  onClose,
  children,
}: DestinationModalShellProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <motion.div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className={styles.inner}
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.topRow}>
          <button type="button" className={styles.backBtn} onClick={onClose}>
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Universe</span>
          </button>
          {headerRight}
        </div>

        <header className={styles.headerBlock}>
          <span className={styles.eyebrow}>{eyebrow}</span>
          <h2 className={`${styles.title} celestial-shimmer-text`}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </header>

        <div className={styles.contentArea}>{children}</div>
      </motion.div>
    </motion.div>
  );
}
