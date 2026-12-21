'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '@/config/content';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { createCandleFlameMaterial } from '../shaders/celestialShaders';
import { createSeededRandom } from '@/lib/seededRandom';

function Candle3D({
  position,
  isLit,
  phase,
  onBlow,
}: {
  position: [number, number, number];
  isLit: boolean;
  phase: number;
  onBlow: () => void;
}) {
  const flameMat = useMemo(() => {
    const m = createCandleFlameMaterial();
    m.uniforms.uPhase.value = phase;
    return m;
  }, [phase]);

  const flameMeshRef = useRef<THREE.Mesh | null>(null);
  const smokeRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    return () => flameMat.dispose();
  }, [flameMat]);

  useFrame((state, delta) => {
    const fMat = flameMeshRef.current?.material as THREE.ShaderMaterial | undefined;
    if (fMat) {
      fMat.uniforms.uTime.value = state.clock.elapsedTime;
    }
    if (smokeRef.current && !isLit) {
      smokeRef.current.position.y += delta * 0.45;
      smokeRef.current.scale.addScalar(delta * 0.25);
      const mat = smokeRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, mat.opacity - delta * 0.35);
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onBlow();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Wax body */}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.068, 0.072, 0.68, 16]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#ddd6fe"
          emissiveIntensity={hovered ? 0.6 : 0.22}
          roughness={0.35}
        />
      </mesh>
      {/* Wick */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.09, 6]} />
        <meshBasicMaterial color="#1e293b" />
      </mesh>

      {/* Shader-animated flickering 3D flame */}
      {isLit ? (
        <group position={[0, 0.92, 0]}>
          <mesh ref={flameMeshRef}>
            <coneGeometry args={[0.095, 0.34, 14, 6, true]} />
            <primitive object={flameMat} attach="material" />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial
              color="#fde68a"
              transparent
              opacity={0.34}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ) : (
        <mesh ref={smokeRef} position={[0, 0.82, 0]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshBasicMaterial color="#cbd5e1" transparent opacity={0.55} />
        </mesh>
      )}
    </group>
  );
}

