'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { Cake, Frame, Heart, Mail, Sparkles, Star } from 'lucide-react';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DestinationId } from '@/config/content.types';
import { StarfieldBackdrop } from '@/components/shared/StarfieldBackdrop';
import styles from './UniverseFallback2D.module.css';

interface UniverseFallback2DProps {
  discoveredSecrets: string[];
  onSelectDestination: (id: DestinationId) => void;
  onDiscoverWanderingStar: () => void;
}

function DestinationGlyph({ id }: { id: DestinationId }) {
  switch (id) {
    case 'memory-island':
      return <Frame size={24} aria-hidden="true" />;
    case 'heart-observatory':
      return <Star size={24} aria-hidden="true" />;
    case 'birthday-garden':
      return <Cake size={24} aria-hidden="true" />;
    case 'dream-room':
      return <Mail size={24} aria-hidden="true" />;
    case 'our-tomorrow':
      return <Heart size={24} aria-hidden="true" />;
  }
}

/**
 * Interactive 2D Celestial Map fallback used automatically when WebGL is
 * unavailable, on low-powered devices, with reduced motion, or when the
 * user chooses Lite Sky mode. Preserves every destination and secret.
 */
export function UniverseFallback2D({
  discoveredSecrets,
  onSelectDestination,
  onDiscoverWanderingStar,
}: UniverseFallback2DProps) {
  const [shyTaps, setShyTaps] = useState(0);
  const wanderingFound = discoveredSecrets.includes('secret-wandering-star');

  const handleShyStarTap = () => {
    if (wanderingFound) return;
    const next = shyTaps + 1;
    setShyTaps(next);
    if (next >= 3) {
      onDiscoverWanderingStar();
    }
  };

  return (
    <div className={styles.wrapper} aria-label="Celestial Universe Map">
      <StarfieldBackdrop />

      <div className={styles.zenith}>
        <p className={styles.zenithEyebrow}>{EXPERIENCE_CONTENT.projectTitle}</p>
        <h2 className={`${styles.zenithName} celestial-shimmer-text`}>
          {EXPERIENCE_CONTENT.recipient.fullName}
        </h2>
      </div>

      <div className={styles.mapCanvas}>
        {/* Luminous SVG constellation trails connecting the heart core to every island */}
        <svg className={styles.constellationSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
          {EXPERIENCE_CONTENT.destinations.map((dest) => {
            if (dest.id === 'our-tomorrow') return null;
            return (
              <line
                key={dest.id}
                x1={50}
                y1={50}
                x2={dest.position2D.x}
                y2={dest.position2D.y}
                stroke={dest.accentColor}
                strokeOpacity={0.28}
                strokeWidth={0.35}
                strokeDasharray="1.5 1.5"
              />
            );
          })}
          <circle
            cx={50}
            cy={50}
            r={16}
            fill="none"
            stroke="rgba(196, 181, 253, 0.16)"
            strokeWidth={0.25}
          />
          <circle
            cx={50}
            cy={50}
            r={34}
            fill="none"
            stroke="rgba(147, 197, 253, 0.12)"
            strokeWidth={0.22}
          />
        </svg>

        {/* Shy wandering star secret — identical unlock to 3D mode */}
        <button
          type="button"
          className={`${styles.shyStar} ${wanderingFound ? styles.shyStarFound : ''}`}
          onClick={handleShyStarTap}
          aria-label={wanderingFound ? 'Wandering star discovered' : 'A shy glowing star'}
          title={wanderingFound ? 'Wandering star discovered!' : 'Tap softly…'}
        >
          <Sparkles size={16} />
        </button>

        {EXPERIENCE_CONTENT.destinations.map((dest, idx) => (
          <button
            key={dest.id}
            type="button"
            className={styles.islandNode}
            style={{
              left: `${dest.position2D.x}%`,
              top: `${dest.position2D.y}%`,
            }}
            onClick={() => onSelectDestination(dest.id)}
          >
            <span
              className={styles.orb}
              style={
                {
                  '--island-accent': `${dest.accentColor}66`,
                  animationDelay: `${idx * 0.7}s`,
                } as CSSProperties
              }
            >
              <DestinationGlyph id={dest.id} />
            </span>
            <span className={styles.nodeLabel}>{dest.name}</span>
            <span className={styles.nodeTagline}>{dest.tagline}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
