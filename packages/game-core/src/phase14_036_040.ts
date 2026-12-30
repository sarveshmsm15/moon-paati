/**
 * PHASE 14 — BATCH 8 (PHASES 036–040): ROVER, MINING, CRYSTALS, WATER ICE & METEORS
 * - Phase 036: Lunar Rover Exploration
 * - Phase 037: Moon Mining Operations
 * - Phase 038: Rare Crystal Discoveries
 * - Phase 039: Underground Water Ice
 * - Phase 040: Meteor Shower Events
 */

export interface LunarRoverSpec {
  id: string;
  name: string;
  topSpeedMps: number;
  storageSlots: number;
  batteryDrainPerSec: number;
}

export const LUNAR_ROVER_SPECS: LunarRoverSpec[] = [
  { id: "rover_scout", name: "Wildarion Scout Mk-II", topSpeedMps: 22, storageSlots: 8, batteryDrainPerSec: 0.4 },
  { id: "rover_hauler", name: "Titanium Cargo Hauler", topSpeedMps: 16, storageSlots: 20, batteryDrainPerSec: 0.65 },
  { id: "rover_polar", name: "Cryo-Polar Explorer", topSpeedMps: 19, storageSlots: 12, batteryDrainPerSec: 0.5 },
];

export interface MoonMiningSiteDef {
  id: string;
  name: string;
  pos: [number, number, number];
  oreType: string;
  yieldUnits: number;
}

export const MOON_MINING_SITES: MoonMiningSiteDef[] = [
  { id: "mine_ilmenite", name: "Ilmenite Ridge Rig", pos: [110, 0, -45], oreType: "Titanium Ilmenite", yieldUnits: 12 },
  { id: "mine_basalt", name: "Basalt Core Extractor", pos: [-110, 0, -40], oreType: "Helium-3 Regolith", yieldUnits: 10 },
];

export interface RareCrystalDef {
  id: string;
  name: string;
  pos: [number, number, number];
  rarity: "Rare" | "Epic" | "Mythic";
  colorHex: string;
  scienceValue: number;
}

export const RARE_LUNAR_CRYSTALS: RareCrystalDef[] = [
  { id: "cry_selenite", name: "Selenite Prism", pos: [-135, 0, 108], rarity: "Rare", colorHex: "#38BDF8", scienceValue: 120 },
  { id: "cry_astral", name: "Astral Quartz", pos: [138, 0, 75], rarity: "Epic", colorHex: "#C084FC", scienceValue: 200 },
  { id: "cry_he3", name: "Helium-3 Geode", pos: [-148, 0, -125], rarity: "Mythic", colorHex: "#FACC15", scienceValue: 320 },
];

export interface WaterIceDepositDef {
  id: string;
  name: string;
  pos: [number, number, number];
  purityPct: number;
  litersYield: number;
}

export const WATER_ICE_DEPOSITS: WaterIceDepositDef[] = [
  { id: "ice_shackleton", name: "Shackleton Deep Ice Vein", pos: [-160, 0, -142], purityPct: 94, litersYield: 45 },
  { id: "ice_north", name: "North Pole Permafrost", pos: [70, 0, -155], purityPct: 88, litersYield: 35 },
];

export interface MoonBatch8State {
  activeRoverId: string;
  roverBatteryPct: number;
  headlightsOn: boolean;
  minedSiteIds: string[];
  totalOreUnits: number;
  collectedCrystalIds: string[];
  extractedIceIds: string[];
  totalWaterLiters: number;
  meteorShowerActive: boolean;
  meteorImpactsRecovered: number;
}

export function createInitialMoonBatch8State(): MoonBatch8State {
  return {
    activeRoverId: "rover_scout",
    roverBatteryPct: 100,
    headlightsOn: true,
    minedSiteIds: [],
    totalOreUnits: 0,
    collectedCrystalIds: [],
    extractedIceIds: [],
    totalWaterLiters: 0,
    meteorShowerActive: false,
    meteorImpactsRecovered: 0,
  };
}

export function runMiningOperation(state: MoonBatch8State, siteId: string) {
  const site = MOON_MINING_SITES.find((s) => s.id === siteId);
  if (!site || state.minedSiteIds.includes(siteId)) return { ok: false, next: state };
  return {
    ok: true,
    site,
    next: {
      ...state,
      minedSiteIds: [...state.minedSiteIds, siteId],
      totalOreUnits: state.totalOreUnits + site.yieldUnits,
    },
  };
}

export function collectRareCrystal(state: MoonBatch8State, crystalId: string) {
  const c = RARE_LUNAR_CRYSTALS.find((x) => x.id === crystalId);
  if (!c || state.collectedCrystalIds.includes(crystalId)) return { ok: false, next: state };
  return {
    ok: true,
    crystal: c,
    next: {
      ...state,
      collectedCrystalIds: [...state.collectedCrystalIds, crystalId],
    },
  };
}

export function extractWaterIce(state: MoonBatch8State, depositId: string) {
  const d = WATER_ICE_DEPOSITS.find((x) => x.id === depositId);
  if (!d || state.extractedIceIds.includes(depositId)) return { ok: false, next: state };
  return {
    ok: true,
    deposit: d,
    next: {
      ...state,
      extractedIceIds: [...state.extractedIceIds, depositId],
      totalWaterLiters: state.totalWaterLiters + d.litersYield,
    },
  };
}

export function recoverMeteorImpact(state: MoonBatch8State): MoonBatch8State {
  return {
    ...state,
    meteorImpactsRecovered: state.meteorImpactsRecovered + 1,
    totalOreUnits: state.totalOreUnits + 5,
  };
}
