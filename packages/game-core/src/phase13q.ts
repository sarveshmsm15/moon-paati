/**
 * PHASE 13Q — INTERACTIVE RESOURCE EXTRACTION (72 SITES), REGIONAL FACILITIES (5 FLAGSHIP + 31 PROCEDURAL),
 * PROGRESS-AWARE FIELD OFFICER DIALOGUE, WILDLIFE ACTIVITY & REGIONAL COLLIDERS
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, EarthWorldScene, and Vitest.
 */

import type { EarthColliderDef } from "./earthCollision";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import {
  REGIONAL_EXPEDITIONS_36,
  collectPartialResourceBatch,
  collectResourceSite,
  type PersistedExpeditionState,
  type ResourceSiteDef,
  type SiteInteractionContext,
  type SpacecraftComponentId,
} from "./phase13n";
import type { RegionalTerrainArchetype } from "./phase13o";
import { REGIONAL_WORLD_CATALOG_36 } from "./phase13p";

// ============================================================================
// 1. 12 EXTRACTION METHODS & 4 REUSABLE MINIGAME ENGINES
// ============================================================================

export type ExtractionMethodId =
  | "geological_scanning"
  | "surface_mining"
  | "rock_breaking"
  | "metal_detection"
  | "crystal_extraction"
  | "fossil_excavation"
  | "underground_exploration"
  | "equipment_collection"
  | "lab_sample_collection"
  | "salvage_recovery"
  | "environmental_surveying"
  | "rare_material_recovery";

export type ExtractionMinigameKind =
  | "scanner_alignment"
  | "signal_detection"
  | "precision_fracture"
  | "calibration_sequence";

export interface ExtractionMethodDef {
  id: ExtractionMethodId;
  label: string;
  minigame: ExtractionMinigameKind;
  instruction: string;
  toolName: string;
}

export const EXTRACTION_METHODS_12: Record<ExtractionMethodId, ExtractionMethodDef> = {
  geological_scanning: {
    id: "geological_scanning",
    label: "Geological Scanning",
    minigame: "scanner_alignment",
    instruction: "Tune the frequency slider into the target resonance band and lock the scan.",
    toolName: "Wildarion Geo-Scanner",
  },
  surface_mining: {
    id: "surface_mining",
    label: "Surface Mining",
    minigame: "precision_fracture",
    instruction: "Tap each highlighted surface seam node to release the verified alloy batch.",
    toolName: "Pulse Excavator",
  },
  rock_breaking: {
    id: "rock_breaking",
    label: "Rock Breaking",
    minigame: "precision_fracture",
    instruction: "Fracture the marked weak-point nodes cleanly without wasting charge.",
    toolName: "Seismic Breaker",
  },
  metal_detection: {
    id: "metal_detection",
    label: "Metal Detection",
    minigame: "signal_detection",
    instruction: "Ping the survey grid to locate and verify all metallic component caches.",
    toolName: "Mag-Sweep Probe",
  },
  crystal_extraction: {
    id: "crystal_extraction",
    label: "Crystal Extraction",
    minigame: "scanner_alignment",
    instruction: "Match the harmonic resonance slider to free the optical crystal unit safely.",
    toolName: "Harmonic Extractor",
  },
  fossil_excavation: {
    id: "fossil_excavation",
    label: "Fossil Excavation",
    minigame: "calibration_sequence",
    instruction: "Follow the gentle brush-and-scan sequence in exact order to clear the site.",
    toolName: "Micro-Excavation Kit",
  },
  underground_exploration: {
    id: "underground_exploration",
    label: "Underground Exploration",
    minigame: "signal_detection",
    instruction: "Triangulate subsurface beacon echoes across the grid nodes.",
    toolName: "Sonar Relay",
  },
  equipment_collection: {
    id: "equipment_collection",
    label: "Equipment-Based Collection",
    minigame: "calibration_sequence",
    instruction: "Complete the hoist & batch verification checklist in sequence.",
    toolName: "Field Hoist Console",
  },
  lab_sample_collection: {
    id: "lab_sample_collection",
    label: "Laboratory Sample Collection",
    minigame: "calibration_sequence",
    instruction: "Run the clean-room diagnostic steps in order to seal the sample crate.",
    toolName: "Clean-Room Sampler",
  },
  salvage_recovery: {
    id: "salvage_recovery",
    label: "Salvage Recovery",
    minigame: "signal_detection",
    instruction: "Sweep and tag all authorised salvage beacons to verify the shipment.",
    toolName: "Recovery Beacon Reader",
  },
  environmental_surveying: {
    id: "environmental_surveying",
    label: "Environmental Surveying",
    minigame: "scanner_alignment",
    instruction: "Align the atmospheric sensor dial to lock clean telemetry.",
    toolName: "Survey Array",
  },
  rare_material_recovery: {
    id: "rare_material_recovery",
    label: "Rare-Material Recovery",
    minigame: "precision_fracture",
    instruction: "Release the containment clamps carefully by tapping each highlighted target.",
    toolName: "Precision Clamp Tool",
  },
};

