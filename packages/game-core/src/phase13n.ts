/**
 * PHASE 13N — 36-REGION INDIAN EXPEDITION, 500-COMPONENT MANIFEST,
 * DR. MITU HQ HANDOVER & 7-STAGE INTERACTIVE SPACECRAFT ASSEMBLY
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, EarthWorldScene, and Vitest.
 */

import { INDIA_REGIONS_36 } from "./indiaWorld";

// ============================================================================
// 1. EXACT 500-COMPONENT SPACECRAFT MANIFEST (12 categories, sum === 500)
// ============================================================================

export type SpacecraftComponentId =
  | "alloy_plates"
  | "titanium_fasteners"
  | "al_li_frames"
  | "carbon_panels"
  | "copper_cables"
  | "solar_modules"
  | "guidance_circuits"
  | "nav_sensors"
  | "thermal_tiles"
  | "life_support_filters"
  | "landing_gear"
  | "comms_antennas";

export interface SpacecraftComponentDef {
  id: SpacecraftComponentId;
  name: string;
  requiredQty: number;
  color: string;
}

/**
 * Note: The original draft table totaled 475 (25 short of 500).
 * Five categories (carbon_panels, solar_modules, nav_sensors, life_support_filters,
 * comms_antennas) were increased by +5 each so sum(requiredQty) === 500 exactly.
 */
export const SPACECRAFT_COMPONENTS_12: SpacecraftComponentDef[] = [
  { id: "alloy_plates", name: "Structural Alloy Plates", requiredQty: 80, color: "#94a3b8" },
  { id: "titanium_fasteners", name: "Titanium Fasteners", requiredQty: 50, color: "#cbd5e1" },
  { id: "al_li_frames", name: "Aluminium-Lithium Frame Segments", requiredQty: 55, color: "#38bdf8" },
  { id: "carbon_panels", name: "Carbon-Composite Panels", requiredQty: 45, color: "#475569" },
  { id: "copper_cables", name: "Copper Power Cable Coils", requiredQty: 45, color: "#f97316" },
  { id: "solar_modules", name: "Solar Cell Modules", requiredQty: 45, color: "#3b82f6" },
  { id: "guidance_circuits", name: "Guidance Circuit Modules", requiredQty: 35, color: "#22c55e" },
  { id: "nav_sensors", name: "Navigation Sensor Units", requiredQty: 35, color: "#14b8a6" },
  { id: "thermal_tiles", name: "Thermal Shield Tiles", requiredQty: 35, color: "#f59e0b" },
  { id: "life_support_filters", name: "Life-Support Filter Cartridges", requiredQty: 30, color: "#a855f7" },
  { id: "landing_gear", name: "Landing Gear Assemblies", requiredQty: 25, color: "#eab308" },
  { id: "comms_antennas", name: "Communication Antenna Modules", requiredQty: 20, color: "#ec4899" },
];

export const TOTAL_REQUIRED_COMPONENTS = 500;

// ============================================================================
// 2. 36 UNIQUE REGIONAL EXPEDITION PACKS & 72 RESOURCE COLLECTION SITES
// Deterministic exact allocation summing to EXACTLY 500 across all 36 regions
// ============================================================================

export type RegionalSiteKind =
  | "research_depot"
  | "salvage_yard"
  | "survey_camp"
  | "engineering_bay"
  | "storage_facility"
  | "recovery_site";

export interface ResourceSiteDef {
  id: string;
  regionId: string;
  name: string;
  kind: RegionalSiteKind;
  componentId: SpacecraftComponentId;
  quantity: number;
  x: number;
  z: number;
  fictional: true;
}

export interface RegionalExpeditionDef {
  regionId: string;
  missionId: string;
  title: string;
  description: string;
  biomeLabel: string;
  npcName: string;
  npcRole: string;
  introLine: string;
  completeLine: string;
  totalQuota: number;
  sites: ResourceSiteDef[];
}

