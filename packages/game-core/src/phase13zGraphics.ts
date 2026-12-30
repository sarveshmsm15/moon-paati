/**
 * PHASE 13Z — SHARED GRAPHICS ARCHITECTURE, QUALITY PROFILES,
 * LIGHTING PRESETS, BIOME SHADER PALETTES & VFX TIMING GRAMMAR
 * Pure TypeScript, zero-DOM-dependency core shared across /earth, /play, /campaign,
 * SpacecraftAssemblyView, and Vitest automated suites.
 */

import type { RegionalTerrainArchetype } from "./phase13o";

export type GraphicsQualityTier = "mobile" | "desktop";

export interface GraphicsQualityProfile {
  tier: GraphicsQualityTier;
  maxDpr: number;
  shadowMapSize: 512 | 1024 | 2048;
  grassInstanceCount: number;
  waterSegments: number;
  terrainSegments: number;
  dustParticleCount: number;
  enableIbl: boolean;
  enableFoam: boolean;
  enableScanlines: boolean;
  iblIntensity: number;
  exposure: number;
}

export const GRAPHICS_QUALITY_PROFILES: Record<GraphicsQualityTier, GraphicsQualityProfile> = {
  mobile: {
    tier: "mobile",
    maxDpr: 1.5,
    shadowMapSize: 512,
    grassInstanceCount: 280,
    waterSegments: 16,
    terrainSegments: 32,
    dustParticleCount: 70,
    enableIbl: true,
    enableFoam: false,
    enableScanlines: true,
    iblIntensity: 0.72,
    exposure: 1.02,
  },
  desktop: {
    tier: "desktop",
    maxDpr: 2.0,
    shadowMapSize: 1024,
    grassInstanceCount: 860,
    waterSegments: 32,
    terrainSegments: 64,
    dustParticleCount: 180,
    enableIbl: true,
    enableFoam: true,
    enableScanlines: true,
    iblIntensity: 0.9,
    exposure: 1.05,
  },
};

export type LightingPresetId =
  | "earth_morning"
  | "earth_noon"
  | "earth_sunset"
  | "earth_night"
  | "school_interior"
  | "mall_interior"
  | "hq_interior"
  | "lunar_daylight"
  | "launch_twilight"
  | "space_deep";

