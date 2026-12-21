'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRandom } from '@/lib/seededRandom';
import { createNebulaCloudTexture } from '@/lib/celestialTextures';
import {
  createFresnelAtmosphereMaterial,
  createTwinklingStarMaterial,
} from '../shaders/celestialShaders';
import {
  getCrateredMoonTextures,
  getGasGiantTextures,
  getPlanetaryRingTexture,
} from './pbrTextures';

interface SpaceEnvironment3DProps {
  starCount: number;
  warpTarget: number;
  reducedMotion: boolean;
}

/**
 * Refined, serene midnight-blue starfield (crisp pinpoint stars, gentle twinkle,
 * zero noisy clutter) running in a single GPU draw call.
 */
function DeepSpaceStarfield({
  count,
  warpTarget,
  reducedMotion,
}: {
  count: number;
  warpTarget: number;
  reducedMotion: boolean;
}) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const material = useMemo(() => createTwinklingStarMaterial(), []);

  useEffect(() => () => material.dispose(), [material]);

  const { positions, colors, scales, phases } = useMemo(() => {
    const rand = createSeededRandom(92026);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const ph = new Float32Array(count);

    const palette = [
      new THREE.Color('#f8fafc'),
      new THREE.Color('#dbeafe'),
      new THREE.Color('#ddd6fe'),
      new THREE.Color('#c7d2fe'),
      new THREE.Color('#f5d0e4'),
    ];

    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 28 + rand() * 58;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[Math.floor(rand() * palette.length)];
      const dim = 0.45 + Math.pow(rand(), 1.6) * 0.55;
      col[i * 3] = c.r * dim;
      col[i * 3 + 1] = c.g * dim;
      col[i * 3 + 2] = c.b * dim;

      // Delicate pinpoint stars with only occasional brighter beacon stars
      sc[i] = rand() > 0.94 ? 1.35 + rand() * 0.65 : 0.35 + rand() * 0.65;
      ph[i] = rand();
    }

    return { positions: pos, colors: col, scales: sc, phases: ph };
  }, [count]);

  useFrame((state, delta) => {
    const speed = reducedMotion ? 0.12 : 1;
    const mat = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (mat) {
      mat.uniforms.uTime.value = state.clock.elapsedTime * speed;
      mat.uniforms.uWarp.value = THREE.MathUtils.lerp(
        mat.uniforms.uWarp.value,
        reducedMotion ? 0 : warpTarget,
        delta * 2.8
      );
    }
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.005 * speed;
    }
  });

  return (
    <points ref={pointsRef} material={material}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[colors, 3]} />
        <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
      </bufferGeometry>
    </points>
  );
}

/**
 * Single majestic distant Saturn-like Midnight-Sapphire Gas Giant with procedural
 * banded storm surface, bump relief, Fresnel limb glow, and crisp Cassini-division rings.
 */
function DistantRingedPlanet({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const planetRef = useRef<THREE.Mesh | null>(null);
  const surface = useMemo(
    () => getGasGiantTextures(['#0d1b4c', '#1e3a8a', '#6366f1', '#ddd6fe'], 505),
    []
  );
  const ringTex = useMemo(() => getPlanetaryRingTexture(), []);
  const atmosphereMat = useMemo(() => createFresnelAtmosphereMaterial('#93c5fd', 1.15), []);

  useEffect(() => () => atmosphereMat.dispose(), [atmosphereMat]);

  useFrame((_, delta) => {
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * (reducedMotion ? 0.008 : 0.035);
    }
  });

  return (
    <group position={position} rotation={[0.3, 0.18, -0.26]}>
      <mesh ref={planetRef}>
        <sphereGeometry args={[3.4, 36, 36]} />
        <meshStandardMaterial
          map={surface.map}
          bumpMap={surface.bumpMap}
          bumpScale={0.07}
          roughness={0.74}
          metalness={0.06}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[3.6, 28, 28]} />
        <primitive object={atmosphereMat} attach="material" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.5, 7.9, 72, 1]} />
        <meshStandardMaterial
          map={ringTex}
          transparent
          opacity={0.78}
          roughness={0.55}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

/**
 * Quiet distant cratered silver-lavender Moon on the opposite horizon.
 */
function DistantCrateredMoon({
  position,
  reducedMotion,
}: {
  position: [number, number, number];
  reducedMotion: boolean;
}) {
  const moonRef = useRef<THREE.Mesh | null>(null);
  const textures = useMemo(() => getCrateredMoonTextures(606), []);
  const rimMat = useMemo(() => createFresnelAtmosphereMaterial('#ddd6fe', 0.78), []);

  useEffect(() => () => rimMat.dispose(), [rimMat]);

  useFrame((_, delta) => {
    if (moonRef.current) {
      moonRef.current.rotation.y += delta * (reducedMotion ? 0.005 : 0.022);
    }
  });

  return (
    <group position={position}>
      <mesh ref={moonRef}>
        <sphereGeometry args={[1.95, 32, 32]} />
        <meshStandardMaterial
          map={textures.map}
          bumpMap={textures.bumpMap}
          bumpScale={0.12}
          roughness={0.88}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[2.08, 24, 24]} />
        <primitive object={rimMat} attach="material" />
      </mesh>
    </group>
  );
}

/**
 * Whisper-soft distant nebula depth (low opacity, calm, breathable midnight atmosphere).
 */
function SubtleNebulaBackdrop() {
  const blueCloud = useMemo(
    () => createNebulaCloudTexture('rgba(30, 58, 138, 0.16)', 'rgba(23, 37, 84, 0.05)'),
    []
  );
  const violetCloud = useMemo(
    () => createNebulaCloudTexture('rgba(139, 92, 246, 0.12)', 'rgba(76, 29, 149, 0.04)'),
    []
  );

  useEffect(() => {
    return () => {
      blueCloud.dispose();
      violetCloud.dispose();
    };
  }, [blueCloud, violetCloud]);

  return (
    <group>
      <sprite position={[-18, 7, -34]} scale={[32, 22, 1]}>
        <spriteMaterial map={blueCloud} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite position={[19, 4, -36]} scale={[34, 22, 1]}>
        <spriteMaterial map={violetCloud} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

/**
 * Calm, Refined, High-FPS 3D Space Environment:
 * Delicate starfield, one majestic banded ringed planet, one cratered moon,
 * and whisper-soft deep-navy nebula depth — spacious, unhurried, and silky smooth.
 */
export function SpaceEnvironment3D({
  starCount,
  warpTarget,
  reducedMotion,
}: SpaceEnvironment3DProps) {
  return (
    <group>
      <DeepSpaceStarfield
        count={starCount}
        warpTarget={warpTarget}
        reducedMotion={reducedMotion}
      />
      <SubtleNebulaBackdrop />
      <DistantRingedPlanet position={[-24, 10.5, -30]} reducedMotion={reducedMotion} />
      <DistantCrateredMoon position={[23, 8.8, -28]} reducedMotion={reducedMotion} />
    </group>
  );
}
