'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { audioManager } from '@/lib/audioManager';
import { SpatialOverlay } from './SpatialOverlay';
import { NarrationControls } from '@/components/shared/NarrationControls';
import spatialStyles from './SpatialOverlay.module.css';
import styles from './OurTomorrow.module.css';

export function OurTomorrow({ onClose }: { onClose: () => void }) {
  const tomorrow = EXPERIENCE_CONTENT.ourTomorrow;
  const promiseCompleted = useExperienceStore((s) => s.promiseCompleted);
  const completePromise = useExperienceStore((s) => s.completePromise);

  const step = useSceneInteractionStore((s) => s.tomorrowStep);
  const setTomorrowStep = useSceneInteractionStore((s) => s.setTomorrowStep);
  const advanceTomorrowStep = useSceneInteractionStore((s) => s.advanceTomorrowStep);
  const triggerPromiseSealPulse = useSceneInteractionStore((s) => s.triggerPromiseSealPulse);

  const [visibleParas, setVisibleParas] = useState<number>(
    promiseCompleted ? tomorrow.promiseLetter.paragraphs.length : 1
  );
  const [sealedInStars, setSealedInStars] = useState<boolean>(promiseCompleted);

  useEffect(() => {
    setTomorrowStep(promiseCompleted ? 3 : 0);
  }, [promiseCompleted, setTomorrowStep]);

  const inPromiseClimax = step >= tomorrow.pathwayReflections.length;

  useEffect(() => {
    if (!inPromiseClimax) return;
    if (visibleParas >= tomorrow.promiseLetter.paragraphs.length) {
      completePromise();
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = window.requestAnimationFrame(() =>
        setVisibleParas(tomorrow.promiseLetter.paragraphs.length)
      );
      return () => window.cancelAnimationFrame(frame);
    }

    const timer = window.setTimeout(() => {
      setVisibleParas((p) => Math.min(p + 1, tomorrow.promiseLetter.paragraphs.length));
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [inPromiseClimax, visibleParas, tomorrow.promiseLetter.paragraphs.length, completePromise]);

  return (
    <SpatialOverlay
      eyebrow="Destination E · Final 3D Sanctuary"
      title={tomorrow.title}
      subtitle={tomorrow.subtitle}
      onClose={onClose}
    >
      <AnimatePresence mode="wait">
        {!inPromiseClimax ? (
          <motion.div
            key={`pathway-${step}`}
            className={spatialStyles.floatingCard}
            style={{ textAlign: 'center', alignItems: 'center', maxWidth: 560 }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.pathwayDots} aria-hidden="true">
              {tomorrow.pathwayReflections.map((_, idx) => (
                <span
                  key={idx}
                  className={`${styles.pathStep} ${idx <= step ? styles.pathStepActive : ''}`}
                />
              ))}
            </div>

            <p className={styles.reflectionLine} style={{ minHeight: 'auto', fontSize: '1.45rem' }}>
              &ldquo;{tomorrow.pathwayReflections[step]}&rdquo;
            </p>

            <button type="button" className={styles.walkBtn} onClick={advanceTomorrowStep}>
              <span>
                {step < tomorrow.pathwayReflections.length - 1
                  ? 'Take the next step'
                  : 'Gather the stars'}
              </span>
              {step < tomorrow.pathwayReflections.length - 1 ? (
                <ArrowRight size={16} aria-hidden="true" />
              ) : (
                <Heart size={16} aria-hidden="true" />
              )}
            </button>
          </motion.div>
        ) : (
          <motion.article
            key="promise-climax"
            className={spatialStyles.floatingCard}
            style={{ maxWidth: 680, maxHeight: 'min(56dvh, 490px)' }}
            aria-label="Final Promise Letter"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className={styles.promiseEyebrow}>{tomorrow.promiseLetter.eyebrow}</span>
            <h3 className={`${styles.promiseTitle} celestial-shimmer-text`}>
              {tomorrow.promiseLetter.title}
            </h3>

            <p className={styles.promiseSalutation}>{tomorrow.promiseLetter.salutation}</p>

            {tomorrow.promiseLetter.paragraphs.slice(0, visibleParas).map((para, idx) => (
              <motion.p
                key={idx}
                className={styles.promisePara}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75 }}
              >
                {para}
              </motion.p>
            ))}

            {visibleParas < tomorrow.promiseLetter.paragraphs.length ? (
              <button
                type="button"
                className={styles.quietBtn}
                style={{ alignSelf: 'flex-start' }}
                onClick={() => setVisibleParas(tomorrow.promiseLetter.paragraphs.length)}
              >
                Reveal full letter
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div className={styles.birthdayBanner}>
                  <Sparkles
                    size={16}
                    color="#f5b7d1"
                    style={{ margin: '0 auto 0.35rem' }}
                    aria-hidden="true"
                  />
                  <p className={styles.birthdayWishText}>{tomorrow.promiseLetter.birthdayWish}</p>
                </div>

                <div className={styles.closingBlock}>
                  <p className={styles.closingLine}>{tomorrow.promiseLetter.closingLine}</p>
                  <p className={styles.signature}>{tomorrow.promiseLetter.signature}</p>
                </div>

                {sealedInStars ? (
                  <motion.div
                    className={styles.sealedBloom}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <p className={styles.sealedBloomText}>
                      Held softly in starlight — Happy Birthday,{' '}
                      {EXPERIENCE_CONTENT.recipient.fullName} ✨
                    </p>
                  </motion.div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <button
                      type="button"
                      className={styles.walkBtn}
                      onClick={() => {
                        audioManager.playPromiseChord();
                        triggerPromiseSealPulse();
                        completePromise();
                        setSealedInStars(true);
                      }}
                    >
                      <Sparkles size={15} aria-hidden="true" />
                      <span>Hold this promise in the stars</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            <NarrationControls
              itemId="our-tomorrow-promise"
              label="A Promise"
              textToSpeak={[
                tomorrow.promiseLetter.salutation,
                ...tomorrow.promiseLetter.paragraphs,
                tomorrow.promiseLetter.birthdayWish,
                tomorrow.promiseLetter.closingLine,
                tomorrow.promiseLetter.signature,
              ].join(' ')}
              recordedAudioSrc={tomorrow.promiseLetter.recordedAudioSrc}
            />

            <div className={styles.closingActions}>
              <button
                type="button"
                className={styles.quietBtn}
                onClick={() => {
                  setTomorrowStep(0);
                  setVisibleParas(1);
                }}
              >
                Walk the pathway again
              </button>
              <button type="button" className={styles.walkBtn} onClick={onClose}>
                <span>Keep exploring your universe</span>
              </button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </SpatialOverlay>
  );
}
