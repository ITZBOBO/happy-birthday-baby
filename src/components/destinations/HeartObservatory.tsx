'use client';

import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Sparkles, Star, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { ObservatoryStar, ObservatoryStarCategory } from '@/config/content.types';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { SpatialOverlay } from './SpatialOverlay';
import { NarrationControls } from '@/components/shared/NarrationControls';
import spatialStyles from './SpatialOverlay.module.css';
import styles from './HeartObservatory.module.css';

const CATEGORY_LABELS: Record<ObservatoryStarCategory, string> = {
  reason: 'Reason I Love You',
  compliment: 'What I Adore About You',
  memory: 'A Memory Held Close',
  promise: 'A Quiet Promise',
};

export function HeartObservatory({ onClose }: { onClose: () => void }) {
  const litStars = useExperienceStore((s) => s.litStars);
  const lightStar = useExperienceStore((s) => s.lightStar);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);

  const selectedStarId = useSceneInteractionStore((s) => s.selectedStarId);
  const setSelectedStarId = useSceneInteractionStore((s) => s.setSelectedStarId);

  useEffect(() => {
    return () => setSelectedStarId(null);
  }, [setSelectedStarId]);

  const heartStars = useMemo(
    () => EXPERIENCE_CONTENT.observatoryStars.filter((s) => s.partOfHeart),
    []
  );

  const selectedStar =
    EXPERIENCE_CONTENT.observatoryStars.find((s) => s.id === selectedStarId) ?? null;
  const heartLitCount = heartStars.filter((s) => litStars.includes(s.id)).length;

  const handleSelectStar = (star: ObservatoryStar) => {
    setSelectedStarId(star.id);
    lightStar(star.id);
    if (star.tier === 'secret' && star.secretId) {
      discoverSecret(star.secretId);
    }
  };

  return (
    <SpatialOverlay
      eyebrow="Destination B · Live 3D Constellation"
      title="Heart Observatory"
      subtitle={`Drag to orbit the 3D heart constellation · Tap any crystal star to light it (${heartLitCount}/${heartStars.length} lit).`}
      onClose={onClose}
    >
      <AnimatePresence mode="wait">
        {selectedStar && (
          <motion.aside
            key={selectedStar.id}
            className={spatialStyles.floatingCard}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            aria-live="polite"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={styles.categoryBadge}>
                {selectedStar.tier === 'secret' ? (
                  <Sparkles size={12} aria-hidden="true" />
                ) : (
                  <Heart size={12} aria-hidden="true" />
                )}
                {selectedStar.tier === 'secret'
                  ? 'Secret Star Found'
                  : CATEGORY_LABELS[selectedStar.category]}
              </span>
              <button
                type="button"
                onClick={() => setSelectedStarId(null)}
                aria-label="Close star message"
                style={{ color: 'var(--text-muted)', padding: 4 }}
              >
                <X size={15} />
              </button>
            </div>

            <h3 className={styles.starTitle} style={{ fontSize: '1.5rem' }}>
              {selectedStar.label}
            </h3>
            <p className={styles.starMessage} style={{ fontSize: '1.15rem' }}>
              &ldquo;{selectedStar.message}&rdquo;
            </p>

            <NarrationControls
              itemId={`star-${selectedStar.id}`}
              label={selectedStar.label}
              textToSpeak={selectedStar.message}
              recordedAudioSrc={selectedStar.recordedAudioSrc}
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Accessible starlight constellation dock synced with 3D stars */}
      <div className={spatialStyles.interactiveStrip} role="group" aria-label="Heart constellation stars">
        {heartStars.map((star) => {
          const isLit = litStars.includes(star.id);
          const isSelected = selectedStarId === star.id;
          return (
            <button
              key={star.id}
              type="button"
              className={`${spatialStyles.pillAction} ${
                isSelected || isLit ? spatialStyles.pillActionActive : ''
              }`}
              onClick={() => handleSelectStar(star)}
              aria-label={`Star: ${star.label}`}
            >
              <Star size={12} fill={isLit ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{star.label}</span>
            </button>
          );
        })}
      </div>
    </SpatialOverlay>
  );
}