export interface LightingPresetDef {
  id: LightingPresetId;
  zenithColor: string;
  horizonColor: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunElevationDeg: number;
  sunAzimuthDeg: number;
  nightFactor: number;
  iblIntensity: number;
  exposure: number;
}

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPresetDef> = {
  earth_morning: {
    id: "earth_morning",
    zenithColor: "#2563eb",
    horizonColor: "#fde68a",
    sunColor: "#fff1d0",
    sunIntensity: 2.25,
    hemiSky: "#bae6fd",
    hemiGround: "#475569",
    hemiIntensity: 0.72,
    ambientIntensity: 0.34,
    fogColor: "#dbeafe",
    fogNear: 120,
    fogFar: 460,
    sunElevationDeg: 22,
    sunAzimuthDeg: 78,
    nightFactor: 0.06,
    iblIntensity: 0.88,
    exposure: 1.04,
  },
  earth_noon: {
    id: "earth_noon",
    zenithColor: "#0369a1",
    horizonColor: "#bae6fd",
    sunColor: "#fffdf7",
    sunIntensity: 2.6,
    hemiSky: "#e0f2fe",
    hemiGround: "#3f6212",
    hemiIntensity: 0.78,
    ambientIntensity: 0.32,
    fogColor: "#cbd5e1",
    fogNear: 140,
    fogFar: 520,
    sunElevationDeg: 64,
    sunAzimuthDeg: 140,
    nightFactor: 0.0,
    iblIntensity: 0.92,
    exposure: 1.02,
  },
  earth_sunset: {
    id: "earth_sunset",
    zenithColor: "#1e3a8a",
    horizonColor: "#fb923c",
    sunColor: "#fdba74",
    sunIntensity: 2.1,
    hemiSky: "#fed7aa",
    hemiGround: "#334155",
    hemiIntensity: 0.58,
    ambientIntensity: 0.28,
    fogColor: "#fdba74",
    fogNear: 95,
    fogFar: 400,
    sunElevationDeg: 10,
    sunAzimuthDeg: 256,
    nightFactor: 0.3,
    iblIntensity: 0.74,
    exposure: 1.06,
  },
  earth_night: {
    id: "earth_night",
    zenithColor: "#020617",
    horizonColor: "#1e293b",
    sunColor: "#cbd5e1",
    sunIntensity: 0.72,
    hemiSky: "#334155",
    hemiGround: "#0f172a",
    hemiIntensity: 0.42,
    ambientIntensity: 0.22,
    fogColor: "#0f172a",
    fogNear: 70,
    fogFar: 320,
    sunElevationDeg: 32,
    sunAzimuthDeg: 215,
    nightFactor: 0.95,
    iblIntensity: 0.38,
    exposure: 1.08,
  },
  school_interior: {
    id: "school_interior",
    zenithColor: "#1e293b",
    horizonColor: "#334155",
    sunColor: "#fff7ed",
    sunIntensity: 1.45,
    hemiSky: "#e0f2fe",
    hemiGround: "#78716c",
    hemiIntensity: 0.78,
    ambientIntensity: 0.46,
    fogColor: "#e2e8f0",
    fogNear: 28,
    fogFar: 75,
    sunElevationDeg: 52,
    sunAzimuthDeg: 40,
    nightFactor: 0.0,
    iblIntensity: 0.85,
    exposure: 1.02,
  },
  mall_interior: {
    id: "mall_interior",
    zenithColor: "#0f172a",
    horizonColor: "#334155",
    sunColor: "#fef3c7",
    sunIntensity: 1.65,
    hemiSky: "#fef9c3",
    hemiGround: "#475569",
    hemiIntensity: 0.82,
    ambientIntensity: 0.48,
    fogColor: "#f1f5f9",
    fogNear: 30,
    fogFar: 82,
    sunElevationDeg: 60,
    sunAzimuthDeg: 30,
    nightFactor: 0.0,
    iblIntensity: 0.95,
    exposure: 1.04,
  },
  hq_interior: {
    id: "hq_interior",
    zenithColor: "#0f172a",
    horizonColor: "#1e3a5f",
    sunColor: "#e0f2fe",
    sunIntensity: 1.85,
    hemiSky: "#bae6fd",
    hemiGround: "#1e293b",
    hemiIntensity: 0.7,
    ambientIntensity: 0.38,
    fogColor: "#0f172a",
    fogNear: 35,
    fogFar: 110,
    sunElevationDeg: 48,
    sunAzimuthDeg: 115,
    nightFactor: 0.15,
    iblIntensity: 1.15,
    exposure: 1.05,
  },
  lunar_daylight: {
    id: "lunar_daylight",
    zenithColor: "#000004",
    horizonColor: "#070b14",
    sunColor: "#f8fafc",
    sunIntensity: 2.95,
    hemiSky: "#475569",
    hemiGround: "#1e293b",
    hemiIntensity: 0.28,
    ambientIntensity: 0.18,
    fogColor: "#050911",
    fogNear: 160,
    fogFar: 580,
    sunElevationDeg: 26,
    sunAzimuthDeg: 62,
    nightFactor: 1.0,
    iblIntensity: 0.55,
    exposure: 1.0,
  },
  launch_twilight: {
    id: "launch_twilight",
    zenithColor: "#020617",
    horizonColor: "#1e3a5f",
    sunColor: "#ffedd5",
    sunIntensity: 2.4,
    hemiSky: "#7dd3fc",
    hemiGround: "#0f172a",
    hemiIntensity: 0.55,
    ambientIntensity: 0.3,
    fogColor: "#091529",
    fogNear: 80,
    fogFar: 280,
    sunElevationDeg: 16,
    sunAzimuthDeg: 120,
    nightFactor: 0.65,
    iblIntensity: 1.05,
    exposure: 1.06,
  },
  space_deep: {
    id: "space_deep",
    zenithColor: "#000000",
    horizonColor: "#020617",
    sunColor: "#f8fafc",
    sunIntensity: 3.1,
    hemiSky: "#38bdf8",
    hemiGround: "#020617",
    hemiIntensity: 0.22,
    ambientIntensity: 0.12,
    fogColor: "#000000",
    fogNear: 300,
    fogFar: 1200,
    sunElevationDeg: 20,
    sunAzimuthDeg: 45,
    nightFactor: 1.0,
    iblIntensity: 0.72,
    exposure: 1.0,
  },
};

export function resolveEarthLightingPreset(simHour: number): LightingPresetDef {
  const h = ((simHour % 24) + 24) % 24;
  if (h >= 5.5 && h < 9.5) return LIGHTING_PRESETS.earth_morning;
  if (h >= 9.5 && h < 16.5) return LIGHTING_PRESETS.earth_noon;
  if (h >= 16.5 && h < 19.5) return LIGHTING_PRESETS.earth_sunset;
  return LIGHTING_PRESETS.earth_night;
}

export interface BiomeSurfacePalette {
  archetype: RegionalTerrainArchetype;
  primaryColor: string;
  secondaryColor: string;
  rockColor: string;
  grassBaseColor: string;
  grassTipColor: string;
  waterShallowColor: string;
  waterDeepColor: string;
  roughnessMin: number;
  roughnessMax: number;
  noiseScale: number;
  hasWater: boolean;
  grassDensityMult: number;
  defaultWeather: "clear" | "breeze" | "mist" | "light_rain" | "dry";
}

