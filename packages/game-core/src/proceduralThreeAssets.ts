/**
 * PHASE 13R — ORIGINAL THREE.JS PROCEDURAL ASSET LIBRARY (1,120 UNIQUE DEFINITIONS)
 * Pure TypeScript, zero-DOM-dependency catalogue of reusable parametric asset recipes.
 * Distinct from downloaded GLB models and NOT repeated scene placements.
 */

import type { RegionalTerrainArchetype } from "./phase13o";

export type ProceduralAssetDomain =
  | "buildings_structures"
  | "rocks_geology"
  | "trees_vegetation"
  | "street_infrastructure"
  | "minerals_resources"
  | "space_research_equipment";

export type ProceduralGeometryRecipe =
  | "house_block"
  | "shop_front"
  | "shed_industrial"
  | "lab_module"
  | "tower_beacon"
  | "boulder_layered"
  | "cliff_slab"
  | "ore_outcrop"
  | "crystal_cluster"
  | "tree_canopy"
  | "pine_cone"
  | "palm_crown"
  | "bush_cluster"
  | "crop_row"
  | "street_lamp"
  | "barrier_block"
  | "utility_pole"
  | "bench_slat"
  | "sign_board"
  | "water_tank"
  | "crate_stack"
  | "dish_parabolic"
  | "console_frame"
  | "robotic_arm"
  | "cargo_pod"
  | "solar_array";

export interface ProceduralAssetDef {
  id: string;
  name: string;
  domain: ProceduralAssetDomain;
  recipe: ProceduralGeometryRecipe;
  dimensions: [number, number, number]; // width, height, depth (m)
  primaryColor: string;
  secondaryColor: string;
  roughness: number;
  metalness: number;
  collisionRadius: number;
  lodLevel: "hero" | "standard" | "distant";
  archetypes: RegionalTerrainArchetype[];
}

interface DomainBlueprint {
  domain: ProceduralAssetDomain;
  prefix: string;
  count: number;
  labelPrefix: string[];
  recipes: ProceduralGeometryRecipe[];
  primaryPalette: string[];
  secondaryPalette: string[];
  baseDims: [number, number, number];
  roughness: number;
  metalness: number;
  archetypeGroups: RegionalTerrainArchetype[][];
}

const DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  {
    domain: "buildings_structures",
    prefix: "proc_bldg",
    count: 220,
    labelPrefix: ["Village House", "Corner Shop", "Street Stall", "Bus Shelter", "Industrial Shed", "Warehouse Bay", "Field Lab", "Mining Camp", "Regional Depot", "Watch Tower"],
    recipes: ["house_block", "shop_front", "shed_industrial", "lab_module", "tower_beacon"],
    primaryPalette: ["#e2d5c1", "#d4a373", "#cbd5e1", "#e7c9a9", "#94a3b8", "#f1e4d1", "#a8a29e", "#d6ccc2"],
    secondaryPalette: ["#9a3412", "#0f766e", "#1e3a8a", "#b45309", "#334155", "#15803d"],
    baseDims: [6.0, 4.5, 5.2],
    roughness: 0.82,
    metalness: 0.12,
    archetypeGroups: [["urban_heritage", "river_plains"], ["coastal", "backwater"], ["desert", "plateau"], ["mountain", "high_altitude"], ["tea_hills", "island"]],
  },
  {
    domain: "rocks_geology",
    prefix: "proc_geo",
    count: 200,
    labelPrefix: ["Basalt Boulder", "Layered Cliff", "Sandstone Slab", "Granite Outcrop", "Excavation Wall", "Ore Seam", "Quartz Ridge", "River Stone"],
    recipes: ["boulder_layered", "cliff_slab", "ore_outcrop"],
    primaryPalette: ["#64748b", "#9a7b5c", "#78716c", "#57534e", "#a89882", "#475569"],
    secondaryPalette: ["#334155", "#d97706", "#0284c7", "#44403c"],
    baseDims: [2.4, 1.8, 2.2],
    roughness: 0.94,
    metalness: 0.05,
    archetypeGroups: [["mountain", "high_altitude", "plateau"], ["desert", "coastal"], ["river_plains", "backwater"], ["tea_hills", "island"]],
  },
  {
    domain: "trees_vegetation",
    prefix: "proc_veg",
    count: 220,
    labelPrefix: ["Coconut Palm", "Banyan Canopy", "Himalayan Pine", "Tea Row", "Coastal Shrub", "Grass Tuft", "Paddy Strip", "Desert Scrub", "River Reed"],
    recipes: ["tree_canopy", "pine_cone", "palm_crown", "bush_cluster", "crop_row"],
    primaryPalette: ["#15803d", "#166534", "#22c55e", "#4d7c0f", "#3f6212", "#65a30d"],
    secondaryPalette: ["#78350f", "#713f12", "#92400e"],
    baseDims: [2.2, 4.8, 2.2],
    roughness: 0.88,
    metalness: 0.02,
    archetypeGroups: [["coastal", "backwater", "island"], ["mountain", "high_altitude"], ["tea_hills", "river_plains"], ["desert", "plateau", "urban_heritage"]],
  },
  {
    domain: "street_infrastructure",
    prefix: "proc_infra",
    count: 180,
    labelPrefix: ["LED Street Lamp", "Road Barrier", "Electric Pole", "Park Bench", "Wayfinder Sign", "Water Tank", "Guard Bollard", "Drainage Grate"],
    recipes: ["street_lamp", "barrier_block", "utility_pole", "bench_slat", "sign_board", "water_tank"],
    primaryPalette: ["#475569", "#eab308", "#94a3b8", "#78350f", "#334155", "#0284c7"],
    secondaryPalette: ["#f8fafc", "#f59e0b", "#1e293b", "#38bdf8"],
    baseDims: [1.4, 3.2, 1.0],
    roughness: 0.55,
    metalness: 0.48,
    archetypeGroups: [["urban_heritage", "plateau"], ["coastal", "island"], ["river_plains", "backwater"], ["mountain", "desert", "tea_hills", "high_altitude"]],
  },
  {
    domain: "minerals_resources",
    prefix: "proc_res",
    count: 140,
    labelPrefix: ["Crystal Cluster", "Amethyst Spire", "Copper Vein", "Titanium Crate", "Alloy Pallet", "Survey Marker", "Sample Pod"],
    recipes: ["crystal_cluster", "ore_outcrop", "crate_stack"],
    primaryPalette: ["#38bdf8", "#a855f7", "#f97316", "#eab308", "#14b8a6", "#ec4899"],
    secondaryPalette: ["#1e293b", "#cbd5e1", "#0f172a"],
    baseDims: [1.5, 1.6, 1.5],
    roughness: 0.28,
    metalness: 0.55,
    archetypeGroups: [["desert", "plateau", "high_altitude"], ["mountain", "river_plains"], ["coastal", "backwater", "island", "tea_hills", "urban_heritage"]],
  },
  {
    domain: "space_research_equipment",
    prefix: "proc_space",
    count: 160,
    labelPrefix: ["Telemetry Dish", "Hologram Console", "Robotic Arm", "Cargo Pod", "Solar Wing", "Sensor Mast", "Lab Workbench", "Pad Beacon"],
    recipes: ["dish_parabolic", "console_frame", "robotic_arm", "cargo_pod", "solar_array", "tower_beacon"],
    primaryPalette: ["#e2e8f0", "#cbd5e1", "#1d4ed8", "#0f172a", "#38bdf8", "#f59e0b"],
    secondaryPalette: ["#22c55e", "#0284c7", "#475569", "#facc15"],
    baseDims: [2.6, 3.0, 2.4],
    roughness: 0.32,
    metalness: 0.72,
    archetypeGroups: [["urban_heritage", "plateau"], ["high_altitude", "desert"], ["coastal", "mountain", "river_plains", "backwater", "tea_hills", "island"]],
  },
];

