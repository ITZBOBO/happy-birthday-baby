import * as THREE from 'three';

/**
 * Lightweight, cached Procedural PBR Texture Generator (Albedo + Bump Maps).
 * Uses compact 128px / 256px textures with global caching so generation takes
 * only a few milliseconds once and uses minimal GPU VRAM for silky 60fps.
 */

function hash2(x: number, y: number, seed: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2D(x: number, y: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const a = hash2(xi, yi, seed);
  const b = hash2(xi + 1, yi, seed);
  const c = hash2(xi, yi + 1, seed);
  const d = hash2(xi + 1, yi + 1, seed);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

export function fbm2D(x: number, y: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += smoothNoise2D(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

export interface PBRTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const pbrCache = new Map<string, PBRTextureSet>();
const singleCache = new Map<string, THREE.CanvasTexture>();

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function getRockPBRTextures(seed = 101): PBRTextureSet {
  const key = `rock:${seed}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const size = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 5;
      const v = (y / size) * 5;
      const base = fbm2D(u, v, seed, 3);
      const strata = Math.sin(v * 6.0 + base * 3.8) * 0.5 + 0.5;
      const h = Math.min(1, Math.max(0, base * 0.65 + strata * 0.35));

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.floor(24 + h * 42);
      aImg.data[idx + 1] = Math.floor(34 + h * 50);
      aImg.data[idx + 2] = Math.floor(64 + h * 64);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(h * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 2, 2),
    bumpMap: finalizeTexture(bCanvas, false, 2, 2),
  };
  pbrCache.set(key, set);
  return set;
}

export function getGrassPBRTextures(seed = 202): PBRTextureSet {
  const key = `grass:${seed}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const size = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 7;
      const v = (y / size) * 7;
      const patch = fbm2D(u, v, seed, 3);
      const blade = fbm2D(u * 3.8, v * 3.8, seed + 51, 2);
      const h = patch * 0.65 + blade * 0.35;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.floor(18 + h * 42);
      aImg.data[idx + 1] = Math.floor(54 + h * 70);
      aImg.data[idx + 2] = Math.floor(72 + h * 64);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(blade * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 3, 3),
    bumpMap: finalizeTexture(bCanvas, false, 3, 3),
  };
  pbrCache.set(key, set);
  return set;
}

export function getBarkPBRTextures(seed = 303): PBRTextureSet {
  const key = `bark:${seed}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const size = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 12;
      const v = (y / size) * 3;
      const furrow = fbm2D(u, v, seed, 3);
      const grain = Math.sin(u * 4.8 + furrow * 4.5) * 0.5 + 0.5;
      const h = furrow * 0.55 + grain * 0.45;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.floor(42 + h * 42);
      aImg.data[idx + 1] = Math.floor(34 + h * 36);
      aImg.data[idx + 2] = Math.floor(54 + h * 44);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(h * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 1, 2),
    bumpMap: finalizeTexture(bCanvas, false, 1, 2),
  };
  pbrCache.set(key, set);
  return set;
}

export function getStonePBRTextures(seed = 404): PBRTextureSet {
  const key = `stone:${seed}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const size = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = size;
  aCanvas.height = bCanvas.height = size;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const bImg = bCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 6;
      const v = (y / size) * 6;
      const n = fbm2D(u, v, seed, 3);
      const vein = Math.abs(Math.sin(u * 2.0 + v * 1.4 + n * 4.0));
      const h = n * 0.72 + vein * 0.28;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.floor(118 + h * 72);
      aImg.data[idx + 1] = Math.floor(128 + h * 74);
      aImg.data[idx + 2] = Math.floor(166 + h * 68);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(h * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bCanvas, false, 1, 1),
  };
  pbrCache.set(key, set);
  return set;
}

export function getGasGiantTextures(
  palette: [string, string, string, string],
  seed = 505
): PBRTextureSet {
  const key = `gas:${seed}:${palette.join(',')}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const width = 256;
  const height = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = width;
  aCanvas.height = bCanvas.height = height;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);

  const colors = palette.map((hex) => new THREE.Color(hex));

  for (let y = 0; y < height; y++) {
    const lat = y / height;
    for (let x = 0; x < width; x++) {
      const lon = x / width;
      const angle = lon * Math.PI * 2;
      const sx = Math.cos(angle) * 2.0 + 4;
      const sz = Math.sin(angle) * 2.0 + 4;
      const swirl = fbm2D(sx + lat * 1.4, sz + lat * 6.5, seed, 3);
      const bandCoord = lat * 10.0 + swirl * 2.2;
      const bandVal = Math.sin(bandCoord * Math.PI) * 0.5 + 0.5;
      const blend = Math.min(0.999, Math.max(0, bandVal * 0.78 + swirl * 0.22));

      const scaled = blend * (colors.length - 1);
      const cIdx = Math.floor(scaled);
      const frac = scaled - cIdx;
      const cA = colors[cIdx];
      const cB = colors[Math.min(colors.length - 1, cIdx + 1)];

      const idx = (y * width + x) * 4;
      aImg.data[idx] = Math.floor((cA.r * (1 - frac) + cB.r * frac) * 255);
      aImg.data[idx + 1] = Math.floor((cA.g * (1 - frac) + cB.g * frac) * 255);
      aImg.data[idx + 2] = Math.floor((cA.b * (1 - frac) + cB.b * frac) * 255);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(blend * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bCanvas, false, 1, 1),
  };
  pbrCache.set(key, set);
  return set;
}

export function getCrateredMoonTextures(seed = 606): PBRTextureSet {
  const key = `moon:${seed}`;
  const cached = pbrCache.get(key);
  if (cached) return cached;

  const width = 256;
  const height = 128;
  const aCanvas = document.createElement('canvas');
  const bCanvas = document.createElement('canvas');
  aCanvas.width = bCanvas.width = width;
  aCanvas.height = bCanvas.height = height;

  const aCtx = aCanvas.getContext('2d')!;
  const bCtx = bCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);

  const craters = Array.from({ length: 18 }, (_, i) => ({
    u: hash2(i, 1, seed),
    v: 0.16 + hash2(i, 2, seed) * 0.68,
    r: 0.032 + hash2(i, 3, seed) * 0.068,
  }));

  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const angle = u * Math.PI * 2;
      const maria = fbm2D(Math.cos(angle) * 2 + 3, v * 4 + Math.sin(angle) * 2, seed, 3);

      let craterH = 0;
      for (const c of craters) {
        let du = Math.abs(u - c.u);
        if (du > 0.5) du = 1 - du;
        const dv = (v - c.v) * 0.6;
        const d = Math.hypot(du, dv) / c.r;
        if (d < 1.3) {
          if (d < 0.78) {
            craterH -= (1 - (d / 0.78) * (d / 0.78)) * 0.34;
          } else {
            craterH += Math.max(0, 1 - Math.abs(d - 1.0) / 0.3) * 0.18;
          }
        }
      }

      const h = Math.min(1, Math.max(0, maria * 0.6 + 0.25 + craterH));
      const idx = (y * width + x) * 4;
      aImg.data[idx] = Math.floor(124 + h * 104);
      aImg.data[idx + 1] = Math.floor(132 + h * 100);
      aImg.data[idx + 2] = Math.floor(168 + h * 78);
      aImg.data[idx + 3] = 255;

      const bh = Math.floor(h * 255);
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bh;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const set: PBRTextureSet = {
    map: finalizeTexture(aCanvas, true, 1, 1),
    bumpMap: finalizeTexture(bCanvas, false, 1, 1),
  };
  pbrCache.set(key, set);
  return set;
}

export function getPlanetaryRingTexture(): THREE.CanvasTexture {
  const cached = singleCache.get('ring');
  if (cached) return cached;

  const width = 256;
  const height = 8;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  for (let x = 0; x < width; x++) {
    const t = x / (width - 1);
    const edgeFade = Math.sin(t * Math.PI);
    const fineRings = 0.58 + 0.25 * Math.sin(t * 64) + 0.15 * Math.cos(t * 140);
    const cassiniGap = t > 0.55 && t < 0.63 ? 0.12 : 1;
    const alpha = Math.min(0.8, Math.max(0, edgeFade * fineRings * cassiniGap * 0.78));

    const r = Math.floor(175 + t * 50);
    const g = Math.floor(182 + Math.sin(t * 8) * 24);
    const b = Math.floor(236 + (1 - t) * 16);

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  singleCache.set('ring', tex);
  return tex;
}

/**
 * Lightweight zero-postprocessing radial halo sprite for subtle warm lantern
 * and crystal glow without expensive fullscreen Bloom render passes.
 */
export function getSoftGlowSpriteTexture(innerHex: string, midRgba: string): THREE.CanvasTexture {
  const key = `glow:${innerHex}:${midRgba}`;
  const cached = singleCache.get(key);
  if (cached) return cached;

  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.35, midRgba);
  grad.addColorStop(1, 'rgba(4, 7, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  singleCache.set(key, tex);
  return tex;
}
