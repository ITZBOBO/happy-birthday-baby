'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Heart,
  Mail,
  MailOpen,
  Music2,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useMediaAvailability } from '@/lib/mediaAvailability';
import { useExperienceStore } from '@/store/useExperienceStore';
import { audioManager } from '@/lib/audioManager';
import { NarrationControls } from '@/components/shared/NarrationControls';
import styles from './PhotoHeartFinaleStage.module.css';

interface PhotoHeartFinaleStageProps {
  onOpenAlbum: () => void;
  onOpenPlaylist?: () => void;
  onOpenWhen?: () => void;
  onReplayAll: () => void;
}

interface MosaicTileData {
  id: string;
  imageSrc: string;
  title: string;
  caption: string;
  recordedAudioSrc?: string;
  hue: 'sapphire' | 'lavender' | 'silver' | 'rose';
  objectPosition: string;
  /** Percentage coordinates (0–100) inside the aspect-locked heart canvas */
  leftPct: number;
  topPct: number;
  tz: number;
  rotZ: number;
  zIndex: number;
  isCenterHero: boolean;
}

/**
 * Hand-sculpted, evenly spaced, mirror-symmetric sharp Heart coordinates:
 * 18 perimeter tiles forming a crisp V-cleft, rounded upper lobes, straight
 * tapering flanks, and a razor-sharp bottom heart point + 3 layered inner heroes.
 */
const SHARP_HEART_SLOTS: Array<{
  x: number;
  y: number;
  tz: number;
  rotZ: number;
  isCenterHero?: boolean;
}> = [
  // Top cleft center
  { x: 0.0, y: -0.44, tz: 14, rotZ: 0 },
  // Right outer contour (top shoulder -> lobe peak -> side -> sharp bottom V)
  { x: 0.25, y: -0.74, tz: 8, rotZ: 6 },
  { x: 0.57, y: -0.85, tz: 16, rotZ: 8 },
  { x: 0.87, y: -0.68, tz: 10, rotZ: 10 },
  { x: 1.0, y: -0.36, tz: 6, rotZ: 8 },
  { x: 0.92, y: -0.02, tz: 12, rotZ: 6 },
  { x: 0.72, y: 0.29, tz: 8, rotZ: 4 },
  { x: 0.48, y: 0.57, tz: 12, rotZ: 3 },
  { x: 0.24, y: 0.81, tz: 16, rotZ: 2 },
  // Razor-sharp bottom heart tip
  { x: 0.0, y: 1.03, tz: 22, rotZ: 0 },
  // Exact mirror-symmetric Left outer contour
  { x: -0.24, y: 0.81, tz: 16, rotZ: -2 },
  { x: -0.48, y: 0.57, tz: 12, rotZ: -3 },
  { x: -0.72, y: 0.29, tz: 8, rotZ: -4 },
  { x: -0.92, y: -0.02, tz: 12, rotZ: -6 },
  { x: -1.0, y: -0.36, tz: 6, rotZ: -8 },
  { x: -0.87, y: -0.68, tz: 10, rotZ: -10 },
  { x: -0.57, y: -0.85, tz: 16, rotZ: -8 },
  { x: -0.25, y: -0.74, tz: 8, rotZ: -6 },
  // 3 forward-floating inner heart hero portraits
  { x: -0.42, y: -0.34, tz: 34, rotZ: -5, isCenterHero: true },
  { x: 0.42, y: -0.34, tz: 34, rotZ: 5, isCenterHero: true },
  { x: 0.0, y: 0.16, tz: 48, rotZ: 0, isCenterHero: true },
];

