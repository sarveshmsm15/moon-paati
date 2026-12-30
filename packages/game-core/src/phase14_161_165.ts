export interface EquipmentBlueprintDef {
  id: string;
  name: string;
  slot: "Tool" | "Visor" | "Utility";
  componentCost: number;
  statSummary: string;
}

export interface SuitModDef {
  id: string;
  name: string;
  bonus: string;
  tradeoff: string;
  o2EfficiencyDelta: number;
  mobilityDelta: number;
}

export interface StorageItemDef {
  id: string;
  name: string;
  category: "Equipment" | "Material" | "Consumable";
  weightKg: number;
}

export interface HabitatModuleDef {
  id: string;
  name: string;
  o2Demand: number;
  integrityMax: number;
}

export interface OxygenGeneratorDef {
  id: string;
  name: string;
  o2OutputPerCycle: number;
}

export const EQUIPMENT_BLUEPRINTS: readonly EquipmentBlueprintDef[] = [
  { id: "seismic-scanner", name: "Seismic Ore Scanner", slot: "Tool", componentCost: 1, statSummary: "+35m Subsurface Scan" },
  { id: "thermal-visor", name: "Thermal Spectrum Visor", slot: "Visor", componentCost: 1, statSummary: "Dust Storm Clarity" },
  { id: "cryo-grappler", name: "Low-G Tether Grappler", slot: "Utility", componentCost: 2, statSummary: "+25% Crater Climb" },
];

export const SUIT_MODIFICATIONS: readonly SuitModDef[] = [
  { id: "titanium-weave", name: "Titanium Weave Plating", bonus: "+30% Impact Armor", tradeoff: "-5% Sprint Speed", o2EfficiencyDelta: 0, mobilityDelta: -5 },
  { id: "thruster-jets", name: "Micro-RCS Thruster Jets", bonus: "+20% Jump Mobility", tradeoff: "-10% O2 Efficiency", o2EfficiencyDelta: -10, mobilityDelta: 20 },
  { id: "rad-lining", name: "Lead-Polymer Rad Lining", bonus: "+40% Rad Shielding", tradeoff: "-5% Mobility", o2EfficiencyDelta: 10, mobilityDelta: -5 },
];

export const SUIT_TRIM_COLORS: readonly { id: string; name: string; hex: string }[] = [
  { id: "gold", name: "Wildarion Gold", hex: "#F59E0B" },
  { id: "white", name: "Lunar White", hex: "#F8FAFC" },
  { id: "cobalt", name: "Cobalt Blue", hex: "#38BDF8" },
];

export const STORAGE_CATALOG: readonly StorageItemDef[] = [
  { id: "seismic-scanner", name: "Seismic Ore Scanner", category: "Equipment", weightKg: 3.2 },
  { id: "titanium-ingot", name: "Refined Titanium Ingot", category: "Material", weightKg: 5.0 },
  { id: "o2-canister", name: "High-Pressure O2 Canister", category: "Consumable", weightKg: 2.1 },
  { id: "thermal-visor", name: "Thermal Spectrum Visor", category: "Equipment", weightKg: 1.4 },
];

export const LUNAR_HABITAT_MODULES: readonly HabitatModuleDef[] = [
  { id: "hydro-dome", name: "Hydroponic Bio-Dome", o2Demand: 12, integrityMax: 100 },
  { id: "med-bay-pod", name: "Lunar Medical Bay", o2Demand: 10, integrityMax: 100 },
  { id: "solar-observatory-dome", name: "Polar Observatory Dome", o2Demand: 8, integrityMax: 100 },
];

export const OXYGEN_GENERATORS: readonly OxygenGeneratorDef[] = [
  { id: "electrolysis-stack-a", name: "Regolith Electrolysis Stack", o2OutputPerCycle: 18 },
  { id: "algae-bioreactor", name: "Algae Photobioreactor", o2OutputPerCycle: 14 },
];

export interface MoonBatch33State {
  researchedComponents: number;
  manufacturedIds: string[];
  equippedSuitModId: string | null;
  suitTrimHex: string;
  storageCapacityKg: number;
  storedItemIds: string[];
  equippedSlots: Record<string, string | null>;
  constructedHabitatIds: string[];
  habitatIntegrity: Record<string, number>;
  oxygenReserve: number;
  oxygenDistributionActive: boolean;
}

export function createInitialMoonBatch33State(): MoonBatch33State {
  return {
    researchedComponents: 5,
    manufacturedIds: [],
    equippedSuitModId: null,
    suitTrimHex: "#F59E0B",
    storageCapacityKg: 50,
    storedItemIds: ["titanium-ingot", "o2-canister"],
    equippedSlots: { Tool: null, Visor: null, Utility: null },
    constructedHabitatIds: ["hydro-dome"],
    habitatIntegrity: { "hydro-dome": 82, "med-bay-pod": 100, "solar-observatory-dome": 100 },
    oxygenReserve: 64,
    oxygenDistributionActive: true,
  };
}

export function manufactureGear(state: MoonBatch33State, blueprintId: string): MoonBatch33State {
  const bp = EQUIPMENT_BLUEPRINTS.find((b) => b.id === blueprintId);
  if (!bp || state.manufacturedIds.includes(blueprintId)) return state;
  if (state.researchedComponents < bp.componentCost) return state;
  return {
    ...state,
    researchedComponents: state.researchedComponents - bp.componentCost,
    manufacturedIds: [...state.manufacturedIds, blueprintId],
    storedItemIds: state.storedItemIds.includes(blueprintId)
      ? state.storedItemIds
      : [...state.storedItemIds, blueprintId],
  };
}

export function equipSuitMod(state: MoonBatch33State, modId: string): MoonBatch33State {
  if (!SUIT_MODIFICATIONS.some((m) => m.id === modId)) return state;
  return { ...state, equippedSuitModId: modId };
}

export function setSuitTrimHex(state: MoonBatch33State, hex: string): MoonBatch33State {
  return { ...state, suitTrimHex: hex };
}

export function equipStorageSlot(state: MoonBatch33State, slot: "Tool" | "Visor" | "Utility", itemId: string): MoonBatch33State {
  if (!state.storedItemIds.includes(itemId)) return state;
  return {
    ...state,
    equippedSlots: { ...state.equippedSlots, [slot]: itemId },
  };
}

export function constructHabitatModule(state: MoonBatch33State, moduleId: string): MoonBatch33State {
  if (!LUNAR_HABITAT_MODULES.some((h) => h.id === moduleId)) return state;
  if (state.constructedHabitatIds.includes(moduleId)) return state;
  return {
    ...state,
    constructedHabitatIds: [...state.constructedHabitatIds, moduleId],
    habitatIntegrity: { ...state.habitatIntegrity, [moduleId]: 100 },
  };
}

export function maintainHabitatModule(state: MoonBatch33State, moduleId: string): MoonBatch33State {
  if (!state.constructedHabitatIds.includes(moduleId)) return state;
  return {
    ...state,
    habitatIntegrity: { ...state.habitatIntegrity, [moduleId]: 100 },
  };
}

export function runOxygenDistribution(state: MoonBatch33State, generatorId: string): MoonBatch33State {
  const gen = OXYGEN_GENERATORS.find((g) => g.id === generatorId);
  if (!gen) return state;
  return {
    ...state,
    oxygenReserve: Math.min(100, state.oxygenReserve + gen.o2OutputPerCycle),
    oxygenDistributionActive: true,
  };
}
