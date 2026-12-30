/**
 * PHASE 13Y — COMPLETE 1,036 GLB ASSET REGISTRY, SEMANTIC BIOME PLACEMENT ENGINE,
 * CLEARANCE VALIDATOR & REAL RUNTIME LOADING TELEMETRY
 * Pure TypeScript, zero-DOM-dependency module shared by /earth, /play, /campaign,
 * /assets, and Vitest automated validation suites.
 */

import type { GameAssetEnvironment } from "./gameAssetRegistry";
import type { RegionalTerrainArchetype } from "./phase13o";

export type Phase13YSemanticType =
  | "structure"
  | "flora"
  | "rock_terrain"
  | "vehicle"
  | "spacecraft"
  | "machinery"
  | "furniture"
  | "mineral_collectible"
  | "sculpture_or_character"
  | "prop"
  | "misc_prop";

export type Phase13YCollisionProfile = "solid_aabb" | "prop_circle" | "walkable" | "none";
export type Phase13YLodProfile = "lod0_hero" | "lod1_standard" | "lod2_proxy";

export interface Phase13YPlacementDef {
  placementId: string;
  assetId: string;
  environment: GameAssetEnvironment;
  /** Regional State/UT ID for earth placements, or sector key for moon/hq/interiors/launch */
  zoneId: string;
  /** Optional resource site ID (one of the exact 72 sites) when dressing a collection compound */
  resourceSiteId?: string;
  position: [number, number, number];
  rotationY: number;
  scale: number;
  collisionProfile: Phase13YCollisionProfile;
  lodProfile: Phase13YLodProfile;
  maxDrawDistance: number;
  purpose: string;
  interactive: boolean;
}

export interface Phase13YIntegrationRecord {
  assetId: string;
  uid: string | null;
  name: string;
  sha256: string;
  license: string;
  environment: GameAssetEnvironment;
  semanticType: Phase13YSemanticType;
  category: string;
  rawMB: number;
  optKB: number | null;
  runtimeUrl: string | null;
  targetMaxDim: number;
  dimsGltf: [number, number, number] | null;
  animations: number;
  source_verified: boolean;
  valid_glb: boolean;
  license_verified: boolean;
  optimized: boolean;
  registered: boolean;
  environment_assigned: boolean;
  placement_defined: boolean;
  runtime_instantiated: boolean;
  load_verified: boolean;
  visual_verified: boolean;
  interactive: boolean;
  deployed: boolean;
  blocked_reason: string | null;
}

export interface ProtectedZoneCircle {
  id: string;
  environment: GameAssetEnvironment;
  zoneId?: string;
  x: number;
  z: number;
  radius: number;
  reason: string;
}

/**
 * Hard-protected story, NPC, spawn, mission, and route clearance circles.
 * No Phase 13Y decorative GLB placement may overlap these footprints.
 */
