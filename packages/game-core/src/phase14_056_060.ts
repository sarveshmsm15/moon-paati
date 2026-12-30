/**
 * PHASE 14 — BATCH 12 (PHASES 056–060): PATROLS, CAMOUFLAGE, BASE DEFENCE, RESCUE & INVASION
 * - Phase 056: Hostile Alien Patrols
 * - Phase 057: Alien Camouflage Challenges
 * - Phase 058: Base Defence Missions
 * - Phase 059: Research Team Rescue
 * - Phase 060: Temporary Alien Invasion Events
 */

export interface HostilePatrolDef {
  id: string;
  name: string;
  pos: [number, number, number];
  patrolRadius: number;
  unitCount: number;
}

export const HOSTILE_PATROL_SQUADS: HostilePatrolDef[] = [
  { id: "pat_rim", name: "Crater Rim Patrol", pos: [-78, 0, -34], patrolRadius: 12, unitCount: 3 },
  { id: "pat_basalt", name: "Basalt Corridor Watch", pos: [82, 0, 42], patrolRadius: 14, unitCount: 4 },
  { id: "pat_polar", name: "Polar Perimeter Sweeper", pos: [-32, 0, -96], patrolRadius: 10, unitCount: 2 },
];

export interface CamouflagedAlienDef {
  id: string;
  name: string;
  pos: [number, number, number];
  biomeBlend: string;
  scannerFreqMhz: number;
}

export const CAMOUFLAGED_ALIENS: CamouflagedAlienDef[] = [
  { id: "camo_mimic", name: "Regolith Mimic Stalker", pos: [-56, 0, 66], biomeBlend: "Ash Regolith", scannerFreqMhz: 890 },
  { id: "camo_chameleon", name: "Obsidian Chameleon Lurker", pos: [66, 0, -76], biomeBlend: "Basalt Shadow", scannerFreqMhz: 1140 },
];

export interface BaseDefenseEmplacementDef {
  id: string;
  name: string;
  pos: [number, number, number];
  weaponType: string;
}

export const BASE_DEFENSE_EMPLACEMENTS: BaseDefenseEmplacementDef[] = [
  { id: "def_north", name: "North Airlock Pulse Turret", pos: [-18, 0, -36], weaponType: "Twin Plasma Repeater" },
  { id: "def_south", name: "Bio-Dome Shield Pylon", pos: [22, 0, 34], weaponType: "Harmonic Barrier Field" },
];

export interface ResearcherRescueDef {
  id: string;
  researcherName: string;
  locationName: string;
  pos: [number, number, number];
  hazard: string;
}

export const RESEARCHER_RESCUES: ResearcherRescueDef[] = [
  { id: "res_kavya", researcherName: "Dr. Kavya Rao", locationName: "Fissure Bravo", pos: [-106, 0, -68], hazard: "Venting Cryo-Gas" },
  { id: "res_vikram", researcherName: "Eng. Vikram", locationName: "Relay Outpost 4", pos: [108, 0, 68], hazard: "Patrol Lockdown" },
];

export interface MoonBatch12State {
  neutralizedPatrolIds: string[];
  revealedCamoIds: string[];
  reinforcedDefenseIds: string[];
  rescuedResearcherIds: string[];
  invasionActive: boolean;
  invasionWavesRepelled: number;
  defenseScore: number;
}

export function createInitialMoonBatch12State(): MoonBatch12State {
  return {
    neutralizedPatrolIds: [],
    revealedCamoIds: [],
    reinforcedDefenseIds: [],
    rescuedResearcherIds: [],
    invasionActive: false,
    invasionWavesRepelled: 0,
    defenseScore: 0,
  };
}

export function neutralizePatrolSquad(state: MoonBatch12State, patrolId: string) {
  const squad = HOSTILE_PATROL_SQUADS.find((p) => p.id === patrolId);
  if (!squad || state.neutralizedPatrolIds.includes(patrolId)) return { ok: false, next: state };
  return {
    ok: true,
    squad,
    next: {
      ...state,
      neutralizedPatrolIds: [...state.neutralizedPatrolIds, patrolId],
      defenseScore: state.defenseScore + 140,
    },
  };
}

export function revealCamouflagedAlien(state: MoonBatch12State, camoId: string) {
  const alien = CAMOUFLAGED_ALIENS.find((c) => c.id === camoId);
  if (!alien || state.revealedCamoIds.includes(camoId)) return { ok: false, next: state };
  return {
    ok: true,
    alien,
    next: {
      ...state,
      revealedCamoIds: [...state.revealedCamoIds, camoId],
      defenseScore: state.defenseScore + 125,
    },
  };
}

export function reinforceBaseDefense(state: MoonBatch12State, defenseId: string) {
  const def = BASE_DEFENSE_EMPLACEMENTS.find((d) => d.id === defenseId);
  if (!def || state.reinforcedDefenseIds.includes(defenseId)) return { ok: false, next: state };
  return {
    ok: true,
    emplacement: def,
    next: {
      ...state,
      reinforcedDefenseIds: [...state.reinforcedDefenseIds, defenseId],
      defenseScore: state.defenseScore + 150,
    },
  };
}

export function rescueResearcher(state: MoonBatch12State, rescueId: string) {
  const r = RESEARCHER_RESCUES.find((x) => x.id === rescueId);
  if (!r || state.rescuedResearcherIds.includes(rescueId)) return { ok: false, next: state };
  return {
    ok: true,
    rescue: r,
    next: {
      ...state,
      rescuedResearcherIds: [...state.rescuedResearcherIds, rescueId],
      defenseScore: state.defenseScore + 200,
    },
  };
}

export function repelInvasionWave(state: MoonBatch12State) {
  return {
    ...state,
    invasionActive: false,
    invasionWavesRepelled: state.invasionWavesRepelled + 1,
    defenseScore: state.defenseScore + 300,
  };
}
