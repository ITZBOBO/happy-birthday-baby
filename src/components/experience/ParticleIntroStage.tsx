'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { unlockBrowserAudio } from '@/lib/audioUnlock';
import styles from './ParticleIntroStage.module.css';

interface ParticleIntroStageProps {
  onComplete: () => void;
}

interface MorphParticle {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  heartAccent: boolean;
}

interface TargetPoint {
  x: number;
  y: number;
  heartAccent?: boolean;
}

interface CueStep {
  /** Seconds elapsed from startTimeSec (synced directly to the 3-2-1 soundtrack!) */
  atSec: number;
  kind: 'text' | 'text-heart' | 'heart' | 'dissolve';
  label: string;
}

/**
 * Exact beat-locked cue sheet matching `countdown-sound.mp4` (starting at 0.90s):
 *   0.00s -> "3"          (audio 0.90s: crowd shouts "THREE!")
 *   1.00s -> "2"          (audio 1.90s: crowd shouts "TWO!")
 *   2.00s -> "1"          (audio 2.90s: crowd shouts "ONE!")
 *   3.05s -> "HAPPY"      (audio 3.95s: midnight 00:00:00 song drop "Thank you for the...")
 *   4.20s -> "BIRTHDAY"   (audio 5.10s: "...happiest...")
 *   5.30s -> "TO"         (audio 6.20s: "...year...")
 *   6.20s -> "AYOMIDE ❤️" (audio 7.10s: "...of my...")
 *   7.55s -> "KEMISOLA"   (audio 8.45s: "...life...")
 *   9.05s -> "♥"          (audio 9.95s: glowing pulsing heart through final guitar sustain)
 *  10.85s -> dissolve     (audio 11.75s..12.45s: fades gently before TikTok chime)
 */
const COUNTDOWN_CUE_SHEET: CueStep[] = [
  { atSec: 0.0, kind: 'text', label: '3' },
  { atSec: 1.0, kind: 'text', label: '2' },
  { atSec: 2.0, kind: 'text', label: '1' },
  { atSec: 3.05, kind: 'text', label: 'HAPPY' },
  { atSec: 4.2, kind: 'text', label: 'BIRTHDAY' },
  { atSec: 5.3, kind: 'text', label: 'TO' },
  { atSec: 6.2, kind: 'text-heart', label: 'AYOMIDE ❤️' },
  { atSec: 7.55, kind: 'text', label: 'KEMISOLA' },
  { atSec: 9.05, kind: 'heart', label: '♥' },
  { atSec: 10.85, kind: 'dissolve', label: '' },
];

function drawHeartPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) {
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const px = cx + hx * scale;
    const py = cy + hy * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function sampleShapePoints(
  kind: 'text' | 'text-heart' | 'heart',
  text: string,
  width: number,
  height: number
): TargetPoint[] {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';

  if (kind === 'text') {
    const isSingleChar = text.length <= 2;
    const baseSize = isSingleChar
      ? Math.min(width * 0.44, height * 0.48, 270)
      : Math.min((width * 0.82) / Math.max(text.length * 0.62, 1), height * 0.24, 150);

    ctx.font = `700 ${Math.floor(baseSize)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, width / 2, height / 2);
  } else if (kind === 'text-heart') {
    const cleanWord = text.replace(/[^\p{L}\p{N}\s]/gu, '').trim();
    const baseSize = Math.min(
      (width * 0.72) / Math.max((cleanWord.length + 1.4) * 0.62, 1),
      height * 0.22,
      138
    );

    ctx.font = `700 ${Math.floor(baseSize)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const textWidth = ctx.measureText(cleanWord).width;
    const heartScale = baseSize * 0.026;
    const heartWidth = heartScale * 32;
    const gap = baseSize * 0.26;
    const totalWidth = textWidth + gap + heartWidth;
    const startX = (width - totalWidth) / 2;

    ctx.fillStyle = '#ffffff';
    ctx.fillText(cleanWord, startX, height / 2);

    // Draw crisp vector love heart in crimson marker color so particles glow rose-red
    const heartCx = startX + textWidth + gap + heartWidth / 2;
    const heartCy = height / 2 + heartScale * 1.1;
    ctx.fillStyle = '#ff2255';
    drawHeartPath(ctx, heartCx, heartCy, heartScale);
    ctx.fill();
  } else {
    const scale = Math.min(width, height) * 0.015;
    const cx = width / 2;
    const cy = height / 2 + scale * 1.4;
    drawHeartPath(ctx, cx, cy, scale);
    ctx.fill();
  }

  const data = ctx.getImageData(0, 0, width, height).data;
  const step = width < 640 ? 5 : 6;
  const points: TargetPoint[] = [];

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      const alpha = data[idx + 3];
      if (alpha > 140) {
        const isHeartPixel = kind === 'text-heart' && data[idx] > 200 && data[idx + 1] < 120;
        points.push({ x, y, heartAccent: isHeartPixel });
      }
    }
  }
  return points;
}

