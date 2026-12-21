'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import { audioManager } from '@/lib/audioManager';
import styles from './PlaylistLoungeStage.module.css';

interface PlaylistLoungeStageProps {
  onContinue: () => void;
  onBackToAlbum: () => void;
  onPlaybackActiveChange?: (playing: boolean) => void;
}

/**
 * ACT 4: Minimal Editorial Vinyl Listening Sheet — "Your Soundtrack"
 * Clean Apple-Music / liner-notes aesthetic showcasing Ayomi's Top 5 songs
 * with crisp cover art, inline official YouTube playback, and YouTube Music links.
 */
export function PlaylistLoungeStage({
  onContinue,
  onBackToAlbum,
  onPlaybackActiveChange,
}: PlaylistLoungeStageProps) {
  const { eyebrow, title, subtitle, tracks } = EXPERIENCE_CONTENT.playlist;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);

  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeTrack = tracks[selectedIndex] ?? tracks[0];
  const { isAvailable: hasLocalAudio } = useMediaAvailability(activeTrack.localAudioSrc);

  // Sync playback state with ExperienceShell so background music ducks cleanly
  useEffect(() => {
    onPlaybackActiveChange?.(isPlayingEmbed);
  }, [isPlayingEmbed, onPlaybackActiveChange]);

  // Always restore background music and stop local audio cleanly on unmount
  useEffect(() => {
    const audioEl = localAudioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
      }
      onPlaybackActiveChange?.(false);
    };
  }, [onPlaybackActiveChange]);

  const startPlayback = () => {
    audioManager.stopAll();
    setIsPlayingEmbed(true);
    if (hasLocalAudio && localAudioRef.current) {
      localAudioRef.current.currentTime = 0;
      localAudioRef.current.play().catch(() => {});
    }
  };

  const stopPlayback = () => {
    setIsPlayingEmbed(false);
    if (localAudioRef.current) {
      localAudioRef.current.pause();
    }
  };

  const handleSelectTrack = (idx: number, autoPlay: boolean) => {
    if (localAudioRef.current) {
      localAudioRef.current.pause();
    }
    setSelectedIndex(idx);
    if (autoPlay || isPlayingEmbed) {
      audioManager.stopAll();
      setIsPlayingEmbed(true);
    }
  };

  const handleLeave = (nextFn: () => void) => {
    stopPlayback();
    onPlaybackActiveChange?.(false);
    nextFn();
  };

  const trackNumberLabel = `${String(activeTrack.rank).padStart(2, '0')} / ${String(
    tracks.length
  ).padStart(2, '0')}`;

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Your Soundtrack"
    >
      {/* Minimal Editorial Header — No Pill Badges, No Gradient Cliché */}
      <header className={styles.header}>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      {/* Unified Dark Obsidian Editorial Listening Sheet */}
      <div className={styles.sheet}>
        {/* Left / Top: Active Track Stage */}
        <div className={styles.playerPane}>
          <div className={styles.metaStrip}>
            <span className={styles.metaMono}>
              {trackNumberLabel}
              {activeTrack.badge ? ` · ${activeTrack.badge}` : ''}
            </span>
            {isPlayingEmbed && (
              <span className={styles.playingIndicator} aria-live="polite">
                <span className={styles.eqBars} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Playing</span>
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {isPlayingEmbed && !hasLocalAudio ? (
              <motion.div
                key={`player-${activeTrack.id}`}
                className={styles.embedWrap}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <iframe
                  className={styles.youtubeIframe}
                  src={`https://www.youtube-nocookie.com/embed/${activeTrack.youtubeEmbedId}?autoplay=1&rel=0&modestbranding=1`}
                  title={`${activeTrack.title} by ${activeTrack.artist}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </motion.div>
            ) : (
              <motion.div
                key={`cover-${activeTrack.id}`}
                className={styles.coverStage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div
                  className={`${styles.vinylDisc} ${isPlayingEmbed ? styles.vinylSpinning : ''}`}
                  aria-hidden="true"
                >
                  <div className={styles.vinylGrooves} />
                  <div className={styles.vinylCenter} />
                </div>

                <div className={styles.coverBox}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeTrack.coverSrc}
                    alt={`${activeTrack.title} cover art`}
                    className={styles.coverImg}
                  />
                  <button
                    type="button"
                    className={styles.coverPlayBtn}
                    onClick={isPlayingEmbed ? stopPlayback : startPlayback}
                    aria-label={
                      isPlayingEmbed
                        ? `Stop ${activeTrack.title}`
                        : `Play ${activeTrack.title} by ${activeTrack.artist}`
                    }
                  >
                    {isPlayingEmbed ? (
                      <Pause size={18} fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {hasLocalAudio && activeTrack.localAudioSrc && (
            <audio
              ref={localAudioRef}
              src={activeTrack.localAudioSrc}
              controls
              className={styles.localAudioEl}
              onPlay={() => setIsPlayingEmbed(true)}
              onPause={() => setIsPlayingEmbed(false)}
              onEnded={() => setIsPlayingEmbed(false)}
            />
          )}

          {/* Left-Aligned Editorial Track Info */}
          <div className={styles.trackInfo}>
            <h3 className={styles.trackTitle}>{activeTrack.title}</h3>
            <p className={styles.trackArtist}>{activeTrack.artist}</p>
            <p className={styles.trackNote}>{activeTrack.note}</p>
          </div>

          <div className={styles.controlsRow}>
            <button
              type="button"
              className={styles.ivoryBtn}
              onClick={isPlayingEmbed ? stopPlayback : startPlayback}
            >
              {isPlayingEmbed ? (
                <>
                  <Pause size={14} fill="currentColor" aria-hidden="true" />
                  <span>Close player</span>
                </>
              ) : (
                <>
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>

            <a
              href={activeTrack.youtubeMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.textLink}
            >
              <span>YouTube Music</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Right / Bottom: Hairline Editorial Tracklist */}
        <div className={styles.listPane} aria-label="Your Top 5 Songs">
          <div className={styles.listHeadingRow}>
            <span>Tracklist</span>
            <span>05 tracks</span>
          </div>

          <ul className={styles.trackList}>
            {tracks.map((track, idx) => {
              const isSelected = idx === selectedIndex;
              const isTrackSpinning = isSelected && isPlayingEmbed;

              return (
                <li key={track.id} className={styles.trackListItem}>
                  <button
                    type="button"
                    className={`${styles.trackRow} ${isSelected ? styles.trackRowActive : ''}`}
                    onClick={() => handleSelectTrack(idx, true)}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    <span className={styles.rowIndex}>{track.rank}</span>

                    <span className={styles.rowThumbWrap}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={track.coverSrc}
                        alt=""
                        className={styles.rowThumb}
                        loading="lazy"
                      />
                    </span>

                    <span className={styles.rowText}>
                      <span className={styles.rowTitle}>{track.title}</span>
                      <span className={styles.rowArtist}>{track.artist}</span>
                    </span>

                    <span className={styles.rowStatus} aria-hidden="true">
                      {isTrackSpinning ? (
                        <span className={styles.eqBars}>
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Play size={13} fill={isSelected ? 'currentColor' : 'none'} />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Minimal Bottom Navigation */}
      <div className={styles.footerNav}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => handleLeave(onBackToAlbum)}
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Album</span>
        </button>

        <button
          type="button"
          className={styles.nextBtn}
          onClick={() => handleLeave(onContinue)}
        >
          <span>Continue to your heart</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  );
}
