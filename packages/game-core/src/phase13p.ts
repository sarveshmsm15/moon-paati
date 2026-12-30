/**
 * PHASE 13P — 36 DISTINCT INDIAN REGIONAL WORLDS, RESOURCE SITE LAYOUTS,
 * UNIQUE FIELD OFFICERS, GAUTHAM OFFICE SCHEDULE & HEADQUARTERS DIALOGUES
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, EarthWorldScene, and Vitest.
 */

import { INDIA_REGIONS_36 } from "./indiaWorld";
import { REGIONAL_EXPEDITIONS_36 } from "./phase13n";
import {
  REGIONAL_ENVIRONMENT_PROFILES_36,
  type RegionalTerrainArchetype,
} from "./phase13o";

export type RegionalRoadStyle =
  | "highway_grid"
  | "coastal_promenade"
  | "mountain_switchback"
  | "desert_track"
  | "village_lane"
  | "island_causeway";

export interface RegionalDestinationDef {
  id: string;
  name: string;
  kind: "landmark" | "research" | "cultural" | "scenic";
  position: [number, number, number];
  purpose: string;
}

export interface RegionalNpcProfile {
  name: string;
  role: string;
  modelPath: string;
  position: [number, number, number];
  greeting: string;
  facilityNote: string;
  challengeNote: string;
  completeLine: string;
}

export interface RegionalOptionalActivity {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
}

export interface RegionalWorldConfig {
  regionId: string;
  displayName: string;
  kind: "state" | "ut";
  capital: string;
  archetype: RegionalTerrainArchetype;
  terrainType: string;
  skyColor: string;
  fogColor: string;
  groundColor: string;
  roadColor: string;
  accentColor: string;
  roadStyle: RegionalRoadStyle;
  landmarkTitle: string;
  landmarkFile: string;
  secondaryBuildingFile: string;
  tertiaryBuildingFile: string;
  vegetationFile: string;
  accentPropFile: string;
  ambientAudioZone: "city" | "coastal" | "market" | "residential";
  weatherProfile: string;
  lightingIntensity: number;
  worldBounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawnLocation: [number, number, number];
  destinations: [RegionalDestinationDef, RegionalDestinationDef, RegionalDestinationDef];
  resourceSiteIds: string[];
  missionId: string;
  npcProfile: RegionalNpcProfile;
  optionalActivities: [RegionalOptionalActivity, RegionalOptionalActivity];
}

const ARCHETYPE_ROAD_STYLES: Record<RegionalTerrainArchetype, { style: RegionalRoadStyle; color: string; audio: "city" | "coastal" | "market" | "residential"; weather: string; light: number }> = {
  coastal: { style: "coastal_promenade", color: "#475569", audio: "coastal", weather: "sea_breeze", light: 1.95 },
  mountain: { style: "mountain_switchback", color: "#334155", audio: "residential", weather: "cool_mist", light: 1.8 },
  desert: { style: "desert_track", color: "#785a3a", audio: "residential", weather: "warm_dry", light: 2.15 },
  backwater: { style: "village_lane", color: "#3f4b44", audio: "coastal", weather: "tropical_humid", light: 1.85 },
  tea_hills: { style: "mountain_switchback", color: "#374151", audio: "residential", weather: "misty_rain", light: 1.7 },
  high_altitude: { style: "mountain_switchback", color: "#52525b", audio: "residential", weather: "crisp_clear", light: 2.1 },
  plateau: { style: "highway_grid", color: "#3b4252", audio: "market", weather: "partly_cloudy", light: 1.95 },
  river_plains: { style: "village_lane", color: "#475569", audio: "market", weather: "warm_breeze", light: 1.9 },
  island: { style: "island_causeway", color: "#64748b", audio: "coastal", weather: "coastal_sunny", light: 2.05 },
  urban_heritage: { style: "highway_grid", color: "#334155", audio: "city", weather: "urban_haze", light: 1.95 },
};