export const PHASE13Y_PROTECTED_ZONES: ProtectedZoneCircle[] = [
  // Chennai Earth world
  { id: "rex_adyar_spawn", environment: "earth", zoneId: "chennai", x: 16, z: 108, radius: 5.5, reason: "Rex home spawn" },
  { id: "rex_adyar_tesla", environment: "earth", zoneId: "chennai", x: 18, z: 96, radius: 5.5, reason: "Rex parked Tesla clearance" },
  { id: "city_school_gate", environment: "earth", zoneId: "chennai", x: -102, z: -34, radius: 6.5, reason: "City School LOSH meeting entry" },
  { id: "city_school_building", environment: "earth", zoneId: "chennai", x: -118, z: -34, radius: 10.0, reason: "City School compound" },
  { id: "tnagar_mall_gate", environment: "earth", zoneId: "chennai", x: 138, z: -32, radius: 6.5, reason: "T. Nagar Mall entrance" },
  { id: "anna_salai_bypass", environment: "earth", zoneId: "chennai", x: 9, z: -120, radius: 5.0, reason: "Critical route roundabout bypass" },
  // Wildarion Space HQ (District 7, world origin Z=-320)
  { id: "hq_mitu_office", environment: "hq", zoneId: "hq_district_7", x: -5, z: -10, radius: 4.5, reason: "Dr. Mitu HQ interaction" },
  { id: "hq_gautham_desk", environment: "hq", zoneId: "hq_district_7", x: 0, z: -8, radius: 4.5, reason: "Gautham PA workstation" },
  { id: "hq_hangar_door", environment: "hq", zoneId: "hq_district_7", x: 0, z: -34, radius: 8.0, reason: "Spacecraft Assembly Hangar entry" },
  // Spaceport Launch Pad
  { id: "launch_pad_core", environment: "launch", zoneId: "launch_complex", x: 0, z: 0, radius: 9.5, reason: "Primary launch vehicle & flame trench" },
  // Moon central settlement (Paati's Kitchen dome & landing apron)
  { id: "moon_paati_kitchen", environment: "moon", zoneId: "lunar_central", x: 0, z: 0, radius: 12.0, reason: "Paati's Kitchen & astronaut spawn" },
  { id: "moon_lander_pad", environment: "moon", zoneId: "lunar_central", x: -10, z: -11, radius: 6.0, reason: "Lunar lander apron" },
  // Regional template spawn & both resource depot pads (relative to RegionalIndiaScene origin)
  { id: "reg_spawn", environment: "earth", zoneId: "regional_template", x: 0, z: 24, radius: 6.0, reason: "Regional player spawn" },
  { id: "reg_npc_officer", environment: "earth", zoneId: "regional_template", x: -14, z: -14, radius: 4.5, reason: "Regional Field Officer NPC" },
  { id: "reg_site_a", environment: "earth", zoneId: "regional_template", x: -24, z: 4, radius: 6.8, reason: "Resource Site A interaction pad" },
  { id: "reg_site_b", environment: "earth", zoneId: "regional_template", x: 26, z: -4, radius: 6.8, reason: "Resource Site B interaction pad" },
];

export const SEMANTIC_TARGET_MAX_DIM: Record<Phase13YSemanticType, number> = {
  spacecraft: 12.0,
  structure: 8.5,
  flora: 5.5,
  vehicle: 4.2,
  machinery: 3.4,
  rock_terrain: 3.2,
  sculpture_or_character: 2.2,
  furniture: 1.6,
  prop: 1.5,
  mineral_collectible: 1.4,
  misc_prop: 1.5,
};

/**
 * Deterministic 32-bit FNV-1a hash for reproducible placement & region rotation.
 */
