import * as THREE from 'three';
import { fbm2D } from './pbrTextures';

/**
 * Organic 3D Floating Island Terrain & Craggy Underside Geometry Builders
 * + Animated Flowing Waterfall Shader Material.
 *
 * Replaces flat discs and basic cones with genuine heightmap-sculpted terrain,
 * carved riverbeds, layered craggy rock cliffs, and flowing luminous water.
 */

/**
 * Evaluates Memory Island's hilltop terrain height at local (x, z).
 * Used both to construct the terrain mesh AND to snap trees, grass, stones,
 * lanterns, and pavilion pillars cleanly onto the ground without floating!
 */
export function sampleMemoryTerrainHeight(x: number, z: number, radius = 3.6): number {
  const r = Math.hypot(x, z);
  const normR = Math.min(1, r / radius);

  // Soft domed plateau tapering cleanly to cliff rim
  const dome = Math.pow(Math.max(0, 1 - normR * normR), 0.55) * 0.72;
  const rollingHills = (fbm2D(x * 0.58 + 7, z * 0.58 + 11, 412, 4) - 0.48) * 0.45 * (1 - normR * 0.55);

  // Slight elevated terrace around the rear pavilion (x ~ 0, z ~ -0.75)
  const pavilionDist = Math.hypot(x, z + 0.75);
  const pavilionPad = Math.exp(-pavilionDist * pavilionDist * 0.55) * 0.22;

  // Carved spring pool (x ~ -1.35, z ~ -0.35) & curved stream flowing to front-left cliff (x ~ -1.55, z ~ 2.95)
  const pondDist = Math.hypot(x + 1.35, z + 0.35);
  const pondCarve = Math.exp(-pondDist * pondDist * 1.4) * 0.42;

  // Stream centerline xStream(z) running from z = -0.35 to z = radius
  let streamCarve = 0;
  if (z > -0.55 && z < radius + 0.2) {
    const streamX = -1.35 - Math.sin((z + 0.35) * 0.75) * 0.35;
    const distToStream = Math.abs(x - streamX);
    streamCarve = Math.exp(-distToStream * distToStream * 4.2) * 0.32;
  }

  return dome + rollingHills + pavilionPad - Math.max(pondCarve, streamCarve);
}

/**
 * Builds the top grassy terrain cap mesh with per-vertex organic elevation and
 * smooth cliff-edge overlap onto the rocky crag below.
 */
export function buildMemoryGrassCapGeometry(radius = 3.6): THREE.BufferGeometry {
  const radialSegs = 48;
  const ringSegs = 24;
  const geom = new THREE.PlaneGeometry(radius * 2, radius * 2, radialSegs, radialSegs);
  geom.rotateX(-Math.PI / 2);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const gx = pos.getX(i);
    const gz = pos.getZ(i);

    // Map square grid smoothly onto organic wavy circular island silhouette
    const sx = gx / radius;
    const sz = gz / radius;
    const cx = sx * Math.sqrt(Math.max(0, 1 - (sz * sz) / 2)) * radius;
    const cz = sz * Math.sqrt(Math.max(0, 1 - (sx * sx) / 2)) * radius;

    const angle = Math.atan2(cz, cx);
    const organicEdge =
      1 +
      0.09 * Math.sin(angle * 3 + 0.6) +
      0.06 * Math.cos(angle * 5 - 0.8) +
      0.03 * Math.sin(angle * 7 + 1.4);

    const x = cx * organicEdge;
    const z = cz * organicEdge;
    const r = Math.hypot(x, z);
    const edgeDrop = r > radius * 0.86 ? -Math.pow((r - radius * 0.86) / (radius * 0.22), 2) * 0.28 : 0;
    const y = sampleMemoryTerrainHeight(x, z, radius) + edgeDrop;

    pos.setXYZ(i, x, y, z);
  }

  // Keep ringSegs used cleanly for future LOD extensions
  void ringSegs;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a genuinely craggy, stratified floating rocky cliff base tapering to
 * asymmetric rocky spires underneath (far richer than a smooth cone!).
 */
