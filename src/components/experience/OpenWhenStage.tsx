'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Volume2, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { OpenWhenEnvelope } from '@/config/content.types';
import { useExperienceStore } from '@/store/useExperienceStore';
import { audioManager } from '@/lib/audioManager';
import { NarrationControls } from '@/components/shared/NarrationControls';
import styles from './OpenWhenStage.module.css';

interface OpenWhenStageProps {
  onBack: () => void;
}

/**
 * Calm stationery room holding five tactile wax-sealed "Open When…" mini letters
 * that Ayomide can unseal on her birthday or come back to weeks later.
 */
export function OpenWhenStage({ onBack }: OpenWhenStageProps) {
  const { eyebrow, title, subtitle, envelopes } = EXPERIENCE_CONTENT.openWhen;
  const openedLetters = useExperienceStore((s) => s.openedLetters);
  const markLetterOpened = useExperienceStore((s) => s.markLetterOpened);

  const [activeEnvelope, setActiveEnvelope] = useState<OpenWhenEnvelope | null>(null);
  const [showNarration, setShowNarration] = useState(false);

  const openedCount = envelopes.filter((env) => openedLetters.includes(env.id)).length;

  const handleOpenEnvelope = (env: OpenWhenEnvelope) => {
    markLetterOpened(env.id);
    setShowNarration(false);
    setActiveEnvelope(env);
  };

  const handleCloseLetter = () => {
    audioManager.stopAll();
    setShowNarration(false);
    setActiveEnvelope(null);
  };

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Open When Sealed Letters"
    >
      {/* Minimal Editorial Header */}
      <header className={styles.header}>
        <div className={styles.headerTopRow}>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <span className={styles.counterMono}>
            {openedCount} of {envelopes.length} opened
          </span>
        </div>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      {/* Tactile Wax-Sealed Envelope Grid */}
      <div className={styles.envelopeGrid} role="list" aria-label="Open When Envelopes">
        {envelopes.map((env) => {
          const isOpened = openedLetters.includes(env.id);
          const sealClass = styles[`seal-${env.sealTone}`] ?? styles['seal-rose'];

          return (
            <div key={env.id} role="listitem" className={styles.envelopeCell}>
              <button
                type="button"
                className={`${styles.envelopeCard} ${isOpened ? styles.envelopeOpened : ''}`}
                onClick={() => handleOpenEnvelope(env)}
              >
                {/* Physical Envelope V-Flap Crease */}
                <svg
                  className={styles.flapSvg}
                  viewBox="0 0 360 72"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0 L180 64 L360 0"
                    fill="rgba(255, 255, 255, 0.028)"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="1"
                  />
                </svg>

                {/* Dimensional Hand-Stamped Wax Seal Medallion */}
                <span
                  className={`${styles.waxSeal} ${sealClass} ${
                    isOpened ? styles.waxSealUnsealed : ''
                  }`}
                  aria-hidden="true"
                >
                  <span className={styles.waxInnerRing}>{env.sealMark}</span>
                </span>

                {/* Envelope Copy */}
                <div className={styles.envelopeBody}>
                  <h3 className={styles.envelopePrompt}>{env.prompt}</h3>
                  <p className={styles.envelopeTeaser}>{env.teaser}</p>
                </div>

                <div className={styles.envelopeFooter}>
                  <span className={styles.statusText}>
                    {isOpened ? (
                      <>
                        <Check size={12} aria-hidden="true" />
                        <span>Opened</span>
                      </>
                    ) : (
                      <span>Break seal</span>
                    )}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Minimal Bottom Back Action */}
      <div className={styles.footerNav}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => {
            audioManager.stopAll();
            onBack();
          }}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Back to your heart</span>
        </button>
      </div>

      {/* Unfolded Warm Linen Stationery Letter Modal */}
      <AnimatePresence>
        {activeEnvelope && (
          <motion.div
            className={styles.letterBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleCloseLetter();
            }}
          >
            <motion.article
              className={styles.letterPaper}
              initial={{ opacity: 0, y: 26, scale: 0.96, rotateX: -8 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label={activeEnvelope.prompt}
            >
              <div className={styles.paperBorder} aria-hidden="true" />

              <div className={styles.paperTopBar}>
                <span className={styles.paperStamp}>FOR AYOMIDE</span>
                <button
                  type="button"
                  className={styles.closePaperBtn}
                  onClick={handleCloseLetter}
                  aria-label="Close letter"
                >
                  <X size={16} />
                </button>
              </div>

              <h3 className={styles.paperHeading}>{activeEnvelope.prompt}</h3>
              <p className={styles.paperSalutation}>{activeEnvelope.salutation}</p>

              <div className={styles.paperParagraphs}>
                {activeEnvelope.paragraphs.map((para, idx) => (
                  <motion.p
                    key={idx}
                    className={styles.paperParagraph}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + idx * 0.14, duration: 0.45 }}
                  >
                    {para}
                  </motion.p>
                ))}
              </div>

              <div className={styles.paperSignoff}>
                <p className={styles.paperClosing}>{activeEnvelope.closing}</p>
                <p className={styles.paperSignature}>{activeEnvelope.signature}</p>
              </div>

              <div className={styles.paperActions}>
                <button
                  type="button"
                  className={styles.listenToggleBtn}
                  onClick={() => setShowNarration((prev) => !prev)}
                  aria-expanded={showNarration}
                >
                  <Volume2 size={14} aria-hidden="true" />
                  <span>{showNarration ? 'Hide audio' : 'Listen'}</span>
                </button>

                <button
                  type="button"
                  className={styles.foldBackBtn}
                  onClick={handleCloseLetter}
                >
                  Fold letter back
                </button>
              </div>

              <AnimatePresence>
                {showNarration && (
                  <motion.div
                    className={styles.paperNarrationWrap}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                  >
                    <NarrationControls
                      itemId={activeEnvelope.id}
                      label={activeEnvelope.prompt}
                      textToSpeak={[
                        activeEnvelope.salutation,
                        ...activeEnvelope.paragraphs,
                        activeEnvelope.closing,
                        activeEnvelope.signature,
                      ].join(' ')}
                      recordedAudioSrc={activeEnvelope.recordedAudioSrc}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
