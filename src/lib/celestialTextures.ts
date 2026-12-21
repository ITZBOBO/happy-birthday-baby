import * as THREE from 'three';

/**
 * Generates crisp procedural Three.js textures on offscreen canvases so the
 * 3D universe loads instantaneously with zero external image/model downloads.
 */

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(236, 233, 254, 0.85)');
    grad.addColorStop(0.55, 'rgba(147, 197, 253, 0.25)');
    grad.addColorStop(1, 'rgba(7, 13, 34, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createNebulaCloudTexture(innerRgba: string, midRgba: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
    grad.addColorStop(0, innerRgba);
    grad.addColorStop(0.45, midRgba);
    grad.addColorStop(1, 'rgba(4, 7, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createCelestialNameTexture(name: string, subtitle: string): THREE.CanvasTexture {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    // Soft starlight aura behind the name
    const glow = ctx.createRadialGradient(width / 2, height / 2, 12, width / 2, height / 2, 340);
    glow.addColorStop(0, 'rgba(196, 181, 253, 0.22)');
    glow.addColorStop(0.55, 'rgba(59, 130, 246, 0.08)');
    glow.addColorStop(1, 'rgba(4, 7, 20, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Subtle eyebrow
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(221, 214, 254, 0.72)';
    ctx.fillText(subtitle.toUpperCase(), width / 2, 66);

    // Recipient name in luminous editorial serif
    ctx.font = 'italic 500 84px "Cormorant Garamond", Georgia, serif';
    ctx.shadowColor = 'rgba(196, 181, 253, 0.72)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText(name, width / 2, 146);

    // Delicate silver starlight underline
    ctx.shadowBlur = 10;
    const lineGrad = ctx.createLinearGradient(width * 0.25, 0, width * 0.75, 0);
    lineGrad.addColorStop(0, 'rgba(196, 181, 253, 0)');
    lineGrad.addColorStop(0.35, 'rgba(196, 181, 253, 0.65)');
    lineGrad.addColorStop(0.5, 'rgba(248, 250, 252, 0.92)');
    lineGrad.addColorStop(0.65, 'rgba(245, 183, 209, 0.65)');
    lineGrad.addColorStop(1, 'rgba(196, 181, 253, 0)');
    ctx.fillStyle = lineGrad;
    ctx.fillRect(width * 0.25, 202, width * 0.5, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
