/**
 * PHASE 14 — BATCH 6 (PHASES 026–030): MOON WORLD & SPACE EXPLORATION
 * - Phase 026: Multiple Lunar Biomes
 * - Phase 027: Deep Lunar Cave Networks
 * - Phase 028: Giant Lunar Craters
 * - Phase 029: Abandoned Research Stations
 * - Phase 030: Buried Alien Structures
 */

export interface LunarBiomeDef {
  id: string;
  name: string;
  pos: [number, number, number];
  surfaceColor: string;
  accentHex: string;
  rockComposition: string;
}

export const LUNAR_BIOMES_5: LunarBiomeDef[] = [
  { id: "bio_mare", name: "Basalt Mare Plains", pos: [0, 0, -60], surfaceColor: "#334155", accentHex: "#38BDF8", rockComposition: "Iron-rich basalt regolith" },
  { id: "bio_highlands", name: "Silver Highland Ridges", pos: [140, 0, -120], surfaceColor: "#94a3b8", accentHex: "#E2E8F0", rockComposition: "Anorthosite silicate crust" },
  { id: "bio_polar", name: "Polar Ice Shadowlands", pos: [-160, 0, -150], surfaceColor: "#1e293b", accentHex: "#67E8F9", rockComposition: "Cryo-regolith & water ice" },
  { id: "bio_titanium", name: "Titanium Crater Basin", pos: [165, 0, 110], surfaceColor: "#475569", accentHex: "#FACC15", rockComposition: "Ilmenite titanium ore" },
  { id: "bio_crystal", name: "Biolume Crystal Rift", pos: [-140, 0, 125], surfaceColor: "#312e81", accentHex: "#C084FC", rockComposition: "Quartzite & alien crystal" },
];

export interface LunarCaveDef {
  id: string;
  name: string;
  pos: [number, number, number];
  depthM: number;
  discovery: string;
}

export const DEEP_LUNAR_CAVES: LunarCaveDef[] = [
  { id: "cave_tranq", name: "Tranquillitatis Lava Cavern", pos: [-85, 0, -95], depthM: 120, discovery: "Sub-surface basaltic archways" },
  { id: "cave_ice", name: "Shackleton Cryo-Grotto", pos: [-155, 0, -135], depthM: 185, discovery: "Frozen ancient comet ice veins" },
  { id: "cave_obsidian", name: "Obsidian Rift Passage", pos: [-130, 0, 115], depthM: 240, discovery: "Resonant crystalline cavern" },
];

export interface GiantCraterDef {
  id: string;
  name: string;
  pos: [number, number, number];
  radiusM: number;
  rareResource: string;
}

export const GIANT_LUNAR_CRATERS: GiantCraterDef[] = [
  { id: "crater_tycho", name: "Tycho-Prime Impact Rim", pos: [150, 0, 95], radiusM: 26, rareResource: "Helium-3 Regolith" },
  { id: "crater_copernicus", name: "Copernicus Ejecta Ring", pos: [125, 0, -110], radiusM: 22, rareResource: "Pure Titanium Ilmenite" },
];

export interface AbandonedStationDef {
  id: string;
  name: string;
  pos: [number, number, number];
  logTitle: string;
  logText: string;
}

export const ABANDONED_LUNAR_STATIONS: AbandonedStationDef[] = [
  {
    id: "st_selene4",
    name: "Outpost Selene-4",
    pos: [95, 0, 130],
    logTitle: "Selene-4 Emergency Log #19",
    logText: "Deep seismic resonance detected beneath Sector S55 before evacuating to Earth orbit.",
  },
  {
    id: "st_surveyor",
    name: "Surveyor Relay Alpha",
    pos: [-95, 0, 145],
    logTitle: "Surveyor Telemetry #04",
    logText: "Solar panels dusted over; underground harmonics match buried alien monolith coordinates.",
  },
];

export interface BuriedAlienStructureDef {
  id: string;
  name: string;
  pos: [number, number, number];
  runeSequence: string;
  loreReward: string;
}

export const BURIED_ALIEN_STRUCTURES: BuriedAlienStructureDef[] = [
  {
    id: "alien_obelisk",
    name: "Obsidian Obelisk Vault",
    pos: [-145, 0, 135],
    runeSequence: "MOON-7",
    loreReward: "Ancient lunar beacon calibrated — harmonic resonance mapped across S55.",
  },
];

export interface MoonExplorationBatch6State {
  discoveredBiomeIds: string[];
  exploredCaveIds: string[];
  surveyedCraterIds: string[];
  recoveredLogIds: string[];
  alignedAlienIds: string[];
  explorationXp: number;
}

export function createInitialMoonBatch6State(): MoonExplorationBatch6State {
  return {
    discoveredBiomeIds: ["bio_mare"],
    exploredCaveIds: [],
    surveyedCraterIds: [],
    recoveredLogIds: [],
    alignedAlienIds: [],
    explorationXp: 0,
  };
}

export function exploreLunarCave(state: MoonExplorationBatch6State, caveId: string) {
  const cave = DEEP_LUNAR_CAVES.find((c) => c.id === caveId);
  if (!cave || state.exploredCaveIds.includes(caveId)) return { ok: false, next: state };
  return {
    ok: true,
    cave,
    next: {
      ...state,
      exploredCaveIds: [...state.exploredCaveIds, caveId],
      explorationXp: state.explorationXp + 80,
    },
  };
}

export function surveyGiantCrater(state: MoonExplorationBatch6State, craterId: string) {
  const crater = GIANT_LUNAR_CRATERS.find((c) => c.id === craterId);
  if (!crater || state.surveyedCraterIds.includes(craterId)) return { ok: false, next: state };
  return {
    ok: true,
    crater,
    next: {
      ...state,
      surveyedCraterIds: [...state.surveyedCraterIds, craterId],
      explorationXp: state.explorationXp + 95,
    },
  };
}

export function recoverStationLog(state: MoonExplorationBatch6State, stationId: string) {
  const st = ABANDONED_LUNAR_STATIONS.find((s) => s.id === stationId);
  if (!st || state.recoveredLogIds.includes(stationId)) return { ok: false, next: state };
  return {
    ok: true,
    station: st,
    next: {
      ...state,
      recoveredLogIds: [...state.recoveredLogIds, stationId],
      explorationXp: state.explorationXp + 110,
    },
  };
}

export function alignAlienStructure(state: MoonExplorationBatch6State, structureId: string, code: string) {
  const st = BURIED_ALIEN_STRUCTURES.find((s) => s.id === structureId);
  if (!st) return { ok: false, next: state, error: "Structure not found." };
  if (code.trim().toUpperCase() !== st.runeSequence) {
    return { ok: false, next: state, error: "Harmonic rune mismatch." };
  }
  if (state.alignedAlienIds.includes(structureId)) return { ok: true, next: state, structure: st };
  return {
    ok: true,
    structure: st,
    next: {
      ...state,
      alignedAlienIds: [...state.alignedAlienIds, structureId],
      explorationXp: state.explorationXp + 160,
    },
  };
}
