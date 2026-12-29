/**
 * Central Sketchfab & Local 3D Asset Registry (Phase 13Q-ASSET)
 * Pure TypeScript, zero-DOM-dependency catalogue shared by game systems,
 * the /assets developer gallery, and automated tests.
 */

export const SKETCHFAB_CATEGORY_TARGETS = {
  indian_regional_buildings: 35,
  houses_shops_village: 20,
  research_labs: 15,
  industrial_mining: 20,
  geological_rocks: 25,
  trees_vegetation: 35,
  indian_props: 20,
  vehicles: 15,
  wildlife_birds: 20,
  spacecraft_astronaut: 20,
  scientific_instruments: 15,
  furniture_interiors: 15,
  bridges_roads_infra: 15,
  rare_resources_crystals: 15,
  exploration_misc: 15, // +5 from prompt table (summed 295 -> exact 300)
} as const;

export type SketchfabAssetCategory = keyof typeof SKETCHFAB_CATEGORY_TARGETS;

export interface RegisteredAssetEntry {
  assetId: string;
  name: string;
  glbPath: string;
  category: SketchfabAssetCategory;
  licenseRef: string;
  recommendedScale: number;
  lodProfile: "hero" | "standard" | "background";
  collisionProfile: "solid" | "none" | "prop";
  environment: string;
  loadingPriority: "critical" | "district" | "lazy";
  status: "integrated" | "pending_download";
}

export const SKETCHFAB_ASSET_REGISTRY: RegisteredAssetEntry[] = [
  { assetId: "local_in_temple", name: "Indian Temple", glbPath: "/models/in_temple.glb", category: "indian_regional_buildings", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "hero", collisionProfile: "solid", environment: "Chennai & Regional Heritage", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_railway_station", name: "Indian Railway Station", glbPath: "/models/in_railway_station.glb", category: "indian_regional_buildings", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "hero", collisionProfile: "solid", environment: "Regional Transit Hubs", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ec5_museum", name: "Regional Museum", glbPath: "/models/ec5_museum.glb", category: "indian_regional_buildings", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "solid", environment: "Desert & Heritage Regions", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ec5_clock_tower", name: "Clock Tower Landmark", glbPath: "/models/ec5_clock_tower.glb", category: "indian_regional_buildings", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "hero", collisionProfile: "solid", environment: "Coastal & Urban Regions", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_house_old", name: "Traditional Indian House", glbPath: "/models/in_house_old.glb", category: "houses_shops_village", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "solid", environment: "Village & Regional Lanes", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_chai_corner", name: "Adyar Chai Corner", glbPath: "/models/in_chai_corner.glb", category: "houses_shops_village", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "solid", environment: "Chennai & Regional Streets", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ec4_villa", name: "Regional Villa", glbPath: "/models/ec4_villa.glb", category: "houses_shops_village", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "solid", environment: "Coastal & Island Worlds", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ws_space_hangar", name: "Wildarion Space Hangar", glbPath: "/models/ws_space_hangar.glb", category: "research_labs", licenseRef: "asset-attributions.json", recommendedScale: 0.9, lodProfile: "hero", collisionProfile: "solid", environment: "Wildarion Space HQ", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ws_floodlight", name: "Pad Floodlight Tower", glbPath: "/models/ws_floodlight.glb", category: "industrial_mining", licenseRef: "asset-attributions.json", recommendedScale: 0.9, lodProfile: "background", collisionProfile: "prop", environment: "Wildarion HQ & Spaceport", loadingPriority: "lazy", status: "integrated" },
  { assetId: "local_in_banyan_tree", name: "Indian Banyan Tree", glbPath: "/models/in_banyan_tree.glb", category: "trees_vegetation", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "prop", environment: "Plateau & River Plains", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_palm_tree", name: "Coconut Palm Tree", glbPath: "/models/in_palm_tree.glb", category: "trees_vegetation", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "background", collisionProfile: "none", environment: "Coastal, Backwater & Island", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ec4_maple_tree", name: "Mountain Tree", glbPath: "/models/ec4_maple_tree.glb", category: "trees_vegetation", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "background", collisionProfile: "none", environment: "Himalayan & Highland Regions", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_food_cart", name: "Indian Food Cart", glbPath: "/models/in_food_cart.glb", category: "indian_props", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "prop", environment: "Marina Beach & Markets", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_bus_stop", name: "Bus Shelter", glbPath: "/models/in_bus_stop.glb", category: "indian_props", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "prop", environment: "Anna Salai & Regional Routes", loadingPriority: "district", status: "integrated" },
  { assetId: "local_in_auto_rickshaw", name: "Indian Auto Rickshaw", glbPath: "/models/in_auto_rickshaw.glb", category: "vehicles", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "none", environment: "Left-Side Traffic", loadingPriority: "critical", status: "integrated" },
  { assetId: "local_ec2_city_bus", name: "City Bus", glbPath: "/models/ec2_city_bus.glb", category: "vehicles", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "standard", collisionProfile: "none", environment: "Anna Salai Bus Route", loadingPriority: "critical", status: "integrated" },
  { assetId: "local_ws_falcon9_pad", name: "Rocket Launch Pad", glbPath: "/models/ws_falcon9_pad.glb", category: "spacecraft_astronaut", licenseRef: "asset-attributions.json", recommendedScale: 0.95, lodProfile: "hero", collisionProfile: "solid", environment: "Spaceport & /campaign", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ws_space_capsule", name: "Crew Space Capsule", glbPath: "/models/ws_space_capsule.glb", category: "spacecraft_astronaut", licenseRef: "asset-attributions.json", recommendedScale: 1.1, lodProfile: "hero", collisionProfile: "prop", environment: "Spaceport & /campaign", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ws_hologram_console", name: "Hologram Console", glbPath: "/models/ws_hologram_console.glb", category: "scientific_instruments", licenseRef: "asset-attributions.json", recommendedScale: 0.95, lodProfile: "standard", collisionProfile: "prop", environment: "Dr. Mitu's Office", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ws_satellite_dish", name: "Satellite Dish", glbPath: "/models/ws_satellite_dish.glb", category: "scientific_instruments", licenseRef: "asset-attributions.json", recommendedScale: 0.95, lodProfile: "standard", collisionProfile: "solid", environment: "Wildarion HQ & Stations", loadingPriority: "district", status: "integrated" },
  { assetId: "local_ec5_dr_mitu_sci", name: "Dr. Mitu (Rex's Sister)", glbPath: "/models/ec5_dr_mitu_sci.glb", category: "exploration_misc", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "hero", collisionProfile: "none", environment: "Wildarion Space HQ", loadingPriority: "critical", status: "integrated" },
  { assetId: "local_ec2_craftsman", name: "Gautham (PA to Dr. Mitu)", glbPath: "/models/ec2_craftsman.glb", category: "exploration_misc", licenseRef: "asset-attributions.json", recommendedScale: 1.0, lodProfile: "hero", collisionProfile: "none", environment: "Wildarion Space HQ", loadingPriority: "critical", status: "integrated" },
];