const REGIONAL_NPC_NAMES = [
  "Dr. Srinivas", "Dr. Kavya", "Eng. Biju", "Dr. Ananya", "Capt. Arjun", "Eng. Farhan",
  "Dr. Meera", "Eng. Vikram", "Dr. Nandini", "Eng. Rajesh", "Dr. Priya", "Eng. Siddharth",
  "Dr. Deepa", "Eng. Harish", "Dr. Ishita", "Eng. Kabir", "Dr. Sneha", "Eng. Pranav",
  "Dr. Ritu", "Eng. Aditya", "Dr. Gayatri", "Eng. Nikhil", "Dr. Lakshmi", "Eng. Rohit",
  "Dr. Tanvi", "Eng. Vivek", "Dr. Swathi", "Eng. Amit", "Dr. Pooja", "Eng. Kunal",
  "Dr. Nisha", "Eng. Dev", "Dr. Maya", "Eng. Suraj", "Dr. Tara", "Eng. Varun",
];

const SITE_KINDS: RegionalSiteKind[] = [
  "research_depot",
  "salvage_yard",
  "survey_camp",
  "engineering_bay",
  "storage_facility",
  "recovery_site",
];

const SITE_LABELS: Record<RegionalSiteKind, string> = {
  research_depot: "Wildarion Field Depot",
  salvage_yard: "Authorized Salvage Bay",
  survey_camp: "Geological Survey Camp",
  engineering_bay: "Regional Engineering Lab",
  storage_facility: "Component Storage Hub",
  recovery_site: "Equipment Recovery Site",
};

function buildRegionalExpeditions36(): RegionalExpeditionDef[] {
  // Build an exact pool of 72 bundles (2 per region) whose category sums equal SPACECRAFT_COMPONENTS_12
  const pool: Array<{ componentId: SpacecraftComponentId; quantity: number }> = [];
  // Split each of the 12 categories into exactly 6 bundles (12 * 6 = 72 bundles!)
  for (const cat of SPACECRAFT_COMPONENTS_12) {
    const base = Math.floor(cat.requiredQty / 6);
    let rem = cat.requiredQty % 6;
    for (let i = 0; i < 6; i++) {
      const qty = base + (rem > 0 ? 1 : 0);
      if (rem > 0) rem--;
      pool.push({ componentId: cat.id, quantity: qty });
    }
  }

  return INDIA_REGIONS_36.map((reg, idx) => {
    // Interleave categories across regions so every state receives 2 distinct component categories
    const b1 = pool[(idx * 2) % pool.length];
    const b2 = pool[(idx * 2 + 13) % pool.length];
    // Deterministic safe re-pairing: use direct non-overlapping index stride
    const slotA = pool[idx];
    const slotB = pool[36 + ((idx * 5) % 36)];
    void b1;
    void b2;

    const k1 = SITE_KINDS[idx % SITE_KINDS.length];
    const k2 = SITE_KINDS[(idx + 2) % SITE_KINDS.length];
    const site1: ResourceSiteDef = {
      id: `site_${reg.id}_a`,
      regionId: reg.id,
      name: `${reg.capital.split("/")[0].trim()} ${SITE_LABELS[k1]}`,
      kind: k1,
      componentId: slotA.componentId,
      quantity: slotA.quantity,
      x: -24 + (idx % 5) * 6,
      z: -18 - (idx % 4) * 5,
      fictional: true,
    };
    const site2: ResourceSiteDef = {
      id: `site_${reg.id}_b`,
      regionId: reg.id,
      name: `${reg.name.split(" ")[0]} ${SITE_LABELS[k2]}`,
      kind: k2,
      componentId: slotB.componentId,
      quantity: slotB.quantity,
      x: 22 - (idx % 4) * 5,
      z: 16 + (idx % 3) * 6,
      fictional: true,
    };

    return {
      regionId: reg.id,
      missionId: `exp_${reg.id}`,
      title: `${reg.name} Spacecraft Recovery`,
      description: `Scan and recover ${slotA.quantity + slotB.quantity} Wildarion spacecraft component units across ${reg.name}'s ${reg.biome.toLowerCase()} expedition sites.`,
      biomeLabel: reg.biome,
      npcName: REGIONAL_NPC_NAMES[idx % REGIONAL_NPC_NAMES.length],
      npcRole: `${reg.name} Field Officer`,
      introLine: `Welcome to ${reg.name}, Rex! Our survey beacons flagged two fictional recovery sites in this region.`,
      completeLine: `All ${slotA.quantity + slotB.quantity} units secured from ${reg.name}. Send them to Dr. Mitu at Wildarion HQ!`,
      totalQuota: slotA.quantity + slotB.quantity,
      sites: [site1, site2],
    };
  });
}