const ARCHETYPE_ASSETS: Record<RegionalTerrainArchetype, {
  landmark: string[];
  secondary: string[];
  tertiary: string[];
  vegetation: string[];
  prop: string[];
}> = {
  coastal: {
    landmark: ["ec5_clock_tower.glb", "ec5_waterfall.glb", "ec_fountain.glb"],
    secondary: ["ec4_villa.glb", "in_house_old.glb"],
    tertiary: ["ec2_coffee_shop.glb", "in_chai_corner.glb"],
    vegetation: ["in_palm_tree.glb", "ec_palm_tree.glb"],
    prop: ["optimized/in_food_cart.glb", "in_bus_stop.glb"],
  },
  mountain: {
    landmark: ["ec5_waterfall.glb", "ec5_clock_tower.glb", "ec3_statue.glb"],
    secondary: ["ec3_autumn_house.glb", "ec4_villa.glb"],
    tertiary: ["ec3_hospital.glb", "ec5_school.glb"],
    vegetation: ["ec4_maple_tree.glb", "ec3_tree.glb"],
    prop: ["ec2_radar_dish.glb", "ec_bench.glb"],
  },
  desert: {
    landmark: ["ec5_museum.glb", "ec5_clock_tower.glb"],
    secondary: ["in_house_old.glb", "ec4_villa.glb"],
    tertiary: ["ec4_shopping_center.glb", "ec2_coffee_shop.glb"],
    vegetation: ["ec_bamboo.glb", "ec3_tree.glb"],
    prop: ["ws_satellite_dish.glb", "in_chai_corner.glb"],
  },
  backwater: {
    landmark: ["ec5_waterfall.glb", "in_temple.glb"],
    secondary: ["in_house_old.glb", "ec4_villa.glb"],
    tertiary: ["in_chai_corner.glb", "ec2_coffee_shop.glb"],
    vegetation: ["in_palm_tree.glb", "ec5_palm_2.glb"],
    prop: ["optimized/in_food_cart.glb", "ec_bench.glb"],
  },
  tea_hills: {
    landmark: ["ec5_waterfall.glb", "ec5_clock_tower.glb"],
    secondary: ["ec3_autumn_house.glb", "in_house_old.glb"],
    tertiary: ["ec2_coffee_shop.glb", "in_chai_corner.glb"],
    vegetation: ["ec5_cherry_tree.glb", "ec4_maple_tree.glb"],
    prop: ["ec2_radar_dish.glb", "ec_bench.glb"],
  },
  high_altitude: {
    landmark: ["ec2_radar_dish.glb", "ec5_museum.glb"],
    secondary: ["ec3_autumn_house.glb", "ec3_hospital.glb"],
    tertiary: ["ec2_scifi_console.glb", "ec5_fire_station.glb"],
    vegetation: ["ec4_maple_tree.glb", "ec_bamboo.glb"],
    prop: ["ws_satellite_dish.glb", "ws_floodlight.glb"],
  },
  plateau: {
    landmark: ["in_temple.glb", "ec5_museum.glb", "ec5_clock_tower.glb"],
    secondary: ["ec3_apartments.glb", "ec4_shopping_center.glb"],
    tertiary: ["optimized/in_railway_station_atlas.glb", "ec4_gas_station.glb"],
    vegetation: ["optimized/in_banyan_tree_lod.glb", "ec3_tree.glb"],
    prop: ["in_bus_stop.glb", "ec3_street_props.glb"],
  },
  river_plains: {
    landmark: ["in_temple.glb", "ec_fountain.glb", "ec5_clock_tower.glb"],
    secondary: ["in_house_old.glb", "ec3_apartments.glb"],
    tertiary: ["ec5_school.glb", "in_chai_corner.glb"],
    vegetation: ["optimized/in_banyan_tree_lod.glb", "ec3_tree.glb"],
    prop: ["optimized/in_food_cart.glb", "in_bus_stop.glb"],
  },
  island: {
    landmark: ["ec5_clock_tower.glb", "ec_fountain.glb"],
    secondary: ["ec4_villa.glb", "ec2_coffee_shop.glb"],
    tertiary: ["ec3_hospital.glb", "in_chai_corner.glb"],
    vegetation: ["in_palm_tree.glb", "ec5_palm_2.glb"],
    prop: ["ec2_helipad.glb", "ec_bench.glb"],
  },
  urban_heritage: {
    landmark: ["ec5_clock_tower.glb", "in_temple.glb", "ec5_ferris_wheel.glb"],
    secondary: ["ec3_apartments.glb", "ec4_shopping_center.glb"],
    tertiary: ["ec5_school.glb", "ec3_hospital.glb"],
    vegetation: ["optimized/in_banyan_tree_lod.glb", "ec_palm_tree.glb"],
    prop: ["in_bus_stop.glb", "ec_street_light.glb"],
  },
};

