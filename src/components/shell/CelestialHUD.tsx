'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Compass,
  Film,
  Layers,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import {
  computeDiscoverySummary,
  useExperienceStore,
} from '@/store/useExperienceStore';
import { audioManager } from '@/lib/audioManager';
import { DiscoveryJournalModal } from './DiscoveryJournalModal';
import styles from './CelestialHUD.module.css';

export function CelestialHUD() {
  const activeDestination = useExperienceStore((s) => s.activeDestination);
  const openDestination = useExperienceStore((s) => s.openDestination);
  const renderMode = useExperienceStore((s) => s.renderMode);
  const setRenderMode = useExperienceStore((s) => s.setRenderMode);
  const replayIntroduction = useExperienceStore((s) => s.replayIntroduction);
  const resetProgress = useExperienceStore((s) => s.resetProgress);

  const litStars = useExperienceStore((s) => s.litStars);
  const viewedMemories = useExperienceStore((s) => s.viewedMemories);
  const openedLetters = useExperienceStore((s) => s.openedLetters);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const cakeWishMade = useExperienceStore((s) => s.cakeWishMade);
  const promiseCompleted = useExperienceStore((s) => s.promiseCompleted);

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);

  const progress = computeDiscoverySummary({
    litStars,
    viewedMemories,
    openedLetters,
    unlockedPuzzles,
    discoveredSecrets,
    cakeWishMade,
    promiseCompleted,
  });

  const toggleSkyMode = () => {
    setRenderMode(renderMode === '2d' ? '3d' : '2d');
    setMenuOpen(false);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    setMenuOpen(false);
    audioManager.stopAll();
    resetProgress();
  };

  return (
    <>
      <header className={styles.topBar} aria-label="Universe navigation header">
        <div className={styles.brandPill}>
          <Compass size={15} color="#C4B5FD" aria-hidden="true" />
          <span className={styles.brandTitle}>{EXPERIENCE_CONTENT.recipient.fullName}</span>
          <span className={styles.brandDivider} aria-hidden="true">
            ·
          </span>
          <span className={styles.brandSub}>{EXPERIENCE_CONTENT.projectTitle}</span>
        </div>

        <div className={styles.controlsGroup}>
          <button
            type="button"
            className={styles.progressPill}
            onClick={() => setJournalOpen(true)}
            title="Open Starlight Discovery Journal"
            aria-label={`Open discovery journal: ${progress.completed} of ${progress.total} discovered`}
          >
            <Sparkles size={14} aria-hidden="true" />
            <span className={styles.progressNum}>
              {progress.completed}/{progress.total}
            </span>
            <span className={styles.hideMobile}>discovered</span>
          </button>

          <div className={styles.settingsWrap}>
            <button
              type="button"
              className={styles.pillBtn}
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setConfirmReset(false);
              }}
              aria-expanded={menuOpen}
              aria-label="Universe options"
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span className={styles.hideMobile}>Options</span>
            </button>

            {menuOpen && (
              <div className={styles.settingsMenu} role="menu">
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuAction}
                  onClick={toggleSkyMode}
                >
                  <Layers size={14} aria-hidden="true" />
                  <span>
                    {renderMode === '2d' ? 'Switch to 3D Universe' : 'Switch to 2D Lite Sky'}
                  </span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={styles.menuAction}
                  onClick={() => {
                    setMenuOpen(false);
                    audioManager.stopAll();
                    replayIntroduction();
                  }}
                >
                  <Film size={14} aria-hidden="true" />
                  <span>Replay Opening & Videos</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className={`${styles.menuAction} ${styles.menuDanger}`}
                  onClick={handleReset}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>{confirmReset ? 'Tap again to reset all progress' : 'Reset Progress'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {!activeDestination && (
        <nav className={styles.compassDock} aria-label="Celestial destinations">
          {EXPERIENCE_CONTENT.destinations.map((dest) => (
            <button
              key={dest.id}
              type="button"
              className={`${styles.dockItem} ${
                activeDestination === dest.id ? styles.dockItemActive : ''
              }`}
              onClick={() => openDestination(dest.id)}
            >
              <span
                className={styles.dockDot}
                style={{ backgroundColor: dest.accentColor, boxShadow: `0 0 8px ${dest.accentColor}` }}
                aria-hidden="true"
              />
              <span>{dest.shortName}</span>
            </button>
          ))}
        </nav>
      )}

      <AnimatePresence>
        {journalOpen && <DiscoveryJournalModal onClose={() => setJournalOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
