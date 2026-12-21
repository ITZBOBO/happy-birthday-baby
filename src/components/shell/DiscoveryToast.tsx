'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useExperienceStore } from '@/store/useExperienceStore';
import styles from './DiscoveryToast.module.css';

export function DiscoveryToast() {
  const activeToast = useExperienceStore((s) => s.activeToast);
  const dismissToast = useExperienceStore((s) => s.dismissToast);

  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(dismissToast, 5500);
    return () => window.clearTimeout(timer);
  }, [activeToast, dismissToast]);

  return (
    <div className={styles.toastWrap} role="status" aria-live="polite">
      <AnimatePresence>
        {activeToast && (
          <motion.div
            key={activeToast.id}
            className={styles.toast}
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Sparkles size={18} className={styles.icon} aria-hidden="true" />
            <div className={styles.body}>
              <p className={styles.title}>{activeToast.title}</p>
              <p className={styles.message}>{activeToast.message}</p>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={dismissToast}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
