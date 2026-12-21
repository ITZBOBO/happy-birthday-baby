'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import styles from './StageTransitionBridge.module.css';

interface StageTransitionBridgeProps {
  message: string;
  onContinue: () => void;
}

export function StageTransitionBridge({
  message,
  onContinue,
}: StageTransitionBridgeProps) {
  const advancedRef = useRef(false);

  const advance = () => {
    if (advancedRef.current) return;
    advancedRef.current = true;
    onContinue();
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!advancedRef.current) {
        advancedRef.current = true;
        onContinue();
      }
    }, 4600);

    return () => window.clearTimeout(timer);
  }, [onContinue]);

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(10px)' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      aria-live="polite"
    >
      <div className={styles.content}>
        <motion.div
          className={styles.spark}
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        >
          <Sparkles size={18} aria-hidden="true" />
        </motion.div>

        <motion.p
          className={styles.message}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          {message}
        </motion.p>

        <motion.button
          type="button"
          className={styles.continueBtn}
          onClick={advance}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 1.3 }}
        >
          <span>Show me</span>
          <ArrowRight size={15} aria-hidden="true" />
        </motion.button>
      </div>
    </motion.section>
  );
}
