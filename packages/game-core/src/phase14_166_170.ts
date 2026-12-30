export interface SolarArrayDef {
  id: string;
  name: string;
  outputKwh: number;
}

export interface GreenhouseCropDef {
  id: string;
  name: string;
  waterCost: number;
  yieldUnits: number;
}

export interface RoboticWorkerDef {
  id: string;
  name: string;
  defaultRole: "Transport" | "Repairs" | "Mining" | "Maintenance";
}

export interface ResearchDatasetDef {
  id: string;
  name: string;
  sampleRequired: string;
  finding: string;
}

export const SOLAR_ARRAYS: readonly SolarArrayDef[] = [
  { id: "polar-heliostat-1", name: "Polar Ridge Heliostat", outputKwh: 35 },
  { id: "ridge-pv-bank", name: "Crater Rim PV Bank", outputKwh: 28 },
];

export const GREENHOUSE_CROPS: readonly GreenhouseCropDef[] = [
  { id: "starlight-rice", name: "Starlight Rice", waterCost: 8, yieldUnits: 6 },
  { id: "lunar-microgreens", name: "Lunar Microgreens", waterCost: 5, yieldUnits: 4 },
  { id: "protein-spiral", name: "Spirulina Protein Vat", waterCost: 6, yieldUnits: 5 },
];

export const ROBOTIC_WORKERS: readonly RoboticWorkerDef[] = [
  { id: "haul-bot-alpha", name: "Haul-Bot Alpha", defaultRole: "Transport" },
  { id: "welder-drone-beta", name: "Welder-Drone Beta", defaultRole: "Repairs" },
  { id: "drill-rover-gamma", name: "Drill-Rover Gamma", defaultRole: "Mining" },
];

export const RESEARCH_DATASETS: readonly ResearchDatasetDef[] = [
  {
    id: "regolith-isotopes",
    name: "Helium-3 Isotope Distribution",
    sampleRequired: "Mare Core Sample",
    finding: "Peak He-3 concentration confirmed along 1.2m subsurface stratum.",
  },
  {
    id: "solar-flux-curve",
    name: "Polar Peak-of-Eternal-Light Curve",
    sampleRequired: "Heliostat Telemetry",
    finding: "94% continuous insolation enables uninterrupted electrolysis.",
  },
  {
    id: "bio-yield-telemetry",
    name: "1/6g Hydroponic Growth Telemetry",
    sampleRequired: "Starlight Rice Batch",
    finding: "Root oxygenation boosts lunar rice harvest yield by 18%.",
  },
];

export interface MoonBatch34State {
  batteryKwh: number;
  solarDustPct: number;
  rawWaterLiters: number;
  purifiedWaterLiters: number;
  harvestedFoodUnits: number;
  robotRoles: Record<string, "Transport" | "Repairs" | "Mining" | "Maintenance">;
  analyzedDatasetIds: string[];
}

export function createInitialMoonBatch34State(): MoonBatch34State {
  return {
    batteryKwh: 120,
    solarDustPct: 24,
    rawWaterLiters: 40,
    purifiedWaterLiters: 25,
    harvestedFoodUnits: 4,
    robotRoles: {
      "haul-bot-alpha": "Transport",
      "welder-drone-beta": "Repairs",
      "drill-rover-gamma": "Mining",
    },
    analyzedDatasetIds: [],
  };
}

export function cleanSolarArray(state: MoonBatch34State): MoonBatch34State {
  return { ...state, solarDustPct: 0 };
}

export function harvestSolarPower(state: MoonBatch34State, arrayId: string): MoonBatch34State {
  const arr = SOLAR_ARRAYS.find((a) => a.id === arrayId);
  if (!arr) return state;
  const efficiency = Math.max(0.4, 1 - state.solarDustPct / 100);
  const gain = Math.round(arr.outputKwh * efficiency);
  return {
    ...state,
    batteryKwh: Math.min(500, state.batteryKwh + gain),
    solarDustPct: Math.min(100, state.solarDustPct + 8),
  };
}

export function purifyLunarWater(state: MoonBatch34State, liters: number): MoonBatch34State {
  const amount = Math.min(liters, state.rawWaterLiters);
  if (amount <= 0) return state;
  return {
    ...state,
    rawWaterLiters: state.rawWaterLiters - amount,
    purifiedWaterLiters: state.purifiedWaterLiters + amount,
  };
}

export function harvestGreenhouseCrop(state: MoonBatch34State, cropId: string): MoonBatch34State {
  const crop = GREENHOUSE_CROPS.find((c) => c.id === cropId);
  if (!crop || state.purifiedWaterLiters < crop.waterCost) return state;
  return {
    ...state,
    purifiedWaterLiters: state.purifiedWaterLiters - crop.waterCost,
    harvestedFoodUnits: state.harvestedFoodUnits + crop.yieldUnits,
  };
}

export function assignRobotRole(
  state: MoonBatch34State,
  robotId: string,
  role: "Transport" | "Repairs" | "Mining" | "Maintenance"
): MoonBatch34State {
  if (!(robotId in state.robotRoles)) return state;
  return {
    ...state,
    robotRoles: { ...state.robotRoles, [robotId]: role },
  };
}

export function analyzeResearchDataset(state: MoonBatch34State, datasetId: string): MoonBatch34State {
  if (!RESEARCH_DATASETS.some((d) => d.id === datasetId)) return state;
  if (state.analyzedDatasetIds.includes(datasetId)) return state;
  return {
    ...state,
    analyzedDatasetIds: [...state.analyzedDatasetIds, datasetId],
  };
}
