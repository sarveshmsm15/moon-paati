/**
 * PHASE 13E — LIVING INDIAN CITY & DYNAMIC OPEN-WORLD SIMULATION
 * Pure TypeScript, zero-DOM-dependency core reused by EarthWorldScene, WebAudio,
 * developer debug controls, save persistence, and Vitest.
 */

import {
  getTrafficSignalState,
  type TrafficIntersectionDef,
} from "./phase13c";

// ============================================================================
// 1. DYNAMIC WORLD CLOCK & DAY/NIGHT LIGHTING ENGINE
// ============================================================================

export type WorldTimePeriod =
  | "early_morning"
  | "sunrise"
  | "morning"
  | "afternoon"
  | "evening"
  | "sunset"
  | "night"
  | "late_night";

export interface WorldClockState {
  hour: number; // 0..24
  day: number; // 1-indexed
  fullDayDurationSec: number; // default 480s (8 real minutes = 24 game hours)
  timeScale: number; // 1 = normal, 0 = paused, >1 = fast-forward
  paused: boolean;
  realTimeMode: boolean;
}

export const INITIAL_WORLD_CLOCK: WorldClockState = {
  hour: 8.5, // bright Chennai morning
  day: 1,
  fullDayDurationSec: 480,
  timeScale: 1,
  paused: false,
  realTimeMode: false,
};

export function normalizeHour(hour: number): number {
  const h = hour % 24;
  return h < 0 ? h + 24 : h;
}

export function stepWorldClock(
  clock: WorldClockState,
  dt: number,
  systemDate?: Date
): WorldClockState {
  if (clock.paused) return clock;
  if (clock.realTimeMode && systemDate) {
    const h =
      systemDate.getHours() +
      systemDate.getMinutes() / 60 +
      systemDate.getSeconds() / 3600;
    return { ...clock, hour: normalizeHour(h) };
  }
  const safeDt = Math.max(0, Math.min(dt, 1.0));
  const hoursPerSec = (24 / Math.max(30, clock.fullDayDurationSec)) * Math.max(0, clock.timeScale);
  const raw = clock.hour + safeDt * hoursPerSec;
  const dayInc = Math.floor(raw / 24);
  return {
    ...clock,
    hour: normalizeHour(raw),
    day: clock.day + dayInc,
  };
}

export function getTimePeriod(hour: number): WorldTimePeriod {
  const h = normalizeHour(hour);
  if (h >= 4.5 && h < 5.75) return "early_morning";
  if (h >= 5.75 && h < 7.0) return "sunrise";
  if (h >= 7.0 && h < 12.0) return "morning";
  if (h >= 12.0 && h < 16.5) return "afternoon";
  if (h >= 16.5 && h < 18.0) return "evening";
  if (h >= 18.0 && h < 19.25) return "sunset";
  if (h >= 19.25 && h < 23.0) return "night";
  return "late_night";
}

export function formatWorldTime(hour: number): string {
  const hNorm = normalizeHour(hour);
  const totalMin = Math.floor(hNorm * 60);
  const hh = Math.floor(totalMin / 60) % 24;
  const mm = totalMin % 60;
  const suffix = hh >= 12 ? "PM" : "AM";
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, t));
  const g = Math.round(lerp(ag, bg, t));
  const bl = Math.round(lerp(ab, bb, t));
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

export interface DayNightLightingSnapshot {
  period: WorldTimePeriod;
  sunElevation: number; // -1..1 (positive = above horizon)
  sunPos: [number, number, number];
  moonPos: [number, number, number];
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunIntensity: number;
  ambientIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  starOpacity: number;
  streetlightsOn: boolean;
  windowGlowIntensity: number;
}

