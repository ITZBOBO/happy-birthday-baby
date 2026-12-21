'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { checkMediaAvailability } from '@/lib/mediaAvailability';
import { getOrCreateAudioContext, unlockBrowserAudio } from '@/lib/audioUnlock';
import { useAudioSnapshot } from '@/lib/audioManager';
import styles from './BackgroundMusicToggle.module.css';

interface BackgroundMusicToggleProps {
  /** Automatically pauses background music while a video chapter is playing */
  mutedForVideo?: boolean;
}

const SOFT_LULLABY_NOTES = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 369.99, 440.0, 369.99, 329.63, 261.63];

/**
 * Clean top-right circular sound toggle (matching the reference video's corner control).
 * Plays `public/media/audio/special/background-song.mp3` if provided, or falls back to
 * a whisper-soft WebAudio celesta background loop. Auto-ducks when narration or videos play!
 */
export function BackgroundMusicToggle({
  mutedForVideo = false,
}: BackgroundMusicToggleProps) {
  const narrationState = useAudioSnapshot();
  const isNarrationActive =
    narrationState.status === 'playing' || narrationState.status === 'loading';

  const [enabled, setEnabled] = useState(false);
  const [userExplicitlyMuted, setUserExplicitlyMuted] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const synthTimerRef = useRef<number | null>(null);
  const synthStepRef = useRef(0);
  const hasRealSongRef = useRef<boolean | null>(null);

  const shouldDuck = mutedForVideo || isNarrationActive;

  const stopSynth = () => {
    if (synthTimerRef.current !== null) {
      window.clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  };

  const playSoftNote = (freq: number) => {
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
  };

  const startMusic = async () => {
    await unlockBrowserAudio();

    if (hasRealSongRef.current === null) {
      hasRealSongRef.current = await checkMediaAvailability(
        EXPERIENCE_CONTENT.backgroundSong.src
      );
    }

    if (hasRealSongRef.current) {
      if (!audioElRef.current) {
        const el = new Audio(EXPERIENCE_CONTENT.backgroundSong.src);
        el.loop = true;
        el.volume = 0.45;
        audioElRef.current = el;
      }
      try {
        await audioElRef.current.play();
        setEnabled(true);
        return true;
      } catch {
        return false;
      }
    }

    // Whisper-soft built-in celesta background bed if user hasn't dropped an MP3 yet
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
  };

  const stopMusic = () => {
    stopSynth();
    if (audioElRef.current) {
      audioElRef.current.pause();
    }
    setEnabled(false);
  };

  // Start smoothly on the user's very first pointer tap anywhere unless they explicitly muted
  useEffect(() => {
    if (enabled || userExplicitlyMuted) return;
    const handleFirstGesture = () => {
      void startMusic();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    return () => window.removeEventListener('pointerdown', handleFirstGesture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, userExplicitlyMuted]);

  // Duck / pause automatically during video cards or voice narration
  useEffect(() => {
    if (!enabled) return;
    if (shouldDuck) {
      stopSynth();
      if (audioElRef.current) audioElRef.current.pause();
    } else if (hasRealSongRef.current && audioElRef.current) {
      audioElRef.current.play().catch(() => {});
    } else if (hasRealSongRef.current === false && synthTimerRef.current === null) {
      synthTimerRef.current = window.setInterval(() => {
        const note = SOFT_LULLABY_NOTES[synthStepRef.current % SOFT_LULLABY_NOTES.length];
        synthStepRef.current += 1;
        playSoftNote(note);
      }, 950);
    }
    return () => {
      if (synthTimerRef.current !== null) {
        window.clearInterval(synthTimerRef.current);
        synthTimerRef.current = null;
      }
    };
  }, [shouldDuck, enabled]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current = null;
      }
    };
  }, []);

  const handleToggle = async () => {
    if (enabled) {
      setUserExplicitlyMuted(true);
      stopMusic();
    } else {
      setUserExplicitlyMuted(false);
      await startMusic();
    }
  };

  return (
    <div className={styles.topRightDock}>
      {!enabled && !userExplicitlyMuted && (
        <button type="button" className={styles.soundPrompt} onClick={() => void handleToggle()}>
          Tap for music ♪
        </button>
      )}
      <button
        type="button"
        className={`${styles.iconCircle} ${enabled && !shouldDuck ? styles.playingGlow : ''}`}
        onClick={() => void handleToggle()}
        aria-label={enabled ? 'Mute background music' : 'Play background music'}
        title={enabled ? 'Mute music' : 'Play music'}
      >
        {enabled && !shouldDuck ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>
    </div>
  );
}
