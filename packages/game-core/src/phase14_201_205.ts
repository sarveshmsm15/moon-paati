export type WeatherId = "clear" | "monsoon-rain" | "lunar-dust" | "polar-mist";
export type DaylightPhaseId = "dawn" | "noon" | "golden-hour" | "night";
export type RenderQualityTier = "low" | "medium" | "high";

export interface WeatherPresetDef {
  id: WeatherId;
  name: string;
  world: "Earth" | "Moon" | "Both";
  visibilityMeters: number;
  fogDensity: number;
  fogColorHex: string;
}

export interface DaylightPresetDef {
  id: DaylightPhaseId;
  name: string;
  sunHex: string;
  ambientHex: string;
  sunIntensity: number;
}

export const WEATHER_PRESETS: readonly WeatherPresetDef[] = [
  { id: "clear", name: "Clear Vacuum / Sky", world: "Both", visibilityMeters: 800, fogDensity: 0.002, fogColorHex: "#0B1120" },
  { id: "monsoon-rain", name: "Chennai Monsoon Squall", world: "Earth", visibilityMeters: 220, fogDensity: 0.014, fogColorHex: "#1E293B" },
  { id: "lunar-dust", name: "Electrostatic Regolith Haze", world: "Moon", visibilityMeters: 260, fogDensity: 0.012, fogColorHex: "#334155" },
  { id: "polar-mist", name: "Polar Ice Sublimation Mist", world: "Moon", visibilityMeters: 340, fogDensity: 0.008, fogColorHex: "#1E3A5F" },
];

export const DAYLIGHT_PRESETS: readonly DaylightPresetDef[] = [
  { id: "dawn", name: "Dawn Horizon", sunHex: "#FDBA74", ambientHex: "#38BDF8", sunIntensity: 1.8 },
  { id: "noon", name: "Solar Zenith", sunHex: "#F8FAFC", ambientHex: "#93C5FD", sunIntensity: 2.6 },
  { id: "golden-hour", name: "Golden Hour", sunHex: "#F59E0B", ambientHex: "#7C3AED", sunIntensity: 2.0 },
  { id: "night", name: "Starlit Night", sunHex: "#94A3B8", ambientHex: "#1E293B", sunIntensity: 0.9 },
];

export interface MoonBatch41State {
  weatherId: WeatherId;
  rainQuality: RenderQualityTier;
  rainWetness: number;
  fogEnabled: boolean;
  lightingQuality: RenderQualityTier;
  iblIntensity: number;
  daylightPhaseId: DaylightPhaseId;
}

export function createInitialMoonBatch41State(): MoonBatch41State {
  return {
    weatherId: "clear",
    rainQuality: "medium",
    rainWetness: 0.25,
    fogEnabled: true,
    lightingQuality: "high",
    iblIntensity: 0.85,
    daylightPhaseId: "noon",
  };
}

export function setWeatherPreset(state: MoonBatch41State, weatherId: WeatherId): MoonBatch41State {
  if (!WEATHER_PRESETS.some((w) => w.id === weatherId)) return state;
  const wetness = weatherId === "monsoon-rain" ? 0.95 : weatherId === "polar-mist" ? 0.55 : 0.15;
  return { ...state, weatherId, rainWetness: wetness };
}

export function setRainQuality(state: MoonBatch41State, tier: RenderQualityTier): MoonBatch41State {
  return { ...state, rainQuality: tier };
}

export function toggleVolumetricFog(state: MoonBatch41State): MoonBatch41State {
  return { ...state, fogEnabled: !state.fogEnabled };
}

export function setLightingRigQuality(state: MoonBatch41State, tier: RenderQualityTier): MoonBatch41State {
  const ibl = tier === "high" ? 1.0 : tier === "medium" ? 0.75 : 0.5;
  return { ...state, lightingQuality: tier, iblIntensity: ibl };
}

export function setDaylightPhase(state: MoonBatch41State, phaseId: DaylightPhaseId): MoonBatch41State {
  if (!DAYLIGHT_PRESETS.some((d) => d.id === phaseId)) return state;
  return { ...state, daylightPhaseId: phaseId };
}
