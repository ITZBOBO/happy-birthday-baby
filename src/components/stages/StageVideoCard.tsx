'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Film,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { VideoStageConfig } from '@/config/content.types';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import { audioManager } from '@/lib/audioManager';
import styles from './StageVideoCard.module.css';

interface StageVideoCardProps {
  config: VideoStageConfig;
  continueLabel: string;
  onComplete: () => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function StageVideoCard({
  config,
  continueLabel,
  onComplete,
}: StageVideoCardProps) {
  const { isAvailable, isChecking } = useMediaAvailability(config.media.src);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedRef = useRef(false);

  const [videoError, setVideoError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasEnded, setHasEnded] = useState(false);
  const [confirmSkipArmed, setConfirmSkipArmed] = useState(false);

  // Intentional placeholder preview state when real MP4 has not been added yet
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);

  const triggerComplete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  // Attempt playback immediately once real video is available (following user click on Invitation)
  useEffect(() => {
    if (!isAvailable || videoError) return;
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setNeedsManualPlay(false);
        })
        .catch(() => {
          // Mobile browser blocked autoplay with sound — invite gentle tap
          setIsPlaying(false);
          setNeedsManualPlay(true);
        });
    }
  }, [isAvailable, videoError]);

  // Smooth simulated preview bar when in placeholder mode
  useEffect(() => {
    if (!previewPlaying) return;
    const interval = window.setInterval(() => {
      setPreviewProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          window.setTimeout(triggerComplete, 450);
          return 100;
        }
        return prev + 2.5;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [previewPlaying, triggerComplete]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      try {
        await video.play();
        setIsPlaying(true);
        setNeedsManualPlay(false);
        setHasEnded(false);
      } catch {
        setNeedsManualPlay(true);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current;
    if (!video) return;
    const nextTime = Number(e.target.value);
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen().catch(() => {});
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setHasEnded(true);
    window.setTimeout(() => {
      triggerComplete();
    }, 950);
  };

  const handleGuardedSkip = () => {
    // Two-step confirmation prevents accidental tapping while watching
    if (!confirmSkipArmed) {
      setConfirmSkipArmed(true);
      window.setTimeout(() => setConfirmSkipArmed(false), 4500);
      return;
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
    triggerComplete();
  };

  const showPlaceholder = !isChecking && (!isAvailable || videoError);

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, filter: 'blur(8px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      aria-label={config.title}
    >
      <div className={styles.wrapper}>
        <header className={styles.header}>
          <span className={styles.eyebrow}>{config.eyebrow}</span>
          <h2 className={styles.title}>{config.title}</h2>
          <p className={styles.subtitle}>{config.subtitle}</p>
        </header>

        <div className={styles.frameShell}>
          <div className={styles.frameInner}>
            {isChecking && (
              <div className={styles.placeholderSlate}>
                <span className={styles.slateBadge}>
                  <Film size={13} aria-hidden="true" />
                  Preparing film reel…
                </span>
              </div>
            )}

            {!isChecking && !showPlaceholder && (
              <>
                <video
                  ref={videoRef}
                  className={styles.video}
                  src={config.media.src}
                  poster={config.media.posterSrc}
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
                  onPlay={() => {
                    audioManager.stopAll();
                    setIsPlaying(true);
                  }}
                  onPause={() => setIsPlaying(false)}
                  onEnded={handleVideoEnded}
                  onError={() => setVideoError(true)}
                />

                {(needsManualPlay || (!isPlaying && currentTime === 0 && !hasEnded)) && (
                  <div className={styles.playTapOverlay}>
                    <button
                      type="button"
                      className={styles.bigPlayButton}
                      onClick={togglePlay}
                      aria-label={`Play ${config.title}`}
                    >
                      <Play size={28} fill="currentColor" />
                    </button>
                    <span className={styles.quietHint}>Tap to play with sound</span>
                  </div>
                )}

                <div className={styles.controlsBar}>
                  <input
                    type="range"
                    className={styles.scrubber}
                    min={0}
                    max={duration || 1}
                    step={0.1}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="Video progress"
                  />
                  <div className={styles.controlsRow}>
                    <div className={styles.controlsLeft}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Pause video' : 'Play video'}
                      >
                        {hasEnded ? (
                          <RotateCcw size={15} />
                        ) : isPlaying ? (
                          <Pause size={15} />
                        ) : (
                          <Play size={15} />
                        )}
                      </button>

                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                      </button>

                      <span className={styles.timeLabel}>
                        {formatSeconds(currentTime)} / {formatSeconds(duration)}
                      </span>
                    </div>

                    <div className={styles.controlsRight}>
                      <button
                        type="button"
                        className={styles.iconBtn}
                        onClick={handleFullscreen}
                        aria-label="Toggle fullscreen"
                      >
                        <Maximize2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {showPlaceholder && (
              <div className={styles.placeholderSlate}>
                <span className={styles.slateBadge}>
                  <Film size={13} aria-hidden="true" />
                  Cinematic Video Slot Ready
                </span>
                <h3 className={styles.slateTitle}>{config.title}</h3>
                <p className={styles.slateNote}>{config.placeholderNote}</p>

                {previewPlaying ? (
                  <>
                    <div
                      className={styles.slateProgressTrack}
                      role="progressbar"
                      aria-valuenow={Math.round(previewProgress)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className={styles.slateProgressFill}
                        style={{ width: `${previewProgress}%` }}
                      />
                    </div>
                    <span className={styles.quietHint}>Playing cinematic preview…</span>
                  </>
                ) : (
                  <button
                    type="button"
                    className={styles.continueBtn}
                    onClick={() => setPreviewPlaying(true)}
                  >
                    <Play size={15} fill="currentColor" aria-hidden="true" />
                    <span>Preview transition</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={styles.footerActions}>
          {showPlaceholder ? (
            <button
              type="button"
              className={styles.continueBtn}
              onClick={triggerComplete}
            >
              <span>{continueLabel}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : hasEnded ? (
            <span className={styles.quietHint}>Moving gently to the next moment…</span>
          ) : (
            <>
              <span className={styles.quietHint}>
                This chapter continues automatically when the video finishes.
              </span>
              {currentTime >= 3 && (
                <button
                  type="button"
                  className={styles.guardedSkipBtn}
                  onClick={handleGuardedSkip}
                >
                  {confirmSkipArmed ? 'Tap again to continue early' : 'Continue early'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </motion.section>
  );
}
