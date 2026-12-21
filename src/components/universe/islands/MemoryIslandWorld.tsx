'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '@/config/content';
import type { MemoryItem } from '@/config/content.types';
import { isConditionUnlocked, useExperienceStore } from '@/store/useExperienceStore';
import { useSceneInteractionStore } from '@/store/useSceneInteractionStore';
import { createSeededRandom } from '@/lib/seededRandom';
import {
  getBarkPBRTextures,
  getGrassPBRTextures,
  getRockPBRTextures,
  getSoftGlowSpriteTexture,
  getStonePBRTextures,
} from '../world/pbrTextures';
import {
  buildCraggyIslandRockGeometry,
  buildMemoryGrassCapGeometry,
  createPoolWaterShaderMaterial,
  createWaterfallShaderMaterial,
  sampleMemoryTerrainHeight,
} from '../world/terrainBuilder';
import {
  computeFrameCameraFocus,
  MEMORY_FRAME_SLOTS,
} from './memoryIslandLayout';

interface MemoryIslandWorldProps {
  position: [number, number, number];
  isFocused: boolean;
  showHubLabel: boolean;
  reducedMotion: boolean;
  onEnterIsland: () => void;
}

const ISLAND_RADIUS = 3.6;

const galleryArtCache = new Map<string, THREE.CanvasTexture>();

function getGalleryArtTexture(memory: MemoryItem, unlocked: boolean): THREE.CanvasTexture {
  const key = `${memory.id}:${unlocked ? 'open' : 'locked'}`;
  const cached = galleryArtCache.get(key);
  if (cached) return cached;

  const width = 256;
  const height = 320;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const palettes: Record<string, [string, string, string]> = {
    sapphire: ['#1d4ed8', '#0a1438', '#93c5fd'],
    lavender: ['#5b21b6', '#10143b', '#ddd6fe'],
    silver: ['#475569', '#0b132b', '#e2e8f0'],
    rose: ['#831843', '#161036', '#f5b7d1'],
  };
  const [top, bottom, accent] = palettes[memory.atmosphereHue ?? 'sapphire'] ?? palettes.sapphire;

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, unlocked ? top : '#161f46');
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = unlocked ? `${accent}99` : 'rgba(196, 181, 253, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  ctx.textAlign = 'center';
  ctx.fillStyle = accent;
  ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    unlocked ? memory.dateLabel.toUpperCase() : 'SEALED MEMORY',
    width / 2,
    height * 0.54
  );

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'italic 500 22px "Cormorant Garamond", Georgia, serif';
  const words = (unlocked ? memory.title : 'Waiting for Starlight').split(' ');
  let line = '';
  let y = height * 0.65;
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > width - 48) {
      ctx.fillText(line, width / 2, y);
      line = w;
      y += 24;
    } else {
      line = candidate;
    }
  }
  if (line) ctx.fillText(line, width / 2, y);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  galleryArtCache.set(key, tex);
  return tex;
}

/**
 * Clean, graceful 3D Twilight Blossom Tree (low draw call, curved bark trunk,
 * gentle layered foliage canopy swaying calmly in the breeze).
 */