export function computeDayNightLighting(
  hour: number,
  rainIntensity = 0,
  cloudCover = 0,
  lightningFlash = 0
): DayNightLightingSnapshot {
  const h = normalizeHour(hour);
  const period = getTimePeriod(h);
  // Solar arc: sunrise ~6:00, noon ~12:00, sunset ~18:00
  const sunAngle = ((h - 6) / 12) * Math.PI;
  const sunElevation = Math.sin(sunAngle);
  const sunX = Math.cos(sunAngle) * 180;
  const sunY = sunElevation * 160;
  const sunZ = -90;

  const moonAngle = sunAngle + Math.PI;
  const moonX = Math.cos(moonAngle) * 180;
  const moonY = Math.sin(moonAngle) * 150;
  const moonZ = -110;

  // Normalized daylight factor 0 (night) -> 1 (bright day)
  const dayFactor = Math.max(0, Math.min(1, (sunElevation + 0.16) / 0.45));
  const goldenFactor = Math.max(0, 1 - Math.abs(sunElevation - 0.12) / 0.28);

  let skyColor = lerpHex("#0b132b", "#6ec6ff", dayFactor);
  skyColor = lerpHex(skyColor, "#f59e0b", goldenFactor * 0.48 * (1 - cloudCover * 0.6));
  const overcastSky = lerpHex("#1e293b", "#64748b", dayFactor);
  skyColor = lerpHex(skyColor, overcastSky, Math.min(1, cloudCover * 0.72 + rainIntensity * 0.3));
  if (lightningFlash > 0.05) {
    skyColor = lerpHex(skyColor, "#e0f2fe", Math.min(0.65, lightningFlash));
  }

  let sunColor = lerpHex("#93c5fd", "#fff7ed", Math.max(0, Math.min(1, (sunElevation + 0.05) / 0.45)));
  sunColor = lerpHex(sunColor, "#fdba74", goldenFactor * 0.65);

  const weatherDim = 1 - rainIntensity * 0.42 - cloudCover * 0.2;
  const sunIntensity = Math.max(
    0.18,
    lerp(0.28, 1.38, dayFactor) * weatherDim + lightningFlash * 1.4
  );
  const ambientIntensity = Math.max(
    0.26,
    lerp(0.32, 0.92, dayFactor) * (1 - rainIntensity * 0.24) + lightningFlash * 0.55
  );

  const starOpacity = Math.max(0, Math.min(1, (1 - dayFactor * 1.8) * (1 - cloudCover * 0.85)));
  const streetlightsOn = h >= 18.25 || h < 6.25 || rainIntensity >= 0.6;
  const windowGlowIntensity = streetlightsOn ? lerp(0.9, 1.25, 1 - dayFactor) : 0.05;

  const fogColor = lerpHex(skyColor, "#0f172a", (1 - dayFactor) * 0.25);
  const fogNear = lerp(120, 48, rainIntensity);
  const fogFar = lerp(520, 195, rainIntensity);

  return {
    period,
    sunElevation,
    sunPos: [sunX, Math.max(-40, sunY), sunZ],
    moonPos: [moonX, Math.max(-40, moonY), moonZ],
    skyColor,
    fogColor,
    fogNear,
    fogFar,
    sunColor,
    sunIntensity,
    ambientIntensity,
    hemiSkyColor: lerpHex("#1e293b", "#bae6fd", dayFactor),
    hemiGroundColor: lerpHex("#0f172a", "#475569", dayFactor),
    starOpacity,
    streetlightsOn,
    windowGlowIntensity,
  };
}

// ============================================================================
// 2. INDIAN WEATHER & WET-ROAD SYSTEM (OFFLINE, CHENNAI-INSPIRED PRESETS)
// ============================================================================

export type WeatherType =
  | "clear"
  | "partly_cloudy"
  | "overcast"
  | "light_rain"
  | "moderate_rain"
  | "heavy_rain"
  | "thunderstorm";

export type EffectQuality = "low" | "medium" | "high";

export interface WeatherPreset {
  type: WeatherType;
  label: string;
  rainIntensity: number; // 0..1
  cloudCover: number; // 0..1
  windStrength: number; // 0..1
  probabilityWeight: number;
  defaultDurationSec: number;
}

export const CHENNAI_WEATHER_PRESETS: Record<WeatherType, WeatherPreset> = {
  clear: { type: "clear", label: "Clear & Sunny", rainIntensity: 0, cloudCover: 0.08, windStrength: 0.15, probabilityWeight: 32, defaultDurationSec: 180 },
  partly_cloudy: { type: "partly_cloudy", label: "Partly Cloudy", rainIntensity: 0, cloudCover: 0.35, windStrength: 0.25, probabilityWeight: 26, defaultDurationSec: 150 },
  overcast: { type: "overcast", label: "Humid Overcast", rainIntensity: 0, cloudCover: 0.78, windStrength: 0.4, probabilityWeight: 16, defaultDurationSec: 120 },
  light_rain: { type: "light_rain", label: "Light Rain", rainIntensity: 0.28, cloudCover: 0.85, windStrength: 0.45, probabilityWeight: 12, defaultDurationSec: 110 },
  moderate_rain: { type: "moderate_rain", label: "Moderate Rain", rainIntensity: 0.58, cloudCover: 0.92, windStrength: 0.6, probabilityWeight: 8, defaultDurationSec: 100 },
  heavy_rain: { type: "heavy_rain", label: "Monsoon Rain", rainIntensity: 0.88, cloudCover: 0.98, windStrength: 0.78, probabilityWeight: 4, defaultDurationSec: 90 },
  thunderstorm: { type: "thunderstorm", label: "Thunderstorm", rainIntensity: 1.0, cloudCover: 1.0, windStrength: 0.92, probabilityWeight: 2, defaultDurationSec: 75 },
};

