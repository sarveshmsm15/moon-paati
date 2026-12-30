/**
 * PHASE 14 — BATCH 4 (PHASES 016–020):
 * - Phase 016: Water and Flood Simulation (Drainage Zones, Rain-Driven Water Level & Pump Clearance)
 * - Phase 017: Dynamic Day and Night (Period Summary & Streetlamp/Building Illumination Status)
 * - Phase 018: City Electricity Network (Substations, Outage Repairs & Grid Load)
 * - Phase 019: Futuristic Smart Homes (Interactive Appliances, Kitchen, Climate & Security)
 * - Phase 020: Rooftop Vertical Farms (Hydroponic Plots, Automated Irrigation & Crop Harvest)
 */

// ============================================================================
// PHASE 016 — WATER AND FLOOD SIMULATION
// ============================================================================

export interface FloodDrainageZone {
  id: string;
  name: string;
  pos: [number, number, number];
  radiusM: number;
}

export const FLOOD_DRAINAGE_ZONES: FloodDrainageZone[] = [
  { id: "drain_adyar", name: "Adyar Riverfront Drain", pos: [35, 0, 82], radiusM: 14 },
  { id: "drain_tnagar", name: "T. Nagar Underpass Pump", pos: [88, 0, -160], radiusM: 16 },
  { id: "drain_marina", name: "Marina Promenade Sluice", pos: [182, 0, -20], radiusM: 15 },
];

export function computeFloodWaterLevel(rainIntensity: number, clearedDrainCount: number): number {
  const base = Math.max(0, rainIntensity) * 0.48;
  const mitigation = Math.min(0.32, clearedDrainCount * 0.11);
  return Math.max(0, +(base - mitigation).toFixed(3));
}

// ============================================================================
// PHASE 017 — DYNAMIC DAY AND NIGHT
// ============================================================================

export interface DayNightPhaseSummary {
  period: "Dawn" | "Day" | "Evening" | "Night";
  streetLampsOn: boolean;
  solarOutputPct: number;
}

export function getDayNightPhaseSummary(hour: number): DayNightPhaseSummary {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 8) return { period: "Dawn", streetLampsOn: h < 6.2, solarOutputPct: 35 };
  if (h >= 8 && h < 17) return { period: "Day", streetLampsOn: false, solarOutputPct: 96 };
  if (h >= 17 && h < 20) return { period: "Evening", streetLampsOn: h >= 18.0, solarOutputPct: 28 };
  return { period: "Night", streetLampsOn: true, solarOutputPct: 0 };
}

// ============================================================================
// PHASE 018 — CITY ELECTRICITY NETWORK
// ============================================================================

export interface PowerSubstationDef {
  id: string;
  name: string;
  pos: [number, number, number];
  capacityMw: number;
}

export const CITY_POWER_SUBSTATIONS: PowerSubstationDef[] = [
  { id: "sub_adyar", name: "Adyar Solar Substation", pos: [-38, 0, 95], capacityMw: 45 },
  { id: "sub_guindy", name: "Guindy Clean-Grid Node", pos: [-148, 0, -165], capacityMw: 80 },
  { id: "sub_hq", name: "Wildarion Fusion Micro-Grid", pos: [-45, 0, -310], capacityMw: 120 },
];

// ============================================================================
// PHASE 019 — FUTURISTIC SMART HOMES
// ============================================================================

export interface SmartHomeAppliance {
  id: string;
  label: string;
  powerKw: number;
}

export const SMART_HOME_APPLIANCES: SmartHomeAppliance[] = [
  { id: "app_kitchen", label: "Auto-Idli & Kaapi Kitchen", powerKw: 1.8 },
  { id: "app_climate", label: "Solar Geo-Cooling AC", powerKw: 2.2 },
  { id: "app_shield", label: "Smart Perimeter Lock", powerKw: 0.4 },
  { id: "app_lights", label: "Circadian Sky-Lights", powerKw: 0.6 },
];

// ============================================================================
// PHASE 020 — ROOFTOP VERTICAL FARMS
// ============================================================================

export interface RooftopFarmDef {
  id: string;
  name: string;
  crop: string;
  pos: [number, number, number];
  yieldUnits: number;
}

export const ROOFTOP_VERTICAL_FARMS: RooftopFarmDef[] = [
  { id: "farm_adyar", name: "Adyar Hydro-Terrace", crop: "Solar Spinach & Mint", pos: [26, 5.6, 110], yieldUnits: 6 },
  { id: "farm_tnagar", name: "T. Nagar Sky-Garden", crop: "Hydroponic Tomatoes", pos: [110, 8.2, -180], yieldUnits: 8 },
  { id: "farm_hq", name: "Wildarion Bio-Dome", crop: "Astro-Rice Seedlings", pos: [0, 9.5, -320], yieldUnits: 10 },
];

// ============================================================================
// UNIFIED STATE & TRANSITIONS FOR PHASES 016–020
// ============================================================================

export interface CityInfraAndHomeState {
  clearedDrainIds: string[];
  repairedSubstationIds: string[];
  activeApplianceIds: string[];
  irrigatedFarmIds: string[];
  harvestedCropUnits: number;
}

export function createInitialCityInfraState(): CityInfraAndHomeState {
  return {
    clearedDrainIds: [],
    repairedSubstationIds: ["sub_adyar"],
    activeApplianceIds: ["app_lights", "app_shield"],
    irrigatedFarmIds: [],
    harvestedCropUnits: 0,
  };
}

export function clearStormDrain(
  state: CityInfraAndHomeState,
  drainId: string
): { ok: boolean; next: CityInfraAndHomeState } {
  if (state.clearedDrainIds.includes(drainId)) return { ok: false, next: state };
  return { ok: true, next: { ...state, clearedDrainIds: [...state.clearedDrainIds, drainId] } };
}

export function repairSubstationOutage(
  state: CityInfraAndHomeState,
  subId: string
): { ok: boolean; next: CityInfraAndHomeState } {
  if (state.repairedSubstationIds.includes(subId)) return { ok: false, next: state };
  return { ok: true, next: { ...state, repairedSubstationIds: [...state.repairedSubstationIds, subId] } };
}

export function toggleSmartHomeAppliance(
  state: CityInfraAndHomeState,
  applianceId: string
): CityInfraAndHomeState {
  const exists = state.activeApplianceIds.includes(applianceId);
  return {
    ...state,
    activeApplianceIds: exists
      ? state.activeApplianceIds.filter((id) => id !== applianceId)
      : [...state.activeApplianceIds, applianceId],
  };
}

export function irrigateAndHarvestFarm(
  state: CityInfraAndHomeState,
  farmId: string
): { ok: boolean; next: CityInfraAndHomeState; harvested: number } {
  const farm = ROOFTOP_VERTICAL_FARMS.find((f) => f.id === farmId);
  if (!farm || state.irrigatedFarmIds.includes(farmId)) {
    return { ok: false, next: state, harvested: 0 };
  }
  return {
    ok: true,
    harvested: farm.yieldUnits,
    next: {
      ...state,
      irrigatedFarmIds: [...state.irrigatedFarmIds, farmId],
      harvestedCropUnits: state.harvestedCropUnits + farm.yieldUnits,
    },
  };
}
