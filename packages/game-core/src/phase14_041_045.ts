/**
 * PHASE 14 — BATCH 9 (PHASES 041–045): OBSERVATORY, LABS, WRECKS, ALIEN SIGNALS & COMM TOWERS
 * - Phase 041: Lunar Observatory
 * - Phase 042: Lunar Research Laboratories
 * - Phase 043: Abandoned Spacecraft
 * - Phase 044: Alien Transmission Network
 * - Phase 045: Lunar Communication Missions
 */

export interface ObservatoryTargetDef {
  id: string;
  name: string;
  sector: string;
  azimuthDeg: number;
  elevationDeg: number;
  scienceReward: number;
}

export const OBSERVATORY_TARGETS: ObservatoryTargetDef[] = [
  { id: "obs_pulsar", name: "Crab Nebula Pulsar", sector: "Taurus", azimuthDeg: 112, elevationDeg: 48, scienceReward: 140 },
  { id: "obs_andromeda", name: "Andromeda Core", sector: "M31", azimuthDeg: 215, elevationDeg: 62, scienceReward: 180 },
  { id: "obs_kepler", name: "Exoplanet Kepler-442b", sector: "Lyra", azimuthDeg: 308, elevationDeg: 34, scienceReward: 240 },
];

export interface LunarResearchLabDef {
  id: string;
  name: string;
  pos: [number, number, number];
  researcherName: string;
  experimentTitle: string;
  scienceReward: number;
}

export const LUNAR_RESEARCH_LABS: LunarResearchLabDef[] = [
  {
    id: "lab_biopond",
    name: "Tranquillitatis Bio-Lab",
    pos: [-64, 0, -58],
    researcherName: "Dr. Kavya Rao",
    experimentTitle: "Low-G Hydroponic Photosynthesis",
    scienceReward: 150,
  },
  {
    id: "lab_metallurgy",
    name: "Regolith Metallurgy Lab",
    pos: [64, 0, -62],
    researcherName: "Dr. Arjun Nair",
    experimentTitle: "Sintered Titanium Alloy Smelting",
    scienceReward: 175,
  },
];

export interface AbandonedSpacecraftDef {
  id: string;
  name: string;
  pos: [number, number, number];
  era: string;
  recoverableParts: number;
}

export const ABANDONED_SPACECRAFT: AbandonedSpacecraftDef[] = [
  { id: "wreck_surveyor", name: "Surveyor-9 Lander Wreck", pos: [-92, 0, 86], era: "1968 Pioneer", recoverableParts: 4 },
  { id: "wreck_vanguard", name: "Vanguard Relay Capsule", pos: [96, 0, -94], era: "2034 Deep-Orbit", recoverableParts: 6 },
];

export interface AlienTransmissionDef {
  id: string;
  name: string;
  pos: [number, number, number];
  frequencyMhz: number;
  decodedFragment: string;
}

export const ALIEN_TRANSMISSIONS: AlienTransmissionDef[] = [
  { id: "sig_alpha", name: "Sub-Surface Echo Alpha", pos: [-118, 0, -18], frequencyMhz: 1420.4, decodedFragment: "ORIGIN: MARE IMBRIUM VAULT" },
  { id: "sig_beta", name: "Harmonic Beacon Beta", pos: [122, 0, 24], frequencyMhz: 1665.2, decodedFragment: "CONVERGENCE: POLAR AXIS 04" },
  { id: "sig_gamma", name: "Deep-Core Carrier Gamma", pos: [14, 0, 128], frequencyMhz: 2110.8, decodedFragment: "KEY SEQUENCE: ORBITAL LOCK" },
];

export interface LunarCommTowerDef {
  id: string;
  name: string;
  pos: [number, number, number];
  band: string;
}

export const LUNAR_COMM_TOWERS: LunarCommTowerDef[] = [
  { id: "comm_south", name: "South Pole Deep-Space Dish", pos: [-38, 0, -128], band: "Ka-Band 32 GHz" },
  { id: "comm_tycho", name: "Tycho Ridge Relay Mast", pos: [52, 0, 118], band: "X-Band 8.4 GHz" },
];

export interface MoonBatch9State {
  discoveredTargetIds: string[];
  completedExperimentIds: string[];
  salvagedWreckIds: string[];
  recoveredPartsCount: number;
  triangulatedSignalIds: string[];
  alignedTowerIds: string[];
  emergencyTransmissionSent: boolean;
  totalSciencePoints: number;
}

export function createInitialMoonBatch9State(): MoonBatch9State {
  return {
    discoveredTargetIds: [],
    completedExperimentIds: [],
    salvagedWreckIds: [],
    recoveredPartsCount: 0,
    triangulatedSignalIds: [],
    alignedTowerIds: [],
    emergencyTransmissionSent: false,
    totalSciencePoints: 0,
  };
}

export function mapObservatoryTarget(state: MoonBatch9State, targetId: string) {
  const target = OBSERVATORY_TARGETS.find((t) => t.id === targetId);
  if (!target || state.discoveredTargetIds.includes(targetId)) return { ok: false, next: state };
  return {
    ok: true,
    target,
    next: {
      ...state,
      discoveredTargetIds: [...state.discoveredTargetIds, targetId],
      totalSciencePoints: state.totalSciencePoints + target.scienceReward,
    },
  };
}

export function runLabExperiment(state: MoonBatch9State, labId: string) {
  const lab = LUNAR_RESEARCH_LABS.find((l) => l.id === labId);
  if (!lab || state.completedExperimentIds.includes(labId)) return { ok: false, next: state };
  return {
    ok: true,
    lab,
    next: {
      ...state,
      completedExperimentIds: [...state.completedExperimentIds, labId],
      totalSciencePoints: state.totalSciencePoints + lab.scienceReward,
    },
  };
}

export function salvageAbandonedSpacecraft(state: MoonBatch9State, wreckId: string) {
  const wreck = ABANDONED_SPACECRAFT.find((w) => w.id === wreckId);
  if (!wreck || state.salvagedWreckIds.includes(wreckId)) return { ok: false, next: state };
  return {
    ok: true,
    wreck,
    next: {
      ...state,
      salvagedWreckIds: [...state.salvagedWreckIds, wreckId],
      recoveredPartsCount: state.recoveredPartsCount + wreck.recoverableParts,
    },
  };
}

export function triangulateAlienSignal(state: MoonBatch9State, signalId: string) {
  const signal = ALIEN_TRANSMISSIONS.find((s) => s.id === signalId);
  if (!signal || state.triangulatedSignalIds.includes(signalId)) return { ok: false, next: state };
  return {
    ok: true,
    signal,
    next: {
      ...state,
      triangulatedSignalIds: [...state.triangulatedSignalIds, signalId],
      totalSciencePoints: state.totalSciencePoints + 110,
    },
  };
}

export function alignCommTower(state: MoonBatch9State, towerId: string) {
  const tower = LUNAR_COMM_TOWERS.find((t) => t.id === towerId);
  if (!tower || state.alignedTowerIds.includes(towerId)) return { ok: false, next: state };
  const nextAligned = [...state.alignedTowerIds, towerId];
  return {
    ok: true,
    tower,
    next: {
      ...state,
      alignedTowerIds: nextAligned,
      emergencyTransmissionSent: nextAligned.length === LUNAR_COMM_TOWERS.length || state.emergencyTransmissionSent,
    },
  };
}
