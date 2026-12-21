'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { getOrCreateAudioContext, unlockBrowserAudio } from '@/lib/audioUnlock';
import { useAudioSnapshot } from '@/lib/audioManager';
import styles from './BackgroundMusicToggle.module.css';

interface BackgroundMusicToggleProps {
  /** Automatically pauses background music while a video chapter is playing */
  mutedForVideo?: boolean;
}

const TARGET_VOLUME = 0.58;
const SOFT_LULLABY_NOTES = [
  261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 369.99, 440.0, 369.99, 329.63, 261.63,
];

/**
 * Top-right circular sound toggle playing the post-intro romantic soundtrack
 * (`public/media/audio/special/background-song.mp4`), fading in smoothly as
 * soon as the 3-2-1 countdown finishes and automatically pausing during videos
 * or voice narration so audio tracks never clash.
 */
export function BackgroundMusicToggle({
  mutedForVideo = false,
}: BackgroundMusicToggleProps) {
  const narrationState = useAudioSnapshot();
  const isNarrationActive =
    narrationState.status === 'playing' || narrationState.status === 'loading';

  const [enabled, setEnabled] = useState(false);
  const [userExplicitlyMuted, setUserExplicitlyMuted] = useState(false);

  const audioElRef = useRef<HTMLVideoElement | null>(null);
  const audioBrokenRef = useRef(false);
  const hasAutoAttemptedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthStepRef = useRef(0);

  const shouldDuck = mutedForVideo || isNarrationActive;

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const stopSynth = useCallback(() => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  }, []);

  const fadeVolumeIn = useCallback(
    (el: HTMLMediaElement) => {
      clearFade();
      try {
        el.volume = 0.04;
      } catch {
        return;
      }
      fadeTimerRef.current = window.setInterval(() => {
        const next = Math.min(TARGET_VOLUME, el.volume + 0.045);
        try {
          el.volume = next;
        } catch {
          clearFade();
          return;
        }
        if (next >= TARGET_VOLUME) {
          clearFade();
        }
      }, 90);
    },
    [clearFade]
  );

  const playSoftNote = useCallback((freq: number) => {
    const ctx = getOrCreateAudioContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.9);
  }, []);

  const startSynthFallback = useCallback(async () => {
    await unlockBrowserAudio();
    stopSynth();
    const ctx = getOrCreateAudioContext();
    if (!ctx || ctx.state !== 'running') return false;
    synthTimerRef.current = window.setInterval(() => {
      const note = SOFT_LULLABY_NOTES[synthStepRef.current % SOFT_LULLABY_NOTES.length];
      synthStepRef.current += 1;
      playSoftNote(note);
    }, 950);
    setEnabled(true);
    return true;
  }, [playSoftNote, stopSynth]);

  const startMusic = useCallback(
    async (fromUserGesture: boolean) => {
      if (fromUserGesture) {
        void unlockBrowserAudio();
      }

      const el = audioElRef.current;
      if (el && !audioBrokenRef.current) {
        try {
          el.volume = 0.04;
          await el.play();
          fadeVolumeIn(el);
          setEnabled(true);
          return true;
        } catch {
          if (!fromUserGesture) {
            // Browser requires one tap before unmuted audio can start
            return false;
          }
          // Only fall back to soft celesta if the media element actually errored
          if (audioBrokenRef.current) {
            return startSynthFallback();
          }
          return false;
        }
      }

      if (audioBrokenRef.current) {
        return startSynthFallback();
      }
      return false;
    },
    [fadeVolumeIn, startSynthFallback]
  );

  const stopMusic = useCallback(() => {
    clearFade();
    stopSynth();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    setEnabled(false);
  }, [clearFade, stopSynth]);

  // Auto-fade in once immediately when mounted right after the 3-2-1 intro finishes
  useEffect(() => {
    if (hasAutoAttemptedRef.current || userExplicitlyMuted || shouldDuck) return;
    const frame = window.requestAnimationFrame(() => {
      hasAutoAttemptedRef.current = true;
      void startMusic(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [shouldDuck, startMusic, userExplicitlyMuted]);

  // If browser autoplay blocked initial start, begin cleanly on the very next tap
  useEffect(() => {
    if (enabled || userExplicitlyMuted || shouldDuck) return;
    const handleFirstGesture = () => {
      void startMusic(true);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    return () => window.removeEventListener('pointerdown', handleFirstGesture);
  }, [enabled, shouldDuck, startMusic, userExplicitlyMuted]);

  // Duck / pause automatically during video cards or voice narration, then fade gently back in
  useEffect(() => {
    if (!enabled) return;
    const el = audioElRef.current;
    if (shouldDuck) {
      clearFade();
      stopSynth();
      if (el) el.pause();
    } else if (el && !audioBrokenRef.current) {
      el.play()
        .then(() => fadeVolumeIn(el))
        .catch(() => {});
    } else if (audioBrokenRef.current && synthTimerRef.current === null) {
      synthTimerRef.current = window.setInterval(() => {
        const note = SOFT_LULLABY_NOTES[synthStepRef.current % SOFT_LULLABY_NOTES.length];
        synthStepRef.current += 1;
        playSoftNote(note);
      }, 950);
    }
    return () => {
      clearFade();
      if (synthTimerRef.current !== null) {
        window.clearInterval(synthTimerRef.current);
        synthTimerRef.current = null;
      }
    };
  }, [clearFade, enabled, fadeVolumeIn, playSoftNote, shouldDuck, stopSynth]);

  useEffect(() => {
    const el = audioElRef.current;
    return () => {
      clearFade();
      stopSynth();
      if (el) {
        el.pause();
      }
    };
  }, [clearFade, stopSynth]);

  const handleToggle = async () => {
    if (enabled) {
      setUserExplicitlyMuted(true);
      stopMusic();
    } else {
      setUserExplicitlyMuted(false);
      await startMusic(true);
    }
  };

  return (
    <div className={styles.topRightDock}>
      {/* Visually-hidden playsInline <video> so iOS Safari decodes background-song.mp4 reliably */}
      <video
        ref={audioElRef}
        src={EXPERIENCE_CONTENT.backgroundSong.src}
        loop
        preload="auto"
        playsInline
        style={{
          position: 'fixed',
          width: 1,
          height: 1,
          opacity: 0.001,
          pointerEvents: 'none',
          left: -9999,
        }}
        aria-hidden="true"
        onError={() => {
          audioBrokenRef.current = true;
        }}
      />

      {!enabled && !userExplicitlyMuted && !shouldDuck && (
        <button type="button" className={styles.soundPrompt} onClick={() => void handleToggle()}>
          Tap for music ♪
        </button>
      )}
      <button
        type="button"
        className={`${styles.iconCircle} ${enabled && !shouldDuck ? styles.playingGlow : ''}`}
        onClick={() => void handleToggle()}
        aria-label={enabled ? 'Mute background music' : 'Play background music'}
        title={enabled ? 'Mute music' : `Play ${EXPERIENCE_CONTENT.backgroundSong.title}`}
      >
        {enabled && !shouldDuck ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
    </div>
  );
}