export interface WeatherState {
  current: WeatherType;
  target: WeatherType;
  transition: number; // 0..1 toward target
  rainIntensity: number; // 0..1
  cloudCover: number; // 0..1
  roadWetness: number; // 0..1
  puddleAlpha: number; // 0..1
  lightningFlash: number; // 0..1
  timeUntilChangeSec: number;
  timeUntilLightningSec: number;
  quality: EffectQuality;
}

export const INITIAL_WEATHER_STATE: WeatherState = {
  current: "clear",
  target: "clear",
  transition: 1,
  rainIntensity: 0,
  cloudCover: 0.08,
  roadWetness: 0,
  puddleAlpha: 0,
  lightningFlash: 0,
  timeUntilChangeSec: 180,
  timeUntilLightningSec: 14,
  quality: "high",
};

export function pickNextWeather(rand = Math.random): WeatherType {
  const presets = Object.values(CHENNAI_WEATHER_PRESETS);
  const total = presets.reduce((s, p) => s + p.probabilityWeight, 0);
  let r = rand() * total;
  for (const p of presets) {
    r -= p.probabilityWeight;
    if (r <= 0) return p.type;
  }
  return "clear";
}

export function setWeatherTarget(state: WeatherState, next: WeatherType, instant = false): WeatherState {
  const preset = CHENNAI_WEATHER_PRESETS[next];
  if (instant) {
    return {
      ...state,
      current: next,
      target: next,
      transition: 1,
      rainIntensity: preset.rainIntensity,
      cloudCover: preset.cloudCover,
      roadWetness: preset.rainIntensity > 0 ? Math.max(state.roadWetness, preset.rainIntensity * 0.85) : 0,
      puddleAlpha: preset.rainIntensity > 0.35 ? Math.min(0.65, preset.rainIntensity * 0.65) : 0,
      lightningFlash: 0,
      timeUntilChangeSec: preset.defaultDurationSec,
    };
  }
  return {
    ...state,
    target: next,
    transition: 0,
    timeUntilChangeSec: preset.defaultDurationSec,
  };
}

export function stepWeatherState(
  state: WeatherState,
  dt: number,
  rand: () => number = Math.random
): WeatherState {
  const safeDt = Math.max(0, Math.min(dt, 1.0));
  let { current, target, transition, timeUntilChangeSec, timeUntilLightningSec, lightningFlash } = state;

  timeUntilChangeSec -= safeDt;
  if (timeUntilChangeSec <= 0 && transition >= 1) {
    const next = pickNextWeather(rand);
    target = next;
    transition = 0;
    timeUntilChangeSec = CHENNAI_WEATHER_PRESETS[next].defaultDurationSec;
  }

  if (transition < 1) {
    transition = Math.min(1, transition + safeDt / 12); // smooth 12s blend
    if (transition >= 1) {
      current = target;
    }
  }

  const fromPreset = CHENNAI_WEATHER_PRESETS[current];
  const toPreset = CHENNAI_WEATHER_PRESETS[target];
  const rainIntensity = lerp(fromPreset.rainIntensity, toPreset.rainIntensity, transition);
  const cloudCover = lerp(fromPreset.cloudCover, toPreset.cloudCover, transition);

  // Road wetness rises during rain and dries gradually after rain
  let roadWetness = state.roadWetness;
  if (rainIntensity > 0.05) {
    roadWetness = Math.min(1, roadWetness + safeDt * (0.04 + rainIntensity * 0.09));
  } else {
    roadWetness = Math.max(0, roadWetness - safeDt * 0.025);
  }
  const puddleAlpha = Math.max(0, Math.min(0.68, (roadWetness - 0.25) / 0.75 * 0.68));

  // Thunderstorm lightning flash decay + intermittent trigger
  lightningFlash = Math.max(0, lightningFlash - safeDt * 4.5);
  if (target === "thunderstorm" || current === "thunderstorm") {
    timeUntilLightningSec -= safeDt;
    if (timeUntilLightningSec <= 0) {
      lightningFlash = 1.0;
      timeUntilLightningSec = 9 + rand() * 14;
    }
  } else {
    timeUntilLightningSec = 12;
  }

  return {
    ...state,
    current,
    target,
    transition,
    rainIntensity,
    cloudCover,
    roadWetness,
    puddleAlpha,
    lightningFlash,
    timeUntilChangeSec,
    timeUntilLightningSec,
  };
}