export function buildCraggyIslandRockGeometry(radius = 3.65, depth = 4.2): THREE.BufferGeometry {
  const radialSegments = 44;
  const heightSegments = 22;
  const geom = new THREE.CylinderGeometry(radius, 0.08, depth, radialSegments, heightSegments, false);
  geom.translate(0, -depth / 2 + 0.12, 0);

  const pos = geom.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const r = Math.hypot(x, z);
    if (r < 0.001) {
      // Bottom spire apex
      pos.setY(i, y - 0.45);
      continue;
    }

    const angle = Math.atan2(z, x);
    // t = 0 at cliff rim, t = 1 at bottom tip
    const t = Math.min(1, Math.max(0, (0.12 - y) / depth));

    // Match top rim silhouette to grass cap
    const rimWave =
      1 +
      0.09 * Math.sin(angle * 3 + 0.6) +
      0.06 * Math.cos(angle * 5 - 0.8) +
      0.03 * Math.sin(angle * 7 + 1.4);

    // Non-linear rocky tapering with jutting stratified cliff ledges
    const taperProfile = Math.pow(1 - t, 0.72);
    const strataLedge = Math.sin(t * 22.0 + Math.sin(angle * 3) * 1.2) * 0.075 * (1 - t * 0.4);
    const cragNoise = (fbm2D(Math.cos(angle) * 2.4 + 5, Math.sin(angle) * 2.4 + t * 5.2, 811, 4) - 0.46) * 0.46;

    const targetR = Math.max(0.05, radius * rimWave * taperProfile * (1 + strataLedge + cragNoise * (0.25 + t * 0.75)));
    const nx = (x / r) * targetR;
    const nz = (z / r) * targetR;

    // Slight asymmetric drift toward the rocky root spine underneath
    const spineOffsetX = Math.sin(t * Math.PI) * 0.32;
    const spineOffsetZ = Math.cos(t * Math.PI * 0.7) * 0.18 - 0.12;

    // Match top rim vertices smoothly to terrain edge
    const ny = t < 0.04 ? sampleMemoryTerrainHeight(nx, nz, radius) - 0.08 : y;

    pos.setXYZ(i, nx + spineOffsetX * t, ny, nz + spineOffsetZ * t);
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Animated GLSL shader for a luminous moonlit waterfall cascading off the
 * floating island into deep space, with scrolling silver foam & starlight shimmer.
 */
export function createWaterfallShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorDeep: { value: new THREE.Color('#2563eb') },
      uColorShallow: { value: new THREE.Color('#93c5fd') },
      uColorFoam: { value: new THREE.Color('#f8fafc') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float ripple = sin(uv.y * 18.0 + uTime * 5.2 + uv.x * 8.0) * 0.035;
        pos.z += ripple * (1.0 - uv.y * 0.5);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColorDeep;
      uniform vec3 uColorShallow;
      uniform vec3 uColorFoam;

      varying vec2 vUv;

      void main() {
        // Scroll downward along vUv.y
        float flowY = vUv.y * 4.5 + uTime * 1.45;
        float streak1 = sin(vUv.x * 26.0 + sin(flowY * 2.2) * 1.4) * 0.5 + 0.5;
        float streak2 = cos(vUv.x * 42.0 - flowY * 3.1) * 0.5 + 0.5;
        float foam = smoothstep(0.62, 0.96, streak1 * 0.65 + streak2 * 0.35);

        // Extra bright froth at the cliff crest (top) and mist fade as water dissolves into space (bottom)
        float crestFoam = smoothstep(0.76, 1.0, vUv.y) * 0.85;
        float mistFade = smoothstep(0.0, 0.32, vUv.y);
        float sideFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);

        vec3 waterCol = mix(uColorDeep, uColorShallow, 0.45 + streak1 * 0.45);
        vec3 finalCol = mix(waterCol, uColorFoam, clamp(foam * 0.68 + crestFoam, 0.0, 1.0));

        float alpha = sideFade * mistFade * (0.58 + foam * 0.34 + crestFoam * 0.3);
        gl_FragColor = vec4(finalCol * 1.15, clamp(alpha, 0.0, 0.92));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Animated reflective spring-pool & stream water surface shader.
 */
export function createPoolWaterShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;
        pos.z += sin(uv.x * 16.0 + uTime * 2.4) * cos(uv.y * 14.0 - uTime * 1.8) * 0.014;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        float w1 = sin(vUv.x * 18.0 + uTime * 2.2) * cos(vUv.y * 18.0 - uTime * 2.6);
        float glint = smoothstep(0.62, 0.95, w1 * 0.5 + 0.5);
        vec3 base = mix(vec3(0.11, 0.28, 0.66), vec3(0.42, 0.68, 0.98), 0.45 + w1 * 0.25);
        vec3 col = mix(base, vec3(0.96, 0.98, 1.0), glint * 0.72);
        gl_FragColor = vec4(col * 1.12, 0.84);
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}
