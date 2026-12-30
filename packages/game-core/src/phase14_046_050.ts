/**
 * PHASE 14 — BATCH 10 (PHASES 046–050): LUNAR ECOSYSTEMS, GRAVITY CHAMBERS, ALIEN CITIES, EXPEDITIONS & POLAR BASE
 * - Phase 046: Fictional Lunar Ecosystems
 * - Phase 047: Experimental Gravity Chambers
 * - Phase 048: Underground Alien Cities
 * - Phase 049: Lunar Survival Expeditions
 * - Phase 050: Lunar Polar Research Base
 */

export interface LunarOrganismDef {
  id: string;
  name: string;
  pos: [number, number, number];
  habitat: string;
  adaptation: string;
  colorHex: string;
  scienceReward: number;
}

export const LUNAR_ECOSYSTEM_ORGANISMS: LunarOrganismDef[] = [
  {
    id: "org_lichen",
    name: "Selenite Biolume Lichen",
    pos: [-82, 0, -102],
    habitat: "Shadowed Crater Rim",
    adaptation: "Radiotrophic melanin photosynthesis",
    colorHex: "#2DD4BF",
    scienceReward: 130,
  },
  {
    id: "org_polyp",
    name: "Cryo-Vent Crystal Polyp",
    pos: [112, 0, -118],
    habitat: "Sub-Surface Ice Fissure",
    adaptation: "Silicate exoskeleton & cryo-antifreeze",
    colorHex: "#38BDF8",
    scienceReward: 165,
  },
  {
    id: "org_tardigrade",
    name: "Regolith Silicate Tardigrade",
    pos: [-136, 0, 44],
    habitat: "Basalt Dust Basin",
    adaptation: "Electrostatic dust-sheath dormancy",
    colorHex: "#A78BFA",
    scienceReward: 190,
  },
];

export interface GravityChamberDef {
  id: string;
  name: string;
  pos: [number, number, number];
  gravityG: number;
  puzzleName: string;
  rewardXp: number;
}

export const GRAVITY_CHAMBERS: GravityChamberDef[] = [
  {
    id: "grav_zero",
    name: "Zero-G Suspension Bay",
    pos: [48, 0, 88],
    gravityG: 0.0,
    puzzleName: "Orbital Mass Alignment",
    rewardXp: 150,
  },
  {
    id: "grav_high",
    name: "High-G Centrifuge Chamber",
    pos: [-48, 0, 96],
    gravityG: 1.8,
    puzzleName: "Centripetal Core Lock",
    rewardXp: 185,
  },
];

export interface AlienCityDistrictDef {
  id: string;
  name: string;
  pos: [number, number, number];
  depthMeters: number;
  ancientTech: string;
}

export const ALIEN_CITY_DISTRICTS: AlienCityDistrictDef[] = [
  {
    id: "city_spire",
    name: "Basalt Spire Plaza",
    pos: [0, 0, 148],
    depthMeters: 180,
    ancientTech: "Phase-Lattice Pillar Array",
  },
  {
    id: "city_navigators",
    name: "Vault of the First Navigators",
    pos: [-28, 0, 162],
    depthMeters: 260,
    ancientTech: "Stellar Cartography Astrolabe",
  },
  {
    id: "city_core",
    name: "Resonance Conduit Core",
    pos: [28, 0, 162],
    depthMeters: 340,
    ancientTech: "Zero-Point Harmonic Capacitor",
  },
];

export interface LunarExpeditionDef {
  id: string;
  name: string;
  o2RequiredPct: number;
  energyRequiredPct: number;
  rationsRequired: number;
  distanceKm: number;
}

export const LUNAR_EXPEDITIONS: LunarExpeditionDef[] = [
  { id: "exp_rim", name: "Mare Imbrium Rim Traverse", o2RequiredPct: 40, energyRequiredPct: 35, rationsRequired: 2, distanceKm: 18 },
  { id: "exp_pole", name: "Shackleton Deep Recon", o2RequiredPct: 60, energyRequiredPct: 50, rationsRequired: 3, distanceKm: 32 },
];

export interface PolarFacilityDef {
  id: string;
  name: string;
  role: string;
  maxLevel: number;
}

