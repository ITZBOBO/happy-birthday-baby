'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import { NarrationControls } from '@/components/shared/NarrationControls';
import styles from './FlipPhotoBookStage.module.css';

interface FlipPhotoBookStageProps {
  onComplete: () => void;
}

function BookPhotoFace({
  imageSrc,
  caption,
  atmosphereHue = 'sapphire',
  objectPosition = 'center 25%',
}: {
  imageSrc: string;
  caption: string;
  atmosphereHue?: 'sapphire' | 'lavender' | 'silver' | 'rose';
  objectPosition?: string;
}) {
  const { isAvailable } = useMediaAvailability(imageSrc);
  const [failed, setFailed] = useState(false);
  const hueClass = styles[`hue-${atmosphereHue}`] ?? styles['hue-sapphire'];

  return (
    <div className={styles.photoPage}>
      <div className={styles.photoFrameInner}>
        {isAvailable && !failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt={caption}
            className={styles.photoImg}
            style={{ objectPosition }}
            onError={() => setFailed(true)}
          />
        ) : (
          <div className={`${styles.photoPlaceholder} ${hueClass}`}>
            <Camera size={22} color="#ddd6fe" aria-hidden="true" />
            <p className={styles.placeholderQuote}>{caption}</p>
            <span className={styles.placeholderSub}>Add photo at public{imageSrc}</span>
          </div>
        )}
        <p className={styles.pageCaptionOverlay}>{caption}</p>
      </div>
    </div>
  );
}

/**
 * Typewriter message banner rendered softly above the open 3D photo book.
 */
function TypewriterLoveBanner({ message }: { message: string }) {
  const [shownLen, setShownLen] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const frame = window.requestAnimationFrame(() => setShownLen(message.length));
      return () => window.cancelAnimationFrame(frame);
    }

    const resetFrame = window.requestAnimationFrame(() => setShownLen(0));
    const interval = window.setInterval(() => {
      setShownLen((prev) => {
        if (prev >= message.length) {
          window.clearInterval(interval);
          return prev;
        }
        return prev + 1;
      });
    }, 36);

    return () => {
      window.cancelAnimationFrame(resetFrame);
      window.clearInterval(interval);
    };
  }, [message]);

  return (
    <motion.div
      className={styles.noteBanner}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4 }}
      aria-live="polite"
    >
      <span className={styles.bannerHearts} aria-hidden="true">
        <Heart size={16} fill="#f472b6" />
        <Heart size={12} fill="#f5b7d1" style={{ marginTop: -8 }} />
      </span>
      <p className={styles.typewriterText}>
        {message.slice(0, shownLen)}
        {shownLen < message.length && <span className={styles.cursor} aria-hidden="true" />}
      </p>
    </motion.div>
  );
}

/**
 * ACT 3: Interactive 3D Perspective Flipping Photo Book + Typewriter Love Notes
 * (Faithfully inspired by 00:16–00:28 of the reference video, refined in our
 * midnight-blue, soft-lavender & glowing-blush palette.)
 */