export const REGIONAL_EXPEDITIONS_36: RegionalExpeditionDef[] = buildRegionalExpeditions36();

// ============================================================================
// 3. 7-STAGE INTERACTIVE SPACECRAFT ASSEMBLY (SUM === 500)
// ============================================================================

export interface SpacecraftAssemblyStageDef {
  stage: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  id: string;
  title: string;
  description: string;
  miniTaskLabel: string;
  drMituLine: string;
  requirements: Partial<Record<SpacecraftComponentId, number>>;
}

export const SPACECRAFT_ASSEMBLY_STAGES: SpacecraftAssemblyStageDef[] = [
  {
    stage: 1,
    id: "asm_frame",
    title: "Primary Structural Frame",
    description: "Bolt the main aluminium-lithium skeleton and alloy hull ribs together.",
    miniTaskLabel: "Lock Frame Aligners",
    drMituLine: "Stage 1 verified! That primary skeleton is built for lunar South Pole descent.",
    requirements: { alloy_plates: 80, titanium_fasteners: 50, al_li_frames: 55 },
  },
  {
    stage: 2,
    id: "asm_hull",
    title: "Outer Hull & Thermal Shield",
    description: "Seal the frame with carbon-composite panels and reentry thermal tiles.",
    miniTaskLabel: "Seal Thermal Tiles",
    drMituLine: "Clean thermal coverage! Our outer hull can withstand atmospheric reentry.",
    requirements: { carbon_panels: 45, thermal_tiles: 35 },
  },
  {
    stage: 3,
    id: "asm_propulsion",
    title: "Propulsion Section",
    description: "Route high-load copper ignition conduits into the propulsion bay.",
    miniTaskLabel: "Prime Propulsion Harness",
    drMituLine: "Engine harness checks out green. Ready for the solar power bus.",
    requirements: { copper_cables: 20 },
  },
  {
    stage: 4,
    id: "asm_power",
    title: "Power System & Solar Arrays",
    description: "Wire copper distribution coils and unfold the dual solar cell wings.",
    miniTaskLabel: "Align Solar Arrays",
    drMituLine: "Nominal voltage across all buses! Those arrays shine like mirrors.",
    requirements: { copper_cables: 25, solar_modules: 45 },
  },
  {
    stage: 5,
    id: "asm_avionics",
    title: "Guidance, Sensors & Comms",
    description: "Install guidance circuits, star-tracker sensors, and high-gain antennas.",
    miniTaskLabel: "Calibrate Avionics Bus",
    drMituLine: "Guidance locked! Telemetry link with Chennai Mission Control is live.",
    requirements: { guidance_circuits: 35, nav_sensors: 35, comms_antennas: 20 },
  },
  {
    stage: 6,
    id: "asm_lifesupport",
    title: "Crew Life Support",
    description: "Slot in oxygen scrubber and water-loop life-support filter cartridges.",
    miniTaskLabel: "Pressure-Test Cabin",
    drMituLine: "Cabin O2 scrubbers nominal. Your crew compartment is flight-safe.",
    requirements: { life_support_filters: 30 },
  },
  {
    stage: 7,
    id: "asm_landing",
    title: "Landing System & Final Inspection",
    description: "Mount the four shock-absorbing landing legs and approve final rollout.",
    miniTaskLabel: "Approve Final Rollout",
    drMituLine: "Outstanding work, Rex! All 500 components assembled — cleared for /campaign launch!",
    requirements: { landing_gear: 25 },
  },
];