export interface RoadMaterialParams {
  roughness: number;
  metalness: number;
  colorHex: string;
}

export function computeRoadMaterialParams(roadWetness: number): RoadMaterialParams {
  const w = Math.max(0, Math.min(1, roadWetness));
  return {
    roughness: lerp(0.86, 0.28, w), // never mirror-like (min 0.28)
    metalness: lerp(0.04, 0.26, w),
    colorHex: lerpHex("#334155", "#161d29", w),
  };
}

export function getRainParticleCount(quality: EffectQuality): number {
  if (quality === "low") return 260;
  if (quality === "medium") return 560;
  return 1000;
}

export interface RainPuddleDef {
  id: string;
  x: number;
  z: number;
  radiusX: number;
  radiusZ: number;
  surface: "road" | "plaza";
}

// Curated strictly on outdoor road & plaza surfaces (never inside buildings or upper floors)
export const CHENNAI_RAIN_PUDDLES: RainPuddleDef[] = [
  { id: "pd_1", x: 3.5, z: 62, radiusX: 2.2, radiusZ: 3.4, surface: "road" },
  { id: "pd_2", x: -4.2, z: 22, radiusX: 2.0, radiusZ: 2.8, surface: "road" },
  { id: "pd_3", x: 2.8, z: -40, radiusX: 2.4, radiusZ: 3.2, surface: "road" },
  { id: "pd_4", x: -3.5, z: -96, radiusX: 1.9, radiusZ: 2.7, surface: "road" },
  { id: "pd_5", x: 4.0, z: -150, radiusX: 2.5, radiusZ: 3.5, surface: "road" },
  { id: "pd_6", x: 16, z: 92, radiusX: 1.4, radiusZ: 2.1, surface: "road" },
  { id: "pd_7", x: -96, z: -56, radiusX: 2.4, radiusZ: 2.0, surface: "plaza" },
  { id: "pd_8", x: 126, z: -54, radiusX: 2.6, radiusZ: 2.2, surface: "plaza" },
  { id: "pd_9", x: 11, z: -124, radiusX: 2.2, radiusZ: 1.9, surface: "plaza" },
];

// ============================================================================
// 3. OUTDOOR LIVING PEDESTRIANS & SCHEDULES
// ============================================================================

export type PedestrianLocationType = "school" | "mall" | "residential" | "street" | "bus_stop";

export interface OutdoorPedestrianDef {
  id: string;
  name: string;
  role: string;
  districtId: string;
  locationType: PedestrianLocationType;
  modelPath: string;
  speed: number;
  waypoints: Array<{ x: number; z: number }>;
  crossingIntersectionId?: string;
  crossingAxis?: "ns" | "ew";
  greeting: string;
  minQuality: EffectQuality;
}

