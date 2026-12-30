/**
 * PHASE 14 — BATCH 16 (PHASES 076–080): BRANCHING DECISIONS, CHARACTER CAMPAIGNS, TRAINING, MITU & GAUTHAM
 * - Phase 076: Branching Story Decisions
 * - Phase 077: Character-Specific Campaigns (Rex, Dr. Mitu, Gautham, LOSH)
 * - Phase 078: Rex's Astronaut Training
 * - Phase 079: Dr. Mitu's Scientific Journey
 * - Phase 080: Gautham's Operations Campaign
 */

export interface StoryDecisionDef {
  id: string;
  title: string;
  optionA: { label: string; consequence: string };
  optionB: { label: string; consequence: string };
}

export const STORY_DECISIONS: StoryDecisionDef[] = [
  {
    id: "dec_cryosample",
    title: "Shackleton Cryo-Sample Allocation",
    optionA: { label: "Prioritize Dr. Mitu's Lab", consequence: "+25% Bio-Dome Research Speed" },
    optionB: { label: "Share with Polar Habitat", consequence: "+2 Emergency Rations & Morale" },
  },
  {
    id: "dec_signal",
    title: "Ancient Orbital Relay Broadcast",
    optionA: { label: "Open Public Telemetry", consequence: "Gautham coordinates wide HQ support" },
    optionB: { label: "Encrypted Wildarion Channel", consequence: "Stealth advantage in Alien Sectors" },
  },
];

export interface CharacterCampaignDef {
  id: string;
  character: "Rex" | "Dr. Mitu" | "Gautham" | "LOSH";
  title: string;
  objective: string;
  reward: string;
}

export const CHARACTER_CAMPAIGNS: CharacterCampaignDef[] = [
  { id: "camp_rex", character: "Rex", title: "Vanguard Pathfinder", objective: "Chart 3 Deep Moon Sectors", reward: "Titanium EVA Thruster" },
  { id: "camp_mitu", character: "Dr. Mitu", title: "Chief Scientist's Breakthrough", objective: "Synthesize Lunar Isotope", reward: "Quantum Lab Scanner" },
  { id: "camp_gautham", character: "Gautham", title: "Logistics Backbone", objective: "Sync 500-Part HQ Manifest", reward: "Priority Supply Drop" },
  { id: "camp_losh", character: "LOSH", title: "City School to Starlight", objective: "Share Observatory Star-Chart", reward: "Starlight Keepsake Charm" },
];

export interface TrainingModuleDef {
  id: string;
  name: string;
  focus: string;
}

export const ASTRONAUT_TRAINING_MODULES: TrainingModuleDef[] = [
  { id: "trn_eva", name: "Zero-G EVA Maneuvering", focus: "Movement & Thruster Control" },
  { id: "trn_rover", name: "Rover Terrain Mastery", focus: "Vehicles & Slope Stability" },
  { id: "trn_survival", name: "Emergency O2 Protocols", focus: "Survival & Equipment" },
];

export interface MituProjectDef {
  id: string;
  name: string;
  scienceYield: number;
}

export const MITU_RESEARCH_PROJECTS: MituProjectDef[] = [
  { id: "mitu_isotope", name: "Lunar Regolith Isotope Assay", scienceYield: 180 },
  { id: "mitu_photobio", name: "Bio-Dome Photosynthesis Array", scienceYield: 220 },
];

export interface GauthamOpsDef {
  id: string;
  name: string;
  logisticsBoost: string;
}

export const GAUTHAM_OPS_TASKS: GauthamOpsDef[] = [
  { id: "gau_manifest", name: "HQ Supply Manifest Sync", logisticsBoost: "+15% Component Throughput" },
  { id: "gau_dispatch", name: "Polar Expedition Dispatch", logisticsBoost: "Instant Rover Battery Recharge" },
];

export interface MoonBatch16State {
  decisionChoices: Record<string, "A" | "B">;
  completedCampaignIds: string[];
  completedTrainingIds: string[];
  completedMituProjectIds: string[];
  completedGauthamOpsIds: string[];
  storyXp: number;
}

export function createInitialMoonBatch16State(): MoonBatch16State {
  return {
    decisionChoices: {},
    completedCampaignIds: [],
    completedTrainingIds: [],
    completedMituProjectIds: [],
    completedGauthamOpsIds: [],
    storyXp: 0,
  };
}

export function makeStoryDecision(state: MoonBatch16State, decisionId: string, choice: "A" | "B") {
  const dec = STORY_DECISIONS.find((d) => d.id === decisionId);
  if (!dec) return { ok: false, next: state };
  return {
    ok: true,
    decision: dec,
    next: {
      ...state,
      decisionChoices: { ...state.decisionChoices, [decisionId]: choice },
      storyXp: state.storyXp + 100,
    },
  };
}

export function completeCharacterCampaign(state: MoonBatch16State, campaignId: string) {
  const camp = CHARACTER_CAMPAIGNS.find((c) => c.id === campaignId);
  if (!camp || state.completedCampaignIds.includes(campaignId)) return { ok: false, next: state };
  return {
    ok: true,
    campaign: camp,
    next: {
      ...state,
      completedCampaignIds: [...state.completedCampaignIds, campaignId],
      storyXp: state.storyXp + 200,
    },
  };
}

export function completeTrainingModule(state: MoonBatch16State, moduleId: string) {
  const mod = ASTRONAUT_TRAINING_MODULES.find((m) => m.id === moduleId);
  if (!mod || state.completedTrainingIds.includes(moduleId)) return { ok: false, next: state };
  return {
    ok: true,
    module: mod,
    next: {
      ...state,
      completedTrainingIds: [...state.completedTrainingIds, moduleId],
      storyXp: state.storyXp + 120,
    },
  };
}

export function completeMituProject(state: MoonBatch16State, projectId: string) {
  const proj = MITU_RESEARCH_PROJECTS.find((p) => p.id === projectId);
  if (!proj || state.completedMituProjectIds.includes(projectId)) return { ok: false, next: state };
  return {
    ok: true,
    project: proj,
    next: {
      ...state,
      completedMituProjectIds: [...state.completedMituProjectIds, projectId],
      storyXp: state.storyXp + proj.scienceYield,
    },
  };
}

export function completeGauthamOpsTask(state: MoonBatch16State, taskId: string) {
  const task = GAUTHAM_OPS_TASKS.find((t) => t.id === taskId);
  if (!task || state.completedGauthamOpsIds.includes(taskId)) return { ok: false, next: state };
  return {
    ok: true,
    task,
    next: {
      ...state,
      completedGauthamOpsIds: [...state.completedGauthamOpsIds, taskId],
      storyXp: state.storyXp + 150,
    },
  };
}