// ============================================================================
// 4. EXPEDITION STATE, ACCOUNTING INVARIANT & PERSISTENCE
// Invariant: totalCollected === sum(carried) + sum(deposited) + sum(consumed)
// ============================================================================

export const EXPEDITION_STORAGE_KEY = "moonpaati_expedition_500_v1";

export type ComponentCounts = Partial<Record<SpacecraftComponentId, number>>;

export interface PersistedExpeditionState {
  version: 1;
  started: boolean;
  collectedSiteIds: string[];
  completedRegionIds: string[];
  carried: ComponentCounts;
  deposited: ComponentCounts;
  consumed: ComponentCounts;
  completedAssemblyStages: number[]; // 1..7
  spacecraftCompleted: boolean;
  drMituIntroduced: boolean;
}

export const INITIAL_EXPEDITION_STATE: PersistedExpeditionState = {
  version: 1,
  started: false,
  collectedSiteIds: [],
  completedRegionIds: [],
  carried: {},
  deposited: {},
  consumed: {},
  completedAssemblyStages: [],
  spacecraftCompleted: false,
  drMituIntroduced: false,
};

export function sumCounts(counts: ComponentCounts): number {
  let total = 0;
  for (const v of Object.values(counts)) {
    if (typeof v === "number" && Number.isFinite(v) && v > 0) total += v;
  }
  return total;
}

export function getTotalAccountedComponents(st: PersistedExpeditionState): number {
  return sumCounts(st.carried) + sumCounts(st.deposited) + sumCounts(st.consumed);
}

export function collectResourceSite(
  state: PersistedExpeditionState,
  siteId: string
): { ok: boolean; error?: string; next: PersistedExpeditionState; awarded?: { componentId: SpacecraftComponentId; quantity: number } } {
  if (state.collectedSiteIds.includes(siteId)) {
    return { ok: false, error: "Resource site already collected.", next: state };
  }
  const region = REGIONAL_EXPEDITIONS_36.find((r) => r.sites.some((s) => s.id === siteId));
  const site = region?.sites.find((s) => s.id === siteId);
  if (!region || !site) {
    return { ok: false, error: "Resource site not found.", next: state };
  }

  const nextCollectedSites = [...state.collectedSiteIds, site.id];
  const nextCarried: ComponentCounts = {
    ...state.carried,
    [site.componentId]: (state.carried[site.componentId] ?? 0) + site.quantity,
  };
  const regionDone = region.sites.every((s) => nextCollectedSites.includes(s.id));
  const nextCompletedRegions =
    regionDone && !state.completedRegionIds.includes(region.regionId)
      ? [...state.completedRegionIds, region.regionId]
      : state.completedRegionIds;

  return {
    ok: true,
    awarded: { componentId: site.componentId, quantity: site.quantity },
    next: {
      ...state,
      started: true,
      collectedSiteIds: nextCollectedSites,
      completedRegionIds: nextCompletedRegions,
      carried: nextCarried,
    },
  };
}

export function depositCarriedAtHQ(
  state: PersistedExpeditionState
): { depositedCount: number; next: PersistedExpeditionState } {
  const carriedTotal = sumCounts(state.carried);
  if (carriedTotal <= 0) {
    return { depositedCount: 0, next: state };
  }
  const nextDeposited: ComponentCounts = { ...state.deposited };
  for (const [k, v] of Object.entries(state.carried)) {
    const id = k as SpacecraftComponentId;
    if (v && v > 0) {
      nextDeposited[id] = (nextDeposited[id] ?? 0) + v;
    }
  }
  return {
    depositedCount: carriedTotal,
    next: {
      ...state,
      drMituIntroduced: true,
      carried: {},
      deposited: nextDeposited,
    },
  };
}

