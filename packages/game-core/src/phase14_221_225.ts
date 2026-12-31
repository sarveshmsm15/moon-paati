export type HoloScreenId = "research-telemetry" | "bharat-36-map" | "mission-ops-feed";
export type ImmersionEventId = "storm-alert" | "discovery-chime" | "docking-lock";

export interface EnvironmentalClueDef {
  id: string;
  objectName: string;
  location: string;
  visualStory: string;
}

export interface ProceduralMissionInstance {
  id: string;
  title: string;
  location: string;
  objective: string;
  rewardXp: number;
}

export const ENVIRONMENTAL_CLUES: readonly EnvironmentalClueDef[] = [
  {
    id: "abandoned-rover-log",
    objectName: "Dust-Caked Rover Chassis #04",
    location: "Polar Rim",
    visualStory: "Bent axle pointing toward an uncharted lava tube.",
  },
  {
    id: "cracked-core-canister",
    objectName: "Frosted Sample Canister",
    location: "Ice Trench",
    visualStory: "Pressure gauge frozen at 420 kPa with crystal residue.",
  },
  {
    id: "burnt-solar-junction",
    objectName: "Fused Relay Junction Box",
    location: "Abandoned Outpost",
    visualStory: "Solar flare scorch marks facing lunar south.",
  },
];

const MISSION_LOCATIONS = ["Shackleton Rim", "Mare Tranquillitatis", "Chennai Port", "Polar Observatory"] as const;
const MISSION_TEMPLATES = [
  { verb: "Survey", objective: "Scan 3 geological beacons", rewardXp: 90 },
  { verb: "Recover", objective: "Retrieve 2 telemetry blackboxes", rewardXp: 110 },
  { verb: "Calibrate", objective: "Align environmental relay dish", rewardXp: 100 },
] as const;

export interface MoonBatch45State {
  activeHoloScreen: HoloScreenId;
  discoveredClueIds: string[];
  generatedMissions: ProceduralMissionInstance[];
  vrComfortVignette: boolean;
  vrSnapTurnDeg: 30 | 45 | 90;
  lastImmersionEvent: ImmersionEventId | null;
  immersionEventCount: number;
}

export function createInitialMoonBatch45State(): MoonBatch45State {
  return {
    activeHoloScreen: "research-telemetry",
    discoveredClueIds: [],
    generatedMissions: [
      {
        id: "proc-init-1",
        title: "Survey Shackleton Rim",
        location: "Shackleton Rim",
        objective: "Scan 3 geological beacons",
        rewardXp: 90,
      },
    ],
    vrComfortVignette: true,
    vrSnapTurnDeg: 45,
    lastImmersionEvent: null,
    immersionEventCount: 0,
  };
}

export function setActiveHoloScreen(state: MoonBatch45State, screen: HoloScreenId): MoonBatch45State {
  return { ...state, activeHoloScreen: screen };
}

export function discoverStoryClue(state: MoonBatch45State, clueId: string): MoonBatch45State {
  if (!ENVIRONMENTAL_CLUES.some((c) => c.id === clueId)) return state;
  if (state.discoveredClueIds.includes(clueId)) return state;
  return { ...state, discoveredClueIds: [...state.discoveredClueIds, clueId] };
}

export function generateControlledMission(state: MoonBatch45State, seedIndex: number): MoonBatch45State {
  const loc = MISSION_LOCATIONS[Math.abs(seedIndex) % MISSION_LOCATIONS.length];
  const tpl = MISSION_TEMPLATES[Math.abs(seedIndex) % MISSION_TEMPLATES.length];
  const next: ProceduralMissionInstance = {
    id: `proc-${state.generatedMissions.length + 1}`,
    title: `${tpl.verb} ${loc}`,
    location: loc,
    objective: tpl.objective,
    rewardXp: tpl.rewardXp,
  };
  return { ...state, generatedMissions: [next, ...state.generatedMissions] };
}

export function updateVrReadinessConfig(
  state: MoonBatch45State,
  comfortVignette: boolean,
  snapTurnDeg: 30 | 45 | 90
): MoonBatch45State {
  return { ...state, vrComfortVignette: comfortVignette, vrSnapTurnDeg: snapTurnDeg };
}

export function emitImmersionEvent(state: MoonBatch45State, eventId: ImmersionEventId): MoonBatch45State {
  return {
    ...state,
    lastImmersionEvent: eventId,
    immersionEventCount: state.immersionEventCount + 1,
  };
}
