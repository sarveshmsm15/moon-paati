export interface CoopExpeditionBlueprintDef {
  id: string;
  name: string;
  roles: readonly string[];
  soloFallbackNote: string;
}

export interface SharedBossTemplateDef {
  id: string;
  name: string;
  baseShield: number;
  perPlayerScale: number;
  mechanic: string;
}

export interface CommunityChallengeDef {
  id: string;
  name: string;
  targetUnits: number;
  unitLabel: string;
}

export interface GlobalMilestoneDef {
  id: string;
  title: string;
  requirement: string;
}

export interface ScienceEventDef {
  id: string;
  name: string;
  experiment: string;
  rewardLabel: string;
}

export const COOP_EXPEDITION_BLUEPRINTS: readonly CoopExpeditionBlueprintDef[] = [
  {
    id: "shackleton-relay-sync",
    name: "Shackleton Deep Relay Sync",
    roles: ["Pilot", "Science", "Support"],
    soloFallbackNote: "AI Wingman Telemetry Active (Solo Mode)",
  },
  {
    id: "polar-core-escort",
    name: "Polar Ice-Core Convoy",
    roles: ["Driver", "Scanner"],
    soloFallbackNote: "Automated Rover Escort Active (Solo Mode)",
  },
];

export const SHARED_BOSS_TEMPLATES: readonly SharedBossTemplateDef[] = [
  {
    id: "cryo-leviathan-alpha",
    name: "Cryo-Regolith Leviathan",
    baseShield: 100,
    perPlayerScale: 0.65,
    mechanic: "Telegraphed Ice Shockwave + Weakpoint Vent",
  },
  {
    id: "obsidian-monolith-warden",
    name: "Obsidian Vault Warden",
    baseShield: 140,
    perPlayerScale: 0.75,
    mechanic: "Harmonic Shield Phase + EMP Counter",
  },
];

export const COMMUNITY_CHALLENGES: readonly CommunityChallengeDef[] = [
  { id: "lunar-ridge-survey", name: "Polar Ridge Mapping Drive", targetUnits: 100, unitLabel: "Sectors" },
  { id: "earth-atlas-telemetry", name: "36-Region Atmospheric Sync", targetUnits: 72, unitLabel: "Logs" },
];

export const GLOBAL_MILESTONES: readonly GlobalMilestoneDef[] = [
  { id: "first-polar-ice-core", title: "Polar Ice-Core Archive", requirement: "10+ Survey Sectors Logged" },
  { id: "alien-lexicon-50pct", title: "Alien Lexicon Decryption", requirement: "Science Event Telemetry Complete" },
];

export const SCIENCE_EVENTS: readonly ScienceEventDef[] = [
  {
    id: "eclipse-corona-scan",
    name: "Lunar Eclipse Corona Scan",
    experiment: "UV Spectrometer Burst",
    rewardLabel: "+40 Research Telemetry",
  },
  {
    id: "solar-proton-burst",
    name: "Solar Proton Flux Window",
    experiment: "Magnetosphere Array Capture",
    rewardLabel: "Rare Isotope Sample",
  },
];

export interface MoonBatch36State {
  multiplayerEnabled: false;
  launchedExpeditionIds: string[];
  bossSquadSize: number;
  engagedBossIds: string[];
  challengeProgress: Record<string, number>;
  claimedMilestoneIds: string[];
  completedScienceEventIds: string[];
}

export function createInitialMoonBatch36State(): MoonBatch36State {
  return {
    multiplayerEnabled: false,
    launchedExpeditionIds: [],
    bossSquadSize: 1,
    engagedBossIds: [],
    challengeProgress: {
      "lunar-ridge-survey": 20,
      "earth-atlas-telemetry": 12,
    },
    claimedMilestoneIds: [],
    completedScienceEventIds: [],
  };
}

export function launchSoloSimulatedExpedition(state: MoonBatch36State, blueprintId: string): MoonBatch36State {
  if (!COOP_EXPEDITION_BLUEPRINTS.some((b) => b.id === blueprintId)) return state;
  if (state.launchedExpeditionIds.includes(blueprintId)) return state;
  return { ...state, launchedExpeditionIds: [...state.launchedExpeditionIds, blueprintId] };
}

export function scaleBossShield(template: SharedBossTemplateDef, squadSize: number): number {
  const clamped = Math.max(1, Math.min(4, squadSize));
  return Math.round(template.baseShield * (1 + (clamped - 1) * template.perPlayerScale));
}

export function setBossSquadSize(state: MoonBatch36State, squadSize: number): MoonBatch36State {
  return { ...state, bossSquadSize: Math.max(1, Math.min(4, squadSize)) };
}

export function engageScaledBoss(state: MoonBatch36State, bossId: string): MoonBatch36State {
  if (!SHARED_BOSS_TEMPLATES.some((b) => b.id === bossId)) return state;
  if (state.engagedBossIds.includes(bossId)) return state;
  return { ...state, engagedBossIds: [...state.engagedBossIds, bossId] };
}

export function contributeToChallenge(state: MoonBatch36State, challengeId: string, amount: number): MoonBatch36State {
  const def = COMMUNITY_CHALLENGES.find((c) => c.id === challengeId);
  if (!def) return state;
  const cur = state.challengeProgress[challengeId] ?? 0;
  return {
    ...state,
    challengeProgress: { ...state.challengeProgress, [challengeId]: Math.min(def.targetUnits, cur + amount) },
  };
}

export function claimGlobalMilestone(state: MoonBatch36State, milestoneId: string): MoonBatch36State {
  if (!GLOBAL_MILESTONES.some((m) => m.id === milestoneId)) return state;
  if (state.claimedMilestoneIds.includes(milestoneId)) return state;
  return { ...state, claimedMilestoneIds: [...state.claimedMilestoneIds, milestoneId] };
}

export function completeScienceEvent(state: MoonBatch36State, eventId: string): MoonBatch36State {
  if (!SCIENCE_EVENTS.some((e) => e.id === eventId)) return state;
  if (state.completedScienceEventIds.includes(eventId)) return state;
  return { ...state, completedScienceEventIds: [...state.completedScienceEventIds, eventId] };
}
