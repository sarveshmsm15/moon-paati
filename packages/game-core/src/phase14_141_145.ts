/**
 * PHASE 14 — BATCH 29 (PHASES 141–145): COCKPIT, LAUNCH/LANDING, SPACE NAV, FUEL & REPAIR
 * - Phase 141: Interactive Cockpit
 * - Phase 142: Launch and Landing
 * - Phase 143: Space Navigation
 * - Phase 144: Fuel and Energy Management
 * - Phase 145: Vehicle Damage and Repair
 */

export const FLIGHT_SEQUENCE_STAGES = [
  "Pre-Flight Ignition",
  "Orbital Ascent",
  "Lunar Descent",
  "Touchdown & Dock",
] as const;

export interface CelestialDestinationDef {
  id: string;
  name: string;
  distanceKm: number;
  hazard: string;
}

export const CELESTIAL_DESTINATIONS: CelestialDestinationDef[] = [
  { id: "dest_earth", name: "Chennai Space HQ", distanceKm: 384400, hazard: "Atmospheric Re-entry" },
  { id: "dest_polar", name: "Lunar Polar Base", distanceKm: 120, hazard: "Crater Rim Crosswind" },
  { id: "dest_l2", name: "Lagrange Relay L2", distanceKm: 61500, hazard: "Solar Particle Stream" },
];

export interface MoonBatch29State {
  cockpitSwitches: { horizon: boolean; thrusterVector: boolean; transponder: boolean };
  flightStageIndex: number;
  selectedDestinationId: string;
  fuelPct: number;
  energyPct: number;
  hullIntegrityPct: number;
}

export function createInitialMoonBatch29State(): MoonBatch29State {
  return {
    cockpitSwitches: { horizon: true, thrusterVector: true, transponder: false },
    flightStageIndex: 0,
    selectedDestinationId: "dest_polar",
    fuelPct: 72,
    energyPct: 84,
    hullIntegrityPct: 78,
  };
}

export function toggleCockpitSwitch(
  state: MoonBatch29State,
  key: keyof MoonBatch29State["cockpitSwitches"]
): MoonBatch29State {
  return {
    ...state,
    cockpitSwitches: { ...state.cockpitSwitches, [key]: !state.cockpitSwitches[key] },
  };
}

export function advanceFlightSequence(state: MoonBatch29State): MoonBatch29State {
  const nextIdx = (state.flightStageIndex + 1) % FLIGHT_SEQUENCE_STAGES.length;
  return {
    ...state,
    flightStageIndex: nextIdx,
    fuelPct: Math.max(10, state.fuelPct - 8),
  };
}

export function refuelAndRecharge(state: MoonBatch29State): MoonBatch29State {
  return { ...state, fuelPct: 100, energyPct: 100 };
}

export function repairVehicleHull(state: MoonBatch29State): MoonBatch29State {
  return { ...state, hullIntegrityPct: 100 };
}