function FantasyTree3D({
  x,
  z,
  scale = 1,
  rotationY = 0,
  canopyColors,
  barkTex,
  reducedMotion,
}: {
  x: number;
  z: number;
  scale?: number;
  rotationY?: number;
  canopyColors: [string, string, string];
  barkTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  reducedMotion: boolean;
}) {
  const canopyRef = useRef<THREE.Group | null>(null);
  const groundY = sampleMemoryTerrainHeight(x, z, ISLAND_RADIUS) - 0.06;

  const trunkGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.45, 0.04),
      new THREE.Vector3(-0.04, 0.95, 0.06),
      new THREE.Vector3(0.05, 1.38, -0.02),
    ]);
    return new THREE.TubeGeometry(curve, 8, 0.1, 7, false);
  }, []);

  useEffect(() => () => trunkGeom.dispose(), [trunkGeom]);

  useFrame((state) => {
    if (!canopyRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    canopyRef.current.rotation.z = Math.sin(t * 0.75 + x * 2) * 0.032;
  });

  return (
    <group position={[x, groundY, z]} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh geometry={trunkGeom} castShadow>
        <meshStandardMaterial
          map={barkTex.map}
          bumpMap={barkTex.bumpMap}
          bumpScale={0.04}
          roughness={0.88}
        />
      </mesh>

      <group ref={canopyRef} position={[0, 1.32, 0]}>
        <mesh position={[0.04, 0.22, 0]} castShadow>
          <dodecahedronGeometry args={[0.56, 1]} />
          <meshStandardMaterial
            color={canopyColors[0]}
            emissive={canopyColors[1]}
            emissiveIntensity={0.18}
            roughness={0.76}
          />
        </mesh>
        <mesh position={[0.42, 0.02, 0.2]}>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial
            color={canopyColors[1]}
            emissive={canopyColors[2]}
            emissiveIntensity={0.22}
            roughness={0.72}
          />
        </mesh>
        <mesh position={[-0.38, 0.08, -0.18]}>
          <dodecahedronGeometry args={[0.44, 1]} />
          <meshStandardMaterial
            color={canopyColors[2]}
            emissive={canopyColors[2]}
            emissiveIntensity={0.24}
            roughness={0.7}
          />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Intimate warm-glowing iron pathway lantern with zero-cost radial halo sprite.
 */
function PathwayLantern3D({
  x,
  z,
  rotationY = 0,
  glowSprite,
}: {
  x: number;
  z: number;
  rotationY?: number;
  glowSprite: THREE.CanvasTexture;
}) {
  const groundY = sampleMemoryTerrainHeight(x, z, ISLAND_RADIUS) - 0.03;

  return (
    <group position={[x, groundY, z]} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 0.76, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
      </mesh>
      <mesh position={[0.1, 0.74, 0]} rotation={[0, 0, -Math.PI / 2.2]}>
        <cylinderGeometry args={[0.015, 0.016, 0.22, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.35} />
      </mesh>
      <group position={[0.19, 0.62, 0]}>
        <mesh>
          <cylinderGeometry args={[0.055, 0.044, 0.13, 6]} />
          <meshBasicMaterial color="#fef3c7" />
        </mesh>
        <sprite scale={[0.72, 0.72, 1]}>
          <spriteMaterial
            map={glowSprite}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>
    </group>
  );
}

/**
 * Central Carved-Stone & Silver Filigree Memory Pavilion with levitating crystal prism.
 */
function CentralMemoryPavilion3D({
  stoneTex,
  crystalGlow,
  reducedMotion,
}: {
  stoneTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
  crystalGlow: THREE.CanvasTexture;
  reducedMotion: boolean;
}) {
  const crystalRef = useRef<THREE.Mesh | null>(null);
  const baseY = sampleMemoryTerrainHeight(0, -0.75, ISLAND_RADIUS) - 0.06;

  useFrame((state, delta) => {
    if (!crystalRef.current) return;
    const t = state.clock.elapsedTime;
    crystalRef.current.rotation.y += delta * (reducedMotion ? 0.1 : 0.45);
    crystalRef.current.position.y = 1.0 + Math.sin(t * 1.4) * 0.06;
  });

  const pillars = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    return { x: Math.cos(a) * 0.92, z: Math.sin(a) * 0.92 };
  });

  return (
    <group position={[0, baseY, -0.75]}>
      {/* Stepped stone dais */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.25, 1.38, 0.22, 20]} />
        <meshStandardMaterial
          map={stoneTex.map}
          bumpMap={stoneTex.bumpMap}
          bumpScale={0.04}
          roughness={0.62}
        />
      </mesh>

      {/* Six marble columns */}
      {pillars.map((p, idx) => (
        <mesh key={idx} position={[p.x, 0.88, p.z]} castShadow>
          <cylinderGeometry args={[0.065, 0.075, 1.34, 8]} />
          <meshStandardMaterial map={stoneTex.map} roughness={0.5} />
        </mesh>
      ))}

      {/* Silver cornice & three arched cupola ribs */}
      <mesh position={[0, 1.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.93, 0.065, 10, 28]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.72} roughness={0.26} />
      </mesh>
      {[0, 1, 2].map((rIdx) => (
        <mesh key={rIdx} position={[0, 1.6, 0]} rotation={[0, (rIdx * Math.PI) / 3, 0]}>
          <torusGeometry args={[0.93, 0.03, 8, 28, Math.PI]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive="#c4b5fd"
            emissiveIntensity={0.22}
            metalness={0.8}
            roughness={0.22}
          />
        </mesh>
      ))}

      {/* Levitating crystalline Memory Core with lightweight glow halo */}
      <mesh ref={crystalRef} position={[0, 1.0, 0]}>
        <octahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#93c5fd"
          emissiveIntensity={1.15}
          roughness={0.12}
        />
      </mesh>
      <sprite position={[0, 1.02, 0]} scale={[1.35, 1.35, 1]}>
        <spriteMaterial
          map={crystalGlow}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
}

/**
 * Smooth Animated 3D Waterfall spilling gracefully off Memory Island into deep space.
 */
function IslandWaterfall3D({ reducedMotion }: { reducedMotion: boolean }) {
  const fallRef = useRef<THREE.Mesh | null>(null);
  const poolRef = useRef<THREE.Mesh | null>(null);

  const fallMat = useMemo(() => createWaterfallShaderMaterial(), []);
  const poolMat = useMemo(() => createPoolWaterShaderMaterial(), []);

  const waterfallGeom = useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.88, 5.2, 8, 20);
    const pos = geom.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = (2.6 - y) / 5.2;
      const curveOut = Math.sin(Math.min(1, t * 2.2) * (Math.PI / 2)) * 0.56 + t * 0.14;
      const widthScale = 0.78 + t * 0.42;
      pos.setX(i, pos.getX(i) * widthScale);
      pos.setZ(i, curveOut);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      fallMat.dispose();
      poolMat.dispose();
      waterfallGeom.dispose();
    };
  }, [fallMat, poolMat, waterfallGeom]);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (reducedMotion ? 0.15 : 1);
    const fMat = fallRef.current?.material as THREE.ShaderMaterial | undefined;
    const pMat = poolRef.current?.material as THREE.ShaderMaterial | undefined;
    if (fMat) fMat.uniforms.uTime.value = t;
    if (pMat) pMat.uniforms.uTime.value = t;
  });

  const pondY = sampleMemoryTerrainHeight(-1.35, -0.35, ISLAND_RADIUS) + 0.16;

  return (
    <group>
      <mesh
        ref={poolRef}
        position={[-1.35, pondY, -0.35]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={poolMat}
      >
        <circleGeometry args={[0.9, 24]} />
      </mesh>

      <mesh
        position={[-1.48, pondY - 0.1, 1.38]}
        rotation={[-Math.PI / 2 + 0.07, 0, 0.12]}
        material={poolMat}
      >
        <planeGeometry args={[0.7, 3.1, 4, 10]} />
      </mesh>

      <group position={[-1.62, -2.28, 3.05]} rotation={[0, -0.26, 0]}>
        <mesh ref={fallRef} geometry={waterfallGeom} material={fallMat} />
      </group>
    </group>
  );
}

