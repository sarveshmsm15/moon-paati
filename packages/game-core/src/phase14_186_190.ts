export interface SharedResearchProjectDef {
  id: string;
  name: string;
  targetSamples: number;
}

export interface CoopBaseBlueprintDef {
  id: string;
  name: string;
  totalStages: number;
}

export interface TeamRescueTemplateDef {
  id: string;
  name: string;
  soloSupport: string;
}

export interface FairLeaderboardRecord {
  id: string;
  category: string;
  pilotName: string;
  scoreLabel: string;
  numericValue: number;
  verifiedFair: true;
}

export interface SpeedrunChallengeDef {
  id: string;
  name: string;
  startCondition: string;
  goldTimeSec: number;
}

export const SHARED_RESEARCH_PROJECTS: readonly SharedResearchProjectDef[] = [
  { id: "polar-neutrino-array", name: "Polar Neutrino Sensor Array", targetSamples: 50 },
  { id: "regolith-sinter-study", name: "Solar Regolith Sintering Study", targetSamples: 40 },
];

export const COOP_BASE_BLUEPRINTS: readonly CoopBaseBlueprintDef[] = [
  { id: "polar-transit-concourse", name: "Polar Transit Concourse", totalStages: 3 },
  { id: "cislunar-docking-mast", name: "Cislunar Docking Mast", totalStages: 3 },
];

export const TEAM_RESCUE_TEMPLATES: readonly TeamRescueTemplateDef[] = [
  { id: "crater-rover-extraction", name: "Tycho Rover Extraction", soloSupport: "AI Drone Med-Evac" },
  { id: "airlock-breach-triage", name: "Outpost Airlock Seal & Rescue", soloSupport: "Autonomous Welder Bot" },
];

export const SPEEDRUN_CHALLENGES: readonly SpeedrunChallengeDef[] = [
  { id: "chennai-to-orbit-sprint", name: "Chennai Pad to Orbit Sprint", startCondition: "Standard Mk.I Suit • 0 Upgrades", goldTimeSec: 120 },
  { id: "shackleton-beacon-dash", name: "Shackleton Rim Beacon Dash", startCondition: "Standard Rover • Fixed Seed", goldTimeSec: 75 },
];

export interface MoonBatch38State {
  researchProgress: Record<string, number>;
  coopBuildStages: Record<string, number>;
  completedTeamRescueIds: string[];
  leaderboardRecords: FairLeaderboardRecord[];
  speedrunBestTimes: Record<string, number>;
}

export function createInitialMoonBatch38State(): MoonBatch38State {
  return {
    researchProgress: { "polar-neutrino-array": 15, "regolith-sinter-study": 10 },
    coopBuildStages: { "polar-transit-concourse": 1, "cislunar-docking-mast": 0 },
    completedTeamRescueIds: [],
    leaderboardRecords: [
      {
        id: "rec-1",
        category: "Shackleton Rim Beacon Dash",
        pilotName: "Rex (Local Best)",
        scoreLabel: "78.4s",
        numericValue: 78.4,
        verifiedFair: true,
      },
    ],
    speedrunBestTimes: {},
  };
}

export function contributeResearchProject(state: MoonBatch38State, projectId: string, amount: number): MoonBatch38State {
  const def = SHARED_RESEARCH_PROJECTS.find((p) => p.id === projectId);
  if (!def) return state;
  const cur = state.researchProgress[projectId] ?? 0;
  return {
    ...state,
    researchProgress: { ...state.researchProgress, [projectId]: Math.min(def.targetSamples, cur + amount) },
  };
}

export function buildCoopBaseStage(state: MoonBatch38State, blueprintId: string): MoonBatch38State {
  const def = COOP_BASE_BLUEPRINTS.find((b) => b.id === blueprintId);
  if (!def) return state;
  const cur = state.coopBuildStages[blueprintId] ?? 0;
  if (cur >= def.totalStages) return state;
  return {
    ...state,
    coopBuildStages: { ...state.coopBuildStages, [blueprintId]: cur + 1 },
  };
}

export function completeTeamRescue(state: MoonBatch38State, rescueId: string): MoonBatch38State {
  if (!TEAM_RESCUE_TEMPLATES.some((r) => r.id === rescueId)) return state;
  if (state.completedTeamRescueIds.includes(rescueId)) return state;
  return { ...state, completedTeamRescueIds: [...state.completedTeamRescueIds, rescueId] };
}

export function recordSpeedrunAttempt(state: MoonBatch38State, challengeId: string, timeSec: number): MoonBatch38State {
  const def = SPEEDRUN_CHALLENGES.find((c) => c.id === challengeId);
  if (!def) return state;
  const prev = state.speedrunBestTimes[challengeId];
  const best = prev === undefined ? timeSec : Math.min(prev, timeSec);
  const nextRecord: FairLeaderboardRecord = {
    id: `rec-${state.leaderboardRecords.length + 1}`,
    category: def.name,
    pilotName: "Rex (Verified Run)",
    scoreLabel: `${timeSec.toFixed(1)}s`,
    numericValue: timeSec,
    verifiedFair: true,
  };
  return {
    ...state,
    speedrunBestTimes: { ...state.speedrunBestTimes, [challengeId]: best },
    leaderboardRecords: [nextRecord, ...state.leaderboardRecords],
  };
}
