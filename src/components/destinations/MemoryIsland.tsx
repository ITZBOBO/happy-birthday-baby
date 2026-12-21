'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Lock,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { MemoryItem } from '@/config/content.types';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import {
  isConditionUnlocked,
  useExperienceStore,
} from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { computeFrameCameraFocus } from '@/components/universe/islands/memoryIslandLayout';
import { SpatialOverlay } from './SpatialOverlay';
import { NarrationControls } from '@/components/shared/NarrationControls';
import spatialStyles from './SpatialOverlay.module.css';
import styles from './MemoryIsland.module.css';

function MemoryFullPhotoVisual({ memory }: { memory: MemoryItem }) {
  const { isAvailable } = useMediaAvailability(memory.imageSrc);
  const [failed, setFailed] = useState(false);

  if (isAvailable && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={memory.imageSrc}
        alt={memory.title}
        className={styles.lightboxImg}
        onError={() => setFailed(true)}
      />
    );
  }

  const hueClass = styles[`hue-${memory.atmosphereHue ?? 'sapphire'}`] ?? styles['hue-sapphire'];
  return (
    <div className={`${styles.placeholderArt} ${hueClass}`}>
      <Camera size={34} className={styles.artGlyph} aria-hidden="true" />
      <p className={styles.artCaption}>{memory.title}</p>
      <p className={styles.artHint}>Photo frame ready at public{memory.imageSrc}</p>
    </div>
  );
}

/**
 * Spatial Memory Island UI synced directly with the handcrafted 3D Memory Island.
 * Clicking any 3D picture frame (or quick button below) smoothly flies the 3D camera
 * right in front of that floating 3D frame while surfacing its caption & narration card!
 */
