/**
 * PHASE 14 — BATCH 27 (PHASES 131–135): EMERGENCY FLEET, ROVERS, HEAVY MINING, HOVERCRAFT & MAGLEV
 * - Phase 131: Emergency Vehicle Fleet
 * - Phase 132: Lunar Rovers
 * - Phase 133: Heavy Mining Vehicles
 * - Phase 134: Personal Hovercraft
 * - Phase 135: Magnetic Transport
 */

export interface EmergencyUnitDef {
  id: string;
  name: string;
  role: string;
}

export const EMERGENCY_FLEET: EmergencyUnitDef[] = [
  { id: "emg_amb", name: "Med-Evac Ambulance", role: "Rapid Medical Stabilization" },
  { id: "emg_crawler", name: "Cryo-Rescue Crawler", role: "Deep Crater Extraction" },
  { id: "emg_hazmat", name: "Hazmat Response Rig", role: "Radiation & Leak Containment" },
];

export interface SpecialistRoverDef {
  id: string;
  name: string;
  terrainGrip: number;
  storageKg: number;
}

export const SPECIALIST_ROVER_FLEET: SpecialistRoverDef[] = [
  { id: "rov_4x4", name: "Pathfinder 4x4", terrainGrip: 0.88, storageKg: 350 },
  { id: "rov_6x6", name: "Deep-Crater 6x6", terrainGrip: 0.96, storageKg: 620 },
  { id: "rov_recon", name: "Polar Recon Buggy", terrainGrip: 0.91, storageKg: 240 },
];

export interface HeavyMiningVehicleDef {
  id: string;
  name: string;
  drillPowerMw: number;
  oreYieldTons: number;
}

export const HEAVY_MINING_VEHICLES: HeavyMiningVehicleDef[] = [
  { id: "min_excavator", name: "Titan Bore Excavator", drillPowerMw: 4.5, oreYieldTons: 18 },
  { id: "min_hauler", name: "Regolith Hauler MK-III", drillPowerMw: 2.2, oreYieldTons: 32 },
];

export interface MaglevLineDef {
  id: string;
  name: string;
  speedKmh: number;
}

export const MAGLEV_TRANSIT_LINES: MaglevLineDef[] = [
  { id: "mag_polar", name: "HQ ↔ Polar Base Maglev", speedKmh: 420 },
  { id: "mag_rim", name: "Crater Rim Hyper-Rail", speedKmh: 360 },
];

export interface MoonBatch27State {
  dispatchedEmergencyIds: string[];
  activeRoverId: string;
  minedTons: number;
  hoverAltitudeM: number;
  activeMaglevId: string | null;
}

export function createInitialMoonBatch27State(): MoonBatch27State {
  return {
    dispatchedEmergencyIds: [],
    activeRoverId: "rov_4x4",
    minedTons: 0,
    hoverAltitudeM: 2.0,
    activeMaglevId: null,
  };
}

export function deployEmergencyFleetUnit(state: MoonBatch27State, unitId: string): MoonBatch27State {
  if (state.dispatchedEmergencyIds.includes(unitId)) return state;
  return { ...state, dispatchedEmergencyIds: [...state.dispatchedEmergencyIds, unitId] };
}

export function operateHeavyMiner(state: MoonBatch27State, vehicleId: string): MoonBatch27State {
  const v = HEAVY_MINING_VEHICLES.find((m) => m.id === vehicleId);
  if (!v) return state;
  return { ...state, minedTons: state.minedTons + v.oreYieldTons };
}

export function setHoverAltitude(state: MoonBatch27State, meters: number): MoonBatch27State {
  return { ...state, hoverAltitudeM: Math.max(1.2, Math.min(4.5, meters)) };
}
