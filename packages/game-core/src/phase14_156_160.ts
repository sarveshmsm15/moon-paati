export interface ExtractorMachineDef {
  id: string;
  name: string;
  outputResource: "ilmeniteOre" | "monaziteOre" | "lunarQuartz";
  capacity: number;
  yieldPerCycle: number;
}

export interface AdvancedCraftingRecipeDef {
  id: string;
  name: string;
  category: string;
  craftTimeSec: number;
  requiredTechId: string | null;
  requiresRefinedCerium: number;
  requiresSiliconWafer: number;
  outputLabel: string;
}

export interface MineralRefiningDef {
  id: string;
  name: string;
  inputKey: "ilmeniteOre" | "monaziteOre" | "lunarQuartz";
  inputAmount: number;
  outputKey: "refinedOxygen" | "refinedCerium" | "siliconWafer";
  outputAmount: number;
}

export interface TechNodeDef {
  id: string;
  name: string;
  branch: "Exploration" | "Survival" | "Vehicles" | "Engineering" | "Science";
  prereqId: string | null;
  researchCost: number;
  benefit: string;
}

export interface Batch32LabExperimentDef {
  id: string;
  name: string;
  instrument: string;
  sampleName: string;
  discoveryNote: string;
  researchGain: number;
}

export const EXTRACTOR_MACHINES: readonly ExtractorMachineDef[] = [
  { id: "core-drill-mk1", name: "Ilmenite Core Drill", outputResource: "ilmeniteOre", capacity: 20, yieldPerCycle: 4 },
  { id: "regolith-harvester", name: "Monazite Regolith Sifter", outputResource: "monaziteOre", capacity: 16, yieldPerCycle: 3 },
  { id: "quartz-laser-cutter", name: "Quartz Vein Extractor", outputResource: "lunarQuartz", capacity: 12, yieldPerCycle: 2 },
];

export const MINERAL_REFINING_RECIPES: readonly MineralRefiningDef[] = [
  {
    id: "ilmenite-to-oxygen",
    name: "Ilmenite Ore -> Refined Oxygen",
    inputKey: "ilmeniteOre",
    inputAmount: 2,
    outputKey: "refinedOxygen",
    outputAmount: 3,
  },
  {
    id: "monazite-to-cerium",
    name: "Monazite Ore -> Refined Cerium",
    inputKey: "monaziteOre",
    inputAmount: 2,
    outputKey: "refinedCerium",
    outputAmount: 2,
  },
  {
    id: "quartz-to-wafer",
    name: "Lunar Quartz -> Silicon Wafer",
    inputKey: "lunarQuartz",
    inputAmount: 2,
    outputKey: "siliconWafer",
    outputAmount: 2,
  },
];

export const TECH_TREE_NODES: readonly TechNodeDef[] = [
  { id: "deep-core-optics", name: "Deep-Core Optics", branch: "Exploration", prereqId: null, researchCost: 20, benefit: "+25% Mineral Scan Range" },
  { id: "closed-loop-o2", name: "Closed-Loop O2 Scrubber", branch: "Survival", prereqId: null, researchCost: 20, benefit: "-20% Suit O2 Drain" },
  { id: "torque-rover-drive", name: "High-Torque Rover Drive", branch: "Vehicles", prereqId: "deep-core-optics", researchCost: 30, benefit: "+15% Crater Climb Grip" },
  { id: "cryo-alloy-forging", name: "Cryo-Alloy Forging", branch: "Engineering", prereqId: "closed-loop-o2", researchCost: 30, benefit: "Unlocks Quantum Sensor" },
  { id: "xenon-spectroscopy", name: "Xenon Spectroscopy", branch: "Science", prereqId: "deep-core-optics", researchCost: 35, benefit: "+50% Lab Yield" },
];

export const ADVANCED_CRAFTING_RECIPES: readonly AdvancedCraftingRecipeDef[] = [
  {
    id: "cryo-valve",
    name: "Cryogenic Flow Valve",
    category: "Engineering",
    craftTimeSec: 4,
    requiredTechId: null,
    requiresRefinedCerium: 1,
    requiresSiliconWafer: 0,
    outputLabel: "1x Cryo Flow Valve",
  },
  {
    id: "quantum-sensor",
    name: "Quantum Navigation Sensor",
    category: "Science",
    craftTimeSec: 6,
    requiredTechId: "cryo-alloy-forging",
    requiresRefinedCerium: 1,
    requiresSiliconWafer: 1,
    outputLabel: "1x Quantum Sensor",
  },
  {
    id: "eva-thruster-pack",
    name: "EVA Micro-Thruster Pack",
    category: "Survival",
    craftTimeSec: 5,
    requiredTechId: "closed-loop-o2",
    requiresRefinedCerium: 0,
    requiresSiliconWafer: 1,
    outputLabel: "1x EVA Thruster Pack",
  },
];

