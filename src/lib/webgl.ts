/**
 * WebGL capability detector.
 * Defaults to the full continuous 3D WebGL experience whenever WebGL2 or WebGL1
 * is supported. Reduced-motion preferences calm 3D animation speeds rather than
 * removing the 3D world; 2D fallback is reserved strictly for missing WebGL,
 * lost GPU context, or explicit user selection ("2D Lite Sky").
 */

export type PerformanceTier = 'high' | 'balanced' | 'lite';

export interface GraphicsCapabilities {
  webglSupported: boolean;
  prefersReducedMotion: boolean;
  tier: PerformanceTier;
  recommendedMode: '3d' | '2d';
}

export function detectGraphicsCapabilities(): GraphicsCapabilities {
  if (typeof window === 'undefined') {
    return {
      webglSupported: true,
      prefersReducedMotion: false,
      tier: 'high',
      recommendedMode: '3d',
    };
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let webglSupported = false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      webglSupported = true;
      const loseContext = gl.getExtension('WEBGL_lose_context');
      loseContext?.loseContext();
    }
  } catch {
    webglSupported = false;
  }

  if (!webglSupported) {
    return {
      webglSupported: false,
      prefersReducedMotion,
      tier: 'lite',
      recommendedMode: '2d',
    };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const isSmallMobile = window.innerWidth < 768;

  return {
    webglSupported: true,
    prefersReducedMotion,
    tier: isSmallMobile || cores <= 4 ? 'balanced' : 'high',
    recommendedMode: '3d',
  };
}