export const OUTDOOR_PEDESTRIANS: OutdoorPedestrianDef[] = [
  {
    id: "ped_adyar_1",
    name: "Mrs. Lakshmi",
    role: "Neighbour",
    districtId: "adyar",
    locationType: "residential",
    modelPath: "/models/ec2_city_girl_3.glb",
    speed: 1.15,
    waypoints: [{ x: 12.2, z: 112 }, { x: 12.2, z: 86 }],
    greeting: "Morning walk along Adyar lane, Rex! Have a great day at school.",
    minQuality: "low",
  },
  {
    id: "ped_adyar_2",
    name: "Chai Regular Suresh",
    role: "Commuter",
    districtId: "adyar",
    locationType: "bus_stop",
    modelPath: "/models/ec2_craftsman.glb",
    speed: 0.9,
    waypoints: [{ x: -12, z: 54 }, { x: -12, z: 44 }],
    greeting: "Nothing beats hot ginger tea before catching the Anna Salai bus.",
    minQuality: "low",
  },
  {
    id: "ped_school_1",
    name: "Student Rohan",
    role: "Student",
    districtId: "school",
    locationType: "school",
    modelPath: "/models/ec_kaelen_boy.glb",
    speed: 1.35,
    waypoints: [{ x: -92, z: -50 }, { x: -108, z: -48 }],
    greeting: "First bell rings soon! Losh is already in the School Library.",
    minQuality: "low",
  },
  {
    id: "ped_mylapore_1",
    name: "Temple Visitors",
    role: "Resident",
    districtId: "mylapore",
    locationType: "residential",
    modelPath: "/models/ec3_couple_walk.glb",
    speed: 0.95,
    waypoints: [{ x: -16, z: -116 }, { x: 16, z: -116 }],
    greeting: "Lovely breeze around Mylapore Square today.",
    minQuality: "medium",
  },
  {
    id: "ped_tnagar_1",
    name: "Bazaar Shopper",
    role: "Shopper",
    districtId: "tnagar",
    locationType: "mall",
    modelPath: "/models/ec4_jane_walk.glb",
    speed: 1.2,
    waypoints: [{ x: 118, z: -48 }, { x: 146, z: -48 }],
    greeting: "T. Nagar Bazaar is buzzing! Check out the Food Court on 2F.",
    minQuality: "low",
  },
  {
    id: "ped_tnagar_2",
    name: "Delivery Rider",
    role: "Delivery Worker",
    districtId: "tnagar",
    locationType: "street",
    modelPath: "/models/ec3_chibi_walk.glb",
    speed: 1.4,
    waypoints: [{ x: 108, z: -72 }, { x: 132, z: -72 }],
    greeting: "Quick parcel run near the food carts!",
    minQuality: "high",
  },
  {
    id: "ped_central_1",
    name: "Metro Commuter",
    role: "Office Worker",
    districtId: "central",
    locationType: "bus_stop",
    modelPath: "/models/ec5_dr_mitu_sci.glb",
    speed: 1.25,
    waypoints: [{ x: 112, z: -170 }, { x: 138, z: -170 }],
    greeting: "Southern Express arrives shortly at Chennai Central.",
    minQuality: "medium",
  },
  {
    id: "ped_anna_cross",
    name: "Anna Salai Pedestrian",
    role: "Pedestrian",
    districtId: "mylapore",
    locationType: "street",
    modelPath: "/models/ec4_jane_walk.glb",
    speed: 1.3,
    waypoints: [{ x: -9.8, z: -50.5 }, { x: 9.8, z: -50.5 }],
    crossingIntersectionId: "int_school",
    crossingAxis: "ew",
    greeting: "Always wait for the green pedestrian signal before crossing!",
    minQuality: "high",
  },
];

export function getScheduleDensityMultiplier(
  locationType: PedestrianLocationType,
  hour: number,
  rainIntensity = 0
): number {
  const h = normalizeHour(hour);
  let base = 0.5;
  switch (locationType) {
    case "school":
      base = h >= 8 && h < 16 ? 1.0 : h >= 16 && h < 18 ? 0.45 : 0.15;
      break;
    case "mall":
      base = h >= 11 && h < 21.5 ? 1.0 : h >= 9 && h < 11 ? 0.55 : 0.1;
      break;
    case "residential":
      base = (h >= 6 && h < 10) || (h >= 17 && h < 21) ? 1.0 : h >= 10 && h < 17 ? 0.6 : 0.15;
      break;
    case "bus_stop":
      base = (h >= 7 && h < 11) || (h >= 16.5 && h < 21) ? 1.0 : 0.45;
      break;
    case "street":
      base = h >= 7 && h < 22 ? 0.9 : 0.2;
      break;
  }
  const weatherMult = rainIntensity > 0.6 ? 0.4 : rainIntensity > 0.2 ? 0.7 : 1.0;
  return Math.max(0.1, Math.min(1, base * weatherMult));
}

export function canPedestrianCrossSafely(
  intr: TrafficIntersectionDef,
  axis: "ns" | "ew",
  elapsedSec: number
): boolean {
  const snap = getTrafficSignalState(intr, elapsedSec);
  return axis === "ns" ? snap.pedSafeNS : snap.pedSafeEW;
}

// ============================================================================
// 4. ADVANCED INDIAN TRAFFIC DENSITY & CITY BUS ROUTE
// ============================================================================

export function getTrafficDensityMultiplier(hour: number): number {
  const h = normalizeHour(hour);
  if ((h >= 7.5 && h < 10.5) || (h >= 17.0 && h < 20.5)) return 1.0; // rush hour
  if (h >= 10.5 && h < 17.0) return 0.72; // moderate afternoon
  if (h >= 20.5 && h < 23.0) return 0.48; // evening wind-down
  return 0.25; // late night
}

export interface BusRouteState {
  z: number;
  speed: number;
  dir: 1 | -1;
  dwellTimer: number;
  currentStopName: string | null;
}

export const ANNA_SALAI_BUS_STOPS: Array<{ name: string; z: number }> = [
  { name: "Adyar Bus Stop", z: 45 },
  { name: "School Junction Stop", z: -48 },
  { name: "Mylapore Square Stop", z: -135 },
  { name: "Research Park Gate", z: -295 },
];