export function canRunAssemblyStage(
  state: PersistedExpeditionState,
  stageNum: number
): { ok: boolean; error?: string } {
  const stageDef = SPACECRAFT_ASSEMBLY_STAGES.find((s) => s.stage === stageNum);
  if (!stageDef) return { ok: false, error: "Invalid assembly stage." };
  if (state.completedAssemblyStages.includes(stageNum)) {
    return { ok: false, error: "Stage already assembled." };
  }
  if (stageNum > 1 && !state.completedAssemblyStages.includes(stageNum - 1)) {
    return { ok: false, error: `Complete Stage ${stageNum - 1} first.` };
  }
  for (const [k, req] of Object.entries(stageDef.requirements)) {
    const id = k as SpacecraftComponentId;
    const avail = state.deposited[id] ?? 0;
    if (avail < (req ?? 0)) {
      return { ok: false, error: `Missing ${id}: need ${req}, deposited ${avail}.` };
    }
  }
  return { ok: true };
}

export function completeAssemblyStage(
  state: PersistedExpeditionState,
  stageNum: number
): { ok: boolean; error?: string; next: PersistedExpeditionState } {
  const check = canRunAssemblyStage(state, stageNum);
  if (!check.ok) return { ok: false, error: check.error, next: state };
  const stageDef = SPACECRAFT_ASSEMBLY_STAGES.find((s) => s.stage === stageNum)!;

  const nextDeposited: ComponentCounts = { ...state.deposited };
  const nextConsumed: ComponentCounts = { ...state.consumed };
  for (const [k, req] of Object.entries(stageDef.requirements)) {
    const id = k as SpacecraftComponentId;
    const q = req ?? 0;
    nextDeposited[id] = Math.max(0, (nextDeposited[id] ?? 0) - q);
    nextConsumed[id] = (nextConsumed[id] ?? 0) + q;
  }

  const nextStages = [...state.completedAssemblyStages, stageNum].sort((a, b) => a - b);
  return {
    ok: true,
    next: {
      ...state,
      deposited: nextDeposited,
      consumed: nextConsumed,
      completedAssemblyStages: nextStages,
      spacecraftCompleted: nextStages.length === SPACECRAFT_ASSEMBLY_STAGES.length,
    },
  };
}

export function migratePersistedExpedition(raw: unknown): PersistedExpeditionState {
  if (!raw || typeof raw !== "object") {
    return {
      ...INITIAL_EXPEDITION_STATE,
      collectedSiteIds: [],
      completedRegionIds: [],
      carried: {},
      deposited: {},
      consumed: {},
      completedAssemblyStages: [],
    };
  }
  const o = raw as Partial<PersistedExpeditionState>;
  const cleanCounts = (c: unknown): ComponentCounts => {
    const out: ComponentCounts = {};
    if (c && typeof c === "object") {
      for (const [k, v] of Object.entries(c)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          out[k as SpacecraftComponentId] = Math.floor(v);
        }
      }
    }
    return out;
  };
  return {
    version: 1,
    started: Boolean(o.started),
    collectedSiteIds: Array.isArray(o.collectedSiteIds)
      ? Array.from(new Set(o.collectedSiteIds.filter((x): x is string => typeof x === "string")))
      : [],
    completedRegionIds: Array.isArray(o.completedRegionIds)
      ? Array.from(new Set(o.completedRegionIds.filter((x): x is string => typeof x === "string")))
      : [],
    carried: cleanCounts(o.carried),
    deposited: cleanCounts(o.deposited),
    consumed: cleanCounts(o.consumed),
    completedAssemblyStages: Array.isArray(o.completedAssemblyStages)
      ? Array.from(new Set(o.completedAssemblyStages.filter((n): n is number => typeof n === "number" && n >= 1 && n <= 7))).sort((a, b) => a - b)
      : [],
    spacecraftCompleted: Boolean(o.spacecraftCompleted),
    drMituIntroduced: Boolean(o.drMituIntroduced),
  };
}
