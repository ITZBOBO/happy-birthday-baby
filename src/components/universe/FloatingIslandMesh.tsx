'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { DestinationSummary } from '@/config/content.types';

interface FloatingIslandMeshProps {
  destination: DestinationSummary;
  index: number;
  isSelected: boolean;
  showLabels: boolean;
  onSelect: (destination: DestinationSummary) => void;
}

/**
 * Handcrafted multi-layered 3D floating island with sculpted rock terraces,
 * underside floating crystal shards, luminous rim rings, Fresnel atmosphere halo,
 * and destination-specific animated 3D architectural landmarks.
 */
export function FloatingIslandMesh({
  destination,
  index,
  isSelected,
  showLabels,
  onSelect,
}: FloatingIslandMeshProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const outerRingRef = useRef<THREE.Mesh | null>(null);
  const innerRingRef = useRef<THREE.Mesh | null>(null);
  const landmarkRef = useRef<THREE.Group | null>(null);
  const shardsRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);

  const accent = useMemo(() => new THREE.Color(destination.accentColor), [destination.accentColor]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * (hovered ? 0.65 : 0.22);
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z -= delta * (hovered ? 0.45 : 0.16);
    }
    if (landmarkRef.current) {
      landmarkRef.current.rotation.y += delta * (hovered ? 0.5 : 0.18);
    }
    if (shardsRef.current) {
      shardsRef.current.rotation.y -= delta * 0.14;
    }
    if (groupRef.current) {
      const targetScale = isSelected ? 1.18 : hovered ? 1.1 : 1;
      const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, 0.08);
      groupRef.current.scale.setScalar(nextScale);
      groupRef.current.position.y =
        destination.position3D[1] + Math.sin(t * 0.72 + index * 1.4) * 0.28;
    }
  });

  const handlePointerOver = () => {
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  const isFinal = destination.id === 'our-tomorrow';
  const baseRadius = isFinal ? 1.85 : 1.5;

  return (
    <group
      ref={groupRef}
      position={destination.position3D}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(destination);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        handlePointerOver();
      }}
      onPointerOut={handlePointerOut}
    >
      {/* Dual orbital starlight halo rings */}
      <mesh ref={outerRingRef} rotation={[Math.PI / 2.18, 0.22, 0]} position={[0, 0.05, 0]}>
        <torusGeometry args={[baseRadius * 1.38, 0.024, 12, 72]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={hovered || isSelected ? 0.92 : 0.42}
        />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 1.9, -0.25, 0.3]} position={[0, -0.15, 0]}>
        <torusGeometry args={[baseRadius * 1.18, 0.014, 10, 64]} />
        <meshBasicMaterial
          color="#f8fafc"
          transparent
          opacity={hovered || isSelected ? 0.6 : 0.22}
        />
      </mesh>

      {/* Sculpted layered crystalline bedrock */}
      <mesh position={[0, -0.68, 0]} rotation={[Math.PI, 0.45, 0]}>
        <coneGeometry args={[baseRadius * 0.94, 1.75, 8]} />
        <meshStandardMaterial
          color="#0f1b42"
          emissive="#1e3a8a"
          emissiveIntensity={hovered ? 0.62 : 0.28}
          roughness={0.48}
          metalness={0.45}
          flatShading
        />
      </mesh>
      <mesh position={[0.35, -0.82, 0.2]} rotation={[Math.PI, 1.1, 0.12]}>
        <coneGeometry args={[baseRadius * 0.48, 1.15, 6]} />
        <meshStandardMaterial
          color="#162456"
          emissive="#312e81"
          emissiveIntensity={0.35}
          roughness={0.5}
          metalness={0.4}
          flatShading
        />
      </mesh>

      {/* Orbiting suspended rock & crystal shards beneath the island */}
      <group ref={shardsRef} position={[0, -1.15, 0]}>
        {[0, 1, 2, 3].map((sIdx) => {
          const a = (sIdx / 4) * Math.PI * 2 + index;
          return (
            <mesh
              key={sIdx}
              position={[Math.cos(a) * (baseRadius * 0.72), Math.sin(sIdx) * 0.25, Math.sin(a) * (baseRadius * 0.72)]}
              rotation={[0.4 * sIdx, a, 0.3]}
            >
              <octahedronGeometry args={[0.16 + (sIdx % 2) * 0.07, 0]} />
              <meshStandardMaterial
                color="#cbd5e1"
                emissive={accent}
                emissiveIntensity={0.85}
                roughness={0.2}
                metalness={0.5}
              />
            </mesh>
          );
        })}
      </group>

      {/* Stepped luminous terrace plateau */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[baseRadius, baseRadius * 0.88, 0.24, 24]} />
        <meshStandardMaterial
          color="#17275a"
          emissive={accent}
          emissiveIntensity={hovered ? 0.42 : 0.18}
          roughness={0.35}
          metalness={0.35}
        />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[baseRadius * 0.78, baseRadius * 0.84, 0.12, 24]} />
        <meshStandardMaterial
          color="#213572"
          emissive={accent}
          emissiveIntensity={hovered ? 0.55 : 0.25}
          roughness={0.3}
          metalness={0.3}
        />
      </mesh>

      {/* Destination-specific sculpted 3D centerpiece */}
      <group ref={landmarkRef} position={[0, 0.42, 0]}>
        {destination.id === 'memory-island' && (
          <>
            {[0, 1, 2, 3].map((frameIdx) => {
              const angle = (frameIdx / 4) * Math.PI * 2;
              return (
                <Float key={frameIdx} speed={1.9} floatIntensity={0.28}>
                  <group
                    position={[
                      Math.cos(angle) * 0.85,
                      0.46 + (frameIdx % 2) * 0.18,
                      Math.sin(angle) * 0.85,
                    ]}
                    rotation={[0, -angle + Math.PI / 2, 0]}
                  >
                    <mesh>
                      <boxGeometry args={[0.52, 0.66, 0.05]} />
                      <meshStandardMaterial
                        color="#e2e8f0"
                        emissive="#93c5fd"
                        emissiveIntensity={hovered ? 0.95 : 0.45}
                        metalness={0.65}
                        roughness={0.2}
                      />
                    </mesh>
                    <mesh position={[0, 0, 0.032]}>
                      <planeGeometry args={[0.42, 0.54]} />
                      <meshBasicMaterial color="#3b82f6" transparent opacity={0.78} />
                    </mesh>
                  </group>
                </Float>
              );
            })}
            <mesh position={[0, 0.38, 0]}>
              <octahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial color="#f8fafc" emissive="#93c5fd" emissiveIntensity={1.4} />
            </mesh>
          </>
        )}

        {destination.id === 'heart-observatory' && (
          <>
            <mesh position={[0, 0.28, 0]}>
              <sphereGeometry args={[0.68, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial
                color="#2e2b7a"
                emissive="#818cf8"
                emissiveIntensity={0.55}
                roughness={0.22}
                metalness={0.65}
              />
            </mesh>
            <mesh position={[0, 0.74, 0]} rotation={[0.62, 0.3, 0]}>
              <torusGeometry args={[0.92, 0.028, 12, 56]} />
              <meshBasicMaterial color="#ddd6fe" transparent opacity={0.9} />
            </mesh>
            <mesh position={[0, 0.74, 0]} rotation={[-0.72, 0.4, 0.5]}>
              <torusGeometry args={[0.72, 0.022, 12, 56]} />
              <meshBasicMaterial color="#f5b7d1" transparent opacity={0.85} />
            </mesh>
            <mesh position={[0, 0.98, 0]}>
              <octahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color="#fff1f2" emissive="#f5b7d1" emissiveIntensity={1.8} />
            </mesh>
          </>
        )}

        {destination.id === 'birthday-garden' && (
          <>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.56, 0.62, 0.34, 24]} />
              <meshStandardMaterial color="#e9d5ff" emissive="#c4b5fd" emissiveIntensity={0.4} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <cylinderGeometry args={[0.38, 0.42, 0.26, 24]} />
              <meshStandardMaterial color="#f8fafc" emissive="#f5b7d1" emissiveIntensity={0.48} />
            </mesh>
            {[-0.14, 0, 0.14].map((cx, ci) => (
              <group key={ci} position={[cx, 0.64, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.025, 0.025, 0.18, 8]} />
                  <meshStandardMaterial color="#f8fafc" />
                </mesh>
                <mesh position={[0, 0.13, 0]}>
                  <sphereGeometry args={[0.055, 10, 10]} />
                  <meshBasicMaterial color="#fde68a" />
                </mesh>
              </group>
            ))}
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const a = (idx / 6) * Math.PI * 2;
              return (
                <mesh key={idx} position={[Math.cos(a) * 0.98, 0.1, Math.sin(a) * 0.98]}>
                  <dodecahedronGeometry args={[0.13, 0]} />
                  <meshStandardMaterial
                    color="#f5b7d1"
                    emissive="#f5b7d1"
                    emissiveIntensity={1.1}
                  />
                </mesh>
              );
            })}
          </>
        )}

        {destination.id === 'dream-room' && (
          <>
            <mesh position={[0, 0.38, 0]}>
              <boxGeometry args={[0.84, 0.68, 0.84]} />
              <meshStandardMaterial
                color="#1c2754"
                emissive="#a78bfa"
                emissiveIntensity={0.65}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
            <mesh position={[0, 0.92, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[0.74, 0.48, 4]} />
              <meshStandardMaterial
                color="#3b4d9b"
                emissive="#818cf8"
                emissiveIntensity={0.45}
                metalness={0.5}
              />
            </mesh>
            {[0, 1].map((eIdx) => (
              <Float key={eIdx} speed={2.2 + eIdx * 0.5} floatIntensity={0.35}>
                <mesh
                  position={[eIdx === 0 ? 0.92 : -0.88, 0.62 + eIdx * 0.2, 0.25]}
                  rotation={[0.25, eIdx === 0 ? 0.5 : -0.6, 0.15]}
                >
                  <boxGeometry args={[0.34, 0.22, 0.04]} />
                  <meshStandardMaterial color="#f8fafc" emissive="#ddd6fe" emissiveIntensity={0.9} />
                </mesh>
              </Float>
            ))}
          </>
        )}

        {destination.id === 'our-tomorrow' && (
          <>
            <mesh position={[0, 0.68, 0]}>
              <torusGeometry args={[1.02, 0.055, 16, 56, Math.PI]} />
              <meshStandardMaterial
                color="#e2e8f0"
                emissive="#ddd6fe"
                emissiveIntensity={1.0}
                metalness={0.7}
                roughness={0.18}
              />
            </mesh>
            <Float speed={1.5} floatIntensity={0.24}>
              <mesh position={[0, 0.72, 0]}>
                <icosahedronGeometry args={[0.4, 1]} />
                <meshStandardMaterial
                  color="#fff1f2"
                  emissive="#f5b7d1"
                  emissiveIntensity={1.65}
                  roughness={0.12}
                />
              </mesh>
            </Float>
          </>
        )}
      </group>

      {showLabels && (
        <Html
          position={[0, isFinal ? 2.25 : 2.0, 0]}
          center
          distanceFactor={15}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(destination);
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              padding: '7px 16px',
              borderRadius: '999px',
              border: hovered
                ? '1px solid rgba(248, 250, 252, 0.78)'
                : '1px solid rgba(196, 181, 253, 0.36)',
              background: hovered
                ? 'rgba(18, 32, 74, 0.92)'
                : 'rgba(7, 13, 34, 0.74)',
              backdropFilter: 'blur(12px)',
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
              boxShadow: hovered
                ? `0 0 28px ${destination.accentColor}88`
                : '0 8px 24px rgba(3, 6, 18, 0.6)',
              transform: hovered ? 'translateY(-4px) scale(1.06)' : 'none',
              transition: 'all 220ms ease',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.05rem',
                fontWeight: 500,
                letterSpacing: '0.02em',
              }}
            >
              {destination.name}
            </span>
            {hovered && (
              <span
                style={{
                  fontSize: '0.68rem',
                  color: '#DDD6FE',
                  letterSpacing: '0.04em',
                }}
              >
                Fly to destination →
              </span>
            )}
          </button>
        </Html>
      )}
    </group>
  );
}
