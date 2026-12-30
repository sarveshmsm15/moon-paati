/**
 * PHASE 14 — BATCH 30 (PHASES 146–150): CUSTOMISATION, GARAGES, EARTH RACING, ROVER COMPS & SPACE RESCUE
 * - Phase 146: Vehicle Customisation
 * - Phase 147: Vehicle Garages
 * - Phase 148: Earth Racing
 * - Phase 149: Lunar Rover Competitions
 * - Phase 150: Space Rescue Transportation
 */

export interface VehiclePaintDef {
  id: string;
  name: string;
  hex: string;
  finish: "Metallic Clearcoat" | "Satin Matte" | "Pearl Gloss";
}

export const VEHICLE_PAINT_PRESETS: VehiclePaintDef[] = [
  { id: "pnt_gold", name: "Wildarion Gold", hex: "#F59E0B", finish: "Metallic Clearcoat" },
  { id: "pnt_cyan", name: "Cyber Cyan", hex: "#38BDF8", finish: "Pearl Gloss" },
  { id: "pnt_crimson", name: "Crimson Apex", hex: "#EF4444", finish: "Metallic Clearcoat" },
  { id: "pnt_stealth", name: "Stealth Obsidian", hex: "#334155", finish: "Satin Matte" },
];

export interface GarageUpgradeDef {
  id: string;
  name: string;
  statBoost: string;
}

export const GARAGE_UPGRADES: GarageUpgradeDef[] = [
  { id: "upg_susp", name: "Adaptive Carbon Suspension", statBoost: "+18% Cornering Grip" },
  { id: "upg_batt", name: "Quantum Solid-State Pack", statBoost: "+30% Range & Boost" },
  { id: "upg_brake", name: "Ceramic Regen Rotors", statBoost: "+22% Braking Stability" },
];

export interface RacingEventDef {
  id: string;
  title: string;
  world: "Earth" | "Moon";
  laps: number;
}

export const RACING_COMPETITIONS: RacingEventDef[] = [
  { id: "race_marina", title: "Marina Coastal Grand Prix", world: "Earth", laps: 3 },
  { id: "race_shackleton", title: "Shackleton Crater Time Trial", world: "Moon", laps: 2 },
];

export interface SpaceRescueMissionDef {
  id: string;
  title: string;
  passengers: number;
}

export const SPACE_RESCUE_MISSIONS: SpaceRescueMissionDef[] = [
  { id: "sr_alpha", title: "Orbital Station Alpha Evac", passengers: 4 },
  { id: "sr_capsule", title: "Deep-Orbit Capsule Recovery", passengers: 2 },
];

export interface MoonBatch30State {
  paintHex: string;
  underglowHex: string;
  installedUpgradeIds: string[];
  completedRaceIds: string[];
  completedRescueIds: string[];
  rescuedPassengersTotal: number;
}

export function createInitialMoonBatch30State(): MoonBatch30State {
  return {
    paintHex: "#F59E0B",
    underglowHex: "#38BDF8",
    installedUpgradeIds: [],
    completedRaceIds: [],
    completedRescueIds: [],
    rescuedPassengersTotal: 0,
  };
}

export function installGarageUpgrade(state: MoonBatch30State, upgradeId: string): MoonBatch30State {
  if (state.installedUpgradeIds.includes(upgradeId)) return state;
  return { ...state, installedUpgradeIds: [...state.installedUpgradeIds, upgradeId] };
}

export function completeRacingEvent(state: MoonBatch30State, raceId: string): MoonBatch30State {
  if (state.completedRaceIds.includes(raceId)) return state;
  return { ...state, completedRaceIds: [...state.completedRaceIds, raceId] };
}

export function completeSpaceRescueOp(state: MoonBatch30State, rescueId: string): MoonBatch30State {
  const op = SPACE_RESCUE_MISSIONS.find((r) => r.id === rescueId);
  if (!op || state.completedRescueIds.includes(rescueId)) return state;
  return {
    ...state,
    completedRescueIds: [...state.completedRescueIds, rescueId],
    rescuedPassengersTotal: state.rescuedPassengersTotal + op.passengers,
  };
}