const COMPONENT_TO_METHOD: Record<SpacecraftComponentId, ExtractionMethodId> = {
  alloy_plates: "surface_mining",
  titanium_fasteners: "salvage_recovery",
  al_li_frames: "equipment_collection",
  carbon_panels: "lab_sample_collection",
  copper_cables: "metal_detection",
  solar_modules: "environmental_surveying",
  guidance_circuits: "lab_sample_collection",
  nav_sensors: "crystal_extraction",
  thermal_tiles: "rock_breaking",
  life_support_filters: "geological_scanning",
  landing_gear: "rare_material_recovery",
  comms_antennas: "underground_exploration",
};

export interface ResourceSiteExtractionMeta {
  siteId: string;
  regionId: string;
  methodId: ExtractionMethodId;
  minigame: ExtractionMinigameKind;
  targetFreq: number; // 20..80 for scanner_alignment
  targetCount: number; // taps/pings needed
}

function buildSiteExtractionMap(): Record<string, ResourceSiteExtractionMeta> {
  const map: Record<string, ResourceSiteExtractionMeta> = {};
  let idx = 0;
  for (const exp of REGIONAL_EXPEDITIONS_36) {
    for (const site of exp.sites) {
      const methodId = COMPONENT_TO_METHOD[site.componentId];
      const def = EXTRACTION_METHODS_12[methodId];
      map[site.id] = {
        siteId: site.id,
        regionId: exp.regionId,
        methodId,
        minigame: def.minigame,
        targetFreq: 24 + ((idx * 17) % 52),
        targetCount: def.minigame === "signal_detection" ? 3 : 4,
      };
      idx++;
    }
  }
  return map;
}

export const RESOURCE_SITE_EXTRACTION_MAP: Record<string, ResourceSiteExtractionMeta> =
  buildSiteExtractionMap();

export function getSiteExtractionSpec(site: ResourceSiteDef): {
  meta: ResourceSiteExtractionMeta;
  method: ExtractionMethodDef;
} {
  const meta = RESOURCE_SITE_EXTRACTION_MAP[site.id];
  return {
    meta,
    method: EXTRACTION_METHODS_12[meta.methodId],
  };
}

/**
 * Authoritative extraction completion gate:
 * - Failed or cancelled extractions award ZERO components and leave state unchanged.
 * - Passed extractions delegate straight to collectResourceSite() to enforce the exact
 *   500-component manifest, duplicate-block, and carried/deposited/consumed invariants.
 */
export function completeResourceExtraction(
  state: PersistedExpeditionState,
  siteId: string,
  passed: boolean,
  ctx?: SiteInteractionContext
): { ok: boolean; error?: string; awarded?: { componentId: SpacecraftComponentId; quantity: number }; next: PersistedExpeditionState } {
  if (!passed) {
    return {
      ok: false,
      error: "Extraction incomplete — no components awarded. Try again when ready.",
      next: state,
    };
  }
  return collectResourceSite(state, siteId, ctx);
}

export function completePartialResourceExtraction(
  state: PersistedExpeditionState,
  siteId: string,
  requestedUnits: number,
  passed: boolean,
  ctx?: SiteInteractionContext
) {
  if (!passed) {
    return {
      ok: false,
      collectedNow: 0,
      completedSite: false,
      error: "Extraction incomplete — no components awarded.",
      next: state,
    };
  }
  return collectPartialResourceBatch(state, siteId, requestedUnits, ctx);
}

// ============================================================================
// 2. REGIONAL FACILITIES (5 FLAGSHIP DETAILED + 31 PROCEDURAL CONFIGURED)
// ============================================================================

export type FacilityKind =
  | "geological_station"
  | "exploration_lab"
  | "processing_station"
  | "comms_station"
  | "weather_station"
  | "equipment_storage"
  | "field_medical"
  | "logistics_centre"
  | "observation_point"
  | "emergency_shelter";

export interface RegionalFacilityDef {
  regionId: string;
  name: string;
  kind: FacilityKind;
  tier: "flagship_detailed" | "procedural_configured";
  researchReport: string;
  environmentalWarning: string;
  equipmentRefillNote: string;
  position: [number, number, number];
}

const FLAGSHIP_REGIONS = new Set(["tn", "kl", "rj", "hp", "as"]);

