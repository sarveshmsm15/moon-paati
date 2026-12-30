/**
 * PHASE 14 — BATCH 3 (PHASES 011–015):
 * - Phase 011: Futuristic Hospital (Emergency Departments, Non-Graphic Rescue & Bio-Telemetry Missions)
 * - Phase 012: Advanced Research Laboratories (Interactive Experiments, Samples & Tech Unlocks)
 * - Phase 013: Underground Research Facilities (Hidden Sub-Level B3 Vault & Security Puzzles)
 * - Phase 014: Futuristic Shopping Mall (Interactive Stores, Tech/Gift Items & Optional Missions)
 * - Phase 015: Dynamic Monsoon & Weather Missions (Weather-Dependent Field Objectives)
 */

import type { WeatherType } from "./phase13e";

// ============================================================================
// PHASE 011 — FUTURISTIC HOSPITAL
// ============================================================================

export const CHENNAI_HOSPITAL_POS: [number, number, number] = [78, 0, -108];

export interface HospitalRescueMission {
  id: string;
  department: string;
  title: string;
  detail: string;
  rewardXp: number;
}

export const HOSPITAL_RESCUE_MISSIONS: HospitalRescueMission[] = [
  { id: "hosp_med_drone", department: "Emergency Dispatch", title: "Deliver Bio-Telemetry Kit", detail: "Route an autonomous medical kit to Adyar Coastal Clinic.", rewardXp: 60 },
  { id: "hosp_zero_g", department: "Astronaut Med-Bay", title: "Pre-Flight Vitals Calibration", detail: "Verify Rex's 1G-to-0.16G vestibular baseline scan.", rewardXp: 75 },
  { id: "hosp_monsoon", department: "Disaster Response", title: "Monsoon Relief Supply Sync", detail: "Coordinate clean water & first-aid pods for South Chennai.", rewardXp: 80 },
];

// ============================================================================
// PHASE 012 — ADVANCED RESEARCH LABORATORIES
// ============================================================================

export interface LabExperimentDef {
  id: string;
  labName: string;
  title: string;
  techUnlock: string;
  rewardXp: number;
}

export const RESEARCH_LAB_EXPERIMENTS: LabExperimentDef[] = [
  { id: "lab_composite", labName: "Materials Lab A", title: "Carbon-Titanium Thermal Test", techUnlock: "Heatshield Coating v2", rewardXp: 90 },
  { id: "lab_regolith", labName: "Lunar Sim Lab B", title: "Regolith Oxygen Extraction", techUnlock: "Sabatier Micro-Reactor", rewardXp: 110 },
  { id: "lab_cryo", labName: "Propulsion Lab C", title: "Cryo-Methane Injector Balance", techUnlock: "Efficient Thruster Nozzle", rewardXp: 120 },
];

// ============================================================================
// PHASE 013 — UNDERGROUND RESEARCH FACILITIES
// ============================================================================

export const UNDERGROUND_VAULT_POS: [number, number, number] = [0, 0, -342];

export interface UndergroundPuzzleDef {
  id: string;
  sectorName: string;
  prompt: string;
  correctCode: string;
  discoveryNote: string;
}

export const UNDERGROUND_VAULT_PUZZLES: UndergroundPuzzleDef[] = [
  {
    id: "ug_b3_gate",
    sectorName: "Sub-Level B3 • Deep Archive",
    prompt: "Enter Wildarion Launch Sequence Code (500 parts / 7 stages → '507'):",
    correctCode: "507",
    discoveryNote: "Unlocked Dr. Mitu's early lunar anomaly telemetry logs from Sector S55.",
  },
];

// ============================================================================
// PHASE 014 — FUTURISTIC SHOPPING MALL
// ============================================================================

export interface MallSmartItem {
  id: string;
  storeName: string;
  itemName: string;
  priceInr: number;
  category: "tech" | "gift" | "snack";
}

export const MALL_SMART_ITEMS: MallSmartItem[] = [
  { id: "mall_holo_watch", storeName: "Madras Holo-Tech", itemName: "Solar Chrono Band", priceInr: 450, category: "tech" },
  { id: "mall_star_atlas", storeName: "Marina Book & Star", itemName: "Pocket Lunar Star-Chart", priceInr: 220, category: "gift" },
  { id: "mall_mango_fizz", storeName: "T. Nagar Sky-Cafe", itemName: "Sparkling Alphonso Fizz", priceInr: 90, category: "snack" },
];

// ============================================================================
// PHASE 015 — DYNAMIC MONSOON & WEATHER MISSIONS
// ============================================================================

export interface WeatherDependentMission {
  id: string;
  title: string;
  requiredWeather: WeatherType[];
  rewardXp: number;
  detail: string;
}

