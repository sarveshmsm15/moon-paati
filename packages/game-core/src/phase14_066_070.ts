/**
 * PHASE 14 — BATCH 14 (PHASES 066–070): TACTICAL COMBAT, HAZARDS, ZERO-G, DEFENCE OPS & LEGENDARY BOSS
 * - Phase 066: Tactical Combat
 * - Phase 067: Environmental Combat
 * - Phase 068: Zero-Gravity Combat
 * - Phase 069: Alien Defence Operations
 * - Phase 070: Legendary Boss Encounters
 */

export type TacticalStance = "Cover" | "Dodge Roll" | "Precision Aim";

export const TACTICAL_STANCES: TacticalStance[] = ["Cover", "Dodge Roll", "Precision Aim"];

export interface EnvironmentalHazardDef {
  id: string;
  name: string;
  pos: [number, number, number];
  effect: string;
  damageBonus: number;
}

export const ENVIRONMENTAL_HAZARDS: EnvironmentalHazardDef[] = [
  { id: "haz_cryobarrel", name: "Cryo-Fuel Tank", pos: [-34, 0, 62], effect: "Cryo Freeze Blast (6m)", damageBonus: 45 },
  { id: "haz_conduit", name: "High-Voltage Conduit", pos: [34, 0, 62], effect: "EMP Stun Arc (8m)", damageBonus: 55 },
];

export interface ZeroGCombatZoneDef {
  id: string;
  name: string;
  pos: [number, number, number];
  momentumRule: string;
}

export const ZERO_G_COMBAT_ZONES: ZeroGCombatZoneDef[] = [
  { id: "zg_debris", name: "Orbital Debris Drift", pos: [-86, 0, 12], momentumRule: "3D Thruster Vectoring & Recoil Drift" },
  { id: "zg_magnet", name: "Suspended Magnetite Ring", pos: [86, 0, 12], momentumRule: "Magnetic Anchor Snap & Zero-G Flank" },
];

export interface DefenceOperationStageDef {
  stage: 1 | 2 | 3;
  name: string;
  objective: string;
}

export const DEFENCE_OPERATION_STAGES: DefenceOperationStageDef[] = [
  { stage: 1, name: "Stage 1: Perimeter Hold", objective: "Hold outer sensor barricades" },
  { stage: 2, name: "Stage 2: Research Core Shielding", objective: "Protect Dr. Mitu's telemetry core" },
  { stage: 3, name: "Stage 3: Shuttle Evacuation", objective: "Escort researchers to extraction pad" },
];

export interface MoonBatch14State {
  activeStance: TacticalStance;
  triggeredHazardIds: string[];
  clearedZeroGIds: string[];
  defenceStage: 1 | 2 | 3;
  defenceCompleted: boolean;
  legendaryBossHpPct: number;
  legendaryBossDefeated: boolean;
  tacticalXp: number;
}

export function createInitialMoonBatch14State(): MoonBatch14State {
  return {
    activeStance: "Cover",
    triggeredHazardIds: [],
    clearedZeroGIds: [],
    defenceStage: 1,
    defenceCompleted: false,
    legendaryBossHpPct: 100,
    legendaryBossDefeated: false,
    tacticalXp: 0,
  };
}

export function setTacticalStance(state: MoonBatch14State, stance: TacticalStance): MoonBatch14State {
  return { ...state, activeStance: stance, tacticalXp: state.tacticalXp + 20 };
}

export function triggerEnvironmentalHazard(state: MoonBatch14State, hazardId: string) {
  const haz = ENVIRONMENTAL_HAZARDS.find((h) => h.id === hazardId);
  if (!haz || state.triggeredHazardIds.includes(hazardId)) return { ok: false, next: state };
  return {
    ok: true,
    hazard: haz,
    next: {
      ...state,
      triggeredHazardIds: [...state.triggeredHazardIds, hazardId],
      tacticalXp: state.tacticalXp + 110,
    },
  };
}

export function engageZeroGEncounter(state: MoonBatch14State, zoneId: string) {
  const zone = ZERO_G_COMBAT_ZONES.find((z) => z.id === zoneId);
  if (!zone || state.clearedZeroGIds.includes(zoneId)) return { ok: false, next: state };
  return {
    ok: true,
    zone,
    next: {
      ...state,
      clearedZeroGIds: [...state.clearedZeroGIds, zoneId],
      tacticalXp: state.tacticalXp + 150,
    },
  };
}

export function advanceDefenceStage(state: MoonBatch14State) {
  if (state.defenceCompleted) return { ok: false, next: state };
  if (state.defenceStage < 3) {
    return {
      ok: true,
      completed: false,
      next: {
        ...state,
        defenceStage: (state.defenceStage + 1) as 1 | 2 | 3,
        tacticalXp: state.tacticalXp + 120,
      },
    };
  }
  return {
    ok: true,
    completed: true,
    next: {
      ...state,
      defenceCompleted: true,
      tacticalXp: state.tacticalXp + 250,
    },
  };
}

export function strikeLegendaryBoss(state: MoonBatch14State, dmgPct = 50) {
  if (state.legendaryBossDefeated) return { ok: false, next: state };
  const nextHp = Math.max(0, state.legendaryBossHpPct - dmgPct);
  const defeated = nextHp === 0;
  return {
    ok: true,
    defeated,
    next: {
      ...state,
      legendaryBossHpPct: nextHp,
      legendaryBossDefeated: defeated,
      tacticalXp: state.tacticalXp + (defeated ? 500 : 125),
    },
  };
}
