'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import styles from './CelebrationStage.module.css';

interface CelebrationStageProps {
  onContinue: () => void;
}

const CANDLE_WAX_TONES = [
  'linear-gradient(180deg, #fff5f7 0%, #f5b7d1 100%)',
  'linear-gradient(180deg, #f5f3ff 0%, #c4b5fd 100%)',
  'linear-gradient(180deg, #fffbeb 0%, #fde68a 100%)',
];

/**
 * ACT 2: Starry Night Birthday Celebration
 * Sculpted candlelit "HAPPY BIRTHDAY" typography above a plush storybook
 * starlight kitten strumming an acoustic maple ukulele beneath the stars.
 */
export function CelebrationStage({ onContinue }: CelebrationStageProps) {
  const [candlesLit, setCandlesLit] = useState(true);

  useEffect(() => {
    // Give her a comfortable moment to admire the scene, or continue immediately on tap
    const timer = window.setTimeout(() => {
      onContinue();
    }, 8500);
    return () => window.clearTimeout(timer);
  }, [onContinue]);

  const handleOpenAlbum = () => {
    setCandlesLit(false);
    window.setTimeout(onContinue, 340);
  };

  return (
    <motion.section
      className={styles.stage}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Happy Birthday Celebration"
    >
      <div className={styles.centerVignette} aria-hidden="true" />

      <div className={styles.card}>
        {/* Sculpted Wax-Candle HAPPY BIRTHDAY Typography */}
        <div className={styles.candlesHeading}>
          <div className={styles.candleRow} aria-label="HAPPY">
            {'HAPPY'.split('').map((ch, idx) => (
              <span key={idx} className={styles.letterCandle}>
                <span className={styles.candleAssembly} aria-hidden="true">
                  <span
                    className={`${styles.flameWrap} ${!candlesLit ? styles.flameOut : ''}`}
                    style={{ animationDelay: `${idx * 0.14}s` }}
                  >
                    <span className={styles.flameOuter} />
                    <span className={styles.flameCore} />
                  </span>
                  <span className={styles.candleWick} />
                  <span
                    className={styles.candleStick}
                    style={{ background: CANDLE_WAX_TONES[idx % CANDLE_WAX_TONES.length] }}
                  />
                </span>
                <span className={`${styles.candleLetter} ${styles.letterTopRow}`}>{ch}</span>
              </span>
            ))}
          </div>

          <div className={styles.candleRow} aria-label="BIRTHDAY">
            {'BIRTHDAY'.split('').map((ch, idx) => (
              <span key={idx} className={styles.letterCandle}>
                <span className={styles.candleAssembly} aria-hidden="true">
                  <span
                    className={`${styles.flameWrap} ${!candlesLit ? styles.flameOut : ''}`}
                    style={{ animationDelay: `${(idx + 2) * 0.11}s` }}
                  >
                    <span className={styles.flameOuter} />
                    <span className={styles.flameCore} />
                  </span>
                  <span className={styles.candleWick} />
                  <span
                    className={styles.candleStick}
                    style={{
                      background: CANDLE_WAX_TONES[(idx + 1) % CANDLE_WAX_TONES.length],
                    }}
                  />
                </span>
                <span className={`${styles.candleLetter} ${styles.letterBottomRow}`}>{ch}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Plush Storybook Celestial Kitten Strumming a Warm Maple Ukulele */}
        <div className={styles.characterWrap} aria-hidden="true">
          <svg
            viewBox="0 0 240 230"
            className={styles.kittySvg}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="celestialBackdrop" cx="50%" cy="54%" r="50%">
                <stop offset="0%" stopColor="#ddd6fe" stopOpacity="0.34" />
                <stop offset="48%" stopColor="#f5b7d1" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#040715" stopOpacity="0" />
              </radialGradient>

              <radialGradient id="furHead" cx="44%" cy="32%" r="65%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="68%" stopColor="#faf6ff" />
                <stop offset="100%" stopColor="#e5def7" />
              </radialGradient>

              <radialGradient id="furBody" cx="46%" cy="35%" r="68%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#f5f0ff" />
                <stop offset="100%" stopColor="#dcd2f5" />
              </radialGradient>

              <linearGradient id="earInner" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#fbcfe8" />
                <stop offset="100%" stopColor="#f472b6" stopOpacity="0.72" />
              </linearGradient>

              <radialGradient id="cheekBlush" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f9a8d4" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0" />
              </radialGradient>

              <linearGradient id="partyHatGrad" x1="20%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#ddd6fe" />
                <stop offset="52%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>

              <radialGradient id="pomPomGold" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="60%" stopColor="#fde68a" />
                <stop offset="100%" stopColor="#f59e0b" />
              </radialGradient>

              <linearGradient id="ukeBodyWood" x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#fef0c7" />
                <stop offset="48%" stopColor="#f6b95c" />
                <stop offset="100%" stopColor="#c87928" />
              </linearGradient>

              <linearGradient id="ukeNeckWood" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c4324" />
                <stop offset="100%" stopColor="#a86234" />
              </linearGradient>

              <radialGradient id="cloudCushion" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#ede9fe" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#818cf8" stopOpacity="0.06" />
              </radialGradient>

              <filter id="softGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Soft Dreamy Halo Behind Kitty */}
            <circle cx="120" cy="124" r="96" fill="url(#celestialBackdrop)" />

            {/* Subtle Celestial Ring Arc */}
            <path
              d="M44 162 Q120 202 196 162"
              stroke="rgba(221, 214, 254, 0.25)"
              strokeWidth="1.2"
              strokeDasharray="3 6"
              strokeLinecap="round"
            />

            {/* Soft Moonlit Cloud Shadow Under Seated Kitty */}
            <ellipse cx="120" cy="196" rx="52" ry="12" fill="url(#cloudCushion)" />

            {/* Playful Curled Plush Tail */}
            <g className={styles.kittyTail}>
              <path
                d="M150 174 C174 176 188 158 182 140 C178 130 168 128 166 136 C164 143 171 146 170 154 C169 162 158 166 146 164 Z"
                fill="url(#furBody)"
                stroke="#6b5d8c"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>

            {/* Cozy Seated Plush Kitty Body */}
            <path
              d="M84 128 C78 148 77 174 90 186 C100 194 140 194 150 186 C163 174 162 148 156 128 C148 118 92 118 84 128 Z"
              fill="url(#furBody)"
              stroke="#6b5d8c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Little Seated Paws with Tiny Blush Toe Beans */}
            <ellipse
              cx="98"
              cy="189"
              rx="13"
              ry="8"
              fill="#faf7ff"
              stroke="#6b5d8c"
              strokeWidth="1.35"
            />
            <ellipse cx="98" cy="190" rx="5" ry="3.2" fill="#f9a8d4" opacity="0.72" />
            <ellipse
              cx="142"
              cy="189"
              rx="13"
              ry="8"
              fill="#faf7ff"
              stroke="#6b5d8c"
              strokeWidth="1.35"
            />
            <ellipse cx="142" cy="190" rx="5" ry="3.2" fill="#f9a8d4" opacity="0.72" />

            {/* Soft Chin Depth Shadow */}
            <ellipse cx="120" cy="130" rx="26" ry="7" fill="#d8cff2" opacity="0.55" />

            {/* Fluffy Kitty Ears */}
            <path
              d="M78 82 C72 64 73 48 82 46 C91 45 101 57 107 66 Z"
              fill="url(#furHead)"
              stroke="#6b5d8c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M82 77 C79 66 79 56 84 55 C89 54 96 62 100 69 Z" fill="url(#earInner)" />

            <path
              d="M162 82 C168 64 167 48 158 46 C149 45 139 57 133 66 Z"
              fill="url(#furHead)"
              stroke="#6b5d8c"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M158 77 C161 66 161 56 156 55 C151 54 144 62 140 69 Z" fill="url(#earInner)" />

            {/* Soft Rounded Plush Head */}
            <path
              d="M72 95 C72 71 93 60 120 60 C147 60 168 71 168 95 C168 117 148 131 120 131 C92 131 72 117 72 95 Z"
              fill="url(#furHead)"
              stroke="#6b5d8c"
              strokeWidth="1.5"
            />

            {/* Soft Crown Specular Highlight */}
            <ellipse cx="106" cy="73" rx="18" ry="6" fill="#ffffff" opacity="0.72" />

            {/* Watercolor Blush Cheeks */}
            <ellipse cx="89" cy="107" rx="11" ry="6.5" fill="url(#cheekBlush)" />
            <ellipse cx="151" cy="107" rx="11" ry="6.5" fill="url(#cheekBlush)" />

            {/* Happy Crescent Eyes + Dainty Eyelash Flick */}
            <path
              d="M95 97 Q102 89 109 97"
              stroke="#3b2f5c"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M131 97 Q138 89 145 97"
              stroke="#3b2f5c"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M93 95 L90 93" stroke="#3b2f5c" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M147 95 L150 93" stroke="#3b2f5c" strokeWidth="1.5" strokeLinecap="round" />

            {/* Tiny Pink Kitty Nose & Sweet 'w' Smile */}
            <path d="M117 103 L123 103 L120 106.5 Z" fill="#f472b6" />
            <path
              d="M112 108 Q116 113 120 108.5 Q124 113 128 108"
              stroke="#4c3d70"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Delicate Whiskers */}
            <path d="M67 99 L80 101" stroke="#7c6e9e" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
            <path d="M65 106 L79 106" stroke="#7c6e9e" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
            <path d="M173 99 L160 101" stroke="#7c6e9e" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
            <path d="M175 106 L161 106" stroke="#7c6e9e" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />

            {/* Tilted Velvet Lavender & Gold Party Hat */}
            <g transform="rotate(8 122 58)">
              <path
                d="M101 61 L120 17 L139 61 Z"
                fill="url(#partyHatGrad)"
                stroke="#f5f3ff"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Delicate Gold Ribbon Stripes */}
              <path d="M108 46 L130 39" stroke="#fde68a" strokeWidth="2.1" strokeLinecap="round" opacity="0.9" />
              <path d="M104 56 L135 49" stroke="#fbcfe8" strokeWidth="2.1" strokeLinecap="round" opacity="0.88" />
              {/* Scalloped Cloud Brim */}
              <circle cx="104" cy="61" r="4.5" fill="#fff7fb" />
              <circle cx="112" cy="62" r="4.8" fill="#fff7fb" />
              <circle cx="120" cy="62.5" r="5" fill="#fff7fb" />
              <circle cx="128" cy="62" r="4.8" fill="#fff7fb" />
              <circle cx="136" cy="61" r="4.5" fill="#fff7fb" />
              {/* Glowing Starlight Pom-Pom */}
              <circle cx="120" cy="15" r="7" fill="url(#pomPomGold)" filter="url(#softGlow)" />
              <circle cx="118" cy="13" r="2" fill="#ffffff" opacity="0.85" />
            </g>

            {/* Detailed Warm Honey-Maple Acoustic Ukulele */}
            <g transform="rotate(-22 122 154)">
              {/* Headstock & Golden Tuning Pegs */}
              <rect x="44" y="148" width="16" height="12" rx="3.5" fill="#6b371b" />
              <circle cx="48" cy="146.5" r="2" fill="#fde68a" />
              <circle cx="55" cy="146.5" r="2" fill="#fde68a" />
              <circle cx="48" cy="161.5" r="2" fill="#fde68a" />
              <circle cx="55" cy="161.5" r="2" fill="#fde68a" />

              {/* Fretboard Neck */}
              <rect x="59" y="150" width="43" height="8" rx="2" fill="url(#ukeNeckWood)" />
              {/* Delicate Frets */}
              <line x1="68" y1="150.5" x2="68" y2="157.5" stroke="#fef3c7" strokeWidth="0.9" opacity="0.65" />
              <line x1="76" y1="150.5" x2="76" y2="157.5" stroke="#fef3c7" strokeWidth="0.9" opacity="0.65" />
              <line x1="84" y1="150.5" x2="84" y2="157.5" stroke="#fef3c7" strokeWidth="0.9" opacity="0.65" />
              <line x1="92" y1="150.5" x2="92" y2="157.5" stroke="#fef3c7" strokeWidth="0.9" opacity="0.65" />

              {/* Hourglass Figure-8 Maple Ukulele Body */}
              <path
                d="M102 140 C112 135 123 139 128 143 C136 135 154 134 162 145 C167 151 167 157 162 163 C154 174 136 173 128 165 C123 169 112 173 102 168 C95 164 95 144 102 140 Z"
                fill="url(#ukeBodyWood)"
                stroke="#854d1e"
                strokeWidth="1.6"
              />
              {/* Warm Gloss Rim Highlight */}
              <path
                d="M105 142 C113 139 122 141 127 145 C135 138 150 138 157 146"
                stroke="#fffbeb"
                strokeWidth="1.3"
                strokeLinecap="round"
                opacity="0.65"
              />

              {/* Soundhole & Rosette */}
              <circle cx="122" cy="154" r="9.5" stroke="#fef3c7" strokeWidth="1" opacity="0.7" />
              <circle cx="122" cy="154" r="7.2" fill="#4a2511" />

              {/* Bridge */}
              <rect x="142" y="147" width="4.5" height="14" rx="1.5" fill="#5c2d16" />

              {/* Four Delicate Strings */}
              <line x1="59" y1="152" x2="144" y2="151.5" stroke="#fffbeb" strokeWidth="0.65" opacity="0.82" />
              <line x1="59" y1="153.4" x2="144" y2="153.2" stroke="#fffbeb" strokeWidth="0.65" opacity="0.82" />
              <line x1="59" y1="154.8" x2="144" y2="154.9" stroke="#fffbeb" strokeWidth="0.65" opacity="0.82" />
              <line x1="59" y1="156.2" x2="144" y2="156.5" stroke="#fffbeb" strokeWidth="0.65" opacity="0.82" />
            </g>

            {/* Soft Plush Paws Holding Neck & Gently Strumming */}
            <ellipse
              cx="88"
              cy="154"
              rx="10"
              ry="7.5"
              transform="rotate(-18 88 154)"
              fill="#ffffff"
              stroke="#6b5d8c"
              strokeWidth="1.4"
            />
            <ellipse
              cx="134"
              cy="156"
              rx="10.5"
              ry="7.5"
              transform="rotate(14 134 156)"
              fill="#ffffff"
              stroke="#6b5d8c"
              strokeWidth="1.4"
            />

            {/* Floating Musical Notes & Four-Point Starlight Sparkles */}
            <g className={styles.musicNoteA} filter="url(#softGlow)">
              <path
                d="M188 78 L188 62 L201 58 L201 74"
                stroke="#fde68a"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <ellipse cx="185.5" cy="78.5" rx="3.4" ry="2.4" fill="#fde68a" />
              <ellipse cx="198.5" cy="74.5" rx="3.4" ry="2.4" fill="#fde68a" />
            </g>

            <g className={styles.musicNoteB} filter="url(#softGlow)">
              <path
                d="M44 92 L44 78 L52 75"
                stroke="#f9a8d4"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <ellipse cx="41.5" cy="92.5" rx="3.2" ry="2.3" fill="#f9a8d4" />
            </g>

            {/* 4-Point Celestial Sparkles */}
            <path
              d="M58 50 L60 55 L65 57 L60 59 L58 64 L56 59 L51 57 L56 55 Z"
              fill="#fde68a"
              opacity="0.92"
            />
            <path
              d="M184 112 L185.5 116 L189.5 117.5 L185.5 119 L184 123 L182.5 119 L178.5 117.5 L182.5 116 Z"
              fill="#ddd6fe"
              opacity="0.9"
            />
            <circle cx="176" cy="46" r="2.2" fill="#f9a8d4" opacity="0.85" />
            <circle cx="48" cy="134" r="2" fill="#c4b5fd" opacity="0.78" />
          </svg>
        </div>

        {/* Luminous Editorial Recipient Name */}
        <div className={styles.nameLockup}>
          <span className={styles.nameStar} aria-hidden="true">✦</span>
          <p className={styles.forName}>{EXPERIENCE_CONTENT.recipient.fullName}</p>
          <span className={styles.nameStar} aria-hidden="true">✦</span>
        </div>

        <button type="button" className={styles.heartBtn} onClick={handleOpenAlbum}>
          <Heart size={15} fill="#f5b7d1" color="#f5b7d1" aria-hidden="true" />
          <span>Open your photo album</span>
          <Sparkles size={15} aria-hidden="true" />
        </button>

        <span className={styles.hint}>Make a little birthday wish ✨</span>
      </div>
    </motion.section>
  );
}