export const MONSOON_WEATHER_MISSIONS: WeatherDependentMission[] = [
  {
    id: "wx_storm_sensor",
    title: "Monsoon Storm Barometer Sync",
    requiredWeather: ["light_rain", "heavy_rain", "thunderstorm"],
    rewardXp: 100,
    detail: "Available during rainfall: calibrate atmospheric moisture sensors at Marina.",
  },
  {
    id: "wx_solar_clear",
    title: "Clear-Sky Solar Array Peak Test",
    requiredWeather: ["clear"],
    rewardXp: 85,
    detail: "Available in clear weather: benchmark Wildarion HQ rooftop solar output.",
  },
];

// ============================================================================
// UNIFIED STATE & PURE TRANSITIONS FOR PHASES 011–015
// ============================================================================

export interface CityScienceAndLifeState {
  completedHospitalIds: string[];
  completedLabIds: string[];
  unlockedTechs: string[];
  solvedVaultIds: string[];
  purchasedMallItemIds: string[];
  completedWeatherMissionIds: string[];
  totalScienceXp: number;
}

export function createInitialCityScienceState(): CityScienceAndLifeState {
  return {
    completedHospitalIds: [],
    completedLabIds: [],
    unlockedTechs: [],
    solvedVaultIds: [],
    purchasedMallItemIds: [],
    completedWeatherMissionIds: [],
    totalScienceXp: 0,
  };
}

export function completeHospitalMission(
  state: CityScienceAndLifeState,
  missionId: string
): { ok: boolean; next: CityScienceAndLifeState; mission?: HospitalRescueMission; error?: string } {
  const m = HOSPITAL_RESCUE_MISSIONS.find((x) => x.id === missionId);
  if (!m) return { ok: false, next: state, error: "Hospital mission not found." };
  if (state.completedHospitalIds.includes(missionId)) return { ok: false, next: state, error: "Already completed." };
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      completedHospitalIds: [...state.completedHospitalIds, missionId],
      totalScienceXp: state.totalScienceXp + m.rewardXp,
    },
  };
}

export function completeLabExperiment(
  state: CityScienceAndLifeState,
  expId: string
): { ok: boolean; next: CityScienceAndLifeState; exp?: LabExperimentDef; error?: string } {
  const exp = RESEARCH_LAB_EXPERIMENTS.find((x) => x.id === expId);
  if (!exp) return { ok: false, next: state, error: "Experiment not found." };
  if (state.completedLabIds.includes(expId)) return { ok: false, next: state, error: "Experiment already completed." };
  return {
    ok: true,
    exp,
    next: {
      ...state,
      completedLabIds: [...state.completedLabIds, expId],
      unlockedTechs: Array.from(new Set([...state.unlockedTechs, exp.techUnlock])),
      totalScienceXp: state.totalScienceXp + exp.rewardXp,
    },
  };
}

export function solveUndergroundPuzzle(
  state: CityScienceAndLifeState,
  puzzleId: string,
  enteredCode: string
): { ok: boolean; next: CityScienceAndLifeState; puzzle?: UndergroundPuzzleDef; error?: string } {
  const p = UNDERGROUND_VAULT_PUZZLES.find((x) => x.id === puzzleId);
  if (!p) return { ok: false, next: state, error: "Vault puzzle not found." };
  if (enteredCode.trim() !== p.correctCode) return { ok: false, next: state, error: "Incorrect security code." };
  if (state.solvedVaultIds.includes(puzzleId)) return { ok: true, next: state, puzzle: p };
  return {
    ok: true,
    puzzle: p,
    next: {
      ...state,
      solvedVaultIds: [...state.solvedVaultIds, puzzleId],
      totalScienceXp: state.totalScienceXp + 150,
    },
  };
}

export function purchaseMallItem(
  state: CityScienceAndLifeState,
  itemId: string
): { ok: boolean; next: CityScienceAndLifeState; item?: MallSmartItem; error?: string } {
  const item = MALL_SMART_ITEMS.find((x) => x.id === itemId);
  if (!item) return { ok: false, next: state, error: "Mall item not found." };
  if (state.purchasedMallItemIds.includes(itemId)) return { ok: false, next: state, error: "Item already owned." };
  return {
    ok: true,
    item,
    next: {
      ...state,
      purchasedMallItemIds: [...state.purchasedMallItemIds, itemId],
      totalScienceXp: state.totalScienceXp + 35,
    },
  };
}

export function completeWeatherMission(
  state: CityScienceAndLifeState,
  missionId: string,
  currentWeather: WeatherType
): { ok: boolean; next: CityScienceAndLifeState; mission?: WeatherDependentMission; error?: string } {
  const m = MONSOON_WEATHER_MISSIONS.find((x) => x.id === missionId);
  if (!m) return { ok: false, next: state, error: "Weather mission not found." };
  if (!m.requiredWeather.includes(currentWeather)) {
    return { ok: false, next: state, error: `Requires weather: ${m.requiredWeather.join(" or ")}.` };
  }
  if (state.completedWeatherMissionIds.includes(missionId)) {
    return { ok: false, next: state, error: "Already completed." };
  }
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      completedWeatherMissionIds: [...state.completedWeatherMissionIds, missionId],
      totalScienceXp: state.totalScienceXp + m.rewardXp,
    },
  };
}
