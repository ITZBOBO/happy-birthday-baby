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
                <div className={styles.pageFace}>
                  {isFirstSheet ? (
                    <div className={styles.coverFront}>
                      <div className={styles.coverTop}>
                        <span className={styles.coverEyebrow}>Keepsake Album</span>
                        <h2 className={styles.coverTitle}>{EXPERIENCE_CONTENT.bookCover.title}</h2>
                      </div>

                      {/* Iconic cute hands cradling a glowing heart (matches 00:16–00:17) */}
                      <svg viewBox="0 0 180 120" width="142" height="96" fill="none" aria-hidden="true">
                        <path
                          d="M90 54 C90 42 74 34 66 44 C58 54 70 68 90 80 C110 68 122 54 114 44 C106 34 90 42 90 54 Z"
                          fill="#f472b6"
                        />
                        {/* Cute left hand */}
                        <path
                          d="M34 112 C34 90 42 74 54 74 C60 74 63 80 65 88 L72 78 C77 73 83 78 79 86 L71 102 C68 110 62 114 54 114 Z"
                          fill="#ffffff"
                          stroke="#334155"
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                        {/* Cute right hand */}
                        <path
                          d="M146 112 C146 90 138 74 126 74 C120 74 117 80 115 88 L108 78 C103 73 97 78 101 86 L109 102 C112 110 118 114 126 114 Z"
                          fill="#ffffff"
                          stroke="#334155"
                          strokeWidth="3"
                          strokeLinejoin="round"
                        />
                      </svg>

                      <span className={styles.coverTapCue}>
                        <Sparkles size={13} aria-hidden="true" />
                        <span>{EXPERIENCE_CONTENT.bookCover.subtitle}</span>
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
                ? 'Close & reveal finale ✨'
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