const REGIONAL_NPC_MODELS = [
  "ec5_dr_scp.glb",
  "ec4_dr_elena.glb",
  "ec2_city_girl_3.glb",
  "ec3_lp_man.glb",
  "ec4_jane_walk.glb",
  "ec_city_girl_2.glb",
];

function buildRegionalWorldCatalog36(): Record<string, RegionalWorldConfig> {
  const catalog: Record<string, RegionalWorldConfig> = {};
  INDIA_REGIONS_36.forEach((reg, idx) => {
    const env = REGIONAL_ENVIRONMENT_PROFILES_36[reg.id];
    const exp = REGIONAL_EXPEDITIONS_36.find((e) => e.regionId === reg.id);
    const archetype = env?.archetype ?? "plateau";
    const roadCfg = ARCHETYPE_ROAD_STYLES[archetype];
    const assetPool = ARCHETYPE_ASSETS[archetype];
    const pick = (arr: string[], offset: number) => arr[(idx + offset) % arr.length];

    const primaryLandmark = reg.riversAndLandmarks.split("&")[0]?.trim() || `${reg.capital} Heritage Landmark`;

    catalog[reg.id] = {
      regionId: reg.id,
      displayName: reg.name,
      kind: reg.kind,
      capital: reg.capital,
      archetype,
      terrainType: reg.biome,
      skyColor: env?.skyColor ?? "#38bdf8",
      fogColor: env?.fogColor ?? "#bae6fd",
      groundColor: env?.groundColor ?? "#4d7c47",
      roadColor: roadCfg.color,
      accentColor: env?.accentColor ?? "#0284c7",
      roadStyle: roadCfg.style,
      landmarkTitle: primaryLandmark,
      landmarkFile: pick(assetPool.landmark, 0),
      secondaryBuildingFile: pick(assetPool.secondary, 1),
      tertiaryBuildingFile: pick(assetPool.tertiary, 2),
      vegetationFile: pick(assetPool.vegetation, 0),
      accentPropFile: pick(assetPool.prop, 1),
      ambientAudioZone: roadCfg.audio,
      weatherProfile: roadCfg.weather,
      lightingIntensity: roadCfg.light,
      worldBounds: { minX: -180, maxX: 180, minZ: -180, maxZ: 180 },
      spawnLocation: [0, 0, 26],
      destinations: [
        {
          id: `${reg.id}_dest_landmark`,
          name: `${primaryLandmark} Overlook`,
          kind: "landmark",
          position: [0, 0, -68],
          purpose: `Survey the iconic ${reg.name} horizon and log an Expedition Journal landmark photo.`,
        },
        {
          id: `${reg.id}_dest_hub`,
          name: `${reg.capital} Transit & Field Hub`,
          kind: "cultural",
          position: [-34, 0, -24],
          purpose: `Meet regional field officer ${exp?.npcName ?? "Officer"} and verify local route clearance.`,
        },
        {
          id: `${reg.id}_dest_research`,
          name: `${reg.majorCities[0] ?? reg.capital} Research Compound`,
          kind: "research",
          position: [36, 0, -28],
          purpose: `Inspect the authorised Wildarion recovery depot and calibrate scanner telemetry.`,
        },
      ],
      resourceSiteIds: exp ? exp.sites.map((s) => s.id) : [],
      missionId: exp ? exp.missionId : `exp_${reg.id}`,
      npcProfile: {
        name: exp?.npcName ?? "Field Officer",
        role: exp?.npcRole ?? "Regional Coordinator",
        modelPath: `/models/${REGIONAL_NPC_MODELS[idx % REGIONAL_NPC_MODELS.length]}`,
        position: [-14, 0, -14],
        greeting: `Welcome to ${reg.name}, Rex! ${reg.capital} sector telemetry is online and ready for your scanner.`,
        facilityNote: `Our ${reg.biome.toLowerCase()} compound tracks ${exp?.totalQuota ?? 0} verified spacecraft component units across two sites.`,
        challengeNote: `Watch the ${roadCfg.weather.replace("_", " ")} conditions along the ${reg.highwaysAndRail.split("•")[0]?.trim() || "regional route"}.`,
        completeLine: exp?.completeLine ?? `${reg.name} shipment verified for Wildarion Headquarters!`,
      },
      optionalActivities: [
        {
          id: `${reg.id}_opt_photo`,
          title: `Photograph ${primaryLandmark}`,
          description: `Capture a scenic frame of ${primaryLandmark} for the ${reg.name} journal entry.`,
          rewardXp: 35,
        },
        {
          id: `${reg.id}_opt_signal`,
          title: `Align ${reg.capital} Relay Beacon`,
          description: `Tune the local field relay to strengthen Wildarion HQ comms across ${reg.zone} India.`,
          rewardXp: 45,
        },
      ],
    };
  });
  return catalog;
}