export function MemoryIsland({ onClose }: { onClose: () => void }) {
  const litStars = useExperienceStore((s) => s.litStars);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const markMemoryViewed = useExperienceStore((s) => s.markMemoryViewed);
  const openDestination = useExperienceStore((s) => s.openDestination);

  const selectedMemoryId = useSceneInteractionStore((s) => s.selectedMemoryId);
  const setSelectedMemoryId = useSceneInteractionStore((s) => s.setSelectedMemoryId);

  const [expandedLightbox, setExpandedLightbox] = useState(false);

  const unlockState = useMemo(
    () => ({ litStars, unlockedPuzzles, discoveredSecrets }),
    [litStars, unlockedPuzzles, discoveredSecrets]
  );

  const unlockedMemories = useMemo(
    () =>
      EXPERIENCE_CONTENT.memories.filter((m) =>
        isConditionUnlocked(m.unlockCondition, unlockState)
      ),
    [unlockState]
  );

  const selectedIndex = unlockedMemories.findIndex((m) => m.id === selectedMemoryId);
  const selectedMemory = selectedIndex >= 0 ? unlockedMemories[selectedIndex] : null;

  const focusMemory = (memory: MemoryItem) => {
    const slotIdx = EXPERIENCE_CONTENT.memories.findIndex((m) => m.id === memory.id);
    setSelectedMemoryId(memory.id, computeFrameCameraFocus(slotIdx >= 0 ? slotIdx : 0));
    markMemoryViewed(memory.id);
  };

  useEffect(() => {
    return () => setSelectedMemoryId(null);
  }, [setSelectedMemoryId]);

  useEffect(() => {
    if (!selectedMemory) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        const next = unlockedMemories[(selectedIndex + 1) % unlockedMemories.length];
        if (next) {
          const slotIdx = EXPERIENCE_CONTENT.memories.findIndex((m) => m.id === next.id);
          setSelectedMemoryId(next.id, computeFrameCameraFocus(slotIdx >= 0 ? slotIdx : 0));
          markMemoryViewed(next.id);
        }
      } else if (e.key === 'ArrowLeft') {
        const prev =
          unlockedMemories[(selectedIndex - 1 + unlockedMemories.length) % unlockedMemories.length];
        if (prev) {
          const slotIdx = EXPERIENCE_CONTENT.memories.findIndex((m) => m.id === prev.id);
          setSelectedMemoryId(prev.id, computeFrameCameraFocus(slotIdx >= 0 ? slotIdx : 0));
          markMemoryViewed(prev.id);
        }
      } else if (e.key === 'Escape') {
        e.stopPropagation();
        if (expandedLightbox) {
          setExpandedLightbox(false);
        } else {
          setSelectedMemoryId(null);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    selectedMemory,
    selectedIndex,
    unlockedMemories,
    markMemoryViewed,
    setSelectedMemoryId,
    expandedLightbox,
  ]);

  return (
    <SpatialOverlay
      eyebrow="Destination A · 3D Memory Sanctuary"
      title="Memory Island"
      subtitle="Drag to explore the waterfall, pavilion & swaying trees · Click any floating 3D frame to focus."
      onClose={onClose}
    >
      {/* Floating compact caption & narration drawer while camera frames the 3D photo live */}
      <AnimatePresence mode="wait">
        {selectedMemory && !expandedLightbox && (
          <motion.article
            key={selectedMemory.id}
            className={spatialStyles.floatingCard}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            aria-label={selectedMemory.title}
          >
            <div className={styles.lightboxTop}>
              <div>
                <span className={styles.dateLabel}>
                  {selectedMemory.dateLabel}
                  {selectedMemory.locationLabel ? ` · ${selectedMemory.locationLabel}` : ''}
                </span>
                <h3 className={styles.lightboxTitle} style={{ fontSize: '1.55rem' }}>
                  {selectedMemory.title}
                </h3>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setExpandedLightbox(true)}
                  aria-label="Expand photograph fullscreen"
                  title="Expand fullscreen"
                >
                  <Maximize2 size={14} />
                </button>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setSelectedMemoryId(null)}
                  aria-label="Return to island view"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <p className={styles.lightboxCaption} style={{ fontSize: '0.94rem' }}>
              {selectedMemory.caption}
            </p>

            <NarrationControls
              itemId={`memory-${selectedMemory.id}`}
              label={selectedMemory.title}
              textToSpeak={selectedMemory.narrationText ?? selectedMemory.caption}
              recordedAudioSrc={selectedMemory.recordedAudioSrc}
            />

            <div className={styles.navRow}>
              <button
                type="button"
                className={styles.navBtn}
                onClick={() => {
                  const prev =
                    unlockedMemories[
                      (selectedIndex - 1 + unlockedMemories.length) % unlockedMemories.length
                    ];
                  if (prev) focusMemory(prev);
                }}
              >
                <ChevronLeft size={15} aria-hidden="true" />
                <span>Previous Frame</span>
              </button>

              <span className={styles.counter}>
                {selectedIndex + 1} / {unlockedMemories.length}
              </span>

              <button
                type="button"
                className={styles.navBtn}
                onClick={() => {
                  const next = unlockedMemories[(selectedIndex + 1) % unlockedMemories.length];
                  if (next) focusMemory(next);
                }}
              >
                <span>Next Frame</span>
                <ChevronRight size={15} aria-hidden="true" />
              </button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>

      {/* Bottom quick-flight frame pills */}
      <div className={spatialStyles.interactiveStrip} aria-label="Memory frames quick selector">
        {EXPERIENCE_CONTENT.memories.map((memory) => {
          const unlocked = isConditionUnlocked(memory.unlockCondition, unlockState);
          const isSelected = selectedMemoryId === memory.id;
          return (
            <button
              key={memory.id}
              type="button"
              className={`${spatialStyles.pillAction} ${
                isSelected ? spatialStyles.pillActionActive : ''
              }`}
              onClick={() => {
                if (unlocked) {
                  focusMemory(memory);
                } else if (memory.unlockCondition?.type === 'stars-lit') {
                  openDestination('heart-observatory');
                }
              }}
            >
              {unlocked ? (
                <Sparkles size={12} aria-hidden="true" />
              ) : (
                <Lock size={12} aria-hidden="true" />
              )}
              <span>
                {unlocked
                  ? memory.title
                  : memory.tier === 'secret'
                    ? 'Secret Frame'
                    : 'Locked Frame'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Optional Fullscreen Lightbox when explicitly expanded */}
      <AnimatePresence>
        {selectedMemory && expandedLightbox && (
          <motion.div
            className={styles.lightboxOverlay}
            style={{ pointerEvents: 'auto' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setExpandedLightbox(false);
            }}
          >
            <motion.article
              className={styles.lightboxCard}
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.32 }}
              aria-label={selectedMemory.title}
            >
              <div className={styles.lightboxVisual}>
                <MemoryFullPhotoVisual memory={selectedMemory} />
              </div>

              <div className={styles.lightboxBody}>
                <div>
                  <div className={styles.lightboxTop}>
                    <div>
                      <span className={styles.dateLabel}>{selectedMemory.dateLabel}</span>
                      <h3 className={styles.lightboxTitle}>{selectedMemory.title}</h3>
                    </div>
                    <button
                      type="button"
                      className={styles.closeBtn}
                      onClick={() => setExpandedLightbox(false)}
                      aria-label="Close expanded view"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <p className={styles.lightboxCaption} style={{ marginTop: '0.85rem' }}>
                    {selectedMemory.caption}
                  </p>
                </div>

                <NarrationControls
                  itemId={`memory-${selectedMemory.id}`}
                  label={selectedMemory.title}
                  textToSpeak={selectedMemory.narrationText ?? selectedMemory.caption}
                  recordedAudioSrc={selectedMemory.recordedAudioSrc}
                />
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </SpatialOverlay>
  );
}
