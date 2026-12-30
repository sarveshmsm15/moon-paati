/**
 * PHASE 14 — BATCH 28 (PHASES 136–140): DRONES, PERSONAL SPACECRAFT, CARGO, INTERPLANETARY & INTERIOR
 * - Phase 136: Aerial Drones
 * - Phase 137: Small Personal Spacecraft
 * - Phase 138: Large Cargo Spacecraft
 * - Phase 139: Interplanetary Spacecraft
 * - Phase 140: Spacecraft Interior Exploration
 */

export type DroneMissionMode = "Scouting" | "Photography" | "Mineral Scan" | "Remote Recon";

export const AERIAL_DRONE_MODES: DroneMissionMode[] = [
  "Scouting",
  "Photography",
  "Mineral Scan",
  "Remote Recon",
];

export interface CargoMissionDef {
  id: string;
  name: string;
  payloadTons: number;
}

export const CARGO_SPACECRAFT_RUNS: CargoMissionDef[] = [
  { id: "cgo_polar", name: "HQ → Polar Cargo Drop", payloadTons: 45 },
  { id: "cgo_fuel", name: "Orbital Fuel Shuttle", payloadTons: 60 },
];

export interface InterplanetarySystemDef {
  id: string;
  name: string;
  spec: string;
}

export const INTERPLANETARY_SYSTEMS: InterplanetarySystemDef[] = [
  { id: "ip_ion", name: "Ion-Plasma Drive", spec: "0.42c Cruise Telemetry" },
  { id: "ip_stasis", name: "Cryo-Stasis Array", spec: "36-Month Deep Space Ready" },
];

export interface SpacecraftInteriorRoomDef {
  id: string;
  name: string;
  purpose: string;
}

export const SPACECRAFT_INTERIOR_ROOMS: SpacecraftInteriorRoomDef[] = [
  { id: "rm_crew", name: "Crew Habitation Deck", purpose: "Bunks, galley & crew briefing table" },
  { id: "rm_eng", name: "Fusion Engineering Bay", purpose: "Reactor diagnostics & thruster manifolds" },
  { id: "rm_cargo", name: "Mission & Cargo Locker", purpose: "500-component rack & EVA suit bay" },
];

export interface MoonBatch28State {
  droneDeployed: boolean;
  droneMode: DroneMissionMode;
  personalInFlight: boolean;
  loadedCargoTons: number;
  calibratedSystemIds: string[];
  inspectedRoomIds: string[];
}

export function createInitialMoonBatch28State(): MoonBatch28State {
  return {
    droneDeployed: false,
    droneMode: "Scouting",
    personalInFlight: false,
    loadedCargoTons: 0,
    calibratedSystemIds: [],
    inspectedRoomIds: [],
  };
}

export function deployAerialDrone(state: MoonBatch28State, mode: DroneMissionMode): MoonBatch28State {
  return { ...state, droneDeployed: true, droneMode: mode };
}

export function loadCargoSpacecraft(state: MoonBatch28State, runId: string): MoonBatch28State {
  const r = CARGO_SPACECRAFT_RUNS.find((c) => c.id === runId);
  if (!r) return state;
  return { ...state, loadedCargoTons: state.loadedCargoTons + r.payloadTons };
}

export function calibrateInterplanetarySystem(state: MoonBatch28State, sysId: string): MoonBatch28State {
  if (state.calibratedSystemIds.includes(sysId)) return state;
  return { ...state, calibratedSystemIds: [...state.calibratedSystemIds, sysId] };
}

export function inspectInteriorRoom(state: MoonBatch28State, roomId: string): MoonBatch28State {
  if (state.inspectedRoomIds.includes(roomId)) return state;
  return { ...state, inspectedRoomIds: [...state.inspectedRoomIds, roomId] };
}
