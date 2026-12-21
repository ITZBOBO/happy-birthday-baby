'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Environment,
  Float,
  Lightformer,
  Line,
  OrbitControls,
  PerformanceMonitor,
} from '@react-three/drei';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DestinationId, DestinationSummary } from '@/config/content.types';
import type { ExperienceStage } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { createCelestialNameTexture } from '@/lib/celestialTextures';
import type { PerformanceTier } from '@/lib/webgl';
import { SpaceEnvironment3D } from './world/SpaceEnvironment3D';
import { getSoftGlowSpriteTexture } from './world/pbrTextures';
import { MemoryIslandWorld } from './islands/MemoryIslandWorld';
import { MEMORY_ISLAND_WORLD_POS } from './islands/memoryIslandLayout';
import { FloatingIslandMesh } from './FloatingIslandMesh';
import { HeartObservatory3D } from './scenes/HeartObservatory3D';
import { BirthdayGarden3D } from './scenes/BirthdayGarden3D';
import { DreamRoom3D } from './scenes/DreamRoom3D';
import { OurTomorrow3D } from './scenes/OurTomorrow3D';

interface ContinuousUniverseScene3DProps {
  stage: ExperienceStage;
  activeDestination: DestinationId | null;
  tier: PerformanceTier;
  prefersReducedMotion: boolean;
  discoveredSecrets: string[];
  onSelectDestination: (id: DestinationId) => void;
  onDiscoverWanderingStar: () => void;
  onContextLost: () => void;
}

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

/**
 * Clean, calm 3D Celestial Crest behind Stages 1–3 & Portal Warp.
 */
