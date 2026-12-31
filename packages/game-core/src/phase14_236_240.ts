export interface RotatingChallengeDef {
  id: string;
  name: string;
  discipline: "Exploration" | "Research" | "Driving" | "Survival";
  rewardLabel: string;
}

export interface MonthlyChapterDef {
  id: string;
  monthIndex: number;
  title: string;
  leadDialogue: string;
  discovery: string;
}

export interface QuarterlyExpansionDef {
  id: string;
  quarter: string;
  title: string;
  newEnvironment: string;
  coreMechanic: string;
}

export const ROTATING_CHALLENGE_POOL: readonly RotatingChallengeDef[] = [
  { id: "rot-crater-drive", name: "Tycho Rim Time Attack", discipline: "Driving", rewardLabel: "Gold Telemetry Crest" },
  { id: "rot-ice-scan", name: "Deep Ice Core Assay", discipline: "Research", rewardLabel: "+60 Research Points" },
  { id: "rot-storm-trek", name: "Dust Storm Supply Trek", discipline: "Survival", rewardLabel: "Thermal Suit Lining" },
];

export const MONTHLY_STORY_CHAPTERS: readonly MonthlyChapterDef[] = [
  {
    id: "m-ch-1",
    monthIndex: 1,
    title: "Echoes Below Shackleton",
    leadDialogue: "Dr. Mitu: Rex, the polar seismograph just picked up a harmonic cavity.",
    discovery: "Subsurface Crystal Resonance",
  },
  {
    id: "m-ch-2",
    monthIndex: 2,
    title: "Chennai Orbital Relay",
    leadDialogue: "Gautham: Launching the upgraded deep-space dish from Tamil Nadu Pad 2.",
    discovery: "Cislunar Telemetry Bridge",
  },
];

export const QUARTERLY_EXPANSIONS: readonly QuarterlyExpansionDef[] = [
  {
    id: "q1-lava-frontiers",
    quarter: "Q1",
    title: "Lava Tube Frontiers",
    newEnvironment: "Mare Imbrium Subterranean",
    coreMechanic: "Thermal Shielding & Rover Winch",
  },
  {
    id: "q2-far-side-horizon",
    quarter: "Q2",
    title: "Far-Side Observatory",
    newEnvironment: "Lunar Far-Side Highlands",
    coreMechanic: "Deep-Space Radio Interferometry",
  },
];

export interface MoonBatch48State {
  survivalModeActive: boolean;
  permadeathOptIn: boolean;
  standardCampaignProtected: true;
  claimedRotatingIds: string[];
  unlockedMonthlyIds: string[];
  activeQuarterlyIds: string[];
}

export function createInitialMoonBatch48State(): MoonBatch48State {
  return {
    survivalModeActive: false,
    permadeathOptIn: false,
    standardCampaignProtected: true,
    claimedRotatingIds: [],
    unlockedMonthlyIds: ["m-ch-1"],
    activeQuarterlyIds: ["q1-lava-frontiers"],
  };
}

export function toggleSurvivalExpeditionMode(state: MoonBatch48State): MoonBatch48State {
  return { ...state, survivalModeActive: !state.survivalModeActive };
}

export function togglePermadeathOptIn(state: MoonBatch48State): MoonBatch48State {
  return {
    ...state,
    permadeathOptIn: !state.permadeathOptIn,
    standardCampaignProtected: true,
  };
}

export function claimRotatingChallenge(state: MoonBatch48State, id: string): MoonBatch48State {
  if (!ROTATING_CHALLENGE_POOL.some((c) => c.id === id)) return state;
  if (state.claimedRotatingIds.includes(id)) return state;
  return { ...state, claimedRotatingIds: [...state.claimedRotatingIds, id] };
}

export function unlockMonthlyChapter(state: MoonBatch48State, id: string): MoonBatch48State {
  if (!MONTHLY_STORY_CHAPTERS.some((c) => c.id === id)) return state;
  if (state.unlockedMonthlyIds.includes(id)) return state;
  return { ...state, unlockedMonthlyIds: [...state.unlockedMonthlyIds, id] };
}

export function activateQuarterlyExpansion(state: MoonBatch48State, id: string): MoonBatch48State {
  if (!QUARTERLY_EXPANSIONS.some((q) => q.id === id)) return state;
  if (state.activeQuarterlyIds.includes(id)) return state;
  return { ...state, activeQuarterlyIds: [...state.activeQuarterlyIds, id] };
}
