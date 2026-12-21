'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Flower2, RotateCcw, Sparkles, Wind } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { SpatialOverlay } from './SpatialOverlay';
import { NarrationControls } from '@/components/shared/NarrationControls';
import spatialStyles from './SpatialOverlay.module.css';
import styles from './BirthdayGarden.module.css';

export function BirthdayGarden({ onClose }: { onClose: () => void }) {
  const garden = EXPERIENCE_CONTENT.birthdayGarden;
  const cakeWishMade = useExperienceStore((s) => s.cakeWishMade);
  const completeCakeWish = useExperienceStore((s) => s.completeCakeWish);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);

  const litCandles = useSceneInteractionStore((s) => s.litCandles);
  const moonflowerTaps = useSceneInteractionStore((s) => s.moonflowerTaps);
  const blowOutAllCandles = useSceneInteractionStore((s) => s.blowOutAllCandles);
  const relightAllCandles = useSceneInteractionStore((s) => s.relightAllCandles);
  const tapMoonflower = useSceneInteractionStore((s) => s.tapMoonflower);

  const allBlownOut = litCandles.every((lit) => !lit);
  const moonflowerFound = discoveredSecrets.includes(garden.secretMoonflower.secretId);

  const handleBlowAll = () => {
    const blown = blowOutAllCandles();
    if (blown) completeCakeWish();
  };

  const handleTapMoonflower = () => {
    if (moonflowerFound) return;
    const taps = tapMoonflower();
    if (taps >= garden.secretMoonflower.tapsRequired) {
      discoverSecret(garden.secretMoonflower.secretId);
    }
  };

  return (
    <SpatialOverlay
      eyebrow="Destination C · Live 3D Midnight Garden"
      title={garden.title}
      subtitle="Orbit the 3D cake · Tap individual flickering 3D candle flames or make a wish below."
      onClose={onClose}
    >
      <AnimatePresence>
        {(allBlownOut || cakeWishMade) && (
          <motion.div
            className={spatialStyles.floatingCard}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ textAlign: 'center' }}
          >
            <h3 className={`${styles.wishTitle} celestial-shimmer-text`}>
              {garden.postWishTitle}
            </h3>
            <p className={styles.wishMessage}>{garden.postWishMessage}</p>
            <NarrationControls
              itemId="garden-birthday-wish"
              label="Birthday Wish"
              textToSpeak={garden.postWishMessage}
              recordedAudioSrc={garden.recordedAudioSrc}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {moonflowerFound && (
          <motion.div
            className={spatialStyles.floatingCard}
            style={{ maxWidth: 480, padding: '0.85rem 1.1rem', textAlign: 'center' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: '#f5c6db' }}>
              <Sparkles size={13} style={{ display: 'inline', marginRight: 6 }} />
              {garden.secretMoonflower.title}
            </p>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {garden.secretMoonflower.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={spatialStyles.interactiveStrip}>
        {!allBlownOut ? (
          <button
            type="button"
            className={`${spatialStyles.pillAction} ${spatialStyles.pillActionActive}`}
            onClick={handleBlowAll}
          >
            <Wind size={15} aria-hidden="true" />
            <span>{garden.blowActionLabel}</span>
          </button>
        ) : (
          <button
            type="button"
            className={spatialStyles.pillAction}
            onClick={relightAllCandles}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Relight the candles</span>
          </button>
        )}

        <button
          type="button"
          className={spatialStyles.pillAction}
          onClick={handleTapMoonflower}
          aria-label="Glowing midnight moonflower"
        >
          <Flower2 size={14} color={moonflowerFound ? '#f5b7d1' : '#c4b5fd'} aria-hidden="true" />
          <span>
            {moonflowerFound
              ? 'Moonflower in full bloom'
              : moonflowerTaps > 0
                ? `Moonflower stirs… (${moonflowerTaps}/${garden.secretMoonflower.tapsRequired})`
                : 'Glowing Moonflower'}
          </span>
        </button>
      </div>
    </SpatialOverlay>
  );
}