const ARCHETYPE_FACILITY_KIND: Record<RegionalTerrainArchetype, FacilityKind> = {
  coastal: "weather_station",
  island: "comms_station",
  backwater: "exploration_lab",
  river_plains: "logistics_centre",
  mountain: "observation_point",
  high_altitude: "emergency_shelter",
  desert: "geological_station",
  tea_hills: "weather_station",
  plateau: "processing_station",
  urban_heritage: "equipment_storage",
};

const FLAGSHIP_DETAILS: Record<string, { name: string; report: string; warning: string }> = {
  tn: {
    name: "Chennai Coromandel Research & Logistics Hub",
    report: "Urban telemetry, coastal salinity sensors, and primary Wildarion HQ supply staging verified across Tamil Nadu.",
    warning: "Expect heavy left-side avenue traffic along Anna Salai and high midday humidity.",
  },
  kl: {
    name: "Vembanad Backwater Field Laboratory",
    report: "Hydrological survey teams logged tropical moisture resilience data suited for spacecraft life-support seals.",
    warning: "Soft canal embankments and sudden monsoon squalls require careful footing.",
  },
  rj: {
    name: "Thar Arid Geological Research Station",
    report: "Sandstone thermal-reflectance readings assist Wildarion heat-shield tile stress validation.",
    warning: "High ambient heat and fine blowing dust can drift scanner frequency locks.",
  },
  hp: {
    name: "Beas Alpine Observation & Weather Post",
    report: "High-altitude barometer and cold-start power tests confirm battery stability for lunar nights.",
    warning: "Steep mountain switchbacks and cool mist limit long-range visibility.",
  },
  as: {
    name: "Brahmaputra Valley Environmental Station",
    report: "Riverine humidity and emerald tea-hill terrain surveys support remote relay calibration.",
    warning: "Misty rain showers reduce traction along rural valley lanes.",
  },
};

function buildRegionalFacilities36(): Record<string, RegionalFacilityDef> {
  const out: Record<string, RegionalFacilityDef> = {};
  for (const reg of INDIA_REGIONS_36) {
    const worldCfg = REGIONAL_WORLD_CATALOG_36[reg.id];
    const kind = ARCHETYPE_FACILITY_KIND[worldCfg.archetype];
    const isFlagship = FLAGSHIP_REGIONS.has(reg.id);
    const custom = FLAGSHIP_DETAILS[reg.id];
    out[reg.id] = {
      regionId: reg.id,
      name: custom?.name ?? `${reg.capital} Wildarion Field Station`,
      kind,
      tier: isFlagship ? "flagship_detailed" : "procedural_configured",
      researchReport:
        custom?.report ??
        `Field engineers in ${reg.name} are logging ${reg.biome.toLowerCase()} telemetry to support the 500-component spacecraft build.`,
      environmentalWarning:
        custom?.warning ??
        `Monitor local ${worldCfg.weatherProfile.replace("_", " ")} conditions while navigating between the two extraction sites.`,
      equipmentRefillNote: `Scanner battery and field diagnostic probes calibrated at ${reg.capital} depot.`,
      position: [36, 0, -28],
    };
  }
  return out;
}

export const REGIONAL_FACILITIES_36: Record<string, RegionalFacilityDef> =
  buildRegionalFacilities36();

// ============================================================================
// 3. PROGRESS-AWARE FIELD OFFICER DIALOGUE
// ============================================================================

export interface FieldOfficerDialogueState {
  stage: "unstarted" | "partial" | "complete";
  collectedInRegion: number;
  totalInRegion: number;
  officerName: string;
  officerRole: string;
  line: string;
  guidance: string;
}

export function getFieldOfficerDialogue(
  regionId: string,
  state: PersistedExpeditionState
): FieldOfficerDialogueState {
  const exp = REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === regionId);
  const worldCfg = REGIONAL_WORLD_CATALOG_36[regionId];
  const facility = REGIONAL_FACILITIES_36[regionId];
  if (!exp || !worldCfg) {
    return {
      stage: "unstarted",
      collectedInRegion: 0,
      totalInRegion: 0,
      officerName: "Field Officer",
      officerRole: "Coordinator",
      line: "Sector telemetry is ready for your scan, Rex.",
      guidance: "Check your mission manifest for active coordinates.",
    };
  }

  const collectedInRegion = exp.sites.filter((s) => state.collectedSiteIds.includes(s.id)).length;
  const totalInRegion = exp.sites.length;

  if (collectedInRegion >= totalInRegion) {
    return {
      stage: "complete",
      collectedInRegion,
      totalInRegion,
      officerName: worldCfg.npcProfile.name,
      officerRole: worldCfg.npcProfile.role,
      line: worldCfg.npcProfile.completeLine,
      guidance: "Gautham has logged this region for Dr. Mitu! Head to the next State/UT or return to Wildarion HQ.",
    };
  }

  if (collectedInRegion > 0) {
    const remaining = exp.sites.find((s) => !state.collectedSiteIds.includes(s.id));
    return {
      stage: "partial",
      collectedInRegion,
      totalInRegion,
      officerName: worldCfg.npcProfile.name,
      officerRole: worldCfg.npcProfile.role,
      line: `Solid work, Rex! One ${worldCfg.displayName} site is verified. One remains.`,
      guidance: remaining
        ? `Head to ${remaining.name} (${remaining.quantity}× ${remaining.componentId}). ${facility?.environmentalWarning ?? ""}`
        : worldCfg.npcProfile.challengeNote,
    };
  }

  return {
    stage: "unstarted",
    collectedInRegion,
    totalInRegion,
    officerName: worldCfg.npcProfile.name,
    officerRole: worldCfg.npcProfile.role,
    line: worldCfg.npcProfile.greeting,
    guidance: `${worldCfg.npcProfile.facilityNote} ${worldCfg.npcProfile.challengeNote}`,
  };
}

