"use client";

/**
 * PHASE 13Z — NaN-Safe Procedural GLSL Shader Library (three@0.170.0 compatible)
 * Guardrails:
 *  - Every fractional pow guarded with pow(max(0.0001, x), p)
 *  - Every normalize guarded with normalize(v + vec3(1e-5))
 *  - Zero per-frame allocations; mutate uniform .value directly
 */

import * as THREE from "three";

const COMMON_NOISE_GLSL = /* glsl */ `
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm3(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) {
    v += amp * vnoise(p);
    p = rot * p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}
`;

export function createAtmosphericSkyMaterial(params: {
  zenithColor: string;
  horizonColor: string;
  sunColor: string;
  sunDir: [number, number, number];
  nightFactor: number;
  cloudCover: number;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uZenithColor: { value: new THREE.Color(params.zenithColor) },
      uHorizonColor: { value: new THREE.Color(params.horizonColor) },
      uSunColor: { value: new THREE.Color(params.sunColor) },
      uSunDir: { value: new THREE.Vector3(...params.sunDir).normalize() },
      uNightFactor: { value: params.nightFactor },
      uCloudCover: { value: params.cloudCover },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uNightFactor;
      uniform float uCloudCover;
      varying vec3 vWorldDir;
      ${COMMON_NOISE_GLSL}

      void main() {
        vec3 dir = normalize(vWorldDir + vec3(1e-5));
        float h = clamp(dir.y, 0.0, 1.0);
        float grad = pow(max(0.0001, h), 0.52);
        vec3 sky = mix(uHorizonColor, uZenithColor, grad);

        // Mie horizon haze band
        float horizonGlow = pow(max(0.0001, 1.0 - h), 4.0);
        sky += uSunColor * horizonGlow * (0.28 * (1.0 - uNightFactor * 0.72));

        // Crisp restrained sun disc & soft corona
        float sunDot = max(dot(dir, normalize(uSunDir + vec3(1e-5))), 0.0);
        float corona = pow(max(0.0001, sunDot), 28.0) * 0.45;
        float disc = smoothstep(0.9975, 0.9992, sunDot) * 1.45;
        sky += uSunColor * (corona + disc) * (1.0 - uNightFactor * 0.65);

        // Drifting layered cloud strata
        if (dir.y > 0.03 && uCloudCover > 0.02) {
          vec2 cuv = dir.xz / (dir.y + 0.22) * 1.65 + vec2(uTime * 0.008, uTime * 0.004);
          float c = fbm3(cuv);
          float mask = smoothstep(0.62 - uCloudCover * 0.34, 0.88 - uCloudCover * 0.16, c);
          float fade = smoothstep(0.03, 0.24, dir.y);
          vec3 cloudCol = mix(uHorizonColor, vec3(0.98, 0.98, 1.0), 0.65 - uNightFactor * 0.5);
          sky = mix(sky, cloudCol, mask * fade * (0.45 + uCloudCover * 0.32));
        }

        // Subtle stars at twilight / night
        if (uNightFactor > 0.15 && dir.y > 0.08) {
          vec2 suv = floor(dir.xz / (dir.y + 0.2) * 140.0);
          float star = smoothstep(0.994, 0.9995, hash12(suv));
          float twinkle = 0.65 + 0.35 * sin(uTime * 2.2 + hash12(suv + 9.1) * 40.0);
          sky += vec3(0.88, 0.94, 1.0) * star * twinkle * uNightFactor * smoothstep(0.08, 0.35, dir.y);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
}

export function createBiomeTerrainMaterial(params: {
  primaryColor: string;
  secondaryColor: string;
  rockColor: string;
  noiseScale: number;
  wetness?: number;
  sunDir?: [number, number, number];
  isLunar?: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uPrimary: { value: new THREE.Color(params.primaryColor) },
      uSecondary: { value: new THREE.Color(params.secondaryColor) },
      uRock: { value: new THREE.Color(params.rockColor) },
      uNoiseScale: { value: params.noiseScale },
      uWetness: { value: params.wetness ?? 0 },
      uSunDir: { value: new THREE.Vector3(...(params.sunDir ?? [0.45, 0.78, 0.42])).normalize() },
      uIsLunar: { value: params.isLunar ? 1.0 : 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vWorldNormal = normalize(mat3(modelMatrix) * normal + vec3(1e-5));
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uPrimary;
      uniform vec3 uSecondary;
      uniform vec3 uRock;
      uniform float uNoiseScale;
      uniform float uWetness;
      uniform vec3 uSunDir;
      uniform float uIsLunar;
      varying vec3 vWorldPos;
      varying vec3 vWorldNormal;
      ${COMMON_NOISE_GLSL}

      void main() {
        vec2 p = vWorldPos.xz;
        float dist = length(cameraPosition.xz - p);
        float detailFade = 1.0 - smoothstep(45.0, 260.0, dist);

        float macro = fbm3(p * uNoiseScale);
        float meso = fbm3(p * uNoiseScale * 3.7 + vec2(12.4, 7.1));
        float micro = vnoise(p * 1.45) * detailFade;

        vec3 col = mix(uPrimary, uSecondary, smoothstep(0.28, 0.74, macro));
        float rockMask = smoothstep(0.62, 0.84, meso * 0.8 + (1.0 - vWorldNormal.y) * 0.9);
        col = mix(col, uRock, rockMask * 0.78);

        // Micro surface speckle (regolith pebbles on Moon, soil grain on Earth)
        col *= 0.86 + micro * 0.24;

        // Subtle crater rims on lunar shader
        if (uIsLunar > 0.5) {
          float rim = sin(vnoise(p * 0.085) * 18.0) * 0.5 + 0.5;
          col = mix(col, uRock * 0.72, smoothstep(0.75, 0.98, rim) * 0.3);
        }

        // Wet darkened sheen during Indian monsoon rain
        float wet = clamp(uWetness, 0.0, 1.0) * (1.0 - uIsLunar);
        col *= (1.0 - wet * 0.24);

        // Physically grounded Lambert + gentle hemisphere fill + wet specular glint
        vec3 n = normalize(vWorldNormal + vec3(1e-5));
        vec3 l = normalize(uSunDir + vec3(1e-5));
        float ndl = max(dot(n, l), 0.0);
        vec3 v = normalize(cameraPosition - vWorldPos + vec3(1e-5));
        vec3 h = normalize(l + v + vec3(1e-5));
        float spec = pow(max(0.0001, max(dot(n, h), 0.0)), mix(10.0, 46.0, wet)) * wet * 0.32;

        float amb = uIsLunar > 0.5 ? 0.24 : 0.44;
        float lit = amb + ndl * (uIsLunar > 0.5 ? 0.82 : 0.62);
        vec3 finalCol = col * lit + vec3(0.85, 0.92, 1.0) * spec;

        // Gentle distance fade toward cool neutral horizon so edges blend smoothly
        float hazeAmt = uIsLunar > 0.5 ? smoothstep(180.0, 480.0, dist) * 0.28 : smoothstep(140.0, 390.0, dist) * 0.2;
        vec3 hazeCol = uIsLunar > 0.5 ? vec3(0.03, 0.05, 0.08) : mix(uSecondary, vec3(0.72, 0.82, 0.92), 0.55);
        finalCol = mix(finalCol, hazeCol, hazeAmt);

        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });
}

export function createFresnelWaterMaterial(params: {
  shallowColor: string;
  deepColor: string;
  sunDir: [number, number, number];
  enableFoam?: boolean;
}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color(params.shallowColor) },
      uDeep: { value: new THREE.Color(params.deepColor) },
      uSunDir: { value: new THREE.Vector3(...params.sunDir).normalize() },
      uEnableFoam: { value: params.enableFoam === false ? 0.0 : 1.0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float w1 = sin(pos.x * 0.14 + uTime * 1.15) * 0.16;
        float w2 = cos(pos.y * 0.19 - uTime * 0.9) * 0.11;
        pos.z += w1 + w2;
        vWave = (w1 + w2) * 0.5 + 0.5;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform vec3 uShallow;
      uniform vec3 uDeep;
      uniform vec3 uSunDir;
      uniform float uEnableFoam;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vWave;
      ${COMMON_NOISE_GLSL}

      void main() {
        vec2 p = vWorldPos.xz * 0.16;
        float n1 = vnoise(p + vec2(uTime * 0.25, uTime * 0.12));
        float n2 = vnoise(p * 2.1 - vec2(uTime * 0.18, uTime * 0.28));
        vec3 n = normalize(vec3((n1 - 0.5) * 0.28, 1.0, (n2 - 0.5) * 0.28));

        vec3 v = normalize(cameraPosition - vWorldPos + vec3(1e-5));
        float fresnel = pow(max(0.0001, 1.0 - max(dot(n, v), 0.0)), 3.2);
        vec3 base = mix(uDeep, uShallow, clamp(0.25 + vWave * 0.45 + (1.0 - vUv.x) * 0.3, 0.0, 1.0));

        vec3 skyRefl = vec3(0.68, 0.85, 0.98);
        vec3 col = mix(base, skyRefl, fresnel * 0.58);

        vec3 l = normalize(uSunDir + vec3(1e-5));
        vec3 h = normalize(l + v + vec3(1e-5));
        float spec = pow(max(0.0001, max(dot(n, h), 0.0)), 96.0);
        col += vec3(1.0, 0.96, 0.88) * spec * 0.95;

        // Shoreline foam along edge (vUv.x near 0)
        float foam = uEnableFoam * smoothstep(0.14, 0.015, vUv.x) * smoothstep(0.32, 0.72, n1 * 0.7 + n2 * 0.45);
        col = mix(col, vec3(0.92, 0.97, 1.0), foam * 0.75);

        gl_FragColor = vec4(col, clamp(0.84 + fresnel * 0.14 + foam * 0.12, 0.0, 0.96));
      }
    `,
  });
}

export function createHologramMaterial(colorHex = "#38bdf8"): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal + vec3(1e-5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform vec3 uColor;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        float fresnel = pow(max(0.0001, 1.0 - abs(dot(normalize(vNormalV + vec3(1e-5)), normalize(vViewPos + vec3(1e-5))))), 2.2);
        float scan = 0.55 + 0.45 * sin(vUv.y * 85.0 - uTime * 3.5);
        float sweep = smoothstep(0.0, 0.08, 0.08 - abs(fract(vUv.y - uTime * 0.18) - 0.5));
        float edge = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
        float alpha = clamp((0.18 + fresnel * 0.5 + sweep * 0.35) * scan * (0.55 + 0.45 * edge), 0.0, 0.85);
        gl_FragColor = vec4(uColor * (0.9 + sweep * 0.65), alpha);
      }
    `,
  });
}

export function createSwayingFoliageMaterial(baseColor: string, tipColor: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uTipColor: { value: new THREE.Color(tipColor) },
      uWindStrength: { value: 0.22 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uWindStrength;
      varying float vH;
      varying float vTint;
      void main() {
        vH = clamp(uv.y, 0.0, 1.0);
        vec4 wp0 = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float phase = wp0.x * 0.37 + wp0.z * 0.51;
        vTint = 0.85 + 0.3 * fract(sin(phase * 12.9898) * 43758.5453);
        vec3 p = position;
        float sway = sin(uTime * 1.9 + phase) * 0.7 + cos(uTime * 3.1 + phase * 1.7) * 0.3;
        p.x += sway * uWindStrength * vH * vH;
        p.z += sway * uWindStrength * 0.35 * vH * vH;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      varying float vH;
      varying float vTint;
      void main() {
        vec3 col = mix(uBaseColor, uTipColor, pow(max(0.0001, vH), 0.75)) * vTint;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createThrusterPlumeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uThrottle: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      uniform float uTime;
      uniform float uThrottle;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float flutter = sin(uv.y * 22.0 - uTime * 38.0) * 0.06 * (1.0 - uv.y) * uThrottle;
        pos.x += flutter;
        pos.z += flutter;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        vViewPos = -mv.xyz;
        vNormalV = normalize(normalMatrix * normal + vec3(1e-5));
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime;
      uniform float uThrottle;
      varying vec2 vUv;
      varying vec3 vNormalV;
      varying vec3 vViewPos;
      void main() {
        if (uThrottle <= 0.02) discard;
        // Supersonic Mach-diamond periodic nodes along cone length (vUv.y = 1 nozzle -> 0 tail)
        float coreFade = pow(max(0.0001, vUv.y), 1.35);
        float diamonds = 0.65 + 0.35 * sin(vUv.y * 26.0 - uTime * 42.0);
        float edge = pow(max(0.0001, abs(dot(normalize(vNormalV + vec3(1e-5)), normalize(vViewPos + vec3(1e-5))))), 1.15);
        vec3 hotCore = vec3(1.0, 0.96, 0.85);
        vec3 midAmber = vec3(1.0, 0.48, 0.08);
        vec3 coolRim = vec3(0.28, 0.68, 1.0);
        vec3 col = mix(coolRim, midAmber, smoothstep(0.12, 0.55, vUv.y));
        col = mix(col, hotCore, smoothstep(0.55, 0.95, vUv.y) * diamonds);
        float alpha = clamp(coreFade * edge * diamonds * uThrottle, 0.0, 0.92);
        gl_FragColor = vec4(col * 1.15, alpha);
      }
    `,
  });
}