export const REGIONAL_WORLD_CATALOG_36: Record<string, RegionalWorldConfig> =
  buildRegionalWorldCatalog36();

// ============================================================================
// GAUTHAM'S OFFICE SCHEDULE & DR. MITU ↔ GAUTHAM PROFESSIONAL INTERACTIONS
// ============================================================================

export interface GauthamScheduleEntry {
  id: string;
  hours: [number, number];
  location: string;
  activity: string;
}

export const GAUTHAM_OFFICE_SCHEDULE: GauthamScheduleEntry[] = [
  { id: "morning_brief", hours: [6, 10], location: "Gautham's PA Workstation", activity: "Reviewing overnight component reports from all 36 regional field officers." },
  { id: "mitu_sync", hours: [10, 13], location: "Dr. Mitu's Office", activity: "Synchronising Dr. Mitu's meeting schedule and spacecraft blueprint updates." },
  { id: "inventory_audit", hours: [13, 16], location: "Material Inventory Room", activity: "Cross-checking carried, deposited, and assembled counts toward the 500-unit quota." },
  { id: "hangar_coord", hours: [16, 19], location: "Spacecraft Assembly Hangar", activity: "Coordinating robotic arm clearance and stage readiness with engineering." },
  { id: "evening_log", hours: [19, 24], location: "Regional Expedition Control", activity: "Logging daily dispatch summaries and preparing tomorrow's mission briefings for Rex." },
];

export function getGauthamScheduleEntry(hour: number): GauthamScheduleEntry {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  return (
    GAUTHAM_OFFICE_SCHEDULE.find((e) => normalized >= e.hours[0] && normalized < e.hours[1]) ??
    GAUTHAM_OFFICE_SCHEDULE[0]
  );
}

export const DR_MITU_GAUTHAM_DIALOGUES = [
  {
    phase: "collecting",
    lines: [
      { speaker: "GAUTHAM", text: "Doctor, all regional officers have submitted their latest component reports." },
      { speaker: "DR. MITU", text: "Good. Please update the spacecraft inventory. Rex should be able to review the next collection targets." },
      { speaker: "GAUTHAM", text: "Understood, ma'am. I'll prepare the expedition briefing." },
    ],
  },
  {
    phase: "assembling",
    lines: [
      { speaker: "GAUTHAM", text: "All 500 components are verified in Headquarters Storage, Doctor." },
      { speaker: "DR. MITU", text: "Thank you, Gautham. Call Rex to the assembly hangar — let's run the next stage together." },
    ],
  },
  {
    phase: "complete",
    lines: [
      { speaker: "GAUTHAM", text: "Final inspection telemetry is green across every subsystem, Doctor!" },
      { speaker: "DR. MITU", text: "I'm proud of this team — and especially proud of my little brother. Clear Rex for launch!" },
    ],
  },
] as const;
