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
      x: reg.id === "tn" ? -24 : -18 - (idx % 4) * 3,
      z: reg.id === "tn" ? -18 : -42 - (idx % 3) * 5,
      fictional: true,
    };
    const site2: ResourceSiteDef = {
      id: `site_${reg.id}_b`,
      regionId: reg.id,
      name: `${reg.name.split(" ")[0]} ${SITE_LABELS[k2]}`,
      kind: k2,
      componentId: slotB.componentId,
      quantity: slotB.quantity,
      x: reg.id === "tn" ? 22 : 18 + (idx % 4) * 3,
      z: reg.id === "tn" ? 16 : 38 + (idx % 3) * 5,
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
export const EXTRACTION_INTERACTION_RADIUS_M = 11;
export const HQ_REGION_ID = "tn";
export const HQ_INTERACTION_POS = { x: 0, z: -320 } as const;
export const HQ_INTERACTION_RADIUS_M = 48;

export const ALL_RESOURCE_SITES_72: ResourceSiteDef[] = REGIONAL_EXPEDITIONS_36.flatMap(
  (r) => r.sites
);

export type ResourceSiteStatus = "unvisited" | "available" | "partial" | "completed";
export type ComponentCounts = Partial<Record<SpacecraftComponentId, number>>;

export interface PersistedExpeditionState {
  version: 1;
  started: boolean;
  visitedSiteIds: string[];
  siteCollectedCounts: Record<string, number>;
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
  visitedSiteIds: [],
  siteCollectedCounts: {},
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

export function findResourceSite(
  siteId: string
): { region: RegionalExpeditionDef; site: ResourceSiteDef } | null {
  for (const region of REGIONAL_EXPEDITIONS_36) {
    const site = region.sites.find((s) => s.id === siteId);
    if (site) return { region, site };
  }
  return null;
}

export function getSiteCollectedCount(
  state: PersistedExpeditionState,
  siteId: string
): number {
  const found = findResourceSite(siteId);
  if (!found) return 0;
  if (state.collectedSiteIds.includes(siteId)) return found.site.quantity;
  const raw = state.siteCollectedCounts?.[siteId] ?? 0;
  if (!Number.isFinite(raw) || raw <= 0) return 0;
  return Math.min(found.site.quantity, Math.floor(raw));
}

export function getSiteRemainingQuantity(
  state: PersistedExpeditionState,
  siteId: string
): number {
  const found = findResourceSite(siteId);
  if (!found) return 0;
  return Math.max(0, found.site.quantity - getSiteCollectedCount(state, siteId));
}

export function getResourceSiteStatus(
  state: PersistedExpeditionState,
  siteId: string
): ResourceSiteStatus {
  const found = findResourceSite(siteId);
  if (!found) return "unvisited";
  const collected = getSiteCollectedCount(state, siteId);
  if (collected >= found.site.quantity) return "completed";
  if (collected > 0) return "partial";
  if (state.visitedSiteIds?.includes(siteId)) return "available";
  return "unvisited";
}

export function visitResourceSite(
  state: PersistedExpeditionState,
  siteId: string
): PersistedExpeditionState {
  if (!findResourceSite(siteId)) return state;
  const existingVisited = state.visitedSiteIds ?? [];
  if (existingVisited.includes(siteId)) return state;
  return {
    ...state,
    visitedSiteIds: [...existingVisited, siteId],
  };
}

export interface SiteInteractionContext {
  regionId?: string;
  playerPos?: { x: number; z: number };
  radiusM?: number;
}

export function canInteractWithResourceSite(
  site: ResourceSiteDef,
  playerRegionId: string,
  playerPos: { x: number; z: number },
  radiusM = EXTRACTION_INTERACTION_RADIUS_M
): { ok: boolean; distanceM: number; error?: string } {
  if (playerRegionId !== site.regionId) {
    return {
      ok: false,
      distanceM: Infinity,
      error: `Travel to ${site.regionId.toUpperCase()} first to collect ${site.name}.`,
    };
  }
  const dist = Math.hypot(playerPos.x - site.x, playerPos.z - site.z);
  if (dist > radiusM) {
    return {
      ok: false,
      distanceM: dist,
      error: `Move within ${radiusM}m of ${site.name} (${Math.round(dist)}m away).`,
    };
  }
  return { ok: true, distanceM: dist };
}

export function canInteractWithWildarionHQ(
  playerRegionId: string,
  playerPos: { x: number; z: number },
  radiusM = HQ_INTERACTION_RADIUS_M
): { ok: boolean; distanceM: number; error?: string } {
  if (playerRegionId !== HQ_REGION_ID) {
    return {
      ok: false,
      distanceM: Infinity,
      error: "Return to Chennai (Tamil Nadu) Wildarion Spaceport HQ first.",
    };
  }
  const dist = Math.hypot(
    playerPos.x - HQ_INTERACTION_POS.x,
    playerPos.z - HQ_INTERACTION_POS.z
  );
  if (dist > radiusM) {
    return {
      ok: false,
      distanceM: dist,
      error: `Travel to Wildarion Spaceport HQ (Z=${HQ_INTERACTION_POS.z}, ${Math.round(dist)}m away) to meet Dr. Mitu.`,
    };
  }
  return { ok: true, distanceM: dist };
}

export function collectPartialResourceBatch(
  state: PersistedExpeditionState,
  siteId: string,
  requestedUnits: number,
  ctx?: SiteInteractionContext
): {
  ok: boolean;
  collectedNow: number;
  completedSite: boolean;
  error?: string;
  next: PersistedExpeditionState;
} {
  const found = findResourceSite(siteId);
  if (!found) {
    return { ok: false, collectedNow: 0, completedSite: false, error: "Resource site not found.", next: state };
  }
  const { region, site } = found;
  if (ctx?.regionId && ctx?.playerPos) {
    const prox = canInteractWithResourceSite(site, ctx.regionId, ctx.playerPos, ctx.radiusM);
    if (!prox.ok) {
      return { ok: false, collectedNow: 0, completedSite: false, error: prox.error, next: state };
    }
  }
  if (state.collectedSiteIds.includes(site.id)) {
    return { ok: false, collectedNow: 0, completedSite: true, error: "Resource site already collected.", next: state };
  }
  const already = getSiteCollectedCount(state, site.id);
  const remaining = Math.max(0, site.quantity - already);
  const batch = Math.max(0, Math.min(remaining, Math.floor(requestedUnits)));
  if (remaining <= 0 || batch <= 0) {
    return { ok: false, collectedNow: 0, completedSite: remaining === 0, error: "No remaining units to extract.", next: state };
  }

  const nextSiteTotal = already + batch;
  const completedSite = nextSiteTotal >= site.quantity;
  const nextSiteCounts = { ...(state.siteCollectedCounts ?? {}), [site.id]: nextSiteTotal };
  const visitedBase = state.visitedSiteIds ?? [];
  const nextVisited = visitedBase.includes(site.id) ? visitedBase : [...visitedBase, site.id];
  const nextCollectedSites = completedSite
    ? Array.from(new Set([...state.collectedSiteIds, site.id]))
    : state.collectedSiteIds;
  const nextCarried: ComponentCounts = {
    ...state.carried,
    [site.componentId]: (state.carried[site.componentId] ?? 0) + batch,
  };
  const regionDone = region.sites.every((s) => nextCollectedSites.includes(s.id));
  const nextCompletedRegions =
    regionDone && !state.completedRegionIds.includes(region.regionId)
      ? [...state.completedRegionIds, region.regionId]
      : state.completedRegionIds;

  return {
    ok: true,
    collectedNow: batch,
    completedSite,
    next: {
      ...state,
      started: true,
      visitedSiteIds: nextVisited,
      siteCollectedCounts: nextSiteCounts,
      collectedSiteIds: nextCollectedSites,
      completedRegionIds: nextCompletedRegions,
      carried: nextCarried,
    },
  };
}

export function collectResourceSite(
  state: PersistedExpeditionState,
  siteId: string,
  ctx?: SiteInteractionContext
): { ok: boolean; error?: string; next: PersistedExpeditionState; awarded?: { componentId: SpacecraftComponentId; quantity: number } } {
  if (state.collectedSiteIds.includes(siteId)) {
    return { ok: false, error: "Resource site already collected.", next: state };
  }
  const found = findResourceSite(siteId);
  if (!found) {
    return { ok: false, error: "Resource site not found.", next: state };
  }
  const { region, site } = found;
  if (ctx?.regionId && ctx?.playerPos) {
    const prox = canInteractWithResourceSite(site, ctx.regionId, ctx.playerPos, ctx.radiusM);
    if (!prox.ok) {
      return { ok: false, error: prox.error, next: state };
    }
  }

  const already = getSiteCollectedCount(state, site.id);
  const remaining = Math.max(0, site.quantity - already);
  const nextCollectedSites = [...state.collectedSiteIds, site.id];
  const visitedBase = state.visitedSiteIds ?? [];
  const nextVisited = visitedBase.includes(site.id) ? visitedBase : [...visitedBase, site.id];
  const nextSiteCounts = { ...(state.siteCollectedCounts ?? {}), [site.id]: site.quantity };
  const nextCarried: ComponentCounts = {
    ...state.carried,
    [site.componentId]: (state.carried[site.componentId] ?? 0) + remaining,
  };
  const regionDone = region.sites.every((s) => nextCollectedSites.includes(s.id));
  const nextCompletedRegions =
    regionDone && !state.completedRegionIds.includes(region.regionId)
      ? [...state.completedRegionIds, region.regionId]
      : state.completedRegionIds;

  return {
    ok: true,
    awarded: { componentId: site.componentId, quantity: remaining },
    next: {
      ...state,
      started: true,
      visitedSiteIds: nextVisited,
      siteCollectedCounts: nextSiteCounts,
      collectedSiteIds: nextCollectedSites,
      completedRegionIds: nextCompletedRegions,
      carried: nextCarried,
    },
  };
}

export function depositCarriedAtHQ(
  state: PersistedExpeditionState,
  ctx?: SiteInteractionContext
): { depositedCount: number; error?: string; next: PersistedExpeditionState } {
  if (ctx?.regionId && ctx?.playerPos) {
    const prox = canInteractWithWildarionHQ(ctx.regionId, ctx.playerPos, ctx.radiusM);
    if (!prox.ok) {
      return { depositedCount: 0, error: prox.error, next: state };
    }
  }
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
  stageNum: number,
  ctx?: SiteInteractionContext
): { ok: boolean; error?: string; next: PersistedExpeditionState } {
  if (ctx?.regionId && ctx?.playerPos) {
    const prox = canInteractWithWildarionHQ(ctx.regionId, ctx.playerPos, ctx.radiusM);
    if (!prox.ok) return { ok: false, error: prox.error, next: state };
  }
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
      visitedSiteIds: [],
      siteCollectedCounts: {},
      collectedSiteIds: [],
      completedRegionIds: [],
      carried: {},
      deposited: {},
      consumed: {},
      completedAssemblyStages: [],
    };
  }
  const o = raw as Partial<PersistedExpeditionState>;
  const validComponentIds = new Set(SPACECRAFT_COMPONENTS_12.map((c) => c.id));
  const cleanCounts = (c: unknown): ComponentCounts => {
    const out: ComponentCounts = {};
    if (c && typeof c === "object") {
      for (const [k, v] of Object.entries(c)) {
        if (
          validComponentIds.has(k as SpacecraftComponentId) &&
          typeof v === "number" &&
          Number.isFinite(v) &&
          v > 0
        ) {
          out[k as SpacecraftComponentId] = Math.floor(v);
        }
      }
    }
    return out;
  };
  const rawCollected = Array.isArray(o.collectedSiteIds)
    ? Array.from(new Set(o.collectedSiteIds.filter((x): x is string => typeof x === "string" && findResourceSite(x) !== null)))
    : [];
  const cleanSiteCounts: Record<string, number> = {};
  if (o.siteCollectedCounts && typeof o.siteCollectedCounts === "object") {
    for (const [k, v] of Object.entries(o.siteCollectedCounts)) {
      const found = findResourceSite(k);
      if (found && typeof v === "number" && Number.isFinite(v) && v > 0) {
        cleanSiteCounts[k] = Math.min(found.site.quantity, Math.floor(v));
      }
    }
  }
  for (const sid of rawCollected) {
    const found = findResourceSite(sid);
    if (found) cleanSiteCounts[sid] = found.site.quantity;
  }
  const finalCollectedSites = Array.from(
    new Set([
      ...rawCollected,
      ...Object.entries(cleanSiteCounts)
        .filter(([sid, qty]) => {
          const found = findResourceSite(sid);
          return found ? qty >= found.site.quantity : false;
        })
        .map(([sid]) => sid),
    ])
  );
  const visitedSet = new Set<string>(
    Array.isArray(o.visitedSiteIds)
      ? o.visitedSiteIds.filter((x): x is string => typeof x === "string" && findResourceSite(x) !== null)
      : []
  );
  for (const sid of finalCollectedSites) visitedSet.add(sid);
  for (const sid of Object.keys(cleanSiteCounts)) visitedSet.add(sid);

  const completedRegionsDerived = REGIONAL_EXPEDITIONS_36.filter((reg) =>
    reg.sites.every((s) => finalCollectedSites.includes(s.id))
  ).map((reg) => reg.regionId);
  const existingRegions = Array.isArray(o.completedRegionIds)
    ? o.completedRegionIds.filter((x): x is string => typeof x === "string" && REGIONAL_EXPEDITIONS_36.some((r) => r.regionId === x))
    : [];
  const finalRegions = Array.from(new Set([...completedRegionsDerived, ...existingRegions]));

  const cleanStages = Array.isArray(o.completedAssemblyStages)
    ? Array.from(
        new Set(
          o.completedAssemblyStages.filter(
            (n): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= SPACECRAFT_ASSEMBLY_STAGES.length
          )
        )
      ).sort((a, b) => a - b)
    : [];

  return {
    version: 1,
    started: Boolean(o.started || finalCollectedSites.length > 0 || Object.keys(cleanSiteCounts).length > 0),
    visitedSiteIds: Array.from(visitedSet),
    siteCollectedCounts: cleanSiteCounts,
    collectedSiteIds: finalCollectedSites,
    completedRegionIds: finalRegions,
    carried: cleanCounts(o.carried),
    deposited: cleanCounts(o.deposited),
    consumed: cleanCounts(o.consumed),
    completedAssemblyStages: cleanStages,
    spacecraftCompleted: Boolean(o.spacecraftCompleted && cleanStages.length === SPACECRAFT_ASSEMBLY_STAGES.length),
    drMituIntroduced: Boolean(o.drMituIntroduced),
  };
}