function TileImage({
  imageSrc,
  title,
  hue,
  objectPosition,
}: {
  imageSrc: string;
  title: string;
  hue: 'sapphire' | 'lavender' | 'silver' | 'rose';
  objectPosition: string;
}) {
  const { isAvailable } = useMediaAvailability(imageSrc);
  const [failed, setFailed] = useState(false);

  if (isAvailable && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={imageSrc}
        alt={title}
        className={styles.tileImg}
        style={{ objectPosition }}
        onError={() => setFailed(true)}
      />
    );
  }

  const hueClass = styles[`hue-${hue}`] ?? styles['hue-sapphire'];
  return (
    <div className={`${styles.tileFallback} ${hueClass}`}>
      <Heart size={16} fill="rgba(245, 183, 209, 0.85)" color="#f5b7d1" aria-hidden="true" />
    </div>
  );
}

/**
 * ACT 4: Razor-Sharp 3D Floating Photo Heart Mosaic Finale + Videos & Final Promise
 */
export function PhotoHeartFinaleStage({
  onOpenAlbum,
  onOpenPlaylist,
  onOpenWhen,
  onReplayAll,
}: PhotoHeartFinaleStageProps) {
  const tomorrow = EXPERIENCE_CONTENT.ourTomorrow;
  const promiseCompleted = useExperienceStore((s) => s.promiseCompleted);
  const completePromise = useExperienceStore((s) => s.completePromise);

  const [expanded, setExpanded] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [activeTile, setActiveTile] = useState<MosaicTileData | null>(null);
  const [promiseOpen, setPromiseOpen] = useState(false);
  const [promiseSealed, setPromiseSealed] = useState(promiseCompleted);

  const tiles = useMemo<MosaicTileData[]>(() => {
    const rawPhotos = EXPERIENCE_CONTENT.bookSpreads.flatMap((s) => [
      {
        imageSrc: s.leftPhoto.imageSrc,
        title: EXPERIENCE_CONTENT.recipient.fullName,
        caption: s.leftPhoto.caption,
        recordedAudioSrc: s.recordedAudioSrc,
        hue: s.leftPhoto.atmosphereHue ?? 'sapphire',
        objectPosition: s.leftPhoto.objectPosition ?? 'center 25%',
      },
      {
        imageSrc: s.rightPhoto.imageSrc,
        title: EXPERIENCE_CONTENT.recipient.fullName,
        caption: s.rightPhoto.caption,
        recordedAudioSrc: s.recordedAudioSrc,
        hue: s.rightPhoto.atmosphereHue ?? 'rose',
        objectPosition: s.rightPhoto.objectPosition ?? 'center 25%',
      },
    ]);

    const seen = new Set<string>();
    const uniquePhotos = rawPhotos.filter((item) => {
      if (seen.has(item.imageSrc)) return false;
      seen.add(item.imageSrc);
      return true;
    });

    const sourcePhotos = uniquePhotos.length > 0 ? uniquePhotos : rawPhotos;
    const centerHeroes = [
      sourcePhotos.find((p) => p.imageSrc.includes('ayomi-02')) ?? sourcePhotos[0],
      sourcePhotos.find((p) => p.imageSrc.includes('ayomi-12')) ?? sourcePhotos[1 % sourcePhotos.length],
      sourcePhotos.find((p) => p.imageSrc.includes('ayomi-09')) ?? sourcePhotos[2 % sourcePhotos.length],
    ];

    let heroIdx = 0;

    return SHARP_HEART_SLOTS.map((slot, idx) => {
      const src = slot.isCenterHero
        ? centerHeroes[heroIdx++ % centerHeroes.length]
        : sourcePhotos[idx % sourcePhotos.length];

      // Convert normalized [-1..1] heart coordinates cleanly to responsive % positions
      const leftPct = 50 + slot.x * 41.5;
      const topPct = 47.5 + slot.y * 42.5;

      return {
        id: `tile-${idx}`,
        imageSrc: src.imageSrc,
        title: src.title,
        caption: src.caption,
        recordedAudioSrc: src.recordedAudioSrc,
        hue: src.hue,
        objectPosition: src.objectPosition,
        leftPct,
        topPct,
        tz: slot.tz,
        rotZ: slot.rotZ,
        zIndex: slot.isCenterHero ? 32 + idx : idx === 9 ? 28 : 10 + (idx % 9),
        isCenterHero: Boolean(slot.isCenterHero),
      };
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setExpanded(true), 380);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 12, ry: nx * 16 });
  };

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
      aria-label="Photo Heart Finale"
    >
      <header className={styles.header}>
        <span className={styles.eyebrow}>{EXPERIENCE_CONTENT.projectTitle}</span>
        <h1 className={`${styles.title} celestial-shimmer-text`}>
          Happy Birthday, My Baby
        </h1>
      </header>

      {/* Sharp, Mirror-Symmetric 3D Floating Photo Heart Mosaic */}
      <div
        className={styles.heartStage}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
      >
        <div
          className={styles.heartCluster}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Subtle luminous blush-lavender heart silhouette guide accentuating the sharp heart */}
          <svg
            className={styles.heartOutlineHalo}
            viewBox="-120 -110 240 235"
            fill="none"
            style={{ opacity: expanded ? 0.65 : 0 }}
            aria-hidden="true"
          >
            <path
              d="M 0 -46 C 28 -96, 108 -92, 108 -34 C 108 16, 48 64, 0 108 C -48 64, -108 16, -108 -34 C -108 -92, -28 -96, 0 -46 Z"
              stroke="url(#heartHaloGrad)"
              strokeWidth="2.4"
              fill="rgba(244, 114, 182, 0.06)"
            />
            <defs>
              <linearGradient id="heartHaloGrad" x1="0" y1="-96" x2="0" y2="108" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ddd6fe" />
                <stop offset="50%" stopColor="#f5b7d1" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
            </defs>
          </svg>

          {tiles.map((tile, idx) => {
            const left = expanded ? `${tile.leftPct}%` : '50%';
            const top = expanded ? `${tile.topPct}%` : '50%';
            const transform = expanded
              ? `translateZ(${tile.tz}px) rotateZ(${tile.rotZ}deg) scale(1)`
              : `translateZ(${idx * 1.5}px) rotateZ(${(idx - 10) * 1.4}deg) scale(0.84)`;

            return (
              <button
                key={tile.id}
                type="button"
                className={`${styles.heartPhotoTile} ${
                  tile.isCenterHero ? styles.heartPhotoTileCenter : ''
                }`}
                style={{
                  left,
                  top,
                  transform,
                  transitionDelay: `${idx * 28}ms`,
                  zIndex: tile.zIndex,
                }}
                onClick={() => setActiveTile(tile)}
                aria-label={`View photo: ${tile.title}`}
              >
                <div className={styles.tileInner}>
                  <TileImage
                    imageSrc={tile.imageSrc}
                    title={tile.title}
                    hue={tile.hue}
                    objectPosition={tile.objectPosition}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seamless Gateway to Final Promise Letter, Playlist, Photo Album & Replay */}
      <div className={styles.actionDock}>
        <button
          type="button"
          className={styles.primaryAction}
          onClick={() => setPromiseOpen(true)}
        >
          <Mail size={16} aria-hidden="true" />
          <span>Read my promise</span>
        </button>

        {onOpenWhen && (
          <button type="button" className={styles.primaryAction} onClick={onOpenWhen}>
            <MailOpen size={15} aria-hidden="true" />
            <span>Open When…</span>
          </button>
        )}

        {onOpenPlaylist && (
          <button type="button" className={styles.secondaryAction} onClick={onOpenPlaylist}>
            <Music2 size={15} aria-hidden="true" />
            <span>Your playlist</span>
          </button>
        )}

        <button type="button" className={styles.secondaryAction} onClick={onOpenAlbum}>
          <BookOpen size={15} aria-hidden="true" />
          <span>Open photo album</span>
        </button>

        <button type="button" className={styles.secondaryAction} onClick={onReplayAll}>
          <RotateCcw size={14} aria-hidden="true" />
          <span>Replay 3-2-1</span>
        </button>
      </div>

      {/* Clicked Photo Detail Lightbox */}
      <AnimatePresence>
        {activeTile && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveTile(null);
            }}
          >
            <motion.article
              className={styles.modalCard}
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
            >
              <div className={styles.modalTop}>
                <div>
                  <span className={styles.eyebrow}>Held in Your Heart Mosaic</span>
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.65rem',
                      color: 'var(--color-starlight)',
                    }}
                  >
                    {activeTile.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setActiveTile(null)}
                  aria-label="Close photo"
                >
                  <X size={16} />
                </button>
              </div>

              <div className={styles.photoModalPreview}>
                <TileImage
                  imageSrc={activeTile.imageSrc}
                  title={activeTile.title}
                  hue={activeTile.hue}
                  objectPosition={activeTile.objectPosition}
                />
              </div>

              <p className={styles.promisePara}>{activeTile.caption}</p>

              <NarrationControls
                itemId={`finale-${activeTile.id}`}
                label={activeTile.title}
                textToSpeak={activeTile.caption}
                recordedAudioSrc={activeTile.recordedAudioSrc}
              />
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sincere Final Promise Letter Modal */}
      <AnimatePresence>
        {promiseOpen && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPromiseOpen(false);
            }}
          >
            <motion.article
              className={styles.modalCard}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              aria-label="Final Promise Letter"
            >
              <div className={styles.modalTop}>
                <div>
                  <span className={styles.eyebrow}>{tomorrow.promiseLetter.eyebrow}</span>
                  <h2
                    className="celestial-shimmer-text"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(1.6rem, 1.3rem + 1vw, 2.25rem)',
                      fontWeight: 500,
                      lineHeight: 1.15,
                    }}
                  >
                    {tomorrow.promiseLetter.title}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.closeBtn}
                  onClick={() => setPromiseOpen(false)}
                  aria-label="Close promise letter"
                >
                  <X size={16} />
                </button>
              </div>

              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontSize: '1.35rem',
                  color: 'var(--color-lavender-soft)',
                }}
              >
                {tomorrow.promiseLetter.salutation}
              </p>

              {tomorrow.promiseLetter.paragraphs.map((p, idx) => (
                <p key={idx} className={styles.promisePara}>
                  {p}
                </p>
              ))}

              <div className={styles.promiseWish}>{tomorrow.promiseLetter.birthdayWish}</div>

              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {tomorrow.promiseLetter.closingLine}
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontStyle: 'italic',
                    fontSize: '1.75rem',
                    color: 'var(--color-blush)',
                  }}
                >
                  {tomorrow.promiseLetter.signature}
                </p>
              </div>

              <NarrationControls
                itemId="finale-promise-letter"
                label="A Promise"
                textToSpeak={[
                  tomorrow.promiseLetter.salutation,
                  ...tomorrow.promiseLetter.paragraphs,
                  tomorrow.promiseLetter.birthdayWish,
                  tomorrow.promiseLetter.closingLine,
                  tomorrow.promiseLetter.signature,
                ].join(' ')}
                recordedAudioSrc={tomorrow.promiseLetter.recordedAudioSrc}
              />

              {promiseSealed ? (
                <p
                  style={{
                    textAlign: 'center',
                    fontFamily: 'var(--font-display)',
                    fontStyle: 'italic',
                    fontSize: '1.15rem',
                    color: '#f5c6db',
                  }}
                >
                  Held softly in starlight — Happy Birthday, {EXPERIENCE_CONTENT.recipient.fullName} ✨
                </p>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className={styles.primaryAction}
                    onClick={() => {
                      audioManager.playPromiseChord();
                      completePromise();
                      setPromiseSealed(true);
                    }}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    <span>Hold this promise in the stars</span>
                  </button>
                </div>
              )}
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