export function stepBusRoute(
  bus: BusRouteState,
  dt: number,
  maxSpeed = 9.5
): BusRouteState {
  const safeDt = Math.max(0, Math.min(dt, 0.05));
  if (bus.dwellTimer > 0) {
    const nextDwell = Math.max(0, bus.dwellTimer - safeDt);
    return {
      ...bus,
      speed: 0,
      dwellTimer: nextDwell,
      currentStopName: nextDwell > 0 ? bus.currentStopName : null,
    };
  }

  let nextZ = bus.z + bus.dir * maxSpeed * safeDt;
  let currentStopName: string | null = null;
  let dwellTimer = 0;

  for (const stop of ANNA_SALAI_BUS_STOPS) {
    const crossed =
      (bus.dir === -1 && bus.z > stop.z && nextZ <= stop.z) ||
      (bus.dir === 1 && bus.z < stop.z && nextZ >= stop.z);
    if (crossed) {
      nextZ = stop.z;
      currentStopName = stop.name;
      dwellTimer = 3.5;
      break;
    }
  }

  let nextDir = bus.dir;
  if (nextZ <= -310) {
    nextZ = -310;
    nextDir = 1;
  } else if (nextZ >= 95) {
    nextZ = 95;
    nextDir = -1;
  }

  return {
    z: nextZ,
    speed: dwellTimer > 0 ? 0 : maxSpeed,
    dir: nextDir,
    dwellTimer,
    currentStopName,
  };
}

// ============================================================================
// 5. ACTIVE INDIAN BUSINESSES & SHOPS
// ============================================================================

export type BusinessCategory =
  | "tea_shop"
  | "food_stall"
  | "grocery"
  | "clothing"
  | "electronics"
  | "restaurant"
  | "pharmacy"
  | "supermarket"
  | "mall_shop"
  | "food_court";

export interface ChennaiBusinessDef {
  id: string;
  name: string;
  category: BusinessCategory;
  districtId: string;
  openHour: number;
  closeHour: number; // may exceed 24 for late-night (e.g. 24 = midnight)
  menu?: Array<{ item: string; priceInr: number }>;
  closedNote: string;
}

export interface BusinessRuntimeState {
  isOpen: boolean;
  lightsOn: boolean;
  workerActive: boolean;
  customerFactor: number;
  statusLabel: string;
}

export const CHENNAI_BUSINESSES: ChennaiBusinessDef[] = [
  {
    id: "biz_adyar_chai",
    name: "Adyar Degree Chai Corner",
    category: "tea_shop",
    districtId: "adyar",
    openHour: 5.5,
    closeHour: 22.0,
    menu: [
      { item: "Filter Coffee", priceInr: 25 },
      { item: "Ginger Masala Chai", priceInr: 20 },
      { item: "Hot Samosa (2 pcs)", priceInr: 30 },
    ],
    closedNote: "Opens at 5:30 AM for morning chai.",
  },
  {
    id: "biz_adyar_grocer",
    name: "Kaveri Fresh Provision Store",
    category: "grocery",
    districtId: "adyar",
    openHour: 7.0,
    closeHour: 21.5,
    closedNote: "Opens at 7:00 AM.",
  },
  {
    id: "biz_pharmacy",
    name: "Coromandel Care Pharmacy",
    category: "pharmacy",
    districtId: "egmore",
    openHour: 0,
    closeHour: 24,
    closedNote: "Open 24 hours.",
  },
  {
    id: "biz_tnagar_cart",
    name: "Marina Chaat & Dosa Cart",
    category: "food_stall",
    districtId: "tnagar",
    openHour: 15.0,
    closeHour: 23.0,
    menu: [
      { item: "Masala Dosa", priceInr: 70 },
      { item: "Pani Puri", priceInr: 40 },
      { item: "Rose Milk", priceInr: 35 },
    ],
    closedNote: "Evening stall opens at 3:00 PM.",
  },
  {
    id: "biz_silk",
    name: "Kanchipuram Silk & Looms",
    category: "clothing",
    districtId: "tnagar",
    openHour: 10.0,
    closeHour: 21.5,
    closedNote: "Mall store opens at 10:00 AM.",
  },
  {
    id: "biz_elec",
    name: "Anna Electronics Hub",
    category: "electronics",
    districtId: "tnagar",
    openHour: 10.0,
    closeHour: 21.5,
    closedNote: "Mall store opens at 10:00 AM.",
  },
  {
    id: "biz_fash",
    name: "Deccan Apparel Gallery",
    category: "mall_shop",
    districtId: "tnagar",
    openHour: 10.5,
    closeHour: 22.0,
    closedNote: "Mall store opens at 10:30 AM.",
  },
  {
    id: "biz_arcade",
    name: "Orbit Arcade & Books",
    category: "mall_shop",
    districtId: "tnagar",
    openHour: 11.0,
    closeHour: 22.0,
    closedNote: "Opens at 11:00 AM.",
  },
  {
    id: "biz_food_court",
    name: "Mylapore Food Court",
    category: "food_court",
    districtId: "tnagar",
    openHour: 10.5,
    closeHour: 22.5,
    menu: [
      { item: "Idli Sambar", priceInr: 55 },
      { item: "Ghee Roast Dosa", priceInr: 95 },
      { item: "Fresh Mango Juice", priceInr: 60 },
    ],
    closedNote: "Food court opens at 10:30 AM.",
  },
  {
    id: "biz_super",
    name: "SouthCity Supermarket",
    category: "supermarket",
    districtId: "mylapore",
    openHour: 7.5,
    closeHour: 22.0,
    closedNote: "Opens at 7:30 AM.",
  },
];

