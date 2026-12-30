export type SuspensionProfileId = "moon-rock-crawler" | "chennai-urban" | "polar-soft-damp";
export type SurfaceKindId = "lunar-regolith" | "marina-sand" | "ice-frost";
export type SpatialAudioEnvId = "vacuum-suit" | "dome-interior" | "earth-coastal";

export interface SuspensionProfileDef {
  id: SuspensionProfileId;
  name: string;
  springRate: number;
  tyreGrip: number;
}

export interface SpatialAudioEnvDef {
  id: SpatialAudioEnvId;
  name: string;
  rolloffFactor: number;
  occlusionDb: number;
}

export const SUSPENSION_PROFILES: readonly SuspensionProfileDef[] = [
  { id: "moon-rock-crawler", name: "Lunar Crater Crawler", springRate: 0.72, tyreGrip: 0.88 },
  { id: "chennai-urban", name: "Chennai Urban Touring", springRate: 0.92, tyreGrip: 0.95 },
  { id: "polar-soft-damp", name: "Polar Regolith Soft-Damp", springRate: 0.58, tyreGrip: 0.84 },
];

export const SPATIAL_AUDIO_ENVS: readonly SpatialAudioEnvDef[] = [
  { id: "vacuum-suit", name: "EVA Suit Contact Conductance", rolloffFactor: 1.8, occlusionDb: -18 },
  { id: "dome-interior", name: "Pressurized Habitat Reverb", rolloffFactor: 1.1, occlusionDb: -6 },
  { id: "earth-coastal", name: "Earth Open-Air Coastal", rolloffFactor: 1.0, occlusionDb: -3 },
];

export interface MoonBatch42State {
  suspensionProfileId: SuspensionProfileId;
  footprintsEnabled: boolean;
  footprintStepsCount: number;
  activeSurfaceId: SurfaceKindId;
  terrainSlopeDeg: number;
  spatialAudioEnvId: SpatialAudioEnvId;
  waterRippleCount: number;
  waterQuality: "medium" | "high";
}

export function createInitialMoonBatch42State(): MoonBatch42State {
  return {
    suspensionProfileId: "moon-rock-crawler",
    footprintsEnabled: true,
    footprintStepsCount: 4,
    activeSurfaceId: "lunar-regolith",
    terrainSlopeDeg: 12,
    spatialAudioEnvId: "vacuum-suit",
    waterRippleCount: 1,
    waterQuality: "high",
  };
}

export function setSuspensionProfile(state: MoonBatch42State, id: SuspensionProfileId): MoonBatch42State {
  if (!SUSPENSION_PROFILES.some((s) => s.id === id)) return state;
  return { ...state, suspensionProfileId: id };
}

export function toggleFootprintsEnabled(state: MoonBatch42State): MoonBatch42State {
  return { ...state, footprintsEnabled: !state.footprintsEnabled };
}

export function recordFootprintStep(state: MoonBatch42State, surface: SurfaceKindId): MoonBatch42State {
  if (!state.footprintsEnabled) return state;
  return {
    ...state,
    activeSurfaceId: surface,
    footprintStepsCount: state.footprintStepsCount + 1,
  };
}

export function setTerrainSlopeAngle(state: MoonBatch42State, deg: number): MoonBatch42State {
  return { ...state, terrainSlopeDeg: Math.max(0, Math.min(45, deg)) };
}

export function setSpatialAudioEnv(state: MoonBatch42State, envId: SpatialAudioEnvId): MoonBatch42State {
  if (!SPATIAL_AUDIO_ENVS.some((e) => e.id === envId)) return state;
  return { ...state, spatialAudioEnvId: envId };
}

export function triggerWaterRipple(state: MoonBatch42State): MoonBatch42State {
  return { ...state, waterRippleCount: state.waterRippleCount + 1 };
}

export function setWaterQuality(state: MoonBatch42State, quality: "medium" | "high"): MoonBatch42State {
  return { ...state, waterQuality: quality };
}