function OpeningCelestialSculpture({ stage }: { stage: ExperienceStage }) {
  const outerRef = useRef<THREE.Mesh | null>(null);
  const innerRef = useRef<THREE.Mesh | null>(null);
  const glowTex = useMemo(
    () => getSoftGlowSpriteTexture('rgba(248, 250, 252, 0.72)', 'rgba(196, 181, 253, 0.18)'),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const spin = stage === 'portal-warp' ? 4 : 1;
    if (outerRef.current) {
      outerRef.current.rotation.z += delta * 0.16 * spin;
      outerRef.current.rotation.x = Math.sin(t * 0.3) * 0.22 + 0.35;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.24 * spin;
    }
  });

  const isVideoStage = stage === 'video-one' || stage === 'video-two';

  return (
    <group position={[0, 0.2, isVideoStage ? -7.5 : -3.2]}>
      <Float speed={1.2} floatIntensity={0.18}>
        <mesh>
          <octahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#c4b5fd"
            emissiveIntensity={0.85}
            metalness={0.5}
            roughness={0.2}
          />
        </mesh>
        <sprite scale={[3.4, 3.4, 1]}>
          <spriteMaterial
            map={glowTex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </Float>

      <mesh ref={outerRef}>
        <torusGeometry args={[3.9, 0.02, 10, 72]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh ref={innerRef} rotation={[0.65, 0.3, 0]}>
        <torusGeometry args={[2.55, 0.016, 10, 64]} />
        <meshStandardMaterial color="#ddd6fe" metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

/**
 * Calm, spacious Central Galaxy Hub with Benchmark 3D Memory Island living
 * permanently in world space alongside the other four destinations.
 */
function GalaxyWorldHub({
  activeDestination,
  discoveredSecrets,
  reducedMotion,
  onSelectDestination,
  onDiscoverWanderingStar,
}: {
  activeDestination: DestinationId | null;
  discoveredSecrets: string[];
  reducedMotion: boolean;
  onSelectDestination: (id: DestinationId) => void;
  onDiscoverWanderingStar: () => void;
}) {
  const starRef = useRef<THREE.Group | null>(null);
  const [shyTaps, setShyTaps] = useState(0);

  const wanderingFound = discoveredSecrets.includes('secret-wandering-star');
  const isHubOverview = activeDestination === null;
  const isMemoryFocused = activeDestination === 'memory-island';

  const nameTexture = useMemo(
    () =>
      createCelestialNameTexture(
        EXPERIENCE_CONTENT.recipient.fullName,
        EXPERIENCE_CONTENT.projectTitle
      ),
    []
  );
  const starGlow = useMemo(
    () => getSoftGlowSpriteTexture('rgba(245, 183, 209, 0.9)', 'rgba(245, 183, 209, 0.2)'),
    []
  );

  useEffect(() => () => nameTexture.dispose(), [nameTexture]);

  // Whisper-thin silver constellation lines gently linking the five islands
  const trails = useMemo(() => {
    const origin = new THREE.Vector3(0, -0.35, -0.8);
    return EXPERIENCE_CONTENT.destinations.map((dest) => {
      const targetPos =
        dest.id === 'memory-island' ? MEMORY_ISLAND_WORLD_POS : dest.position3D;
      const target = new THREE.Vector3(...targetPos);
      const mid = origin.clone().lerp(target, 0.5);
      mid.y += 0.75;
      const curve = new THREE.QuadraticBezierCurve3(origin, mid, target);
      return {
        id: dest.id,
        points: curve.getPoints(20).map((p) => [p.x, p.y, p.z] as [number, number, number]),
      };
    });
  }, []);

  useFrame((state) => {
    if (!starRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    starRef.current.position.set(
      -3.0 + Math.sin(t * 0.42) * 0.95,
      5.0 + Math.cos(t * 0.52) * 0.38,
      -4.2
    );
  });

  const handleOtherSelect = (dest: DestinationSummary) => {
    onSelectDestination(dest.id);
  };

  return (
    <group>
      {/* Recipient name integrated calmly in the upper sky */}
      {isHubOverview && (
        <mesh position={[0, 5.4, -7.8]}>
          <planeGeometry args={[11.0, 2.75]} />
          <meshBasicMaterial map={nameTexture} transparent depthWrite={false} opacity={0.94} />
        </mesh>
      )}

      {/* Subtle delicate silver starlight links */}
      {isHubOverview &&
        trails.map((trail) => (
          <Line
            key={trail.id}
            points={trail.points}
            color="#c4b5fd"
            transparent
            opacity={0.14}
            lineWidth={1}
          />
        ))}

      {/* BENCHMARK ISLAND #1: Full Handcrafted 3D Memory Island permanently in world space */}
      <MemoryIslandWorld
        position={MEMORY_ISLAND_WORLD_POS}
        isFocused={isMemoryFocused}
        showHubLabel={isHubOverview}
        reducedMotion={reducedMotion}
        onEnterIsland={() => onSelectDestination('memory-island')}
      />

      {/* Remaining four destinations preserved cleanly in world space */}
      {EXPERIENCE_CONTENT.destinations
        .filter((dest) => dest.id !== 'memory-island')
        .map((dest, idx) => (
          <FloatingIslandMesh
            key={dest.id}
            destination={dest}
            index={idx + 1}
            isSelected={false}
            showLabels={isHubOverview}
            onSelect={handleOtherSelect}
          />
        ))}

      {/* Secret Discovery #1: Shy Wandering Star */}
      {isHubOverview && (
        <group
          ref={starRef}
          position={[-3.0, 5.0, -4.2]}
          onClick={(e) => {
            e.stopPropagation();
            if (wanderingFound) return;
            const next = shyTaps + 1;
            setShyTaps(next);
            if (next >= 3) onDiscoverWanderingStar();
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh>
            <octahedronGeometry args={[0.2, 0]} />
            <meshBasicMaterial color={wanderingFound ? '#fde68a' : '#f5b7d1'} />
          </mesh>
          <sprite scale={[1.1, 1.1, 1]}>
            <spriteMaterial
              map={starGlow}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </group>
      )}
    </group>
  );
}

/**
 * Smooth, depth-aware Cinematic 3D Camera Director with synced OrbitControls target.
 */
function CinematicCameraDirector({
  stage,
  activeDestination,
  reducedMotion,
  controlsRef,
}: {
  stage: ExperienceStage;
  activeDestination: DestinationId | null;
  reducedMotion: boolean;
  controlsRef: React.RefObject<OrbitControlsHandle | null>;
}) {
  const tomorrowStep = useSceneInteractionStore((s) => s.tomorrowStep);
  const selectedFrameCamera = useSceneInteractionStore((s) => s.selectedFrameCamera);

  const goalPos = useRef(new THREE.Vector3(0, 0.9, 8.4));
  const goalLook = useRef(new THREE.Vector3(0, 0.2, -3.2));
  const transitionRemaining = useRef(0);
  const lastKey = useRef('');

  useEffect(() => {
    const frameKey = selectedFrameCamera ? selectedFrameCamera.position.join(',') : 'none';
    const nextKey = `${stage}:${activeDestination ?? 'hub'}:${frameKey}:${tomorrowStep}`;
    if (nextKey === lastKey.current) return;
    lastKey.current = nextKey;

    transitionRemaining.current = reducedMotion ? 0.2 : 1.35;

    if (stage === 'invitation') {
      goalPos.current.set(0, 0.9, 8.4);
      goalLook.current.set(0, 0.2, -3.2);
    } else if (stage === 'video-one' || stage === 'video-two') {
      goalPos.current.set(0, 0.45, 6.4);
      goalLook.current.set(0, 0.1, -7.5);
    } else if (stage === 'transition-bridge') {
      goalPos.current.set(0, 1.3, 9.5);
      goalLook.current.set(0, 0.2, -4);
    } else if (stage === 'portal-warp') {
      goalPos.current.set(0, 0.2, 2.2);
      goalLook.current.set(0, 0.2, -14);
    } else if (activeDestination === 'memory-island') {
      if (selectedFrameCamera) {
        goalPos.current.set(...selectedFrameCamera.position);
        goalLook.current.set(...selectedFrameCamera.lookAt);
      } else {
        const [mx, my, mz] = MEMORY_ISLAND_WORLD_POS;
        goalPos.current.set(mx + 0.4, my + 2.8, mz + 7.5);
        goalLook.current.set(mx - 0.15, my + 0.85, mz + 0.1);
      }
    } else if (activeDestination === 'heart-observatory') {
      goalPos.current.set(0, 0.65, 10.6);
      goalLook.current.set(0, 0.4, -0.4);
    } else if (activeDestination === 'birthday-garden') {
      goalPos.current.set(0, 2.55, 7.6);
      goalLook.current.set(0, 0.35, 0);
    } else if (activeDestination === 'dream-room') {
      goalPos.current.set(0, 1.25, 8.4);
      goalLook.current.set(0, 0.25, -0.2);
    } else if (activeDestination === 'our-tomorrow') {
      const stepZ = Math.max(2.1, 7.4 - tomorrowStep * 1.45);
      const stepY = tomorrowStep >= 3 ? 1.55 : 0.75;
      goalPos.current.set(0, stepY, stepZ);
      goalLook.current.set(0, tomorrowStep >= 3 ? 1.35 : 0.35, -4.2);
    } else {
      goalPos.current.set(0, 5.2, 16.8);
      goalLook.current.set(0, 0.35, -1.6);
    }
  }, [stage, activeDestination, selectedFrameCamera, tomorrowStep, reducedMotion]);

  useFrame((state, delta) => {
    const cam = state.camera;
    const controls = controlsRef.current;
    const isOrbitStage = stage === 'universe' && activeDestination !== 'our-tomorrow';

    if (!isOrbitStage) {
      const speed = reducedMotion ? 0.28 : 0.055;
      const px = reducedMotion ? 0 : state.pointer.x * 0.55;
      const py = reducedMotion ? 0 : state.pointer.y * 0.35;
      cam.position.set(
        THREE.MathUtils.lerp(cam.position.x, goalPos.current.x + px, Math.min(1, delta * 60 * speed)),
        THREE.MathUtils.lerp(cam.position.y, goalPos.current.y + py, Math.min(1, delta * 60 * speed)),
        THREE.MathUtils.lerp(cam.position.z, goalPos.current.z, Math.min(1, delta * 60 * speed))
      );
      cam.lookAt(goalLook.current);
      return;
    }

    if (transitionRemaining.current > 0) {
      transitionRemaining.current = Math.max(0, transitionRemaining.current - delta);
      const damp = 1 - Math.exp(-delta * 4.4);
      cam.position.lerp(goalPos.current, damp);
      if (controls) {
        controls.target.lerp(goalLook.current, damp);
        controls.update();
      } else {
        cam.lookAt(goalLook.current);
      }
    }
  });

  return null;
}

export function ContinuousUniverseScene3D({
  stage,
  activeDestination,
  tier,
  prefersReducedMotion,
  discoveredSecrets,
  onSelectDestination,
  onDiscoverWanderingStar,
  onContextLost,
}: ContinuousUniverseScene3DProps) {
  // Cap DPR cleanly to 1.25 max so laptops & mobile phones hold silky 60fps
  const [dpr, setDpr] = useState<[number, number]>(tier === 'high' ? [1, 1.25] : [1, 1]);
  const controlsRef = useRef<OrbitControlsHandle | null>(null);

  const starCount = tier === 'high' ? 1150 : 750;
  const warpTarget = stage === 'portal-warp' ? 1.8 : 0;

  const showGalaxyWorld =
    stage === 'universe' &&
    (activeDestination === null || activeDestination === 'memory-island');

  const allowOrbit = stage === 'universe' && activeDestination !== 'our-tomorrow';
  const minZoom = activeDestination === 'memory-island' ? 2.2 : activeDestination ? 4.2 : 8.5;
  const maxZoom = activeDestination === 'memory-island' ? 14 : activeDestination ? 15 : 25;

  return (
    <Canvas
      shadows
      dpr={dpr}
      camera={{ position: [0, 0.9, 8.4], fov: 46, near: 0.1, far: 160 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#040817');
        const canvas = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
      }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr([0.85, 1])}
        onIncline={() => setDpr(tier === 'high' ? [1, 1.25] : [1, 1])}
      />

      <fog attach="fog" args={['#040817', 28, 92]} />

      {/* Lightweight procedural IBL reflections (64px cubemap — fast GPU cost, crisp silver/water highlights!) */}
      <Environment resolution={64}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color="#93c5fd"
          scale={18}
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#ddd6fe"
          scale={[22, 6, 1]}
          position={[-16, 6, 12]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Clean, lightweight 3-point celestial lighting with 512x512 soft shadow map */}
      <hemisphereLight args={['#a5b4fc', '#091029', 0.78]} />
      <directionalLight
        position={[12, 20, 14]}
        intensity={1.7}
        color="#e0e7ff"
        castShadow
        shadow-mapSize={[512, 512]}
        shadow-camera-near={1}
        shadow-camera-far={55}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0006}
      />
      <directionalLight position={[-14, 8, -12]} intensity={0.68} color="#c4b5fd" />

      {/* Calm, Serene 3D Space Environment */}
      <SpaceEnvironment3D
        starCount={starCount}
        warpTarget={warpTarget}
        reducedMotion={prefersReducedMotion}
      />

      {/* Stages 1–3 & Portal Warp */}
      {stage !== 'universe' && <OpeningCelestialSculpture stage={stage} />}

      {/* Seamless Galaxy Universe + Benchmark 3D Memory Island */}
      {showGalaxyWorld && (
        <GalaxyWorldHub
          activeDestination={activeDestination}
          discoveredSecrets={discoveredSecrets}
          reducedMotion={prefersReducedMotion}
          onSelectDestination={onSelectDestination}
          onDiscoverWanderingStar={onDiscoverWanderingStar}
        />
      )}

      {/* Remaining four destinations preserved */}
      {stage === 'universe' && activeDestination === 'heart-observatory' && <HeartObservatory3D />}
      {stage === 'universe' && activeDestination === 'birthday-garden' && <BirthdayGarden3D />}
      {stage === 'universe' && activeDestination === 'dream-room' && <DreamRoom3D />}
      {stage === 'universe' && activeDestination === 'our-tomorrow' && <OurTomorrow3D />}

      <CinematicCameraDirector
        stage={stage}
        activeDestination={activeDestination}
        reducedMotion={prefersReducedMotion}
        controlsRef={controlsRef}
      />

      <OrbitControls
        ref={controlsRef}
        enabled={allowOrbit}
        enablePan={false}
        enableDamping
        dampingFactor={0.06}
        rotateSpeed={0.55}
        zoomSpeed={0.65}
        minDistance={minZoom}
        maxDistance={maxZoom}
        minPolarAngle={Math.PI * 0.16}
        maxPolarAngle={Math.PI * 0.72}
      />
    </Canvas>
  );
}
