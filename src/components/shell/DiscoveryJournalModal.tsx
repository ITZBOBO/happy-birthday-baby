'use client';

import { motion } from 'framer-motion';
import { Check, Lock, Sparkles, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DestinationId } from '@/config/content.types';
import {
  computeDiscoverySummary,
  useExperienceStore,
} from '@/store/useExperienceStore';
import styles from './DiscoveryJournalModal.module.css';

interface DiscoveryJournalModalProps {
  onClose: () => void;
}

export function DiscoveryJournalModal({ onClose }: DiscoveryJournalModalProps) {
  const litStars = useExperienceStore((s) => s.litStars);
  const viewedMemories = useExperienceStore((s) => s.viewedMemories);
  const openedLetters = useExperienceStore((s) => s.openedLetters);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const cakeWishMade = useExperienceStore((s) => s.cakeWishMade);
  const promiseCompleted = useExperienceStore((s) => s.promiseCompleted);
  const openDestination = useExperienceStore((s) => s.openDestination);
  const setCompanionWhisper = useExperienceStore((s) => s.setCompanionWhisper);
  const setCompanionOpen = useExperienceStore((s) => s.setCompanionOpen);

  const summary = computeDiscoverySummary({
    litStars,
    viewedMemories,
    openedLetters,
    unlockedPuzzles,
    discoveredSecrets,
    cakeWishMade,
    promiseCompleted,
  });

  const jumpTo = (id: DestinationId) => {
    onClose();
    openDestination(id);
  };

  const askHint = (hint: string) => {
    onClose();
    setCompanionWhisper(hint);
    setCompanionOpen(true);
  };

  const lockedItems = [
    {
      id: 'locked-memory',
      title: 'Starlit Keepsake Frame',
      destination: 'heart-observatory' as DestinationId,
      unlocked: litStars.length >= 3,
      detail:
        litStars.length >= 3
          ? 'Unlocked on Memory Island!'
          : `Light 3 stars in the Heart Observatory (${litStars.length}/3).`,
    },
    {
      id: 'locked-musicbox',
      title: 'Silver Moon Lullaby',
      destination: 'heart-observatory' as DestinationId,
      unlocked: litStars.length >= 5,
      detail:
        litStars.length >= 5
          ? 'Unlocked in the Dream Room!'
          : `Light 5 stars in the Heart Observatory (${litStars.length}/5).`,
    },
    {
      id: 'locked-letter',
      title: 'Riddle-Sealed Envelope',
      destination: 'dream-room' as DestinationId,
      unlocked: unlockedPuzzles.includes('puzzle-dream-letter'),
      detail: unlockedPuzzles.includes('puzzle-dream-letter')
        ? 'Unsealed in the Dream Room!'
        : 'Solve the gentle celestial riddle inside the Dream Room.',
    },
  ];

  const secrets = Object.values(EXPERIENCE_CONTENT.secretDiscoveries);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Starlight Discovery Journal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        className={styles.panel}
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Saved Locally · Progress Persisted</p>
            <h3 className={`${styles.title} celestial-shimmer-text`}>
              Starlight Discovery Journal ({summary.completed}/{summary.total})
            </h3>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close journal"
          >
            <X size={16} />
          </button>
        </div>

        <section className={styles.section}>
          <h4 className={styles.sectionTitle}>Locked Surprises</h4>
          <div className={styles.grid}>
            {lockedItems.map((item) => (
              <div
                key={item.id}
                className={`${styles.card} ${item.unlocked ? styles.cardDone : ''}`}
              >
                <div className={styles.cardTop}>
                  <span className={styles.cardTitle}>{item.title}</span>
                  <span
                    className={`${styles.statusPill} ${item.unlocked ? styles.statusDone : ''}`}
                  >
                    {item.unlocked ? <Check size={10} style={{ display: 'inline' }} /> : <Lock size={10} style={{ display: 'inline' }} />}{' '}
                    {item.unlocked ? 'Unlocked' : 'Locked'}
                  </span>
                </div>
                <p className={styles.cardMeta}>{item.detail}</p>
                {!item.unlocked && (
                  <button
                    type="button"
                    className={styles.linkBtn}
                    onClick={() => jumpTo(item.destination)}
                  >
                    Go explore →
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h4 className={styles.sectionTitle}>Hidden Secret Discoveries</h4>
          <div className={styles.grid}>
            {secrets.map((secret) => {
              const found = discoveredSecrets.includes(secret.id);
              return (
                <div
                  key={secret.id}
                  className={`${styles.card} ${found ? styles.cardDone : ''}`}
                >
                  <div className={styles.cardTop}>
                    <span className={styles.cardTitle}>
                      {found ? secret.title : 'Hidden Starlight Secret'}
                    </span>
                    <span className={`${styles.statusPill} ${found ? styles.statusDone : ''}`}>
                      <Sparkles size={10} style={{ display: 'inline' }} />{' '}
                      {found ? 'Found' : 'Hidden'}
                    </span>
                  </div>
                  <p className={styles.cardMeta}>
                    {found
                      ? secret.rewardMessage
                      : `Tucked away near ${secret.locationLabel}.`}
                  </p>
                  {!found && (
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => askHint(secret.companionHint)}
                    >
                      Ask Bobo&apos;s Little Messenger for a hint
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </motion.div>
    </div>
  );
}
