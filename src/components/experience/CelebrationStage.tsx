'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import styles from './CelebrationStage.module.css';

interface CelebrationStageProps {
  onContinue: () => void;
}

/**
 * ACT 2: Starry Night Cute Celebration Moment (matching 00:13–00:15 of the video)
 * Glowing candlelit "HAPPY BIRTHDAY" lettering above an adorable animated
 * starlight bunny-cat strumming a golden ukulele/guitar beneath the stars.
 */
export function CelebrationStage({ onContinue }: CelebrationStageProps) {
  const [candlesLit, setCandlesLit] = useState(true);

  useEffect(() => {
    // Auto-advance gracefully after a warm beat if she just watches, or earlier on tap
    const timer = window.setTimeout(() => {
      onContinue();
    }, 6200);
    return () => window.clearTimeout(timer);
  }, [onContinue]);

  const handleOpenAlbum = () => {
    setCandlesLit(false);
    window.setTimeout(onContinue, 320);
  };

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Happy Birthday Celebration"
    >
      <div className={styles.card}>
        {/* Glowing candlelit HAPPY BIRTHDAY lettering */}
        <div className={styles.candlesHeading}>
          <div className={styles.candleRow} aria-label="HAPPY">
            {'HAPPY'.split('').map((ch, idx) => (
              <span key={idx} className={styles.letterCandle}>
                {candlesLit && (
                  <span
                    className={styles.miniFlame}
                    style={{ animationDelay: `${idx * 0.12}s` }}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.candleLetter}>{ch}</span>
              </span>
            ))}
          </div>
          <div className={styles.candleRow} aria-label="BIRTHDAY">
            {'BIRTHDAY'.split('').map((ch, idx) => (
              <span key={idx} className={styles.letterCandle}>
                {candlesLit && (
                  <span
                    className={styles.miniFlame}
                    style={{ animationDelay: `${(idx + 3) * 0.1}s` }}
                    aria-hidden="true"
                  />
                )}
                <span className={styles.candleLetter} style={{ color: '#f5c6db' }}>
                  {ch}
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Custom crafted cute starlight kitty strumming a birthday ukulele */}
        <div className={styles.characterWrap} aria-hidden="true">
          <svg viewBox="0 0 180 180" width="168" height="168" fill="none">
            {/* Soft aura glow behind character */}
            <circle cx="90" cy="96" r="64" fill="url(#catAura)" />
            {/* Party hat */}
            <path d="M78 42 L92 14 L106 42 Z" fill="#c4b5fd" stroke="#f8fafc" strokeWidth="2.5" />
            <circle cx="92" cy="13" r="5" fill="#fde68a" />
            {/* Cute kitty ears */}
            <path d="M58 58 L54 34 L76 48 Z" fill="#f8fafc" stroke="#1e2959" strokeWidth="3" strokeLinejoin="round" />
            <path d="M122 58 L126 34 L104 48 Z" fill="#f8fafc" stroke="#1e2959" strokeWidth="3" strokeLinejoin="round" />
            <path d="M60 52 L58 41 L69 48 Z" fill="#f5b7d1" />
            <path d="M120 52 L122 41 L111 48 Z" fill="#f5b7d1" />
            {/* Round head */}
            <ellipse cx="90" cy="74" rx="34" ry="29" fill="#f8fafc" stroke="#1e2959" strokeWidth="3" />
            {/* Happy closed eyes & rosy cheeks */}
            <path d="M72 72 Q77 66 82 72" stroke="#1e2959" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M98 72 Q103 66 108 72" stroke="#1e2959" strokeWidth="2.8" strokeLinecap="round" />
            <ellipse cx="69" cy="80" rx="5.5" ry="3.2" fill="#f5b7d1" opacity="0.85" />
            <ellipse cx="111" cy="80" rx="5.5" ry="3.2" fill="#f5b7d1" opacity="0.85" />
            {/* Tiny cat smile */}
            <path d="M85 80 Q90 85 95 80" stroke="#1e2959" strokeWidth="2.4" strokeLinecap="round" />
            {/* Chubby body */}
            <ellipse cx="90" cy="126" rx="28" ry="30" fill="#f8fafc" stroke="#1e2959" strokeWidth="3" />
            {/* Tiny golden ukulele */}
            <g transform="rotate(-24 92 122)">
              <rect x="44" y="118" width="42" height="7" rx="3" fill="#fde68a" stroke="#1e2959" strokeWidth="2.2" />
              <ellipse cx="96" cy="121" rx="19" ry="15" fill="#fde68a" stroke="#1e2959" strokeWidth="2.4" />
              <circle cx="95" cy="121" r="5" fill="#92400e" />
            </g>
            {/* Cute paws strumming */}
            <circle cx="72" cy="118" r="7" fill="#f8fafc" stroke="#1e2959" strokeWidth="2.5" />
            <circle cx="104" cy="126" r="7" fill="#f8fafc" stroke="#1e2959" strokeWidth="2.5" />
            {/* Floating musical star notes */}
            <circle cx="142" cy="56" r="3" fill="#fde68a" />
            <circle cx="38" cy="70" r="2.5" fill="#f5b7d1" />
            <defs>
              <radialGradient id="catAura" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#040715" stopOpacity="0" />
              </radialGradient>
            </defs>
          </svg>
        </div>

        <p className={styles.forName}>{EXPERIENCE_CONTENT.recipient.fullName}</p>

        <button type="button" className={styles.heartBtn} onClick={handleOpenAlbum}>
          <Heart size={16} fill="#f5b7d1" color="#f5b7d1" aria-hidden="true" />
          <span>Open your photo album</span>
          <Sparkles size={15} aria-hidden="true" />
        </button>

        <span className={styles.hint}>Make a little birthday wish ✨</span>
      </div>
    </motion.section>
  );
}
