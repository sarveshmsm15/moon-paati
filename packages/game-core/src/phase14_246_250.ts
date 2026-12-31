export interface VehicleMasteryDef {
  id: string;
  vehicleClass: "Car" | "Motorcycle" | "Bus" | "Rover" | "Drone" | "Spacecraft";
  challengeName: string;
}

export interface SkillMasteryDef {
  id: string;
  discipline: "Exploration" | "Research" | "Engineering" | "Survival" | "Driving" | "Combat";
  maxLevel: number;
}

export interface SecretChainDef {
  id: string;
  name: string;
  totalSteps: number;
  outcome: string;
}

export interface InterplanetaryDestDef {
  id: string;
  name: string;
  distanceAu: string;
  objective: string;
}

export interface UniverseSectorEntry {
  id: string;
  name: string;
  kind: "Planet" | "Story" | "Community";
}

export const VEHICLE_MASTERY_CHALLENGES: readonly VehicleMasteryDef[] = [
  { id: "vm-car", vehicleClass: "Car", challengeName: "Chennai Coastal Drift" },
  { id: "vm-moto", vehicleClass: "Motorcycle", challengeName: "Adyar Precision Slalom" },
  { id: "vm-bus", vehicleClass: "Bus", challengeName: "Zero-Delay Metro Transit" },
  { id: "vm-rover", vehicleClass: "Rover", challengeName: "Shackleton Rim Climb" },
  { id: "vm-drone", vehicleClass: "Drone", challengeName: "Lava Tube Recon Flight" },
  { id: "vm-craft", vehicleClass: "Spacecraft", challengeName: "Cislunar Precision Dock" },
];

export const SKILL_MASTERY_TRACKS: readonly SkillMasteryDef[] = [
  { id: "sk-exploration", discipline: "Exploration", maxLevel: 10 },
  { id: "sk-research", discipline: "Research", maxLevel: 10 },
  { id: "sk-engineering", discipline: "Engineering", maxLevel: 10 },
  { id: "sk-survival", discipline: "Survival", maxLevel: 10 },
  { id: "sk-driving", discipline: "Driving", maxLevel: 10 },
  { id: "sk-combat", discipline: "Combat", maxLevel: 10 },
];

export const SECRET_MISSION_CHAINS: readonly SecretChainDef[] = [
  { id: "echoes-of-chennai-vault", name: "Echoes Beneath City School", totalSteps: 3, outcome: "Unlocks LOSH & Rex Archive" },
  { id: "shackleton-star-gate", name: "Shackleton Harmonic Gate", totalSteps: 3, outcome: "Opens Outer-System Coordinates" },
];

export const INTERPLANETARY_DESTINATIONS: readonly InterplanetaryDestDef[] = [
  { id: "mars-phobos-relay", name: "Mars & Phobos Relay", distanceAu: "1.52 AU", objective: "Establish Red-Horizon Outpost" },
  { id: "europa-ice-orbit", name: "Europa Subsurface Survey", distanceAu: "5.20 AU", objective: "Deploy Cryo-Ocean Probe" },
];

export interface MoonBatch50State {
  masteredVehicleIds: string[];
  skillLevels: Record<string, number>;
  secretChainSteps: Record<string, number>;
  launchedInterplanetaryIds: string[];
  universeSectors: UniverseSectorEntry[];
}

export function createInitialMoonBatch50State(): MoonBatch50State {
  return {
    masteredVehicleIds: [],
    skillLevels: {
      "sk-exploration": 2,
      "sk-research": 2,
      "sk-engineering": 1,
      "sk-survival": 1,
      "sk-driving": 1,
      "sk-combat": 1,
    },
    secretChainSteps: { "echoes-of-chennai-vault": 1, "shackleton-star-gate": 0 },
    launchedInterplanetaryIds: [],
    universeSectors: [
      { id: "sec-earth", name: "Earth (36 Indian Regions)", kind: "Planet" },
      { id: "sec-moon", name: "Luna (Polar Base & Vaults)", kind: "Planet" },
    ],
  };
}

export function completeVehicleMastery(state: MoonBatch50State, challengeId: string): MoonBatch50State {
  if (!VEHICLE_MASTERY_CHALLENGES.some((v) => v.id === challengeId)) return state;
  if (state.masteredVehicleIds.includes(challengeId)) return state;
  return { ...state, masteredVehicleIds: [...state.masteredVehicleIds, challengeId] };
}

export function levelUpSkillTrack(state: MoonBatch50State, skillId: string): MoonBatch50State {
  const def = SKILL_MASTERY_TRACKS.find((s) => s.id === skillId);
  if (!def) return state;
  const cur = state.skillLevels[skillId] ?? 1;
  if (cur >= def.maxLevel) return state;
  return { ...state, skillLevels: { ...state.skillLevels, [skillId]: cur + 1 } };
}

export function advanceSecretChain(state: MoonBatch50State, chainId: string): MoonBatch50State {
  const def = SECRET_MISSION_CHAINS.find((c) => c.id === chainId);
  if (!def) return state;
  const cur = state.secretChainSteps[chainId] ?? 0;
  if (cur >= def.totalSteps) return state;
  return { ...state, secretChainSteps: { ...state.secretChainSteps, [chainId]: cur + 1 } };
}

export function launchInterplanetaryExpedition(state: MoonBatch50State, destId: string): MoonBatch50State {
  if (!INTERPLANETARY_DESTINATIONS.some((d) => d.id === destId)) return state;
  if (state.launchedInterplanetaryIds.includes(destId)) return state;
  return { ...state, launchedInterplanetaryIds: [...state.launchedInterplanetaryIds, destId] };
}

export function registerUniverseExpansion(
  state: MoonBatch50State,
  name: string,
  kind: "Planet" | "Story" | "Community"
): MoonBatch50State {
  const clean = name.trim();
  if (!clean) return state;
  const entry: UniverseSectorEntry = {
    id: `sec-${state.universeSectors.length + 1}`,
    name: clean,
    kind,
  };
  return { ...state, universeSectors: [...state.universeSectors, entry] };
}
