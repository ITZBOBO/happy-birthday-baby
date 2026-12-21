'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { KeyRound, Sparkles, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import {
  evaluatePuzzleAnswer,
  useExperienceStore,
} from '@/store/useExperienceStore';
import styles from './UnlockPuzzleModal.module.css';

interface UnlockPuzzleModalProps {
  puzzleId: string;
  onUnlocked: () => void;
  onClose: () => void;
}

export function UnlockPuzzleModal({
  puzzleId,
  onUnlocked,
  onClose,
}: UnlockPuzzleModalProps) {
  const puzzle = EXPERIENCE_CONTENT.unlockPuzzles[puzzleId];
  const solvePuzzle = useExperienceStore((s) => s.solvePuzzle);
  const setCompanionWhisper = useExperienceStore((s) => s.setCompanionWhisper);
  const setCompanionOpen = useExperienceStore((s) => s.setCompanionOpen);

  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!puzzle) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (evaluatePuzzleAnswer(puzzleId, answer)) {
      solvePuzzle(puzzleId);
      onUnlocked();
    } else {
      setFeedback('Not quite that one—try again gently, or ask Bobo’s Little Messenger for a hint ✨');
    }
  };

  const handleAskHint = () => {
    setCompanionWhisper(puzzle.companionHint);
    setCompanionOpen(true);
    setFeedback(puzzle.companionHint);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={puzzle.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className={styles.card}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close riddle">
          <X size={16} />
        </button>

        <span className={styles.badge}>
          <KeyRound size={12} aria-hidden="true" />
          Sealed Discovery
        </span>

        <h3 className={styles.title}>{puzzle.title}</h3>
        <p className={styles.question}>{puzzle.question}</p>
        <p className={styles.clue}>Clue: {puzzle.clue}</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="text"
            className={styles.input}
            placeholder="Type your answer…"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (feedback) setFeedback(null);
            }}
            autoFocus
          />

          {feedback && <p className={styles.feedback}>{feedback}</p>}

          <div className={styles.actions}>
            <button type="button" className={styles.hintBtn} onClick={handleAskHint}>
              <Sparkles size={14} aria-hidden="true" />
              <span>Need a hint?</span>
            </button>
            <button type="submit" className={styles.submitBtn}>
              Unlock Surprise
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
