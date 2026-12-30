/**
 * PHASE 14 — BATCH 11 (PHASES 051–055): ALIEN SPECIES, TERRITORIES, BOSSES, STEALTH & TRACKING
 * - Phase 051: Alien Species Catalogue
 * - Phase 052: Alien Territory System
 * - Phase 053: Multi-Stage Alien Bosses
 * - Phase 054: Alien Stealth Missions
 * - Phase 055: Alien Tracking
 */

export interface AlienSpeciesDef {
  id: string;
  name: string;
  silhouette: "Quadruped Stalker" | "Armored Golem" | "Winged Glider";
  habitat: string;
  acousticProfile: string;
  pos: [number, number, number];
  colorHex: string;
}

export const ALIEN_SPECIES_CATALOG: AlienSpeciesDef[] = [
  {
    id: "sp_stalker",
    name: "Selenite Stalker",
    silhouette: "Quadruped Stalker",
    habitat: "Shadowed Crater Ridges",
    acousticProfile: "Sub-bass click chirp (180 Hz)",
    pos: [-126, 0, 124],
    colorHex: "#22D3EE",
  },
  {
    id: "sp_golem",
    name: "Basalt Shell Golem",
    silhouette: "Armored Golem",
    habitat: "Volcanic Lava Tubes",
    acousticProfile: "Seismic plate grind (65 Hz)",
    pos: [128, 0, 118],
    colorHex: "#F97316",
  },
  {
    id: "sp_manta",
    name: "Void Manta Glider",
    silhouette: "Winged Glider",
    habitat: "High Polar Escarpments",
    acousticProfile: "Harmonic wing hum (440 Hz)",
    pos: [88, 0, -142],
    colorHex: "#C084FC",
  },
];

export interface AlienTerritoryDef {
  id: string;
  name: string;
  pos: [number, number, number];
  radiusMeters: number;
  dominantSpeciesId: string;
}

export const ALIEN_TERRITORIES: AlienTerritoryDef[] = [
  { id: "terr_imbr", name: "Imbrium Nest Perimeter", pos: [-112, 0, 136], radiusMeters: 24, dominantSpeciesId: "sp_stalker" },
  { id: "terr_basalt", name: "Basalt Rift Domain", pos: [116, 0, 132], radiusMeters: 26, dominantSpeciesId: "sp_golem" },
  { id: "terr_polar", name: "North Rim Roost", pos: [84, 0, -134], radiusMeters: 20, dominantSpeciesId: "sp_manta" },
];

export interface AlienBossPhaseDef {
  stage: 1 | 2 | 3;
  title: string;
  telegraph: string;
  hpThresholdPct: number;
}

export const BOSS_BEHAVIOUR_PHASES: AlienBossPhaseDef[] = [
  { stage: 1, title: "Carapace Shield", telegraph: "Rotating crystalline barrier", hpThresholdPct: 100 },
  { stage: 2, title: "Seismic Pulse", telegraph: "Expanding radial shockwave ring", hpThresholdPct: 65 },
  { stage: 3, title: "Overdrive Core", telegraph: "Exposed plasma core & rapid barrage", hpThresholdPct: 30 },
];

export interface AlienStealthMissionDef {
  id: string;
  name: string;
  maxNoiseDb: number;
  coverZones: number;
  rewardXp: number;
}

export const ALIEN_STEALTH_MISSIONS: AlienStealthMissionDef[] = [
  { id: "stl_relay", name: "Silent Relay Infiltration", maxNoiseDb: 35, coverZones: 4, rewardXp: 180 },
  { id: "stl_nest", name: "Nest Perimeter Recon", maxNoiseDb: 28, coverZones: 6, rewardXp: 240 },
];

export interface AlienTrackClueDef {
  id: string;
  name: string;
  pos: [number, number, number];
  traceType: string;
  targetTerritoryId: string;
}