export const BIOME_SURFACE_PALETTES: Record<RegionalTerrainArchetype, BiomeSurfacePalette> = {
  coastal: {
    archetype: "coastal",
    primaryColor: "#4f7a44",
    secondaryColor: "#c8b37b",
    rockColor: "#64748b",
    grassBaseColor: "#2d5a27",
    grassTipColor: "#78a653",
    waterShallowColor: "#0ea5e9",
    waterDeepColor: "#0c4a6e",
    roughnessMin: 0.65,
    roughnessMax: 0.96,
    noiseScale: 0.045,
    hasWater: true,
    grassDensityMult: 0.9,
    defaultWeather: "breeze",
  },
  backwater: {
    archetype: "backwater",
    primaryColor: "#2f6b3a",
    secondaryColor: "#4d6b38",
    rockColor: "#475569",
    grassBaseColor: "#14532d",
    grassTipColor: "#4ade80",
    waterShallowColor: "#0d9488",
    waterDeepColor: "#134e4a",
    roughnessMin: 0.58,
    roughnessMax: 0.92,
    noiseScale: 0.05,
    hasWater: true,
    grassDensityMult: 1.25,
    defaultWeather: "light_rain",
  },
  island: {
    archetype: "island",
    primaryColor: "#3f7d47",
    secondaryColor: "#e3cf99",
    rockColor: "#52525b",
    grassBaseColor: "#166534",
    grassTipColor: "#84cc16",
    waterShallowColor: "#06b6d4",
    waterDeepColor: "#0369a1",
    roughnessMin: 0.62,
    roughnessMax: 0.95,
    noiseScale: 0.04,
    hasWater: true,
    grassDensityMult: 0.95,
    defaultWeather: "breeze",
  },
  desert: {
    archetype: "desert",
    primaryColor: "#c2935c",
    secondaryColor: "#d9b37e",
    rockColor: "#92400e",
    grassBaseColor: "#78716c",
    grassTipColor: "#a3a375",
    waterShallowColor: "#0284c7",
    waterDeepColor: "#075985",
    roughnessMin: 0.82,
    roughnessMax: 0.98,
    noiseScale: 0.032,
    hasWater: false,
    grassDensityMult: 0.35,
    defaultWeather: "dry",
  },
  mountain: {
    archetype: "mountain",
    primaryColor: "#4b6b49",
    secondaryColor: "#64748b",
    rockColor: "#475569",
    grassBaseColor: "#2e4f35",
    grassTipColor: "#6c8f5e",
    waterShallowColor: "#38bdf8",
    waterDeepColor: "#1e3a8a",
    roughnessMin: 0.72,
    roughnessMax: 0.97,
    noiseScale: 0.055,
    hasWater: false,
    grassDensityMult: 0.85,
    defaultWeather: "mist",
  },
  high_altitude: {
    archetype: "high_altitude",
    primaryColor: "#78716c",
    secondaryColor: "#cbd5e1",
    rockColor: "#52525b",
    grassBaseColor: "#57534e",
    grassTipColor: "#a8a29e",
    waterShallowColor: "#38bdf8",
    waterDeepColor: "#1e40af",
    roughnessMin: 0.75,
    roughnessMax: 0.98,
    noiseScale: 0.06,
    hasWater: false,
    grassDensityMult: 0.25,
    defaultWeather: "clear",
  },
  tea_hills: {
    archetype: "tea_hills",
    primaryColor: "#2c6b36",
    secondaryColor: "#4d7c0f",
    rockColor: "#3f3f46",
    grassBaseColor: "#14532d",
    grassTipColor: "#65a30d",
    waterShallowColor: "#0891b2",
    waterDeepColor: "#164e63",
    roughnessMin: 0.68,
    roughnessMax: 0.94,
    noiseScale: 0.06,
    hasWater: false,
    grassDensityMult: 1.35,
    defaultWeather: "mist",
  },
  plateau: {
    archetype: "plateau",
    primaryColor: "#8c6d4d",
    secondaryColor: "#5c6e46",
    rockColor: "#57534e",
    grassBaseColor: "#4a5d2e",
    grassTipColor: "#8ea655",
    waterShallowColor: "#0284c7",
    waterDeepColor: "#0c4a6e",
    roughnessMin: 0.76,
    roughnessMax: 0.96,
    noiseScale: 0.04,
    hasWater: false,
    grassDensityMult: 0.7,
    defaultWeather: "clear",
  },
  river_plains: {
    archetype: "river_plains",
    primaryColor: "#4d7c3f",
    secondaryColor: "#8b7355",
    rockColor: "#64748b",
    grassBaseColor: "#2f5f24",
    grassTipColor: "#7ea84c",
    waterShallowColor: "#0ea5e9",
    waterDeepColor: "#1e3a8a",
    roughnessMin: 0.68,
    roughnessMax: 0.95,
    noiseScale: 0.042,
    hasWater: false,
    grassDensityMult: 1.15,
    defaultWeather: "breeze",
  },
  urban_heritage: {
    archetype: "urban_heritage",
    primaryColor: "#3f693e",
    secondaryColor: "#64748b",
    rockColor: "#475569",
    grassBaseColor: "#2c542b",
    grassTipColor: "#6c914b",
    waterShallowColor: "#0284c7",
    waterDeepColor: "#0c4a6e",
    roughnessMin: 0.7,
    roughnessMax: 0.94,
    noiseScale: 0.048,
    hasWater: true,
    grassDensityMult: 0.75,
    defaultWeather: "clear",
  },
};