export function getBusinessState(
  biz: ChennaiBusinessDef,
  hour: number
): BusinessRuntimeState {
  const h = normalizeHour(hour);
  const isOpen =
    biz.openHour === 0 && biz.closeHour === 24
      ? true
      : h >= biz.openHour && h < biz.closeHour;
  const duskOrNight = h >= 18.0 || h < 6.5;
  const peakFactor =
    biz.category === "tea_shop"
      ? h >= 6 && h < 10.5 || h >= 16.5 && h < 20
        ? 1.0
        : 0.55
      : biz.category === "food_court" || biz.category === "food_stall"
        ? h >= 12 && h < 15 || h >= 18 && h < 21.5
          ? 1.0
          : 0.5
        : h >= 11 && h < 20.5
          ? 0.9
          : 0.45;
  return {
    isOpen,
    lightsOn: isOpen && (duskOrNight || biz.category === "mall_shop" || biz.category === "food_court" || biz.category === "electronics"),
    workerActive: isOpen,
    customerFactor: isOpen ? peakFactor : 0,
    statusLabel: isOpen ? "OPEN" : "CLOSED",
  };
}

// ============================================================================
// 6. ENVIRONMENTAL AUDIO ZONES & PREFERENCES
// ============================================================================

export type AmbienceZone =
  | "residential"
  | "main_road"
  | "commercial"
  | "school"
  | "mall"
  | "food_court"
  | "bus_stop"
  | "railway"
  | "beach";

export interface AudioPreferences {
  masterVolume: number; // 0..1
  musicVolume: number;
  effectsVolume: number;
  environmentVolume: number;
  muted: boolean;
}

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  masterVolume: 0.65,
  musicVolume: 0.4,
  effectsVolume: 0.7,
  environmentVolume: 0.55,
  muted: false,
};

export function resolveAmbienceZone(params: {
  x: number;
  z: number;
  insideBuildingId?: string | null;
}): AmbienceZone {
  const { x, z, insideBuildingId } = params;
  if (insideBuildingId === "school") return "school";
  if (insideBuildingId === "mall") return "mall";
  if (x >= 195) return "beach";
  if (x >= 115 && z <= -150 && z >= -225) return "railway";
  if (x >= 95 && z >= -100 && z <= -10) return "commercial";
  if (Math.abs(x) < 18 && z >= -340 && z <= 90) return "main_road";
  if (x <= -75 && z >= -90 && z <= -25) return "school";
  return "residential";
}

// ============================================================================
// 7. DYNAMIC LOCATION-, TIME-, WEATHER- & TRAFFIC-BASED OPTIONAL MISSIONS
// ============================================================================

export interface DynamicCityMissionDef {
  id: string;
  title: string;
  description: string;
  kind: "location" | "time" | "weather" | "traffic";
  targetDistrict: string;
  minHour?: number;
  maxHour?: number;
  requiresRain?: boolean;
  rewardXp: number;
}