export const LAB_EXPERIMENTS: readonly Batch32LabExperimentDef[] = [
  {
    id: "sample-spectroscopy",
    name: "Regolith Isotope Spectroscopy",
    instrument: "Mass Spectrometer",
    sampleName: "Mare Tranquillitatis Core",
    discoveryNote: "Confirmed titanium-rich ilmenite bands for hull smelting.",
    researchGain: 25,
  },
  {
    id: "low-g-alloy-weld",
    name: "Low-Gravity Arc Weld Test",
    instrument: "Vacuum Arc Chamber",
    sampleName: "Cerium-Titanium Coupon",
    discoveryNote: "Zero-porosity weld seam achieved under 1/6g vacuum.",
    researchGain: 30,
  },
  {
    id: "crystal-lattice-scan",
    name: "Piezoelectric Crystal Resonance",
    instrument: "Laser Interferometer",
    sampleName: "Lunar Quartz Prism",
    discoveryNote: "Clean harmonic response ideal for spacecraft cockpit optics.",
    researchGain: 35,
  },
];

export interface MoonBatch32State {
  activeExtractorIds: string[];
  extractorWearPct: Record<string, number>;
  ilmeniteOre: number;
  monaziteOre: number;
  lunarQuartz: number;
  refinedOxygen: number;
  refinedCerium: number;
  siliconWafer: number;
  researchPoints: number;
  unlockedTechIds: string[];
  craftedItemIds: string[];
  completedExperimentIds: string[];
}

export function createInitialMoonBatch32State(): MoonBatch32State {
  return {
    activeExtractorIds: ["core-drill-mk1"],
    extractorWearPct: {
      "core-drill-mk1": 18,
      "regolith-harvester": 10,
      "quartz-laser-cutter": 5,
    },
    ilmeniteOre: 4,
    monaziteOre: 4,
    lunarQuartz: 4,
    refinedOxygen: 2,
    refinedCerium: 2,
    siliconWafer: 1,
    researchPoints: 45,
    unlockedTechIds: [],
    craftedItemIds: [],
    completedExperimentIds: [],
  };
}

export function toggleExtractorActive(state: MoonBatch32State, extractorId: string): MoonBatch32State {
  const exists = EXTRACTOR_MACHINES.some((m) => m.id === extractorId);
  if (!exists) return state;
  const active = state.activeExtractorIds.includes(extractorId);
  return {
    ...state,
    activeExtractorIds: active
      ? state.activeExtractorIds.filter((id) => id !== extractorId)
      : [...state.activeExtractorIds, extractorId],
  };
}

export function maintainExtractor(state: MoonBatch32State, extractorId: string): MoonBatch32State {
  if (!(extractorId in state.extractorWearPct)) return state;
  return {
    ...state,
    extractorWearPct: { ...state.extractorWearPct, [extractorId]: 0 },
  };
}

export function harvestExtractor(state: MoonBatch32State, extractorId: string): MoonBatch32State {
  const def = EXTRACTOR_MACHINES.find((m) => m.id === extractorId);
  if (!def || !state.activeExtractorIds.includes(extractorId)) return state;
  const wear = state.extractorWearPct[extractorId] ?? 0;
  if (wear >= 100) return state;
  const nextAmount = Math.min(def.capacity, state[def.outputResource] + def.yieldPerCycle);
  return {
    ...state,
    [def.outputResource]: nextAmount,
    extractorWearPct: { ...state.extractorWearPct, [extractorId]: Math.min(100, wear + 12) },
  };
}

export function refineRareMineral(state: MoonBatch32State, recipeId: string): MoonBatch32State {
  const recipe = MINERAL_REFINING_RECIPES.find((r) => r.id === recipeId);
  if (!recipe || state[recipe.inputKey] < recipe.inputAmount) return state;
  return {
    ...state,
    [recipe.inputKey]: state[recipe.inputKey] - recipe.inputAmount,
    [recipe.outputKey]: state[recipe.outputKey] + recipe.outputAmount,
  };
}

export function unlockTechNode(state: MoonBatch32State, techId: string): MoonBatch32State {
  const node = TECH_TREE_NODES.find((t) => t.id === techId);
  if (!node || state.unlockedTechIds.includes(techId)) return state;
  if (node.prereqId && !state.unlockedTechIds.includes(node.prereqId)) return state;
  if (state.researchPoints < node.researchCost) return state;
  return {
    ...state,
    researchPoints: state.researchPoints - node.researchCost,
    unlockedTechIds: [...state.unlockedTechIds, techId],
  };
}

export function craftAdvancedItem(state: MoonBatch32State, recipeId: string): MoonBatch32State {
  const recipe = ADVANCED_CRAFTING_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return state;
  if (recipe.requiredTechId && !state.unlockedTechIds.includes(recipe.requiredTechId)) return state;
  if (
    state.refinedCerium < recipe.requiresRefinedCerium ||
    state.siliconWafer < recipe.requiresSiliconWafer
  ) {
    return state;
  }
  return {
    ...state,
    refinedCerium: state.refinedCerium - recipe.requiresRefinedCerium,
    siliconWafer: state.siliconWafer - recipe.requiresSiliconWafer,
    craftedItemIds: [...state.craftedItemIds, recipeId],
  };
}

export function executeBatch32LabExperiment(state: MoonBatch32State, experimentId: string): MoonBatch32State {
  const exp = LAB_EXPERIMENTS.find((e) => e.id === experimentId);
  if (!exp || state.completedExperimentIds.includes(experimentId)) return state;
  return {
    ...state,
    completedExperimentIds: [...state.completedExperimentIds, experimentId],
    researchPoints: state.researchPoints + exp.researchGain,
  };
}
