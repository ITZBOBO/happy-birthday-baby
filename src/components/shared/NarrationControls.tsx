'use client';

import { useState } from 'react';
import { BookOpen, Mic, Pause, Play, RotateCcw, Sparkles, Square } from 'lucide-react';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import { audioManager, useAudioSnapshot } from '@/lib/audioManager';
import styles from './NarrationControls.module.css';

export type NarrationMode = 'read' | 'ai' | 'recorded';

interface NarrationControlsProps {
  /** Unique identifier for exclusive centralised audio tracking */
  itemId: string;
  /** Label shown in playback status */
  label: string;
  /** Text read aloud when AI narration is selected */
  textToSpeak: string;
  /** Optional path to recorded voice audio in /public/media/audio/... */
  recordedAudioSrc?: string;
}

/**
 * Reusable 3-mode narration control bar wired to the centralised exclusive
 * `audioManager`:
 * 1. Read myself — quiet visual reading (stops active narration)
 * 2. AI narration — server-side TTS if configured, seamless browser speech fallback
 * 3. My recorded voice — real audio recording with graceful missing-file handling
 */
export function NarrationControls({
  itemId,
  label,
  textToSpeak,
  recordedAudioSrc,
}: NarrationControlsProps) {
  const { isAvailable: hasRecording } = useMediaAvailability(recordedAudioSrc);
  const audio = useAudioSnapshot();
  const [selectedMode, setSelectedMode] = useState<NarrationMode>('read');

  const isThisItemActive = audio.activeId === itemId;
  const isPlaying = isThisItemActive && audio.status === 'playing';
  const isPaused = isThisItemActive && audio.status === 'paused';
  const isLoading = isThisItemActive && audio.status === 'loading';
  const isEnded = isThisItemActive && audio.status === 'ended';

  const handleReadMyself = () => {
    setSelectedMode('read');
    if (isThisItemActive) {
      audioManager.stopAll();
    }
  };

  const handleAiNarration = () => {
    setSelectedMode('ai');
    void audioManager.playAiNarration(itemId, `${label} (AI Narration)`, textToSpeak);
  };

  const handleRecordedVoice = () => {
    setSelectedMode('recorded');
    if (!recordedAudioSrc || !hasRecording) {
      if (isThisItemActive) {
        audioManager.stopAll();
      }
      return;
    }
    void audioManager.playRecorded(itemId, `${label} (Recorded Voice)`, recordedAudioSrc);
  };

  let statusText = 'Reading quietly at your own pace.';
  if (selectedMode === 'recorded' && (!recordedAudioSrc || !hasRecording)) {
    statusText =
      'Personal recording not yet added — drop your audio clip in public/media/audio/ or try AI narration.';
  } else if (isThisItemActive) {
    if (audio.status === 'loading') statusText = 'Preparing narration…';
    else if (audio.status === 'playing') statusText = 'Listening now…';
    else if (audio.status === 'paused') statusText = 'Paused — tap Play to continue.';
    else if (audio.status === 'ended') statusText = 'Finished — tap Replay anytime.';
    else if (audio.status === 'error') {
      statusText = audio.errorMessage ?? 'Audio unavailable right now.';
    }
  } else if (selectedMode === 'ai') {
    statusText = 'Tap Play to hear AI narration.';
  } else if (selectedMode === 'recorded') {
    statusText = 'Tap Play to hear the recorded voice message.';
  }

  return (
    <div className={styles.bar}>
      <div className={styles.modeRow} role="radiogroup" aria-label={`Narration mode for ${label}`}>
        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === 'read'}
          className={`${styles.modeBtn} ${selectedMode === 'read' ? styles.modeBtnActive : ''}`}
          onClick={handleReadMyself}
        >
          <BookOpen size={13} aria-hidden="true" />
          <span>Read myself</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === 'ai'}
          className={`${styles.modeBtn} ${selectedMode === 'ai' ? styles.modeBtnActive : ''}`}
          onClick={handleAiNarration}
        >
          <Sparkles size={13} aria-hidden="true" />
          <span>AI narration</span>
        </button>

        <button
          type="button"
          role="radio"
          aria-checked={selectedMode === 'recorded'}
          className={`${styles.modeBtn} ${selectedMode === 'recorded' ? styles.modeBtnActive : ''}`}
          onClick={handleRecordedVoice}
        >
          <Mic size={13} aria-hidden="true" />
          <span>{hasRecording ? 'Listen to my voice' : 'My voice'}</span>
        </button>
      </div>

      <div className={styles.playbackRow}>
        <span className={styles.statusText}>
          {isPlaying && <span className={styles.waveDot} aria-hidden="true" />}
          <span>{statusText}</span>
        </span>

        {selectedMode !== 'read' &&
          !(selectedMode === 'recorded' && (!recordedAudioSrc || !hasRecording)) && (
            <div className={styles.controls}>
              {isPlaying ? (
                <button
                  type="button"
                  className={styles.ctrlBtn}
                  onClick={() => audioManager.togglePause()}
                  aria-label="Pause narration"
                >
                  <Pause size={12} aria-hidden="true" />
                  <span>Pause</span>
                </button>
              ) : isPaused ? (
                <button
                  type="button"
                  className={styles.ctrlBtn}
                  onClick={() => audioManager.togglePause()}
                  aria-label="Resume narration"
                >
                  <Play size={12} aria-hidden="true" />
                  <span>Resume</span>
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.ctrlBtn}
                  disabled={isLoading}
                  onClick={() => {
                    if (selectedMode === 'ai') handleAiNarration();
                    else handleRecordedVoice();
                  }}
                  aria-label="Play narration"
                >
                  <Play size={12} aria-hidden="true" />
                  <span>{isEnded ? 'Play again' : 'Play'}</span>
                </button>
              )}

              {isThisItemActive && (
                <>
                  <button
                    type="button"
                    className={styles.ctrlBtn}
                    onClick={() => void audioManager.replay()}
                    aria-label="Replay narration"
                    title="Replay"
                  >
                    <RotateCcw size={12} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className={styles.ctrlBtn}
                    onClick={() => audioManager.stopAll()}
                    aria-label="Stop narration"
                    title="Stop"
                  >
                    <Square size={11} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          )}
      </div>
    </div>
  );
}
