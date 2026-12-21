'use client';

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createSeededRandom } from '@/lib/seededRandom';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';

/**
 * Live 3D Our Tomorrow Sanctuary:
 * - Floating luminous stepping-stone starlight bridge stretching into a quiet midnight sky
 * - 650 individual 3D glowing stars that literally sweep inward from deep space and
 *   converge into a rotating 3D Volumetric Heart Sculpture at the climax!
 */
export function OurTomorrow3D() {
  const step = useSceneInteractionStore((s) => s.tomorrowStep);
  const pulseKey = useSceneInteractionStore((s) => s.promiseSealedPulse);

  const particlesRef = useRef<THREE.Points | null>(null);
  const heartGroupRef = useRef<THREE.Group | null>(null);
  const pulseRingRef = useRef<THREE.Mesh | null>(null);
  const morphProgressRef = useRef(0);
  const pulseScaleRef = useRef(0.1);
  const lastPulseKeyRef = useRef(pulseKey);

  const inClimax = step >= 3;

  // Precompute scattered 3D sky positions and target 3D parametric heart surface positions
  const { scattered, heartTargets, colors, count } = useMemo(() => {
    const rand = createSeededRandom(202607);
    const total = 680;
    const start = new Float32Array(total * 3);
    const target = new Float32Array(total * 3);
    const col = new Float32Array(total * 3);

    const palette = [
      new THREE.Color('#f8fafc'),
      new THREE.Color('#f5b7d1'),
      new THREE.Color('#ddd6fe'),
      new THREE.Color('#93c5fd'),
      new THREE.Color('#fde68a'),
    ];

    for (let i = 0; i < total; i++) {
      // Wide peaceful celestial cloud
      const angle = rand() * Math.PI * 2;
      const rad = 5 + rand() * 14;
      start[i * 3] = Math.cos(angle) * rad;
      start[i * 3 + 1] = (rand() - 0.5) * 9 + 1.5;
      start[i * 3 + 2] = (rand() - 0.5) * 12 - 5;

      // Classic parametric heart contour extruded into rich 3D volume
      const u = rand() * Math.PI * 2;
      const shell = 0.68 + Math.pow(rand(), 0.5) * 0.36;
      const hx = 16 * Math.pow(Math.sin(u), 3);
      const hy =
        13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
      const depthFactor = Math.sqrt(Math.max(0.05, 1 - Math.pow(shell - 0.85, 2) * 4));
      const hz = (rand() - 0.5) * 5.2 * depthFactor;

      target[i * 3] = (hx / 6.2) * shell;
      target[i * 3 + 1] = (hy / 6.2) * shell + 1.65;
      target[i * 3 + 2] = hz / 3.4 - 4.2;

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { scattered: start, heartTargets: target, colors: col, count: total };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const goal = inClimax ? 1 : step * 0.14;
    morphProgressRef.current = THREE.MathUtils.lerp(morphProgressRef.current, goal, delta * 1.15);

    if (particlesRef.current) {
      const attr = particlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const p = morphProgressRef.current;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const drift = Math.sin(t * 0.8 + i * 0.25) * 0.08 * (1 - p * 0.65);
        arr[i3] = THREE.MathUtils.lerp(scattered[i3], heartTargets[i3], p) + drift;
        arr[i3 + 1] = THREE.MathUtils.lerp(scattered[i3 + 1], heartTargets[i3 + 1], p) + drift;
        arr[i3 + 2] = THREE.MathUtils.lerp(scattered[i3 + 2], heartTargets[i3 + 2], p);
      }
      attr.needsUpdate = true;
    }

    if (heartGroupRef.current && inClimax) {
      heartGroupRef.current.rotation.y = Math.sin(t * 0.35) * 0.32;
    }

    // Expanding starlight shockwave ring when the promise is sealed
    if (pulseKey !== lastPulseKeyRef.current) {
      lastPulseKeyRef.current = pulseKey;
      pulseScaleRef.current = 0.2;
    }
    if (pulseRingRef.current && pulseKey > 0) {
      pulseScaleRef.current = Math.min(8.5, pulseScaleRef.current + delta * 3.2);
      pulseRingRef.current.scale.setScalar(pulseScaleRef.current);
      const mat = pulseRingRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.max(0, 0.85 - pulseScaleRef.current / 9);
    }
  });

  const stones = [
    { z: 4.5, active: step >= 0 },
    { z: 2.2, active: step >= 1 },
    { z: -0.1, active: step >= 2 },
    { z: -2.3, active: step >= 3 },
  ];

  return (
    <group>
      {/* Quiet floating starlight pathway stones */}
      {stones.map((stone, idx) => (
        <group key={idx} position={[0, -1.65, stone.z]}>
          <mesh>
            <cylinderGeometry args={[1.15, 0.95, 0.22, 24]} />
            <meshStandardMaterial
              color="#142048"
              emissive={stone.active ? '#f5b7d1' : '#6366f1'}
              emissiveIntensity={stone.active ? 0.72 : 0.18}
              roughness={0.35}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
            <torusGeometry args={[1.18, 0.022, 10, 48]} />
            <meshBasicMaterial
              color={stone.active ? '#f5b7d1' : '#c4b5fd'}
              transparent
              opacity={stone.active ? 0.8 : 0.24}
            />
          </mesh>
        </group>
      ))}

      {/* Converging 3D Particle Heart Sculpture */}
      <group ref={heartGroupRef}>
        <points ref={particlesRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[scattered.slice(), 3]} />
            <bufferAttribute attach="attributes-color" args={[colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            size={0.18}
            vertexColors
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>

        {/* Soft luminous central heart glow */}
        <mesh position={[0, 1.55, -4.2]}>
          <sphereGeometry args={[inClimax ? 1.45 : 0.45, 24, 24]} />
          <meshBasicMaterial
            color="#f5b7d1"
            transparent
            opacity={inClimax ? 0.18 : 0.06}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Expanding radial promise seal ring */}
        <mesh ref={pulseRingRef} position={[0, 1.55, -4.2]}>
          <torusGeometry args={[1, 0.04, 12, 64]} />
          <meshBasicMaterial color="#f5b7d1" transparent opacity={0} />
        </mesh>
      </group>

      <pointLight
        position={[0, 2.2, -3.2]}
        intensity={inClimax ? 5.2 : 2.1}
        distance={20}
        color="#f5b7d1"
      />
    </group>
  );
}
