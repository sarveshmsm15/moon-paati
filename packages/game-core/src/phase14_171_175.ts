export interface EngineUpgradeDef {
  id: string;
  name: string;
  thrustBonusPct: number;
  fuelEfficiencyPct: number;
  rangeNote: string;
}

export interface NavUpgradeDef {
  id: string;
  name: string;
  scanRangeMeters: number;
  hazardDetection: string;
}

export interface SecuritySystemDef {
  id: string;
  name: string;
  layer: "Access" | "Perimeter" | "Defense";
}

export interface ExhibitionDisplayDef {
  id: string;
  name: string;
  category: "Alien Artefact" | "Rare Mineral" | "Research";
}

export interface MuseumMilestoneDef {
  id: string;
  title: string;
  recordText: string;
}

export const ENGINE_UPGRADES: readonly EngineUpgradeDef[] = [
  { id: "ion-injector", name: "Dual-Stage Ion Injector", thrustBonusPct: 18, fuelEfficiencyPct: 12, rangeNote: "Cislunar Orbit Ready" },
  { id: "magnetic-nozzle", name: "Magnetic Plasma Nozzle", thrustBonusPct: 24, fuelEfficiencyPct: 15, rangeNote: "Polar Transfer Boost" },
  { id: "cryo-turbopump", name: "Cryogenic Turbopump Mk.II", thrustBonusPct: 15, fuelEfficiencyPct: 20, rangeNote: "Low-Boiloff Cruise" },
];

export const NAVIGATION_UPGRADES: readonly NavUpgradeDef[] = [
  { id: "lidar-hazard-array", name: "Terrain LiDAR Hazard Array", scanRangeMeters: 250, hazardDetection: "Crater Slope & Boulder Alert" },
  { id: "quantum-star-tracker", name: "Quantum Star-Tracker", scanRangeMeters: 600, hazardDetection: "Solar Flare Trajectory" },
  { id: "deep-route-planner", name: "Deep-Space Route Planner", scanRangeMeters: 1200, hazardDetection: "Orbital Debris Corridor" },
];

export const SECURITY_SYSTEMS: readonly SecuritySystemDef[] = [
  { id: "biometric-airlock", name: "Biometric Airlock Control", layer: "Access" },
  { id: "perimeter-lidar-fence", name: "Perimeter LiDAR Fence", layer: "Perimeter" },
  { id: "automated-defense-turret", name: "Non-Lethal Pulse Deterrent", layer: "Defense" },
];

export const EXHIBITION_DISPLAYS: readonly ExhibitionDisplayDef[] = [
  { id: "lunar-crystal-pedestal", name: "Shackleton Piezo-Crystal", category: "Rare Mineral" },
  { id: "alien-glyph-case", name: "Translated Vault Glyph Slab", category: "Alien Artefact" },
  { id: "meteorite-core-stand", name: "Mare Titanium Meteorite Core", category: "Research" },
];

export const MUSEUM_MILESTONES: readonly MuseumMilestoneDef[] = [
  { id: "500-component-vault", title: "500-Component Logistics Master", recordText: "72 Sites • 7-Stage Spacecraft Ready" },
  { id: "36-region-atlas-plaque", title: "Bharat 36-Region Explorer", recordText: "All 36 State/UT Regions Mapped" },
  { id: "shackleton-first-landing", title: "Polar Shackleton Pioneer", recordText: "First Wildarion Lunar Base Established" },
  { id: "wildarion-hq-founder", title: "Wildarion HQ Architect", recordText: "Full Base Systems Operational" },
];

export interface MoonBatch35State {
  installedEngineIds: string[];
  installedNavIds: string[];
  activeSecurityIds: string[];
  perimeterDrillPassed: boolean;
  curatedExhibitIds: string[];
  unlockedMilestoneIds: string[];
}

export function createInitialMoonBatch35State(): MoonBatch35State {
  return {
    installedEngineIds: [],
    installedNavIds: [],
    activeSecurityIds: ["biometric-airlock"],
    perimeterDrillPassed: false,
    curatedExhibitIds: ["lunar-crystal-pedestal"],
    unlockedMilestoneIds: ["shackleton-first-landing"],
  };
}

export function installEngineUpgrade(state: MoonBatch35State, upgradeId: string): MoonBatch35State {
  if (!ENGINE_UPGRADES.some((e) => e.id === upgradeId)) return state;
  if (state.installedEngineIds.includes(upgradeId)) return state;
  return { ...state, installedEngineIds: [...state.installedEngineIds, upgradeId] };
}

export function installNavUpgrade(state: MoonBatch35State, navId: string): MoonBatch35State {
  if (!NAVIGATION_UPGRADES.some((n) => n.id === navId)) return state;
  if (state.installedNavIds.includes(navId)) return state;
  return { ...state, installedNavIds: [...state.installedNavIds, navId] };
}

export function activateSecuritySystem(state: MoonBatch35State, secId: string): MoonBatch35State {
  if (!SECURITY_SYSTEMS.some((s) => s.id === secId)) return state;
  if (state.activeSecurityIds.includes(secId)) return state;
  return { ...state, activeSecurityIds: [...state.activeSecurityIds, secId] };
}

export function runPerimeterDrill(state: MoonBatch35State): MoonBatch35State {
  return { ...state, perimeterDrillPassed: true };
}

export function curateExhibitionDisplay(state: MoonBatch35State, exhibitId: string): MoonBatch35State {
  if (!EXHIBITION_DISPLAYS.some((e) => e.id === exhibitId)) return state;
  if (state.curatedExhibitIds.includes(exhibitId)) return state;
  return { ...state, curatedExhibitIds: [...state.curatedExhibitIds, exhibitId] };
}

export function unlockMuseumMilestone(state: MoonBatch35State, milestoneId: string): MoonBatch35State {
  if (!MUSEUM_MILESTONES.some((m) => m.id === milestoneId)) return state;
  if (state.unlockedMilestoneIds.includes(milestoneId)) return state;
  return { ...state, unlockedMilestoneIds: [...state.unlockedMilestoneIds, milestoneId] };
}