/**
 * ACT 1: Signature Midnight-Blue, Soft Lavender & Glowing Blush-Pink
 * Matrix Letter Rain + Audio-Synchronized 60fps Particle Morph Countdown!
 *
 * Uses a visually-hidden `<video playsInline>` (never `<audio>` for `.mp4`!)
 * plus a wall-clock fallback anchor so iPhone Safari, WhatsApp in-app browser,
 * and Android phones ALWAYS play both the "3, 2, 1!" sound and particle morph
 * smoothly without stalling or freezing on initial load.
 */
export function ParticleIntroStage({ onComplete }: ParticleIntroStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const startedRef = useRef(false);
  const wallStartRef = useRef<number | null>(null);

  const [needsTapForSound, setNeedsTapForSound] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('3');
  const [reducedMotionMode, setReducedMotionMode] = useState(false);

  const audioCfg = EXPERIENCE_CONTENT.particleIntro.countdownAudio;

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const stopMedia = useCallback(() => {
    const el = mediaRef.current;
    if (el) {
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        // Ignore if not seekable yet
      }
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    stopMedia();
    onCompleteRef.current();
  }, [stopMedia]);

  // Pre-park the media head at the exact "3!" cue once metadata loads
  useEffect(() => {
    const el = mediaRef.current;
    if (!el || !audioCfg) return;

    const seekToCue = () => {
      if (!startedRef.current && el.currentTime < audioCfg.startTimeSec - 0.1) {
        try {
          el.currentTime = audioCfg.startTimeSec;
        } catch {
          // Ignore if browser delays seeking until playback starts
        }
      }
    };

    el.addEventListener('loadedmetadata', seekToCue);
    if (el.readyState >= 1) {
      seekToCue();
    }

    return () => {
      el.removeEventListener('loadedmetadata', seekToCue);
    };
  }, [audioCfg]);

  /**
   * Starts the countdown cleanly:
   * - On a user tap: immediately locks wall-clock fallback AND synchronously calls `el.play()`
   *   so iOS Safari / WhatsApp WebView honors the gesture AND particles NEVER freeze while buffering!
   * - On automatic mount: tries `el.play()`; if blocked or slow (all mobile browsers), reveals
   *   the full-screen "Tap anywhere to start" prompt immediately while Matrix rain falls behind it.
   */
  const beginSequence = useCallback(
    (fromUserGesture: boolean) => {
      if (startedRef.current) return;

      const el = mediaRef.current;

      if (fromUserGesture) {
        // Mark started immediately so the user gets instant visual feedback on tap
        startedRef.current = true;
        wallStartRef.current = performance.now();
        setNeedsTapForSound(false);
        void unlockBrowserAudio();

        if (el && audioCfg) {
          try {
            el.muted = false;
            el.volume = 1;
            if (el.readyState >= 1) {
              el.currentTime = audioCfg.startTimeSec;
            }
          } catch {
            // iOS Safari may make volume read-only or defer seek until loadedmetadata
          }

          const seekAfterMetadata = () => {
            if (el.currentTime < audioCfg.startTimeSec - 0.15) {
              try {
                el.currentTime = audioCfg.startTimeSec;
              } catch {
                // Ignore late seek errors
              }
            }
          };

          const playPromise = el.play();
          if (playPromise && typeof playPromise.then === 'function') {
            playPromise
              .then(() => {
                if (el.readyState >= 1) {
                  seekAfterMetadata();
                } else {
                  el.addEventListener('loadedmetadata', seekAfterMetadata, { once: true });
                }
              })
              .catch(() => {
                // Wall-clock fallback is already running smoothly — particles still complete cleanly!
              });
          }
        }
        return;
      }

      // Automatic mount attempt (succeeds on permissive desktop browsers; prompts cleanly on phones)
      if (!el || !audioCfg) {
        startedRef.current = true;
        wallStartRef.current = performance.now();
        setNeedsTapForSound(false);
        return;
      }

      // If play() neither resolves nor rejects within 220ms (common on cold iOS cellular),
      // show the tap prompt right away so the user never stares at an empty dark screen!
      const promptFallbackTimer = window.setTimeout(() => {
        if (!startedRef.current) {
          setNeedsTapForSound(true);
        }
      }, 220);

      try {
        el.muted = false;
        el.volume = 1;
        if (el.readyState >= 1) {
          el.currentTime = audioCfg.startTimeSec;
        }
        const playPromise = el.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              window.clearTimeout(promptFallbackTimer);
              if (startedRef.current) return;
              startedRef.current = true;
              wallStartRef.current = performance.now();
              setNeedsTapForSound(false);
              if (el.readyState >= 1 && el.currentTime < audioCfg.startTimeSec - 0.15) {
                try {
                  el.currentTime = audioCfg.startTimeSec;
                } catch {
                  // Ignore
                }
              }
            })
            .catch(() => {
              window.clearTimeout(promptFallbackTimer);
              if (!startedRef.current) {
                setNeedsTapForSound(true);
              }
            });
        }
      } catch {
        window.clearTimeout(promptFallbackTimer);
        if (!startedRef.current) {
          setNeedsTapForSound(true);
        }
      }
    },
    [audioCfg]
  );

  // Attempt immediate start on page load; reveal Skip button gently after 2.4s
  useEffect(() => {
    const startFrame = window.requestAnimationFrame(() => {
      beginSequence(false);
    });
    const skipTimer = window.setTimeout(() => setShowSkip(true), 2400);

    return () => {
      window.cancelAnimationFrame(startFrame);
      window.clearTimeout(skipTimer);
      stopMedia();
    };
  }, [beginSequence, stopMedia]);

  // Canvas animation loop driven by live media clock (with rock-solid wall-clock fallback)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = window.requestAnimationFrame(() => setReducedMotionMode(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Matrix letter rain columns
    const fontSize = width < 640 ? 13 : 15;
    const colCount = Math.ceil(width / fontSize);
    const rainChars = EXPERIENCE_CONTENT.particleIntro.rainText;
    const drops = Array.from({ length: colCount }, () => Math.random() * -32);
    const dropSpeeds = Array.from({ length: colCount }, () => 0.38 + Math.random() * 0.45);
    const colPalette = ['#a78bfa', '#c4b5fd', '#f472b6', '#f5b7d1', '#60a5fa'];
    const colColors = Array.from(
      { length: colCount },
      (_, i) => colPalette[i % colPalette.length]
    );

    const particleCount = width < 640 ? 900 : 1600;
    const particleColors = ['#f8fafc', '#f5b7d1', '#f472b6', '#ddd6fe', '#c4b5fd'];
    const particles: MorphParticle[] = Array.from({ length: particleCount }, () => ({
      x: width * 0.5 + (Math.random() - 0.5) * width * 0.85,
      y: height * 0.5 + (Math.random() - 0.5) * height * 0.75,
      tx: width * 0.5,
      ty: height * 0.5,
      vx: 0,
      vy: 0,
      size: width < 640 ? 1.8 + Math.random() * 1.4 : 2.1 + Math.random() * 1.7,
      color: particleColors[Math.floor(Math.random() * particleColors.length)],
      alpha: 0,
      heartAccent: false,
    }));

    const assignTargets = (targets: TargetPoint[], scatterMode = false) => {
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (scatterMode || targets.length === 0) {
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.max(width, height) * (0.45 + Math.random() * 0.45);
          p.tx = width / 2 + Math.cos(angle) * dist;
          p.ty = height / 2 + Math.sin(angle) * dist;
          p.heartAccent = false;
          continue;
        }
        const target = targets[i % targets.length];
        p.tx = target.x + (Math.random() - 0.5) * 1.8;
        p.ty = target.y + (Math.random() - 0.5) * 1.8;
        p.heartAccent = Boolean(target.heartAccent);
      }
    };

    let activeStepIdx = -1;
    let rainFade = 1;
    let isHeartStep = false;
    let isDissolving = false;
    let rafId = 0;
    let frameTick = 0;

    const totalDurationSec = audioCfg
      ? audioCfg.endTimeSec - audioCfg.startTimeSec
      : 11.55;

    const render = (now: number) => {
      frameTick += 1;

      let elapsedSec = -1;
      const mediaEl = mediaRef.current;

      if (startedRef.current) {
        const mediaPlayingAndSeeked =
          Boolean(mediaEl && audioCfg) &&
          !mediaEl!.paused &&
          mediaEl!.readyState >= 2 &&
          mediaEl!.currentTime >= audioCfg!.startTimeSec + 0.02;

        if (mediaPlayingAndSeeked && mediaEl && audioCfg) {
          const mediaTime = mediaEl.currentTime;
          elapsedSec = Math.max(0, mediaTime - audioCfg.startTimeSec);
          // Keep wall-clock anchor synced seamlessly in case mobile briefly buffers
          wallStartRef.current = now - elapsedSec * 1000;

          if (mediaTime >= audioCfg.fadeStartSec) {
            const fadeSpan = Math.max(0.1, audioCfg.endTimeSec - audioCfg.fadeStartSec);
            const fadeProgress = Math.min(1, (mediaTime - audioCfg.fadeStartSec) / fadeSpan);
            try {
              mediaEl.volume = Math.max(0, 1 - fadeProgress);
            } catch {
              // Ignore read-only volume on iOS
            }
          }

          if (mediaTime >= audioCfg.endTimeSec) {
            finishIntro();
            return;
          }
        } else if (wallStartRef.current !== null) {
          // Wall-clock guarantee: particles ALWAYS flow smoothly even during mobile buffering
          elapsedSec = (now - wallStartRef.current) / 1000;
          if (elapsedSec >= totalDurationSec) {
            finishIntro();
            return;
          }
        } else if (mediaEl?.ended) {
          finishIntro();
          return;
        }
      }

      // Advance cue sheet synchronously
      if (elapsedSec >= 0) {
        let targetIdx = 0;
        for (let i = COUNTDOWN_CUE_SHEET.length - 1; i >= 0; i--) {
          if (elapsedSec >= COUNTDOWN_CUE_SHEET[i].atSec) {
            targetIdx = i;
            break;
          }
        }

        if (targetIdx !== activeStepIdx) {
          activeStepIdx = targetIdx;
          const cue = COUNTDOWN_CUE_SHEET[targetIdx];
          setCurrentLabel(cue.label || 'Opening celebration');
          isHeartStep = cue.kind === 'heart';
          isDissolving = cue.kind === 'dissolve';

          if (cue.kind === 'dissolve') {
            assignTargets([], true);
          } else {
            const pts = sampleShapePoints(cue.kind, cue.label, width, height);
            assignTargets(pts, false);
          }
        }
      }

      ctx.fillStyle = isDissolving ? 'rgba(4, 7, 21, 0.24)' : 'rgba(4, 7, 21, 0.16)';
      ctx.fillRect(0, 0, width, height);

      if (isDissolving) {
        rainFade = Math.max(0, rainFade - 0.028);
      }

      // 1. Always-flowing midnight Matrix rain
      if (rainFade > 0.02 && frameTick % 2 === 0) {
        ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;
        for (let i = 0; i < colCount; i++) {
          const ch = rainChars[Math.floor(Math.random() * rainChars.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;

          if (y > -fontSize && y < height + fontSize) {
            ctx.globalAlpha = 0.56 * rainFade;
            ctx.fillStyle = colColors[i];
            ctx.fillText(ch, x, y);
          }

          drops[i] += dropSpeeds[i];
          if (y > height && Math.random() > 0.965) {
            drops[i] = -Math.random() * 14;
          }
        }
      }

      // 2. Audio-locked spring-morphing particles
      if (activeStepIdx >= 0) {
        const pulse = isHeartStep ? 1 + Math.sin(now * 0.008) * 0.045 : 1;
        const cx = width / 2;
        const cy = height / 2;

        for (const p of particles) {
          const goalX = isHeartStep ? cx + (p.tx - cx) * pulse : p.tx;
          const goalY = isHeartStep ? cy + (p.ty - cy) * pulse : p.ty;

          const spring = isDissolving ? 0.045 : 0.16;
          const friction = isDissolving ? 0.92 : 0.74;
          p.vx = (p.vx + (goalX - p.x) * spring) * friction;
          p.vy = (p.vy + (goalY - p.y) * spring) * friction;
          p.x += p.vx;
          p.y += p.vy;

          p.alpha = isDissolving
            ? Math.max(0, p.alpha - 0.028)
            : Math.min(0.98, p.alpha + 0.12);

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.heartAccent ? '#fb7185' : isHeartStep ? '#f5b7d1' : p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(render);
    };

    ctx.fillStyle = '#040715';
    ctx.fillRect(0, 0, width, height);
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [audioCfg, finishIntro]);

  // Accessible gentle step progression when device has Reduce Motion enabled
  useEffect(() => {
    if (!reducedMotionMode || needsTapForSound) return;
    const totalDurationSec = audioCfg
      ? audioCfg.endTimeSec - audioCfg.startTimeSec
      : 11.55;

    const timer = window.setInterval(() => {
      if (!startedRef.current) return;
      const mediaEl = mediaRef.current;
      let elapsedSec = 0;

      if (
        mediaEl &&
        audioCfg &&
        !mediaEl.paused &&
        mediaEl.readyState >= 2 &&
        mediaEl.currentTime >= audioCfg.startTimeSec + 0.02
      ) {
        elapsedSec = mediaEl.currentTime - audioCfg.startTimeSec;
        wallStartRef.current = performance.now() - elapsedSec * 1000;
      } else if (wallStartRef.current !== null) {
        elapsedSec = (performance.now() - wallStartRef.current) / 1000;
      }

      if (elapsedSec >= totalDurationSec) {
        window.clearInterval(timer);
        finishIntro();
        return;
      }

      for (let i = COUNTDOWN_CUE_SHEET.length - 1; i >= 0; i--) {
        if (elapsedSec >= COUNTDOWN_CUE_SHEET[i].atSec) {
          setCurrentLabel(COUNTDOWN_CUE_SHEET[i].label || '♥');
          break;
        }
      }
    }, 120);

    return () => window.clearInterval(timer);
  }, [audioCfg, finishIntro, needsTapForSound, reducedMotionMode]);

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Birthday Particle Countdown"
    >
      <span className={styles.srStageText} aria-live="polite">
        {currentLabel}
      </span>

      {/* Visually-hidden playsInline <video> so iOS Safari & WhatsApp WebView decode .mp4 audio cleanly */}
      {audioCfg && (
        <video
          ref={mediaRef}
          src={audioCfg.src}
          preload="auto"
          playsInline
          className={styles.hiddenMedia}
          aria-hidden="true"
        />
      )}

      {reducedMotionMode ? (
        <div className={styles.reducedDisplay}>
          {!needsTapForSound && <span className={styles.reducedWord}>{currentLabel}</span>}
        </div>
      ) : (
        <canvas ref={canvasRef} className={styles.canvas} />
      )}

      {/* Shown immediately on phones where browser requires a tap to unlock unmuted sound */}
      {needsTapForSound && (
        <div
          className={styles.tapSoundOverlay}
          onClick={() => beginSequence(true)}
          role="button"
          tabIndex={0}
          aria-label="Tap anywhere to start countdown with sound"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              beginSequence(true);
            }
          }}
        >
          <span className={styles.tapSoundBtn}>
            <Volume2 size={18} aria-hidden="true" />
            <span>Tap anywhere to start the countdown</span>
          </span>
          <span className={styles.tapSoundSub}>
            Sound on for Ayomide ❤️
          </span>
        </div>
      )}

      {showSkip && !needsTapForSound && (
        <button type="button" className={styles.skipBtn} onClick={finishIntro}>
          Skip intro →
        </button>
      )}
    </motion.section>
  );
}
