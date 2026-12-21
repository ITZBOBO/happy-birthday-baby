'use client';

import { Component, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { useExperienceStore } from '@/store/useExperienceStore';
import { detectGraphicsCapabilities, type GraphicsCapabilities } from '@/lib/webgl';
import { StarfieldBackdrop } from '@/components/shared/StarfieldBackdrop';
import { UniverseFallback2D } from './UniverseFallback2D';
import styles from './UniverseViewport.module.css';

const ContinuousUniverseScene3D = dynamic(
  () => import('./ContinuousUniverseScene3D').then((m) => m.ContinuousUniverseScene3D),
  {
    ssr: false,
    loading: () => <StarfieldBackdrop />,
  }
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

/**
 * Persistent full-viewport 3D WebGL stage running continuously from Stage 1
 * through all five interactive 3D destination worlds, with seamless automatic
 * 2D fallback if WebGL is unavailable or Lite Mode is chosen.
 */
export function ContinuousUniverseHost() {
  const stage = useExperienceStore((s) => s.stage);
  const renderMode = useExperienceStore((s) => s.renderMode);
  const activeDestination = useExperienceStore((s) => s.activeDestination);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const openDestination = useExperienceStore((s) => s.openDestination);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);

  const [capabilities, setCapabilities] = useState<GraphicsCapabilities | null>(null);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const detected = detectGraphicsCapabilities();
    const frame = window.requestAnimationFrame(() => setCapabilities(detected));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const handleDiscoverWanderingStar = () => {
    discoverSecret('secret-wandering-star');
  };

  const use3D =
    !contextLost &&
    (capabilities?.webglSupported ?? true) &&
    renderMode !== '2d';

  const fallback =
    stage === 'universe' && !activeDestination ? (
      <UniverseFallback2D
        discoveredSecrets={discoveredSecrets}
        onSelectDestination={openDestination}
        onDiscoverWanderingStar={handleDiscoverWanderingStar}
      />
    ) : (
      <StarfieldBackdrop warpIntensity={stage === 'portal-warp' ? 1.8 : 0} />
    );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-universe)',
      }}
      aria-hidden={stage !== 'universe'}
    >
      {use3D && capabilities ? (
        <CanvasErrorBoundary fallback={fallback}>
          <ContinuousUniverseScene3D
            stage={stage}
            activeDestination={activeDestination}
            tier={capabilities.tier}
            prefersReducedMotion={capabilities.prefersReducedMotion}
            discoveredSecrets={discoveredSecrets}
            onSelectDestination={openDestination}
            onDiscoverWanderingStar={handleDiscoverWanderingStar}
            onContextLost={() => setContextLost(true)}
          />
        </CanvasErrorBoundary>
      ) : (
        fallback
      )}

      {stage === 'universe' && !activeDestination && (
        <div className={styles.exploreCue} aria-hidden="true">
          {use3D
            ? 'Drag to orbit the 3D universe · Tap any floating island to fly in'
            : 'Tap any celestial island to explore'}
        </div>
      )}
    </div>
  );
}
