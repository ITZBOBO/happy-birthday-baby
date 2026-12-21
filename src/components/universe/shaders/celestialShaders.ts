import * as THREE from 'three';

/**
 * Custom GLSL shaders crafted for "A World Made For You":
 * 1. Twinkling Bokeh Starfield (per-star phase, scale, color, soft glow halo)
 * 2. Volumetric Aurora / Nebula Ribbon (flowing celestial silk in midnight-sapphire & lavender)
 * 3. Atmospheric Fresnel Glow Shell (celestial rim light around planets, orbs & cores)
 * 4. Animated Candle Flame Shader (organic flickering warm gold-blush teardrop)
 */

export function createTwinklingStarMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2) },
      uWarp: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uWarp;

      attribute float aScale;
      attribute float aPhase;
      attribute vec3 aColor;

      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec3 pos = position;

        // Subtle forward warp stretch during portal transitions
        pos.z += uWarp * 14.0 * fract(aPhase + uTime * 0.65);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float twinkle = 0.6 + 0.4 * sin(uTime * (1.2 + fract(aPhase) * 2.2) + aPhase * 6.2831);
        vTwinkle = twinkle;
        vColor = aColor;

        float pointSize = aScale * (1.0 + uWarp * 1.4) * uPixelRatio * (180.0 / max(-mvPosition.z, 1.0));
        gl_PointSize = clamp(pointSize, 1.5, 42.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vTwinkle;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        // Crisp star core + airy bokeh halo + delicate 4-point sparkle
        float core = exp(-d * d * 28.0);
        float halo = pow(max(0.0, 1.0 - d * 2.0), 2.2) * 0.55;
        float rays = exp(-abs(uv.x) * 22.0) * exp(-abs(uv.y) * 5.0) * 0.35
                   + exp(-abs(uv.y) * 22.0) * exp(-abs(uv.x) * 5.0) * 0.35;

        float intensity = (core + halo + rays * 0.65) * vTwinkle;
        gl_FragColor = vec4(vColor * (1.1 + core * 0.5), clamp(intensity, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createAuroraRibbonMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.38 },
      uColorA: { value: new THREE.Color('#1d4ed8') },
      uColorB: { value: new THREE.Color('#a78bfa') },
      uColorC: { value: new THREE.Color('#f5b7d1') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vWave;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(uv.x * 8.0 + uTime * 0.45) * 0.65
                   + cos(uv.x * 14.0 - uTime * 0.3) * 0.3;
        pos.y += wave;
        pos.z += cos(uv.x * 6.0 + uTime * 0.35) * 0.5;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform vec3 uColorC;

      varying vec2 vUv;
      varying float vWave;

      void main() {
        float edgeFadeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float edgeFadeY = smoothstep(0.0, 0.42, vUv.y) * smoothstep(1.0, 0.58, vUv.y);

        float shimmer = 0.55 + 0.45 * sin(vUv.x * 18.0 - uTime * 0.8 + vWave * 2.0);
        float ribbonBands = 0.6 + 0.4 * sin(vUv.y * 12.0 + uTime * 0.5);

        vec3 col = mix(uColorA, uColorB, smoothstep(0.15, 0.72, vUv.x + 0.15 * sin(uTime * 0.25)));
        col = mix(col, uColorC, pow(shimmer, 3.0) * 0.42);

        float alpha = edgeFadeX * edgeFadeY * shimmer * ribbonBands * uOpacity;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createFresnelAtmosphereMaterial(
  colorHex: string,
  intensity = 1.1
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;

      varying vec3 vNormal;
      varying vec3 vViewDir;

      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), 2.8);
        gl_FragColor = vec4(uColor * uIntensity, fresnel * 0.85);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

export function createCandleFlameMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPhase: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uPhase;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float sway = sin(uTime * 8.5 + uPhase) * 0.04 * uv.y;
        float flutter = cos(uTime * 13.0 + uPhase * 2.0) * 0.025 * uv.y;
        pos.x += sway;
        pos.z += flutter;
        pos.y *= 1.0 + sin(uTime * 11.0 + uPhase) * 0.08 * uv.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vec3 bottomCol = vec3(0.45, 0.55, 1.0);
        vec3 midCol = vec3(1.0, 0.72, 0.35);
        vec3 tipCol = vec3(1.0, 0.98, 0.88);

        vec3 col = mix(bottomCol, midCol, smoothstep(0.0, 0.38, vUv.y));
        col = mix(col, tipCol, smoothstep(0.32, 0.78, vUv.y));

        float alpha = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
        gl_FragColor = vec4(col * 1.45, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
