export interface HqModuleDef {
  id: string;
  name: string;
  lead: string;
  benefit: string;
}

export interface LabUpgradeDef {
  id: string;
  name: string;
  capacityBonus: number;
  unlocks: string;
}

export interface QuartersItemDef {
  id: string;
  name: string;
  category: string;
}

export interface WorkshopProjectDef {
  id: string;
  name: string;
  alloyCost: number;
  stageBonus: string;
}

export interface ProcessingRecipeDef {
  id: string;
  name: string;
  inputKey: "rawRegolith" | "rawIce" | "rawCrystal";
  inputAmount: number;
  outputKey: "titaniumAlloy" | "cryoPropellant" | "laserOptics";
  outputAmount: number;
}

export const HQ_MODULES: readonly HqModuleDef[] = [
  { id: "research-wing", name: "Dr. Mitu Research Wing", lead: "Dr. Mitu", benefit: "+25% Science Telemetry" },
  { id: "mission-ops", name: "Gautham Mission Ops", lead: "Gautham", benefit: "Multi-Region Dispatch" },
  { id: "cryo-storage", name: "Cryo & Material Vault", lead: "Rex", benefit: "+100 Material Capacity" },
  { id: "orbital-bay", name: "Orbital Launch Bay", lead: "Rex", benefit: "Spacecraft Prep Ready" },
];

export const LAB_UPGRADES: readonly LabUpgradeDef[] = [
  { id: "spectrometer-array", name: "Mass Spectrometer Array", capacityBonus: 20, unlocks: "Crystal Isotope Scan" },
  { id: "zero-g-centrifuge", name: "Zero-G Centrifuge", capacityBonus: 25, unlocks: "Bio-Sample Synthesis" },
  { id: "quantum-sim-core", name: "Quantum Telemetry Core", capacityBonus: 35, unlocks: "Deep-Space Navigation" },
];

export const QUARTERS_ITEMS: readonly QuartersItemDef[] = [
  { id: "suit-rack", name: "EVA Suit Locker", category: "Equipment" },
  { id: "star-holo", name: "Earth-Moon Holo Globe", category: "Display" },
  { id: "losh-photo", name: "City School Memory Frame", category: "Personal" },
  { id: "hydro-planter", name: "Micro-Herb Planter", category: "Habitat" },
];

export const QUARTERS_THEMES: readonly { id: string; name: string; hex: string }[] = [
  { id: "wildarion-gold", name: "Wildarion Gold", hex: "#F59E0B" },
  { id: "lunar-cobalt", name: "Lunar Cobalt", hex: "#38BDF8" },
  { id: "chennai-dawn", name: "Chennai Dawn", hex: "#FB7185" },
];

export const WORKSHOP_PROJECTS: readonly WorkshopProjectDef[] = [
  { id: "thruster-nozzle", name: "Cryo Thruster Nozzle", alloyCost: 2, stageBonus: "+15% Thrust Efficiency" },
  { id: "heat-shield", name: "Ceramic Ablative Tile", alloyCost: 2, stageBonus: "+20% Re-entry Rating" },
  { id: "docking-collar", name: "Automated Docking Collar", alloyCost: 1, stageBonus: "Orbital Lock Assist" },
];

export const PROCESSING_RECIPES: readonly ProcessingRecipeDef[] = [
  {
    id: "regolith-to-titanium",
    name: "Lunar Regolith -> Titanium Alloy",
    inputKey: "rawRegolith",
    inputAmount: 2,
    outputKey: "titaniumAlloy",
    outputAmount: 2,
  },
  {
    id: "ice-to-hydrazine",
    name: "Water Ice -> Cryo Propellant",
    inputKey: "rawIce",
    inputAmount: 2,
    outputKey: "cryoPropellant",
    outputAmount: 2,
  },
  {
    id: "crystal-to-optics",
    name: "Raw Crystal -> Laser Optics",
    inputKey: "rawCrystal",
    inputAmount: 1,
    outputKey: "laserOptics",
    outputAmount: 1,
  },
];

export interface MoonBatch31State {
  expandedHqIds: string[];
  installedLabIds: string[];
  researchCapacity: number;
  placedQuartersIds: string[];
  quartersThemeHex: string;
  assembledProjectIds: string[];
  rawRegolith: number;
  rawIce: number;
  rawCrystal: number;
  titaniumAlloy: number;
  cryoPropellant: number;
  laserOptics: number;
}

export function createInitialMoonBatch31State(): MoonBatch31State {
  return {
    expandedHqIds: ["research-wing"],
    installedLabIds: [],
    researchCapacity: 40,
    placedQuartersIds: ["losh-photo"],
    quartersThemeHex: "#F59E0B",
    assembledProjectIds: [],
    rawRegolith: 6,
    rawIce: 4,
    rawCrystal: 3,
    titaniumAlloy: 2,
    cryoPropellant: 1,
    laserOptics: 0,
  };
}

export function expandHqModule(state: MoonBatch31State, moduleId: string): MoonBatch31State {
  const exists = HQ_MODULES.some((m) => m.id === moduleId);
  if (!exists || state.expandedHqIds.includes(moduleId)) return state;
  return { ...state, expandedHqIds: [...state.expandedHqIds, moduleId] };
}

export function upgradeResearchLab(state: MoonBatch31State, labId: string): MoonBatch31State {
  const def = LAB_UPGRADES.find((l) => l.id === labId);
  if (!def || state.installedLabIds.includes(labId)) return state;
  return {
    ...state,
    installedLabIds: [...state.installedLabIds, labId],
    researchCapacity: state.researchCapacity + def.capacityBonus,
  };
}

export function placeQuartersItem(state: MoonBatch31State, itemId: string): MoonBatch31State {
  const exists = QUARTERS_ITEMS.some((i) => i.id === itemId);
  if (!exists || state.placedQuartersIds.includes(itemId)) return state;
  return { ...state, placedQuartersIds: [...state.placedQuartersIds, itemId] };
}

export function setQuartersTheme(state: MoonBatch31State, themeHex: string): MoonBatch31State {
  return { ...state, quartersThemeHex: themeHex };
}

export function processRawMaterial(state: MoonBatch31State, recipeId: string): MoonBatch31State {
  const recipe = PROCESSING_RECIPES.find((r) => r.id === recipeId);
  if (!recipe || state[recipe.inputKey] < recipe.inputAmount) return state;
  return {
    ...state,
    [recipe.inputKey]: state[recipe.inputKey] - recipe.inputAmount,
    [recipe.outputKey]: state[recipe.outputKey] + recipe.outputAmount,
  };
}

export function assembleWorkshopProject(state: MoonBatch31State, projectId: string): MoonBatch31State {
  const proj = WORKSHOP_PROJECTS.find((p) => p.id === projectId);
  if (!proj || state.assembledProjectIds.includes(projectId)) return state;
  if (state.titaniumAlloy < proj.alloyCost) return state;
  return {
    ...state,
    titaniumAlloy: state.titaniumAlloy - proj.alloyCost,
    assembledProjectIds: [...state.assembledProjectIds, projectId],
  };
}