/**
 * 5-beat VFX choreography grammar (aligned with threejs-aaa-vfx-builder).
 */
export interface VfxFiveBeatTiming {
  anticipation: number;
  telegraph: number;
  impact: number;
  sustain: number;
  aftermath: number;
  total: number;
}

export const VFX_TIMING_PRESETS: Record<"extraction" | "ignition" | "scan" | "lunar_puff", VfxFiveBeatTiming> = {
  extraction: { anticipation: 0.16, telegraph: 0.2, impact: 0.12, sustain: 0.65, aftermath: 0.55, total: 1.68 },
  ignition: { anticipation: 0.45, telegraph: 0.35, impact: 0.18, sustain: 3.2, aftermath: 1.5, total: 5.68 },
  scan: { anticipation: 0.12, telegraph: 0.25, impact: 0.1, sustain: 1.1, aftermath: 0.45, total: 2.02 },
  lunar_puff: { anticipation: 0.05, telegraph: 0.08, impact: 0.12, sustain: 0.4, aftermath: 0.95, total: 1.6 },
};

/**
 * Deterministic seeded PRNG (Mulberry32) so shaders, grass, and VFX never flicker or randomize unpredictably.
 */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clampFiniteUniform(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function sunAnglesToDirection(elevationDeg: number, azimuthDeg: number): [number, number, number] {
  const el = (elevationDeg * Math.PI) / 180;
  const az = (azimuthDeg * Math.PI) / 180;
  const y = Math.sin(el);
  const r = Math.cos(el);
  const x = Math.cos(az) * r;
  const z = Math.sin(az) * r;
  return [Number(x.toFixed(4)), Number(y.toFixed(4)), Number(z.toFixed(4))];
}

/**
 * PHASE 13AB — Surface material resolver for footsteps, landing impacts, and dust cues.
 */
export type SurfaceMaterial13AB =
  | "asphalt"
  | "concrete"
  | "grass"
  | "sand"
  | "rock"
  | "wet"
  | "lunar";

export function resolveEarthSurfaceMaterial(opts: {
  x: number;
  z: number;
  sidewalkY: number;
  rainIntensity: number;
  archetype?: RegionalTerrainArchetype;
  isChennai?: boolean;
}): SurfaceMaterial13AB {
  if (opts.rainIntensity >= 0.25) return "wet";
  if (opts.sidewalkY >= 0.1) return "concrete";

  if (opts.isChennai) {
    // Marina Beach shoreline (east coast X >= 205)
    if (opts.x >= 205) return "sand";
    // Anna Salai, Adyar lane, ring roads & expressway
    if (
      Math.abs(opts.x) <= 9.5 ||
      (Math.abs(opts.x - 16) <= 3.5 && opts.z >= 75 && opts.z <= 125) ||
      Math.abs(opts.z - 75) <= 7.5 ||
      Math.abs(opts.z + 60) <= 7.5 ||
      Math.abs(opts.z + 180) <= 7.5 ||
      Math.abs(opts.z + 320) <= 7.5 ||
      Math.abs(opts.x - 130) <= 6.5 ||
      Math.abs(opts.x + 130) <= 6.5
    ) {
      return "asphalt";
    }
    // District concrete plazas
    if (Math.abs(opts.z + 335) <= 28 && Math.abs(opts.x) <= 36) return "concrete";
    return "grass";
  }

  // Regional template cross-roads sit on X=0 or Z=0
  if (Math.abs(opts.x) <= 8 || Math.abs(opts.z) <= 8) return "asphalt";
  switch (opts.archetype) {
    case "desert":
    case "coastal":
    case "island":
      return "sand";
    case "mountain":
    case "high_altitude":
    case "plateau":
      return "rock";
    default:
      return "grass";
  }
}