export const DYNAMIC_CITY_MISSIONS: DynamicCityMissionDef[] = [
  {
    id: "dyn_m_chai",
    title: "Morning Chai at Adyar",
    description: "Visit Adyar Degree Chai Corner during morning hours (5:30–11:00 AM).",
    kind: "time",
    targetDistrict: "adyar",
    minHour: 5.5,
    maxHour: 11.0,
    rewardXp: 40,
  },
  {
    id: "dyn_m_shelter",
    title: "Rainy Day Shelter",
    description: "Head inside City School, T. Nagar Mall, or a bus stop during rainfall.",
    kind: "weather",
    targetDistrict: "tnagar",
    requiresRain: true,
    rewardXp: 55,
  },
  {
    id: "dyn_m_cross",
    title: "Safe Signal Crossing",
    description: "Observe the Anna Salai signal junction and cross only on a safe green phase.",
    kind: "traffic",
    targetDistrict: "mylapore",
    rewardXp: 50,
  },
  {
    id: "dyn_m_night",
    title: "Chennai After Dusk",
    description: "Explore the lit Mylapore Square after sunset (6:30 PM–5:00 AM).",
    kind: "time",
    targetDistrict: "mylapore",
    minHour: 18.5,
    maxHour: 5.0,
    rewardXp: 60,
  },
  {
    id: "dyn_m_foodcourt",
    title: "Evening Mall Food Court",
    description: "Visit T. Nagar Mall's 2F Food Court during peak opening hours.",
    kind: "location",
    targetDistrict: "tnagar",
    minHour: 10.5,
    maxHour: 22.5,
    rewardXp: 45,
  },
];

export function evaluateMissionEligibility(
  mission: DynamicCityMissionDef,
  ctx: { hour: number; rainIntensity: number }
): boolean {
  const h = normalizeHour(ctx.hour);
  if (mission.requiresRain && ctx.rainIntensity < 0.2) return false;
  if (mission.minHour !== undefined && mission.maxHour !== undefined) {
    if (mission.minHour <= mission.maxHour) {
      if (h < mission.minHour || h > mission.maxHour) return false;
    } else {
      // Overnight window (e.g. 18.5 -> 5.0)
      if (h < mission.minHour && h > mission.maxHour) return false;
    }
  }
  return true;
}

// ============================================================================
// 8. PERSISTENT CITY SIMULATION SAVE SNAPSHOT (safe migration, no transient state)
// ============================================================================

export const CITY_SIM_STORAGE_KEY = "moonpaati_city_sim_v1";

export interface PersistedCitySimState {
  hour: number;
  day: number;
  weather: WeatherType;
  roadWetness: number;
  completedMissionIds: string[];
  audio: AudioPreferences;
}

export const INITIAL_PERSISTED_CITY_SIM: PersistedCitySimState = {
  hour: INITIAL_WORLD_CLOCK.hour,
  day: INITIAL_WORLD_CLOCK.day,
  weather: "clear",
  roadWetness: 0,
  completedMissionIds: [],
  audio: DEFAULT_AUDIO_PREFERENCES,
};

export function migratePersistedCitySim(raw: unknown): PersistedCitySimState {
  if (!raw || typeof raw !== "object") return { ...INITIAL_PERSISTED_CITY_SIM };
  const o = raw as Partial<PersistedCitySimState>;
  const weather: WeatherType =
    o.weather && o.weather in CHENNAI_WEATHER_PRESETS ? o.weather : "clear";
  return {
    hour: typeof o.hour === "number" && Number.isFinite(o.hour) ? normalizeHour(o.hour) : INITIAL_WORLD_CLOCK.hour,
    day: typeof o.day === "number" && o.day >= 1 ? Math.floor(o.day) : 1,
    weather,
    roadWetness: typeof o.roadWetness === "number" ? Math.max(0, Math.min(1, o.roadWetness)) : 0,
    completedMissionIds: Array.isArray(o.completedMissionIds)
      ? o.completedMissionIds.filter((x): x is string => typeof x === "string")
      : [],
    audio: {
      masterVolume: typeof o.audio?.masterVolume === "number" ? Math.max(0, Math.min(1, o.audio.masterVolume)) : DEFAULT_AUDIO_PREFERENCES.masterVolume,
      musicVolume: typeof o.audio?.musicVolume === "number" ? Math.max(0, Math.min(1, o.audio.musicVolume)) : DEFAULT_AUDIO_PREFERENCES.musicVolume,
      effectsVolume: typeof o.audio?.effectsVolume === "number" ? Math.max(0, Math.min(1, o.audio.effectsVolume)) : DEFAULT_AUDIO_PREFERENCES.effectsVolume,
      environmentVolume: typeof o.audio?.environmentVolume === "number" ? Math.max(0, Math.min(1, o.audio.environmentVolume)) : DEFAULT_AUDIO_PREFERENCES.environmentVolume,
      muted: typeof o.audio?.muted === "boolean" ? o.audio.muted : false,
    },
  };
}
