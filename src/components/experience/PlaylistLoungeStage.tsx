'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Disc3,
  ExternalLink,
  Heart,
  Music2,
  Pause,
  Play,
  Sparkles,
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
 * ACT 4: Ayomi's Midnight Vinyl Soundtrack Lounge
 * Celebrates her real YouTube Music Top 5 songs with a spinning celestial vinyl
 * spotlight, inline official YouTube playback (or optional local MP3s), and
 * direct YouTube Music links—automatically pausing background music when spun.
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

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, filter: 'blur(6px)' }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Ayomi's Midnight Playlist"
    >
      {/* Header Lockup */}
      <header className={styles.header}>
        <span className={styles.eyebrow}>
          <Music2 size={13} aria-hidden="true" />
          <span>{eyebrow}</span>
        </span>
        <h2 className={styles.title}>{title}</h2>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      {/* Two-Column Celestial Vinyl Lounge */}
      <div className={styles.loungeGrid}>
        {/* Featured Spinning Vinyl & Inline Player Card */}
        <div className={styles.spotlightCard}>
          <div className={styles.spotlightTop}>
            <span className={styles.rankBadge}>
              <Disc3 size={13} aria-hidden="true" />
              <span>{activeTrack.badge ?? `Top #${activeTrack.rank}`}</span>
            </span>

            {isPlayingEmbed && (
              <span className={styles.nowPlayingBadge} aria-live="polite">
                <span className={styles.eqBars} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span>Playing now</span>
              </span>
            )}
          </div>

          <AnimatePresence mode="wait">
            {isPlayingEmbed && !hasLocalAudio ? (
              <motion.div
                key={`player-${activeTrack.id}`}
                className={styles.embedFrameWrap}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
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
                key={`vinyl-${activeTrack.id}`}
                className={styles.vinylShowcase}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.38 }}
              >
                {/* Physical Glossy Midnight Vinyl Disc Peeking Out Right */}
                <div
                  className={`${styles.vinylDisc} ${isPlayingEmbed ? styles.vinylSpinning : ''}`}
                  aria-hidden="true"
                >
                  <div className={styles.vinylGrooves} />
                  <div className={styles.vinylLabel}>
                    <span className={styles.vinylHole} />
                  </div>
                </div>

                {/* Crisp HD Square Album Sleeve */}
                <div className={styles.albumSleeve}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeTrack.coverSrc}
                    alt={`${activeTrack.title} cover art`}
                    className={styles.albumArt}
                  />
                  <button
                    type="button"
                    className={styles.sleevePlayOverlay}
                    onClick={isPlayingEmbed ? stopPlayback : startPlayback}
                    aria-label={
                      isPlayingEmbed
                        ? `Stop ${activeTrack.title}`
                        : `Play ${activeTrack.title} by ${activeTrack.artist}`
                    }
                  >
                    {isPlayingEmbed ? (
                      <Pause size={22} fill="currentColor" />
                    ) : (
                      <Play size={22} fill="currentColor" style={{ marginLeft: 2 }} />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Optional local MP3 player if user adds local audio files later */}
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

          {/* Track Meta & Dedication Note */}
          <div className={styles.trackMeta}>
            <h3 className={styles.trackTitle}>{activeTrack.title}</h3>
            <p className={styles.trackArtist}>{activeTrack.artist}</p>
            <p className={styles.trackNote}>{activeTrack.note}</p>
          </div>

          {/* Primary Play / Stop + Direct YouTube Music Link */}
          <div className={styles.cardActions}>
            <button
              type="button"
              className={styles.playToggleBtn}
              onClick={isPlayingEmbed ? stopPlayback : startPlayback}
            >
              {isPlayingEmbed ? (
                <>
                  <Pause size={15} aria-hidden="true" />
                  <span>Stop & show vinyl</span>
                </>
              ) : (
                <>
                  <Play size={15} fill="currentColor" aria-hidden="true" />
                  <span>Play right here</span>
                </>
              )}
            </button>

            <a
              href={activeTrack.youtubeMusicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.ytMusicLink}
            >
              <span>YouTube Music</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Interactive Ranked Top 5 Tracklist */}
        <div className={styles.tracklistPanel} aria-label="Ayomi's Top 5 Songs">
          <div className={styles.listHeader}>
            <span className={styles.listLabel}>Top 5 on Repeat</span>
            <span className={styles.listHint}>Tap any song to spin</span>
          </div>

          <ul className={styles.listRows}>
            {tracks.map((track, idx) => {
              const isSelected = idx === selectedIndex;
              const isTrackSpinning = isSelected && isPlayingEmbed;

              return (
                <li key={track.id} className={styles.listRowItem}>
                  <button
                    type="button"
                    className={`${styles.trackRow} ${isSelected ? styles.trackRowActive : ''}`}
                    onClick={() => handleSelectTrack(idx, true)}
                    aria-current={isSelected ? 'true' : undefined}
                  >
                    <span
                      className={`${styles.rowRank} ${track.rank === 1 ? styles.rowRankOne : ''}`}
                    >
                      {String(track.rank).padStart(2, '0')}
                    </span>

                    <span className={styles.rowThumbWrap}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={track.coverSrc}
                        alt=""
                        className={styles.rowThumb}
                        loading="lazy"
                      />
                    </span>

                    <span className={styles.rowInfo}>
                      <span className={styles.rowTitle}>{track.title}</span>
                      <span className={styles.rowArtist}>{track.artist}</span>
                    </span>

                    <span className={styles.rowAction} aria-hidden="true">
                      {isTrackSpinning ? (
                        <span className={styles.eqBars}>
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : (
                        <Play size={14} fill={isSelected ? 'currentColor' : 'none'} />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom Stage Navigation */}
      <div className={styles.footerDock}>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => handleLeave(onBackToAlbum)}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to album</span>
        </button>

        <button
          type="button"
          className={styles.continueBtn}
          onClick={() => handleLeave(onContinue)}
        >
          <Heart size={15} fill="#f5b7d1" color="#f5b7d1" aria-hidden="true" />
          <span>Reveal your 3D Photo Heart</span>
          <Sparkles size={15} aria-hidden="true" />
        </button>
      </div>
    </motion.section>
  );
}