// ============================================================================
// 4. LIGHTWEIGHT REGIONAL WILDLIFE PROFILES
// ============================================================================

export interface WildlifeSpeciesDef {
  id: string;
  label: string;
  kind: "bird" | "butterfly" | "grazing" | "agile";
  color: string;
  altitude: number;
  speed: number;
  count: number;
}

export const REGIONAL_WILDLIFE_BY_ARCHETYPE: Record<RegionalTerrainArchetype, WildlifeSpeciesDef> = {
  coastal: { id: "coastal_gulls", label: "Coastal Gulls", kind: "bird", color: "#f8fafc", altitude: 11, speed: 3.2, count: 4 },
  island: { id: "reef_terns", label: "Island Terns", kind: "bird", color: "#e0f2fe", altitude: 10, speed: 3.4, count: 4 },
  backwater: { id: "herons", label: "Backwater Birds", kind: "bird", color: "#ffffff", altitude: 8, speed: 2.5, count: 3 },
  river_plains: { id: "butterflies", label: "River Butterflies", kind: "butterfly", color: "#facc15", altitude: 2.2, speed: 1.8, count: 4 },
  mountain: { id: "mountain_deer", label: "Hill Deer", kind: "grazing", color: "#b45309", altitude: 0.45, speed: 1.4, count: 3 },
  high_altitude: { id: "highland_hawks", label: "Highland Hawks", kind: "bird", color: "#94a3b8", altitude: 14, speed: 3.6, count: 3 },
  desert: { id: "desert_fox", label: "Desert Foxes", kind: "agile", color: "#d97706", altitude: 0.35, speed: 2.2, count: 2 },
  tea_hills: { id: "tea_butterflies", label: "Emerald Butterflies", kind: "butterfly", color: "#fde047", altitude: 2.4, speed: 1.6, count: 4 },
  plateau: { id: "plateau_monkeys", label: "Plateau Troop", kind: "agile", color: "#78350f", altitude: 0.45, speed: 1.9, count: 3 },
  urban_heritage: { id: "city_birds", label: "City Doves", kind: "bird", color: "#cbd5e1", altitude: 9.5, speed: 2.9, count: 3 },
};

// ============================================================================
// 5. REGIONAL STATIC COLLIDERS (prevent Rex walking through buildings/depots)
// ============================================================================

export function buildRegionalColliders(regionId: string): EarthColliderDef[] {
  const mkBox = (id: string, cx: number, cz: number, hw: number, hd: number, h: number, label: string): EarthColliderDef => ({
    id: `${regionId}_${id}`,
    districtId: regionId,
    category: "solid",
    shape: "aabb",
    minX: cx - hw,
    maxX: cx + hw,
    minZ: cz - hd,
    maxZ: cz + hd,
    height: h,
    label,
  });

  const regExp = REGIONAL_EXPEDITIONS_36.find((r) => r.regionId === regionId);
  const siteColliders = (regExp?.sites ?? []).map((site, i) =>
    mkBox(`depot_crate_${i}`, site.x - 1.55, site.z - 1.35, 1.75, 0.95, 1.4, site.name)
  );

  return [
    mkBox("secondary_bldg", -34, -24, 6.5, 6.5, 8, "Regional Hub Building"),
    mkBox("facility_bldg", 36, -28, 7.0, 7.0, 8, "Wildarion Field Facility"),
    mkBox("accent_prop", 28, 24, 4.5, 4.5, 5, "Regional Structure"),
    mkBox("landmark_west", -32, 26, 4.5, 4.5, 9, "Regional Landmark"),
    mkBox("landmark_north", 0, -68, 4.8, 4.8, 9, "Primary Landmark"),
    ...siteColliders,
  ];
}