function GlowingButterfly3D({
  orbitRadius,
  height,
  speed,
  phase,
  color,
}: {
  orbitRadius: number;
  height: number;
  speed: number;
  phase: number;
  color: string;
}) {
  const rootRef = useRef<THREE.Group | null>(null);
  const leftWingRef = useRef<THREE.Mesh | null>(null);
  const rightWingRef = useRef<THREE.Mesh | null>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = t * speed + phase;
    if (rootRef.current) {
      rootRef.current.position.set(
        Math.cos(angle) * orbitRadius,
        height + Math.sin(t * 2.1 + phase) * 0.45,
        Math.sin(angle) * orbitRadius
      );
      rootRef.current.rotation.y = -angle;
    }
    const flap = Math.sin(t * 14 + phase) * 0.85;
    if (leftWingRef.current) leftWingRef.current.rotation.y = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.y = -flap;
  });

  return (
    <group ref={rootRef}>
      <mesh ref={leftWingRef} position={[-0.1, 0, 0]}>
        <circleGeometry args={[0.14, 10]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={rightWingRef} position={[0.1, 0, 0]}>
        <circleGeometry args={[0.14, 10]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.85}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function GlowingFlower3D({
  position,
  color,
  openAmount = 0.65,
  scale = 1,
  onClick,
  label,
}: {
  position: [number, number, number];
  color: string;
  openAmount?: number;
  scale?: number;
  onClick?: () => void;
  label?: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      scale={scale * (hovered ? 1.12 : 1)}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        if (!onClick) return;
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Glowing stem */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.025, 0.038, 0.55, 8]} />
        <meshStandardMaterial color="#312e81" emissive="#4f46e5" emissiveIntensity={0.4} />
      </mesh>

      {/* Luminous petals */}
      {[0, 1, 2, 3, 4, 5].map((pIdx) => {
        const a = (pIdx / 6) * Math.PI * 2;
        const tilt = 0.25 + openAmount * 0.72;
        return (
          <group key={pIdx} position={[0, 0.52, 0]} rotation={[0, a, 0]}>
            <mesh position={[0, 0.12, 0.14 * openAmount]} rotation={[tilt, 0, 0]}>
              <coneGeometry args={[0.14, 0.36, 5]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={hovered ? 1.5 : 0.85}
                roughness={0.25}
              />
            </mesh>
          </group>
        );
      })}

      {/* Radiant flower heart */}
      <mesh position={[0, 0.58, 0]}>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshBasicMaterial color="#fde68a" />
      </mesh>

      {hovered && label && (
        <Html position={[0, 1.15, 0]} center distanceFactor={10}>
          <div
            style={{
              padding: '3px 10px',
              borderRadius: '999px',
              background: 'rgba(7, 13, 34, 0.88)',
              border: '1px solid rgba(245, 183, 209, 0.5)',
              color: '#f8fafc',
              fontSize: '0.74rem',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

function StardustCelebrationBurst3D({ burstKey }: { burstKey: number }) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const { initialPos, velocities, colors } = useMemo(() => {
    const rand = createSeededRandom(4400 + burstKey);
    const count = 130;
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#fde68a'),
      new THREE.Color('#f5b7d1'),
      new THREE.Color('#ddd6fe'),
      new THREE.Color('#f8fafc'),
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 0.6;
      pos[i * 3 + 1] = 1.65;
      pos[i * 3 + 2] = (rand() - 0.5) * 0.6;

      const angle = rand() * Math.PI * 2;
      const speed = 1.2 + rand() * 3.1;
      vel[i * 3] = Math.cos(angle) * speed;
      vel[i * 3 + 1] = 2.6 + rand() * 3.8;
      vel[i * 3 + 2] = Math.sin(angle) * speed;

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { initialPos: pos, velocities: vel, colors: col };
  }, [burstKey]);

  useFrame((state) => {
    if (!pointsRef.current || burstKey === 0) return;
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime;
    }
    const elapsed = state.clock.elapsedTime - startTimeRef.current;
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < velocities.length / 3; i++) {
      const i3 = i * 3;
      arr[i3] = initialPos[i3] + velocities[i3] * elapsed * 0.65;
      arr[i3 + 1] =
        initialPos[i3 + 1] + velocities[i3 + 1] * elapsed * 0.65 - 0.85 * elapsed * elapsed;
      arr[i3 + 2] = initialPos[i3 + 2] + velocities[i3 + 2] * elapsed * 0.65;
    }
    attr.needsUpdate = true;

    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = Math.max(0, 1 - elapsed / 3.2);
  });

  if (burstKey === 0) return null;

  return (
    <points ref={pointsRef} key={burstKey}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[initialPos.slice(), 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.18}
        vertexColors
        transparent
        opacity={1}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Live 3D Birthday Garden: moonlit floating botanical terrace with sculpted
 * 3-tier birthday cake, flickering GLSL candle flames, fluttering 3D butterflies,
 * ascending 3D stardust wish celebration, and blooming 3D Midnight Moonflower.
 */
export function BirthdayGarden3D() {
  const garden = EXPERIENCE_CONTENT.birthdayGarden;
  const completeCakeWish = useExperienceStore((s) => s.completeCakeWish);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);

  const litCandles = useSceneInteractionStore((s) => s.litCandles);
  const gardenBurstKey = useSceneInteractionStore((s) => s.gardenBurstKey);
  const moonflowerTaps = useSceneInteractionStore((s) => s.moonflowerTaps);
  const extinguishCandle = useSceneInteractionStore((s) => s.extinguishCandle);
  const tapMoonflower = useSceneInteractionStore((s) => s.tapMoonflower);

  const candleLightRef = useRef<THREE.PointLight | null>(null);
  const anyCandleLit = litCandles.some(Boolean);
  const moonflowerFound = discoveredSecrets.includes(garden.secretMoonflower.secretId);

  useFrame((state) => {
    if (candleLightRef.current) {
      const flicker = anyCandleLit
        ? 4.2 + Math.sin(state.clock.elapsedTime * 12) * 0.55
        : 0.4;
      candleLightRef.current.intensity = THREE.MathUtils.lerp(
        candleLightRef.current.intensity,
        flicker,
        0.15
      );
    }
  });

  const candlePositions = useMemo(() => {
    const count = litCandles.length;
    return Array.from({ length: count }, (_, idx) => {
      const a = (idx / count) * Math.PI * 2;
      const r = count === 1 ? 0 : 0.48;
      return [Math.cos(a) * r, 1.38, Math.sin(a) * r] as [number, number, number];
    });
  }, [litCandles.length]);

  const handleBlowCandle = (idx: number) => {
    const finishedAll = extinguishCandle(idx);
    if (finishedAll) {
      completeCakeWish();
    }
  };

  const handleTapMoonflower = () => {
    if (moonflowerFound) return;
    const taps = tapMoonflower();
    if (taps >= garden.secretMoonflower.tapsRequired) {
      discoverSecret(garden.secretMoonflower.secretId);
    }
  };

  const moonflowerOpen = moonflowerFound
    ? 1.15
    : 0.25 + (moonflowerTaps / garden.secretMoonflower.tapsRequired) * 0.7;

  return (
    <group position={[0, -0.8, 0]}>
      {/* Moonlit floating garden island */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[5.4, 4.4, 0.55, 36]} />
        <meshStandardMaterial
          color="#101c42"
          emissive="#312e81"
          emissiveIntensity={0.28}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, -1.65, 0]} rotation={[Math.PI, 0.2, 0]}>
        <coneGeometry args={[4.2, 1.9, 9]} />
        <meshStandardMaterial color="#091029" emissive="#1e3a8a" emissiveIntensity={0.2} flatShading />
      </mesh>

      {/* Levitating silver cake pedestal */}
      <Float speed={1.2} floatIntensity={0.08} rotationIntensity={0.02}>
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[1.95, 1.75, 0.14, 36]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.2} />
          </mesh>

          {/* Bottom midnight-indigo cake tier */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[1.48, 1.52, 0.78, 36]} />
            <meshStandardMaterial
              color="#3730a3"
              emissive="#4f46e5"
              emissiveIntensity={0.32}
              roughness={0.35}
            />
          </mesh>
          {/* Silver pearl trim */}
          <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.49, 0.045, 12, 48]} />
            <meshStandardMaterial color="#f8fafc" emissive="#ddd6fe" emissiveIntensity={0.5} />
          </mesh>

          {/* Upper soft-lavender cake tier */}
          <mesh position={[0, 1.18, 0]}>
            <cylinderGeometry args={[0.98, 1.02, 0.58, 36]} />
            <meshStandardMaterial
              color="#ddd6fe"
              emissive="#c4b5fd"
              emissiveIntensity={0.38}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 1.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.99, 0.036, 12, 48]} />
            <meshStandardMaterial color="#f5b7d1" emissive="#f5b7d1" emissiveIntensity={0.75} />
          </mesh>

          {/* Interactive 3D Candles with GLSL shader flames */}
          {candlePositions.map((pos, idx) => (
            <Candle3D
              key={idx}
              position={pos}
              isLit={litCandles[idx]}
              phase={idx * 1.3}
              onBlow={() => handleBlowCandle(idx)}
            />
          ))}

          {/* Flickering warm candlelight illumination */}
          <pointLight
            ref={candleLightRef}
            position={[0, 2.4, 0]}
            intensity={4.2}
            distance={14}
            color="#fde68a"
          />
        </group>
      </Float>

      {/* Ascending 3D Stardust Celebration Fountain */}
      <StardustCelebrationBurst3D burstKey={gardenBurstKey} />

      {/* Ring of glowing garden blooms */}
      <GlowingFlower3D position={[-3.2, -0.22, 1.5]} color="#c4b5fd" scale={1.05} />
      <GlowingFlower3D position={[-2.4, -0.22, -2.5]} color="#93c5fd" scale={0.95} />
      <GlowingFlower3D position={[2.6, -0.22, -2.3]} color="#f5b7d1" scale={1.1} />
      <GlowingFlower3D position={[-3.7, -0.22, -0.5]} color="#ddd6fe" scale={0.9} />

      {/* Secret Interactive 3D Midnight Moonflower */}
      <GlowingFlower3D
        position={[3.15, -0.22, 1.65]}
        color={moonflowerFound ? '#f5b7d1' : '#a78bfa'}
        openAmount={moonflowerOpen}
        scale={1.35}
        onClick={handleTapMoonflower}
        label={
          moonflowerFound
            ? 'Midnight Moonflower ✨'
            : `Glowing Moonflower (${moonflowerTaps}/${garden.secretMoonflower.tapsRequired})`
        }
      />

      {/* Fluttering luminous 3D butterflies */}
      <GlowingButterfly3D orbitRadius={2.9} height={2.4} speed={0.48} phase={0} color="#f5b7d1" />
      <GlowingButterfly3D orbitRadius={3.6} height={1.9} speed={-0.36} phase={2.1} color="#ddd6fe" />
      <GlowingButterfly3D orbitRadius={2.4} height={3.1} speed={0.55} phase={4.2} color="#93c5fd" />
    </group>
  );
}
