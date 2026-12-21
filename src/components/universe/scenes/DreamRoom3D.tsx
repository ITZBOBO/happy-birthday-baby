'use client';

import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { DreamLetter, MusicBoxItem } from '@/config/content.types';
import { isConditionUnlocked, useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { audioManager, useAudioSnapshot } from '@/lib/audioManager';
import { checkMediaAvailability } from '@/lib/mediaAvailability';

function FloatingEnvelope3D({
  letter,
  position,
  rotationY,
  unlocked,
  opened,
  onSelect,
}: {
  letter: DreamLetter;
  position: [number, number, number];
  rotationY: number;
  unlocked: boolean;
  opened: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const lockRingRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (lockRingRef.current) lockRingRef.current.rotation.z += delta * 1.1;
    if (groupRef.current) {
      const target = hovered ? 1.12 : 1;
      const next = THREE.MathUtils.lerp(groupRef.current.scale.x, target, 0.12);
      groupRef.current.scale.setScalar(next);
    }
  });

  return (
    <Float speed={1.7} floatIntensity={0.28} rotationIntensity={0.08}>
      <group
        ref={groupRef}
        position={position}
        rotation={[0.08, rotationY, 0]}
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
        {/* Envelope body */}
        <mesh>
          <boxGeometry args={[1.65, 1.08, 0.08]} />
          <meshStandardMaterial
            color={opened ? '#e2e8f0' : '#ede9fe'}
            emissive={unlocked ? '#818cf8' : '#475569'}
            emissiveIntensity={hovered ? 0.65 : 0.25}
            roughness={0.35}
          />
        </mesh>

        {/* Triangular flap accent */}
        <mesh position={[0, 0.18, 0.048]} rotation={[0, 0, Math.PI]}>
          <coneGeometry args={[0.78, 0.56, 3]} />
          <meshStandardMaterial color="#ddd6fe" emissive="#a78bfa" emissiveIntensity={0.22} />
        </mesh>

        {/* Sculpted wax seal medallion */}
        <mesh position={[0, -0.02, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.18, 0.06, 20]} />
          <meshStandardMaterial
            color={unlocked ? '#f5b7d1' : '#94a3b8'}
            emissive={unlocked ? '#ec4899' : '#475569'}
            emissiveIntensity={hovered ? 1.3 : 0.7}
          />
        </mesh>

        {!unlocked && (
          <mesh ref={lockRingRef} position={[0, -0.02, 0.16]}>
            <torusGeometry args={[0.3, 0.02, 10, 32]} />
            <meshBasicMaterial color="#fde68a" transparent opacity={0.9} />
          </mesh>
        )}

        <Html position={[0, -0.82, 0]} center distanceFactor={10}>
          <div
            style={{
              padding: '3px 10px',
              borderRadius: '999px',
              background: 'rgba(7, 13, 34, 0.85)',
              border: hovered
                ? '1px solid rgba(245, 183, 209, 0.65)'
                : '1px solid rgba(196, 181, 253, 0.3)',
              color: '#f8fafc',
              fontSize: '0.73rem',
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {letter.envelopeTitle} {!unlocked ? '🔒' : opened ? '✓' : ''}
          </div>
        </Html>
      </group>
    </Float>
  );
}

function CelestialMusicBox3D({
  box,
  position,
  unlocked,
  isPlaying,
  onToggle,
}: {
  box: MusicBoxItem;
  position: [number, number, number];
  unlocked: boolean;
  isPlaying: boolean;
  onToggle: () => void;
}) {
  const discRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (discRef.current) {
      discRef.current.rotation.y += delta * (isPlaying ? 1.85 : 0.15);
    }
  });

  return (
    <group
      position={position}
      scale={hovered ? 1.08 : 1}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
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
      {/* Ornate midnight velvet music box base */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[1.15, 0.44, 1.15]} />
        <meshStandardMaterial
          color="#1e2959"
          emissive={isPlaying ? '#a78bfa' : '#312e81'}
          emissiveIntensity={isPlaying ? 0.85 : 0.35}
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>

      {/* Spinning starlight gear & crystal chime */}
      <group ref={discRef} position={[0, 0.52, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.42, 0.026, 10, 32]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#fde68a"
            emissiveIntensity={isPlaying ? 1.4 : 0.45}
            metalness={0.8}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <octahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={isPlaying ? '#f5b7d1' : '#93c5fd'}
            emissiveIntensity={isPlaying ? 1.8 : 0.65}
          />
        </mesh>
      </group>

      <Html position={[0, -0.35, 0]} center distanceFactor={10}>
        <div
          style={{
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'rgba(7, 13, 34, 0.85)',
            border: '1px solid rgba(196, 181, 253, 0.35)',
            color: '#f8fafc',
            fontSize: '0.72rem',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {box.title} {isPlaying ? '♪ Playing' : !unlocked ? '🔒' : '· Wind'}
        </div>
      </Html>
    </group>
  );
}

function FireflyKeepsakeJar3D({
  position,
  found,
  taps,
  onTap,
}: {
  position: [number, number, number];
  found: boolean;
  taps: number;
  onTap: () => void;
}) {
  const fliesRef = useRef<THREE.Group | null>(null);
  const lidRef = useRef<THREE.Mesh | null>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (fliesRef.current) {
      fliesRef.current.rotation.y += delta * (found ? 1.4 : 0.55);
      fliesRef.current.position.y = found ? 0.65 + Math.sin(t * 1.8) * 0.25 : 0.38;
    }
    if (lidRef.current) {
      const targetY = found ? 1.15 : 0.82;
      lidRef.current.position.y = THREE.MathUtils.lerp(lidRef.current.position.y, targetY, 0.08);
    }
  });

  return (
    <group
      position={position}
      scale={hovered ? 1.1 : 1}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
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
      {/* Translucent glass jar */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.76, 24]} />
        <meshPhysicalMaterial
          color="#dbeafe"
          transparent
          opacity={0.34}
          roughness={0.1}
          metalness={0.1}
        />
      </mesh>
      {/* Lid */}
      <mesh ref={lidRef} position={[0, 0.82, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.12, 20]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.25} />
      </mesh>
      {/* Orbiting glowing golden fireflies */}
      <group ref={fliesRef} position={[0, 0.38, 0]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2;
          const r = found ? 0.55 + (i % 3) * 0.22 : 0.18 + (i % 2) * 0.08;
          return (
            <mesh key={i} position={[Math.cos(a) * r, (i % 3) * 0.14 - 0.12, Math.sin(a) * r]}>
              <sphereGeometry args={[0.045, 8, 8]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>
          );
        })}
      </group>
      <pointLight position={[0, 0.45, 0]} intensity={found ? 3.2 : 1.6} distance={5} color="#fde68a" />

      <Html position={[0, -0.35, 0]} center distanceFactor={10}>
        <div
          style={{
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'rgba(7, 13, 34, 0.85)',
            border: '1px solid rgba(253, 230, 138, 0.45)',
            color: '#fde68a',
            fontSize: '0.72rem',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {found ? 'Fireflies Released ✨' : `Keepsake Jar (${taps}/3)`}
        </div>
      </Html>
    </group>
  );
}

/**
 * Live 3D Dream Room Conservatory: warm hanging starlight lanterns framing
 * interactive floating 3D envelopes, spinning celestial music boxes, and the firefly jar.
 */
export function DreamRoom3D() {
  const room = EXPERIENCE_CONTENT.dreamRoom;
  const litStars = useExperienceStore((s) => s.litStars);
  const openedLetters = useExperienceStore((s) => s.openedLetters);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const markLetterOpened = useExperienceStore((s) => s.markLetterOpened);
  const discoverSecret = useExperienceStore((s) => s.discoverSecret);
  const openDestination = useExperienceStore((s) => s.openDestination);
  const showToast = useExperienceStore((s) => s.showToast);

  const setActiveLetterId = useSceneInteractionStore((s) => s.setActiveLetterId);
  const setPendingPuzzleLetterId = useSceneInteractionStore((s) => s.setPendingPuzzleLetterId);
  const jarTaps = useSceneInteractionStore((s) => s.jarTaps);
  const tapKeepsakeJar = useSceneInteractionStore((s) => s.tapKeepsakeJar);

  const audio = useAudioSnapshot();

  const unlockState = useMemo(
    () => ({ litStars, unlockedPuzzles, discoveredSecrets }),
    [litStars, unlockedPuzzles, discoveredSecrets]
  );

  const keepsakeFound = discoveredSecrets.includes(room.keepsakeSecret.secretId);

  const envelopeLayout: Array<{ pos: [number, number, number]; rotY: number }> = [
    { pos: [-2.65, 1.15, -0.5], rotY: 0.28 },
    { pos: [0, 1.45, -1.15], rotY: 0 },
    { pos: [2.65, 1.15, -0.5], rotY: -0.28 },
  ];

  const handleSelectLetter = (letter: DreamLetter) => {
    const unlocked = isConditionUnlocked(letter.unlockCondition, unlockState);
    if (!unlocked) {
      if (letter.unlockCondition?.type === 'puzzle') {
        setPendingPuzzleLetterId(letter.id);
      }
      return;
    }
    setActiveLetterId(letter.id);
    markLetterOpened(letter.id);
  };

  const handleToggleMusicBox = async (box: MusicBoxItem) => {
    const unlocked = isConditionUnlocked(box.unlockCondition, unlockState);
    if (!unlocked) {
      if (box.unlockCondition?.type === 'stars-lit') {
        showToast(
          'Silver Moon Lullaby Locked',
          `${box.unlockCondition.prompt} Opening Heart Observatory…`
        );
        openDestination('heart-observatory');
      }
      return;
    }
    const id = `music-box-${box.id}`;
    if (audio.activeId === id && audio.status === 'playing') {
      audioManager.stopAll();
      return;
    }
    const hasReal = await checkMediaAvailability(box.audioSrc);
    await audioManager.playMusicBox(id, box.title, box.audioSrc, hasReal, box.fallbackMelodyKey);
  };

  const handleTapJar = () => {
    if (keepsakeFound) return;
    const taps = tapKeepsakeJar();
    if (taps >= 3) {
      discoverSecret(room.keepsakeSecret.secretId);
    }
  };

  return (
    <group position={[0, -0.35, 0]}>
      {/* Cosy floating conservatory platform */}
      <mesh position={[0, -1.5, -0.5]}>
        <cylinderGeometry args={[5.8, 4.9, 0.4, 36]} />
        <meshStandardMaterial
          color="#131e46"
          emissive="#4c1d95"
          emissiveIntensity={0.25}
          roughness={0.4}
          metalness={0.35}
        />
      </mesh>

      {/* Luminous conservatory glass arches */}
      {[-0.45, 0.45].map((rot, idx) => (
        <mesh key={idx} position={[0, -0.8, -0.5]} rotation={[0, rot, 0]}>
          <torusGeometry args={[5.1, 0.045, 12, 64, Math.PI]} />
          <meshStandardMaterial color="#ddd6fe" emissive="#818cf8" emissiveIntensity={0.65} />
        </mesh>
      ))}

      {/* Warm hanging floating lanterns */}
      {[-3.4, 3.4].map((lx, idx) => (
        <Float key={idx} speed={1.5} floatIntensity={0.2}>
          <group position={[lx, 2.55, -1.4]}>
            <mesh>
              <octahedronGeometry args={[0.26, 0]} />
              <meshBasicMaterial color="#fde68a" />
            </mesh>
            <pointLight intensity={2.6} distance={10} color="#fde68a" />
          </group>
        </Float>
      ))}

      {/* Floating 3D Wax-Sealed Envelopes */}
      {room.letters.map((letter, idx) => {
        const slot = envelopeLayout[idx] ?? { pos: [0, 1.2, -1], rotY: 0 };
        const unlocked = isConditionUnlocked(letter.unlockCondition, unlockState);
        return (
          <FloatingEnvelope3D
            key={letter.id}
            letter={letter}
            position={slot.pos}
            rotationY={slot.rotY}
            unlocked={unlocked}
            opened={openedLetters.includes(letter.id)}
            onSelect={() => handleSelectLetter(letter)}
          />
        );
      })}

      {/* Floating Celestial Shelf holding Music Boxes & Firefly Keepsake Jar */}
      <mesh position={[0, -0.95, 1.15]}>
        <boxGeometry args={[6.4, 0.16, 1.65]} />
        <meshStandardMaterial
          color="#1a2858"
          emissive="#6366f1"
          emissiveIntensity={0.22}
          roughness={0.3}
          metalness={0.45}
        />
      </mesh>

      {room.musicBoxes.map((box, idx) => {
        const unlocked = isConditionUnlocked(box.unlockCondition, unlockState);
        const isPlaying =
          audio.activeId === `music-box-${box.id}` && audio.status === 'playing';
        return (
          <CelestialMusicBox3D
            key={box.id}
            box={box}
            position={[idx === 0 ? -2.0 : 0, -0.86, 1.15]}
            unlocked={unlocked}
            isPlaying={isPlaying}
            onToggle={() => void handleToggleMusicBox(box)}
          />
        );
      })}

      <FireflyKeepsakeJar3D
        position={[2.15, -0.86, 1.15]}
        found={keepsakeFound}
        taps={jarTaps}
        onTap={handleTapJar}
      />
    </group>
  );
}