export function hashString13Y(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Computes a safe runtime scale factor so unnormalized animated assets
 * (e.g., 555m-wide raw rock scans) never explode scene geometry.
 */
export function computeSafeModelScale(
  dimsGltf: [number, number, number] | null | undefined,
  semanticType: Phase13YSemanticType,
  requestedScale = 1.0
): number {
  const baseTarget = SEMANTIC_TARGET_MAX_DIM[semanticType] ?? 2.5;
  if (!dimsGltf) return Math.max(0.05, Math.min(3.0, requestedScale));
  const maxDim = Math.max(dimsGltf[0], dimsGltf[1], dimsGltf[2]);
  if (!Number.isFinite(maxDim) || maxDim <= 0.001) return Math.max(0.05, Math.min(3.0, requestedScale));
  // If already normalized near targetMaxDim (within 0.4x..2.5x), keep requestedScale close to 1
  if (maxDim >= baseTarget * 0.4 && maxDim <= baseTarget * 2.5) {
    return Number(Math.max(0.15, Math.min(2.5, requestedScale)).toFixed(4));
  }
  const autoScale = (baseTarget / maxDim) * requestedScale;
  return Number(Math.max(0.002, Math.min(8.0, autoScale)).toFixed(4));
}

/**
 * Scores how appropriate an asset is for a given Indian terrain archetype.
 * Higher score = better biome/cultural fit (prevents mismatched assets).
 */
export function scoreAssetForArchetype(
  name: string,
  category: string,
  semanticType: Phase13YSemanticType,
  archetype: RegionalTerrainArchetype
): number {
  const s = `${name} ${category}`.toLowerCase();
  let score = 1;
  switch (archetype) {
    case "coastal":
    case "island":
      if (/palm|coconut|boat|ship|beach|sea|fish|coastal|bridge|lighthouse|harbor|port|dock|shell|coral|seagull|crab/.test(s)) score += 6;
      if (semanticType === "flora" || semanticType === "vehicle" || semanticType === "rock_terrain") score += 2;
      break;
    case "backwater":
      if (/palm|boat|canoe|water|river|bridge|house|bamboo|plant|fern|lily|fish|duck|bird|tropical/.test(s)) score += 6;
      if (semanticType === "flora" || semanticType === "structure") score += 2;
      break;
    case "desert":
      if (/desert|sand|dune|cactus|fort|palace|camel|rock|stone|clay|pot|ruin|arch|temple|arid|dry/.test(s)) score += 6;
      if (semanticType === "rock_terrain" || semanticType === "structure" || semanticType === "sculpture_or_character") score += 2;
      break;
    case "mountain":
    case "high_altitude":
      if (/mountain|pine|cliff|rock|boulder|snow|ice|bridge|cabin|hut|monastery|deer|eagle|wolf|goat|yak|cave|crystal|ore/.test(s)) score += 6;
      if (semanticType === "rock_terrain" || semanticType === "flora" || semanticType === "mineral_collectible") score += 2;
      break;
    case "tea_hills":
      if (/tree|tea|leaf|plant|bush|flower|fern|hill|mist|waterfall|house|cottage|bridge|deer|bird|mushroom/.test(s)) score += 6;
      if (semanticType === "flora" || semanticType === "structure") score += 2;
      break;
    case "river_plains":
      if (/temple|village|house|farm|crop|rice|wheat|banyan|tree|cow|bull|cart|bridge|pot|well|market|statue|buddha/.test(s)) score += 6;
      if (semanticType === "structure" || semanticType === "flora" || semanticType === "prop") score += 2;
      break;
    case "plateau":
      if (/temple|rock|boulder|fort|industrial|mining|ore|mineral|factory|crane|machinery|truck|excavator|train/.test(s)) score += 6;
      if (semanticType === "machinery" || semanticType === "mineral_collectible" || semanticType === "rock_terrain") score += 2;
      break;
    case "urban_heritage":
      if (/building|city|apartment|shop|mall|school|hospital|car|bus|auto|taxi|bike|street|lamp|bench|sign|statue|temple|india/.test(s)) score += 6;
      if (semanticType === "structure" || semanticType === "vehicle" || semanticType === "prop") score += 2;
      break;
  }
  return score;
}

/**
 * Checks whether a placement overlaps any protected story, NPC, spawn, or depot zone.
 */
export function isPlacementProtectedClear(
  placement: Pick<Phase13YPlacementDef, "environment" | "zoneId" | "position">,
  zones: ProtectedZoneCircle[] = PHASE13Y_PROTECTED_ZONES,
  extraMargin = 1.0
): { clear: boolean; blockedBy: string | null } {
  const [px, , pz] = placement.position;
  if (!Number.isFinite(px) || !Number.isFinite(pz)) {
    return { clear: false, blockedBy: "non_finite_position" };
  }
  for (const z of zones) {
    if (z.environment !== placement.environment) continue;
    // Match exact zone, or regional template against non-chennai Earth regions
    const matches =
      !z.zoneId ||
      z.zoneId === placement.zoneId ||
      (z.zoneId === "regional_template" && placement.environment === "earth" && placement.zoneId !== "chennai");
    if (!matches) continue;
    const dist = Math.hypot(px - z.x, pz - z.z);
    if (dist < z.radius + extraMargin) {
      return { clear: false, blockedBy: z.id };
    }
  }
  return { clear: true, blockedBy: null };
}

/**
 * Validates all placement definitions structurally and against protected zones.
 */
export function validatePhase13YPlacements(
  placements: Phase13YPlacementDef[],
  validAssetIds: Set<string>,
  validRegionIds: Set<string>,
  validSiteIds: Set<string>
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const seenPlacementIds = new Set<string>();
  for (const p of placements) {
    if (seenPlacementIds.has(p.placementId)) {
      errors.push(`Duplicate placementId: ${p.placementId}`);
    }
    seenPlacementIds.add(p.placementId);
    if (!validAssetIds.has(p.assetId)) {
      errors.push(`Unknown assetId ${p.assetId} in ${p.placementId}`);
    }
    const [x, y, z] = p.position;
    if (![x, y, z, p.rotationY, p.scale, p.maxDrawDistance].every(Number.isFinite)) {
      errors.push(`Non-finite transform in ${p.placementId}`);
    }
    if (p.scale <= 0 || p.scale > 20) {
      errors.push(`Invalid scale ${p.scale} in ${p.placementId}`);
    }
    if (p.environment === "earth" && p.zoneId !== "chennai" && !validRegionIds.has(p.zoneId)) {
      errors.push(`Invalid region zoneId ${p.zoneId} in ${p.placementId}`);
    }
    if (p.resourceSiteId && !validSiteIds.has(p.resourceSiteId)) {
      errors.push(`Invalid resourceSiteId ${p.resourceSiteId} in ${p.placementId}`);
    }
    const clr = isPlacementProtectedClear(p);
    if (!clr.clear) {
      errors.push(`Placement ${p.placementId} infringes protected zone ${clr.blockedBy}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

/**
 * Real-time asset streaming progress tracker (no artificial progress bars).
 */
export interface AssetLoadTelemetrySnapshot {
  environment: string;
  queued: number;
  loading: number;
  loaded: number;
  failed: number;
  progressPct: number;
  currentAsset: string | null;
  failedIds: string[];
}

export class AssetLoadTracker {
  private environment = "earth";
  private queued = new Set<string>();
  private loading = new Set<string>();
  private loaded = new Set<string>();
  private failed = new Set<string>();
  private currentAsset: string | null = null;
  private listeners = new Set<(snap: AssetLoadTelemetrySnapshot) => void>();

  setEnvironment(env: string) {
    if (this.environment === env) return;
    this.environment = env;
    this.queued.clear();
    this.loading.clear();
    this.loaded.clear();
    this.failed.clear();
    this.currentAsset = null;
    this.emit();
  }

  registerExpected(urls: string[]) {
    let changed = false;
    for (const u of urls) {
      if (!this.queued.has(u) && !this.loaded.has(u) && !this.failed.has(u)) {
        this.queued.add(u);
        changed = true;
      }
    }
    if (changed) this.emit();
  }

  markLoading(url: string) {
    if (this.loaded.has(url) || this.loading.has(url)) return;
    this.queued.add(url);
    this.loading.add(url);
    this.currentAsset = url.split("/").pop() ?? url;
    this.emit();
  }

  markLoaded(url: string) {
    this.queued.add(url);
    this.loading.delete(url);
    this.failed.delete(url);
    this.loaded.add(url);
    if (this.currentAsset && url.endsWith(this.currentAsset)) this.currentAsset = null;
    this.emit();
  }

  markFailed(url: string) {
    this.queued.add(url);
    this.loading.delete(url);
    this.failed.add(url);
    if (this.currentAsset && url.endsWith(this.currentAsset)) this.currentAsset = null;
    this.emit();
  }

  snapshot(): AssetLoadTelemetrySnapshot {
    const total = this.queued.size;
    const done = this.loaded.size + this.failed.size;
    return {
      environment: this.environment,
      queued: total,
      loading: this.loading.size,
      loaded: this.loaded.size,
      failed: this.failed.size,
      progressPct: total === 0 ? 100 : Math.min(100, Math.round((done / total) * 100)),
      currentAsset: this.currentAsset,
      failedIds: Array.from(this.failed).slice(-12),
    };
  }

  subscribe(fn: (snap: AssetLoadTelemetrySnapshot) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const s = this.snapshot();
    this.listeners.forEach((fn) => fn(s));
  }
}

export const GLOBAL_ASSET_TRACKER = new AssetLoadTracker();
