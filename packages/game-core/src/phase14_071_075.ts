/**
 * PHASE 14 — BATCH 15 (PHASES 071–075): NON-LETHAL TOOLS, WEAKNESSES, O2 MISSIONS, ALIEN HISTORY & ECOSYSTEM
 * - Phase 071: Non-Lethal Research Equipment
 * - Phase 072: Enemy Weakness Discovery
 * - Phase 073: Oxygen-Restricted Missions
 * - Phase 074: Alien Civilisation History
 * - Phase 075: Alien Ecosystem Simulation
 */

export interface NonLethalToolDef {
  id: string;
  name: string;
  targetOrganism: string;
  pos: [number, number, number];
}

export const NON_LETHAL_TOOLS: NonLethalToolDef[] = [
  { id: "tool_stasis", name: "Stasis Bio-Pod", targetOrganism: "Selenite Stalker", pos: [-26, 0, -76] },
  { id: "tool_pacifier", name: "Acoustic Pacifier Pulse", targetOrganism: "Void Manta Glider", pos: [26, 0, -76] },
];

export interface EnemyWeaknessDef {
  id: string;
  enemyName: string;
  weakness: string;
  damageMultiplier: number;
}

export const ENEMY_WEAKNESS_PROFILES: EnemyWeaknessDef[] = [
  { id: "wk_stalker", enemyName: "Selenite Stalker", weakness: "Sonic Resonance (440 Hz)", damageMultiplier: 2.2 },
  { id: "wk_golem", enemyName: "Basalt Shell Golem", weakness: "Cryo-Thermal Shock", damageMultiplier: 2.5 },
  { id: "wk_manta", enemyName: "Void Manta Glider", weakness: "EMP Wing Lock", damageMultiplier: 2.0 },
];

export interface OxygenMissionDef {
  id: string;
  name: string;
  maxO2BudgetPct: number;
  pos: [number, number, number];
}

export const OXYGEN_SURVIVAL_MISSIONS: OxygenMissionDef[] = [
  { id: "o2m_trench", name: "Low-O2 Trench Crossing", maxO2BudgetPct: 35, pos: [-94, 0, -14] },
  { id: "o2m_vault", name: "Vacuum Vault Retrieval", maxO2BudgetPct: 25, pos: [94, 0, -14] },
];

export interface CivilisationRecordDef {
  id: string;
  title: string;
  epoch: string;
  loreSummary: string;
}

export const CIVILISATION_RECORDS: CivilisationRecordDef[] = [
  { id: "civ_obelisk", title: "First Epoch Obelisk", epoch: "12,000 BCE", loreSummary: "Builders engineered lunar lava tubes for solar shielding." },
  { id: "civ_exodus", title: "Exodus Star-Chart", epoch: "8,400 BCE", loreSummary: "Deep-space ark departed toward Proxima Centauri." },
  { id: "civ_seal", title: "Selenite Harmony Seal", epoch: "6,200 BCE", loreSummary: "Coexistence pact between biosphere and orbital guardians." },
];

export type EcosystemBalanceState = "Balanced" | "Hostile Surge" | "Symbiotic Bloom";

export interface MoonBatch15State {
  capturedSpecimenIds: string[];
  discoveredWeaknessIds: string[];
  completedO2MissionIds: string[];
  archivedRecordIds: string[];
  ecosystemState: EcosystemBalanceState;
  researchMasteryXp: number;
}

export function createInitialMoonBatch15State(): MoonBatch15State {
  return {
    capturedSpecimenIds: [],
    discoveredWeaknessIds: [],
    completedO2MissionIds: [],
    archivedRecordIds: [],
    ecosystemState: "Balanced",
    researchMasteryXp: 0,
  };
}

export function captureOrganismNonLethal(state: MoonBatch15State, toolId: string) {
  const tool = NON_LETHAL_TOOLS.find((t) => t.id === toolId);
  if (!tool || state.capturedSpecimenIds.includes(toolId)) return { ok: false, next: state };
  const nextCaptured = [...state.capturedSpecimenIds, toolId];
  return {
    ok: true,
    tool,
    next: {
      ...state,
      capturedSpecimenIds: nextCaptured,
      ecosystemState: nextCaptured.length >= 2 ? ("Symbiotic Bloom" as const) : state.ecosystemState,
      researchMasteryXp: state.researchMasteryXp + 150,
    },
  };
}

export function discoverEnemyWeakness(state: MoonBatch15State, weaknessId: string) {
  const wk = ENEMY_WEAKNESS_PROFILES.find((w) => w.id === weaknessId);
  if (!wk || state.discoveredWeaknessIds.includes(weaknessId)) return { ok: false, next: state };
  return {
    ok: true,
    weakness: wk,
    next: {
      ...state,
      discoveredWeaknessIds: [...state.discoveredWeaknessIds, weaknessId],
      researchMasteryXp: state.researchMasteryXp + 120,
    },
  };
}

export function completeOxygenMission(state: MoonBatch15State, missionId: string) {
  const m = OXYGEN_SURVIVAL_MISSIONS.find((x) => x.id === missionId);
  if (!m || state.completedO2MissionIds.includes(missionId)) return { ok: false, next: state };
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      completedO2MissionIds: [...state.completedO2MissionIds, missionId],
      researchMasteryXp: state.researchMasteryXp + 180,
    },
  };
}

export function archiveCivilisationRecord(state: MoonBatch15State, recordId: string) {
  const rec = CIVILISATION_RECORDS.find((r) => r.id === recordId);
  if (!rec || state.archivedRecordIds.includes(recordId)) return { ok: false, next: state };
  return {
    ok: true,
    record: rec,
    next: {
      ...state,
      archivedRecordIds: [...state.archivedRecordIds, recordId],
      researchMasteryXp: state.researchMasteryXp + 140,
    },
  };
}

export function setEcosystemBalance(state: MoonBatch15State, balance: EcosystemBalanceState): MoonBatch15State {
  return { ...state, ecosystemState: balance };
}