export const ALIEN_TRACK_CLUES: AlienTrackClueDef[] = [
  { id: "trk_claw", name: "Tri-Claw Regolith Prints", pos: [-98, 0, 120], traceType: "Footprint Trail", targetTerritoryId: "terr_imbr" },
  { id: "trk_slag", name: "Melted Basalt Drag Mark", pos: [102, 0, 114], traceType: "Disturbed Terrain", targetTerritoryId: "terr_basalt" },
  { id: "trk_spore", name: "Ionized Wing Dust", pos: [74, 0, -122], traceType: "Acoustic/Spore Residue", targetTerritoryId: "terr_polar" },
];

export interface MoonBatch11State {
  catalogedSpeciesIds: string[];
  pacifiedTerritoryIds: string[];
  bossHpPct: number;
  bossStage: 1 | 2 | 3;
  bossDefeated: boolean;
  completedStealthIds: string[];
  scannedTrackIds: string[];
  combatXp: number;
}

export function createInitialMoonBatch11State(): MoonBatch11State {
  return {
    catalogedSpeciesIds: [],
    pacifiedTerritoryIds: [],
    bossHpPct: 100,
    bossStage: 1,
    bossDefeated: false,
    completedStealthIds: [],
    scannedTrackIds: [],
    combatXp: 0,
  };
}

export function catalogAlienSpecies(state: MoonBatch11State, speciesId: string) {
  const sp = ALIEN_SPECIES_CATALOG.find((s) => s.id === speciesId);
  if (!sp || state.catalogedSpeciesIds.includes(speciesId)) return { ok: false, next: state };
  return {
    ok: true,
    species: sp,
    next: {
      ...state,
      catalogedSpeciesIds: [...state.catalogedSpeciesIds, speciesId],
      combatXp: state.combatXp + 110,
    },
  };
}

export function contestAlienTerritory(state: MoonBatch11State, territoryId: string) {
  const terr = ALIEN_TERRITORIES.find((t) => t.id === territoryId);
  if (!terr || state.pacifiedTerritoryIds.includes(territoryId)) return { ok: false, next: state };
  return {
    ok: true,
    territory: terr,
    next: {
      ...state,
      pacifiedTerritoryIds: [...state.pacifiedTerritoryIds, territoryId],
      combatXp: state.combatXp + 160,
    },
  };
}

export function advanceBossEncounter(state: MoonBatch11State, damagePct = 35) {
  if (state.bossDefeated) return { ok: false, next: state };
  const nextHp = Math.max(0, state.bossHpPct - damagePct);
  const nextStage: 1 | 2 | 3 = nextHp <= 30 ? 3 : nextHp <= 65 ? 2 : 1;
  const defeated = nextHp === 0;
  return {
    ok: true,
    defeated,
    next: {
      ...state,
      bossHpPct: nextHp,
      bossStage: nextStage,
      bossDefeated: defeated,
      combatXp: state.combatXp + (defeated ? 400 : 75),
    },
  };
}

export function completeStealthMission(state: MoonBatch11State, missionId: string) {
  const mission = ALIEN_STEALTH_MISSIONS.find((m) => m.id === missionId);
  if (!mission || state.completedStealthIds.includes(missionId)) return { ok: false, next: state };
  return {
    ok: true,
    mission,
    next: {
      ...state,
      completedStealthIds: [...state.completedStealthIds, missionId],
      combatXp: state.combatXp + mission.rewardXp,
    },
  };
}

export function scanAlienTrack(state: MoonBatch11State, clueId: string) {
  const clue = ALIEN_TRACK_CLUES.find((c) => c.id === clueId);
  if (!clue || state.scannedTrackIds.includes(clueId)) return { ok: false, next: state };
  return {
    ok: true,
    clue,
    next: {
      ...state,
      scannedTrackIds: [...state.scannedTrackIds, clueId],
      combatXp: state.combatXp + 85,
    },
  };
}