/**
 * Instanced Cobblestone Stepping Path & Meadow Grass Tufts (just 2 draw calls total!).
 */
function InstancedPathAndMeadow({
  stoneTex,
}: {
  stoneTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture };
}) {
  const stonesRef = useRef<THREE.InstancedMesh | null>(null);
  const grassRef = useRef<THREE.InstancedMesh | null>(null);

  const { stones, grass } = useMemo(() => {
    const stoneList = Array.from({ length: 10 }, (_, i) => {
      const t = i / 9;
      const z = 2.65 - t * 2.25;
      const x = 0.65 - Math.sin(t * Math.PI * 0.85) * 0.4;
      const y = sampleMemoryTerrainHeight(x, z, ISLAND_RADIUS) + 0.025;
      return { x, y, z, rotY: i * 0.7, s: 0.26 + (i % 2) * 0.05 };
    });

    const rand = createSeededRandom(9812);
    const grassList: Array<{ x: number; y: number; z: number; rotY: number; scale: number }> = [];
    for (let i = 0; i < 90; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.7 + Math.sqrt(rand()) * (ISLAND_RADIUS * 0.78);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;

      if (Math.hypot(x, z + 0.75) < 1.52) continue;
      if (Math.hypot(x + 1.35, z + 0.35) < 1.05) continue;
      if (z > -0.4 && Math.abs(x + 1.45) < 0.7) continue;
      if (z > 0.2 && Math.abs(x - 0.55) < 0.55) continue;

      const y = sampleMemoryTerrainHeight(x, z, ISLAND_RADIUS);
      grassList.push({ x, y, z, rotY: rand() * Math.PI * 2, scale: 0.75 + rand() * 0.55 });
    }
    return { stones: stoneList, grass: grassList };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (stonesRef.current) {
      stones.forEach((st, idx) => {
        dummy.position.set(st.x, st.y, st.z);
        dummy.rotation.set(0, st.rotY, 0);
        dummy.scale.set(st.s, 0.07, st.s * 0.86);
        dummy.updateMatrix();
        stonesRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      stonesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (grassRef.current) {
      grass.forEach((g, idx) => {
        dummy.position.set(g.x, g.y + 0.08 * g.scale, g.z);
        dummy.rotation.set(0.06, g.rotY, 0.04);
        dummy.scale.setScalar(g.scale);
        dummy.updateMatrix();
        grassRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [stones, grass]);

  return (
    <group>
      <instancedMesh ref={stonesRef} args={[undefined, undefined, stones.length]} receiveShadow>
        <cylinderGeometry args={[1, 1.08, 1, 7]} />
        <meshStandardMaterial
          map={stoneTex.map}
          bumpMap={stoneTex.bumpMap}
          bumpScale={0.04}
          roughness={0.72}
        />
      </instancedMesh>

      <instancedMesh ref={grassRef} args={[undefined, undefined, grass.length]}>
        <coneGeometry args={[0.045, 0.22, 4]} />
        <meshStandardMaterial color="#1f6f68" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}

/**
 * Clean, beveled 3D Gallery Photograph Frame (just 2 meshes per frame!).
 */
function SculptedPhotoFrame3D({
  memory,
  localPos,
  localRotY,
  unlocked,
  isSelected,
  isIslandFocused,
  onSelect,
}: {
  memory: MemoryItem;
  localPos: [number, number, number];
  localRotY: number;
  unlocked: boolean;
  isSelected: boolean;
  isIslandFocused: boolean;
  onSelect: () => void;
}) {
  const frameRef = useRef<THREE.Group | null>(null);
  const [hovered, setHovered] = useState(false);
  const [loadedPhoto, setLoadedPhoto] = useState<THREE.Texture | null>(null);

  const fallbackTex = useMemo(
    () => getGalleryArtTexture(memory, unlocked),
    [memory, unlocked]
  );

  useEffect(() => {
    if (!unlocked) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      memory.imageSrc,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setLoadedPhoto(tex);
      },
      undefined,
      () => {}
    );
    return () => {
      active = false;
    };
  }, [memory.imageSrc, unlocked]);

  useEffect(() => () => loadedPhoto?.dispose(), [loadedPhoto]);

  useFrame(() => {
    if (!frameRef.current) return;
    const target = isSelected ? 1.14 : hovered ? 1.07 : 1;
    frameRef.current.scale.setScalar(THREE.MathUtils.lerp(frameRef.current.scale.x, target, 0.1));
  });

  const rimGlow = memory.tier === 'secret' ? '#f5b7d1' : unlocked ? '#93c5fd' : '#c4b5fd';

  return (
    <Float speed={1.2} floatIntensity={0.1} rotationIntensity={0.03}>
      <group
        ref={frameRef}
        position={localPos}
        rotation={[0, localRotY, 0]}
        onClick={(e) => {
          if (!isIslandFocused) return;
          e.stopPropagation();
          onSelect();
        }}
        onPointerOver={(e) => {
          if (!isIslandFocused) return;
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Sculpted beveled metallic silver-champagne frame body */}
        <mesh>
          <boxGeometry args={[1.0, 1.24, 0.08]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive={rimGlow}
            emissiveIntensity={hovered || isSelected ? 0.65 : 0.14}
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>

        {/* Photograph face */}
        <mesh position={[0, 0, 0.044]}>
          <planeGeometry args={[0.84, 1.08]} />
          <meshStandardMaterial map={loadedPhoto ?? fallbackTex} roughness={0.32} />
        </mesh>

        {isIslandFocused && hovered && (
          <Html position={[0, -0.78, 0]} center distanceFactor={7}>
            <div
              style={{
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(7, 13, 34, 0.9)',
                border: '1px solid rgba(221, 214, 254, 0.45)',
                color: '#f8fafc',
                fontSize: '0.73rem',
                whiteSpace: 'nowrap',
                pointerEvents: 'none',
              }}
            >
              {unlocked ? `${memory.title} · Focus` : 'Sealed — tap for clue'}
            </div>
          </Html>
        )}
      </group>
    </Float>
  );
}

/**
 * REFINED, HIGH-FPS 3D BENCHMARK: MEMORY ISLAND
 * Serene, uncluttered miniature fantasy island with sculpted terrain, craggy basalt cliffs,
 * 3 graceful blossom trees, instanced stepping stones & meadow grass, 2 warm glowing lanterns,
 * carved-stone Memory Pavilion, smooth animated waterfall into space, and clickable 3D frames.
 */
export function MemoryIslandWorld({
  position,
  isFocused,
  showHubLabel,
  reducedMotion,
  onEnterIsland,
}: MemoryIslandWorldProps) {
  const islandGroupRef = useRef<THREE.Group | null>(null);
  const [islandHovered, setIslandHovered] = useState(false);

  const litStars = useExperienceStore((s) => s.litStars);
  const unlockedPuzzles = useExperienceStore((s) => s.unlockedPuzzles);
  const discoveredSecrets = useExperienceStore((s) => s.discoveredSecrets);
  const markMemoryViewed = useExperienceStore((s) => s.markMemoryViewed);
  const openDestination = useExperienceStore((s) => s.openDestination);
  const showToast = useExperienceStore((s) => s.showToast);

  const selectedMemoryId = useSceneInteractionStore((s) => s.selectedMemoryId);
  const setSelectedMemoryId = useSceneInteractionStore((s) => s.setSelectedMemoryId);

  const unlockState = useMemo(
    () => ({ litStars, unlockedPuzzles, discoveredSecrets }),
    [litStars, unlockedPuzzles, discoveredSecrets]
  );

  // Cached PBR textures (instant zero-stall load)
  const grassTex = useMemo(() => getGrassPBRTextures(202), []);
  const rockTex = useMemo(() => getRockPBRTextures(101), []);
  const barkTex = useMemo(() => getBarkPBRTextures(303), []);
  const stoneTex = useMemo(() => getStonePBRTextures(404), []);
  const lanternGlow = useMemo(
    () => getSoftGlowSpriteTexture('rgba(254, 243, 199, 0.85)', 'rgba(251, 191, 36, 0.25)'),
    []
  );
  const crystalGlow = useMemo(
    () => getSoftGlowSpriteTexture('rgba(248, 250, 252, 0.85)', 'rgba(147, 197, 253, 0.24)'),
    []
  );

  const grassCapGeom = useMemo(() => buildMemoryGrassCapGeometry(ISLAND_RADIUS), []);
  const rockBaseGeom = useMemo(() => buildCraggyIslandRockGeometry(ISLAND_RADIUS + 0.04, 4.15), []);

  useEffect(() => {
    return () => {
      grassCapGeom.dispose();
      rockBaseGeom.dispose();
    };
  }, [grassCapGeom, rockBaseGeom]);

  useFrame((state) => {
    if (!islandGroupRef.current || reducedMotion) return;
    const amp = isFocused ? 0.025 : 0.14;
    islandGroupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.6) * amp;
  });

  return (
    <group
      ref={islandGroupRef}
      position={position}
      onClick={(e) => {
        if (isFocused) return;
        e.stopPropagation();
        onEnterIsland();
      }}
      onPointerOver={(e) => {
        if (isFocused) return;
        e.stopPropagation();
        setIslandHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setIslandHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Organic sculpted grassy hilltop */}
      <mesh geometry={grassCapGeom} receiveShadow>
        <meshStandardMaterial
          map={grassTex.map}
          bumpMap={grassTex.bumpMap}
          bumpScale={0.06}
          roughness={0.86}
        />
      </mesh>

      {/* Craggy stratified floating rock underside */}
      <mesh geometry={rockBaseGeom} castShadow receiveShadow>
        <meshStandardMaterial
          map={rockTex.map}
          bumpMap={rockTex.bumpMap}
          bumpScale={0.12}
          roughness={0.9}
        />
      </mesh>

      {/* Three graceful trees framing the pavilion & waterfall with breathing room */}
      <FantasyTree3D
        x={-2.3}
        z={-1.55}
        scale={1.16}
        rotationY={0.4}
        canopyColors={['#1e3a8a', '#6366f1', '#ddd6fe']}
        barkTex={barkTex}
        reducedMotion={reducedMotion}
      />
      <FantasyTree3D
        x={2.2}
        z={-1.65}
        scale={1.22}
        rotationY={2.1}
        canopyColors={['#312e81', '#8b5cf6', '#f5b7d1']}
        barkTex={barkTex}
        reducedMotion={reducedMotion}
      />
      <FantasyTree3D
        x={0.25}
        z={-2.55}
        scale={1.04}
        rotationY={3.1}
        canopyColors={['#1d357a', '#818cf8', '#e9d5ff']}
        barkTex={barkTex}
        reducedMotion={reducedMotion}
      />

      {/* Instanced cobblestone pathway & meadow grass */}
      <InstancedPathAndMeadow stoneTex={stoneTex} />

      {/* Central Carved-Stone & Silver Filigree Memory Pavilion */}
      <CentralMemoryPavilion3D
        stoneTex={stoneTex}
        crystalGlow={crystalGlow}
        reducedMotion={reducedMotion}
      />

      {/* Two warm glowing lanterns beside the stone path */}
      <PathwayLantern3D x={1.22} z={2.2} rotationY={-2.2} glowSprite={lanternGlow} />
      <PathwayLantern3D x={-0.15} z={1.3} rotationY={0.4} glowSprite={lanternGlow} />

      {/* Smooth Animated Spring Pool, Stream & Waterfall spilling into space */}
      <IslandWaterfall3D reducedMotion={reducedMotion} />

      {/* Floating 3D Framed Photographs — only detailed & interactive when close or viewing */}
      {EXPERIENCE_CONTENT.memories.map((memory, idx) => {
        const slot = MEMORY_FRAME_SLOTS[idx] ?? { pos: [0, 1.75, 2.2], rotY: 0 };
        const unlocked = isConditionUnlocked(memory.unlockCondition, unlockState);

        return (
          <SculptedPhotoFrame3D
            key={memory.id}
            memory={memory}
            localPos={slot.pos}
            localRotY={slot.rotY}
            unlocked={unlocked}
            isSelected={selectedMemoryId === memory.id}
            isIslandFocused={isFocused}
            onSelect={() => {
              if (unlocked) {
                setSelectedMemoryId(memory.id, computeFrameCameraFocus(idx));
                markMemoryViewed(memory.id);
              } else if (memory.unlockCondition?.type === 'stars-lit') {
                showToast(
                  'Sealed in Starlight',
                  `${memory.unlockCondition.prompt} Flying to Heart Observatory…`
                );
                openDestination('heart-observatory');
              } else {
                showToast(
                  'Secret Memory Frame',
                  'Find the shy silver-rose star drifting in the galaxy sky and tap it 3 times ✨'
                );
              }
            }}
          />
        );
      })}

      {/* Warm local island light only when zoomed onto Memory Island */}
      {isFocused && (
        <pointLight position={[0.4, 2.2, 1.4]} intensity={2.2} distance={9} color="#fde68a" />
      )}

      {/* Clean Floating Nameplate in Galaxy Overview */}
      {showHubLabel && !isFocused && (
        <Html position={[0, 3.45, 0]} center distanceFactor={16} zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEnterIsland();
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              padding: '6px 15px',
              borderRadius: '999px',
              border: islandHovered
                ? '1px solid rgba(248, 250, 252, 0.8)'
                : '1px solid rgba(147, 197, 253, 0.4)',
              background: islandHovered
                ? 'rgba(18, 32, 74, 0.92)'
                : 'rgba(7, 13, 34, 0.74)',
              backdropFilter: 'blur(10px)',
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
              boxShadow: islandHovered
                ? '0 0 24px rgba(147, 197, 253, 0.55)'
                : '0 6px 20px rgba(3, 6, 18, 0.55)',
              transform: islandHovered ? 'translateY(-3px) scale(1.05)' : 'none',
              transition: 'all 200ms ease',
              cursor: 'pointer',
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 500 }}>
              Memory Island
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
