'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { ObservatoryStar } from '@/config/content.types';
import { useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';

function mapStarTo3D(star: ObservatoryStar, index: number): [number, number, number] {
  // Convert normalized 0..100 observatory coordinates into a spacious sculptural 3D heart
  const x = (star.x - 50) * 0.135;
  const y = (50 - star.y) * 0.125 + 0.55;
  // Subtle depth arc so orbiting reveals genuine 3D constellation volume
  const z = star.partOfHeart ? Math.cos((index / 10) * Math.PI * 2) * 0.65 : -1.8;
  return [x, y, z];
}

function InteractiveCrystalStar3D({
  star,
  position,
  isLit,
  isSelected,
  onSelect,
}: {
  star: ObservatoryStar;
  position: [number, number, number];
  isLit: boolean;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const meshRef = useRef<THREE.Mesh | null>(null);
  const haloRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  const isSecret = star.tier === 'secret';

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isLit ? 1.1 : 0.4);
      meshRef.current.rotation.x += delta * 0.35;
      const base = isSecret && !isLit ? 0.55 : isSelected ? 1.48 : hovered ? 1.3 : isLit ? 1.15 : 0.92;
      const pulse = Math.sin(t * 2.8 + position[0]) * 0.08;
      meshRef.current.scale.setScalar(base + pulse);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= delta * 0.7;
    }
  });

  const starColor = isSecret
    ? isLit
      ? '#fde68a'
      : '#c4b5fd'
    : isLit
      ? '#f5b7d1'
      : '#dbeafe';

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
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
      {/* Generous invisible hit sphere for effortless mobile tapping */}
      <mesh visible={false}>
        <sphereGeometry args={[0.55, 8, 8]} />
        <meshBasicMaterial />
      </mesh>

      {/* Faceted crystal star */}
      <mesh ref={meshRef}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={starColor}
          emissiveIntensity={isLit ? 2.1 : hovered ? 1.5 : isSecret ? 0.45 : 0.9}
          roughness={0.12}
          metalness={0.3}
        />
      </mesh>

      {/* Outer luminous aura */}
      <mesh>
        <sphereGeometry args={[isLit ? 0.48 : 0.32, 16, 16]} />
        <meshBasicMaterial
          color={starColor}
          transparent
          opacity={isLit ? 0.28 : hovered ? 0.22 : isSecret ? 0.07 : 0.12}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Active selection ring */}
      {(isSelected || hovered) && (
        <mesh ref={haloRef}>
          <torusGeometry args={[0.54, 0.02, 10, 36]} />
          <meshBasicMaterial color="#f5b7d1" transparent opacity={0.85} />
        </mesh>
      )}

      {hovered && (
        <Html position={[0, 0.65, 0]} center distanceFactor={11}>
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
            {isSecret && !isLit ? 'A faint whispering star…' : star.label}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Live 3D Heart Observatory: rotating silver astrolabe meridian rings
 * framing a sculpted 3D Glowing Heart Constellation you can orbit and illuminate.
 */
export function HeartObservatory3D() {
  const outerAstrolabe = useRef<THREE.Mesh | null>(null);
  const innerAstrolabe = useRef<THREE.Mesh | null>(null);

  const litStars = useExperienceStore((s) => s.litStars);
  const lightStar = useExperienceStore((s) => s.lightStar);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);

  const selectedStarId = useSceneInteractionStore((s) => s.selectedStarId);
  const setSelectedStarId = useSceneInteractionStore((s) => s.setSelectedStarId);

  const starsWithPos = useMemo(
    () =>
      EXPERIENCE_CONTENT.observatoryStars.map((star, idx) => ({
        star,
        pos: mapStarTo3D(star, idx),
      })),
    []
  );

  const heartEntries = useMemo(
    () => starsWithPos.filter((entry) => entry.star.partOfHeart),
    [starsWithPos]
  );

  useFrame((_, delta) => {
    if (outerAstrolabe.current) outerAstrolabe.current.rotation.z += delta * 0.08;
    if (innerAstrolabe.current) {
      innerAstrolabe.current.rotation.y += delta * 0.12;
      innerAstrolabe.current.rotation.x += delta * 0.05;
    }
  });

  const handleSelectStar = (star: ObservatoryStar) => {
    setSelectedStarId(star.id);
    lightStar(star.id);
    if (star.tier === 'secret' && star.secretId) {
      discoverSecret(star.secretId);
    }
  };

  return (
    <group position={[0, 0.1, 0]}>
      {/* Observatory floating stone floor ring */}
      <mesh position={[0, -4.1, 0]}>
        <cylinderGeometry args={[6.2, 5.4, 0.35, 36]} />
        <meshStandardMaterial
          color="#0e183c"
          emissive="#312e81"
          emissiveIntensity={0.28}
          roughness={0.45}
          metalness={0.5}
        />
      </mesh>

      {/* Grand orbiting silver astrolabe observatory rings */}
      <mesh ref={outerAstrolabe} position={[0, 0.4, -0.5]} rotation={[0.25, 0.15, 0]}>
        <torusGeometry args={[6.2, 0.032, 12, 96]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={0.28} />
      </mesh>
      <mesh ref={innerAstrolabe} position={[0, 0.4, -0.5]} rotation={[-0.45, 0.35, 0.2]}>
        <torusGeometry args={[5.15, 0.022, 12, 96]} />
        <meshBasicMaterial color="#93c5fd" transparent opacity={0.22} />
      </mesh>

      {/* Glowing 3D Heart Constellation Filaments */}
      {heartEntries.map((entry, idx) => {
        const next = heartEntries[(idx + 1) % heartEntries.length];
        const bothLit =
          litStars.includes(entry.star.id) && litStars.includes(next.star.id);
        return (
          <Line
            key={`${entry.star.id}-${next.star.id}`}
            points={[entry.pos, next.pos]}
            color={bothLit ? '#f5b7d1' : '#818cf8'}
            lineWidth={bothLit ? 2.6 : 1.2}
            transparent
            opacity={bothLit ? 0.92 : 0.34}
          />
        );
      })}

      {/* Warm atmospheric heart core light */}
      <pointLight
        position={[0, 0.4, 1.5]}
        intensity={2.4 + litStars.length * 0.25}
        distance={16}
        color="#f5b7d1"
      />

      {starsWithPos.map(({ star, pos }) => (
        <InteractiveCrystalStar3D
          key={star.id}
          star={star}
          position={pos}
          isLit={litStars.includes(star.id)}
          isSelected={selectedStarId === star.id}
          onSelect={() => handleSelectStar(star)}
        />
      ))}
    </group>
  );
}