export function FlipPhotoBookStage({ onComplete }: FlipPhotoBookStageProps) {
  const spreads = EXPERIENCE_CONTENT.bookSpreads;
  const totalSheets = spreads.length + 1; // Cover + N spreads (last sheet closes back cover)

  // flippedCount = 0 (closed cover) ... spreads.length (last open spread) ... totalSheets (closed back cover)
  const [flippedCount, setFlippedCount] = useState(0);
  const [showNarration, setShowNarration] = useState(false);

  const isClosedFront = flippedCount === 0;
  const isClosedBack = flippedCount >= totalSheets;
  const activeSpread =
    flippedCount >= 1 && flippedCount <= spreads.length
      ? spreads[flippedCount - 1]
      : null;

  // Automatically glide into the Photo Heart Finale shortly after closing the back cover
  useEffect(() => {
    if (!isClosedBack) return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [isClosedBack, onComplete]);

  const flipForward = () => {
    if (flippedCount >= totalSheets) return;
    setShowNarration(false);
    setFlippedCount((c) => c + 1);
  };

  const flipBackward = () => {
    if (flippedCount <= 0) return;
    setShowNarration(false);
    setFlippedCount((c) => c - 1);
  };

  const trackClass = isClosedFront
    ? styles.bookClosedFront
    : isClosedBack
      ? styles.bookClosedBack
      : styles.bookOpen;

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, filter: 'blur(8px)' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Interactive 3D Photo Album"
    >
      {/* Top Typewriter Love Note Card (shown when album is open) */}
      <div style={{ minHeight: 82, display: 'flex', alignItems: 'center' }}>
        <AnimatePresence mode="wait">
          {activeSpread && (
            <TypewriterLoveBanner
              key={activeSpread.id}
              message={activeSpread.typewriterNote}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Physical 3D Perspective Turning Photo Book */}
      <div className={styles.bookScene}>
        <div className={`${styles.bookTrack} ${trackClass}`}>
          {Array.from({ length: totalSheets }, (_, sheetIdx) => {
            const isFlipped = sheetIdx < flippedCount;
            // Proper realistic paper stacking z-index whether turned left or resting right
            const zIndex = isFlipped ? sheetIdx + 1 : totalSheets - sheetIdx;

            const isFirstSheet = sheetIdx === 0;
            const isLastSheet = sheetIdx === totalSheets - 1;

            // Front of sheetIdx = Cover (if 0) or Right photo of spread[sheetIdx - 1]
            // Back of sheetIdx = Left photo of spread[sheetIdx] or Closed Back Cover (if last)
            const frontSpread = sheetIdx > 0 ? spreads[sheetIdx - 1] : null;
            const backSpread = sheetIdx < spreads.length ? spreads[sheetIdx] : null;

            return (
              <div
                key={sheetIdx}
                className={`${styles.sheet} ${isFlipped ? styles.sheetFlipped : ''}`}
                style={{ zIndex }}
                onClick={() => {
                  if (isFlipped) flipBackward();
                  else flipForward();
                }}
                role="button"
                tabIndex={sheetIdx === flippedCount || sheetIdx === flippedCount - 1 ? 0 : -1}
                aria-label={
                  isFirstSheet && !isFlipped
                    ? 'Open photo album cover'
                    : isFlipped
                      ? 'Turn back to previous page'
                      : 'Turn to next page'
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isFlipped) flipBackward();
                    else flipForward();
                  }
                }}
              >
                {/* FRONT FACE */}
                <div className={`${styles.pageFace} ${isFirstSheet ? styles.coverFace : ''}`}>
                  {isFirstSheet ? (
                    <div className={styles.coverFront}>
                      {/* Debossed physical binding spine on the left */}
                      <span className={styles.coverSpine} aria-hidden="true" />
                      {/* Fine champagne-lavender double foil border frame */}
                      <span className={styles.coverFoilFrame} aria-hidden="true" />

                      <div className={styles.coverTop}>
                        <span className={styles.coverEyebrow}>✦ Keepsake Album ✦</span>
                        <h2 className={styles.coverTitle}>{EXPERIENCE_CONTENT.bookCover.title}</h2>
                        <span className={styles.coverRule} aria-hidden="true" />
                      </div>

                      {/* Fine-line celestial hands cradling a luminous faceted blush heart */}
                      <div className={styles.coverEmblemWrap} aria-hidden="true">
                        <svg viewBox="0 0 210 144" className={styles.coverEmblemSvg} fill="none">
                          <defs>
                            <radialGradient id="emblemAura" cx="50%" cy="44%" r="48%">
                              <stop offset="0%" stopColor="#fbcfe8" stopOpacity="0.72" />
                              <stop offset="55%" stopColor="#ddd6fe" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                            </radialGradient>
                            <linearGradient id="roseHeartGrad" x1="25%" y1="12%" x2="75%" y2="92%">
                              <stop offset="0%" stopColor="#fbcfe8" />
                              <stop offset="38%" stopColor="#f472b6" />
                              <stop offset="100%" stopColor="#db2777" />
                            </linearGradient>
                            <linearGradient id="handPorcelain" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#ffffff" />
                              <stop offset="100%" stopColor="#f3e8ff" />
                            </linearGradient>
                            <linearGradient id="foilArc" x1="0%" y1="0%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#c4b5fd" stopOpacity="0.15" />
                              <stop offset="50%" stopColor="#d8b4fe" stopOpacity="0.85" />
                              <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0.15" />
                            </linearGradient>
                          </defs>

                          {/* Radiant pastel aura behind emblem */}
                          <circle cx="105" cy="64" r="56" fill="url(#emblemAura)" />

                          {/* Delicate celestial orbit arc */}
                          <path
                            d="M42 74 A64 64 0 0 1 168 74"
                            stroke="url(#foilArc)"
                            strokeWidth="1.2"
                            strokeDasharray="2 5"
                          />

                          {/* Luminous Faceted Rose-Blush Heart */}
                          <path
                            d="M105 51 C105 37 86 28 77 40 C68 51 82 68 105 83 C128 68 142 51 133 40 C124 28 105 37 105 51 Z"
                            fill="url(#roseHeartGrad)"
                          />
                          {/* Soft inner gloss highlight on upper left lobe */}
                          <path
                            d="M84 44 C88 38 96 38 99 44"
                            stroke="#fff5f7"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            opacity="0.82"
                          />

                          {/* Graceful Slender Left Hand Cupping the Heart */}
                          <path
                            d="M48 118 C48 104 54 90 66 85 C72 82.5 78 86 82 91 L90 83 C95 79 100 84 96 90 L86 105 C81 112 72 118 61 120 Z"
                            fill="url(#handPorcelain)"
                            stroke="#7c6d9c"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M66 95 C72 95 77 98 81 102"
                            stroke="#a78bfa"
                            strokeWidth="1.15"
                            strokeLinecap="round"
                            opacity="0.65"
                          />

                          {/* Graceful Slender Right Hand Cupping the Heart */}
                          <path
                            d="M162 118 C162 104 156 90 144 85 C138 82.5 132 86 128 91 L120 83 C115 79 110 84 114 90 L124 105 C129 112 138 118 149 120 Z"
                            fill="url(#handPorcelain)"
                            stroke="#7c6d9c"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M144 95 C138 95 133 98 129 102"
                            stroke="#a78bfa"
                            strokeWidth="1.15"
                            strokeLinecap="round"
                            opacity="0.65"
                          />

                          {/* Tiny 4-Point Foil Starlight Sparkles */}
                          <path
                            d="M105 14 L106.8 19 L111.8 20.8 L106.8 22.6 L105 27.6 L103.2 22.6 L98.2 20.8 L103.2 19 Z"
                            fill="#c084fc"
                            opacity="0.88"
                          />
                          <path
                            d="M54 54 L55.2 57.5 L58.7 58.7 L55.2 59.9 L54 63.4 L52.8 59.9 L49.3 58.7 L52.8 57.5 Z"
                            fill="#f472b6"
                            opacity="0.78"
                          />
                          <path
                            d="M156 54 L157.2 57.5 L160.7 58.7 L157.2 59.9 L156 63.4 L154.8 59.9 L151.3 58.7 L154.8 57.5 Z"
                            fill="#f472b6"
                            opacity="0.78"
                          />
                          <circle cx="72" cy="34" r="2" fill="#d8b4fe" opacity="0.85" />
                          <circle cx="138" cy="34" r="2" fill="#f9a8d4" opacity="0.85" />
                        </svg>
                      </div>

                      <span className={styles.coverTapCue}>
                        <Sparkles size={13} aria-hidden="true" />
                        <span>Tap to open</span>
                      </span>
                    </div>
                  ) : frontSpread ? (
                    <BookPhotoFace
                      imageSrc={frontSpread.rightPhoto.imageSrc}
                      caption={frontSpread.rightPhoto.caption}
                      atmosphereHue={frontSpread.rightPhoto.atmosphereHue}
                      objectPosition={frontSpread.rightPhoto.objectPosition}
                    />
                  ) : null}
                </div>

                {/* BACK FACE */}
                <div className={`${styles.pageFace} ${styles.pageBack}`}>
                  {isLastSheet ? (
                    <div className={styles.coverBack}>
                      <Heart size={28} fill="#f5b7d1" color="#f5b7d1" aria-hidden="true" />
                      <p
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontStyle: 'italic',
                          fontSize: '1.35rem',
                        }}
                      >
                        Holding every moment close…
                      </p>
                    </div>
                  ) : backSpread ? (
                    <BookPhotoFace
                      imageSrc={backSpread.leftPhoto.imageSrc}
                      caption={backSpread.leftPhoto.caption}
                      atmosphereHue={backSpread.leftPhoto.atmosphereHue}
                      objectPosition={backSpread.leftPhoto.objectPosition}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation & Optional Voice Narration Bar */}
      <div className={styles.controlsBar}>
        <button
          type="button"
          className={styles.navPill}
          onClick={flipBackward}
          disabled={isClosedFront}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className={styles.pageCounter}>
          {isClosedFront
            ? 'Cover'
            : isClosedBack
              ? 'Closing…'
              : `Page ${flippedCount} / ${spreads.length}`}
        </span>

        <button
          type="button"
          className={`${styles.navPill} ${styles.primaryPill}`}
          onClick={flipForward}
          disabled={isClosedBack}
        >
          <span>
            {isClosedFront
              ? 'Open album'
              : flippedCount === spreads.length
                ? 'Close & hear your playlist ✨'
                : 'Turn page'}
          </span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>

        {activeSpread && (
          <button
            type="button"
            className={styles.navPill}
            onClick={() => setShowNarration((prev) => !prev)}
            aria-expanded={showNarration}
          >
            <Volume2 size={14} aria-hidden="true" />
            <span>{showNarration ? 'Hide voice' : 'Listen'}</span>
          </button>
        )}
      </div>

      <AnimatePresence>
        {activeSpread && showNarration && (
          <motion.div
            className={styles.narrationWrap}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <NarrationControls
              itemId={`book-${activeSpread.id}`}
              label={`Album Page ${flippedCount}`}
              textToSpeak={`${activeSpread.typewriterNote} ${activeSpread.leftPhoto.caption} ${activeSpread.rightPhoto.caption}`}
              recordedAudioSrc={activeSpread.recordedAudioSrc}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
