'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Disc3, Lock, Mail, Sparkles, X } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DreamLetter, MusicBoxItem } from '@/config/content.types';
import {
  isConditionUnlocked,
  useExperienceStore,
} from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { checkMediaAvailability } from '@/lib/mediaAvailability';
import { audioManager, useAudioSnapshot } from '@/lib/audioManager';
import { SpatialOverlay } from './SpatialOverlay';
import { NarrationControls } from '@/components/shared/NarrationControls';
import { UnlockPuzzleModal } from '@/components/shared/UnlockPuzzleModal';
import spatialStyles from './SpatialOverlay.module.css';
import styles from './DreamRoom.module.css';

export function DreamRoom({ onClose }: { onClose: () => void }) {
  const room = EXPERIENCE_CONTENT.dreamRoom;
  const litStars = useExperienceStore((s) => s.litStars);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const markLetterOpened = useExperienceStore((s) => s.markLetterOpened);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);
  const openDestination = useExperienceStore((s) => s.openDestination);

  const activeLetterId = useSceneInteractionStore((s) => s.activeLetterId);
  const setActiveLetterId = useSceneInteractionStore((s) => s.setActiveLetterId);
  const pendingPuzzleLetterId = useSceneInteractionStore((s) => s.pendingPuzzleLetterId);
  const setPendingPuzzleLetterId = useSceneInteractionStore((s) => s.setPendingPuzzleLetterId);
  const jarTaps = useSceneInteractionStore((s) => s.jarTaps);
  const tapKeepsakeJar = useSceneInteractionStore((s) => s.tapKeepsakeJar);

  const audio = useAudioSnapshot();
  const [revealedCount, setRevealedCount] = useState(1);

  const activeLetter = room.letters.find((l) => l.id === activeLetterId) ?? null;
  const pendingLetter = room.letters.find((l) => l.id === pendingPuzzleLetterId) ?? null;
  const keepsakeFound = discoveredSecrets.includes(room.keepsakeSecret.secretId);

  const unlockState = useMemo(
    () => ({ litStars, unlockedPuzzles, discoveredSecrets }),
    [litStars, unlockedPuzzles, discoveredSecrets]
  );

  useEffect(() => {
    return () => {
      setActiveLetterId(null);
      setPendingPuzzleLetterId(null);
    };
  }, [setActiveLetterId, setPendingPuzzleLetterId]);

  useEffect(() => {
    if (!activeLetter) return;
    if (revealedCount >= activeLetter.paragraphs.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = window.requestAnimationFrame(() =>
        setRevealedCount(activeLetter.paragraphs.length)
      );
      return () => window.cancelAnimationFrame(frame);
    }

    const timer = window.setTimeout(() => {
      setRevealedCount((c) => Math.min(c + 1, activeLetter.paragraphs.length));
    }, 1150);

    return () => window.clearTimeout(timer);
  }, [activeLetter, revealedCount]);

  const handleOpenEnvelope = (letter: DreamLetter) => {
    const unlocked = isConditionUnlocked(letter.unlockCondition, unlockState);
    if (!unlocked) {
      if (letter.unlockCondition?.type === 'puzzle') {
        setPendingPuzzleLetterId(letter.id);
      }
      return;
    }
    setRevealedCount(1);
    setActiveLetterId(letter.id);
    markLetterOpened(letter.id);
  };

  const handleToggleMusicBox = async (box: MusicBoxItem) => {
    const unlocked = isConditionUnlocked(box.unlockCondition, unlockState);
    if (!unlocked) {
      if (box.unlockCondition?.type === 'stars-lit') {
        openDestination('heart-observatory');
      }
      return;
    }
    const id = `music-box-${box.id}`;
    if (audio.activeId === id && audio.status === 'playing') {
      audioManager.stopAll();
      return;
    }
    const hasReal = await checkMediaAvailability(box.audioSrc);
    await audioManager.playMusicBox(id, box.title, box.audioSrc, hasReal, box.fallbackMelodyKey);
  };

  const handleTapJar = () => {
    if (keepsakeFound) return;
    const next = tapKeepsakeJar();
    if (next >= 3) {
      discoverSecret(room.keepsakeSecret.secretId);
    }
  };

  return (
    <SpatialOverlay
      eyebrow="Destination D · Live 3D Conservatory"
      title={room.title}
      subtitle="Tap floating 3D envelopes, wind the spinning music boxes, or tap the firefly keepsake jar."
      onClose={onClose}
    >
      <div className={spatialStyles.interactiveStrip}>
        {room.letters.map((letter) => {
          const unlocked = isConditionUnlocked(letter.unlockCondition, unlockState);
          return (
            <button
              key={letter.id}
              type="button"
              className={spatialStyles.pillAction}
              onClick={() => handleOpenEnvelope(letter)}
            >
              {unlocked ? <Mail size={13} aria-hidden="true" /> : <Lock size={13} aria-hidden="true" />}
              <span>{letter.envelopeTitle}</span>
            </button>
          );
        })}

        {room.musicBoxes.map((box) => {
          const unlocked = isConditionUnlocked(box.unlockCondition, unlockState);
          const playing = audio.activeId === `music-box-${box.id}` && audio.status === 'playing';
          return (
            <button
              key={box.id}
              type="button"
              className={`${spatialStyles.pillAction} ${
                playing ? spatialStyles.pillActionActive : ''
              }`}
              onClick={() => void handleToggleMusicBox(box)}
            >
              {unlocked ? <Disc3 size={13} aria-hidden="true" /> : <Lock size={13} aria-hidden="true" />}
              <span>{box.title}</span>
            </button>
          );
        })}

        <button
          type="button"
          className={spatialStyles.pillAction}
          onClick={handleTapJar}
          aria-label={room.keepsakeSecret.title}
        >
          <Sparkles size={13} color="#fde68a" aria-hidden="true" />
          <span>{keepsakeFound ? 'Keepsake Opened ✨' : `Keepsake Jar (${jarTaps}/3)`}</span>
        </button>
      </div>

      {/* Unfolded Letter Modal */}
      <AnimatePresence>
        {activeLetter && (
          <motion.div
            className={styles.letterOverlay}
            style={{ pointerEvents: 'auto' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveLetterId(null);
            }}
          >
            <motion.article
              className={styles.letterPaper}
              initial={{ opacity: 0, rotateX: -14, y: 26, scale: 0.96 }}
              animate={{ opacity: 1, rotateX: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.96 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              aria-label={activeLetter.envelopeTitle}
            >
              <div className={styles.letterHeader}>
                <div>
                  <span className={styles.openedTag}>Dream Room Stationery</span>
                  <h3 className={styles.letterTitle}>{activeLetter.envelopeTitle}</h3>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setActiveLetterId(null)}
                  aria-label="Fold letter away"
                >
                  <X size={16} />
                </button>
              </div>

              <p className={styles.letterSalutation}>{activeLetter.salutation}</p>

              {activeLetter.paragraphs.slice(0, revealedCount).map((para, idx) => (
                <motion.p
                  key={idx}
                  className={styles.letterParagraph}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  {para}
                </motion.p>
              ))}

              {revealedCount < activeLetter.paragraphs.length ? (
                <button
                  type="button"
                  className={styles.revealToggleBtn}
                  onClick={() => setRevealedCount(activeLetter.paragraphs.length)}
                >
                  Show full letter immediately
                </button>
              ) : (
                <motion.div
                  className={styles.letterSignoff}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.65 }}
                >
                  <p className={styles.letterClosing}>{activeLetter.closing}</p>
                  <p className={styles.letterSignature}>{activeLetter.signature}</p>
                </motion.div>
              )}

              <NarrationControls
                itemId={`letter-${activeLetter.id}`}
                label={activeLetter.envelopeTitle}
                textToSpeak={[
                  activeLetter.salutation,
                  ...activeLetter.paragraphs,
                  activeLetter.closing,
                  activeLetter.signature,
                ].join(' ')}
                recordedAudioSrc={activeLetter.recordedAudioSrc}
              />
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Riddle Unlock Modal */}
      <AnimatePresence>
        {pendingLetter && pendingLetter.unlockCondition?.type === 'puzzle' && (
          <div style={{ pointerEvents: 'auto' }}>
            <UnlockPuzzleModal
              puzzleId={pendingLetter.unlockCondition.puzzleId}
              onClose={() => setPendingPuzzleLetterId(null)}
              onUnlocked={() => {
                const target = pendingLetter;
                setPendingPuzzleLetterId(null);
                setRevealedCount(1);
                setActiveLetterId(target.id);
                markLetterOpened(target.id);
              }}
            />
          </div>
        )}
      </AnimatePresence>
    </SpatialOverlay>
  );
}
