'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, RotateCcw, Square } from 'lucide-react';
import { audioManager, useAudioSnapshot } from '@/lib/audioManager';
import styles from './AudioNowPlayingBar.module.css';

export function AudioNowPlayingBar() {
  const audio = useAudioSnapshot();
  const visible = audio.activeId !== null && audio.status !== 'idle';

  return (
    <div className={styles.barWrap} aria-live="polite">
      <AnimatePresence>
        {visible && (
          <motion.div
            className={styles.pill}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.28 }}
          >
            <span
              className={`${styles.dot} ${audio.status === 'playing' ? styles.dotPlaying : ''}`}
              aria-hidden="true"
            />
            <span className={styles.label}>
              {audio.label ?? 'Playing audio'}
            </span>

            {audio.status === 'ended' ? (
              <button
                type="button"
                className={styles.btn}
                onClick={() => void audioManager.replay()}
                aria-label="Replay audio"
              >
                <RotateCcw size={12} />
              </button>
            ) : (
              <button
                type="button"
                className={styles.btn}
                onClick={() => audioManager.togglePause()}
                aria-label={audio.status === 'playing' ? 'Pause audio' : 'Resume audio'}
              >
                {audio.status === 'playing' ? <Pause size={12} /> : <Play size={12} />}
              </button>
            )}

            <button
              type="button"
              className={styles.btn}
              onClick={() => audioManager.stopAll()}
              aria-label="Stop audio"
            >
              <Square size={11} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