export const POLAR_BASE_FACILITIES: PolarFacilityDef[] = [
  { id: "fac_atrium", name: "Polar Command Atrium", role: "Central Research & Coordination", maxLevel: 3 },
  { id: "fac_biodome", name: "Hydroponic Bio-Dome", role: "Oxygen & Food Rations Production", maxLevel: 3 },
  { id: "fac_fusion", name: "Helium-3 Fusion Core", role: "Base Energy & Rover Charging", maxLevel: 3 },
];

export interface MoonBatch10State {
  studiedOrganismIds: string[];
  solvedChamberIds: string[];
  exploredCityDistrictIds: string[];
  completedExpeditionIds: string[];
  facilityLevels: Record<string, number>;
  expeditionRations: number;
  expeditionEnergyPct: number;
  bioSciencePoints: number;
}

export function createInitialMoonBatch10State(): MoonBatch10State {
  return {
    studiedOrganismIds: [],
    solvedChamberIds: [],
    exploredCityDistrictIds: [],
    completedExpeditionIds: [],
    facilityLevels: { fac_atrium: 1, fac_biodome: 1, fac_fusion: 1 },
    expeditionRations: 5,
    expeditionEnergyPct: 100,
    bioSciencePoints: 0,
  };
}

export function studyLunarOrganism(state: MoonBatch10State, organismId: string) {
  const org = LUNAR_ECOSYSTEM_ORGANISMS.find((o) => o.id === organismId);
  if (!org || state.studiedOrganismIds.includes(organismId)) return { ok: false, next: state };
  return {
    ok: true,
    organism: org,
    next: {
      ...state,
      studiedOrganismIds: [...state.studiedOrganismIds, organismId],
      bioSciencePoints: state.bioSciencePoints + org.scienceReward,
    },
  };
}

export function solveGravityChamber(state: MoonBatch10State, chamberId: string) {
  const chamber = GRAVITY_CHAMBERS.find((c) => c.id === chamberId);
  if (!chamber || state.solvedChamberIds.includes(chamberId)) return { ok: false, next: state };
  return {
    ok: true,
    chamber,
    next: {
      ...state,
      solvedChamberIds: [...state.solvedChamberIds, chamberId],
      bioSciencePoints: state.bioSciencePoints + chamber.rewardXp,
    },
  };
}

export function exploreAlienCityDistrict(state: MoonBatch10State, districtId: string) {
  const district = ALIEN_CITY_DISTRICTS.find((d) => d.id === districtId);
  if (!district || state.exploredCityDistrictIds.includes(districtId)) return { ok: false, next: state };
  return {
    ok: true,
    district,
    next: {
      ...state,
      exploredCityDistrictIds: [...state.exploredCityDistrictIds, districtId],
      bioSciencePoints: state.bioSciencePoints + 200,
    },
  };
}

export function launchSurvivalExpedition(state: MoonBatch10State, expeditionId: string) {
  const exp = LUNAR_EXPEDITIONS.find((e) => e.id === expeditionId);
  if (!exp || state.completedExpeditionIds.includes(expeditionId)) return { ok: false, next: state };
  if (state.expeditionRations < exp.rationsRequired || state.expeditionEnergyPct < exp.energyRequiredPct) {
    return { ok: false, error: "Insufficient rations or energy for expedition.", next: state };
  }
  return {
    ok: true,
    expedition: exp,
    next: {
      ...state,
      completedExpeditionIds: [...state.completedExpeditionIds, expeditionId],
      expeditionRations: state.expeditionRations - exp.rationsRequired,
      expeditionEnergyPct: state.expeditionEnergyPct - exp.energyRequiredPct,
      bioSciencePoints: state.bioSciencePoints + 250,
    },
  };
}

export function upgradePolarFacility(state: MoonBatch10State, facilityId: string) {
  const fac = POLAR_BASE_FACILITIES.find((f) => f.id === facilityId);
  if (!fac) return { ok: false, next: state };
  const current = state.facilityLevels[facilityId] ?? 1;
  if (current >= fac.maxLevel) return { ok: false, next: state };
  return {
    ok: true,
    facility: fac,
    nextLevel: current + 1,
    next: {
      ...state,
      facilityLevels: { ...state.facilityLevels, [facilityId]: current + 1 },
      expeditionRations: facilityId === "fac_biodome" ? state.expeditionRations + 3 : state.expeditionRations,
      expeditionEnergyPct: facilityId === "fac_fusion" ? 100 : state.expeditionEnergyPct,
    },
  };
}