function buildProceduralAssetLibrary(): ProceduralAssetDef[] {
  const out: ProceduralAssetDef[] = [];
  for (const bp of DOMAIN_BLUEPRINTS) {
    for (let i = 0; i < bp.count; i++) {
      const label = bp.labelPrefix[i % bp.labelPrefix.length];
      const recipe = bp.recipes[i % bp.recipes.length];
      const scaleJitter = 0.75 + ((i * 19) % 70) / 100; // 0.75 .. 1.44
      const heightJitter = 0.8 + ((i * 13) % 65) / 100; // 0.80 .. 1.44
      const num = String(i + 1).padStart(3, "0");
      out.push({
        id: `${bp.prefix}_${num}`,
        name: `${label} Variant ${num}`,
        domain: bp.domain,
        recipe,
        dimensions: [
          Number((bp.baseDims[0] * scaleJitter).toFixed(2)),
          Number((bp.baseDims[1] * heightJitter).toFixed(2)),
          Number((bp.baseDims[2] * scaleJitter).toFixed(2)),
        ],
        primaryColor: bp.primaryPalette[i % bp.primaryPalette.length],
        secondaryColor: bp.secondaryPalette[(i * 3) % bp.secondaryPalette.length],
        roughness: Number(Math.min(1, Math.max(0.1, bp.roughness + ((i % 7) - 3) * 0.03)).toFixed(2)),
        metalness: Number(Math.min(1, Math.max(0, bp.metalness + ((i % 5) - 2) * 0.04)).toFixed(2)),
        collisionRadius: Number((Math.max(bp.baseDims[0], bp.baseDims[2]) * scaleJitter * 0.45).toFixed(2)),
        lodLevel: i % 5 === 0 ? "hero" : i % 2 === 0 ? "standard" : "distant",
        archetypes: bp.archetypeGroups[i % bp.archetypeGroups.length],
      });
    }
  }
  return out;
}

/** 1,120 unique procedural Three.js asset definitions across 6 domains */
export const PROCEDURAL_ASSET_LIBRARY: ProceduralAssetDef[] = buildProceduralAssetLibrary();

export function getProceduralAssetCountsByDomain(): Record<ProceduralAssetDomain, number> {
  const counts: Record<ProceduralAssetDomain, number> = {
    buildings_structures: 0,
    rocks_geology: 0,
    trees_vegetation: 0,
    street_infrastructure: 0,
    minerals_resources: 0,
    space_research_equipment: 0,
  };
  for (const a of PROCEDURAL_ASSET_LIBRARY) counts[a.domain]++;
  return counts;
}

export function getRegionalProceduralSamples(archetype: RegionalTerrainArchetype, limit = 8): ProceduralAssetDef[] {
  return PROCEDURAL_ASSET_LIBRARY.filter((a) => a.archetypes.includes(archetype)).slice(0, limit);
}
