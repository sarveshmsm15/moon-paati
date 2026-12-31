export type NgPlusDifficulty = "Standard" | "Veteran" | "Astronaut";

export interface AncientArchiveRecordDef {
  id: string;
  title: string;
  era: string;
  translation: string;
}

export interface MasteryResearchDef {
  id: string;
  name: string;
  disciplines: readonly string[];
}

export interface LegendaryCraftStageDef {
  stage: number;
  name: string;
  spec: string;
}

export interface PostCampaignExpeditionDef {
  id: string;
  name: string;
  zone: string;
}

export const ANCIENT_ARCHIVE_RECORDS: readonly AncientArchiveRecordDef[] = [
  {
    id: "solaris-migration-stele",
    title: "Lunar South Migration Stele",
    era: "Pre-Holocene",
    translation: "Navigators charted water-ice veins beneath Shackleton before departing.",
  },
  {
    id: "polar-harmonic-codex",
    title: "Polar Harmonic Resonance Codex",
    era: "First Vault Era",
    translation: "432 Hz crystal arrays stabilize underground lava-tube habitats.",
  },
  {
    id: "subsurface-vault-charter",
    title: "Subsurface Vault Preservation Charter",
    era: "Late Observatory Era",
    translation: "Left beacons intact for future Earth-to-Moon explorers.",
  },
];

export const MASTERY_RESEARCH_PROJECTS: readonly MasteryResearchDef[] = [
  { id: "cryo-quantum-synthesis", name: "Cryo-Quantum Propulsion Matrix", disciplines: ["Physics", "Cryogenics"] },
  { id: "bio-geology-loop", name: "Closed-Loop Regolith Biosphere", disciplines: ["Botany", "Geology"] },
];

export const LEGENDARY_CRAFT_STAGES: readonly LegendaryCraftStageDef[] = [
  { stage: 1, name: "Asteria Deep-Space Keel", spec: "Carbon-Titanium Spine" },
  { stage: 2, name: "Solar-Ion Sail Rig", spec: "High-Efficiency Cruise Array" },
  { stage: 3, name: "Quantum Astrogation Bridge", spec: "Outer-System Telemetry Core" },
];

export const POST_CAMPAIGN_EXPEDITIONS: readonly PostCampaignExpeditionDef[] = [
  { id: "deep-lava-traverse", name: "Abyssal Lava Tube Traverse", zone: "Mare Imbrium" },
  { id: "far-side-beacon-deploy", name: "Far-Side Radio Array Deploy", zone: "Lunar Far Side" },
  { id: "polar-trench-core", name: "Eternal Shadow Ice Core", zone: "Shackleton Trench" },
];

export interface MoonBatch47State {
  decodedArchiveIds: string[];
  completedMasteryIds: string[];
  legendaryCraftStage: number;
  completedPostExpeditionIds: string[];
  ngPlusActive: boolean;
  ngPlusDifficulty: NgPlusDifficulty;
  originalSaveProtected: true;
}

export function createInitialMoonBatch47State(): MoonBatch47State {
  return {
    decodedArchiveIds: [],
    completedMasteryIds: [],
    legendaryCraftStage: 0,
    completedPostExpeditionIds: [],
    ngPlusActive: false,
    ngPlusDifficulty: "Standard",
    originalSaveProtected: true,
  };
}

export function decodeArchiveRecord(state: MoonBatch47State, recordId: string): MoonBatch47State {
  if (!ANCIENT_ARCHIVE_RECORDS.some((r) => r.id === recordId)) return state;
  if (state.decodedArchiveIds.includes(recordId)) return state;
  return { ...state, decodedArchiveIds: [...state.decodedArchiveIds, recordId] };
}

export function completeMasteryResearch(state: MoonBatch47State, projectId: string): MoonBatch47State {
  if (!MASTERY_RESEARCH_PROJECTS.some((p) => p.id === projectId)) return state;
  if (state.completedMasteryIds.includes(projectId)) return state;
  return { ...state, completedMasteryIds: [...state.completedMasteryIds, projectId] };
}

export function advanceLegendaryCraftStage(state: MoonBatch47State): MoonBatch47State {
  if (state.legendaryCraftStage >= LEGENDARY_CRAFT_STAGES.length) return state;
  return { ...state, legendaryCraftStage: state.legendaryCraftStage + 1 };
}

export function launchPostExpedition(state: MoonBatch47State, expId: string): MoonBatch47State {
  if (!POST_CAMPAIGN_EXPEDITIONS.some((e) => e.id === expId)) return state;
  if (state.completedPostExpeditionIds.includes(expId)) return state;
  return { ...state, completedPostExpeditionIds: [...state.completedPostExpeditionIds, expId] };
}

export function startNewGamePlusRun(state: MoonBatch47State, difficulty: NgPlusDifficulty): MoonBatch47State {
  return {
    ...state,
    ngPlusActive: true,
    ngPlusDifficulty: difficulty,
    originalSaveProtected: true,
  };
}
