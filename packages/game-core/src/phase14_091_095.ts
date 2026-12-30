/**
 * PHASE 14 — BATCH 19 (PHASES 091–095): EXPEDITION CAMPAIGNS, DIFFICULTY, LEGENDARY MISSIONS, OUTCOMES & TRUST
 * - Phase 091: Expedition Campaigns (6 stages)
 * - Phase 092: Mission Difficulty System (AI/survival tuning without HP sponge)
 * - Phase 093: Legendary Optional Missions
 * - Phase 094: Mission Outcome Variations
 * - Phase 095: Character Trust Progression
 */

export const EXPEDITION_CAMPAIGN_STAGES = [
  "Preparation",
  "Equipment Selection",
  "Travel",
  "Exploration",
  "Survival",
  "Extraction",
] as const;

export type MissionDifficultyTier = "Story Explorer" | "Standard Vanguard" | "Tactical Veteran";

export interface DifficultyProfileDef {
  tier: MissionDifficultyTier;
  aiTacticsNote: string;
  o2DrainMultiplier: number;
}

export const MISSION_DIFFICULTY_PROFILES: DifficultyProfileDef[] = [
  { tier: "Story Explorer", aiTacticsNote: "Relaxed patrol detection, generous cover windows", o2DrainMultiplier: 0.7 },
  { tier: "Standard Vanguard", aiTacticsNote: "Balanced flanking & standard survival pressure", o2DrainMultiplier: 1.0 },
  { tier: "Tactical Veteran", aiTacticsNote: "Coordinated suppression & strict O2 route planning", o2DrainMultiplier: 1.35 },
];

export interface LegendaryMissionDef {
  id: string;
  name: string;
  reward: string;
}

export const LEGENDARY_OPTIONAL_MISSIONS: LegendaryMissionDef[] = [
  { id: "leg_apollox", name: "Apollo-X Lost Core", reward: "Prototype Plasma Stabilizer" },
  { id: "leg_crown", name: "Selenite Crown Spire", reward: "Ancient Starlight Emblem" },
];

export type MissionOutcomeVariant = "Diplomatic Peace" | "Tactical Containment" | "Full Scientific Archive";

export const MISSION_OUTCOME_VARIANTS: MissionOutcomeVariant[] = [
  "Diplomatic Peace",
  "Tactical Containment",
  "Full Scientific Archive",
];

export interface MoonBatch19State {
  expeditionStageIndex: number;
  expeditionComplete: boolean;
  difficulty: MissionDifficultyTier;
  completedLegendaryIds: string[];
  selectedOutcome: MissionOutcomeVariant;
  trustScores: {
    mitu: number;
    gautham: number;
    losh: number;
  };
  masteryXp: number;
}

export function createInitialMoonBatch19State(): MoonBatch19State {
  return {
    expeditionStageIndex: 0,
    expeditionComplete: false,
    difficulty: "Standard Vanguard",
    completedLegendaryIds: [],
    selectedOutcome: "Full Scientific Archive",
    trustScores: { mitu: 65, gautham: 60, losh: 55 },
    masteryXp: 0,
  };
}

export function advanceExpeditionCampaign(state: MoonBatch19State) {
  if (state.expeditionComplete) return { ok: false, next: state };
  if (state.expeditionStageIndex < EXPEDITION_CAMPAIGN_STAGES.length - 1) {
    return {
      ok: true,
      completed: false,
      next: { ...state, expeditionStageIndex: state.expeditionStageIndex + 1, masteryXp: state.masteryXp + 80 },
    };
  }
  return {
    ok: true,
    completed: true,
    next: { ...state, expeditionComplete: true, masteryXp: state.masteryXp + 250 },
  };
}

export function setMissionDifficulty(state: MoonBatch19State, tier: MissionDifficultyTier): MoonBatch19State {
  return { ...state, difficulty: tier };
}

export function completeLegendaryMission(state: MoonBatch19State, missionId: string) {
  const m = LEGENDARY_OPTIONAL_MISSIONS.find((x) => x.id === missionId);
  if (!m || state.completedLegendaryIds.includes(missionId)) return { ok: false, next: state };
  return {
    ok: true,
    mission: m,
    next: { ...state, completedLegendaryIds: [...state.completedLegendaryIds, missionId], masteryXp: state.masteryXp + 300 },
  };
}

export function resolveMissionOutcome(state: MoonBatch19State, outcome: MissionOutcomeVariant): MoonBatch19State {
  return { ...state, selectedOutcome: outcome, masteryXp: state.masteryXp + 100 };
}

export function boostCharacterTrust(state: MoonBatch19State, who: "mitu" | "gautham" | "losh", amount = 10): MoonBatch19State {
  return {
    ...state,
    trustScores: {
      ...state.trustScores,
      [who]: Math.min(100, state.trustScores[who] + amount),
    },
    masteryXp: state.masteryXp + 50,
  };
}
